import { devParam } from '../devTools';
import { BOARD_SHEET_STRIDE, BOARD_SHEETS, type HullSprayState, packBoardSheets, SHEET_AT } from '../physics/boardSpray';
import { dropsOf, FAN, landingTime } from './boardFan';
import { seededRandom } from './random';
import type { BoardSpraySheet } from './SprayCloud';

/**
 * The splash of the board from single pieces of foam (`?boardSplash=engine`; `docs/research/board-splash-2026-12-23/DESIGN.md`, section 4):
 * what is born each step of the ride. The hull's own sheets (`boardSpray.ts`) say how much water leaves, where and how fast; here it becomes
 * pieces. `FoamBoard` (`src/scene/foamLive/foamBoard.ts`) flies them and lays them on the water, `BoardPieces` draws them.
 *
 * The ride's worker writes one row a step (`BoardSplash`) and hands the last of them over with its snapshot, so the pieces are born per step of
 * the ride and not per picture: 60, 30 and 20 pictures a second give the same splash. It only reads the hull.
 */
export const SPLASH = {
  /** The most pieces born in one step, and the places there are. */
  most: 160,
  places: 8192,
  /** Water leaves with this share of the law's speed, least and most, and each piece a little to a side of it (DESIGN, section 2). */
  speed: [0.35, 1.1] as const,
  aside: 0.08,
  /**
   * The sheet opens as it flies: level and square to its edge each piece leaves by up to so many radians, the slowest and the fastest (the fastest are the small drops),
   * most of them by little, and the ropes by up to the third together; at its root it is so thick, m (clip 55: 0.3 to 0.5 m). Speed and height stay the law's.
   */
  opens: { slow: 0.12, fast: 0.34, rope: 0.16, root: 0.3 },
  /** The wetted edge reaches this much past the sheet's own root, m, and the wall is between these long, m. */
  edge: 0.3,
  wall: [0.35, 1] as const,
  /** The wall's mean speed over its first, a piece's radius over the sheet's thickness, and its least and most, m; so many kg on a square metre for a layer, and the most layers. */
  slows: 0.72,
  thick: 1.6,
  radius: [0.025, 0.045] as const,
  layer: 5,
  layers: 6,
  /** Ropes: what leaves the edge within so many m and so many s of each other goes alike, faster or slower by this share: the wall's broad ropes, and the fingers at its top. */
  ropes: { along: 0.13, lasts: 0.4, pace: 0.2 },
  /** The air stops a piece in so many s, least and most (the turn table's own numbers). */
  drag: [0.35, 0.8] as const,
  /** What has landed has so much on its kind when it lies: the band is drawn as a film, this as a patch that opens into lace. */
  landed: 0.225,
  /** Nothing flies longer, s. */
  longest: 2.2,
  /**
   * Of what flies so many pieces a second come to lie on the water where they land, for each kg/s thrown, and at most: those of the middle of the throw (`pace`,
   * the share of the births they are chosen from), so that they come down together, one patch. They lie between
   * `short` s, and by the cube of chance up to `last` s: dense for the first second, a few of them lace for eight.
   */
  lands: { each: 5, most: 380, size: [0.12, 0.2] as const, pace: [0.3, 0.8] as const },
  lies: { short: 0.9, last: 8 },
  /**
   * The band behind the tail comes with the water that is thrown: none up to the first of these tilts against the water (degrees) and amounts (kg/s), whole
   * from the second; a board that rides straight has its groove and white line and no band. So much of its width is covered as it is made, by pieces of these
   * sizes, m, a film on the bottom and the walls of the groove. It is `wider` m on both sides than the tail and so many times the tail's depth on top of that
   * (`wall`), each edge in and out by the last of `edge` over the first, m of way. It is gone as a band so far behind the tail, m, but not before nor after so many s.
   */
  band: { from: 2.5, to: 5, tilt: [10, 25] as const, flux: [8, 35] as const, cover: 1.9, wider: 0.05, wall: 0.5, edge: [0.22, 0.6] as const, size: [0.034, 0.056] as const, holds: 0.2, gone: 3.8, lasts: [0.45, 1] as const },
  /**
   * Mist only from hard turns: so many puffs a second from each sheet, none up to the first of these speeds (m/s) and amounts (kg/s), all from the second.
   * It goes along with the drops, sinks with this share of their weight and is gone after so many s, least and most.
   */
  mist: { each: 330, speed: [3.4, 5.5] as const, flux: [30, 80] as const, sinks: 0.8, lasts: [0.7, 1.3] as const },
  /** `&splashAmount=less`: this share of the pieces, each so much larger. */
  less: { share: 0.45, larger: 1.3 },
} as const;

/** The last steps a snapshot carries: over half a second, more than the page ever falls behind without starting anew. */
export const SPLASH_STEPS = 40;
/** A row's own fields before its sheets. */
const ROW = ['time', 'sheets', 'ridden', 'leftX', 'leftY', 'leftZ', 'rightX', 'rightY', 'rightZ', 'leftDepth', 'rightDepth', 'vx', 'vy', 'vz', 'wet', 'width'] as const;
export const SPLASH_AT = Object.fromEntries(ROW.map((name, k) => [name, k])) as Record<(typeof ROW)[number], number>;
export const SPLASH_STRIDE = ROW.length + BOARD_SHEETS * BOARD_SHEET_STRIDE;

/** `?boardSplash=engine` as a sea's config spreads it (`SurfZoneConfig.boardSplash`): absent when off and anywhere but the Canyon. */
export function boardSplashConfig(spot: string, search?: string): { boardSplash?: 'engine' } {
  return spot === 'canyon' && devParam('boardSplash', search)?.trim().toLowerCase() === 'engine' ? { boardSplash: 'engine' } : {};
}

/** `&splashAmount=less`; anything else is the full amount. */
export function splashAmountSwitch(search?: string): 'less' | 'full' {
  return devParam('splashAmount', search)?.trim().toLowerCase() === 'less' ? 'less' : 'full';
}

/** The worker's side: the last steps' sheets and the tail's two corners. */
export class BoardSplash {
  private readonly rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
  private readonly sheets = new Float32Array(BOARD_SHEETS * BOARD_SHEET_STRIDE);
  private written = 0;

  /** One step of the ride, after `BoardBody.spraySheets` has read the hull (undefined: no board). `surfer`: lost, lying (climbing on and towed too), or up. */
  step(time: number, hull: HullSprayState | undefined, sheets: readonly BoardSpraySheet[], count: number, surfer: 'loose' | 'lying' | 'up'): void {
    const o = (this.written % SPLASH_STEPS) * SPLASH_STRIDE;
    this.written += 1;
    const { rows } = this;
    rows.fill(0, o, o + SPLASH_STRIDE);
    rows[o + SPLASH_AT.time] = time;
    if (!hull) return;
    const n = Math.min(count, BOARD_SHEETS);
    packBoardSheets(sheets.slice(0, n), this.sheets);
    rows.set(this.sheets.subarray(0, n * BOARD_SHEET_STRIDE), o + ROW.length);
    rows[o + SPLASH_AT.sheets] = n;
    rows[o + SPLASH_AT.ridden] = surfer === 'loose' ? 0 : surfer === 'lying' ? 1 : 2;
    // The tail's own station: its outer patches, out to the rails.
    const { lanes, width, across, point, depth, hull: speed, sea } = hull;
    const first = 0, last = lanes - 1;
    let beam = 0;
    for (let j = 0; j < lanes; j += 1) beam += width[j];
    const apart = across[last] - across[first];
    const out = Math.abs(apart) > 1e-6 ? (beam / Math.abs(apart) - 1) / 2 : 0;
    const [left, right] = apart > 0 ? [last, first] : [first, last];
    for (const [corner, k, other] of [['left', left, right], ['right', right, left]] as const) {
      const reach = (from: ArrayLike<number>, a: number, b: number) => from[a] + (from[a] - from[b]) * out;
      rows[o + SPLASH_AT[`${corner}X`]] = reach(point, 3 * k, 3 * other);
      rows[o + SPLASH_AT[`${corner}Y`]] = reach(point, 3 * k + 1, 3 * other + 1);
      rows[o + SPLASH_AT[`${corner}Z`]] = reach(point, 3 * k + 2, 3 * other + 2);
      rows[o + SPLASH_AT[`${corner}Depth`]] = reach(depth, k, other);
    }
    rows[o + SPLASH_AT.vx] = speed[0];
    rows[o + SPLASH_AT.vy] = speed[1];
    rows[o + SPLASH_AT.vz] = speed[2];
    rows[o + SPLASH_AT.wet] = sea[first] > 0 && sea[last] > 0 ? 1 : 0;
    rows[o + SPLASH_AT.width] = beam;
  }

  /** The rows into a snapshot, oldest first; how many. */
  pack(out: Float32Array): number {
    const count = Math.min(this.written, SPLASH_STEPS);
    for (let n = 0; n < count; n += 1) {
      const o = ((this.written - count + n) % SPLASH_STEPS) * SPLASH_STRIDE;
      out.set(this.rows.subarray(o, o + SPLASH_STRIDE), n * SPLASH_STRIDE);
    }
    return count;
  }

  clear(): void {
    this.written = 0;
  }
}

/** What a piece is: it flies and ends in the water, flies and then lies on it, lies from the start, or hangs in the air as mist. */
export const SPLASH_KIND = { flies: 1, lands: 2, lies: 3, mist: 4 } as const;
/** A birth: x, y, z, radius; vx, vy, vz, kind (and 0.45 times its rope, 0 to 1); how long it flies at most and lies, s; its age (under 0: it waits), its own number. */
export const SPLASH_BIRTH_STRIDE = 12;

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const between = ([least, most]: readonly [number, number], share: number) => least + (most - least) * share;

/** How many pieces a second a sheet asks for, and how large: the wall one sees, not the kilos (DESIGN, section 4). `count`: the sheets of the step. */
export function splashOf(flux: number, length: number, speed: number, thickness: number, count: number): { births: number; radius: number; layers: number } {
  const wall = Math.min(SPLASH.wall[1], Math.max(SPLASH.wall[0], length + SPLASH.edge)) * speed * SPLASH.slows;
  if (!(flux > 0) || !(wall > 0)) return { births: 0, radius: SPLASH.radius[0], layers: 0 };
  const radius = Math.min(SPLASH.radius[1], Math.max(SPLASH.radius[0], SPLASH.thick * thickness));
  const layers = Math.min(SPLASH.layers, flux / wall / SPLASH.layer);
  return { births: (wall * layers) / (0.5 * Math.PI * radius * radius), radius, layers: count > 0 ? layers : 0 };
}

const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** The rope a place on the edge (m along it) belongs to at a time, 0 to 1: smooth in both. */
export function splashRope(along: number, time: number): number {
  const a = along / SPLASH.ropes.along, b = time / SPLASH.ropes.lasts, i = Math.floor(a), j = Math.floor(b);
  const u = smooth(0, 1, a - i), v = smooth(0, 1, b - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

export interface SplashAmount { share: number; larger: number }
export const SPLASH_FULL: SplashAmount = { share: 1, larger: 1 };

/**
 * The pieces born in one step of the ride (its row at `o`), into `out`; how many.
 * The same row always gives the same pieces. `surfaceAt`: the water's height; `amount`: how many of them (`SPLASH.less`).
 */
export function splashBirths(
  rows: ArrayLike<number>, o: number, dt: number, surfaceAt: (x: number, z: number) => number, out: Float32Array,
  amount: SplashAmount = SPLASH_FULL,
): number {
  const time = rows[o + SPLASH_AT.time];
  if (!(rows[o + SPLASH_AT.ridden] > 0)) return 0;
  const random = seededRandom(Math.round(time / dt), 0x5b1a);
  const most = Math.min(SPLASH.most, Math.floor(out.length / SPLASH_BIRTH_STRIDE));
  const sheets = rows[o + SPLASH_AT.sheets];
  let count = 0;
  const whole = (many: number) => Math.floor(many) + (random() < many - Math.floor(many) ? 1 : 0);
  const put = (x: number, y: number, z: number, radius: number, vx: number, vy: number, vz: number, kind: number, flies: number, lies: number, age: number, own = random()) => {
    if (count >= most) return;
    const at = count * SPLASH_BIRTH_STRIDE;
    out[at] = x; out[at + 1] = y; out[at + 2] = z; out[at + 3] = radius;
    out[at + 4] = vx; out[at + 5] = vy; out[at + 6] = vz; out[at + 7] = kind;
    out[at + 8] = flies; out[at + 9] = lies; out[at + 10] = age; out[at + 11] = own;
    count += 1;
  };
  const lasts = () => SPLASH.lies.short * (0.6 + 0.8 * random()) + (SPLASH.lies.last - 1.4 * SPLASH.lies.short) * random() ** 3;

  // The tail's band and the closing groove first: what flies fills up what is left of the step.
  const [vx, vz] = [rows[o + SPLASH_AT.vx], rows[o + SPLASH_AT.vz]];
  const speed = Math.hypot(vx, vz);
  const left = rows[o + SPLASH_AT.leftDepth], right = rows[o + SPLASH_AT.rightDepth], deep = Math.max(left, right);
  let thrown = 0;
  for (let n = 0; n < sheets; n += 1) thrown += rows[o + ROW.length + n * BOARD_SHEET_STRIDE + SHEET_AT.flux];
  if (rows[o + SPLASH_AT.wet] > 0 && deep > 0 && speed > SPLASH.band.from && thrown > SPLASH.band.flux[0]) {
    const { band } = SPLASH;
    const [lx, lz, rx, rz] = [rows[o + SPLASH_AT.leftX], rows[o + SPLASH_AT.leftZ], rows[o + SPLASH_AT.rightX], rows[o + SPLASH_AT.rightZ]];
    // It reaches past the tail's corners, farther on the side that digs, up the wall of the groove.
    const across = Math.max(0.1, Math.hypot(lx - rx, lz - rz)), pastLeft = band.wider + band.wall * Math.max(0, left), pastRight = band.wider + band.wall * Math.max(0, right);
    const wide = across + pastLeft + pastRight;
    const tilt = (Math.atan2(Math.abs(left - right), across) * 180) / Math.PI;
    const strong = smooth(band.from, band.to, speed) * smooth(...band.tilt, tilt) * smooth(...band.flux, thrown);
    const size = between(band.size, 0.5) * amount.larger;
    // A piece hides about its own disc's half.
    const many = whole((wide * speed * dt * band.cover * strong * amount.share) / (0.5 * Math.PI * size * size));
    const lasting = Math.min(band.lasts[1], Math.max(band.lasts[0], band.gone / speed));
    for (let n = 0; n < many; n += 1) {
      const early = random() * dt, way = (time - early) * speed / band.edge[0];
      // Each edge wanders by itself, so that it is ragged.
      const inLeft = band.edge[1] * splashRope(way * SPLASH.ropes.along, 0), inRight = band.edge[1] * splashRope(way * SPLASH.ropes.along, 50 * SPLASH.ropes.lasts);
      const from = -pastRight + inRight * (pastRight + 0.25 * across), to = across + pastLeft - inLeft * (pastLeft + 0.25 * across);
      const at = from + (to - from) * random(), u = at / across;
      const down = Math.max(0, right + (left - right) * Math.min(1, Math.max(0, u))) * (1 - Math.min(1, Math.max(0, -at / pastRight, (at - across) / pastLeft)));
      const x = rx + (lx - rx) * u - vx * early, z = rz + (lz - rz) * u - vz * early;
      put(x, -down, z, between(band.size, random()) * amount.larger, vx * band.holds, 0, vz * band.holds, SPLASH_KIND.lies, 0, lasting * (0.6 + 0.6 * random()), early);
    }
  }

  // Mist before the drops, for what flies fills up what is left; none under a lying surfer.
  for (let n = 0; n < sheets && rows[o + SPLASH_AT.ridden] > 1; n += 1) {
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE, { mist } = SPLASH;
    const v = [rows[s + SHEET_AT.vx], rows[s + SHEET_AT.vy], rows[s + SHEET_AT.vz]];
    const strong = smooth(...mist.speed, Math.hypot(...v)) * smooth(...mist.flux, rows[s + SHEET_AT.flux]);
    for (let many = whole(mist.each * strong * dt * amount.share); many > 0; many -= 1) {
      const place = rows[s + SHEET_AT.length] * random(), pace = 0.6 + 0.5 * random(), side = () => pace * (1 + 0.15 * (2 * random() - 1));
      put(rows[s + SHEET_AT.x] + rows[s + SHEET_AT.alongX] * place, rows[s + SHEET_AT.y], rows[s + SHEET_AT.z] + rows[s + SHEET_AT.alongZ] * place, SPLASH.radius[1], v[0] * side(), v[1] * side(), v[2] * side(), SPLASH_KIND.mist, between(mist.lasts, random()), 0, random() * dt);
    }
  }

  let asked = 0;
  for (let n = 0; n < sheets; n += 1) {
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE;
    asked += splashOf(rows[s + SHEET_AT.flux], rows[s + SHEET_AT.length], Math.hypot(rows[s + SHEET_AT.vx], rows[s + SHEET_AT.vy], rows[s + SHEET_AT.vz]), rows[s + SHEET_AT.thickness], sheets).births * dt * amount.share;
  }
  // More than there is room for: fewer, and larger, so that they hide as much.
  const room = Math.max(0, SPLASH.most * amount.share - count), fits = asked > room ? room / asked : 1, larger = amount.larger * Math.min(1.5, 1 / Math.sqrt(Math.max(1e-3, fits)));
  for (let n = 0; n < sheets; n += 1) {
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE;
    const of = (name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]];
    const mean = [of('vx'), of('vy'), of('vz')], aft = [of('aftVX'), of('aftVY'), of('aftVZ')], fore = [of('foreVX'), of('foreVY'), of('foreVZ')];
    const fitted = [...aft, ...fore].some((v) => v !== 0);
    const flux = of('flux'), length = of('length');
    const { births, radius } = splashOf(flux, length, Math.hypot(...mean), of('thickness'), sheets);
    if (!(births > 0)) continue;
    // Under a lying surfer a slow board pushes much water aside at walking pace: no splash (`FAN.dropsPast`, as today's drops).
    const kept = rows[o + SPLASH_AT.ridden] > 1 || Math.hypot(of('boardX'), of('boardZ')) >= FAN.dropsPast.board ? 1 : dropsOf(Math.hypot(mean[0] - of('boardX'), mean[1] - of('boardY'), mean[2] - of('boardZ')), Math.hypot(...mean));
    const lands = Math.min(1, Math.min(SPLASH.lands.most, SPLASH.lands.each * flux) / births / (SPLASH.lands.pace[1] - SPLASH.lands.pace[0]));
    // Level and square to the sheet's edge: opening that way it comes no higher than the law says.
    const square = [-of('alongZ'), 0, of('alongX')], long = Math.hypot(...square);
    const [bx, by, bz] = [of('boardX'), of('boardY'), of('boardZ')];
    for (let many = whole(births * dt * amount.share * fits * kept); many > 0; many -= 1) {
      const early = random() * dt, along = random(), rope = splashRope(n * 40 + length * along, time - early), u = random();
      const pace = between(SPLASH.speed, u) * (1 + SPLASH.ropes.pace * (2 * rope - 1));
      const v = mean.map((m, k) => (fitted ? aft[k] + (fore[k] - aft[k]) * along : m) * pace * (1 + SPLASH.aside * (2 * random() - 1)));
      const place = length * along + SPLASH.edge * (random() - 0.5), middle = () => random() + random() - 1;
      let thick = 0;
      if (long > 1e-6) {
        const by_ = (between([SPLASH.opens.slow, SPLASH.opens.fast], u) * middle() + SPLASH.opens.rope * (splashRope(n * 40 + 20 + length * along, time - early) - 0.5)), fast = Math.hypot(...v);
        thick = 0.5 * SPLASH.opens.root * middle();
        for (let k = 0; k < 3; k += 1) v[k] = v[k] * Math.cos(by_) + (square[k] / long) * fast * Math.sin(by_);
      }
      const x = of('x') + of('alongX') * place + (thick * square[0]) / (long || 1) + (v[0] - bx) * early, z = of('z') + of('alongZ') * place + (thick * square[2]) / (long || 1) + (v[2] - bz) * early;
      const y = of('y') + (v[1] - by) * early;
      // The fastest open into drops first: fract(47 own) says when (`BoardPieces`), the rest of the number is chance.
      const own = (Math.floor(47 * random()) + Math.min(0.999, 0.75 * (1 - u) + 0.25 * random())) / 47, tau = splashDrag(own);
      const lies = u > SPLASH.lands.pace[0] && u < SPLASH.lands.pace[1] && random() < lands;
      const surface = surfaceAt(x, z);
      const flies = Math.min(SPLASH.longest, landingTime(y, v[1], tau, Number.isFinite(surface) ? surface : y - 1, SPLASH.longest) + 0.35);
      put(x, y, z, radius * larger * (2 / 3) ** (2 * random() - 1), v[0], v[1], v[2], (lies ? SPLASH_KIND.lands : SPLASH_KIND.flies) + 0.45 * rope, flies, lies ? lasts() : 0, early, own);
    }
  }
  return count;
}

/** How fast the air stops a piece, s, by its own number; the program that flies it does the same. */
export const splashDrag = (own: number): number => between(SPLASH.drag, (own * 53) % 1);
