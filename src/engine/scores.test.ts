import { describe, it, expect } from 'vitest';
import { loadHighScores, getHighScore, saveScore, SCORES_KEY, type StorageLike } from './scores';

function memStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data: Record<string, string> = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = v; },
  };
}

describe('high scores', () => {
  it('returns zeros when nothing stored', () => {
    const s = memStorage();
    expect(loadHighScores(s)).toEqual({ calm: 0, moderate: 0, storm: 0 });
    expect(getHighScore('storm', s)).toBe(0);
  });

  it('saves a new high score and reports isNew', () => {
    const s = memStorage();
    const r = saveScore('calm', 300, s);
    expect(r).toEqual({ highScore: 300, isNew: true });
    expect(getHighScore('calm', s)).toBe(300);
  });

  it('does not lower an existing high score', () => {
    const s = memStorage();
    saveScore('moderate', 500, s);
    const r = saveScore('moderate', 200, s);
    expect(r).toEqual({ highScore: 500, isNew: false });
  });

  it('tracks difficulties independently', () => {
    const s = memStorage();
    saveScore('calm', 100, s);
    saveScore('storm', 900, s);
    expect(getHighScore('calm', s)).toBe(100);
    expect(getHighScore('storm', s)).toBe(900);
    expect(getHighScore('moderate', s)).toBe(0);
  });

  it('survives corrupt JSON', () => {
    const s = memStorage({ [SCORES_KEY]: 'not-json{' });
    expect(loadHighScores(s)).toEqual({ calm: 0, moderate: 0, storm: 0 });
  });

  it('handles null storage gracefully', () => {
    expect(loadHighScores(null)).toEqual({ calm: 0, moderate: 0, storm: 0 });
    expect(getHighScore('calm', null)).toBe(0);
    expect(saveScore('calm', 100, null)).toEqual({ highScore: 100, isNew: true });
  });
});
