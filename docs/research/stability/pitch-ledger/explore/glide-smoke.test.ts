// A smoke run of the glide bench's loop (one stance, two speeds), by path as a unit test.
import { it } from 'vitest';
it('glide smoke', async () => {
  process.env.OUT = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38l/glide-smoke.jsonl';
  process.env.SPEEDS = process.env.SMOKE_SPEEDS ?? '6,10';
  process.env.STANCES = process.env.SMOKE_STANCES ?? 'compress';
  await import('../glide');
});
