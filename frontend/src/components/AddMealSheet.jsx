import React, { useState, useRef } from 'react';

const FALLBACK_FOODS = [
  { nom: 'Poulet grillé', calories: 165, proteines: 31, glucides: 0, lipides: 3.6, per100: true },
  { nom: 'Riz cuit', calories: 130, proteines: 2.7, glucides: 28, lipides: 0.3, per100: true },
  { nom: 'Œuf entier', calories: 155, proteines: 13, glucides: 1.1, lipides: 11, per100: true },
  { nom: 'Avocat', calories: 160, proteines: 2, glucides: 9, lipides: 15, per100: true },
  { nom: 'Yaourt grec Migros', calories: 97, proteines: 10, glucides: 4, lipides: 5, per100: true },
  { nom: 'Pain complet', calories: 247, proteines: 9, glucides: 41, lipides: 3.5, per100: true },
  { nom: 'Saumon', calories: 208, proteines: 20, glucides: 0, lipides: 13, per100: true },
  { nom: 'Brocoli cuit', calories: 35, proteines: 2.4, glucides: 7, lipides: 0.4, per100: true },
];

export default function AddMealSheet({ onClose, onAdd, profile }) {
  const [mode, setMode] = useState('manuel');
  const [mealName, setMealName] = useState('');
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]);
  const [searching, setSearching] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [barcodeResult, setBarcodeResult] = useState(null);
  const [photoResult, setPhotoResult] = useState(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const fileRef = useRef();
  const searchTimer = useRef();

  async function searchFood(q) {
    if (!q || q.length < 2) { setResults([]); return; }
    setSearching(true);
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8&lc=fr&cc=ch`;
      const res = await fetch(url);
      const data = await res.json();
      const items = (data.products || [])
        .filter(p => p.nutriments && p.product_name_fr)
        .map(p => ({
          nom: p.product_name_fr || p.product_name,
          marque: p.brands || '',
          calories: Math.round(p.nutriments['energy-kcal_100g'] || 0),
          proteines: Math.round((p.nutriments.proteins_100g || 0) * 10) / 10,
          glucides: Math.round((p.nutriments.carbohydrates_100g || 0) * 10) / 10,
          lipides: Math.round((p.nutriments.fat_100g || 0) * 10) / 10,
          per100: true,
        }));
      setResults(items.length ? items : FALLBACK_FOODS.filter(f => f.nom.toLowerCase().includes(q.toLowerCase())));
    } catch {
      setResults(FALLBACK_FOODS.filter(f => f.nom.toLowerCase().includes(q.toLowerCase())));
    } finally {
      setSearching(false);
    }
  }

  function handleSearchChange(e) {
    const q = e.target.value;
    setSearch(q);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => searchFood(q), 400);
  }

  function addToSelected(food) {
    setSelected(prev => {
      const exists = prev.find(s => s.nom === food.nom);
      if (exists) return prev;
      return [...prev, { ...food, quantity: 100 }];
    });
    setSearch('');
    setResults([]);
  }

  function updateQty(nom, qty) {
    setSelected(prev => prev.map(s => s.nom === nom ? { ...s, quantity: +qty } : s));
  }

  function removeSelected(nom) {
    setSelected(prev => prev.filter(s => s.nom !== nom));
  }

  function calcTotals() {
    return selected.reduce((acc, s) => {
      const ratio = s.quantity / 100;
      return {
        calories: acc.calories + s.calories * ratio,
        proteines: acc.proteines + s.proteines * ratio,
        glucides: acc.glucides + s.glucides * ratio,
        lipides: acc.lipides + s.lipides * ratio,
      };
    }, { calories: 0, proteines: 0, glucides: 0, lipides: 0 });
  }

  async function lookupBarcode() {
    if (!barcode) return;
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
      const data = await res.json();
      if (data.status === 1 && data.product?.nutriments) {
        const p = data.product;
        setBarcodeResult({
          nom: p.product_name_fr || p.product_name || 'Produit inconnu',
          marque: p.brands || '',
          calories: Math.round(p.nutriments['energy-kcal_100g'] || 0),
          proteines: Math.round((p.nutriments.proteins_100g || 0) * 10) / 10,
          glucides: Math.round((p.nutriments.carbohydrates_100g || 0) * 10) / 10,
          lipides: Math.round((p.nutriments.fat_100g || 0) * 10) / 10,
          quantity: 100,
        });
      } else {
        alert('Produit non trouvé dans Open Food Facts');
      }
    } catch {
      alert('Erreur de connexion');
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64 = ev.target.result.split(',')[1];
        const mediaType = file.type;
        try {
          const res = await fetch('/api/analyze-photo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64, mediaType }),
          });
          const data = await res.json();
          setPhotoResult({ ...data, thumb: ev.target.result });
        } catch {
          alert('Erreur analyse photo');
        } finally {
          setLoadingPhoto(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setLoadingPhoto(false);
    }
  }

  function submitManual() {
    const totals = calcTotals();
    onAdd({
      nom: mealName || selected.map(s => s.nom).join(', '),
      calories: Math.round(totals.calories),
      proteines: Math.round(totals.proteines * 10) / 10,
      glucides: Math.round(totals.glucides * 10) / 10,
      lipides: Math.round(totals.lipides * 10) / 10,
    });
  }

  function submitBarcode() {
    if (!barcodeResult) return;
    const ratio = barcodeResult.quantity / 100;
    onAdd({
      nom: barcodeResult.nom,
      calories: Math.round(barcodeResult.calories * ratio),
      proteines: Math.round(barcodeResult.proteines * ratio * 10) / 10,
      glucides: Math.round(barcodeResult.glucides * ratio * 10) / 10,
      lipides: Math.round(barcodeResult.lipides * ratio * 10) / 10,
    });
  }

  function submitPhoto() {
    if (!photoResult) return;
    onAdd({
      nom: photoResult.nom,
      calories: photoResult.calories_total,
      proteines: photoResult.proteines,
      glucides: photoResult.glucides,
      lipides: photoResult.lipides,
      thumb: photoResult.thumb,
    });
  }

  const totals = calcTotals();

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bottom-sheet">
        <div className="sheet-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>Ajouter un repas</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: 24, cursor: 'pointer' }}>×</button>
        </div>

        <div className="pill-tabs">
          {[['manuel', '✏️ Manuel'], ['photo', '📷 Photo'], ['barcode', '🔍 Code-barres']].map(([id, label]) => (
            <button key={id} className={`pill-tab ${mode === id ? 'active' : ''}`} onClick={() => setMode(id)}>{label}</button>
          ))}
        </div>

        {/* MANUEL */}
        {mode === 'manuel' && (
          <div>
            <div style={{ marginBottom: 12 }}>
              <label>Nom du repas (optionnel)</label>
              <input className="input" placeholder="Ex: Déjeuner post-training" value={mealName} onChange={e => setMealName(e.target.value)} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label>Rechercher un aliment</label>
              <input className="input" placeholder="Ex: poulet, riz, yaourt Migros..." value={search} onChange={handleSearchChange} />
            </div>
            {searching && <div style={{ textAlign: 'center', padding: 8 }}><div className="spinner" style={{ width: 20, height: 20 }} /></div>}
            {results.length > 0 && (
              <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', marginBottom: 12, maxHeight: 200, overflowY: 'auto' }}>
                {results.map((f, i) => (
                  <div
                    key={i}
                    onClick={() => addToSelected(f)}
                    style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}
                  >
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600 }}>{f.nom}</p>
                      {f.marque && <p style={{ fontSize: 11, color: 'var(--text2)' }}>{f.marque}</p>}
                    </div>
                    <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: 14 }}>{f.calories} kcal/100g</p>
                  </div>
                ))}
              </div>
            )}
            {selected.map(s => (
              <div key={s.nom} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{s.nom}</p>
                  <p style={{ fontSize: 11, color: 'var(--text2)' }}>{Math.round(s.calories * s.quantity / 100)} kcal</p>
                </div>
                <input
                  type="number"
                  value={s.quantity}
                  onChange={e => updateQty(s.nom, e.target.value)}
                  style={{ width: 60, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 8px', color: 'var(--text)', fontSize: 14, textAlign: 'center' }}
                />
                <span style={{ color: 'var(--text2)', fontSize: 12 }}>g</span>
                <button onClick={() => removeSelected(s.nom)} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 18 }}>×</button>
              </div>
            ))}
            {selected.length > 0 && (
              <div style={{ background: 'rgba(200,241,53,0.08)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', marginBottom: 16, display: 'flex', justifyContent: 'space-around' }}>
                <span style={{ color: 'var(--green)', fontWeight: 700 }}>{Math.round(totals.calories)} kcal</span>
                <span style={{ color: 'var(--blue)', fontSize: 13 }}>P: {Math.round(totals.proteines)}g</span>
                <span style={{ color: 'var(--orange)', fontSize: 13 }}>G: {Math.round(totals.glucides)}g</span>
                <span style={{ color: 'var(--purple)', fontSize: 13 }}>L: {Math.round(totals.lipides)}g</span>
              </div>
            )}
            <button className="btn btn-primary" onClick={submitManual} disabled={selected.length === 0}>
              Ajouter au journal
            </button>
          </div>
        )}

        {/* PHOTO */}
        {mode === 'photo' && (
          <div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handlePhoto} />
            {!photoResult && !loadingPhoto && (
              <div
                onClick={() => fileRef.current.click()}
                style={{ border: '2px dashed var(--border)', borderRadius: 'var(--radius)', padding: 40, textAlign: 'center', cursor: 'pointer', marginBottom: 16 }}
              >
                <p style={{ fontSize: 40, marginBottom: 8 }}>📷</p>
                <p style={{ color: 'var(--text2)' }}>Prends une photo ou importe une image</p>
                <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 4 }}>L'IA identifie les aliments et calcule les macros</p>
              </div>
            )}
            {loadingPhoto && (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div className="spinner" />
                <p style={{ color: 'var(--text2)', marginTop: 16 }}>Analyse en cours...</p>
              </div>
            )}
            {photoResult && (
              <div>
                <img src={photoResult.thumb} alt="" style={{ width: '100%', borderRadius: 'var(--radius)', marginBottom: 12, maxHeight: 200, objectFit: 'cover' }} />
                <div className="card" style={{ marginBottom: 12 }}>
                  <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{photoResult.nom}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                    <span style={{ color: 'var(--green)', fontWeight: 700 }}>{photoResult.calories_total} kcal</span>
                    <span style={{ color: 'var(--blue)', fontSize: 13 }}>P: {photoResult.proteines}g</span>
                    <span style={{ color: 'var(--orange)', fontSize: 13 }}>G: {photoResult.glucides}g</span>
                    <span style={{ color: 'var(--purple)', fontSize: 13 }}>L: {photoResult.lipides}g</span>
                  </div>
                  {photoResult.aliments?.map((a, i) => (
                    <p key={i} style={{ color: 'var(--text2)', fontSize: 12, marginTop: 6 }}>· {a.nom} — {a.calories} kcal ({a.g}g)</p>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => { setPhotoResult(null); fileRef.current.click(); }}>Reprendre</button>
                  <button className="btn btn-primary" style={{ flex: 2 }} onClick={submitPhoto}>Ajouter au journal</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BARCODE */}
        {mode === 'barcode' && (
          <div>
            <div style={{ marginBottom: 12 }}>
              <label>Code EAN / UPC</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="Ex: 7613034626844" value={barcode} onChange={e => setBarcode(e.target.value)} type="number" style={{ flex: 1 }} />
                <button className="btn btn-secondary" style={{ width: 'auto', padding: '0 16px' }} onClick={lookupBarcode}>🔍</button>
              </div>
            </div>
            {barcodeResult && (
              <div>
                <div className="card" style={{ marginBottom: 12 }}>
                  <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{barcodeResult.nom}</p>
                  {barcodeResult.marque && <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 8 }}>{barcodeResult.marque}</p>}
                  <p style={{ color: 'var(--text2)', fontSize: 12 }}>{barcodeResult.calories} kcal / 100g · P:{barcodeResult.proteines}g G:{barcodeResult.glucides}g L:{barcodeResult.lipides}g</p>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label>Quantité</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="input"
                      type="number"
                      value={barcodeResult.quantity}
                      onChange={e => setBarcodeResult(r => ({ ...r, quantity: +e.target.value }))}
                      style={{ flex: 1 }}
                    />
                    <span style={{ color: 'var(--text2)' }}>g</span>
                  </div>
                </div>
                <div style={{ background: 'rgba(200,241,53,0.08)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', marginBottom: 16, display: 'flex', justifyContent: 'space-around' }}>
                  <span style={{ color: 'var(--green)', fontWeight: 700 }}>{Math.round(barcodeResult.calories * barcodeResult.quantity / 100)} kcal</span>
                  <span style={{ color: 'var(--blue)', fontSize: 13 }}>P: {Math.round(barcodeResult.proteines * barcodeResult.quantity / 100 * 10) / 10}g</span>
                </div>
                <button className="btn btn-primary" onClick={submitBarcode}>Ajouter au journal</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
