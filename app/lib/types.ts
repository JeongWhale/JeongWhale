/** 한 플레이어의 상태. */
export interface Player {
  id: string;
  name: string;
  /** 현재 보유 칩(잔액). */
  chips: number;
  /** 이번 라운드에 팟으로 낸 누적 칩. */
  bet: number;
  /** 이번 라운드에서 다이(폴드)했는지. */
  folded: boolean;
}

/** 게임 시작 시 설정값. */
export interface GameSettings {
  /** 시작 칩(모든 플레이어 동일). */
  startingChips: number;
  /** 기본금(앤티/삥) — 라운드마다 모두가 자동으로 내는 금액. */
  ante: number;
  /** 1칩이 실제 얼마인지 메모용(0이면 표시 안 함). */
  chipValue: number;
}

/** 종료된 한 라운드의 기록. */
export interface RoundResult {
  round: number;
  /** 승자 이름들(무승부 분배 시 복수). */
  winnerNames: string[];
  /** 분배된 팟 총액. */
  pot: number;
}

/** 빠른 베팅 액션 종류. */
export type QuickBet = 'ping' | 'call' | 'half' | 'ddang' | 'allin';

/** 전체 게임 상태(localStorage에 저장되는 단위). */
export interface GameState {
  /** 'setup' = 세팅 화면, 'playing' = 게임 진행 중. */
  phase: 'setup' | 'playing';
  settings: GameSettings;
  players: Player[];
  /** 현재 판돈(팟). */
  pot: number;
  /** 현재 라운드 번호(1부터). */
  round: number;
  /** 직전 베팅(따당 계산 기준). 라운드 시작 시 ante로 초기화. */
  lastBet: number;
  /** 종료된 라운드 기록(최신이 앞). */
  history: RoundResult[];
}
