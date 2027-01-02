import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { HEAT, clothOf, toesTo, heat, heatTaken, limbOf } from '../character/pressureMap';
import { BONES } from './humanoidBones';
import { BODY_MASS, GRAVITY, PLACES, WORKS } from './bodyLoad';
import { LivePressure } from './livePressure';

// A surfer standing square across the board, nose along +z, the left foot in front, toes toward -x; mirrored for goofy.
const STANDING: Record<string, [number, number, number]> = {
  hips: [0.06, 0.95, 0], neck: [0.05, 1.45, 0], head: [0.05, 1.5, 0], 'shoulder left': [0.05, 1.4, 0.18], 'shoulder right': [0.05, 1.4, -0.18], 'elbow left': [0.05, 1.12, 0.22], 'elbow right': [0.05, 1.12, -0.22],
  'hand left': [0, 0.88, 0.24], 'hand right': [0, 0.88, -0.24], 'knuckle left': [0, 0.8, 0.24], 'knuckle right': [0, 0.8, -0.24], 'hip left': [0.06, 0.92, 0.09], 'hip right': [0.06, 0.92, -0.09],
  'knee left': [-0.02, 0.5, 0.2], 'knee right': [-0.02, 0.5, -0.2], 'ankle left': [0.06, 0.085, 0.3], 'ankle right': [0.06, 0.085, -0.3], 'toe left': [-0.08, 0.03, 0.3], 'toe right': [-0.08, 0.03, -0.3],
};
const swap = (name: string) => name.replace(/left|right/, (s) => (s === 'left' ? 'right' : 'left'));
const places = (goofy = false) => PLACES.flatMap((name) => { const [x, y, z] = STANDING[goofy ? swap(name) : name]; return goofy ? [-x, y, z] : [x, y, z]; });
const WEIGHT = BODY_MASS * GRAVITY;
const ride = (front: number, { goofy = false, steps = 60, force = WEIGHT, x = -0.02 } = {}) => {
  const live = new LivePressure(); let now;
  for (let i = 0; i < steps; i += 1) now = live.update(places(goofy), { force: [0, force, 0], place: [goofy ? -x : x, 0, 0], front }, [0, 0, 0], [0, 0, 0, 1], goofy, i / 60);
  return { live, now: now! };
};

describe('the pressure map while playing', () => {
  it('tells one body weight and the front share for a surfer who stands still', () => {
    const { now } = ride(0.55);
    expect(now.load).toBeCloseTo(1, 6);
    expect(now.front).toBeCloseTo(0.55, 6);
    for (const k of WORKS) expect(now.share[k], k).toBeLessThan(0.45);
  });
  it('puts the weight on the front leg, which is the right one for a goofy surfer', () => {
    const regular = ride(0.9).now, goofy = ride(0.9, { goofy: true }).now;
    expect(regular.share['knee left'] + regular.share['ankle left']).toBeGreaterThan(regular.share['knee right'] + regular.share['ankle right']);
    for (const k of WORKS) expect(goofy.share[swap(k) as typeof k], k).toBeCloseTo(regular.share[k], 6);
    for (const k of [0, 1]) expect(goofy.along[k]).toBeCloseTo(regular.along[k], 6);
  });
  it('tells toes from heels', () => {
    expect(ride(0.5, { x: -0.06 }).now.along[0]).toBeGreaterThan(ride(0.5, { x: 0.04 }).now.along[0] + 0.3);
  });
  it('is grey as soon as nothing is told, and starts afresh', () => {
    const { live } = ride(0.9);
    expect(live.update(places(), undefined, [0, 0, 0], [0, 0, 0, 1], false, 1)).toBeUndefined();
    expect(live.now).toBeUndefined();
    const again = live.update(places(), { force: [0, WEIGHT / 2, 0], place: [0, 0, 0], front: 0.1 }, [0, 0, 0], [0, 0, 0, 1], false, 1.02)!;
    expect(again.load).toBeCloseTo(0.5, 6); expect(again.front).toBeCloseTo(0.1, 6);
  });
  it('keeps its picture in a pause and lasts through a surfer in the air', () => {
    const { live, now } = ride(0.5);
    expect(live.update(places(), { force: [0, 9999, 0], place: [0, 0, 0], front: 1 }, [0, 0, 0], [0, 0, 0, 1], false, 59 / 60)).toBe(now);
    const air = ride(0.5, { force: 0 }).now;
    expect(air.load).toBe(0);
    for (const k of WORKS) expect(Number.isFinite(air.share[k]), k).toBe(true);
  });
  it('costs far less than its share of a picture', () => {
    const live = new LivePressure(), p = places(); let best = Infinity;
    for (let round = 0; round < 8; round += 1) {
      const from = performance.now();
      for (let i = 0; i < 200; i += 1) live.update(p, { force: [0, WEIGHT, 0], place: [0, 0, 0], front: 0.5 }, [0, 0, 0], [0, 0, 0, 1], false, (round * 200 + i) / 60);
      best = Math.min(best, (performance.now() - from) / 200);
    }
    console.log('ms a picture', best);
    expect(best).toBeLessThan(0.15);
  });
});

describe('the colours of the pressure map', () => {
  it('are the scale of the clips’ painter', () => {
    const source = readFileSync(new URL('../../../docs/research/pressure-map/tools/paint.py', import.meta.url), 'utf8').match(/^STOPS = \[(.*)\]$/m)![1];
    expect([...source.matchAll(/\(([\d.]+), \((\d+), (\d+), (\d+)\)\)/g)].map((m) => m.slice(1).map(Number))).toEqual(HEAT.map((row) => [...row]));
    expect(heat(0)).toEqual([196, 196, 196]); expect(heat(7)).toEqual([122, 8, 10]);
  });
  it('lie on the joint that works, and never on the face', () => {
    const at: Record<string, Vector3> = { [BONES.hips]: new Vector3(0, 1, 0), [BONES.neck]: new Vector3(0, 1.5, 0), [BONES.arm.left]: new Vector3(0.18, 1.4, 0), [BONES.arm.right]: new Vector3(-0.18, 1.4, 0), [BONES.foreArm.left]: new Vector3(0.45, 1.4, 0),
      [BONES.upLeg.left]: new Vector3(0.09, 0.95, 0), [BONES.upLeg.right]: new Vector3(-0.09, 0.95, 0), [BONES.leg.left]: new Vector3(0.09, 0.5, 0), [BONES.foot.left]: new Vector3(0.09, 0.08, 0), [BONES.toe.left]: new Vector3(0.09, 0.03, 0.14) };
    const taken = (p: Vector3, bone: string) => Object.fromEntries(Array.from(heatTaken(p, limbOf(bone), (name) => at[name])).map((v, i) => [WORKS[i] ?? 'painted', v]));
    const thigh = taken(new Vector3(0.09, 0.57, 0), BONES.upLeg.left);
    expect(thigh['knee left']).toBeGreaterThan(0.95); expect(thigh['hip left']).toBeLessThan(0.05); expect(thigh['knee right']).toBe(0);
    expect(taken(new Vector3(0.09, 0.29, 0), BONES.leg.left)['ankle left']).toBeGreaterThan(0.95);
    expect(taken(new Vector3(0, 1.09, -0.1), BONES.hips).back).toBeGreaterThan(0.95);
    expect(Object.values(taken(new Vector3(0, 1.6, 0), BONES.head)).every((v) => v === 0)).toBe(true);
  });

  it('keeps the surfer dressed: every material of the surfer says where it is cloth', () => {
    const body = readFileSync('src/scene/character/surferMaterial.ts', 'utf8'), loose = readFileSync('src/scene/character/clothMaterial.ts', 'utf8');
    expect(clothOf(loose).cover).toBe('1.0');
    // What the map asks the body's shader for is there by these names, at the outermost level of its main.
    const { cover, edge, seam } = clothOf(body);
    expect(cover).toContain('garmentA + garmentB'); expect(edge).toContain('vCoverage.x');
    for (const name of ['float garmentA =', 'float garmentB =', `float ${seam} =`]) expect(body).toContain(name);
    expect(clothOf('void main() {}').cover).toBe('0.0');
  });

  it('draws the soles from above: a regular surfer has the toes to the right of the nose, a goofy one to the left', () => {
    for (const goofy of [false, true]) {
      const at = places(goofy), x = (name: string) => at[PLACES.indexOf(name as never) * 3], foot = goofy ? 'right' : 'left';
      // Nose along +z and up along +y: the right hand of someone who looks at the nose is toward -x.
      expect(Math.sign(-(x(`toe ${foot}`) - x(`ankle ${foot}`)))).toBe(toesTo(goofy));
    }
  });
});
