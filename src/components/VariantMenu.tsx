import React, { useState } from 'react';
import { DEFAULT_VARIANT_C_CONFIG, VariantCConfig } from '../types';
import { SoundEngine } from '../utils/sound';
import { 
  ShieldAlert, 
  Award, 
  Lock, 
  CheckCircle2, 
  ChevronRight, 
  HelpCircle,
  RotateCcw,
  Compass,
  Zap,
  Flame,
  Eye,
  Layers,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

interface VariantMenuProps {
  selectedVariant: string;
  onSelectVariant: (variantId: string) => void;
  variantCConfig?: VariantCConfig;
  onUpdateVariantCConfig?: (config: VariantCConfig) => void;
}

export const VariantMenu: React.FC<VariantMenuProps> = ({
  selectedVariant,
  onSelectVariant,
  variantCConfig = DEFAULT_VARIANT_C_CONFIG,
  onUpdateVariantCConfig,
}) => {
  const [showRuleDetails, setShowRuleDetails] = useState(true);

  const handleToggleModifier = (key: keyof VariantCConfig) => {
    SoundEngine.playClick();
    if (onUpdateVariantCConfig) {
      onUpdateVariantCConfig({
        ...variantCConfig,
        [key]: !variantCConfig[key],
      });
    }
  };

  const setPreset = (preset: 'standard' | 'tactical' | 'chaos') => {
    SoundEngine.playClick();
    if (!onUpdateVariantCConfig) return;
    if (preset === 'standard') {
      onUpdateVariantCConfig(DEFAULT_VARIANT_C_CONFIG);
    } else if (preset === 'tactical') {
      onUpdateVariantCConfig({
        mirrorRealm: false,
        riftGateways: true,
        riftSickness: true,
        telefragCrush: false,
        quantumShadow: false,
        tallyScatter: true,
      });
    } else if (preset === 'chaos') {
      onUpdateVariantCConfig({
        mirrorRealm: true,
        riftGateways: true,
        riftSickness: true,
        telefragCrush: true,
        quantumShadow: true,
        tallyScatter: true,
      });
    }
  };

  const activeModifiersCount = Object.values(variantCConfig).filter(Boolean).length;

  // Generate A through Z variants
  const variants = Array.from({ length: 26 }, (_, i) => {
    const letter = String.fromCharCode(65 + i);
    const isActive = letter === 'A' || letter === 'B' || letter === 'C' || letter === 'D';
    let subtitle = 'Reserved Variant';
    if (letter === 'A') subtitle = 'Equal Tally Capture';
    if (letter === 'B') subtitle = 'Tally Hierarchy (≤ Tally)';
    if (letter === 'C') subtitle = 'Teleport Chess (Dual Realm)';
    if (letter === 'D') subtitle = 'Stackable Chess ("Stack & Crack")';

    return {
      id: letter,
      name: `Variant ${letter}`,
      subtitle,
      active: isActive,
    };
  });

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Header Title */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <h2 className="text-sm font-bold text-zinc-200">Chess Variants Selector</h2>
        <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
          26 Variants Slot
        </span>
      </div>

      {/* Vertical Button Menu System (A-Z) */}
      <div className="custom-scrollbar max-h-64 flex-1 overflow-y-auto pr-1 space-y-1.5">
        {variants.map((v) => {
          const isSelected = selectedVariant === v.id;

          return (
            <button
              key={v.id}
              disabled={!v.active}
              onClick={() => {
                if (v.active) {
                  SoundEngine.playClick();
                  onSelectVariant(v.id);
                }
              }}
              className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-all ${
                isSelected
                  ? 'border border-amber-500/50 bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 shadow-md shadow-amber-500/10'
                  : v.active
                  ? 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100'
                  : 'cursor-not-allowed border border-zinc-900 bg-zinc-950/60 text-zinc-600 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md font-extrabold text-[11px] ${
                    isSelected
                      ? 'bg-amber-500 text-zinc-950'
                      : v.active
                      ? 'bg-zinc-800 text-zinc-300'
                      : 'bg-zinc-900 text-zinc-600'
                  }`}
                >
                  {v.id}
                </span>
                <div>
                  <div className="font-semibold leading-none">{v.name}</div>
                  <div className="mt-0.5 text-[10px] font-normal text-zinc-500">
                    {v.subtitle}
                  </div>
                </div>
              </div>

              {v.active ? (
                <div className="flex items-center gap-1 text-amber-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ) : (
                <span className="flex items-center gap-1 text-[10px] text-zinc-600">
                  <Lock className="h-3 w-3" />
                  <span>Locked</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Variant C Modular Modifiers Config Panel (When Variant C is selected) */}
      {selectedVariant === 'C' && (
        <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-b from-cyan-950/40 to-zinc-900/90 p-3 shadow-lg shadow-cyan-950/20">
          <div className="flex items-center justify-between border-b border-cyan-900/40 pb-2 mb-2.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
              <div>
                <h3 className="text-xs font-bold text-cyan-200">Variant C Modifiers</h3>
                <p className="text-[10px] text-cyan-400/80">Customize realm mechanics (1 through 6)</p>
              </div>
            </div>
            <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300 border border-cyan-500/40">
              {activeModifiersCount} / 6 Active
            </span>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 mb-2.5">
            <button
              onClick={() => setPreset('standard')}
              className="flex-1 rounded bg-zinc-800/80 hover:bg-zinc-700 py-1 text-[10px] font-semibold text-zinc-300 transition-colors border border-zinc-700/60"
            >
              Standard (Off)
            </button>
            <button
              onClick={() => setPreset('tactical')}
              className="flex-1 rounded bg-cyan-900/40 hover:bg-cyan-900/60 py-1 text-[10px] font-semibold text-cyan-300 transition-colors border border-cyan-700/50"
            >
              Tactical
            </button>
            <button
              onClick={() => setPreset('chaos')}
              className="flex-1 rounded bg-gradient-to-r from-cyan-600/30 to-amber-600/30 hover:opacity-90 py-1 text-[10px] font-semibold text-cyan-200 transition-colors border border-cyan-500/40"
            >
              Chaos (All 6)
            </button>
          </div>

          {/* The 6 Toggle Items */}
          <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
            {/* 1. Inverted Realm */}
            <div
              onClick={() => handleToggleModifier('mirrorRealm')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.mirrorRealm
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.mirrorRealm ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  1
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <RotateCcw className={`h-3 w-3 ${variantCConfig.mirrorRealm ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Inverted Mirror Realm</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Transit flips vertical ranks (<span className="font-mono">row = 7 - row</span>). Captures land behind enemy lines!
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.mirrorRealm ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.mirrorRealm ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>

            {/* 2. Voluntary Rift Gateways */}
            <div
              onClick={() => handleToggleModifier('riftGateways')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.riftGateways
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.riftGateways ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  2
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Compass className={`h-3 w-3 ${variantCConfig.riftGateways ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Voluntary Rift Gateways</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Center squares (<span className="font-mono">d4, d5, e4, e5</span>) are portal gates to phase-shift friendly units across realms.
                  </p>
                </div>
              </div>

              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.riftGateways ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.riftGateways ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>

            {/* 3. Rift Sickness */}
            <div
              onClick={() => handleToggleModifier('riftSickness')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.riftSickness
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.riftSickness ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  3
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Zap className={`h-3 w-3 ${variantCConfig.riftSickness ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Rift Sickness (1-Turn Stun)</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Teleported arrivals suffer disorientation and cannot move or attack on their owner's next turn.
                  </p>
                </div>
              </div>

              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.riftSickness ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.riftSickness ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>

            {/* 4. Telefrag / Displacement */}
            <div
              onClick={() => handleToggleModifier('telefragCrush')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.telefragCrush
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.telefragCrush ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  4
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Flame className={`h-3 w-3 ${variantCConfig.telefragCrush ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Telefrag Displacement</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Teleporting pieces crush lower or equal tier occupants on landing rather than getting eliminated!
                  </p>
                </div>
              </div>

              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.telefragCrush ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.telefragCrush ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>

            {/* 5. Quantum Shadow Check */}
            <div
              onClick={() => handleToggleModifier('quantumShadow')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.quantumShadow
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.quantumShadow ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  5
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Eye className={`h-3 w-3 ${variantCConfig.quantumShadow ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Quantum Shadow Threat</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Attack vectors cast cross-realm rays onto corresponding squares, putting parallel Kings in check!
                  </p>
                </div>
              </div>

              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.quantumShadow ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.quantumShadow ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>

            {/* 6. Tally Scatter / Dimensional Mass */}
            <div
              onClick={() => handleToggleModifier('tallyScatter')}
              className={`cursor-pointer flex items-center justify-between rounded-lg p-2 transition-all border ${
                variantCConfig.tallyScatter
                  ? 'border-cyan-500/60 bg-cyan-950/60 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950/40 opacity-70 hover:opacity-100 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-2 max-w-[82%]">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                  variantCConfig.tallyScatter ? 'bg-cyan-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  6
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Layers className={`h-3 w-3 ${variantCConfig.tallyScatter ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    <span className="text-[11px] font-bold text-zinc-100">Tally Dimensional Mass</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">
                    Pieces with tally &gt; 0 spend 1 tally point to scatter into an adjacent open square if landing square is blocked.
                  </p>
                </div>
              </div>

              <div className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                variantCConfig.tallyScatter ? 'bg-cyan-500' : 'bg-zinc-700'
              }`}>
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  variantCConfig.tallyScatter ? 'translate-x-3.5' : 'translate-x-0.5'
                }`} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Variant Instructions Card */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="text-xs font-bold text-zinc-100">
              {selectedVariant === 'C'
                ? 'Variant C: Teleport Chess Rules'
                : selectedVariant === 'B'
                ? 'Variant B: Hierarchy Tally Rules'
                : 'Variant A: Tally Capture Rules'}
            </h3>
          </div>
          <button
            onClick={() => setShowRuleDetails(!showRuleDetails)}
            className="text-zinc-400 hover:text-zinc-200"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
        </div>

        {showRuleDetails && (
          <div className="space-y-2 text-[11px] text-zinc-300">
            {selectedVariant === 'C' ? (
              <>
                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400">
                    1
                  </span>
                  <p>
                    <strong className="text-cyan-300">Dual Boards (Left & Right):</strong> Board 1 (Left) starts with the traditional setup; Board 2 (Right) starts completely empty.
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400">
                    2
                  </span>
                  <p>
                    <strong className="text-cyan-300">Turn Flexibility:</strong> On your turn, you must make a move on <u className="underline decoration-cyan-500">at least one board</u>, and may optionally make a move on <u className="underline decoration-cyan-500">both boards</u> in any order!
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400">
                    3
                  </span>
                  <p>
                    <strong className="text-cyan-300">Teleport vs Permanent Capture:</strong> Taking an opponent piece teleports it to the <u className="underline decoration-cyan-500">same square on the other board</u>. If that square is already occupied, the piece cannot teleport and is <strong className="text-red-400">permanently lost</strong>!
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400">
                    4
                  </span>
                  <p>
                    <strong className="text-cyan-300">King Teleport & Victory:</strong> Capturing the enemy King teleports it to the other realm unless the destination is blocked. If destination is occupied, the King is permanently defeated and you win! Pawns can also become Queens on either board!
                  </p>
                </div>
              </>
            ) : selectedVariant === 'D' ? (
              <>
                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    1
                  </span>
                  <p>
                    <strong className="text-amber-300">Checker Disks & Hover Diagram:</strong> Pieces are styled as thin tournament disks (inspired by "Stack & Crack"). Hovering over any square reveals the stacked piece diagram on the left panel!
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    2
                  </span>
                  <p>
                    <strong className="text-amber-300">Friendly Stacking:</strong> Any of a player's pieces can land on that same player's own pieces, stacking them! There is no limit to how many pieces can stack together.
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    3
                  </span>
                  <p>
                    <strong className="text-amber-300">Stack Splitting & Movement:</strong> When moving a stack, the player can choose <u className="underline decoration-amber-500">any piece in the stack</u>. The chosen piece and all pieces above it move together, while pieces below stay behind!
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    4
                  </span>
                  <p>
                    <strong className="text-amber-300">Stack Capture & King Hopping:</strong> Landing on an enemy square captures the entire enemy stack at once! A King can hop onto friendly pieces to borrow their movement (riding along on a rook, knight, bishop, or queen)!
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    1
                  </span>
                  <p>
                    <strong className="text-amber-300">Capture Tally:</strong> Each piece maintains an internal count of opponent pieces taken. The numeric tally is displayed in <span className="font-bold text-amber-400">high-contrast badge font</span> on the bottom-right corner of its square.
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    2
                  </span>
                  {selectedVariant === 'B' ? (
                    <p>
                      <strong className="text-amber-300">Hierarchy Capture Rule:</strong> A piece may capture any opponent piece with a tally count <u className="underline decoration-amber-500">LESS THAN OR EQUAL to</u> its own tally (<strong>Attacker Tally ≥ Target Tally</strong>). It cannot threaten pieces with higher tallies.
                    </p>
                  ) : (
                    <p>
                      <strong className="text-amber-300">Equal Tally Restriction:</strong> A piece can <u className="underline decoration-amber-500">ONLY capture</u> opponent pieces with an <strong>EQUAL capture tally</strong> (e.g. Tally 0 captures Tally 0).
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-zinc-950/60 p-2 border border-zinc-800/80">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                    3
                  </span>
                  <p>
                    <strong className="text-amber-300">Winning Conditions:</strong> Capture opponent King OR <ShieldAlert className="inline h-3 w-3 text-red-400" /> <strong>Trapped King</strong> (King is sole surviving piece and physically blockaded with zero legal moves).
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
