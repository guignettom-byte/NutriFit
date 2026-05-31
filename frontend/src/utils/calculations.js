/**
 * Calcule le BMR avec la meilleure formule disponible :
 * - Katch-McArdle si bodyFatPct fourni (la plus précise, utilisée par les balances pro)
 * - Mifflin-St Jeor sinon
 */
export function calcBMR({ sex, weight, height, age, bodyFatPct }) {
  if (bodyFatPct && bodyFatPct > 0 && bodyFatPct < 100) {
    // Katch-McArdle : BMR = 370 + 21.6 × masse maigre (kg)
    const leanMass = weight * (1 - bodyFatPct / 100);
    return Math.round(370 + 21.6 * leanMass);
  }
  // Mifflin-St Jeor
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(sex === 'homme' ? base + 5 : base - 161);
}

const ACTIVITY_FACTORS = {
  sedentaire: 1.2,
  leger: 1.375,
  modere: 1.55,
  actif: 1.725,
};

export function calcTDEE(bmr, activity) {
  return Math.round(bmr * (ACTIVITY_FACTORS[activity] || 1.375));
}

/**
 * pace pour sèche/masse :
 *   'doux'     → ±200 kcal (~0.2 kg/sem)
 *   'modere'   → ±400 kcal (~0.4 kg/sem)
 *   'agressif' → ±600 kcal (~0.6 kg/sem)
 */
export function calcGoalCals(tdee, goal, pace = 'modere') {
  const deltas = { doux: 200, modere: 400, agressif: 600 };
  const delta = deltas[pace] || 400;
  if (goal === 'masse') return tdee + delta;
  if (goal === 'seche') return tdee - delta;
  return tdee;
}

export function calcMacros(goalCals, weight, goal) {
  const proteinPer = { masse: 2.2, seche: 2.4, maintien: 2.0, sante: 1.8 };
  const protein = Math.round(weight * (proteinPer[goal] || 2.0));
  const fat = Math.round((goalCals * 0.25) / 9);
  const carbs = Math.round((goalCals - protein * 4 - fat * 9) / 4);
  return { protein, fat, carbs };
}

const MET = {
  musculation: { faible: 3, moderee: 4, haute: 5.5 },
  cardio: { faible: 5, moderee: 8, haute: 12 },
  crossfit: { faible: 5, moderee: 7, haute: 10 },
  course: { faible: 5, moderee: 8, haute: 12 },
  velo: { faible: 4, moderee: 7, haute: 10 },
  natation: { faible: 5, moderee: 7, haute: 10 },
  autre: { faible: 3, moderee: 5, haute: 7 },
};

export function calcCaloriesBurned(type, intensity, durationMin, weightKg) {
  const met = MET[type]?.[intensity] || 4;
  return Math.round(met * weightKg * (durationMin / 60));
}

export function calcDayScore(consumed, goal, proteinConsumed, proteinGoal) {
  const calRatio = Math.min(consumed / goal, 1);
  const calScore = calRatio >= 0.85 && calRatio <= 1.1 ? 5 : calRatio >= 0.7 ? 3 : 1;
  const protRatio = proteinConsumed / proteinGoal;
  const protScore = protRatio >= 0.9 ? 5 : protRatio >= 0.7 ? 3 : 1;
  return Math.round(((calScore + protScore) / 10) * 10);
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'matin';
  if (h < 18) return 'après-midi';
  return 'soir';
}
