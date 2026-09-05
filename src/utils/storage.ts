import { Board, DEFAULT_VARIANT_C_CONFIG, GameSettings, Move, Piece, PieceColor, PositionSnapshot, VariantCConfig } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'chess_variants_settings_v1',
  GAME_STATE: 'chess_variants_active_game_v1',
  SNAPSHOTS: 'chess_variants_snapshots_v1',
  VARIANT_C_CONFIG: 'chess_variants_variant_c_config_v1',
};

export const DEFAULT_SETTINGS: GameSettings = {
  mode: 'hvc',
  aiDifficulty: 'medium',
  aiPlayerColor: 'b',
  cvcDelaySeconds: 0.8,
  humanThinkingDelayMs: 220,
  soundEnabled: true,
  soundVolume: 0.8,
  theme: 'cyber',
  showTallyOverlay: true,
  highlightValidMoves: true,
  whitePieceColor: '#FFFFFF',
  whitePieceStroke: '#111111',
  blackPieceColor: '#121212',
  blackPieceStroke: '#FFFFFF',
};

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load settings', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export interface StoredGameState {
  board: Board;
  board2?: Board;
  turn: PieceColor;
  moveHistory: Move[];
  variantId: string;
  capturedWhite: Piece[];
  capturedBlack: Piece[];
  timestamp: number;
}

export function loadGameState(): StoredGameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load active game state', e);
    return null;
  }
}

export function saveGameState(state: StoredGameState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save game state', e);
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.GAME_STATE);
  } catch (e) {
    console.error('Failed to clear game state', e);
  }
}

export function loadSnapshots(): PositionSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SNAPSHOTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load snapshots', e);
    return [];
  }
}

export function saveSnapshots(snapshots: PositionSnapshot[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(snapshots));
  } catch (e) {
    console.error('Failed to save snapshots', e);
  }
}

export function loadVariantCConfig(): VariantCConfig {
  if (typeof window === 'undefined') return DEFAULT_VARIANT_C_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VARIANT_C_CONFIG);
    if (!raw) return DEFAULT_VARIANT_C_CONFIG;
    return { ...DEFAULT_VARIANT_C_CONFIG, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load Variant C config', e);
    return DEFAULT_VARIANT_C_CONFIG;
  }
}

export function saveVariantCConfig(config: VariantCConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.VARIANT_C_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save Variant C config', e);
  }
}
