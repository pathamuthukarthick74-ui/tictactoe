
import React, { useState, useEffect, useCallback } from 'react';
import Square from './components/Square';
import { Player, GameState, GameMode } from './types';
import { getAIMove } from './services/geminiService';
import { RefreshCw, User, Cpu, Trophy, MessageSquare } from 'lucide-react';

const INITIAL_BOARD = Array(9).fill(null);

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: INITIAL_BOARD,
    isXNext: true,
    winner: null,
    winningLine: null,
  });
  const [mode, setMode] = useState<GameMode>(GameMode.PVE);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiCommentary, setAiCommentary] = useState<string>("Ready for a match?");
  const [scores, setScores] = useState({ X: 0, O: 0, Draws: 0 });

  const calculateWinner = (squares: Player[]) => {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
      const [a, b, c] = WINNING_COMBINATIONS[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }
    if (squares.every(s => s !== null)) {
      return { winner: 'Draw' as const, line: null };
    }
    return null;
  };

  const resetGame = () => {
    setGameState({
      board: INITIAL_BOARD,
      isXNext: true,
      winner: null,
      winningLine: null,
    });
    setAiCommentary("Let's go again!");
    setIsAiThinking(false);
  };

  const handleSquareClick = useCallback((index: number) => {
    if (gameState.board[index] || gameState.winner || isAiThinking) return;

    const newBoard = [...gameState.board];
    newBoard[index] = gameState.isXNext ? 'X' : 'O';
    
    const result = calculateWinner(newBoard);
    const winner = result?.winner || null;
    const winningLine = result?.line || null;

    setGameState(prev => ({
      ...prev,
      board: newBoard,
      isXNext: !prev.isXNext,
      winner,
      winningLine,
    }));

    if (winner) {
      if (winner === 'Draw') {
        setScores(s => ({ ...s, Draws: s.Draws + 1 }));
      } else {
        setScores(s => ({ ...s, [winner]: s[winner] + 1 }));
      }
    }
  }, [gameState, isAiThinking]);

  // AI Move logic
  useEffect(() => {
    if (mode === GameMode.PVE && !gameState.isXNext && !gameState.winner && !isAiThinking) {
      const triggerAi = async () => {
        setIsAiThinking(true);
        setAiCommentary("Hmm... let me think...");
        
        // Add a slight artificial delay for realism
        await new Promise(r => setTimeout(r, 1000));
        
        const aiResponse = await getAIMove(gameState.board, 'O');
        setAiCommentary(aiResponse.commentary);
        handleSquareClick(aiResponse.move);
        setIsAiThinking(false);
      };
      triggerAi();
    }
  }, [gameState.isXNext, gameState.winner, mode, handleSquareClick, isAiThinking]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-sky-400 to-purple-500 bg-clip-text text-transparent mb-2">
          Gemini Tic-Tac-Toe
        </h1>
        <p className="text-slate-400 text-sm md:text-base">Experience the next generation of grid warfare</p>
      </header>

      {/* Controls & Scores */}
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex gap-2">
            <button
              onClick={() => { setMode(GameMode.PVE); resetGame(); }}
              className={`p-2 rounded-lg transition-all ${mode === GameMode.PVE ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'bg-slate-800 text-slate-400'}`}
              title="Play against Gemini"
            >
              <Cpu size={20} />
            </button>
            <button
              onClick={() => { setMode(GameMode.PVP); resetGame(); }}
              className={`p-2 rounded-lg transition-all ${mode === GameMode.PVP ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-slate-800 text-slate-400'}`}
              title="Local Multiplayer"
            >
              <User size={20} />
            </button>
          </div>
          
          <div className="flex gap-4 text-sm font-semibold">
            <div className="flex flex-col items-center">
              <span className="text-sky-400">X (You)</span>
              <span className="text-xl">{scores.X}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-slate-400">Draws</span>
              <span className="text-xl">{scores.Draws}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-rose-400">{mode === GameMode.PVE ? 'Gemini' : 'O'}</span>
              <span className="text-xl">{scores.O}</span>
            </div>
          </div>

          <button
            onClick={resetGame}
            className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
          >
            <RefreshCw size={20} />
          </button>
        </div>

        {/* AI Commentary Box */}
        {mode === GameMode.PVE && (
          <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
            <MessageSquare className="text-indigo-400 mt-1 flex-shrink-0" size={18} />
            <p className="text-indigo-100 text-sm italic">
              &quot;{aiCommentary}&quot;
            </p>
          </div>
        )}

        {/* The Board */}
        <div className="relative group">
          <div className="grid grid-cols-3 gap-3 p-3 bg-slate-900/30 rounded-3xl border border-slate-800/50 shadow-2xl backdrop-blur-sm">
            {gameState.board.map((val, idx) => (
              <Square
                key={idx}
                value={val}
                onClick={() => handleSquareClick(idx)}
                isWinningSquare={gameState.winningLine?.includes(idx) ?? false}
                disabled={!!gameState.winner || (mode === GameMode.PVE && !gameState.isXNext)}
              />
            ))}
          </div>

          {/* Winner Overlay */}
          {gameState.winner && (
            <div className="absolute inset-0 z-10 bg-slate-950/80 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center animate-in zoom-in duration-300 border-2 border-slate-800">
              <Trophy className={gameState.winner === 'Draw' ? 'text-slate-400' : 'text-yellow-400'} size={64} />
              <h2 className="text-3xl font-bold mt-4 mb-6">
                {gameState.winner === 'Draw' ? "It's a Tie!" : `${gameState.winner} Wins!`}
              </h2>
              <button
                onClick={resetGame}
                className="px-8 py-3 bg-gradient-to-r from-sky-500 to-purple-600 rounded-full font-bold shadow-lg shadow-sky-500/25 hover:scale-105 transition-transform"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Status Text */}
        {!gameState.winner && (
          <div className="text-center">
            <p className={`text-lg font-medium ${gameState.isXNext ? 'text-sky-400' : 'text-rose-400'}`}>
              {isAiThinking ? (
                <span className="flex items-center justify-center gap-2">
                  <RefreshCw size={18} className="animate-spin" /> Gemini is strategizing...
                </span>
              ) : (
                `${gameState.isXNext ? "Your Turn (X)" : (mode === GameMode.PVE ? "Gemini's Turn (O)" : "O's Turn")}`
              )}
            </p>
          </div>
        )}
      </div>

      <footer className="mt-auto pt-8 text-slate-600 text-xs">
        Powered by Gemini 3 Flash • Made with React & Tailwind
      </footer>
    </div>
  );
};

export default App;
