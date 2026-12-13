// "Can players find the answer?" — runs the real player search (searchMovies)
// against the real player movie list, so the admin Schedule page and the
// daily email check see exactly what players see. No imports besides
// ./movies.ts, so Node can run it directly (scripts/daily-check.mts).
import { findSimilarMovies, normalizeTitle, searchMovies, type MovieOption } from './movies.ts';

export type SearchLevel = 'good' | 'warn' | 'bad';

export type AnswerSearchCheck = {
  level: SearchLevel;
  /** In the list players download (active, and the list has refreshed since it was added). */
  inList: boolean;
  /** What a player types → where the answer appears in the suggestions (1 = top), or null if not shown. */
  typed: { text: string; position: number | null }[];
  /** Plain-English problems, worst first. Never includes the title (safe for public logs). */
  problems: string[];
  /** Other movies with the same name under a different spelling (players may pick the wrong one). */
  lookAlikes: MovieOption[];
};

/** The suggestion list shows this many movies. */
export const SUGGESTIONS_SHOWN = 8;

/**
 * Check how a player would find `answer` in the search box: typing the
 * first few letters and the full name. Good = found by its full name AND
 * within the first 5 letters; warn = only by typing more; bad = not shown.
 */
export function checkAnswerSearch(answer: MovieOption, catalog: readonly MovieOption[]): AnswerSearchCheck {
  const inList = catalog.some(m => m.id === answer.id);
  const name = normalizeTitle(answer.title);
  const lengths = [...new Set([3, 4, 5, 6].filter(n => n < name.length)), name.length];
  const typed = lengths.map(n => {
    // Type the start of the title as written (keeps spaces), like a player would.
    const text = prefixOf(answer.title, n);
    const index = searchMovies(text, catalog, SUGGESTIONS_SHOWN).findIndex(m => m.id === answer.id);
    return { text, position: index >= 0 ? index + 1 : null };
  });
  const lookAlikes = findSimilarMovies(answer.title, catalog).filter(m => m.id !== answer.id);

  const problems: string[] = [];
  const full = typed[typed.length - 1];
  if (!inList) {
    problems.push('Not in the players’ movie list yet. Check the movie is active; new movies appear within about 10 minutes.');
  } else if (full.position === null) {
    problems.push('Typing the full name does not show it in the suggestions.');
  }
  if (inList && full.position !== null && !typed.some(t => t.position !== null && normalizeTitle(t.text).length <= 5)) {
    problems.push('Players must type more than 5 letters before it appears.');
  }
  if (lookAlikes.length) {
    problems.push(`${lookAlikes.length} other movie${lookAlikes.length === 1 ? ' has' : 's have'} the same name with another spelling; players may pick the wrong one.`);
  }

  const level: SearchLevel = !inList || full.position === null ? 'bad' : problems.length ? 'warn' : 'good';
  return { level, inList, typed, problems, lookAlikes };
}

/** The first `letters` letters/digits of a title, keeping its spaces and punctuation. */
function prefixOf(title: string, letters: number): string {
  let count = 0;
  let out = '';
  for (const ch of title) {
    if (count >= letters) break;
    out += ch;
    if (/[\p{L}\p{N}]/u.test(ch)) count++;
  }
  return out.trim();
}
