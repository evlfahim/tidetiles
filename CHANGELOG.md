# Changelog

All notable changes to this project are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-12-05

### Added
- Grid board of tiles with a rising tide level that submerges tiles over time
- Tile matching (flip, match, mismatch, clear) with reveal/clear on match
- Hidden path mechanic: tide-revealed tiles form a path toward the goal tile
- Goal tile excluded from submersion so the win condition is reachable
- Multiple path tiles revealed per tide rise so path progress can reach 100%
- Win/lose conditions: victory (path cleared / goal reached) vs board flooded
- Title screen, difficulty select (calm / moderate / storm), game screen, win/lose screens with play-again and main-menu buttons
- Timer and tide-rise timer
- Score with time and tide bonuses (matched pairs + time bonus + tide margin bonus)
- High-score persistence via localStorage, per difficulty tier
- Responsive layout that fits most screens without resizing
- DOM-free, unit-tested core engine (board, matching, tide, path, endgame, scores, scoring)
- Static production build (Vite + TypeScript), GitHub Pages-compatible
