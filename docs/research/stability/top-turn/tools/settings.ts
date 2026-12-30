import './sight';
/** Found movements by name, the parts' numbers one every `every` s from the surfer's set-down on (`stripride.ts` fills it from its SPEC). */
export const bodies: Record<string, Any> = {};
/** `look(x, z, s)`: the water's normal there in `s` seconds, for the setting `push`; the bench sets it. */
export const world: { look?: (x: number, z: number, s: number) => { x: number; y: number; z: number } } = {};
/**
 * What a plan changes on one surfer alone, to see which limit is reached first (never in the game's code).
 * `script`: with `sees`, the lean asked from a list of [s after the full stick, deg into the turn], straight lines between them, in place of the look: what the body does when it is told in time.
 * `sees`: `WALL_AHEAD` of `?turnWall=ahead`, one by one, its angles in deg.
 * `today`: the turning rule off; `quick`: quick hands; `noFall`: the capture point's fall test never ends the ride (the body still falls over, the posture's test still counts);
 * `pace`: the asked lean goes over so many times as fast; `reads`: the bench's readings of a body on a steep board (`AttachedRiderOptions`): any of 'swing', 'body', 'roll', 'ankle'.
 * `snapDepth`: how deep Snap folds the legs, of 0.3 m (1 as it ships, 0 leaves them to the player); `press`: the weight Snap puts on the tail, of half the stance (0.7 as it ships); `roll`: the quick way over
 * (`comeUp: 'across'`) also while Snap is held. The last two only in a bench built with `snapbench.py`.
 * `its`: `SNAP_MOVE` of `?snapMove=rhythm`, one by one, its angles in deg.
 * `foldAfter`: with `snapMove`, the legs stay long for so many s after the throw and fold only then.
 * `foldAt`: with `snapMove`, the legs stay long from the throw on until the body leans so far to the new side, deg (- the old one), and fold only then.
 * `quickOver`: with `snapMove`, the quick way over acts from the throw on however little the surfer leans to the old side then, until the body leans so far to the new side, deg (as it ships: only from 20 on the old side, until 12 on the new one).
 * `pushAt`: with `snapMove`, the legs stay folded on the climb (so deep, a share of Low's) and push for so many s from the throw on, then fold: [share, s].
 * `lightOver`: with `snapMove`, [from, to, share, depth]: once the turn is thrown the legs give or push, no faster than the game's own, so that the feet carry that share of the body's weight as long as the body leans between the two, deg, + to the new side; no deeper than `depth`, m (0.45).
 * `slide`: with `snapMove`, [share, from, for]: once the turn is thrown and the body leans so far to the new side, deg (- the old side), the fins hold only that share of what they do, for so many s: what a tail that slides would bring
 * `spin`: with `snapMove`, [from, N m, for]: once the turn is thrown and the body leans so far to the new side, deg, the hips turn the board round by so much for so many s in place of the balance's own twist, never more than the hips and the feet's grip give.
 * `whirl`: with `snapMove`, { load, near, most, free, coast }: the hips' spin given while the feet still press: from the moment, the turn thrown, the body no more than `near` deg to the old side of upright and the feet's load falling through
 * `load` body weights, for `most` s at the longest, as much as the hips and the feet's grip give (`free`: so many times the hips' strength, up to what the grip holds: load times weight times 0.31 m); it ends when the nose turns at 500 deg/s or
 * points 20 below. `coast`: for so many s after it the balance may not twist the board back.
 * `behind`: [m, at, for]: the hips go so far toward the tail (the rear foot stands 0.315 m behind the feet's middle), from `at` s after the hand's own begin (a branch: after the trunk), until the nose from above is 45 below, or for `for` s; a spring of 9 1/s there and home.
 * `low`: with `snapMove`, the low turn counts as done, with the stick on that side (-1: toward a wave that runs the way of these benches): for a surfer set down on the wall. `feet`: the feet hold so many times as wide across the board (0.13 m each way as it ships).
 *   `from`: nothing of it begins before the body leans this far, deg, + to the beach (until then the balance brings it over by itself, told the lean by `push`);
 * `push`: with `wall`, the lean told from the direction of the push to come (the water's normal along the board's way for `far` s, weighed by exp(-pace s)): { pace, far, lead, share }.
 * `flip`: with `snapMove`, the found turns' movement as a law: A from the button on, B from the throw until `most` s or until the nose has dropped `drop` deg, C for `last` s; in each: where the shoulders go (wind, over, back; rad, - up the wave; within 100 N m), where the feet press (foot A, B, C; m, + the wave's side; `catch`: with so much of the body's sway),
 * the upper body to the side (swing A, B, C; rad, + to the beach), the pitch ankle's rest (along A, B; rad, - toward the tail), the legs (legs A, B, C; 0 long, 1 as deep as Low); reads; hands. NaN or null: the balance's own.
 * `lead`: with `snapMove`, { up, down, late, for, reach }: from the button on the shoulders go toward the beach and the hips so help the nose up the wave (`up` N m, never more than the hips and the feet's grip give, until they stand `reach` deg round), until `late` s after the throw; from then on the hips bring the board under them (`down` N m, for `for` s).
 * `wall`: with `snapMove`, on a wall the lean is asked from the water under the board and not from upright (`SnapWall` of `snapMove.ts`): { square, time, ahead, own, first, over, most, pace }, angles in deg.
 * `body`: { of, lead, only, but, reads, catches }: the numbers of a body's movement found by search (`bodies`, `claude/wall-turn`: where the feet press, the legs, the hips' two torques, the upper body to the side, the shoulders) in place of the balance's own, read `lead` s ahead; `only` / `but`: these parts.
 * `rhythm`: Snap's legs long and half its weight on the tail until the nose is highest (it has come back 2 degrees), from then on folded so deep, of 0.3 m, and the weight as it ships.
 * `kick`: a Snap made of the planned balance's own moves (Snap itself stays off, the button only says when): held before the throw the upper body winds up toward the beach (`wind` N m at the hips, which turn the
 * board the other way, up the wave); from the throw on the hips bring the board round (`throw` N m for `for` s, never more than the hips and the feet's grip give, or `free` times that), the legs fold `fold` of 0.3 m
 * `over`: the hips' throw waits until the body leans no more than so many deg to the wave's side (- the wave's side), `through`: until then the wind goes on.
 * `aim`, `whip`: the same as a place the upper body is asked to turn to, which the balance plans; `lean`: the lean asked on the new side, at least, `climb`: on the old one with the button held, at most. The legs' fold comes
 * (`at` s after the throw, or 'top': once the nose from above has come back 2 degrees), the weight goes `back` m toward the tail (`backAt` s after it, a spring of 9 1/s), and `roll`: the quick way over acts.
 * From the throw (the stick from one side to the other within 0.3 s) on:
 * `cross`: the asked lean goes over as fast as the stick, for 0.5 s;
 * `up`: deg: the game's own quick way out of a lean (`comeUpStep`: the asked lean 4 times as fast, the plan's quick gains) goes on through the thrown stick until the body leans so far to the new side;
 * `legs`: a list of [after, for, share]: the legs push or give, no faster than the game's own (MAX_LEG_SPEED, 0.45 m deep at most), so that the feet carry that share of the body's weight;
 * `hips`: [after, for, N m]: the hips turn the board under the shoulders by so much (+ back toward the beach) in place of the balance's own twist, never more than the game lets the hips and the
 * feet's grip give at that moment (`humanBank`: min(TWIST_BODY_TORQUE, grip)), or `free` times that. `twist`: the same with [from, to, N m] in s after the stand.
 */
import { Vector3 } from 'three';
import type { Any } from './sea';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';
const LEG_SPEED = 2.5, DEEPEST = 0.45, G = 9.81, FAST = 100, COME_PACE = 4;
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session, spans: [number, number, number][] = [...(set.twist ?? [])], pace = rider.leanPace * (set.pace ?? 1);
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
  if (set.sees && rider.turnForce?.wall) rider.turnForce.wall.its = { ...rider.turnForce.wall.its, ...Object.fromEntries(Object.entries(set.sees).map(([k, v]) => [k, ['from', 'full', 'pace', 'bite', 'out', 'foot'].includes(k) ? (v as number) / 57.29578 : v])) };
  let clock = -1, full = -1;
  if (set.script && rider.turnForce?.wall) {
    const force = rider.turnForce, { wall } = force, own = force.lean.bind(force), points: [number, number][] = set.script; let side = 0;
    const s = (): number => (full < 0 ? -1 : clock - full), told = (): boolean => s() >= points[0][0];
    wall.step = () => { wall.share = told() ? 1 : 0; wall.soon = told() ? -side : 0; };
    force.lean = (...a: Any[]) => {
      const lean = own(...a); side = Math.sign(a[0]);
      if (!told() || lean === undefined || Math.abs(a[0]) < 0.3) return lean;
      const at = s(); let i = 0; while (i < points.length - 1 && points[i + 1][0] <= at) i += 1;
      const [t0, l0] = points[i], [t1, l1] = points[Math.min(i + 1, points.length - 1)];
      return (side * (t1 > t0 ? l0 + ((l1 - l0) * (at - t0)) / (t1 - t0) : l0)) / 57.29578;
    };
  }
  if (set.snapDepth !== undefined) rider.snapDepth = set.snapDepth;
  if (set.press !== undefined) rider.snapPress = set.press;
  if (set.its && rider.snapMove) rider.snapMove.its = { ...rider.snapMove.its, ...set.its, ...Object.fromEntries(['climb', 'lean'].filter((k) => set.its[k] !== undefined).map((k) => [k, set.its[k] / 57.29578])) };
  if (set.foldAfter !== undefined && rider.snapMove) {
    const move = rider.snapMove, step = move.step.bind(move); let thrown = 0;
    move.step = (...a: Any[]) => { step(...a); thrown = move.side === 0 ? 0 : thrown + 1; if (move.side !== 0 && thrown <= set.foldAfter * 60) move.fold = 0; };
  }
  if (set.foldAt !== undefined && rider.snapMove) {
    const move = rider.snapMove, step = move.step.bind(move); let folds = false;
    move.step = (...a: Any[]) => { step(...a); if (move.side === 0) folds = false; else if (move.side * rider.bank.angle * 57.29578 >= set.foldAt) folds = true; if (move.side !== 0 && !folds) move.fold = 0; };
  }
  if (set.pushAt && rider.snapMove) {
    const move = rider.snapMove, step = move.step.bind(move), [share, push] = set.pushAt; let thrown = 0;
    move.step = (...a: Any[]) => { step(...a); thrown = move.side === 0 ? 0 : thrown + 1; if (move.held > 0 && move.side === 0) move.fold = share; else if (move.side !== 0 && thrown <= push * 60) move.fold = 0; };
  }
  if (set.quickOver !== undefined && rider.snapMove) {
    const step = rider.acrossStep.bind(rider), move = rider.snapMove;
    rider.acrossStep = (...a: Any[]) => {
      const over = move.side * rider.bank.angle * 57.29578;
      if (move.side !== 0 && rider.acrossTo === 0 && over < Math.min(12, set.quickOver)) rider.acrossTo = move.side;
      step(...a);
      if (move.side !== 0 && over >= 12 && over < set.quickOver) { rider.askedPace = COME_PACE; rider.quickLeast = 1; } else if (move.side !== 0 && over >= set.quickOver && rider.acrossTo === 0 && !rider.comingUp) { rider.askedPace = 1; rider.quickLeast = 0; }
    };
  }
  if (set.lightOver && rider.snapMove) {
    const legs = rider.prepareLeg.bind(rider), move = rider.snapMove;
    rider.prepareLeg = (h: number, ...a: Any[]) => {
      const was = rider.leg.rest;
      legs(h, ...a);
      const over = move.side * rider.bank.angle * 57.29578;
      if (move.side === 0 || over < set.lightOver[0] || over > set.lightOver[1]) return;
      const { leg } = rider, wanted = leg.extension + (set.lightOver[2] * rider.mass * G - rider.legLoad + rider.legDamping * leg.rate) / rider.legStiffness;
      leg.rest = Math.max(Math.min(was, -(set.lightOver[3] ?? DEEPEST)), Math.min(0, Math.max(was - LEG_SPEED * h, Math.min(was + LEG_SPEED * h, wanted)))); rider.restRate = (leg.rest - was) / h;
      leg.force = rider.legLoad - rider.legStiffness * (leg.extension - leg.rest) - rider.legDamping * leg.rate;
    };
  }
  if (set.spin && rider.snapMove) {
    const { predictor } = rider, tick = predictor.tick.bind(predictor), move = rider.snapMove, [from, turn, most = 0.25] = set.spin; let began: number | undefined;
    predictor.tick = (...a: Any[]) => {
      const u = tick(...a);
      if (move.side === 0) { began = undefined; return u; }
      if (began === undefined && move.side * rider.bank.angle * 57.29578 >= from) began = now;
      if (began === undefined || now >= began + most - 1e-9) return u;
      const v = Array.from(u as ArrayLike<number>); v[1] = -Math.max(-a[5].twist, Math.min(a[5].twist, turn));
      return v;
    };
  }
  if (set.lead && rider.snapMove) {
    const { predictor } = rider, tick = predictor.tick.bind(predictor), move = rider.snapMove, { up = 100, down = 100, late = 0, for: most = 0.4, reach = 43 } = set.lead; let threw: number | undefined;
    predictor.tick = (...a: Any[]) => {
      const u = tick(...a); if (move.held <= 0) { threw = undefined; return u; } if (move.side !== 0) threw ??= now; else threw = undefined;
      const since = threw === undefined ? -1 : now - threw, asks = since < late ? -up : since < late + most ? down : 0, turn = rider.twistBody.angle * 57.29578;
      // The joints' stop is no place to push against: nothing more once the hips stand so far round that way.
      if (asks === 0 || Math.sign(asks) * turn < -reach) return u;
      const v = Array.from(u as ArrayLike<number>); v[1] = -Math.max(-a[5].twist, Math.min(a[5].twist, asks)); return v;
    };
  }
  if (set.whirl && rider.snapMove) {
    const { predictor } = rider, tick = predictor.tick.bind(predictor), move = rider.snapMove, { load = 0.9, near = 10, most = 0.12, free = 1, coast = 0 } = set.whirl; let began: number | undefined, ended: number | undefined, last = 0, was = Number.NaN, at = -1;
    predictor.tick = (...a: Any[]) => {
      const u = tick(...a), q = session.board.orientation, nose = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), -2 * (q.x * q.z + q.w * q.y)) * 57.29578, h = now - at;
      const rate = h > 0 && Number.isFinite(was) ? (((nose - was + 540) % 360) - 180) / h : 0, carries = rider.contact.force.length() / (rider.mass * G), falls = carries < last;
      was = nose; at = now; last = carries;
      if (move.side === 0) { began = ended = undefined; return u; }
      if (began === undefined && falls && carries <= load && move.side * rider.bank.angle * 57.29578 >= -near) began = now;
      if (began === undefined) return u;
      if (ended === undefined && (now >= began + most - 1e-9 || rate <= -500 || (nose <= -20 && nose > -150))) ended = now;
      const v = Array.from(u as ArrayLike<number>), limit = free > 1 ? Math.max(a[5].twist, Math.min(free * 100, carries * rider.mass * G * 0.31)) : a[5].twist;
      if (ended === undefined) v[1] = -limit; else if (now < ended + coast) v[1] = Math.min(0, v[1]); else return u;
      return v;
    };
  }
  if (set.slide && rider.snapMove) {
    const { board } = session, step = board.step.bind(board), move = rider.snapMove, [share, from, most] = set.slide; let began: number | undefined;
    board.step = (...a: Any[]) => {
      if (move.side === 0) began = undefined; else if (began === undefined && move.side * rider.bank.angle * 57.29578 >= from) began = now;
      WOBBLE.fins = began !== undefined && now < began + most - 1e-9 ? share : 1;
      try { step(...a); } finally { WOBBLE.fins = 1; }
    };
  }
  if (set.behind) {
    const [m, at, most = 1.6] = set.behind, begin = rider.beginStep.bind(rider); let t = -1, back = 0, goes = 0, down = false;
    rider.beginStep = (h: number, ...a: Any[]) => {
      begin(h, ...a);
      t = t < 0 ? 0 : t + h;
      const q = session.board.orientation, nose = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), -2 * (q.x * q.z + q.w * q.y)) * 57.29578;
      // From above 0 is along the wave, - toward the beach.
      if (t > at + 0.2 && nose < -45 && nose > -150) down = true;
      const goal = t >= at - 1e-9 && t < at + most && !down ? -m : 0;
      if (goal === 0 && Math.abs(back) < 0.001 && Math.abs(goes) < 0.01) return;
      goes += (81 * (goal - back) - 18 * goes) * h; back += goes * h;
      const own = !!rider.press || !!rider.turnForce, body = rider.standingBody;
      body.goPlace = (own ? body.goPlace : 0) + back; body.goPace = (own ? body.goPace : 0) + goes;
    };
  }
  if (set.rhythm) { rider.snapDepth = 0; rider.snapPress = 0.35; }
  if (set.roll) { rider.goesAcross = true; rider.rollsUnderSnap = true; }
  const kick = set.kick; let snaps = false, back = 0, goes = 0, topped = false, freed: number | undefined;
  if (kick?.roll) rider.goesAcross = true;
  if (kick) {
    const { predictor } = rider, tick = predictor.tick.bind(predictor), begin = rider.beginStep.bind(rider);
    predictor.tick = (...a: Any[]) => {
      const u = tick(...a), since = over === undefined ? -1 : now - over, turn = rider.twistBody.angle as number, lean = rider.bank.angle * 57.29578;
      if (over !== undefined && freed === undefined && (kick.over === undefined ? since >= (kick.throwAt ?? 0) - 1e-9 : lean >= kick.over)) freed = now;
      const asks = snaps && over === undefined || over !== undefined && freed === undefined && kick.through ? (lean < (kick.over ?? 0) ? -(kick.wind ?? 0) : 0) : freed !== undefined && now < freed + (kick.for ?? 0.3) - 1e-9 ? kick.throw ?? 0 : 0;
      // The joints' stop is no place to push against: nothing more once the hips stand 43 degrees round that way.
      if (asks === 0 || Math.sign(asks) * turn < -0.75) return u;
      const most = (kick.free ?? 1) * a[5].twist, v = Array.from(u as ArrayLike<number>); v[1] = -Math.max(-most, Math.min(most, asks));
      return v;
    };
    rider.beginStep = (h: number, ...a: Any[]) => {
      begin(h, ...a);
      const goal = over !== undefined && now >= over + (kick.backAt ?? 0) - 1e-9 && now < over + (kick.backFor ?? 0.6) ? -(kick.back ?? 0) : 0;
      if (!kick.back || (goal === 0 && Math.abs(back) < 0.001 && Math.abs(goes) < 0.01)) return;
      goes += (81 * (goal - back) - 18 * goes) * h; back += goes * h;
      const own = !!rider.press || !!rider.turnForce, body = rider.standingBody;
      body.goPlace = (own ? body.goPlace : 0) + back; body.goPace = (own ? body.goPace : 0) + goes;
    };
  }
  if ((kick?.lean !== undefined || kick?.climb !== undefined) && rider.turnForce) {
    // The lean asked over to the new side: at least so deep, deg, from the throw on with the button held.
    const force = rider.turnForce, asked = force.lean.bind(force);
    force.lean = (stick: number, ...a: Any[]) => {
      const own = asked(stick, ...a), deep = (kick.lean ?? 0) / 57.29578;
      // On the climb, the button held and the stick not over yet: no deeper than `climb`, deg, so that the lean comes out as the legs go long.
      if (own !== undefined && over === undefined && snaps && kick.climb !== undefined) return Math.sign(own) * Math.min(Math.abs(own), kick.climb / 57.29578);
      if (own === undefined || over === undefined || !snaps || Math.abs(stick) < 0.3) return own;
      force.most = Math.max(force.most ?? 0, deep);
      return Math.sign(stick) * Math.max(Math.abs(own), deep);
    };
  }
  if (kick?.aim || kick?.whip) {
    // The upper body's own turn as the balance rides it (deg, + it leads toward the beach): `aim` with the button until the body is over (`over`, deg; from the throw on with `late`), `whip` from there on for `for` s.
    const twist = rider.twistStep.bind(rider);
    rider.twistStep = (h: number) => {
      twist(h);
      if (!snaps && over === undefined) return;
      const goes = freed === undefined ? (kick.late && over === undefined ? 0 : kick.aim ?? 0) : now < freed + (kick.for ?? 0.3) - 1e-9 ? kick.whip ?? 0 : 0;
      if (goes !== 0) rider.twistAsked = goes / 57.29578;
    };
  }
  if (set.noFall) rider.fallCounts = () => false;
  if (rider.wallTurn) {
    // `turn`: the numbers of the search in the game's own form (`WALL_TURN` of `snapMove.ts`); without it, and with the bench's own law beside it (`flip`), that form is out of the way.
    const f = set.turn ? { ...set.flip, ...set.turn } : undefined, own = rider.wallTurn.its, deg = (v: Any, d: number): number => (v === undefined ? d : v / 57.29578), or = (v: Any, d: Any): Any => (v === undefined ? d : v === null ? undefined : v), w = set.wall ?? {}, p = set.push ?? {};
    rider.wallTurn.its = f ? { ...own, first: deg(w.first, own.first), over: deg(w.over, own.over), most: deg(w.most, own.most), deep: or(w.deep, own.deep), lead: or(p.lead, own.lead), share: or(p.share, own.share), shoulders: [or(f.wind, own.shoulders[0]), or(f.over, own.shoulders[1]), or(f.back, own.shoulders[2])],
      trunk: [or(f.swingA, own.trunk[0]), or(f.swingB, own.trunk[1]), or(f.swingC, own.trunk[2])], feet: [f.footA === undefined ? own.feet[0] : or(f.footA, 0), or(f.footB, own.feet[1]), or(f.footC, own.feet[2])], after: or(f.catch, own.after),
      along: [or(f.alongA, own.along[0]), or(f.alongB, own.along[1]), or(f.alongB, own.along[2])], legs: [or(f.legsA, own.legs[0]), or(f.legsB, own.legs[1]), or(f.legsC, own.legs[2])], drops: deg(f.drop, own.drops), longest: or(f.most, own.longest), ...(set.turn?.its ?? {}), ...(set.turn?.its?.feet ? { feet: set.turn.its.feet.map((v: Any) => v ?? undefined) } : {}) }
      : set.flip || set.body ? { ...own, steep: 99 } : own;
    if (set.turn) { set = { ...set, flip: undefined, wall: undefined, push: undefined }; }
  }
  if (set.wall && rider.snapMove) { const w = { square: 1, time: 0.03, ahead: 0.1, own: 1, first: 0, over: 15, most: 80, pace: 500, ...set.wall }; rider.snapMove.wall = { ...w, first: w.first / 57.29578, over: w.over / 57.29578, most: w.most / 57.29578, pace: w.pace / 57.29578 }; }
  if (set.low && rider.snapMove) rider.snapMove.low = set.low;
  if (set.feet) { let now = rider.support; Object.defineProperty(rider, 'support', { configurable: true, enumerable: true, get: () => now, set: (v: Any) => { now = { ...v, xMin: v.xMin * set.feet, xMax: v.xMax * set.feet }; } }); rider.support = now; }
  rider.leanPace = pace;
  for (const r of (set.reads ?? '').split(' ').filter(Boolean)) rider[{ swing: 'swingsOnBoard', body: 'readsBody', roll: 'readsRoll', ankle: 'readsAnkle' }[r as 'swing']] = true;
  let bodyHand: ((since: number, held: Any) => void) | undefined;
  let pushHand: (() => void) | undefined, pressed = false;
  let flipHand: ((since: number, held: Any) => void) | undefined;
  if (set.body) {
    // The body's own numbers over time in place of the balance's (`bodyPlan.ts` of `claude/wall-turn`, the wave to the surfer's right: side -1).
    const { of, lead = 0, only, but, reads: own = 'swing body roll' } = set.body, B = bodies[of], side = -1, { predictor } = rider, tick = predictor.tick.bind(predictor), swings = rider.humanSwingStep.bind(rider);
    if (!B) throw new Error(`no such body: ${of}`);
    const has = (k: string): boolean => (!only || only.includes(k)) && !(but ?? []).includes(k), at = (k: string): number | undefined => { const l = B[k] as number[] | undefined, t = bodyNow + lead; if (!l || !has(k) || t < -1e-9) return undefined; const x = t / B.every, i = Math.min(l.length - 1, Math.floor(x)), j = Math.min(l.length - 1, i + 1); return x > l.length - 1 ? undefined : l[i] + (l[j] - l[i]) * Math.min(1, x - i); };
    let bodyNow = 0; const lim = (x: number, m: number): number => Math.max(-m, Math.min(m, x));
    predictor.tick = (sense: number[], ...rest: Any[]) => {
      const to = at('shoulders'); let across = at('across'), twist = at('twist');
      if (across !== undefined && !rider.human.frozen) across = lim(across + 2 * side * rider.human.state.across, 0.13);
      if (to !== undefined) twist = lim((twist ?? 0) + 150 * (to + side * rider.twistBody.angle) + 20 * side * rider.twistBody.rate, 100);
      predictor.held[0] = across === undefined ? Number.NaN : -lim(-sense[5] - (side * across * Math.max(70, rider.feetLoad) + 80 * sense[6]) / 800, 0.25);
      predictor.held[1] = twist === undefined ? Number.NaN : -side * twist;
      return tick(sense, ...rest);
    };
    rider.humanSwingStep = (h: number, demand: number, range: number, inertia: number): void => { const to = at('lean'), push = at('swing'); swings(h, to !== undefined ? lim(90 * rider.swing.rate - 600 * (side * to - rider.swing.angle), 200) : push !== undefined ? side * push : demand, range, inertia); };
    for (const r of own.split(' ').filter(Boolean)) rider[{ swing: 'swingsOnBoard', body: 'readsBody', roll: 'readsRoll', ankle: 'readsAnkle' }[r as 'swing']] = true;
    if (!set.body.catches) rider.catches = false;
    bodyHand = (since, held) => { bodyNow = since; rider.standingBody.restAsk = at('along') ?? 0; rider.standingBody.hipAsk = at('hip') ?? 0; const l = at('legs'); if (l !== undefined) { held.l2 = 0; held.r2 = l > 0.005 ? Math.min(1, l) : 0; } };
  }
  if (set.push && rider.snapMove?.wall && world.look) {
    // What the feet will carry points along the water's normal: a body stays over them when its lean now is the coming directions' mean, the nearer the more it counts (exp(-pace s), pace = sqrt(g / leg)). The board is taken to run on as it does now, and the steepest it meets stays (it turns there).
    const p = { pace: 3.5, far: 0.9, lead: 0.05, share: 1, ...set.push }, across = new Vector3(), { wall } = rider.snapMove, told = (): boolean => pressed;
    pushHand = () => {
      if (!told()) return;
      const c = session.board.centerOfMass, v = session.board.velocity; across.set(1, 0, 0).applyQuaternion(rider.heading); let sum = 0, weight = 0, most = 0;
      for (let s = 0; s <= p.far + 1e-9; s += 0.075) { const n = world.look!(c.x + v.x * (s + p.lead), c.z + v.z * (s + p.lead), s + p.lead), tilt = Math.atan2(n.x * across.x + n.z * across.z, n.y); if (Math.abs(tilt) > Math.abs(most)) most = tilt; const w = Math.exp(-p.pace * s) * (s === 0 ? 0.5 : 1); sum += w * most; weight += w; }
      wall.told = p.share * (sum / weight);
    };
  }
  if (set.flip && rider.snapMove) {
    // The found turns' movement as a law: what the body does from the button on (A), from the throw on (B), and from the highest nose on (C, for `last` s); then the game's own balance has it again.
    const f = { wind: -1.5, footA: Number.NaN, swingA: Number.NaN, alongA: 0, legsA: 0.1, over: 1.35, footB: 0.13, catch: 2, swingB: 1.3, alongB: -0.2, legsB: 0.9, most: 0.35, drop: 3, back: -0.7, footC: 0.05, swingC: 0.5, legsC: 0.5, last: 0.4, extra: 0, from: -90, reads: 'swing body roll', hands: 0, ...Object.fromEntries(Object.entries(set.flip).map(([k, v]) => [k, v ?? Number.NaN])) } as Any, side = -1, { predictor, snapMove: move } = rider, tick = predictor.tick.bind(predictor), swings = rider.humanSwingStep.bind(rider);
    const lim = (x: number, m: number): number => Math.max(-m, Math.min(m, x)); let phase = 0, t0 = 0, best = -999, awake = false;
    const pick = (a: number, b: number, c: number): number | undefined => { const v = !awake ? Number.NaN : phase === 1 ? a : phase === 2 ? b : phase === 3 ? c : Number.NaN; return Number.isNaN(v) ? undefined : v; };
    predictor.tick = (sense: number[], ...rest: Any[]) => {
      const to = pick(f.wind, f.over, f.back); let across = pick(f.footA, f.footB, f.footC), twist: number | undefined;
      if (across !== undefined && !rider.human.frozen) across = lim(across + f.catch * side * rider.human.state.across, 0.13);
      if (to !== undefined) twist = lim((phase === 2 ? f.extra : 0) + 150 * (to + side * rider.twistBody.angle) + 20 * side * rider.twistBody.rate, 100);
      if (phase > 0) { predictor.held[0] = across === undefined ? Number.NaN : -lim(-sense[5] - (side * across * Math.max(70, rider.feetLoad) + 80 * sense[6]) / 800, 0.25); predictor.held[1] = twist === undefined ? Number.NaN : -side * twist; }
      else if (phase < 0) { predictor.held[0] = Number.NaN; predictor.held[1] = Number.NaN; phase = 0; }
      return tick(sense, ...rest);
    };
    rider.humanSwingStep = (h: number, demand: number, range: number, inertia: number): void => { const to = pick(f.swingA, f.swingB, f.swingC); swings(h, to !== undefined ? lim(90 * rider.swing.rate - 600 * (side * to - rider.swing.angle), 200) : demand, range, inertia); };
    flipHand = (since, held) => {
      const q = session.board.orientation, up = Math.atan2(2 * (q.y * q.z - q.x * q.w), -2 * (q.x * q.z + q.w * q.y)) * 57.29578;
      if (held.snap <= 0.05) { if (phase > 0) phase = -1; }
      else if (phase === 0) { phase = 1; t0 = since; awake = false; for (const r of f.reads.split(' ').filter(Boolean)) rider[{ swing: 'swingsOnBoard', body: 'readsBody', roll: 'readsRoll', ankle: 'readsAnkle' }[r as 'swing']] = true; }
      if (phase === 1 && held.stick < -0.3) { phase = 2; t0 = since; best = up; }
      if (phase > 0 && !awake) { t0 = since; best = up; if (rider.bank.angle * 57.29578 >= f.from) awake = true; }
      if (phase === 2) { best = Math.max(best, up); if (since > t0 + f.most || (since > t0 + 0.08 && up < best - f.drop)) { phase = 3; t0 = since; } }
      else if (phase === 3 && since > t0 + f.last) { phase = 4; predictor.held[0] = Number.NaN; predictor.held[1] = Number.NaN; }
      rider.standingBody.restAsk = pick(f.alongA, f.alongB, f.alongB) ?? 0;
      if (awake && phase >= 1 && phase <= 3) { held.l2 = 0; held.r2 = pick(f.legsA, f.legsB, f.legsC); }
      if (phase === 4 && f.hands) { held.snap = 0; held.stick = 0; }
    };
  }
  let now = -1, wave = -1, over: number | undefined, last: number | undefined, turned = 0, most = 0, folded = false;
  const on = (span?: number[]) => over !== undefined && !!span && now >= over + span[0] - 1e-9 && now < over + span[0] + span[1] - 1e-9;
  if (spans.length || set.hips) {
    const { predictor } = rider, tick = predictor.tick.bind(predictor);
    predictor.tick = (...a: Any[]) => {
      const u = tick(...a), s = on(set.hips) ? set.hips : spans.find(([from, to]) => now >= from - 1e-9 && now < to - 1e-9);
      if (!s) return u;
      const most = (set.free ?? 1) * a[5].twist, v = Array.from(u as ArrayLike<number>); v[1] = -Math.max(-most, Math.min(most, s[2]));
      return v;
    };
  }
  const pushes: number[][] = set.legs ?? (set.light ? [set.light] : []);
  if (pushes.length) {
    const legs = rider.prepareLeg.bind(rider);
    rider.prepareLeg = (h: number, ...a: Any[]) => {
      const was = rider.leg.rest;
      legs(h, ...a);
      const s = pushes.find(on);
      if (!s) return;
      const { leg } = rider, wanted = leg.extension + (s[2] * rider.mass * G - rider.legLoad + rider.legDamping * leg.rate) / rider.legStiffness;
      leg.rest = Math.max(-DEEPEST, Math.min(0, Math.max(was - LEG_SPEED * h, Math.min(was + LEG_SPEED * h, wanted)))); rider.restRate = (leg.rest - was) / h;
      leg.force = rider.legLoad - rider.legStiffness * (leg.extension - leg.rest) - rider.legDamping * leg.rate;
    };
  }
  if (set.up !== undefined) {
    const own = rider.comeUpStep.bind(rider);
    let carried = false;
    rider.comeUpStep = () => {
      own();
      if (over === undefined || carried) return;
      if (rider.bank.angle * 57.29578 >= set.up) { carried = true; return; }
      rider.askedPace = COME_PACE; rider.quickLeast = 1;
    };
  }
  return (_, since, held) => {
    now = since; pressed = held.snap > 0.05; clock = since; if (held.stick > 0.9) { if (full < 0) full = since; } else full = -1;
    bodyHand?.(since, held); flipHand?.(since, held); pushHand?.();
    if (held.stick > 0.3) wave = since;
    if (over === undefined && held.stick < -0.3 && wave >= 0 && since - wave <= 0.3) over = since;
    if (kick) {
      snaps = held.snap > 0;
      if (over !== undefined && !topped) {
        const q = session.board.orientation, nose = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), -2 * (q.x * q.z + q.w * q.y)) * 57.29578;
        if (last !== undefined) turned += ((nose - last + 540) % 360) - 180;
        last = nose; most = Math.max(most, turned);
        if (since > over + 0.1 && turned <= most - 2) topped = true;
      }
      if (snaps && kick.fold && over !== undefined && (kick.at === 'top' ? topped : since >= over + (kick.at ?? 0) - 1e-9)) held.r2 = Math.max(held.r2, kick.fold);
      held.snap = 0;
    }
    if (set.rhythm && over !== undefined && !folded) {
      // The nose from above, + up the wave: the surfer rides toward -x and the wave comes from -z.
      const q = session.board.orientation, nose = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), -2 * (q.x * q.z + q.w * q.y)) * 57.29578;
      if (last !== undefined) turned += ((nose - last + 540) % 360) - 180;
      last = nose; most = Math.max(most, turned);
      if (since > over + 0.1 && turned <= most - 2) { folded = true; rider.snapDepth = set.rhythm; rider.snapPress = undefined; }
    }
    if (set.cross) rider.leanPace = over !== undefined && since < over + 0.5 ? FAST : pace;
  };
}
