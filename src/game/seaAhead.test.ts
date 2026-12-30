import { Scene } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FlatSurfaceSource } from '../scene/FlatSurfaceSource';
import { WaterSurface } from '../scene/WaterSurface';
import { DEFAULT_CONDITIONS, physicalSettingsFor } from './SurfConditions';
import { PhysicalMode, type HostExtras, type SurfZoneHostFactory } from './PhysicalMode';
import { SeaAhead } from './seaAhead';
import type { SurfZoneHost } from './SurfZoneHost';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';

const maker = [true, 'auto', false], water = { stage: 2, compute: 'auto' } as const;
const pool = physicalSettingsFor('pool', DEFAULT_CONDITIONS, water), canyon = physicalSettingsFor('canyon', { ...DEFAULT_CONDITIONS, swell: 'big' }, water);

/** Makes surf zones of names only: what each was made of, and whether it was let go. */
function yard() {
  const seas: { config: SurfZoneConfig; extra?: HostExtras; gone: boolean; up(): void; down(): void; host: SurfZoneHost }[] = [];
  const make: SurfZoneHostFactory = (config, extra) => {
    let up!: () => void, down!: () => void;
    const ready = new Promise<void>((resolve, reject) => { up = resolve; down = () => reject(new Error('the worker failed')); });
    const sea = { config, extra, gone: false, up, down, host: { config, ready, dispose: () => { sea.gone = true; } } as unknown as SurfZoneHost };
    seas.push(sea);
    return sea.host;
  };
  return { seas, make };
}
const turn = () => new Promise((next) => setTimeout(next));

describe('the sea of the next ride, made in the menus', () => {
  it('asks for the sky without a worker', async () => {
    const { SurfGame } = await import('../main');
    const asked: string[] = [];
    const game = Object.assign(Object.create(SurfGame.prototype), {
      fetchSkyAhead: (spot: string, { time }: { time: string }) => asked.push(spot, time),
    });
    expect(await game.prepareRide('pool', DEFAULT_CONDITIONS, 1)).toBe(false);
    expect(asked).toEqual(['pool', DEFAULT_CONDITIONS.time]);
  });

  it("asks for the big-wave light's sky for the two waves that are drawn under it, the Canyon's and the Peeling tube's", async () => {
    const { SurfGame } = await import('../main');
    vi.stubGlobal('location', { search: '?waterMood=bold&poolSea=new' });
    const skyOf = async (spot: string, waves: string, graphics: object) => {
      const sky = (name: string) => ({ name, fetchAhead: async () => {} }), game = Object.assign(Object.create(SurfGame.prototype), { graphics, daySky: sky('day'), moodSky: sky('bold') });
      await game.fetchSkyAhead(spot, { ...DEFAULT_CONDITIONS, waves });
      return game.skyAhead.name;
    };
    try {
      const rich = { waterLook: 'rich' };
      expect([await skyOf('canyon', 'training', rich), await skyOf('canyon', 'peeling', rich), await skyOf('pool', 'peeling', rich), await skyOf('pool', 'training', rich)]).toEqual(['bold', 'bold', 'bold', 'day']);
      for (const graphics of [{ waterLook: 'classic' }, { waterLook: 'rich', bigWaveLight: false }]) for (const spot of ['canyon', 'pool']) expect(await skyOf(spot, 'peeling', graphics)).toBe('day');
    } finally { vi.unstubAllGlobals(); }
  });

  it('is the very sea its ride asks for, at every break, size, seed and tier', async () => {
    for (const settings of [pool, canyon]) {
      for (const tier of [undefined, async () => true, async () => false]) {
        const { seas, make } = yard(), ahead = new SeaAhead();
        void ahead.prepare(settings, 12, maker, make, tier);
        await turn();
        const made: SurfZoneHost[] = [];
        const factory = ahead.handingOver(maker, make);
        // The ride's own start, with the factory it is given; the sea never stands, so nothing is drawn.
        void new PhysicalMode(new Scene()).start(settings, 12, new WaterSurface(new FlatSurfaceSource()), {}, (config, extra) => { const host = factory(config, extra); made.push(host); return host; }, tier);
        await turn();
        expect(made).toEqual([seas[0].host]);
        expect(seas).toHaveLength(1);
        expect(seas[0].gone).toBe(false);
      }
    }
  });

  it('is handed over once, also while it is still being made', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    const prepared = ahead.prepare(pool, 1, maker, make);
    await turn();
    const { config, extra } = seas[0];
    expect(ahead.handingOver(maker, make)(config, extra)).toBe(seas[0].host);
    expect(ahead.handingOver(maker, make)(config, extra)).toBe(seas[1].host);
    ahead.letGo();
    seas[0].up();
    await prepared;
    expect(seas.map(({ gone }) => gone)).toEqual([false, false]);
  });

  it('is there for everybody who asked for it, while it was made and after', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    const asked = [ahead.prepare(pool, 1, maker, make)];
    await turn();
    asked.push(ahead.prepare(pool, 1, maker, make));
    await turn();
    seas[0].up();
    expect(await Promise.all(asked)).toEqual([true, true]);
    expect(await ahead.prepare(pool, 1, maker, make)).toBe(true);
    expect(seas).toHaveLength(1);
  });

  it('is let go when another is asked for, by the menus or by a ride; the menu’s own waves leave it', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    const first = ahead.prepare(pool, 1, maker, make);
    await turn();
    // The same again finds it.
    void ahead.prepare(pool, 1, maker, make);
    await turn();
    expect(seas).toHaveLength(1);
    void ahead.prepare(pool, 2, maker, make);
    await turn();
    seas[0].up();
    expect(await first).toBe(false);
    expect(seas.map(({ gone }) => gone)).toEqual([true, false]);
    const { config, extra } = seas[1];
    ahead.handingOver([false, 'auto', false], make, true)(config, extra);
    expect(seas[1].gone).toBe(false);
    ahead.handingOver([true, 'back', false], make)(config, extra);
    expect(seas[1].gone).toBe(true);
  });

  it('keeps lent water fresh', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    const prepared = ahead.prepare(pool, 1, maker, make);
    await turn();
    const { config, host, up } = seas[0];
    up();
    await prepared;
    let steps = 0;
    host.advance = (count) => { steps += count; };
    ahead.lending(maker, make)(config).advance(45);
    expect(steps).toBe(0);
    ahead.handingOver(maker, make)(config).advance(1);
    expect(steps).toBe(1);
  });

  it('also releases a wait before the worker exists', async () => {
    const { make } = yard(), ahead = new SeaAhead();
    const prepared = ahead.prepare(pool, 1, maker, make, () => new Promise(() => {}));
    ahead.letGo();
    expect(await Promise.race([prepared, turn()])).toBe(false);
  });

  it('releases all waiters on drop', async () => {
    const { make } = yard(), ahead = new SeaAhead();
    const first = ahead.prepare(pool, 1, maker, make);
    await turn();
    const second = ahead.prepare(pool, 1, maker, make);
    await turn();
    ahead.letGo();
    expect(await Promise.race([Promise.all([first, second]), turn()])).toEqual([false, false]);
  });

  it('is lent to the rehearsal of its ride, which cannot end it, and is then the ride’s', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    void ahead.prepare(pool, 1, maker, make);
    await turn();
    seas[0].up();
    const { config, extra, host } = seas[0];
    let level = '';
    Object.assign(host, { level: 'high', setParticleLevel(this: { level: string }, to: string) { this.level = to; level = to; } });
    const lent = ahead.lending(maker, make)(config, extra);
    lent.setParticleLevel('low');
    lent.dispose();
    expect([level, (host as unknown as { level: string }).level, lent.config === config, seas[0].gone]).toEqual(['low', 'low', true, false]);
    expect(ahead.handingOver(maker, make)(config, extra)).toBe(host);
    expect(seas).toHaveLength(1);
  });

  it('is not there when its worker failed', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead();
    const prepared = ahead.prepare(pool, 1, maker, make);
    await turn();
    seas[0].down();
    expect(await prepared).toBe(false);
    const { config, extra } = seas[0];
    expect(ahead.handingOver(maker, make)(config, extra)).toBe(seas[1].host);
  });

  it('is not there either once its worker has broken down after the start: neither for the menus nor for a ride', async () => {
    const { seas, make } = yard(), ahead = new SeaAhead(), broke = new Error('no number');
    const prepare = async () => {
      const prepared = ahead.prepare(pool, 1, maker, make);
      await turn();
      seas.at(-1)!.up();
      return prepared;
    };
    await prepare();
    Object.assign(seas[0].host, { broke });
    // Whoever was lent it sees it too.
    expect(ahead.lending(maker, make)(seas[0].config, seas[0].extra).broke).toBe(broke);
    expect([await prepare(), seas.map(({ gone }) => gone)]).toEqual([true, [true, false]]);
    Object.assign(seas[1].host, { broke });
    const { config, extra } = seas[1];
    expect(ahead.handingOver(maker, make)(config, extra)).toBe(seas[2].host);
    expect(seas.map(({ gone }) => gone)).toEqual([true, true, false]);
  });
});
