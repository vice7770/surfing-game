import { describe, expect, it } from 'vitest';
import { BodyMoves, channelsOf, type ArmPose, type BodyPose, type HeldInput } from './bodyMoves';
import { lipPose, type BoardNow, type LipState } from './lipTurn';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const wrap = (a: number) => Math.atan2(Math.sin(a * DEG), Math.cos(a * DEG)) / DEG;
type Frame = { t: number; pose: BodyPose; heading: number; at: number };
/** A ride: R2 and the stick toward the toes till 1.5 s, both let go, the stick toward the heels from 1.95 to 2.7 s; the board goes up the wave at `climb` m/s from 1.5 s, stands `nose` degrees up at most, leans `lean` and comes round by `round` from `from`; the hips `out` m over the heels, on legs so long. */
interface Ride { climb?: number; nose?: number; lean?: number; round?: number; from?: number; out?: number; legs?: number; snap?: number; stance?: 'regular' | 'goofy'; rate?: number; tremble?: number }
const FLAT: Ride = { nose: 14, lean: 40, round: 40, from: -105, out: 0.2, legs: 0.6 };
const FOLDED: Ride = { nose: 47, lean: 60, round: 150, from: -170, out: 0.4, legs: 0.6 };
const LAID: Ride = { nose: 28, lean: 86, round: 80, from: -118, out: 0.75, legs: 0.97 };
function play({ climb = 2, nose = 14, lean = 40, round = 40, from = -105, out = 0.2, legs = 0.6, snap = 0, stance = 'regular', rate = 120, tremble = 0 }: Ride = {}): Frame[] {
  const body = new BodyMoves();
  const way = stance === 'regular' ? 1 : -1;
  const frames: Frame[] = [];
  for (let n = 0; n <= 4 * rate; n += 1) {
    const t = n / rate;
    const top = smooth((t - 1.8) / 0.25) - smooth((t - 2.55) / 0.3);
    const heading = from * smooth((t - 0.5) / 1.2) + round * smooth((t - 2) / 0.65);
    const board: BoardNow = {
      climb: climb * (smooth((t - 1.4) / 0.4) - smooth((t - 2.3) / 0.4)), heading: way * heading * DEG, nose: nose * (smooth((t - 1.4) / 0.5) - 1.6 * smooth((t - 2.1) / 0.4)),
      lean: -40 * (smooth((t - 0.5) / 0.4) - smooth((t - 1.5) / 0.4)) + lean * (smooth((t - 1.9) / 0.4) - smooth((t - 2.6) / 0.4)), out: out * top, legs: 0.6 + (legs - 0.6) * top,
    };
    // A thumb that trembles, about where it is held.
    const shake = tremble * Math.sin(40 * t);
    const stick = t >= 0.5 && t < 1.5 ? shake - (1 - tremble) * way : t >= 1.95 && t < 2.7 ? (1 - tremble) * way + shake : shake;
    const held: HeldInput = { stick, crouch: 0, compress: t < 1.5 ? 1 : 0, slope: 0, snap: stick * way > 0 ? snap : 0, board };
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
  it('on the way up has both arms out like a T within 0.4 s, the trunk up', () => {
    const now = when(play(FLAT), 1.92);
    for (const arm of ['front', 'rear'] as const) expect(raised(now.pose[arm])).toBeGreaterThan(45);
    // Along the wave ahead, and back along it.
    expect(points(now, 'front')).toBeLessThan(-100);
    expect(points(now, 'rear')).toBeGreaterThan(60);
    expect(now.pose.trunk.nose).toBeLessThan(5);
  });
  it('folded over a steep board has the rear arm up over the head and the front hand low, pointing along the wave the whole way round', () => {
    const ride = turning(play(FOLDED));
    for (const now of ride) {
      expect(raised(now.pose.rear)).toBeGreaterThan(95);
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
    const { pose } = flat.at(-1)!;
    expect(Math.abs(wrap(Math.atan2(pose.front.toes, pose.front.nose) / DEG - pose.chest))).toBeLessThan(45);
  });
  it('goes from one shape to the other without a jump', () => {
    const state: LipState = { heading: -100, round: 60, into: 1, stands: 0, laid: 0, raised: 0 };
    for (const key of ['stands', 'laid', 'raised'] as const) for (const rest of [{ laid: 0 }, { laid: 1 }, { stands: 1, laid: 0.5 }]) {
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
      const board = { climb: 2 * smooth((t - 0.6) / 0.5), heading: 0.2 + 2.6 * smooth((t - 0.6) / 1.2), nose: 20, lean: 45 * smooth((t - 0.6) / 0.4), out: 0.3, legs: 0.7 };
      body.update(t, { stick: t > 0.5 ? 1 : 0, crouch: 0, compress: 1, slope: 0, board }, 'regular');
      expect(body.atLip).toBeLessThan(1e-3);
    }
  });
  it('leaves the Snap\'s button its own shape', () => {
    for (const { t, at } of play({ ...FLAT, snap: 1 })) if (t > 2.2 && t < 2.68) expect(at).toBeLessThan(0.35);
  });
  it('brings the front hand back round in front, not down past the bent knee', () => {
    const over = ({ nose, toes }: ArmPose) => Math.hypot(nose, toes);
    const ride = play({ ...FLAT, round: 65 });
    const end = over(when(ride, 3.9).pose.front);
    const start = over(when(ride, 2.7).pose.front);
    expect(start).toBeGreaterThan(75);
    // As it comes by the shoulder's own side it is still out before them.
    const by = ride.find(({ t, pose }) => t > 2.7 && pose.front.nose > -12)!;
    expect(over(by.pose.front)).toBeGreaterThan(55);
    for (const { t, pose } of ride) if (t > 2.7) expect(over(pose.front), `${t}`).toBeGreaterThan(end - 4);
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
