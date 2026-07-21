import { Router } from 'express';
import type { SweepRequest } from '../shared/types.ts';
import { SOURCE_DOMAINS } from '../shared/sources.ts';
import { executeAndStore } from './sweep.ts';
import { getSweeps } from './db.ts';
import { SweepParseError } from './parse.ts';

const VALID_CATEGORY_IDS = new Set(SOURCE_DOMAINS.map((d) => d.id));

export const api = Router();

// POST /api/sweep — run a new sweep and store it.
api.post('/sweep', async (req, res) => {
  const body = req.body as Partial<SweepRequest> | undefined;

  const categories = Array.isArray(body?.categories)
    ? body!.categories.filter((c) => typeof c === 'string' && VALID_CATEGORY_IDS.has(c))
    : [];

  if (categories.length === 0) {
    return res.status(400).json({ error: 'Select at least one source domain to sweep.' });
  }

  const focus =
    typeof body?.focus === 'string' && body.focus.trim() ? body.focus.trim() : undefined;

  try {
    const sweep = await executeAndStore({ categories, focus });
    return res.json(sweep);
  } catch (err) {
    if (err instanceof SweepParseError) {
      // Model output was malformed — surface a clean, in-voice message.
      return res.status(502).json({ error: err.message });
    }
    const message = err instanceof Error ? err.message : 'Unknown error.';
    console.error('[sweep] failed:', message);
    return res.status(500).json({ error: `Sweep failed: ${message}` });
  }
});

// GET /api/sweeps — recent stored sweeps for history.
api.get('/sweeps', (_req, res) => {
  try {
    return res.json(getSweeps(20));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    return res.status(500).json({ error: message });
  }
});
