/**
 * What a plan changes on one surfer alone, to see which limit is reached first (never in the game's code).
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
import type { Any } from './sea';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';
const LEG_SPEED = 2.5, DEEPEST = 0.45, G = 9.81, FAST = 100, COME_PACE = 4;
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session, spans: [number, number, number][] = [...(set.twist ?? [])], pace = rider.leanPace * (set.pace ?? 1);
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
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
  if (set.low && rider.snapMove) rider.snapMove.low = set.low;
  if (set.feet) { let now = rider.support; Object.defineProperty(rider, 'support', { configurable: true, enumerable: true, get: () => now, set: (v: Any) => { now = { ...v, xMin: v.xMin * set.feet, xMax: v.xMax * set.feet }; } }); rider.support = now; }
  rider.leanPace = pace;
  for (const r of (set.reads ?? '').split(' ').filter(Boolean)) rider[{ swing: 'swingsOnBoard', body: 'readsBody', roll: 'readsRoll', ankle: 'readsAnkle' }[r as 'swing']] = true;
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
    now = since;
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
