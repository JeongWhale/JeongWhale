import type { GameState } from './types';

const STORAGE_KEY = 'seotda-game-v1';

/** localStorage에서 저장된 게임 상태를 읽는다. 없거나 손상되면 null. */
export function loadGame(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.players)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** 게임 상태를 localStorage에 저장한다. */
export function saveGame(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 저장 실패는 무시(용량 초과 등) — 진행에 영향 없음
  }
}

/** 저장된 게임을 지운다. */
export function clearGame(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 무시
  }
}
