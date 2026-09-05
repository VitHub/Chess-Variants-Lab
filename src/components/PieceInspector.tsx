import React from 'react';
import { Board, Piece, PieceColor, Square } from '../types';
import { getPieceStack, getValidMoves, squareToCoords } from '../utils/chessRules';
import { ChessPiece } from './ChessPiece';
import { DiskPiece } from './DiskPiece';
import { Eye, Target, Crosshair, Layers, Crown, ArrowUp, Anchor, CheckCircle2 } from 'lucide-react';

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
  selectedStackIndex?: number | null;
  onSelectStackIndex?: (idx: number) => void;
  currentTurn?: PieceColor;
  isInteractive?: boolean;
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
  selectedStackIndex,
  onSelectStackIndex,
  currentTurn,
  isInteractive = true,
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

  const stack = piece ? getPieceStack(piece) : [];
  const effectiveIndex = (selectedStackIndex !== null && selectedStackIndex !== undefined && selectedStackIndex >= 0 && selectedStackIndex < stack.length)
    ? selectedStackIndex
    : (stack.length > 0 ? stack.length - 1 : undefined);

  const validDestinations = targetSq && piece
    ? getValidMoves(board, targetSq, null, variantId, variantId === 'D' ? effectiveIndex : undefined)
    : [];

  const isStackable = variantId === 'D' || stack.length > 1;
  const canSelectLayers = isInteractive && piece && currentTurn && piece.color === currentTurn;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-amber-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
            {variantId === 'D' ? 'Stack & Piece Inspector' : 'Piece Inspector'}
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
              {variantId === 'D' ? (
                <DiskPiece
                  piece={piece}
                  size="md"
                  customWhiteColor={whitePieceColor}
                  customWhiteStroke={whitePieceStroke}
                  customBlackColor={blackPieceColor}
                  customBlackStroke={blackPieceStroke}
                />
              ) : (
                <ChessPiece
                  type={piece.type}
                  color={piece.color}
                  className="h-9 w-9"
                  customWhiteColor={whitePieceColor}
                  customWhiteStroke={whitePieceStroke}
                  customBlackColor={blackPieceColor}
                  customBlackStroke={blackPieceStroke}
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-100">
                  {piece.color === 'w' ? 'White' : 'Black'} {getPieceFullName(piece.type)}
                </span>
                {stack.length > 1 && (
                  <span className="rounded-full bg-cyan-500/20 border border-cyan-500/40 px-2 py-0.2 text-[10px] font-mono font-bold text-cyan-300">
                    {stack.length} Disks
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-zinc-400">
                Square: {squareToCoords(targetSq)}
              </p>
            </div>
          </div>

          {/* Variant D: Interactive Stack Diagram */}
          {isStackable && (
            <div className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-950/40 to-zinc-950 p-3">
              <div className="flex items-center justify-between border-b border-cyan-900/40 pb-2 mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  <span className="text-xs font-bold text-cyan-200">
                    Disk Stack Diagram ({stack.length} {stack.length === 1 ? 'Disk' : 'Disks'})
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400">
                  Top ➔ Base
                </span>
              </div>

              {/* Stack Layers Diagram (Top to Bottom) */}
              <div className="space-y-1.5">
                {stack
                  .slice()
                  .reverse()
                  .map((layerPiece, revIdx) => {
                    const originalIdx = stack.length - 1 - revIdx;
                    const isTop = originalIdx === stack.length - 1;
                    const isBase = originalIdx === 0;
                    const isDriver = effectiveIndex === originalIdx;
                    const isCarried = effectiveIndex !== undefined && originalIdx > effectiveIndex;
                    const isLeftBehind = effectiveIndex !== undefined && originalIdx < effectiveIndex;

                    return (
                      <div
                        key={`layer-${originalIdx}`}
                        onClick={() => {
                          if (canSelectLayers && onSelectStackIndex) {
                            onSelectStackIndex(originalIdx);
                          }
                        }}
                        className={`group flex items-center justify-between rounded-lg p-2 transition-all border ${
                          canSelectLayers ? 'cursor-pointer' : ''
                        } ${
                          isDriver
                            ? 'border-amber-500/80 bg-amber-500/15 shadow-md shadow-amber-500/10'
                            : isCarried
                            ? 'border-cyan-500/40 bg-cyan-950/40'
                            : isLeftBehind
                            ? 'border-zinc-800 bg-zinc-950/60 opacity-65'
                            : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {/* Disk Visual Icon */}
                          <div className="h-6 w-6 flex items-center justify-center">
                            <DiskPiece
                              piece={{ ...layerPiece, stack: undefined }}
                              size="sm"
                              customWhiteColor={whitePieceColor}
                              customWhiteStroke={whitePieceStroke}
                              customBlackColor={blackPieceColor}
                              customBlackStroke={blackPieceStroke}
                            />
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] font-extrabold text-zinc-400">
                                {isTop ? '[Top]' : isBase ? '[Base]' : `[L${originalIdx + 1}]`}
                              </span>
                              <span className="text-xs font-bold text-zinc-100">
                                {layerPiece.color === 'w' ? 'White' : 'Black'} {getPieceFullName(layerPiece.type)}
                              </span>
                              {layerPiece.type === 'k' && (
                                <Crown className="h-3 w-3 text-amber-400" />
                              )}
                            </div>
                            <div className="text-[10px] text-zinc-400 mt-0.5 flex items-center gap-1">
                              {isDriver ? (
                                <span className="text-amber-400 font-semibold flex items-center gap-0.5">
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                  Moving Driver (Moves this & layers above)
                                </span>
                              ) : isCarried ? (
                                <span className="text-cyan-300 flex items-center gap-0.5">
                                  <ArrowUp className="h-2.5 w-2.5" />
                                  Carried along with driver
                                </span>
                              ) : (
                                <span className="text-zinc-500 flex items-center gap-0.5">
                                  <Anchor className="h-2.5 w-2.5" />
                                  Stays behind on square
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {canSelectLayers && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onSelectStackIndex) onSelectStackIndex(originalIdx);
                            }}
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition-all ${
                              isDriver
                                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                                : 'bg-zinc-800 text-zinc-300 group-hover:bg-zinc-700'
                            }`}
                          >
                            {isDriver ? 'Selected' : 'Pick'}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Stack Mechanics Subtext */}
              <p className="mt-2 text-[10px] text-cyan-300/80 leading-tight">
                💡 <strong>Stack & Crack Rule:</strong> Choose any piece in the stack to move. All pieces above it ride along, while pieces below stay behind!
              </p>
            </div>
          )}

          {/* Capture Tally / Rule Stat Card (Variant A, B, C) */}
          {variantId !== 'D' && (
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
          )}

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
              <div className="mt-2 flex flex-wrap gap-1 max-h-24 overflow-y-auto custom-scrollbar">
                {validDestinations.map((d, idx) => {
                  const targetPiece = board[d.row][d.col];
                  const isFriendlyStack = variantId === 'D' && targetPiece && targetPiece.color === piece.color;
                  const isCap = !!targetPiece && targetPiece.color !== piece.color;

                  return (
                    <span
                      key={idx}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isFriendlyStack
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : isCap
                          ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {squareToCoords(d)} {isFriendlyStack ? '🥞 Stack' : isCap ? '⚔️ Cap' : ''}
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
          <Layers className="h-8 w-8 text-zinc-700 animate-pulse mb-2" />
          <p className="text-xs font-medium text-zinc-400">
            Hover over or click any square on the board
          </p>
          <p className="mt-1 text-[10px] text-zinc-600">
            {variantId === 'D'
              ? 'Reveals the stacked disk diagram and lets you pick which piece to move'
              : 'Inspect its internal capture tally and legal targets'}
          </p>
        </div>
      )}
    </div>
  );
};
