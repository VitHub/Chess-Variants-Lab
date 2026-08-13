import React from 'react';
import { Move } from '../types';
import { SoundEngine } from '../utils/sound';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  Clock,
  History,
  RotateCcw
} from 'lucide-react';

interface MoveHistoryPanelProps {
  moveHistory: Move[];
  currentMoveIndex: number; // -1 for live game board, or 0..N-1 for historical playback
  isPlayingBack: boolean;
  playbackSpeed: number; // 0.5, 1, 2, 4
  onTogglePlayback: () => void;
  onSetPlaybackSpeed: (speed: number) => void;
  onJumpToMove: (index: number) => void;
  onStepFirst: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onStepLast: () => void;
}

export const MoveHistoryPanel: React.FC<MoveHistoryPanelProps> = ({
  moveHistory,
  currentMoveIndex,
  isPlayingBack,
  playbackSpeed,
  onTogglePlayback,
  onSetPlaybackSpeed,
  onJumpToMove,
  onStepFirst,
  onStepPrev,
  onStepNext,
  onStepLast,
}) => {
  const isLive = currentMoveIndex === -1 || currentMoveIndex === moveHistory.length - 1;

  // Group moves into pairs (White move, Black move)
  const movePairs: { turnNumber: number; white: Move; black?: Move; whiteIdx: number; blackIdx?: number }[] = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      turnNumber: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      whiteIdx: i,
      black: moveHistory[i + 1],
      blackIdx: i + 1 < moveHistory.length ? i + 1 : undefined,
    });
  }

  return (
    <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-amber-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
            Move Log & Playback
          </h3>
        </div>
        <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400">
          {moveHistory.length} Moves
        </span>
      </div>

      {/* Scrubber & Playback Controls Bar */}
      <div className="my-3 space-y-2 rounded-lg bg-zinc-950 p-3 border border-zinc-800">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-amber-400">
            {isPlayingBack
              ? `Playing Back (${playbackSpeed}x)`
              : isLive
              ? 'Live Game'
              : `Viewing Turn ${currentMoveIndex + 1}`}
          </span>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 rounded bg-zinc-900 p-0.5">
            {[0.5, 1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => {
                  SoundEngine.playClick();
                  onSetPlaybackSpeed(s);
                }}
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition-all ${
                  playbackSpeed === s
                    ? 'bg-amber-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Scrubber Slider */}
        <input
          type="range"
          min={-1}
          max={moveHistory.length - 1}
          value={currentMoveIndex}
          onChange={(e) => onJumpToMove(parseInt(e.target.value, 10))}
          disabled={moveHistory.length === 0}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
        />

        {/* Playback Button Group */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            onClick={onStepFirst}
            disabled={moveHistory.length === 0}
            title="First Move"
            className="flex h-7 w-7 items-center justify-center rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onStepPrev}
            disabled={moveHistory.length === 0}
            title="Previous Move"
            className="flex h-7 w-7 items-center justify-center rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onTogglePlayback}
            disabled={moveHistory.length === 0}
            title={isPlayingBack ? 'Pause Replay' : 'Play Replay'}
            className="flex h-8 w-16 items-center justify-center gap-1 rounded bg-amber-500 font-bold text-zinc-950 shadow hover:bg-amber-400 active:scale-95 disabled:opacity-40"
          >
            {isPlayingBack ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span className="text-[10px]">Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span className="text-[10px]">Play</span>
              </>
            )}
          </button>
          <button
            onClick={onStepNext}
            disabled={moveHistory.length === 0}
            title="Next Move"
            className="flex h-7 w-7 items-center justify-center rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onStepLast}
            disabled={moveHistory.length === 0}
            title="Last Move (Live)"
            className="flex h-7 w-7 items-center justify-center rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Move History Table */}
      <div className="custom-scrollbar max-h-52 flex-1 overflow-y-auto rounded-lg bg-zinc-950/60 p-2 border border-zinc-800">
        {movePairs.length > 0 ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-[10px] font-bold uppercase text-zinc-500">
                <th className="py-1 pl-2 w-12">Turn</th>
                <th className="py-1">White Move</th>
                <th className="py-1">Black Move</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {movePairs.map((pair) => (
                <tr key={pair.turnNumber} className="hover:bg-zinc-900/50">
                  <td className="py-1.5 pl-2 font-mono font-bold text-zinc-500">
                    {pair.turnNumber}.
                  </td>

                  {/* White move */}
                  <td className="py-1.5">
                    <button
                      onClick={() => onJumpToMove(pair.whiteIdx)}
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold transition-all ${
                        currentMoveIndex === pair.whiteIdx
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {pair.white.notation}
                    </button>
                  </td>

                  {/* Black move */}
                  <td className="py-1.5">
                    {pair.black && (
                      <button
                        onClick={() => onJumpToMove(pair.blackIdx!)}
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold transition-all ${
                          currentMoveIndex === pair.blackIdx
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {pair.black.notation}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center text-zinc-600">
            <Clock className="h-6 w-6 mb-1 text-zinc-700" />
            <p className="text-xs font-medium">No moves recorded yet</p>
            <p className="text-[10px]">Make a move on the board to start recording</p>
          </div>
        )}
      </div>
    </div>
  );
};
