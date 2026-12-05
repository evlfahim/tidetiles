# TideTiles

A browser tile-matching game where a rising tide progressively reveals hidden paths across the board — matching tiles is about navigating and revealing, not just flipping pairs.

![TideTiles desktop](docs/screenshots/desktop.png)

![TideTiles mobile](docs/screenshots/mobile.png)

## Why TideTiles is better

| Alternative | Limitation | TideTiles |
| --- | --- | --- |
| Generic memory-match games (e.g. Tile-Matcher-Game) | No spatial/environmental mechanic | Water is the core mechanic: tide level drives visibility and win conditions |
| Tetris-style tile games | Static grid, no dynamic environment | Rising tide changes what is playable over time |
| Peer-to-peer/cooperative tile games | No single-player depth | Focused single-player loop with difficulty tiers and a timer |
| Lightweight 2048/24-point mini-games | Shallow single-mechanic play | Matching + reveal + survival-against-tide in one loop |

## Features

- Grid board of tiles with a rising tide that submerges tiles over time
- Matching a pair reveals/clears tiles and holds the tide locally
- Hidden path mechanic: tide-revealed tiles form a path to the goal tile
- Title screen, difficulty select (calm / moderate / storm), game screen, win/lose screens with play-again and main-menu buttons
- Timer and tide-rise timer; victory (path cleared / goal reached) and defeat (board flooded) states
- Score with time and tide bonuses; high scores persisted via localStorage
- Responsive layout that fits most screens without resizing
- Unit-tested, DOM-free core engine (Vitest) independent of the UI

## Install and run

```bash
npm install
npm run dev
```

Then open the printed local URL (Vite default: http://localhost:5173).

## Tests

```bash
npm test
```

Runs the Vitest suite over the engine (board, matching, tide, path, endgame, scores, scoring).

## Build

```bash
npm run build
```

Type-checks with `tsc` and produces a static production build in `dist/` (GitHub Pages-compatible). Preview with `npm run preview`.

## Becoming a plugin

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

const result = selectTile(board, row, col); // user clicks a tile
const tide = riseTide(board);               // tide rises on a timer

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
- `computeScore(board, elapsedMs)` — matched pairs + time/tide bonus
- `loadHighScores` / `getHighScore` / `saveScore` — localStorage-backed high scores (injectable `StorageLike`)
- `DIFFICULTIES` — calm / moderate / storm tier configs

## Project layout

```
src/engine/   framework-agnostic game logic (+ unit tests)
src/ui/       thin DOM shell (screens + controller)
```
