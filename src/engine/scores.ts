import type { Difficulty } from './types';

export interface HighScores {
  calm: number;
  moderate: number;
  storm: number;
}

export const SCORES_KEY = 'tidetiles:highscores';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch { /* ignore */ }
  return null;
}

export function loadHighScores(storage: StorageLike | null = defaultStorage()): HighScores {
  const empty: HighScores = { calm: 0, moderate: 0, storm: 0 };
  if (!storage) return empty;
  try {
    const raw = storage.getItem(SCORES_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<HighScores>;
    return {
      calm: typeof parsed.calm === 'number' ? parsed.calm : 0,
      moderate: typeof parsed.moderate === 'number' ? parsed.moderate : 0,
      storm: typeof parsed.storm === 'number' ? parsed.storm : 0,
    };
  } catch {
    return empty;
  }
}

export function getHighScore(difficulty: Difficulty, storage: StorageLike | null = defaultStorage()): number {
  return loadHighScores(storage)[difficulty] ?? 0;
}

export function saveScore(
  difficulty: Difficulty,
  score: number,
  storage: StorageLike | null = defaultStorage(),
): { highScore: number; isNew: boolean } {
  const scores = loadHighScores(storage);
  const prev = scores[difficulty] ?? 0;
  if (score > prev) {
    scores[difficulty] = score;
    try { storage?.setItem(SCORES_KEY, JSON.stringify(scores)); } catch { /* ignore */ }
    return { highScore: score, isNew: true };
  }
  return { highScore: prev, isNew: false };
}
