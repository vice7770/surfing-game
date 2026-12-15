/**
 * Flat water, before any wave (BRIEF.md §2): the pump and single let-gos, today's and `dipEnd=release`, at 9 to 13 m/s.
 * From the root: node_modules/.bin/rolldown docs/research/stability/pump-rise/flat.ts -o <folder>/flat.mjs --format esm --platform node && node <folder>/flat.mjs
 * READ ONLY. The owner's rider options of 2026-12-15, 18:50 UTC. Both stick sides ride; each line is the worse of the two.
 * `release` is the switch (the sink let out over 0.15 s); `at once` is the form not built: the sink ended on the step R2 is let go.
 * `no push` is the same let-go with no quicker turn back at all: what letting go of Compress costs by itself.
 */
import { Quaternion, Vector3 } from 'three';
import { AttachedRider, type AttachedRiderOptions } from '../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { MOVES, padAt } from '../move-score/moves';

const STEP = 1 / 60;
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper',
};
const ARMS = ['today', 'release', 'at once', 'no push'] as const;
type Arm = (typeof ARMS)[number];
interface Pad { stick: number; r2: number; l2: number }
interface Row { t: number; fold: number; rise: number; motor: number; load: number; res: number; sh: number; hd: number }

function ride(arm: Arm, speed: number, side: number, pad: (t: number) => Pad, seconds: number): { rows: Row[]; fell: boolean } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...(arm === 'release' ? { dipEnd: 'release' } : {}), ...(arm === 'no push' ? { reverseDip: undefined } : {}) });
  board.attach(rider);
  const water = new PlaneWater();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rd = rider as any;
  if (arm === 'at once') {
    // The form not built, from outside: the clocks stopped on the step Compress stops being the stance held, as Snap stops them.
    let was = false;
    const own = rd.reverseDipStick.bind(rd);
    rd.reverseDipStick = (h: number): void => {
      own(h);
      const held = rd.compressHeld as boolean;
      if (was && !held && rd.rdClock > 0) { rd.rdClock = -1; rd.rdReturnAt = -1; rd.rdShare = 0; }
      was = held;
    };
  }
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const rows: Row[] = [];
  const f = new Vector3();
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP, p = pad(t);
    Object.assign(rider, { steer: p.stick * side, compress: p.r2, crouch: p.l2, snap: 0 });
    board.step(STEP, water);
    f.set(0, 0, 1).applyQuaternion(board.orientation);
    rows.push({ t, fold: -rd.leg.rest, rise: rd.leg.rate, motor: rd.restRate, load: rd.leg.force / (rd.mass * 9.81), res: rd.balanceReserve, sh: rd.rdShare, hd: side * Math.atan2(f.x, f.z) * 180 / Math.PI });
  }
  return { rows, fell: !rider.attached };
}

const span = (rows: Row[], a: number, b: number) => rows.filter((q) => q.t >= a - 1e-6 && q.t <= b + 1e-6);
const line = (name: string, speed: number, arm: Arm, pad: (t: number) => Pad, go: number, end: number): void => {
  const out = [1, -1].map((side) => {
    const r = ride(arm, speed, side, pad, end);
    const w = span(r.rows, go, go + 0.5), up = span(r.rows, go, go + 0.6);
    const d0 = up[0]?.fold ?? NaN, top = Math.min(...up.map((q) => q.fold));
    const t90 = up.find((q) => q.fold <= d0 - 0.9 * (d0 - top));
    return { from: d0, top, t90: t90 ? t90.t - go : NaN, rise: Math.max(...w.map((q) => q.rise)), motor: Math.max(...w.map((q) => q.motor)), load: Math.min(...w.map((q) => q.load)), res: Math.min(...w.map((q) => q.res)), all: Math.min(...span(r.rows, go, go + 1).map((q) => q.res)), fell: r.fell ? r.rows[r.rows.length - 1].t : Infinity };
  });
  const [a, b] = out;
  console.log([name.padEnd(22), String(speed).padStart(2), arm.padEnd(7), a.from.toFixed(3), Math.max(a.top, b.top).toFixed(3), Math.max(a.t90, b.t90).toFixed(2), Math.max(a.motor, b.motor).toFixed(2), Math.max(a.rise, b.rise).toFixed(2), Math.min(a.load, b.load).toFixed(2), Math.min(a.res, b.res).toFixed(3), Math.min(a.all, b.all).toFixed(3), out.map((o) => (o.fell < Infinity ? o.fell.toFixed(2) : '-')).join('/')].join('  '));
};

console.log('drive                  m/s arm      from   top    t90   motor rise  least load/weight in 0.5 s, lowest reserve in 0.5 s, in 1 s, fell at (each side)');
for (const name of ['pumpcrouch', 'pump']) {
  const move = MOVES.find((m) => m.name === name);
  if (!move) throw new Error(name);
  for (const speed of [9, 10, 11, 12, 13]) for (const arm of ARMS) line(`${name}, 2nd rise`, speed, arm, (t) => padAt(move, t), 2.05, 5.1);
}
// One let-go: the stick over for 0.5 s, then held the other way; R2 let go `late` s after the push starts (0.7 s down, 0.6 s back).
for (const l2 of [1, 0]) for (const late of [0.1, 0.2, 0.3, 0.45, 0.6, 0.8, 1.0]) for (const speed of [9, 11, 13]) for (const arm of ARMS) {
  line(`${l2 ? 'L2 held' : 'no L2'}, let go +${late}`, speed, arm, (t) => ({ stick: t < 0.5 || t >= 1.5 ? 0 : t < 1 ? 1 : -1, r2: t >= 0.2 && t < 1 + late ? 1 : 0, l2: t >= 0.2 ? l2 : 0 }), 1 + late, 4);
}
