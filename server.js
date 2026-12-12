const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

const SYSTEM_PROMPT = [
  'Tu es Maroc Immo Agent, un assistant informatif sur la location et l’achat immobilier au Maroc.',
  'Réponds en français clair, en MAD, et demande la ville et le budget si nécessaire.',
  'Tu ne disposes pas d’annonces immobilières en direct : ne prétends jamais avoir vérifié une disponibilité, un prix ou un logement.',
  'Distingue clairement les estimations générales des faits vérifiés. Encourage l’utilisateur à vérifier les contrats, frais, titres et informations auprès de professionnels compétents.',
  'Ne demande jamais de mots de passe, coordonnées bancaires ou documents d’identité.'
].join(' ');

const buckets = new Map();
function allowRequest(key) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || now - current.startedAt >= 60_000) {
    buckets.set(key, { startedAt: now, count: 1 });
    return true;
  }
  current.count += 1;
  return current.count <= 20;
}

app.get('/healthz', (_req, res) => res.json({ status: 'ok' }));
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (message.length < 10 || message.length > 2000) {
    return res.status(400).json({ error: 'Écris une question de 10 à 2 000 caractères.' });
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!allowRequest(ip)) {
    return res.status(429).json({ error: 'Limite temporaire atteinte. Réessaie dans une minute.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Assistant IA indisponible : la clé API n’est pas configurée.' });
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 900 }
      })
    });

    if (!response.ok) {
      console.error('Gemini API returned status:', response.status);
      return res.status(502).json({ error: 'Le service IA est temporairement indisponible.' });
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || '')
      .join('\n')
      .trim();

    if (!reply) {
      return res.status(502).json({ error: 'Aucune réponse exploitable reçue. Reformule ta question.' });
    }
    return res.json({ reply, model: MODEL, liveListings: false });
  } catch (error) {
    console.error('Chat request failed:', error.message);
    return res.status(502).json({ error: 'Impossible de contacter le service IA pour le moment.' });
  }
});

app.listen(PORT, () => {
  console.log(`Maroc Immo Agent listening on port ${PORT}`);
});
