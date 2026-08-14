import React from 'react';
import { Board, Piece, Square } from '../types';
import { getValidMoves, squareToCoords } from '../utils/chessRules';
import { ChessPiece } from './ChessPiece';
import { Eye, Target, Crosshair, Shield, Zap } from 'lucide-react';

interface PieceInspectorProps {
  board: Board;
  inspectedSquare: Square | null;
  hoveredSquare: Square | null;
  selectedSquare: Square | null;
  whitePieceColor?: string;
  whitePieceStroke?: string;
  blackPieceColor?: string;
  blackPieceStroke?: string;
  variantId?: string;
}

export const PieceInspector: React.FC<PieceInspectorProps> = ({
  board,
  inspectedSquare,
  hoveredSquare,
  selectedSquare,
  whitePieceColor,
  whitePieceStroke,
  blackPieceColor,
  blackPieceStroke,
  variantId = 'A',
}) => {
  // Determine target square to inspect (hovered > inspected > selected)
  const targetSq = hoveredSquare || inspectedSquare || selectedSquare;
  const piece: Piece | null = targetSq ? board[targetSq.row][targetSq.col] : null;

  const getPieceFullName = (type: string) => {
    switch (type) {
      case 'p': return 'Pawn';
      case 'n': return 'Knight';
      case 'b': return 'Bishop';
      case 'r': return 'Rook';
      case 'q': return 'Queen';
      case 'k': return 'King';
      default: return 'Piece';
    }
  };

  const validDestinations = targetSq && piece ? getValidMoves(board, targetSq, null, variantId) : [];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-amber-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
            Piece Inspector
          </h3>
        </div>
        {targetSq && (
          <span className="rounded bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400 border border-amber-500/20">
            {squareToCoords(targetSq)}
          </span>
        )}
      </div>

      {piece && targetSq ? (
        <div className="mt-3 space-y-3">
          {/* Piece Header */}
          <div className="flex items-center gap-3 rounded-lg bg-zinc-950 p-3 border border-zinc-800">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800">
              <ChessPiece
                type={piece.type}
                color={piece.color}
                className="h-9 w-9"
                customWhiteColor={whitePieceColor}
                customWhiteStroke={whitePieceStroke}
                customBlackColor={blackPieceColor}
                customBlackStroke={blackPieceStroke}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-100">
                  {piece.color === 'w' ? 'White' : 'Black'} {getPieceFullName(piece.type)}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-zinc-400">
                Position: {squareToCoords(targetSq)}
              </p>
            </div>
          </div>

          {/* Capture Tally / Rule Stat Card */}
          <div className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-3">
            {variantId === 'C' ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-cyan-300">
                    Teleport Capture Mechanics
                  </span>
                  <span className="flex h-6 items-center justify-center rounded bg-cyan-500/20 px-2 font-mono text-[10px] font-extrabold text-cyan-300 border border-cyan-500/30">
                    Dual Realm
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-zinc-300">
                  <Crosshair className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>
                    Taking any piece <strong className="text-cyan-300">teleports it to the other board</strong> if empty, or <strong className="text-red-400">permanently eliminates it</strong> if occupied!
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300">
                    Internal Capture Tally
                  </span>
                  <span className="flex h-7 min-w-[28px] items-center justify-center rounded-md bg-amber-500 px-2 font-mono text-xs font-extrabold text-zinc-950 shadow-md shadow-amber-500/20">
                    {piece.captureTally}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-300">
                  <Crosshair className="h-3 w-3 text-amber-400" />
                  <span>
                    {variantId === 'B' ? (
                      <>Can capture opponent pieces with <strong>Tally ≤ {piece.captureTally}</strong></>
                    ) : (
                      <>Can <strong>ONLY capture</strong> opponent pieces with <strong>Tally = {piece.captureTally}</strong></>
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Valid Move Targets */}
          <div className="rounded-lg bg-zinc-950 p-2.5 border border-zinc-800 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="flex items-center gap-1 text-[11px] font-semibold">
                <Target className="h-3.5 w-3.5 text-amber-400" />
                Legal Destination Targets
              </span>
              <span className="font-bold text-zinc-200">{validDestinations.length}</span>
            </div>

            {validDestinations.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                {validDestinations.map((d, idx) => {
                  const targetPiece = board[d.row][d.col];
                  const isCap = !!targetPiece;
                  return (
                    <span
                      key={idx}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isCap
                          ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {squareToCoords(d)} {isCap ? `(x Tally ${targetPiece.captureTally})` : ''}
                    </span>
                  );
                })}
              </div>
            ) : (
              <p className="mt-1 text-[10px] italic text-zinc-500">
                No legal moves available from this square
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center py-6 text-center text-zinc-500">
          <Zap className="h-8 w-8 text-zinc-700 animate-pulse mb-2" />
          <p className="text-xs font-medium text-zinc-400">
            Hover over or click any chess piece on the board
          </p>
          <p className="mt-1 text-[10px] text-zinc-600">
            Inspect its internal capture tally and legal equal-tally targets
          </p>
        </div>
      )}
    </div>
  );
};
