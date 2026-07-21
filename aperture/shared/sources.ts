// The toggleable source domains. Single config array so the list is trivial to
// extend — add an entry here and it flows to the chips, the defaults, and the
// sweep prompt automatically.

export interface SourceDomain {
  /** Stable key used in requests and storage. */
  id: string;
  /** Chip label shown in the UI. */
  label: string;
  /** One-line hint of what this domain covers (used in tooltips / prompt). */
  hint: string;
}

export const SOURCE_DOMAINS: SourceDomain[] = [
  { id: 'economic-data', label: 'Economic data', hint: 'releases, prints, revisions' },
  { id: 'central-bank-research', label: 'Central bank research', hint: 'working papers, speeches, reserves' },
  { id: 'science', label: 'Science', hint: 'papers, results, preprints' },
  { id: 'meteorology', label: 'Meteorology', hint: 'weather, climate, seasonal outlooks' },
  { id: 'business', label: 'Business', hint: 'corporate, earnings, credit' },
  { id: 'geopolitics', label: 'Geopolitics', hint: 'policy, conflict, trade' },
];

/** Default selection: all domains on. */
export const DEFAULT_CATEGORY_IDS = SOURCE_DOMAINS.map((d) => d.id);

/** Look up a chip label from its id (falls back to the raw id). */
export function labelForCategory(id: string): string {
  return SOURCE_DOMAINS.find((d) => d.id === id)?.label ?? id;
}
