import type { Sweep } from '../../shared/types.ts';

interface HistoryRailProps {
  history: Sweep[];
  currentId: string | null;
  onSelect: (sweep: Sweep) => void;
}

function shortTime(iso: string): string {
  return new Date(iso)
    .toLocaleString(undefined, {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(',', '');
}

/** Persisted history — click to re-open a past sweep. */
export function HistoryRail({ history, currentId, onSelect }: HistoryRailProps) {
  if (history.length === 0) return null;

  return (
    <aside aria-label="Sweep history">
      <p className="label mb-3 border-b border-ink-600 pb-2">history</p>
      <ol className="flex flex-col gap-1">
        {history.map((sweep) => {
          const active = sweep.id === currentId;
          const fast = sweep.themes.filter((t) => t.horizon === 'fast').length;
          const slow = sweep.themes.filter((t) => t.horizon === 'slow').length;
          return (
            <li key={sweep.id}>
              <button
                type="button"
                onClick={() => onSelect(sweep)}
                aria-current={active ? 'true' : undefined}
                className={[
                  'w-full rounded-sm border px-3 py-2 text-left transition-colors',
                  active
                    ? 'border-paper/30 bg-paper/5'
                    : 'border-transparent hover:border-ink-600 hover:bg-ink-800/60',
                ].join(' ')}
              >
                <span className="label block text-paper-dim">{shortTime(sweep.createdAt)}</span>
                <span className="mt-1 flex items-center gap-2 font-mono text-[0.7rem] text-paper-faint">
                  <span className="text-fast">{fast} live</span>
                  <span aria-hidden>·</span>
                  <span className="text-slow">{slow} struct</span>
                </span>
                {sweep.focus && (
                  <span className="mt-1 block truncate font-serif text-xs italic text-paper-dim">
                    {sweep.focus}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
