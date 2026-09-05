import { Board, GameStatus, Move, Piece, PieceColor, PieceType, Square, VariantCConfig } from '../types';

export const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

export const RIFT_GATEWAY_SQUARES: Square[] = [
  { row: 3, col: 3 }, // d5
  { row: 3, col: 4 }, // e5
  { row: 4, col: 3 }, // d4
  { row: 4, col: 4 }, // e4
];

export function isRiftGateway(sq: Square): boolean {
  return (sq.row === 3 || sq.row === 4) && (sq.col === 3 || sq.col === 4);
}

export function createEmptyBoard(): Board {
  return Array(8).fill(null).map(() => Array(8).fill(null));
}

export function createInitialBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));

  const backRank: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

  // Black pieces (row 0, 1)
  for (let col = 0; col < 8; col++) {
    board[0][col] = {
      id: `b-${backRank[col]}-${col}`,
      type: backRank[col],
      color: 'b',
      captureTally: 0,
      hasMoved: false,
    };
    board[1][col] = {
      id: `b-p-${col}`,
      type: 'p',
      color: 'b',
      captureTally: 0,
      hasMoved: false,
    };
  }

  // White pieces (row 6, 7)
  for (let col = 0; col < 8; col++) {
    board[6][col] = {
      id: `w-p-${col}`,
      type: 'p',
      color: 'w',
      captureTally: 0,
      hasMoved: false,
    };
    board[7][col] = {
      id: `w-${backRank[col]}-${col}`,
      type: backRank[col],
      color: 'w',
      captureTally: 0,
      hasMoved: false,
    };
  }

  return board;
}

export function getPieceStack(piece: Piece | null): Piece[] {
  if (!piece) return [];
  if (piece.stack && piece.stack.length > 0) {
    return piece.stack;
  }
  return [piece];
}

export function copyBoard(board: Board): Board {
  return board.map(row =>
    row.map(cell => {
      if (!cell) return null;
      return {
        ...cell,
        stack: cell.stack ? cell.stack.map(p => ({ ...p })) : undefined,
      };
    })
  );
}

export function squareToCoords(square: Square): string {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  return `${files[square.col]}${8 - square.row}`;
}

export function coordsToSquare(coords: string): Square | null {
  if (coords.length !== 2) return null;
  const file = coords[0].toLowerCase();
  const rank = parseInt(coords[1], 10);
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const col = files.indexOf(file);
  const row = 8 - rank;
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  return { row, col };
}

export function findKing(board: Board, color: PieceColor): Square | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        const stack = getPieceStack(piece);
        if (stack.some(p => p.type === 'k' && p.color === color)) {
          return { row: r, col: c };
        }
      }
    }
  }
  return null;
}

/**
 * Core Variant Rule:
 * - Variant A: A piece can ONLY capture an opponent piece if both pieces have EQUAL capture tallies!
 * - Variant B: A piece can capture any opponent piece with a tally count LESS THAN OR EQUAL to its own tally (attacker.captureTally >= target.captureTally).
 * - Variant C & D: Standard chess capture permissions. In Variant D, opposing landing captures entire stack!
 */
export function canCapture(attacker: Piece, target: Piece, variantId: string = 'A'): boolean {
  if (attacker.color === target.color) return false;
  if (variantId === 'C' || variantId === 'D') {
    return true;
  }
  if (variantId === 'B') {
    return attacker.captureTally >= target.captureTally;
  }
  return attacker.captureTally === target.captureTally;
}

/**
 * Pseudo-legal moves generation without check testing
 */
export function getPseudoLegalMoves(
  board: Board,
  from: Square,
  lastMove: Move | null = null,
  variantId: string = 'A',
  stackIndex?: number
): Square[] {
  const piece = board[from.row][from.col];
  if (!piece) return [];

  const moves: Square[] = [];
  const { row, col } = from;
  const stack = getPieceStack(piece);
  // In Variant D, use the piece at stackIndex (defaults to top piece: stack.length - 1)
  const activePiece = (variantId === 'D' && stackIndex !== undefined && stackIndex >= 0 && stackIndex < stack.length)
    ? stack[stackIndex]
    : stack[stack.length - 1];

  const color = activePiece.color;
  const oppColor: PieceColor = color === 'w' ? 'b' : 'w';

  switch (activePiece.type) {
    case 'p': {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;

      // Single step forward
      const fRow = row + dir;
      if (fRow >= 0 && fRow < 8) {
        const target = board[fRow][col];
        if (!target) {
          moves.push({ row: fRow, col });
          // Double step forward
          const dRow = row + dir * 2;
          if (row === startRow && dRow >= 0 && dRow < 8) {
            const dTarget = board[dRow][col];
            if (!dTarget) {
              moves.push({ row: dRow, col });
            } else if (variantId === 'D' && dTarget.color === color) {
              // Variant D: Pawn can stack forward onto friendly piece!
              moves.push({ row: dRow, col });
            }
          }
        } else if (variantId === 'D' && target.color === color) {
          // Variant D: Pawn can stack forward onto friendly piece!
          moves.push({ row: fRow, col });
        }
      }

      // Standard Captures and Variant D Stacking
      [-1, 1].forEach(dc => {
        const cCol = col + dc;
        if (fRow >= 0 && fRow < 8 && cCol >= 0 && cCol < 8) {
          const target = board[fRow][cCol];
          if (target) {
            if (target.color === oppColor) {
              if (canCapture(activePiece, target, variantId)) {
                moves.push({ row: fRow, col: cCol });
              }
            } else if (variantId === 'D' && target.color === color) {
              // Variant D: Pawn can land diagonally on own piece to stack!
              moves.push({ row: fRow, col: cCol });
            }
          }
        }
      });

      // En Passant
      if (lastMove && lastMove.piece.type === 'p' && Math.abs(lastMove.from.row - lastMove.to.row) === 2) {
        if (lastMove.to.row === row && Math.abs(lastMove.to.col - col) === 1) {
          const epTarget = board[lastMove.to.row][lastMove.to.col];
          if (epTarget && epTarget.color === oppColor && canCapture(activePiece, epTarget, variantId)) {
            moves.push({ row: row + dir, col: lastMove.to.col });
          }
        }
      }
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
          if (!target) {
            moves.push({ row: r, col: c });
          } else if (target.color === oppColor && canCapture(activePiece, target, variantId)) {
            moves.push({ row: r, col: c });
          } else if (variantId === 'D' && target.color === color) {
            // Variant D: Knight hops onto friendly piece and stacks!
            moves.push({ row: r, col: c });
          }
        }
      });
      break;
    }

    case 'b': {
      const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      dirs.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color === oppColor && canCapture(activePiece, target, variantId)) {
              moves.push({ row: r, col: c });
            } else if (variantId === 'D' && target.color === color) {
              // Variant D: Bishop lands on friendly piece and stacks!
              moves.push({ row: r, col: c });
            }
            break; // Ray blocked
          }
          r += dr;
          c += dc;
        }
      });
      break;
    }

    case 'r': {
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      dirs.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color === oppColor && canCapture(activePiece, target, variantId)) {
              moves.push({ row: r, col: c });
            } else if (variantId === 'D' && target.color === color) {
              // Variant D: Rook lands on friendly piece and stacks!
              moves.push({ row: r, col: c });
            }
            break; // Ray blocked
          }
          r += dr;
          c += dc;
        }
      });
      break;
    }

    case 'q': {
      const dirs = [
        [-1, -1], [-1, 1], [1, -1], [1, 1],
        [-1, 0], [1, 0], [0, -1], [0, 1]
      ];
      dirs.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = board[r][c];
          if (!target) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color === oppColor && canCapture(activePiece, target, variantId)) {
              moves.push({ row: r, col: c });
            } else if (variantId === 'D' && target.color === color) {
              // Variant D: Queen lands on friendly piece and stacks!
              moves.push({ row: r, col: c });
            }
            break; // Ray blocked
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
          if (!target) {
            moves.push({ row: r, col: c });
          } else if (target.color === oppColor && canCapture(activePiece, target, variantId)) {
            moves.push({ row: r, col: c });
          } else if (variantId === 'D' && target.color === color) {
            // Variant D: King hops onto friendly piece and stacks!
            moves.push({ row: r, col: c });
          }
        }
      });

      // Castling
      if (!activePiece.hasMoved) {
        // Kingside castling (col 7 rook)
        const rookK = board[row][7];
        if (rookK && rookK.type === 'r' && !rookK.hasMoved) {
          if (!board[row][5] && !board[row][6]) {
            moves.push({ row, col: 6 });
          }
        }
        // Queenside castling (col 0 rook)
        const rookQ = board[row][0];
        if (rookQ && rookQ.type === 'r' && !rookQ.hasMoved) {
          if (!board[row][1] && !board[row][2] && !board[row][3]) {
            moves.push({ row, col: 2 });
          }
        }
      }
      break;
    }
  }

  return moves;
}

/**
 * Checks if the specified color's King is under attack
 */
export function isKingInCheck(
  board: Board,
  color: PieceColor,
  lastMove: Move | null = null,
  variantId: string = 'A'
): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;

  const oppColor: PieceColor = color === 'w' ? 'b' : 'w';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === oppColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c }, lastMove, variantId);
        if (moves.some(m => m.row === kingPos.row && m.col === kingPos.col)) {
          return true;
        }
      }
    }
  }
  return false;
}

export interface StackableMoveResult {
  nextBoard: Board;
  moveRecord: Move;
  capturedPieces: Piece[];
  isGameOver: boolean;
  winner: PieceColor | null;
  isStacking: boolean;
  carriedPieces: Piece[];
  leftBehindPieces: Piece[];
  finalStackHeight: number;
}

/**
 * Executes a move in Variant D (Stackable Chess)
 * Moving piece carries all pieces above it in the stack. Pieces below remain on the square.
 * Landing on a friendly piece stacks onto it! Landing on an enemy square captures the entire stack!
 */
export function applyStackableMove(
  board: Board,
  from: Square,
  to: Square,
  stackIndex?: number,
  comboCounter: number = 1
): StackableMoveResult {
  const nextBoard = copyBoard(board);
  const sourceCell = nextBoard[from.row][from.col];
  if (!sourceCell) {
    throw new Error(`applyStackableMove: No piece at square ${from.row},${from.col}`);
  }

  const sourceStack = getPieceStack(sourceCell);
  const activeIdx = (stackIndex !== undefined && stackIndex >= 0 && stackIndex < sourceStack.length)
    ? stackIndex
    : sourceStack.length - 1;

  const movingPiece = sourceStack[activeIdx];
  const movingSlice = sourceStack.slice(activeIdx);
  const leftBehindPieces = sourceStack.slice(0, activeIdx);
  const carriedPieces = sourceStack.slice(activeIdx + 1);

  const destCell = nextBoard[to.row][to.col];
  let capturedPieces: Piece[] = [];
  let isGameOver = false;
  let winner: PieceColor | null = null;
  let isStacking = false;
  let newDestStack: Piece[] = [];

  if (destCell && destCell.color !== movingPiece.color) {
    // Enemy target -> captures entire enemy stack!
    capturedPieces = getPieceStack(destCell);
    const hasEnemyKing = capturedPieces.some(p => p.type === 'k');
    if (hasEnemyKing) {
      isGameOver = true;
      winner = movingPiece.color;
    }
    newDestStack = movingSlice;
  } else if (destCell && destCell.color === movingPiece.color) {
    // Friendly target -> stacks onto friendly piece!
    isStacking = true;
    newDestStack = [...getPieceStack(destCell), ...movingSlice];
  } else {
    // Empty square
    newDestStack = movingSlice;
  }

  // Handle pawn promotions
  const isPawnPromotion = (movingPiece.color === 'w' && to.row === 0) || (movingPiece.color === 'b' && to.row === 7);
  if (isPawnPromotion) {
    newDestStack = newDestStack.map(p => {
      if (p.type === 'p') {
        return { ...p, type: 'q' as PieceType };
      }
      return p;
    });
  }

  // Place on destination
  const topPiece = newDestStack[newDestStack.length - 1];
  nextBoard[to.row][to.col] = {
    ...topPiece,
    captureTally: topPiece.captureTally + capturedPieces.length,
    hasMoved: true,
    stack: newDestStack.length > 1 ? newDestStack : undefined,
  };

  // Update source square
  if (leftBehindPieces.length === 0) {
    nextBoard[from.row][from.col] = null;
  } else {
    const topRemaining = leftBehindPieces[leftBehindPieces.length - 1];
    nextBoard[from.row][from.col] = {
      ...topRemaining,
      stack: leftBehindPieces.length > 1 ? leftBehindPieces : undefined,
    };
  }

  // Handle castling rook
  if (movingPiece.type === 'k' && Math.abs(from.col - to.col) === 2) {
    if (to.col === 6) {
      const rook = nextBoard[from.row][7];
      if (rook) {
        nextBoard[from.row][5] = { ...rook, hasMoved: true };
        nextBoard[from.row][7] = null;
      }
    } else if (to.col === 2) {
      const rook = nextBoard[from.row][0];
      if (rook) {
        nextBoard[from.row][3] = { ...rook, hasMoved: true };
        nextBoard[from.row][0] = null;
      }
    }
  }

  // Notation
  const driverSym = movingPiece.type === 'p' ? '' : movingPiece.type.toUpperCase();
  const fromCoord = squareToCoords(from);
  const toCoord = squareToCoords(to);
  let notation = '';

  if (isStacking) {
    notation = `${driverSym}${fromCoord}🥞${toCoord} [Stack ${newDestStack.length}]`;
  } else if (capturedPieces.length > 0) {
    notation = `${driverSym}${fromCoord}x${toCoord}${capturedPieces.length > 1 ? ` (${capturedPieces.length}x)` : ''}`;
  } else {
    notation = `${driverSym}${fromCoord}-${toCoord}`;
  }

  if (isGameOver) {
    notation += ' 👑 King Captured!';
  }

  const moveRecord: Move = {
    id: `move-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    from,
    to,
    piece: movingPiece,
    capturedPiece: capturedPieces[0] || null,
    capturedStack: capturedPieces.length > 0 ? capturedPieces : undefined,
    isCapture: capturedPieces.length > 0,
    stackIndex: activeIdx,
    isStacking,
    tallyBefore: movingPiece.captureTally,
    tallyAfter: movingPiece.captureTally + capturedPieces.length,
    notation,
    timestamp: Date.now(),
    comboCount: capturedPieces.length > 0 ? comboCounter : 0,
    boardState: copyBoard(nextBoard),
  };

  return {
    nextBoard,
    moveRecord,
    capturedPieces,
    isGameOver,
    winner,
    isStacking,
    carriedPieces,
    leftBehindPieces,
    finalStackHeight: newDestStack.length,
  };
}

/**
 * Filter pseudo-legal moves to strictly legal moves (that don't leave King in check, or direct King captures)
 */
export function getValidMoves(
  board: Board,
  from: Square,
  lastMove: Move | null = null,
  variantId: string = 'A',
  stackIndex?: number
): Square[] {
  const piece = board[from.row][from.col];
  if (!piece) return [];

  // If piece has rift sickness, it is disoriented and stunned for this turn
  if (piece.riftSick) {
    return [];
  }

  // Variant D (Stackable Chess) validation
  if (variantId === 'D') {
    const stack = getPieceStack(piece);
    const activeIdx = (stackIndex !== undefined && stackIndex >= 0 && stackIndex < stack.length)
      ? stackIndex
      : stack.length - 1;
    const pseudoMoves = getPseudoLegalMoves(board, from, lastMove, 'D', activeIdx);

    const validMoves: Square[] = [];
    for (const to of pseudoMoves) {
      try {
        const { nextBoard, isGameOver } = applyStackableMove(board, from, to, activeIdx, 1);
        if (isGameOver) {
          validMoves.push(to);
        } else if (!isKingInCheck(nextBoard, piece.color, lastMove, 'D')) {
          validMoves.push(to);
        }
      } catch {
        // Skip invalid simulation
      }
    }
    return validMoves;
  }

  const pseudoMoves = getPseudoLegalMoves(board, from, lastMove, variantId);

  // In Variant C (Teleport Chess), pieces move freely across boards; captures and king captures are resolved via teleport or elimination
  if (variantId === 'C') {
    return pseudoMoves;
  }

  const validMoves: Square[] = [];

  for (const to of pseudoMoves) {
    const targetPiece = board[to.row][to.col];

    // If capturing opponent King, that's immediately legal and wins
    if (targetPiece && targetPiece.type === 'k' && targetPiece.color !== piece.color) {
      validMoves.push(to);
      continue;
    }

    // Simulate move
    const testBoard = copyBoard(board);
    testBoard[to.row][to.col] = {
      ...piece,
      captureTally: targetPiece ? piece.captureTally + 1 : piece.captureTally,
      hasMoved: true,
    };
    testBoard[from.row][from.col] = null;

    // Handle En Passant simulation
    if (piece.type === 'p' && from.col !== to.col && !targetPiece) {
      testBoard[from.row][to.col] = null; // Clear EP captured pawn
    }

    // Handle Castling simulation
    if (piece.type === 'k' && Math.abs(from.col - to.col) === 2) {
      if (to.col === 6) { // Kingside
        testBoard[from.row][5] = testBoard[from.row][7];
        testBoard[from.row][7] = null;
      } else if (to.col === 2) { // Queenside
        testBoard[from.row][3] = testBoard[from.row][0];
        testBoard[from.row][0] = null;
      }
    }

    if (!isKingInCheck(testBoard, piece.color, lastMove, variantId)) {
      validMoves.push(to);
    }
  }

  return validMoves;
}

/**
 * Returns all valid moves for a given color
 */
export function getAllValidMovesForColor(
  board: Board,
  color: PieceColor,
  lastMove: Move | null = null,
  variantId: string = 'A'
): { from: Square; to: Square; piece: Piece; stackIndex?: number }[] {
  const allMoves: { from: Square; to: Square; piece: Piece; stackIndex?: number }[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const from = { row: r, col: c };

        if (variantId === 'D') {
          const stack = getPieceStack(piece);
          for (let sIdx = 0; sIdx < stack.length; sIdx++) {
            const validTos = getValidMoves(board, from, lastMove, 'D', sIdx);
            validTos.forEach(to => {
              allMoves.push({ from, to, piece, stackIndex: sIdx });
            });
          }
        } else {
          const validTos = getValidMoves(board, from, lastMove, variantId);
          validTos.forEach(to => {
            allMoves.push({ from, to, piece });
          });
        }
      }
    }
  }

  return allMoves;
}

/**
 * Applies a move and produces updated board, move record, and game status
 */
export function applyMove(
  board: Board,
  from: Square,
  to: Square,
  comboCounter: number = 1
): { nextBoard: Board; moveRecord: Move; capturedPiece: Piece | null } {
  const nextBoard = copyBoard(board);
  const piece = nextBoard[from.row][from.col]!;
  let capturedPiece = nextBoard[to.row][to.col];

  // En Passant check
  let isEnPassant = false;
  if (piece.type === 'p' && from.col !== to.col && !capturedPiece) {
    capturedPiece = nextBoard[from.row][to.col];
    nextBoard[from.row][to.col] = null;
    isEnPassant = true;
  }

  const isCapture = !!capturedPiece;
  const tallyBefore = piece.captureTally;
  const tallyAfter = isCapture ? tallyBefore + 1 : tallyBefore;

  // Move piece
  let updatedPiece: Piece = {
    ...piece,
    captureTally: tallyAfter,
    hasMoved: true,
  };

  // Pawn promotion auto to Queen
  if (piece.type === 'p' && ((piece.color === 'w' && to.row === 0) || (piece.color === 'b' && to.row === 7))) {
    updatedPiece.type = 'q';
  }

  nextBoard[to.row][to.col] = updatedPiece;
  nextBoard[from.row][from.col] = null;

  // Castling Rook move
  if (piece.type === 'k' && Math.abs(from.col - to.col) === 2) {
    if (to.col === 6) { // Kingside
      const rook = nextBoard[from.row][7];
      if (rook) {
        nextBoard[from.row][5] = { ...rook, hasMoved: true };
        nextBoard[from.row][7] = null;
      }
    } else if (to.col === 2) { // Queenside
      const rook = nextBoard[from.row][0];
      if (rook) {
        nextBoard[from.row][3] = { ...rook, hasMoved: true };
        nextBoard[from.row][0] = null;
      }
    }
  }

  // Algebraic notation
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const pieceSymbol = piece.type === 'p' ? '' : piece.type.toUpperCase();
  const captureSymbol = isCapture ? 'x' : '';
  const targetSq = `${files[to.col]}${8 - to.row}`;
  const tallyStr = isCapture ? ` (tally ${tallyBefore}â†’${tallyAfter})` : '';
  const notation = `${pieceSymbol}${isCapture && piece.type === 'p' ? files[from.col] : ''}${captureSymbol}${targetSq}${tallyStr}`;

  const moveRecord: Move = {
    id: `move-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    from,
    to,
    piece,
    capturedPiece,
    isCapture,
    tallyBefore,
    tallyAfter,
    notation,
    timestamp: Date.now(),
    comboCount: isCapture ? comboCounter : 0,
    boardState: copyBoard(nextBoard),
  };

  return { nextBoard, moveRecord, capturedPiece };
}

export interface TeleportMoveResult {
  nextBoardCurrent: Board;
  nextBoardAlt: Board;
  moveRecord: Move;
  capturedPiece: Piece | null;
  teleportedPiece: Piece | null;
  isPermanentCapture: boolean;
  isGameOver: boolean;
  winner: PieceColor | null;
  teleportTargetSquare?: Square;
  isTelefragged?: boolean;
  isScatterSaved?: boolean;
  crushedPiece?: Piece | null;
}

/**
 * Applies a move in Variant C (Teleport Chess)
 * Incorporates all 6 modular variant settings:
 * 1. Mirror Realm (inverted destination rank)
 * 2. Rift Gateways (voluntary phasing)
 * 3. Rift Sickness (1-turn disorientation stun)
 * 4. Teleport Displacement / "Telefrag" (higher/equal piece crushes occupant)
 * 5. Quantum Shadow Check (cross-realm threats)
 * 6. Capture Tally Synergy (adjacent square scatter using capture tally)
 */
export function applyTeleportMove(
  boardCurrent: Board,
  boardAlt: Board,
  from: Square,
  to: Square,
  boardIndex: 0 | 1 = 0,
  comboCounter: number = 1,
  config?: VariantCConfig
): TeleportMoveResult {
  const nextBoardCurrent = copyBoard(boardCurrent);
  const nextBoardAlt = copyBoard(boardAlt);

  const piece = nextBoardCurrent[from.row][from.col]!;
  const targetPiece = nextBoardCurrent[to.row][to.col];

  let capturedPiece: Piece | null = null;
  let teleportedPiece: Piece | null = null;
  let isPermanentCapture = false;
  let isTelefragged = false;
  let isScatterSaved = false;
  let crushedPiece: Piece | null = null;
  let isGameOver = false;
  let winner: PieceColor | null = null;
  let teleportTargetSquare: Square | undefined;

  const isCapture = !!targetPiece;
  const tallyBefore = piece.captureTally;
  const tallyAfter = isCapture ? tallyBefore + 1 : tallyBefore;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const altBoardLabel = boardIndex === 0 ? 'B2' : 'B1';
  const currBoardLabel = boardIndex === 0 ? 'B1' : 'B2';

  if (targetPiece) {
    // 1. Inverted Mirror Realm calculation
    let destRow = config?.mirrorRealm ? 7 - to.row : to.row;
    let destCol = to.col;
    teleportTargetSquare = { row: destRow, col: destCol };

    let altSquareContent = nextBoardAlt[destRow][destCol];

    // 4. Teleport Displacement / "Telefrag"
    if (altSquareContent !== null && config?.telefragCrush) {
      const teleVal = PIECE_VALUES[targetPiece.type];
      const occVal = PIECE_VALUES[altSquareContent.type];
      if (teleVal >= occVal) {
        // Crushed by teleporting piece!
        isTelefragged = true;
        crushedPiece = altSquareContent;
        if (altSquareContent.type === 'k') {
          isGameOver = true;
          winner = targetPiece.color;
        }
        altSquareContent = null; // Cleared by crush
      }
    }

    // 6. Capture Tally Synergy (Dimensional Mass / Adjacent Scatter)
    if (altSquareContent !== null && config?.tallyScatter && targetPiece.captureTally > 0) {
      const adjacentOffsets = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1],
      ];
      for (const [dr, dc] of adjacentOffsets) {
        const nr = destRow + dr;
        const nc = destCol + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          if (nextBoardAlt[nr][nc] === null) {
            destRow = nr;
            destCol = nc;
            teleportTargetSquare = { row: nr, col: nc };
            altSquareContent = null;
            isScatterSaved = true;
            targetPiece.captureTally = Math.max(0, targetPiece.captureTally - 1);
            break;
          }
        }
      }
    }

    if (altSquareContent === null) {
      // EMPTY: Teleports to alternate board!
      let teleported: Piece = {
        ...targetPiece,
        hasMoved: true,
        // 3. Rift Sickness: 1-turn disorientation stun
        riftSick: config?.riftSickness ? true : false,
      };

      // Pawn promotion upon teleporting to back rank
      if (
        teleported.type === 'p' &&
        ((teleported.color === 'w' && destRow === 0) ||
          (teleported.color === 'b' && destRow === 7))
      ) {
        teleported.type = 'q';
      }

      nextBoardAlt[destRow][destCol] = teleported;
      teleportedPiece = teleported;
      isPermanentCapture = false;
    } else {
      // OCCUPIED: Cannot teleport -> permanently captured & removed!
      isPermanentCapture = true;
      capturedPiece = targetPiece;
      teleportedPiece = null;

      // If King permanently eliminated
      if (targetPiece.type === 'k') {
        isGameOver = true;
        winner = piece.color;
      }
    }
  }

  // Move piece on current board
  let updatedPiece: Piece = {
    ...piece,
    captureTally: tallyAfter,
    hasMoved: true,
  };

  // Pawn promotion on current board
  if (
    piece.type === 'p' &&
    ((piece.color === 'w' && to.row === 0) ||
      (piece.color === 'b' && to.row === 7))
  ) {
    updatedPiece.type = 'q';
  }

  nextBoardCurrent[to.row][to.col] = updatedPiece;
  nextBoardCurrent[from.row][from.col] = null;

  // Castling
  if (piece.type === 'k' && Math.abs(from.col - to.col) === 2) {
    if (to.col === 6) {
      // Kingside
      const rook = nextBoardCurrent[from.row][7];
      if (rook) {
        nextBoardCurrent[from.row][5] = { ...rook, hasMoved: true };
        nextBoardCurrent[from.row][7] = null;
      }
    } else if (to.col === 2) {
      // Queenside
      const rook = nextBoardCurrent[from.row][0];
      if (rook) {
        nextBoardCurrent[from.row][3] = { ...rook, hasMoved: true };
        nextBoardCurrent[from.row][0] = null;
      }
    }
  }

  // Notation
  const pieceSymbol = piece.type === 'p' ? '' : piece.type.toUpperCase();
  const captureSymbol = isCapture ? 'x' : '';
  const targetSq = `${files[to.col]}${8 - to.row}`;
  let actionSuffix = '';
  if (teleportedPiece && teleportTargetSquare) {
    const telefragTag = isTelefragged ? ' 💥Crush' : '';
    const scatterTag = isScatterSaved ? ' 🌀Scatter' : '';
    actionSuffix = ` ⚡(${altBoardLabel}:${files[teleportTargetSquare.col]}${8 - teleportTargetSquare.row}${telefragTag}${scatterTag})`;
  } else if (isPermanentCapture) {
    actionSuffix = ` 💥(Captured)`;
  }

  const notation = `[${currBoardLabel}] ${pieceSymbol}${
    isCapture && piece.type === 'p' ? files[from.col] : ''
  }${captureSymbol}${targetSq}${actionSuffix}`;

  const moveRecord: Move = {
    id: `move-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    from,
    to,
    piece,
    capturedPiece: isPermanentCapture ? targetPiece : crushedPiece || null,
    teleportedPiece,
    isPermanentCapture,
    isTelefragged,
    isScatterSaved,
    boardIndex,
    isCapture,
    tallyBefore,
    tallyAfter,
    notation,
    timestamp: Date.now(),
    comboCount: isCapture ? comboCounter : 0,
    boardState: copyBoard(boardIndex === 0 ? nextBoardCurrent : nextBoardAlt),
    board2State: copyBoard(boardIndex === 0 ? nextBoardAlt : nextBoardCurrent),
  };

  return {
    nextBoardCurrent,
    nextBoardAlt,
    moveRecord,
    capturedPiece: isPermanentCapture ? targetPiece : crushedPiece || null,
    teleportedPiece,
    isPermanentCapture,
    isTelefragged,
    isScatterSaved,
    crushedPiece,
    isGameOver,
    winner,
    teleportTargetSquare,
  };
}

/**
 * 2. Voluntary Rift Gateways: Phase shifts a piece through a center rift square
 */
export function applyRiftPhaseShift(
  boardCurrent: Board,
  boardAlt: Board,
  square: Square,
  boardIndex: 0 | 1 = 0,
  config?: VariantCConfig
): {
  nextBoardCurrent: Board;
  nextBoardAlt: Board;
  success: boolean;
  teleportedPiece?: Piece;
  targetSquare?: Square;
  moveRecord?: Move;
} {
  const piece = boardCurrent[square.row][square.col];
  if (!piece) return { nextBoardCurrent: boardCurrent, nextBoardAlt: boardAlt, success: false };

  const destRow = config?.mirrorRealm ? 7 - square.row : square.row;
  const destCol = square.col;

  // Destination on alternate board must be open
  if (boardAlt[destRow][destCol] !== null) {
    return { nextBoardCurrent: boardCurrent, nextBoardAlt: boardAlt, success: false };
  }

  const nextBoardCurrent = copyBoard(boardCurrent);
  const nextBoardAlt = copyBoard(boardAlt);

  const teleported: Piece = {
    ...piece,
    hasMoved: true,
    riftSick: config?.riftSickness ? true : false,
  };

  // Pawn promotion if warped to back rank
  if (
    teleported.type === 'p' &&
    ((teleported.color === 'w' && destRow === 0) || (teleported.color === 'b' && destRow === 7))
  ) {
    teleported.type = 'q';
  }

  nextBoardCurrent[square.row][square.col] = null;
  nextBoardAlt[destRow][destCol] = teleported;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const currBoardLabel = boardIndex === 0 ? 'B1' : 'B2';
  const altBoardLabel = boardIndex === 0 ? 'B2' : 'B1';
  const notation = `[${currBoardLabel}] ⚡Phase ${piece.type.toUpperCase()}(${files[square.col]}${8 - square.row} ➔ ${altBoardLabel}:${files[destCol]}${8 - destRow})`;

  const moveRecord: Move = {
    id: `move-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    from: square,
    to: { row: destRow, col: destCol },
    piece,
    capturedPiece: null,
    teleportedPiece: teleported,
    isPermanentCapture: false,
    boardIndex,
    isCapture: false,
    tallyBefore: piece.captureTally,
    tallyAfter: piece.captureTally,
    notation,
    timestamp: Date.now(),
    comboCount: 0,
    boardState: copyBoard(boardIndex === 0 ? nextBoardCurrent : nextBoardAlt),
    board2State: copyBoard(boardIndex === 0 ? nextBoardAlt : nextBoardCurrent),
  };

  return {
    nextBoardCurrent,
    nextBoardAlt,
    success: true,
    teleportedPiece: teleported,
    targetSquare: { row: destRow, col: destCol },
    moveRecord,
  };
}

/**
 * Clears 1-turn rift sickness for a given color's pieces across both boards after their turn concludes
 */
export function clearRiftSicknessForColor(board: Board, color: PieceColor): Board {
  const next = copyBoard(board);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (next[r][c] && next[r][c]!.color === color && next[r][c]!.riftSick) {
        next[r][c] = { ...next[r][c]!, riftSick: false };
      }
    }
  }
  return next;
}

/**
 * Calculates all squares directly attacked by a given color on a board
 */
export function getAttackedSquaresForColor(board: Board, color: PieceColor): boolean[][] {
  const attacked: boolean[][] = Array.from({ length: 8 }, () => Array(8).fill(false));
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c }, null, 'C');
        for (const m of moves) {
          attacked[m.row][m.col] = true;
        }
      }
    }
  }
  return attacked;
}

/**
 * 5. Quantum Shadow Check: checks cross-realm attack rays that project onto the alternate realm
 */
export function getQuantumShadowStatus(
  board1: Board,
  board2: Board,
  color: PieceColor,
  config?: VariantCConfig
): { inQuantumCheck: boolean; b1ShadowSquares: Square[]; b2ShadowSquares: Square[] } {
  if (!config?.quantumShadow) {
    return { inQuantumCheck: false, b1ShadowSquares: [], b2ShadowSquares: [] };
  }

  const enemyColor: PieceColor = color === 'w' ? 'b' : 'w';

  // Attacks from B2 that project onto B1
  const b2EnemyAttacks = getAttackedSquaresForColor(board2, enemyColor);
  // Attacks from B1 that project onto B2
  const b1EnemyAttacks = getAttackedSquaresForColor(board1, enemyColor);

  const b1ShadowSquares: Square[] = [];
  const b2ShadowSquares: Square[] = [];
  let inQuantumCheck = false;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const mirrorR = config.mirrorRealm ? 7 - r : r;

      if (b2EnemyAttacks[mirrorR][c]) {
        b1ShadowSquares.push({ row: r, col: c });
        const p = board1[r][c];
        if (p && p.type === 'k' && p.color === color) {
          inQuantumCheck = true;
        }
      }

      if (b1EnemyAttacks[mirrorR][c]) {
        b2ShadowSquares.push({ row: r, col: c });
        const p = board2[r][c];
        if (p && p.type === 'k' && p.color === color) {
          inQuantumCheck = true;
        }
      }
    }
  }

  return { inQuantumCheck, b1ShadowSquares, b2ShadowSquares };
}

/**
 * Counts kings of a given color across both boards
 */
export function countKingsAcrossBoards(board1: Board, board2: Board, color: PieceColor): number {
  let count = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board1[r][c]?.type === 'k' && board1[r][c]?.color === color) count++;
      if (board2[r][c]?.type === 'k' && board2[r][c]?.color === color) count++;
    }
  }
  return count;
}

/**
 * Evaluates game status for Variant C (Teleport Chess across two boards)
 */
export function evaluateGameStatusTeleport(
  board1: Board,
  board2: Board,
  currentTurn: PieceColor,
  config?: VariantCConfig
): { status: GameStatus; winner: PieceColor | null; inQuantumCheck?: boolean } {
  const whiteKings = countKingsAcrossBoards(board1, board2, 'w');
  const blackKings = countKingsAcrossBoards(board1, board2, 'b');

  if (whiteKings === 0) {
    return { status: 'king_captured', winner: 'b' };
  }
  if (blackKings === 0) {
    return { status: 'king_captured', winner: 'w' };
  }

  const moves1 = getAllValidMovesForColor(board1, currentTurn, null, 'C');
  const moves2 = getAllValidMovesForColor(board2, currentTurn, null, 'C');

  if (moves1.length === 0 && moves2.length === 0) {
    return { status: 'stalemate', winner: null };
  }

  // Check Quantum Shadow check if modifier is active
  const quantum = getQuantumShadowStatus(board1, board2, currentTurn, config);
  if (quantum.inQuantumCheck) {
    return { status: 'check', winner: null, inQuantumCheck: true };
  }

  return { status: 'active', winner: null };
}

/**
 * Checks if a King is physically blockaded / trapped with no legal moves
 */
export function isKingTrapped(
  board: Board,
  kingColor: PieceColor,
  lastMove: Move | null = null,
  variantId: string = 'A'
): boolean {
  const kingPos = findKing(board, kingColor);
  if (!kingPos) return false;

  // Count remaining pieces for kingColor
  let pieceCount = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === kingColor) pieceCount++;
    }
  }

  if (pieceCount > 1) return false; // King is not the only piece left

  // Check if King has zero valid moves
  const kingMoves = getValidMoves(board, kingPos, lastMove, variantId);
  if (kingMoves.length > 0) return false;

  // Check if King is surrounded or adjacent to opponent pieces
  const dirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  let adjacentOpponents = 0;
  const oppColor = kingColor === 'w' ? 'b' : 'w';

  dirs.forEach(([dr, dc]) => {
    const r = kingPos.row + dr;
    const c = kingPos.col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const target = board[r][c];
      if (target && target.color === oppColor) {
        adjacentOpponents++;
      }
    }
  });

  return adjacentOpponents >= 1;
}

/**
 * Evaluates the full game status
 */
export function evaluateGameStatus(
  board: Board,
  currentTurn: PieceColor,
  lastMove: Move | null = null,
  variantId: string = 'A'
): { status: GameStatus; winner: PieceColor | null } {
  // 1. King captured?
  const whiteKing = findKing(board, 'w');
  const blackKing = findKing(board, 'b');

  if (!whiteKing) {
    return { status: 'king_captured', winner: 'b' };
  }
  if (!blackKing) {
    return { status: 'king_captured', winner: 'w' };
  }

  // 2. Trapped King check?
  if (isKingTrapped(board, currentTurn, lastMove, variantId)) {
    return { status: 'king_trapped', winner: currentTurn === 'w' ? 'b' : 'w' };
  }

  // 3. Valid moves check
  const validMoves = getAllValidMovesForColor(board, currentTurn, lastMove, variantId);
  const inCheck = isKingInCheck(board, currentTurn, lastMove, variantId);

  if (validMoves.length === 0) {
    if (inCheck) {
      return { status: 'checkmate', winner: currentTurn === 'w' ? 'b' : 'w' };
    } else {
      return { status: 'stalemate', winner: null };
    }
  }

  if (inCheck) {
    return { status: 'check', winner: null };
  }

  return { status: 'active', winner: null };
}

/**
 * Generate FEN representation
 */
export function boardToFen(board: Board, turn: PieceColor): string {
  let fen = '';
  for (let r = 0; r < 8; r++) {
    let emptyCount = 0;
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          fen += emptyCount;
          emptyCount = 0;
        }
        const char = piece.type;
        fen += piece.color === 'w' ? char.toUpperCase() : char.toLowerCase();
      }
    }
    if (emptyCount > 0) fen += emptyCount;
    if (r < 7) fen += '/';
  }
  fen += ` ${turn} - - 0 1`;
  return fen;
}
