import React, { useState } from 'react';
import { Board, Move, PieceColor, Square, ThemeConfig, VariantCConfig } from '../types';
import { getPieceStack, getValidMoves, isRiftGateway } from '../utils/chessRules';
import { THEMES } from '../utils/themes';
import { ChessPiece } from './ChessPiece';
import { DiskPiece } from './DiskPiece';
import { CaptureEffect } from './CaptureEffect';
import { TeleportEffect } from './TeleportEffect';
import { Zap, Sparkles, Layers } from 'lucide-react';

interface ChessboardProps {
  board: Board;
  currentTurn: PieceColor;
  onMakeMove: (from: Square, to: Square, stackIndex?: number) => void;
  lastMove: Move | null;
  theme: ThemeConfig;
  onSquareHover: (sq: Square | null) => void;
  isInteractive: boolean;
  captureEffectPos: { row: number; col: number } | null;
  teleportEffectPos?: { row: number; col: number } | null;
  whitePieceColor?: string;
  whitePieceStroke?: string;
  blackPieceColor?: string;
  blackPieceStroke?: string;
  variantId?: string;
  boardLabel?: string;
  showTallyOverlay?: boolean;
  variantCConfig?: VariantCConfig;
  quantumShadowSquares?: Square[];
  onPhaseShiftSquare?: (sq: Square) => void;
  selectedSquare?: Square | null;
  onSelectSquare?: (sq: Square | null) => void;
  selectedStackIndex?: number | null;
  onSelectStackIndex?: (idx: number | null) => void;
}

export const Chessboard: React.FC<ChessboardProps> = ({
  board,
  currentTurn,
  onMakeMove,
  lastMove,
  theme,
  onSquareHover,
  isInteractive,
  captureEffectPos,
  teleportEffectPos,
  whitePieceColor,
  whitePieceStroke,
  blackPieceColor,
  blackPieceStroke,
  variantId = 'A',
  boardLabel,
  showTallyOverlay = true,
  variantCConfig,
  quantumShadowSquares = [],
  onPhaseShiftSquare,
  selectedSquare: controlledSelectedSquare,
  onSelectSquare,
  selectedStackIndex: controlledStackIndex,
  onSelectStackIndex,
}) => {
  const [internalSelectedSquare, setInternalSelectedSquare] = useState<Square | null>(null);
  const [internalStackIndex, setInternalStackIndex] = useState<number | null>(null);

  const selectedSquare = controlledSelectedSquare !== undefined ? controlledSelectedSquare : internalSelectedSquare;
  const setSelectedSquare = (sq: Square | null) => {
    if (onSelectSquare) onSelectSquare(sq);
    setInternalSelectedSquare(sq);
  };

  const selectedStackIndex = controlledStackIndex !== undefined ? controlledStackIndex : internalStackIndex;
  const setSelectedStackIndex = (idx: number | null) => {
    if (onSelectStackIndex) onSelectStackIndex(idx);
    setInternalStackIndex(idx);
  };

  // Selected piece and its stack
  const selectedPiece = selectedSquare ? board[selectedSquare.row][selectedSquare.col] : null;
  const selectedStack = selectedPiece ? getPieceStack(selectedPiece) : [];
  const effectiveStackIndex = (selectedStackIndex !== null && selectedStackIndex !== undefined && selectedStackIndex >= 0 && selectedStackIndex < selectedStack.length)
    ? selectedStackIndex
    : (selectedStack.length > 0 ? selectedStack.length - 1 : undefined);

  const validMoves: Square[] = selectedSquare
    ? getValidMoves(board, selectedSquare, lastMove, variantId, effectiveStackIndex)
    : [];

  const handleSquareClick = (row: number, col: number) => {
    if (!isInteractive) return;

    const clickedPiece = board[row][col];

    if (selectedSquare) {
      // Check if clicking on valid target move
      const isValid = validMoves.some((m) => m.row === row && m.col === col);
      if (isValid) {
        onMakeMove(selectedSquare, { row, col }, effectiveStackIndex);
        setSelectedSquare(null);
        setSelectedStackIndex(null);
        return;
      }
    }

    // Select piece if it belongs to current turn
    if (clickedPiece && clickedPiece.color === currentTurn) {
      setSelectedSquare({ row, col });
      const stack = getPieceStack(clickedPiece);
      setSelectedStackIndex(stack.length > 0 ? stack.length - 1 : 0);
    } else {
      setSelectedSquare(null);
      setSelectedStackIndex(null);
    }
  };

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  return (
    <div className="flex flex-col items-center gap-1.5 w-full max-w-[560px]">
      {boardLabel && (
        <div className="flex items-center justify-between w-full px-2 py-0.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
            {boardLabel}
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {board.flat().filter(Boolean).length} Pieces Active
          </span>
        </div>
      )}

      <div className="relative aspect-square w-full select-none rounded-2xl p-2.5 sm:p-3 shadow-2xl transition-all duration-300"
        style={{ backgroundColor: theme.boardBg }}
      >
        {/* 8x8 Board Container */}
        <div
          className="relative grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-xl border-2"
          style={{ borderColor: theme.border }}
        >
          {board.map((rowArr, rIdx) =>
            rowArr.map((piece, cIdx) => {
              const isLight = (rIdx + cIdx) % 2 === 0;
              const isSelected =
                selectedSquare?.row === rIdx && selectedSquare?.col === cIdx;
              const isValidDestination = validMoves.some(
                (m) => m.row === rIdx && m.col === cIdx
              );
              const isLastMoveFrom =
                lastMove?.from.row === rIdx && lastMove?.from.col === cIdx;
              const isLastMoveTo =
                lastMove?.to.row === rIdx && lastMove?.to.col === cIdx;

              const hasPiece = !!piece;
              const isCenterRift = variantId === 'C' && variantCConfig?.riftGateways && isRiftGateway({ row: rIdx, col: cIdx });
              const isQuantumShadow = variantId === 'C' && variantCConfig?.quantumShadow && quantumShadowSquares.some(sq => sq.row === rIdx && sq.col === cIdx);

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => handleSquareClick(rIdx, cIdx)}
                  onMouseEnter={() => onSquareHover({ row: rIdx, col: cIdx })}
                  onMouseLeave={() => onSquareHover(null)}
                  className="relative flex cursor-pointer items-center justify-center transition-all duration-150"
                  style={{
                    backgroundColor: isSelected
                      ? theme.accentSquare
                      : isLastMoveFrom || isLastMoveTo
                      ? theme.moveIndicator
                      : isLight
                      ? theme.lightSquare
                      : theme.darkSquare,
                  }}
                >
                  {/* Square Coordinate Labels (a-h on rank 1, 1-8 on file a) */}
                  {cIdx === 0 && (
                    <span
                      className="absolute left-1 top-0.5 text-[9px] font-mono font-bold opacity-50"
                      style={{ color: isLight ? theme.darkSquare : theme.lightSquare }}
                    >
                      {8 - rIdx}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold opacity-50"
                      style={{ color: isLight ? theme.darkSquare : theme.lightSquare }}
                    >
                      {files[cIdx]}
                    </span>
                  )}

                  {/* 2. Center Rift Gateway Overlay (Modifier 2) */}
                  {isCenterRift && (
                    <div 
                      className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-cyan-400/60 bg-cyan-500/10 flex items-center justify-center shadow-[0_0_8px_rgba(6,182,212,0.25)]"
                      title="Rift Gateway: Center Dimension Portal"
                    >
                      <Sparkles className="h-3 w-3 text-cyan-300 opacity-60 animate-spin" style={{ animationDuration: '6s' }} />
                    </div>
                  )}

                  {/* 5. Quantum Shadow Overlay (Modifier 5) */}
                  {isQuantumShadow && (
                    <div 
                      className="pointer-events-none absolute inset-0 bg-red-950/20 border border-dotted border-red-500/40"
                      title="Quantum Shadow: Cross-realm attack threat"
                    />
                  )}

                  {/* Glowing Destination Indicators */}
                  {isValidDestination && (
                    <div className="absolute z-10 flex items-center justify-center pointer-events-none">
                      {hasPiece ? (
                        variantId === 'D' && piece.color === currentTurn ? (
                          // Friendly Stacking Indicator (Variant D)
                          <div
                            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border-3 border-cyan-400 bg-cyan-500/30 animate-pulse shadow-[0_0_12px_#22d3ee] flex items-center justify-center"
                            title="Friendly Square: Stack disks together!"
                          >
                            <span className="text-[10px] font-mono font-black text-cyan-200">+🥞</span>
                          </div>
                        ) : (
                          // Capture Target Indicator
                          <div
                            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border-4 border-amber-400 bg-amber-500/30 animate-pulse shadow-[0_0_12px_#f59e0b]"
                            title={variantId === 'D' ? 'Enemy Square: Capture entire stack!' : 'Valid Capture'}
                          />
                        )
                      ) : (
                        <div className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse" />
                      )}
                    </div>
                  )}

                  {/* Piece Rendering: DiskPiece for Variant D (Stack & Crack), ChessPiece for others */}
                  {piece && (
                    <div className="relative z-0 h-full w-full p-1 sm:p-1.5 flex items-center justify-center">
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
                          customWhiteColor={whitePieceColor}
                          customWhiteStroke={whitePieceStroke}
                          customBlackColor={blackPieceColor}
                          customBlackStroke={blackPieceStroke}
                        />
                      )}
                    </div>
                  )}

                  {/* Variant D In-Board Quick Layer Selector (when multiple disks are stacked) */}
                  {isSelected && variantId === 'D' && selectedStack.length > 1 && (
                    <div
                      className="absolute -top-7 z-30 flex items-center gap-1 rounded-full bg-zinc-950/95 px-2 py-0.5 border border-amber-500/70 shadow-2xl backdrop-blur-md whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Layers className="h-3 w-3 text-amber-400 shrink-0" />
                      <span className="text-[9px] font-bold text-zinc-400">Driver:</span>
                      {selectedStack.map((p, sIdx) => {
                        const isChosen = effectiveStackIndex === sIdx;
                        return (
                          <button
                            key={`stack-pick-${sIdx}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStackIndex(sIdx);
                            }}
                            className={`h-4 px-1.5 rounded-full font-mono text-[9px] font-extrabold transition-all ${
                              isChosen
                                ? 'bg-amber-500 text-zinc-950 shadow-md scale-105'
                                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                            }`}
                            title={`Move starting from layer ${sIdx + 1}: ${p.color === 'w' ? 'White' : 'Black'} ${p.type.toUpperCase()}`}
                          >
                            {sIdx === 0 ? 'B' : sIdx === selectedStack.length - 1 ? 'T' : `L${sIdx + 1}`}:{p.type.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* 3. Rift Sickness Stun Indicator (Modifier 3) */}
                  {piece?.riftSick && (
                    <div 
                      className="absolute top-0.5 left-0.5 z-20 flex items-center gap-0.5 rounded bg-cyan-950/95 px-1 py-0.5 font-mono text-[8px] sm:text-[9px] font-extrabold text-cyan-300 border border-cyan-400/80 shadow-md animate-pulse"
                      title="Rift Sickness: Disoriented & Stunned for 1 turn"
                    >
                      <Zap className="h-2.5 w-2.5 text-cyan-400 fill-cyan-400" />
                      <span>STUN</span>
                    </div>
                  )}

                  {/* IMPORTANT: Bottom Right Numeric Tally Badge (Variant A/B only) */}
                  {piece && showTallyOverlay && variantId !== 'C' && variantId !== 'D' && (
                    <div className="absolute bottom-0.5 right-0.5 z-20 flex items-center justify-center">
                      <span
                        className="flex h-4 min-w-[18px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded bg-zinc-950/90 px-1 font-mono text-[10px] sm:text-xs font-black shadow-md border border-red-500/50"
                        style={{ color: theme.tallyColor }}
                        title={`Internal Capture Tally: ${piece.captureTally}`}
                      >
                        {piece.captureTally}
                      </span>
                    </div>
                  )}

                  {/* 6. Variant C Dimensional Mass Tally Badge (Modifier 6) */}
                  {piece && showTallyOverlay && variantId === 'C' && variantCConfig?.tallyScatter && piece.captureTally > 0 && (
                    <div className="absolute bottom-0.5 right-0.5 z-20 flex items-center justify-center">
                      <span
                        className="flex h-4 min-w-[18px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded bg-zinc-950/95 px-1 font-mono text-[10px] sm:text-xs font-black shadow-md border border-cyan-500/60 text-cyan-300"
                        title={`Dimensional Mass: Tally ${piece.captureTally} (Scatters to adjacent square if target blocked)`}
                      >
                        ⚡{piece.captureTally}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Capture Explosions Component */}
          {captureEffectPos && (
            <CaptureEffect
              x={(captureEffectPos.col / 8) * 100}
              y={(captureEffectPos.row / 8) * 100}
            />
          )}

          {/* Teleport Arrival Glow Component */}
          {teleportEffectPos && (
            <TeleportEffect
              x={(teleportEffectPos.col / 8) * 100}
              y={(teleportEffectPos.row / 8) * 100}
            />
          )}
        </div>
      </div>
    </div>
  );
};
