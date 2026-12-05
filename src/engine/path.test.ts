import { describe, it, expect } from 'vitest';
import { createBoard } from './board';
import { revealNextPathTile, revealNextPathTiles, revealPath, pathProgress, goalRevealed } from './path';
import { riseTide } from './tide';
import type { BoardConfig } from './types';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
}

const config: BoardConfig = { rows: 5, cols: 5, pairCount: 4, valueCount: 4, difficulty: 'calm' };

describe('path reveal', () => {
  it('reveals the first hidden path tile', () => {
    const b = createBoard(config, seededRng(7));
    const first = b.path.tiles[0];
    expect(b.tiles[first.row][first.col].state).toBe('hidden');
    const ok = revealNextPathTile(b);
    expect(ok).toBe(true);
    expect(b.tiles[first.row][first.col].state).toBe('revealed');
    expect(b.path.revealedCount).toBe(1);
  });

  it('reveals path tiles in order and skips submerged ones', () => {
    const b = createBoard(config, seededRng(7));
    // submerge a middle path tile by setting tide so its row is submerged
    const mid = b.path.tiles[Math.floor(b.path.tiles.length / 2)];
    b.tideLevel = b.rows - mid.row; // rows >= mid.row submerged
    const ok = revealNextPathTile(b);
    expect(ok).toBe(true);
    const revealed = b.path.tiles.filter((p) => b.tiles[p.row][p.col].state === 'revealed');
    expect(revealed.length).toBe(1);
    expect(revealed[0].row === mid.row && revealed[0].col === mid.col).toBe(false);
  });

  it('revealPath reveals all eligible hidden path tiles', () => {
    const b = createBoard(config, seededRng(7));
    const n = revealPath(b);
    expect(n).toBe(b.path.tiles.length);
    expect(b.path.revealedCount).toBe(b.path.tiles.length);
    expect(pathProgress(b).ratio).toBe(1);
  });

  it('revealNextPathTiles reveals up to count tiles', () => {
    const b = createBoard(config, seededRng(7));
    const n = revealNextPathTiles(b, 2);
    expect(n).toBe(2);
    expect(b.path.revealedCount).toBe(2);
  });

  it('goalRevealed is true once the goal tile is revealed', () => {
    const b = createBoard(config, seededRng(7));
    expect(goalRevealed(b)).toBe(false);
    revealPath(b);
    expect(goalRevealed(b)).toBe(true);
  });

  it('riseTide reveals a path tile', () => {
    const b = createBoard(config, seededRng(7));
    expect(b.path.revealedCount).toBe(0);
    riseTide(b);
    expect(b.path.revealedCount).toBeGreaterThanOrEqual(1);
  });
});

describe('goal tile reveal despite submersion', () => {
  it('reveals the goal tile even when its row is submerged', () => {
    const b = createBoard({ rows: 4, cols: 4, pairCount: 4, valueCount: 4, difficulty: 'calm' }, seededRng(11));
    b.tideLevel = 2; // row 3 (goal) submerged
    const g = b.path.goal;
    const t = b.tiles[g.row][g.col];
    expect(t.isGoal).toBe(true);
    // goal tile is not submerged
    expect(t.state).not.toBe('submerged');
    // reveal path tiles; goal should become revealed
    revealPath(b);
    expect(t.state === 'revealed' || t.state === 'matched').toBe(true);
  });
});
