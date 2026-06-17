import type { GameSettings, GameState, Player, QuickBet } from './types';

/** 고유 id 생성(브라우저/노드 모두 동작). */
function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** 새 게임을 만들고 1라운드를 시작한다. */
export function startGame(names: string[], settings: GameSettings): GameState {
  const players: Player[] = names.map((name, i) => ({
    id: makeId(),
    name: name.trim() || `플레이어 ${i + 1}`,
    chips: settings.startingChips,
    bet: 0,
    folded: false,
  }));

  const base: GameState = {
    phase: 'playing',
    settings,
    players,
    pot: 0,
    round: 0,
    lastBet: settings.ante,
    history: [],
  };

  return startRound(base);
}

/**
 * 다음 라운드를 시작한다.
 * 모든 플레이어의 베팅/폴드를 초기화하고, 칩이 있는 플레이어에게서 기본금을 걷는다.
 */
export function startRound(state: GameState): GameState {
  const ante = state.settings.ante;
  let pot = 0;

  const players = state.players.map((p) => {
    const paid = Math.min(ante, p.chips);
    pot += paid;
    return {
      ...p,
      chips: p.chips - paid,
      bet: paid,
      folded: p.chips <= 0, // 칩이 없으면 이번 라운드 자동 제외
    };
  });

  return {
    ...state,
    players,
    pot,
    round: state.round + 1,
    lastBet: Math.max(ante, 1),
  };
}

/** 빠른 베팅 버튼이 의미하는 금액을 계산한다(잔액으로 클램프 전). */
export function quickBetAmount(
  state: GameState,
  playerId: string,
  quick: QuickBet,
): number {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return 0;

  switch (quick) {
    case 'ping':
      return state.settings.ante;
    case 'call':
      return state.lastBet;
    case 'half':
      return Math.max(1, Math.floor(state.pot / 2));
    case 'ddang':
      return state.lastBet * 2;
    case 'allin':
      return player.chips;
  }
}

/**
 * 플레이어가 칩을 팟에 건다. 실제 이동량은 잔액으로 클램프된다(잔액 초과 불가).
 * 이동한 실제 금액이 0보다 크면 lastBet 갱신(콜/따당 기준).
 */
export function placeBet(
  state: GameState,
  playerId: string,
  amount: number,
): GameState {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.folded || player.chips <= 0) return state;

  const moved = Math.min(Math.max(0, Math.floor(amount)), player.chips);
  if (moved <= 0) return state;

  const players = state.players.map((p) =>
    p.id === playerId
      ? { ...p, chips: p.chips - moved, bet: p.bet + moved }
      : p,
  );

  return {
    ...state,
    players,
    pot: state.pot + moved,
    lastBet: moved,
  };
}

/** 플레이어를 이번 라운드에서 다이(폴드) 처리한다. */
export function fold(state: GameState, playerId: string): GameState {
  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, folded: true } : p,
  );
  return { ...state, players };
}

/**
 * 승자(들)에게 팟을 분배하고 라운드를 종료한다.
 * 복수 승자면 균등 분배하고 나머지는 첫 승자에게 준다(총 칩 보존).
 */
export function awardPot(state: GameState, winnerIds: string[]): GameState {
  const winners = winnerIds.filter((id) =>
    state.players.some((p) => p.id === id),
  );
  if (winners.length === 0) return state;

  const share = Math.floor(state.pot / winners.length);
  const remainder = state.pot - share * winners.length;

  const players = state.players.map((p) => {
    const idx = winners.indexOf(p.id);
    if (idx < 0) return p;
    const extra = idx === 0 ? remainder : 0;
    return { ...p, chips: p.chips + share + extra };
  });

  const winnerNames = winners.map(
    (id) => state.players.find((p) => p.id === id)?.name ?? '?',
  );

  return {
    ...state,
    players,
    history: [
      { round: state.round, winnerNames, pot: state.pot },
      ...state.history,
    ],
    pot: 0,
  };
}

/** 폴드하지 않은(아직 살아있는) 플레이어 목록. */
export function activePlayers(state: GameState): Player[] {
  return state.players.filter((p) => !p.folded);
}

/** 전체 칩 합계(보존 검증·표시용). */
export function totalChips(state: GameState): number {
  return state.players.reduce((sum, p) => sum + p.chips, 0) + state.pot;
}
