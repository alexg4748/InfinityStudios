import 'dotenv/config';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
import { api } from './routes.ts';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 8787);

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', api);

// In production, serve the built client from dist/. In dev, Vite serves the
// client on 5173 and proxies /api here, so this block is skipped.
if (process.env.NODE_ENV === 'production') {
  const dist = join(here, '..', 'dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(join(dist, 'index.html')));
  }
}

app.listen(PORT, () => {
  console.log(`[aperture] server on http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('[aperture] ANTHROPIC_API_KEY is not set — sweeps will fail until it is.');
  }
});
