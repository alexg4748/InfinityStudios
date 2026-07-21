import Anthropic from '@anthropic-ai/sdk';

// Thin wrapper over the Anthropic Messages API. The API key lives here,
// server-side, and is read from the environment — it is never sent to the
// browser. This is the ONE job of the backend.

// Current Sonnet. The brief allows "claude-sonnet-4-6 or latest Sonnet";
// claude-sonnet-5 is the latest.
const MODEL = 'claude-sonnet-5';

// Server-side web search. Using the basic variant that the installed SDK types;
// it is fully supported on Sonnet 5. (The newer web_search_20260209 dynamic-
// filtering variant needs a newer SDK to type — swap here once upgraded.)
const WEB_SEARCH_TOOL = {
  type: 'web_search_20250305' as const,
  name: 'web_search' as const,
  max_uses: 6,
};

let client: Anthropic | null = null;

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.',
    );
  }
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

/**
 * Run a single web-search-backed completion and return the concatenated text
 * output. Handles `pause_turn` (the server-tool loop hitting its iteration cap)
 * by resuming a bounded number of times. Thinking is disabled so the full
 * token budget goes to the JSON answer.
 */
export async function completeWithWebSearch(
  system: string,
  userMessage: string,
): Promise<string> {
  const anthropic = getClient();

  const messages: Anthropic.MessageParam[] = [
    { role: 'user', content: userMessage },
  ];

  let response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 3000,
    thinking: { type: 'disabled' },
    system,
    tools: [WEB_SEARCH_TOOL],
    messages,
  });

  // Resume if the server-side tool loop paused mid-turn.
  let continuations = 0;
  while (response.stop_reason === 'pause_turn' && continuations < 3) {
    messages.push({ role: 'assistant', content: response.content });
    response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 3000,
      thinking: { type: 'disabled' },
      system,
      tools: [WEB_SEARCH_TOOL],
      messages,
    });
    continuations += 1;
  }

  if (response.stop_reason === 'refusal') {
    throw new Error('The scanner declined this request.');
  }

  // Collect only text blocks; skip server_tool_use / web_search_tool_result.
  return response.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('');
}
