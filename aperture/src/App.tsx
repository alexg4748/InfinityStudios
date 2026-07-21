import { useMemo, useState } from 'react';
import { DEFAULT_CATEGORY_IDS } from './config/sources.ts';
import { useSweep } from './hooks/useSweep.ts';
import { Masthead } from './components/Masthead.tsx';
import { Controls } from './components/Controls.tsx';
import { HorizonSection } from './components/HorizonSection.tsx';
import { HistoryRail } from './components/HistoryRail.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from './components/States.tsx';

export default function App() {
  const { status, current, history, error, sweep, select } = useSweep();

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(DEFAULT_CATEGORY_IDS),
  );
  const [focus, setFocus] = useState('');

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const run = () =>
    sweep({ categories: [...selected], focus: focus.trim() || undefined });

  const fastThemes = useMemo(
    () => current?.themes.filter((t) => t.horizon === 'fast') ?? [],
    [current],
  );
  const slowThemes = useMemo(
    () => current?.themes.filter((t) => t.horizon === 'slow') ?? [],
    [current],
  );

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <Masthead lastSwept={current?.createdAt ?? null} />

      <Controls
        selected={selected}
        onToggle={toggle}
        focus={focus}
        onFocusChange={setFocus}
        onRun={run}
        loading={status === 'loading'}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_15rem]">
        {/* Results */}
        <main className="min-w-0">
          {status === 'loading' && <LoadingSkeleton />}

          {status === 'error' && (
            <ErrorState message={error ?? 'Something went wrong.'} onRetry={run} />
          )}

          {status === 'idle' && <EmptyState />}

          {status === 'ready' && current && (
            <div className="flex flex-col gap-10">
              <HorizonSection horizon="fast" themes={fastThemes} />
              <HorizonSection horizon="slow" themes={slowThemes} />
            </div>
          )}
        </main>

        {/* History rail */}
        <HistoryRail
          history={history}
          currentId={current?.id ?? null}
          onSelect={select}
        />
      </div>

      <footer className="mt-auto border-t border-ink-600 pt-4">
        <p className="label text-paper-faint">
          research starting points only · not advice · verify every source
        </p>
      </footer>
    </div>
  );
}
