import { Board, GameStatus, Move, Piece, PieceColor, PieceType, Square } from '../types';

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

export function copyBoard(board: Board): Board {
  return board.map(row => row.map(cell => cell ? { ...cell } : null));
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
      if (piece && piece.type === 'k' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

/**
 * Core Variant Rule:
 * - Variant A: A piece can ONLY capture an opponent piece if both pieces have EQUAL capture tallies!
 * - Variant B: A piece can capture any opponent piece with a tally count LESS THAN OR EQUAL to its own tally (attacker.captureTally >= target.captureTally).
 * - Variant C: Teleport Chess! Normal piece capture permissions.
 */
export function canCapture(attacker: Piece, target: Piece, variantId: string = 'A'): boolean {
  if (attacker.color === target.color) return false;
  if (variantId === 'C') {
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
  variantId: string = 'A'
): Square[] {
  const piece = board[from.row][from.col];
  if (!piece) return [];

  const moves: Square[] = [];
  const { row, col } = from;
  const color = piece.color;
  const oppColor: PieceColor = color === 'w' ? 'b' : 'w';

  switch (piece.type) {
    case 'p': {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;

      // Single step forward
      const fRow = row + dir;
      if (fRow >= 0 && fRow < 8 && !board[fRow][col]) {
        moves.push({ row: fRow, col });

        // Double step forward
        const dRow = row + dir * 2;
        if (row === startRow && !board[dRow][col]) {
          moves.push({ row: dRow, col });
        }
      }

      // Standard Captures
      [-1, 1].forEach(dc => {
        const cCol = col + dc;
        if (fRow >= 0 && fRow < 8 && cCol >= 0 && cCol < 8) {
          const target = board[fRow][cCol];
          if (target && target.color === oppColor) {
            // Check tally rule based on variant!
            if (canCapture(piece, target, variantId)) {
              moves.push({ row: fRow, col: cCol });
            }
          }
        }
      });

      // En Passant
      if (lastMove && lastMove.piece.type === 'p' && Math.abs(lastMove.from.row - lastMove.to.row) === 2) {
        if (lastMove.to.row === row && Math.abs(lastMove.to.col - col) === 1) {
          const epTarget = board[lastMove.to.row][lastMove.to.col];
          if (epTarget && epTarget.color === oppColor && canCapture(piece, epTarget, variantId)) {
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
          } else if (target.color === oppColor && canCapture(piece, target, variantId)) {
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
            if (target.color === oppColor && canCapture(piece, target, variantId)) {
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
            if (target.color === oppColor && canCapture(piece, target, variantId)) {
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
            if (target.color === oppColor && canCapture(piece, target, variantId)) {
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
          } else if (target.color === oppColor && canCapture(piece, target, variantId)) {
            moves.push({ row: r, col: c });
          }
        }
      });

      // Castling
      if (!piece.hasMoved) {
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

/**
 * Filter pseudo-legal moves to strictly legal moves (that don't leave King in check, or direct King captures)
 */
export function getValidMoves(
  board: Board,
  from: Square,
  lastMove: Move | null = null,
  variantId: string = 'A'
): Square[] {
  const piece = board[from.row][from.col];
  if (!piece) return [];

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
): { from: Square; to: Square; piece: Piece }[] {
  const allMoves: { from: Square; to: Square; piece: Piece }[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const from = { row: r, col: c };
        const validTos = getValidMoves(board, from, lastMove, variantId);
        validTos.forEach(to => {
          allMoves.push({ from, to, piece });
        });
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
}

/**
 * Applies a move in Variant C (Teleport Chess)
 * Captured piece teleports to corresponding square on alternate board if empty;
 * If alternate square is occupied, the piece is permanently eliminated.
 */
export function applyTeleportMove(
  boardCurrent: Board,
  boardAlt: Board,
  from: Square,
  to: Square,
  boardIndex: 0 | 1 = 0,
  comboCounter: number = 1
): TeleportMoveResult {
  const nextBoardCurrent = copyBoard(boardCurrent);
  const nextBoardAlt = copyBoard(boardAlt);

  const piece = nextBoardCurrent[from.row][from.col]!;
  const targetPiece = nextBoardCurrent[to.row][to.col];

  let capturedPiece: Piece | null = null;
  let teleportedPiece: Piece | null = null;
  let isPermanentCapture = false;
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
    teleportTargetSquare = { row: to.row, col: to.col };
    // Check corresponding square on alternate board
    const altSquareContent = nextBoardAlt[to.row][to.col];

    if (altSquareContent === null) {
      // EMPTY: Teleports to alternate board!
      let teleported: Piece = {
        ...targetPiece,
        hasMoved: true,
      };

      // Pawn promotion upon teleporting to back rank
      if (
        teleported.type === 'p' &&
        ((teleported.color === 'w' && to.row === 0) ||
          (teleported.color === 'b' && to.row === 7))
      ) {
        teleported.type = 'q';
      }

      nextBoardAlt[to.row][to.col] = teleported;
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
  if (teleportedPiece) {
    actionSuffix = ` ⚡(${altBoardLabel}:${targetSq})`;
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
    capturedPiece: isPermanentCapture ? targetPiece : null,
    teleportedPiece,
    isPermanentCapture,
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
    capturedPiece: isPermanentCapture ? targetPiece : null,
    teleportedPiece,
    isPermanentCapture,
    isGameOver,
    winner,
    teleportTargetSquare,
  };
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
  currentTurn: PieceColor
): { status: GameStatus; winner: PieceColor | null } {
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
