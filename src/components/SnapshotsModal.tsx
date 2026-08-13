import React, { useState } from 'react';
import { PositionSnapshot } from '../types';
import { SoundEngine } from '../utils/sound';
import { Bookmark, RotateCcw, Trash2, X, Plus, Calendar, Clock } from 'lucide-react';

interface SnapshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshots: PositionSnapshot[];
  onCreateSnapshot: (label: string) => void;
  onRestoreSnapshot: (snapshot: PositionSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  currentTurnCount: number;
}

export const SnapshotsModal: React.FC<SnapshotsModalProps> = ({
  isOpen,
  onClose,
  snapshots,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  currentTurnCount,
}) => {
  const [customLabel, setCustomLabel] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const labelToUse = customLabel.trim() || `Turn ${currentTurnCount} Position`;
    onCreateSnapshot(labelToUse);
    setCustomLabel('');
    SoundEngine.playSnapshot();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-bold text-zinc-100">
              Position Snapshots & Bookmarks
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Create Snapshot Input */}
        <form onSubmit={handleCreate} className="my-4 flex gap-2">
          <input
            type="text"
            placeholder={`Custom label (Default: Turn ${currentTurnCount} Position)`}
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Save</span>
          </button>
        </form>

        {/* Snapshots List */}
        <div className="custom-scrollbar max-h-72 space-y-2 overflow-y-auto pr-1">
          {snapshots.length > 0 ? (
            snapshots.map((snap) => (
              <div
                key={snap.id}
                className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-3 transition-colors hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-zinc-100">{snap.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        snap.turn === 'w'
                          ? 'bg-zinc-200 text-zinc-950'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {snap.turn === 'w' ? 'White to Move' : 'Black to Move'}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-3 text-[10px] text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-zinc-400" />
                      {snap.turnCount} Moves
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-zinc-400" />
                      {new Date(snap.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      SoundEngine.playClick();
                      onRestoreSnapshot(snap);
                      onClose();
                    }}
                    title="Restore position"
                    className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-300 border border-amber-500/30 hover:bg-amber-500/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore</span>
                  </button>

                  <button
                    onClick={() => {
                      SoundEngine.playClick();
                      onDeleteSnapshot(snap.id);
                    }}
                    title="Delete snapshot"
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-xs text-zinc-500">
              No bookmarks saved yet. Click Save above or the Bookmark button in the header to snapshot any turn.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
