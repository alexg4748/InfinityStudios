interface MastheadProps {
  lastSwept: string | null;
}

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'never';
  const d = new Date(iso);
  return d
    .toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(',', '');
}

export function Masthead({ lastSwept }: MastheadProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-ink-600 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-baseline gap-3">
        {/* Aperture mark: an iris ring. */}
        <span
          aria-hidden
          className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-fast ring-2 ring-slow/60 ring-offset-2 ring-offset-ink"
        />
        <div>
          <h1 className="font-grotesk text-3xl font-700 leading-none tracking-tight text-paper">
            Aperture
          </h1>
          <p className="mt-1 max-w-md font-serif text-sm italic text-paper-dim">
            A discovery layer, not a filter. Every item is a starting point.
          </p>
        </div>
      </div>
      <div className="label flex items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
        <span className="text-paper-faint">last swept</span>
        <span className="text-paper-dim">{formatTimestamp(lastSwept)}</span>
      </div>
    </header>
  );
}
