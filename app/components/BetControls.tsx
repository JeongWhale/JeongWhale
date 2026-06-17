'use client';

import { useState } from 'react';
import type { GameState, Player, QuickBet } from '../lib/types';
import { quickBetAmount } from '../lib/seotda';
import { formatChips } from '../lib/format';

interface Props {
  state: GameState;
  player: Player;
  onBet: (amount: number) => void;
  onFold: () => void;
  onClose: () => void;
}

const QUICK_LABELS: { key: QuickBet; label: string }[] = [
  { key: 'ping', label: '삥' },
  { key: 'call', label: '콜' },
  { key: 'half', label: '하프' },
  { key: 'ddang', label: '따당' },
  { key: 'allin', label: '올인' },
];

export function BetControls({ state, player, onBet, onFold, onClose }: Props) {
  const [manual, setManual] = useState('');

  const manualNum = Math.floor(Number(manual));
  const manualValid = manual !== '' && manualNum > 0;

  return (
    <div className="sheet" role="dialog" aria-modal="true">
      <div className="sheet__backdrop" onClick={onClose} />
      <div className="sheet__panel">
        <div className="sheet__head">
          <div>
            <h3 className="sheet__title">{player.name}</h3>
            <p className="sheet__sub">잔액 {formatChips(player.chips)}</p>
          </div>
          <button className="sheet__x" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        <div className="quick-grid">
          {QUICK_LABELS.map(({ key, label }) => {
            const raw = quickBetAmount(state, player.id, key);
            const actual = Math.min(raw, player.chips);
            const disabled = actual <= 0;
            return (
              <button
                key={key}
                className="btn btn--bet"
                disabled={disabled}
                onClick={() => onBet(actual)}
              >
                <span className="btn--bet__label">{label}</span>
                <span className="btn--bet__amt">{formatChips(actual)}</span>
              </button>
            );
          })}
        </div>

        <div className="manual">
          <input
            className="field__input"
            type="number"
            min={1}
            max={player.chips}
            inputMode="numeric"
            placeholder="직접 입력"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
          <button
            className="btn btn--primary"
            disabled={!manualValid}
            onClick={() => onBet(Math.min(manualNum, player.chips))}
          >
            베팅
          </button>
        </div>

        <button className="btn btn--ghost btn--block btn--danger" onClick={onFold}>
          다이 (이번 판 포기)
        </button>
      </div>
    </div>
  );
}
