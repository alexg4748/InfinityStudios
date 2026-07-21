// Empty / loading / error states, all kept in the instrument-panel voice.

export function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-sm border border-dashed border-ink-600 px-6 py-16 text-center">
      <span
        aria-hidden
        className="h-8 w-8 rounded-full border-2 border-paper-faint ring-2 ring-ink-600 ring-offset-4 ring-offset-ink"
      />
      <div>
        <p className="font-grotesk text-lg font-500 text-paper">Nothing swept yet.</p>
        <p className="mx-auto mt-1 max-w-sm font-serif text-sm italic text-paper-dim">
          Pick your source domains and run a sweep. Aperture surfaces threads worth
          pulling — the analysis stays yours.
        </p>
      </div>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <p className="label animate-pulse text-paper-dim">
        scanning live sources — clustering findings…
      </p>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-sm border border-ink-600 bg-ink-800/60 p-5"
        >
          <div className="flex gap-4">
            <div className="h-3 w-6 rounded bg-ink-700" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 rounded bg-ink-700" />
              <div className="h-3 w-1/3 rounded bg-ink-700" />
              <div className="h-3 w-full rounded bg-ink-700/70" />
              <div className="h-3 w-5/6 rounded bg-ink-700/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-sm border border-fast/40 bg-fast/5 px-6 py-8 text-center"
    >
      <p className="label text-fast">sweep interrupted</p>
      <p className="mx-auto mt-2 max-w-md font-serif text-sm text-paper/90">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="label mt-4 rounded-sm border border-paper/40 px-4 py-2 text-paper hover:bg-paper/10"
      >
        try again
      </button>
    </div>
  );
}
