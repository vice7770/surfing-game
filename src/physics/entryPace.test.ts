import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { entryPaceSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { AttachedRider, BOARD_FIRST_CROSS, ENTRY_LATE_AFTER, ENTRY_LATE_PACE, type AttachedRiderOptions, type EntryPace } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { WOBBLE } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Stance = 'none' | 'compress' | 'crouch' | 'snap';
type Drive = 'straight' | 'turn' | 'rev' | 'revR';

/**
 * Today's rides, recorded at `525646bb` (3.8p's brief; `boardFirst.test.ts`'s and `reverseDip.test.ts`'s table): the digest
 * of every frame below and the frame count. Flat water at 10 m/s; the stance from 0.2 s; `turn` the full stick from 0.5 s for
 * 0.5 s; `rev` the same and then the other side for 0.5 s (`revR` right first); `straight` no stick; to 2.5 s or the fall.
 */
const TODAY: Record<string, [string, number]> = {
  'none:straight': ['2e5a37783dcf8bb3', 150], 'none:turn': ['e7f78076f8112123', 129], 'none:rev': ['def5af67b4a096dd', 129], 'none:revR': ['28a7c8f3b92c5798', 129],
  'compress:straight': ['b0dc9410b91497b2', 150], 'compress:turn': ['aca71d998ca6a679', 150], 'compress:rev': ['96aa8e7900e1b3ca', 150], 'compress:revR': ['63ce2c41732ff515', 150],
  'crouch:straight': ['f7d5731a6127412c', 150], 'crouch:turn': ['fada177d90b9e041', 150], 'crouch:rev': ['52b6c922b9329fe6', 150], 'crouch:revR': ['073c8dfc0f0df39e', 150],
  'snap:straight': ['22b08d5f023042a1', 150], 'snap:turn': ['13289817c5754de0', 130], 'snap:rev': ['8a8cb20fe8b2e082', 150], 'snap:revR': ['b417d3f5a5b8a365', 150],
};
const ONSET = 30;

/** The stick on each frame: a turn +1 from 0.5 s for 0.5 s; a reversal the same, then the other side for 0.5 s after `gap` s centred. */
function stick(drive: Drive, t: number, gap = 0): number {
  if (drive === 'straight') return 0;
  const first = drive === 'revR' ? -1 : 1;
  if (t >= 0.5 && t < 1.0) return first;
  if ((drive === 'rev' || drive === 'revR') && t >= 1.0 + gap && t < 1.5 + gap) return -first;
  return 0;
}

interface Probe { n: number; sh: number; low: number; tg: number; pc: number }

/** Standing on flat water at 10 m/s, settled 0.3 s, then the stance from 0.2 s and the drive's stick, to `seconds`. */
function ride(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions> = {}, seconds = 2.5, gap = 0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const probe: Probe[] = [];
  const ask: number[] = [];
  /** The stick's own ask, the lean the pace moves toward (`leanProbe`: the steer's, within what the speed can hold). */
  const own: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t, gap), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    probe.push({ ...rider.entryPaceProbe });
    ask.push((rider as unknown as { leanAsked: number }).leanAsked);
    own.push(Math.max(-rider.leanProbe.cap, Math.min(rider.leanProbe.cap, rider.leanProbe.want)));
  }
  return { frames, probe, ask, own };
}

const digest = (frames: number[][]): string => createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 16);
const ARMS: EntryPace[] = ['sink-pace', 'compress', 'pace'];
const idle = (p: Probe): boolean => p.n === 0 && p.sh === 0 && p.pc === 0;
/** Whether the arm acts at an onset in this stance: a rung below (tall, Compress), and U2 only in Compress. */
const acts = (arm: EntryPace, stance: Stance): boolean => (arm === 'compress' ? stance === 'compress' : stance === 'none' || stance === 'compress');

describe('step 3.8u: the turn\'s entry through the body (`?entryPace=sink-pace|compress|pace`)', () => {
  afterEach(() => { vi.unstubAllGlobals(); WOBBLE.entryNoPace = 0; });

  it('is read only as its three values, off by default and pinned off online', () => {
    for (const v of ARMS) expect(entryPaceSwitch(`?entryPace=${v}`)).toEqual({ entryPace: v });
    expect(entryPaceSwitch('?entryPace=PACE')).toEqual({ entryPace: 'pace' });
    for (const search of ['', '?entryPace', '?entryPace=', '?entryPace=on', '?entryPace=sink', '?entryPace=u1']) expect(entryPaceSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&entryPace=compress' });
    expect(surfZoneConfigFor(settings, 5, false).entryPace).toBe('compress');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { entryPace: undefined }).entryPace).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).entryPace).toBeUndefined();
  });

  it('off: every stance and drive rides as today, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      const r = ride(stance, drive);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('on: a straight ride and every Snap ride are today\'s, frame for frame, and nothing fires; nor any ride the arm does not act in', () => {
    for (const arm of ARMS) {
      for (const key of Object.keys(TODAY)) {
        const [stance, drive] = key.split(':') as [Stance, Drive];
        if (!(drive === 'straight' || stance === 'snap' || !acts(arm, stance))) continue;
        const r = ride(stance, drive, { entryPace: arm });
        expect(digest(r.frames), `${arm} ${key}`).toBe(TODAY[key][0]);
        expect(r.frames.length).toBe(TODAY[key][1]);
        expect(r.probe.every(idle), `${arm} ${key}`).toBe(true);
      }
    }
  });

  it('on: a single turn is today\'s up to the onset; then the arm sinks half a rung (but U3) and doubles the pace, never above the stance held', () => {
    for (const arm of ARMS) {
      for (const stance of ['none', 'compress'] as Stance[]) {
        if (!acts(arm, stance)) continue;
        const key = `${stance}:turn`;
        const today = ride(stance, 'turn');
        const r = ride(stance, 'turn', { entryPace: arm });
        expect(digest(r.frames.slice(0, ONSET)), `${arm} ${key}`).toBe(digest(today.frames.slice(0, ONSET)));
        expect(r.probe.slice(0, ONSET).every(idle), `${arm} ${key}`).toBe(true);
        expect(r.probe[ONSET].n, `${arm} ${key}`).toBe(1);
        expect(r.probe[ONSET].pc, `${arm} ${key}`).toBe(1);
        expect(r.probe[r.probe.length - 1].n).toBe(1);
        // The doubled pace: the lean asked moves further in the onset's frame than today's (both bound by the pace).
        expect(Math.abs(r.ask[ONSET]), `${arm} ${key}`).toBeGreaterThan(1.9 * Math.abs(today.ask[ONSET]));
        // Back inside the deadband (from 1.0 s), the pace is the shipped one.
        expect(r.probe.slice(60).every((p) => p.pc === 0), `${arm} ${key}`).toBe(true);
        const dipping = r.probe.map((p, i) => (p.sh > 0 ? i : -1)).filter((i) => i >= 0);
        if (arm === 'pace') expect(dipping.length, `${arm} ${key}`).toBe(0);
        else {
          expect(dipping[0], `${arm} ${key}`).toBe(ONSET);
          expect(r.probe[ONSET].low).toBeCloseTo(stance === 'compress' ? 0.375 : 0.15, 9);
          // Rule 12: the legs' target never above the stance held (Compress 0.30 m, tall 0).
          const held = stance === 'compress' ? 0.3 : 0;
          for (let i = ONSET + 1; i < r.probe.length; i += 1) if (r.probe[i].sh > 0) expect(r.probe[i].tg, `${arm} ${key} ${i}`).toBeGreaterThanOrEqual(held - 1e-9);
        }
        expect(digest(r.frames), `${arm} ${key}`).not.toBe(TODAY[key][0]);
      }
    }
  });

  it('on: never at a reversal (the stepped one, or through the deadband within BOARD_FIRST_CROSS); a new onset after longer centred', () => {
    for (const arm of ARMS) {
      for (const drive of ['rev', 'revR'] as Drive[]) {
        const r = ride('compress', drive, { entryPace: arm });
        expect(r.probe[r.probe.length - 1].n, `${arm} ${drive}`).toBe(1);
        // At the reversal the doubled pace ends (the reversal's lean is paced as today's) and no new sink starts.
        expect(r.probe.slice(60).every((p) => p.pc === 0), `${arm} ${drive}`).toBe(true);
        for (let i = 61; i < r.probe.length; i += 1) expect(r.probe[i].sh, `${arm} ${drive} ${i}`).toBeLessThanOrEqual(r.probe[i - 1].sh + 1e-12);
      }
      const soon = ride('compress', 'rev', { entryPace: arm }, 2.5, BOARD_FIRST_CROSS - 0.1);
      expect(soon.probe[soon.probe.length - 1].n, arm).toBe(1);
      const late = ride('compress', 'rev', { entryPace: arm }, 2.5, BOARD_FIRST_CROSS + 0.1);
      expect(late.probe[late.probe.length - 1].n, arm).toBe(2);
    }
  });

  it('on: the sink comes back to the stance held, and ends', () => {
    for (const arm of ['sink-pace', 'compress'] as EntryPace[]) {
      const r = ride('compress', 'turn', { entryPace: arm }, 3.5);
      const last = r.probe[r.probe.length - 1];
      expect(r.frames.length).toBeGreaterThan(Math.round(2.6 / STEP));
      expect(last.sh).toBe(0);
      expect(last.low).toBe(0);
    }
  });

  it('the knob `entryNoPace` (probes only): U1 without its pace, the sink alone; U3 then does nothing', () => {
    WOBBLE.entryNoPace = 1;
    const today = ride('compress', 'turn');
    const r = ride('compress', 'turn', { entryPace: 'sink-pace' });
    expect(r.probe.every((p) => p.pc === 0)).toBe(true);
    expect(r.probe[ONSET].sh).toBe(1);
    expect(r.ask[ONSET]).toBe(today.ask[ONSET]);
    const u3 = ride('compress', 'turn', { entryPace: 'pace' });
    expect(digest(u3.frames)).toBe(TODAY['compress:turn'][0]);
  });
});

/** Step 3.8v: a ride as `ride`, recording both read-outs (the entry's and the reversal's) on every frame. */
function rideBoth(stance: Stance, drive: Drive, options: Partial<AttachedRiderOptions>, seconds = 2.5) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const ep: Probe[] = [];
  const rv: { n: number; sh: number; pc: number }[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: stick(drive, t), compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: stance === 'snap' ? on : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    ep.push({ ...rider.entryPaceProbe });
    const r = rider.reverseDipProbe;
    rv.push({ n: r.n, sh: r.sh, pc: r.pc });
  }
  return { frames, ep, rv };
}

describe('step 3.8v: the quick lean-in in Compress (`?entryPace=pace-compress`), alone and with `?reverseDip=sink-pace-compress`', () => {
  const PC: Partial<AttachedRiderOptions> = { entryPace: 'pace-compress' };
  const BOTH: Partial<AttachedRiderOptions> = { entryPace: 'pace-compress', reverseDip: 'sink-pace-compress' };
  const REV = 60;

  it('is read as its value, off by default and pinned off online', () => {
    expect(entryPaceSwitch('?entryPace=pace-compress')).toEqual({ entryPace: 'pace-compress' });
    expect(entryPaceSwitch('?entryPace=Pace-Compress')).toEqual({ entryPace: 'pace-compress' });
    expect(entryPaceSwitch('?entryPace=compress-pace')).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&entryPace=pace-compress&reverseDip=sink-pace-compress' });
    const config = surfZoneConfigFor(settings, 5, false);
    expect(config.entryPace).toBe('pace-compress');
    expect(config.reverseDip).toBe('sink-pace-compress');
    const online = surfZoneConfigFor(settings, 5, false, { entryPace: undefined, reverseDip: undefined });
    expect(online.entryPace).toBeUndefined();
    expect(online.reverseDip).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).entryPace).toBeUndefined();
  });

  it('acts only with Compress held: tall, crouch, Snap and straight rides (turns and reversals) are today\'s, frame for frame, and nothing fires', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (stance === 'compress' && drive !== 'straight') continue;
      const r = ride(stance, drive, PC);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.frames.length, key).toBe(TODAY[key][1]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('in Compress it is U3 (`pace`) frame for frame, with no sink: a turn and both reversals', () => {
    for (const drive of ['turn', 'rev', 'revR'] as Drive[]) {
      const u3 = ride('compress', drive, { entryPace: 'pace' });
      const r = ride('compress', drive, PC);
      expect(digest(r.frames), drive).toBe(digest(u3.frames));
      expect(r.probe, drive).toEqual(u3.probe);
      expect(r.probe.every((p) => p.sh === 0 && p.low === 0), drive).toBe(true);
      expect(r.probe[ONSET].pc, drive).toBe(1);
      expect(digest(r.frames), drive).not.toBe(TODAY[`compress:${drive}`][0]);
    }
  });

  it('never acts at a reversal: one onset (the entry), the doubled pace ended by the reversal\'s frame', () => {
    for (const drive of ['rev', 'revR'] as Drive[]) {
      const r = ride('compress', drive, PC);
      expect(r.probe[r.probe.length - 1].n, drive).toBe(1);
      expect(r.probe.slice(REV).every((p) => p.pc === 0), drive).toBe(true);
    }
  });

  it('both on: the entry\'s pace never runs on a reversal\'s tick, and V2 never runs on an entry\'s', () => {
    for (const drive of ['rev', 'revR'] as Drive[]) {
      const r = rideBoth('compress', drive, BOTH);
      // The entry acted once, at the onset; V2 acted once, at the reversal.
      expect(r.ep[r.ep.length - 1].n, drive).toBe(1);
      expect(r.ep[ONSET].pc, drive).toBe(1);
      expect(r.rv[REV].pc, drive).toBe(1);
      expect(r.rv[REV].sh, drive).toBeGreaterThan(0);
      for (let i = 0; i < r.ep.length; i += 1) {
        // Never both paces on one frame; the entry's never from the reversal on; V2's (pace and sink) never before it.
        expect(r.ep[i].pc === 1 && r.rv[i].pc === 1, `${drive} ${i}`).toBe(false);
        if (i >= REV) expect(r.ep[i].pc, `${drive} ${i}`).toBe(0);
        if (i < REV) expect(r.rv[i].pc === 0 && r.rv[i].sh === 0, `${drive} ${i}`).toBe(true);
      }
      // Up to the reversal, both on rides as the entry alone, frame for frame.
      const pc = rideBoth('compress', drive, PC);
      expect(digest(r.frames.slice(0, REV)), drive).toBe(digest(pc.frames.slice(0, REV)));
      expect(digest(r.frames), drive).not.toBe(digest(pc.frames));
    }
  });

  it('both on: a single Compress turn is the entry alone, and every tall, crouch, Snap and straight ride is today\'s, frame for frame', () => {
    const r = rideBoth('compress', 'turn', BOTH);
    const pc = rideBoth('compress', 'turn', PC);
    expect(digest(r.frames)).toBe(digest(pc.frames));
    expect(r.rv.every((p) => p.pc === 0 && p.sh === 0)).toBe(true);
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (stance === 'compress' && drive !== 'straight') continue;
      const b = rideBoth(stance, drive, BOTH);
      expect(digest(b.frames), key).toBe(TODAY[key][0]);
      expect(b.ep.every(idle), key).toBe(true);
      expect(b.rv.every((p) => p.pc === 0 && p.sh === 0), key).toBe(true);
    }
  });
});

describe('the felt-lean round: the late pace in Compress (`?entryPace=late-compress`)', () => {
  const LATE: Partial<AttachedRiderOptions> = { entryPace: 'late-compress' };
  /** The first frame whose first substep is ENTRY_LATE_AFTER s after the onset's. */
  const FROM = ONSET + Math.round(ENTRY_LATE_AFTER / STEP);
  afterEach(() => { vi.unstubAllGlobals(); WOBBLE.entryNoPace = 0; });

  it('is read as its value, off by default and pinned off online', () => {
    expect(entryPaceSwitch('?entryPace=late-compress')).toEqual({ entryPace: 'late-compress' });
    expect(entryPaceSwitch('?entryPace=Late-Compress')).toEqual({ entryPace: 'late-compress' });
    for (const search of ['?entryPace=late', '?entryPace=compress-late', '?entryPace=late2b']) expect(entryPaceSwitch(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&entryPace=late-compress' });
    expect(surfZoneConfigFor(settings, 5, false).entryPace).toBe('late-compress');
    expect(surfZoneConfigFor(settings, 5, false, { entryPace: undefined }).entryPace).toBeUndefined();
  });

  it('acts only with Compress held: tall, crouch, Snap and straight rides (turns and reversals) are today\'s, frame for frame', () => {
    for (const key of Object.keys(TODAY)) {
      const [stance, drive] = key.split(':') as [Stance, Drive];
      if (stance === 'compress' && drive !== 'straight') continue;
      const r = ride(stance, drive, LATE);
      expect(digest(r.frames), key).toBe(TODAY[key][0]);
      expect(r.probe.every(idle), key).toBe(true);
    }
  });

  it('in Compress a turn is today\'s for 0.25 s after the onset; then the lean asked comes in three times as fast, to the stick\'s ask and no further', () => {
    expect(ENTRY_LATE_AFTER).toBe(0.25);
    expect(ENTRY_LATE_PACE).toBe(3);
    const today = ride('compress', 'turn'), r = ride('compress', 'turn', LATE);
    expect(digest(r.frames.slice(0, FROM))).toBe(digest(today.frames.slice(0, FROM)));
    expect(r.probe.slice(0, FROM).every((p) => p.pc === 0)).toBe(true);
    expect(r.probe[FROM].n).toBe(1);
    expect(r.probe[FROM].pc).toBe(1);
    // No sink, ever.
    expect(r.probe.every((p) => p.sh === 0 && p.low === 0)).toBe(true);
    const steps = (ask: number[], i: number) => Math.abs(ask[i] - ask[i - 1]);
    const before = steps(today.ask, FROM - 1);
    expect(steps(r.ask, FROM - 1)).toBe(before);
    expect(steps(r.ask, FROM) / before).toBeCloseTo(ENTRY_LATE_PACE, 1);
    // It comes to the stick's own ask, never past it, and is there before the stick is let go; today's is not.
    for (let i = ONSET; i < 60; i += 1) {
      expect(Math.abs(r.ask[i]), `${i}`).toBeLessThanOrEqual(Math.abs(r.own[i]) + 1e-9);
      expect(Math.abs(r.ask[i]), `${i}`).toBeGreaterThanOrEqual(Math.abs(today.ask[i]) - 1e-9);
    }
    // Within 0.01 rad of it: the last of the way is eased over REFERENCE_TIME, at any pace.
    expect(Math.abs(r.ask[59] - r.own[59])).toBeLessThan(0.01);
    expect(Math.abs(today.own[59] - today.ask[59])).toBeGreaterThan(0.1);
    // The stick back in the middle (from 1.0 s): today's pace.
    expect(r.probe.slice(60).every((p) => p.pc === 0)).toBe(true);
    expect(digest(r.frames)).not.toBe(TODAY['compress:turn'][0]);
  });

  it('never at a reversal: one onset, and the pace today\'s from the reversal\'s frame on', () => {
    for (const drive of ['rev', 'revR'] as Drive[]) {
      const r = ride('compress', drive, LATE);
      expect(r.probe[r.probe.length - 1].n, drive).toBe(1);
      expect(r.probe.slice(60).every((p) => p.pc === 0), drive).toBe(true);
    }
  });

  it('is for Compress held: let go before its time it never comes, let go while it runs it stops; Snap and the stick back end it too', () => {
    const custom = (input: (t: number) => Record<string, number>) => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...LATE });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      const pc: number[] = [];
      for (let n = 0; n < 70 && rider.attached; n += 1) {
        Object.assign(rider, { steer: 0, compress: 0, crouch: 0, snap: 0, ...input(n * STEP) });
        board.step(STEP, water);
        pc.push(rider.entryPaceProbe.pc);
      }
      return pc;
    };
    const on = (t: number, a: number, b = 9) => (t >= a - 1e-9 && t < b - 1e-9 ? 1 : 0);
    // Held all through, it comes; the windows below cut it.
    const all = custom((t) => ({ steer: on(t, 0.5), compress: on(t, 0.2) }));
    expect(all[FROM]).toBe(1);
    expect(custom((t) => ({ steer: on(t, 0.5), compress: on(t, 0.2, 0.7) })).every((p) => p === 0)).toBe(true);
    const cut = custom((t) => ({ steer: on(t, 0.5), compress: on(t, 0.2, 0.8) }));
    expect(cut[FROM]).toBe(1);
    expect(cut.slice(48).every((p) => p === 0)).toBe(true);
    expect(custom((t) => ({ steer: on(t, 0.5, 0.7), compress: on(t, 0.2) })).every((p) => p === 0)).toBe(true);
    expect(custom((t) => ({ steer: on(t, 0.5), compress: on(t, 0.2), snap: on(t, 0.7) })).every((p) => p === 0)).toBe(true);
    // Compress pressed after the onset is not a Compress turn's start.
    expect(custom((t) => ({ steer: on(t, 0.5), compress: on(t, 0.6) })).every((p) => p === 0)).toBe(true);
  });

  it('with the knob that takes the pace away it is today\'s ride, frame for frame', () => {
    WOBBLE.entryNoPace = 1;
    for (const drive of ['turn', 'rev', 'revR'] as Drive[]) {
      const r = ride('compress', drive, LATE);
      expect(digest(r.frames), drive).toBe(TODAY[`compress:${drive}`][0]);
      expect(r.probe.every((p) => p.pc === 0), drive).toBe(true);
    }
  });
});
