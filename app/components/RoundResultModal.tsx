'use client';

import { useState } from 'react';
import type { GameState } from '../lib/types';
import { formatChips } from '../lib/format';

interface Props {
  state: GameState;
  onConfirm: (winnerIds: string[]) => void;
  onClose: () => void;
}

export function RoundResultModal({ state, onConfirm, onClose }: Props) {
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  return (
    <div className="sheet" role="dialog" aria-modal="true">
      <div className="sheet__backdrop" onClick={onClose} />
      <div className="sheet__panel">
        <div className="sheet__head">
          <div>
            <h3 className="sheet__title">승자 정하기</h3>
            <p className="sheet__sub">판돈 {formatChips(state.pot)} 분배</p>
          </div>
          <button className="sheet__x" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        <p className="sheet__hint">
          이긴 사람을 고르세요. (무승부면 여러 명 선택 — 균등 분배)
        </p>

        <div className="winner-list">
          {state.players.map((p) => (
            <button
              key={p.id}
              className={`winner${selected.includes(p.id) ? ' winner--on' : ''}${
                p.folded ? ' winner--folded' : ''
              }`}
              onClick={() => toggle(p.id)}
            >
              <span className="winner__name">{p.name}</span>
              <span className="winner__meta">
                {p.folded ? '다이' : `잔액 ${formatChips(p.chips)}`}
              </span>
              <span className="winner__check">
                {selected.includes(p.id) ? '✓' : ''}
              </span>
            </button>
          ))}
        </div>

        <button
          className="btn btn--primary btn--block"
          disabled={selected.length === 0}
          onClick={() => onConfirm(selected)}
        >
          정산하고 다음 라운드
        </button>
      </div>
    </div>
  );
}
