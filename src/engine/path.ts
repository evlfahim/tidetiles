import type { Board } from './types';
import { isTileSubmerged } from './board';

// Reveal the next hidden path tile (in start→goal order) that is not
// submerged or matched. Returns true if a tile was revealed.
export function revealNextPathTile(board: Board): boolean {
  for (const p of board.path.tiles) {
    const t = board.tiles[p.row]?.[p.col];
    if (!t) continue;
    if (t.state === 'hidden' && !isTileSubmerged(board, t)) {
      t.state = 'revealed';
      board.path.revealedCount++;
      return true;
    }
  }
  return false;
}

// Reveal up to `count` eligible hidden path tiles (not submerged, not matched).
export function revealNextPathTiles(board: Board, count: number): number {
  let revealed = 0;
  for (const p of board.path.tiles) {
    if (revealed >= count) break;
    const t = board.tiles[p.row]?.[p.col];
    if (!t) continue;
    if (t.state === 'hidden' && !isTileSubmerged(board, t)) {
      t.state = 'revealed';
      board.path.revealedCount++;
      revealed++;
    }
  }
  return revealed;
}

// Reveal every eligible hidden path tile (not submerged, not matched).
export function revealPath(board: Board): number {
  let revealed = 0;
  for (const p of board.path.tiles) {
    const t = board.tiles[p.row]?.[p.col];
    if (!t) continue;
    if (t.state === 'hidden' && !isTileSubmerged(board, t)) {
      t.state = 'revealed';
      board.path.revealedCount++;
      revealed++;
    }
  }
  return revealed;
}

export function pathProgress(board: Board): { revealed: number; total: number; ratio: number } {
  const total = board.path.tiles.length;
  const revealed = board.path.revealedCount;
  return { revealed, total, ratio: total === 0 ? 1 : revealed / total };
}

export function goalRevealed(board: Board): boolean {
  const g = board.path.goal;
  const t = board.tiles[g.row]?.[g.col];
  return !!t && (t.state === 'revealed' || t.state === 'matched');
}
