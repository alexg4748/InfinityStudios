import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Sweep, Theme } from '../shared/types.ts';

// SQLite persistence. Sweeps survive restarts. Two tables:
//   sweeps  — one row per sweep run (the canonical record)
//   themes  — one row per theme, denormalised for querying by theme/time
//
// The themes table exists to serve later phases: "already-seen" memory will
// diff new themes against recent ones, and novelty scoring needs sweeps
// queryable by theme and time. Keeping it queryable now is the clean hook.

const here = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.APERTURE_DB ?? join(here, '..', 'aperture.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS sweeps (
    id          TEXT PRIMARY KEY,
    created_at  TEXT NOT NULL,
    categories  TEXT NOT NULL,   -- JSON array of category ids
    focus       TEXT,            -- nullable focus string
    themes      TEXT NOT NULL    -- JSON array of Theme (canonical copy)
  );

  CREATE TABLE IF NOT EXISTS themes (
    row_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    sweep_id    TEXT NOT NULL REFERENCES sweeps(id) ON DELETE CASCADE,
    theme_index INTEGER NOT NULL,
    title       TEXT NOT NULL,
    horizon     TEXT NOT NULL,
    categories  TEXT NOT NULL,   -- JSON array
    synthesis   TEXT NOT NULL,
    angle       TEXT NOT NULL,
    sources     TEXT NOT NULL,   -- JSON array
    created_at  TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_themes_sweep   ON themes(sweep_id);
  CREATE INDEX IF NOT EXISTS idx_themes_horizon ON themes(horizon);
  CREATE INDEX IF NOT EXISTS idx_themes_created ON themes(created_at);
`);

const insertSweepStmt = db.prepare(
  `INSERT INTO sweeps (id, created_at, categories, focus, themes)
   VALUES (@id, @createdAt, @categories, @focus, @themes)`,
);

const insertThemeStmt = db.prepare(
  `INSERT INTO themes
     (sweep_id, theme_index, title, horizon, categories, synthesis, angle, sources, created_at)
   VALUES
     (@sweepId, @themeIndex, @title, @horizon, @categories, @synthesis, @angle, @sources, @createdAt)`,
);

const listSweepsStmt = db.prepare(
  `SELECT id, created_at, categories, focus, themes
   FROM sweeps
   ORDER BY created_at DESC
   LIMIT ?`,
);

/** Persist a completed sweep (canonical row + one row per theme). */
export function insertSweep(input: {
  categories: string[];
  focus: string | null;
  themes: Theme[];
}): Sweep {
  const sweep: Sweep = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    categories: input.categories,
    focus: input.focus,
    themes: input.themes,
  };

  const write = db.transaction(() => {
    insertSweepStmt.run({
      id: sweep.id,
      createdAt: sweep.createdAt,
      categories: JSON.stringify(sweep.categories),
      focus: sweep.focus,
      themes: JSON.stringify(sweep.themes),
    });
    for (const [i, theme] of sweep.themes.entries()) {
      insertThemeStmt.run({
        sweepId: sweep.id,
        themeIndex: i,
        title: theme.title,
        horizon: theme.horizon,
        categories: JSON.stringify(theme.categories),
        synthesis: theme.synthesis,
        angle: theme.angle,
        sources: JSON.stringify(theme.sources),
        createdAt: sweep.createdAt,
      });
    }
  });
  write();

  return sweep;
}

interface SweepRow {
  id: string;
  created_at: string;
  categories: string;
  focus: string | null;
  themes: string;
}

/** Recent sweeps, newest first. */
export function getSweeps(limit = 20): Sweep[] {
  const rows = listSweepsStmt.all(limit) as SweepRow[];
  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    categories: JSON.parse(row.categories) as string[],
    focus: row.focus,
    themes: JSON.parse(row.themes) as Theme[],
  }));
}

export default db;
