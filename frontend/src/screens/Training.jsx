import React, { useState } from 'react';
import { calcCaloriesBurned } from '../utils/calculations';

const SPORT_ICONS = { musculation: '🏋️', cardio: '🏃', crossfit: '⚡', course: '🏃', velo: '🚴', natation: '🏊', autre: '💪' };
const TYPES = ['musculation', 'cardio', 'crossfit', 'course', 'velo', 'natation', 'autre'];
const INTENSITIES = ['faible', 'moderee', 'haute'];
const INTENSITY_LABELS = { faible: 'Faible', moderee: 'Modérée', haute: 'Haute' };

export default function Training({ workouts, todayWorkouts, todayCaloriesBurned, addWorkout, removeWorkout, profile }) {
  const [form, setForm] = useState({ type: 'musculation', duration: '', intensity: 'moderee', notes: '' });
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [showForm, setShowForm] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function handleAdd() {
    if (!form.duration) return;
    const cal = calcCaloriesBurned(form.type, form.intensity, +form.duration, profile.weight);
    addWorkout({ ...form, duration: +form.duration, calories_burned: cal });
    setForm({ type: 'musculation', duration: '', intensity: 'moderee', notes: '' });
    setShowForm(false);
  }

  async function fetchPlan() {
    setLoadingPlan(true);
    try {
      const res = await fetch('/api/workout-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: profile.goal, sport: profile.sport, weight: profile.weight, tdee: profile.tdee }),
      });
      const data = await res.json();
      setPlan(data.plan || []);
    } catch {
      alert('Erreur génération plan');
    } finally {
      setLoadingPlan(false);
    }
  }

  const recentWorkouts = [...workouts].reverse().slice(0, 10);

  return (
    <div className="screen">
      <div className="screen-content fade-enter">
        <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, paddingTop: 24, marginBottom: 4 }}>Training 💪</h1>

        {/* Today burned */}
        {todayCaloriesBurned > 0 && (
          <div className="card" style={{ background: 'rgba(92,200,255,0.08)', borderColor: 'rgba(92,200,255,0.2)', textAlign: 'center', marginBottom: 4 }}>
            <p style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--blue)' }}>🔥 {todayCaloriesBurned}</p>
            <p style={{ color: 'var(--text2)', fontSize: 13 }}>kcal brûlées aujourd'hui</p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginBottom: 20, marginTop: 16 }}>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Annuler' : '+ Logger une séance'}
          </button>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={fetchPlan} disabled={loadingPlan}>
            {loadingPlan ? '...' : '📅 Plan IA'}
          </button>
        </div>

        {/* Log form */}
        {showForm && (
          <div className="card" style={{ marginBottom: 16 }}>
            <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Nouvelle séance</p>

            <label>Type de sport</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 14 }}>
              {TYPES.map(t => (
                <button
                  key={t}
                  onClick={() => set('type', t)}
                  style={{
                    padding: '10px 4px',
                    background: form.type === t ? 'rgba(200,241,53,0.12)' : 'var(--bg3)',
                    border: `2px solid ${form.type === t ? 'var(--green)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: 11,
                    color: 'var(--text)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    fontFamily: 'Instrument Sans',
                  }}
                >
                  <span style={{ fontSize: 18 }}>{SPORT_ICONS[t]}</span>
                  <span style={{ textTransform: 'capitalize' }}>{t}</span>
                </button>
              ))}
            </div>

            <label>Durée</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 }}>
              <input className="input" type="number" placeholder="60" value={form.duration} onChange={e => set('duration', e.target.value)} style={{ flex: 1 }} />
              <span style={{ color: 'var(--text2)' }}>min</span>
            </div>

            <label>Intensité</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {INTENSITIES.map(i => (
                <button
                  key={i}
                  onClick={() => set('intensity', i)}
                  style={{
                    flex: 1, padding: '10px 4px',
                    background: form.intensity === i ? 'rgba(200,241,53,0.12)' : 'var(--bg3)',
                    border: `2px solid ${form.intensity === i ? 'var(--green)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    color: 'var(--text)',
                    fontFamily: 'Instrument Sans',
                    fontSize: 13,
                  }}
                >{INTENSITY_LABELS[i]}</button>
              ))}
            </div>

            {form.duration && (
              <div style={{ background: 'rgba(200,241,53,0.08)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', marginBottom: 14, textAlign: 'center' }}>
                <p style={{ color: 'var(--green)', fontFamily: 'Syne', fontWeight: 700 }}>
                  ≈ {calcCaloriesBurned(form.type, form.intensity, +form.duration, profile.weight)} kcal brûlées
                </p>
              </div>
            )}

            <label>Notes (optionnel)</label>
            <input className="input" placeholder="Ex: 5×5 squat, PR deadlift 120kg..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ marginBottom: 14 }} />

            <button className="btn btn-primary" onClick={handleAdd} disabled={!form.duration}>Enregistrer la séance</button>
          </div>
        )}

        {/* AI Plan */}
        {plan && (
          <>
            <h2 className="section-title">Plan semaine IA</h2>
            {plan.map((day, i) => (
              <div key={i} className="card" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>{day.jour}</p>
                  <span className="badge" style={{ background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border)', fontSize: 11 }}>{day.intensite}</span>
                </div>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{day.type} · {day.duree} min</p>
                {(day.exercices || []).map((ex, j) => (
                  <p key={j} style={{ color: 'var(--text2)', fontSize: 12 }}>• {ex}</p>
                ))}
                {day.conseil_nutrition && (
                  <p style={{ color: 'var(--green)', fontSize: 12, marginTop: 8, fontStyle: 'italic' }}>🥗 {day.conseil_nutrition}</p>
                )}
              </div>
            ))}
          </>
        )}

        {/* History */}
        <h2 className="section-title">Séances récentes</h2>
        {recentWorkouts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ fontSize: 32, marginBottom: 8 }}>🏃</p>
            <p style={{ color: 'var(--text2)' }}>Aucune séance enregistrée</p>
          </div>
        ) : (
          recentWorkouts.map(w => (
            <div key={w.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
              <span style={{ fontSize: 28 }}>{SPORT_ICONS[w.type] || '💪'}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14, fontFamily: 'Syne', textTransform: 'capitalize' }}>{w.type}</p>
                <p style={{ color: 'var(--text2)', fontSize: 12 }}>{w.date} · {w.duration} min · {INTENSITY_LABELS[w.intensity]}</p>
                {w.notes && <p style={{ color: 'var(--text2)', fontSize: 11, marginTop: 2 }}>{w.notes}</p>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: 'var(--blue)', fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>-{w.calories_burned}</p>
                <p style={{ color: 'var(--text2)', fontSize: 11 }}>kcal</p>
              </div>
              <button onClick={() => removeWorkout(w.id)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
