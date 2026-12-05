import type { Board } from './types';

export const MATCH_POINTS = 100;
export const MAX_TIME_BONUS = 500;
export const MAX_TIDE_BONUS = 300;

// Time bonus: faster matches earn more. Full bonus at 0 elapsed, zero at 60s+.
export function timeBonus(elapsedMs: number): number {
  const seconds = elapsedMs / 1000;
  if (seconds >= 60) return 0;
  return Math.round(MAX_TIME_BONUS * (1 - seconds / 60));
}

// Tide bonus: reward leaving margin before the board floods.
export function tideBonus(board: Board): number {
  const margin = board.maxTide - board.tideLevel;
  if (margin <= 0) return 0;
  return Math.round((margin / board.maxTide) * MAX_TIDE_BONUS);
}

export function computeScore(board: Board, elapsedMs: number): number {
  return board.matchedPairs * MATCH_POINTS + timeBonus(elapsedMs) + tideBonus(board);
}
