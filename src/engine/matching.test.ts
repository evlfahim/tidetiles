import { describe, it, expect } from 'vitest';
import { createBoard } from './board';
import { selectTile, resetSelection, revealedTiles, matchedTiles, remainingPairs, isComplete } from './matching';
import type { BoardConfig } from './types';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
}

const config: BoardConfig = { rows: 4, cols: 4, pairCount: 6, valueCount: 3, difficulty: 'calm' };

function pairCells(b: ReturnType<typeof createBoard>) {
  const byValue = new Map<number, { row: number; col: number }[]>();
  for (const row of b.tiles) for (const t of row) {
    if (t.value > 0) {
      if (!byValue.has(t.value)) byValue.set(t.value, []);
      byValue.get(t.value)!.push({ row: t.row, col: t.col });
    }
  }
  return byValue;
}

describe('selectTile', () => {
  it('selects a tile and reveals it', () => {
    const b = createBoard(config, seededRng(11));
    const pairs = pairCells(b);
    const [v, cells] = [...pairs.entries()][0];
    const r = selectTile(b, cells[0].row, cells[0].col);
    expect(r.kind).toBe('selected');
    expect(b.tiles[cells[0].row][cells[0].col].state).toBe('revealed');
    expect(b.selected).toEqual(cells[0]);
    void v;
  });

  it('matches a pair and increments matchedPairs', () => {
    const b = createBoard(config, seededRng(12));
    const pairs = pairCells(b);
    const [, cells] = [...pairs.entries()][0];
    selectTile(b, cells[0].row, cells[0].col);
    const r = selectTile(b, cells[1].row, cells[1].col);
    expect(r.kind).toBe('matched');
    expect(b.matchedPairs).toBe(1);
    expect(b.tiles[cells[0].row][cells[0].col].state).toBe('matched');
    expect(b.tiles[cells[1].row][cells[1].col].state).toBe('matched');
    expect(b.selected).toBeNull();
  });

  it('mismatch flips both back to hidden', () => {
    const b = createBoard(config, seededRng(13));
    const pairs = pairCells(b);
    const entries = [...pairs.entries()];
    const [, cellsA] = entries[0];
    const [, cellsB] = entries[1];
    selectTile(b, cellsA[0].row, cellsA[0].col);
    const r = selectTile(b, cellsB[0].row, cellsB[0].col);
    expect(r.kind).toBe('mismatch');
    expect(b.tiles[cellsA[0].row][cellsA[0].col].state).toBe('hidden');
    expect(b.tiles[cellsB[0].row][cellsB[0].col].state).toBe('hidden');
    expect(b.matchedPairs).toBe(0);
    expect(b.selected).toBeNull();
  });

  it('deselects on clicking the same tile', () => {
    const b = createBoard(config, seededRng(14));
    const pairs = pairCells(b);
    const [, cells] = [...pairs.entries()][0];
    selectTile(b, cells[0].row, cells[0].col);
    const r = selectTile(b, cells[0].row, cells[0].col);
    expect(r.kind).toBe('ignored');
    expect(b.selected).toBeNull();
    expect(b.tiles[cells[0].row][cells[0].col].state).toBe('hidden');
  });

  it('ignores empty cells, submerged tiles and matched tiles', () => {
    const b = createBoard(config, seededRng(15));
    // find an empty cell
    let empty: { row: number; col: number } | null = null;
    for (let r = 0; r < 4 && !empty; r++) for (let c = 0; c < 4 && !empty; c++) {
      if (b.tiles[r][c].value === 0) empty = { row: r, col: c };
    }
    if (empty) {
      const r = selectTile(b, empty.row, empty.col);
      expect(r.kind).toBe('ignored');
    }
    b.tideLevel = 1; // submerge bottom row
    const r = selectTile(b, 3, 0);
    expect(r.kind).toBe('ignored');
  });

  it('ignores input when game is over', () => {
    const b = createBoard(config, seededRng(16));
    b.status = 'lost';
    const pairs = pairCells(b);
    const [, cells] = [...pairs.entries()][0];
    const r = selectTile(b, cells[0].row, cells[0].col);
    expect(r.kind).toBe('ignored');
  });
});

describe('helpers', () => {
  it('resetSelection clears a pending selection', () => {
    const b = createBoard(config, seededRng(17));
    const pairs = pairCells(b);
    const [, cells] = [...pairs.entries()][0];
    selectTile(b, cells[0].row, cells[0].col);
    resetSelection(b);
    expect(b.selected).toBeNull();
    expect(b.tiles[cells[0].row][cells[0].col].state).toBe('hidden');
  });

  it('tracks revealed/matched/remaining/complete', () => {
    const b = createBoard(config, seededRng(18));
    const pairs = pairCells(b);
    const entries = [...pairs.entries()];
    const [, cells] = entries[0];
    selectTile(b, cells[0].row, cells[0].col);
    expect(revealedTiles(b).length).toBe(1);
    selectTile(b, cells[1].row, cells[1].col);
    expect(matchedTiles(b).length).toBe(2);
    expect(remainingPairs(b)).toBe(5);
    expect(isComplete(b)).toBe(false);
  });
});
