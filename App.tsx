import React, { useState, useCallback, useEffect } from 'react';
import { BrainCircuit, Trophy, User, Cpu, Play } from 'lucide-react';
import Board from './components/Board';
import GameHeader from './components/Controls'; // Refactored component
import { Player, Position, GameMode, GameStatus, WinningLine, Score } from './types';
import { createEmptyBoard, checkWin, isBoardFull, getOfflineMove } from './utils/gameLogic';
import { getAiMove } from './services/geminiService';

type Screen = 'start' | 'game';

const App: React.FC = () => {
  // App State
  const [screen, setScreen] = useState<Screen>('start');
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.PvGemini);
  const [scores, setScores] = useState<Score>({ [Player.Black]: 0, [Player.White]: 0 });

  // Game State
  const [board, setBoard] = useState<Player[][]>(createEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.Black);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.Playing);
  const [winningLine, setWinningLine] = useState<WinningLine | null>(null);
  const [lastMove, setLastMove] = useState<Position | null>(null);
  
  // AI State
  const [aiThinking, setAiThinking] = useState<boolean>(false);
  const [aiReasoning, setAiReasoning] = useState<string>("");

  // Constants
  const COMPUTER_PLAYER = Player.White;

  // Start a fresh game session (keeps mode, resets board)
  const handleRestartGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setCurrentPlayer(Player.Black);
    setGameStatus(GameStatus.Playing);
    setWinningLine(null);
    setLastMove(null);
    setAiThinking(false);
    setAiReasoning("");
  }, []);

  // Go back to main menu
  const handleGoHome = useCallback(() => {
    setScreen('start');
    setScores({ [Player.Black]: 0, [Player.White]: 0 }); // Reset scores on mode change
  }, []);

  // Start playing from menu
  const handleStartPlaying = (mode: GameMode) => {
    setGameMode(mode);
    setScreen('game');
    handleRestartGame();
  };

  const processMove = async (pos: Position) => {
    if (gameStatus !== GameStatus.Playing) return;
    if (board[pos.y][pos.x] !== Player.None) return;

    // 1. Execute Move
    const nextBoard = board.map(row => [...row]);
    nextBoard[pos.y][pos.x] = currentPlayer;
    
    setBoard(nextBoard);
    setLastMove(pos);

    // 2. Check Win/Draw
    const win = checkWin(nextBoard, pos, currentPlayer);
    if (win) {
      setGameStatus(GameStatus.Won);
      setWinningLine(win);
      setScores(prev => ({
        ...prev,
        [currentPlayer]: prev[currentPlayer] + 1
      }));
      return;
    }

    if (isBoardFull(nextBoard)) {
      setGameStatus(GameStatus.Draw);
      return;
    }

    // 3. Switch Turn
    const nextPlayer = currentPlayer === Player.Black ? Player.White : Player.Black;
    setCurrentPlayer(nextPlayer);
  };

  // Effect for Computer Moves (Gemini or Offline)
  useEffect(() => {
    const triggerComputerMove = async () => {
      // Conditions to run computer move
      const isComputerTurn = currentPlayer === COMPUTER_PLAYER;
      const isComputerMode = gameMode === GameMode.PvGemini || gameMode === GameMode.PvComputer;
      
      if (gameStatus === GameStatus.Playing && isComputerMode && isComputerTurn) {
        setAiThinking(true);
        
        // UI Delay for natural feel
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
          let move: { x: number; y: number; reasoning?: string };

          if (gameMode === GameMode.PvComputer) {
            // Offline Bot
            move = getOfflineMove(board, COMPUTER_PLAYER);
          } else {
            // Gemini Bot
            move = await getAiMove(board, COMPUTER_PLAYER);
          }

          setAiReasoning(move.reasoning || "");
          await processMove({ x: move.x, y: move.y });
        } catch (error) {
          console.error("Computer Move Error", error);
        } finally {
          setAiThinking(false);
        }
      }
    };

    triggerComputerMove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPlayer, gameMode, gameStatus, board]);


  // --- Render: Start Screen ---
  if (screen === 'start') {
    return (
      <div className="min-h-screen bg-wood-100 flex items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]">
        <div className="max-w-md w-full bg-white/90 backdrop-blur rounded-2xl shadow-2xl overflow-hidden border border-wood-300">
          
          <div className="bg-wood-600 p-8 text-center">
             <h1 className="text-4xl font-serif font-bold text-wood-100 mb-2">Zen Gomoku</h1>
             <p className="text-wood-200 opacity-80">Five-in-a-Row Strategy</p>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <button 
              onClick={() => handleStartPlaying(GameMode.PvGemini)}
              className="group flex items-center p-4 rounded-xl border-2 border-purple-100 hover:border-purple-400 bg-purple-50 hover:bg-purple-100 transition-all"
            >
              <div className="bg-purple-200 p-3 rounded-full text-purple-700 group-hover:scale-110 transition-transform">
                <BrainCircuit size={24} />
              </div>
              <div className="ml-4 text-left">
                <h3 className="font-bold text-purple-900">VS Gemini AI</h3>
                <p className="text-sm text-purple-700 opacity-70">Powered by Google Gemini. Smart & Creative.</p>
              </div>
            </button>

            <button 
              onClick={() => handleStartPlaying(GameMode.PvComputer)}
              className="group flex items-center p-4 rounded-xl border-2 border-blue-100 hover:border-blue-400 bg-blue-50 hover:bg-blue-100 transition-all"
            >
              <div className="bg-blue-200 p-3 rounded-full text-blue-700 group-hover:scale-110 transition-transform">
                <Cpu size={24} />
              </div>
              <div className="ml-4 text-left">
                <h3 className="font-bold text-blue-900">VS Computer</h3>
                <p className="text-sm text-blue-700 opacity-70">Offline mode. Fast & Classic logic.</p>
              </div>
            </button>

            <button 
              onClick={() => handleStartPlaying(GameMode.PvP)}
              className="group flex items-center p-4 rounded-xl border-2 border-green-100 hover:border-green-400 bg-green-50 hover:bg-green-100 transition-all"
            >
              <div className="bg-green-200 p-3 rounded-full text-green-700 group-hover:scale-110 transition-transform">
                <User size={24} />
              </div>
              <div className="ml-4 text-left">
                <h3 className="font-bold text-green-900">Pass & Play</h3>
                <p className="text-sm text-green-700 opacity-70">Play against a friend on this device.</p>
              </div>
            </button>
          </div>
          
          <div className="bg-stone-50 p-4 text-center text-xs text-stone-400 border-t border-stone-200">
            Connect 5 stones to win • Black moves first
          </div>
        </div>
      </div>
    );
  }

  // --- Render: Game Screen ---
  return (
    <div className="h-screen flex flex-col bg-stone-100 overflow-hidden">
      <GameHeader 
        gameMode={gameMode}
        status={gameStatus}
        currentPlayer={currentPlayer}
        scores={scores}
        onRestart={handleRestartGame}
        onGoHome={handleGoHome}
      />

      <div className="flex-1 flex flex-col items-center justify-center w-full relative p-2 sm:p-4">
        
        {/* Status Banner Overlay (Win/Draw) */}
        {gameStatus !== GameStatus.Playing && (
           <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce-slow">
              <div className="bg-white/95 backdrop-blur px-8 py-3 rounded-full shadow-xl border-2 border-wood-400 flex items-center gap-3">
                <Trophy className="text-yellow-500" size={24} fill="currentColor" />
                <span className="font-bold text-xl text-wood-800">
                  {gameStatus === GameStatus.Draw 
                    ? "It's a Draw!" 
                    : `${currentPlayer === Player.Black ? 'Black' : 'White'} Wins!`}
                </span>
              </div>
           </div>
        )}

        <Board 
          board={board} 
          onCellClick={(pos) => processMove(pos)} 
          lastMove={lastMove}
          winningLine={winningLine}
          disabled={gameStatus !== GameStatus.Playing || ((gameMode === GameMode.PvGemini || gameMode === GameMode.PvComputer) && currentPlayer === COMPUTER_PLAYER)}
        />

        {/* Footer Area: AI Thought */}
        <div className="w-full max-w-[95vw] mt-4 min-h-[60px] flex justify-center">
          {aiThinking ? (
             <div className="flex items-center gap-2 text-wood-600 bg-wood-100/80 px-4 py-2 rounded-full animate-pulse">
               <Cpu size={16} className="animate-spin" />
               <span className="text-sm font-medium">Opponent is thinking...</span>
             </div>
          ) : (
             aiReasoning && (gameMode === GameMode.PvGemini || gameMode === GameMode.PvComputer) && lastMove && currentPlayer === Player.Black && (
               <div className="bg-white/80 backdrop-blur border-l-4 border-wood-400 px-4 py-2 rounded shadow-sm max-w-2xl text-sm text-stone-600">
                 <span className="font-bold text-wood-700 block text-xs uppercase tracking-wider mb-1">Opponent Thought:</span>
                 "{aiReasoning}"
               </div>
             )
          )}
        </div>

      </div>
      
      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translate(-50%, 0); }
          50% { transform: translate(-50%, -10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;