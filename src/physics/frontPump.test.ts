import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { frontPumpSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import {
  FRONT_PUMP_DOWN, FRONT_PUMP_DRIVE, FRONT_PUMP_DROP, FRONT_PUMP_DV, FRONT_PUMP_GATE_RISE, FRONT_PUMP_GATE_WAIT, FRONT_PUMP_LEGS_DEPTH,
  FRONT_PUMP_LEGS_PERIOD, FRONT_PUMP_SHARE, FRONT_PUMP_TIME, FRONT_PUMP_UP,
  frontPumpDip, frontPumpFade, frontPumpForce, frontPumpPeakAcceleration, frontPumpPressForce, frontPumpProfile, frontPumpRoom,
  frontPumpShare, frontPumpStance, frontPumpSwing,
} from './frontPump';
import { PlaneWater } from './PlaneWater';
import { WOBBLE } from './wobbleKnobs';
import { RideSession } from './RideSession';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`hipLead.test.ts`'s, `entryPace.test.ts`'s). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/** Today's rides (`hipLead.test.ts`'s table, recorded at `525646bb`): the digest of every frame and the frame count. */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};

function stick(drive: Drive, t: number): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 && t < 1.5) return -first;
  return 0;
}

type Probe = AttachedRider['frontPumpProbe'];

/**
 * `hipLead.test.ts`'s bench: standing on flat water at `speed` m/s, settled 0.3 s, then the stance from 0.2 s and the
 * drive's stick, to `seconds`; `press(t)` says whether the front pump is pressed on the frame at `t`.
 */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, press: (t: number) => boolean = () => false, seconds = 2.5, speed = 10) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  const legs: (AttachedRider['frontPumpLegsProbe'] & { rest: number; ext: number; pitch: number })[] = [];
  const forward: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    if (press(t)) rider.pressFrontPump();
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.frontPumpProbe });
    legs.push({ ...rider.frontPumpLegsProbe, rest: rider.leg.rest, ext: rider.leg.extension, pitch: Math.asin(new Vector3(0, 0, 1).applyQuaternion(board.orientation).y) });
    // The pair's momentum along the board's start heading (+z) over their mass: the speed the push changes.
    forward.push((board.mass * board.velocity.z + rider.mass * rider.velocity.z) / (board.mass + rider.mass));
  }
  return { frames, probe, legs, forward, board, rider };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ON: Partial<AttachedRiderOptions> = { frontPump: 'on' };
/** One press on the frame at 0.5 s. */
const once = (t: number): boolean => Math.abs(t - 0.5) < STEP / 2;

describe('step 3.9o: the front pump (`?frontPump=on`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its value, off by default and pinned off online', () => {
    expect(frontPumpSwitch('?frontPump=on')).toEqual({ frontPump: 'on' });
    expect(frontPumpSwitch('?frontPump=On')).toEqual({ frontPump: 'on' });
    for (const search of ['', '?frontPump', '?frontPump=', '?frontPump=off', '?frontPump=1', '?frontPump=yes']) expect(frontPumpSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&frontPump=on' });
    expect(surfZoneConfigFor(settings, 5, false).frontPump).toBe('on');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { frontPump: undefined }).frontPump).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).frontPump).toBeUndefined();
  });

  it('takes its share from the stance held at the press: normal 100 %, Crouch 65 %, Compress 35 %, Snap 0', () => {
    expect(FRONT_PUMP_SHARE).toEqual({ normal: 1, crouch: 0.65, compress: 0.35, snap: 0 });
    expect(frontPumpShare(0, 0, 0)).toBe(1);
    expect(frontPumpShare(1, 0, 0)).toBeCloseTo(0.65, 12);
    expect(frontPumpShare(0, 1, 0)).toBeCloseTo(0.35, 12);
    expect(frontPumpShare(0, 0, 1)).toBe(0);
    // Snap wins over what is under it; Compress wins a tie with the crouch; a trigger part way asks part of the stance.
    expect(frontPumpShare(0, 1, 1)).toBe(0);
    expect(frontPumpShare(1, 1, 0)).toBeCloseTo(0.35, 12);
    expect(frontPumpShare(0, 0.5, 0)).toBeCloseTo(0.675, 12);
    expect(frontPumpStance(0, 0, 0)).toBe('normal');
    expect(frontPumpStance(0.04, 0.03, 0)).toBe('normal');
    expect(frontPumpStance(1, 0, 0)).toBe('crouch');
    expect(frontPumpStance(0.5, 1, 0)).toBe('compress');
    expect(frontPumpStance(1, 1, 1)).toBe('snap');
  });

  it('fades the push from 6 to 10 m/s, spreads it over the up half, and drops the legs through the down half', () => {
    expect(frontPumpFade(0)).toBe(1);
    expect(frontPumpFade(6)).toBe(1);
    expect(frontPumpFade(8)).toBeCloseTo(0.5, 12);
    expect(frontPumpFade(10)).toBe(0);
    expect(frontPumpFade(14)).toBe(0);
    expect(FRONT_PUMP_DOWN).toBe(0.25);
    expect(FRONT_PUMP_UP).toBe(0.25);
    expect(FRONT_PUMP_TIME).toBe(0.5);
    // The force × the up half is the impulse: 0.3 m/s of the pair in the normal stance below 6 m/s.
    expect(frontPumpForce(80, 1, 1) * FRONT_PUMP_UP).toBeCloseTo(80 * FRONT_PUMP_DV, 9);
    expect(frontPumpForce(80, 0.35, 0.5) * FRONT_PUMP_UP).toBeCloseTo(80 * FRONT_PUMP_DV * 0.35 * 0.5, 9);
    // Shipped, the push alone: no drop asked in any stance.
    expect(FRONT_PUMP_DROP).toBe(0);
    expect(frontPumpDip(0, 1, 1)).toBe(0);
    // The dip function, kept for a smoother dip later, with a drop given.
    expect(frontPumpDip(0, 1, 1, 0.15)).toBeCloseTo(0.15, 12);
    expect(frontPumpDip(0.2, 0.65, 1, 0.15)).toBeCloseTo(0.15 * 0.65, 12);
    expect(frontPumpDip(0.3, 1, 1, 0.15)).toBe(0);
    expect(frontPumpDip(-1, 1, 1, 0.15)).toBe(0);
    expect(frontPumpDip(0.1, 1, 0.05, 0.15)).toBeCloseTo(0.05, 12);
    expect(frontPumpSwing(0)).toBe(0);
    expect(frontPumpSwing(0.25)).toBeCloseTo(1, 12);
    expect(frontPumpSwing(0.5)).toBe(0);
  });

  it('off: every stance and drive rides as today, frame for frame, and a press does nothing', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive, {}, (t) => t >= 0.5 && t < 1.5);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every((p) => p.n === 0 && p.pr === 0 && p.on === 0), key).toBe(true);
    }
  });

  it('on, no presses: every stance and drive rides as today, frame for frame (the probe for 60 fps and the turn)', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive, ON);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every((p) => p.n === 0 && p.on === 0 && p.J === 0), key).toBe(true);
    }
  });

  it('on: a press pushes the pair by 0.3 m/s × the stance\'s share below 6 m/s, over the up half, once', () => {
    const shares: Record<Stance, number> = { none: 1, crouch: 0.65, compress: 0.35, snap: 0 };
    for (const stance of ['none', 'crouch', 'compress', 'snap'] as Stance[]) {
      const r = ride(stance, 'straight', ON, once, 1.5, 5);
      const press = Math.round(0.5 / STEP);
      // Today's up to the press.
      expect(digest(r.frames.slice(0, press)), stance).toBe(digest(ride(stance, 'straight', {}, () => false, 1.5, 5).frames.slice(0, press)));
      const last = r.probe[r.probe.length - 1];
      expect(last.n, stance).toBe(1);
      expect(last.ig, stance).toBe(0);
      expect(r.probe[press].sh, stance).toBeCloseTo(shares[stance], 12);
      expect(r.probe[press].st, stance).toBe({ none: 0, crouch: 1, compress: 2, snap: 3 }[stance]);
      // The whole impulse, the fade at 1 throughout (the pair stays under 6 m/s).
      expect(last.Jt / last.M, stance).toBeCloseTo(FRONT_PUMP_DV * shares[stance], 6);
      // The pump runs 0.5 s: 30 frames on.
      expect(r.probe.filter((p) => p.on === 1).length, stance).toBe(Math.round(FRONT_PUMP_TIME / STEP));
      // The push only in the up half: none through the first 15 frames.
      for (let k = press; k < press + Math.round(FRONT_PUMP_DOWN / STEP) - 1; k += 1) expect(r.probe[k].J, `${stance} ${k}`).toBe(0);
    }
  });

  it('on: the legs hold the stance (no drop asked); the probe knob still drops them, by the stance', () => {
    const shipped = ride('none', 'straight', ON, once, 1.5, 5);
    expect(shipped.probe.every((p) => p.dp === 0)).toBe(true);
    WOBBLE.frontPumpDrop = 0.15;
    const drop = (stance: Stance) => {
      const r = ride(stance, 'straight', ON, once, 1.5, 5);
      const base = ride(stance, 'straight', {}, () => false, 1.5, 5);
      const press = Math.round(0.5 / STEP);
      // The rider's height over the board's centre, less today's, through the pump.
      let low = 0;
      for (let k = press; k < press + 30; k += 1) low = Math.min(low, (r.frames[k][14] - r.frames[k][1]) - (base.frames[k][14] - base.frames[k][1]));
      return low;
    };
    try {
      const normal = drop('none');
      expect(normal).toBeLessThan(-0.02);
      expect(drop('compress')).toBeGreaterThan(normal);
    } finally {
      WOBBLE.frontPumpDrop = -1;
    }
  });

  it('on: two pumps a second at most; a press during a pump is ignored', () => {
    // At 10 m/s (no push, the fade's end; on flat water a slower board stalls and the rider falls before 2.5 s).
    const r = ride('none', 'straight', ON, (t) => t >= 0.5 && t < 2.4 - STEP / 2, 2.5, 10);
    expect(r.rider.attached).toBe(true);
    const starts = r.probe.map((p, i) => (i > 0 && p.n > r.probe[i - 1].n ? i : -1)).filter((i) => i >= 0);
    expect(starts).toEqual([30, 60, 90, 120]);
    const last = r.probe[r.probe.length - 1];
    expect(last.pr).toBe(Math.round(1.9 / STEP));
    expect(last.ig).toBe(Math.round(1.9 / STEP) - 4);
  });

  it('on: the push fades with the speed through the water', () => {
    const at8 = ride('none', 'straight', ON, once, 1.5, 8);
    const last8 = at8.probe[at8.probe.length - 1];
    expect(last8.n).toBe(1);
    // Flat water slows the board (8 m/s at the start, about 6 at the push): the fade is read each substep from the speed
    // through the water, so the push is 0.3 m/s × the fade over the up half, between none and full.
    const pushing = at8.probe.filter((p) => p.f > 0);
    const fade = pushing.reduce((sum, p) => sum + p.fd, 0) / pushing.length;
    expect(pushing.length).toBe(Math.round(FRONT_PUMP_UP / STEP));
    expect(fade).toBeGreaterThan(0.5);
    expect(fade).toBeLessThan(1);
    expect(last8.Jt / last8.M).toBeCloseTo(FRONT_PUMP_DV * fade, 2);
    // Fast enough that the board is still over 10 m/s through the water at the end of the up half: no push.
    const fast = ride('none', 'straight', ON, once, 1.5, 14);
    const up = fast.frames.slice(Math.round(0.75 / STEP), Math.round(1.0 / STEP) + 1);
    expect(Math.min(...up.map((f) => Math.hypot(f[7], f[9])))).toBeGreaterThan(10);
    const lastFast = fast.probe[fast.probe.length - 1];
    expect(lastFast.n).toBe(1);
    expect(lastFast.Jt).toBe(0);
  });

  it('on: lying down, or in the air, a press does nothing', () => {
    // Lying on the board: no pump, and the ride frame for frame as without the press.
    const prone = (pressing: boolean) => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 3));
      const rider = new AttachedRider(board.shape, { phase: 'prone', ...HIS, ...ON });
      board.attach(rider);
      const water = new PlaneWater();
      const frames: number[][] = [];
      for (let n = 0; n < 60; n += 1) {
        if (pressing && n % 10 === 0) rider.pressFrontPump();
        board.step(STEP, water);
        frames.push([...board.position.toArray(), ...board.velocity.toArray(), ...rider.position.toArray()]);
      }
      return { frames, probe: { ...rider.frontPumpProbe } };
    };
    const pressed = prone(true);
    expect(pressed.probe.n).toBe(0);
    expect(pressed.probe.ig).toBe(6);
    expect(digest(pressed.frames)).toBe(digest(prone(false).frames));
    // Standing on a board dropped from 2 m: its first frames are in the air.
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y + 2, 0), new Quaternion(), new Vector3(0, 0, 5));
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...ON });
    board.attach(rider);
    const water = new PlaneWater();
    board.step(STEP, water);
    expect(board.wettedArea).toBe(0);
    rider.pressFrontPump();
    board.step(STEP, water);
    expect(rider.frontPumpProbe.n).toBe(0);
    expect(rider.frontPumpProbe.ig).toBe(1);
  });

  it('on: X still lies the rider down standing and pops it up lying (`RideSession`)', () => {
    const water = new PlaneWater();
    const session = new RideSession({ rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced', frontPump: 'on' });
    // At 8 m/s: on flat water from 5 m/s X's lie-down ends fallen with or without a press (the board too slow).
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    for (let n = 0; n < 30; n += 1) session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...(n === 10 ? { frontPump: true } : {}) });
    expect(session.rider.frontPumpProbe.n).toBe(1);
    session.step(STEP, water, { paddle: false, popUp: true, steer: 0 });
    expect(session.phase).not.toBe('standing');
    for (let n = 0; n < 120; n += 1) session.step(STEP, water, { paddle: false, popUp: false, steer: 0 });
    expect(session.phase).toBe('prone');
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, frontPump: true });
    expect(session.rider.frontPumpProbe.n).toBe(1);
    session.step(STEP, water, { paddle: false, popUp: true, steer: 0 });
    expect(session.phase).not.toBe('prone');
  });
});

const LEGS: Partial<AttachedRiderOptions> = { frontPump: 'legs' };
const BW = 73 * 9.81;
/** Frames of one press: from the frame it starts to the frame it ends. */
const pressFrames = (probe: Probe[]): number[] => probe.map((p, i) => (p.on === 1 ? i : -1)).filter((i) => i >= 0);

describe('step 3.9p: the leg-driven press (`?frontPump=legs`)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    WOBBLE.frontPumpDepth = -1;
    WOBBLE.frontPumpPeriod = -1;
    WOBBLE.frontPumpGate = -1;
  });

  it('is read as `legs` beside `on`, off by default and pinned off online', () => {
    expect(frontPumpSwitch('?frontPump=legs')).toEqual({ frontPump: 'legs' });
    expect(frontPumpSwitch('?frontPump=Legs')).toEqual({ frontPump: 'legs' });
    expect(frontPumpSwitch('?frontPump=on')).toEqual({ frontPump: 'on' });
    for (const search of ['?frontPump=leg', '?frontPump=legs2', '?frontPump=']) expect(frontPumpSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&frontPump=legs' });
    expect(surfZoneConfigFor(settings, 5, false).frontPump).toBe('legs');
    expect(surfZoneConfigFor(settings, 5, false, { frontPump: undefined }).frontPump).toBeUndefined();
  });

  it('dips on a raised cosine: zero rate at both ends, the depth at half the period; the room by the stance', () => {
    const D = 0.05;
    const T = 0.6;
    const at = (t: number) => ({ ...frontPumpProfile(t, D, T) });
    expect(at(0)).toEqual({ dip: 0, rate: 0, acc: expect.closeTo((2 * Math.PI * Math.PI * D) / (T * T), 9) });
    expect(at(T / 4).dip).toBeCloseTo(D / 2, 12);
    expect(at(T / 4).rate).toBeCloseTo((Math.PI * D) / T, 12);
    expect(at(T / 2).dip).toBeCloseTo(D, 12);
    expect(at(T / 2).rate).toBeCloseTo(0, 12);
    expect(at(T / 2).acc).toBeCloseTo(-frontPumpPeakAcceleration(D, T), 9);
    expect(at((3 * T) / 4).rate).toBeCloseTo((-Math.PI * D) / T, 12);
    expect(at(T)).toEqual({ dip: 0, rate: 0, acc: 0 });
    expect(at(-0.1)).toEqual({ dip: 0, rate: 0, acc: 0 });
    // The bound check: 6 m/s² at 0.076 m for 0.5 s, 0.109 m for 0.6 s.
    expect(frontPumpPeakAcceleration(0.076, 0.5)).toBeCloseTo(6, 1);
    expect(frontPumpPeakAcceleration(0.1094, 0.6)).toBeCloseTo(6, 1);
    expect(frontPumpPeakAcceleration(FRONT_PUMP_LEGS_DEPTH, FRONT_PUMP_LEGS_PERIOD)).toBeLessThan(6);
    // The room left above the tuck: normal 1, crouch72 (0.1955 m) 0.566, Compress 1/3, the tuck and Snap 0.
    expect(frontPumpRoom(0)).toBe(1);
    expect(frontPumpRoom(0.1955)).toBeCloseTo(0.5656, 3);
    expect(frontPumpRoom(0.3)).toBeCloseTo(1 / 3, 12);
    expect(frontPumpRoom(0.45)).toBe(0);
    expect(frontPumpRoom(0, true)).toBe(0);
    expect(frontPumpPressForce(700, 0.3, 0.5)).toBeCloseTo(FRONT_PUMP_DRIVE * 700 * 0.3 * 0.5, 9);
    expect(frontPumpPressForce(700, -0.3, 1)).toBe(0);
    expect(frontPumpPressForce(-700, 0.3, 1)).toBe(0);
    expect([FRONT_PUMP_LEGS_DEPTH, FRONT_PUMP_LEGS_PERIOD, FRONT_PUMP_GATE_RISE, FRONT_PUMP_GATE_WAIT, FRONT_PUMP_DRIVE]).toEqual([0.05, 0.6, 0.2, 0.25, 0.6]);
  });

  it('legs, no presses: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive, LEGS);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every((p) => p.n === 0 && p.on === 0 && p.J === 0), key).toBe(true);
    }
  });

  it('legs: one press in the normal stance tracks the dip, drops the hips, keeps the feet loaded and drives the pair', () => {
    const r = ride('none', 'straight', LEGS, once, 1.5, 5);
    const base = ride('none', 'straight', {}, () => false, 1.5, 5);
    const press = Math.round(0.5 / STEP);
    expect(digest(r.frames.slice(0, press))).toBe(digest(base.frames.slice(0, press)));
    const frames = pressFrames(r.probe);
    // The body stopped rising: no wait at the gate; one press of the period.
    expect(frames[0]).toBe(press);
    expect(frames.length).toBe(Math.round(FRONT_PUMP_LEGS_PERIOD / STEP));
    const last = r.probe[r.probe.length - 1];
    expect([last.n, last.ig]).toEqual([1, 0]);
    // The leg's rest follows the dip (the stance's target is the riding stance, 0) within 2 mm.
    for (const k of frames) expect(Math.abs(r.legs[k].rest + r.probe[k].dp), `${k}`).toBeLessThan(0.002);
    // The hips drop at least 0.8 × D below where they were at the press.
    const drop = r.legs[press - 1].ext - Math.min(...frames.map((k) => r.legs[k].ext));
    expect(drop).toBeGreaterThan(0.8 * FRONT_PUMP_LEGS_DEPTH);
    // The feet stay loaded: never under 0.6 body weights; pressed over 1.05 at the bottom.
    const feet = frames.map((k) => r.legs[k].nf / BW);
    expect(Math.min(...feet)).toBeGreaterThan(0.6);
    expect(Math.max(...feet)).toBeGreaterThan(1.05);
    // The drive: below 6 m/s the fade is whole; the push given is worth 0.2–0.4 m/s of the pair (the extension's work, about
    // 36 J × 0.6 s/m). On this stalling flat water the dip's own cost about matches it (REGISTRATION.md §9), so the pair's
    // speed is not checked here; the Canyon's benches read it.
    expect(last.Jt / last.M).toBeGreaterThan(0.2);
    expect(last.Jt / last.M).toBeLessThan(0.4);
  });

  it('legs: Compress dips a third as deep and drives less; at the tuck and in Snap nothing dips and nothing drives', () => {
    const normal = ride('none', 'straight', LEGS, once, 1.5, 5);
    const compress = ride('compress', 'straight', LEGS, once, 1.5, 5);
    const press = Math.round(0.5 / STEP);
    expect(compress.probe[press].sh).toBeCloseTo(1 / 3, 2);
    expect(Math.max(...compress.probe.map((p) => p.dp))).toBeCloseTo(FRONT_PUMP_LEGS_DEPTH / 3, 3);
    const jn = normal.probe[normal.probe.length - 1].Jt;
    const jc = compress.probe[compress.probe.length - 1].Jt;
    expect(jc).toBeGreaterThan(0);
    expect(jc).toBeLessThan(0.6 * jn);
    for (const stance of ['crouch', 'snap'] as Stance[]) {
      const r = ride(stance, 'straight', LEGS, once, 1.5, 5);
      const last = r.probe[r.probe.length - 1];
      expect(last.n, stance).toBe(1);
      expect(r.probe.every((p) => p.dp === 0 && p.f === 0), stance).toBe(true);
      expect(digest(r.frames), stance).toBe(digest(ride(stance, 'straight', {}, () => false, 1.5, 5).frames));
    }
  });

  it('legs: a stance let go under a press drives no more than its own return: Compress and the crouch drive less than the normal stance', () => {
    /** A press at 0.9 s, settled in `stance` from 0.2 s, let go 0.1 s into the press (`release`), or held; the pump's push over the pair's mass. */
    const drive = (stance: 'none' | 'compress' | 'crouch72', release: boolean) => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 5));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...LEGS });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      for (let n = 0; n < Math.round(1.6 / STEP) && rider.attached; n += 1) {
        const t = n * STEP;
        const held = t >= 0.2 && (!release || t < 1.0 - STEP / 2) ? 1 : 0;
        Object.assign(rider, { steer: 0, compress: stance === 'compress' ? held : 0, crouch: stance === 'crouch72' ? 0.72 * held : 0 });
        if (Math.abs(t - 0.9) < STEP / 2) rider.pressFrontPump();
        board.step(STEP, water);
      }
      const p = rider.frontPumpProbe;
      expect(p.n, `${stance} ${release}`).toBe(1);
      return p.Jt / p.M;
    };
    const normal = drive('none', false);
    expect(normal).toBeGreaterThan(0.15);
    for (const stance of ['compress', 'crouch72'] as const) {
      const held = drive(stance, false);
      const letGo = drive(stance, true);
      expect(held, stance).toBeLessThan(normal);
      expect(letGo, stance).toBeLessThan(normal);
      // Letting go adds at most the dip's own return, which the stance's room scales.
      expect(letGo, stance).toBeLessThan(held + 0.05);
    }
  });

  it('legs: depth and period come from the probe knobs', () => {
    WOBBLE.frontPumpDepth = 0.03;
    WOBBLE.frontPumpPeriod = 0.5;
    const r = ride('none', 'straight', LEGS, once, 1.5, 5);
    expect(Math.max(...r.probe.map((p) => p.dp))).toBeCloseTo(0.03, 3);
    expect(pressFrames(r.probe).length).toBe(Math.round(0.5 / STEP));
    expect(r.legs[Math.round(0.5 / STEP)].T).toBe(0.5);
  });

  it('legs: a press while the legs rise out of Compress waits at the gate; past the wait it is dropped; the knob opens it', () => {
    const gate = (open: boolean) => {
      if (open) WOBBLE.frontPumpGate = 0;
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...LEGS });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      const waits: number[] = [];
      for (let n = 0; n < 90 && rider.attached; n += 1) {
        const t = n * STEP;
        Object.assign(rider, { steer: 0, compress: t >= 0.2 && t < 0.8 ? 1 : 0 });
        if (Math.abs(t - 0.85) < STEP / 2) rider.pressFrontPump();
        board.step(STEP, water);
        waits.push(rider.frontPumpLegsProbe.g);
      }
      WOBBLE.frontPumpGate = -1;
      return { waits: waits.filter((g) => g === 1).length, probe: { ...rider.frontPumpProbe } };
    };
    const held = gate(false);
    // Compress let go at 0.8 s: the legs rise for about half a second on flat water, longer than the wait.
    expect(held.waits).toBe(Math.round(FRONT_PUMP_GATE_WAIT / STEP));
    expect([held.probe.n, held.probe.ig]).toEqual([0, 1]);
    const open = gate(true);
    expect([open.waits, open.probe.n, open.probe.ig]).toEqual([0, 1, 0]);
  });

  it('legs: a press during a press is kept once and starts when it ends; a third is ignored', () => {
    const r = ride('none', 'straight', LEGS, (t) => [0.5, 0.7, 0.8].some((p) => Math.abs(t - p) < STEP / 2), 2.0, 8);
    const starts = r.probe.map((p, i) => (i > 0 && p.n > r.probe[i - 1].n ? i : -1)).filter((i) => i >= 0);
    expect(starts[0]).toBe(30);
    // The second starts on the frame after the first ends, if the gate is open then, else within the wait.
    expect(starts[1]).toBeGreaterThanOrEqual(30 + Math.round(FRONT_PUMP_LEGS_PERIOD / STEP) - 1);
    expect(starts[1]).toBeLessThanOrEqual(30 + Math.round((FRONT_PUMP_LEGS_PERIOD + FRONT_PUMP_GATE_WAIT) / STEP));
    const last = r.probe[r.probe.length - 1];
    expect([last.pr, last.n, last.ig]).toEqual([3, 2, 1]);
    expect(r.legs[Math.round(0.75 / STEP)].kp).toBe(1);
  });

  it('legs: lying down, or in the air, a press does nothing', () => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 3));
    const rider = new AttachedRider(board.shape, { phase: 'prone', ...HIS, ...LEGS });
    board.attach(rider);
    const water = new PlaneWater();
    for (let n = 0; n < 60; n += 1) {
      if (n % 10 === 0) rider.pressFrontPump();
      board.step(STEP, water);
    }
    expect([rider.frontPumpProbe.n, rider.frontPumpProbe.ig]).toEqual([0, 6]);
    const air = new BoardBody();
    air.place(new Vector3(0, air.shape.centerOfMass.y + 2, 0), new Quaternion(), new Vector3(0, 0, 5));
    const up = new AttachedRider(air.shape, { phase: 'standing', ...HIS, ...LEGS });
    air.attach(up);
    air.step(STEP, water);
    up.pressFrontPump();
    air.step(STEP, water);
    expect([up.frontPumpProbe.n, up.frontPumpProbe.ig]).toEqual([0, 1]);
  });
});
