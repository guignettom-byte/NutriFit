import React from 'react';

export default function CalorieRing({ consumed, goal, burned = 0 }) {
  const net = consumed - burned;
  const pct = Math.min(net / goal, 1);
  const r = 80;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(pct, 0));
  const over = net > goal;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width="200" height="200" style={{ overflow: 'visible' }}>
        {/* Track */}
        <circle cx="100" cy="100" r={r} fill="none" stroke="var(--bg3)" strokeWidth="14" />
        {/* Progress */}
        <circle
          cx="100" cy="100" r={r}
          fill="none"
          stroke={over ? 'var(--red)' : 'var(--green)'}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 100 100)"
          style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.3s' }}
        />
        {/* Center text */}
        <text x="100" y="90" textAnchor="middle" fill="var(--text)" fontSize="32" fontFamily="Syne" fontWeight="700">
          {Math.round(net)}
        </text>
        <text x="100" y="112" textAnchor="middle" fill="var(--text2)" fontSize="13" fontFamily="Instrument Sans">
          kcal nets
        </text>
        <text x="100" y="130" textAnchor="middle" fill="var(--text2)" fontSize="12" fontFamily="Instrument Sans">
          / {goal}
        </text>
      </svg>
      {burned > 0 && (
        <p style={{ fontSize: 12, color: 'var(--blue)' }}>🔥 -{burned} kcal entraînement</p>
      )}
    </div>
  );
}
