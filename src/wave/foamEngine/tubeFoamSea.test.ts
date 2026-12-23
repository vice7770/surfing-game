import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { foamColumnWidth } from '../../scene/water/foamEngine';
import { SurfZoneRunner } from '../SurfZoneRunner';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE } from './foamSections';

type Any = any;
function pool(search: string) {
  vi.stubGlobal('location', { search });
  const settings = physicalSettingsFor('pool', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'peeling' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, false, { stage: 2, compute: 'cpu' });
  vi.unstubAllGlobals();
  return config;
}

const differ = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) return true;
  return false;
};

describe('?foamEngine=on in the Wave Pool\'s peeling tube', () => {
  afterEach(() => vi.unstubAllGlobals());

  // Two lines of PoolRide.test.ts: `draw` stays under the lip for five seconds, `straight` stalls and falls.
  it.each(['stays', 'falls'] as const)('leaves the wave, its sheet and the surfer as they were to the last bit: a ride that %s', (line) => {
    const start = (search: string) => {
      const runner = SurfZoneRunner.forWorker(pool(search), { rider: true });
      runner.setSprayEnabled(false);
      return { runner, buffers: runner.createBuffers() };
    };
    const off = start('');
    const on = start('?foamEngine=on');
    expect(off.runner.simulation.tubeFoam).toBeUndefined();
    expect(off.buffers.foamSections).toBeUndefined();
    expect(on.runner.simulation.foamEngine).toBeUndefined();
    const told = (runner: SurfZoneRunner): Record<string, ArrayLike<number>> => {
      const { simulation: sim, session } = runner as Any;
      const { board, rider, surfer } = session;
      return {
        h: sim.solver.h, qx: sim.solver.qx, qz: sim.solver.qz, breaking: sim.breaking.strength, dense: sim.foam.dense, lace: sim.foam.residual,
        air: sim.aeration.air, turbulence: sim.aeration.turbulence,
        lips: sim.lipImpacts.flatMap((p: Any) => [p.x, p.y, p.z, p.volume, p.vy, p.vz]),
        rollers: sim.poolWave.rollers.flatMap((p: Any) => [p.x, p.y, p.z, p.area]),
        board: [...board.position.toArray(), ...board.velocity.toArray(), ...board.orientation.toArray()],
        rider: [rider.attached ? 1 : 0, rider.balanceReserve ?? -1, ...surfer.nodes.flatMap((n: Any) => n.position.toArray())],
      };
    };
    const pop = 224;
    let covered = 0;
    let upright = 0;
    let fell = false;
    let landed = 0;
    for (let f = 0; f <= pop + 372; f += 1) {
      const steer = f >= 308 && f < 341 ? -0.24 : line === 'stays' && f >= 405 ? (f < 497 ? -0.38 : 0.18) : 0;
      const input = { paddle: f < pop, sprint: f >= 36 && f < pop, popUp: f === pop, steer, trim: 0, crouch: 0, compress: f >= pop + 84 ? 1 : 0, retry: false };
      for (const { runner } of [off, on]) runner.advance(1, { ...input });
      // A page that draws now and then, unevenly.
      if (f % 7 === 0) {
        off.runner.fill(off.buffers);
        on.runner.fill(on.buffers);
        const { foamSections, foamSectionCount } = on.buffers;
        for (let n = 0; n < foamSectionCount!; n += 1) if (foamSections![n * FOAM_SECTION_STRIDE + F.stage] === FOAM_STAGE.impact) landed += 1;
      }
      const a = told(off.runner);
      const b = told(on.runner);
      for (const name of Object.keys(a)) if (differ(a[name], b[name])) throw new Error(`${name} differs at frame ${f}`);
      const { phase, rider } = on.runner.session as Any;
      if (phase === 'standing') upright += 1;
      if (rider.covered) covered += 1;
      fell ||= phase === 'fallen';
    }
    expect(landed).toBeGreaterThan(100);
    if (line === 'stays') {
      expect(upright / 60).toBeGreaterThanOrEqual(5);
      expect(covered / 60).toBeGreaterThan(2.5);
    } else expect(fell).toBe(true);
  }, 600_000);

  it('is made only with the switch on, and says how wide its columns are', () => {
    expect(pool('').foamEngine).toBeUndefined();
    expect(pool('?foamEngine=on').foamEngine).toBe('on');
    expect(foamColumnWidth(pool('?foamEngine=on'))).toBe(0.5);
    expect(foamColumnWidth({ spot: 'canyon', dx: 1 })).toBe(1);
    expect(foamColumnWidth(undefined)).toBe(1);
  });
});
