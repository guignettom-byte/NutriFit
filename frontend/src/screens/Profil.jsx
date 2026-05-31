import React, { useState } from 'react';

const GOAL_LABELS = { masse: 'Prise de masse 💪', seche: 'Sèche 🔥', maintien: 'Maintien ⚖️', sante: 'Santé générale 🌿' };
const ACTIVITY_LABELS = { sedentaire: 'Sédentaire', leger: 'Légèrement actif', modere: 'Modérément actif', actif: 'Très actif' };

export default function Profil({ profile, meals, workouts, onReset, onRestartOnboarding }) {
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalMeals = meals.length;
  const totalWorkouts = workouts.length;

  function calcWeekStats() {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    const weekMeals = meals.filter(m => new Date(m.date) >= weekAgo);
    const weekWorkouts = workouts.filter(w => new Date(w.date) >= weekAgo);
    const avgCals = weekMeals.length ? Math.round(weekMeals.reduce((a, m) => a + m.calories, 0) / 7) : 0;
    const avgProt = weekMeals.length ? Math.round(weekMeals.reduce((a, m) => a + m.proteines, 0) / 7) : 0;
    return { avgCals, avgProt, sessions: weekWorkouts.length };
  }

  async function fetchReport() {
    setLoadingReport(true);
    const { avgCals, avgProt, sessions } = calcWeekStats();
    try {
      const res = await fetch('/api/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avgCalories: avgCals, goalCals: profile.goalCals, avgProtein: avgProt, goalProtein: profile.protein, sessions, goal: profile.goal, weight: profile.weight }),
      });
      const data = await res.json();
      setReport(data);
    } catch {
      alert('Erreur génération bilan');
    } finally {
      setLoadingReport(false);
    }
  }

  const DIET_LABELS = { omnivore: 'Omnivore 🍗', vegetarien: 'Végétarien 🥦', vegan: 'Vegan 🌱', 'sans-gluten': 'Sans gluten 🌾', 'sans-lactose': 'Sans lactose 🥛', halal: 'Halal ✅' };
  const EQUIP_LABELS = { salle: 'Salle de sport 🏋️', maison: 'Maison 🏠', outdoor: 'Extérieur 🌳', mixte: 'Mixte 🔀' };
  const SLEEP_LABELS = { mauvais: '< 6h 😴', moyen: '6–7h 😐', bon: '7–8h 😊', excellent: '8h+ 🌟' };
  const TIME_LABELS = { matin: 'Matin 🌅', midi: 'Midi ☀️', soir: 'Soir 🌙', variable: 'Variable 🔀' };

  const rows = [
    { label: 'Âge', value: `${profile.age} ans` },
    { label: 'Sexe', value: profile.sex, style: { textTransform: 'capitalize' } },
    { label: 'Poids', value: `${profile.weight} kg` },
    { label: 'Taille', value: `${profile.height} cm` },
    { label: 'Activité', value: ACTIVITY_LABELS[profile.activity] || profile.activity },
    { label: 'Sport', value: profile.sport, style: { textTransform: 'capitalize' } },
    { label: 'Objectif', value: GOAL_LABELS[profile.goal] || profile.goal },
    ...(profile.diet ? [{ label: 'Régime', value: DIET_LABELS[profile.diet] || profile.diet }] : []),
    ...(profile.mealFreq ? [{ label: 'Repas/jour', value: `${profile.mealFreq} repas` }] : []),
    ...(profile.sleep ? [{ label: 'Sommeil', value: SLEEP_LABELS[profile.sleep] || profile.sleep }] : []),
    ...(profile.equipment ? [{ label: 'Équipement', value: EQUIP_LABELS[profile.equipment] || profile.equipment }] : []),
    ...(profile.trainTime ? [{ label: 'Horaire training', value: TIME_LABELS[profile.trainTime] || profile.trainTime }] : []),
  ];

  const targets = [
    { label: 'BMR', value: `${profile.bmr} kcal`, color: 'var(--text)' },
    { label: 'TDEE', value: `${profile.tdee} kcal`, color: 'var(--text)' },
    { label: 'Calories cibles', value: `${profile.goalCals} kcal`, color: 'var(--green)' },
    { label: 'Protéines', value: `${profile.protein}g`, color: 'var(--blue)' },
    { label: 'Glucides', value: `${profile.carbs}g`, color: 'var(--orange)' },
    { label: 'Lipides', value: `${profile.fat}g`, color: 'var(--purple)' },
  ];

  return (
    <div className="screen">
      <div className="screen-content fade-enter">
        <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, paddingTop: 24, marginBottom: 20 }}>Profil 👤</h1>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          {[['🍽️', totalMeals, 'repas loggés'], ['🏋️', totalWorkouts, 'séances']].map(([icon, val, label]) => (
            <div key={label} className="card" style={{ flex: 1, textAlign: 'center', padding: '14px 8px' }}>
              <p style={{ fontSize: 22 }}>{icon}</p>
              <p style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--green)' }}>{val}</p>
              <p style={{ color: 'var(--text2)', fontSize: 11 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Profile data */}
        <div className="card" style={{ marginBottom: 12 }}>
          <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 10 }}>Mes données</p>
          {rows.map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{r.label}</span>
              <span style={{ color: 'var(--text)', fontSize: 14, fontWeight: 600, ...(r.style || {}) }}>{r.value}</span>
            </div>
          ))}
        </div>

        {/* Targets */}
        <div className="card" style={{ marginBottom: 12 }}>
          <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 10 }}>Objectifs journaliers</p>
          {targets.map(t => (
            <div key={t.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{t.label}</span>
              <span style={{ color: t.color, fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>{t.value}</span>
            </div>
          ))}
        </div>

        {/* Weekly report */}
        <button className="btn btn-secondary" onClick={fetchReport} disabled={loadingReport} style={{ marginBottom: 10 }}>
          {loadingReport ? 'Analyse en cours...' : '📊 Bilan hebdomadaire IA'}
        </button>

        {report && (
          <div className="card" style={{ background: 'rgba(200,241,53,0.06)', borderColor: 'rgba(200,241,53,0.2)', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <p style={{ fontFamily: 'Syne', fontWeight: 700 }}>Bilan semaine · Score {report.score}/10</p>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 10 }}>{report.bilan}</p>
            {(report.conseils || []).map((c, i) => (
              <p key={i} style={{ color: 'var(--green)', fontSize: 13, marginBottom: 4 }}>✓ {c}</p>
            ))}
          </div>
        )}

        {/* Actions */}
        <button className="btn btn-ghost" onClick={onRestartOnboarding} style={{ marginBottom: 10 }}>
          🔄 Changer mon objectif
        </button>

        {!confirmReset ? (
          <button className="btn btn-ghost" style={{ color: 'var(--red)', borderColor: 'var(--red)' }} onClick={() => setConfirmReset(true)}>
            🗑️ Réinitialiser toutes les données
          </button>
        ) : (
          <div className="card" style={{ borderColor: 'var(--red)', background: 'rgba(255,92,92,0.06)' }}>
            <p style={{ marginBottom: 12, textAlign: 'center', color: 'var(--text)' }}>⚠️ Toutes tes données seront supprimées. Confirmer ?</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmReset(false)}>Annuler</button>
              <button className="btn" style={{ flex: 1, background: 'var(--red)', color: '#fff' }} onClick={onReset}>Confirmer</button>
            </div>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}
