import React from 'react';
import { Player, Position } from '../types';

interface CellProps {
  x: number;
  y: number;
  value: Player;
  onClick: (pos: Position) => void;
  lastMove: boolean;
  isWinningPiece: boolean;
  disabled: boolean;
}

const Cell: React.FC<CellProps> = ({ x, y, value, onClick, lastMove, isWinningPiece, disabled }) => {
  
  // Styling for the grid lines
  // Top row: no top line extending up
  // Bottom row: no bottom line extending down
  // Left col: no left line extending left
  // Right col: no right line extending right
  
  const isTop = y === 0;
  const isBottom = y === 14;
  const isLeft = x === 0;
  const isRight = x === 14;

  // Using pseudo-elements approach with absolute divs for lines to ensure perfect centering
  return (
    <div 
      className={`relative flex items-center justify-center cursor-pointer select-none w-full h-full ${disabled ? 'cursor-default' : 'hover:bg-wood-300/30'}`}
      onClick={() => !disabled && onClick({ x, y })}
    >
      {/* Horizontal Line */}
      <div className={`absolute h-px bg-wood-500 w-full top-1/2 transform -translate-y-1/2 ${isLeft ? 'left-1/2 w-1/2' : ''} ${isRight ? 'right-1/2 w-1/2' : ''}`} />
      
      {/* Vertical Line */}
      <div className={`absolute w-px bg-wood-500 h-full left-1/2 transform -translate-x-1/2 ${isTop ? 'top-1/2 h-1/2' : ''} ${isBottom ? 'bottom-1/2 h-1/2' : ''}`} />

      {/* Central Dot for 15x15 (Tian Yuan and Star points) */}
      {/* Star points at (3,3), (11,3), (7,7), (3,11), (11,11) typically */}
      { ((x === 3 || x === 11 || x === 7) && (y === 3 || y === 11 || y === 7)) && (
         <div className="absolute w-1.5 h-1.5 bg-wood-500 rounded-full z-0" />
      )}

      {/* Stone */}
      {value !== Player.None && (
        <div 
          className={`
            relative z-10 w-[85%] h-[85%] rounded-full shadow-md transition-all duration-300 ease-out transform scale-95
            ${value === Player.Black 
              ? 'bg-gradient-to-br from-stone-700 to-black' 
              : 'bg-gradient-to-br from-white to-stone-300 border border-stone-200'}
            ${lastMove ? 'ring-2 ring-red-400 ring-offset-1 ring-offset-transparent' : ''}
            ${isWinningPiece ? 'animate-pulse ring-4 ring-green-500 ring-offset-2 ring-offset-transparent' : ''}
          `}
        >
           {/* Gloss effect on stone */}
           <div className="absolute top-1 left-2 w-1/3 h-1/3 bg-white opacity-20 rounded-full filter blur-[1px]" />
        </div>
      )}
      
      {/* Last move marker logic included in stone classes above */}
    </div>
  );
};

export default React.memo(Cell);