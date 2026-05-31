import React, { useEffect, useState } from 'react';
import CalorieRing from '../components/CalorieRing';
import MacroBars from '../components/MacroBars';
import AddMealSheet from '../components/AddMealSheet';
import { getGreeting, getTimeOfDay, calcDayScore } from '../utils/calculations';

export default function Home({ profile, todayMeals, todayTotals, todayCaloriesBurned, addMeal, removeMeal }) {
  const [showAdd, setShowAdd] = useState(false);
  const [aiAlert, setAiAlert] = useState('');
  const [loadingAlert, setLoadingAlert] = useState(false);

  const streak = (() => {
    const today = new Date().toISOString().slice(0, 10);
    return todayMeals.length > 0 ? 1 : 0;
  })();

  const score = calcDayScore(todayTotals.calories, profile.goalCals, todayTotals.proteines, profile.protein);
  const caloriesLeft = Math.max(profile.goalCals - todayTotals.calories + todayCaloriesBurned, 0);

  useEffect(() => {
    if (todayTotals.calories > 0) fetchAlert();
  }, [todayTotals.calories]);

  async function fetchAlert() {
    setLoadingAlert(true);
    try {
      const res = await fetch('/api/ai-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caloriesLeft,
          goalCals: profile.goalCals,
          proteinLeft: Math.max(profile.protein - todayTotals.proteines, 0),
          goal: profile.goal,
          timeOfDay: getTimeOfDay(),
        }),
      });
      const data = await res.json();
      setAiAlert(data.message || '');
    } catch {
      setAiAlert('');
    } finally {
      setLoadingAlert(false);
    }
  }

  return (
    <div className="screen">
      <div className="screen-content fade-enter">
        {/* Header */}
        <div style={{ paddingTop: 24, marginBottom: 24 }}>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>
            {new Date().toLocaleDateString('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800, marginTop: 2 }}>
            {getGreeting()}, {profile.age ? `${profile.weight}kg` : 'toi'} 👋
          </h1>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <div className="card" style={{ flex: 1, textAlign: 'center', padding: '12px 8px' }}>
            <p style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--green)' }}>{score}/10</p>
            <p style={{ color: 'var(--text2)', fontSize: 11 }}>Score journée</p>
          </div>
          <div className="card" style={{ flex: 1, textAlign: 'center', padding: '12px 8px' }}>
            <p style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--orange)' }}>🔥 {streak}</p>
            <p style={{ color: 'var(--text2)', fontSize: 11 }}>Streak jours</p>
          </div>
          <div className="card" style={{ flex: 1, textAlign: 'center', padding: '12px 8px' }}>
            <p style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--blue)' }}>{caloriesLeft}</p>
            <p style={{ color: 'var(--text2)', fontSize: 11 }}>kcal restantes</p>
          </div>
        </div>

        {/* Calorie ring */}
        <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 20 }}>
          <CalorieRing consumed={todayTotals.calories} goal={profile.goalCals} burned={todayCaloriesBurned} />
          <MacroBars
            consumed={{ proteines: todayTotals.proteines, glucides: todayTotals.glucides, lipides: todayTotals.lipides }}
            goals={{ proteines: profile.protein, glucides: profile.carbs, lipides: profile.fat }}
          />
        </div>

        {/* AI Alert */}
        {(aiAlert || loadingAlert) && (
          <div className="card" style={{ background: 'rgba(200,241,53,0.06)', borderColor: 'rgba(200,241,53,0.2)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 20 }}>🤖</span>
            {loadingAlert ? (
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: `pulse 1s ${i * 0.2}s infinite` }} />
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text)', fontSize: 14, lineHeight: 1.5 }}>{aiAlert}</p>
            )}
          </div>
        )}

        {/* Today's meals */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <h2 className="section-title" style={{ margin: 0 }}>Repas du jour</h2>
          <button className="btn btn-primary" style={{ width: 'auto', padding: '8px 16px', fontSize: 13 }} onClick={() => setShowAdd(true)}>
            + Ajouter
          </button>
        </div>

        {todayMeals.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🍽️</p>
            <p style={{ color: 'var(--text2)' }}>Aucun repas logué aujourd'hui</p>
            <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 4 }}>Commence par ajouter un repas !</p>
          </div>
        ) : (
          todayMeals.map(meal => (
            <MealCard key={meal.id} meal={meal} onRemove={removeMeal} />
          ))
        )}

        <div style={{ height: 8 }} />
      </div>

      {showAdd && (
        <AddMealSheet
          onClose={() => setShowAdd(false)}
          onAdd={(meal) => { addMeal(meal); setShowAdd(false); }}
          profile={profile}
        />
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

function MealCard({ meal, onRemove }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
      {meal.thumb ? (
        <img src={meal.thumb} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
      ) : (
        <div style={{ width: 48, height: 48, borderRadius: 10, background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22 }}>
          🍽️
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: 14, fontFamily: 'Syne', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{meal.nom}</p>
        <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 2 }}>
          {meal.time} · {meal.calories} kcal · P:{Math.round(meal.proteines)}g G:{Math.round(meal.glucides)}g L:{Math.round(meal.lipides)}g
        </p>
      </div>
      <button
        onClick={() => onRemove(meal.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text2)', fontSize: 18, padding: 4, flexShrink: 0 }}
      >×</button>
    </div>
  );
}
