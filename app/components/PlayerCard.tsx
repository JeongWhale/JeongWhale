'use client';

import type { Player } from '../lib/types';
import { formatChips } from '../lib/format';

interface Props {
  player: Player;
  chipValue: number;
  onTap: () => void;
}

export function PlayerCard({ player, chipValue, onTap }: Props) {
  const out = player.folded || player.chips <= 0;

  return (
    <button
      type="button"
      className={`pcard${player.folded ? ' pcard--folded' : ''}${
        player.chips <= 0 && !player.folded ? ' pcard--broke' : ''
      }`}
      onClick={onTap}
      disabled={out}
      aria-label={`${player.name}, 잔액 ${player.chips}칩`}
    >
      <span className="pcard__name">{player.name}</span>
      <span className="pcard__chips">{formatChips(player.chips)}</span>
      {chipValue > 0 && (
        <span className="pcard__won">
          {(player.chips * chipValue).toLocaleString()}원
        </span>
      )}
      <span className="pcard__bet">
        {player.folded
          ? '다이'
          : player.bet > 0
            ? `이번 판 ${formatChips(player.bet)}`
            : '베팅하려면 탭'}
      </span>
    </button>
  );
}
