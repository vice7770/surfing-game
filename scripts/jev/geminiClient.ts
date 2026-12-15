/** Node only. Keep the Google credential and HTTP requests out of Vite. */
import { readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { ChoiceAnswer, Decider, Questions, Verdict } from '../../src/dev/jev/answers';

export const GEMINI_MODEL = 'gemini-decision-1';
export const GEMINI_KEY_FILE = join(homedir(), '.config', 'breakline', 'gemini-api-key');
const URL = 'https://generativelanguage.googleapis.com/v1beta/decisions';
// Standard paid tier, https://aistudio.google.com/docs/models/gemini-decision-1#pricing
const USD_PER_TOKEN = 0.10 / 1_000_000;

export function readGeminiKey(): string {
  const env = process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (env) return env;
  const file = statSync(GEMINI_KEY_FILE, { throwIfNoEntry: false });
  if (file?.isFile()) {
    if (file.mode & 0o077) throw new Error('Restrict access with chmod 600 ' + GEMINI_KEY_FILE);
    const key = readFileSync(GEMINI_KEY_FILE, 'utf8').trim();
    if (key) return key;
  }
  throw new Error('Run npm run setup:gemini or set GEMINI_API_KEY locally. For zero network calls use --offline.');
}

const probability = (x: unknown): x is number => typeof x === 'number' && x >= 0 && x <= 1;

/** The player asks only multiple-choice questions. Never turn arbitrary reply text into controls. */
function readChoice(value: unknown, criteria: Record<string, string | null>): ChoiceAnswer | undefined {
  const answer = value as Partial<ChoiceAnswer> | undefined;
  if (answer?.type !== 'choice' || typeof answer.choice !== 'string' || !Object.hasOwn(criteria, answer.choice)
      || !probability(answer.confidence)) return;
  const probabilities: Record<string, number> = {};
  for (const id of Object.keys(criteria)) {
    const p = answer.probabilities?.[id];
    if (!probability(p)) return;
    probabilities[id] = p;
  }
  return { type: 'choice', choice: answer.choice, confidence: answer.confidence, probabilities };
}

export class GeminiClient implements Decider {
  readonly model = GEMINI_MODEL;
  calls = 0;
  inputTokens = 0;
  failures = 0;
  constructor(private readonly key = readGeminiKey(), private readonly fetcher = fetch) {}

  get spentUsd(): number { return this.inputTokens * USD_PER_TOKEN; }

  async decide(state: unknown, questions: Questions): Promise<Verdict> {
    const start = performance.now();
    const result = (answers: Verdict['answers'], inputTokens: number, error?: string): Verdict => {
      if (error) this.failures++;
      this.inputTokens += inputTokens;
      return { answers, latencyMs: performance.now() - start, inputTokens, costUsd: inputTokens * USD_PER_TOKEN, model: this.model, error };
    };
    if (!Object.keys(questions).length || Object.values(questions).some(q => q.type !== 'choice')) {
      return result({}, 0, 'Expected player choices');
    }
    this.calls++;
    try {
      const response = await this.fetcher(URL, {
        method: 'POST', redirect: 'error',
        headers: { 'x-goog-api-key': this.key, 'content-type': 'application/json' },
        body: JSON.stringify({ model: this.model, input: JSON.stringify(state), questions }),
        signal: AbortSignal.timeout(this.calls === 1 ? 4000 : 900),
      });
      // Never forward the body, which can include request details.
      if (!response.ok) return result({}, 0, 'Google Decisions HTTP ' + response.status);
      const data = await response.json() as { answers?: Record<string, unknown>; usage?: { total_input_tokens?: number } };
      const count = data?.usage?.total_input_tokens;
      const tokens = typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : 0;
      const answers: Verdict['answers'] = {};
      for (const [id, q] of Object.entries(questions)) {
        const answer = q.type === 'choice' && readChoice(data?.answers?.[id], q.criteria);
        if (!answer) return result({}, tokens, 'Invalid Google Decisions choice');
        answers[id] = answer;
      }
      return result(answers, tokens);
    } catch {
      return result({}, 0, 'Google Decisions timeout, network or JSON error');
    }
  }
}
