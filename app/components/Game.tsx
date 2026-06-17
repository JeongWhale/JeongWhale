'use client';

import { useEffect, useRef, useState } from 'react';
import type { GameSettings, GameState } from '../lib/types';
import {
  awardPot,
  fold,
  placeBet,
  startGame,
  startRound,
} from '../lib/seotda';
import { clearGame, loadGame, saveGame } from '../lib/storage';
import { SetupScreen } from './SetupScreen';
import { GameTable } from './GameTable';

export function Game() {
  const [state, setState] = useState<GameState | null>(null);
  const [loaded, setLoaded] = useState(false);
  /** 실행 취소용 이전 상태 스택(메모리 전용, 저장 안 함). */
  const undoStack = useRef<GameState[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  // 최초 마운트 시 저장된 게임 복원
  useEffect(() => {
    setState(loadGame());
    setLoaded(true);
  }, []);

  // 상태 변경 시 저장
  useEffect(() => {
    if (!loaded) return;
    if (state) saveGame(state);
  }, [state, loaded]);

  /** 되돌릴 수 있게 현재 상태를 스택에 쌓고 새 상태로 전환. */
  function commit(next: GameState) {
    setState((prev) => {
      if (prev) {
        undoStack.current.push(prev);
        if (undoStack.current.length > 50) undoStack.current.shift();
        setCanUndo(true);
      }
      return next;
    });
  }

  function handleStart(names: string[], settings: GameSettings) {
    undoStack.current = [];
    setCanUndo(false);
    setState(startGame(names, settings));
  }

  function handleBet(playerId: string, amount: number) {
    if (!state) return;
    commit(placeBet(state, playerId, amount));
  }

  function handleFold(playerId: string) {
    if (!state) return;
    commit(fold(state, playerId));
  }

  /** 승자에게 팟을 정산하고 곧바로 다음 라운드를 시작(단일 원자적 업데이트). */
  function handleSettle(winnerIds: string[]) {
    if (!state) return;
    commit(startRound(awardPot(state, winnerIds)));
  }

  function handleUndo() {
    const prev = undoStack.current.pop();
    if (!prev) return;
    setState(prev);
    setCanUndo(undoStack.current.length > 0);
  }

  function handleReset() {
    clearGame();
    undoStack.current = [];
    setCanUndo(false);
    setState(null);
  }

  // 깜빡임 방지: 복원 완료 전에는 렌더하지 않음
  if (!loaded) return null;

  if (!state || state.phase !== 'playing') {
    return <SetupScreen onStart={handleStart} />;
  }

  return (
    <GameTable
      state={state}
      canUndo={canUndo}
      onBet={handleBet}
      onFold={handleFold}
      onSettle={handleSettle}
      onUndo={handleUndo}
      onReset={handleReset}
    />
  );
}
