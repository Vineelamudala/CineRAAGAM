// Daily safety check, run by .github/workflows/daily-check.yml.
// Fails (so GitHub emails the repo owner) when today's or tomorrow's game is not
// ready: nothing scheduled, still a draft, answer movie switched off, or the answer
// can't be found in the search players use.
//
// The repository is public, so this NEVER prints the answer's title or id —
// only dates and general reasons. Open Admin for the details.
//
// Usage: node scripts/daily-check.mts
// Needs SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SECRET_KEY.
import { createClient } from '@supabase/supabase-js';
import { checkAnswerSearch } from '../lib/search/answerCheck.ts';
import type { MovieOption } from '../lib/search/movies.ts';

try { process.loadEnvFile('.env.local'); } catch { /* use existing env */ }
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const site = (process.env.SITE_URL || 'https://cineraagam.vercel.app').replace(/\/$/, '');
if (!url || !key) {
  console.error('Missing SUPABASE_URL / SUPABASE_SECRET_KEY.');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const IST_MS = 5.5 * 60 * 60 * 1000;
const istDate = (plusDays: number) => new Date(Date.now() + IST_MS + plusDays * 86_400_000).toISOString().slice(0, 10);
const days = [
  { label: 'Today', date: istDate(0) },
  { label: 'Tomorrow', date: istDate(1) },
];

// The same list the players' search uses (served by the site, cached up to ~10 minutes).
type CatalogRow = [string, string, number | null, string[]?];
const res = await fetch(`${site}/api/catalog?v=3`, { signal: AbortSignal.timeout(60_000) });
if (!res.ok) {
  console.error(`::error::Could not load the players' movie list (HTTP ${res.status}).`);
  process.exit(1);
}
const catalog: MovieOption[] = ((await res.json()) as CatalogRow[])
  .map(([id, title, year, aliases]) => ({ id, title, year: year ?? undefined, aliases: aliases ?? [] }));

const { data, error } = await db
  .from('daily_challenges')
  .select('challenge_date, status, movies(id, title, release_year, is_active)')
  .in('challenge_date', days.map(d => d.date));
if (error) {
  console.error(`::error::Could not read the schedule (${error.code ?? 'database error'}).`);
  process.exit(1);
}
type Row = { challenge_date: string; status: string; movies: { id: string; title: string; release_year: number | null; is_active: boolean } | null };
const byDate = new Map((data as unknown as Row[]).map(r => [r.challenge_date, r]));

let failed = false;
const fail = (msg: string) => { failed = true; console.log(`::error::${msg}`); };

for (const { label, date } of days) {
  const row = byDate.get(date);
  const name = `${label} (${date})`;
  if (!row) { fail(`${name}: no game is scheduled. Players will see "no challenge".`); continue; }
  if (row.status !== 'published') { fail(`${name}: the game is still a draft. Publish it in Admin.`); continue; }
  const m = row.movies;
  if (!m) { fail(`${name}: the answer movie could not be read.`); continue; }
  if (!m.is_active) { fail(`${name}: the answer movie is switched off, so players can't pick it.`); continue; }

  const check = checkAnswerSearch({ id: m.id, title: m.title, year: m.release_year ?? undefined }, catalog);
  // `problems` never contain the title; look-alike names are deliberately not printed.
  if (check.level === 'bad') {
    fail(`${name}: players can't find the answer in the search. ${check.problems.join(' ')} Open the day in Admin.`);
  } else if (check.level === 'warn') {
    console.log(`::warning::${name}: the answer is hard to find. ${check.problems.join(' ')}`);
  } else {
    console.log(`${name}: OK - published and players can find the answer.`);
  }
}

if (failed) {
  console.log('Fix it in Admin, then re-run this check (Actions -> Daily game check -> Run workflow).');
  process.exit(1);
}
console.log('All good.');
