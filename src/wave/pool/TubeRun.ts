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
  lag: 4.7, // s from passage to release at the focus, trial
  angle: 71, // degrees, the slowest break of the ridden trials
  sections: [] as [number, number, number][], // pool m from/to, degrees, a faster break
  ramp: 8, // pool m, eased changes of peel angle
  banks: [-123, 29], // pool m, existing machine limits
  taper: [18, 14], // pool m, existing end fades
  beach: [25, 20], // m offshore and transition length, its last lanes nearer the shore
  before: [0, 0.775, 1.55, 2.32, 3.87, 5.81, 9.68], // s before release, trial stations
  form: [-0.9, -0.3, 0.25, 1, 1, 1, 1], // dimensionless F, trial wall
  half: [0.85, 1.43, 1.95, 2.60, 3.08, 3.10, 3.36], // m to half height, trial wall
  tall: [1, 0.978, 0.95, 0.922, 0.922, 0.922, 0.922], // share of H, trial wall
  width: 24, // m, trial pulse of equal area
  shoulder: 21, // m, flat part of trial trough each side
  end: 27, // m, trial trough limit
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
  returnCenter: -9, // m, broad return on the back
  returnRadius: 7, // m, broad return radius
  ripples: [0.11, 4.7, -6, 0.08, 7.5, 5], // shares, rad/m and rad/s, existing pile
  since: [0, 0.3, 0.5, 0.8, 1.2, 2, 3, 5, 8, 16], // s after the landing, advice-pile.md, 2
  left: [1, 0.97, 0.94, 0.90, 0.85, 0.79, 0.75, 0.67, 0.57, 0], // share of H in the broken water
  bar: [-60, -28, 0, 18, 35], // m shoreward of the release, advice-pile.md, 5
  deep: [3.3, 1.6, 1.6, 2.5], // m of still water there, behind the pool's own level floor
  foam: [0.2, 1, 6], // s to white, start and duration of fade, existing white
  white: [2, 7, 1.6, 2.2], // m behind landing, spread and crest blend, existing white
};

const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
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
  return (b: number) => {
    if (b <= x[0]) return y[0];
    let i = 0;
    while (i < d.length && b >= x[i + 1]) i++;
    if (i === d.length) return y[i];
    const h = x[i + 1] - x[i], t = (b - x[i]) / h;
    return y[i] + h * t * (m[i] + t * (3 * d[i] - 2 * m[i] - m[i + 1] + t * (m[i] + m[i + 1] - 2 * d[i])));
  };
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
  readonly speed: number;
  readonly width: number;
  readonly end: number;
  readonly shoulder: number;
  readonly stop: number;
  readonly toe: number;
  readonly forward: number;
  readonly up: number;
  readonly boreK: number;
  readonly boreArea: number;
  readonly center: number;
  readonly rise: number;
  readonly fall: number;
  readonly radius: number;
  readonly middle: number;
  readonly returned: number;
  readonly shape: Float32Array;
  readonly form: (b: number) => number;
  readonly half: (b: number) => number;
  readonly tall: (b: number) => number;
  /** The share of its height a broken section has left, by seconds since its landing. */
  readonly left: (since: number) => number;
  private readonly wall: number;
  private readonly sections: number[][];
  private readonly hollowK: number;
  private readonly flights = new Map<number, number>();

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
    this.left = curve(a.since, a.left);
    this.hollowK = Math.acosh(2 + a.form[0]) / (a.half[0] * this.s);
    this.width = a.width * this.s;
    this.end = a.end * this.s;
    this.shoulder = a.shoulder * this.s;
    this.stop = a.pour * this.tau;
    this.toe = a.toe * this.s;
    this.forward = a.throw * this.tau;
    this.up = a.rise * Math.sqrt(GRAVITY * height);
    this.fluxPerMetre = a.root * Math.hypot(this.forward, this.up);
    this.boreK = Math.acosh(2 + a.boreForm) / (a.boreHalf * this.s);
    this.boreArea = (1 + a.boreForm) * integral(a.boreForm) / this.boreK;
    this.rise = a.flank[0] * this.s;
    this.fall = a.flank[1] * this.s;
    this.radius = a.returnRadius * this.s;
    this.middle = a.returnCenter * this.s;
    this.returned = (this.rise + this.fall) / (2 * this.radius);
    this.center = this.forward * this.flight(0) + this.rise;
    // Four vec4s per sea; the last is the surfer's place, round whom the drawn pile is the ridden one, this wave's scale and its focus.
    // The three vec4s per lane are shared by the light and live foam.
    this.shape = new Float32Array([a.boreForm, this.boreK, this.shoulder, this.end,
      this.center, this.rise, this.fall, this.returned, this.middle, this.radius, this.speed, a.skew,
      NOBODY, NOBODY, this.s, 0]);
  }

  release(x: number): number {
    const a = this.spec, r = a.ramp, along = -Math.max(a.banks[0], x);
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
    const known = this.flights.get(x);
    if (known !== undefined) return known;
    const f = this.spec.form[0], k = this.hollowK;
    let lo = this.up / GRAVITY, hi = lo + Math.sqrt(lo * lo + 2 * this.height / GRAVITY);
    let t = hi;
    const v = curlLaunch(this.jet(x), t, this.toe, 0, this.stop, this.tau);
    for (let i = 0; i < 6; i++) {
      const d = v * t;
      const gap = (this.up - 0.5 * GRAVITY * t) * t + this.height * (1 - share(f, k * d));
      if (Math.abs(gap) < 1e-10) break;
      if (gap > 0) lo = t; else hi = t;
      const next = t - gap / (this.up - GRAVITY * t - this.height * v * derivative(f, k, d));
      t = next > lo && next < hi ? next : (lo + hi) / 2;
    }
    if (this.flights.size >= 4096) this.flights.clear();
    this.flights.set(x, t);
    return t;
  }

  flux(lip: number): number {
    return this.fluxPerMetre * lip;
  }

  volume(p: TubeProfile): number {
    const r = this.spec.round * this.tau;
    if (p.age <= -r || p.age >= this.stop + p.flight + r) return 0;
    // Round only the trough displacement at the four flux changes.
    const positive = (v: number) => v <= -r ? 0 : v >= r ? v : (v + r) ** 2 / (4 * r);
    const bound = (age: number) => this.stop - positive(this.stop - positive(age));
    return p.poured(bound(p.age - p.flight), bound(p.age));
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
  /** Drawn only: s since the landing (of a 1.8 m wave), the lumps' height, what the smooth ridge has over the ridden one, m, and s since the crest was at the focus. */
  since = 0;
  lumps = 0;
  bare = 0;
  rolled = 0;
  f = 0;
  k = 0;
  back = 0;
  mix = 0;
  flight = 0;
  private lane = NaN;
  private open = 0;
  private release = 0;
  private launchSpeed = 0;
  beach = 1;
  private releaseZ = 0;
  private releaseLip = 0;
  airborne = 0;

  constructor(readonly tube: TubeRun) {
    this.speed = tube.speed;
    this.front = tube.toe;
    this.boreCenter = tube.center;
  }

  steady: 'approach' | 'flat' | undefined;

  private selectLane(x: number): void {
    const t = this.tube, a = t.spec;
    if (this.lane !== x) {
      this.history = undefined;
      this.lane = x;
      this.release = t.release(x);
      this.open = smooth((x - a.banks[0]) / a.taper[0]) * smooth((a.banks[1] - x) / a.taper[1]);
      this.flight = t.flight(x);
    }
  }

  startPulse(x: number, time: number, id: number, origin: number): void {
    this.selectLane(x);
    const t = this.tube, a = t.spec, pass = time - POOL.period * (id + 0.5);
    this.id = id;
    this.crest = origin + a.skew * x + this.speed * pass;
    const age = pass - this.release;
    const spent = this.open === 1 && age > this.flight + a.since[a.since.length - 1] * t.tau;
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
    const since = (age - this.flight) / t.tau;
    const open = this.open;
    const closure = this.closure = curlClosure(age, t.stop, this.flight);
    const old = open * smooth((since - a.pour) / (a.oldAt - a.pour));
    const w = this.mix = closure * open * (1 - smooth((since - a.oldAt) / a.fade));
    const far = a.before[a.before.length - 1];
    // In a bank taper release can be in the middle of a table interval. Ease
    // the clock to rest there too, so its slope cannot jump at age zero.
    let before = Math.max(0, Math.min(far, -age / t.tau));
    if (open < 1 && before < a.round) {
      const q = before / a.round;
      before *= q * (2 - q);
    }
    const b = far - open * (far - before);
    const form = t.form(b), half = t.half(b);
    const f = this.f = form + old * (a.oldForm - form);
    const k = this.k = Math.acosh(2 + f) / ((half + old * (a.oldHalf - half)) * t.s);
    this.back = t.width - 2 * ((1 - w) * (1 + f) * integral(f) / k + w * t.boreArea);
    // A section whose lip is thrown only in part, at the two ends, breaks only in part.
    const left = 1 - open * (1 - t.left(since));
    const tall = height * t.tall(b);
    this.beach = smooth((-this.crest - a.beach[0]) / a.beach[1]);
    this.height = tall * left * this.beach;
    this.rowsReady = false;
    this.tipSpeed = NaN;
    this.lip = this.height * open;
    this.launchSpeed = t.up * Math.sqrt(this.lip / t.height);
    this.releaseZ = this.crest - this.speed * age;
    this.releaseLip = age < -a.round * t.tau ? 0 : open * (age >= 0 ? tall : height * t.tall(far - open * far));
    this.airborne = t.volume(this);
    this.depression = (this.height * t.width / 2 + this.airborne) / (t.end + t.shoulder);
    this.foam = this.lip / height * smooth(since / a.foam[0]) * (1 - smooth((since - a.foam[1]) / a.foam[2]));
    this.spread = smooth((since - a.pour) / a.spread);
    this.landing = this.foam || (since >= 0 && this.airborne) ? this.flight * curlLaunch(t.jet(x), this.flight, t.toe, Math.max(0, Math.min(t.stop, age - this.flight)), t.stop, t.tau) : 0;
    this.bore = this.bare = 0;
    this.since = since;
    this.rolled = pass;
    // Before the landing it says, as less than nothing, how much of the lip will be thrown: the crest feathers by it (`featherAt`).
    this.lumps = since > 0 ? (open ? t.s * open * (this.height / t.height) * lumpsAt(since) : 0) : -t.s * open;
    if (since > 0 && this.spread < 1 && open) {
      const r = a.ripples;
      const ripple = 1 + r[0] * Math.sin(r[1] * x + r[2] * since) + r[3] * Math.sin(r[4] * x + r[5] * since);
      this.bore = a.ridge * this.height * open * smooth(since / a.build) * (1 - this.spread) * ripple / (1 + r[0] + r[3]);
      this.bare = this.bore / ripple - this.bore;
    }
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
    const minus = this.minus ??= new TubeProfile(t), plus = this.plus ??= new TubeProfile(t);
    minus.set(this.lane - dx, time - dt, this.id, t.height, this.front, origin);
    plus.set(this.lane + dx, time + dt, this.id, t.height, this.front, origin);
    this.changing = true;
    const scale = 1 / (2 * dt);
    this.depressionRate = (plus.depression - minus.depression) * scale;
    this.heightRate = (plus.height - minus.height) * scale;
    this.boreRate = (plus.bore - minus.bore) * scale;
    this.mixRate = (plus.height * plus.mix - minus.height * minus.mix) * scale;
    this.simpleWall = minus.f === 1 && plus.f === 1 && !minus.mix && !plus.mix && !this.mix;
    this.breadthRate = (minus.k - plus.k) * scale / this.k;
    this.troughArea = (t.end + t.shoulder) / 2;
    this.heightPart = this.heightRate * t.width / 2;
    this.backPart = this.height * (plus.back - minus.back) * scale / 2;
    this.wallPart = this.heightRate * this.back / 2;
    this.wallChange = (this.heightRate + this.height * this.breadthRate) / this.k;
    const launch = this.age - this.flight;
    this.launched = this.age >= 0 && this.age < t.stop ? this.launchFlux(this.age) : 0;
    this.landed = launch >= 0 && launch < t.stop ? this.launchFlux(launch) : 0;
    this.imbalance = this.launched - this.landed - (plus.airborne - minus.airborne) * scale;
  }

  gridLevel = 0;
  private troughArea = 0;
  private heightPart = 0;
  private backPart = 0;
  private wallPart = 0;
  private wallChange = 0;

  // Integrate the rate of change ahead of d, subtracting what the sheet supplies.
  gridFlow(d: number): number {
    const t = this.tube, r = Math.abs(d);
    let trough = this.troughArea - d;
    let down = this.depression;
    if (r > t.shoulder) {
      const width = t.end - t.shoulder;
      const q = Math.min(1, (r - t.shoulder) / width), v = 1 - q;
      down *= v * v * (1 + 2 * q);
      const tail = width * v * v * v * (1 + q) / 2;
      trough = d < 0 ? t.end + t.shoulder - tail : tail;
    }
    let y = -down, rate = -this.depressionRate * trough;
    if (d < 0) {
      rate += this.heightPart;
      if (r < this.back) {
        const u = r / this.back, v = 1 - u;
        y += this.height * v * v * (1 + 2 * u);
        rate -= v * v * (this.wallPart * v * (1 + u) + this.backPart * (1 + 2 * u + 3 * u * u));
      }
      if (this.imbalance) rate -= this.imbalance * smooth(r / t.end);
      rate += this.launched;
    } else if (this.simpleWall) {
      // For form one, the area ahead is 4 z / k per metre of height.
      const u = Math.exp(-this.k * d), z = u / (1 + u);
      y += 4 * this.height * z * (1 - z);
      rate += 4 * z * (this.wallChange + this.height * this.breadthRate * d * (1 - z));
    } else {
      y += this.height * this.face(d);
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
    if (this.bore || this.boreRate) {
      const q = d - this.boreCenter, back = d - t.middle;
      const width = q < 0 ? t.rise : t.fall;
      const ridge = t.fall / 2 - Math.sign(q) * flank(Math.abs(q), width);
      const returned = t.radius / 2 - Math.sign(back) * flank(Math.abs(back), t.radius);
      rate += this.boreRate * (ridge - t.returned * returned);
      y += this.bore * (1 - smooth(Math.abs(q) / width) - t.returned * (1 - smooth(Math.abs(back) / t.radius)));
    }
    this.gridLevel = y;
    return rate - (d < this.landing ? this.landed : 0);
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
    const p = dt < 0 ? this.earlier ??= new TubeProfile(this.tube) : this.later ??= new TubeProfile(this.tube);
    const pass = this.age + this.release;
    const origin = this.crest - this.speed * pass - this.tube.spec.skew * this.lane;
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
    const root = this.height - this.depression;
    const q = elapsed / flight;
    if (v !== this.tipSpeed) {
      this.tipSpeed = v;
      this.tipHeight = this.level(v * flight);
    }
    const free = root + launch * elapsed * (1 - q) + (this.tipHeight - root) * q * q;
    this.rowY = this.closure ? free + this.closure * (this.level(d) - free) : free;
  }

  face(d: number): number {
    const y = share(this.f, this.k * d);
    return this.mix ? y + this.mix * (share(this.tube.spec.boreForm, this.tube.boreK * d) - y) : y;
  }

  level(d: number): number {
    const t = this.tube;
    let y = this.height * (d < 0 ? 1 - smooth(-d / this.back) : this.face(d));
    if (this.bore) {
      const q = d - this.boreCenter;
      y += this.bore * (1 - smooth(Math.abs(q) / (q < 0 ? t.rise : t.fall))
        - t.returned * (1 - smooth(Math.abs(d - t.middle) / t.radius)));
    }
    return y - this.drawdown(Math.abs(d));
  }

  /** The height that is drawn there, in lane x and z of the sea: the ridden pile with its lumps and without its ripples, and the ridden one itself round the surfer. */
  drawn(d: number, x: number, z: number): number {
    const y = this.level(d);
    if (!this.lumps && !this.bare) return y;
    const t = this.tube, near = lumpsNear(x + t.shape[15] - t.shape[12], z - t.shape[13]);
    if (!near) return y;
    return y + near * (this.bare * this.ridge(d) + lumpsOver(x, d, this.since, this.lumps, this.rolled, t.s, t.center, t.rise, t.fall));
  }

  private ridge(d: number): number {
    const t = this.tube, q = d - this.boreCenter;
    return 1 - smooth(Math.abs(q) / (q < 0 ? t.rise : t.fall)) - t.returned * (1 - smooth(Math.abs(d - t.middle) / t.radius));
  }

  drawdown(r: number): number {
    const t = this.tube;
    return this.depression * (1 - smooth((r - t.shoulder) / (t.end - t.shoulder)));
  }

  slope(d: number): number {
    const t = this.tube;
    let m = d < 0 ? rate(-d / this.back) / this.back :
      (1 - this.mix) * derivative(this.f, this.k, d) + this.mix * derivative(t.spec.boreForm, t.boreK, d);
    m = m * this.height + this.depression * Math.sign(d) * rate((Math.abs(d) - t.shoulder) / (t.end - t.shoulder)) / (t.end - t.shoulder);
    if (this.bore) {
      const q = d - this.boreCenter, width = q < 0 ? t.rise : t.fall;
      m += this.bore * (t.returned * Math.sign(d - t.middle) * rate(Math.abs(d - t.middle) / t.radius) / t.radius
        - Math.sign(q) * rate(Math.abs(q) / width) / width);
    }
    return m;
  }

  white(d: number): number {
    if (!this.foam) return 0;
    const t = this.tube, a = t.spec.white;
    const q = d - this.landing;
    const width = q < 0 ? (a[0] + a[1] * this.spread) * t.s : t.center + t.fall - this.landing;
    const impact = 1 - smooth(Math.abs(q) / width);
    const broken = this.closure * smooth((d / t.s + a[2]) / a[3]) * (1 - smooth(q / width));
    return this.foam * Math.max(impact, broken);
  }

  /** Integral of squared surface elevation, m³, excluding the borrowed impact ridge. */
  energyIntegral(): number {
    const t = this.tube, w = this.mix, h = this.height, y = this.depression;
    const step = 13 / 35;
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
    return (front + step * this.back) * h * h - t.width * h * y + 2 * (t.shoulder + step * (t.end - t.shoulder)) * y * y;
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
