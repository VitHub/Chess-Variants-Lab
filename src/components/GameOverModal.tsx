import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GameStatus, PieceColor } from '../types';
import { SoundEngine } from '../utils/sound';
import { Trophy, ShieldAlert, RotateCcw, X, Award } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: GameStatus;
  winner: PieceColor | null;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  onClose,
  status,
  winner,
  onRestart,
}) => {
  useEffect(() => {
    if (isOpen && winner) {
      // Trigger Confetti Burst
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#fbbf24', '#f59e0b', '#ffffff'],
        });
      } catch (e) {
        console.error('Confetti error', e);
      }
      SoundEngine.playVictoryFanfare();
    }
  }, [isOpen, winner]);

  if (!isOpen) return null;

  const getTitleAndSub = () => {
    if (status === 'king_captured') {
      return {
        title: `${winner === 'w' ? 'White' : 'Black'} Victory!`,
        subtitle: `Captured the enemy King under Equal-Tally Variant A rules!`,
        icon: <Trophy className="h-10 w-10 text-amber-400" />,
      };
    }
    if (status === 'king_trapped') {
      return {
        title: `${winner === 'w' ? 'White' : 'Black'} Victory!`,
        subtitle: `Enemy King was sole survivor and physically blockaded/trapped!`,
        icon: <ShieldAlert className="h-10 w-10 text-amber-400" />,
      };
    }
    if (status === 'checkmate') {
      return {
        title: `${winner === 'w' ? 'White' : 'Black'} Wins by Checkmate!`,
        subtitle: `No legal escape moves available!`,
        icon: <Award className="h-10 w-10 text-amber-400" />,
      };
    }
    return {
      title: 'Game Drawn / Stalemate',
      subtitle: 'No legal moves available or draw condition met.',
      icon: <Award className="h-10 w-10 text-zinc-400" />,
    };
  };

  const info = getTitleAndSub();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-auto my-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30">
          {info.icon}
        </div>

        <h2 className="mt-3 text-xl font-extrabold text-zinc-100">{info.title}</h2>
        <p className="mt-1 text-xs text-zinc-400">{info.subtitle}</p>

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={() => {
              onRestart();
              onClose();
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-bold text-zinc-950 hover:bg-amber-400 active:scale-95 shadow-lg shadow-amber-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>

          <button
            onClick={onClose}
            className="rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 text-xs font-bold text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            Review Board
          </button>
        </div>
      </div>
    </div>
  );
};
