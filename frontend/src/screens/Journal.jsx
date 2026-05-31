import React, { useState } from 'react';

function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function Journal({ meals, getMealsByDate, removeMeal, profile }) {
  const days = last7Days();
  const today = days[days.length - 1];
  const [selectedDay, setSelectedDay] = useState(today);

  const dayMeals = getMealsByDate(selectedDay);
  const dayTotals = dayMeals.reduce((a, m) => ({
    calories: a.calories + m.calories,
    proteines: a.proteines + m.proteines,
    glucides: a.glucides + m.glucides,
    lipides: a.lipides + m.lipides,
  }), { calories: 0, proteines: 0, glucides: 0, lipides: 0 });

  const maxCals = Math.max(profile.goalCals * 1.3, ...days.map(d => getMealsByDate(d).reduce((a, m) => a + m.calories, 0)));

  return (
    <div className="screen">
      <div className="screen-content fade-enter">
        <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, paddingTop: 24, marginBottom: 20 }}>Journal 📋</h1>

        {/* 7-day chart */}
        <div className="card" style={{ padding: '16px 12px' }}>
          <p style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text2)' }}>7 derniers jours</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
            {days.map(d => {
              const cal = getMealsByDate(d).reduce((a, m) => a + m.calories, 0);
              const h = maxCals > 0 ? (cal / maxCals) * 100 : 0;
              const isSelected = d === selectedDay;
              const isOver = cal > profile.goalCals;
              const label = new Date(d + 'T12:00:00').toLocaleDateString('fr-CH', { weekday: 'short' });
              return (
                <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer' }} onClick={() => setSelectedDay(d)}>
                  <div style={{ width: '100%', height: 80, display: 'flex', alignItems: 'flex-end' }}>
                    <div style={{
                      width: '100%',
                      height: `${Math.max(h, 4)}%`,
                      background: isSelected ? 'var(--green)' : isOver ? 'var(--red)' : 'var(--bg3)',
                      borderRadius: '4px 4px 0 0',
                      border: isSelected ? '2px solid var(--green)' : 'none',
                      transition: 'all 0.2s',
                    }} />
                  </div>
                  <span style={{ fontSize: 10, color: isSelected ? 'var(--green)' : 'var(--text2)' }}>{label}</span>
                </div>
              );
            })}
          </div>
          {/* Goal line indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <div style={{ width: 16, height: 2, background: 'var(--orange)', borderRadius: 99 }} />
            <span style={{ fontSize: 11, color: 'var(--text2)' }}>Objectif : {profile.goalCals} kcal</span>
          </div>
        </div>

        {/* Selected day */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            {new Date(selectedDay + 'T12:00:00').toLocaleDateString('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h2>
          <span style={{ color: 'var(--green)', fontFamily: 'Syne', fontWeight: 700 }}>{Math.round(dayTotals.calories)} kcal</span>
        </div>

        {dayMeals.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>📭</p>
            <p style={{ color: 'var(--text2)' }}>Aucun repas ce jour-là</p>
          </div>
        ) : (
          <>
            {/* Totals */}
            <div className="card" style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center', marginBottom: 8 }}>
              <div><p style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--blue)' }}>{Math.round(dayTotals.proteines)}g</p><p style={{ fontSize: 11, color: 'var(--text2)' }}>Protéines</p></div>
              <div><p style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--orange)' }}>{Math.round(dayTotals.glucides)}g</p><p style={{ fontSize: 11, color: 'var(--text2)' }}>Glucides</p></div>
              <div><p style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--purple)' }}>{Math.round(dayTotals.lipides)}g</p><p style={{ fontSize: 11, color: 'var(--text2)' }}>Lipides</p></div>
            </div>
            {dayMeals.map(meal => (
              <div key={meal.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
                {meal.thumb ? (
                  <img src={meal.thumb} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: 10, background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🍽️</div>
                )}
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 14, fontFamily: 'Syne' }}>{meal.nom}</p>
                  <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 2 }}>{meal.time} · {meal.calories} kcal</p>
                  <p style={{ color: 'var(--text2)', fontSize: 11 }}>P:{Math.round(meal.proteines)}g G:{Math.round(meal.glucides)}g L:{Math.round(meal.lipides)}g</p>
                </div>
                {selectedDay === today && (
                  <button onClick={() => removeMeal(meal.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)', fontSize: 18 }}>×</button>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
