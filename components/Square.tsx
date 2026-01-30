
import React from 'react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare: boolean;
  disabled: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  const getColors = () => {
    if (isWinningSquare) return 'bg-emerald-500/20 border-emerald-500 text-emerald-400 scale-105';
    if (value === 'X') return 'text-sky-400';
    if (value === 'O') return 'text-rose-400';
    return 'text-transparent hover:bg-slate-800/50';
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || value !== null}
      className={`
        h-24 w-24 md:h-32 md:w-32 
        text-4xl md:text-6xl font-bold 
        flex items-center justify-center 
        border-2 border-slate-700 
        rounded-xl transition-all duration-200 
        shadow-lg
        ${getColors()}
        ${!value && !disabled ? 'cursor-pointer hover:border-slate-500' : 'cursor-default'}
      `}
    >
      <span className={value ? 'animate-in zoom-in duration-300' : ''}>
        {value}
      </span>
    </button>
  );
};

export default Square;
