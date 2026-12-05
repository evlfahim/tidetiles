import { describe, it, expect } from 'vitest';
import { computeScore, timeBonus, tideBonus, MATCH_POINTS, MAX_TIME_BONUS, MAX_TIDE_BONUS } from './scoring';
import { createBoard } from './board';

describe('scoring', () => {
  it('time bonus decreases with elapsed time', () => {
    expect(timeBonus(0)).toBe(MAX_TIME_BONUS);
    expect(timeBonus(30000)).toBe(Math.round(MAX_TIME_BONUS / 2));
    expect(timeBonus(60000)).toBe(0);
    expect(timeBonus(120000)).toBe(0);
  });

  it('tide bonus scales with remaining margin', () => {
    const b = createBoard({ rows: 6, cols: 6, pairCount: 8, valueCount: 4, difficulty: 'calm' });
    expect(tideBonus(b)).toBe(MAX_TIDE_BONUS);
    b.tideLevel = 3;
    expect(tideBonus(b)).toBe(Math.round(MAX_TIDE_BONUS / 2));
    b.tideLevel = 6;
    expect(tideBonus(b)).toBe(0);
  });

  it('computeScore combines match, time and tide bonuses', () => {
    const b = createBoard({ rows: 6, cols: 6, pairCount: 8, valueCount: 4, difficulty: 'calm' });
    b.matchedPairs = 2;
    const s = computeScore(b, 0);
    expect(s).toBe(2 * MATCH_POINTS + MAX_TIME_BONUS + MAX_TIDE_BONUS);
  });

  it('faster completion scores higher', () => {
    const b = createBoard({ rows: 6, cols: 6, pairCount: 8, valueCount: 4, difficulty: 'calm' });
    b.matchedPairs = 4;
    expect(computeScore(b, 5000)).toBeGreaterThan(computeScore(b, 45000));
  });
});
