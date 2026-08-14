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
} from './types';
import {
  applyMove,
  applyTeleportMove,
  createEmptyBoard,
  createInitialBoard,
  evaluateGameStatus,
  evaluateGameStatusTeleport,
  getAllValidMovesForColor,
} from './utils/chessRules';
import { findBestMove, findTeleportAIMoves } from './utils/ai';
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
import {
  Bot,
  User,
  Cpu,
  AlertTriangle,
  ShieldCheck,
  Zap,
  ArrowRightLeft,
  FastForward,
} from 'lucide-react';

export default function App() {
  // Settings & Theme State
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [selectedVariant, setSelectedVariant] = useState<string>('A');

  // Active Game State
  const [board, setBoard] = useState<Board>(createInitialBoard());
  const [board2, setBoard2] = useState<Board>(createEmptyBoard());
  const [currentTurn, setCurrentTurn] = useState<PieceColor>('w');
  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  const [capturedWhite, setCapturedWhite] = useState<Piece[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<Piece[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('active');
  const [winner, setWinner] = useState<PieceColor | null>(null);

  // Variant C: Dual Board Turn Sub-state (player can move on one or both boards per turn)
  const [movedBoardsThisTurn, setMovedBoardsThisTurn] = useState<{
    board1: boolean;
    board2: boolean;
  }>({ board1: false, board2: false });

  // Floating notification toast for teleport/capture events
  const [eventToast, setEventToast] = useState<{ text: string; type: 'teleport' | 'capture' } | null>(null);

  // Playback & Inspector State
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(-1); // -1 = live board
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);
  const [inspectedSquare, setInspectedSquare] = useState<Square | null>(null);
  const [captureEffectPos1, setCaptureEffectPos1] = useState<{ row: number; col: number } | null>(null);
  const [captureEffectPos2, setCaptureEffectPos2] = useState<{ row: number; col: number } | null>(null);
  const [teleportEffectPos1, setTeleportEffectPos1] = useState<{ row: number; col: number } | null>(null);
  const [teleportEffectPos2, setTeleportEffectPos2] = useState<{ row: number; col: number } | null>(null);

  // Modals & UI Controls
  const [isSnapshotsOpen, setIsSnapshotsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<PositionSnapshot[]>(() => loadSnapshots());

  // AI Thinking State & Execution Lock Ref
  const [isAiThinking, setIsAiThinking] = useState(false);
  const isAiThinkingRef = useRef(false);

  // Register Offline Service Worker & Audio Init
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

  // Trigger floating event toast
  const triggerToast = (text: string, type: 'teleport' | 'capture') => {
    setEventToast({ text, type });
    setTimeout(() => setEventToast(null), 3200);
  };

  // Conclude turn in Variant C manually or automatically
  const handleEndTurnVariantC = useCallback(() => {
    const nextTurn: PieceColor = currentTurn === 'w' ? 'b' : 'w';
    setMovedBoardsThisTurn({ board1: false, board2: false });
    setCurrentTurn(nextTurn);

    // Evaluate status across both boards
    const { status, winner: gameWinner } = evaluateGameStatusTeleport(board, board2, nextTurn);
    setGameStatus(status);
    setWinner(gameWinner);

    if (status === 'king_captured' || status === 'checkmate') {
      setIsGameOverOpen(true);
    }
  }, [board, board2, currentTurn]);

  // Execute a move on Board 1 (Standard or Left Board in Variant C)
  const handleExecuteMoveBoard1 = useCallback(
    (from: Square, to: Square) => {
      const piece = board[from.row][from.col];
      if (!piece) return;

      SoundEngine.playMoveTone(piece.type);

      if (selectedVariant === 'C') {
        // Variant C: Teleport Chess Move on Board 1
        const result = applyTeleportMove(
          board,
          board2,
          from,
          to,
          0,
          moveHistory.length + 1
        );

        const newHistory = [...moveHistory, result.moveRecord];
        setBoard(result.nextBoardCurrent);
        setBoard2(result.nextBoardAlt);
        setMoveHistory(newHistory);
        setCurrentMoveIndex(-1);

        if (result.teleportedPiece && result.teleportTargetSquare) {
          SoundEngine.playTeleport();
          setTeleportEffectPos2(result.teleportTargetSquare);
          setTimeout(() => setTeleportEffectPos2(null), 700);
          triggerToast(
            `⚡ Teleported ${result.teleportedPiece.color === 'w' ? 'White' : 'Black'} ${result.teleportedPiece.type.toUpperCase()} to Board 2!`,
            'teleport'
          );
        } else if (result.isPermanentCapture && result.capturedPiece) {
          SoundEngine.playCaptureExplosion(result.moveRecord.comboCount);
          setCaptureEffectPos1(to);
          setTimeout(() => setCaptureEffectPos1(null), 500);
          triggerToast(
            `💥 Permanent capture! Destination on Board 2 was occupied.`,
            'capture'
          );

          if (result.capturedPiece.color === 'w') {
            setCapturedWhite((prev) => [...prev, result.capturedPiece!]);
          } else {
            setCapturedBlack((prev) => [...prev, result.capturedPiece!]);
          }
        }

        if (result.isGameOver && result.winner) {
          setGameStatus('king_captured');
          setWinner(result.winner);
          setIsGameOverOpen(true);
          return;
        }

        // Check if turn should advance
        const newMoved = { ...movedBoardsThisTurn, board1: true };
        setMovedBoardsThisTurn(newMoved);

        // Check if player has valid moves on Board 2
        const b2Moves = getAllValidMovesForColor(result.nextBoardAlt, currentTurn, null, 'C');

        if (newMoved.board2 || b2Moves.length === 0) {
          // Both boards moved or no moves on Board 2 -> Turn completes automatically
          const nextTurn: PieceColor = currentTurn === 'w' ? 'b' : 'w';
          setMovedBoardsThisTurn({ board1: false, board2: false });
          setCurrentTurn(nextTurn);

          const { status, winner: gameWinner } = evaluateGameStatusTeleport(
            result.nextBoardCurrent,
            result.nextBoardAlt,
            nextTurn
          );
          setGameStatus(status);
          setWinner(gameWinner);
          if (status === 'king_captured' || status === 'checkmate') {
            setIsGameOverOpen(true);
          }
        }
      } else {
        // Variant A & B: Standard Single Board Move
        const { nextBoard, moveRecord, capturedPiece } = applyMove(
          board,
          from,
          to,
          moveHistory.length + 1
        );

        if (capturedPiece) {
          SoundEngine.playCaptureExplosion(moveRecord.comboCount);
          setCaptureEffectPos1(to);
          setTimeout(() => setCaptureEffectPos1(null), 500);

          if (capturedPiece.color === 'w') {
            setCapturedWhite((prev) => [...prev, capturedPiece]);
          } else {
            setCapturedBlack((prev) => [...prev, capturedPiece]);
          }
        }

        const nextTurn: PieceColor = currentTurn === 'w' ? 'b' : 'w';
        const newHistory = [...moveHistory, moveRecord];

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
        setCurrentMoveIndex(-1);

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

        saveGameState({
          board: nextBoard,
          turn: nextTurn,
          moveHistory: newHistory,
          variantId: selectedVariant,
          capturedWhite: capturedPiece?.color === 'w' ? [...capturedWhite, capturedPiece] : capturedWhite,
          capturedBlack: capturedPiece?.color === 'b' ? [...capturedBlack, capturedPiece] : capturedBlack,
          timestamp: Date.now(),
        });
      }
    },
    [
      board,
      board2,
      currentTurn,
      moveHistory,
      selectedVariant,
      movedBoardsThisTurn,
      capturedWhite,
      capturedBlack,
    ]
  );

  // Execute a move on Board 2 (Right Board in Variant C)
  const handleExecuteMoveBoard2 = useCallback(
    (from: Square, to: Square) => {
      const piece = board2[from.row][from.col];
      if (!piece) return;

      SoundEngine.playMoveTone(piece.type);

      const result = applyTeleportMove(
        board2,
        board,
        from,
        to,
        1,
        moveHistory.length + 1
      );

      const newHistory = [...moveHistory, result.moveRecord];
      setBoard2(result.nextBoardCurrent);
      setBoard(result.nextBoardAlt);
      setMoveHistory(newHistory);
      setCurrentMoveIndex(-1);

      if (result.teleportedPiece && result.teleportTargetSquare) {
        SoundEngine.playTeleport();
        setTeleportEffectPos1(result.teleportTargetSquare);
        setTimeout(() => setTeleportEffectPos1(null), 700);
        triggerToast(
          `⚡ Teleported ${result.teleportedPiece.color === 'w' ? 'White' : 'Black'} ${result.teleportedPiece.type.toUpperCase()} to Board 1!`,
          'teleport'
        );
      } else if (result.isPermanentCapture && result.capturedPiece) {
        SoundEngine.playCaptureExplosion(result.moveRecord.comboCount);
        setCaptureEffectPos2(to);
        setTimeout(() => setCaptureEffectPos2(null), 500);
        triggerToast(
          `💥 Permanent capture! Destination on Board 1 was occupied.`,
          'capture'
        );

        if (result.capturedPiece.color === 'w') {
          setCapturedWhite((prev) => [...prev, result.capturedPiece!]);
        } else {
          setCapturedBlack((prev) => [...prev, result.capturedPiece!]);
        }
      }

      if (result.isGameOver && result.winner) {
        setGameStatus('king_captured');
        setWinner(result.winner);
        setIsGameOverOpen(true);
        return;
      }

      const newMoved = { ...movedBoardsThisTurn, board2: true };
      setMovedBoardsThisTurn(newMoved);

      const b1Moves = getAllValidMovesForColor(result.nextBoardAlt, currentTurn, null, 'C');

      if (newMoved.board1 || b1Moves.length === 0) {
        const nextTurn: PieceColor = currentTurn === 'w' ? 'b' : 'w';
        setMovedBoardsThisTurn({ board1: false, board2: false });
        setCurrentTurn(nextTurn);

        const { status, winner: gameWinner } = evaluateGameStatusTeleport(
          result.nextBoardAlt,
          result.nextBoardCurrent,
          nextTurn
        );
        setGameStatus(status);
        setWinner(gameWinner);
        if (status === 'king_captured' || status === 'checkmate') {
          setIsGameOverOpen(true);
        }
      }
    },
    [
      board,
      board2,
      currentTurn,
      moveHistory,
      movedBoardsThisTurn,
      capturedWhite,
      capturedBlack,
    ]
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
        if (selectedVariant === 'C') {
          // AI plays Variant C: evaluate moves on Board 1 and Board 2
          const { board1Move, board2Move } = findTeleportAIMoves(
            board,
            board2,
            currentTurn,
            settings.aiDifficulty
          );

          if (board1Move) {
            handleExecuteMoveBoard1(board1Move.from, board1Move.to);
          }
          if (board2Move && !movedBoardsThisTurn.board2) {
            setTimeout(() => {
              handleExecuteMoveBoard2(board2Move.from, board2Move.to);
            }, 300);
          }
        } else {
          // AI plays Variant A / B
          const bestMove = findBestMove(board, currentTurn, settings.aiDifficulty, selectedVariant);
          if (bestMove) {
            handleExecuteMoveBoard1(bestMove.from, bestMove.to);
          }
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
    board2,
    currentTurn,
    gameStatus,
    settings.mode,
    settings.aiDifficulty,
    settings.aiPlayerColor,
    settings.cvcDelaySeconds,
    settings.humanThinkingDelayMs,
    selectedVariant,
    movedBoardsThisTurn,
    currentMoveIndex,
    moveHistory.length,
    handleExecuteMoveBoard1,
    handleExecuteMoveBoard2,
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
    setBoard2(createEmptyBoard());
    setCurrentTurn('w');
    setMovedBoardsThisTurn({ board1: false, board2: false });
    setMoveHistory([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setGameStatus('active');
    setWinner(null);
    setCurrentMoveIndex(-1);
    setIsPlayingBack(false);
    setEventToast(null);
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
      board2: board2.map((row) => row.map((cell) => (cell ? { ...cell } : null))),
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
    if (snapshot.board2) {
      setBoard2(snapshot.board2.map((row) => row.map((cell) => (cell ? { ...cell } : null))));
    } else {
      setBoard2(createEmptyBoard());
    }
    setCurrentTurn(snapshot.turn);
    setMovedBoardsThisTurn({ board1: false, board2: false });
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

  // Determine current displayed boards (live or historical scrubber move)
  const displayedBoard1 =
    currentMoveIndex >= 0 && currentMoveIndex < moveHistory.length
      ? moveHistory[currentMoveIndex].boardState
      : board;

  const displayedBoard2 =
    currentMoveIndex >= 0 && currentMoveIndex < moveHistory.length
      ? moveHistory[currentMoveIndex].board2State || createEmptyBoard()
      : board2;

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

  const canEndTurnEarly =
    selectedVariant === 'C' &&
    (movedBoardsThisTurn.board1 || movedBoardsThisTurn.board2) &&
    isHumanTurn &&
    !isAiThinking;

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
        selectedVariant={selectedVariant}
      />

      {/* Floating Event Toast */}
      {eventToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-zinc-900/95 px-4 py-2 text-xs font-bold text-cyan-300 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2">
          {eventToast.type === 'teleport' ? (
            <Zap className="h-4 w-4 text-cyan-400 animate-pulse" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          )}
          <span>{eventToast.text}</span>
        </div>
      )}

      {/* Main Responsive Grid Layout */}
      <main className="mx-auto my-4 w-full max-w-7xl flex-1 px-3 sm:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Variant Side Menu & Piece Inspector (Cols 3) */}
          <div className="lg:col-span-3 flex flex-col gap-4 order-2 lg:order-1">
            <VariantMenu
              selectedVariant={selectedVariant}
              onSelectVariant={handleSelectVariant}
            />

            <PieceInspector
              board={displayedBoard1}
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

          {/* Center Column: Game Board(s) & Turn Status (Cols 6 in single, or expanded for dual board) */}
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

              {/* Status or Variant C Action Button */}
              <div className="flex items-center gap-2">
                {canEndTurnEarly && (
                  <button
                    onClick={() => {
                      SoundEngine.playClick();
                      handleEndTurnVariantC();
                    }}
                    className="flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-extrabold text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 active:scale-95 animate-pulse shadow-md"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>End Turn (Pass Board)</span>
                  </button>
                )}

                {gameStatus === 'check' && (
                  <span className="flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[11px] font-bold text-red-400 border border-red-500/30 animate-pulse">
                    <AlertTriangle className="h-3 w-3" />
                    CHECK!
                  </span>
                )}
                {gameStatus === 'active' && (
                  <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    {selectedVariant === 'C' ? 'Dual Realm Match' : 'Active Match'}
                  </span>
                )}
              </div>
            </div>

            {/* Board Display: Dual Boards for Variant C, Single Board for A/B */}
            {selectedVariant === 'C' ? (
              <div className="flex flex-col items-center w-full gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-start justify-items-center">
                  {/* Left Board: Realm 1 (Traditional Setup) */}
                  <div className="w-full flex flex-col items-center">
                    <Chessboard
                      board={displayedBoard1}
                      currentTurn={currentTurn}
                      onMakeMove={handleExecuteMoveBoard1}
                      lastMove={displayedLastMove?.boardIndex === 0 ? displayedLastMove : null}
                      theme={currentTheme}
                      onSquareHover={setHoveredSquare}
                      isInteractive={
                        isHumanTurn &&
                        !isAiThinking &&
                        currentMoveIndex === -1 &&
                        !movedBoardsThisTurn.board1
                      }
                      captureEffectPos={captureEffectPos1}
                      teleportEffectPos={teleportEffectPos1}
                      whitePieceColor={settings.whitePieceColor}
                      whitePieceStroke={settings.whitePieceStroke}
                      blackPieceColor={settings.blackPieceColor}
                      blackPieceStroke={settings.blackPieceStroke}
                      variantId="C"
                      boardLabel="Board 1 (Left Realm)"
                      showTallyOverlay={false}
                    />
                  </div>

                  {/* Right Board: Realm 2 (Empty Start) */}
                  <div className="w-full flex flex-col items-center">
                    <Chessboard
                      board={displayedBoard2}
                      currentTurn={currentTurn}
                      onMakeMove={handleExecuteMoveBoard2}
                      lastMove={displayedLastMove?.boardIndex === 1 ? displayedLastMove : null}
                      theme={currentTheme}
                      onSquareHover={setHoveredSquare}
                      isInteractive={
                        isHumanTurn &&
                        !isAiThinking &&
                        currentMoveIndex === -1 &&
                        !movedBoardsThisTurn.board2
                      }
                      captureEffectPos={captureEffectPos2}
                      teleportEffectPos={teleportEffectPos2}
                      whitePieceColor={settings.whitePieceColor}
                      whitePieceStroke={settings.whitePieceStroke}
                      blackPieceColor={settings.blackPieceColor}
                      blackPieceStroke={settings.blackPieceStroke}
                      variantId="C"
                      boardLabel="Board 2 (Teleport Realm)"
                      showTallyOverlay={false}
                    />
                  </div>
                </div>

                {/* Teleport Dimensional Status Subtext */}
                <div className="flex items-center gap-2 text-xs text-cyan-400/90 font-medium">
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  <span>
                    {movedBoardsThisTurn.board1 && !movedBoardsThisTurn.board2
                      ? 'Moved on Board 1. You may now move on Board 2 or click End Turn.'
                      : movedBoardsThisTurn.board2 && !movedBoardsThisTurn.board1
                      ? 'Moved on Board 2. You may now move on Board 1 or click End Turn.'
                      : 'You can make a move on either Board 1, Board 2, or both.'}
                  </span>
                </div>
              </div>
            ) : (
              /* Single Chessboard for Variant A and Variant B */
              <Chessboard
                board={displayedBoard1}
                currentTurn={currentTurn}
                onMakeMove={handleExecuteMoveBoard1}
                lastMove={displayedLastMove}
                theme={currentTheme}
                onSquareHover={setHoveredSquare}
                isInteractive={isHumanTurn && !isAiThinking && currentMoveIndex === -1}
                captureEffectPos={captureEffectPos1}
                whitePieceColor={settings.whitePieceColor}
                whitePieceStroke={settings.whitePieceStroke}
                blackPieceColor={settings.blackPieceColor}
                blackPieceStroke={settings.blackPieceStroke}
                variantId={selectedVariant}
                showTallyOverlay={settings.showTallyOverlay}
              />
            )}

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

            {/* Engine Overview Tip Card */}
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3.5 text-[11px] text-zinc-400 backdrop-blur-md space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                <Cpu className="h-3.5 w-3.5" />
                <span>
                  {selectedVariant === 'C'
                    ? 'Dual-Realm Teleport Engine'
                    : 'Zero-Memory Backtracking Engine'}
                </span>
              </div>
              <p>
                {selectedVariant === 'C'
                  ? 'Captured pieces automatically teleport across realms to the other board if the landing square is empty. If occupied, they are permanently eliminated!'
                  : selectedVariant === 'B'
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
