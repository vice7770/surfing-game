import { PerspectiveCamera, Vector2, Vector4, type RawShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { TUBE_LANE_STRIDE, TubeLine } from '../../wave/foamEngine/tubeLine';
import { tubeWaveOf } from '../../wave/foamEngine/tubePower';
import { POOL_BARREL_FACES, poolStraightAt, poolStraightDepth } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { POOL_PROFILE } from '../water/poolLight';
import { FoamLive, type FoamSea, type FoamWave } from './FoamLive';
import { glslProgram } from './glslTestSupport';
import { foamWaterPars, FoamPile } from './foamFill';
import { foamLanesOf, FoamLanes, withFoamLanes } from './foamLanes';
import { FoamMotion } from './foamMotion';
import { PIECES_LOOK } from './FoamPieces';
import { FoamStand } from './foamStand';
import { FOAM_STEP, FoamState } from './foamState';

/** The program's own cross-section, run here: its text made into a function. */
const level = new Function('smoothstep', 'abs', `${POOL_PROFILE.replace('float poolLevel( float d, vec4 a, vec4 b )', 'return function ( d, a, b )').replaceAll('float ', 'let ')}`)(
  (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, Math.abs,
) as (d: number, a: { x: number; y: number; z: number; w: number }, b: { x: number; y: number }) => number;

describe('the tube\'s water for the live foam', () => {
  it('is the wave\'s own, within a centimetre on the lanes and within a hand between them, from the shoulder to the bore', () => {
    const focus = poolStraightAt(40);
    for (const height of [POOL_BARREL_FACES.big, POOL_BARREL_FACES.small]) {
      const wave = new PoolWave(focus, height), line = new TubeLine(tubeWaveOf(wave), poolStraightDepth);
      const { lanes, columns } = line, S = TUBE_LANE_STRIDE;
      const worst = [0, 0];
      let met = 0;
      for (const time of [26.5, 27.6, 29.1]) {
        line.step(time, 1 / 60);
        for (let c = 0; c + 1 < columns.count; c += 1) for (const t of [0, 0.5]) {
          const [cx, h, front, down, bore, middle] = Array.from({ length: 6 }, (_, k) => lanes[c * S + k] * (1 - t) + lanes[(c + 1) * S + k] * t);
          if (Math.abs(lanes[(c + 1) * S] - lanes[c * S]) > 2) continue;
          const x = columns.from + (c + t) * columns.dx;
          for (let d = -6; d <= 8; d += 0.5) {
            if (cx + d > -45) continue;
            const off = Math.abs(level(d, { x: cx, y: h, z: front, w: down }, { x: bore, y: middle }) - wave.surfaceAt(x, cx + d, time));
            worst[2 * t] = Math.max(worst[2 * t], off);
            met += 1;
          }
        }
      }
      expect(met).toBeGreaterThan(5000);
      expect(worst[0], `${height} m`).toBeLessThan(0.01);
      // Half way between two lanes, where the wave's own ridge runs back fastest. The map is 20 cm off at its crest.
      expect(worst[1], `${height} m`).toBeLessThan(0.1);
    }
  });

  it('moves the pieces with the growing pile, both beside the rider and out on the rolling lumps', () => {
    const wave = new PoolWave({ x: 84.358, z: -200 }, 2, 'on'), line = new TubeLine(tubeWaveOf(wave), () => 2);
    const lanes = FoamLanes.forWave(line, wave);
    const card = glslProgram(`${withFoamLanes(foamWaterPars, true)}
float riseAt( vec2 xz ) { vec2 slope; return foamWaterAt( xz, slope ).y; }
float alongAt( vec2 xz ) { vec2 slope; foamWaterAt( xz, slope ); return slope.x; }
void main() {}`);
    card.set.foamWater({ width: 2, height: 2, data: new Float32Array(16) });
    card.set.waterGrid([0, 0, 1, 0]);
    card.set.waterGridSize([2, 2]);
    card.set.foamWaterLag(0);
    card.set.tubeShape(wave.tube!.shape);
    card.set.foamLanes(lanes.uniforms.foamLanes.value.image);
    card.set.foamLanesFrom(lanes.uniforms.foamLanesFrom.value.toArray());
    const x = 84.25, lane = x - wave.focus.x, eps = 0.00001;
    for (const [age, d] of [[1.06, 5.114], [1.65, 2], [2.4, 4], [3.1, -3]]) {
      const pass = wave.release(lane) + age, time = 5 + pass;
      const z = wave.focus.z + wave.skew * lane + wave.speed * pass + d;
      line.step(time, FOAM_STEP);
      lanes.send();
      for (const near of [true, false]) {
        if (near) wave.rider(x, z); else wave.rider();
        const rise = (wave.drawnAt(x, z, time + eps) - wave.drawnAt(x, z, time - eps)) / (2 * eps);
        const along = (wave.drawnAt(x + eps, z, time) - wave.drawnAt(x - eps, z, time)) / (2 * eps);
        expect(card.routines.riseAt(x, z)).toBeCloseTo(rise, 1);
        expect(card.routines.alongAt(x, z)).toBeCloseTo(along, 1);
      }
    }
    lanes.dispose();
  });

  it('comes to a program by its uniforms alone: without the lanes its text is left to the letter', () => {
    const text = 'float waterHeightAt( vec2 xz ) {\n  return 1.0;\n}\nvec4 foamWaterAt( vec2 xz, out vec2 slope ) {\n  return vec4( 0.0 );\n}';
    expect(foamLanesOf({ waterSurface: 0 })(text)).toBe(text);
    const lanes = new FoamLanes(new Float32Array(2 * TUBE_LANE_STRIDE), { from: 3, dx: 0.5, count: 2 });
    expect(lanes.uniforms.foamLanesFrom.value.toArray()).toEqual([3, 0.5, 1, 0]);
    const changed = foamLanesOf(lanes.uniforms)(text.split('\nvec4')[0]);
    // The map's own reader is still there for the water past the wave's stretch.
    expect(changed).toContain('float waterMapHeightAt( vec2 xz ) {\n  return 1.0;');
    expect(changed.split('float poolLevel(')).toHaveLength(2);
    expect(withFoamLanes('void main() {}')).toBe('void main() {}');
    expect(() => withFoamLanes(`${text}\n${text}`)).toThrow('once');
  });

  it('is what every pass of the foam reads there: the long step\'s, and the list of the pieces too', () => {
    const lanes = new FoamLanes(new Float32Array(2 * TUBE_LANE_STRIDE), { from: 3, dx: 0.5, count: 2 });
    const sea = { waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } };
    const front = { foamFront: { value: null }, foamFrontRows: { value: 0 } };
    for (const on of [true, false]) {
      const water = on ? { ...sea, ...lanes.uniforms } : sea;
      const motion = new FoamMotion(water as never, front as never);
      motion.readyLong();
      const { passes } = motion.parts;
      for (const name of ['motionLong', 'countLong']) {
        const { material: { vertexShader, fragmentShader }, uniforms } = (passes as Record<string, { material: RawShaderMaterial; uniforms: object }>)[name];
        expect((vertexShader + fragmentShader).includes('bool foamLaneAt('), name).toBe(on);
        expect('foamLanes' in uniforms, name).toBe(on);
      }
      const stand = new FoamStand(water as never, new FoamPile(new FoamState(), water as never, front as never).uniforms, PIECES_LOOK);
      const [[{ material, uniforms }]] = (stand as unknown as { passes: [{ material: RawShaderMaterial; uniforms: object }][] }).passes.slice(-1);
      expect(material.fragmentShader.includes('bool foamLaneAt(')).toBe(on);
      expect('foamLanes' in uniforms).toBe(on);
    }
  });

  it.each([1, 2] as const)('takes the written wave step by step, with %s of them in one step of the foam', (together) => {
    const seen: number[] = [], sent: number[] = [], long: (number | undefined)[] = [], nothing = () => undefined;
    const wave = { line: { step: (time: number) => { seen.push(Math.round(time / FOAM_STEP)); return 0; }, reset: nothing } } as unknown as FoamWave;
    const live = Object.assign(Object.create(FoamLive.prototype) as object, {
      wave, line: wave.line, lanes: { send: () => { sent.push(seen[seen.length - 1]); } }, pieces: { show: nothing, follow: nothing }, parts: { mass: true, thrown: true }, rows: { value: 0 }, thrown: new Float32Array(1 << 20),
      births: { step: () => 0, reset: nothing, fronts: 0 }, send: nothing, surface: { height: () => 0 }, time: 10 * FOAM_STEP, seaTime: 10 * FOAM_STEP, fresh: 0,
      motion: { filling: {}, readyLong: nothing, step: (...given: unknown[]) => { long.push((given[5] as { long?: number }).long); } },
    }) as unknown as FoamLive;
    live.takeTogether(together);
    const renderer = { domElement: { height: 720 } } as unknown as WebGLRenderer;
    for (const step of [12, 14]) live.update(renderer, { status: { seaTime: step * FOAM_STEP } } as FoamSea, new PerspectiveCamera());
    expect(seen).toEqual([11, 12, 13, 14]);
    // The card has the wave as it stands at the step's end.
    expect(sent).toEqual(together === 2 ? [12, 14] : [11, 12, 13, 14]);
    expect(long).toEqual(together === 2 ? [2, 2] : [undefined, undefined, undefined, undefined]);
  });
});
