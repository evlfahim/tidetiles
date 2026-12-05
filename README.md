# TideTiles

A browser tile-matching game where a rising tide progressively reveals hidden paths across the board. Matching tiles is about navigating and revealing, not just flipping pairs.

## How to run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (Vite default: http://localhost:5173).

## How to test

```bash
npm test
```

Runs the Vitest suite (engine unit tests: board, matching, tide, path, endgame, scores).

## How to build

```bash
npm run build
```

Type-checks with `tsc` and produces a static production build in `dist/` (GitHub Pages-compatible). Preview it with `npm run preview`.

## How to turn the engine into a plugin

All game logic lives in `src/engine/` — a framework-agnostic, DOM-free module. The UI (`src/ui/`) is a thin shell over it. To expose it as a plugin (e.g. `tidetiles-engine`):

1. Publish `src/engine/` as a package (the barrel `src/engine/index.ts` re-exports everything).
2. Any host imports it and drives the game:

```ts
import {
  createBoard, selectTile, riseTide,
  pathProgress, isWon, isLost,
  loadHighScores, saveScore,
} from 'tidetiles-engine';

const board = createBoard({ rows: 6, cols: 6, pairCount: 8, valueCount: 8, difficulty: 'moderate' });

// user clicks a tile
const result = selectTile(board, row, col);

// tide rises on a timer
const tide = riseTide(board);

// read state to render
const { revealed, total, ratio } = pathProgress(board);
const won = isWon(board);
const lost = isLost(board);
```

3. The host owns rendering and timers; the engine owns all rules. No DOM is required inside the engine, so it runs in browsers, Node, or any other host.

### Engine API surface

- `createBoard(config, rng?)` — build a board (`Board`)
- `selectTile(board, row, col)` — flip/match/mismatch; returns a `MatchResult`
- `riseTide(board)` — advance the tide one level; returns a `TideResult`
- `pathProgress(board)` — `{ revealed, total, ratio }`
- `checkWin` / `checkLose` / `updateStatus` / `isWon` / `isLost` — end-game state
- `loadHighScores` / `getHighScore` / `saveScore` — localStorage-backed high scores (injectable `StorageLike`)
- `DIFFICULTIES` — calm / moderate / storm tier configs

## Project layout

```
src/engine/   framework-agnostic game logic (+ unit tests)
src/ui/       thin DOM shell (screens + controller)
```
