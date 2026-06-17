'use client';

import { useState } from 'react';
import type { GameState } from '../lib/types';
import { activePlayers, totalChips } from '../lib/seotda';
import { PlayerCard } from './PlayerCard';
import { BetControls } from './BetControls';
import { RoundResultModal } from './RoundResultModal';
import { HistoryPanel } from './HistoryPanel';
import { formatChips } from '../lib/format';

interface Props {
  state: GameState;
  canUndo: boolean;
  onBet: (playerId: string, amount: number) => void;
  onFold: (playerId: string) => void;
  onSettle: (winnerIds: string[]) => void;
  onUndo: () => void;
  onReset: () => void;
}

export function GameTable({
  state,
  canUndo,
  onBet,
  onFold,
  onSettle,
  onUndo,
  onReset,
}: Props) {
  const [betPlayerId, setBetPlayerId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const betPlayer = state.players.find((p) => p.id === betPlayerId) ?? null;
  const alive = activePlayers(state);
  const { chipValue } = state.settings;

  return (
    <main className="screen">
      <header className="table-bar">
        <div>
          <span className="table-bar__round">{state.round}라운드</span>
        </div>
        <div className="table-bar__actions">
          <button
            className="btn btn--ghost btn--sm"
            onClick={onUndo}
            disabled={!canUndo}
          >
            ↩︎ 취소
          </button>
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setShowHistory(true)}
          >
            기록
          </button>
          <button
            className="btn btn--ghost btn--sm btn--danger"
            onClick={() => {
              if (confirm('게임을 초기화할까요? 모든 칩 기록이 사라집니다.')) {
                onReset();
              }
            }}
          >
            새 게임
          </button>
        </div>
      </header>

      <section className="pot" aria-live="polite">
        <span className="pot__label">판돈</span>
        <span className="pot__amount">{formatChips(state.pot)}</span>
        {chipValue > 0 && (
          <span className="pot__won">
            ≈ {(state.pot * chipValue).toLocaleString()}원
          </span>
        )}
      </section>

      <section className="player-grid">
        {state.players.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            chipValue={chipValue}
            onTap={() => !p.folded && p.chips > 0 && setBetPlayerId(p.id)}
          />
        ))}
      </section>

      <div className="round-controls">
        <button
          className="btn btn--primary btn--block"
          onClick={() => setShowResult(true)}
          disabled={state.pot <= 0}
        >
          🏆 승자 정하고 정산
        </button>
        {alive.length <= 1 && state.pot > 0 && (
          <p className="round-controls__hint">
            한 명만 남았어요. 정산을 눌러 판돈을 가져가세요.
          </p>
        )}
      </div>

      <p className="total-note">총 칩 {formatChips(totalChips(state))} · 판돈 보존</p>

      {betPlayer && (
        <BetControls
          state={state}
          player={betPlayer}
          onBet={(amount) => {
            onBet(betPlayer.id, amount);
            setBetPlayerId(null);
          }}
          onFold={() => {
            onFold(betPlayer.id);
            setBetPlayerId(null);
          }}
          onClose={() => setBetPlayerId(null)}
        />
      )}

      {showResult && (
        <RoundResultModal
          state={state}
          onConfirm={(winnerIds) => {
            onSettle(winnerIds);
            setShowResult(false);
          }}
          onClose={() => setShowResult(false)}
        />
      )}

      {showHistory && (
        <HistoryPanel
          state={state}
          onClose={() => setShowHistory(false)}
        />
      )}
    </main>
  );
}
