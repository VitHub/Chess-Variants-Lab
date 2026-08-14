import React, { useState } from 'react';
import { SoundEngine } from '../utils/sound';
import { ShieldAlert, Award, Lock, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

interface VariantMenuProps {
  selectedVariant: string;
  onSelectVariant: (variantId: string) => void;
}

export const VariantMenu: React.FC<VariantMenuProps> = ({
  selectedVariant,
  onSelectVariant,
}) => {
  const [showRuleDetails, setShowRuleDetails] = useState(true);

  // Generate A through Z variants
  const variants = Array.from({ length: 26 }, (_, i) => {
    const letter = String.fromCharCode(65 + i);
    const isActive = letter === 'A' || letter === 'B' || letter === 'C';
    let subtitle = 'Reserved Variant';
    if (letter === 'A') subtitle = 'Equal Tally Capture';
    if (letter === 'B') subtitle = 'Tally Hierarchy (≤ Tally)';
    if (letter === 'C') subtitle = 'Teleport Chess (Dual Realm)';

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
