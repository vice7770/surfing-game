import { devParam } from '../devTools';
import { SEAWATER_DENSITY } from '../physics/PhysicalSurfWater';
import { REFERENCE_BOARD, REFERENCE_RIDER } from '../physics/boardReference';
import type { BoardShape } from '../physics/boardShape';
import { PaddleField } from './paddleField';

/**
 * The water around a surfer who lies on the board (`?paddleWater=on`; the design: `docs/research/paddle-water-2026-12-29/DESIGN.md`).
 * Drawn only: it reads the drawn board and hands and changes nothing of the ride.
 *
 * Small real waves (`paddleField.ts`) in a window that goes along with the board while its cells stay in the water. One rule
 * pushes them: the change of the water the hull holds aside. Paddling, turning on the spot, rocking, a duck-dive and the push
 * of a pop-up need nothing of their own.
 */
export const PADDLE = {
  size: 64,
  cell: 0.125,
  /**
   * The hull holds its own and the surfer's weight of water aside, m³, `share` of it; a hull pressed under holds up to `most` times that.
   * All of it would make 40 N of waves at 1.6 m/s, where the arms push 51: what a paddler has to give is about 16.
   */
  volume: (REFERENCE_RIDER.mass + REFERENCE_BOARD.mass) / SEAWATER_DENSITY,
  share: 0.7,
  most: 1.3,
  /** The water closes behind the hull in this time, s: the dead water behind the legs. */
  closes: 0.4,
  /** Each hull patch is spread as a bell this wide, m, and `deep` of its depth wider. */
  wide: 0.08,
  deep: 0.4,
  viscosity: 0.002,
  /** The rim, m, over which the waves are worn out at up to `rate`, 1/s, so that none comes back in at the other side. The window's middle lies `behind` the board's. */
  rim: 1.3,
  rate: 8,
  behind: 1.9,
  /** A step is at most this long, s, a picture at most `longest`; a board that moves further than `jump`, m, in one starts anew. */
  step: 1 / 25,
  longest: 0.1,
  jump: 0.5,
  /** So does one that nobody has seen for this long, s (a tab that slept). */
  gap: 0.5,
  /** The least depth of water, m, and how long a new one takes to count, s. The fastest current it drifts with, m/s. */
  shallow: 0.25,
  eases: 0.5,
  current: 1.5,
} as const;

/**
 * The hands. A wet one carries some water with it, and pushes it only while it is `under` m deep and goes back through the water
 * faster than `from` m/s: it goes forward under water too, and there the drag of a flat hand would push the wrong way.
 * Checked against the ride's own strokes: 30 N s a pull where the ride has 34, 38 against 39 in a sprint; 157 against 148 in a sprint's
 * first second, which it is `most` N for. An arm's hand goes in when its cycle reaches `goesIn`, or as soon after as it is wet: in a sea it comes
 * forward 1 to 12 cm under the water, and no depth tells one stroke from the next; there it stirs nothing from `comesOut` on, for a real one is in the air. They go in at 5.8 m/s at most: more counts as `fastest`, and twice that is no stroke but a wave over the hand.
 */
export const PADDLE_HAND = { goesIn: 0.95, comesOut: 0.45, fastest: 6, volume: 0.0015, wide: 0.1, deep: 0.3, under: 0.1, from: 0.5, blade: 0.066, most: 340, sprint: 3, back: 0.92, down: 0.39, least: 0.12, reach: 1 } as const;

/**
 * Stirred water, 0 to 1: smooth, and white with bubbles where it is more than `thick`. What a hand's entry adds, and a wet hand and
 * the tail each second, in an `easy` stroke and in a sprint's `hard` one. Footage of paddlers has the easy one white at the hands only,
 * for half a second; the hard one leaves white behind the feet too, broken from 2 m on and gone by 3 m. (Their feet kick and ours do
 * not: the hard tail stands for them.) The bubbles go first: the square of how much there is falls by twice `bursts` a second, so a
 * denser patch is white for longer, as whitecaps are. The smooth water `lasts` that long, s.
 * A stroke goes in at 2.3 m/s or more; a hand slower than `from`, that only dips as the swell lifts the surfer, stirs nothing, nor does
 * a board that drifts slower than `drift`, whole from `goes` on. `wash`: a board that fast draws a wave off its tail that breaks a little
 * at both edges. All of it is worn out over its own, narrower rim: no wave carries it.
 */
export const PADDLE_STIR = { lasts: 3.8, thick: 0.2, bursts: 0.17, easy: { entry: 0.58, hand: 0.4, tail: 0.32 }, hard: { entry: 0.95, hand: 22, tail: 1 }, entryWide: 0.16, handWide: 0.18, from: 0.7, full: 2, tailWide: 0.16, tailMost: 2, drift: 0.3, goes: 0.7, wash: 6.5, washWide: 0.14, washFrom: 1.7, washFull: 2.3, rim: 0.6, rate: 30 } as const;
const strength = (of: 'entry' | 'hand' | 'tail', sprint: number) => PADDLE_STIR.easy[of] + (PADDLE_STIR.hard[of] - PADDLE_STIR.easy[of]) * sprint;

/** What is drawn is no higher than this, m, and no steeper. */
export const PADDLE_CLAMP = { height: 0.25, slope: 0.6 } as const;

/** One picture of the surfer and the sea about them. */
export interface PaddleMoment {
  /** The board as it is drawn: the middle of its mass (x, y, z) and its turn (a quaternion). */
  board: ArrayLike<number>;
  /** Both hands, x, y, z each; none for a surfer whose hands are not in play. */
  hands?: ArrayLike<number>;
  /** 0 for a cruising stroke, 1 for a sprint. */
  sprint: number;
  /** Where each arm is in its stroke, 0 to 1, and its hand takes hold of the water at 0; no number for one that rests. */
  arms?: ArrayLike<number>;
  /** Whether the board and the hands push. */
  pushes: boolean;
  /** Depth of the water under the board, m, and how it flows there, m/s. */
  depth: number;
  flowX: number;
  flowZ: number;
  heightAt(x: number, z: number): number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export class PaddleWater {
  readonly field: PaddleField;
  readonly stirred: Float64Array;
  /** Where cell (0, 0) lies in the world: it drifts with the water. */
  originX = 0;
  originZ = 0;
  /** The board's level heading and its speed through the water, m/s. */
  dirX = 0;
  dirZ = 1;
  speed = 0;
  /** The work the hull did on the water in the last picture, J. */
  work = 0;
  /** How fast each hand hit the water in the last picture, m/s, left and right: 0 for one that did not go in. */
  readonly hit = [0, 0];
  /** The highest of the waves after the last picture, m, up or down; and how long ago an arm last stroked, s. */
  highest = 0;
  idle = Infinity;
  private readonly now: Float64Array;
  private readonly held: Float64Array;
  private readonly worn: Float64Array;
  private readonly faded: Float64Array;
  private readonly bellX = new Float64Array(64);
  private readonly bellZ = new Float64Array(64);
  /** x and z from the origin and the depth under the surface of each hull patch, of both hands and of the board's middle: as drawn, and as the last step had them. */
  private readonly drawn: Float64Array;
  private readonly from: Float64Array;
  private readonly at: Float64Array;
  private readonly last: Float64Array;
  private readonly hands: number;
  private readonly middle: number;
  private readonly carried = [{ x: 0, z: 0, volume: 0, wide: 0 }, { x: 0, z: 0, volume: 0, wide: 0 }];
  /** Where the arms were in the last picture, and whose hand is about to go in. */
  private readonly arms = [Number.NaN, Number.NaN];
  private readonly due = [false, false];
  private depth = 0;
  private fresh = true;
  /** How much of a slow picture's time is stepped: its speeds are those of all of it. */
  private pace = 1;

  /** `law`: other values, for a test. */
  constructor(private readonly shape: BoardShape, private readonly law: { readonly [K in keyof typeof PADDLE]: number } = PADDLE) {
    const count = law.size * law.size;
    this.field = new PaddleField(law.size, law.cell);
    this.stirred = new Float64Array(count);
    this.now = new Float64Array(count);
    this.held = new Float64Array(count);
    this.worn = new Float64Array(2 * law.size);
    this.faded = new Float64Array(2 * law.size);
    this.hands = shape.patches.length * 3;
    this.middle = this.hands + 6;
    this.drawn = new Float64Array(this.middle + 3);
    this.from = this.drawn.slice();
    this.at = this.drawn.slice();
    this.last = this.drawn.slice();
  }

  /** Still water, for a new start. */
  clear(): void {
    this.field.clear();
    this.stirred.fill(0);
    this.held.fill(0);
    this.originX = this.originZ = this.speed = this.work = this.highest = 0;
    this.idle = Infinity;
    this.arms.fill(Number.NaN);
    this.due.fill(false);
    this.hit.fill(0);
    for (const hand of this.carried) hand.volume = 0;
    this.fresh = true;
  }

  /** One picture, `seconds` of the sea's time after the last; false when it has begun anew, on still water. */
  picture(seconds: number, moment: PaddleMoment): boolean {
    if (!this.fresh && seconds === 0) {
      // A pause draws the same picture on and on: its hand went in once.
      this.hit.fill(0);
      return true;
    }
    if (!(seconds >= 0 && seconds <= this.law.gap)) this.clear();
    const { law, drawn, at, from, last, middle } = this;
    const dt = Math.min(law.longest, seconds), depth = Math.max(law.shallow, moment.depth);
    if (!this.fresh) {
      const share = seconds * Math.min(1, law.current / Math.max(1e-6, Math.hypot(moment.flowX, moment.flowZ)));
      this.originX += moment.flowX * share;
      this.originZ += moment.flowZ * share;
      this.place(moment);
      if (!(Math.hypot(drawn[middle] - last[middle], drawn[middle + 1] - last[middle + 1]) <= law.jump)) this.clear();
    }
    for (let side = 0; side < 2; side += 1) {
      const arm = moment.arms?.[side] ?? Number.NaN, was = this.arms[side], { goesIn } = PADDLE_HAND;
      this.due[side] = arm >= 0 && (this.due[side] || (was < goesIn && (arm >= goesIn || arm < was)));
      this.arms[side] = arm;
    }
    if (this.fresh) {
      this.place(moment);
      // The water a board lies in is nobody's wave: it only counts what changes from here on.
      this.hold(drawn, moment.pushes);
      this.held.set(this.now);
      last.set(drawn);
      this.depth = depth;
      this.fresh = !Number.isFinite(drawn[middle] + drawn[middle + 1]);
      return false;
    }
    this.depth += (depth - this.depth) * (1 - Math.exp(-dt / law.eases));
    this.pace = dt / seconds;
    this.speed += (Math.hypot(drawn[middle] - last[middle], drawn[middle + 1] - last[middle + 1]) / seconds - this.speed) * (1 - Math.exp(-dt / 0.1));
    this.work = 0;
    this.idle = this.arms.some((arm) => arm >= 0) ? 0 : this.idle + dt;
    this.hit.fill(0);
    from.set(last);
    const steps = Math.ceil(dt / law.step - 1e-9);
    for (let n = 1; n <= steps; n += 1) {
      for (let i = 0; i < at.length; i += 1) at[i] = from[i] + ((drawn[i] - from[i]) * n) / steps;
      this.step(dt / steps, moment);
      last.set(at);
    }
    // Once no number, for ever none: in the waves, the depth or a place.
    if (!Number.isFinite(last.reduce((sum, value) => sum + value, this.highest + this.depth))) this.clear();
    return !this.fresh;
  }

  private step(dt: number, { pushes, sprint }: PaddleMoment): void {
    const { law, field, at, hands } = this;
    this.hold(at, pushes);
    this.close(dt);
    for (let side = 0; side < 2; side += 1) this.hand(side, hands + side * 3, dt, pushes, sprint);
    if (pushes) {
      const { tailWide, tailMost, drift, goes, wash, washWide, washFrom, washFull } = PADDLE_STIR;
      const fast = Math.min(tailMost, this.speed) * clamp((this.speed - drift) / (goes - drift)) * dt;
      const breaks = wash * clamp((this.speed - washFrom) / (washFull - washFrom)) * fast;
      // The tail's row of patches: two in the middle, one at each edge.
      for (const o of [3, 6]) if (at[o + 2] > 0) this.stir(at[o], at[o + 1], strength('tail', sprint) * fast, tailWide);
      for (const o of [0, 9]) if (at[o + 2] > 0) this.stir(at[o], at[o + 1], breaks, washWide);
    }
    field.step(dt, this.depth, law.viscosity);
    this.wear(dt);
  }

  /** Where everything drawn lies in the water. */
  private place({ board, hands, heightAt }: PaddleMoment): void {
    const { drawn, shape, originX, originZ, middle } = this;
    const [x, y, z, qx, qy, qz, qw] = [board[0], board[1], board[2], board[3], board[4], board[5], board[6]];
    const { patches, centerOfMass: mass } = shape;
    const xx = 1 - 2 * (qy * qy + qz * qz), xy = 2 * (qx * qy - qw * qz), xz = 2 * (qx * qz + qw * qy);
    const yx = 2 * (qx * qy + qw * qz), yy = 1 - 2 * (qx * qx + qz * qz), yz = 2 * (qy * qz - qw * qx);
    const zx = 2 * (qx * qz - qw * qy), zy = 2 * (qy * qz + qw * qx), zz = 1 - 2 * (qx * qx + qy * qy);
    const put = (o: number, px: number, py: number, pz: number) => {
      drawn[o] = px - originX;
      drawn[o + 1] = pz - originZ;
      drawn[o + 2] = heightAt(px, pz) - py;
    };
    for (let i = 0; i < patches.length; i += 1) {
      const { position } = patches[i], a = position.x - mass.x, b = position.y - mass.y, c = position.z - mass.z;
      put(i * 3, x + xx * a + xy * b + xz * c, y + yx * a + yy * b + yz * c, z + zx * a + zy * b + zz * c);
    }
    for (let i = 0; i < 2; i += 1) {
      if (hands) put(this.hands + i * 3, hands[i * 3], hands[i * 3 + 1], hands[i * 3 + 2]);
      else drawn[this.hands + i * 3 + 2] = -1;
    }
    drawn[middle] = x - originX;
    drawn[middle + 1] = z - originZ;
    const level = Math.hypot(xz, zz);
    if (level > 0.05) {
      this.dirX = xz / level;
      this.dirZ = zz / level;
    }
  }

  /** The map of the water the hull holds aside, m, into `now`. */
  private hold(at: Float64Array, pushes: boolean): void {
    const { now, law, shape: { patches } } = this;
    now.fill(0);
    if (!pushes) return;
    let volume = 0;
    for (let i = 0; i < patches.length; i += 1) volume += Math.max(0, at[i * 3 + 2]) * patches[i].area;
    if (!(volume > 1e-4)) return;
    const share = law.share * Math.min(law.most, law.volume / volume);
    for (let i = 0; i < patches.length; i += 1) {
      const deep = at[i * 3 + 2];
      if (deep > 0) this.spread(now, at[i * 3], at[i * 3 + 1], deep * patches[i].area * share, law.wide + law.deep * Math.min(0.8, deep));
    }
  }

  /** The whole push of the hull: the water rises or sinks by what the map gained or lost, and what the hull has left closes slowly. */
  private close(dt: number): void {
    const { now, held, law, field: { height } } = this;
    const keep = Math.exp(-dt / law.closes);
    let work = 0;
    for (let i = 0; i < now.length; i += 1) {
      const was = held[i], here = now[i];
      if (was === 0 && here === 0) continue;
      const left = was * keep, want = here > left ? here : left < 1e-5 ? 0 : left, more = want - was;
      work += (height[i] + more / 2) * more;
      height[i] += more;
      held[i] = want;
    }
    this.work += SEAWATER_DENSITY * 9.81 * work * law.cell * law.cell;
  }

  private hand(side: number, o: number, dt: number, pushes: boolean, sprint: number): void {
    const { at, last, carried, field: { height }, dirX, dirZ } = this, real = dt / this.pace;
    const x = at[o], z = at[o + 1], deep = at[o + 2], had = carried[side];
    const vx = (x - last[o]) / real, vz = (z - last[o + 1]) / real, vy = (last[o + 2] - deep) / real, goes = Math.hypot(vx, vy, vz);
    if (had.volume > 0) this.spread(height, had.x, had.z, -had.volume, had.wide);
    had.volume = pushes ? PADDLE_HAND.volume * clamp((deep + 0.05) / 0.15) : 0;
    if (!(had.volume > 0)) return;
    had.x = x;
    had.z = z;
    had.wide = PADDLE_HAND.wide + PADDLE_HAND.deep * Math.min(0.8, Math.max(0, deep));
    this.spread(height, x, z, had.volume, had.wide);
    if (goes > 2 * PADDLE_HAND.fastest) return;
    const back = -(vx * dirX + vz * dirZ);
    if (deep > PADDLE_HAND.under && back > PADDLE_HAND.from) {
      const force = Math.min(PADDLE_HAND.most, 0.5 * SEAWATER_DENSITY * PADDLE_HAND.blade * back * back * (1 + (PADDLE_HAND.sprint - 1) * sprint));
      this.push(x, z, Math.max(PADDLE_HAND.least, deep), -dirX * PADDLE_HAND.back * force * dt, -PADDLE_HAND.down * force * dt, -dirZ * PADDLE_HAND.back * force * dt);
    }
    if (!(deep > 0)) return;
    const fast = clamp((goes - PADDLE_STIR.from) / (PADDLE_STIR.full - PADDLE_STIR.from));
    if (fast > 0 && (this.arms[side] >= 0 ? this.due[side] : !(last[o + 2] > 0))) {
      this.due[side] = false;
      this.hit[side] = Math.min(PADDLE_HAND.fastest, goes);
      this.stir(x, z, strength('entry', sprint) * fast, PADDLE_STIR.entryWide);
    }
    const arm = this.arms[side];
    if (!(arm > PADDLE_HAND.comesOut && arm < PADDLE_HAND.goesIn)) this.stir(x, z, strength('hand', sprint) * fast * dt, PADDLE_STIR.handWide);
  }

  /** `volume` m³ laid on `on` as a bell `wide` m wide, whole to the last bit whatever part of a cell it stands on. */
  private spread(on: Float64Array, x: number, z: number, volume: number, wide: number): void {
    const { bellX, bellZ, law: { size, cell } } = this;
    const reach = Math.ceil((2.6 * wide) / cell), cx = Math.round(x / cell), cz = Math.round(z / cell), narrow = 1 / (2 * wide * wide);
    let sumX = 0, sumZ = 0;
    for (let i = -reach; i <= reach; i += 1) {
      const dx = (cx + i) * cell - x, dz = (cz + i) * cell - z;
      sumX += bellX[i + reach] = Math.exp(-dx * dx * narrow);
      sumZ += bellZ[i + reach] = Math.exp(-dz * dz * narrow);
    }
    const share = volume / (sumX * sumZ * cell * cell);
    for (let j = -reach; j <= reach; j += 1) {
      const row = ((cz + j) & (size - 1)) * size, here = bellZ[j + reach] * share;
      for (let i = -reach; i <= reach; i += 1) on[row + ((cx + i) & (size - 1))] += here * bellX[i + reach];
    }
  }

  /** An impulse, N s, `deep` under the surface: what it leaves in the water's potential, let out to nothing at `reach`. */
  private push(x: number, z: number, deep: number, jx: number, jy: number, jz: number): void {
    const { law: { size, cell }, field: { potential } } = this, { reach } = PADDLE_HAND;
    const cells = Math.floor(reach / cell), cx = Math.round(x / cell), cz = Math.round(z / cell), share = 1 / (2 * Math.PI * SEAWATER_DENSITY);
    for (let j = -cells; j <= cells; j += 1) {
      const dz = (cz + j) * cell - z, row = ((cz + j) & (size - 1)) * size;
      for (let i = -cells; i <= cells; i += 1) {
        const dx = (cx + i) * cell - x, level = dx * dx + dz * dz, out = 1 - level / (reach * reach), away = level + deep * deep;
        if (out > 0) potential[row + ((cx + i) & (size - 1))] += (share * out * out * (jx * dx + jy * deep + jz * dz)) / (away * Math.sqrt(away));
      }
    }
  }

  private stir(x: number, z: number, amount: number, wide: number): void {
    const { stirred, law: { size, cell } } = this;
    if (!(amount > 0)) return;
    const reach = Math.ceil((2.6 * wide) / cell), cx = Math.round(x / cell), cz = Math.round(z / cell);
    for (let j = -reach; j <= reach; j += 1) for (let i = -reach; i <= reach; i += 1) {
      const dx = (cx + i) * cell - x, dz = (cz + j) * cell - z, o = ((cz + j) & (size - 1)) * size + ((cx + i) & (size - 1));
      stirred[o] += Math.min(1, amount * Math.exp(-(dx * dx + dz * dz) / (2 * wide * wide))) * (1 - stirred[o]);
    }
  }

  /** The middle of the window, from the origin. */
  get windowX(): number { return this.last[this.middle] - this.dirX * this.law.behind; }
  get windowZ(): number { return this.last[this.middle + 1] - this.dirZ * this.law.behind; }

  /** The rim of the window, for the waves and for the stirred water, which also ages. */
  private wear(dt: number): void {
    const { worn, faded, stirred, at, middle, dirX, dirZ, law: { size, cell, rim, rate, behind }, field: { height, potential } } = this;
    const wide = size * cell, lasts = Math.exp(-dt / (2 * PADDLE_STIR.lasts));
    for (let axis = 0; axis < 2; axis += 1) {
      const centre = at[middle + axis] - (axis ? dirZ : dirX) * behind;
      for (let i = 0; i < size; i += 1) {
        const away = i * cell - centre, left = wide / 2 - Math.abs(away - wide * Math.round(away / wide));
        const e = Math.max(0, 1 - left / rim), f = Math.max(0, 1 - left / PADDLE_STIR.rim);
        worn[axis * size + i] = Math.exp(-rate * e * e * dt);
        faded[axis * size + i] = lasts * Math.exp(-PADDLE_STIR.rate * f * f * dt);
      }
    }
    let highest = 0;
    const { thick, bursts } = PADDLE_STIR;
    for (let z = 0; z < size; z += 1) for (let x = 0; x < size; x += 1) {
      const share = worn[x] * worn[size + z], o = z * size + x;
      highest = Math.max(highest, Math.abs(height[o] *= share));
      potential[o] *= share;
      const left = stirred[o] * faded[x] * faded[size + z];
      stirred[o] = left > thick ? Math.sqrt(Math.max(thick * thick, left * left - 2 * bursts * dt)) : left;
    }
    this.highest = highest;
  }

  /** What is drawn, four numbers a cell: the height, m, its slope along x and z, and how stirred the water is. */
  write(out: Float32Array): void {
    const { stirred, field: { height }, law: { size, cell } } = this;
    const last = size - 1;
    for (let z = 0; z < size; z += 1) {
      const row = z * size, down = ((z + 1) & last) * size, up = ((z - 1) & last) * size;
      for (let x = 0; x < size; x += 1) {
        const here = height[row + x], o = (row + x) * 4;
        const sx = (height[row + ((x + 1) & last)] - height[row + ((x - 1) & last)]) / (2 * cell), sz = (height[down + x] - height[up + x]) / (2 * cell);
        const steep = eased(Math.sqrt(sx * sx + sz * sz) / PADDLE_CLAMP.slope);
        out[o] = here * eased(here / PADDLE_CLAMP.height);
        out[o + 1] = sx * steep;
        out[o + 2] = sz * steep;
        out[o + 3] = stirred[row + x];
      }
    }
  }
}

/** 1 for a small `x`, 1/x for a large one. */
function eased(x: number): number {
  const square = x * x;
  return square < 0.01 ? 1 : 1 / Math.sqrt(Math.sqrt(1 + square * square));
}

/**
 * `?paddleWater=on` as a sea's config spreads it (`SurfZoneConfig.paddleWater`): absent when off, and in a room. It is drawn on the fine patch that the
 * board's groove has (`?boardGroove=on`, the Canyon) and on the Peeling tube's own, and nowhere else.
 */
export function paddleWaterConfig(search?: string): { paddleWater?: 'on' } {
  return devParam('paddleWater', search)?.trim().toLowerCase() === 'on' ? { paddleWater: 'on' } : {};
}
