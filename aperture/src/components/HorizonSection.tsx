import type { Horizon, Theme } from '../../shared/types.ts';
import { ThemeCard } from './ThemeCard.tsx';

interface HorizonSectionProps {
  horizon: Horizon;
  themes: Theme[];
}

const META: Record<Horizon, { title: string; blurb: string; dot: string; accent: string }> = {
  fast: {
    title: 'Live',
    blurb: 'news moving now — concrete data from ~the last 72 hours',
    dot: 'bg-fast',
    accent: 'text-fast',
  },
  slow: {
    title: 'Structural',
    blurb: 'shifts building over weeks — research, results, gradual drifts',
    dot: 'bg-slow',
    accent: 'text-slow',
  },
};

/**
 * A labelled horizon band. Fast and slow are kept visually separate on purpose,
 * so fast items never bury slow ones.
 */
export function HorizonSection({ horizon, themes }: HorizonSectionProps) {
  const meta = META[horizon];

  return (
    <section aria-labelledby={`horizon-${horizon}`}>
      <div className="mb-4 flex items-baseline gap-3 border-b border-ink-600 pb-2">
        <span aria-hidden className={`h-2 w-2 rounded-full ${meta.dot}`} />
        <h2 id={`horizon-${horizon}`} className={`label text-sm ${meta.accent}`}>
          {meta.title}
        </h2>
        <span className="label hidden text-paper-faint sm:inline">{meta.blurb}</span>
        <span className="label ml-auto tabular-nums text-paper-faint">
          {themes.length.toString().padStart(2, '0')}
        </span>
      </div>

      {themes.length === 0 ? (
        <p className="rounded-sm border border-dashed border-ink-600 px-4 py-6 font-mono text-xs text-paper-faint">
          no {horizon === 'fast' ? 'live' : 'structural'} signals in this sweep.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {themes.map((theme, i) => (
            <ThemeCard key={theme.id} theme={theme} index={i + 1} />
          ))}
        </div>
      )}
    </section>
  );
}
