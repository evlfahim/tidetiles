import { describe, it, expect } from 'vitest';
import { createBoard } from './board';
import { riseTide, isFlooded } from './tide';
import { selectTile } from './matching';
import type { BoardConfig } from './types';

function seededRng(seed: number) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

const cfg: BoardConfig = { rows: 4, cols: 4, pairCount: 4, valueCount: 4, difficulty: 'calm' };

describe('riseTide', () => {
  it('raises tide level by one', () => {
    const b = createBoard(cfg, seededRng(1));
    const r = riseTide(b);
    expect(r.kind).toBe('risen');
    expect(b.tideLevel).toBe(1);
  });

  it('submerges hidden tiles in the newly-submerged row', () => {
    const b = createBoard(cfg, seededRng(1));
    const r = riseTide(b);
    expect(r.kind).toBe('risen');
    if (r.kind === 'risen') {
      expect(r.newlySubmerged.length).toBe(3); // one row of 4, goal excluded
      expect(r.newlySubmerged.every((t) => t.row === 3 && !t.isGoal)).toBe(true);
    }
    expect(b.tiles[3].every((t) => t.state === 'submerged' || t.isGoal)).toBe(true);
  });

  it('keeps matched tiles matched in submerged rows', () => {
    const b = createBoard(cfg, seededRng(1));
    // find a pair and match it
    const values = new Map<number, { row: number; col: number }[]>();
    for (const row of b.tiles) for (const t of row) {
      if (t.value > 0) {
        if (!values.has(t.value)) values.set(t.value, []);
        values.get(t.value)!.push({ row: t.row, col: t.col });
      }
    }
    const pair = [...values.values()][0];
    selectTile(b, pair[0].row, pair[0].col);
    selectTile(b, pair[1].row, pair[1].col);
    // force tide to submerge row containing one of the matched tiles
    b.tideLevel = b.rows - 1 - Math.min(pair[0].row, pair[1].row); // ensure row of pair[0] submerged
    // simpler: just set tideLevel so that row of pair[0] is submerged
    b.tideLevel = b.rows - pair[0].row;
    const r = riseTide(b);
    // matched tile should remain matched
    expect(b.tiles[pair[0].row][pair[0].col].state).toBe('matched');
    expect(r.kind === 'risen' || r.kind === 'flooded').toBe(true);
  });

  it('clears selection if the selected tile is submerged', () => {
    const b = createBoard(cfg, seededRng(1));
    // select a tile in the bottom row
    const bottom = b.tiles[3].find((t) => t.value > 0);
    if (bottom) {
      selectTile(b, 3, bottom.col);
      expect(b.selected).not.toBeNull();
      riseTide(b);
      expect(b.selected).toBeNull();
    }
  });

  it('floods the board at maxTide and sets status lost', () => {
    const b = createBoard(cfg, seededRng(1));
    b.maxTide = 2;
    riseTide(b);
    const r = riseTide(b);
    expect(r.kind).toBe('flooded');
    expect(b.status).toBe('lost');
    expect(isFlooded(b)).toBe(true);
  });

  it('ignores rise when game is over', () => {
    const b = createBoard(cfg, seededRng(1));
    b.status = 'lost';
    const r = riseTide(b);
    expect(r.kind).toBe('ignored');
    expect(b.tideLevel).toBe(0);
  });
});
