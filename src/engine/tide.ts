import type { Board, Tile } from './types';
import { revealNextPathTiles } from './path';
import { updateStatus } from './endgame';

export type TideResult =
  | { kind: 'risen'; tideLevel: number; newlySubmerged: Tile[] }
  | { kind: 'flooded'; tideLevel: number }
  | { kind: 'ignored'; reason: string };

// Raise the tide by one level. Tiles in newly-submerged rows (hidden/revealed)
// become 'submerged'. Matched tiles stay matched. If the tide reaches maxTide,
// the board is flooded and the game is lost.
export function riseTide(board: Board): TideResult {
  if (board.status !== 'playing') return { kind: 'ignored', reason: 'game over' };

  const prevLevel = board.tideLevel;
  board.tideLevel = Math.min(board.tideLevel + 1, board.maxTide);
  const newlySubmerged: Tile[] = [];

  for (let r = 0; r < board.rows; r++) {
    if (r >= board.rows - board.tideLevel && r < board.rows - prevLevel) {
      for (let c = 0; c < board.cols; c++) {
        const t = board.tiles[r][c];
        if (t.isGoal) continue;
        if (t.state === 'hidden' || t.state === 'revealed') {
          t.state = 'submerged';
          newlySubmerged.push(t);
        }
      }
    }
  }

  // Clear selection if it was submerged
  if (board.selected) {
    const sel = board.tiles[board.selected.row]?.[board.selected.col];
    if (!sel || sel.state === 'submerged') board.selected = null;
  }

  revealNextPathTiles(board, 2);

  updateStatus(board);
  if (board.status !== 'playing') {
    return { kind: 'flooded', tideLevel: board.tideLevel };
  }

  return { kind: 'risen', tideLevel: board.tideLevel, newlySubmerged };
}

export function isFlooded(board: Board): boolean {
  return board.tideLevel >= board.maxTide;
}
