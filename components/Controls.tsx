import React, { useState } from 'react';
import { GameMode, Score, Player, GameStatus } from '../types';
import { Menu, RotateCcw, Home, BrainCircuit, User, X } from 'lucide-react';

interface GameHeaderProps {
  gameMode: GameMode;
  status: GameStatus;
  currentPlayer: Player;
  scores: Score;
  onRestart: () => void;
  onGoHome: () => void;
}

const GameHeader: React.FC<GameHeaderProps> = ({ 
  gameMode, 
  status, 
  currentPlayer, 
  scores, 
  onRestart, 
  onGoHome 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const getModeIcon = () => {
    switch(gameMode) {
      case GameMode.PvGemini: return <BrainCircuit size={18} className="text-purple-600" />;
      case GameMode.PvComputer: return <BrainCircuit size={18} className="text-blue-600" />;
      case GameMode.PvP: return <User size={18} className="text-green-600" />;
    }
  };

  const getModeName = () => {
    switch(gameMode) {
      case GameMode.PvGemini: return "Gemini AI";
      case GameMode.PvComputer: return "Offline Bot";
      case GameMode.PvP: return "PvP";
    }
  };

  return (
    <>
      {/* Top Bar */}
      <div className="w-full bg-wood-100 border-b border-wood-300 px-4 py-3 shadow-sm flex items-center justify-between z-30">
        
        {/* Left: Mode Indicator */}
        <div className="flex items-center gap-2 bg-white/50 px-3 py-1.5 rounded-full border border-wood-200">
          {getModeIcon()}
          <span className="text-xs font-bold uppercase tracking-wider text-wood-600 hidden sm:block">{getModeName()}</span>
        </div>

        {/* Center: Score */}
        <div className="flex items-center gap-4">
          <div className={`flex flex-col items-center ${currentPlayer === Player.Black && status === GameStatus.Playing ? 'opacity-100 scale-110' : 'opacity-60'} transition-all`}>
            <span className="text-xs font-bold text-stone-800">BLACK</span>
            <div className="bg-stone-800 text-white text-sm font-bold px-3 py-0.5 rounded-full">{scores[Player.Black]}</div>
          </div>
          <div className="text-wood-400 font-serif text-lg italic">vs</div>
          <div className={`flex flex-col items-center ${currentPlayer === Player.White && status === GameStatus.Playing ? 'opacity-100 scale-110' : 'opacity-60'} transition-all`}>
             <span className="text-xs font-bold text-stone-600">WHITE</span>
             <div className="bg-white border border-stone-300 text-stone-800 text-sm font-bold px-3 py-0.5 rounded-full">{scores[Player.White]}</div>
          </div>
        </div>

        {/* Right: Menu Button */}
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="p-2 hover:bg-wood-200 rounded-full transition-colors text-wood-600"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-end">
          <div className="h-full w-64 bg-stone-50 shadow-2xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-serif font-bold text-wood-600">Game Menu</h2>
              <button onClick={() => setIsMenuOpen(false)} className="p-1 hover:bg-gray-200 rounded-full">
                <X size={24} />
              </button>
            </div>

            <button 
              onClick={() => { onRestart(); setIsMenuOpen(false); }}
              className="flex items-center gap-3 w-full p-4 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-all group"
            >
              <div className="bg-blue-100 p-2 rounded-lg group-hover:bg-blue-200 text-blue-600">
                <RotateCcw size={20} />
              </div>
              <div className="flex flex-col items-start">
                <span className="font-bold text-gray-800">Restart Game</span>
                <span className="text-xs text-gray-500">Clear board, keep score</span>
              </div>
            </button>

            <button 
              onClick={() => { onGoHome(); setIsMenuOpen(false); }}
              className="flex items-center gap-3 w-full p-4 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-red-50 hover:border-red-200 transition-all group"
            >
              <div className="bg-red-100 p-2 rounded-lg group-hover:bg-red-200 text-red-600">
                <Home size={20} />
              </div>
              <div className="flex flex-col items-start">
                <span className="font-bold text-gray-800">Exit to Main Menu</span>
                <span className="text-xs text-gray-500">Reset score and change mode</span>
              </div>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GameHeader;