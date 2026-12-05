import type { Board, Difficulty } from '../engine/types';
import { DIFFICULTIES } from '../engine/types';
import { pathProgress } from '../engine/path';
import { getHighScore } from '../engine/scores';

export type Screen = 'title' | 'difficulty' | 'game' | 'end';

export function renderTitle(): string {
  return `
    <div class="screen">
      <h1 class="logo">TideTiles</h1>
      <p class="tagline">A tile-matching game where the rising tide reveals hidden paths.</p>
      <button class="btn btn-primary" data-action="play">Play</button>
    </div>`;
}

export function renderDifficulty(): string {
  const buttons = (Object.keys(DIFFICULTIES) as Difficulty[])
    .map((d) => `<button class="btn btn-diff" data-action="difficulty" data-difficulty="${d}">
        <span class="diff-label">${DIFFICULTIES[d].label}</span>
        <span class="diff-meta">rise every ${DIFFICULTIES[d].tideRiseIntervalMs / 1000}s · best ${getHighScore(d)}</span>
      </button>`)
    .join('');
  return `
    <div class="screen">
      <h2>Choose difficulty</h2>
      <div class="diff-list">${buttons}</div>
      <button class="btn btn-ghost" data-action="back">Back</button>
    </div>`;
}

function tileHtml(t: Board['tiles'][number][number], isSelected: boolean): string {
  const classes = ['tile'];
  if (t.state === 'matched') classes.push('matched');
  else if (t.state === 'revealed') classes.push('revealed');
  else if (t.state === 'submerged') classes.push('submerged');
  else classes.push('hidden');
  if (t.isPath) classes.push('path');
  if (t.isGoal) classes.push('goal');
  if (isSelected) classes.push('selected');
  const showValue = t.state === 'revealed' || t.state === 'matched';
  const content = showValue && t.value > 0 ? `<span class="tile-value">${t.value}</span>` : (t.isGoal ? '<span class="tile-goal">★</span>' : '');
  return `<button class="${classes.join(' ')}" data-row="${t.row}" data-col="${t.col}" ${t.value <= 0 ? 'disabled' : ''}>${content}</button>`;
}

export function renderGame(board: Board, elapsedMs: number, score: number): string {
  const diff = DIFFICULTIES[board.difficulty];
  const prog = pathProgress(board);
  const secs = Math.floor(elapsedMs / 1000);
  const time = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const rows = board.tiles.map((row) =>
    row.map((t) => tileHtml(t, !!board.selected && board.selected.row === t.row && board.selected.col === t.col)).join('')
  ).join('');
  return `
    <div class="screen game-screen">
      <header class="hud">
        <div class="hud-item"><span class="hud-label">Score</span><span class="hud-value">${score}</span></div>
        <div class="hud-item"><span class="hud-label">Time</span><span class="hud-value">${time}</span></div>
        <div class="hud-item"><span class="hud-label">Tide</span><span class="hud-value">${board.tideLevel}/${board.maxTide}</span></div>
        <div class="hud-item"><span class="hud-label">Path</span><span class="hud-value">${prog.revealed}/${prog.total}</span></div>
      </header>
      <div class="board-wrap" style="--cols:${board.cols};--rows:${board.rows}">
        <div class="board">${rows}</div>
        <div class="tide-overlay" style="height:${(board.tideLevel / board.maxTide) * 100}%"></div>
      </div>
      <div class="game-footer">
        <span class="diff-badge">${diff.label}</span>
        <button class="btn btn-ghost" data-action="quit">Quit</button>
      </div>
    </div>`;
}

export function renderEnd(board: Board, elapsedMs: number, score: number, highScore?: number, isNewHigh?: boolean): string {
  const won = board.status === 'won';
  const secs = Math.floor(elapsedMs / 1000);
  const time = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  return `
    <div class="screen">
      <h2 class="end-title ${won ? 'won' : 'lost'}">${won ? 'Path Cleared!' : 'Board Flooded'}</h2>
      <p class="end-sub">${won ? 'The tide revealed the path to the goal.' : 'The tide rose too high.'}</p>
      <div class="end-stats">
        <div class="hud-item"><span class="hud-label">Score</span><span class="hud-value">${score}</span></div>
        <div class="hud-item"><span class="hud-label">Time</span><span class="hud-value">${time}</span></div>
        <div class="hud-item"><span class="hud-label">Pairs</span><span class="hud-value">${board.matchedPairs}/${board.totalPairs}</span></div>
        <div class="hud-item"><span class="hud-label">Best</span><span class="hud-value">${highScore ?? score}</span></div>
      </div>
      ${isNewHigh ? '<p class="new-high">New high score!</p>' : ''}
      <div class="end-actions">
        <button class="btn btn-primary" data-action="play-again">Play again</button>
        <button class="btn btn-ghost" data-action="main-menu">Main menu</button>
      </div>
    </div>`;
}
