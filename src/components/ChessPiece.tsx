import React from 'react';
import { PieceColor, PieceType } from '../types';

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
  customWhiteColor?: string;
  customWhiteStroke?: string;
  customBlackColor?: string;
  customBlackStroke?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  className = 'w-9 h-9',
  customWhiteColor,
  customWhiteStroke,
  customBlackColor,
  customBlackStroke,
}) => {
  const isWhite = color === 'w';

  // Custom or Default Vector Staunton Piece Colors
  const fill = isWhite
    ? customWhiteColor || '#FFFFFF'
    : customBlackColor || '#121212';
  const stroke = isWhite
    ? customWhiteStroke || '#111111'
    : customBlackStroke || '#FFFFFF';
  const accentLine = isWhite ? customWhiteStroke || '#000000' : customBlackStroke || '#E5E5E5';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 45 45"
        className="h-full w-full drop-shadow-lg transition-transform duration-150 hover:scale-105 select-none"
      >
        {type === 'p' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22.5 9 A 4 4 0 1 1 22.49 9 Z" />
            <path d="M 22.5 13 C 18.5 13 15.5 15.5 15.5 20 C 15.5 22.5 17 25 18 26.5 L 27 26.5 C 28 25 29.5 22.5 29.5 20 C 29.5 15.5 26.5 13 22.5 13 Z" />
            <path d="M 15 28.5 L 30 28.5 L 30 31.5 L 15 31.5 Z" />
            <path d="M 11.5 33.5 L 33.5 33.5 L 33.5 38.5 L 11.5 38.5 Z" />
          </g>
        )}

        {type === 'r' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 11 11 L 15 11 L 15 15 L 19 15 L 19 11 L 26 11 L 26 15 L 30 15 L 30 11 L 34 11 L 34 18 L 11 18 Z" />
            <path d="M 13.5 18 L 31.5 18 L 30 28 L 15 28 Z" />
            <path d="M 12 28.5 L 33 28.5 L 33 32 L 12 32 Z" />
            <path d="M 9.5 33.5 L 35.5 33.5 L 35.5 38.5 L 9.5 38.5 Z" />
          </g>
        )}

        {type === 'n' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22 10 C 20 10 17 11.5 15 14 C 13.5 16 13 18.5 13 21 C 13 22 13.5 24 12 25 C 10.5 26 8.5 25.5 7.5 27.5 C 6.5 29.5 8 32 10.5 31.5 C 13 31 15 28.5 16.5 27 C 18 25.5 20.5 25 22.5 25.5 C 24.5 26 27 27.5 29 27.5 C 31 27.5 32 26 31 24 C 29.5 21 28 17 29.5 13.5 C 30.5 11 29 9.5 27 9.5 C 25 9.5 23 10 22 10 Z" />
            <path d="M 11.5 33.5 L 33.5 33.5 L 33.5 38.5 L 11.5 38.5 Z" />
            <circle cx="23" cy="14" r="1.5" fill={accentLine} stroke="none" />
          </g>
        )}

        {type === 'b' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M 22.5 11 C 17 11 14 15 14 21 C 14 25 17.5 27 22.5 27 C 27.5 27 31 25 31 21 C 31 15 28 11 22.5 11 Z" />
            <path d="M 20 15 L 26 21" stroke={stroke} strokeWidth="1.8" />
            <path d="M 15 28.5 L 30 28.5 L 30 31.5 L 15 31.5 Z" />
            <path d="M 11.5 33.5 L 33.5 33.5 L 33.5 38.5 L 11.5 38.5 Z" />
          </g>
        )}

        {type === 'q' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="12" r="2" />
            <circle cx="15" cy="9" r="2" />
            <circle cx="22.5" cy="8" r="2" />
            <circle cx="30" cy="9" r="2" />
            <circle cx="37" cy="12" r="2" />
            <path d="M 8 14 L 12 25 L 17 16 L 22.5 26 L 28 16 L 33 25 L 37 14 L 35 27 L 10 27 Z" />
            <path d="M 13 28.5 L 32 28.5 L 32 32 L 13 32 Z" />
            <path d="M 10 33.5 L 35 33.5 L 35 38.5 L 10 38.5 Z" />
          </g>
        )}

        {type === 'k' && (
          <g fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22.5 6 L 22.5 12 M 19.5 9 L 25.5 9" stroke={stroke} strokeWidth="2" />
            <path d="M 22.5 12 C 17.5 12 13.5 15 13.5 19 C 13.5 23 17 25 17 28 L 28 28 C 28 25 31.5 23 31.5 19 C 31.5 15 27.5 12 22.5 12 Z" />
            <path d="M 14.5 28.5 L 30.5 28.5 L 30.5 32 L 14.5 32 Z" />
            <path d="M 11.5 33.5 L 33.5 33.5 L 33.5 38.5 L 11.5 38.5 Z" />
          </g>
        )}
      </svg>
    </div>
  );
};

