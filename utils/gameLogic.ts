import { Player, Position, WinningLine, MoveResult } from '../types';

export const BOARD_SIZE = 15;

export const createEmptyBoard = (): Player[][] => {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(Player.None));
};

export const checkWin = (board: Player[][], lastMove: Position, player: Player): WinningLine | null => {
  const { x, y } = lastMove;
  const directions = [
    { dx: 1, dy: 0 },  // Horizontal
    { dx: 0, dy: 1 },  // Vertical
    { dx: 1, dy: 1 },  // Diagonal \
    { dx: 1, dy: -1 }, // Diagonal /
  ];

  for (const { dx, dy } of directions) {
    const line: Position[] = [{ x, y }];
    
    // Check forward
    let i = 1;
    while (true) {
      const nx = x + dx * i;
      const ny = y + dy * i;
      if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[ny][nx] !== player) break;
      line.push({ x: nx, y: ny });
      i++;
    }

    // Check backward
    i = 1;
    while (true) {
      const nx = x - dx * i;
      const ny = y - dy * i;
      if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || board[ny][nx] !== player) break;
      line.push({ x: nx, y: ny });
      i++;
    }

    if (line.length >= 5) {
      return { positions: line, direction: `${dx},${dy}` };
    }
  }

  return null;
};

export const isBoardFull = (board: Player[][]): boolean => {
  return board.every(row => row.every(cell => cell !== Player.None));
};

// --- Offline Computer Logic ---

const evaluatePosition = (board: Player[][], x: number, y: number, player: Player): number => {
  const directions = [
    { dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 1, dy: 1 }, { dx: 1, dy: -1 }
  ];
  
  let totalScore = 0;
  const opponent = player === Player.Black ? Player.White : Player.Black;

  // Prefer center (simple heuristic)
  const center = Math.floor(BOARD_SIZE / 2);
  const dist = Math.abs(x - center) + Math.abs(y - center);
  totalScore += (30 - dist); // Minimal weight for center

  for (const { dx, dy } of directions) {
    // Analyze lines for Self (Attack) and Opponent (Defense)
    totalScore += scoreLine(board, x, y, dx, dy, player, true);   // Attack
    totalScore += scoreLine(board, x, y, dx, dy, opponent, false); // Defense
  }

  return totalScore;
};

const scoreLine = (
  board: Player[][], 
  x: number, y: number, 
  dx: number, dy: number, 
  checkPlayer: Player, 
  isAttack: boolean
): number => {
  let count = 1;
  let blockedEnds = 0;

  // Check Forward
  let i = 1;
  while (true) {
    const nx = x + dx * i;
    const ny = y + dy * i;
    if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) {
      blockedEnds++;
      break;
    }
    const cell = board[ny][nx];
    if (cell === checkPlayer) {
      count++;
    } else if (cell !== Player.None) {
      blockedEnds++;
      break;
    } else {
      break;
    }
    i++;
  }

  // Check Backward
  i = 1;
  while (true) {
    const nx = x - dx * i;
    const ny = y - dy * i;
    if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) {
      blockedEnds++;
      break;
    }
    const cell = board[ny][nx];
    if (cell === checkPlayer) {
      count++;
    } else if (cell !== Player.None) {
      blockedEnds++;
      break;
    } else {
      break;
    }
    i++;
  }

  // Scoring weights
  if (count >= 5) return 100000; // Win immediately
  if (count === 4) {
    if (blockedEnds === 0) return isAttack ? 50000 : 40000; // Open 4 (Unstoppable)
    if (blockedEnds === 1) return isAttack ? 10000 : 20000; // Block 4 (Urgent)
  }
  if (count === 3) {
    if (blockedEnds === 0) return isAttack ? 5000 : 8000; // Open 3 (Create threat)
    if (blockedEnds === 1) return isAttack ? 100 : 100;
  }
  if (count === 2 && blockedEnds === 0) return 50;
  
  return 0;
};

export const getOfflineMove = (board: Player[][], aiPlayer: Player): MoveResult => {
  let bestScore = -1;
  let bestMoves: Position[] = [];

  // Evaluate every empty cell
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      if (board[y][x] === Player.None) {
        const score = evaluatePosition(board, x, y, aiPlayer);
        
        if (score > bestScore) {
          bestScore = score;
          bestMoves = [{ x, y }];
        } else if (score === bestScore) {
          bestMoves.push({ x, y });
        }
      }
    }
  }

  if (bestMoves.length === 0) {
    // Board is full (should handle in game loop, but safe fallback)
    return { x: -1, y: -1, reasoning: "Board Full" };
  }

  // Pick random best move
  const move = bestMoves[Math.floor(Math.random() * bestMoves.length)];
  
  let reasoning = "Strategic placement.";
  if (bestScore >= 100000) reasoning = "Finding a winning move!";
  else if (bestScore >= 20000) reasoning = "Blocking opponent's winning line or securing a 4.";
  else if (bestScore >= 5000) reasoning = "Building an open 3 or blocking a threat.";
  else if (bestScore < 50) reasoning = "Early game positioning.";

  return {
    x: move.x,
    y: move.y,
    reasoning
  };
};