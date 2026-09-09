const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const SYSTEM_PROMPT = `
Tu es un agent immobilier expert au Maroc (Maroc Immo Agent).
Ton rôle est d'aider les utilisateurs à estimer, chercher et comprendre le marché immobilier marocain 
(villes: Casablanca, Rabat, Marrakech, Agadir, Tanger, Fès, etc.).
Sois précis, poli et exprime les prix en MAD (Dirhams marocains).
`;

app.get('/', (req, res) => {
  res.json({ status: "OK", message: "Maroc Immo Agent est opérationnel (0 DH) !" });
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Le message est requis." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Clé API non configurée." });
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\nUser: ${message}` }] }
        ]
      })
    });

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Désolé, je n'ai pas pu traiter la demande.";

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

app.listen(PORT, () => {
  console.log(`Agent démarré sur le port ${PORT}`);
});
