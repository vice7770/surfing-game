import { THRUSTER } from '../../physics/finForces';
import { BEACH_BOARD_SHAPE } from '../board/beachBoardShape';
import { finOutline } from '../board/finGeometry';
import { CELL } from './SandBed';

/**
 * Bodies that lie, sit or lean on the giving sand (`?beachSand=deep`), other than a walking foot: each a small grid of its underside in its own frame.
 * `board` lies on its bottom, `deck` on its deck, `fins` are the board's three fins (they stand out of its bottom and share its frame), `seat` is a sitting
 * body with the thighs' beginnings, `heel` a bare heel with the sole rising ahead of it, `hand` an open hand.
 */
export type LaidKind = 'board' | 'deck' | 'fins' | 'seat' | 'heel' | 'hand';

/** One body on the sand this picture, by its place. */
export interface LaidInSand {
  kind: LaidKind;
  /** Two hands or two heels are two bodies; the hand's thumb lies on the inner side. */
  side?: 'left' | 'right';
  /** The body's own middle on the ground, m: the board's as `BoardMesh` has it, between the sitting bones, the heel's middle, the palm's middle. */
  x: number;
  z: number;
  /** Where its front points, rad, as the walker's heading: the board's nose, the knees, the toes, the fingers. */
  heading: number;
  /** How far its lowest point stands under the untouched beach, m; less than 0: in the air. */
  depth: number;
  /** Its front raised and its +x side raised against the beach, rad (both 0: it lies as the beach does). */
  pitch?: number;
  roll?: number;
  /** Its lengths and widths against the middle one, 1. */
  size?: number;
}

/** An underside: heights `y`, m, row after row ahead; `NOTHING` where the body has none. The frame's middle is at `x0`, `z0` before the first point. */
export interface Stamp {
  y: Float32Array;
  nx: number;
  nz: number;
  /** The frame's place of the first point's middle, m. */
  x0: number;
  z0: number;
  /** The lowest height in it. */
  low: number;
  /** How much of the usual rim comes up round it: a broad soft body packs the sand under it more than it pushes it out (a choice). 1 when left out. */
  rim?: number;
  /** The rim comes up behind it: a body that sits down pushes the sand back. */
  back?: boolean;
  /** The rim stays under this height, m: what would come up beyond goes where the rim is lower. */
  most?: number;
  /** How much more comes up on the side the body is dragged to: 2 when left out. */
  dragged?: number;
}

export const NOTHING = 1e3;

/** A grid over `half` across and from `back` to `front` ahead, m, filled by `at`. */
function stamp(half: number, back: number, front: number, at: (a: number, l: number) => number): Stamp {
  const nx = 2 * Math.ceil(half / CELL), nz = Math.ceil((front - back) / CELL);
  const x0 = (-nx / 2 + 0.5) * CELL, z0 = back + 0.5 * CELL;
  const y = new Float32Array(nx * nz);
  let low = Infinity;
  for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) {
    const v = at(x0 + i * CELL, z0 + j * CELL);
    y[j * nx + i] = v;
    if (v < low) low = v;
  }
  return { y, nx, nz, x0, z0, low };
}

/** The round underside of an egg standing on its long side: `r` from its middle (1 at the edge), `c` its half height; steep on past the edge. */
const egg = (r2: number, c: number) => r2 < 0.94 ? c * (1 - Math.sqrt(1 - r2)) : c * (0.755 + 2.05 * (r2 - 0.94));

/** The board's bottom or, turned over, its deck, as drawn (`BoardMesh.ts`), in the frame of its mesh. */
function boardStamp(deck: boolean): Stamp {
  const { length, centerOfMass: c, taper, curves } = BEACH_BOARD_SHAPE;
  let half = 0;
  for (let s = 0; s <= 1; s += 0.02) half = Math.max(half, curves.width(s) / 2);
  const margin = 0.012;
  return stamp(half + margin + Math.abs(c.x), -length / 2 - c.z - margin, length / 2 - c.z + margin, (a, l) => {
    const s = Math.min(1, Math.max(0, (l + c.z) / length + 0.5));
    const wide = curves.width(s) / 2, x = a + c.x;
    // Past the outline the rail turns up.
    const out = Math.max(0, Math.abs(x) - wide, Math.abs((l + c.z) / length) > 0.5 ? Math.abs(l + c.z) - length / 2 : 0);
    if (out > margin) return NOTHING;
    const u = wide > 1e-4 ? Math.min(1, Math.abs(x) / wide) : 0;
    const face = deck ? -(curves.rocker(s) + curves.thickness(s) * (1 - taper * u * u) - c.y) : curves.rocker(s) - c.y;
    return face + 2 * out;
  });
}

/** A fin where the mesh has it: its root's middle, its toe, and how far down it reaches at a place along it. */
const FINS = THRUSTER.map((spec) => {
  const { length, centerOfMass: c, curves } = BEACH_BOARD_SHAPE;
  const s = spec.fromTail / length, { points } = finOutline(spec);
  const [lead, tipLead, tipBack, back] = points;
  const reach = (l: number) => {
    // Down to the outline's edge: the raked front and back, the tip between.
    if (l > lead[0] || l < back[0]) return 0;
    if (l > tipLead[0]) return spec.depth * (lead[0] - l) / (lead[0] - tipLead[0]);
    return l < tipBack[0] ? spec.depth * (l - back[0]) / (tipBack[0] - back[0]) : spec.depth;
  };
  return { x: spec.side * (curves.width(s) / 2 - spec.fromRail) - c.x, z: (s - 0.5) * length - c.z, y: curves.rocker(s) - c.y, toe: -spec.side * spec.toe, tip: curves.rocker(s) - c.y - spec.depth, from: back[0], to: lead[0], reach };
});
/** The drawn fin's thickness with its rounded edge, m. */
const FIN_THICK = 0.009;

/** How low the fins reach at a place of the board's frame. */
function finsAt(a: number, l: number): number {
  let low = NOTHING;
  for (const f of FINS) {
    const dx = a - f.x, dz = l - f.z, c = Math.cos(f.toe), n = Math.sin(f.toe);
    const along = dz * c + dx * n, across = Math.abs(dx * c - dz * n);
    const reach = f.reach(along);
    // Sand can't show a cut thinner than two of its points: its walls lean out from the blade.
    if (reach > 0 && across < 0.03) low = Math.min(low, f.y - reach + 5 * Math.max(0, across - FIN_THICK / 2));
  }
  return low;
}

function finStamp(): Stamp {
  const front = Math.max(...FINS.map((f) => f.z + f.to)) + 0.02, back = Math.min(...FINS.map((f) => f.z + f.from)) - 0.02;
  return stamp(Math.max(...FINS.map((f) => Math.abs(f.x))) + 0.04, back, front, finsAt);
}

/** The board on its bottom as it goes into the sand: belly, rails and fins in one. The wide belly packs most of what it presses and slides over the rest, a low rim comes up (choices). */
function wholeBoard(): Stamp {
  const { y, nx, nz, x0, z0 } = stampOf('board');
  return { y: y.map((v, k) => Math.min(v, finsAt(x0 + (k % nx) * CELL, z0 + Math.floor(k / nx) * CELL))), nx, nz, x0, z0, low: Math.min(...FINS.map((f) => f.tip)), rim: 0.4, most: 0.014, dragged: 0.5 };
}

/** The lower of two heights, run together over `soft` m where they meet. */
const blend = (a: number, b: number, soft: number) => { const t = Math.max(0, soft - Math.abs(a - b)) / soft; return Math.min(a, b) - t * t * soft / 4; };

/**
 * A sitting body's underside, the knees up ahead (+z): one wide soft hollow, flat in the middle, some 40 cm across and 28 long with the backs of the thighs
 * (a middle adult's breadth over the hips sitting is 36 cm, and cloth and flesh spread: a choice), a little deeper at the back, a low ridge between the
 * thighs. Not quite even, as cloth and a body that settles leave it.
 */
function seatStamp(): Stamp {
  return { ...stamp(0.25, -0.19, 0.24, (a, l) => {
    const turn = Math.atan2(l + 0.01, a), uneven = 1 + 0.05 * Math.sin(2 * turn + 0.7) + 0.04 * Math.sin(3 * turn - 1.1);
    const r2 = ((a / 0.232) ** 2 + ((l + 0.015) / 0.158) ** 2) * uneven;
    const hollow = 0.03 * Math.max(0, l + 0.12) + 0.013 * r2 + 0.032 * r2 ** 3;
    // The backs of the thighs lie on for a hand's breadth, then go up to the knees.
    const thigh = 0.007 + 0.09 * Math.max(0, l - 0.04) + 0.8 * Math.max(0, l - 0.15) + 0.045 * ((Math.abs(a) - 0.1) / 0.088) ** 4 + 0.012 * ((Math.abs(a) - 0.1) / 0.088) ** 2;
    return Math.min(NOTHING, l > 0.02 ? blend(hollow, thigh, 0.012) : hollow);
  }), rim: 0.13, back: true };
}

/** A bare heel, 6 cm wide, and the sole that goes up ahead of it. */
function heelStamp(): Stamp {
  return stamp(0.05, -0.05, 0.12, (a, l) => {
    const heel = egg((a / 0.031) ** 2 + (l / 0.036) ** 2, 0.03);
    const sole = l > 0 ? 0.006 + l * Math.tan(0.35) + egg((a / (0.031 + 0.1 * l)) ** 2, 0.02) : NOTHING;
    return Math.min(heel, sole);
  });
}

/** The right hand flat, fingers ahead and a little apart; the heel of the hand lowest, the fingers 2.5 to 5 mm higher (a choice: a hand that is leaned on). Lengths: a middle adult's hand, 18.5 cm. */
const FINGERS: readonly (readonly [number, number, number, number, number])[] = [
  // Root across and ahead, angle outward, length, half width.
  [-0.031, 0.046, -0.2, 0.068, 0.0085], [-0.0105, 0.052, -0.05, 0.077, 0.0085], [0.0105, 0.049, 0.09, 0.071, 0.0082], [0.03, 0.038, 0.26, 0.056, 0.0075],
  [-0.036, -0.022, -0.95, 0.06, 0.01],
];
function handStamp(loose: boolean): Stamp {
  return stamp(0.1, -0.075, 0.145, (a, l) => {
    const r2 = (a / 0.043) ** 2 + (l / 0.056) ** 2;
    // The heel of the hand carries, the middle of the palm hardly touches.
    let low = r2 < 1.7 ? 0.004 * Math.min(1, Math.max(0, (l + 0.05) / 0.09)) + 0.003 * Math.max(0, 1 - (a / 0.024) ** 2 - ((l - 0.005) / 0.028) ** 2) + egg(Math.max(0, r2 - 0.45) / 0.55, 0.012) : NOTHING;
    if (loose) {
      // Dry grains run together between and over the fingers: one soft lobe ahead of the palm, and a trace of the thumb.
      const t = Math.min(1, Math.max(0, (l - 0.03) / 0.085)), lobe = ((a + 0.002) / (0.05 - 0.012 * t)) ** 2 + (Math.max(0, l - 0.085) / 0.036) ** 2;
      if (l > 0.02 && lobe < 1.6) low = Math.min(low, 0.0045 + 0.0035 * t + egg(lobe, 0.01));
    }
    for (const [fx, fl, turn, length, wide] of loose ? FINGERS.slice(4) : FINGERS) {
      const c = Math.cos(turn), n = Math.sin(turn), dx = a - fx, dl = l - fl;
      const along = Math.max(0, Math.min(length, dl * c + dx * n));
      const off = Math.hypot(dx - along * n, dl - along * c) / wide;
      if (off < 1.6) low = Math.min(low, 0.0025 + 0.0025 * along / length + egg(off * off, 0.008));
    }
    return low;
  });
}

const MAKE: Record<LaidKind, () => Stamp> = { board: () => boardStamp(false), deck: () => boardStamp(true), fins: finStamp, seat: seatStamp, heel: heelStamp, hand: () => handStamp(false) };
const made: Partial<Record<LaidKind, Stamp>> = {};
/** The kind's underside; worked out when it is first asked for. */
export function stampOf(kind: LaidKind): Stamp {
  return made[kind] ??= MAKE[kind]();
}

let looseHand: Stamp | undefined, finned: Stamp | undefined;
/** The underside as the sand can show it: the board with its fins; fingers in damp sand only. */
export function shownIn(kind: LaidKind, firm: number): Stamp {
  if (kind === 'board') return finned ??= wholeBoard();
  return kind === 'hand' && firm < 0.4 ? looseHand ??= handStamp(true) : stampOf(kind);
}

/**
 * How hard sand pushes back: pressure = `k` × depth^1.1 (the form is Bekker's, the power for dry sand from memory). `k` is set by the walking foot: some 58 kPa under a
 * whole sole (70 kg, a tenth more than the weight as it rolls, 130 cm²: a choice) stands 3.8 cm deep in dry sand and 1.25 cm on the damp strip (`SINK` in `sandFeet.ts`).
 */
export const PUSH_BACK = { power: 1.1, dry: 2.09e6, damp: 7.2e6 };
const stiffness = (firm: number) => PUSH_BACK.dry * (PUSH_BACK.damp / PUSH_BACK.dry) ** Math.min(1, Math.max(0, firm));

/** The force, N, that holds a body whose lowest point is `depth` m in the sand, lying as the beach does. */
export function pushBack(kind: LaidKind, depth: number, firm: number, size = 1): number {
  if (depth <= 0) return 0;
  let sum = 0;
  if (kind === 'fins') {
    // By the blades' true thickness, not the cut's.
    const low = Math.min(...FINS.map((f) => f.tip));
    for (const f of FINS) for (let l = f.from; l < f.to; l += 0.004) { const z = depth - (f.y - f.reach(l) - low); if (z > 0 && f.reach(l) > 0) sum += z ** PUSH_BACK.power * FIN_THICK * 0.004; }
  } else {
    const { y, low } = stampOf(kind);
    for (let k = 0; k < y.length; k += 1) { const z = depth - (y[k] - low); if (z > 0) sum += z ** PUSH_BACK.power; }
    sum *= CELL * CELL * size * size;
  }
  return stiffness(firm) * sum;
}

/** How deep a body goes under `newtons`, m; `firm` 0 dry and loose, 1 damp. */
export function givesUnder(kind: LaidKind, newtons: number, firm: number, size = 1): number {
  if (!(newtons > 0)) return 0;
  let a = 0, b = 0.12;
  for (let n = 0; n < 16; n += 1) { const m = (a + b) / 2; if (pushBack(kind, m, firm, size) < newtons) a = m; else b = m; }
  return (a + b) / 2;
}

/** The board's weight, N: 3 kg. */
export const BOARD_WEIGHT = 29.4;

/** How the board lies on level sand: its middle's height over the beach, m, and how far its nose is raised, rad. */
export interface BoardRest { height: number; pitch: number; /** How deep the fins' tips stand, m (0 on its deck). */ fins: number }

/** The board's underside as spots along it: where, how high in its frame, how much of the beach each stands for (m, m, m²), and whether it is a fin's. */
type Spot = readonly [number, number, number, boolean];
const spots: Partial<Record<'board' | 'deck', readonly Spot[]>> = {};
function spotsOf(deckDown: boolean): readonly Spot[] {
  return spots[deckDown ? 'deck' : 'board'] ??= (() => {
    const { y, nx, nz, z0 } = stampOf(deckDown ? 'deck' : 'board'), list: Spot[] = [];
    // Every fourth point each way is enough; the fins by their blades' true thickness.
    for (let j = 1; j < nz; j += 4) for (let i = 1; i < nx; i += 4) if (y[j * nx + i] < 0.2) list.push([z0 + j * CELL, y[j * nx + i], CELL * CELL * 16, false]);
    if (!deckDown) for (const f of FINS) for (let l = f.from + 0.004; l < f.to; l += 0.008) if (f.reach(l) > 0) list.push([f.z + l, f.y - f.reach(l), FIN_THICK * 0.008, true]);
    return list;
  })();
}

/** `PUSH_BACK`'s k under the board's belly and under its fins, as the case has them. */
interface Stiff { belly: number; fins: number }
const plain = (firm: number): Stiff => ({ belly: stiffness(firm), fins: stiffness(firm) });

/** What the sand gives back to the board at a height and a slope of its nose: the force, N, its turn about the board's middle, N·m, and how much more a metre deeper would give, N/m. */
function hold(deckDown: boolean, k: Stiff, height: number, slope: number): [number, number, number] {
  let up = 0, turn = 0, stiff = 0;
  for (const [l, low, area, fin] of spotsOf(deckDown)) {
    const z = -(height + low + l * slope);
    if (z <= 0) continue;
    const p = (fin ? k.fins : k.belly) * z ** PUSH_BACK.power * area;
    up += p; turn += p * l; stiff += PUSH_BACK.power * p / z;
  }
  return [up, turn, stiff];
}

/** The height at which the sand carries `newtons`, by Newton's steps from `start`, and the turn it gives there. */
function carried(deckDown: boolean, k: Stiff, slope: number, newtons: number, start: number): [number, number] {
  let height = start, turned = 0;
  for (let n = 0; n < 60; n += 1) {
    const [up, turn, stiff] = hold(deckDown, k, height, slope);
    // In the air: down until it touches.
    if (stiff <= 0) { height -= 0.01; continue; }
    const step = Math.max(-0.02, (up - newtons) / stiff);
    turned = turn;
    height += step;
    if (Math.abs(step) < 1e-5) break;
  }
  return [height, turned];
}

/** How high the board's middle stands when its nose is raised by `pitch` and the sand carries `newtons` of it (what hands don't hold, and what they press). */
export function boardHeight(deckDown: boolean, pitch: number, firm: number, newtons: number): number {
  return carried(deckDown, plain(firm), Math.tan(pitch), newtons, 0.04 + 0.85 * Math.abs(Math.tan(pitch)))[0];
}

/**
 * The board lying free on the sand, on its bottom or its deck, held where weight and the sand's push meet in force and in turn. `push` is a hand's: `force` N at
 * `along` m ahead of the board's middle.
 */
export function boardAtRest(deckDown: boolean, firm: number, push?: { force: number; along: number }, k = plain(firm)): BoardRest {
  const force = BOARD_WEIGHT + (push?.force ?? 0), moment = (push?.force ?? 0) * (push?.along ?? 0);
  // The nose goes up as long as the sand pushes harder ahead of the middle than the hand does.
  let a = -0.3, b = 0.3, height = 0.04;
  for (let n = 0; n < 15; n += 1) {
    const m = (a + b) / 2, [at, turn] = carried(deckDown, k, Math.tan(m), force, height);
    height = at;
    if (turn > moment) a = m; else b = m;
  }
  const pitch = (a + b) / 2;
  let fins = 0;
  if (!deckDown) for (const f of FINS) for (let l = f.from; l < f.to; l += 0.004) fins = Math.max(fins, -(height + f.y - f.reach(l) + (f.z + l) * Math.tan(pitch)));
  return { height, pitch, fins };
}

/**
 * How a surfer beds the board, so that the fins hold it and the wind doesn't take it: both palms press it and shift it toward its nose. Its own 3 kg leave
 * hardly a trace; the bed's depth is the palms' and the shift's, by the same law. All choices, but for the rule behind `wide`.
 */
export const BEDDING = {
  /** Both palms, N, 47 % of a body of 70 kg, and how far ahead of the board's middle they press, m. */
  palms: 320, along: 0,
  /** How many times its load the belly is pressed with for being so wide (as `WIDE_SEAT` in `DeepSand.ts`): from a foot's 8 cm to its 48 cm Terzaghi and Peck's rule gives 8.5, the root of the width 2.4. */
  wide: 7.5,
  /** And how many times more for the shift: sand that is moved under a pressed body gives way. */
  shifted: 2.8,
  /** The shift toward the nose, m, and its time, s. */
  way: 0.08, seconds: 0.35,
};

/** How the board lies at the end of the shift, and from then on: sand doesn't spring back. The fins have cut in along their own edges and carry nothing. */
export function boardBed(firm: number): BoardRest {
  return boardAtRest(false, firm, { force: BEDDING.palms, along: BEDDING.along }, { belly: stiffness(firm) / BEDDING.wide / BEDDING.shifted, fins: 0 });
}
