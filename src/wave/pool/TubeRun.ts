import { GRAVITY } from '../dispersion';
import { POOL, POOL_STRAIGHT, poolRampFootZ, poolStraightPlatformZ } from '../pool';
import { curlClosure, curlLaunch, fedTime } from './PoolCurtain';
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

export class TubeRun {
  readonly spec = structuredClone(TUBE_RUN);
  readonly s: number;
  readonly tau: number;
  readonly c: number;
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
  private lastX = NaN;
  private lastFlight = 0;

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
    if (this.lastX === x) return this.lastFlight;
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
    this.lastX = x;
    return this.lastFlight = t;
  }

  flux(lip: number): number {
    return this.spec.root * lip * Math.hypot(this.forward, this.up);
  }

  volume(lip: number, age: number, flight: number): number {
    // Smooth only the displacement of the trough near a step in the sheet's flux.
    const r = this.spec.round * this.tau;
    if (age <= -r || age >= this.stop + flight + r || !lip) return 0;
    const positive = (v: number) => v <= -r ? 0 : v >= r ? v : (v + r) ** 2 / (4 * r);
    return this.flux(lip) * (fedTime(positive(this.stop - positive(age - flight)), this.tau) - fedTime(positive(this.stop - positive(age)), this.tau));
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

  constructor(readonly tube: TubeRun) {
    this.speed = tube.speed;
    this.front = tube.toe;
    this.boreCenter = tube.center;
  }

  set(x: number, time: number, id: number, height: number, _front: number, origin: number): void {
    const t = this.tube, a = t.spec;
    if (this.lane !== x) {
      this.lane = x;
      this.release = t.release(x);
      this.open = smooth((x - a.banks[0]) / a.taper[0]) * smooth((a.banks[1] - x) / a.taper[1]);
      this.flight = t.flight(x);
    }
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
    this.height = height * t.tall(b) * left * smooth((-this.crest - a.beach[0]) / a.beach[1]);
    this.lip = this.height * open;
    this.depression = (this.height * t.width / 2 + t.volume(this.lip, age, this.flight)) / (t.end + t.shoulder);
    this.foam = open * smooth(since / a.foam[0]) * (1 - smooth((since - a.foam[1]) / a.foam[2]));
    this.spread = smooth((since - a.pour) / a.spread);
    this.landing = this.foam ? this.flight * curlLaunch(t.jet(x), this.flight, t.toe, Math.max(0, Math.min(t.stop, age - this.flight)), t.stop, t.tau) : 0;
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

  row(fraction: number, speed: number): void {
    const t = this.tube, age = Math.max(0, this.age), flight = this.flight;
    const elapsed = Math.min(age, flight) * fraction;
    const v = curlLaunch(speed, flight, t.toe, Math.min(t.stop, age - elapsed), t.stop, t.tau);
    const d = this.rowD = v * elapsed;
    // The clock is fixed at the first throw. Correct later throws for the
    // different floor at their own landing, preserving the initial tangent.
    const launch = t.up * Math.sqrt(this.lip / t.height);
    const root = this.height - this.depression;
    const miss = this.level(v * flight) - root - (launch - 0.5 * GRAVITY * flight) * flight;
    const free = root + (launch - 0.5 * GRAVITY * elapsed) * elapsed + miss * (elapsed / flight) ** 2;
    this.rowY = free + this.closure * (this.level(d) - free);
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
