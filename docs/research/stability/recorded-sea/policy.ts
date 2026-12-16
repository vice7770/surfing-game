/**
 * The balance's own settings, changed for one rider of a probe (recorded-sea/README.md). Nothing under `src/` changes.
 *
 * A setting is a `Policy`, read by name from the JSON file `POL` and given to a variant with `&pol=<name>`:
 *  - `weights`: the design's weights over today's (the costs, the filter's noises), as `AttachedRiderOptions.balance.weights`
 *    would take them. The rider's controller is built again with them, with every other part of it as it was.
 *  - `deep`: the balance with the board deep on its rail. It is mixed in by the board's roll as the balance believes it: none
 *    of it under `from` degrees, all of it over `to`. The picture, the filter, the forecast and the aim are the main set's.
 *    Two parts: `weights`, a second set of costs, whose gains take the main ones' place; `plus`, what is added to each gain, in
 *    the gain's own units (the ankle's ten in rad, then the twist's ten in N·m, per rad, rad/s or N·m of the state). With
 *    `whole`, the second set's whole design is mixed in (its picture, filter, forecast and aim too), by the roll believed one
 *    tick before: with `weights` {railRows: 'G12'} that is round B's `?fastRail=deep` (deep-turn/README.md, design B).
 *  - `turn`: what is added to each gain while a lean is asked and the board is not yet deep: its share is the lean asked over 10
 *    degrees, at most 1, times what `deep` leaves (with no `deep`, its angles are 12 and 25 degrees).
 *  - `pace`: the lean asked moves `k` times as fast from `after` s after the stick leaves its deadband, until it reaches what
 *    the stick asks (the shape of `?entryPace=late-compress`), while Compress is held.
 *  - `land`: past `above` degrees, and going deeper, the lean asked moves `k` times as fast, while Compress is held. The lean it
 *    ends at is the stick's own.
 *  - `feel`: the water's speed as the hull feels it, the mean over the hull's own wet points, in place of one reading at the board's centre, at the very top of the water.
 *    `hull`: for everything the rider does with it. `balance`: for the policy's own balance alone (with `stance`), its picture, its law and its limits.
 *  - `back`: after the stick is let go the lean asked comes back `back` times as fast, while Compress is held. Not when the stick crosses to the other side.
 *  - `curved`: what the balance's picture leaves out, by the board's roll (curved.ts). It goes on the main set, whose weights it keeps.
 *  - `cap`: the most lean the balance is asked, in degrees; the stick's own ask, its pace and every other reader of it stay as they are.
 *    At 30 degrees and over the rail the picture is read at does not change, which is at its own limit of 12 there.
 *    Pairs, `[[v1, deg1], [v2, deg2], …]`, give it by the speed through the water, m/s: straight between, held outside.
 *  - `capBy`: the same limit by the body's depth, `[[0, 40], [0.195, 45], …]`: straight between, held outside.
 *  - `stance`: `[from, to]`, the body's depth in metres (0 standing, 0.195 Crouch, 0.30 Compress). The rider keeps today's balance up to `from`, has the policy's from `to`, and between them the
 *    two commands are mixed. Both balances run all the time, and both are told the command that was sent.
 *  - `held`: with `stance`, only while Crouch, Compress or Snap is held, or the body is still on its way up from one. In the normal stance the knees give under load and pass
 *    `from` for a moment; without this the policy's balance then comes in for a few steps in the middle of a turn.
 *  - `carve: 'own'`: with `stance`, Snap is ridden by today's balance. The policy's goes out by Snap's own share at once, and comes back over half a second when Snap is let go.
 *  - `fade`: `[v0, v1]`, with `stance`: today's balance under v0 m/s, the policy's from v1, straight between, by the speed through the water averaged over the last quarter second.
 *  - `straight`: `{ speed: [v0, v1], lean: [a0, a1] }`, with `stance`: a surfer who isn't turning gets today's balance at higher speeds than `fade` does: under v0 m/s, and the policy's
 *    from v1. Turning is the larger of the lean asked and the lean expected now, in degrees: not at all under a0, wholly from a1. It comes in at once and goes out over at least a quarter second.
 *    With `rest: [after, over]` a surfer counts as turning from the stand on, and until `after` s without any turning; it then goes out over `over` s.
 *    With `ahead` s the lean he will have then, at the rate expected now, counts as well: a body that only passes upright is still turning. With `stand` s he counts as turning for that long after the stand.
 *  - `tall`: with `stance` and `straight`, standing tall too, in a turn alone. It begins with the lean asked (by `straight.lean`'s two angles), so the stand and a surfer going straight keep today's balance at any speed;
 *    from then on turning is measured, and ends, as `straight` does it. The larger of this share and the stance's own counts. Snap stays today's with `carve`.
 *    `speed: [v0, v1]`: none of it under v0 m/s, all of it from v1. With `keep` the speed counts on the way in alone: what has come in stays until the turn is over, however slow the board gets. `cap`: a limit on the lean asked by the speed, as `cap`'s pairs, standing tall alone: whole up to 0.05 m of depth, gone by 0.19.
 *  - `enter`: with `stance`, rad/s. When the policy's balance comes in with the stick already over, the lean it is asked for starts from the lean the surfer has toward that side and follows at this
 *    rate until it meets the stick's own ask. With the stick at rest nothing changes. The stick's own ask moves at 1.4 rad/s.
 *  - `heard`: with `stance`, m/s². The speed through the water the policy's balance is told, for its picture, its law and its limits, follows the reading at most this fast. The reading is
 *    one point at the very top of the water, and where the foam under the board begins or ends it jumps by up to 3 m/s in a step.
 *  - `cross`: with `stance` and `straight`. The lean the policy's balance is asked for moves at most at `slow` rad/s for a board at the first of the two `speed`s, m/s, or under, and at most at `fast` from the second on, straight between.
 *    The game asks at 1.4 rad/s, and at 2.8 when the stick is thrown across with Compress held (`?reverseDip=sink-pace-compress`).
 *  - `settle`: the time, s, the body takes to rise from the landing crouch to the riding stance (`AttachedRider.ts`'s SETTLE_TIME, 0.8), for every surfer, whatever stance is held.
 *  - `kneeFree`: s. For KNEE_RETURN_TIME after Compress is let go (until it is pressed again) the knees' bend the balance asked for by itself comes back over this time instead of KNEE_RETURN_TIME. What it asks for anew is untouched.
 *    Compress is read as the player holds it (Snap does not count as letting it go), and by steps of a tenth, so that a trigger held still with a shaking finger is neither a press nor a release.
 *  - `ownDrop`: the knees' bend the balance asks for by itself (`HumanBalance.strategies`). `'off'`: none. A number: the legs let the body fall no faster than leaves this share of its
 *    weight on the feet, and what the rise from the landing crouch already takes off at its end counts. The game limits the bend alone, to 6 m/s² ("so the feet stay loaded").
 *  - `hand`: the inside hand, which reaches for the water by itself with Compress held and 10 degrees of lean (`AttachedRider.standingHand`); the player's own hand in the wave is untouched. `'dry'`: it stays out.
 *    `'back'`: it trails 0.3 m toward the tail on both sides; `'down'`: at its own arm's place (the leading arm toward the nose, the rear one toward the tail) and 0.15 m lower; `'level'`: the leading arm's hand 0.075 m lower, so that both hang as far over the water; `'asis'`: nothing changes, for the recorder.
 *    `'even'`: it reaches straight out from the shoulder on both sides, in place of 0.3 m toward the tail on one and toward the nose on the other. `'quiet'`: its push on the body stays and its twist doesn't.
 *    `'trunk'`: its twist turns the upper body, which the arm hangs on, and reaches the board through the legs (`twistBody`); the game gives it straight to the board.
 * Every added gain acts on what the balance already reads, its forecast less its aim: no push comes from outside the balance.
 * An empty policy is today's balance, row for row (checked: README).
 */
import { attachCurved, type Curved, type Seen } from './curved';
import { wettedShare } from '../../../../src/physics/hullForces';
import { KNEE_RETURN_TIME } from '../../../../src/physics/humanBalance';
import { DEFAULT_WEIGHTS, PredictiveController, type DesignWeights } from '../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export interface Policy {
  weights?: Partial<DesignWeights>;
  deep?: { from: number; to: number; weights?: Partial<DesignWeights>; whole?: boolean; plus?: number[][] };
  turn?: { plus: number[][] };
  pace?: { k: number; after: number };
  land?: { above: number; k: number };
  back?: number;
  feel?: 'hull' | 'balance';
  curved?: Curved;
  cap?: number | [number, number][];
  capBy?: [number, number][];
  stance?: [number, number];
  held?: boolean;
  carve?: 'own';
  fade?: [number, number];
  /**
   * The whitewater is about to come under the board, or is there (section 42). From `near` m off (the layer's nearest point, `edgeOf` of pulse.ts) the lean asked is moved toward where the foam's water runs, which is
   * the beach: by `lean` degrees times the share of its run that goes across the board. It comes in over `rise` s, stays until `after` s after the layer has gone, and goes out over `rise`. The stick's own ask is added to, never replaced.
   */
  brace?: { near: number; lean: number; rise: number; after: number;
    /** The brace takes the stick's place instead of being added to it: what a player would do who steers toward the beach as the foam comes. A measurement, no candidate. */
    take?: boolean };
  straight?: { speed: [number, number]; lean: [number, number]; rest?: [number, number]; ahead?: number; stand?: number };
  tall?: boolean | { speed?: [number, number]; keep?: boolean; cap?: [number, number][] };
  enter?: number;
  heard?: number;
  cross?: { speed: [number, number]; slow: number; fast: number };
  settle?: number;
  ownDrop?: 'off' | number;
  kneeFree?: number;
  hand?: 'dry' | 'even' | 'back' | 'down' | 'level' | 'asis' | 'quiet' | 'trunk';
}

const DEG = 180 / Math.PI;
/** The water's mean flow over the hull's wet points, as the hull's last step sampled them, each by its wetted share (`BoardBody.placePressure`); undefined with the hull dry. */
export function hullFlow(board: object): { x: number; z: number } | undefined {
  const b = board as Any; let sum = 0, x = 0, z = 0;
  for (let k = 0; k < b.count; k += 1) {
    const p = b.samples[k];
    if (!p || !p.wet || p.outsideDomain) continue;
    const share = wettedShare(p.surfaceY - b.point[k * 3 + 1] + (b.lifting ? b.wetLift[k] : 0));
    if (!(share > 0)) continue;
    sum += share; x += share * p.flowX; z += share * p.flowZ;
  }
  return sum > 0 ? { x: x / sum, z: z / sum } : undefined;
}
/** 0 below `a`, 1 above `b`, smooth between. */
const ramp = (x: number, a: number, b: number): number => {
  const s = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return s * s * (3 - 2 * s);
};

/** Gives `rider` the policy, before its balance first runs. */
export function attachPolicy(rider: object, policy: Policy): void {
  const rd = rider as Any;
  if (policy.settle !== undefined) {
    const time = policy.settle, begin = rd.beginTransition as (...args: unknown[]) => void;
    rd.beginTransition = function (this: Any, phase: string, duration: number, board?: unknown): void { begin.call(this, phase, phase === 'standing' ? time : duration, board); };
  }
  if (policy.hand !== undefined) {
    const how = policy.hand, reach = rd.standingHand as (...args: unknown[]) => void;
    rd.standingHand = function (this: Any, ...args: unknown[]): void {
      if (this.hand) { reach.apply(this, args); return; }
      const body = this.twistBody;
      if (how === 'dry') return;
      if (how === 'even' || how === 'back') Object.defineProperty(this, 'stanceSign', { configurable: true, get: () => (how === 'even' ? 0 : -this.handSide) });
      if (how === 'down' || (how === 'level' && this.handSide * this.stanceSign > 0)) {
        // `'down'`: the upper body bends about 16° further over, either hand 0.15 m lower at its own arm's place. `'level'`: the leading hand alone, 0.075 m lower, so that
        // it hangs as far over the water as the rear one does. Both still touch rather than plunge.
        const own = rd.partPosition as (...q: unknown[]) => Any;
        this.partPosition = function (...q: unknown[]): Any { delete rd.partPosition; const at = own.apply(rd, q); at.y -= how === 'level' ? 0.075 : 0.15; return at; };
      }
      reach.apply(this, args);
      // For the recorder: how far over the water the hand's own place is, m (0: it touches).
      this.handGap = this.partWorld.y - (args[2] as Any).surfaceAt(this.partWorld.x, this.partWorld.z) - 0.05;
      if (how === 'even' || how === 'back') delete this.stanceSign;
      if (how === 'quiet') this.handYaw = 0;
      if (how === 'trunk' && body.coupled && body.inertia > 0) { body.upper += ((args[0] as number) * this.handYaw) / body.inertia; this.handYaw = 0; }
    };
  }
  if (policy.ownDrop === 'off') {
    const bend = rd.human.strategies as (...args: unknown[]) => void;
    rd.human.strategies = function (this: Any, h: number, hip: number, room: Any): void { bend.call(this, h, hip, { ...room, kneeTravel: 0 }); };
  } else if (policy.ownDrop !== undefined) {
    const share = policy.ownDrop, legs = rd.prepareLeg as (...args: unknown[]) => void;
    let rise = Number.NaN;
    rd.prepareLeg = function (this: Any, h: number, board: unknown, water: unknown): void {
      const rest = this.leg.rest as number, rate = this.restRate as number, now = this.postureRate.y as number;
      const easing = Number.isNaN(rise) ? 0 : Math.max(0, (rise - now) / h);
      rise = now;
      legs.call(this, h, board, water);
      if (!(this.human.knees > 0) || this.compressAsked > 0 || this.crouchAsked > 0 || this.snapping > 0 || !(this.restRate < rate)) return;
      const least = rate - Math.max(0, (1 - share) * (this.legLoad / this.mass) - easing) * h;
      if (this.restRate >= least) return;
      this.restRate = least;
      this.leg.rest = Math.min(0, rest + least * h);
      this.leg.force = this.legLoad - this.legStiffness * (this.leg.extension - this.leg.rest) - this.legDamping * this.leg.rate;
    };
  }
  if (policy.kneeFree !== undefined) {
    const quick = policy.kneeFree, bend = rd.human.strategies as (...args: unknown[]) => void;
    let held = 0, free = 0;
    rd.human.strategies = function (this: Any, h: number, hip: number, room: Any): void {
      const now = rd.compress as number, before = this.knees as number;
      if (now < held - 0.1) { free = KNEE_RETURN_TIME; held = now; } else if (now > held + 0.1) { free = 0; held = now; }
      bend.call(this, h, hip, room);
      if (free <= 0) return;
      free -= h;
      if (this.knees < before) { const asked = before + (this.knees - before) / (1 - Math.exp(-h / KNEE_RETURN_TIME)); this.knees = asked + (before - asked) * Math.exp(-h / quick); }
    };
  }
  let felt: { x: number; z: number } | undefined;
  if (policy.feel) {
    const own = rd.planingStep as (board: Any, water: Any) => void;
    rd.planingStep = function (this: Any, board: Any, water: Any): void {
      const flow = this.freeBody ? hullFlow(board) : undefined;
      felt = flow;
      if (policy.feel === 'balance') { own.call(this, board, water); return; }
      own.call(this, board, flow ? { sampleAt: (x: number, y: number, z: number, out: Any): Any => { const s = water.sampleAt(x, y, z, out); s.flowX = flow.x; s.flowZ = flow.z; return s; } } : water);
    };
  }
  // The deck's attitude as the rider's step finds it, for a balance that feels the board's nose.
  let deck: { x: number; y: number; z: number; w: number } | undefined;
  if (policy.curved?.down?.by === 'deck') {
    const own = rd.planingStep as (board: Any, water: Any) => void;
    rd.planingStep = function (this: Any, board: Any, water: Any): void { deck = board.orientation; own.call(this, board, water); };
  }
  const old = rd.predictor as Any;
  if (!old) throw new Error('pol: this rider has no predictive balance');
  if (old.ticks !== 0) throw new Error('pol: the balance already runs');
  const own = (old.weights ?? DEFAULT_WEIGHTS) as DesignWeights;
  const make = (patch: Partial<DesignWeights> | undefined): Any => {
    const c = new PredictiveController({ ...own, ...patch }, old.turn, old.turnWeights, old.tuning, old.entry, old.turnFirst, old.slipAim, old.calm) as Any;
    c.feltLean = old.feltLean;
    c.keepDesign = old.keepDesign;
    return c;
  };
  if (policy.weights) rd.predictor = make(policy.weights);
  // The water's slope across the board, the angle its normal makes with the vertical across the heading, in the model's sign (its roll is the game's turned over).
  const slopeNow = (): number => { const q = rd.heading, up = rd.waterUp, y = 2 * Math.atan2(q.y, q.w); return -Math.atan2(up.x * Math.cos(y) - up.z * Math.sin(y), up.y); };
  // How far the board points down the face, rad: the water's slope along the heading, or the board's own nose below level.
  const downNow = (): number => {
    const down = policy.curved!.down!;
    if (down.by === 'deck') return deck ? (down.trim ?? 0) - Math.asin(Math.max(-1, Math.min(1, 2 * (deck.y * deck.z - deck.w * deck.x)))) : 0;
    const q = rd.heading, up = rd.waterUp, y = 2 * Math.atan2(q.y, q.w); return Math.atan2(up.x * Math.sin(y) + up.z * Math.cos(y), up.y);
  };
  if (policy.curved) attachCurved(rd.predictor, policy.curved, slopeNow, downNow, () => rd.seen as Seen | undefined);
  // The balance a probe may tell the truth to (`curved.told`), wherever a stance puts it.
  if (policy.curved?.told) rd.learner = rd.predictor;
  if (policy.capBy) {
    const by = policy.capBy, inner = rd.predictor.tick as (...args: unknown[]) => number[];
    rd.predictor.tick = function (this: Any, ...args: unknown[]): number[] {
      const d = args[2] as number; let k = 0;
      while (k < by.length - 1 && d > by[k + 1][0]) k += 1;
      const [d0, a0] = by[k], [d1, a1] = by[Math.min(k + 1, by.length - 1)], most = (a0 + (d1 > d0 ? Math.max(0, Math.min(1, (d - d0) / (d1 - d0))) * (a1 - a0) : 0)) / DEG;
      args[3] = Math.max(-most, Math.min(most, args[3] as number));
      return inner.apply(this, args);
    };
  }
  if (typeof policy.tall === 'object' && policy.tall.cap) {
    const by = policy.tall.cap, inner = rd.predictor.tick as (...args: unknown[]) => number[];
    rd.predictor.tick = function (this: Any, ...args: unknown[]): number[] {
      const v = args[1] as number; let k = 0; while (k < by.length - 2 && v > by[k + 1][0]) k += 1;
      const most = (by[k][1] + Math.max(0, Math.min(1, (v - by[k][0]) / (by[k + 1][0] - by[k][0]))) * (by[k + 1][1] - by[k][1]) + 90 * Math.max(0, Math.min(1, ((args[2] as number) - 0.05) / 0.14))) / DEG;
      args[3] = Math.max(-most, Math.min(most, args[3] as number));
      return inner.apply(this, args);
    };
  }
  if (policy.cap !== undefined) {
    const cap = policy.cap, inner = rd.predictor.tick as (...args: unknown[]) => number[];
    const at = (v: number): number => {
      if (typeof cap === 'number') return cap / DEG;
      let k = 0; while (k < cap.length - 2 && v > cap[k + 1][0]) k += 1;
      return (cap[k][1] + Math.max(0, Math.min(1, (v - cap[k][0]) / (cap[k + 1][0] - cap[k][0]))) * (cap[k + 1][1] - cap[k][1])) / DEG;
    };
    rd.predictor.tick = function (this: Any, ...args: unknown[]): number[] {
      const most = at(args[1] as number);
      args[3] = Math.max(-most, Math.min(most, args[3] as number));
      return inner.apply(this, args);
    };
  }
  if (policy.stance) {
    if (policy.deep || policy.turn) throw new Error('pol: stance goes with weights, curved and cap only');
    const next = rd.predictor as Any, [low, full] = policy.stance;
    if (next === old) throw new Error('pol: stance needs a balance of its own (weights)');
    const ownTick = old.tick as (...args: unknown[]) => number[], nextTick = next.tick as (...args: unknown[]) => number[];
    // The rider goes on reading its own balance, so under `from` every reader finds today's figures.
    rd.predictor = old;
    let on = false, carve = 0, pace = Number.NaN, turning = policy.straight?.rest || policy.straight?.stand ? 1 : 0, still = 0, since = 0;
    let from = Number.NaN, met = false, heard = Number.NaN, round = 0, calm = 0, inside = 0, asked = Number.NaN;
    if (policy.cross && !policy.straight) throw new Error('pol: cross goes with straight');
    if (policy.tall && !policy.straight) throw new Error('pol: tall goes with straight');
    const between = (x: number, [a, b]: readonly [number, number]): number => Math.max(0, Math.min(1, (x - a) / (b - a)));
    old.tick = function (...args: unknown[]): number[] {
      if (policy.brace && rd.braceShare) args[3] = (policy.brace.take ? 1 - (rd.braceShare as number) : 1) * (args[3] as number) + (rd.braceLean as number);
      if ((rd.heldDepth as number) > 0) on = true; else if ((args[2] as number) < low) on = false;
      let w = policy.held && !on ? 0 : ramp(args[2] as number, low, full);
      if (policy.carve === 'own') { carve = Math.max(rd.snapping as number, carve - 1 / 30); w *= 1 - carve; }
      if (policy.fade || policy.straight) { const v = args[1] as number; pace = Number.isNaN(pace) ? v : pace + (v - pace) / 15; }
      if (policy.fade) w *= between(pace, policy.fade);
      if (policy.straight) {
        const lean = (old.predicted[2] as number) ?? 0, then = lean + (policy.straight.ahead ?? 0) * ((old.predicted[3] as number) ?? 0);
        const now = between(Math.max(Math.abs(args[3] as number), Math.abs(lean), Math.abs(then)) * DEG, policy.straight.lean), [after, over] = policy.straight.rest ?? [0, 0.25];
        still = now > 0 ? 0 : still + 1 / 60;
        since += 1 / 60;
        turning = since < (policy.straight.stand ?? 0) ? 1 : still < after ? Math.max(turning, now) : Math.max(turning - 1 / (60 * over), now);
        w *= turning + (1 - turning) * between(pace, policy.straight.speed);
        if (policy.tall) {
          const go = round > 0 ? now : between(Math.abs(args[3] as number) * DEG, policy.straight.lean);
          calm = go > 0 ? 0 : calm + 1 / 60;
          round = calm < after ? Math.max(round, go) : Math.max(round - 1 / (60 * over), go);
          const gate = typeof policy.tall === 'object' ? policy.tall : {}, fast = gate.speed ? between(pace, gate.speed) : 1;
          inside = round === 0 ? 0 : gate.keep ? Math.max(inside, fast) : fast;
          w = Math.max(w, round * (1 - carve) * inside);
        }
      }
      const a = ownTick.apply(old, args).slice();
      if (policy.feel === 'balance' && felt) { const q = rd.heading, y = 2 * Math.atan2(q.y, q.w); args[1] = (args[1] as number) + (rd.waterFlow.x - felt.x) * Math.sin(y) + (rd.waterFlow.z - felt.z) * Math.cos(y); }
      if (policy.enter !== undefined) {
        if (w === 0) { from = Number.NaN; met = false; } else if (!met) {
          const want = args[3] as number, most = policy.enter / 60;
          if (Number.isNaN(from)) from = Math.max(Math.min(0, want), Math.min(Math.max(0, want), (old.predicted[2] as number) ?? 0));
          from += Math.max(-most, Math.min(most, want - from));
          if (Math.abs(want - from) < 1e-6) met = true;
          args[3] = from;
        }
      }
      if (policy.heard !== undefined) {
        const v = args[1] as number, most = policy.heard / 60;
        heard = Number.isNaN(heard) ? v : heard + Math.max(-most, Math.min(most, v - heard));
        args[1] = heard;
      }
      if (policy.cross) {
        const want = args[3] as number, most = (policy.cross.slow + between(pace, policy.cross.speed) * (policy.cross.fast - policy.cross.slow)) / 60;
        asked = Number.isNaN(asked) || w === 0 ? want : asked + Math.max(-most, Math.min(most, want - asked));
        args[3] = asked;
      }
      const b = nextTick.apply(next, args).slice();
      const u = w === 0 ? a : a.map((v, q) => v + w * (b[q] - v));
      for (const c of [old, next]) {
        for (let q = 0; q < 2; q += 1) { c.commands[c.commands.length - 1][q] = u[q]; c.sent[q] = u[q]; }
      }
      if (w > 0) {
        for (let i = 0; i < old.predicted.length; i += 1) old.predicted[i] += w * (next.predicted[i] - old.predicted[i]);
        for (let q = 0; q < 2; q += 1) old.raw[q] += w * (next.raw[q] - old.raw[q]);
      }
      return old.sent as number[];
    };
    return;
  }
  if (!policy.deep && !policy.turn) return;
  const main = rd.predictor as Any;
  const { from, to, weights, whole, plus } = policy.deep ?? { from: 12, to: 25 };
  const aux = weights ? make({ ...policy.weights, ...weights }) : undefined;
  if (whole) {
    const blend = main.blend as (...args: unknown[]) => Any;
    main.blend = function (this: Any, ...args: unknown[]): Any {
      const out = blend.apply(this, args);
      // Only the plain design: the marks' own designs (`turning`, a slot) stay as they are.
      if (args[3] || args[4] !== undefined) return out;
      const s = ramp(Math.abs(this.predicted[0] ?? 0) * DEG, from, to);
      if (s === 0) return out;
      const two = aux.blend(...args);
      const mix = (a: number[][], b: number[][]): void => { a.forEach((row, i) => { for (let j = 0; j < row.length; j += 1) row[j] += s * (b[i][j] - row[j]); }); };
      for (const m of ['phi', 'gamma', 'k', 'phiE', 'gammaE', 'l', 'phiN']) mix(out[m], two[m]);
      (out.pred as number[][][]).forEach((m, i) => mix(m, two.pred[i]));
      return out;
    };
  }
  const gainsOnly = aux !== undefined && !whole;
  if (!gainsOnly && !plus && !policy.turn) return;
  const tick = main.tick as (...args: unknown[]) => number[];
  main.tick = function (this: Any, ...args: unknown[]): number[] {
    this.keepDesign = true;
    const u = tick.apply(this, args);
    const [, speed, depth, bank, , , rail] = args as [unknown, number, number, number, number, unknown, number | undefined];
    const x = this.predicted as number[];
    const s = ramp(Math.abs(x[0]) * DEG, from, to);
    const e = policy.turn ? (1 - s) * Math.min(1, (Math.abs(bank) * DEG) / 10) : 0;
    if (s === 0 && e === 0) return u;
    const deep = gainsOnly && s > 0 ? (aux.blend(speed, depth, rail ?? 0).k as number[][]) : undefined;
    const { k, least, most, twist } = this.kept as { k: number[][]; least: number; most: number; twist: number };
    const ref = this.reference.x as number[];
    for (let q = 0; q < 2; q += 1) {
      let add = 0;
      for (let j = 0; j < k[q].length; j += 1) {
        const g = s * ((deep ? deep[q][j] - k[q][j] : 0) + (plus ? plus[q][j] : 0)) + (e > 0 ? e * policy.turn!.plus[q][j] : 0);
        if (g !== 0) add -= g * (x[j] - ref[j]);
      }
      if (add === 0) continue;
      this.raw[q] += add;
      const sent = q === 0 ? Math.max(least, Math.min(most, this.raw[0])) : Math.max(-twist, Math.min(twist, this.raw[1]));
      // The command the rider takes, and the copy the filter and the forecast read.
      this.sent[q] = sent;
      this.commands[this.commands.length - 1][q] = sent;
    }
    return this.sent as number[];
  };
}

const braces = new WeakMap<object, { share: number; gone: number; run: [number, number] }>();
/**
 * What the surfer expects of the whitewater (`curved.ahead`), from its nearest edge (`edgeOf`) alone. How soon: the distance over how fast it has come nearer in the last 0.1 s. How sure: as often as the recorded rides say
 * it then comes (tools/foamsee.py: 92 % at 0.1 s, 70 % at half a second). How much: the share of its own water's run across the board that the water under the board takes on, from the first touch (`TAKES`, the same rides).
 */
const TAKES: readonly (readonly [number, number])[] = [[-0.04, 0], [0, 0.2], [0.05, 0.31], [0.2, 0.4], [0.5, 0.42]], SURE: readonly (readonly [number, number])[] = [[0, 0.95], [0.15, 0.91], [0.35, 0.84], [0.5, 0.71], [0.7, 0.6], [0.9, 0.5]];
const onLine = (at: readonly (readonly [number, number])[], x: number): number => {
  if (x <= at[0][0]) return at[0][1];
  for (let i = 1; i < at.length; i += 1) if (x <= at[i][0]) return at[i - 1][1] + ((x - at[i - 1][0]) / (at[i][0] - at[i - 1][0])) * (at[i][1] - at[i - 1][1]);
  return at[at.length - 1][1];
};
const eyes = new WeakMap<object, { d: number[]; under: number; flow: [number, number]; run: [number, number] }>();
/**
 * The same, by the size of the foam. The part of its water's run the hull takes goes with how much of the hull is in it: 17 × (thickness × development)^1.5, thickness in metres, as the lean's miss on 59 recorded first touches
 * has it (`foampush.ts`: those that end the ride 0.03, 0.07, 0.13, 0.18 and 0.39 at 0, 0.1, 0.2, 0.3 and 0.5 s, the others 0.01 to 0.08). The foam is taken to come on as it is, at the pace its edge has come nearer, along the line
 * to its nearest point.
 */
const rays = new WeakMap<object, { d: number[]; bearing: number; pace: number; flow: [number, number]; had: number; gone: number }>();
function seeRay(rd: Any, edge: readonly number[], flow: readonly [number, number], yaw: number, speed: number, step: number, ray: (bearing: number) => number[][]): void {
  let b = rays.get(rd);
  if (!b) { b = { d: [], bearing: 0, pace: 0, flow: [flow[0], flow[1]], had: 0, gone: 9 }; rays.set(rd, b); }
  b.d.push(edge[0]); if (b.d.length > 7) b.d.shift();
  const under = edge[0] === 0, near = edge[0] > 0 && edge[0] <= 5, v = Math.max(4, speed);
  if (near) { b.bearing = yaw + edge[1] / DEG; b.pace = b.d.length === 7 && b.d[0] <= 5 && b.d[0] > 0 ? (b.d[0] - edge[0]) / (6 * step) : 0; }
  b.gone = under ? 0 : b.gone + step;
  if (!under && b.gone > 0.1) b.flow = [b.flow[0] + 0.2 * (flow[0] - b.flow[0]), b.flow[1] + 0.2 * (flow[1] - b.flow[1])];
  if (!(under || near) || b.pace < 0.5) {
    const was = b.had; b.had = 0; rd.seen = was !== 0 ? { came: -was / v, to: [] } satisfies Seen : undefined; return;
  }
  const line = ray(b.bearing), side = (x: number, z: number): number => (x - b!.flow[0]) * Math.cos(yaw) - (z - b!.flow[1]) * Math.sin(yaw);
  const taken = (r: number): number => {
    const q = Math.min(line.length - 1.001, r / 0.25), i = Math.floor(q), m = [0, 1, 2, 3].map((k) => line[i][k] + (q - i) * (line[i + 1][k] - line[i][k]));
    return m[0] > 0 ? Math.min(1, 17 * Math.pow(m[0] * m[1], 1.5)) * side(m[2], m[3]) : 0;
  };
  const now = under ? taken(0) : 0, soon = under ? 0 : edge[0] / b.pace, sure = under ? 1 : soon > 0.9 ? 0 : onLine(SURE, soon), most = Math.min(48, Math.floor((line.length - 2) * 0.25 / b.pace / step));
  const to: number[] = []; let last = now;
  for (let j = 1; j <= most; j += 1) { const u = taken(b.pace * j * step); to.push((sure * (u - last)) / v); last = u; }
  rd.seen = { came: (now - b.had) / v, to } satisfies Seen; b.had = now;
}
export function seePolicy(rider: object, { curved }: Policy, edge: readonly number[], flow: readonly [number, number], yaw: number, speed: number, step: number, ray?: (bearing: number) => number[][]): void {
  if (!curved?.ahead) return;
  if (curved.ahead.ray) { seeRay(rider, edge, flow, yaw, speed, step, ray!); return; }
  const rd = rider as Any;
  let b = eyes.get(rider);
  if (!b) { b = { d: [], under: -1, flow: [flow[0], flow[1]], run: [0, 0] }; eyes.set(rider, b); }
  b.d.push(edge[0]); if (b.d.length > 7) b.d.shift();
  if (edge[0] <= 5) b.run = [edge[3], edge[4]];
  const v = Math.max(4, speed), across = (): number => ((b.run[0] - b.flow[0]) * Math.cos(yaw) - (b.run[1] - b.flow[1]) * Math.sin(yaw)) / v;
  if (edge[0] === 0) {
    const was = b.under; b.under = was < 0 ? 0 : was + step;
    const t = b.under, a = across();
    rd.seen = { came: a * (onLine(TAKES, t) - onLine(TAKES, t - step)), to: Array.from({ length: 36 }, (_, j) => a * (onLine(TAKES, t + (j + 1) * step) - onLine(TAKES, t + j * step))) } satisfies Seen;
    return;
  }
  b.under = -1; b.flow = [b.flow[0] + 0.2 * (flow[0] - b.flow[0]), b.flow[1] + 0.2 * (flow[1] - b.flow[1])];
  const pace = b.d.length === 7 && b.d[0] <= 5 ? (b.d[0] - edge[0]) / 0.1 : 0, soon = pace > 0.5 ? edge[0] / pace : 9;
  if (soon > 0.9) { rd.seen = undefined; return; }
  const a = across() * onLine(SURE, soon);
  rd.seen = { came: 0, to: Array.from({ length: Math.ceil((soon + 0.5) / step) }, (_, j) => a * (onLine(TAKES, (j + 1) * step - soon) - onLine(TAKES, j * step - soon))) } satisfies Seen;
}
/** The brace's lean for the next tick (`Policy.brace`), in the balance's own sign: `edge` is `edgeOf`'s reading, `yaw` the board's heading (0 straight in), rad. */
export function bracePolicy(rider: object, { brace }: Policy, edge: readonly number[], yaw: number, step: number): void {
  if (!brace) return;
  let b = braces.get(rider);
  if (!b) { b = { share: 0, gone: 9, run: [0, 1] }; braces.set(rider, b); }
  if (edge[0] <= brace.near) { b.gone = 0; b.run = [edge[3], edge[4]]; } else b.gone += step;
  b.share = Math.max(0, Math.min(1, b.share + (b.gone < brace.after ? 1 : -1) * step / brace.rise));
  const size = Math.hypot(b.run[0], b.run[1]) || 1, across = (b.run[0] * Math.cos(yaw) - b.run[1] * Math.sin(yaw)) / size;
  (rider as Any).braceShare = b.share;
  (rider as Any).braceLean = -(b.share * across * brace.lean) / DEG;
}

interface Clock { base: number; side: number; since: number; on: boolean }
const clocks = new WeakMap<object, Clock>();
/** The lean's pace, set on each step before the rider's: `steer` the stick sent, `deep` whether Compress is held. */
export function pacePolicy(rider: object, { pace = { k: 1, after: 0 }, land, back }: Policy, steer: number, deep: boolean, step: number): void {
  const rd = rider as Any;
  let c = clocks.get(rider);
  if (!c) { c = { base: rd.leanPace as number, side: 0, since: 0, on: false }; clocks.set(rider, c); }
  const side = Math.abs(steer) > 0.05 ? Math.sign(steer) : 0;
  if (side !== c.side) { c.side = side; c.since = 0; c.on = side !== 0; } else c.since += step;
  if (c.on && c.since >= pace.after && Math.abs((rd.leanProbe?.want ?? 0)) > 0) {
    const own = Math.max(-rd.leanProbe.cap, Math.min(rd.leanProbe.cap, rd.leanProbe.want));
    if (c.since > pace.after + step && Math.abs(own - rd.leanAsked) < 1e-3) c.on = false;
  }
  let k = c.on && deep && c.since >= pace.after - 1e-9 ? pace.k : 1;
  if (land && deep && Math.abs(rd.leanAsked) * DEG > land.above && rd.leanAsked * (rd.leanProbe?.want ?? 0) > 0) k *= land.k;
  if (back !== undefined && deep && side === 0) k *= back;
  rd.leanPace = c.base * k;
}
