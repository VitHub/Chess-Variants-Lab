import React from 'react';
import { PieceColor, PieceType } from '../types';

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, className = 'w-10 h-10' }) => {
  const isWhite = color === 'w';

  // Crisp SVG Paths for Chess Pieces
  const getPieceSvg = () => {
    switch (type) {
      case 'p': // Pawn
        return (
          <path
            d="M 22,9 C 20,9 18,10 18,12 C 18,13.5 19,14.5 20,15 C 17,17 17,21 16,22 C 15,22 13,22 12,23 C 12,23.5 12,25 12,25 L 36,25 C 36,25 36,23.5 36,23 C 35,22 33,22 32,22 C 31,21 31,17 28,15 C 29,14.5 30,13.5 30,12 C 30,10 28,9 26,9 C 24.5,9 23.5,9.5 23,10.5 C 22.5,9.5 21.5,9 22,9 z M 24,28 C 21,28 15,29 15,31 L 33,31 C 33,29 27,28 24,28 z"
          />
        );
      case 'n': // Knight
        return (
          <path
            d="M 22,10 C 22,10 22,12 21,12 C 20,12 18,11 17,12 C 15,13 14,16 15,18 C 16,19 17,19 17,21 C 17,22 16,23 15,24 C 14,24 13,23 12,24 C 11,25 12,27 13,28 C 14,29 16,29 18,29 C 20,29 23,28 24,27 C 26,26 27,24 28,22 C 29,20 29,18 29,16 C 29,14 28,12 26,11 C 24,10 22,10 22,10 z M 24,31 L 14,31 C 14,33 16,34 24,34 C 32,34 34,33 34,31 L 24,31 z"
          />
        );
      case 'b': // Bishop
        return (
          <path
            d="M 24,9 A 2.5,2.5 0 0,1 21.5,11.5 A 2.5,2.5 0 0,1 24,14 A 2.5,2.5 0 0,1 26.5,11.5 A 2.5,2.5 0 0,1 24,9 z M 20,15 C 18,17 18,21 19,23 C 17,24 16,26 17,28 C 18,29 21,29 24,29 C 27,29 30,29 31,28 C 32,26 31,24 29,23 C 30,21 30,17 28,15 L 20,15 z M 15,31 C 15,33 19,34 24,34 C 29,34 33,33 33,31 L 15,31 z"
          />
        );
      case 'r': // Rook
        return (
          <path
            d="M 12,11 L 12,15 L 15,15 L 15,13 L 21,13 L 21,15 L 27,15 L 27,13 L 33,13 L 33,15 L 36,15 L 36,11 L 12,11 z M 14,17 L 16,27 L 32,27 L 34,17 L 14,17 z M 12,29 L 12,32 L 36,32 L 36,29 L 12,29 z"
          />
        );
      case 'q': // Queen
        return (
          <path
            d="M 9,13 A 2,2 0 1,1 5,13 A 2,2 0 1,1 9,13 z M 21,10 A 2,2 0 1,1 17,10 A 2,2 0 1,1 21,10 z M 31,10 A 2,2 0 1,1 27,10 A 2,2 0 1,1 31,10 z M 43,13 A 2,2 0 1,1 39,13 A 2,2 0 1,1 43,13 z M 11,16 L 15,26 L 33,26 L 37,16 L 29,21 L 24,13 L 19,21 L 11,16 z M 12,28 L 12,30 L 36,30 L 36,28 L 12,28 z M 10,32 L 10,35 L 38,35 L 38,32 L 10,32 z"
          />
        );
      case 'k': // King
        return (
          <path
            d="M 22.5,8 L 25.5,8 L 25.5,11 L 28.5,11 L 28.5,14 L 25.5,14 L 25.5,17 L 22.5,17 L 22.5,14 L 19.5,14 L 19.5,11 L 22.5,11 L 22.5,8 z M 15,18 C 15,18 19,19 24,19 C 29,19 33,18 33,18 L 34,26 L 14,26 L 15,18 z M 12,28 L 36,28 L 36,30 L 12,30 L 12,28 z M 10,32 L 38,32 L 38,35 L 10,35 L 10,32 z"
          />
        );
    }
  };

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 48 48"
        className="h-full w-full drop-shadow-md filter transition-transform duration-150 hover:scale-105"
        fill={isWhite ? '#FFFFFF' : '#1E293B'}
        stroke={isWhite ? '#0F172A' : '#F8FAFC'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {getPieceSvg()}
      </svg>
    </div>
  );
};
