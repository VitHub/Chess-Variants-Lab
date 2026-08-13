import React from 'react';
import { Piece } from '../types';
import { ChessPiece } from './ChessPiece';

interface CapturedPiecesProps {
  capturedWhite: Piece[];
  capturedBlack: Piece[];
  whitePieceColor?: string;
  whitePieceStroke?: string;
  blackPieceColor?: string;
  blackPieceStroke?: string;
}

export const CapturedPieces: React.FC<CapturedPiecesProps> = ({
  capturedWhite,
  capturedBlack,
  whitePieceColor,
  whitePieceStroke,
  blackPieceColor,
  blackPieceStroke,
}) => {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-900/90 p-3 backdrop-blur-md">
      {/* Captured White Pieces */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
          <span>Captured White</span>
          <span className="font-mono text-zinc-500">{capturedWhite.length}</span>
        </div>
        <div className="flex flex-wrap gap-1 min-h-[32px] rounded-lg bg-zinc-950 p-1.5 border border-zinc-800">
          {capturedWhite.length > 0 ? (
            capturedWhite.map((p, i) => (
              <div key={i} className="relative flex h-6 w-6 items-center justify-center rounded bg-zinc-900">
                <ChessPiece
                  type={p.type}
                  color={p.color}
                  className="h-5 w-5"
                  customWhiteColor={whitePieceColor}
                  customWhiteStroke={whitePieceStroke}
                  customBlackColor={blackPieceColor}
                  customBlackStroke={blackPieceStroke}
                />
                {p.captureTally > 0 && (
                  <span className="absolute -bottom-1 -right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded bg-amber-500 font-mono text-[9px] font-extrabold text-zinc-950">
                    {p.captureTally}
                  </span>
                )}
              </div>
            ))
          ) : (
            <span className="text-[10px] italic text-zinc-600">None</span>
          )}
        </div>
      </div>

      {/* Captured Black Pieces */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
          <span>Captured Black</span>
          <span className="font-mono text-zinc-500">{capturedBlack.length}</span>
        </div>
        <div className="flex flex-wrap gap-1 min-h-[32px] rounded-lg bg-zinc-950 p-1.5 border border-zinc-800">
          {capturedBlack.length > 0 ? (
            capturedBlack.map((p, i) => (
              <div key={i} className="relative flex h-6 w-6 items-center justify-center rounded bg-zinc-900">
                <ChessPiece
                  type={p.type}
                  color={p.color}
                  className="h-5 w-5"
                  customWhiteColor={whitePieceColor}
                  customWhiteStroke={whitePieceStroke}
                  customBlackColor={blackPieceColor}
                  customBlackStroke={blackPieceStroke}
                />
                {p.captureTally > 0 && (
                  <span className="absolute -bottom-1 -right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded bg-amber-500 font-mono text-[9px] font-extrabold text-zinc-950">
                    {p.captureTally}
                  </span>
                )}
              </div>
            ))
          ) : (
            <span className="text-[10px] italic text-zinc-600">None</span>
          )}
        </div>
      </div>
    </div>
  );
};
