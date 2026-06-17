'use client';

import { useState } from 'react';
import type { GameSettings } from '../lib/types';

const DEFAULT_NAMES = ['1번', '2번', '3번', '4번'];

interface Props {
  onStart: (names: string[], settings: GameSettings) => void;
}

export function SetupScreen({ onStart }: Props) {
  const [names, setNames] = useState<string[]>(DEFAULT_NAMES);
  const [startingChips, setStartingChips] = useState(1000);
  const [ante, setAnte] = useState(10);
  const [chipValue, setChipValue] = useState(0);

  function setName(i: number, value: string) {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = names.map((n, i) => n.trim() || DEFAULT_NAMES[i]);
    onStart(clean, {
      startingChips: Math.max(1, Math.floor(startingChips)),
      ante: Math.max(1, Math.floor(ante)),
      chipValue: Math.max(0, Math.floor(chipValue)),
    });
  }

  return (
    <main className="screen">
      <header className="hero">
        <h1 className="hero__title">섯다 판돈</h1>
        <p className="hero__sub">현물 없이 칩으로 베팅하고 정산하세요</p>
      </header>

      <form className="panel" onSubmit={handleSubmit}>
        <h2 className="panel__title">플레이어 4명</h2>
        <div className="name-grid">
          {names.map((name, i) => (
            <label key={i} className="field">
              <span className="field__label">플레이어 {i + 1}</span>
              <input
                className="field__input"
                value={name}
                maxLength={10}
                onChange={(e) => setName(i, e.target.value)}
                placeholder={DEFAULT_NAMES[i]}
                aria-label={`플레이어 ${i + 1} 이름`}
              />
            </label>
          ))}
        </div>

        <h2 className="panel__title">설정</h2>
        <label className="field">
          <span className="field__label">시작 칩</span>
          <input
            className="field__input"
            type="number"
            min={1}
            inputMode="numeric"
            value={startingChips}
            onChange={(e) => setStartingChips(Number(e.target.value))}
          />
        </label>
        <label className="field">
          <span className="field__label">기본금 (앤티 · 삥)</span>
          <input
            className="field__input"
            type="number"
            min={1}
            inputMode="numeric"
            value={ante}
            onChange={(e) => setAnte(Number(e.target.value))}
          />
          <span className="field__hint">라운드마다 모두가 자동으로 내는 금액</span>
        </label>
        <label className="field">
          <span className="field__label">1칩 = 실제 금액 (선택)</span>
          <input
            className="field__input"
            type="number"
            min={0}
            inputMode="numeric"
            value={chipValue}
            onChange={(e) => setChipValue(Number(e.target.value))}
          />
          <span className="field__hint">0이면 표시 안 함 (예: 100원)</span>
        </label>

        <button className="btn btn--primary btn--block" type="submit">
          게임 시작
        </button>
      </form>
    </main>
  );
}
