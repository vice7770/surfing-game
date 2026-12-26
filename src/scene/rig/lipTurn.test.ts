import { afterEach, describe as once, expect, it } from 'vitest';
import { BodyMoves, channelsOf, type ArmPose, type BodyPose, type HeldInput } from './bodyMoves';
import { FACES, lipPose, rideFaces, type BoardNow, type LipState } from './lipTurn';
import { RIG_SWITCHES, lipShouldersSwitch } from './stanceBlend';
import { inBothRests as describe } from './testRestPoses';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const wrap = (a: number) => Math.atan2(Math.sin(a * DEG), Math.cos(a * DEG)) / DEG;
type Frame = { t: number; pose: BodyPose; heading: number; at: number };
/** A ride: R2 and the stick toward the toes till 1.5 s, both let go, the stick toward the heels from 1.95 to 2.7 s; the board goes up the wave at `climb` m/s from 1.5 s, stands `nose` degrees up at most, leans `lean` and comes round by `round` from `from` within `takes` s of 2 s, R2 held again from `press` on; the hips `out` m over the heels, on legs so long. */
interface Ride { takes?: number; climb?: number; nose?: number; lean?: number; round?: number; from?: number; out?: number; legs?: number; snap?: number; stance?: 'regular' | 'goofy'; rate?: number; tremble?: number; press?: number; twist?: (t: number) => number }
const FLAT: Ride = { nose: 14, lean: 40, round: 40, from: -105, out: 0.2, legs: 0.6 };
const FOLDED: Ride = { nose: 47, lean: 60, round: 150, from: -170, out: 0.4, legs: 0.6 };
// At most 240 degrees a second (clip 52's laid out board: 228).
const LAID: Ride = { nose: 28, lean: 86, round: 80, from: -118, out: 0.75, legs: 0.97, takes: 0.5 };
function play({ takes = 0.65, climb = 2, nose = 14, lean = 40, round = 40, from = -105, out = 0.2, legs = 0.6, snap = 0, stance = 'regular', rate = 120, tremble = 0, press = 9, twist }: Ride = {}): Frame[] {
  const body = new BodyMoves();
  const way = stance === 'regular' ? 1 : -1;
  const frames: Frame[] = [];
  for (let n = 0; n <= 4 * rate; n += 1) {
    const t = n / rate;
    const top = smooth((t - 1.8) / 0.25) - smooth((t - 2.55) / 0.3);
    const heading = from * smooth((t - 0.5) / 1.2) + round * smooth((t - 2) / takes);
    const board: BoardNow = {
      climb: climb * (smooth((t - 1.4) / 0.4) - smooth((t - 2.3) / 0.4)), heading: way * heading * DEG, points: way * heading * DEG, nose: nose * (smooth((t - 1.4) / 0.5) - 1.6 * smooth((t - 2.1) / 0.4)),
      lean: -40 * (smooth((t - 0.5) / 0.4) - smooth((t - 1.5) / 0.4)) + lean * (smooth((t - 1.9) / 0.4) - smooth((t - 2.6) / 0.4)), out: out * top, legs: 0.6 + (legs - 0.6) * top, hang: 0, twist: twist?.(t),
    };
    // A thumb that trembles, about where it is held.
    const shake = tremble * Math.sin(40 * t);
    const stick = t >= 0.5 && t < 1.5 ? shake - (1 - tremble) * way : t >= 1.95 && t < 2.7 ? (1 - tremble) * way + shake : shake;
    const held: HeldInput = { stick, crouch: 0, compress: t < 1.5 || t >= press ? 1 : 0, slope: 0, snap: stick * way > 0 ? snap : 0, board };
    frames.push({ t, pose: structuredClone(body.update(t, held, stance)), heading, at: body.atLip });
  }
  return frames;
}
const when = (ride: Frame[], t: number) => ride.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
const turning = (ride: Frame[]) => ride.filter(({ t }) => t > 2.15 && t < 2.68);
/** An arm's angle from hanging down, and where in the world it points, degrees from the beach. */
const raised = ({ nose, toes }: ArmPose) => Math.hypot(nose, toes);
const points = ({ pose, heading }: Frame, arm: 'front' | 'rear') => wrap(heading - Math.atan2(pose[arm].toes, pose[arm].nose) / DEG);
const direction = ({ nose, toes }: ArmPose) => { const a = Math.hypot(nose, toes) * DEG, l = Math.hypot(nose, toes) || 1; return [(Math.sin(a) * nose) / l, -Math.cos(a), (Math.sin(a) * toes) / l]; };
const gap = (a: ArmPose, b: ArmPose) => { const [x, y] = [direction(a), direction(b)]; return Math.acos(Math.max(-1, Math.min(1, x[0] * y[0] + x[1] * y[1] + x[2] * y[2]))) / DEG; };

describe('up out of the low turn and round at the top toward the heels (clips 52 and 53)', () => {
  it('is nothing while the board doesn\'t go up', () => {
    for (const { at } of play({ climb: 0 })) expect(at).toBe(0);
  });
  it('on the way up has both arms out like a T within 0.4 s, no hand over its shoulder however steep the board, and the trunk folded over the toes till the turn', () => {
    const now = when(play(FLAT), 1.92);
    for (const arm of ['front', 'rear'] as const) expect(raised(now.pose[arm])).toBeGreaterThan(45);
    // Along the wave ahead, and back along it.
    expect(points(now, 'front')).toBeLessThan(-100);
    expect(points(now, 'rear')).toBeGreaterThan(60);
    expect(now.pose.trunk.nose).toBeLessThan(5);
    for (const shape of [FLAT, FOLDED, LAID]) {
      const ride = play(shape);
      for (const { t, pose } of ride) if (t > 1.7 && t < 2) for (const arm of ['front', 'rear'] as const) expect(raised(pose[arm]), `${arm} at ${t}`).toBeLessThan(80);
      const { trunk } = when(ride, 1.92).pose;
      expect(Math.hypot(trunk.nose, trunk.toes)).toBeGreaterThan(25);
      expect(Math.hypot(trunk.nose, trunk.toes)).toBeLessThan(40);
      expect(trunk.toes).toBeGreaterThan(20);
      // It comes up into the turn, 0.3 s after the stick.
      expect(when(ride, 2.3).pose.trunk.toes).toBeLessThan(12);
    }
  });
  it('lifts the arms as fast as the board comes round: not at all where it hardly turns, though it stands steep', () => {
    const highest = (ride: Frame[], arm: 'front' | 'rear') => Math.max(...ride.filter(({ t }) => t > 1.95).map(({ pose }) => raised(pose[arm])));
    const slow = play({ ...FOLDED, round: 14 });
    for (const arm of ['front', 'rear'] as const) expect(highest(slow, arm), arm).toBeLessThan(80);
    // The climb over, they ease down to where an ordinary ride has them.
    const plain = play({ ...FOLDED, round: 14, climb: 0 });
    for (const arm of ['front', 'rear'] as const) {
      const away = (t: number) => gap(when(slow, t).pose[arm], when(plain, t).pose[arm]);
      expect(away(2.65), arm).toBeLessThan(45);
      expect(away(3.1), arm).toBeLessThan(12);
    }
    // The head and the shoulders are in the turn all the same.
    expect(when(slow, 2.5).at).toBeGreaterThan(0.9);
    const by = [14, 60, 100, 150].map((round) => highest(play({ ...FOLDED, round }), 'rear'));
    for (let i = 1; i < by.length; i += 1) expect(by[i], `${by}`).toBeGreaterThanOrEqual(by[i - 1] - 1);
    expect(by.at(-1)).toBeGreaterThan(105);
  });
  it('begins the rear arm\'s way with the stick on a steep climb, before the board turns, and takes it down again softly if it doesn\'t', () => {
    // The stick goes over at 1.95 s; this board hardly comes round.
    const stays = { ...FOLDED, round: 3 };
    const [ride, before] = [play(stays), raised(when(play(stays), 1.94).pose.rear)];
    const most = Math.max(...ride.filter(({ t }) => t > 1.95 && t < 2.7).map(({ pose }) => raised(pose.rear)));
    expect(most).toBeGreaterThan(before + 10);
    // Never over the shoulder.
    expect(most).toBeLessThan(90);
    expect(raised(when(ride, 2.05).pose.rear)).toBeGreaterThan(before + 6);
    // Given up after 0.3 s, down as softly as after any turn.
    const peak = ride.find(({ t, pose }) => t > 1.95 && raised(pose.rear) === most)!;
    expect(raised(when(ride, 2.68).pose.rear)).toBeLessThan(most - 6);
    for (let i = 1; i < ride.length; i += 1) if (ride[i].t > peak.t && ride[i].t < 2.68) expect(gap(ride[i - 1].pose.rear, ride[i].pose.rear) * 120, `${ride[i].t}`).toBeLessThan(300);
    // A flat board asks for nothing of the kind.
    const flat = play({ ...FLAT, round: 3 });
    for (const { t, pose } of flat) if (t > 1.95 && t < 2.3) expect(raised(pose.rear)).toBeLessThan(80);
  });
  it('sinks into R2 as it is pressed on the way up or in the turn, without a step', () => {
    for (const press of [1.85, 2.1, 2.3]) {
      const ride = play({ ...LAID, press });
      const steps = ride.slice(1).map(({ t, pose }, i) => ({ t, by: Math.max(...(['front', 'rear'] as const).map((arm) => gap(pose[arm], ride[i].pose[arm]))) }));
      // Faster by no more than 1.5 degrees a picture than it was just before.
      steps.forEach(({ t, by }, i) => { if (Math.abs(t - press) < 0.02 && i) expect(by - steps[i - 1].by, `${press} at ${t}`).toBeLessThan(1.5); });
    }
  });
  it('takes the arms down as the board stops coming round, the stick still out', () => {
    const ride = play({ ...FOLDED, round: 100, takes: 0.35 });
    expect(Math.max(...ride.filter(({ t }) => t > 2 && t < 2.45).map(({ pose }) => raised(pose.rear)))).toBeGreaterThan(100);
    expect(raised(when(ride, 2.69).pose.rear)).toBeLessThan(90);
  });
  it('folded over a steep board has the rear arm up over the head and the front hand low, pointing along the wave the whole way round', () => {
    const ride = turning(play(FOLDED));
    // The rear one is up once the board is well under way, about 60 of its 150 degrees round.
    for (const now of ride) {
      if (now.t > 2.33 && now.t < 2.6) expect(raised(now.pose.rear), `${now.t}`).toBeGreaterThan(95);
      expect(raised(now.pose.front)).toBeLessThan(82);
    }
    for (const now of ride.filter(({ t }) => t > 2.35)) expect(Math.abs(points(now, 'front') + 90)).toBeLessThan(25);
  });
  it('laid out has the front arm up over the head and the rear hand low; flat has the front one round before the chest and never over the shoulder by much', () => {
    const laid = turning(play(LAID));
    expect(Math.max(...laid.map(({ pose }) => raised(pose.front)))).toBeGreaterThan(140);
    expect(Math.min(...laid.map(({ pose }) => raised(pose.rear)))).toBeLessThan(50);
    const flat = turning(play(FLAT));
    for (const { pose } of flat) {
      expect(raised(pose.front)).toBeLessThan(105);
      expect(raised(pose.rear)).toBeLessThan(80);
    }
    const { pose } = when(play({ ...FLAT, takes: 0.25 }), 2.25);
    expect(raised(pose.front)).toBeGreaterThan(70);
    expect(Math.abs(wrap(Math.atan2(pose.front.toes, pose.front.nose) / DEG - pose.chest))).toBeLessThan(45);
  });
  it('goes from one shape to the other without a jump', () => {
    const state: LipState = { heading: -100, round: 60, into: 1, stands: 0, laid: 0, raised: 0, over: 1 };
    for (const key of ['stands', 'laid', 'raised', 'over'] as const) for (const rest of [{ laid: 0 }, { laid: 1 }, { stands: 1, laid: 0.5 }]) {
      for (let x = 0; x < 1; x += 0.02) {
        const [a, b] = [lipPose({ ...state, ...rest, [key]: x }), lipPose({ ...state, ...rest, [key]: x + 0.02 })];
        for (const arm of ['front', 'rear'] as const) expect(gap(a[arm], b[arm]), `${key} ${x}`).toBeLessThan(6);
        for (const part of ['chest', 'hips', 'head'] as const) expect(Math.abs(a[part] - b[part])).toBeLessThan(2.5);
      }
    }
  });
  it('the board turns first: the shoulders stay behind and the head on where the turn goes', () => {
    const ride = play(FOLDED);
    const [start, early, end] = [when(ride, 1.98), when(ride, 2.25), when(ride, 2.65)];
    // The board 60 round, the shoulders have not begun to open against it.
    expect(early.heading - start.heading).toBeGreaterThan(40);
    expect(early.pose.chest - start.pose.chest).toBeLessThan(25);
    // The board all round, 150: in the world the shoulders have come less than 80.
    expect(end.heading - end.pose.chest - (start.heading - start.pose.chest)).toBeLessThan(95);
    expect(end.pose.chest).toBeGreaterThan(65);
    // The head before the board into it, then behind it.
    expect(when(ride, 2.1).pose.look!.yaw).toBeLessThan(-10);
    expect(end.pose.look!.yaw).toBeGreaterThan(25);
    // A small turn: the head nearly still in the world.
    const flat = play(FLAT);
    const eyes = (t: number) => { const now = when(flat, t); return now.heading - now.pose.look!.yaw; };
    expect(Math.abs(eyes(2.65) - eyes(2.0))).toBeLessThan(18);
  });
  it('a turn on the heels that takes the board up the wave is the low turn, not this one', () => {
    const body = new BodyMoves();
    for (let n = 0; n <= 240; n += 1) {
      const t = n / 120;
      const board = { climb: 2 * smooth((t - 0.6) / 0.5), heading: 0.2 + 2.6 * smooth((t - 0.6) / 1.2), points: 0.2 + 2.6 * smooth((t - 0.6) / 1.2), nose: 20, lean: 45 * smooth((t - 0.6) / 0.4), out: 0.3, legs: 0.7, hang: 0 };
      body.update(t, { stick: t > 0.5 ? 1 : 0, crouch: 0, compress: 1, slope: 0, board }, 'regular');
      expect(body.atLip).toBeLessThan(1e-3);
    }
  });
  it('leaves the Snap\'s button its own shape', () => {
    for (const { t, at } of play({ ...FLAT, snap: 1 })) if (t > 2.2 && t < 2.68) expect(at).toBeLessThan(0.35);
  });
  it('brings the front hand back round in front, not down past the bent knee', () => {
    const over = ({ nose, toes }: ArmPose) => Math.hypot(nose, toes);
    const ride = play({ ...FLAT, round: 65, takes: 0.3 });
    const end = Math.min(over(when(ride, 2.68).pose.front), over(when(ride, 3.9).pose.front));
    const start = over(when(ride, 2.3).pose.front);
    expect(start).toBeGreaterThan(75);
    // As it comes by the shoulder's own side it is still out before them.
    const by = ride.find(({ t, pose }) => t > 2.3 && pose.front.nose > -12)!;
    expect(over(by.pose.front)).toBeGreaterThan(55);
    for (const { t, pose } of ride) if (t > 2.3) expect(over(pose.front), `${t}`).toBeGreaterThan(end - 4);
  });
  it('is the same turn under a thumb that trembles, held out and let go', () => {
    for (const shape of [FLAT, FOLDED, LAID]) {
      const [still, shaken] = [play(shape), play({ ...shape, tremble: 0.07 })];
      for (const arm of ['front', 'rear'] as const) {
        const fastest = (ride: Frame[]) => Math.max(...ride.slice(1).map(({ t, pose }, i) => (t > 1.8 ? gap(pose[arm], ride[i].pose[arm]) * 120 : 0)));
        // It may come back a little later, not a second time, and hardly faster.
        still.forEach(({ t, pose }, i) => { if (t > 1.8) expect(gap(pose[arm], shaken[i].pose[arm]), `${shape.nose} ${arm} at ${t}`).toBeLessThan(35); });
        expect(fastest(shaken)).toBeLessThan(1.4 * fastest(still));
      }
    }
  });
  it('is the same body for a goofy surfer', () => {
    for (const shape of [FLAT, FOLDED, LAID]) {
      const [a, b] = [play(shape), play({ ...shape, stance: 'goofy' })];
      a.forEach(({ pose }, i) => channelsOf(pose).forEach((v, k) => expect(v).toBeCloseTo(channelsOf(b[i].pose)[k], 6)));
    }
  });
  it('is over with the stick, without a jump, and alike however fast the pictures come', () => {
    for (const shape of [FLAT, FOLDED, LAID]) {
      const whole = play(shape);
      expect(when(whole, 3.9).at).toBeLessThan(0.02);
      for (let i = 1; i < whole.length; i += 1) for (const arm of ['front', 'rear'] as const) expect(gap(whole[i].pose[arm], whole[i - 1].pose[arm]) * 120, `${shape.nose} ${arm} at ${whole[i].t}`).toBeLessThan(1000);
      for (const rate of [60, 30, 20]) for (const { t, pose } of play({ ...shape, rate })) {
        const same = when(whole, t).pose;
        for (const arm of ['front', 'rear'] as const) expect(gap(pose[arm], same[arm]), `${shape.nose} ${arm} at ${t}, ${rate}`).toBeLessThan(14);
        expect(Math.abs(pose.chest - same.chest)).toBeLessThan(6);
      }
    }
  });
});

once('the shoulders wound up and thrown as the ride\'s are (`?lipShoulders=ride`)', () => {
  afterEach(() => { RIG_SWITCHES.lipShoulders = undefined; });
  /** Wound up by 51 on the way up, thrown 52 over in 0.35 s as the board comes round, and back. */
  const twist = (t: number) => 51 * smooth((t - 1.4) / 0.3) - 103 * smooth((t - 1.95) / 0.35) + 95 * smooth((t - 2.35) / 0.35);
  const on = (ride: Ride) => { RIG_SWITCHES.lipShoulders = 'ride'; try { return play(ride); } finally { RIG_SWITCHES.lipShoulders = undefined; } };
  it('is a switch of its own, off unless asked for', () => {
    expect(lipShouldersSwitch('?lipShoulders=ride')).toEqual({ lipShoulders: 'ride' });
    expect(lipShouldersSwitch('?lipShoulders=ride', false)).toEqual({});
    expect(lipShouldersSwitch('?lipShoulders=on')).toEqual({});
    expect(lipShouldersSwitch('')).toEqual({});
  });
  it('off, no joint knows of the ride\'s twist', () => {
    for (const shape of [FLAT, FOLDED, LAID]) expect(play({ ...shape, twist })).toEqual(play(shape));
  });
  it('on, a ride that never goes to the top is the same to the last bit', () => {
    for (const shape of [FLAT, FOLDED, LAID]) expect(on({ ...shape, climb: 0, nose: 0, twist })).toEqual(play({ ...shape, climb: 0, nose: 0 }));
  });
  it('on, an ordinary turn high on the wave, the shoulders never 30 degrees round, is the same to the last bit', () => {
    for (const shape of [FLAT, FOLDED, LAID]) expect(on({ ...shape, twist: (t) => 0.55 * twist(t) })).toEqual(play(shape));
  });
  it('on, winds up and throws over at least 80 of the ride\'s 103 degrees, no later than the ride by more than two pictures, and only the shoulders, hips and eyes know', () => {
    const [ride, today] = [on({ ...FOLDED, twist }), play(FOLDED)];
    const most = ride.filter(({ t }) => t > 1.6 && t < 2.1).reduce((a, b) => (b.pose.chest > a.pose.chest ? b : a));
    const least = ride.filter(({ t }) => t > 2 && t < 2.6).reduce((a, b) => (b.pose.chest < a.pose.chest ? b : a));
    const throws = ride.map(({ t }) => ({ t, by: twist(t) })).reduce((a, b) => (b.by < a.by ? b : a));
    expect(most.pose.chest - least.pose.chest).toBeGreaterThan(80);
    expect(Math.abs(least.t - throws.t)).toBeLessThan(0.034);
    ride.forEach(({ pose }, i) => {
      const was = today[i].pose;
      expect({ ...pose, chest: 0, hips: 0, look: 0 }).toEqual({ ...was, chest: 0, hips: 0, look: 0 });
    });
  });
  it('wrings nobody: the hips near square to the feet and the chest near the hips, whatever the twist, without a jump', () => {
    let was = rideFaces(-91);
    for (let by = -90; by <= 90; by += 1) {
      const now = rideFaces(by);
      expect(Math.abs(now.hips - 90)).toBeLessThanOrEqual(FACES.across);
      expect(Math.abs(now.chest - now.hips)).toBeLessThanOrEqual(FACES.wrung);
      expect(now.chest).toBeGreaterThanOrEqual(was.chest);
      expect(now.chest - was.chest).toBeLessThan(1.6);
      was = now;
    }
    expect(rideFaces(0).chest).toBeCloseTo(FACES.rest.chest, 0);
  });
});
