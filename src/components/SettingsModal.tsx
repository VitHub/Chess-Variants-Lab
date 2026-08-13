import React from 'react';
import { GameSettings, ThemeId } from '../types';
import { SoundEngine } from '../utils/sound';
import { THEMES } from '../utils/themes';
import { PIECE_COLOR_PRESETS, getComplementaryColor } from '../utils/colorUtils';
import { ChessPiece } from './ChessPiece';
import { Settings, Volume2, VolumeX, Cpu, Sliders, Palette, Sparkles, RefreshCw, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const currentTheme = THEMES[settings.theme] || THEMES.cyber;

  const handleApplyComplementary = () => {
    SoundEngine.playClick();
    // Generate complementary fill color for Black pieces based on White piece fill color
    const complementary = getComplementaryColor(settings.whitePieceColor || '#FFFFFF');
    onUpdateSettings({
      blackPieceColor: complementary,
      blackPieceStroke: '#FFFFFF',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-bold text-zinc-100">
              Engine & Game Configuration
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="custom-scrollbar my-4 max-h-[460px] space-y-4 overflow-y-auto pr-1">
          {/* Piece Color & Complementary Contrast Customizer */}
          <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Sparkles className="h-4 w-4 text-amber-400" />
                Chess Piece Color & Contrast Customizer
              </label>
              <button
                type="button"
                onClick={handleApplyComplementary}
                className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] font-extrabold text-amber-300 hover:bg-amber-500/30 transition-all border border-amber-500/40"
                title="Calculate 180° complementary hue for opponent piece color"
              >
                <RefreshCw className="h-3 w-3" />
                Auto Complement
              </button>
            </div>

            {/* Presets */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-zinc-400">High-Contrast & Complementary Presets</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {PIECE_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      SoundEngine.playClick();
                      onUpdateSettings({
                        whitePieceColor: preset.whiteColor,
                        whitePieceStroke: preset.whiteStroke,
                        blackPieceColor: preset.blackColor,
                        blackPieceStroke: preset.blackStroke,
                      });
                    }}
                    className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 text-left transition-all hover:border-amber-500/50 hover:bg-zinc-900"
                  >
                    <span className="text-[10px] font-bold text-zinc-300 truncate max-w-[80px]">
                      {preset.name.split(' ')[0]}
                    </span>
                    <div className="flex items-center gap-1">
                      <span
                        className="h-3.5 w-3.5 rounded-full border shadow-sm"
                        style={{ backgroundColor: preset.whiteColor, borderColor: preset.whiteStroke }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border shadow-sm"
                        style={{ backgroundColor: preset.blackColor, borderColor: preset.blackStroke }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Color Pickers */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* White / Human Player Piece Colors */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 space-y-2">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-1">
                  <span className="text-[11px] font-bold text-zinc-200">White / Player 1</span>
                  <span
                    className="h-3 w-3 rounded-full border border-zinc-700"
                    style={{ backgroundColor: settings.whitePieceColor }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <label className="flex flex-col gap-1 text-zinc-400 font-medium">
                    Fill
                    <input
                      type="color"
                      value={settings.whitePieceColor || '#FFFFFF'}
                      onChange={(e) => onUpdateSettings({ whitePieceColor: e.target.value })}
                      className="h-7 w-full cursor-pointer appearance-none rounded border-0 bg-transparent"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-zinc-400 font-medium">
                    Outline
                    <input
                      type="color"
                      value={settings.whitePieceStroke || '#111111'}
                      onChange={(e) => onUpdateSettings({ whitePieceStroke: e.target.value })}
                      className="h-7 w-full cursor-pointer appearance-none rounded border-0 bg-transparent"
                    />
                  </label>
                </div>
              </div>

              {/* Black / Computer / Opponent Piece Colors */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 space-y-2">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-1">
                  <span className="text-[11px] font-bold text-zinc-200">Black / Computer</span>
                  <span
                    className="h-3 w-3 rounded-full border border-zinc-700"
                    style={{ backgroundColor: settings.blackPieceColor }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <label className="flex flex-col gap-1 text-zinc-400 font-medium">
                    Fill
                    <input
                      type="color"
                      value={settings.blackPieceColor || '#121212'}
                      onChange={(e) => onUpdateSettings({ blackPieceColor: e.target.value })}
                      className="h-7 w-full cursor-pointer appearance-none rounded border-0 bg-transparent"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-zinc-400 font-medium">
                    Outline
                    <input
                      type="color"
                      value={settings.blackPieceStroke || '#FFFFFF'}
                      onChange={(e) => onUpdateSettings({ blackPieceStroke: e.target.value })}
                      className="h-7 w-full cursor-pointer appearance-none rounded border-0 bg-transparent"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Live Board Contrast Preview Box */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-2 space-y-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block text-center">
                Live Contrast Preview ({currentTheme.name} Theme)
              </span>
              <div className="grid grid-cols-2 gap-2 h-16 rounded-lg overflow-hidden border border-zinc-800">
                {/* Light Square Preview */}
                <div
                  className="flex items-center justify-around h-full p-1"
                  style={{ backgroundColor: currentTheme.lightSquare }}
                >
                  <ChessPiece
                    type="n"
                    color="w"
                    className="h-10 w-10"
                    customWhiteColor={settings.whitePieceColor}
                    customWhiteStroke={settings.whitePieceStroke}
                  />
                  <ChessPiece
                    type="n"
                    color="b"
                    className="h-10 w-10"
                    customBlackColor={settings.blackPieceColor}
                    customBlackStroke={settings.blackPieceStroke}
                  />
                </div>
                {/* Dark Square Preview */}
                <div
                  className="flex items-center justify-around h-full p-1"
                  style={{ backgroundColor: currentTheme.darkSquare }}
                >
                  <ChessPiece
                    type="n"
                    color="w"
                    className="h-10 w-10"
                    customWhiteColor={settings.whitePieceColor}
                    customWhiteStroke={settings.whitePieceStroke}
                  />
                  <ChessPiece
                    type="n"
                    color="b"
                    className="h-10 w-10"
                    customBlackColor={settings.blackPieceColor}
                    customBlackStroke={settings.blackPieceStroke}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Game Mode */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
              <Cpu className="h-3.5 w-3.5 text-amber-400" />
              Game Mode
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-zinc-950 p-1 border border-zinc-800">
              {[
                { id: 'hvc', label: 'VS Computer' },
                { id: 'hvh', label: 'Pass & Play' },
                { id: 'cvc', label: 'Bot vs Bot' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ mode: m.id as any });
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition-all ${
                    settings.mode === m.id
                      ? 'bg-amber-500 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI Difficulty */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
              <Sliders className="h-3.5 w-3.5 text-amber-400" />
              AI Difficulty
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-zinc-950 p-1 border border-zinc-800">
              {[
                { id: 'easy', label: 'Easy' },
                { id: 'medium', label: 'Medium' },
                { id: 'hard', label: 'Hard' },
              ].map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ aiDifficulty: d.id as any });
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition-all ${
                    settings.aiDifficulty === d.id
                      ? 'bg-amber-500 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Computer vs Computer Delay Slider */}
          {settings.mode === 'cvc' && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300">Bot vs Bot Move Delay</span>
                <span className="font-mono font-bold text-amber-400">
                  {settings.cvcDelaySeconds.toFixed(1)} seconds
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={settings.cvcDelaySeconds}
                onChange={(e) =>
                  onUpdateSettings({ cvcDelaySeconds: parseFloat(e.target.value) })
                }
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
              />
              <p className="text-[10px] text-zinc-400">
                Adjust how long each bot waits between turns so you can observe tactics clearly.
              </p>
            </div>
          )}

          {/* Player Color in VS Computer */}
          {settings.mode === 'hvc' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">You Play As</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ aiPlayerColor: 'b' }); // Player is White, AI is Black
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                    settings.aiPlayerColor === 'b'
                      ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  White (Moves First)
                </button>
                <button
                  onClick={() => {
                    SoundEngine.playClick();
                    onUpdateSettings({ aiPlayerColor: 'w' }); // Player is Black, AI is White
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                    settings.aiPlayerColor === 'w'
                      ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Black (AI Moves First)
                </button>
              </div>
            </div>
          )}

          {/* Theme */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
              <Palette className="h-3.5 w-3.5 text-amber-400" />
              Board Theme
            </label>
            <select
              value={settings.theme}
              onChange={(e) => {
                SoundEngine.playClick();
                onUpdateSettings({ theme: e.target.value as ThemeId });
              }}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs font-medium text-zinc-200 focus:border-amber-500 focus:outline-none"
            >
              {Object.values(THEMES).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sound Controls */}
          <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-amber-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-zinc-500" />
                )}
                <span className="text-xs font-bold text-zinc-200">Synthesizer Sound Effects</span>
              </div>
              <button
                onClick={() => {
                  const enabled = !settings.soundEnabled;
                  SoundEngine.setEnabled(enabled);
                  onUpdateSettings({ soundEnabled: enabled });
                }}
                className={`h-5 w-9 rounded-full transition-colors ${
                  settings.soundEnabled ? 'bg-amber-500' : 'bg-zinc-800'
                } relative`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-zinc-950 transition-transform ${
                    settings.soundEnabled ? 'left-4' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            {settings.soundEnabled && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Volume</span>
                  <span>{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.soundVolume}
                  onChange={(e) => {
                    const vol = parseFloat(e.target.value);
                    SoundEngine.setVolume(vol);
                    onUpdateSettings({ soundVolume: vol });
                  }}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
                />
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 active:scale-95"
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
