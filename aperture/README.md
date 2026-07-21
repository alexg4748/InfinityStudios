# Aperture

A local, macro-discretionary **discovery** tool for a markets-treasury practitioner
(funding, rates, FX, central-bank reserves). On demand, it runs a **sweep**: an LLM
with web search surveys what's happening across selected source domains, clusters
findings into themes, and presents them as **research starting points**.

It is **not a filter** and **not an advice engine**. The edge stays with you — Aperture
surfaces threads worth pulling; the analysis is yours. Every item is a starting point (a
question or open hypothesis), never a conclusion or a trade recommendation. Fast
(news moving now) and slow (structural, building over weeks) signals are kept visually
separate so fast items never bury slow ones.

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind
- **Backend:** minimal Express server whose one job is to proxy the Anthropic API so
  the API key stays server-side (`ANTHROPIC_API_KEY` in `.env`). The key is **never**
  exposed to the browser.
- **Persistence:** SQLite (`better-sqlite3`). Sweeps survive restarts and are stored
  queryable by theme and time.
- **Model:** `claude-sonnet-5` with the server-side `web_search` tool.

## Setup

```bash
cd aperture
npm install
cp .env.example .env      # then paste your key into ANTHROPIC_API_KEY
npm run dev
```

`npm run dev` starts the Express API (:8787) and the Vite dev server (:5173) together;
Vite proxies `/api` to the backend. Open http://localhost:5173.

Production: `npm run build && npm start` (Express serves the built client and the API on
one port).

## Architecture

```
Browser ──POST /api/sweep {categories, focus?}──▶ Express
                                                    │
                        server/sweep.ts (HTTP-independent pipeline)
                          ├─ prompt.ts    build sweep prompt + system principles
                          ├─ anthropic.ts /v1/messages + web_search  (key server-side)
                          ├─ parse.ts     strip fences → slice {…} → JSON.parse → validate
                          ├─ rank.ts      swappable scoring step (pass-through in v1)
                          └─ db.ts        persist (sweeps + per-theme rows)
                                                    │
Browser ◀──────────── validated, horizon-split Sweep ─────────────┘

GET /api/sweeps ──▶ recent stored sweeps (history)
```

The sweep prompt and the parsing are deliberately defensive: fences are stripped, the
outermost JSON object is sliced out, `JSON.parse`d, and validated against the `Theme`
type before anything is stored or shown. A clean, in-voice error is surfaced on failure.

## Source domains

Toggleable chips, all on by default:
**Economic data · Central bank research · Science · Meteorology · Business · Geopolitics.**
The list is a single config array — `shared/sources.ts` — so it is trivial to extend.

## v1 scope

On-demand sweeps, clustered + horizon-split display, persisted history. No auth, no
scheduling, no user accounts.

## Built to extend (hooks left in place, not implemented)

1. **"Already-seen" memory** — sweeps persist with a per-theme table indexed by
   horizon and time (`server/db.ts`), so a later phase can diff new themes against
   recent ones to suppress or flag repeats.
2. **Standing map** — the scoring/ranking step is a separate, swappable module
   (`server/rank.ts`). A future user-editable store of tracked themes (each with a
   stance and "what would change my mind" falsifiers) plugs in there to score by
   novelty and flag disconfirming evidence, without touching the pipeline.
3. **Scheduling** — the sweep logic is callable independent of HTTP
   (`runSweep` / `executeAndStore` in `server/sweep.ts`), so a future cron can run a
   sweep on a timer by calling the same function the route does.

## File tree

```
aperture/
├── server/
│   ├── index.ts      Express app (mounts /api, serves dist in prod)
│   ├── routes.ts     POST /api/sweep, GET /api/sweeps
│   ├── sweep.ts      HTTP-independent sweep pipeline
│   ├── prompt.ts     sweep prompt + system principles
│   ├── anthropic.ts  Anthropic client (key server-side, web_search, pause_turn resume)
│   ├── parse.ts      defensive JSON extraction + shape validation
│   ├── rank.ts       swappable ranking module (phase-2 hook)
│   └── db.ts         SQLite persistence (queryable by theme/time)
├── shared/
│   ├── types.ts      Theme / Sweep / SweepRequest — shared client+server
│   └── sources.ts    SOURCE_DOMAINS config array
└── src/
    ├── App.tsx, main.tsx, index.css
    ├── api.ts, hooks/useSweep.ts
    ├── config/sources.ts
    └── components/    Masthead, Controls, HorizonSection, ThemeCard, HistoryRail, States
```
