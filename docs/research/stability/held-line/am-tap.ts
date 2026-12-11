// 3.9q phase 16 (REGISTRATION.md amendment X): the roll ledger's added-mass entry split by its four booking sites, by
// part, and by side of the board's centre line. Read only: nothing in `src` changes, and no number the board uses does.
//
// `BoardBody.roll.addedMass` is booked at four sites (`src/physics/BoardBody.ts`), each `this.roll.addedMass += …`:
//   A  ruling 3's push of the water's own acceleration on a patch's added mass (the `WATER_INERTIA` block, after
//      `waterAccel` / `wallFollowing` / `wallInertia` for patch k), one per patch that has wall water or the
//      library's acceleration;
//   B  `plateWall`, the submerged plate's share of that push, once a substep when `wallAny`;
//   C  the settle loop, one per patch that passes its `damping`/`radiation`/`addedMass` test, in patch order:
//      inertia = −m_a·Δv_ν − e·(v_ν + Δv_ν) (the implicit added mass, and the water entry), times (r × ν)·f;
//   D  `settlePlate`, one per station with plate heave, in station order: −heave·Δv_n times (r × n)·f.
// The tap turns `roll.addedMass` into an accessor on each board it sees (the same value is stored and returned, so
// every `+=` gives the same double), and tells the sites apart by when the write comes: before `plateInertia` (A),
// after it and before `settlePlate` (B when `wallAny`, then C), inside `settlePlate` (D). Site A's patch is the one
// the last `waterAccel` / `wallFollowing` / `wallInertia` call named; sites C and D's patches are found by replaying
// their loops' own skip tests on the board's arrays. At C the patch's Δv_ν is recovered from the write itself:
// inertia = write / ((r × ν)·f), then Δv_ν = −(inertia + e·v_ν) / (m_a + e), so implicit + entry = the write exactly.
// Sides: by the sign of the patch's (or station's) arm on the board's own left (`L` left of the centre line, `R` right).
/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

export interface AmStep {
  /** Each part's roll impulse over the step, N·m·s, [left, right]. */
  A: [number, number]; B: number; imp: [number, number]; entE: [number, number]; entI: [number, number]; D: [number, number];
  /** Writes outside the four sites (should stay 0), and the step's total of every write. */
  other: number; total: number;
  /** Counts: writes at A, B, C, D; C or D writes with no patch left for them; substeps. */
  nA: number; nB: number; nC: number; nD: number; mis: number; subs: number;
  /** Per side over the substeps: the sum of m_a (kg·substeps), of m_a·Δv_ν/h (N), of m_a·v_ν (kg·m/s), of e (kg). */
  ma: [number, number]; maA: [number, number]; maV: [number, number]; ent: [number, number];
  /** The most patches in one substep whose sample carried wall water, or the library's acceleration. */
  wall: number; accel: number;
}

const fresh = (): AmStep => ({
  A: [0, 0], B: 0, imp: [0, 0], entE: [0, 0], entI: [0, 0], D: [0, 0], other: 0, total: 0,
  nA: 0, nB: 0, nC: 0, nD: 0, mis: 0, subs: 0, ma: [0, 0], maA: [0, 0], maV: [0, 0], ent: [0, 0], wall: 0, accel: 0,
});

interface TapState {
  val: number; inSub: boolean; phase: 'asm' | 'post' | 'plate' | 'after'; firstPost: boolean; kC: number; iD: number;
  lastK: number; h: number; step: AmStep;
}

const taps = new WeakMap<object, TapState>();
let installed = false;
/** A probe's own hook run at the start of each of a board's substeps, before the tap's bookkeeping (the captive roll). */
const preHooks = new WeakMap<object, (h: number) => void>();
export function setPreHook(board: object, fn: ((h: number) => void) | null): void {
  if (fn) preHooks.set(board, fn); else preHooks.delete(board);
}

function attach(board: Any): TapState {
  let st = taps.get(board);
  if (st) return st;
  st = { val: board.roll.addedMass, inSub: false, phase: 'after', firstPost: false, kC: -1, iD: -1, lastK: -1, h: 0, step: fresh() };
  const s = st;
  taps.set(board, s);
  Object.defineProperty(board.roll, 'addedMass', {
    configurable: true,
    enumerable: true,
    get: () => s.val,
    set: (v: number) => {
      const d = v - s.val;
      s.val = v;
      if (!s.inSub) return;
      write(board, s, d);
    },
  });
  return s;
}

function sideOf(board: Any, rx: number, ry: number, rz: number): 0 | 1 {
  const R = board.rotation as number[];
  return rx * R[0] + ry * R[3] + rz * R[6] >= 0 ? 0 : 1;
}

function write(board: Any, s: TapState, d: number): void {
  const a = s.step;
  a.total += d;
  if (s.phase === 'asm') {
    const k = s.lastK;
    if (k < 0) { a.other += d; return; }
    const arm = board.arm as Float64Array;
    a.A[sideOf(board, arm[3 * k], arm[3 * k + 1], arm[3 * k + 2])] += d;
    a.nA += 1;
    return;
  }
  if (s.phase === 'post') {
    if (s.firstPost) {
      s.firstPost = false;
      if (board.wallAny) { a.B += d; a.nB += 1; return; }
    }
    const count = board.count as number;
    const damping = board.damping as Float64Array, radiation = board.radiation as Float64Array, added = board.addedMass as Float64Array;
    let k = s.kC + 1;
    while (k < count && !(damping[k] > 0) && !(radiation[k] > 0) && !(added[k] > 0)) k += 1;
    if (k >= count) { a.mis += 1; a.other += d; return; }
    s.kC = k;
    a.nC += 1;
    const arm = board.arm as Float64Array, nu = board.surfaceNormal as Float64Array, R = board.rotation as number[];
    const rx = arm[3 * k], ry = arm[3 * k + 1], rz = arm[3 * k + 2];
    const ux = nu[3 * k], uy = nu[3 * k + 1], uz = nu[3 * k + 2];
    const sx = ry * uz - rz * uy, sy = rz * ux - rx * uz, sz = rx * uy - ry * ux;
    const about = sx * R[2] + sy * R[5] + sz * R[8];
    const ma = added[k], e = (board.entrained as Float64Array)[k], vs = (board.surfaceSpeed as Float64Array)[k];
    const side = sideOf(board, rx, ry, rz);
    if (Math.abs(about) > 1e-12 && ma + e > 0) {
      const inertia = d / about;
      const dv = -(inertia + e * vs) / (ma + e);
      const imp = -ma * dv * about, entE = -e * vs * about;
      a.imp[side] += imp;
      a.entE[side] += entE;
      a.entI[side] += d - imp - entE;
      a.maA[side] += (ma * dv) / s.h;
    } else {
      a.imp[side] += d;
    }
    a.ma[side] += ma;
    a.maV[side] += ma * vs;
    a.ent[side] += e;
    return;
  }
  if (s.phase === 'plate') {
    const heave = board.stationHeave as Float64Array;
    let i = s.iD + 1;
    while (i < heave.length && !(heave[i] > 0)) i += 1;
    if (i >= heave.length) { a.mis += 1; a.other += d; return; }
    s.iD = i;
    a.nD += 1;
    const sa = board.stationArm as Float64Array;
    a.D[sideOf(board, sa[3 * i], sa[3 * i + 1], sa[3 * i + 2])] += d;
    return;
  }
  a.other += d;
}

/** Install the tap on the class (once, before any board that should be tapped takes a substep). */
export function installAmTap(BoardBodyClass: Any): void {
  if (installed) return;
  installed = true;
  const P = BoardBodyClass.prototype as Any;
  const substep = P.substep;
  P.substep = function (this: Any, h: number, water: unknown): unknown {
    preHooks.get(this)?.(h);
    const s = attach(this);
    if (this.substepsTaken === 1) s.step = fresh();
    s.inSub = true; s.phase = 'asm'; s.firstPost = false; s.kC = -1; s.iD = -1; s.lastK = -1; s.h = h;
    s.step.subs += 1;
    try {
      return substep.call(this, h, water);
    } finally {
      s.inSub = false; s.phase = 'after';
      const samples = this.samples as Any[];
      let wall = 0, accel = 0;
      for (const x of samples) { if (x?.wallWater) wall += 1; if (x && x.flowAccelX !== undefined) accel += 1; }
      s.step.wall = Math.max(s.step.wall, wall);
      s.step.accel = Math.max(s.step.accel, accel);
    }
  };
  const plateInertia = P.plateInertia;
  P.plateInertia = function (this: Any, system: unknown): unknown {
    const out = plateInertia.call(this, system);
    const s = taps.get(this);
    if (s && s.inSub) { s.phase = 'post'; s.firstPost = true; }
    return out;
  };
  const settlePlate = P.settlePlate;
  P.settlePlate = function (this: Any, ...args: unknown[]): unknown {
    const s = taps.get(this);
    if (s && s.inSub) s.phase = 'plate';
    const out = settlePlate.apply(this, args);
    if (s && s.inSub) s.phase = 'after';
    return out;
  };
  for (const name of ['waterAccel', 'wallFollowing', 'wallInertia']) {
    const f = P[name];
    P[name] = function (this: Any, k: number, ...rest: unknown[]): unknown {
      const s = taps.get(this);
      if (s) s.lastK = k;
      return f.call(this, k, ...rest);
    };
  }
}

/** The last step's split, as mean moments over `dt` (N·m) and per-side means; null before the first tapped step. */
export function amRow(board: object, dt: number): Record<string, unknown> | null {
  const s = taps.get(board);
  if (!s) return null;
  const a = s.step;
  const r = (x: number, d = 3): number | null => (Number.isFinite(x) ? +x.toFixed(d) : null);
  const m = (x: [number, number]): (number | null)[] => [r(x[0] / dt), r(x[1] / dt)];
  const per = (x: [number, number], w: [number, number], d = 3): (number | null)[] => [w[0] > 0 ? r(x[0] / w[0], d) : null, w[1] > 0 ? r(x[1] / w[1], d) : null];
  return {
    A: m(a.A), B: r(a.B / dt), imp: m(a.imp), entE: m(a.entE), entI: m(a.entI), D: m(a.D), other: r(a.other / dt), total: r(a.total / dt),
    nA: a.nA, nB: a.nB, nC: a.nC, nD: a.nD, mis: a.mis, subs: a.subs,
    ma: [r(a.ma[0] / Math.max(1, a.subs), 2), r(a.ma[1] / Math.max(1, a.subs), 2)],
    an: per(a.maA, a.ma), vn: per(a.maV, a.ma), ent: [r(a.ent[0] / Math.max(1, a.subs), 4), r(a.ent[1] / Math.max(1, a.subs), 4)],
    wall: a.wall, accel: a.accel,
  };
}
