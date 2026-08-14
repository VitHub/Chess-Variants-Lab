import React, { useState } from 'react';
import { Board, Move, PieceColor, Square, ThemeConfig } from '../types';
import { getValidMoves } from '../utils/chessRules';
import { THEMES } from '../utils/themes';
import { ChessPiece } from './ChessPiece';
import { CaptureEffect } from './CaptureEffect';
import { TeleportEffect } from './TeleportEffect';

interface ChessboardProps {
  board: Board;
  currentTurn: PieceColor;
  onMakeMove: (from: Square, to: Square) => void;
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
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);

  const validMoves: Square[] = selectedSquare
    ? getValidMoves(board, selectedSquare, lastMove, variantId)
    : [];

  const handleSquareClick = (row: number, col: number) => {
    if (!isInteractive) return;

    const clickedPiece = board[row][col];

    if (selectedSquare) {
      // Check if clicking on valid target move
      const isValid = validMoves.some((m) => m.row === row && m.col === col);
      if (isValid) {
        onMakeMove(selectedSquare, { row, col });
        setSelectedSquare(null);
        return;
      }
    }

    // Select piece if it belongs to current turn
    if (clickedPiece && clickedPiece.color === currentTurn) {
      setSelectedSquare({ row, col });
    } else {
      setSelectedSquare(null);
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

                  {/* Glowing Amber Valid Destination Indicator */}
                  {isValidDestination && (
                    <div className="absolute z-10 flex items-center justify-center">
                      {hasPiece ? (
                        <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border-4 border-amber-400 bg-amber-500/30 animate-pulse shadow-[0_0_12px_#f59e0b]" />
                      ) : (
                        <div className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse" />
                      )}
                    </div>
                  )}

                  {/* Piece Rendering */}
                  {piece && (
                    <div className="relative z-0 h-full w-full p-1 sm:p-1.5 flex items-center justify-center">
                      <ChessPiece
                        type={piece.type}
                        color={piece.color}
                        customWhiteColor={whitePieceColor}
                        customWhiteStroke={whitePieceStroke}
                        customBlackColor={blackPieceColor}
                        customBlackStroke={blackPieceStroke}
                      />
                    </div>
                  )}

                  {/* IMPORTANT: Bottom Right Numeric Tally Badge (Variant A/B) */}
                  {piece && showTallyOverlay && variantId !== 'C' && (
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
