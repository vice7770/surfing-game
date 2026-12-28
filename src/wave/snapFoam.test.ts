import { describe, expect, it } from 'vitest';
import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH, SPLASH_AT, SPLASH_BIRTH_STRIDE, SPLASH_BORN, SPLASH_DENSE, SPLASH_FULL, SPLASH_KIND, SPLASH_LIES, SPLASH_STRIDE } from './boardSplash';
import { fanVelocity } from './snapFan';
import { SNAP_FOAM, SNAP_THREAD_WATER, SnapFoam, SPLASH_STEEP, SPLASH_WALL, snapTears, snapWay } from './snapFoam';

const DT = 1 / 60, FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE, flat = () => 0;
/** A step as in `snapSheet.test.ts`: the tail at (0, 0, z), and `flux` kg/s thrown up and to +x from the metre in front of it. */
function step(time: number, z: number, flux: number, aside = 1): Float64Array {
  const row = new Float64Array(SPLASH_STRIDE), put = (n: number, name: keyof typeof SHEET_AT, v: number) => { row[FROM + n * BOARD_SHEET_STRIDE + SHEET_AT[name]] = v; };
  row[SPLASH_AT.time] = time; row[SPLASH_AT.ridden] = 2; row[SPLASH_AT.wet] = 1; row[SPLASH_AT.leftZ] = row[SPLASH_AT.rightZ] = z;
  if (!(flux > 0)) return row;
  row[SPLASH_AT.sheets] = 2;
  for (const n of [0, 1]) for (const [name, v] of Object.entries({ z: z + 0.5 * n, alongZ: 1, length: 0.5, fluxMean: 0.5, flux: flux / 2, vx: aside + n, vy: 5, fan: 1 })) put(n, name as keyof typeof SHEET_AT, v);
  return row;
}
interface Piece { x: number; y: number; z: number; r: number; v: number[]; kind: number; flies: number; mark: number; born: number }
/** `steps` of a turn at 70 kg/s, as a board goes that does 5 m/s; what they threw. */
function turn(steps: number, flux: number | ((n: number) => number) = 70, amount = SPLASH_FULL, aside = 1, crowd = amount) {
  const wall = new SnapFoam(), out = new Float32Array(SPLASH_BORN * SPLASH_BIRTH_STRIDE), pieces: Piece[] = [], counts: number[] = [];
  // As in the ride, where every step is told, also those before the turn.
  wall.births(step(1 - DT, -0.08, 0), 0, DT, flat, out, amount);
  for (let n = 0; n < steps; n += 1) {
    const many = wall.births(step(1 + n * DT, n * 0.08, typeof flux === 'number' ? flux : flux(n), aside), 0, DT, flat, out, amount, crowd);
    counts.push(many);
    for (let k = 0; k < many; k += 1) { const b = out.slice(k * SPLASH_BIRTH_STRIDE, (k + 1) * SPLASH_BIRTH_STRIDE); pieces.push({ x: b[0], y: b[1], z: b[2], r: b[3], v: [b[4], b[5], b[6]], kind: b[7], flies: b[8], mark: b[11], born: 1 + n * DT }); }
  }
  return { wall, pieces, counts };
}
const fast = ({ v }: Piece) => Math.hypot(...v);

describe("the wall of a turning board made of the wave's foam (snapSplash=foam)", () => {
  it('throws the same pieces for the same rows, at any step no more than there is room for', () => {
    const { pieces, counts } = turn(60);
    expect(turn(60).pieces).toEqual(pieces);
    expect(Math.max(...turn(40, 260).counts)).toBeLessThanOrEqual(SPLASH_BORN);
    expect(counts.slice(5).every((many) => many > 90 && many < 170)).toBe(true);
    // Every one is of the wall, and stands for its foam.
    for (const { mark, r, kind } of pieces) {
      expect(mark).toBeGreaterThanOrEqual(SPLASH_WALL);
      expect(r).toBeGreaterThan(SNAP_FOAM.net.wide[0] / 2 - 1e-6);
      expect(Math.floor(kind)).toBeLessThanOrEqual(SPLASH_KIND.lands);
      expect(kind - Math.floor(kind)).toBeLessThanOrEqual(0.4501);
    }
  });

  it('is as heavy in its body as the water of the wall below its threads', () => {
    const { pieces } = turn(80), slow = pieces.filter(({ r, born }) => r > SNAP_FOAM.net.wide[1] / 2 && born > 1 + 19.5 * DT), foam = slow.reduce((sum, { r }) => sum + ((4 / 3) * Math.PI * r ** 3) / 1.25, 0);
    const kilos = foam * SNAP_FOAM.water * 1025;
    // 70 kg/s for a second once the wall has begun, twice as much with its slow water, and 0.63 of that slower than half of the top's speed.
    expect(kilos / (70 * 2 * SNAP_FOAM.net.from ** (2 / 3))).toBeGreaterThan(0.85);
    expect(kilos / (70 * 2 * SNAP_FOAM.net.from ** (2 / 3))).toBeLessThan(1.15);
  });

  it('is as fast as the law and leaves from 0.6 m of the edge, every way as fast', () => {
    const { wall, pieces } = turn(60), last = wall.sheet.columns[59], top = Math.hypot(...last.sheets[2].over);
    const late = pieces.filter(({ born }) => born > 1 + 54.5 * DT), places = late.map(({ z, born }) => z - (born - 1) / DT * 0.08), reach = Math.max(...places) - Math.min(...places);
    expect(Math.max(...late.map(fast))).toBeLessThan(top * 1.08);
    expect(Math.max(...late.map(fast))).toBeGreaterThan(top * 0.9);
    expect(reach).toBeGreaterThan(0.45);
    expect(reach).toBeLessThan(0.95);
    // Of the fast ones as many leave low as steep; and those at the tail's end go astern, those at the front foot ahead.
    const quick = late.filter((one) => fast(one) > 0.5 * top), steep = quick.map(({ v }) => (Math.atan2(v[1], Math.hypot(v[0], v[2])) * 180) / Math.PI);
    expect(Math.max(...steep) - Math.min(...steep)).toBeGreaterThan(25);
    const aside = (some: Piece[]) => some.reduce((sum, { v }) => sum + v[2] / Math.hypot(v[0], v[2]), 0) / some.length, by = [...quick].sort((a, b) => a.z - (a.born - 1) / DT * 0.08 - b.z + (b.born - 1) / DT * 0.08), third = Math.floor(by.length / 3);
    expect(aside(by.slice(-third)) - aside(by.slice(0, third))).toBeGreaterThan(0.3);
  });

  it('opens to both sides where the middle is steep, and has the way of the shared fan to the last digit in every flatter turn', () => {
    const way = (degrees: number, opening: number, foot = 0.4) => { const a = (degrees * Math.PI) / 180, middle = [5 * Math.cos(a), 5 * Math.sin(a), 0], own = [0, 0, 0], shared = [0, 0, 0]; snapWay(middle, [0.6, 0.8], foot, opening, 0.8, own); fanVelocity(middle, [0.6, 0.8], foot, opening, 0.8, shared); return { own, shared }; };
    for (const degrees of [5, 29, 44, 49]) for (const opening of [-1, -0.3, 0, 0.5, 1]) { const { own, shared } = way(degrees, opening); expect(own).toEqual(shared); }
    const steep = (opening: number) => { const [x, y, z] = way(80, opening, 0).own; expect(Math.hypot(x, y, z)).toBeCloseTo(4, 6); expect(z).toBeCloseTo(0, 6); return (Math.atan2(y, x) * 180) / Math.PI; };
    for (const [opening, degrees] of [[-1, 40], [0, 80], [1, 111]]) expect(steep(opening)).toBeCloseTo(degrees, 4);
    // Without a jump on the way there, and astern or ahead as before.
    for (let k = 0; k < 20; k += 1) expect(steep((k + 1) / 20) - steep(k / 20)).toBeCloseTo(31 / 20, 4);
    expect(way(80, 1, 0.8).own[2]).toBeCloseTo(way(80, 1, 0.8).shared[2], 6);
    expect(way(80, 1, 0.8).own[2]).toBeGreaterThan(0.1);
  });

  it('marks what a steep bottom throws, and no other turn, and its threads stand for all the water that is not in the body', () => {
    const steep = ({ mark }: Piece) => Math.floor(mark / SPLASH_STEEP) % 2 === 1, { pieces } = turn(80), late = pieces.filter(({ born }) => born > 1 + 19.5 * DT);
    expect(pieces.every(steep)).toBe(true);
    expect(turn(40, 70, SPLASH_FULL, 6).pieces.some(steep)).toBe(false);
    const threads = late.filter(({ r }) => r <= SNAP_FOAM.net.wide[1] / 2 + 1e-6).length * SNAP_THREAD_WATER, body = late.filter(({ r }) => r > SNAP_FOAM.net.wide[1] / 2 + 1e-6).reduce((sum, { r }) => sum + ((4 / 3) * Math.PI * r ** 3) / 1.25, 0) * SNAP_FOAM.water * 1025;
    // 70 kg/s for a second, and as much slower water with it.
    expect((threads + body) / (70 * SNAP_FOAM.whole)).toBeGreaterThan(0.88);
    expect((threads + body) / (70 * SNAP_FOAM.whole)).toBeLessThan(1.12);
  });

  it('is whole in its lower half and tears above it, beside the threads first and the faster the sooner', () => {
    const { tears, net } = SNAP_FOAM;
    expect(snapTears(0.2, 1)).toBe(tears.most);
    // Farther up in the body the older part opens, but nothing there before 0.7 s.
    for (let n = 0; n <= 10; n += 1) expect(snapTears(net.from - 1e-6, n / 10)).toBeGreaterThanOrEqual(tears.foot - 1e-4);
    expect(snapTears(net.from - 1e-6, 1)).toBeLessThan(tears.most);
    for (const off of [0, 0.5, 1]) expect(snapTears(0.55, off)).toBeGreaterThan(1.3 * snapTears(1, off));
    expect(snapTears(0.8, 0) / snapTears(0.8, 1)).toBeGreaterThan(5);
  });

  it('begins low and small, and not before the push is real', () => {
    const { counts, pieces } = turn(30);
    expect(counts[0]).toBe(0);
    expect(counts[3]).toBeLessThan(0.7 * counts[20]);
    const highest = (from: number, to: number) => Math.max(...pieces.filter(({ born }) => born >= 1 + from * DT - 1e-6 && born < 1 + to * DT).map(({ v }) => v[1]));
    expect(highest(0, 5)).toBeLessThan(0.7 * highest(15, 30));
  });

  it('comes down on the water: some of it stays there as foam, the rest goes under, and none is gone before', () => {
    const { pieces } = turn(60), lies = pieces.filter(({ kind }) => Math.floor(kind) === SPLASH_KIND.lands), full = ({ mark }: Piece) => Math.floor(mark / SPLASH_LIES) % 8;
    expect(lies.length).toBeGreaterThan(40);
    expect(lies.length).toBeLessThan(pieces.length / 2);
    for (const piece of pieces) expect(full(piece) > 0).toBe(lies.includes(piece));
    // None is told to end in the air: when its time is over it is long under the water.
    for (const { y, v, flies } of pieces) if (flies < SPLASH.longest - 1e-3) expect(y + v[1] * flies - (9.81 * flies ** 2) / 2).toBeLessThan(0);
    expect(SPLASH_DENSE).toBeLessThan(SPLASH_LIES * 8);
  });

  it('throws nothing where the board throws no wall, joins a short stop, and has less of it with the row on "Less"', () => {
    expect(turn(30, 0).pieces).toHaveLength(0);
    const { counts, wall } = turn(40, (n) => (n > 15 && n < 19 ? 0 : 70));
    expect(counts[17]).toBe(0);
    expect(new Set(wall.sheet.columns.map(({ strip }) => strip)).size).toBe(1);
    const less = turn(60, 70, SPLASH.less), all = turn(60);
    expect(less.pieces.length / all.pieces.length).toBeCloseTo(SPLASH.less.share, 1);
    expect(Math.max(...less.pieces.map(fast))).toBeLessThan(0.8 * Math.max(...all.pieces.map(fast)));
  });

  it('is as heavy with its places nearly gone, in fewer pieces of which the body\'s are larger; and to the last digit the same while there is room', () => {
    const heavy = (pieces: Piece[]) => { const late = pieces.filter(({ born }) => born > 1 + 19.5 * DT), thread = ({ r }: Piece) => r <= SNAP_FOAM.net.wide[1] / 2 + 1e-6; return late.filter(thread).length * SNAP_THREAD_WATER + late.filter((one) => !thread(one)).reduce((sum, { r }) => sum + ((4 / 3) * Math.PI * r ** 3) / 1.25, 0) * SNAP_FOAM.water * 1025; };
    const all = turn(80), crowded = (share: number) => turn(80, 70, SPLASH_FULL, 1, { share, larger: 1 / Math.sqrt(share) });
    expect(crowded(1).pieces).toEqual(all.pieces);
    for (const share of [0.8, 0.5, 0.3]) {
      const { pieces } = crowded(share);
      expect(pieces.length / all.pieces.length).toBeCloseTo(share, 1);
      expect(heavy(pieces) / heavy(all.pieces)).toBeGreaterThan(0.9);
      expect(heavy(pieces) / heavy(all.pieces)).toBeLessThan(1.1);
    }
  });

  it('opens to the left as to the right, as many pieces as fast', () => {
    const { pieces } = turn(60), other = turn(60, 70, SPLASH_FULL, -2).pieces, mean = (some: Piece[], k: number) => some.reduce((sum, { v }) => sum + v[k], 0) / some.length;
    // `step`'s two sheets go to one side with 1 and 2 m/s, and so to the other.
    expect(other).toHaveLength(pieces.length);
    expect(mean(other, 0)).toBeCloseTo(-mean(pieces, 0), 1);
    for (const k of [1, 2]) expect(mean(other, k)).toBeCloseTo(mean(pieces, k), 1);
  });

  it('tells how far it stands: not at all without a throw, more and more as it begins, and wholly under a real push', () => {
    const wall = new SnapFoam(), out = new Float32Array(SPLASH_BORN * SPLASH_BIRTH_STRIDE), stands: number[] = [];
    for (let n = 0; n < 40; n += 1) { wall.births(step(1 + n * DT, n * 0.08, n < 5 ? 0 : n < 30 ? 70 : 7), 0, DT, flat, out, SPLASH_FULL); stands.push(wall.stands); }
    expect(stands.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
    for (let n = 6; n < 20; n += 1) expect(stands[n]).toBeGreaterThanOrEqual(stands[n - 1]);
    expect(stands[25]).toBe(1);
    expect(stands[39]).toBeLessThan(0.3);
  });

  it('tells the middle of what stands, for its light', () => {
    const { wall } = turn(20), now = 1 + 20 * DT, middle = wall.middle(now)!;
    expect(middle.z).toBeGreaterThan(0);
    expect(middle.z).toBeLessThan(3);
    expect(middle.x).toBeGreaterThan(0);
    wall.clear();
    expect(wall.middle(now)).toBeUndefined();
    expect(wall.threw).toBe(-Infinity);
  });
});
