import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CardAnswer, GUARD_MEMORY_KEY, StoredGuardMemory, guardFindSwitch } from './guardFind';
import type { FenceContext } from './pictureHold';
import { SeaGuard, type GuardMemory, type SeaGuardLevel } from './seaGuard';

/** A card that works through its queue in order: the sea's water first, then the picture. The sea waits for its water, the page for its picture before last. */
class Card {
  now = 1000; free = 0; sea = 50; wetUntil = 0; seas = 1;
  private pictures: number[] = [];
  private random = 7;
  readonly rows: { t: number; sea: number; scale: number; broken: boolean }[] = [];
  readonly place = 'canyon 1440x810';
  /** `worker`: the most of real time that the sea's worker manages by itself. */
  constructor(readonly guard: SeaGuard, readonly hz = 30, readonly water = 10, readonly worker = 1) { guard.setPlayer(false, 0, hz === 30); }
  /** `price` is the full picture's, ms, in this second of the run. */
  run(seconds: number, price: (t: number) => number, brokenFrom = 20): void {
    const start = this.now, period = 1000 / this.hz;
    while (this.now < start + seconds * 1000) {
      this.now += period;
      this.random = (this.random * 16807) % 2147483647;
      const { now } = this, full = price((now - start) / 1000), scale = this.guard.level.scale;
      if (this.wetUntil <= now) { this.free = Math.max(this.free, now) + this.water * period * 0.03; this.wetUntil = this.free; this.sea += (this.worker * period) / 1000; }
      const before = this.pictures.at(-1);
      const late = before === undefined ? undefined : before > now;
      // Two pictures wait on the card already: the browser lets this one out, and the game is not asked for it.
      const drawn = (this.pictures.at(-2) ?? 0) <= now;
      if (drawn) {
        this.free = Math.max(this.free, now) + full * (2 / 3 + scale * scale / 3) * (0.95 + this.random / 2147483647 / 10);
        this.pictures.push(this.free);
      }
      if (drawn) this.guard.frame({ wallMs: now, seaTime: this.sea, sea: this.seas, late, place: this.place });
      this.rows.push({ t: (now - start) / 1000, sea: this.sea, scale, broken: full > brokenFrom });
    }
  }
  /** Sea lost, s; seconds under 0.95; the mean width in calm and in broken water. */
  sums(from = 0) {
    const rows = this.rows.slice(from), first = rows[0], last = rows.at(-1)!;
    const n = this.hz; let slow = 0;
    for (let i = 0; i + n < rows.length; i += n) if (rows[i + n].sea - rows[i].sea < 0.95) slow += 1;
    const mean = (some: typeof rows) => some.reduce((sum, row) => sum + row.scale, 0) / Math.max(1, some.length);
    return { lost: (rows.length - 1) / n - (last.sea - first.sea), slow, calm: mean(rows.filter((row) => !row.broken)), broken: mean(rows.filter((row) => row.broken)) };
  }
}
class Kept implements GuardMemory {
  readonly at = new Map<string, SeaGuardLevel>();
  load(place: string) { return this.at.get(place); }
  save(place: string, level: SeaGuardLevel | undefined) { if (level) this.at.set(place, level); else this.at.delete(place); }
}
const today = () => new SeaGuard();
const quick = (memory: GuardMemory = new Kept()) => new SeaGuard(false, false, false, memory);
/** Calm water for 15 s, then a wave that breaks for 25 s, and so on. */
const waves = (broken: number, calm = 14) => (t: number) => (t % 40 > 15 ? broken : calm);

describe('?guardFind=quick', () => {
  it('is on only for quick', () => {
    expect(guardFindSwitch('?guardFind=QUICK')).toBe(true);
    for (const search of ['', '?guardFind', '?guardFind=on', '?guardfind=quick']) expect(guardFindSwitch(search), search).toBe(false);
  });

  /** Four minutes of waves on one computer, today's rule beside this one. */
  const beside = (words: string, make: (guard: SeaGuard) => Card, price: (t: number) => number, brokenFrom = 20) => {
    const [a, b] = [today(), quick()].map((guard) => { const card = make(guard); card.run(240, price, brokenFrom); return { ...card.sums(), changes: guard.history.filter(({ kind }) => kind === 'up' || kind === 'down').length }; });
    const line = (s: typeof a) => `lost ${s.lost.toFixed(2)} s, under 0.95 ${s.slow} s, width calm ${s.calm.toFixed(2)} broken ${s.broken.toFixed(2)}, changes ${s.changes}`;
    if (process.env.GUARD_TABLE) process.stderr.write(`${words} today: ${line(a)}\n${words} quick: ${line(b)}\n`);
    return { old: a, mine: b };
  };

  it('loses less of the sea than today\'s rule on this M1 at Medium 30, in waves that break', () => {
    for (const broken of [26, 29, 32]) {
      const { old, mine } = beside(`M1, ${broken} ms`, (guard) => new Card(guard), waves(broken));
      expect(mine.lost, `${broken} ms`).toBeLessThan(old.lost);
      expect(mine.slow, `${broken} ms`).toBeLessThanOrEqual(old.slow);
    }
  });

  it('on a fast computer at High 60 with a card that is full for two seconds at each crest', () => {
    for (const every of [10, 20, 40]) {
      const { old, mine } = beside(`fast, a crest each ${every} s`, (guard) => new Card(guard, 60, 5), (t) => (t % every > every - 2 ? 16 : 7), 10);
      // Crests that follow each other closely keep both small, and there the quick rule is no better.
      if (every > 10) expect(mine.lost, `${every} s`).toBeLessThan(old.lost * 0.7);
      expect(mine.calm, `${every} s`).toBeGreaterThan(old.calm - 0.08);
    }
  });

  it('leaves a card alone that keeps up, at 30 and at 60', () => {
    for (const [hz, price] of [[30, 20], [60, 10]]) {
      const card = new Card(quick(), hz);
      card.run(120, () => price);
      expect(card.guard.history.filter((event) => event.kind === 'down')).toEqual([]);
      expect(card.guard.step).toBe(0);
    }
  });

  it('goes down on the card\'s word before the sea is slow, but only one step on that alone, and back up when they changed nothing', () => {
    const guard = quick();
    let wall = 1000, sea = 50;
    for (let i = 0; i < 30 * 30; i += 1) { wall += 1000 / 30; sea += 1 / 30; guard.frame({ wallMs: wall, seaTime: sea, sea: 1, late: i > 150, place: 'a' }); }
    expect(guard.history.filter((event) => event.kind === 'down')).toHaveLength(1);
    expect(guard.step).toBe(0);
  });

  it('leaves the picture sharp when the processor is slow and the card has room', () => {
    const old = new Card(today(), 30, 6, 0.8), mine = new Card(quick(), 30, 6, 0.8);
    old.run(60, () => 13); mine.run(60, () => 13);
    expect(old.guard.level.scale).toBe(0.5);
    expect(mine.guard.step).toBe(0);
    expect(mine.sums().lost).toBeCloseTo(old.sums().lost, 1);
    // With `?autoThirty=on` the limit of 30 may still come, at full size.
    const both = new Card(new SeaGuard(false, false, true, new Kept()), 60, 6, 0.8);
    both.run(60, () => 5);
    expect(both.guard.level).toEqual({ cap60: false, scale: 1, cap30: true });
    beside('slow processor, card with room', (guard) => new Card(guard, 30, 6, 0.8), waves(18, 13), 15);
  });

  it('takes more than one step when the sea is far behind', () => {
    const guard = quick();
    let wall = 1000, sea = 50;
    for (let i = 0; i < 30 * 8 && guard.step === 0; i += 1) { wall += 1000 / 30; sea += 0.8 / 30; guard.frame({ wallMs: wall, seaTime: sea, sea: 1, late: true, place: 'a' }); }
    expect(guard.step).toBeGreaterThan(1);
  });

  it('climbs all the way as today, and goes to the width that held in one jump at the next wave and at the next visit', () => {
    const kept = new Kept(), first = new Card(quick(kept));
    first.run(40, waves(29));
    first.run(120, () => 14);
    const found = kept.at.get(first.place)!;
    expect(found.scale).toBeLessThan(0.8);
    expect(first.guard.step).toBe(0);
    // The next visit starts at the player's own, and its first step down goes there.
    const next = new Card(quick(kept));
    next.run(10, () => 14);
    expect(next.guard.step).toBe(0);
    next.run(4, () => 29);
    const downs = next.guard.history.filter((event) => event.kind === 'down');
    expect(downs[0]).toMatchObject({ from: 0, level: found });
    // What waits on the card already may ask for one step more.
    expect(downs.length).toBeLessThanOrEqual(2);
    // Another place knows nothing of it.
    const other = quick(kept);
    other.frame({ wallMs: 1, seaTime: 1, sea: 1, place: 'elsewhere' });
    expect(other.history.some((event) => event.kind === 'recalled')).toBe(false);
  });

  it('starts a new ride at the player\'s own, and still knows the width that held', () => {
    const card = new Card(quick());
    card.run(40, () => 27);
    const { step } = card.guard;
    expect(step).toBeGreaterThan(0);
    card.seas += 1;
    card.run(0.1, () => 14);
    expect(card.guard.step).toBe(0);
    card.run(10, () => 27);
    expect(card.guard.history.filter((event) => event.kind === 'down').at(-1)).toMatchObject({ from: 0, level: { scale: expect.any(Number) } });
    expect(card.guard.level.scale).toBeLessThan(0.8);
  });

  it('learns a larger width again when a step up fails: the level under it held in the same water', () => {
    const kept = new Kept(), card = new Card(quick(kept));
    kept.save(card.place, { cap60: false, scale: 0.5 });
    card.run(120, () => 27);
    expect(kept.at.get(card.place)!.scale).toBeGreaterThan(0.6);
  });

  it('goes back to the player\'s own with new settings and in a room', () => {
    const card = new Card(quick());
    card.run(40, () => 30);
    expect(card.guard.step).toBeGreaterThan(0);
    card.guard.reset();
    expect(card.guard.step).toBe(0);
    card.guard.frame(undefined);
    expect(card.guard.step).toBe(0);
  });

  it('without the switch the card\'s word and the place change nothing', () => {
    const levels = (told: boolean) => {
      const guard = today(), seen: number[] = [];
      let wall = 1000, sea = 50;
      for (let i = 0; i < 6000; i += 1) {
        wall += 1000 / 30; sea += (i % 1200 > 500 ? 0.9 : 1) / 30;
        guard.frame({ wallMs: wall, seaTime: sea, sea: 1, ...(told ? { late: true, place: 'a' } : {}) });
        seen.push(guard.step);
      }
      return seen;
    };
    expect(levels(true)).toEqual(levels(false));
    const main = readFileSync('src/main.ts', 'utf8');
    expect(main).toContain('...(guardFindRequested ? { late:');
    expect(main).toContain('guardFindRequested ? new StoredGuardMemory(');
  });
});

describe('the card\'s answer', () => {
  it('asks once for each picture drawn, about the last one, and lets every fence go', () => {
    for (const [period, limit] of [[1000 / 30, 30], [28, 30], [1000 / 60, 60], [1000 / 120, 60]] as const) {
      const back = period < 10 ? 2 : 1;
      let now = 0, made = 0, asked: number[] = [], gone = 0;
      const gl = { SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3, fenceSync: () => ({ n: made++ }),
        getSyncParameter: ({ n }: { n: number }) => { asked.push(n); return n % 2 ? 3 : 4; }, deleteSync: () => { gone += 1; } } as unknown as FenceContext;
      const card = new CardAnswer(gl, () => now);
      for (let i = 0; i < 10; i += 1) {
        const before = asked.length, late = card.ask(limit);
        expect(asked.length - before).toBe(i >= back ? 1 : 0);
        if (i >= back) expect(asked.at(-1)).toBe(i - back);
        expect(late).toBe(i >= back ? (i - back) % 2 === 0 : undefined);
        // The commands take their time: the next question counts from the picture's beginning.
        now += 5;
        card.drawn();
        now -= 5;
        now += period;
      }
      expect(made - gone).toBe(back);
    }
  });
});

describe('the widths kept in the browser', () => {
  const store = () => { const all = new Map<string, string>(); return { getItem: (key: string) => all.get(key) ?? null, setItem: (key: string, value: string) => { all.set(key, value); } }; };
  it('come back for the same version only, and the oldest places go', () => {
    const storage = store(), memory = new StoredGuardMemory(storage, 'v1');
    for (let i = 0; i < 20; i += 1) memory.save(`p${i}`, { cap60: false, scale: 0.85, ...(i === 19 ? { cap30: true as const } : {}) });
    const again = new StoredGuardMemory(storage, 'v1');
    expect(again.load('p19')).toEqual({ cap60: false, scale: 0.85, cap30: true });
    expect(again.load('p0')).toBeUndefined();
    expect(new StoredGuardMemory(storage, 'v2').load('p19')).toBeUndefined();
    again.save('p19', undefined);
    expect(new StoredGuardMemory(storage, 'v1').load('p19')).toBeUndefined();
  });
  it('a spoiled or a missing store is nothing remembered', () => {
    const storage = store();
    for (const text of ['{', '3', '{"version":"v","places":[["a"],["b",{"scale":7}],[1,{"scale":0.5}],null]}']) {
      storage.setItem(GUARD_MEMORY_KEY, text);
      expect(new StoredGuardMemory(storage, 'v').load('b')).toBeUndefined();
    }
    const none = new StoredGuardMemory(undefined, 'v');
    none.save('a', { cap60: false, scale: 0.5 });
    expect(none.load('a')?.scale).toBe(0.5);
  });
});
