import { useCallback, useEffect, useState } from 'react';
import type { Sweep, SweepRequest } from '../../shared/types.ts';
import { fetchSweeps, runSweep } from '../api.ts';

export type SweepStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface UseSweep {
  status: SweepStatus;
  /** The sweep currently on screen (latest run or a selected history entry). */
  current: Sweep | null;
  /** Recent stored sweeps, newest first. */
  history: Sweep[];
  error: string | null;
  sweep: (request: SweepRequest) => Promise<void>;
  select: (sweep: Sweep) => void;
}

/**
 * Owns sweep state: run a sweep, hold the current result, keep history in sync.
 * History is loaded once on mount and prepended to on each new sweep.
 */
export function useSweep(): UseSweep {
  const [status, setStatus] = useState<SweepStatus>('idle');
  const [current, setCurrent] = useState<Sweep | null>(null);
  const [history, setHistory] = useState<Sweep[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSweeps()
      .then((sweeps) => {
        setHistory(sweeps);
        if (sweeps.length > 0) {
          setCurrent(sweeps[0]);
          setStatus('ready');
        }
      })
      .catch(() => {
        /* history is best-effort; a failure here shouldn't block sweeping */
      });
  }, []);

  const sweep = useCallback(async (request: SweepRequest) => {
    setStatus('loading');
    setError(null);
    try {
      const result = await runSweep(request);
      setCurrent(result);
      setHistory((prev) => [result, ...prev]);
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sweep failed.');
      setStatus('error');
    }
  }, []);

  const select = useCallback((sweep: Sweep) => {
    setCurrent(sweep);
    setStatus('ready');
    setError(null);
  }, []);

  return { status, current, history, error, sweep, select };
}
