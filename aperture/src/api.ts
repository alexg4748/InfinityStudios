import type { ApiError, Sweep, SweepRequest } from '../shared/types.ts';

// Fetch wrappers. The browser only ever talks to our own /api — never to
// Anthropic directly.

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ApiError;
    if (body?.error) return body.error;
  } catch {
    /* fall through */
  }
  return `Request failed (${res.status}).`;
}

/** Run a sweep. Long-running — the server is doing live web search. */
export async function runSweep(request: SweepRequest): Promise<Sweep> {
  const res = await fetch('/api/sweep', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as Sweep;
}

/** Recent stored sweeps, newest first. */
export async function fetchSweeps(): Promise<Sweep[]> {
  const res = await fetch('/api/sweeps');
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as Sweep[];
}
