# BYJ Academic Mail Assistant

**Kozminski University • Student Communication Tool**

Turn a casual note (Polish or English) into a formal, etiquette-correct email to Kozminski University faculty or the Dean's Office (Dziekanat).

- **Frontend:** Vite + React + TypeScript + Tailwind CSS (mobile-first)
- **Backend:** Cloudflare Pages Function `functions/api/generate.ts` → Groq `llama-3.3-70b-versatile`
- **Docs for grading:** see [`DOCS_SUMMARY.md`](./DOCS_SUMMARY.md) (system prompt, few-shot examples, architecture, jailbreak test cases)

## Development

```bash
npm install
npm run build          # type-check + production build
cp .dev.vars.example .dev.vars   # then add your GROQ_API_KEY
npm run pages:dev      # full stack (static + /api) on http://localhost:8788
```

## Deploy to Cloudflare Pages

Build command `npm run build`, output directory `dist`, and add the secret `GROQ_API_KEY` under **Settings → Variables and Secrets**.
