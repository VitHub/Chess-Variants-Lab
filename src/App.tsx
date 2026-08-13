/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Board,
  GameMode,
  GameSettings,
  GameStatus,
  Move,
  Piece,
  PieceColor,
  PositionSnapshot,
  Square,
  ThemeId,
} from './types';
import {
  applyMove,
  createInitialBoard,
  evaluateGameStatus,
  getValidMoves,
  isKingInCheck,
} from './utils/chessRules';
import { findBestMove } from './utils/ai';
import {
  DEFAULT_SETTINGS,
  loadGameState,
  loadSettings,
  loadSnapshots,
  saveGameState,
  saveSettings,
  saveSnapshots,
} from './utils/storage';
import { SoundEngine } from './utils/sound';
import { THEMES } from './utils/themes';

import { Header } from './components/Header';
import { VariantMenu } from './components/VariantMenu';
import { Chessboard } from './components/Chessboard';
import { PieceInspector } from './components/PieceInspector';
import { MoveHistoryPanel } from './components/MoveHistoryPanel';
import { CapturedPieces } from './components/CapturedPieces';
import { SnapshotsModal } from './components/SnapshotsModal';
import { SettingsModal } from './components/SettingsModal';
import { GameOverModal } from './components/GameOverModal';
import { Bot, User, Cpu, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function App() {
  // Settings & Theme State
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [selectedVariant, setSelectedVariant] = useState<string>('A');

  // Active Game State
  const [board, setBoard] = useState<Board>(createInitialBoard());
  const [currentTurn, setCurrentTurn] = useState<PieceColor>('w');
  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  const [capturedWhite, setCapturedWhite] = useState<Piece[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<Piece[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('active');
  const [winner, setWinner] = useState<PieceColor | null>(null);

  // Playback & Inspector State
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(-1); // -1 = live board
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);
  const [inspectedSquare, setInspectedSquare] = useState<Square | null>(null);
  const [captureEffectPos, setCaptureEffectPos] = useState<{ row: number; col: number } | null>(null);

  // Modals & UI Controls
  const [isSnapshotsOpen, setIsSnapshotsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<PositionSnapshot[]>(() => loadSnapshots());

  // AI Thinking State & Execution Lock Ref
  const [isAiThinking, setIsAiThinking] = useState(false);
  const isAiThinkingRef = useRef(false);

  // Register Offline Service Worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.log('SW Registration failed:', err);
      });
    }
    SoundEngine.setEnabled(settings.soundEnabled);
    SoundEngine.setVolume(settings.soundVolume);
  }, []);

  // Sync settings changes to LocalStorage
  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
      return updated;
    });
  };

  // Execute a move on the board
  const handleExecuteMove = useCallback(
    (from: Square, to: Square) => {
      const piece = board[from.row][from.col];
      if (!piece) return;

      const lastMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null;

      // Play Piece-specific sound
      SoundEngine.playMoveTone(piece.type);

      const { nextBoard, moveRecord, capturedPiece } = applyMove(
        board,
        from,
        to,
        moveHistory.length + 1
      );

      // Handle capture explosion sound & visual effect
      if (capturedPiece) {
        SoundEngine.playCaptureExplosion(moveRecord.comboCount);
        setCaptureEffectPos(to);
        setTimeout(() => setCaptureEffectPos(null), 500);

        if (capturedPiece.color === 'w') {
          setCapturedWhite((prev) => [...prev, capturedPiece]);
        } else {
          setCapturedBlack((prev) => [...prev, capturedPiece]);
        }
      }

      const nextTurn: PieceColor = currentTurn === 'w' ? 'b' : 'w';
      const newHistory = [...moveHistory, moveRecord];

      // Evaluate new game status
      const { status, winner: gameWinner } = evaluateGameStatus(
        nextBoard,
        nextTurn,
        moveRecord,
        selectedVariant
      );

      setBoard(nextBoard);
      setCurrentTurn(nextTurn);
      setMoveHistory(newHistory);
      setGameStatus(status);
      setWinner(gameWinner);
      setCurrentMoveIndex(-1); // Keep live board

      if (status === 'check') {
        SoundEngine.playCheckAlert();
      }

      if (
        status === 'king_captured' ||
        status === 'king_trapped' ||
        status === 'checkmate'
      ) {
        setIsGameOverOpen(true);
      }

      // Save game state
      saveGameState({
        board: nextBoard,
        turn: nextTurn,
        moveHistory: newHistory,
        variantId: selectedVariant,
        capturedWhite: capturedPiece?.color === 'w' ? [...capturedWhite, capturedPiece] : capturedWhite,
        capturedBlack: capturedPiece?.color === 'b' ? [...capturedBlack, capturedPiece] : capturedBlack,
        timestamp: Date.now(),
      });
    },
    [board, currentTurn, moveHistory, selectedVariant, capturedWhite, capturedBlack]
  );

  // AI Opponent Effect Lifecycle
  useEffect(() => {
    if (gameStatus !== 'active' && gameStatus !== 'check') return;
    if (currentMoveIndex !== -1 && currentMoveIndex !== moveHistory.length - 1) return;

    const isAiTurn =
      (settings.mode === 'hvc' && currentTurn === settings.aiPlayerColor) ||
      settings.mode === 'cvc';

    if (!isAiTurn) return;
    if (isAiThinkingRef.current) return;

    isAiThinkingRef.current = true;
    setIsAiThinking(true);

    const delayMs =
      settings.mode === 'cvc'
        ? settings.cvcDelaySeconds * 1000
        : settings.humanThinkingDelayMs;

    const timer = setTimeout(() => {
      try {
        const bestMove = findBestMove(board, currentTurn, settings.aiDifficulty, selectedVariant);
        if (bestMove) {
          handleExecuteMove(bestMove.from, bestMove.to);
        }
      } catch (error) {
        console.error('AI Move Error:', error);
      } finally {
        isAiThinkingRef.current = false;
        setIsAiThinking(false);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [
    board,
    currentTurn,
    gameStatus,
    settings.mode,
    settings.aiDifficulty,
    settings.aiPlayerColor,
    settings.cvcDelaySeconds,
    settings.humanThinkingDelayMs,
    currentMoveIndex,
    moveHistory.length,
    handleExecuteMove,
  ]);

  // Playback Animation Loop
  useEffect(() => {
    if (!isPlayingBack || moveHistory.length === 0) return;

    const intervalTime = Math.max(150, 1000 / playbackSpeed);
    const timer = setInterval(() => {
      setCurrentMoveIndex((prev) => {
        if (prev >= moveHistory.length - 1) {
          setIsPlayingBack(false);
          return moveHistory.length - 1;
        }
        return prev + 1;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPlayingBack, moveHistory.length, playbackSpeed]);

  // Reset Game
  const handleResetGame = () => {
    setBoard(createInitialBoard());
    setCurrentTurn('w');
    setMoveHistory([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setGameStatus('active');
    setWinner(null);
    setCurrentMoveIndex(-1);
    setIsPlayingBack(false);
  };

  // Select variant handler
  const handleSelectVariant = (variantId: string) => {
    if (variantId === selectedVariant) return;
    setSelectedVariant(variantId);
    handleResetGame();
  };

  // Snapshots Management
  const handleCreateSnapshot = (label: string) => {
    const newSnap: PositionSnapshot = {
      id: `snap-${Date.now()}`,
      label,
      timestamp: Date.now(),
      turn: currentTurn,
      turnCount: moveHistory.length,
      board: board.map((row) => row.map((cell) => (cell ? { ...cell } : null))),
      moveHistory: [...moveHistory],
      capturedWhite: [...capturedWhite],
      capturedBlack: [...capturedBlack],
      variantId: selectedVariant,
    };
    const updated = [newSnap, ...snapshots];
    setSnapshots(updated);
    saveSnapshots(updated);
  };

  const handleRestoreSnapshot = (snapshot: PositionSnapshot) => {
    setBoard(snapshot.board.map((row) => row.map((cell) => (cell ? { ...cell } : null))));
    setCurrentTurn(snapshot.turn);
    setMoveHistory([...snapshot.moveHistory]);
    setCapturedWhite([...snapshot.capturedWhite]);
    setCapturedBlack([...snapshot.capturedBlack]);
    setGameStatus('active');
    setWinner(null);
    setCurrentMoveIndex(-1);
    setIsPlayingBack(false);
  };

  const handleDeleteSnapshot = (id: string) => {
    const updated = snapshots.filter((s) => s.id !== id);
    setSnapshots(updated);
    saveSnapshots(updated);
  };

  // Determine current displayed board (live or historical scrubber move)
  const displayedBoard =
    currentMoveIndex >= 0 && currentMoveIndex < moveHistory.length
      ? moveHistory[currentMoveIndex].boardState
      : board;

  const displayedLastMove =
    currentMoveIndex >= 0 && currentMoveIndex < moveHistory.length
      ? moveHistory[currentMoveIndex]
      : moveHistory.length > 0
      ? moveHistory[moveHistory.length - 1]
      : null;

  const currentTheme = THEMES[settings.theme] || THEMES.cyber;

  const isHumanTurn =
    settings.mode === 'hvh' ||
    (settings.mode === 'hvc' && currentTurn !== settings.aiPlayerColor);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500 selection:text-zinc-950">
      {/* Header Bar */}
      <Header
        mode={settings.mode}
        onModeChange={(mode) => handleUpdateSettings({ mode })}
        theme={settings.theme}
        onThemeChange={(theme) => handleUpdateSettings({ theme })}
        soundEnabled={settings.soundEnabled}
        onSoundToggle={() => {
          const enabled = !settings.soundEnabled;
          SoundEngine.setEnabled(enabled);
          handleUpdateSettings({ soundEnabled: enabled });
        }}
        onOpenSnapshots={() => setIsSnapshotsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResetGame={handleResetGame}
        snapshotCount={snapshots.length}
      />

      {/* Main Responsive Grid Layout */}
      <main className="mx-auto my-4 w-full max-w-7xl flex-1 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Variant Side Menu & Piece Inspector (Cols 3) */}
          <div className="lg:col-span-3 flex flex-col gap-4 order-2 lg:order-1">
            <VariantMenu
              selectedVariant={selectedVariant}
              onSelectVariant={handleSelectVariant}
            />

            <PieceInspector
              board={displayedBoard}
              inspectedSquare={inspectedSquare}
              hoveredSquare={hoveredSquare}
              selectedSquare={inspectedSquare}
              whitePieceColor={settings.whitePieceColor}
              whitePieceStroke={settings.whitePieceStroke}
              blackPieceColor={settings.blackPieceColor}
              blackPieceStroke={settings.blackPieceStroke}
              variantId={selectedVariant}
            />
          </div>

          {/* Center Column: Game Board & Turn Status (Cols 6) */}
          <div className="lg:col-span-6 flex flex-col items-center gap-3 order-1 lg:order-2">
            {/* Status & Turn Bar */}
            <div className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/90 px-4 py-2.5 shadow-lg backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    currentTurn === 'w'
                      ? 'bg-zinc-100 border-zinc-400'
                      : 'bg-zinc-900 border-zinc-600'
                  }`}
                />
                <span className="text-xs font-bold text-zinc-200">
                  {currentTurn === 'w' ? 'White Turn' : 'Black Turn'}
                </span>

                {isAiThinking && (
                  <span className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/30">
                    <Bot className="h-3 w-3 animate-spin" />
                    <span>AI Calculating...</span>
                  </span>
                )}
              </div>

              {/* Game Status Indicators */}
              <div>
                {gameStatus === 'check' && (
                  <span className="flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[11px] font-bold text-red-400 border border-red-500/30 animate-pulse">
                    <AlertTriangle className="h-3 w-3" />
                    CHECK!
                  </span>
                )}
                {gameStatus === 'active' && (
                  <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Active Match
                  </span>
                )}
              </div>
            </div>

            {/* Main Interactive Chessboard */}
            <Chessboard
              board={displayedBoard}
              currentTurn={currentTurn}
              onMakeMove={handleExecuteMove}
              lastMove={displayedLastMove}
              theme={currentTheme}
              onSquareHover={setHoveredSquare}
              isInteractive={isHumanTurn && !isAiThinking && currentMoveIndex === -1}
              captureEffectPos={captureEffectPos}
              whitePieceColor={settings.whitePieceColor}
              whitePieceStroke={settings.whitePieceStroke}
              blackPieceColor={settings.blackPieceColor}
              blackPieceStroke={settings.blackPieceStroke}
              variantId={selectedVariant}
            />

            {/* Captured Pieces Tray */}
            <div className="w-full">
              <CapturedPieces
                capturedWhite={capturedWhite}
                capturedBlack={capturedBlack}
                whitePieceColor={settings.whitePieceColor}
                whitePieceStroke={settings.whitePieceStroke}
                blackPieceColor={settings.blackPieceColor}
                blackPieceStroke={settings.blackPieceStroke}
              />
            </div>
          </div>

          {/* Right Column: Move History & Playback Controller (Cols 3) */}
          <div className="lg:col-span-3 flex flex-col gap-4 order-3">
            <MoveHistoryPanel
              moveHistory={moveHistory}
              currentMoveIndex={currentMoveIndex}
              isPlayingBack={isPlayingBack}
              playbackSpeed={playbackSpeed}
              onTogglePlayback={() => setIsPlayingBack(!isPlayingBack)}
              onSetPlaybackSpeed={setPlaybackSpeed}
              onJumpToMove={setCurrentMoveIndex}
              onStepFirst={() => setCurrentMoveIndex(0)}
              onStepPrev={() =>
                setCurrentMoveIndex((prev) => (prev <= 0 ? 0 : prev - 1))
              }
              onStepNext={() =>
                setCurrentMoveIndex((prev) =>
                  prev >= moveHistory.length - 1 ? moveHistory.length - 1 : prev + 1
                )
              }
              onStepLast={() => setCurrentMoveIndex(-1)}
            />

            {/* Quick Engine Tip Box */}
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3.5 text-[11px] text-zinc-400 backdrop-blur-md space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                <Cpu className="h-3.5 w-3.5" />
                <span>Zero-Memory Backtracking Engine</span>
              </div>
              <p>
                {selectedVariant === 'B'
                  ? 'Variant B hierarchy rules (Tally ≤ Attacker Tally) evaluate move chains in-place. Capture enemy King or blockade enemy King to claim victory!'
                  : 'Variant A equal-tally rules evaluate move chains in-place. Capture enemy King or blockade enemy King to claim victory!'}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <SnapshotsModal
        isOpen={isSnapshotsOpen}
        onClose={() => setIsSnapshotsOpen(false)}
        snapshots={snapshots}
        onCreateSnapshot={handleCreateSnapshot}
        onRestoreSnapshot={handleRestoreSnapshot}
        onDeleteSnapshot={handleDeleteSnapshot}
        currentTurnCount={moveHistory.length}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <GameOverModal
        isOpen={isGameOverOpen}
        onClose={() => setIsGameOverOpen(false)}
        status={gameStatus}
        winner={winner}
        onRestart={handleResetGame}
      />
    </div>
  );
}
