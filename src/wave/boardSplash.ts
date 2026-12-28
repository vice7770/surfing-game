import { devParam } from '../devTools';
import { BOARD_SHEET_STRIDE, SPLASH_SHEETS, type HullSprayState, packBoardSheets, SHEET_AT } from '../physics/boardSpray';
import { landingTime } from './boardFan';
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
  /** Water leaves with this share of the law's speed, from almost none, so that the wall's foot stands on the water all the time, to the most, and each piece a little to a side of it (DESIGN, section 2). */
  speed: [0.05, 1.1] as const,
  aside: 0.08,
  /**
   * The sheet opens as it flies: level and square to its edge each piece leaves by up to so many radians, the slowest and the fastest (the fastest are the small drops),
   * most of them by little, and the ropes by up to the third together; at its root it is so thick, m (clip 55: 0.3 to 0.5 m), its
   * sides in and out by `wanders` m. What leaves outside the share `frays` of that thickness and spread opens into drops at once, so its sides are torn from the foot up. Speed and height stay the law's.
   */
  opens: { slow: 0.12, fast: 0.34, rope: 0.16, root: 0.3, wanders: 0.16, frays: 0.45 },
  /** The wetted edge reaches this much past the sheet's own root, m, and the wall is between these long, m. */
  edge: 0.3,
  wall: [0.35, 1] as const,
  /** The wall's mean speed over its first, a piece's radius over the sheet's thickness, and its least and most, m; so many kg on a square metre for a layer, and the most layers. */
  slows: 0.72,
  thick: 1.6,
  radius: [0.025, 0.045] as const,
  layer: 5,
  layers: 6,
  /** With so many kg on a square metre of wall, or fewer, it is spray from the start; with the second or more it stands closed (a ridden hard turn throws about 7, the turn of clip 56 from 10 to 100). */
  dense: [6, 10] as const,
  /**
   * What a bottom pressed into the water throws (`?snapSplash=on`, `throwPressed` in `boardSpray.ts`; a sheet with `fan` 1) is a thin sheet that tears into drops of its own thickness,
   * a few mm: a square metre of wall with so many kg on it hides once what stands behind it (drops of `d` hide 1.5 m / (rho d): 2.7 kg at 4 mm), so K kg on it leave the share exp(-K / `layer`) of it to be seen.
   * Its pieces keep their size however thin it is: each stands for the drops the sheet tears into there (`BoardPieces` draws them so). Clips 52 to 55 show it: 1.7 to 4.2 m2 stand 60 to 80 % closed, on at most 5 to 20 kg (docs/research/timing/README.md, "The water").
   * With that switch the same holds for the flat board's film where it is thrown up as a wall (`flat`) and is no thicker than the first of `film`, m; from the second on it is a jet and stays as it was.
   * Drawn as specks (`thin`) it hid a seventh of what its kilos hide (`land0`'s turn at the top, 27 December 2026).
   */
  rail: { layer: 2.7, film: [0.004, 0.008] as const },
  /**
   * What a turning board throws (`THROWN` in `boardSpray.ts`, `fan` 1): one sheet that opens like a fan as it rises, by up to so many radians to each side (`opens`), its water between these shares of its
   * speed, for it is thrown all at once; up to so many layers deep where it leaves, its pieces up to so many times larger where there is no room for as many; the air stops it `heavy` times later than single drops.
   */
  fan: { opens: 0.55, speed: [0.45, 1.1] as const, layers: 14, larger: 2, heavy: 2 },
  /**
   * The slow water under it (order 34: "the spray a mass of water comes from the wave"), from where the fan's speeds begin down to none, the more the slower: it keeps the water's own speed, stands between the wave
   * and the fan along the whole of the pressed edge, and is the last to sink back. Places of its own, `most` a step, so that the fan keeps all of its own: `each` for one of the fan's, and larger, for it is closed.
   */
  foot: { most: 48, each: 0.3, larger: 1.7 },
  /** Thrown with the first share of its speed upward, or less, it is no wall; with the second it is (the turn table's throws have 0.55 and more). */
  flat: [0.2, 0.45] as const,
  /** Ropes: what leaves the edge within so many m and so many s of each other goes alike, faster or slower by this share: the wall's broad ropes, and the fingers at its top. */
  ropes: { along: 0.13, lasts: 0.4, pace: 0.2 },
  /** The air stops a piece in so many s, least and most (the turn table's own numbers). */
  drag: [0.35, 0.8] as const,
  /** Nothing flies longer, s. */
  longest: 2.2,
  /**
   * A sheet thinner than a piece is thick tears into drops of its own thickness: its pieces and their drops are smaller by as much, down to this share. Riding
   * straight the flat board's film is 1 to 3 mm thick; in pieces of a turn's size it hung as loose white balls beside the board.
   */
  thin: 0.15,
  /**
   * What lands lies on the water as foam where enough of it comes down: none under the first of `kilos` a square metre, all covered from the second, by pieces of
   * these sizes, m, that hide it `cover` times over. Between the two they lie in patches of `patch` m, touching inside and none outside, never one by one. They are
   * those of the middle of the throw (`pace`, the share of the births they are chosen from), so that they come down together. They lie between `short` s, and by the
   * cube of chance up to `last` s: dense for the first second, a few of them lace for eight.
   * Where less is covered than the second of `thin` the foam is thin: a piece knows it (`SPLASH_LIES`), is drawn paler and smaller and stays down to `stays` of its time; and
   * more of them lie there, as if so many times (the first) as much were covered, so that the trail thins out and doesn't end in single white patches.
   * It is thin at the sides of the trail too: from the middle of the throw it goes down to nothing at both its ends (over the share `fringe` of it at each). All as full,
   * the outermost pieces stood out of the trail like the teeth of a saw.
   */
  lands: { kilos: [0.45, 1.2] as const, cover: 1.3, patch: 0.7, size: [0.08, 0.15] as const, pace: [0.5, 0.86] as const, thin: [2.5, 0.7] as const, stays: 0.4, fringe: 0.5 },
  lies: { short: 0.9, last: 8 },
  /**
   * The foam in the groove behind the tail comes with the water that is thrown (`splashFeed`): none up to the first of these speeds (m/s) and tilts
   * against the water (degrees), whole from the second; and so many kg on a metre of way cover two thirds of it. A board that rides straight has its
   * groove and white line, and none of this.
   */
  band: { speed: [2.5, 5] as const, tilt: [10, 25] as const, kilos: 3.5 },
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
const ROW = ['time', 'sheets', 'ridden', 'leftX', 'leftY', 'leftZ', 'rightX', 'rightY', 'rightZ', 'leftDepth', 'rightDepth', 'vx', 'vy', 'vz', 'wet', 'width', 'kilos'] as const;
export const SPLASH_AT = Object.fromEntries(ROW.map((name, k) => [name, k])) as Record<(typeof ROW)[number], number>;
export const SPLASH_STRIDE = ROW.length + SPLASH_SHEETS * BOARD_SHEET_STRIDE;

/** `?boardSplash=engine` as a sea's config spreads it (`SurfZoneConfig.boardSplash`): absent when off and anywhere but the Canyon. */
export function boardSplashConfig(spot: string, search?: string): { boardSplash?: 'engine' } {
  return spot === 'canyon' && devParam('boardSplash', search)?.trim().toLowerCase() === 'engine' ? { boardSplash: 'engine' } : {};
}

/** `?snapSplash=on|foam` beside `?boardSplash=engine`: a bottom that is pressed into the water throws by the push on it (`throwPressed` in `boardSpray.ts`), drawn as one white wall (`SnapSheetMesh`) or made of the wave's own foam (`SnapFoam`). Off by default. */
export function snapSplashConfig(spot: string, search?: string): { snapSplash?: 'on' | 'foam' } {
  const said = devParam('snapSplash', search)?.trim().toLowerCase();
  return boardSplashConfig(spot, search).boardSplash && (said === 'on' || said === 'foam') ? { snapSplash: said } : {};
}

/** `&splashAmount=less|full` (dev): that amount whatever the player's row "Splash" says, for pictures side by side; anything else leaves the row. */
export function splashAmountSwitch(search?: string): 'less' | 'full' | undefined {
  const said = devParam('splashAmount', search)?.trim().toLowerCase();
  return said === 'less' || said === 'full' ? said : undefined;
}

/** The worker's side: the last steps' sheets and the tail's two corners. */
export class BoardSplash {
  private readonly rows = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
  private readonly sheets = new Float32Array(SPLASH_SHEETS * BOARD_SHEET_STRIDE);
  private written = 0;

  /** One step of the ride, after `BoardBody.spraySheets` has read the hull (undefined: no board). `surfer`: lost, lying (climbing on and towed too), or up. `kilos`: a thin film shows what its kilos hide (`SPLASH.rail`; `?snapSplash=on`). */
  step(time: number, hull: HullSprayState | undefined, sheets: readonly BoardSpraySheet[], count: number, surfer: 'loose' | 'lying' | 'up', kilos = false): void {
    const o = (this.written % SPLASH_STEPS) * SPLASH_STRIDE;
    this.written += 1;
    const { rows } = this;
    rows.fill(0, o, o + SPLASH_STRIDE);
    rows[o + SPLASH_AT.time] = time;
    if (!hull) return;
    const n = Math.min(count, SPLASH_SHEETS);
    packBoardSheets(sheets.slice(0, n), this.sheets);
    rows.set(this.sheets.subarray(0, n * BOARD_SHEET_STRIDE), o + ROW.length);
    rows[o + SPLASH_AT.sheets] = n;
    rows[o + SPLASH_AT.kilos] = kilos ? 1 : 0;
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

/** What a piece is: it flies and ends in the water, flies and then lies on it, lies there, or hangs in the air as mist. */
export const SPLASH_KIND = { flies: 1, lands: 2, lies: 3, mist: 4 } as const;
/** A birth: x, y, z, radius; vx, vy, vz, kind (and 0.45 times its rope, 0 to 1); how long it flies at most and lies, s; its age (under 0: it waits), its own number, whose whole part says how thick the wall it stands in is (0 to `SPLASH_DENSE`), and how full the foam is where it lands (`SPLASH_LIES`). */
export const SPLASH_BIRTH_STRIDE = 12;

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const between = ([least, most]: readonly [number, number], share: number) => least + (most - least) * share;

/** How many pieces a second a sheet asks for, and how large: the wall one sees, not the kilos (DESIGN, section 4). `count`: the sheets of the step. */
export function splashOf(flux: number, length: number, speed: number, thickness: number, count: number, rail = 0): { births: number; radius: number; layers: number } {
  const wall = wideOf(length) * speed * SPLASH.slows;
  if (!(flux > 0) || !(wall > 0)) return { births: 0, radius: SPLASH.radius[0], layers: 0 };
  const radius = Math.min(SPLASH.radius[1], Math.max(SPLASH.radius[0], SPLASH.thick * thickness));
  const layers = Math.min(between([SPLASH.layers, SPLASH.fan.layers], rail), flux / wall / between([SPLASH.layer, SPLASH.rail.layer], rail));
  return { births: (wall * layers) / (0.5 * Math.PI * radius * radius), radius, layers: count > 0 ? layers : 0 };
}

/** The steps of how thick a wall is, in the whole part of a piece's own number: all that reads the rest of it takes a fraction of a whole multiple, so nothing else changes. */
export const SPLASH_DENSE = 7;
/** The same whole part carries how full the foam lies where a piece lands, 0 to `SPLASH_DENSE`, times this. */
export const SPLASH_LIES = SPLASH_DENSE + 1;
/** And whether it comes from a sheet that shows what its kilos hide (`SPLASH.rail`), 1, times this: where such spray is thin all its pieces open into their drops, and sooner. */
export const SPLASH_FILM = SPLASH_LIES * (SPLASH_DENSE + 1);
/** And whether a turning board threw it (a sheet with `fan` 1), 1, times this: heavy water in sheets and strings, which the air stops later (`SPLASH.fan.heavy`). */
export const SPLASH_FAN = 2 * SPLASH_FILM;
/** And, beside that, whether it is of the slow water at the fan's foot (`SPLASH.foot`). */
export const SPLASH_FOOT = 2 * SPLASH_FAN;
/** The most pieces a step bears, the foot's with them. */
export const SPLASH_BORN = SPLASH.most + SPLASH.foot.most;
/**
 * How closed the wall of a sheet stands, 0 to 1: by its kilos on a square metre of the wall that the board draws behind it, as long as its way and as high as the
 * throw. What is thrown flat (`up` of its `speed`) makes no wall: its pieces fly apart along the water, and closed they would be single white balls there.
 */
export function splashDense(flux: number, up: number, board: number, speed: number, rail = 0): number {
  const high = Math.max(0.3, (SPLASH.speed[1] * Math.max(0, up)) ** 2 / (2 * 9.81));
  if (!(flux > 0) || !(speed > 0)) return 0;
  const kilos = flux / Math.max(1, board) / high;
  return between([smooth(...SPLASH.dense, kilos), rail > 0 ? 1 - Math.exp(-kilos / SPLASH.rail.layer) : 0], rail) * smooth(...SPLASH.flat, up / speed);
}

/** So wide does a sheet stand, m, with the pieces beside its own ends (`splashOf`). */
const wideOf = (length: number) => Math.min(SPLASH.wall[1], Math.max(SPLASH.wall[0], length + SPLASH.edge));
/**
 * How closed the sheet a pressed bottom throws (`fan` 1) stands where it leaves the water, 0 to 1: by its own kilos on its own square metre, whichever way it goes. At the top of a steep wall it leaves toward the beach
 * and not up, so by the height of the throw (`splashDense`) it counted as thrown flat along the water, and 4 to 15 kg/s were drawn as single dots.
 */
export function splashClosed(flux: number, length: number, speed: number): number {
  return flux > 0 && speed > 0 ? 1 - Math.exp(-flux / (wideOf(length) * speed * SPLASH.slows) / SPLASH.rail.layer) : 0;
}

const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** The rope a place on the edge (m along it) belongs to at a time, 0 to 1: smooth in both. */
export function splashRope(along: number, time: number): number {
  const a = along / SPLASH.ropes.along, b = time / SPLASH.ropes.lasts, i = Math.floor(a), j = Math.floor(b);
  const u = smooth(0, 1, a - i), v = smooth(0, 1, b - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

/**
 * What a sheet of `flux` kg/s, thrown at `mean` m/s off a board that goes (`boardX`, `boardZ`) m/s, brings down on the water: how much of the water where the
 * middle of the throw lands is covered, 0 to 1, by the kilos on a square metre, and how many pieces a second do that.
 */
export function splashLanding(flux: number, mean: readonly number[], boardX: number, boardZ: number): { kilos: number; cover: number; rate: number } {
  const { lands } = SPLASH, up = Math.max(0, mean[1]);
  // How far apart the slowest and the fastest of them come down, and what the board sweeps with that a second, m2.
  const far = (share: number) => (between(SPLASH.speed, share) ** 2 * 2 * up) / 9.81;
  const apart = far(lands.pace[1]) - far(lands.pace[0]);
  const area = Math.abs(boardX * mean[2] - boardZ * mean[0]) * apart + SPLASH.opens.root * Math.hypot(boardX, boardZ);
  if (!(flux > 0) || !(area > 0)) return { kilos: 0, cover: 0, rate: 0 };
  const kilos = (flux * (lands.pace[1] - lands.pace[0])) / area, cover = smooth(...lands.kilos, kilos), size = between(lands.size, 0.5);
  return { kilos, cover, rate: cover > 0 ? (area * lands.cover) / (0.5 * Math.PI * size * size) : 0 };
}

/** Patches of about one by one, 0 to 1, for the sheet `n`. */
const patchy = (n: number, x: number, y: number) => splashRope((40 * n + 100 + x) * SPLASH.ropes.along, y * SPLASH.ropes.lasts);

export interface SplashAmount { share: number; larger: number }
export const SPLASH_FULL: SplashAmount = { share: 1, larger: 1 };

/** How strongly the water behind the tail is fed in a step of the ride (its row at `o`), 0 to 1: by the kilos on each metre of way, in a tilted turn. */
export function splashFeed(rows: ArrayLike<number>, o: number): number {
  const { band } = SPLASH, speed = Math.hypot(rows[o + SPLASH_AT.vx], rows[o + SPLASH_AT.vz]);
  if (!(rows[o + SPLASH_AT.ridden] > 1) || !(rows[o + SPLASH_AT.wet] > 0) || !(speed > band.speed[0])) return 0;
  let thrown = 0;
  for (let n = 0; n < rows[o + SPLASH_AT.sheets]; n += 1) thrown += rows[o + ROW.length + n * BOARD_SHEET_STRIDE + SHEET_AT.flux];
  const across = Math.max(0.1, Math.hypot(rows[o + SPLASH_AT.leftX] - rows[o + SPLASH_AT.rightX], rows[o + SPLASH_AT.leftZ] - rows[o + SPLASH_AT.rightZ]));
  const tilt = (Math.atan2(Math.abs(rows[o + SPLASH_AT.leftDepth] - rows[o + SPLASH_AT.rightDepth]), across) * 180) / Math.PI;
  return smooth(...band.speed, speed) * smooth(...band.tilt, tilt) * (1 - Math.exp(-thrown / speed / band.kilos));
}

/** Whether a turning board throws its wall of water in this step (its row at `o`): then nothing else flies beside it (`SnapSheet`). */
export function splashIsWall(rows: ArrayLike<number>, o: number): boolean {
  for (let n = 0; n < rows[o + SPLASH_AT.sheets]; n += 1) if (rows[o + ROW.length + n * BOARD_SHEET_STRIDE + SHEET_AT.fan] >= 1) return true;
  return false;
}

/**
 * The pieces born in one step of the ride (its row at `o`), into `out`; how many.
 * None under a lying surfer: that water stays the fan's few drops (`BoardFanMesh.bare`); of pieces, a paddling hand's was a soft grey puff.
 * The same row always gives the same pieces. `surfaceAt`: the water's height; `amount`: how many of them (`SPLASH.less`). `beside`: only of the sheets no pressed bottom throws (`fan` under 1), whose water has pieces of its own (`SnapFoam`).
 */
export function splashBirths(
  rows: ArrayLike<number>, o: number, dt: number, surfaceAt: (x: number, z: number) => number, out: Float32Array,
  amount: SplashAmount = SPLASH_FULL, beside = false,
): number {
  const time = rows[o + SPLASH_AT.time];
  if (!(rows[o + SPLASH_AT.ridden] > 1)) return 0;
  const random = seededRandom(Math.round(time / dt), 0x5b1a);
  const holds = Math.floor(out.length / SPLASH_BIRTH_STRIDE);
  let most = Math.min(SPLASH.most, holds);
  const sheets = rows[o + SPLASH_AT.sheets], left = (n: number) => beside && rows[o + ROW.length + n * BOARD_SHEET_STRIDE + SHEET_AT.fan] >= 1;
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

  // Mist before the drops, for what flies fills up what is left.
  for (let n = 0; n < sheets; n += 1) {
    if (left(n)) continue;
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE, { mist } = SPLASH;
    const v = [rows[s + SHEET_AT.vx], rows[s + SHEET_AT.vy], rows[s + SHEET_AT.vz]];
    const strong = smooth(...mist.speed, Math.hypot(...v)) * smooth(...mist.flux, rows[s + SHEET_AT.flux]);
    for (let many = whole(mist.each * strong * dt * amount.share); many > 0; many -= 1) {
      const place = rows[s + SHEET_AT.length] * random(), pace = 0.6 + 0.5 * random(), side = () => pace * (1 + 0.15 * (2 * random() - 1));
      put(rows[s + SHEET_AT.x] + rows[s + SHEET_AT.alongX] * place, rows[s + SHEET_AT.y], rows[s + SHEET_AT.z] + rows[s + SHEET_AT.alongZ] * place, SPLASH.radius[1], v[0] * side(), v[1] * side(), v[2] * side(), SPLASH_KIND.mist, between(mist.lasts, random()), 0, random() * dt);
    }
  }

  // How far a sheet is one that shows what its kilos hide (`SPLASH.rail`).
  const railOf = (s: number): number => {
    const own = rows[s + SHEET_AT.fan]; if (own >= 1 || !(rows[o + SPLASH_AT.kilos] > 0)) return own;
    const up = rows[s + SHEET_AT.vy], speed = Math.hypot(rows[s + SHEET_AT.vx], up, rows[s + SHEET_AT.vz]);
    return speed > 0 ? Math.max(own, smooth(...SPLASH.flat, up / speed) * (1 - smooth(...SPLASH.rail.film, rows[s + SHEET_AT.thickness]))) : own;
  };
  let asked = 0;
  for (let n = 0; n < sheets; n += 1) {
    if (left(n)) continue;
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE;
    asked += splashOf(rows[s + SHEET_AT.flux], rows[s + SHEET_AT.length], Math.hypot(rows[s + SHEET_AT.vx], rows[s + SHEET_AT.vy], rows[s + SHEET_AT.vz]), rows[s + SHEET_AT.thickness], sheets, railOf(s)).births * dt * amount.share;
  }
  // More than there is room for: fewer, and larger, so that they hide as much.
  const room = Math.max(0, SPLASH.most * amount.share - count), fits = asked > room ? room / asked : 1, bigger = 1 / Math.sqrt(Math.max(1e-3, fits));
  for (let n = 0; n < sheets; n += 1) {
    if (left(n)) continue;
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE;
    const of = (name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]];
    const mean = [of('vx'), of('vy'), of('vz')], aft = [of('aftVX'), of('aftVY'), of('aftVZ')], fore = [of('foreVX'), of('foreVY'), of('foreVZ')];
    const fitted = [...aft, ...fore].some((v) => v !== 0);
    const flux = of('flux'), length = of('length'), rail = railOf(s);
    const { births, radius: whole_ } = splashOf(flux, length, Math.hypot(...mean), of('thickness'), sheets, rail);
    const radius = whole_ * Math.min(1, Math.max(between([SPLASH.thin, 1], rail), (SPLASH.thick * of('thickness')) / SPLASH.radius[0]));
    if (!(births > 0)) continue;
    const fan = of('fan') >= 1, larger = amount.larger * Math.min(fan ? SPLASH.fan.larger : 1.5, bigger), paces = fan ? SPLASH.fan.speed : SPLASH.speed;
    const [bx, by, bz] = [of('boardX'), of('boardY'), of('boardZ')];
    const { cover, rate } = splashLanding(flux, mean, bx, bz), closed = fan ? splashClosed(flux, length, Math.hypot(...mean)) : 0;
    const dense = Math.round(SPLASH_DENSE * Math.max(closed, splashDense(flux, mean[1], Math.hypot(bx, by, bz), Math.hypot(...mean), rail)));
    // Where little comes down the foam isn't torn into a few whole pieces far apart: more of them lie, each of them thinner and sooner gone.
    const patched = Math.min(1, SPLASH.lands.thin[0] * cover), most_ = Math.min(1, cover / SPLASH.lands.thin[1]), [nearest, farthest] = SPLASH.lands.pace;
    // Of the births the patches are made of, so many lie: as many as cover the water there. Less has fewer and larger ones, which cover as much.
    const lands = Math.min(1, rate / births / (SPLASH.lands.pace[1] - SPLASH.lands.pace[0]) / Math.max(0.05, fits));
    const over = Math.hypot(bx, bz) / SPLASH.lands.patch, wide = Math.hypot(mean[0], mean[2]) * mean[1] * 0.2 / SPLASH.lands.patch;
    // Level and square to the sheet's edge: opening that way it comes no higher than the law says.
    const square = [-of('alongZ'), 0, of('alongX')], long = Math.hypot(...square);
    for (let many = whole(births * dt * amount.share * fits); many > 0; many -= 1) {
      const early = random() * dt, along = fan ? leaning(random(), of('fluxMean')) : random(), rope = splashRope(n * 40 + length * along, time - early), u = random();
      const pace = between(paces, u) * (1 + SPLASH.ropes.pace * (2 * rope - 1));
      const v = mean.map((m, k) => (fitted ? aft[k] + (fore[k] - aft[k]) * along : m) * pace * (1 + SPLASH.aside * (2 * random() - 1)));
      const place = length * along + SPLASH.edge * (random() - 0.5), middle = () => random() + random() - 1;
      let thick = 0, side = 0;
      if (long > 1e-6) {
        const off = middle(), root = middle(), by_ = (between([SPLASH.opens.slow, SPLASH.opens.fast], u) * off + SPLASH.opens.rope * (splashRope(n * 40 + 20 + length * along, time - early) - 0.5)), fast = Math.hypot(...v);
        thick = 0.5 * SPLASH.opens.root * root + SPLASH.opens.wanders * (splashRope(n * 40 + 60 + length * along, 5 * (time - early)) - 0.5);
        side = smooth(SPLASH.opens.frays, 1, Math.max(Math.abs(off), Math.abs(root)));
        for (let k = 0; k < 3; k += 1) v[k] = v[k] * Math.cos(by_) + (square[k] / long) * fast * Math.sin(by_);
      }
      if (fan) {
        const level = Math.hypot(mean[0], mean[2]) || 1, aside = [mean[2] / level, 0, -mean[0] / level], fast = Math.hypot(...v), by_ = SPLASH.fan.opens * (2 * random() - 1);
        for (let k = 0; k < 3; k += 1) v[k] = v[k] * Math.cos(by_) + aside[k] * fast * Math.sin(by_);
      }
      const x = of('x') + of('alongX') * place + (thick * square[0]) / (long || 1) + (v[0] - bx) * early, z = of('z') + of('alongZ') * place + (thick * square[2]) / (long || 1) + (v[2] - bz) * early;
      const y = of('y') + of('rise') * place + (v[1] - by) * early;
      // The fastest open into drops first: fract(47 own) says when (`BoardPieces`), the rest of the number is chance.
      const own = (Math.floor(47 * random()) + Math.min(0.999, 0.75 * (1 - u) + 0.25 * random()) * (1 - side)) / 47, marked = own + (fan ? SPLASH_FAN : 0), tau = splashDrag(marked);
      const lies = u > SPLASH.lands.pace[0] && u < SPLASH.lands.pace[1] && random() < lands && patchy(n, (time - early) * over, u * wide) < 0.1 + 0.9 * patched;
      const full = lies ? Math.round(SPLASH_DENSE * most_ * smooth(0, Math.max(1e-3, SPLASH.lands.fringe), Math.min(u - nearest, farthest - u) / (farthest - nearest))) : 0;
      const surface = surfaceAt(x, z);
      const flies = Math.min(SPLASH.longest, landingTime(y, v[1], tau, Number.isFinite(surface) ? surface : y - 1, SPLASH.longest) + 0.35);
      put(x, y, z, radius * larger * (2 / 3) ** (2 * random() - 1), v[0], v[1], v[2], (lies ? SPLASH_KIND.lands : SPLASH_KIND.flies) + 0.45 * rope, flies, lies ? lasts() * between([SPLASH.lands.stays, 1], full / SPLASH_DENSE) : 0, early, dense + SPLASH_LIES * full + (rail > 0.5 ? SPLASH_FILM : 0) + marked);
    }
  }
  if (beside) return count;
  // The slow water at the foot of what a turning board throws: evenly along the whole wet edge, out of the water's surface.
  most = Math.min(most + SPLASH.foot.most, holds);
  const { foot } = SPLASH;
  let wants = 0;
  const footOf = (s: number) => (rows[s + SHEET_AT.foot] > 0 ? (splashOf(rows[s + SHEET_AT.flux], rows[s + SHEET_AT.length], Math.hypot(rows[s + SHEET_AT.vx], rows[s + SHEET_AT.vy], rows[s + SHEET_AT.vz]), rows[s + SHEET_AT.thickness], sheets, 1).births * rows[s + SHEET_AT.foot]) / rows[s + SHEET_AT.flux] : 0) * foot.each * dt * amount.share;
  for (let n = 0; n < sheets; n += 1) wants += footOf(o + ROW.length + n * BOARD_SHEET_STRIDE);
  const few = wants > foot.most * amount.share ? (foot.most * amount.share) / wants : 1;
  for (let n = 0; n < sheets && wants > 0; n += 1) {
    const s = o + ROW.length + n * BOARD_SHEET_STRIDE, of = (name: keyof typeof SHEET_AT) => rows[s + SHEET_AT[name]], length = of('length'), level = Math.hypot(of('vx'), of('vz')) || 1;
    for (let many = whole(footOf(s) * few); many > 0; many -= 1) {
      const early = random() * dt, along = random(), place = length * along + SPLASH.edge * (random() - 0.5), rope = splashRope(n * 40 + length * along, time - early);
      // So many the more, the slower: twice as many a step of speed at none as where the fan begins.
      // From the water's own speed at none to the slowest of the fan's, so that the two are one sheet.
      const goes = 2 - Math.sqrt(4 - 3 * random()), pace = SPLASH.fan.speed[0] * goes, opens = SPLASH.fan.opens * (2 * random() - 1), cos = Math.cos(opens), sin = Math.sin(opens);
      const [tx, ty, tz] = (['X', 'Y', 'Z'] as const).map((c) => of(`aftV${c}`) + (of(`foreV${c}`) - of(`aftV${c}`)) * along);
      const v = [pace * (tx * cos + (of('vz') / level) * Math.hypot(tx, tz) * sin) + (1 - goes) * of('waterX'), pace * ty + (1 - goes) * of('waterY'), pace * (tz * cos - (of('vx') / level) * Math.hypot(tx, tz) * sin) + (1 - goes) * of('waterZ')];
      const rx = of('x') + of('alongX') * place - of('boardX') * early, rz = of('z') + of('alongZ') * place - of('boardZ') * early, x = rx + v[0] * early, z = rz + v[2] * early;
      const lies = surfaceAt(rx, rz), root = of('y') + of('rise') * place - of('boardY') * early, y = (Math.abs(lies - root) < 0.4 ? lies : root) + v[1] * early, surface = surfaceAt(x, z);
      const marked = (Math.floor(47 * random()) + 0.75 + 0.25 * random()) / 47.001 + SPLASH_FAN + SPLASH_FOOT, tau = splashDrag(marked);
      const flies = Math.min(SPLASH.longest, landingTime(y, v[1], tau, Number.isFinite(surface) ? surface : y - 1, SPLASH.longest) + 0.35);
      put(x, y, z, SPLASH.radius[1] * foot.larger * amount.larger * Math.min(1.5, 1 / Math.sqrt(few)) * (2 / 3) ** (2 * random() - 1), v[0], v[1], v[2], SPLASH_KIND.flies + 0.45 * rope, flies, 0, early, SPLASH_DENSE + marked);
    }
  }
  return count;
}

/** A share of a length, 0 to 1, by chance `u`, so that its mean is `mean`. */
const leaning = (u: number, mean: number): number => { const m = Math.min(0.8, Math.max(0.2, mean || 0.5)); return m >= 0.5 ? u ** (1 / m - 1) : 1 - (1 - u) ** (1 / (1 - m) - 1); };

/** How fast the air stops a piece, s, by its own number; the program that flies it does the same. */
export const splashDrag = (own: number): number => between(SPLASH.drag, (own * 53) % 1) * (own >= SPLASH_FAN ? SPLASH.fan.heavy : 1);
