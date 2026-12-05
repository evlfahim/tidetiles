import type { Board, BoardConfig, Pos, Tile, PathState } from './types';
import { DIFFICULTIES } from './types';

export function posEquals(a: Pos, b: Pos): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isSubmerged(board: Board, row: number): boolean {
  return row >= board.rows - board.tideLevel;
}

// The goal tile is never submerged: it must remain reachable/revealable.
export function isTileSubmerged(board: Board, tile: Tile): boolean {
  if (tile.isGoal) return false;
  return isSubmerged(board, tile.row);
}

// Monotonic path (down/right only) from start to goal.
export function generatePath(rows: number, cols: number, rng: () => number): Pos[] {
  const path: Pos[] = [{ row: 0, col: 0 }];
  let row = 0;
  let col = 0;
  while (row < rows - 1 || col < cols - 1) {
    const canDown = row < rows - 1;
    const canRight = col < cols - 1;
    if (canDown && canRight) {
      if (rng() < 0.5) row++;
      else col++;
    } else if (canDown) row++;
    else col++;
    path.push({ row, col });
  }
  return path;
}

export function createBoard(config: BoardConfig, rng: () => number = Math.random): Board {
  const { rows, cols, pairCount, valueCount, difficulty } = config;
  const diff = DIFFICULTIES[difficulty];
  const path = generatePath(rows, cols, rng);
  const pathSet = new Set(path.map((p) => `${p.row},${p.col}`));
  const totalTiles = rows * cols;
  const pairTiles = pairCount * 2;
  if (pairTiles > totalTiles) throw new Error('pairCount too large for board');

  // Choose which cells hold pair tiles (random subset), rest are empty/path-only
  const cells: Pos[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ row: r, col: c });
  // shuffle
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const pairCells = new Set(cells.slice(0, pairTiles).map((p) => `${p.row},${p.col}`));

  // Assign values: pairCount pairs, cycling through valueCount values
  const values: number[] = [];
  for (let i = 0; i < pairCount; i++) {
    const v = (i % valueCount) + 1;
    values.push(v, v);
  }
  // shuffle values
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }

  const tiles: Tile[][] = [];
  let tileId = 0;
  let valueIdx = 0;
  for (let r = 0; r < rows; r++) {
    const row: Tile[] = [];
    for (let c = 0; c < cols; c++) {
      const key = `${r},${c}`;
      const isPath = pathSet.has(key);
      const isGoal = r === rows - 1 && c === cols - 1;
      const hasPair = pairCells.has(key);
      const value = hasPair ? values[valueIdx++] : 0;
      row.push({
        id: tileId++,
        value,
        row: r,
        col: c,
        state: 'hidden',
        isGoal,
        isPath,
      });
    }
    tiles.push(row);
  }

  const pathState: PathState = {
    start: { row: 0, col: 0 },
    goal: { row: rows - 1, col: cols - 1 },
    tiles: path,
    revealedCount: 0,
  };

  return {
    rows,
    cols,
    tiles,
    tideLevel: 0,
    maxTide: diff.maxTide,
    difficulty,
    path: pathState,
    matchedPairs: 0,
    totalPairs: pairCount,
    selected: null,
    status: 'playing',
  };
}

export function getTile(board: Board, row: number, col: number): Tile | undefined {
  return board.tiles[row]?.[col];
}

export function submergedTiles(board: Board): Tile[] {
  const out: Tile[] = [];
  for (let r = 0; r < board.rows; r++) {
    if (isSubmerged(board, r)) {
      for (let c = 0; c < board.cols; c++) {
        const t = board.tiles[r][c];
        if (!t.isGoal) out.push(t);
      }
    }
  }
  return out;
}
