export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface Piece {
  id: string;
  type: PieceType;
  color: PieceColor;
  captureTally: number; // Internal tally of opponent pieces captured
  hasMoved?: boolean;
  riftSick?: boolean; // 1-turn disorientation stun from teleporting
  stack?: Piece[]; // Variant D (Stackable Chess): full stack of pieces from bottom [0] to top [length - 1]
}

export interface Square {
  row: number; // 0 (rank 8) to 7 (rank 1)
  col: number; // 0 (file a) to 7 (file h)
}

export type Board = (Piece | null)[][]; // 8x8 matrix

export type GameMode = 'hvh' | 'hvc' | 'cvc';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type ThemeId = 'emerald' | 'walnut' | 'slate' | 'cyber';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  lightSquare: string;
  darkSquare: string;
  accentSquare: string;
  moveIndicator: string;
  border: string;
  boardBg: string;
  tallyColor: string;
}

export interface Move {
  id: string;
  from: Square;
  to: Square;
  piece: Piece;
  capturedPiece: Piece | null;
  teleportedPiece?: Piece | null;
  isPermanentCapture?: boolean;
  isTelefragged?: boolean;
  isScatterSaved?: boolean;
  boardIndex?: 0 | 1; // 0 = Left Board (Realm 1), 1 = Right Board (Realm 2)
  isCapture: boolean;
  stackIndex?: number;
  isStacking?: boolean;
  capturedStack?: Piece[];
  tallyBefore: number;
  tallyAfter: number;
  notation: string;
  timestamp: number;
  comboCount: number;
  boardState: Board;
  board2State?: Board;
}

export interface PositionSnapshot {
  id: string;
  label: string;
  timestamp: number;
  turn: PieceColor;
  turnCount: number;
  board: Board;
  board2?: Board;
  moveHistory: Move[];
  capturedWhite: Piece[];
  capturedBlack: Piece[];
  variantId: string;
}

export type GameStatus = 
  | 'active'
  | 'check'
  | 'checkmate'
  | 'king_captured'
  | 'king_trapped'
  | 'stalemate'
  | 'draw';

export interface GameSettings {
  mode: GameMode;
  aiDifficulty: AIDifficulty;
  aiPlayerColor: PieceColor; // Color AI plays in HvC mode
  cvcDelaySeconds: number; // Delay in seconds for Computer vs Computer (0.1 to 5.0)
  humanThinkingDelayMs: number; // Latency for AI response in HvC
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  theme: ThemeId;
  showTallyOverlay: boolean;
  highlightValidMoves: boolean;
  // Custom Piece Color Settings for High Contrast & Accessibility
  whitePieceColor: string;
  whitePieceStroke: string;
  blackPieceColor: string;
  blackPieceStroke: string;
}

export interface VariantInfo {
  id: string; // 'A', 'B', ... 'Z'
  name: string;
  subtitle: string;
  description: string;
  active: boolean;
  rules: string[];
}

export interface VariantCConfig {
  mirrorRealm: boolean;   // 1. Inverted / Mirrored Realm (Vertical flip: row = 7 - row)
  riftGateways: boolean;  // 2. Voluntary Rift Gateways (Center portal squares d4, e4, d5, e5)
  riftSickness: boolean;  // 3. Rift Sickness (1-turn stun upon dimensional transit)
  telefragCrush: boolean; // 4. Teleport Displacement / Telefrag (Crush lower/equal tier occupants)
  quantumShadow: boolean; // 5. Quantum Shadow Check (Cross-realm attack ray threats)
  tallyScatter: boolean;  // 6. Capture Tally Synergy (Dimensional Mass adjacent scatter)
}

export const DEFAULT_VARIANT_C_CONFIG: VariantCConfig = {
  mirrorRealm: false,
  riftGateways: false,
  riftSickness: false,
  telefragCrush: false,
  quantumShadow: false,
  tallyScatter: false,
};
