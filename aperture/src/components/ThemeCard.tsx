import type { Theme } from '../../shared/types.ts';
import { labelForCategory } from '../config/sources.ts';

interface ThemeCardProps {
  theme: Theme;
  /** Display index within its section (1-based). */
  index: number;
}

export function ThemeCard({ theme, index }: ThemeCardProps) {
  const fast = theme.horizon === 'fast';
  const accent = fast ? 'text-fast' : 'text-slow';
  const accentBorder = fast ? 'border-fast/60' : 'border-slow/60';
  const accentRule = fast ? 'bg-fast' : 'bg-slow';

  return (
    <article className="group relative rounded-sm border border-ink-600 bg-ink-800/60 p-5 transition-colors hover:border-ink-600/80">
      <div className="flex items-start gap-4">
        {/* Index */}
        <span className={`label mt-1 shrink-0 tabular-nums ${accent}`}>
          {String(index).padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1">
          {/* Title */}
          <h3 className="font-grotesk text-lg font-600 leading-snug text-paper">
            {theme.title}
          </h3>

          {/* Category tags */}
          {theme.categories.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {theme.categories.map((cat) => (
                <span key={cat} className="label text-paper-faint">
                  {labelForCategory(cat)}
                </span>
              ))}
            </div>
          )}

          {/* Synthesis — serif prose */}
          <p className="mt-3 font-serif text-[0.95rem] leading-relaxed text-paper/90">
            {theme.synthesis}
          </p>

          {/* Angle — the research starting point, set off with an accent rule */}
          <div className={`mt-4 flex gap-3 border-l-2 ${accentBorder} pl-3`}>
            <span aria-hidden className={`mt-1 h-1 w-1 shrink-0 rounded-full ${accentRule}`} />
            <div>
              <span className="label mb-1 block text-paper-faint">angle to pull</span>
              <p className="font-serif text-[0.95rem] italic leading-snug text-paper">
                {theme.angle}
              </p>
            </div>
          </div>

          {/* Sources — monospace footnote */}
          {theme.sources.length > 0 && (
            <p className="mt-4 font-mono text-[0.7rem] leading-relaxed text-paper-faint">
              <span className="text-paper-dim">sources — </span>
              {theme.sources.join(' · ')}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
