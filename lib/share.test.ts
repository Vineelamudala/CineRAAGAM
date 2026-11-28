import { describe, expect, it } from 'vitest';
import { buildShareText, shareLinks } from './share';

describe('buildShareText', () => {
  it('is short: title, squares with points, one line, link, hashtag', () => {
    expect(buildShareText({ challengeNumber: 3, results: ['correct'], points: 3, url: 'https://cineraagam.vercel.app' })).toBe(
      '🎵 Cineraagam #3\n🟩⬜⬜ · 3 pts\nGot it in 1 clue! Can you? 👇\nhttps://cineraagam.vercel.app\n#Cineraagam',
    );
  });

  it('counts the clues used for later solves', () => {
    expect(buildShareText({ challengeNumber: 3, results: ['wrong', 'correct'], points: 2 })).toBe(
      '🎵 Cineraagam #3\n🟥🟩⬜ · 2 pts\nGot it in 2 clues! Can you? 👇\n#Cineraagam',
    );
    expect(buildShareText({ challengeNumber: 1, results: ['skipped', 'wrong', 'correct'], points: 1 })).toContain('⬛🟥🟩 · 1 pt');
  });

  it('handles a miss', () => {
    expect(buildShareText({ challengeNumber: 3, results: ['wrong', 'skipped', 'wrong'], points: 0, url: 'https://example.org' })).toBe(
      '🎵 Cineraagam #3\n🟥⬛🟥 · 0 pts\nMissed it 😅 Can you guess it? 👇\nhttps://example.org\n#Cineraagam',
    );
  });

  it('adds the streak on the score line when it is longer than one day', () => {
    expect(buildShareText({ challengeNumber: 9, results: ['correct'], points: 3, streak: 4 })).toContain('🟩⬜⬜ · 3 pts · 🔥 4 days');
    expect(buildShareText({ challengeNumber: 9, results: ['correct'], points: 3, streak: 1 })).not.toContain('🔥');
  });

  it('never mentions points or streaks for Time Travel games', () => {
    const text = buildShareText({ challengeNumber: 5, results: ['wrong', 'correct'], points: 0, streak: 9, timeTravel: true });
    expect(text).toContain('🟥🟩⬜ · Time Travel');
    expect(text).not.toMatch(/pts?\b|🔥/);
  });

  it('always ends with #Cineraagam', () => {
    for (const results of [['correct'], ['wrong', 'wrong', 'skipped'], ['skipped', 'correct']] as const) {
      expect(buildShareText({ challengeNumber: 2, results: [...results], points: 0, url: 'https://x.org' }).endsWith('\n#Cineraagam')).toBe(true);
    }
  });

  it('builds X, WhatsApp and Facebook share links', () => {
    const links = shareLinks('🎵 Cineraagam #4\n🟩⬜⬜', 'https://cineraagam.vercel.app');
    expect(links.x).toBe('https://twitter.com/intent/tweet?text=%F0%9F%8E%B5%20Cineraagam%20%234%0A%F0%9F%9F%A9%E2%AC%9C%E2%AC%9C');
    expect(decodeURIComponent(links.whatsapp.split('text=')[1])).toBe('🎵 Cineraagam #4\n🟩⬜⬜');
    expect(links.facebook).toBe('https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fcineraagam.vercel.app');
  });

  it('never contains the movie title', () => {
    const text = buildShareText({ challengeNumber: 24, results: ['correct'], points: 3 });
    expect(text.toLowerCase()).not.toContain('jersey');
  });
});
