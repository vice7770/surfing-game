import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { devParam } from '../devTools';
import { snapSplashConfig, SPLASH, SPLASH_AT, SPLASH_STRIDE } from './boardSplash';
import { seededRandom } from './random';
import { snapWay } from './snapFoam';
import { SNAP_SHEET, type SnapColumn, type SnapSheet } from './snapSheet';

/**
 * The soft, torn veil that hangs for a moment after the water of a sharp turn or a turn at the top (`?splashVeil=torn`, off by default; `docs/research/splash-veil-2026-12-30/README.md`).
 *
 * What a board throws is drawn as foam and as drops of millimetres, and those fall back within half a second. The air tears finer water off them as they fly, drops of about 0.2 mm, and those hardly
 * fall: 0.7 m/s. In the owner's clip 54 they are a grey-white haze, half see-through, that stands for about 0.8 s where the water was thrown and is thickest 0.8 to 0.9 s after the first drop.
 *
 * So each piece of it leaves WITH that water: out of the same step, at the same edge, its velocity one of the water's own, and it flies as that does until the air takes it over. From there on it is
 * stopped within 0.2 to 0.3 s and only sinks and drifts (`VeilPieces` works that out from what is written here; nothing is remembered from step to step). How much there is comes from the kilos
 * thrown and from how fast they rise: water that is thrown up fast flies long through the air and is torn, a low turn's is back before that. No kilos, no veil: none beside a slow or a lying surfer.
 * Drawn only: it reads what the ride has written for the splash.
 */
export const VEIL = {
  /** Places for its pieces, and the most born in a step. */
  places: 256,
  most: 7,
  /** So many pieces for a kilo thrown up as fast as the second of `rises`, m/s over the ground, and none under the first. Counted on stored rides: a low turn throws up at 4.1 to 4.8 (5.2 as it begins), a turn at the top at 5.4 to 6.1. */
  kilo: 4.2,
  rises: [4.6, 6.4] as const,
  /** And only from so much water on, kg/s: a trickle between two turns, 1 to 9 kg/s on a stored ride, left single puffs hanging. A turn at the top throws 30 to 65, the wall of a sharp one 60 to 140. */
  enough: [8, 30] as const,
  /** Its water is the upper part of what is thrown: between these shares of its speed. */
  share: [0.4, 1.1] as const,
  aside: 0.2,
  /** It flies with the thrown water for so long, s, least and most: the air tears it off all along the way, so it stands where that stood and not in a ball at the board. */
  torn: [0.12, 0.8] as const,
  /** What the air does to the water it is torn from: speeds go down in so many s (the drops of a rail's jet; the wall's is `SNAP_SHEET.drag`). */
  drag: (SPLASH.drag[0] + SPLASH.drag[1]) / 2,
  /** The air right at a moving wave goes with it: so much of the water's own level speed it keeps. */
  drifts: 0.55,
  /** After so many s without a piece the next one begins a new throw. */
  pause: 0.5,
  /** Half as wide as it opens to, m; and how long it is there, s, least and most. */
  opens: [0.45, 0.75] as const,
  lasts: [1.05, 1.55] as const,
} as const;

/**
 * A piece: where it left, and when (s, the sea's time); its velocity over the ground there, and for how long it flies with the water; its level drift, m/s, its own number, 0 to 1, and how strong
 * it is; how wide it opens (half, m), how long it lasts, s, in how many s the air slows the water it left with, and how near the thrown water's edge it left, 0 in its middle to 1 at its sides and its top; and of its throw where and when the first of it left, and which way, m/s (and nothing). All pieces of a throw
 * drift alike, in one body of air, so that what tears them is one pattern for all (`VeilPieces`).
 */
export const VEIL_STRIDE = 24;

/** `?splashVeil=torn` beside `?boardSplash=engine&snapSplash=foam`, whose water it leaves with; absent when off and anywhere but the Canyon. */
export function splashVeilConfig(spot: string, search?: string): { splashVeil?: 'torn' } {
  return snapSplashConfig(spot, search).snapSplash === 'foam' && devParam('splashVeil', search)?.trim().toLowerCase() === 'torn' ? { splashVeil: 'torn' } : {};
}

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const between = ([least, most]: readonly [number, number], share: number) => least + (most - least) * share;
const FIRST = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE;
const way = [0, 0, 0];
/** What of a piece's numbers is its throw's. */
const OF_THROW = [8, 9, 16, 17, 18, 19, 20, 21, 22];

/** How far water that is thrown up at `up` m/s over the ground is torn into the veil, 0 to 1. */
export const veilRises = (up: number): number => smooth(...VEIL.rises, up);

/** What a step gives: the pieces of the row at `o` (what the rails throw) and of the wall's `column` of the same step, into `out`; how many. The same step always gives the same ones. `dt`: how long it is, s. `share`: so much of the wall is drawn (the row "Splash", `SnapSheet.share`); its veil flies with what is drawn, but is as much as the ride throws. */
export function veilBirths(rows: ArrayLike<number>, o: number, column: SnapColumn | undefined, dt: number, out: Float32Array, share = 1): number {
  if (!(rows[o + SPLASH_AT.ridden] > 1)) return 0;
  const time = rows[o + SPLASH_AT.time], random = seededRandom(Math.round(time / dt), 0x7e11), most = Math.min(VEIL.most, Math.floor(out.length / VEIL_STRIDE));
  let count = 0;
  // Where in the thrown sheet each leaves is spread evenly, from step to step too (the additive recurrence of the golden ratio's kin for two and for three numbers): by chance they stood in heaps with gaps between, single puffs and not one curtain.
  const spread = (by: number) => ((Math.round(time / dt) * VEIL.most + count) * by) % 1;
  const whole = (many: number) => Math.min(most - count, Math.floor(many) + (random() < many - Math.floor(many) ? 1 : 0));
  /** One at (x, y, z) with the velocity `v`, in water that itself goes at (wx, wz). */
  const put = (x: number, y: number, z: number, v: readonly number[], wx: number, wz: number, strong: number, drag: number, edge: number) => {
    out.set([x, y, z, time - random() * dt, v[0], v[1], v[2], between(VEIL.torn, random()), VEIL.drifts * wx, VEIL.drifts * wz, random(), Math.sqrt(strong), between(VEIL.opens, random()), between(VEIL.lasts, random()), drag, edge, x, y, z, time, v[0], v[1], v[2], 0], count * VEIL_STRIDE);
    count += 1;
  };
  let thrown = column ? column.kilos / share / dt : 0;
  for (let n = 0; n < rows[o + SPLASH_AT.sheets]; n += 1) if (rows[o + FIRST + n * BOARD_SHEET_STRIDE + SHEET_AT.fan] < 1) thrown += Math.max(0, rows[o + FIRST + n * BOARD_SHEET_STRIDE + SHEET_AT.flux]);
  const enough = smooth(...VEIL.enough, thrown);
  if (!(enough > 0)) return 0;
  const aside = () => 1 + VEIL.aside * (2 * random() - 1);
  for (let n = 0; n < rows[o + SPLASH_AT.sheets]; n += 1) {
    const of = (name: keyof typeof SHEET_AT) => rows[o + FIRST + n * BOARD_SHEET_STRIDE + SHEET_AT[name]], strong = enough * veilRises(of('vy'));
    // What a pressed bottom throws is the wall's, below.
    if (of('fan') >= 1 || !(strong > 0) || !(of('flux') > 0)) continue;
    const mean = [of('vx'), of('vy'), of('vz')], aft = [of('aftVX'), of('aftVY'), of('aftVZ')], fore = [of('foreVX'), of('foreVY'), of('foreVZ')], fitted = [...aft, ...fore].some((v) => v !== 0);
    for (let many = whole(VEIL.kilo * strong * of('flux') * dt); many > 0; many -= 1) {
      const along = spread(0.7548776662), high = spread(0.5698402909), pace = between(VEIL.share, high), place = of('length') * along;
      put(of('x') + of('alongX') * place, of('y'), of('z') + of('alongZ') * place, mean.map((m, k) => (fitted ? aft[k] + (fore[k] - aft[k]) * along : m) * pace * aside()), of('waterX'), of('waterZ'), strong, VEIL.drag, Math.max(high, Math.abs(2 * along - 1)) ** 2);
    }
  }
  if (!column || !(column.kilos > 0)) return count;
  const { sheets, water } = column, top = sheets.length - 1, middle = sheets[top / 2].over, strong = enough * veilRises(water[1] + middle[1] / Math.sqrt(share)), ahead: [number, number] = [sheets[top].at[0] - sheets[0].at[0], sheets[top].at[2] - sheets[0].at[2]];
  for (let many = whole((VEIL.kilo * strong * column.kilos) / share); many > 0; many -= 1) {
    const along = 2 * spread(0.8191725134) - 1, place = (top / 2) * (1 + along), a = Math.min(top - 1, Math.floor(place)), at = sheets[a].at.map((from, k) => from + (sheets[a + 1].at[k] - from) * (place - a));
    const high = spread(0.5497004779);
    snapWay(middle, ahead, along, 2 * spread(0.6710436067) - 1, between(VEIL.share, high), way);
    put(at[0], at[1], at[2], way.map((v, k) => water[k] + v * aside()), water[0], water[2], strong, SNAP_SHEET.drag, Math.max(high, Math.abs(along)) ** 2);
  }
  return count;
}

/** The veil of one board: the places of its pieces, and up to which of the ride's steps it has taken the water. */
export class SplashVeil {
  /** `VEIL_STRIDE` numbers a place; one that is gone has no size. */
  readonly pieces = new Float32Array(VEIL.places * VEIL_STRIDE);
  /** One past the last place in use, and until when each is taken (the sea's time, s). */
  used = 0;
  /** Changes with every piece born (for the card). */
  version = 0;
  private readonly until = new Float64Array(VEIL.places).fill(-Infinity);
  private readonly born = new Float32Array(VEIL.most * VEIL_STRIDE);
  private last = -Infinity;
  /** The throw that goes on: its drift, and where, when and which way it began; and when its last piece left. */
  private readonly thrown = new Float64Array(9);
  private threw = -Infinity;

  /** The ride's steps up to the sea's `time` that are new among `rows`, `count` of them, oldest first; `wall`: what of them a pressed bottom throws (it has seen them); `dt`: how long a step is. */
  take(rows: ArrayLike<number> | undefined, count: number, wall: SnapSheet, time: number, dt: number): void {
    if (time < this.last - 1) this.clear();
    for (let n = 0; rows && n < count; n += 1) {
      const o = n * SPLASH_STRIDE, at = rows[o + SPLASH_AT.time];
      if (at <= this.last + 0.5 * dt || at > time + 0.5 * dt) continue;
      this.last = at;
      // Rows of a time long gone: the page stood still.
      if (time - at > 0.6) continue;
      const { columns } = wall;
      let last = columns.length - 1;
      while (last >= 0 && columns[last].born > at + 0.5 * dt) last -= 1;
      const many = veilBirths(rows, o, last >= 0 && columns[last].born > at - 0.5 * dt ? columns[last] : undefined, dt, this.born, wall.share);
      for (let k = 0; k < many; k += 1) {
        const slot = this.until.findIndex((until) => until <= time);
        if (slot < 0) break;
        const from = k * VEIL_STRIDE, { born: b, thrown } = this;
        if (at - this.threw > VEIL.pause) OF_THROW.forEach((to, i) => { thrown[i] = b[from + to]; });
        this.threw = at;
        OF_THROW.forEach((to, i) => { b[from + to] = thrown[i]; });
        this.pieces.set(this.born.subarray(from, from + VEIL_STRIDE), slot * VEIL_STRIDE);
        this.until[slot] = this.born[from + 3] + this.born[from + 13];
        this.version += 1;
      }
    }
    this.used = VEIL.places;
    while (this.used > 0 && !(this.until[this.used - 1] > time - 0.1)) this.used -= 1;
  }

  clear(): void {
    this.until.fill(-Infinity);
    this.pieces.fill(0);
    this.used = 0;
    this.last = this.threw = -Infinity;
    this.version += 1;
  }
}
