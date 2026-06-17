'use client';

import type { GameState } from '../lib/types';
import { formatChips } from '../lib/format';

interface Props {
  state: GameState;
  onClose: () => void;
}

export function HistoryPanel({ state, onClose }: Props) {
  return (
    <div className="sheet" role="dialog" aria-modal="true">
      <div className="sheet__backdrop" onClick={onClose} />
      <div className="sheet__panel">
        <div className="sheet__head">
          <h3 className="sheet__title">라운드 기록</h3>
          <button className="sheet__x" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        {state.history.length === 0 ? (
          <p className="sheet__hint">아직 정산된 라운드가 없어요.</p>
        ) : (
          <ul className="history">
            {state.history.map((h) => (
              <li key={h.round} className="history__row">
                <span className="history__round">{h.round}R</span>
                <span className="history__winner">
                  🏆 {h.winnerNames.join(', ')}
                </span>
                <span className="history__pot">{formatChips(h.pot)}</span>
              </li>
            ))}
          </ul>
        )}

        <h4 className="history__subhead">현재 잔액</h4>
        <ul className="standings">
          {[...state.players]
            .sort((a, b) => b.chips - a.chips)
            .map((p) => (
              <li key={p.id} className="standings__row">
                <span>{p.name}</span>
                <span>{formatChips(p.chips)}</span>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
