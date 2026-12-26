import { describe, expect, it } from 'vitest';
import { LOGBOOK_KEY, LOGBOOK_SIZE, Logbook, type LoggedRide } from './Logbook';
import { DEFAULT_CONDITIONS } from './SurfConditions';

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, data };
}

const ride = (overrides: Partial<LoggedRide> = {}): LoggedRide => ({
  outcome: 'wipeout', reason: 'ride.reason.balance', distance: 20, topSpeed: 5, seconds: 6,
  spot: 'canyon', conditions: DEFAULT_CONDITIONS, seed: 1, at: 1_700_000_000_000, ...overrides,
});

describe('Logbook', () => {
  it('marks rides surfed online (N1), and nothing else as online', () => {
    const storage = memory();
    const log = new Logbook(storage);
    log.add(ride({ online: true }));
    log.add(ride());
    const reloaded = new Logbook(storage);
    expect(reloaded.recent.map((entry) => entry.online)).toEqual([undefined, true]);
    const odd = new Logbook(memory({ [LOGBOOK_KEY]: JSON.stringify({ recent: [{ ...ride(), online: 'yes' }], bests: {} }) }));
    expect(odd.recent[0].online).toBeUndefined();
  });

  /** The Logbook's fall readout: the stored fall is optional, and a part-written one is dropped, never part-read. */
  it('stores what let go, keeps rides that have none, and drops a fall that is not whole', () => {
    const fall = { limit: 'margin' as const, across: true, speed: 7.4, steer: -0.8 };
    const storage = memory();
    const log = new Logbook(storage);
    log.add(ride({ fall }));
    log.add(ride());
    const reloaded = new Logbook(storage);
    expect(reloaded.recent[1].fall).toEqual(fall);
    // A ride logged before the readout shipped has no fall at all, and still loads.
    expect('fall' in reloaded.recent[0]).toBe(false);
    for (const broken of [
      { ...fall, limit: 'weight' },
      { ...fall, speed: 'fast' },
      { ...fall, steer: null },
      { ...fall, across: 'yes' },
      { limit: 'margin' },
    ]) {
      const odd = new Logbook(memory({ [LOGBOOK_KEY]: JSON.stringify({ recent: [{ ...ride(), fall: broken }], bests: {} }) }));
      expect(odd.recent).toHaveLength(1);
      expect(odd.recent[0].fall, JSON.stringify(broken)).toBeUndefined();
    }
  });

  it('keeps the newest rides, up to its size', () => {
    const log = new Logbook(memory());
    for (let i = 0; i < LOGBOOK_SIZE + 5; i += 1) log.add(ride({ seed: i }));
    expect(log.recent).toHaveLength(LOGBOOK_SIZE);
    expect(log.recent[0].seed).toBe(LOGBOOK_SIZE + 4);
  });

  // P9: a score only when the player asked for one, and a best score per spot.
  it('stores a score only with the ride that has one, and keeps each spot’s best score', () => {
    const storage = memory();
    const log = new Logbook(storage);
    log.add(ride());
    expect('score' in log.recent[0]).toBe(false);
    expect(log.bests('canyon').score).toBeUndefined();
    expect(log.add(ride({ score: 4.2 }))).toContain('score');
    expect(log.add(ride({ score: 3.1 }))).not.toContain('score');
    expect(new Logbook(storage).bests('canyon').score).toBe(4.2);
    expect(new Logbook(storage).recent[0].score).toBe(3.1);
  });

  it('sets every best on a first ride, and only the beaten ones after', () => {
    const log = new Logbook(memory());
    expect(log.add(ride()).sort()).toEqual(['distance', 'seconds', 'topSpeed']);
    expect(log.add(ride({ distance: 30, topSpeed: 4, seconds: 5 }))).toEqual(['distance']);
    expect(log.bests('canyon')).toEqual({ distance: 30, topSpeed: 5, seconds: 6 });
    expect(log.bests('pool')).toEqual({});
  });

  it('keeps bests after their ride leaves the recent list, across reloads', () => {
    const storage = memory();
    const log = new Logbook(storage);
    log.add(ride({ distance: 99 }));
    for (let i = 0; i < LOGBOOK_SIZE; i += 1) log.add(ride({ distance: 1 }));
    const reloaded = new Logbook(storage);
    expect(reloaded.recent.every((entry) => entry.distance === 1)).toBe(true);
    expect(reloaded.bests('canyon').distance).toBe(99);
  });

  it('drops corrupt entries and survives a broken storage', () => {
    const stored = { recent: [ride(), { ...ride(), spot: 'moon' }, { ...ride(), distance: 'far' }, { ...ride(), outcome: 'teleported' }], bests: { canyon: { distance: -1, topSpeed: 5 }, moon: { distance: 3 } } };
    const log = new Logbook(memory({ [LOGBOOK_KEY]: JSON.stringify(stored) }));
    expect(log.recent).toHaveLength(1);
    expect(log.bests('canyon')).toEqual({ topSpeed: 5 });
    expect(new Logbook(memory({ [LOGBOOK_KEY]: 'not json' })).recent).toEqual([]);
    const broken = new Logbook({ getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('full'); } });
    expect(() => broken.add(ride())).not.toThrow();
    expect(broken.recent).toHaveLength(1);
  });

  // The owner, 2026-12-26: "keep only the pool and canyon". A player's rides at the four places that left stay stored.
  it('loads a logbook with rides at places that left the game, shows the others, and never loses one', () => {
    const past = ['beach', 'point', 'reef', 'padang'].map((spot, i) => ({ ...ride({ seed: 100 + i, distance: 80 + i, score: 3 }), spot }));
    const bests = { reef: { distance: 82, topSpeed: 9 }, padang: { seconds: 14 }, canyon: { distance: 20 }, pool: { distance: 31 } };
    const storage = memory({ [LOGBOOK_KEY]: JSON.stringify({ recent: [past[0], ride({ seed: 1 }), past[1], past[2], ride({ seed: 2, spot: 'pool' }), past[3]], bests }) });
    const kept = () => {
      const stored = JSON.parse(storage.data.get(LOGBOOK_KEY)!) as { recent: LoggedRide[]; bests: Record<string, unknown> };
      return { rides: stored.recent.filter((entry) => !['pool', 'canyon'].includes(entry.spot)), reef: stored.bests.reef, padang: stored.bests.padang };
    };
    const whole = kept();
    expect(whole.rides).toEqual(past);
    const log = new Logbook(storage);
    expect(log.recent.map((entry) => entry.seed)).toEqual([1, 2]);
    expect(log.bests('pool')).toEqual({ distance: 31 });
    // A full list of new rides pushes out the oldest at the game's places alone.
    for (let i = 0; i < LOGBOOK_SIZE + 5; i += 1) log.add(ride({ seed: 200 + i }));
    expect(log.recent).toHaveLength(LOGBOOK_SIZE);
    expect(log.recent.every((entry) => entry.spot === 'canyon')).toBe(true);
    expect(kept()).toEqual(whole);
    const reloaded = new Logbook(storage);
    expect(reloaded.recent).toEqual(log.recent);
    reloaded.add(ride());
    expect(kept()).toEqual(whole);
  });
});
