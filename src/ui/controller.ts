import type { Board, Difficulty } from '../engine/types';
import { DIFFICULTIES } from '../engine/types';
import { createBoard } from '../engine/board';
import { selectTile } from '../engine/matching';
import { riseTide } from '../engine/tide';
import { renderTitle, renderDifficulty, renderGame, renderEnd, type Screen } from './screens';
import { saveScore } from '../engine/scores';
import { computeScore } from '../engine/scoring';

const app = document.querySelector<HTMLDivElement>('#app')!;

let screen: Screen = 'title';
let board: Board | null = null;
let difficulty: Difficulty = 'moderate';
let elapsedMs = 0;
let lastHighScore = 0;
let lastIsNewHigh = false;
let startTime = 0;
let lastRenderedSecond = -1;
let tideTimer: number | null = null;
let tickTimer: number | null = null;

function clearTimers() {
  if (tideTimer !== null) { window.clearInterval(tideTimer); tideTimer = null; }
  if (tickTimer !== null) { window.clearInterval(tickTimer); tickTimer = null; }
}

function startGame(diff: Difficulty) {
  difficulty = diff;
  board = createBoard({ rows: 6, cols: 6, pairCount: 8, valueCount: 4, difficulty: diff });
  elapsedMs = 0;
  startTime = Date.now();
  screen = 'game';
  clearTimers();
  tideTimer = window.setInterval(() => {
    if (!board || board.status !== 'playing') return;
    riseTide(board);
    if (board.status !== 'playing') endGame();
    render();
  }, DIFFICULTIES[diff].tideRiseIntervalMs);
  lastRenderedSecond = -1;
  tickTimer = window.setInterval(() => {
    if (!board || board.status !== 'playing') return;
    elapsedMs = Date.now() - startTime;
    const sec = Math.floor(elapsedMs / 1000);
    if (sec !== lastRenderedSecond) { lastRenderedSecond = sec; render(); }
  }, 250);
  render();
}

function endGame() {
  clearTimers();
  if (board) {
    elapsedMs = Date.now() - startTime;
    const r = saveScore(board.difficulty, score());
    lastHighScore = r.highScore;
    lastIsNewHigh = r.isNew;
  }
  screen = 'end';
}

function score(): number {
  return board ? computeScore(board, elapsedMs) : 0;
}

function render() {
  if (screen === 'title') app.innerHTML = renderTitle();
  else if (screen === 'difficulty') app.innerHTML = renderDifficulty();
  else if (screen === 'game' && board) app.innerHTML = renderGame(board, elapsedMs, score());
  else if (screen === 'end' && board) app.innerHTML = renderEnd(board, elapsedMs, score(), lastHighScore, lastIsNewHigh);
}

function onClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const actionEl = target.closest<HTMLElement>('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'play') { screen = 'difficulty'; render(); return; }
    if (action === 'back') { screen = 'title'; render(); return; }
    if (action === 'difficulty') { startGame(actionEl.dataset.difficulty as Difficulty); return; }
    if (action === 'quit') { clearTimers(); screen = 'title'; board = null; render(); return; }
    if (action === 'play-again') { startGame(difficulty); return; }
    if (action === 'main-menu') { clearTimers(); screen = 'title'; board = null; render(); return; }
    return;
  }
  const tileEl = target.closest<HTMLElement>('.tile');
  if (tileEl && board && screen === 'game') {
    const row = Number(tileEl.dataset.row);
    const col = Number(tileEl.dataset.col);
    selectTile(board, row, col);
    if (board.status !== 'playing') endGame();
    render();
  }
}

app.addEventListener('click', onClick);
render();
