import { GRAVITY } from '../dispersion';
import { POOL, POOL_STRAIGHT, poolRampFootZ, poolStraightPlatformZ } from '../pool';
import { curlClosure, curlFeed, curlLaunch, DRAIN, fedTime } from './PoolCurtain';
import { lumpsAt, lumpsNear, lumpsOver, NOBODY } from './tubeLumps';

// Bench inputs. Each machine snapshots them, including the table and barrel sections.
export const TUBE_RUN = {
  reference: 1.8, // m, Big, the ridden trial
  pace: 5.8, // m/s normal to the crest, trial
  minimum: 5.6, // m/s, catchable floor on Small
  skew: 0.18, // dz/dx, existing pool alignment
  cue: 0.9, // share of normal pace, trial stand-up cue
  // 15 pairs of 55, 60, 65 degrees and 3.4 to 4.7 s ridden on 2 January 2027, then two of them from 18 waiting places: with 4.35 s
  // 8 per cent fall within 5 s, 46 per cent are up at 9 s, 13 per cent are in the tube for a second. With 4.2 s 13 per cent fall early.
  lag: 4.35, // s from passage to release at the focus, at 1.8 m; grows with the root of the height
  angle: 60, // degrees
  start: -6, // m along the shore from the focus, where the surfer waits: a second further from the break than the focus itself (the record, section 10)
  sections: [] as [number, number, number][], // pool m from/to, degrees, a faster break
  ramp: 8, // pool m, eased changes of peel angle
  banks: [-123, 29], // pool m, existing machine limits
  taper: [18, 14], // pool m, existing end fades
  beach: [25, 20], // m offshore and transition length, its last lanes nearer the shore
  before: [0, 0.775, 1.55, 2.32, 3.87, 5.81, 9.68], // s before release, trial stations
  form: [-0.9, -0.3, 0.25, 1, 1, 1, 1], // dimensionless F, trial wall
  half: [0.85, 1.43, 1.95, 2.60, 3.08, 3.10, 3.36], // m to half height, trial wall
  tall: [1, 0.978, 0.95, 0.922, 0.922, 0.922, 0.922], // share of H, trial wall
  width: 16, // m, pulse of equal area, caught and ridden trial
  onset: 13.68, // m behind the crest, over which the long trough goes down; the water in front is level
  shoulder: 26, // m behind the crest, flat part of the trough
  end: 41, // m behind the crest, its gentle end before the next wave's share begins
  shed: 7.2, // m, the edges of the water a broken wave has lost, which stays where the crest has passed
  slow: 8, // s after the landing, until it has all gone on into the long trough
  ahead: 0.25, // of a period: the water ahead of its crest that is a wave's own; the rest lies behind it
  foot: 4, // m, the last of that water, over which the face runs out to nothing
  share: [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1], // of the crest's height over the water there, the columns of `over`
  until: [0, 0.3, 0.5, 1, 1.5, 2, 3, 4, 6], // s before the release of a 2.0 m wave, the rows of `over`
  over: [ // what the surface runs faster than the mean of its column, in crest speeds, advice-surface.md, second question
    [0, -0.072, -0.044, 0.214, 0.331, 0.351, 0.307],
    [0, -0.055, -0.054, 0.138, 0.276, 0.320, 0.296],
    [0, -0.049, -0.052, 0.100, 0.234, 0.285, 0.262],
    [0, -0.044, -0.042, 0.071, 0.180, 0.224, 0.197],
    [0, -0.039, -0.040, 0.048, 0.145, 0.189, 0.169],
    [0, -0.034, -0.037, 0.029, 0.108, 0.151, 0.144],
    [0, -0.032, -0.036, 0.024, 0.098, 0.136, 0.137],
    [0, -0.036, -0.037, 0.027, 0.104, 0.143, 0.148],
    [0, -0.044, -0.042, 0.033, 0.119, 0.161, 0.166],
  ],
  after: [0, 1, 3, 6, 10], // m behind the crest of a 2.0 m wave
  behind: [0.12, 0.11, 0.07, 0.04, 0], // the same there, at all times; over the first metre the crest's own value runs into it
  mixes: 0.3, // s after the landing of a 2.0 m wave, until the rollers carry the white layer alone
  layer: [1 / 4, 1 / 3], // of the depth, in which it falls by e: up to half of the height, and from three quarters
  throw: 4.5, // m/s over the crest, headroom target
  ripple: [0.0075, 3.2, 0.0045, 5.3], // shares and rad/m, existing jet
  rise: 0.35, // share of sqrt(gH), lab rise
  root: 0.09, // share of H, existing sheet
  pour: 1.2, // s, prescribed pour
  toe: 1.5, // m, existing launch law
  round: 0.02, // s, round the flux corners in the trough over about a frame
  boreForm: 100, // dimensionless F, flat broken wave
  boreHalf: 4.2, // m, bore half height
  oldForm: 5, // dimensionless F, gentle run-out
  oldHalf: 4.6, // m, old half height
  oldAt: 2, // s after landing, hidden face has relaxed
  fade: 4, // s, bore to old face
  ridge: 0.45, // share of H, impact pile limit
  build: 0.5, // s to full pile, lab splash
  spread: 1.6, // s for the ridge to subside after pouring, existing wave
  flank: [1.2, 2.6], // m, prescribed rise and fall
  ripples: [0.11, 4.7, -6, 0.08, 7.5, 5], // shares, rad/m and rad/s, existing pile
  since: [0, 0.3, 0.5, 0.8, 1.2, 2, 3, 5, 8, 16], // s after the landing, advice-pile.md, 2
  left: [1, 0.97, 0.94, 0.90, 0.85, 0.79, 0.75, 0.67, 0.57, 0], // share of H in the broken water
  bar: [-60, -28, 0, 18, 35], // m shoreward of the release, advice-pile.md, 5
  deep: [3.3, 1.6, 1.6, 2.5], // m of still water there, behind the pool's own level floor
  foam: [0.2, 1, 6], // s to white, start and duration of fade, existing white
  white: [2, 7, 1.6, 2.2], // m behind landing, spread and crest blend, existing white
};

const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// The same from rest without a jerk, for what moves much water at once.
const swell = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (10 + t * (6 * t - 15));
const rate = (t: number) => t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t);

// Fritsch–Carlson limiter, horizontal at both constant continuations.
function curve(x: readonly number[], y: readonly number[]) {
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  const m = x.map((_, i) => i && i < d.length && d[i - 1] * d[i] > 0 ? (d[i - 1] + d[i]) / 2 : 0);
  d.forEach((v, i) => {
    if (!v) return;
    const r = Math.hypot(m[i], m[i + 1]) / Math.abs(v);
    if (r > 3) { m[i] *= 3 / r; m[i + 1] *= 3 / r; }
  });
  // Each piece's numbers are worked out once: the curves are read for every lane and moment.
  const n = d.length, first = x[0], last = x[n], low = y[0], high = y[n];
  const at = Float64Array.from(x), from = Float64Array.from(y), begins = Float64Array.from(m);
  const wide = Float64Array.from(d, (_, i) => x[i + 1] - x[i]);
  const bends = Float64Array.from(d, (v, i) => 3 * v - 2 * m[i] - m[i + 1]), turns = Float64Array.from(d, (v, i) => m[i] + m[i + 1] - 2 * v);
  return (b: number) => {
    if (b <= first) return low;
    if (b >= last) return high;
    let i = 0;
    while (b >= at[i + 1]) i++;
    const h = wide[i], t = (b - at[i]) / h;
    return from[i] + h * t * (begins[i] + t * (bends[i] + t * turns[i]));
  };
}

// A curve through given points, for the weights of four neighbours: what it gives follows the values evenly, so a table that
// changes smoothly in time is read smoothly in time. Level at the last point.
function between(x: readonly number[], at: number, value: (i: number) => number): number {
  const n = x.length - 1;
  if (at <= x[0]) return value(0);
  if (at >= x[n]) return value(n);
  let i = 0;
  while (at >= x[i + 1]) i++;
  const a = value(i), b = value(i + 1), h = x[i + 1] - x[i], t = (at - x[i]) / h, d = b - a;
  const from = i ? h * (b - value(i - 1)) / (x[i + 1] - x[i - 1]) : d;
  const to = i + 1 < n ? h * (value(i + 2) - a) / (x[i + 2] - x[i]) : 0;
  return a + t * (from + t * (3 * d - 2 * from - to + t * (from + to - 2 * d)));
}

function share(f: number, q: number): number {
  if (q > 20) return 0;
  const e = Math.exp(-q);
  return 2 * e * (1 + f) / (1 + e * (2 * f + e));
}
function derivative(f: number, k: number, d: number): number {
  if (k * d > 20) return 0;
  const e = Math.exp(-k * d);
  return -2 * k * (1 + f) * e * (1 - e * e) / (1 + e * (2 * f + e)) ** 2;
}
// acos/acosh are the double-angle forms of the two half-angle integrals.
function integral(f: number): number {
  const u = f - 1;
  if (Math.abs(u) < 1e-4) return 1 - u / 3 + 2 * u * u / 15;
  return f < 1 ? Math.acos(f) / Math.sqrt(1 - f * f) : Math.acosh(f) / Math.sqrt(f * f - 1);
}
function square(f: number, k: number): number {
  const j = Math.abs(f - 1) < 1e-4 ? 1 / 3 - 4 * (f - 1) / 15 : (1 - f * integral(f)) / (1 - f * f);
  return (1 + f) ** 2 / k * j;
}

// Area under a smoothstep as wide as `width`, from its foot to d, and under the level 1 past it.
function climbed(d: number, width: number): number {
  if (d <= 0) return 0;
  if (d >= width) return d - width / 2;
  const u = d / width;
  return width * u * u * u * (1 - u / 2);
}

// Four places between -1 and 1 and their weights.
const GAUSS = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526,
  0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

// How much of the sheet's water is exchanged ahead of a place, `q` half widths from the middle of the strip it is exchanged over.
const beyond = (q: number): number => q <= -1 ? 1 : q >= 1 ? 0 : 1 - smooth((q + 1) / 2);

// Area from the peak to a point on a smoothstep flank.
function flank(d: number, width: number): number {
  if (d >= width) return width / 2;
  const u = d / width;
  return d * (1 - u * u * (1 - 0.5 * u));
}

// Integral of the face from d to quiet water, with u = exp(-k d).
function ahead(f: number, k: number, d: number): number {
  if (k * d > 20) return 0;
  const u = Math.exp(-k * d), z = u / (1 + f * u);
  const a = Math.sqrt(Math.abs(1 - f * f));
  const area = a === 0 ? z : (f < 1 ? Math.atan(a * z) : Math.atanh(a * z)) / a;
  return 2 * (1 + f) * area / k;
}

export class TubeRun {
  readonly spec = structuredClone(TUBE_RUN);
  readonly s: number;
  readonly tau: number;
  readonly c: number;
  readonly fluxPerMetre: number;
  /** Half the width, m, over which the crest gives up the sheet's water, and the water ahead of it takes it back. */
  readonly strip: number;
  readonly speed: number;
  readonly width: number;
  readonly end: number;
  readonly shoulder: number;
  /** How far ahead of its crest a wave's own water reaches, m, and over how much of the last of it the face runs out. */
  readonly lead: number;
  readonly foot: number;
  readonly stop: number;
  readonly toe: number;
  readonly forward: number;
  readonly up: number;
  readonly boreK: number;
  readonly boreArea: number;
  /** What the broken wave's form still has at the end of the wave's own water, of its height, and how steep it is there, 1/m. */
  readonly boreHigh: number;
  readonly boreSteep: number;
  readonly center: number;
  readonly rise: number;
  readonly fall: number;
  readonly onset: number;
  readonly shed: number;
  /** How far behind the crest what it loses can lie, m; the area of a trough 1 m deep, and that of a pile 1 m high, m². */
  readonly room: number;
  readonly trough: number;
  readonly pile: number;
  readonly shape: Float32Array;
  readonly form: (b: number) => number;
  readonly half: (b: number) => number;
  readonly tall: (b: number) => number;
  /** The share of its height a broken section has left, by seconds since its landing. */
  readonly left: (since: number) => number;
  /** The columns of `over`, by the seconds before the release. */
  readonly over: ((before: number) => number)[];
  readonly behind: (r: number) => number;
  private readonly wall: number;
  private readonly sections: number[][];
  private readonly hollowK: number;
  private readonly flights = new Map<number, number>();
  private readonly usual: number = 0;
  /** A lane whose release is further off than this, s, has nothing of its throw in it: neither its flight nor the time since its landing is asked for. */
  readonly quiet: number;

  constructor(readonly height: number) {
    const a = this.spec;
    this.s = height / a.reference;
    this.tau = Math.sqrt(this.s);
    this.c = Math.max(a.minimum, a.pace * this.tau);
    const lean = Math.hypot(1, a.skew);
    this.speed = this.c * lean;
    const seconds = (angle: number) => lean / (this.c * (a.skew + 1 / Math.tan(angle * Math.PI / 180)));
    this.wall = seconds(a.angle);
    this.sections = a.sections.map(([from, to, angle]) => [from, to, seconds(angle) - this.wall]);
    this.form = curve(a.before, a.form);
    this.half = curve(a.before, a.half);
    this.tall = curve(a.before, a.tall);
    // It goes down from the landing without a jerk.
    const left = curve(a.since, a.left);
    this.left = (since) => {
      const q = Math.max(0, Math.min(1, since / a.since[1]));
      return left(since * q * (2 - q));
    };
    this.over = a.share.map((_, j) => curve(a.until, a.over.map((row) => row[j])));
    this.behind = curve(a.after, a.behind);
    this.quiet = -2 * a.round * this.tau;
    this.hollowK = Math.acosh(2 + a.form[0]) / (a.half[0] * this.s);
    this.width = a.width * this.s;
    this.end = a.end * this.s;
    this.shoulder = a.shoulder * this.s;
    this.lead = a.ahead * POOL.period * this.speed;
    this.foot = a.foot * this.s;
    this.stop = a.pour * this.tau;
    this.toe = a.toe * this.s;
    this.forward = a.throw * this.tau;
    this.up = a.rise * Math.sqrt(GRAVITY * height);
    this.fluxPerMetre = a.root * Math.hypot(this.forward, this.up);
    // The sheet leaves at a slant. Cut level it is as wide as this at its root, 0.58 m on the 2 m wave: its flux over the speed it rises
    // with. Where it lands the same cut is from 0.15 to over a metre wide, by how steeply it falls.
    this.strip = this.fluxPerMetre * height / this.up / 2;
    this.boreK = Math.acosh(2 + a.boreForm) / (a.boreHalf * this.s);
    this.boreArea = (1 + a.boreForm) * integral(a.boreForm) / this.boreK;
    this.boreHigh = share(a.boreForm, this.boreK * this.lead);
    this.boreSteep = -derivative(a.boreForm, this.boreK, this.lead);
    this.rise = a.flank[0] * this.s;
    this.fall = a.flank[1] * this.s;
    this.onset = a.onset * this.s;
    this.shed = a.shed * this.s;
    this.room = this.shoulder - this.shed;
    this.trough = (this.end + this.shoulder - this.onset) / 2;
    this.pile = (this.rise + this.fall) / 2;
    this.usual = this.flight(0);
    this.center = this.forward * this.usual + this.rise;
    // Four vec4s per sea; the last is the surfer's place, round whom the drawn pile is the ridden one, this wave's scale and its focus.
    // Two before the speed stands the crest's z in the sea's lane 0 when it is at the focus (`PoolWave`): from it comes how long ago that was.
    // The three vec4s per lane are shared by the light and live foam.
    this.shape = new Float32Array([a.boreForm, this.boreK, this.shoulder, this.end,
      this.center, this.rise, this.fall, this.onset, 0, this.shed, this.speed, a.skew,
      NOBODY, NOBODY, this.s, 0]);
  }

  release(x: number): number {
    const a = this.spec, r = a.ramp, along = -Math.max(a.banks[0], x);
    if (!this.sections.length) return along * this.wall + a.lag * this.tau;
    const ramp = (u: number) => {
      if (u <= 0) return 0;
      if (u >= r) return u - r / 2;
      const q = u / r;
      return r * q * q * q * (1 - q / 2);
    };
    let run = along * this.wall;
    for (const [from, to, change] of this.sections) run += change * (ramp(along - from) - ramp(along - to));
    return run + a.lag * this.tau;
  }

  jet(x: number): number {
    const a = this.spec.ripple;
    return this.forward * (1 + a[0] * Math.sin(a[1] * x) + a[2] * Math.sin(a[3] * x));
  }

  flight(x: number): number {
    let t = this.flights.get(x);
    if (t !== undefined) return t;
    t = this.fly(x);
    if (this.flights.size >= 4096) this.flights.clear();
    this.flights.set(x, t);
    return t;
  }

  /** The same, worked out and not kept: for the places a body asks for, no two of them in one lane. */
  fly(x: number): number {
    const f = this.spec.form[0], k = this.hollowK;
    let lo = this.up / GRAVITY, hi = lo + Math.sqrt(lo * lo + 2 * this.height / GRAVITY);
    // One lane's flight is within a hundredth of another's.
    let t = this.usual || hi;
    const v = curlLaunch(this.jet(x), t, this.toe, 0, this.stop, this.tau);
    for (let i = 0; i < 6; i++) {
      const e = Math.exp(-k * v * t), whole = 1 + e * (2 * f + e), left = 2 * e * (1 + f) / whole;
      const gap = (this.up - 0.5 * GRAVITY * t) * t + this.height * (1 - left);
      if (Math.abs(gap) < 1e-10) break;
      if (gap > 0) lo = t; else hi = t;
      const next = t - gap / (this.up - GRAVITY * t + this.height * v * k * left * (1 - e * e) / whole);
      t = next > lo && next < hi ? next : (lo + hi) / 2;
    }
    return t;
  }

  flux(lip: number): number {
    return this.fluxPerMetre * lip;
  }

  volume(p: TubeProfile): number {
    const r = this.spec.round * this.tau;
    if (p.age <= -r || p.age >= this.stop + p.flight + r) return 0;
    return p.poured(this.sheet(p.age - p.flight), this.sheet(p.age));
  }

  // Round only the trough displacement at the four flux changes, and the fluxes with it.
  sheet(age: number): number {
    const r = this.spec.round * this.tau;
    const positive = (v: number) => {
      if (v <= -r || v >= r) return Math.max(0, v);
      const u = (v + r) / (2 * r);
      return 2 * r * u * u * u * (1 - u / 2);
    };
    return this.stop - positive(this.stop - positive(age));
  }
  /** How much of the flux runs, from none to all over the same frames. */
  sheetRate(age: number): number {
    const r = this.spec.round * this.tau;
    return smooth((age + r) / (2 * r)) * smooth((this.stop - age + r) / (2 * r));
  }
}

export class TubeProfile {
  id = 0;
  age = 0;
  crest = 0;
  height = 0;
  front = 0;
  frontRate = 0;
  lip = 0;
  feed = 1;
  foam = 0;
  landing = 0;
  spread = 0;
  closure = 0;
  bore = 0;
  boreCenter = 0;
  speed: number;
  depression = 0;
  /** What lies behind the crest of the water the broken wave has lost, without what its pile has taken of it, m, and how far back, m. */
  shed = 0;
  reach = 0;
  /** Drawn only: the lumps' height, what the smooth ridge has over the ridden one, m, and s since the crest was at the focus. */
  lumps = 0;
  bare = 0;
  rolled = 0;
  f = 0;
  k = 0;
  back = 0;
  mix = 0;
  /** What the face would still have at the end of the wave's own water, for each metre of height: how high and how steep, 1/m; and the area, m, it loses in all by running out before it. */
  private high = 0;
  private steep = 0;
  private lost = 0;
  /** s before the release, of a 1.8 m wave, as its wall has it: at the two ends of the pool, where no lip is thrown, far off for ever. */
  private before = 0;
  private lane = NaN;
  /** Its lane's flight once it has been asked for, else 0. */
  private flown = 0;
  /** So long before the release that nothing of the throw is in it (`TubeRun.quiet`). */
  private early = false;
  /** What the wall's form and its height were last worked out for. */
  private formFrom = NaN;
  private formOld = NaN;
  private formMix = NaN;
  private tall = 0;
  private open = 0;
  private release = 0;
  private launchSpeed = 0;
  beach = 1;
  private releaseZ = 0;
  private releaseLip = 0;
  airborne = 0;

  /** `roams`: it is asked for a new lane at every place, so the flights there aren't kept. */
  constructor(readonly tube: TubeRun, private readonly roams = false) {
    this.speed = tube.speed;
    this.front = tube.toe;
    this.boreCenter = tube.center;
  }

  get flight(): number {
    return this.flown ||= this.roams ? this.tube.fly(this.lane) : this.tube.flight(this.lane);
  }
  /** s since the landing, of a 1.8 m wave. */
  get since(): number {
    return (this.age - this.flight) / this.tube.tau;
  }

  steady: 'approach' | 'flat' | undefined;

  private selectLane(x: number): void {
    const t = this.tube, a = t.spec;
    if (this.lane !== x) {
      this.history = undefined;
      this.lane = x;
      this.release = t.release(x);
      this.open = smooth((x - a.banks[0]) / a.taper[0]) * smooth((a.banks[1] - x) / a.taper[1]);
      this.flown = 0;
    }
  }

  startPulse(x: number, time: number, id: number, origin: number): void {
    this.selectLane(x);
    const t = this.tube, a = t.spec, pass = time - POOL.period * (id + 0.5);
    this.id = id;
    this.crest = origin + a.skew * x + this.speed * pass;
    const age = pass - this.release;
    const spent = this.open === 1 && age > 0 && age > this.flight + a.since[a.since.length - 1] * t.tau;
    if (spent || (this.crest >= -a.beach[0] && (age < 0 || age > t.stop + this.flight + a.round * t.tau))) {
      this.steady = 'flat';
    } else if ((!this.open || age < -a.before[a.before.length - 1] * t.tau) && this.crest <= -a.beach[0] - a.beach[1]) {
      this.steady = 'approach';
    } else {
      this.steady = undefined;
      this.set(x, time, id, t.height, t.toe, origin);
      this.prepareFlow();
      if (!this.changing) this.steady = 'flat';
    }
  }

  set(x: number, time: number, id: number, height: number, _front: number, origin: number): void {
    const t = this.tube, a = t.spec;
    this.selectLane(x);
    this.id = id;
    const pass = time - POOL.period * (id + 0.5);
    this.crest = origin + a.skew * x + this.speed * pass;
    const age = this.age = pass - this.release;
    // Well before the release every clock below stands as it does at any other moment before the landing.
    const early = this.early = age < t.quiet;
    const since = early ? -1 : (age - this.flight) / t.tau;
    const open = this.open;
    const closure = this.closure = early ? 0 : curlClosure(age, t.stop, this.flight);
    const old = open * smooth((since - a.pour) / (a.oldAt - a.pour));
    const w = this.mix = closure * open * (1 - smooth((since - a.oldAt) / a.fade));
    const far = a.before[a.before.length - 1];
    // In a bank taper release can be in the middle of a table interval. Ease
    // the clock to rest there, so its slope cannot jump at age zero, and in
    // the whole lanes alike, or the crest steps where the two meet.
    let before = Math.max(0, Math.min(far, -age / t.tau));
    if (before < a.round) {
      const q = before / a.round;
      before *= q * (3 - q * (3 - q)); // from there on without a jerk either
    }
    const b = this.before = far - open * (far - before);
    if (b !== this.formFrom || old !== this.formOld || w !== this.formMix) {
      this.formFrom = b;
      this.formOld = old;
      this.formMix = w;
      this.tall = t.tall(b);
      const form = t.form(b), half = t.half(b);
      const f = this.f = form + old * (a.oldForm - form);
      const k = this.k = Math.acosh(2 + f) / ((half + old * (a.oldHalf - half)) * t.s);
      const e = Math.exp(-k * t.lead), whole = 1 + e * (2 * f + e), high = (1 - w) * 2 * e * (1 + f) / whole;
      this.high = high + w * t.boreHigh;
      this.steep = high * k * (1 - e * e) / whole + w * t.boreSteep;
      this.lost = high / k + w * t.boreHigh / t.boreK + t.foot * (this.high / 2 + t.foot * this.steep / 12);
      this.back = t.width - 2 * ((1 - w) * (1 + f) * integral(f) / k + w * t.boreArea - this.lost);
    }
    // A section whose lip is thrown only in part, at the two ends, breaks only in part.
    const left = early ? 1 : 1 - open * (1 - t.left(since));
    const tall = height * this.tall;
    this.beach = smooth((-this.crest - a.beach[0]) / a.beach[1]);
    this.height = tall * left * this.beach;
    this.rowsReady = false;
    this.tipSpeed = NaN;
    this.lip = this.height * open;
    this.launchSpeed = t.up * Math.sqrt(this.lip / t.height);
    this.releaseZ = this.crest - this.speed * age;
    this.releaseLip = age < -a.round * t.tau ? 0 : open * (age >= 0 ? tall : height * t.tall(far - open * far));
    this.airborne = early ? 0 : t.volume(this);
    this.foam = this.lip / height * smooth(since / a.foam[0]) * (1 - smooth((since - a.foam[1]) / a.foam[2]));
    this.spread = smooth((since - a.pour) / a.spread);
    this.landing = this.foam || (since >= 0 && this.airborne) ? this.flight * curlLaunch(t.jet(x), this.flight, t.toe, Math.max(0, Math.min(t.stop, age - this.flight)), t.stop, t.tau) : 0;
    this.bore = this.bare = 0;
    this.rolled = pass;
    // Before the landing it says, as less than nothing, how much of the lip will be thrown: the crest feathers by it (`featherAt`).
    this.lumps = since > 0 ? (open ? t.s * open * (this.height / t.height) * lumpsAt(since) : 0) : -t.s * open;
    if (since > 0 && this.spread < 1 && open) {
      const r = a.ripples;
      const ripple = 1 + r[0] * Math.sin(r[1] * x + r[2] * since) + r[3] * Math.sin(r[4] * x + r[5] * since);
      this.bore = a.ridge * this.height * open * swell(since / a.build) * (1 - this.spread) * ripple / (1 + r[0] + r[3]);
      this.bare = this.bore / ripple - this.bore;
    }
    // What the wave loses stays where its crest has passed, and the pile is taken from it. With the time it goes on into the long trough.
    const held = tall * this.beach * t.width / 2, gone = held * (1 - left), passed = smooth(since / a.slow);
    this.depression = (held + this.airborne - passed * gone) / t.trough;
    this.reach = since > 0 ? t.room * -Math.expm1(-this.speed * since * t.tau / t.room) : 0;
    this.shed = since > 0 ? ((1 - passed) * gone - this.bore * t.pile) / this.reach : 0;
  }

  private launchLip(age: number): number {
    const t = this.tube, beach = t.spec.beach;
    const left = 1 - this.open * (1 - t.left((age - this.flight) / t.tau));
    return this.releaseLip * left * smooth((-this.releaseZ - this.speed * age - beach[0]) / beach[1]);
  }

  private launchFlux(age: number): number {
    const t = this.tube;
    return t.flux(this.launchLip(age)) * curlFeed((t.stop - age) / t.tau);
  }

  private history?: Float64Array;
  private static readonly intervals = 120;

  // Fixed sheet stations revisit the same launch history every period.
  private emitted(age: number): number {
    // Well before the release nothing is known of the lip yet: no table is made of that.
    if (!this.releaseLip) return 0;
    const n = TubeProfile.intervals, dt = this.tube.stop / n;
    if (!this.history) {
      const table = this.history = new Float64Array(2 * (n + 1));
      table[1] = dt * this.launchFlux(0);
      for (let i = 1; i <= n; i++) {
        table[2 * i] = table[2 * i - 2] + this.poured((i - 1) * dt, i * dt);
        table[2 * i + 1] = dt * this.launchFlux(i * dt);
      }
    }
    const a = this.history;
    if (age <= 0) return 0;
    if (age >= this.tube.stop) return a[2 * n];
    const x = age / dt, i = Math.min(n - 1, x | 0), u = x - i, k = 2 * i;
    const h = a[k + 2] - a[k];
    return a[k] + u * (a[k + 1] + u * (3 * h - 2 * a[k + 1] - a[k + 3] + u * (a[k + 1] + a[k + 3] - 2 * h)));
  }

  stripVolume(from: number, to: number): number {
    return Math.max(0, this.emitted(to) - this.emitted(from));
  }

  // Integrate the launch flux in m², splitting at the bends in the feed and height curves.
  poured(from: number, to: number): number {
    const t = this.tube, a = t.spec;
    let lo = Math.max(0, from);
    const hi = Math.min(t.stop, to);
    if (lo >= hi || !this.releaseLip) return 0;
    const beach = (-a.beach[0] - a.beach[1] - this.releaseZ) / this.speed;
    if (hi <= this.flight && hi <= beach) {
      if (hi <= t.stop - DRAIN * t.tau) return t.flux(this.releaseLip) * (hi - lo);
      return t.flux(this.releaseLip) * (fedTime(t.stop - lo, t.tau) - fedTime(t.stop - hi, t.tau));
    }
    const drain = t.stop - DRAIN * t.tau;
    let sum = 0;
    while (lo < hi) {
      let end = lo < drain ? Math.min(hi, drain) : hi;
      if (lo < beach) end = Math.min(end, beach);
      const dry = beach + a.beach[1] / this.speed;
      if (lo >= dry) break;
      end = Math.min(end, dry);
      for (const since of a.since) {
        const knot = this.flight + since * t.tau;
        if (knot > lo) { end = Math.min(end, knot); break; }
      }
      const m = (lo + end) / 2, h = (end - lo) / 2;
      if (end <= beach && end <= drain) {
        const d = h / Math.sqrt(3);
        sum += h * (this.launchFlux(m - d) + this.launchFlux(m + d));
        lo = end;
        continue;
      }
      // Five Gauss points integrate the product of three cubics exactly.
      const u = h * 0.5384693101056831, v = h * 0.906179845938664;
      sum += h * (0.5688888888888889 * this.launchFlux(m)
        + 0.4786286704993665 * (this.launchFlux(m - u) + this.launchFlux(m + u))
        + 0.2369268850561891 * (this.launchFlux(m - v) + this.launchFlux(m + v)));
      lo = end;
    }
    return sum;
  }

  private minus?: TubeProfile;
  private plus?: TubeProfile;
  private changing = false;
  private launched = 0;
  private landed = 0;
  private depressionRate = 0;
  private heightRate = 0;
  private simpleWall = false;
  private breadthRate = 0;
  private boreRate = 0;
  private shedRate = 0;
  private reachRate = 0;
  private mixRate = 0;
  private imbalance = 0;
  private static readonly step = 0.00005;

  prepareFlow(): void {
    const t = this.tube, a = t.spec, dt = TubeProfile.step;
    // Follow the cross-lane discharge while holding distance from the crest fixed.
    const dx = -this.speed * a.skew / (1 + a.skew ** 2) * dt;
    const pass = this.age + this.release, time = pass + POOL.period * (this.id + 0.5);
    const origin = this.crest - this.speed * pass - a.skew * this.lane;
    this.changing = false;
    if (!this.height && !this.airborne) return;
    if ((!this.open || this.age < -a.before[a.before.length - 1] * t.tau - dt) &&
        this.crest < -a.beach[0] - a.beach[1] - this.speed * dt) return;
    const minus = this.minus ??= new TubeProfile(t, true), plus = this.plus ??= new TubeProfile(t, true);
    minus.set(this.lane - dx, time - dt, this.id, t.height, this.front, origin);
    plus.set(this.lane + dx, time + dt, this.id, t.height, this.front, origin);
    this.changing = true;
    const scale = 1 / (2 * dt);
    this.depressionRate = (plus.depression - minus.depression) * scale;
    this.heightRate = (plus.height - minus.height) * scale;
    this.boreRate = (plus.bore - minus.bore) * scale;
    this.shedRate = (plus.shed - minus.shed) * scale;
    this.reachRate = (plus.reach - minus.reach) * scale;
    this.mixRate = (plus.height * plus.mix - minus.height * minus.mix) * scale;
    this.simpleWall = minus.f === 1 && plus.f === 1 && !minus.mix && !plus.mix && !this.mix;
    this.breadthRate = (minus.k - plus.k) * scale / this.k;
    this.heightPart = this.heightRate * t.width / 2;
    this.backRate = (plus.back - minus.back) * scale;
    this.backPart = this.height * this.backRate / 2;
    this.lostRate = (plus.height * plus.lost - minus.height * minus.lost) * scale;
    this.wallPart = this.heightRate * this.back / 2;
    this.wallChange = (this.heightRate + this.height * this.breadthRate) / this.k;
    if (this.early) {
      this.launched = this.landed = this.strikes = this.imbalance = 0;
      return;
    }
    const launch = this.age - this.flight;
    const leaves = t.sheetRate(this.age), lands = t.sheetRate(launch);
    this.launched = leaves ? leaves * this.launchFlux(t.sheet(this.age)) : 0;
    this.landed = lands ? lands * this.launchFlux(t.sheet(launch)) : 0;
    this.strikes = lands ? this.flight * curlLaunch(t.jet(this.lane), this.flight, t.toe, Math.max(0, Math.min(t.stop, launch)), t.stop, t.tau) : 0;
    this.imbalance = this.launched - this.landed - (plus.airborne - minus.airborne) * scale;
  }

  gridLevel = 0;
  private strikes = 0;
  private lostRate = 0;
  private backRate = 0;
  private heightPart = 0;
  private backPart = 0;
  private wallPart = 0;
  private wallChange = 0;

  // Integrate the rate of change ahead of d, subtracting what the sheet supplies.
  gridFlow(d: number): number {
    const t = this.tube;
    let y = 0, rate = this.launched && d < t.strip ? this.launched * beyond(d / t.strip) : 0;
    if (d < 0) {
      const r = -d;
      rate += this.heightPart;
      if (r < this.back) {
        const u = r / this.back, v = 1 - u;
        y = this.height * v * v * (1 + 2 * u);
        rate -= v * v * (this.wallPart * v * (1 + u) + this.backPart * (1 + 2 * u + 3 * u * u));
      }
      const q = (r - t.shoulder) / (t.end - t.shoulder);
      y -= this.depression * smooth(r / t.onset) * (1 - smooth(q));
      const trough = climbed(r, t.onset) - climbed(r - t.shoulder, t.end - t.shoulder);
      // The water in the air does not run along the crest as the trough does that gave it. What that leaves is spread evenly behind it.
      rate -= trough * this.depressionRate + this.imbalance * Math.min(1, r / t.end);
      if (this.shed || this.shedRate) {
        const from = r - this.reach, edge = smooth(from / t.shed);
        y += this.shed * (smooth(r / t.shed) - edge);
        rate += this.shedRate * (climbed(r, t.shed) - climbed(from, t.shed)) + this.shed * this.reachRate * edge;
      }
    } else if (this.simpleWall) {
      // For form one, the area ahead is 4 z / k per metre of height.
      const u = Math.exp(-this.k * d), z = u / (1 + u);
      y = 4 * this.height * z * (1 - z);
      rate += 4 * z * (this.wallChange + this.height * this.breadthRate * d * (1 - z));
    } else {
      y = this.height * this.wallAt(d);
      const a = this.minus!, b = this.plus!;
      if (b.f === a.f && b.k === a.k) {
        const h = this.heightRate - this.mixRate;
        if (h) rate += h * ahead(this.f, this.k, d);
      } else if (b.mix < 1 || a.mix < 1) {
        rate += (b.height * (1 - b.mix) * ahead(b.f, b.k, d)
          - a.height * (1 - a.mix) * ahead(a.f, a.k, d)) / (2 * TubeProfile.step);
      }
      if (this.mixRate) rate += this.mixRate * ahead(t.spec.boreForm, t.boreK, d);
    }
    if (d >= 0) {
      const u = 1 + (d - t.lead) / t.foot;
      if (u <= 0) rate -= this.lostRate;
      else {
        const a = this.minus!, b = this.plus!;
        y -= this.height * this.runOut(d);
        rate -= (b.height * b.lostAhead(u) - a.height * a.lostAhead(u)) / (2 * TubeProfile.step);
      }
    }
    if (this.bore || this.boreRate) {
      const q = d - this.boreCenter;
      const width = q < 0 ? t.rise : t.fall;
      rate += this.boreRate * (t.fall / 2 - Math.sign(q) * flank(Math.abs(q), width));
      y += this.bore * (1 - smooth(Math.abs(q) / width));
    }
    this.gridLevel = y;
    return this.landed ? rate - this.landed * beyond((d - this.strikes) / t.strip) : rate;
  }

  extraFlow(d: number): number {
    return this.changing ? this.gridFlow(d) : 0;
  }

  private rowsReady = false;
  private tipHeight = 0;
  private tipSpeed = NaN;
  private earlier?: TubeProfile;
  private later?: TubeProfile;
  rowY = 0;
  rowD = 0;

  nearby(dt: number): TubeProfile {
    const p = dt < 0 ? this.earlier ??= new TubeProfile(this.tube, true) : this.later ??= new TubeProfile(this.tube, true);
    const pass = this.age + this.release;
    const origin = this.crest - this.speed * pass - this.tube.spec.skew * this.lane;
    this.rowsReady = false;
    p.set(this.lane, pass + dt + POOL.period * (this.id + 0.5), this.id, this.tube.height, this.front, origin);
    return p;
  }

  // Keep the launch instant and throw speed fixed, even at the tip and root.
  parcelRise(elapsed: number, forward: number): number {
    const dt = TubeProfile.step;
    if (!this.rowsReady) {
      this.nearby(-dt);
      this.nearby(dt);
      this.rowsReady = true;
    }
    const a = this.earlier!, b = this.later!;
    a.atSpeed(elapsed - dt, forward);
    b.atSpeed(elapsed + dt, forward);
    return (b.rowY - a.rowY) / (2 * dt);
  }

  row(fraction: number, speed: number): void {
    const t = this.tube, age = this.age, flight = this.flight;
    const elapsed = Math.min(Math.max(0, age), flight) * fraction;
    const v = curlLaunch(speed, flight, t.toe, Math.min(t.stop, age - elapsed), t.stop, t.tau);
    this.atSpeed(elapsed, v);
  }

  atSpeed(elapsed: number, v: number): void {
    const flight = this.flight;
    const d = this.rowD = v * elapsed;
    // The parabola keeps its launch tangent and meets the moving floor at touchdown.
    const launch = this.launchSpeed;
    const root = this.height;
    const q = elapsed / flight;
    if (v !== this.tipSpeed) {
      this.tipSpeed = v;
      this.tipHeight = this.level(v * flight);
    }
    const free = root + launch * elapsed * (1 - q) + (this.tipHeight - root) * q * q;
    this.rowY = this.closure ? free + this.closure * (this.level(d) - free) : free;
  }

  private wallAt(d: number): number {
    const y = share(this.f, this.k * d);
    return this.mix ? y + this.mix * (share(this.tube.spec.boreForm, this.tube.boreK * d) - y) : y;
  }

  // What the face gives up over the last metres of the wave's own water, so that level and slope end there at nothing.
  private runOut(d: number): number {
    const t = this.tube, u = 1 + (d - t.lead) / t.foot;
    return u <= 0 ? 0 : u * u * (this.high * (3 - 2 * u) + t.foot * this.steep * (1 - u));
  }
  // The area of that ahead of there, with the end of the face itself past the wave's own water. `u`: 0 to 1 over those metres.
  private lostAhead(u: number): number {
    const n = this.tube.foot, q = n * this.steep, v = Math.min(1, u);
    return this.lost - n * v * v * v * (this.high + q / 3 - v * (this.high / 2 + q / 4));
  }

  /** The share of the crest's height over the water there, without the pile. */
  face(d: number): number {
    return d < 0 ? 1 - smooth(-d / this.back) : d < this.tube.lead ? this.wallAt(d) - this.runOut(d) : 0;
  }

  /** What the surface runs faster than the mean of its column there, in crest speeds; `face`: the share of the height there. */
  over(d: number, face: number): number {
    const t = this.tube, a = t.spec, size = t.height / 2, tau = Math.sqrt(size);
    // Where the wave runs out on the beach this goes with its height; where no lip is thrown nothing strikes it either.
    const still = this.early ? this.beach : this.beach * (1 - this.open * smooth((this.age - this.flight) / (a.mixes * tau)));
    if (!still || d <= -a.after[a.after.length - 1] * size) return 0;
    const before = this.before * t.tau / tau;
    if (d >= 0) return still * between(a.share, face, (j) => t.over[j](before));
    const r = -d / size;
    return still * (t.behind(r) + (t.over[a.share.length - 1](before) - a.behind[0]) * (1 - smooth(r / a.after[1])));
  }

  /** Whether the water lies as if there were no wave: it has not come, has run out on the beach, or is long broken. */
  get still(): boolean {
    return !this.height && !this.airborne && !this.bore && !this.shed && !this.depression;
  }

  level(d: number): number {
    const t = this.tube;
    let y = this.height * this.face(d);
    if (this.bore) y += this.bore * this.ridge(d);
    if (d >= 0) return y;
    y -= this.depression * smooth(-d / t.onset) * (1 - smooth((-d - t.shoulder) / (t.end - t.shoulder)));
    return this.shed ? y + this.shed * (smooth(-d / t.shed) - smooth((-d - this.reach) / t.shed)) : y;
  }

  /** The height that is drawn there, in lane x and z of the sea: the ridden pile with its lumps and without its ripples, and the ridden one itself round the surfer. */
  drawn(d: number, x: number, z: number): number {
    const y = this.level(d);
    if (!(this.lumps > 0) && !this.bare) return y;
    const t = this.tube, near = lumpsNear(x + t.shape[15] - t.shape[12], z - t.shape[13]);
    if (!near) return y;
    return y + near * (this.bare * this.ridge(d) + lumpsOver(x, d, this.since, this.lumps, this.rolled, t.s, t.center, t.rise, t.fall));
  }

  private ridge(d: number): number {
    const t = this.tube, q = d - this.boreCenter;
    return 1 - smooth(Math.abs(q) / (q < 0 ? t.rise : t.fall));
  }

  slope(d: number): number {
    const t = this.tube;
    let m = 0;
    if (d < 0) {
      const r = -d, long = t.end - t.shoulder;
      m = this.height * rate(r / this.back) / this.back + this.depression * (rate(r / t.onset) / t.onset - rate((r - t.shoulder) / long) / long);
      if (this.shed) m -= this.shed * (rate(r / t.shed) - rate((r - this.reach) / t.shed)) / t.shed;
    } else if (d < t.lead) {
      m = (1 - this.mix) * derivative(this.f, this.k, d) + this.mix * derivative(t.spec.boreForm, t.boreK, d);
      const u = 1 + (d - t.lead) / t.foot;
      if (u > 0) m -= u * (6 * this.high * (1 - u) / t.foot + this.steep * (2 - 3 * u));
      m *= this.height;
    }
    if (this.bore) {
      const q = d - this.boreCenter, width = q < 0 ? t.rise : t.fall;
      m -= this.bore * (Math.sign(q) * rate(Math.abs(q) / width) / width);
    }
    return m;
  }

  white(d: number): number {
    if (!this.foam) return 0;
    const t = this.tube, a = t.spec.white;
    const q = d - this.landing;
    const width = q < 0 ? (a[0] + a[1] * this.spread) * t.s : t.center + t.fall - this.landing;
    // Neither ahead of the pile nor behind both of its whites is there any.
    if (q < 0 ? -q >= width && d / t.s + a[2] <= 0 : q >= width) return 0;
    const impact = 1 - smooth(Math.abs(q) / width);
    const broken = this.closure * smooth((d / t.s + a[2]) / a[3]) * (1 - smooth(q / width));
    return this.foam * Math.max(impact, broken);
  }

  /** Integral of squared surface elevation, m³, excluding the impact ridge and what it has borrowed from the water behind the crest. */
  energyIntegral(): number {
    const t = this.tube, w = this.mix, h = this.height, y = this.depression;
    let front = (1 - w) ** 2 * square(this.f, this.k) + w * w * square(t.spec.boreForm, t.boreK);
    // Only the cross term needs quadrature. Integrate over two bore widths with Simpson's rule.
    if (w > 0 && w < 1) {
      const dx = t.spec.boreHalf * t.s / 12;
      let sum = 1;
      for (let i = 1; i <= 24; i++) {
        const d = i * dx;
        sum += (i === 24 ? 1 : i % 2 ? 4 : 2) * share(this.f, this.k * d) * share(t.spec.boreForm, t.boreK * d);
      }
      front += 2 * w * (1 - w) * sum * dx / 3;
    }
    // Between its bends the level behind the crest is a cubic, and four Gauss points give its square exactly.
    const shed = this.shed && this.shed + this.bore * t.pile / this.reach, bends = [0, this.back, t.onset, t.shoulder];
    if (shed) bends.push(t.shed, this.reach, this.reach + t.shed);
    bends.sort((a, b) => a - b);
    let back = 13 / 35 * (t.end - t.shoulder) * y * y;
    for (let i = 1; i < bends.length; i++) {
      const m = (bends[i] + bends[i - 1]) / 2, half = (bends[i] - bends[i - 1]) / 2;
      for (let j = 0; half && j < 4; j++) {
        const r = m + half * GAUSS[j];
        const v = h * (1 - smooth(r / this.back)) - y * smooth(r / t.onset) + shed * (smooth(r / t.shed) - smooth((r - this.reach) / t.shed));
        back += half * GAUSS[j + 4] * v * v;
      }
    }
    return front * h * h + back;
  }
}

/**
 * The pool's floor under the tube's own break: the still depth at (x, z), m, negative on the deck. Its bar lies along the
 * crest's place at each lane's release, oblique to the crest. Lengths and depths grow with the wave. The machine's floor, its
 * ramp (which climbs on until it meets the bar) and the beach are the pool's own. The straight reef of `pool.ts` is not in it.
 */
export function tubeFloor(focus: { x: number; z: number }, height: number): (x: number, z: number) => number {
  const run = new TubeRun(height), { banks, skew, bar, deep } = run.spec;
  const level = POOL_STRAIGHT.platformDepth, edge = poolStraightPlatformZ();
  const climb = (POOL.feedDepth - level) / (edge - poolRampFootZ());
  const reef = curve(bar.map((d) => d * run.s), [level, ...deep.map((d) => d * run.s)]);
  return (x, z) => {
    const lane = Math.min(banks[1], Math.max(banks[0], x - focus.x));
    const behind = z - (focus.z + skew * lane + run.speed * run.release(lane));
    const ramp = Math.min(POOL.feedDepth, level + (edge - z) * climb);
    return Math.min(Math.max(reef(behind), ramp), Math.max(-POOL.deck, -z * POOL.shoreSlope));
  };
}
