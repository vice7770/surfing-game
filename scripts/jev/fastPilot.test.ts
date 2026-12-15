import { describe, expect, it, vi } from 'vitest';
import type { Questions, Verdict } from '../../src/dev/jev/answers';
import type { Senses } from '../../src/dev/jev/observe';
import { FastPilot } from './fastPilot';
import { GeminiClient, GEMINI_MODEL } from './geminiClient';

const questions: Questions = {
  paddle: { type: 'choice', instructions: 'Paddle?', criteria: { go: 'wave arriving', wait: 'flat' } },
};
const choice = { type: 'choice' as const, choice: 'go', confidence: 0.9, probabilities: { go: 0.9, wait: 0.1 } };
const answer: Verdict = { answers: { paddle: choice }, latencyMs: 180, inputTokens: 100, costUsd: 0.00001 };
const dt = 1 / 60;
const senses = (overrides: Partial<Senses> = {}): Senses => ({
  phase: 'prone', heading: 0, speed: 1, balance: 1, cue: false, outside: 10, rising: false,
  boardInReach: false, peelDirection: 0,
  wave: {
    valid: true, directionX: 0, directionZ: 1, aheadOfCrest: 22, crestSpeed: 5, faceHeight: 1.2,
    faceFraction: 0.2, crestBreaking: 0, curlDistance: Infinity, curlSide: 0, speedOverGround: 1,
    speedShoreward: 1, speedAlongCrest: 0, requiredSpeed: Infinity,
  },
  ...overrides,
});
const options = { limit: 3, hz: 1, pocketReflex: false };

describe('Google Decisions player adapter', () => {
  it('uses a single authenticated text request, counts input usage and filters unrequested answers', async () => {
    const fetcher = vi.fn(async (_url: string | URL | Request, _options?: RequestInit) => Response.json({
      answers: { paddle: choice, pop: choice }, usage: { total_input_tokens: 100 },
    }));
    const client = new GeminiClient('dummy', fetcher);
    const state = { wave: 'lifting' };
    const result = await client.decide(state, questions);
    expect(fetcher).toHaveBeenCalledOnce();
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/decisions');
    expect(init).toMatchObject({ method: 'POST', redirect: 'error', headers: { 'x-goog-api-key': 'dummy' } });
    expect(JSON.parse(String(init?.body))).toEqual({ model: GEMINI_MODEL, input: JSON.stringify(state), questions });
    expect(result.answers).toEqual({ paddle: choice });
    expect(result.inputTokens).toBe(100);
    expect(client.spentUsd).toBeCloseTo(0.00001, 9);
  });

  it.each([{ ...choice, choice: 'reset' }, { ...choice, confidence: 'true' }, { ...choice, probabilities: {} }, null])(
    'rejects malformed or unavailable moves', async value => {
      const client = new GeminiClient('dummy', async () => Response.json({ answers: { paddle: value } }));
      expect(await client.decide({}, questions)).toMatchObject({ answers: {}, error: expect.any(String) });
    },
  );

  it('never retries or logs a credential when the service fails', async () => {
    for (const fetcher of [async () => new Response('sensitive', { status: 403 }), async () => { throw Error('sensitive'); }]) {
      const client = new GeminiClient('sensitive', fetcher);
      const result = await client.decide({}, questions);
      expect(result.error).toBeTruthy();
      expect(JSON.stringify(result)).not.toContain('sensitive');
      expect(client.calls).toBe(1);
    }
  });
});

describe('fast player at the control boundary', () => {
  it('acts on a valid model answer and expires it while preserving both call limits', async () => {
    let now = 0;
    const decide = vi.fn(async () => answer);
    const player = new FastPilot({ decide }, { ...options, limit: 2, now: () => now });
    expect(player.step(0, dt, senses()).paddle).toBe(false);
    await player.settle();
    expect(player.step(dt, dt, senses()).paddle).toBe(true);
    player.step(1, dt, senses({ speed: 2, rising: true }));
    expect(decide).toHaveBeenCalledTimes(1);
    now = 1100;
    player.step(1.1, dt, senses({ rising: true }));
    await player.settle();
    now = 4000;
    expect(player.step(4, dt, senses()).paddle).toBe(false);
    expect(decide).toHaveBeenCalledTimes(2);
  });

  it('takes the prompt once while a single slow call is in flight and ignores a late answer', async () => {
    const reply = Promise.withResolvers<Verdict>();
    const decide = vi.fn(() => reply.promise);
    const player = new FastPilot({ decide }, options);
    player.step(0, dt, senses());
    expect(player.step(1, dt, senses({ cue: true })).popUp).toBe(true);
    expect(player.step(1 + dt, dt, senses({ cue: true })).popUp).toBe(false);
    player.step(2, dt, senses({ phase: 'standing' }));
    reply.resolve(answer);
    await player.settle();
    expect(decide).toHaveBeenCalledOnce();
    expect(player.stale).toBe(1);
    expect(player.applied).toBe(0);
  });

  it('stops calling on quota errors and keeps reacting locally', async () => {
    let now = 0;
    const client = new GeminiClient('dummy', async () => new Response('', { status: 429 }));
    const player = new FastPilot(client, { ...options, now: () => now });
    player.step(0, dt, senses());
    await player.settle();
    now = 5000;
    expect(player.step(5, dt, senses({ rising: true })).paddle).toBe(true);
    expect(client.calls).toBe(1);
  });

  it('plays offline with a fresh paddle press, never sends a placement, and requests no wave assist', () => {
    const player = new FastPilot(undefined, options);
    const requests = Array.from({ length: 7 }, (_, i) => player.step(i * dt, dt, senses({ rising: true })));
    expect(requests.map(r => r.paddle)).toEqual([true, true, true, true, false, true, true]);
    expect(requests[5].sprint).toBe(true);
    for (const request of requests) {
      expect(request.place).toBeUndefined();
      expect(request.pocketReflex).toBeUndefined();
    }
    expect(player.calls).toBe(0);
  });
});
