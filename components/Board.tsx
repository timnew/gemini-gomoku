import React from 'react';
import { Player, Position, WinningLine } from '../types';
import Cell from './Cell';

interface BoardProps {
  board: Player[][];
  onCellClick: (pos: Position) => void;
  lastMove: Position | null;
  winningLine: WinningLine | null;
  disabled: boolean;
}

const Board: React.FC<BoardProps> = ({ board, onCellClick, lastMove, winningLine, disabled }) => {
  return (
    <div className="relative w-full aspect-square max-w-[95vw] max-h-[65vh] lg:max-h-[75vh] mx-auto bg-wood-200 rounded-lg shadow-2xl bg-wood-pattern border-[6px] border-wood-500 select-none flex items-center justify-center p-1 sm:p-3">
      {/* The Grid Container */}
      <div className="grid grid-cols-15 gap-0 w-full h-full border border-wood-600">
        {board.map((row, y) => (
          row.map((cellValue, x) => {
             // Check if this cell is part of the winning line
             let isWinningPiece = false;
             if (winningLine) {
                isWinningPiece = winningLine.positions.some(p => p.x === x && p.y === y);
             }

             const isLastMove = lastMove?.x === x && lastMove?.y === y;

             return (
               <Cell
                 key={`${x}-${y}`}
                 x={x}
                 y={y}
                 value={cellValue}
                 onClick={onCellClick}
                 lastMove={isLastMove}
                 isWinningPiece={isWinningPiece}
                 disabled={disabled || cellValue !== Player.None}
               />
             );
          })
        ))}
      </div>
    </div>
  );
};

export default Board;