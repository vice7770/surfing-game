import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fallBodySwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { DetachedSurfer, type BodyWaterField } from './DetachedSurfer';
import { FallMuscles, POSTURES, type Feeling } from './fallMuscles';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { ChopWater } from './testing/ChopWater';

const STEP = 1 / 60;
const FOAM: Feeling = { since: 1, wet: 1, push: 0, calm: 0, white: 0.2, opens: false, swims: false, headOut: false };
/** The seven points standing up, about the origin, turning at `spin` rad/s about the body's left. */
function body(spin = 0) {
  const surfer = new DetachedSurfer();
  surfer.start({ center: new Vector3(), orientation: new Quaternion(), velocity: new Vector3(1, 2, 3), angularVelocity: new Vector3(spin, 0, 0) });
  const muscles = new FallMuscles(); muscles.start(surfer.nodes);
  return { parts: surfer.nodes, surfer, muscles };
}
type Parts = ReturnType<typeof body>['parts'];
const momentum = (parts: Parts) => parts.reduce((sum, p) => sum.addScaledVector(p.velocity, p.mass), new Vector3());
const centre = (parts: Parts) => parts.reduce((sum, p) => sum.addScaledVector(p.position, p.mass / 73), new Vector3());
const turning = (parts: Parts) => { const c = centre(parts); return parts.reduce((sum, p) => sum.add(p.position.clone().sub(c).cross(p.velocity).multiplyScalar(p.mass)), new Vector3()); };
/** How spread the body is about its left, kg·m². */
const spread = (parts: Parts) => { const c = centre(parts); return parts.reduce((sum, p) => sum + p.mass * ((p.position.y - c.y) ** 2 + (p.position.z - c.z) ** 2), 0); };
const fly = ({ parts, muscles }: ReturnType<typeof body>, seconds: number, feels: (t: number) => Partial<Feeling> = () => ({})) => {
  for (let t = 0; t < seconds; t += STEP) { muscles.step(STEP, parts, { ...FOAM, since: t + STEP, ...feels(t) }); for (const p of parts) p.position.addScaledVector(p.velocity, STEP); }
};

describe('the fallen body has muscles (`?fallBody=muscles`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its value, off by default and pinned off online', () => {
    expect(fallBodySwitch('?fallBody=muscles')).toEqual({ fallBody: 'muscles' });
    for (const search of ['', '?fallBody', '?fallBody=', '?fallBody=on', '?fallBody=off']) expect(fallBodySwitch(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&fallBody=muscles' });
    expect(surfZoneConfigFor(settings, 5, false).fallBody).toBe('muscles');
    expect(surfZoneConfigFor(settings, 5, false, { fallBody: undefined }).fallBody).toBeUndefined();
  });

  it('pulls only inside itself: a body in the air keeps its speed and its turning, however it folds', () => {
    const one = body(2), speed = momentum(one.parts), turn = turning(one.parts);
    fly(one, 1);
    expect(momentum(one.parts).distanceTo(speed)).toBeLessThan(1e-9);
    // The points move in steps, so the turning drifts by a little as they come in.
    expect(turning(one.parts).distanceTo(turn)).toBeLessThan(0.05 * turn.length());
  });

  it('in white water it folds into a loose ball, and so turns faster; in clear water, able to swim, it opens', () => {
    const one = body(2), wide = spread(one.parts);
    fly(one, 1);
    expect(spread(one.parts)).toBeLessThan(0.75 * wide);
    expect(turning(one.parts).length() / spread(one.parts)).toBeGreaterThan(1.3 * 2);
    expect(one.muscles.share.ball).toBeGreaterThan(0.95);
    fly(one, 1.5, () => ({ since: 3, white: 0, calm: 1 }));
    expect(one.muscles.share.open).toBeGreaterThan(0.95);
    expect(spread(one.parts)).toBeGreaterThan(0.9 * wide);
    // Asked for the way up, it opens in foam it can swim in too.
    const asked = body(); fly(asked, 1.5, () => ({ since: 2, calm: 1, opens: true }));
    expect(asked.muscles.share.open).toBeGreaterThan(0.95);
  });

  it('thrown, the hand on the side it falls to reaches down, the other goes up, before both come to the head', () => {
    for (const way of [1, -1]) {
      const one = body(), left = Math.sign(one.parts[3].position.x - one.parts[4].position.x);
      for (const p of one.parts) p.velocity.x += way * left * 4 * (p.position.y + 1);
      one.muscles.start(one.parts);
      expect(one.muscles.side).toBe(way > 0 ? 'left' : 'right');
      fly(one, 0.27, () => ({ wet: 0, white: 0 }));
      const [low, high] = way > 0 ? [3, 4] : [4, 3], along = (i: number) => one.parts[i].position.clone().sub(one.parts[1].position).dot(new Vector3(0, 1, 0).applyQuaternion(one.muscles.turn));
      // The points are the arms' middles: the hands are twice as far apart.
      expect(along(high) - along(low)).toBeGreaterThan(0.15);
    }
  });

  it('opening, one hand reaches up for the light as far as a shoulder goes: never behind the back', () => {
    for (const lean of [-80, -30, 30, 80]) for (const about of [new Vector3(1, 0, 0), new Vector3(0, 0, 1)]) {
      const surfer = new DetachedSurfer(), muscles = new FallMuscles();
      surfer.start({ center: new Vector3(), orientation: new Quaternion().setFromAxisAngle(about, (lean * Math.PI) / 180), velocity: new Vector3(), angularVelocity: new Vector3() });
      muscles.start(surfer.nodes); fly({ parts: surfer.nodes, surfer, muscles }, 2, () => ({ since: 3, white: 0, calm: 1 }));
      const chest = surfer.nodes[1].position, high = Math.max(...[3, 4].map((i) => 2 * (surfer.nodes[i].position.y - chest.y)));
      const [front, spine] = [new Vector3(0, 0, 1), new Vector3(0, 1, 0)].map((way) => way.applyQuaternion(muscles.turn).y);
      // On its belly the light is behind it: the arm goes along the spine.
      expect(high, `${lean} about ${about.toArray()}`).toBeGreaterThan(front < -0.3 ? 0.5 * spine - 0.1 : 0.35);
    }
  });

  it('has the same places for both sides of the body in every posture but the first', () => {
    for (const [name, places] of Object.entries(POSTURES)) {
      if (name === 'thrown') continue;
      for (const [left, right] of [[3, 4], [5, 6]]) for (const k of [0, 1, 2]) expect(places[left * 3 + k], name).toBeCloseTo(k === 0 ? -places[right * 3] : places[right * 3 + k], 12);
    }
  });

  it('floats as high as the body without them', () => {
    const still: BodyWaterField = { sampleAt: (_p, out) => { out.surfaceY = 0; out.bedY = -20; out.wet = true; out.outsideDomain = false; out.breaking = 0; out.voidFraction = 0; out.flow.set(0, 0, 0); } };
    const rest = (muscles: boolean) => {
      const surfer = new DetachedSurfer(); if (muscles) surfer.muscles = new FallMuscles();
      surfer.start({ center: new Vector3(0, -1, 0), orientation: new Quaternion(), velocity: new Vector3(), angularVelocity: new Vector3() });
      for (let n = 0; n < 1200; n += 1) surfer.step(STEP, still, { stroke: false, steer: 0 });
      return surfer.centerOfMass().y;
    };
    expect(Math.abs(rest(true) - rest(false))).toBeLessThan(0.3);
    expect(rest(true)).toBeGreaterThan(-0.6);
  });

  it('swims stretched out with the face to the water, at the pace of a crawl, whatever way up the fall left it', () => {
    // On still water and through a wind chop; without a posture and a turning of its own it swam on its back at 0.5 m/s, the head under.
    for (const chop of [false, true]) {
      const session = new RideSession({ fallUp: 'on', fallBody: 'muscles' }), water = chop ? new ChopWater(1, 1) : new PlaneWater({ depth: 3 }), { surfer } = session, m = new Vector3();
      const next = (input: RideInput) => { session.step(STEP, water, input); if (water instanceof ChopWater) water.advance(STEP); };
      session.reset(new Vector3(), 0, water);
      for (let i = 0; i < 60; i += 1) next({ paddle: false, popUp: false, steer: 0 });
      session.separate('balance');
      let along = 0, time = 0, under = 0, down = 0;
      for (let n = 0; n < 12 / STEP; n += 1) {
        const off = Math.PI - surfer.heading;
        next({ paddle: true, popUp: false, steer: Math.max(-1, Math.min(1, 2 * Math.atan2(Math.sin(off), Math.cos(off)))) });
        if (n * STEP < 4 || surfer.controlGain < 0.5) continue;
        surfer.linearMomentum(m); time += STEP;
        along += ((m.x * Math.sin(surfer.heading) + m.z * Math.cos(surfer.heading)) / surfer.mass) * STEP;
        if (surfer.underwater) under += STEP;
        if (new Vector3(0, 0, 1).applyQuaternion(surfer.muscles!.turn).y < -0.7) down += STEP;
      }
      expect(time).toBeGreaterThan(6);
      expect(along / time).toBeGreaterThan(chop ? 0.8 : 0.9);
      expect(along / time).toBeLessThan(1.2);
      expect(under / time).toBeLessThan(0.1);
      expect(down / time).toBeGreaterThan(0.9);
      expect(surfer.muscles!.share.crawl).toBeGreaterThan(0.9);
    }
  });

  it('changes nothing while riding or paddling: the same to the last bit', () => {
    const run = (options: RideSessionOptions): number[] => {
      const water = new PlaneWater({ depth: 6 }), session = new RideSession(options), out: number[] = [];
      session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
      for (let n = 0; n < 120; n += 1) { session.step(STEP, water, { paddle: n > 60, popUp: false, steer: 0 }); out.push(...session.board.position.toArray(), ...session.rider.position.toArray(), session.breath.level); }
      session.place({ x: 0, z: 0, heading: 0, speed: 6, phase: 'standing', followSurface: true }, water);
      for (let n = 0; n < 60; n += 1) { session.step(STEP, water, { paddle: false, popUp: false, steer: 0.4 }); out.push(...session.board.position.toArray(), ...session.rider.position.toArray()); }
      return out;
    };
    expect(run({ fallBody: 'muscles' })).toEqual(run({}));
  });

  it('a fall goes on at each part\'s own speed, the whole at the body\'s', () => {
    const water = new PlaneWater({ depth: 6 }), session = new RideSession({ fallBody: 'muscles' });
    session.place({ x: 0, z: 0, heading: 0, speed: 6, phase: 'standing', followSurface: true }, water);
    for (let n = 0; n < 30; n += 1) session.step(STEP, water, { paddle: false, popUp: false, steer: 0.6 });
    const was = Array.from({ length: 7 }, (_, i) => session.rider.partPosition(i, new Vector3()));
    session.separate('balance');
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0 });
    session.surfer.nodes.forEach((node, i) => expect(node.position.distanceTo(was[i]), node.part).toBeLessThan(0.25));
    expect(session.surfer.linearMomentum(new Vector3()).length() / 73).toBeGreaterThan(4);
  });
});
