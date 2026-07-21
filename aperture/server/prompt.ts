import { labelForCategory } from '../shared/sources.ts';

// The non-negotiable principles are encoded here, in the model's instructions,
// as well as in the UI copy. The edge stays with the user: the sweep surfaces
// threads worth pulling, never conclusions or trade recommendations.

export const SWEEP_SYSTEM_PROMPT = [
  'You are a signal scanner for a macro discretionary investor on a markets treasury desk',
  '(funding markets, rates, FX, central-bank reserves).',
  '',
  'Operating principles you must obey:',
  '- The edge stays with the user. You surface threads worth pulling; the analysis is theirs.',
  '- Every item is a STARTING POINT — a question or open hypothesis to investigate, never a',
  '  conclusion or a trade recommendation.',
  '- Real, verifiable current events only. Never fabricate. Always attach real source names.',
  '- Prefer consequential items that are NOT already saturating headlines.',
].join('\n');

/**
 * Build the sweep user message. `categories` are source-domain ids; they are
 * mapped to human labels for the model.
 */
export function buildSweepPrompt(categories: string[], focus?: string): string {
  const domainList = categories.map(labelForCategory).join(', ');
  const focusClause = focus?.trim()
    ? `Weight the sweep toward: ${focus.trim()}.`
    : '';

  return [
    'You are a signal scanner for a macro discretionary investor on a markets treasury desk',
    '(funding markets, rates, FX, central-bank reserves). Use web search to survey genuinely',
    `recent, real developments happening now across these source domains: ${domainList}.`,
    focusClause,
    '',
    'Cluster findings into up to 6 distinct themes. Classify each theme\'s horizon as \'fast\'',
    '(concrete news/data from ~the last 72 hours) or \'slow\' (a structural shift building over',
    'weeks — research papers, scientific results, gradual data drifts).',
    '',
    'Return ONLY valid minified JSON, no markdown fences, no preamble:',
    '{"themes":[{"id":1,"title":"...","horizon":"fast|slow","categories":["..."],"synthesis":"<=30 words, factual","angle":"<=22 words: a research question/hypothesis to investigate — a starting point, never a conclusion or advice","sources":["institution/publication"]}]}',
    '',
    'Rules: verifiable current events only, never fabricate; prefer consequential items not',
    'already saturating headlines; \'angle\' is a prompt for the reader\'s own research.',
  ]
    .filter(Boolean)
    .join('\n');
}
