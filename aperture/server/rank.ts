import type { Theme } from '../shared/types.ts';

// Swappable scoring/ranking step. In v1 this is a pass-through — the order the
// scanner returned is preserved. It is isolated here on purpose: a later phase
// (the "standing map") will score incoming themes by novelty against a store of
// tracked stances + falsifiers and flag disconfirming evidence. When that
// lands, only this module changes; the sweep pipeline stays the same.

export interface RankContext {
  /** Reserved for future novelty scoring against recent/tracked themes. */
  categories: string[];
  focus: string | null;
}

/**
 * Rank/re-order themes. v1: identity. Kept async-friendly-shaped (returns a
 * plain array) so a future implementation can swap in DB lookups without
 * changing callers beyond an `await`.
 */
export function rankThemes(themes: Theme[], _context: RankContext): Theme[] {
  return themes;
}
