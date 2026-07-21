// Shared contract between client and server. Keep this the single source of
// truth for the sweep shape — the parser validates against it, the DB stores
// it, and the UI renders it.

export type Horizon = 'fast' | 'slow';

/**
 * One clustered finding. Every theme is a STARTING POINT — the `angle` is a
 * research question/hypothesis to investigate, never a conclusion or advice.
 */
export interface Theme {
  /** 1-based index within the sweep. */
  id: number;
  title: string;
  /** 'fast' = concrete news/data ~last 72h; 'slow' = structural shift over weeks. */
  horizon: Horizon;
  /** Which source domains this theme draws from. */
  categories: string[];
  /** <=30 words, factual synthesis of what is happening. */
  synthesis: string;
  /** <=22 words: a research question/hypothesis to investigate. */
  angle: string;
  /** Institution/publication names — always attached, never fabricated. */
  sources: string[];
}

/** A single stored sweep run. */
export interface Sweep {
  id: string;
  /** ISO-8601 timestamp of when the sweep was run. */
  createdAt: string;
  /** Source domains the sweep covered. */
  categories: string[];
  /** Optional focus weighting the operator supplied. */
  focus: string | null;
  themes: Theme[];
}

/** POST /api/sweep body. */
export interface SweepRequest {
  categories: string[];
  focus?: string;
}

/** Error envelope returned by the API on failure. */
export interface ApiError {
  error: string;
}
