import { describe, expect, it } from 'vitest';
import { CardClock } from './cardClock';

describe('the clock of the card (`?autoThirty=on`)', () => {
  it("tells each picture's time once, and lets every fence go", () => {
    let now = 0;
    const open = new Set<object>(), done = new Set<object>();
    const gl = {
      SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3, flush() {},
      fenceSync: () => { const sync = {}; open.add(sync); return sync; },
      getSyncParameter: (sync: object) => (done.has(sync) ? 3 : 0),
      deleteSync: (sync: object) => { open.delete(sync); },
    };
    const clock = new CardClock(gl as never, () => now);
    clock.drawn();
    now = 5;
    clock.look();
    expect(clock.take()).toBeUndefined();
    now = 12;
    for (const sync of open) done.add(sync);
    clock.look();
    expect(clock.take()).toBe(12);
    expect(clock.take()).toBeUndefined();
    clock.drawn();
    clock.stop();
    expect(open.size).toBe(0);
    clock.drawn();
    expect(open.size).toBe(0);
  });
});
