import React from 'react';

const MACROS = [
  { key: 'proteines', label: 'Protéines', color: 'var(--blue)', unit: 'g' },
  { key: 'glucides', label: 'Glucides', color: 'var(--orange)', unit: 'g' },
  { key: 'lipides', label: 'Lipides', color: 'var(--purple)', unit: 'g' },
];

export default function MacroBars({ consumed, goals }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {MACROS.map(({ key, label, color, unit }) => {
        const val = consumed[key] || 0;
        const goal = goals[key] || 1;
        const pct = Math.min((val / goal) * 100, 100);
        return (
          <div key={key} className="macro-bar-wrap">
            <div className="macro-bar-header">
              <span style={{ color }}>{label}</span>
              <span style={{ color: 'var(--text2)', fontSize: 12 }}>
                {Math.round(val)}{unit} / {goal}{unit}
              </span>
            </div>
            <div className="macro-bar-track">
              <div className="macro-bar-fill" style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
