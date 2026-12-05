import type { Board, Pos, Tile } from './types';
import { isTileSubmerged } from './board';
import { updateStatus } from './endgame';

export type MatchResult =
  | { kind: 'selected'; tile: Tile }
  | { kind: 'matched'; tiles: [Tile, Tile] }
  | { kind: 'mismatch'; first: Tile; second: Tile }
  | { kind: 'ignored'; reason: string };

function key(p: Pos): string { return `${p.row},${p.col}`; }

export function selectTile(board: Board, row: number, col: number): MatchResult {
  if (board.status !== 'playing') return { kind: 'ignored', reason: 'game over' };
  const tile = board.tiles[row]?.[col];
  if (!tile) return { kind: 'ignored', reason: 'no tile' };
  if (tile.value <= 0) return { kind: 'ignored', reason: 'empty cell' };
  if (tile.state === 'matched') return { kind: 'ignored', reason: 'already matched' };
  if (isTileSubmerged(board, tile)) return { kind: 'ignored', reason: 'submerged' };

  // Deselect if clicking the same tile
  if (board.selected && board.selected.row === row && board.selected.col === col) {
    tile.state = 'hidden';
    board.selected = null;
    return { kind: 'ignored', reason: 'deselected' };
  }

  if (!board.selected) {
    board.selected = { row, col };
    tile.state = 'revealed';
    return { kind: 'selected', tile };
  }

  const sel = board.selected;
  const first = board.tiles[sel.row][sel.col];
  board.selected = null;

  if (first.value === tile.value) {
    first.state = 'matched';
    tile.state = 'matched';
    board.matchedPairs++;
    updateStatus(board);
    return { kind: 'matched', tiles: [first, tile] };
  }

  // mismatch: flip both back
  first.state = 'hidden';
  tile.state = 'hidden';
  return { kind: 'mismatch', first, second: tile };
}

export function resetSelection(board: Board): void {
  if (board.selected) {
    const t = board.tiles[board.selected.row][board.selected.col];
    if (t && t.state === 'revealed') t.state = 'hidden';
    board.selected = null;
  }
}

export function revealedTiles(board: Board): Tile[] {
  const out: Tile[] = [];
  for (const row of board.tiles) for (const t of row) if (t.state === 'revealed') out.push(t);
  return out;
}

export function matchedTiles(board: Board): Tile[] {
  const out: Tile[] = [];
  for (const row of board.tiles) for (const t of row) if (t.state === 'matched') out.push(t);
  return out;
}

export function remainingPairs(board: Board): number {
  return board.totalPairs - board.matchedPairs;
}

export function isComplete(board: Board): boolean {
  return board.matchedPairs >= board.totalPairs;
}

export function tileKey(t: Tile): string { return key({ row: t.row, col: t.col }); }
