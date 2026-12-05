import { describe, it, expect } from 'vitest';
import { createBoard, generatePath, isSubmerged, submergedTiles, getTile } from './board';
import type { BoardConfig } from './types';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const config: BoardConfig = { rows: 4, cols: 4, pairCount: 6, valueCount: 3, difficulty: 'calm' };

describe('generatePath', () => {
  it('produces a monotonic path from (0,0) to bottom-right', () => {
    const rng = seededRng(42);
    const path = generatePath(4, 4, rng);
    expect(path[0]).toEqual({ row: 0, col: 0 });
    expect(path[path.length - 1]).toEqual({ row: 3, col: 3 });
    for (let i = 1; i < path.length; i++) {
      const dRow = path[i].row - path[i - 1].row;
      const dCol = path[i].col - path[i - 1].col;
      expect(dRow === 1 && dCol === 0 || dRow === 0 && dCol === 1).toBe(true);
    }
  });
});

describe('createBoard', () => {
  it('creates a grid of the right dimensions', () => {
    const b = createBoard(config, seededRng(1));
    expect(b.rows).toBe(4);
    expect(b.cols).toBe(4);
    expect(b.tiles.length).toBe(4);
    expect(b.tiles[0].length).toBe(4);
  });

  it('creates exactly pairCount pairs of tiles', () => {
    const b = createBoard(config, seededRng(2));
    const values: number[] = [];
    for (const row of b.tiles) for (const t of row) if (t.value > 0) values.push(t.value);
    expect(values.length).toBe(12);
    const counts = new Map<number, number>();
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    // 6 pairs cycling through 3 values => 2 pairs (4 tiles) per value
    expect(counts.size).toBe(3);
    for (const [, c] of counts) expect(c).toBe(4);
  });

  it('marks path tiles and the goal tile', () => {
    const b = createBoard(config, seededRng(3));
    const pathSet = new Set(b.path.tiles.map((p) => `${p.row},${p.col}`));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      expect(b.tiles[r][c].isPath).toBe(pathSet.has(`${r},${c}`));
    }
    expect(b.tiles[3][3].isGoal).toBe(true);
    expect(b.path.goal).toEqual({ row: 3, col: 3 });
  });

  it('starts with tideLevel 0 and status playing', () => {
    const b = createBoard(config, seededRng(4));
    expect(b.tideLevel).toBe(0);
    expect(b.status).toBe('playing');
    expect(b.matchedPairs).toBe(0);
    expect(b.totalPairs).toBe(6);
  });

  it('throws when pairCount exceeds board capacity', () => {
    expect(() => createBoard({ ...config, pairCount: 9 }, seededRng(5))).toThrow();
  });
});

describe('submersion', () => {
  it('submerges bottom rows based on tideLevel', () => {
    const b = createBoard(config, seededRng(6));
    b.tideLevel = 2;
    expect(isSubmerged(b, 3)).toBe(true);
    expect(isSubmerged(b, 2)).toBe(true);
    expect(isSubmerged(b, 1)).toBe(false);
    expect(submergedTiles(b).length).toBe(7); // goal tile excluded
  });

  it('getTile returns tile or undefined', () => {
    const b = createBoard(config, seededRng(7));
    expect(getTile(b, 0, 0)?.row).toBe(0);
    expect(getTile(b, 9, 9)).toBeUndefined();
  });
});
