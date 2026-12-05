export type Difficulty = 'calm' | 'moderate' | 'storm';

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  tideRiseIntervalMs: number; // ms between tide rises
  maxTide: number; // tide level at which the board is flooded
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  calm: { id: 'calm', label: 'Calm', tideRiseIntervalMs: 6000, maxTide: 6 },
  moderate: { id: 'moderate', label: 'Moderate', tideRiseIntervalMs: 4000, maxTide: 6 },
  storm: { id: 'storm', label: 'Storm', tideRiseIntervalMs: 2500, maxTide: 6 },
};

export interface Pos {
  row: number;
  col: number;
}

export type TileState = 'hidden' | 'revealed' | 'matched' | 'submerged';

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  state: TileState;
  isGoal: boolean;
  isPath: boolean;
}

export interface BoardConfig {
  rows: number;
  cols: number;
  pairCount: number; // number of pairs (each pair = 2 tiles)
  valueCount: number; // number of distinct values
  difficulty: Difficulty;
}

export interface PathState {
  start: Pos;
  goal: Pos;
  tiles: Pos[]; // ordered path from start to goal
  revealedCount: number; // how many path tiles are revealed by the tide
}

export interface Board {
  rows: number;
  cols: number;
  tiles: Tile[][]; // [row][col]
  tideLevel: number; // 0..maxTide; tiles with row >= rows - tideLevel are submerged
  maxTide: number;
  difficulty: Difficulty;
  path: PathState;
  matchedPairs: number;
  totalPairs: number;
  selected: Pos | null;
  status: 'playing' | 'won' | 'lost';
}
