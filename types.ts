export enum Player {
  None = 0,
  Black = 1,
  White = 2,
}

export interface Position {
  x: number;
  y: number;
}

export interface MoveResult {
  x: number;
  y: number;
  reasoning?: string;
}

export enum GameMode {
  PvP = 'PvP',
  PvComputer = 'PvComputer', // Offline
  PvGemini = 'PvGemini',     // Online AI
}

export enum GameStatus {
  Playing = 'Playing',
  Won = 'Won',
  Draw = 'Draw',
}

export interface WinningLine {
  positions: Position[];
  direction: string;
}

export interface Score {
  [Player.Black]: number;
  [Player.White]: number;
}