import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-20250514';

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '20mb' }));

function jsonPrompt(systemPrompt, userPrompt) {
  return client.messages.create({
    model: MODEL,
    max_tokens: 1000,
    system: systemPrompt + '\n\nRéponds uniquement en JSON valide, sans markdown, sans texte avant ou après.',
    messages: [{ role: 'user', content: userPrompt }],
  });
}

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!match) throw new Error('No JSON found in response');
  return JSON.parse(match[0]);
}

// POST /api/analyze-photo
app.post('/api/analyze-photo', async (req, res) => {
  try {
    const { base64, mediaType = 'image/jpeg' } = req.body;
    if (!base64) return res.status(400).json({ error: 'base64 requis' });

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1000,
      system: 'Tu es un nutritionniste expert. Analyse les aliments visibles sur la photo et estime les valeurs nutritionnelles. Reconnais les marques suisses (Migros, Coop, Denner). Réponds uniquement en JSON valide sans markdown.',
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
          { type: 'text', text: 'Identifie tous les aliments, estime les portions et calcule les macros. Format: {"nom":"...","calories_total":0,"proteines":0,"glucides":0,"lipides":0,"aliments":[{"nom":"...","calories":0,"g":0,"proteines":0,"glucides":0,"lipides":0}]}' }
        ]
      }]
    });

    const data = extractJson(response.content[0].text);
    res.json(data);
  } catch (e) {
    console.error('analyze-photo error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate-recipes
app.post('/api/generate-recipes', async (req, res) => {
  try {
    const { goal, weight, caloriesLeft, sport, count = 3 } = req.body;

    const response = await jsonPrompt(
      'Tu es un chef nutritionniste spécialisé cuisine suisse saine. Tu connais les produits Migros, Coop, Denner.',
      `Génère ${count} recettes adaptées pour quelqu'un avec : objectif=${goal}, poids=${weight}kg, calories restantes aujourd'hui=${caloriesLeft}kcal, sport=${sport}. Privilégie produits suisses. Format: {"recettes":[{"nom":"...","calories":0,"proteines":0,"glucides":0,"lipides":0,"temps":0,"difficulte":"Facile|Moyen|Expert","tags":["Rapide","High-Protein"],"ingredients":["..."],"instructions":["..."]}]}`
    );

    const data = extractJson(response.content[0].text);
    res.json(data);
  } catch (e) {
    console.error('generate-recipes error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/workout-plan
app.post('/api/workout-plan', async (req, res) => {
  try {
    const { goal, sport, weight, tdee } = req.body;

    const response = await jsonPrompt(
      'Tu es un coach sportif expert en planification d\'entraînement et nutrition sportive.',
      `Génère un plan semaine pour : objectif=${goal}, sport=${sport}, poids=${weight}kg, TDEE=${tdee}kcal. Format: {"plan":[{"jour":"Lundi","type":"...","exercices":["..."],"duree":60,"intensite":"Modérée","conseil_nutrition":"..."}]}`
    );

    const data = extractJson(response.content[0].text);
    res.json(data);
  } catch (e) {
    console.error('workout-plan error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/weekly-report
app.post('/api/weekly-report', async (req, res) => {
  try {
    const { avgCalories, goalCals, avgProtein, goalProtein, sessions, goal, weight } = req.body;

    const response = await jsonPrompt(
      'Tu es un coach nutrition et sport bienveillant et motivant.',
      `Génère un bilan hebdomadaire pour : moyenne calories=${avgCalories}kcal (objectif ${goalCals}), moyenne protéines=${avgProtein}g (objectif ${goalProtein}g), séances cette semaine=${sessions}, objectif=${goal}, poids=${weight}kg. Format: {"bilan":"texte motivant 2-3 phrases","conseils":["conseil 1","conseil 2"],"score":8}`
    );

    const data = extractJson(response.content[0].text);
    res.json(data);
  } catch (e) {
    console.error('weekly-report error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/ai-alert
app.post('/api/ai-alert', async (req, res) => {
  try {
    const { caloriesLeft, goalCals, proteinLeft, goal, timeOfDay } = req.body;

    const response = await jsonPrompt(
      'Tu es un assistant nutrition concis et motivant. Réponds en 1-2 phrases max.',
      `Calories restantes=${caloriesLeft}/${goalCals}kcal, protéines restantes=${proteinLeft}g, objectif=${goal}, moment=${timeOfDay}. Génère un message d'alerte court et personnalisé. Format: {"message":"..."}`
    );

    const data = extractJson(response.content[0].text);
    res.json(data);
  } catch (e) {
    console.error('ai-alert error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`NutriFit backend running on http://localhost:${PORT}`));
