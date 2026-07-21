import { useState } from 'react';
import { SOURCE_DOMAINS } from '../config/sources.ts';

interface ControlsProps {
  selected: Set<string>;
  onToggle: (id: string) => void;
  focus: string;
  onFocusChange: (value: string) => void;
  onRun: () => void;
  loading: boolean;
}

export function Controls({
  selected,
  onToggle,
  focus,
  onFocusChange,
  onRun,
  loading,
}: ControlsProps) {
  const [focusOpen, setFocusOpen] = useState(false);
  const canRun = selected.size > 0 && !loading;

  return (
    <section className="flex flex-col gap-4" aria-label="Sweep controls">
      {/* Category chips — default all on. */}
      <div>
        <p className="label mb-2">source domains</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Source domains">
          {SOURCE_DOMAINS.map((domain) => {
            const on = selected.has(domain.id);
            return (
              <button
                key={domain.id}
                type="button"
                aria-pressed={on}
                title={domain.hint}
                onClick={() => onToggle(domain.id)}
                className={[
                  'label rounded-sm border px-3 py-1.5 transition-colors',
                  on
                    ? 'border-paper/40 bg-paper/10 text-paper'
                    : 'border-ink-600 text-paper-faint hover:border-ink-600/80 hover:text-paper-dim',
                ].join(' ')}
              >
                {domain.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {/* Optional focus. */}
        <div className="flex-1">
          {focusOpen || focus ? (
            <label className="block">
              <span className="label mb-1.5 block">focus — optional</span>
              <input
                type="text"
                value={focus}
                onChange={(e) => onFocusChange(e.target.value)}
                placeholder="e.g. JGB volatility, dollar funding stress…"
                className="w-full rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 font-mono text-sm text-paper placeholder:text-paper-faint focus:border-paper/40"
              />
            </label>
          ) : (
            <button
              type="button"
              onClick={() => setFocusOpen(true)}
              className="label text-paper-faint underline decoration-dotted underline-offset-4 hover:text-paper-dim"
            >
              + add a focus
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onRun}
          disabled={!canRun}
          className={[
            'label rounded-sm px-6 py-3 font-500 transition-colors',
            canRun
              ? 'bg-paper text-ink hover:bg-paper/90'
              : 'cursor-not-allowed bg-ink-700 text-paper-faint',
          ].join(' ')}
        >
          {loading ? 'sweeping…' : 'Run sweep'}
        </button>
      </div>
    </section>
  );
}
