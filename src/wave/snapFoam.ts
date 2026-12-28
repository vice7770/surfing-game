import { THROWN } from '../physics/boardSpray';
import { landingTime } from './boardFan';
import { SPLASH, SPLASH_AT, SPLASH_BIRTH_STRIDE, SPLASH_DENSE, SPLASH_FOOT, SPLASH_KIND, SPLASH_LIES, SPLASH_STRIDE, type SplashAmount } from './boardSplash';
import { FOAM_LAWS } from './foamEngine/foamBirths';
import { seededRandom } from './random';
import { fanRises, fanSpeed, fanVelocity, SNAP_FAN } from './snapFan';
import { SNAP_SHEET, SnapSheet, type SnapColumn } from './snapSheet';

/**
 * The wall of water of a turning board, made of the wave's own foam (`?snapSplash=foam`). The owner, 28 December 2026: "use that direction you calculated by put the foam
 * textures of the wave. That foam and the direction you are defining will blend well into the wave".
 *
 * Where the water leaves, how much and how fast is the drawn wall's (`SnapSheet`, `?snapSplash=on`) and is not worked out twice: every step's column with its feet and its
 * speeds from none to the top's. Which way is each piece's own, in three axes (`snapFan.ts`; the owner, the same day: "there is a Y axis expansion but it is missing the X
 * axis. this is a 3d movement and calculation"). Here its water becomes pieces of foam as the breaking wave has them, and by the wave's own account: so many kilos are so much loose foam, and a
 * piece stands for its ball of it. `FoamBoard` flies them, `SnapFoamPieces` draws them with the wave's program, and what comes down is foam that lies on the wave (`SPLASH_KIND.lies`).
 *
 * As in the owner's clip 46 (their "not yet" to the drawn wall, the same day) it is closed in its lower half alone. Over that the pieces leave in threads with long holes along the
 * flight between them, and each tears into the fine drops of the wave's own spray at a time of its own: in the holes first, in the threads last, the faster the sooner. So the older
 * part of the wall is the more open, and its rim is thousands of splinters.
 */
export const SNAP_FOAM = {
  /** The share of water in it: that of foam a landing lip throws up. */
  water: FOAM_LAWS.splashWater,
  /** How wide the pieces of the body are, m, small ones the more: what shows of a wave's foam near the eye. Every doubling covers the same area, as on the wave. */
  wide: [0.04, 0.085] as const,
  /** So many of them are large ones inside, so wide, m, no farther from the middle of the fan than so much of it: what shows is small, and nothing shows through. */
  inside: { share: 0.2, wide: [0.1, 0.16] as const, ways: 0.5 },
  /** Beside its way in the fan (`snapFan.ts`) each has a chance of so many degrees to the side. */
  aside: 5,
  /** All its water is so many times the law's kilos: the law's own, and as much slower water beside it. */
  whole: 2,
  /** Up to this share of the top's speed the wall is whole; over it the threads begin and go on to the last. So many of their pieces for a kilo of the law's, and so wide, m: beside them that water is drops. */
  net: { from: 0.5, kilo: 55, wide: [0.022, 0.044] as const },
  /** So many threads leave at a time, each a way of its own for so many s, its pieces within so many degrees of it: what is between them is open, along the flight. */
  threads: { many: 9, lasts: 0.09, wide: 2.2 },
  /** The wall begins low and small: nothing is thrown under the first of these shares of its pace, all from the second; and its first `s` seconds tear sooner, the first of all after `soon` of the time. */
  begins: { pace: [0.25, 0.7] as const, soon: 0.35, s: 0.4 },
  /** A piece of the threads tears after so many s: at their foot and at the rim; one far from its thread's middle after the third's share of that, in the middle after the fourth's. No piece is told a longer time than `most`: that holds as long as it flies, as all do up to the share `whole` of the top's speed. */
  tears: { whole: 0.3, foot: 0.7, rim: 0.2, hole: 0.12, thread: 1.9, most: 1.2 },
  /** The soft burst at the board: so many pieces for a kilo, up to this share of the top's speed, thrown aside by up to so much of it, over `edge` m of the board's edge. */
  burst: { kilo: 14, share: 0.42, aside: 0.7, wide: [0.045, 0.09] as const },
  /** The feet lie over so many m of the edge, from the tail to the back foot, thinning out at both ends. */
  edge: 0.6,
  /** Each flies by itself a little: faster or slower by this share, and to a side. */
  own: [0.05, 0.03] as const,
  /** What leaves together goes together: faster or slower by up to this share, in fingers so wide along the way, m. */
  fingers: { pace: 0.12, wide: 0.32 },
  /** A piece that has come down goes under in so many s; where it leaves foam on the water that is there at once. */
  sinks: 0.45,
} as const;

/** In the whole part of a piece's own number: it is of the wall (`SPLASH_FOOT`, the highest mark before it); and beside that, it was thrown by a bottom that stands steep (`snapSteep`). */
export const SPLASH_WALL = 2 * SPLASH_FOOT, SPLASH_STEEP = 2 * SPLASH_WALL;

const BALL = (4 / 3) * Math.PI, SEA = 1025, GRAVITY = 9.81, DEGREE = Math.PI / 180;
/** The balls round the pieces of a cubic metre of loose foam add up to this many (`FOAM_PACKED`, `foamFill.ts`). */
const PACKED = 1.25;
/** The mean loose foam, m³, that a piece stands for, over widths from `least` to `most` whose number goes as width⁻³. */
const meanFoam = ([least, most]: readonly [number, number]) => ((BALL / 8 / PACKED) * 2 * (most - least)) / (least ** -2 - most ** -2);
/** Such a width by chance `u`. */
const wideBy = ([least, most]: readonly [number, number], u: number) => 1 / Math.sqrt(least ** -2 - u * (least ** -2 - most ** -2));

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Smooth chance over a plane, 0 to 1, in patches of about one by one. */
const patches = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
/** Four numbers from 0 to 1 that fill a room evenly, however many of them are taken. */
const EVEN = [0.8566748838545029, 0.733891856627126, 0.6287067210378087, 0.5385972572236101] as const;
const even = (n: number, k: 0 | 1 | 2 | 3) => { const v = 0.5 + n * EVEN[k]; return v - Math.floor(v); };

/** That share of the water is slower than where the threads begin. */
const BODY = SNAP_FOAM.net.from ** (1 / SNAP_FAN.slow);

/** After how many s a piece tears into drops that leaves with the share `share` of the top's speed, `off` from the middle of its thread: 0 in it, 1 between two (`SNAP_FOAM.tears`). */
export function snapTears(share: number, off: number): number {
  const { net, tears } = SNAP_FOAM;
  if (share <= tears.whole) return tears.most;
  const torn = Math.min(tears.most, mix(tears.foot, tears.rim, smooth((share - net.from) / (1 - net.from))) * mix(tears.thread, tears.hole, smooth(off)));
  // The older part opens farther down: what holds longest there holds as long as the body's middle flies.
  return share < net.from ? mix(tears.most, Math.max(tears.foot, torn), smooth((share - tears.whole) / (net.from - tears.whole))) : torn;
}

/**
 * `fanVelocity`, and past the vertical in a sharp turn, whose middle leaves at 70 to 80 degrees over the horizon. Water leaves along the bottom and opens to both sides of it, wherever the
 * horizon is: the steepest goes `SNAP_FAN.over` degrees to the deck's side, however steep the bottom stands. With the shared fan's limit (`SNAP_FAN.most`) all of a snap's water went to one side
 * and stood there as a column. A middle too flat to reach that limit has the shared fan's way to the last digit.
 */
export function snapWay(middle: ArrayLike<number>, ahead: readonly [number, number], foot: number, opening: number, speed: number, out: number[]): void {
  fanVelocity(middle, ahead, foot, opening, speed, out);
  const level = Math.hypot(middle[0], middle[2]), m = fanRises(Math.atan2(middle[1], level), 0), steep = m + SNAP_FAN.over * DEGREE;
  if (!(opening > 0) || !(level > 1e-9) || steep <= SNAP_FAN.most * DEGREE + 1e-9) return;
  // Only its way across the edge goes over to the other side; along the edge it goes astern or ahead as before.
  const x = middle[0] / level, z = middle[2] / level, all = Math.hypot(out[0], out[1], out[2]), was = out[0] * x + out[2] * z, goes = all * Math.cos(mix(m, steep, Math.min(1, opening)));
  out[0] += (goes - was) * x; out[2] += (goes - was) * z;
  out[1] = Math.sqrt(Math.max(0, all * all - out[0] * out[0] - out[2] * out[2]));
}

/** Whether the bottom stands so steep that its water opens past the vertical: a sharp snap, and no other turn. */
const snapSteep = (middle: ArrayLike<number>) => fanRises(Math.atan2(middle[1], Math.hypot(middle[0], middle[2])), 0) + SNAP_FAN.over * DEGREE > SNAP_FAN.most * DEGREE + 1e-9;

/** The water, kg, of a piece of the threads: what all of them share, for each kilo of the law's. Drawn as whole foam they would be a quarter of it, and the rest had no cover. */
export const SNAP_THREAD_WATER = (SNAP_FOAM.whole * (1 - BODY)) / SNAP_FOAM.net.kilo;

/** A step of the wall: when, the velocity over the water of the fastest in the fan's middle (m/s), the way along the edge toward the nose (x, z), and the drawn wall's column with its feet. */
interface Throw { born: number; strip: number; middle: number[]; ahead: [number, number]; column: SnapColumn }

export class SnapFoam {
  /** The wall whose water it is. */
  readonly sheet = new SnapSheet();
  private readonly row = new Float32Array(SPLASH_STRIDE);
  /** The steps that threw, oldest first, as long as some of their water may fly. */
  private readonly throws: Throw[] = [];
  /** When this wall began, and the sea's time of the last step that threw, s. */
  private began = -Infinity;
  threw = -Infinity;
  /** How far the wall stood in the last step, 0 to 1: 1 from the kilos on that make a real push, once it has begun. So much less is drawn of the water beside it that no pressed bottom throws (`FoamBoard`), so that the one goes over into the other. */
  stands = 0;

  /**
   * One step of the ride (its row at `o`), after all before it; its pieces into `out` as `splashBirths` has them, how many. None where the board throws no wall.
   * The same rows give the same pieces. `surfaceAt`: the water's height; `amount`: how much of the water is drawn (`SPLASH.less`): so much less of the wall, not a thinner one; `crowd`: the same with few places left, fewer pieces, as heavy together: those of the threads stay as they are, for each stands for its own kilos, and the body's are so much larger that they carry what the missing ones would. In a piece's kind the part after the point, of 0.45, is how long it holds, of `tears.most`.
   */
  births(rows: ArrayLike<number>, o: number, dt: number, surfaceAt: (x: number, z: number) => number, out: Float32Array, amount: SplashAmount, crowd = amount): number {
    const { sheet, row, throws } = this;
    this.stands = 0;
    for (let k = 0; k < SPLASH_STRIDE; k += 1) row[k] = rows[o + k];
    sheet.share = amount.share;
    sheet.push(row, 1);
    const { columns } = sheet, time = row[SPLASH_AT.time], column = columns[columns.length - 1];
    if (!column || !(column.kilos > 0) || Math.abs(column.born - time) > 1e-4) return 0;
    const now = this.thrown(column), last = throws[throws.length - 1], before = last?.strip === now.strip && time - last.born < 2.5 * dt ? last : now;
    if (last?.strip !== now.strip) this.began = time;
    while (throws.length && time - throws[0].born > SPLASH.longest) throws.shift();
    throws.push(now);
    this.threw = time;
    const { wide, inside, net, burst, fingers, threads, begins } = SNAP_FOAM, tick = Math.round(time / dt), random = seededRandom(tick, 0x5f0a), holds = Math.floor(out.length / SPLASH_BIRTH_STRIDE);
    const begun = smooth((column.pace - begins.pace[0]) / (begins.pace[1] - begins.pace[0])), kilos = Math.min(column.kilos, 5) * begun, whole = (many: number) => Math.floor(many) + (random() < many - Math.floor(many) ? 1 : 0);
    // The body has as many, with the burst at the board, as their foam makes the kilos that fly that slowly.
    const each = (1 - inside.share) * meanFoam(wide) + inside.share * meanFoam(inside.wide), asked = [Math.max(0, (kilos * SNAP_FOAM.whole * BODY) / (SNAP_FOAM.water * SEA) - kilos * burst.kilo * meanFoam(burst.wide)) / each, kilos * net.kilo, kilos * burst.kilo];
    this.stands = begun * Math.min(1, column.kilos / (dt * amount.share * THROWN.real[1]));
    const fits = Math.min(crowd.share / amount.share, holds / Math.max(1, asked[0] + asked[1] + asked[2] + 3)), larger = fits < 1 ? Math.cbrt((1 - fits * (1 - BODY)) / (BODY * fits)) : 1, counts = asked.map((many) => whole(many * fits));
    const all = Math.min(holds, counts[0] + counts[1] + counts[2]), landing = this.landing(before, now, all), top = SNAP_SHEET.sheets - 1, bell = () => random() + random() + random() - 1.5;
    const soon = mix(begins.soon, 1, smooth((time - this.began) / begins.s));
    const steep = snapSteep(now.middle);
    for (let m = 0; m < all; m += 1) {
      const n = tick * 211 + m, part = m < counts[0] ? 'body' : m < counts[0] + counts[1] ? 'net' : 'burst';
      const t = even(n, 0), early = (1 - t) * dt, u = even(n, 2), share = part === 'body' ? fanSpeed(BODY * u) / SNAP_FAN.top : part === 'net' ? fanSpeed(BODY + (1 - BODY) * u) / SNAP_FAN.top : burst.share * u;
      // Its place on the edge and its way: evenly over all of them; in the net close to one of the threads that leave just now, which are spread as evenly.
      let along = 2 * even(n, 1) - 1, up = 2 * even(n, 3) - 1, off = 0, aside = SNAP_FOAM.aside * bell();
      if (part === 'net') {
        const k = Math.floor(random() * threads.many), age = (time - early) / threads.lasts + k / threads.many, own = Math.floor(age) * threads.many + k, x = bell(), y = bell();
        off = Math.hypot(x, y) / 1.1;
        along = 2 * even(own, 1) - 1 + 0.06 * bell(); up = 2 * even(own, 3) - 1 + (y * threads.wide * 1.4) / SNAP_FAN.over; aside = SNAP_FOAM.aside * 2 * (hash(own, 5) - 0.5) + x * threads.wide * 1.4;
      } else if (share > SNAP_FOAM.tears.whole) off = 1.6 * patches(5 * up + 0.7 * column.strip, 5 * along + time / threads.lasts) - 0.3;
      const large = part === 'body' && random() < inside.share;
      if (large) { along *= inside.ways; up *= inside.ways; }
      along = Math.min(1.1, Math.max(-1.1, along)); up = Math.min(1, Math.max(-1, up));
      const reach = Math.max(1, SNAP_FOAM.edge / (top * SNAP_SHEET.along)), place = (top / 2) * (1 + along * reach), a = Math.min(top - 1, Math.max(0, Math.floor(place))), on = place - a;
      const at = (k: number) => mix(mix(before.column.sheets[a].at[k], before.column.sheets[a + 1].at[k], on), mix(column.sheets[a].at[k], column.sheets[a + 1].at[k], on), t);
      const middle = [0, 1, 2].map((k) => mix(before.middle[k], now.middle[k], t)), ahead: [number, number] = [mix(before.ahead[0], now.ahead[0], t), mix(before.ahead[1], now.ahead[1], t)], fast = Math.hypot(...middle), run = mix(before.column.run, column.run, t) + 7.3 * column.strip, spread = part === 'burst' ? burst.aside * burst.share : SNAP_FOAM.own[1] * share;
      const goes = Math.min(1, share * (1 + 2 * fingers.pace * (patches(run / fingers.wide + 3 * along, 2 * up) - 0.5))) * (1 + SNAP_FOAM.own[0] * (random() - 0.5));
      snapWay(middle, ahead, along + aside / SNAP_FAN.along, up, goes, way);
      const v = way.map((over, k) => mix(before.column.water[k], column.water[k], t) + over + fast * spread * (random() + random() - 1) * (k === 1 ? 0.5 : 1));
      const x = at(0) + v[0] * early, z = at(2) + v[2] * early, y = at(1) + v[1] * early - (GRAVITY * early * early) / 2;
      const size = part === 'net' ? wideBy(net.wide, random()) : wideBy(part === 'burst' ? burst.wide : large ? inside.wide : wide, random()) * larger;
      const held = (snapTears(share, off) * (share > 0.2 ? soon : 1) * (0.85 + 0.3 * random())) / SNAP_FOAM.tears.most;
      // The fastest are the lowest of fract(47 own), as in `splashBirths`.
      const own = (Math.floor(47 * random()) + Math.min(0.98, Math.max(0, 1 - share))) / 47, lies = random() < landing * share;
      const full = lies ? Math.max(1, Math.round(SPLASH_DENSE * Math.min(1, 1.6 * landing * share) * (1 - 0.6 * smooth((share - net.from) / (1 - net.from))))) : 0;
      const surface = surfaceAt(x, z), flies = Math.min(SPLASH.longest, landingTime(y, v[1], SNAP_SHEET.drag, Number.isFinite(surface) ? surface : y - 1, SPLASH.longest) + 0.35), b = m * SPLASH_BIRTH_STRIDE;
      out[b] = x; out[b + 1] = y; out[b + 2] = z; out[b + 3] = size / 2;
      out[b + 4] = v[0]; out[b + 5] = v[1]; out[b + 6] = v[2]; out[b + 7] = (lies ? SPLASH_KIND.lands : SPLASH_KIND.flies) + 0.45 * Math.min(1, held);
      out[b + 8] = flies; out[b + 9] = lies ? this.lasts(random) * mix(SPLASH.lands.stays, 1, full / SPLASH_DENSE) : SNAP_FOAM.sinks; out[b + 10] = early; out[b + 11] = SPLASH_DENSE + SPLASH_LIES * full + SPLASH_WALL + (steep ? SPLASH_STEEP : 0) + own;
    }
    return all;
  }

  /** What `column`, the wall's newest, throws with. */
  private thrown(column: SnapColumn): Throw {
    const { sheets } = column, middle = sheets[(SNAP_SHEET.sheets - 1) / 2].over, last = sheets[sheets.length - 1].at;
    return { born: column.born, strip: column.strip, middle, ahead: [last[0] - sheets[0].at[0], last[2] - sheets[0].at[2]], column };
  }

  /** Of `count` pieces the share that lie down as foam, for one as fast as the top: so many that they cover the water where the step's stretch of the wall comes down. The faster, the wider apart they come down. */
  private landing(before: Throw, now: Throw, count: number): number {
    const { lands } = SPLASH, size = (lands.size[0] + lands.size[1]) / 2, middle = (SNAP_SHEET.sheets - 1) / 2, far = (one: Throw, k: 0 | 2) => one.column.sheets[middle].at[k] + one.middle[k] * 0.6;
    const wide = Math.min(0.5, Math.max(0.02, Math.hypot(far(now, 0) - far(before, 0), far(now, 2) - far(before, 2))));
    // A piece with the share s of the top's speed comes down 2 s² (level) (up) / g away.
    return count > 0 ? (wide * ((2 * Math.hypot(now.middle[0], now.middle[2]) * Math.max(0, now.middle[1])) / GRAVITY) * lands.cover) / (0.5 * Math.PI * size * size) / count : 0;
  }

  private lasts(random: () => number): number { const { lies } = SPLASH; return lies.short * (0.6 + 0.8 * random()) + (lies.last - 1.4 * lies.short) * random() ** 3; }

  /** The middle of the wall as it stands at `now`, and the height of its newest foot, m: where its light is worked out (`SnapFoamPieces`); undefined with none in the air. */
  middle(now: number): { x: number; y: number; z: number } | undefined {
    const { throws } = this, sheet = (SNAP_SHEET.sheets - 1) / 2, least = [Infinity, Infinity], most = [-Infinity, -Infinity];
    for (const { born, middle, column: { water, sheets } } of throws) {
      const far = SNAP_SHEET.drag * (1 - Math.exp(-Math.max(0, now - born) / SNAP_SHEET.drag));
      if (now - born > (2 * middle[1]) / GRAVITY + 0.4) continue;
      for (const share of [0, 1]) for (const k of [0, 1]) { const at = sheets[sheet].at[2 * k] + (water[2 * k] + middle[2 * k] * share) * far; least[k] = Math.min(least[k], at); most[k] = Math.max(most[k], at); }
    }
    return least[0] < Infinity ? { x: (least[0] + most[0]) / 2, y: throws[throws.length - 1].column.sheets[sheet].at[1], z: (least[1] + most[1]) / 2 } : undefined;
  }

  clear(): void { this.sheet.clear(); this.throws.length = this.stands = 0; this.threw = this.began = -Infinity; }
}
const way = [0, 0, 0];
