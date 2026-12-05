# TideTiles

> A browser tile-matching game where rising tide levels progressively reveal hidden paths across the board, so matching tiles is about navigating and revealing, not just flipping pairs.

Task: TideTiles: browser tile-matching where tide levels reveal hidden paths; better than generic tile-matching by making water the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic memory-match games (ChrisChicas/Tile-Matcher-Game): no spatial/environmental mechanic — TideTiles makes water the core mechanic, with tide level driving visibility and win conditions
- Tetris-style tile games (rafgarciaa/Tetris, vsasvipul0605/Tetris-Game): static grids with no dynamic environment — TideTiles adds a rising tide that changes what is playable over time
- Peer-to-peer/cooperative tile games (frustra/tetrus): no single-player depth — TideTiles keeps a focused single-player loop with difficulty tiers and a timer
- Lightweight 2048/24-point mini-games (Cadmusyiu/mini-games, Cmeng228/liankan-game): shallow single-mechanic play — TideTiles combines matching, reveal, and survival-against-tide in one loop

## Features
- Grid board of tiles with a rising tide level that submerges tiles over time
- Matching a pair of tiles reveals/clears the tiles and lowers or holds the tide locally
- Hidden path mechanic: tiles revealed by the tide form a path to the goal tile
- Title screen, difficulty select (calm/moderate/storm), game screen, win/lose screens with play-again and main-menu buttons
- Timer and tide-rise timer with victory (path cleared/goal reached) and defeat (tide floods board) states
- Score and high-score persistence via localStorage
- Responsive layout that fits most screens without resizing
- Unit-tested core game engine (matching, tide, path logic) independent of DOM

## Stack
Plain web: TypeScript + Vite + Vitest, vanilla DOM rendering (no paid services); GitHub Pages-compatible static build

## Becoming a plugin
Core logic lives in a framework-agnostic engine module (src/engine/) with no DOM dependencies; the UI is a thin shell over it. To wrap as a plugin, expose the engine as a package (e.g. tidetiles-engine) with a start/step/match/tide API and let any host render the state — same pattern as the canvas/DOM split in rafgarciaa/Tetris.

## Steps
- [x] 1. Scaffold project: npm create vite (vanilla-ts), add Vitest, configure npm scripts (dev/build/test), commit
- [x] 2. Write engine types and board model (grid, tile values, tide level, path state) with unit tests
- [x] 3. Implement matching logic (flip, match, mismatch, clear) with unit tests
- [x] 4. Implement tide-rise mechanic (level increases over time, submerges tiles) with unit tests
- [x] 5. Implement hidden-path reveal logic (tide reveals path tiles toward goal) with unit tests
- [x] 6. Implement win/lose conditions (goal reached vs board flooded) with unit tests
- [x] 7. Build UI shell: title screen, difficulty select, game screen, win/lose screens with play-again and main-menu buttons
- [x] 8. Wire UI to engine via a thin controller; render board, tide overlay, timer, score
- [x] 9. Add localStorage high scores and difficulty tiers (calm/moderate/storm)
- [x] 10. Add responsive CSS so tiles fit most screens without resizing
- [x] 11. Add end-game screens with play-again/main-menu and verify full loop in browser
- [x] 12. Run full test suite and production build; fix any failures
- [x] 13. Write README: how to run locally (npm install && npm run dev), how to test, how to build, and how to turn the engine into a plugin (import tidetiles-engine, drive it from any host)
- [x] 14. Fix goal-tile reveal logic so the goal tile (or the path to it) is revealed by the tide/matching despite submersion, e.g. exclude the goal row from submersion or reveal it at a fixed tide level
- [ ] 15. Reveal multiple path tiles per tide rise (or reveal the full path as tide advances) so pathProgress can reach 100% before the board floods
- [ ] 16. Add a time/tide bonus to score so matching speed matters beyond matchedPairs*100
- [ ] 17. Align the tide overlay height/rows with the engine's bottom-up submersion and avoid re-rendering every 250ms when idle
