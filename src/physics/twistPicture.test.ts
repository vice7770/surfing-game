/**
 * Step 3.8b: the balance designed for the legs' twist (`?twistPicture=on` with `?legTwist=braced`) and the damping lever
 * (`?legTwistDamp`); `docs/research/stability/agile-compress/README.md`.
 *
 * - the switches are read only as named, and are inert when off (and `twistPicture` without `legTwist`);
 * - the picture's twist (`legTwistAt`) is the physics' own at the posture's depth;
 * - the new design's gains are locked here (`docs/research/stability/agile-compress/gains-twist.json`), apart from the
 *   shipped lock (`stabilityGains.test.ts`, unchanged); `STABILITY_GAINS_WRITE=1` rewrites this fixture only on purpose;
 * - the delay check: wherever today's design closes stably on today's plant (5–8 m/s, 5–7 ticks), the new design closes
 *   stably on the braced plant.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { twistPictureSwitch } from '../game/PhysicalMode';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS } from './humanBalance';
import { PlaneWater } from './PlaneWater';
import { RideSession } from './RideSession';
import { eigenvalues } from './rollModel';
import { PITCH_DAMPING_TIME } from './standingBody';
import {
  CONTROL_STEP, LEG_TWIST_ANKLE, LEG_TWIST_TIME, PredictiveController, SCHEDULE_DEPTHS_DEEP, SCHEDULE_SPEEDS, TWIST_DAMPING, TWIST_STIFFNESS,
  closedLoop, continuousPlant, discretise, leastDamping, legTwistAt, plantAt, scheduledDesign, type Design, type DesignWeights,
} from './predictiveBalance';

const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };
const FIXTURE = 'docs/research/stability/agile-compress/gains-twist.json';
const WRITE = process.env.STABILITY_GAINS_WRITE === '1';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** Flat water at 8.5 m/s, settled 0.3 s, the stance from 0.2 s and the full stick from 1.0 s for 1.0 s (3.8a's drive). */
function ride(options: Partial<AttachedRiderOptions>, stance: 'compress' | 'crouch' | 'none', seconds = 3) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const chain: { k: number; depth: number }[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), rider.bank.angle, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate, rider.attached ? 1 : 0]);
    chain.push({ k: rider.chainTwist, depth: Math.max(0, -rider.leg.rest) });
  }
  return { frames, chain, rider };
}

function weightsOf(options: Record<string, string>): DesignWeights {
  const session = new RideSession(options as unknown as ConstructorParameters<typeof RideSession>[0]);
  return (session.rider as Any).predictor.weights as DesignWeights;
}

describe('step 3.8b: the balance designed for the legs\' twist', () => {
  it('reads only the named values from the address', () => {
    expect(twistPictureSwitch('?twistPicture=on')).toEqual({ twistPicture: 'on' });
    expect(twistPictureSwitch('?twistPicture=ON')).toEqual({ twistPicture: 'on' });
    expect(twistPictureSwitch('?twistPicture=1')).toEqual({});
    expect(twistPictureSwitch('?twistPicture=estimate')).toEqual({ twistPicture: 'estimate' });
    expect(twistPictureSwitch('?twistPicture=gains')).toEqual({ twistPicture: 'gains' });
    expect(twistPictureSwitch('?legTwistDamp=0.5')).toEqual({ legTwistDamp: '0.5' });
    expect(twistPictureSwitch('?legTwistDamp=1&twistPicture=on')).toEqual({ twistPicture: 'on', legTwistDamp: '1' });
    expect(twistPictureSwitch('?legTwistDamp=2')).toEqual({});
    expect(twistPictureSwitch('')).toEqual({});
  });

  it('copies the physics\' constants', () => {
    expect(LEG_TWIST_ANKLE).toBe(HUMAN_ANKLE_STIFFNESS);
    expect(LEG_TWIST_TIME.braced).toBe(PITCH_DAMPING_TIME);
    expect(LEG_TWIST_TIME.chain).toBeCloseTo(HUMAN_ANKLE_DAMPING / HUMAN_ANKLE_STIFFNESS, 12);
    const at = legTwistAt(0.3, 'braced');
    expect(at.stiffness).toBeCloseTo(TWIST_STIFFNESS + 35.0, 0);
    expect(at.damping).toBeCloseTo(TWIST_DAMPING + 0.3 * at.legs, 9);
    expect(legTwistAt(0.3, 'braced', 1).damping).toBeCloseTo(12, 9);
  });

  it('is inert when off: no switch, the picture without legTwist, and the damping lever without braced', () => {
    const base = ride({ legTwist: 'braced' }, 'compress');
    expect(ride({ legTwist: 'braced', twistPicture: undefined, legTwistDamp: undefined }, 'compress').frames).toEqual(base.frames);
    const today = ride({}, 'compress');
    expect(ride({ twistPicture: 'on' }, 'compress').frames).toEqual(today.frames);
    expect(ride({ twistPicture: 'on', legTwistDamp: '1' }, 'compress').frames).toEqual(today.frames);
    expect(ride({ legTwist: 'chain', legTwistDamp: '1' }, 'compress').frames).toEqual(ride({ legTwist: 'chain' }, 'compress').frames);
    // The weights route: the shipped weights untouched without the pair.
    expect(weightsOf({ ...(HIS as Record<string, string>), twistPicture: 'on' })).toEqual(weightsOf(HIS as Record<string, string>));
  });

  it('acts with legTwist: the picture changes the ride, and its twist is the physics\' at the posture\'s depth', () => {
    const base = ride({ legTwist: 'braced' }, 'crouch');
    const on = ride({ legTwist: 'braced', twistPicture: 'on' }, 'crouch');
    expect(on.frames).not.toEqual(base.frames);
    expect(weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'on' }).twistLegs).toBe('braced');
    // The physics' legs' stiffness against the picture's at the posture's depth: within 5 % once the stance has settled
    // (tS 1.0–1.9 s, the tuck held), within 20 % on every frame (the leg's achieved length lags the posture's while it
    // moves, and the knee drop's; measured 0.698–0.741 m against 0.705 m standing).
    const ratio = (f: { k: number; depth: number }) => f.k / legTwistAt(f.depth, 'braced').legs;
    const settled = on.chain.slice(60, 114);
    expect(settled.length).toBe(54);
    for (const f of settled) expect(Math.abs(ratio(f) - 1)).toBeLessThan(0.05);
    for (const f of on.chain) if (f.k > 0) expect(Math.abs(ratio(f) - 1)).toBeLessThan(0.2);
  });

  it('splits the design into its halves (addendum 1): the estimate\'s model or the gains from the picture', () => {
    const v = 7, depth = 0.3;
    const w = weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'on' });
    const today = scheduledDesign(v, depth, 0, weightsOf(HIS as Record<string, string>));
    const whole = scheduledDesign(v, depth, 0, w);
    const est = scheduledDesign(v, depth, 0, weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'estimate' }));
    const gains = scheduledDesign(v, depth, 0, weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'gains' }));
    expect(est.k).toEqual(today.k);
    expect(est.phi).toEqual(whole.phi);
    expect(est.l).toEqual(whole.l);
    expect(gains.k).toEqual(whole.k);
    expect(gains.phi).toEqual(today.phi);
    expect(gains.l).toEqual(today.l);
    expect(ride({ twistPicture: 'gains' }, 'compress').frames).toEqual(ride({}, 'compress').frames);
  });

  it('moves the body\'s damping with the lever, and the picture with it', () => {
    const a = ride({ legTwist: 'braced', twistPicture: 'on' }, 'compress');
    const b = ride({ legTwist: 'braced', twistPicture: 'on', legTwistDamp: '0.5' }, 'compress');
    expect(b.frames).not.toEqual(a.frames);
    expect(weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'on', legTwistDamp: '0.5' }).twistLegDamp).toBe(0.5);
  });

  it('locks the new design\'s gains (its own fixture), the shipped design unchanged', () => {
    const w = weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'on' });
    const knots: { v: number; depth: number; steps: number; k: number[][] }[] = [];
    for (const depth of SCHEDULE_DEPTHS_DEEP) for (const v of SCHEDULE_SPEEDS) {
      const d = scheduledDesign(v, depth, 0, w);
      knots.push({ v, depth, steps: d.steps, k: d.k.map((r) => r.slice()) });
    }
    if (WRITE || !existsSync(FIXTURE)) writeFileSync(FIXTURE, JSON.stringify({ weights: w, knots }) + '\n');
    const fx = JSON.parse(readFileSync(FIXTURE, 'utf8')) as { weights: unknown; knots: typeof knots };
    expect(JSON.parse(JSON.stringify(w))).toEqual(fx.weights);
    expect(knots.length).toBe(fx.knots.length);
    knots.forEach((kn, i) => {
      const f = fx.knots[i];
      expect([kn.v, kn.depth, kn.steps]).toEqual([f.v, f.depth, f.steps]);
      kn.k.forEach((row, q) => row.forEach((x, j) => expect(Math.abs(x - f.k[q][j])).toBeLessThanOrEqual(1e-7 * Math.max(1, Math.abs(f.k[q][j])))));
    });
    // The shipped design's twist is today's: its knots differ from the new design's.
    const shipped = scheduledDesign(7, 0.3, 0, weightsOf(HIS as Record<string, string>));
    expect(shipped.k[1][2]).not.toBeCloseTo(scheduledDesign(7, 0.3, 0, w).k[1][2], 3);
  });

  it('closes stably on the braced plant wherever today\'s design closes stably on today\'s (5–8 m/s, 5–7 ticks)', () => {
    const wT = weightsOf(HIS as Record<string, string>);
    const wB = weightsOf({ ...(HIS as Record<string, string>), legTwist: 'braced', twistPicture: 'on' });
    const cT = new PredictiveController(wT, 'tan');
    const cB = new PredictiveController(wB, 'tan');
    const copy = (d: Design): Design => ({ ...d, phi: d.phi.map((r) => r.slice()), gamma: d.gamma.map((r) => r.slice()), k: d.k.map((r) => r.slice()), phiE: d.phiE.map((r) => r.slice()), gammaE: d.gammaE.map((r) => r.slice()), l: d.l.map((r) => r.slice()), phiN: d.phiN.map((r) => r.slice()), pred: d.pred.map((m) => m.map((r) => r.slice())), c: d.c.map((r) => r.slice()), cE: d.cE.map((r) => r.slice()) });
    let cells = 0;
    for (const depth of [0, 0.195, 0.3, 0.45]) for (const v of [5, 5.5, 6, 6.5, 7, 7.5, 8]) {
      const dT = copy((cT as Any).blend(v, depth, 0) as Design);
      const dB = copy((cB as Any).blend(v, depth, 0) as Design);
      const pT = plantAt(v, depth, { rail: 0, body: true, stanceDeep: true });
      const lt = legTwistAt(depth, 'braced');
      const pB = plantAt(v, depth, { rail: 0, body: true, stanceDeep: true, twistStiffness: lt.stiffness, twistDamping: lt.damping });
      const dT1 = discretise(continuousPlant(pT.y, pT.t).a, continuousPlant(pT.y, pT.t).b, CONTROL_STEP);
      const dB1 = discretise(continuousPlant(pB.y, pB.t).a, continuousPlant(pB.y, pB.t).b, CONTROL_STEP);
      for (const Ts of [5, 6, 7]) {
        const today = leastDamping(eigenvalues(closedLoop(dT1.phi, dT1.gamma, Ts, dT), { balance: true, maxIterations: 400 })).damping;
        if (!(today > 0)) continue;
        cells += 1;
        const now = leastDamping(eigenvalues(closedLoop(dB1.phi, dB1.gamma, Ts, dB), { balance: true, maxIterations: 400 })).damping;
        expect(now, `v ${v} depth ${depth} ticks ${Ts}`).toBeGreaterThan(0);
      }
    }
    expect(cells).toBeGreaterThan(40);
  }, 120_000);
});
