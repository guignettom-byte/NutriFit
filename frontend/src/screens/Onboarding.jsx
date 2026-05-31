import React, { useState } from 'react';
import { calcBMR, calcTDEE, calcGoalCals, calcMacros } from '../utils/calculations';

const TOTAL_STEPS = 9;

const GOALS = [
  { id: 'masse',    label: 'Prise de masse',  emoji: '💪', color: '#5cc8ff' },
  { id: 'seche',    label: 'Sèche',            emoji: '🔥', color: '#ff5c5c' },
  { id: 'maintien', label: 'Maintien',          emoji: '⚖️', color: '#c8f135' },
  { id: 'sante',    label: 'Santé générale',   emoji: '🌿', color: '#b39ddb' },
];

// Pace config selon objectif
const PACE_CONFIG = {
  seche: {
    title: 'À quelle vitesse veux-tu perdre ?',
    sub: 'Plus c\'est doux, plus c\'est durable.',
    options: [
      { id: 'doux',     emoji: '🐢', label: 'Doucement',  desc: '-200 kcal/j · ~0.2 kg/sem · Idéal long terme', badge: 'Recommandé' },
      { id: 'modere',   emoji: '🏃', label: 'Modéré',     desc: '-400 kcal/j · ~0.4 kg/sem · Bon équilibre' },
      { id: 'agressif', emoji: '⚡', label: 'Intensif',   desc: '-600 kcal/j · ~0.6 kg/sem · Effort élevé', warn: true },
    ],
  },
  masse: {
    title: 'À quelle vitesse veux-tu prendre de la masse ?',
    sub: 'Un surplus trop élevé = plus de graisse.',
    options: [
      { id: 'doux',     emoji: '🎯', label: 'Clean bulk',  desc: '+200 kcal/j · Prise de muscle propre', badge: 'Recommandé' },
      { id: 'modere',   emoji: '💪', label: 'Classique',   desc: '+400 kcal/j · Bon rapport muscle/graisse' },
      { id: 'agressif', emoji: '🍖', label: 'Dirty bulk',  desc: '+600 kcal/j · Gain rapide, plus de graisse', warn: true },
    ],
  },
};

const ACTIVITIES = [
  { id: 'sedentaire', label: 'Très sédentaire',    emoji: '🛋️', desc: 'Assis toute la journée, voiture, peu de marche' },
  { id: 'leger',      label: 'Légèrement actif',   emoji: '🚶', desc: 'Quelques marches, travail debout par moments' },
  { id: 'modere',     label: 'Modérément actif',   emoji: '🏗️', desc: 'Travail physique, beaucoup de marche quotidienne' },
  { id: 'actif',      label: 'Très actif',         emoji: '⚡', desc: 'Travail très physique (chantier, manutention…)' },
];

const PRESET_SPORTS = [
  { id: 'musculation', label: 'Musculation', emoji: '🏋️' },
  { id: 'course',      label: 'Course',      emoji: '🏃' },
  { id: 'crossfit',    label: 'CrossFit',    emoji: '⚡' },
  { id: 'velo',        label: 'Vélo',        emoji: '🚴' },
  { id: 'natation',    label: 'Natation',    emoji: '🏊' },
  { id: 'football',    label: 'Football',    emoji: '⚽' },
  { id: 'rugby',       label: 'Rugby',       emoji: '🏉' },
  { id: 'basketball',  label: 'Basketball',  emoji: '🏀' },
  { id: 'tennis',      label: 'Tennis',      emoji: '🎾' },
  { id: 'boxe',        label: 'Boxe / MMA',  emoji: '🥊' },
  { id: 'yoga',        label: 'Yoga',        emoji: '🧘' },
  { id: 'escalade',    label: 'Escalade',    emoji: '🧗' },
  { id: 'ski',         label: 'Ski / Snow',  emoji: '⛷️' },
  { id: 'mixte',       label: 'Mixte',       emoji: '🔀' },
];

const DIET_OPTIONS = [
  { id: 'omnivore',     label: 'Omnivore',    emoji: '🍗' },
  { id: 'vegetarien',   label: 'Végétarien',  emoji: '🥦' },
  { id: 'vegan',        label: 'Vegan',       emoji: '🌱' },
  { id: 'sans-gluten',  label: 'Sans gluten', emoji: '🌾' },
  { id: 'sans-lactose', label: 'Sans lactose',emoji: '🥛' },
  { id: 'halal',        label: 'Halal',       emoji: '✅' },
];

const MEAL_FREQ = [
  { id: '2', label: '2 repas',  desc: 'Petit-déj + Dîner' },
  { id: '3', label: '3 repas',  desc: 'Classique' },
  { id: '4', label: '4 repas',  desc: '+ Collation' },
  { id: '5', label: '5+ repas', desc: 'Fractionnement max' },
];

const SLEEP_OPTIONS = [
  { id: 'mauvais',   label: '< 6h',  emoji: '😴', desc: 'Manque de sommeil' },
  { id: 'moyen',     label: '6–7h',  emoji: '😐', desc: 'Insuffisant' },
  { id: 'bon',       label: '7–8h',  emoji: '😊', desc: 'Idéal' },
  { id: 'excellent', label: '8h+',   emoji: '🌟', desc: 'Récupération optimale' },
];

const EQUIPMENT = [
  { id: 'salle',   label: 'Salle',    emoji: '🏋️' },
  { id: 'maison',  label: 'Maison',   emoji: '🏠' },
  { id: 'outdoor', label: 'Extérieur',emoji: '🌳' },
  { id: 'mixte',   label: 'Mixte',    emoji: '🔀' },
];

const TRAIN_TIME = [
  { id: 'matin',    label: 'Matin',    emoji: '🌅', desc: 'Avant 12h' },
  { id: 'midi',     label: 'Midi',     emoji: '☀️', desc: '12h–14h' },
  { id: 'soir',     label: 'Soir',     emoji: '🌙', desc: 'Après 17h' },
  { id: 'variable', label: 'Variable', emoji: '🔀', desc: 'Selon les jours' },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState({
    goal: '', pace: 'modere',
    age: '', sex: 'homme', weight: '', height: '', bodyFatPct: '',
    activity: '', sport: '', customSport: '',
    diet: 'omnivore', mealFreq: '3', sleep: 'bon',
    equipment: 'salle', trainTime: 'soir',
  });

  function set(k, v) { setData(d => ({ ...d, [k]: v })); }

  // Étape 2 = pace seulement si sèche ou masse
  const hasPaceStep = data.goal === 'seche' || data.goal === 'masse';
  const effectiveTotal = hasPaceStep ? TOTAL_STEPS : TOTAL_STEPS - 1;

  // Mapping step → composant (step 2 = pace si applicable, sinon skip)
  function getStepComponent() {
    if (!hasPaceStep) {
      // steps 1,3,4,5,6,7,8,9 → 1,2,3,4,5,6,7,8
      const map = [null, 1, 3, 4, 5, 6, 7, 8, 9];
      return map[step] || step;
    }
    return step;
  }
  const sc = getStepComponent();

  function next() { setDir(1); setStep(s => s + 1); }
  function back() { setDir(-1); setStep(s => s - 1); }

  function canContinue() {
    if (sc === 1) return !!data.goal;
    if (sc === 2) return !!data.pace;
    if (sc === 3) return data.age && data.weight && data.height;
    if (sc === 4) return !!data.activity;
    if (sc === 5) return !!(data.sport || data.customSport);
    return true;
  }

  function finish() {
    const sportFinal = data.customSport || data.sport;
    const bmr = calcBMR({ sex: data.sex, weight: +data.weight, height: +data.height, age: +data.age, bodyFatPct: data.bodyFatPct ? +data.bodyFatPct : null });
    const tdee = calcTDEE(bmr, data.activity);
    const goalCals = calcGoalCals(tdee, data.goal, data.pace);
    const { protein, fat, carbs } = calcMacros(goalCals, +data.weight, data.goal);
    onComplete({ ...data, sport: sportFinal, age: +data.age, weight: +data.weight, height: +data.height, bodyFatPct: data.bodyFatPct ? +data.bodyFatPct : null, bmr, tdee, goalCals, protein, fat, carbs });
  }

  const goalColor = GOALS.find(g => g.id === data.goal)?.color || 'var(--green)';
  const progress = (step / effectiveTotal) * 100;
  const isLast = step === effectiveTotal;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', padding: '0 0 32px 0', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '24px 20px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: `${goalColor}22`, border: `1.5px solid ${goalColor}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, transition: 'all 0.4s' }}>🥗</div>
          <span style={{ fontFamily: 'Syne', fontSize: 19, fontWeight: 800 }}>Nutri<span style={{ color: goalColor, transition: 'color 0.4s' }}>Fit</span></span>
        </div>
        <div style={{ height: 3, background: 'var(--bg3)', borderRadius: 99, marginBottom: 10, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg, ${goalColor}, ${goalColor}99)`, transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)', borderRadius: 99 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text2)' }}>Étape {step} sur {effectiveTotal}</p>
          <div style={{ display: 'flex', gap: 4 }}>
            {Array.from({ length: effectiveTotal }).map((_, i) => (
              <div key={i} style={{ width: i < step ? 16 : 6, height: 6, borderRadius: 99, background: i < step ? goalColor : 'var(--bg3)', transition: 'all 0.4s' }} />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px 0', WebkitOverflowScrolling: 'touch' }}>
        <div key={step} style={{ animation: `slide${dir > 0 ? 'Right' : 'Left'} 0.28s ease` }}>
          {sc === 1 && <StepGoal data={data} set={set} />}
          {sc === 2 && <StepPace data={data} set={set} goalColor={goalColor} config={PACE_CONFIG[data.goal]} />}
          {sc === 3 && <StepMensurations data={data} set={set} goalColor={goalColor} />}
          {sc === 4 && <StepActivity data={data} set={set} goalColor={goalColor} />}
          {sc === 5 && <StepSport data={data} set={set} goalColor={goalColor} />}
          {sc === 6 && <StepDiet data={data} set={set} goalColor={goalColor} />}
          {sc === 7 && <StepHabits data={data} set={set} goalColor={goalColor} />}
          {sc === 8 && <StepEnvironment data={data} set={set} goalColor={goalColor} />}
          {sc === 9 && <StepSummary data={data} goalColor={goalColor} />}
        </div>
      </div>

      {/* Navigation */}
      <div style={{ padding: '16px 20px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          {step > 1 && (
            <button onClick={back} style={{ flex: 1, padding: 15, borderRadius: 14, border: '1.5px solid var(--border)', background: 'transparent', color: 'var(--text2)', cursor: 'pointer', fontFamily: 'Instrument Sans', fontSize: 15, fontWeight: 600 }}>← Retour</button>
          )}
          <button
            onClick={isLast ? finish : next}
            disabled={!canContinue()}
            style={{
              flex: step > 1 ? 2 : 1, padding: 15, borderRadius: 14, border: 'none',
              background: canContinue() ? `linear-gradient(135deg, ${goalColor}, ${goalColor}cc)` : 'var(--bg3)',
              color: canContinue() ? '#0f0f0f' : 'var(--text2)',
              cursor: canContinue() ? 'pointer' : 'not-allowed',
              fontFamily: 'Syne', fontSize: 15, fontWeight: 700,
              transition: 'all 0.3s',
              boxShadow: canContinue() ? `0 4px 20px ${goalColor}44` : 'none',
            }}
          >{isLast ? '🚀 Commencer' : 'Continuer →'}</button>
        </div>
      </div>

      <style>{`
        @keyframes slideRight { from { opacity:0; transform:translateX(30px); } to { opacity:1; transform:none; } }
        @keyframes slideLeft  { from { opacity:0; transform:translateX(-30px); } to { opacity:1; transform:none; } }
      `}</style>
    </div>
  );
}

/* ─── STEP 1 : Objectif ──────────────────────────────────────── */
function StepGoal({ data, set }) {
  return (
    <div>
      <StepHeader emoji="🎯" title="Quel est ton objectif ?" sub="Tout sera personnalisé en fonction de ta réponse." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {GOALS.map(g => (
          <button key={g.id} onClick={() => set('goal', g.id)} style={{
            background: data.goal === g.id ? `${g.color}12` : 'var(--bg2)',
            border: `2px solid ${data.goal === g.id ? g.color : 'var(--border)'}`,
            borderRadius: 16, padding: '18px', display: 'flex', alignItems: 'center',
            gap: 14, cursor: 'pointer', textAlign: 'left', transition: 'all 0.25s',
            boxShadow: data.goal === g.id ? `0 0 0 4px ${g.color}18` : 'none',
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, flexShrink: 0, background: `${g.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>{g.emoji}</div>
            <p style={{ color: 'var(--text)', fontWeight: 700, fontFamily: 'Syne', fontSize: 17 }}>{g.label}</p>
            <div style={{ marginLeft: 'auto', width: 22, height: 22, borderRadius: '50%', border: `2px solid ${data.goal === g.id ? g.color : 'var(--border)'}`, background: data.goal === g.id ? g.color : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
              {data.goal === g.id && <span style={{ fontSize: 11, color: '#0f0f0f', fontWeight: 900 }}>✓</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 2 : Pace ──────────────────────────────────────────── */
function StepPace({ data, set, goalColor, config }) {
  if (!config) return null;
  return (
    <div>
      <StepHeader emoji="📈" title={config.title} sub={config.sub} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {config.options.map(o => (
          <button key={o.id} onClick={() => set('pace', o.id)} style={{
            background: data.pace === o.id ? `${goalColor}12` : 'var(--bg2)',
            border: `2px solid ${data.pace === o.id ? goalColor : o.warn ? 'rgba(255,92,92,0.3)' : 'var(--border)'}`,
            borderRadius: 16, padding: '16px', display: 'flex', alignItems: 'flex-start',
            gap: 14, cursor: 'pointer', textAlign: 'left', transition: 'all 0.25s',
          }}>
            <span style={{ fontSize: 28, flexShrink: 0 }}>{o.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <p style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{o.label}</p>
                {o.badge && <span style={{ background: `${goalColor}22`, color: goalColor, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>{o.badge}</span>}
                {o.warn && <span style={{ background: 'rgba(255,92,92,0.15)', color: 'var(--red)', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>⚠️ Exigeant</span>}
              </div>
              <p style={{ color: 'var(--text2)', fontSize: 13 }}>{o.desc}</p>
            </div>
            <div style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${data.pace === o.id ? goalColor : 'var(--border)'}`, background: data.pace === o.id ? goalColor : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {data.pace === o.id && <span style={{ fontSize: 11, color: '#0f0f0f', fontWeight: 900 }}>✓</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 3 : Mensurations ──────────────────────────────────── */
function StepMensurations({ data, set, goalColor }) {
  const bmi = data.weight && data.height ? (+data.weight / (+data.height / 100) ** 2).toFixed(1) : null;
  const usedKatchMcArdle = data.bodyFatPct && +data.bodyFatPct > 0;

  return (
    <div>
      <StepHeader emoji="📏" title="Tes mensurations" sub="Pour un calcul de métabolisme précis." />

      <label style={lbl}>Sexe biologique</label>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[{ id: 'homme', label: '♂️ Homme' }, { id: 'femme', label: '♀️ Femme' }].map(s => (
          <button key={s.id} onClick={() => set('sex', s.id)} style={{ flex: 1, padding: 14, background: data.sex === s.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.sex === s.id ? goalColor : 'var(--border)'}`, borderRadius: 14, cursor: 'pointer', color: 'var(--text)', fontFamily: 'Syne', fontSize: 15, fontWeight: 700, transition: 'all 0.2s' }}>{s.label}</button>
        ))}
      </div>

      {[
        { key: 'age',    label: 'Âge',    placeholder: '25',  suffix: 'ans' },
        { key: 'weight', label: 'Poids',  placeholder: '75',  suffix: 'kg' },
        { key: 'height', label: 'Taille', placeholder: '178', suffix: 'cm' },
      ].map(f => (
        <div key={f.key} style={{ marginBottom: 14 }}>
          <label style={lbl}>{f.label}</label>
          <div style={{ position: 'relative' }}>
            <input className="input" type="number" placeholder={f.placeholder} value={data[f.key]} onChange={e => set(f.key, e.target.value)} style={{ paddingRight: 52, fontSize: 16, height: 52 }} />
            <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text2)', fontSize: 14, fontWeight: 600 }}>{f.suffix}</span>
          </div>
        </div>
      ))}

      {/* Body fat % - optionnel mais conseillé */}
      <div style={{ marginBottom: 14 }}>
        <label style={lbl}>
          % de graisse corporelle
          <span style={{ color: goalColor, fontSize: 11, marginLeft: 6 }}>optionnel mais recommandé</span>
        </label>
        <div style={{ position: 'relative' }}>
          <input className="input" type="number" min="3" max="60" placeholder="Ex: 18 (mesure balance ou pince)" value={data.bodyFatPct} onChange={e => set('bodyFatPct', e.target.value)} style={{ paddingRight: 28, fontSize: 16, height: 52 }} />
          <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text2)', fontSize: 14, fontWeight: 600 }}>%</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 5 }}>
          {usedKatchMcArdle
            ? '✅ Formule Katch-McArdle utilisée (plus précise, comme ta balance)'
            : 'Si tu as une balance à impédance ou une mesure récente, entre-le ici.'}
        </p>
      </div>

      {bmi && (
        <div style={{ background: `${goalColor}10`, border: `1px solid ${goalColor}30`, borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>📊</span>
          <p style={{ fontSize: 13 }}>IMC : <strong style={{ color: goalColor }}>{bmi}</strong></p>
        </div>
      )}
    </div>
  );
}

/* ─── STEP 4 : Activité ──────────────────────────────────────── */
function StepActivity({ data, set, goalColor }) {
  return (
    <div>
      <StepHeader emoji="🚶" title="Activité quotidienne" sub="Ton mode de vie hors entraînement — travail, déplacements, journée type." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ACTIVITIES.map(a => (
          <button key={a.id} onClick={() => set('activity', a.id)} style={{ background: data.activity === a.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.activity === a.id ? goalColor : 'var(--border)'}`, borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'all 0.2s' }}>
            <span style={{ fontSize: 24 }}>{a.emoji}</span>
            <div style={{ flex: 1 }}>
              <p style={{ color: 'var(--text)', fontWeight: 700, fontFamily: 'Syne', fontSize: 15 }}>{a.label}</p>
              <p style={{ color: 'var(--text2)', fontSize: 13 }}>{a.desc}</p>
            </div>
            {data.activity === a.id && <CheckDot color={goalColor} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 5 : Sport ─────────────────────────────────────────── */
function StepSport({ data, set, goalColor }) {
  const [showCustom, setShowCustom] = useState(false);
  function selectSport(id) { set('sport', id); set('customSport', ''); setShowCustom(false); }

  return (
    <div>
      <StepHeader emoji="🏅" title="Ton sport principal" sub="Choisis dans la liste ou écris le tien." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
        {PRESET_SPORTS.map(s => (
          <button key={s.id} onClick={() => selectSport(s.id)} style={{ background: data.sport === s.id && !data.customSport ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.sport === s.id && !data.customSport ? goalColor : 'var(--border)'}`, borderRadius: 12, padding: '12px 6px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 22 }}>{s.emoji}</span>
            <span style={{ color: 'var(--text)', fontSize: 11, fontFamily: 'Syne', fontWeight: 600, textAlign: 'center' }}>{s.label}</span>
          </button>
        ))}
        <button onClick={() => { setShowCustom(true); set('sport', ''); }} style={{ background: showCustom || data.customSport ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${showCustom || data.customSport ? goalColor : 'var(--border)'}`, borderRadius: 12, padding: '12px 6px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 22 }}>✏️</span>
          <span style={{ color: 'var(--text)', fontSize: 11, fontFamily: 'Syne', fontWeight: 600 }}>Autre</span>
        </button>
      </div>
      {(showCustom || data.customSport) && (
        <div style={{ animation: 'slideRight 0.2s ease' }}>
          <label style={lbl}>Précise ton sport</label>
          <input className="input" placeholder="Ex: Handball, Triathlon, Padel…" value={data.customSport} onChange={e => { set('customSport', e.target.value); set('sport', ''); }} autoFocus style={{ fontSize: 15 }} />
        </div>
      )}
    </div>
  );
}

/* ─── STEP 6 : Régime ────────────────────────────────────────── */
function StepDiet({ data, set, goalColor }) {
  return (
    <div>
      <StepHeader emoji="🥗" title="Régime alimentaire" sub="Pour adapter tes recettes et conseils." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {DIET_OPTIONS.map(d => (
          <button key={d.id} onClick={() => set('diet', d.id)} style={{ background: data.diet === d.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.diet === d.id ? goalColor : 'var(--border)'}`, borderRadius: 14, padding: '14px 10px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{d.emoji}</span>
            <span style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 600, fontSize: 13 }}>{d.label}</span>
            {data.diet === d.id && <CheckDot color={goalColor} size={16} style={{ marginLeft: 'auto' }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 7 : Habitudes ─────────────────────────────────────── */
function StepHabits({ data, set, goalColor }) {
  return (
    <div>
      <StepHeader emoji="⏰" title="Tes habitudes" sub="Pour optimiser ta planification quotidienne." />
      <SectionLabel>REPAS PAR JOUR</SectionLabel>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {MEAL_FREQ.map(m => (
          <button key={m.id} onClick={() => set('mealFreq', m.id)} style={{ flex: 1, padding: '12px 4px', background: data.mealFreq === m.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.mealFreq === m.id ? goalColor : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <span style={{ color: data.mealFreq === m.id ? goalColor : 'var(--text)', fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{m.label}</span>
            <span style={{ color: 'var(--text2)', fontSize: 10, textAlign: 'center' }}>{m.desc}</span>
          </button>
        ))}
      </div>
      <SectionLabel>SOMMEIL MOYEN</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {SLEEP_OPTIONS.map(s => (
          <button key={s.id} onClick={() => set('sleep', s.id)} style={{ padding: '12px 10px', background: data.sleep === s.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.sleep === s.id ? goalColor : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>{s.emoji}</span>
            <div style={{ textAlign: 'left' }}>
              <p style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{s.label}</p>
              <p style={{ color: 'var(--text2)', fontSize: 11 }}>{s.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 8 : Environnement ─────────────────────────────────── */
function StepEnvironment({ data, set, goalColor }) {
  return (
    <div>
      <StepHeader emoji="🏟️" title="Ton environnement" sub="Pour des plans adaptés à ta situation réelle." />
      <SectionLabel>OÙ TU T'ENTRAÎNES</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
        {EQUIPMENT.map(e => (
          <button key={e.id} onClick={() => set('equipment', e.id)} style={{ padding: '14px 10px', background: data.equipment === e.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.equipment === e.id ? goalColor : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{e.emoji}</span>
            <span style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 600, fontSize: 13 }}>{e.label}</span>
          </button>
        ))}
      </div>
      <SectionLabel>QUAND TU T'ENTRAÎNES</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {TRAIN_TIME.map(t => (
          <button key={t.id} onClick={() => set('trainTime', t.id)} style={{ padding: '14px 10px', background: data.trainTime === t.id ? `${goalColor}12` : 'var(--bg2)', border: `2px solid ${data.trainTime === t.id ? goalColor : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{t.emoji}</span>
            <div style={{ textAlign: 'left' }}>
              <p style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 600, fontSize: 13 }}>{t.label}</p>
              <p style={{ color: 'var(--text2)', fontSize: 11 }}>{t.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── STEP 9 : Résumé ────────────────────────────────────────── */
function StepSummary({ data, goalColor }) {
  const bmr = calcBMR({ sex: data.sex, weight: +data.weight, height: +data.height, age: +data.age, bodyFatPct: data.bodyFatPct ? +data.bodyFatPct : null });
  const tdee = calcTDEE(bmr, data.activity);
  const goalCals = calcGoalCals(tdee, data.goal, data.pace);
  const { protein, fat, carbs } = calcMacros(goalCals, +data.weight, data.goal);
  const usedKatch = data.bodyFatPct && +data.bodyFatPct > 0;
  const sportLabel = data.customSport || PRESET_SPORTS.find(s => s.id === data.sport)?.label || data.sport;
  const goalLabel = GOALS.find(g => g.id === data.goal)?.label || '';

  const PACE_LABELS = { doux: 'Doux', modere: 'Modéré', agressif: 'Intensif' };
  const delta = goalCals - tdee;

  return (
    <div>
      <StepHeader emoji="🎉" title="Ton profil est prêt !" sub="Voici tes objectifs calculés sur mesure." />

      {/* BMR + méthode */}
      <div style={{ background: `${goalColor}10`, border: `1.5px solid ${goalColor}40`, borderRadius: 16, padding: '16px', marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 2 }}>Métabolisme de base</p>
            <p style={{ color: goalColor, fontFamily: 'Syne', fontWeight: 800, fontSize: 28 }}>{bmr} <span style={{ fontSize: 14 }}>kcal</span></p>
          </div>
          <span style={{ background: usedKatch ? `${goalColor}22` : 'var(--bg3)', color: usedKatch ? goalColor : 'var(--text2)', fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 99, border: `1px solid ${usedKatch ? goalColor + '44' : 'var(--border)'}` }}>
            {usedKatch ? '🎯 Katch-McArdle' : 'Mifflin-St Jeor'}
          </span>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 6 }}>TDEE : {tdee} kcal/jour</p>
      </div>

      {/* Calories cibles */}
      <div style={{ background: 'var(--bg2)', border: '1.5px solid var(--border)', borderRadius: 16, padding: '16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 2 }}>Calories cibles / jour</p>
          <p style={{ color: 'var(--text)', fontFamily: 'Syne', fontWeight: 800, fontSize: 24 }}>{goalCals} kcal</p>
          <p style={{ color: delta > 0 ? 'var(--blue)' : 'var(--red)', fontSize: 12, marginTop: 2 }}>
            {delta > 0 ? '+' : ''}{delta} kcal vs TDEE · {PACE_LABELS[data.pace] || ''}
          </p>
        </div>
        <p style={{ fontSize: 32 }}>{GOALS.find(g => g.id === data.goal)?.emoji}</p>
      </div>

      {/* Macros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {[
          { label: 'Protéines', value: protein, color: 'var(--blue)', emoji: '🥩' },
          { label: 'Glucides',  value: carbs,   color: 'var(--orange)', emoji: '🍚' },
          { label: 'Lipides',   value: fat,     color: 'var(--purple)', emoji: '🥑' },
        ].map(m => (
          <div key={m.label} style={{ flex: 1, background: `${m.color}10`, border: `1.5px solid ${m.color}30`, borderRadius: 14, padding: '12px 6px', textAlign: 'center' }}>
            <p style={{ fontSize: 18, marginBottom: 4 }}>{m.emoji}</p>
            <p style={{ color: m.color, fontFamily: 'Syne', fontWeight: 800, fontSize: 18 }}>{m.value}g</p>
            <p style={{ color: 'var(--text2)', fontSize: 11, marginTop: 2 }}>{m.label}</p>
          </div>
        ))}
      </div>

      {/* Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {[
          `${data.sex === 'homme' ? '♂️' : '♀️'} ${data.age} ans · ${data.weight}kg · ${data.height}cm`,
          data.bodyFatPct ? `📊 ${data.bodyFatPct}% graisse` : null,
          `🏅 ${sportLabel}`,
          `🎯 ${goalLabel}`,
          `🥗 ${DIET_OPTIONS.find(d => d.id === data.diet)?.label || data.diet}`,
          `😴 ${SLEEP_OPTIONS.find(s => s.id === data.sleep)?.label || data.sleep}`,
        ].filter(Boolean).map(chip => (
          <span key={chip} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 99, padding: '4px 10px', fontSize: 12, color: 'var(--text2)' }}>{chip}</span>
        ))}
      </div>
    </div>
  );
}

/* ─── Helpers ─────────────────────────────────────────────────── */
function StepHeader({ emoji, title, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ fontSize: 36, marginBottom: 8 }}>{emoji}</p>
      <h2 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, lineHeight: 1.2, marginBottom: 6 }}>{title}</h2>
      <p style={{ color: 'var(--text2)', fontSize: 14 }}>{sub}</p>
    </div>
  );
}

function SectionLabel({ children }) {
  return <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 12, color: 'var(--text2)', letterSpacing: '0.8px', marginBottom: 10 }}>{children}</p>;
}

function CheckDot({ color, size = 20, style: s = {} }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...s }}>
      <span style={{ fontSize: size * 0.5, color: '#0f0f0f', fontWeight: 900 }}>✓</span>
    </div>
  );
}

const lbl = { color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'block' };
