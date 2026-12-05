import type { Board } from './types';
import { goalRevealed } from './path';
import { isFlooded } from './tide';

// Win: the goal tile is revealed or matched (path reached).
export function checkWin(board: Board): boolean {
  if (board.status !== 'playing') return board.status === 'won';
  if (goalRevealed(board)) {
    board.status = 'won';
    return true;
  }
  return false;
}

// Lose: tide has flooded the board (tideLevel >= maxTide).
export function checkLose(board: Board): boolean {
  if (board.status !== 'playing') return board.status === 'lost';
  if (isFlooded(board)) {
    board.status = 'lost';
    return true;
  }
  return false;
}

// Evaluate both conditions; returns the resulting status.
export function updateStatus(board: Board): 'playing' | 'won' | 'lost' {
  if (board.status !== 'playing') return board.status;
  if (isFlooded(board)) {
    board.status = 'lost';
    return 'lost';
  }
  if (goalRevealed(board)) {
    board.status = 'won';
    return 'won';
  }
  return 'playing';
}

export function isWon(board: Board): boolean { return board.status === 'won'; }
export function isLost(board: Board): boolean { return board.status === 'lost'; }
