import type { Sweep, Theme } from '../shared/types.ts';
import { completeWithWebSearch } from './anthropic.ts';
import { buildSweepPrompt, SWEEP_SYSTEM_PROMPT } from './prompt.ts';
import { parseThemes } from './parse.ts';
import { rankThemes } from './rank.ts';
import { insertSweep } from './db.ts';

// The sweep pipeline, deliberately decoupled from HTTP so it can be driven by a
// future scheduler (cron) exactly as the route drives it. Two entry points:
//
//   runSweep         — pure: LLM call -> parse -> rank. No persistence.
//   executeAndStore  — runSweep + persist. The unit both HTTP and cron call.

export interface SweepInput {
  categories: string[];
  focus?: string;
}

/** Run a sweep and return validated, ranked themes. Does not persist. */
export async function runSweep(input: SweepInput): Promise<Theme[]> {
  const focus = input.focus?.trim() || null;
  const userMessage = buildSweepPrompt(input.categories, input.focus);

  const rawText = await completeWithWebSearch(SWEEP_SYSTEM_PROMPT, userMessage);
  const themes = parseThemes(rawText);

  return rankThemes(themes, { categories: input.categories, focus });
}

/** Run a sweep and persist it. Returns the stored record. */
export async function executeAndStore(input: SweepInput): Promise<Sweep> {
  const themes = await runSweep(input);
  return insertSweep({
    categories: input.categories,
    focus: input.focus?.trim() || null,
    themes,
  });
}
