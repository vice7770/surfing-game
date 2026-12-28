import { describe, expect, it } from 'vitest';
import { G, RULES, bestNose, FEET, bottomTops, curve, cutbacks, deckUp, hangs, legsOf, noseOf, noseRound, noseSeen, pumps, secondsToNext, standUp, swings, timeUnder, wayMeasures, zigzag, type Row } from './timing-moments';

/**
 * Made-up rides. `seen` is the nose's height, deg, with the board along the wave (so the beach sees just that angle); `round` its way from above, 0 along the wave, + toward the wave;
 * `tilt` the board on its rail; `hips` the hips' height over still water, m; `legs` how far they are over the feet, m, square to the deck.
 */
interface Made { seconds: number; seen?: (t: number) => number; round?: (t: number) => number; tilt?: (t: number) => number; hips?: (t: number) => number; legs?: (t: number) => number; shoulders?: (t: number) => number; load?: (t: number) => number; phase?: (t: number) => string; way?: 1 | -1; along?: number; crest?: number }
const RAD = Math.PI / 180, STEP = 1 / 60;
type Q = [number, number, number, number];
const times = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const about = (axis: 0 | 1 | 2, deg: number): Q => { const q: Q = [0, 0, 0, Math.cos((deg * RAD) / 2)]; q[axis] = Math.sin((deg * RAD) / 2); return q; };
function made(m: Made): Row[] {
  const way = m.way ?? -1, rows: Row[] = [];
  for (let i = 0; i <= Math.round(m.seconds / STEP); i += 1) {
    const t = i * STEP, of = (f: ((t: number) => number) | undefined, none = 0): number => (f ? f(t) : none);
    // From the world's +z: turned to where the nose points from above, then up by its height, then on its rail.
    const heading = way * (90 + of(m.round)), lie = times(times(about(1, heading), about(0, -of(m.seen))), about(2, -way * of(m.tilt)));
    const [x, y, z, w] = lie, up = deckUp([x, y, z, w]), nose = noseOf([x, y, z, w]), hips = [way * (m.along ?? 5) * t, of(m.hips), 0] as const, legs = of(m.legs, 0.7), under = (k: number): number => hips[k] - (legs + FEET[1]) * up[k] - FEET[2] * nose[k];
    rows.push({
      t: 40 + t, phase: m.phase ? m.phase(t) : 'standing', lie, board: [under(0), under(1), under(2)], speed: [way * (m.along ?? 5), 0, 0],
      hips, head: [hips[0], hips[1] + 0.6, 0], shoulders: m.shoulders ? way * m.shoulders(t) : null, load: m.load ? m.load(t) : null, through: m.load ? 5 : null, crest: m.crest ?? 0, ahead: 2, face: 0.5,
    });
  }
  return rows;
}
/** A line through points [t, value], straight between them. */
const line = (...p: [number, number][]) => (t: number): number => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 0; i + 1 < p.length; i += 1) if (t <= p[i + 1][0]) return p[i][1] + ((p[i + 1][1] - p[i][1]) * (t - p[i][0])) / (p[i + 1][0] - p[i][0]);
  return p[p.length - 1][1];
};
const at = (t: number | undefined): number => (t === undefined ? Number.NaN : t - 40);

/** The turn all the moments are known of: up from 1.0 s, highest nose at 2.0 s, 45 below at 2.35 s, deepest landing at 2.8 s. */
const KNOWN: Made = {
  seconds: 4,
  seen: line([0, -20], [1.4, -20], [2, 60], [2.4, -60], [3, 0]),
  round: line([0, -60], [1, -60], [1.8, 20], [2.3, -80], [3, -60]),
  hips: line([0, 0.4], [0.8, 0], [1, 0], [2.1, 1.65], [2.8, 0.5], [4, 0.5]),
  legs: line([0, 0.8], [0.9, 0.5], [1.1, 0.5], [1.9, 0.9], [2.3, 0.9], [2.8, 0.45], [2.9, 0.45], [3.3, 0.8]),
  shoulders: line([0, 0], [1.2, 0], [1.6, 30], [1.8, 30], [2.2, -30]),
};

describe('the bottom turn and the turn at the top, in rides whose moments are known', () => {
  const rows = made(KNOWN), turns = bottomTops(rows, -1), m = turns[0]?.moments;
  const near = (name: string, t: number, by = 0.02): void => { expect(m[name], name).not.toBeNull(); expect(Math.abs(at(m[name]?.t) - t), `${name} at ${at(m[name]?.t).toFixed(3)}, made at ${t}`).toBeLessThanOrEqual(by); };

  it('reads the made-up ride as it was made', () => {
    expect(turns.length).toBe(1);
    // The nose from the side is its height foreshortened by the way round: at 1.8 s it is 20 deg round, 33 up. So the passes are looked up on the line the beach sees.
    const seen = noseSeen(rows, -1), pass = (level: number, up: boolean, from: number): number => { let i = Math.round(from * 60); while (up ? seen[i] < level : seen[i] > level) i += 1; return i / 60; };
    near('T1', 2, 0.05);
    for (const [name, level, up, from] of [['B2', 20, true, 1.4], ['B3', 45, true, 1.4], ['T2', 30, false, 2.05], ['T3', 0, false, 2.05], ['T4', -30, false, 2.05], ['T5', -45, false, 2.05]] as const) near(name, pass(level, up, from), 0.0167);
    // The hips leave the bottom at 1.0 s and rise 1.5 m/s: 5 cm later is 0.033 s later.
    near('C0', 1.033); near('Lo', 0.8, 0.21); near('Hi', 2.1);
    // The nose leaves -60 at 1.0 s, a hundred deg a second: 3 deg off is 0.03 s later.
    near('B0', 1.03);
    // The legs fold 0.3 m in 0.9 s: within 2 cm of the deepest 0.06 s sooner. They stretch 0.4 m from 1.1 to 1.9 s.
    near('B1', 0.84, 0.025); near('C1', 1.86, 0.03);
    // The shoulders go back 60 deg in 0.4 s from 1.8 s: 5 deg off is 0.033 s later.
    near('S0', 1.833);
    near('L1', 2.78, 0.03); near('L2', 3.01, 0.03);
    // The legs are longest from 1.9 to 2.3 s, so before the highest nose and not again after it.
    expect(at(m.Cx?.t)).toBeGreaterThan(1.89); expect(at(m.Cx?.t)).toBeLessThan(2.31); expect(turns[0].measures['C1-T1']!).toBeGreaterThan(0.08); expect(turns[0].measures.legsLong).toBeCloseTo(0.9, 2);
    expect(m.F).toBeNull(); expect(turns[0].why.F).toBe('no fall');
    expect(m.W1).toBeNull();
  });

  it('measures the seconds, the climb and the two turns from above', () => {
    const { measures } = turns[0];
    expect(measures['C0-T1']).toBeCloseTo(0.97, 1);
    expect(measures.climbed).toBeCloseTo(1.65, 2); expect(measures.climbedBodies).toBeCloseTo(1.65 / 1.75, 2);
    expect(measures.rise).toBeCloseTo(1.5, 2);
    expect(measures.lowDeg).toBeCloseTo(80, 0); expect(measures.lowSec).toBeCloseTo(0.8 * (74 / 80), 1);
    expect(measures.topDeg).toBeCloseTo(100, 0); expect(measures.topSec).toBeCloseTo(0.5 * (94 / 100), 1);
    expect(measures.lowSpeed).toBeCloseTo(5, 5);
  });

  it('is the same ride the other way along the wave', () => {
    const other = bottomTops(made({ ...KNOWN, way: 1 }), 1)[0];
    for (const [name, moment] of Object.entries(m)) if (moment) expect(at(other.moments[name]?.t), name).toBeCloseTo(at(moment.t), 6); else expect(other.moments[name], name).toBeNull();
    for (const [key, value] of Object.entries(turns[0].measures)) if (value !== null) expect(other.measures[key], key).toBeCloseTo(value, 6);
  });

  it('tells legs that are longest only after the highest nose, and a body that hangs beside the board', () => {
    const late = bottomTops(made({ ...KNOWN, legs: line([0, 0.8], [0.9, 0.5], [1.1, 0.5], [1.9, 0.65], [2, 0.65], [2.4, 1], [2.8, 0.45], [2.9, 0.45], [3.3, 0.8]) }), -1)[0];
    expect(at(late.moments.Cx?.t)).toBeCloseTo(2.4, 2); expect(late.measures.legsLate!).toBeCloseTo(0.4, 1); expect(late.measures['C1-T1']!).toBeLessThan(0); expect(late.measures.legsUp!).toBeLessThan(0.76);
    expect(at(late.moments.L1?.t)).toBeCloseTo(2.78, 1);
    // Legs that only grow longer until the fall have no landing.
    const none = made({ ...KNOWN, legs: line([0, 0.8], [0.9, 0.5], [1.1, 0.5], [1.9, 0.65], [2.4, 1], [2.8, 0.95]) }).map((r) => (r.t > 42.8 ? { ...r, phase: 'fallen' } : r)), [turn] = bottomTops(none, -1);
    expect(turn.moments.L1).toBeNull(); expect(turn.why.L1).toBe('fell first');
    // Square over the deck of a board that stands 60 up, the hips lean back 60 from straight up; the head stands over them.
    expect(late.measures.hangT1!).toBeGreaterThan(30); expect(late.measures.hangT1!).toBeLessThan(60); expect(late.measures.seenT1!).toBeLessThanOrEqual(late.measures.hangT1! + 1e-9);
    expect(hangs(0, 1)).toBe(0); expect(hangs(-1, 0)).toBeCloseTo(90, 9); expect(hangs(1, -1)).toBeCloseTo(135, 9); expect(hangs(0.1, 0.1)).toBeNull();
  });

  it('knows the board tilts before the nose swings: the turn begins with the tilt, if the nose follows', () => {
    const tilted = bottomTops(made({ ...KNOWN, tilt: line([0, 0], [0.7, 0], [1, 30], [1.8, 30], [2.1, -40]) }), -1)[0];
    expect(at(tilted.moments.B0?.t)).toBeCloseTo(0.73, 1);
    // A tilt long before is not the turn's.
    const early = bottomTops(made({ ...KNOWN, tilt: line([0, 0], [0.2, 0], [0.3, 30], [1.8, 30], [2.1, -40]) }), -1)[0];
    expect(at(early.moments.B0?.t)).toBeCloseTo(1.03, 1);
  });

  it('finds nothing where nothing is: straight on with a sway; the nose up on flat water; a nose that begins high and drops', () => {
    expect(bottomTops(made({ seconds: 5, seen: (t) => 8 * Math.sin(5 * t), round: (t) => -40 + 6 * Math.sin(3 * t), hips: (t) => 0.05 * Math.sin(4 * t) }), -1)).toEqual([]);
    expect(bottomTops(made({ ...KNOWN, hips: line([0, 0], [1, 0], [2, 0.3], [3, 0]) }), -1)).toEqual([]);
    expect(bottomTops(made({ seconds: 4, seen: line([0, 50], [2, 50], [2.4, -60]), hips: line([0, 0], [2, 2], [3, 0]) }), -1)).toEqual([]);
    expect(bottomTops(made({ ...KNOWN, phase: () => 'prone' }), -1)).toEqual([]);
    expect(bestNose(made({ seconds: 5, seen: (t) => 8 * Math.sin(5 * t) }), -1)).toBeCloseTo(8, 1);
  });

  it('tells what a fall cut off as missing, with its reason', () => {
    const cut = made(KNOWN).filter((r) => r.t <= 42.2).map((r) => (r.t > 42.15 ? { ...r, phase: 'fallen' } : r)), [turn] = bottomTops(cut, -1);
    expect(turn.moments.T1).not.toBeNull(); expect(at(turn.moments.F?.t)).toBeCloseTo(2.167, 2);
    for (const name of ['T3', 'T4', 'T5', 'T6', 'L1', 'L2']) { expect(turn.moments[name], name).toBeNull(); expect(turn.why[name], name).toBe('fell first'); }
    expect(turn.measures['T1-T5']).toBeNull(); expect(turn.measures.topSec).toBeNull(); expect(turn.measures.topDeg).toBeGreaterThan(30);
    expect(turn.measures.topChange).toBeNull();
  });

  it('takes a board that goes round flat past the camera, back along the wave and round again, for no turn at the top', () => {
    // 7 up all the way, the body climbing: from the beach the nose stands at 7, points at the camera, comes out at 173 and at last at 7 again.
    const flat = made({ seconds: 5, seen: () => 7, round: line([0, -30], [1.5, -170], [2.5, -170], [4, -10]), hips: line([0, 0], [4, 2]) }), seen = noseSeen(flat, -1);
    expect(Math.max(...seen)).toBeLessThan(181); expect(Math.abs(seen[seen.length - 1])).toBeLessThan(10); expect(Math.max(...seen)).toBeGreaterThan(165);
    expect(bottomTops(flat, -1)).toEqual([]); expect(bestNose(flat, -1)!).toBeLessThan(17);
    // Out of the camera's line straight into a rise: the nose was down while it pointed at the camera, so 24 up is a rise of its own.
    const [turn] = bottomTops(made({ seconds: 4, round: line([0, -90], [0.8, -90], [1.6, 0], [2.2, 0], [2.8, -60]), seen: line([0, 0], [1, 0], [2, 24], [2.2, 24], [2.8, -60]), hips: line([0, 0], [1, 0], [2.2, 1.5], [3, 0]) }), -1);
    expect(turn.moments.T1?.angle).toBeCloseTo(24, 0);
  });

  it('gives no highest nose to a ride that ends while the nose still comes up, and no turn to a nose that is up before the body leaves the bottom', () => {
    const fallen = made(KNOWN).filter((r) => r.t <= 41.95).map((r) => (r.t > 41.9 ? { ...r, phase: 'fallen' } : r)), [turn] = bottomTops(fallen, -1);
    expect(turn.moments.T1).toBeNull(); expect(turn.why.T1).toBe('fell first'); expect(turn.moments.C0).not.toBeNull(); expect(turn.moments.B3).not.toBeNull();
    for (const key of ['C0-T1', 'B1-T1', 'noseUp', 'seenT1', 'up-0.3']) expect(turn.measures[key], key).toBeNull();
    expect(turn.measures.rise).toBeCloseTo(1.5, 1);
    expect(bottomTops(made({ ...KNOWN, hips: line([0, 0.4], [0.8, 0], [2.4, 0], [3.4, 1.5]) }), -1)).toEqual([]);
  });

  it('says what the numbers of a stored ride do not hold', () => {
    const [turn] = bottomTops(made({ ...KNOWN, shoulders: undefined }), -1);
    expect(turn.moments.S0).toBeNull(); expect(turn.why.S0).toBe('not in the file');
    expect(turn.measures.feetLow).toBeNull(); expect(turn.measures.throughT1).toBeNull();
  });

  it('counts the seconds between two turns in a row, and gives each its own moments', () => {
    const twice = <T extends (t: number) => number>(f: T) => (t: number): number => f(t < 4 ? t : t - 4), two = bottomTops(made({ seconds: 8, seen: twice(KNOWN.seen!), round: twice(KNOWN.round!), hips: twice(KNOWN.hips!), legs: twice(KNOWN.legs!) }), -1);
    expect(two.length).toBe(2);
    for (const name of ['B0', 'C0', 'B2', 'T1', 'T5']) expect(two[1].moments[name]!.t - two[0].moments[name]!.t, name).toBeCloseTo(4, 1);
    const [gap] = secondsToNext(two);
    expect(gap).toBeCloseTo(two[1].moments.B0!.t - (two[0].moments.T6 ?? two[0].moments.T5)!.t, 9);
    expect(gap).toBeGreaterThan(1.5);
  });

  it('reads the feet: what they carry, and for how long under half the weight', () => {
    const [turn] = bottomTops(made({ ...KNOWN, load: line([0, 1], [1, 1.5], [1.7, 1.5], [1.9, 0.2], [2.3, 0.2], [2.5, 1]) }), -1);
    // Under half between 1.854 and 2.375 s.
    expect(turn.measures.feetLight).toBeCloseTo(2.375 - 1.854, 1); expect(turn.measures.feetLowMost).toBeCloseTo(1.5, 2); expect(turn.measures.throughT1).toBe(5);
  });
});

describe('every turn as a tracker on the board counts it', () => {
  it('counts turns with and without a climb: degrees, seconds, tilt, speed', () => {
    const list = swings(made({ seconds: 6, round: line([0, -70], [1, -70], [1.8, 10], [3, 10], [3.5, -120], [4.5, -120], [5, -105], [6, -105]), tilt: line([0, 0], [1, 0], [1.4, 40], [1.8, 0], [3, 0], [3.2, -50], [3.5, 0]) }), -1);
    expect(list.length).toBe(1);
    const m = list[0].measures;
    expect(m.lowDeg).toBeCloseTo(80, 1); expect(m.lowSec).toBeCloseTo(0.74, 1); expect(m.lowRoll).toBeCloseTo(40, 0); expect(m.lowLean).toBeCloseTo(40, 0); expect(m.lowSpeed).toBeCloseTo(5, 6);
    expect(m.topDeg).toBeCloseTo(130, 1); expect(m.topSec).toBeCloseTo(0.5 * (124 / 130), 1); expect(m.topRoll).toBeCloseTo(50, 0); expect(m.topPitch).toBeCloseTo(0, 6);
  });
  it('has no seconds for a turn the ride\'s end cuts off, and no turn in a sway', () => {
    const [cut] = swings(made({ seconds: 2, round: line([0, -70], [1, -70], [2, 20]) }), -1);
    expect(cut.measures.lowDeg).toBeCloseTo(90, 0); expect(cut.measures.lowSec).toBeNull(); expect(cut.measures.topDeg).toBeNull();
    expect(swings(made({ seconds: 5, round: (t) => -40 + 8 * Math.sin(3 * t) }), -1)).toEqual([]);
  });
});

describe('the way of the body', () => {
  it('lays the right curve through a parabola, and refuses too few points or points on one side', () => {
    const t = Array.from({ length: 13 }, (_, i) => i / 60), y = t.map((x) => 1 + 2 * x - 4.905 * x * x), c = curve(t, y, 0.1, 0.1)!;
    expect(c.v).toBeCloseTo(2 - 9.81 * 0.1, 6); expect(c.a).toBeCloseTo(-9.81, 6); expect(c.sd).toBeLessThan(1e-6);
    expect(curve(t, y, 0.1, 0.02)).toBeNull(); expect(curve(t, y, 0, 0.1)).toBeNull(); expect(curve([...t, Number.NaN], [...y, 9], 0.1, 0.1)!.a).toBeCloseTo(-9.81, 6);
  });

  it('reads a body that flies: nothing on the feet, the change takes as long as gravity needs', () => {
    // Pushed up with 2 g for 0.3 s (to 2.94 m/s), then free, caught at 0.9 s.
    const v0 = G * 0.3, h0 = 0.5 * G * 0.09, y = (t: number): number => (t < 1 ? 0 : t < 1.3 ? 0.5 * G * (t - 1) ** 2 : t < 1.9 ? h0 + v0 * (t - 1.3) - 0.5 * G * (t - 1.3) ** 2 : h0 + v0 * 0.6 - 0.5 * G * 0.36 + (v0 - G * 0.6) * (t - 1.9) + 0.5 * 3 * G * Math.min(0.2, t - 1.9) ** 2 + 3 * G * 0.2 * Math.max(0, t - 2.1));
    const t = Array.from({ length: 140 }, (_, i) => i / 60), hips = t.map(y), w = wayMeasures({ t, hips, head: hips.map((h) => h + 0.6) }, { Lo: { t: 1 }, T1: { t: 1.5 }, Hi: { t: 1.6 }, B1: { t: 1 } });
    // The push ends from one row to the next here, which no body does: the curve rounds that corner (2.94 m/s is 2.55).
    expect(w.rise!).toBeGreaterThan(2.5); expect(w.pushTop!).toBeLessThan(0.25); expect(w.pushTopLeast!).toBeCloseTo(0, 2);
    expect(w.topSeconds! / w.topFree!).toBeCloseTo(1, 0); expect(w.light!).toBeGreaterThan(0.45); expect(w.light!).toBeLessThan(0.62); expect(w.pushLow!).toBeGreaterThan(1.6);
    // Tenth by tenth: 2 g more than the weight at 1.15 s, nothing in the middle of the flight.
    expect(wayMeasures({ t, hips, head: hips }, { T1: { t: 1.3 } })['up-0.2']!).toBeGreaterThan(1.5); expect(w['up+0.1']!).toBeCloseTo(0, 1);
    // The same from every third picture, as a clip gives it.
    const few = t.filter((_, i) => i % 2 === 0), c = wayMeasures({ t: few, hips: few.map(y), head: few.map((x) => y(x) + 0.6) }, { Lo: { t: 1 }, T1: { t: 1.5 }, Hi: { t: 1.6 }, B1: { t: 1 } });
    expect(Math.abs(c.rise! - w.rise!)).toBeLessThan(0.1); expect(Math.abs(c.topSeconds! - w.topSeconds!)).toBeLessThan(0.04);
  });

  it('gives no height when the track begins at its own lowest point, and nothing from five points or fewer', () => {
    const t = Array.from({ length: 60 }, (_, i) => i / 60), hips = t.map((x) => x);
    expect(wayMeasures({ t, hips, head: hips }, { T1: { t: 0.8 } }).climbed).toBeNull();
    expect(wayMeasures({ t: [0, 1], hips: [0, 1], head: [0, 1] }, { T1: { t: 0.8 } }).rise).toBeNull();
  });

  it('counts the time under a level between the points', () => {
    expect(timeUnder([0, 1, 2, 3], [1, 0, 0, 1], 0.5)).toBeCloseTo(2, 9); expect(timeUnder([0, 1], [1, 1], 0.5)).toBe(0);
  });
});

describe('standing up, the turn back, the pump', () => {
  const drawn = { handsDown: 0.3, armsStraight: 0.6, rearFoot: 0.62, frontFoot: 0.78, handsLeave: 1.16 };
  const phase = (t: number): string => (t < 0.505 ? 'prone' : t < 1.225 ? 'push' : t < 1.705 ? 'landing' : 'standing');
  it('reads standing up from the ride\'s phases and the drawing\'s own times', () => {
    const rows = made({ seconds: 5, phase, round: line([0, -90], [3, -90], [3.8, 0]), legs: line([0, 0.3], [1.7, 0.7], [2, 0.5], [2.8, 0.9]) }), m = standUp(rows, -1, drawn)!.moments;
    const t = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v && at(v.t)]));
    expect(t.P0).toBeCloseTo(0.5, 2); expect(t.P1).toBeCloseTo(0.8, 2); expect(t.P2).toBeCloseTo(1.1, 2); expect(t.P3).toBeCloseTo(1.22, 1); expect(t.P5).toBeCloseTo(1.22 + 0.78 * 0.48, 1);
    expect(t.P6).toBeCloseTo(1.66, 2); expect(t.P7).toBeCloseTo(1.97, 1); expect(t.P8).toBeCloseTo(2.76, 1); expect(t.B0).toBeCloseTo(3.03, 1);
  });
  it('has nothing to say of a ride that begins standing, and names what never came', () => {
    expect(standUp(made({ seconds: 3 }), -1, drawn)).toBeNull();
    const cut = standUp(made({ seconds: 1.4, phase }), -1, drawn)!;
    expect(cut.moments.P3).not.toBeNull(); expect(cut.moments.P5).toBeNull(); expect(cut.why.P5).toBe('fell first'); expect(cut.measures['P1-P5']).toBeNull();
  });
  it('reads the turn back to the white water and round again', () => {
    const round = line([0, 0], [1, 0], [2, -160], [2.5, -160], [3.5, 0], [5, 0]), [c, ...more] = cutbacks(made({ seconds: 5, round }), -1);
    expect(more).toEqual([]);
    const t = Object.fromEntries(Object.entries(c.moments).map(([k, v]) => [k, v && at(v.t)]));
    expect(t.K0).toBeCloseTo(1 + 10 / 160, 1); expect(t.K1).toBeCloseTo(1 + 90 / 160, 2); expect(t.K2).toBeCloseTo(1 + 135 / 160, 2); expect(t.K3! >= 1.99 && t.K3! <= 2.51).toBe(true);
    expect(t.K4).toBeCloseTo(2.5 + 70 / 160, 2); expect(t.K5).toBeCloseTo(2.5 + 130 / 160, 2);
    expect(cutbacks(made({ seconds: 5, round: line([0, 0], [1, 0], [2, -60], [3, 0]) }), -1)).toEqual([]);
  });
  it('reads the pump\'s strokes', () => {
    const strokes = pumps(made({ seconds: 4, legs: (t) => 0.7 + 0.15 * Math.cos(2 * Math.PI * t) }), -1);
    // Tall at 1, 2 and 3 s (the ride's first row is no stroke); the last one isn't tall again before the ride ends.
    expect(strokes.length).toBe(3); expect(strokes[2].moments.U2).toBeNull();
    for (const s of strokes) { expect(s.measures['U1-D']).toBeCloseTo(0.5, 1); if (s.moments.U2) expect(s.measures['U1-U2']).toBeCloseTo(1, 1); expect(s.measures.depth).toBeCloseTo(0.3, 2); }
    expect(pumps(made({ seconds: 4, legs: (t) => 0.7 + 0.03 * Math.cos(2 * Math.PI * t) }), -1)).toEqual([]);
  });
});

describe('the parts', () => {
  it('reads how long the legs are, however the board lies', () => { for (const r of made({ seconds: 1, seen: (t) => 60 * t, tilt: (t) => 40 * t, legs: () => 0.62 })) expect(legsOf(r)).toBeCloseTo(0.62, 9); });
  it('keeps the last angle while the nose points at the camera', () => {
    const rows = made({ seconds: 2, round: line([0, 0], [1, -180]) }), seen = noseSeen(rows, -1);
    expect(seen[0]).toBeCloseTo(0, 6); expect(seen.every((x) => Number.isFinite(x))).toBe(true); expect(Math.abs(seen[60])).toBeCloseTo(180, 4); expect(noseRound(rows, -1)[60]).toBeCloseTo(-180, 4);
  });
  it('finds highs and lows and says whether the last one is finished', () => {
    expect(zigzag([0, 5, 1, 6, 5], 3)).toEqual([{ i: 0, high: false, sure: true }, { i: 1, high: true, sure: true }, { i: 2, high: false, sure: true }, { i: 3, high: true, sure: false }]);
    expect(zigzag([0, 1, 0, 1], 3)).toEqual([]); expect(zigzag([], 3)).toEqual([]);
  });
  it('keeps the rules\' numbers where the readme has them', () => { expect(RULES).toMatchObject({ up: 20, swing: 25, climb: 0.4, left: 0.05, held: 0.02, half: 0.1 }); });
});
