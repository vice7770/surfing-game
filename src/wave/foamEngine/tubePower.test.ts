import { describe, expect, it } from 'vitest';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { poolStraightAt, poolStraightDepth } from '../pool';
import { PoolWave } from '../pool/PoolWave';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import { FOAM_DECAY } from '../SurfZoneSimulation';
import type { LipImpact } from '../SprayCloud';
import { pulseEnergy, TUBE_POWER, TubePower } from './tubePower';

const DT = 1 / 60;
const focus = poolStraightAt(40);

/** Follow the sections at `along`, m from the wave's focus, from before their lip is thrown until they have broken. */
function follow(height: number, along: readonly number[]) {
  const wave = new PoolWave(focus, height);
  const power = new TubePower(wave, poolStraightDepth, { nx: along.length, dx: 1, xCenters: along.map((x) => focus.x + x) });
  const steps: { lip: number[]; pulse: number[]; since: number[] }[] = [];
  const passes = (x: number) => 25 + (height === 1.8 ? 1.1 : 1.6) - x / 5.5;
  for (let time = passes(Math.max(...along)) - 1; time < passes(Math.min(...along)) + 7; time += DT) {
    power.step(time, DT);
    steps.push({ lip: [...power.lip], pulse: [...power.pulse], since: along.map((_, c) => (power.breaks[c] ? time - power.landedAt[c] : -1)) });
  }
  return { wave, power, steps };
}

describe.each([1.8, 1.5])('the power of the %s m tube', (height) => {
  it('knows the written pulse\'s energy', () => {
    const wave = new PoolWave(focus, height);
    for (const x of [-100, -70, -30, 0]) for (const age of [-3, 0, 0.4, 0.8]) {
      const time = 25 + (height === 1.8 ? 1.1 : 1.6) + age - x / 5.5;
      const { crest, height: high, depression } = wave.sectionAt(focus.x + x, time);
      const said = pulseEnergy(high, depression);
      let sum = 0;
      const dz = 0.02;
      for (let d = -19 + dz / 2; d < 19; d += dz) sum += wave.surfaceAt(focus.x + x, crest + d, time) ** 2 * dz;
      expect(said / (1025 * 9.81 * sum), `x ${x}, age ${age}`).toBeCloseTo(1, 2);
    }
  });

  it('gives each landing the energy of the water the pool lands there, in the same step', () => {
    // The pool lands its sheet in lanes 0.24 m wide.
    const lanes = [-292, -291, -290, -125, -124, -40, 0];
    const wave = new PoolWave(focus, height);
    const solver = new ShallowWaterSolver({ nx: 9, xMin: focus.x - 80, dx: 20, zEdges: uniformEdges(-230.5, -100.5, 130), xBoundary: 'open' }, () => 3);
    const breaking = new Float64Array(solver.h.length);
    const foam = new FoamField(solver, FOAM_DECAY.pool);
    const aeration = new AerationField(solver);
    const impacts: LipImpact[] = [];
    const power = new TubePower(wave, poolStraightDepth, { nx: lanes.length, dx: 0.24, xCenters: lanes.map((lane) => focus.x + lane * 0.24) });
    let landings = 0;
    for (let n = 0; n < 60 * 20; n += 1) {
      const time = solver.time = 24 + n * DT;
      impacts.length = 0;
      wave.update(solver, breaking, foam, impacts, DT, aeration);
      power.step(time, DT);
      lanes.forEach((lane, c) => {
        const hit = impacts.find((p) => Math.abs(p.x - (focus.x + lane * 0.24)) < 1e-6);
        if (!hit) { expect(power.lip[c]).toBe(0); return; }
        landings += 1;
        const all = (0.5 * 1025 * hit.volume * (hit.vy ** 2 + hit.vz ** 2)) / (DT * 0.24);
        const part = Math.min(1, (time - power.landedAt[c]) / DT);
        expect(power.lip[c]).toBeCloseTo(TUBE_POWER.kept * all * part, 3);
      });
    }
    expect(landings).toBeGreaterThan(7 * 30);
  });

  it('gives nothing before the touchdown, and over the section\'s life what its wave has lost', () => {
    for (const x of [-110, -90, -70, -50, 0, 10, 20]) {
      const { wave, power, steps } = follow(height, [x]);
      let sum = 0;
      let landed = false;
      for (const s of steps) {
        landed ||= s.since[0] >= 0;
        if (!landed) expect(s.lip[0] + s.pulse[0]).toBe(0);
        sum += (s.lip[0] + s.pulse[0]) * DT;
      }
      const at = (since: number) => wave.sectionAt(focus.x + x, power.landedAt[0] + since);
      const energy = (since: number) => pulseEnergy(at(since).height, at(since).depression);
      const thrown = at(0).lip / at(0).height;
      expect(sum).toBeCloseTo(power.landed[0] + power.given[0], 6);
      // Never more than the wave has lost by the time it runs on unbroken, thrown whole or in part.
      expect(sum / (thrown * (energy(0) - energy(5))), `at ${x}`).toBeLessThan(1.01);
      // And all of what it lost while it broke, where the machine lets no crest down and the lip alone is not more than that.
      if (power.share[0] > 0) expect(Math.abs(sum / power.loses[0] - 1), `at ${x}`).toBeLessThan(0.01);
      if (x < -45) expect(Math.abs(power.loses[0] / (thrown * (energy(0) - energy(power.endsAt[0] - power.landedAt[0]))) - 1), `at ${x}`).toBeLessThan(0.02);
    }
  });

  it('gives a wave no foam for a crest that is only let down', () => {
    // A pulse that keeps its lip's share of its height is not spent, however low it goes.
    const real = new PoolWave(focus, height);
    const low = {
      height, focus, surfaceAt: () => 0,
      sectionAt: (x: number, time: number) => {
        const p = { ...real.sectionAt(x, time) };
        const down = 1 - 0.5 * Math.min(1, Math.max(0, p.age - 2) / 1.5);
        return { ...p, height: p.height * down, lip: p.lip * down, depression: p.depression * down };
      },
    };
    const x = focus.x - 70;
    const plain = new TubePower(real, () => 0.9, { nx: 1, dx: 1, xCenters: [x] });
    const let_ = new TubePower(low, () => 0.9, { nx: 1, dx: 1, xCenters: [x] });
    for (let time = 36; time < 45; time += DT) { plain.step(time, DT); let_.step(time, DT); }
    expect(let_.landed[0]).toBeCloseTo(plain.landed[0], 0);
    expect(let_.loses[0]).toBeLessThan(plain.loses[0]);
    const lost = (wave: { sectionAt(x: number, time: number): { height: number; depression: number } }) => {
      const e = (since: number) => { const p = wave.sectionAt(x, plain.landedAt[0] + since); return pulseEnergy(p.height, p.depression); };
      return e(0) - e(3);
    };
    // It loses more energy than the plain one, and breaks less of it.
    expect(lost(low)).toBeGreaterThan(lost(real));
  });

  it('throws its splash as the advisor worked it out', () => {
    const { power } = follow(height, [-70]);
    const table = height === 1.8
      ? [[0.1, 0.58], [0.3, 1.45], [0.6, 2.02], [1, 1.9], [1.4, 0.64]]
      : [[0.1, 0.53], [0.3, 1.28], [0.6, 1.69], [1, 1.67], [1.4, 0.78]];
    for (const [since, top] of table) expect(Math.abs(power.splash(0, since) - top), `${since} s: ${power.splash(0, since).toFixed(2)} for ${top}`).toBeLessThan(0.1 * top);
    expect(power.splash(0, 0)).toBe(0);
    expect(power.splash(0, 2)).toBe(0);
  });
});

describe('the big wave\'s run-out', () => {
  it('gets a tenth of the landing where its crest is let down before the lip lands, and nothing for the letting down', () => {
    const { power } = follow(1.8, [-70, -30, -20]);
    for (const c of [1, 2]) {
      expect(power.landed[c]).toBeLessThan(0.12 * power.landed[0]);
      expect(power.landed[c] + power.given[c]).toBeLessThan(0.25 * (power.landed[0] + power.given[0]));
      expect(power.cover[c]).toBeLessThan(0.5);
    }
    expect(power.cover[0]).toBe(1);
  });
});
