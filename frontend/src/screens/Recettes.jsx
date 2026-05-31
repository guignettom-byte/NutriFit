import React, { useState } from 'react';

const TAG_COLORS = {
  Rapide: 'var(--green)', 'High-Protein': 'var(--blue)', 'Low-Carb': 'var(--orange)',
  Végétarien: 'var(--purple)', Équilibré: 'var(--text2)', 'Post-Training': 'var(--red)',
};

function RecipeCard({ recipe }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{recipe.nom}</p>
          <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 2 }}>⏱ {recipe.temps} min · {recipe.difficulte}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: 'var(--green)', fontFamily: 'Syne', fontWeight: 700 }}>{recipe.calories} kcal</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {(recipe.tags || []).map(tag => (
          <span key={tag} className="badge" style={{ background: `${TAG_COLORS[tag] || 'var(--bg3)'}22`, color: TAG_COLORS[tag] || 'var(--text2)', border: `1px solid ${TAG_COLORS[tag] || 'var(--border)'}44` }}>
            {tag}
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
        <span style={{ color: 'var(--blue)', fontSize: 12 }}>P: {recipe.proteines}g</span>
        <span style={{ color: 'var(--orange)', fontSize: 12 }}>G: {recipe.glucides}g</span>
        <span style={{ color: 'var(--purple)', fontSize: 12 }}>L: {recipe.lipides}g</span>
      </div>

      <button onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', color: 'var(--green)', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: 0 }}>
        {open ? '▲ Masquer' : '▼ Voir la recette'}
      </button>

      {open && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 6 }}>INGRÉDIENTS</p>
          {(recipe.ingredients || []).map((ing, i) => (
            <p key={i} style={{ fontSize: 13, color: 'var(--text)', marginBottom: 3 }}>• {ing}</p>
          ))}
          <p style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700, color: 'var(--text2)', margin: '12px 0 6px' }}>PRÉPARATION</p>
          {(recipe.instructions || []).map((step, i) => (
            <p key={i} style={{ fontSize: 13, color: 'var(--text)', marginBottom: 6 }}>{i + 1}. {step}</p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Recettes({ profile, todayTotals }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [weekPlan, setWeekPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  const caloriesLeft = Math.max(profile.goalCals - todayTotals.calories, 0);

  async function generateRecipes() {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: profile.goal, weight: profile.weight, caloriesLeft, sport: profile.sport, count: 3 }),
      });
      const data = await res.json();
      setRecipes(data.recettes || []);
    } catch {
      alert('Erreur génération recettes');
    } finally {
      setLoading(false);
    }
  }

  async function generateWeekPlan() {
    setLoadingPlan(true);
    try {
      const res = await fetch('/api/generate-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: profile.goal, weight: profile.weight, caloriesLeft: profile.goalCals, sport: profile.sport, count: 21 }),
      });
      const data = await res.json();
      setWeekPlan(data.recettes || []);
    } catch {
      alert('Erreur génération plan semaine');
    } finally {
      setLoadingPlan(false);
    }
  }

  const RECOMMENDED = {
    masse: ['🍗 Poulet Migros', '🥛 Quark Migros', '🍚 Riz', '🥚 Œufs Coop', '🥜 Beurre de cacahuète'],
    seche: ['🐟 Thon Migros', '🥦 Brocoli', '🍓 Fruits rouges Coop', '🥗 Salade', '🧀 Fromage blanc 0%'],
    maintien: ['🍞 Pain complet', '🥑 Avocat', '🫘 Légumineuses', '🥛 Yaourt grec', '🍌 Banane'],
    sante: ['🫐 Myrtilles bio', '🥬 Épinards', '🐟 Saumon', '🥜 Noix', '🌾 Flocons avoine'],
  };

  const recommended = RECOMMENDED[profile.goal] || RECOMMENDED.maintien;

  return (
    <div className="screen">
      <div className="screen-content fade-enter">
        <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, paddingTop: 24, marginBottom: 4 }}>Recettes 👨‍🍳</h1>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 20 }}>Personnalisées selon ton objectif · {caloriesLeft} kcal restantes</p>

        {/* Recommended foods */}
        <div className="card" style={{ marginBottom: 16 }}>
          <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Aliments recommandés pour toi</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {recommended.map(f => (
              <span key={f} className="badge" style={{ background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)', fontSize: 12 }}>{f}</span>
            ))}
          </div>
        </div>

        <button className="btn btn-primary" onClick={generateRecipes} disabled={loading} style={{ marginBottom: 10 }}>
          {loading ? 'Génération en cours...' : '✨ Générer 3 recettes IA'}
        </button>

        <button className="btn btn-secondary" onClick={generateWeekPlan} disabled={loadingPlan} style={{ marginBottom: 20 }}>
          {loadingPlan ? 'Génération plan...' : '📅 Plan repas semaine IA'}
        </button>

        {loading && (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <div className="spinner" />
            <p style={{ color: 'var(--text2)', marginTop: 12 }}>L'IA prépare tes recettes...</p>
          </div>
        )}

        {recipes.length > 0 && (
          <>
            <h2 className="section-title">Recettes suggérées</h2>
            {recipes.map((r, i) => <RecipeCard key={i} recipe={r} />)}
          </>
        )}

        {weekPlan && (
          <>
            <h2 className="section-title">Plan semaine</h2>
            {weekPlan.map((r, i) => (
              <div key={i} className="card" style={{ padding: '10px 14px' }}>
                <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{r.nom}</p>
                <p style={{ color: 'var(--text2)', fontSize: 12 }}>{r.calories} kcal · P:{r.proteines}g</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
