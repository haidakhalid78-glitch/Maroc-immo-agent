# Maroc Immo Agent

A small French-language AI assistant for preparing a property search in Morocco.

## Current features

- Express API with `/healthz` and `/api/chat`.
- Browser chat interface served from `index.html`.
- Gemini API integration using a server-side `GEMINI_API_KEY` environment variable.
- Input length validation, JSON body limit, and a basic per-IP request limit.
- Clear disclosure that it does not access live property listings.

## Run locally

Requires Node.js 20+.

```bash
npm install
GEMINI_API_KEY=your_key_here npm start
```

Open `http://localhost:3000`. Without a valid API key, the app displays a configuration error and does not pretend to provide AI answers.

## Deploy

Use a Node.js web-service host that supports environment variables. Configure:
- Build command: `npm install`
- Start command: `npm start`
- Secret: `GEMINI_API_KEY`

Do not put the key in the repository or in browser JavaScript. Confirm the provider's current free-tier limits before deployment; API usage may incur charges depending on the account and quota.

## Important limitations

- No live listings, scraping, booking, property verification, or availability checks.
- No user accounts or database.
- Answers are informational and can be inaccurate. Users must verify listings, prices, legal documents, and contracts with the relevant parties and qualified professionals.
- The in-memory rate limit resets when the server restarts and is not a substitute for production abuse prevention.

## Monetization path

A realistic first offer is a manual **property-search preparation dossier**: shortlist criteria, budget worksheet, viewing checklist, and message templates for landlords/agencies. Do not sell guaranteed listings or claim the assistant has verified properties. A payment checkout and customer contact channel still need to be configured.

No payment link or revenue is currently configured.
