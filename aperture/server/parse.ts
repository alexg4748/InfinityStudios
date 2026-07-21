import type { Horizon, Theme } from '../shared/types.ts';

/** Raised when the model output cannot be coerced into a valid sweep. */
export class SweepParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SweepParseError';
  }
}

const HORIZONS: Horizon[] = ['fast', 'slow'];

/**
 * Defensive parse of the model's response text into validated themes.
 * Strips ``` fences, slices from the first `{` to the last `}`, JSON.parses,
 * and validates the shape. Never trusts the model to be well-behaved.
 */
export function parseThemes(raw: string): Theme[] {
  if (!raw || !raw.trim()) {
    throw new SweepParseError('The scanner returned an empty response.');
  }

  // Strip any markdown code fences the model may have wrapped the JSON in.
  let text = raw.replace(/```(?:json)?/gi, '').trim();

  // Slice to the outermost JSON object.
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new SweepParseError('No JSON object found in the scanner response.');
  }
  text = text.slice(start, end + 1);

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new SweepParseError('The scanner response was not valid JSON.');
  }

  if (typeof data !== 'object' || data === null || !('themes' in data)) {
    throw new SweepParseError('The scanner response was missing a "themes" array.');
  }

  const rawThemes = (data as { themes: unknown }).themes;
  if (!Array.isArray(rawThemes)) {
    throw new SweepParseError('"themes" was not an array.');
  }

  const themes = rawThemes.map((t, i) => validateTheme(t, i));
  if (themes.length === 0) {
    throw new SweepParseError('The sweep surfaced no themes.');
  }
  return themes;
}

function validateTheme(input: unknown, index: number): Theme {
  if (typeof input !== 'object' || input === null) {
    throw new SweepParseError(`Theme ${index + 1} was not an object.`);
  }
  const t = input as Record<string, unknown>;

  const horizon = t.horizon;
  if (typeof horizon !== 'string' || !HORIZONS.includes(horizon as Horizon)) {
    throw new SweepParseError(`Theme ${index + 1} had an invalid horizon.`);
  }

  return {
    id: typeof t.id === 'number' ? t.id : index + 1,
    title: requireString(t.title, index, 'title'),
    horizon: horizon as Horizon,
    categories: toStringArray(t.categories),
    synthesis: requireString(t.synthesis, index, 'synthesis'),
    angle: requireString(t.angle, index, 'angle'),
    sources: toStringArray(t.sources),
  };
}

function requireString(value: unknown, index: number, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new SweepParseError(`Theme ${index + 1} was missing "${field}".`);
  }
  return value.trim();
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
}
