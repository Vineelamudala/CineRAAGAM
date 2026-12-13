import { describe, expect, it } from 'vitest';
import { checkAnswerSearch } from './answerCheck';
import type { MovieOption } from './movies';

const premalu: MovieOption = { id: 'premalu', title: 'Premalu', year: 2024 };
const crowd: MovieOption[] = ['Bandham', 'Chesina Pelli', 'Donga', 'Drohi', 'Katha', 'Lekhalu', 'Murthulu', 'Pichollu', 'Sankellu', 'Tarangalu']
  .map((rest, i) => ({ id: `p${i}`, title: `Prema ${rest}` }));

describe('checkAnswerSearch', () => {
  it('is good when the answer shows up early and by its full name', () => {
    const r = checkAnswerSearch(premalu, [...crowd, premalu, { id: 'pp', title: 'Premalu Pellillu' }]);
    expect(r.level).toBe('good');
    expect(r.inList).toBe(true);
    expect(r.typed.at(-1)).toEqual({ text: 'Premalu', position: 1 });
    expect(r.problems).toEqual([]);
  });

  it('is bad when the answer is missing from the players’ list (the 13 Dec problem)', () => {
    const r = checkAnswerSearch(premalu, [...crowd, { id: 'pp', title: 'Premalu Pellillu' }]);
    expect(r.level).toBe('bad');
    expect(r.inList).toBe(false);
    expect(r.problems[0]).toMatch(/Not in the players’ movie list/);
  });

  it('warns about another spelling of the same name', () => {
    const r = checkAnswerSearch({ id: 's1', title: 'Sarrainodu' }, [{ id: 's1', title: 'Sarrainodu' }, { id: 's2', title: 'Sarainodu' }]);
    expect(r.level).toBe('warn');
    expect(r.lookAlikes.map(m => m.id)).toEqual(['s2']);
  });

  it('warns when players must type a lot before it appears', () => {
    const many: MovieOption[] = Array.from({ length: 12 }, (_, i) => ({ id: `b${i}`, title: `Bangaru ${'x'.repeat(i)}` }));
    const r = checkAnswerSearch({ id: 'ans', title: 'Bangaru Bullodu Returns' }, [...many, { id: 'ans', title: 'Bangaru Bullodu Returns' }]);
    expect(r.typed.at(-1)?.position).toBe(1);
    expect(r.level).toBe('warn');
    expect(r.problems.join(' ')).toMatch(/more than 5 letters/);
  });

  it('never puts the title in its problem messages (safe for public logs)', () => {
    const r = checkAnswerSearch(premalu, crowd);
    expect(r.problems.join(' ').toLowerCase()).not.toContain('premalu');
  });
});
