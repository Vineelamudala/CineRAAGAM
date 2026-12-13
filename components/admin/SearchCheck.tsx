'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Badge, Button, Card, Notice } from './ui';
import { parseCatalog } from '@/lib/game/api';
import { checkAnswerSearch, type AnswerSearchCheck, type SearchLevel } from '@/lib/search/answerCheck';
import type { MovieOption } from '@/lib/search/movies';

/** Exactly the movie list players download (same address, always fresh). */
export async function loadPlayerCatalog(): Promise<MovieOption[]> {
  const res = await fetch('/api/catalog?v=3', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`catalogue ${res.status}`);
  return parseCatalog(await res.json());
}

const TONE: Record<SearchLevel, 'good' | 'warn' | 'bad'> = { good: 'good', warn: 'warn', bad: 'bad' };
export const SEARCH_LABEL: Record<SearchLevel, string> = { good: 'players can find it', warn: 'hard to find', bad: 'not in search' };

/**
 * "Can players find this movie?" Runs the real player search on the real
 * player movie list and shows where the answer appears as they type.
 */
export function SearchCheck({ movie }: { movie: MovieOption }) {
  const { id, title, year } = movie;
  const [check, setCheck] = useState<AnswerSearchCheck | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(true);
  const [round, setRound] = useState(0); // bump to check again

  useEffect(() => {
    let cancelled = false;
    loadPlayerCatalog()
      .then(catalog => { if (!cancelled) { setCheck(checkAnswerSearch({ id, title, year }, catalog)); setError(false); } })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setBusy(false); });
    return () => { cancelled = true; };
  }, [id, title, year, round]);

  const run = () => { setBusy(true); setRound(r => r + 1); };

  return (
    <Card
      title="Player search check"
      actions={check && <Badge tone={TONE[check.level]}>{SEARCH_LABEL[check.level]}</Badge>}
    >
      {error && <Notice tone="bad">Couldn’t load the players’ movie list. Check your connection and try again.</Notice>}
      {!check && !error && <p className="m-0 text-[12px] text-muted">Checking what players see…</p>}
      {check && (
        <div className="grid gap-3">
          <ul className="m-0 grid list-none gap-1 p-0 text-[12px]" aria-label="What players type and where the movie appears">
            {check.typed.map(t => (
              <li key={t.text} className="flex items-center justify-between gap-3 rounded-lg bg-panel-2 px-3 py-1.5">
                <span>Typing <span className="font-mono">“{t.text}”</span></span>
                <span className={t.position ? 'text-text' : 'text-muted'}>
                  {t.position ? `shown at #${t.position}` : 'not in the suggestions'}
                </span>
              </li>
            ))}
          </ul>
          {check.level === 'good' && <Notice tone="good">Players can find “{movie.title}” in the search.</Notice>}
          {check.problems.map(p => <Notice key={p} tone={check.level === 'bad' ? 'bad' : 'warn'}>{p}</Notice>)}
          {check.lookAlikes.length > 0 && (
            <p className="m-0 text-[12px] text-muted">
              Same name, other spelling: {check.lookAlikes.map(m => `${m.title}${m.year ? ` (${m.year})` : ''}`).join(', ')}.
              If it’s the same film, merge it on the movie page; if not, consider adding the year to the clue notes.
            </p>
          )}
          {check.level !== 'good' && (
            <p className="m-0 text-[12px] text-muted">
              Tip: add other common spellings as <strong>alternate names</strong> on the movie page so typing either finds it.
            </p>
          )}
        </div>
      )}
      <div className="mt-3">
        <Button onClick={run} disabled={busy}><RefreshCw size={13} aria-hidden="true" /> {busy ? 'Checking…' : 'Check again'}</Button>
      </div>
    </Card>
  );
}
