import React from 'react';
import { GameMode, ThemeId } from '../types';
import { SoundEngine } from '../utils/sound';
import { THEMES } from '../utils/themes';
import { Volume2, VolumeX, Bookmark, Settings, RotateCcw, Wifi, Crown } from 'lucide-react';

interface HeaderProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  onOpenSnapshots: () => void;
  onOpenSettings: () => void;
  onResetGame: () => void;
  snapshotCount: number;
  selectedVariant?: string;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  theme,
  onThemeChange,
  soundEnabled,
  onSoundToggle,
  onOpenSnapshots,
  onOpenSettings,
  onResetGame,
  snapshotCount,
  selectedVariant = 'A',
}) => {
  const getVariantLabel = (id: string) => {
    switch (id) {
      case 'A':
        return 'Variant A: Equal Tally Capture';
      case 'B':
        return 'Variant B: Tally Hierarchy (≤ Tally)';
      case 'C':
        return 'Variant C: Teleport Chess (Dual Realm)';
      case 'D':
        return 'Variant D: Stackable Chess ("Stack & Crack")';
      default:
        return `Variant ${id}`;
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 px-4 py-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        {/* Left Branding & Offline Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-zinc-950 shadow-md shadow-amber-500/20">
              <Crown className="h-5 w-5 fill-zinc-950 stroke-zinc-950" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-zinc-100">
                Chess Variants Lab
              </h1>
              <span className="text-xs font-semibold text-amber-400">
                {getVariantLabel(selectedVariant)}
              </span>
            </div>
          </div>

          {/* Offline Ready Badge */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            <Wifi className="h-3 w-3" />
            <span>OFFLINE READY</span>
          </div>
        </div>

        {/* Center Quick Mode Selector */}
        <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            onClick={() => {
              SoundEngine.playClick();
              onModeChange('hvc');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === 'hvc'
                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            VS Computer
          </button>
          <button
            onClick={() => {
              SoundEngine.playClick();
              onModeChange('hvh');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === 'hvh'
                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Pass & Play
          </button>
          <button
            onClick={() => {
              SoundEngine.playClick();
              onModeChange('cvc');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === 'cvc'
                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Bot vs Bot
          </button>
        </div>

        {/* Right Tools & Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Selector */}
          <select
            value={theme}
            onChange={(e) => {
              SoundEngine.playClick();
              onThemeChange(e.target.value as ThemeId);
            }}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 focus:border-amber-500 focus:outline-none"
          >
            {Object.values(THEMES).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* Sound Toggle */}
          <button
            onClick={onSoundToggle}
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-amber-400" /> : <VolumeX className="h-4 w-4 text-zinc-500" />}
          </button>

          {/* Snapshots / Bookmarks */}
          <button
            onClick={() => {
              SoundEngine.playClick();
              onOpenSnapshots();
            }}
            title="Position Snapshots / Bookmarks"
            className="relative flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            <Bookmark className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Snapshots</span>
            {snapshotCount > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-zinc-950">
                {snapshotCount}
              </span>
            )}
          </button>

          {/* Settings */}
          <button
            onClick={() => {
              SoundEngine.playClick();
              onOpenSettings();
            }}
            title="Engine Settings"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* Reset Game */}
          <button
            onClick={() => {
              SoundEngine.playClick();
              onResetGame();
            }}
            title="Reset Game Board"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-bold text-zinc-950 shadow-sm transition-all hover:bg-amber-400 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Game</span>
          </button>
        </div>
      </div>
    </header>
  );
};
