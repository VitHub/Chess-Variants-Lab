import { Board, Piece, PieceColor, Square } from '../types';
import { canCapture, findKing, getPieceStack, isKingInCheck } from './chessRules';

// Material base values
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Simplified Piece-Square Tables for position evaluation
const PAWN_TABLE = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [ 5,  5, 10, 27, 27, 10,  5,  5],
  [ 0,  0,  0, 20, 20,  0,  0,  0],
  [ 5, -5,-10,  0,  0,-10, -5,  5],
  [ 5, 10, 10,-20,-20, 10, 10,  5],
  [ 0,  0,  0,  0,  0,  0,  0,  0]
];

const KNIGHT_TABLE = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

/**
 * Position evaluation function
 */
export function evaluateBoard(board: Board, aiColor: PieceColor): number {
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const stack = getPieceStack(piece);
      let totalPieceVal = 0;

      for (const p of stack) {
        let val = PIECE_VALUES[p.type] || 0;
        val += p.captureTally * 45;

        // Position bonus
        if (p.type === 'p') {
          val += p.color === 'w' ? PAWN_TABLE[r][c] : PAWN_TABLE[7 - r][c];
        } else if (p.type === 'n') {
          val += KNIGHT_TABLE[r][c];
        }

        totalPieceVal += val;
      }

      // Bonus for tactical stacking versatility
      if (stack.length > 1) {
        totalPieceVal += (stack.length - 1) * 75;
      }

      if (piece.color === aiColor) {
        score += totalPieceVal;
      } else {
        score -= totalPieceVal;
      }
    }
  }

  return score;
}

interface AIMove {
  from: Square;
  to: Square;
  stackIndex?: number;
  score: number;
}

/**
 * Fast generator for pseudo-legal/legal moves during AI search
 */
function getFastMoves(
  board: Board,
  color: PieceColor,
  variantId: string = 'A'
): { from: Square; to: Square; stackIndex?: number; isKingCapture: boolean }[] {
  const moves: { from: Square; to: Square; stackIndex?: number; isKingCapture: boolean }[] = [];
  const oppColor: PieceColor = color === 'w' ? 'b' : 'w';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;

      const from = { row: r, col: c };
      const stack = getPieceStack(piece);

      if (variantId === 'D') {
        for (let sIdx = 0; sIdx < stack.length; sIdx++) {
          const activePiece = stack[sIdx];
          const targets = getFastTargetsForPiece(board, from, activePiece, variantId);
          for (const to of targets) {
            const targetPiece = board[to.row][to.col];
            let isKingCapture = false;
            if (targetPiece && targetPiece.color === oppColor) {
              const targetStack = getPieceStack(targetPiece);
              isKingCapture = targetStack.some(p => p.type === 'k');
            }
            moves.push({ from, to, stackIndex: sIdx, isKingCapture });
          }
        }
      } else {
        // Pseudo move destinations
        const targets = getFastTargetsForPiece(board, from, piece, variantId);
        for (const to of targets) {
          const targetPiece = board[to.row][to.col];
          const isKingCapture = targetPiece !== null && targetPiece.type === 'k' && targetPiece.color === oppColor;
          moves.push({ from, to, isKingCapture });
        }
      }
    }
  }

  // Prioritize captures first for move ordering (improves alpha-beta pruning speed)
  moves.sort((a, b) => {
    if (a.isKingCapture) return -1;
    if (b.isKingCapture) return 1;
    const pA = board[a.to.row][a.to.col];
    const pB = board[b.to.row][b.to.col];
    const scoreA = pA ? (PIECE_VALUES[pA.type] || 0) : 0;
    const scoreB = pB ? (PIECE_VALUES[pB.type] || 0) : 0;
    return scoreB - scoreA;
  });

  return moves;
}

function getFastTargetsForPiece(
  board: Board,
  from: Square,
  piece: Piece,
  variantId: string = 'A'
): Square[] {
  const { row, col } = from;
  const targets: Square[] = [];
  const color = piece.color;
  const oppColor: PieceColor = color === 'w' ? 'b' : 'w';

  switch (piece.type) {
    case 'p': {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;

      const fRow = row + dir;
      if (fRow >= 0 && fRow < 8) {
        const target = board[fRow][col];
        if (!target) {
          targets.push({ row: fRow, col });
          const dRow = row + dir * 2;
          if (row === startRow && dRow >= 0 && dRow < 8) {
            const dTarget = board[dRow][col];
            if (!dTarget || (variantId === 'D' && dTarget.color === color)) {
              targets.push({ row: dRow, col });
            }
          }
        } else if (variantId === 'D' && target.color === color) {
          // Variant D: Pawn stacks forward
          targets.push({ row: fRow, col });
        }
      }

      [-1, 1].forEach(dc => {
        const cCol = col + dc;
        if (fRow >= 0 && fRow < 8 && cCol >= 0 && cCol < 8) {
          const target = board[fRow][cCol];
          if (target) {
            if (target.color === oppColor && canCapture(piece, target, variantId)) {
              targets.push({ row: fRow, col: cCol });
            } else if (variantId === 'D' && target.color === color) {
              targets.push({ row: fRow, col: cCol });
            }
          }
        }
      });
      break;
    }
    case 'n': {
      const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
      ];
      offsets.forEach(([dr, dc]) => {
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target || (target.color === oppColor && canCapture(piece, target, variantId))) {
            targets.push({ row: r, col: c });
          } else if (variantId === 'D' && target.color === color) {
            targets.push({ row: r, col: c });
          }
        }
      });
      break;
    }
    case 'b':
    case 'r':
    case 'q': {
      const dirs = piece.type === 'b'
        ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
        : piece.type === 'r'
        ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
        : [[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]];

      dirs.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target) {
            targets.push({ row: r, col: c });
          } else {
            if (target.color === oppColor && canCapture(piece, target, variantId)) {
              targets.push({ row: r, col: c });
            } else if (variantId === 'D' && target.color === color) {
              targets.push({ row: r, col: c });
            }
            break;
          }
          r += dr;
          c += dc;
        }
      });
      break;
    }
    case 'k': {
      const dirs = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
      ];
      dirs.forEach(([dr, dc]) => {
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target || (target.color === oppColor && canCapture(piece, target, variantId))) {
            targets.push({ row: r, col: c });
          } else if (variantId === 'D' && target.color === color) {
            targets.push({ row: r, col: c });
          }
        }
      });
      break;
    }
  }

  return targets;
}

/**
 * Minimax algorithm with zero-memory in-place backtracking
 */
function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  aiColor: PieceColor,
  variantId: string = 'A'
): number {
  if (depth === 0) {
    return evaluateBoard(board, aiColor);
  }

  const currentColor: PieceColor = isMaximizing ? aiColor : (aiColor === 'w' ? 'b' : 'w');
  const moves = getFastMoves(board, currentColor, variantId);

  if (moves.length === 0) {
    // No legal moves
    if (isKingInCheck(board, currentColor, null, variantId)) {
      return isMaximizing ? -100000 - depth : 100000 + depth;
    }
    return 0; // Stalemate
  }

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      // Instant pruning on King capture
      if (move.isKingCapture) return 100000 + depth;

      // In-place make move
      const movingPiece = board[move.from.row][move.from.col]!;
      const captured = board[move.to.row][move.to.col];

      board[move.to.row][move.to.col] = {
        ...movingPiece,
        captureTally: captured ? movingPiece.captureTally + 1 : movingPiece.captureTally,
        hasMoved: true,
      };
      board[move.from.row][move.from.col] = null;

      const evalVal = minimax(board, depth - 1, alpha, beta, false, aiColor, variantId);

      // Backtrack
      board[move.from.row][move.from.col] = movingPiece;
      board[move.to.row][move.to.col] = captured;

      maxEval = Math.max(maxEval, evalVal);
      alpha = Math.max(alpha, evalVal);
      if (beta <= alpha) break; // Alpha-Beta cut-off
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      if (move.isKingCapture) return -100000 - depth;

      const movingPiece = board[move.from.row][move.from.col]!;
      const captured = board[move.to.row][move.to.col];

      board[move.to.row][move.to.col] = {
        ...movingPiece,
        captureTally: captured ? movingPiece.captureTally + 1 : movingPiece.captureTally,
        hasMoved: true,
      };
      board[move.from.row][move.from.col] = null;

      const evalVal = minimax(board, depth - 1, alpha, beta, true, aiColor, variantId);

      // Backtrack
      board[move.from.row][move.from.col] = movingPiece;
      board[move.to.row][move.to.col] = captured;

      minEval = Math.min(minEval, evalVal);
      beta = Math.min(beta, evalVal);
      if (beta <= alpha) break; // Alpha-Beta cut-off
    }
    return minEval;
  }
}

/**
 * Computes best move for AI
 */
export function findBestMove(
  board: Board,
  aiColor: PieceColor,
  difficulty: 'easy' | 'medium' | 'hard',
  variantId: string = 'A'
): { from: Square; to: Square; stackIndex?: number } | null {
  const moves = getFastMoves(board, aiColor, variantId);
  if (moves.length === 0) return null;

  // 1. Check instant win King captures
  const kingCaptureMove = moves.find(m => m.isKingCapture);
  if (kingCaptureMove) {
    return { from: kingCaptureMove.from, to: kingCaptureMove.to, stackIndex: kingCaptureMove.stackIndex };
  }

  // Easy mode: Random with slight bias toward captures
  if (difficulty === 'easy') {
    const captures = moves.filter(m => board[m.to.row][m.to.col] !== null);
    if (captures.length > 0 && Math.random() < 0.7) {
      const selected = captures[Math.floor(Math.random() * captures.length)];
      return { from: selected.from, to: selected.to, stackIndex: selected.stackIndex };
    }
    const selected = moves[Math.floor(Math.random() * moves.length)];
    return { from: selected.from, to: selected.to, stackIndex: selected.stackIndex };
  }

  // Search depth based on difficulty
  const maxDepth = difficulty === 'medium' ? 2 : 3;

  let bestMove: { from: Square; to: Square; stackIndex?: number } | null = null;
  let bestScore = -Infinity;

  for (const move of moves) {
    const movingPiece = board[move.from.row][move.from.col]!;
    const captured = board[move.to.row][move.to.col];

    // Make move
    board[move.to.row][move.to.col] = {
      ...movingPiece,
      captureTally: captured ? movingPiece.captureTally + 1 : movingPiece.captureTally,
      hasMoved: true,
    };
    board[move.from.row][move.from.col] = null;

    const score = minimax(board, maxDepth - 1, -Infinity, Infinity, false, aiColor, variantId);

    // Backtrack
    board[move.from.row][move.from.col] = movingPiece;
    board[move.to.row][move.to.col] = captured;

    if (score > bestScore) {
      bestScore = score;
      bestMove = { from: move.from, to: move.to, stackIndex: move.stackIndex };
    }
  }

  return bestMove || (moves[0] ? { from: moves[0].from, to: moves[0].to, stackIndex: moves[0].stackIndex } : null);
}

export interface TeleportAIMovePlan {
  board1Move: { from: Square; to: Square } | null;
  board2Move: { from: Square; to: Square } | null;
}

/**
 * Computes AI move plans for Teleport Chess across dual boards
 */
export function findTeleportAIMoves(
  board1: Board,
  board2: Board,
  aiColor: PieceColor,
  difficulty: 'easy' | 'medium' | 'hard'
): TeleportAIMovePlan {
  const bestB1 = findBestMove(board1, aiColor, difficulty, 'C');
  const bestB2 = findBestMove(board2, aiColor, difficulty, 'C');

  return {
    board1Move: bestB1,
    board2Move: bestB2,
  };
}

