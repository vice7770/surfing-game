import { describe, expect, it } from 'vitest';
import { FOAM_WAVES, FoamWave, FoamWaveFront } from '../../dev/foamLiveWave';
import { createSteepUniforms, steepLook } from '../water/steepGlsl';
import { bornHalfWay } from './foamLong';
import { FoamMotion } from './foamMotion';
import { FOAM_LIVE_PLACES, FOAM_STEP } from './foamState';
import { foamCard } from './glslTestSupport';

const wave = () => new FoamWave(FOAM_WAVES.weak, 3);
/** Drops thrown in both halves of a picture, well over the water. */
const thrownIn = (half: number) => Array.from({ length: 3 }, (_, k) => [k - 1 + 0.3 * half, 3 + 0.2 * k, 4 + half, 0.03 + 0.005 * k, 0.5 * k, 2 + half, 3, 3.1 + 0.2 * k]).flat();
/** 12 steps of 1/60 s of the thrown ones alone, one by one or two together, and where they are then. */
function flight(long: boolean, pictures = 6) {
  const sea = wave(), front = new FoamWaveFront(sea, 4), card = foamCard();
  const motion = new FoamMotion(sea.uniforms as never, { ...front.uniforms, foamFrontRows: { value: 0 } } as never);
  sea.at(0);
  for (let n = 0; n < pictures; n += 1) {
    const at = (2 * n + 2) * FOAM_STEP, eye = { x: 0, y: 3, z: 10 }, [first, second] = [0, 1].map((half) => (n < 2 ? thrownIn(half) : []));
    if (long) {
      const rows = new Float32Array([...first, ...second]);
      bornHalfWay(rows, first.length / 8, rows.length / 8, 8, FOAM_STEP);
      motion.step(card.renderer, at, rows, rows.length / 8, eye, { fresh: n ? 2 * FOAM_STEP : 0, long: 2 });
    } else [first, second].forEach((rows, half) => motion.step(card.renderer, at + (half - 1) * FOAM_STEP, new Float32Array(rows), rows.length / 8, eye, { fresh: half ? 'same' : n ? 2 * FOAM_STEP : 0 }));
  }
  const place = card.read(motion.state.present.textures[0]);
  return Array.from({ length: FOAM_LIVE_PLACES }, (_, n) => [...place.subarray(4 * n, 4 * n + 4)]).filter((at) => at[3] >= 0);
}

describe('one step of the foam for a picture', () => {
  it('lets what flies fly as two steps do', () => {
    const [one, two] = [flight(true), flight(false)];
    expect(one).toHaveLength(12);
    expect(two).toHaveLength(12);
    // A millimetre and a half on three metres of way; the age of those born half way is a sixtieth ahead.
    one.forEach((at, n) => { for (let c = 0; c < 3; c += 1) expect(Math.abs(at[c] - two[n][c])).toBeLessThan(0.0015); expect(at[3] - two[n][3]).toBeGreaterThan(-1e-6); expect(at[3] - two[n][3]).toBeLessThan(FOAM_STEP + 1e-6); });
  }, 600000);

  it('leaves the programs of today as they are, and changes both kinds, with the steep wall and without', () => {
    const { on } = steepLook;
    try {
      for (const steep of [false, true]) {
        steepLook.on = steep;
        const sea = wave(), motion = new FoamMotion({ ...sea.uniforms, ...(steep ? createSteepUniforms() : {}) } as never, new FoamWaveFront(sea, 4).uniforms as never);
        const text = () => Object.fromEntries(Object.entries(motion.parts.passes).map(([name, { material }]) => [name, material.vertexShader + material.fragmentShader]));
        const before = text();
        motion.readyLong();
        const { motionLong, countLong, ...after } = text();
        expect(after).toEqual(before);
        expect(motionLong.includes('onWall')).toBe(steep);
        expect(motionLong).toContain('for ( int part = 0; part < 2; part ++ )');
        expect(countLong).toContain('foamHalf * texelFetch( foamMove, at, 0 ).xyz');
      }
    } finally { steepLook.on = on; }
  });

  it('gives the far fronts as many looks in one step as two steps do, and leaves those of a short step', () => {
    // One front 5 m before the eye and one 100 m away, with as much foam.
    const sea = wave(), front = new FoamWaveFront(sea, 2), card = foamCard(), rows = (front.uniforms.foamFront.value.image as { data: Float32Array }).data;
    front.update(0);
    for (const [n, z] of [[0, 5], [1, 100]]) { rows[16 * n] = 0; rows[16 * n + 1] = z; }
    const shares = (long?: number) => {
      const motion = new FoamMotion(sea.uniforms as never, front.uniforms as never), eye = { x: 0, y: 0, z: 0 };
      motion.step(card.renderer, 1, new Float32Array(8), 0, eye, long ? { fresh: 2 * FOAM_STEP, long } : {});
      const picks = (motion.parts.passes.motion.uniforms.foamPicks.value.image as { data: Float32Array }).data;
      expect(picks[0]).toBe(0);
      return { near: picks[1], needs: motion.needs };
    };
    const today = shares(), left = shares(1), long = shares(2), far = (near: number) => (1 - near) / near;
    expect(left).toEqual(today);
    expect(far(long.near) / far(today.near)).toBeCloseTo(2, 1);
    expect(long.near / today.near).toBeGreaterThan(0.995);
    // How large the ring is opened does not change.
    expect(long.needs).toBe(today.needs);
  }, 600000);

  it('takes a step of 1/60 s that is left over, too', () => {
    const sea = wave(), front = new FoamWaveFront(sea, 4), card = foamCard(), motion = new FoamMotion(sea.uniforms as never, front.uniforms as never);
    let time = 0;
    for (const long of [2, 1, 2]) {
      time += long * FOAM_STEP;
      sea.at(time);
      front.update(time);
      motion.step(card.renderer, time, new Float32Array(8), 0, { x: 0, y: 3, z: sea.crest + 30 }, { middle: { x: 0, z: sea.crest }, fresh: long * FOAM_STEP, long });
      expect(motion.parts.passes.motionLong.uniforms.step_.value).toBeCloseTo((long * FOAM_STEP) / 2, 12);
      expect(motion.parts.passes.countLong.uniforms.foamHalf.value).toBeCloseTo((long * FOAM_STEP) / 2, 12);
    }
    const place = card.read(motion.state.present.textures[0]);
    expect(place.every(Number.isFinite)).toBe(true);
    expect(place.some((v, n) => n % 4 === 3 && v >= 0)).toBe(true);
  }, 600000);
});
