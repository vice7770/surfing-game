/**
 * What a plan changes on one surfer alone, to see which limit is reached first (never in the game's code).
 * `today`: the turning rule off; `quick`: quick hands; `noFall`: the capture point's fall test never ends the ride (the body still falls over, the posture's test still counts);
 * `pace`: the asked lean goes over so many times as fast; `reads`: the bench's readings of a body on a steep board (`AttachedRiderOptions`): any of 'swing', 'body', 'roll', 'ankle'.
 * `snapDepth`: how deep Snap folds the legs, of 0.3 m (1 as it ships, 0 leaves them to the player); `press`: the weight Snap puts on the tail, of half the stance (0.7 as it ships); `roll`: the quick way over
 * (`comeUp: 'across'`) also while Snap is held. The last two only in a bench built with `snapbench.py`.
 * `its`: `SNAP_MOVE` of `?snapMove=rhythm`, one by one, its angles in deg.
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
 * `shoulders`: the upper body's turn against the hips while the game's own Snap (`snapMove`) is held, rad, + toward the beach, by the law of `WallTurn.hold`: { lead, for, back }. `lead` from the button until the throw, or with `for`
 * until so many s after the button, thrown or not; then `back` until 0.4 s after the nose has come down 3 degrees from its highest (0.44 s after the throw at the latest), as the turn at the wall ends. Without `lead` the balance's own until the throw.
 * `legsFirst`: the Snap from a straight line (`snapLine: 'throw'`) in two beats: from the button and the stick on the legs fold as in the throw, and the throw comes once they stand `deep` m under the riding stance or `after` s later, whichever is first.
 * Until then the stick asks no lean, or with `leans` its own (`snapLine: 'free'`).
 * `heavy`: the light Snap's feet keep their weight: the legs fold at their own pace only.
 * `anyone`: the throw from a straight line asks only for a bar out of the red, on legs of any length and at any speed, as it did when `legsFirst` and `heavy` were ridden.
 * `uncapped`: the throw from a straight line as deep at any speed, not only as deep as the surfer comes up from.
 * `circle`: that depth is told by a circle of so many m (4.5 as it ships); `fast`: and at speed no deeper than the turning rule asks for with three quarters of the stick (50 degrees at 10.5 m/s through the water down to 35 at 12).
 * `line`: LINE_SNAP of `snapLine: 'always'`, one by one; there also `first`: the legs fold for so many s before the throw, the stick asking no lean meanwhile, or with `leans` its own; `held`: the throw lasts as long as the button is down;
 * `folds`: the legs are asked as deep as Low as well, as by the Snap everywhere else (with `sinks` 9 the throw as it was ridden first);
 * `hips`: the hips go back from the button on, the bar out of the red, and not only from the throw; `'stick'`: from the button and the stick's first way out on.
 * `long`: that throw from a stance less deep than Crouch, one by one: `sits`: once the light moment is over (`at: 'throw'`: from the throw on) the legs go on to Crouch's depth by the crouch's own law, and stay there as long as button and stick are held;
 * `until`, `most`: the throw lasts until the body leans so far, deg, `most` s at most; `wound`: the hips wind the shoulders up no further than so many deg.
 */
import { lift } from '../../long-turn-back/tools/lift';
import type { Any } from '../../top-turn/tools/sea';
const LEG_SPEED = 2.5, DEEPEST = 0.45, G = 9.81, FAST = 100, COME_PACE = 4;
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session, spans: [number, number, number][] = [...(set.twist ?? [])], pace = rider.leanPace * (set.pace ?? 1);
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
  if (set.snapDepth !== undefined) rider.snapDepth = set.snapDepth;
  if (set.press !== undefined) rider.snapPress = set.press;
  if (set.its && rider.snapMove) rider.snapMove.its = { ...rider.snapMove.its, ...set.its, ...Object.fromEntries(['climb', 'lean'].filter((k) => set.its[k] !== undefined).map((k) => [k, set.its[k] / 57.29578])) };
  if (set.heavy && rider.snapMove) rider.snapMove.carries = () => 0;
  if (set.anyone) Object.defineProperty(rider, 'fitToThrow', { get: () => rider.balanceReserve >= 0.3 });
  if (set.uncapped && rider.turnForce) rider.turnForce.comesUp = () => Infinity;
  if ((set.circle || set.fast) && rider.turnForce) {
    const force = rider.turnForce, own = force.comesUp.bind(force);
    force.comesUp = (...a: Any[]) => {
      const v = a[0] ?? force.fast, x = Math.max(0, Math.min(1, (v - 10.5) / 1.5)), deep = Math.atan(Math.tan(own(...a)) * 4.5 / (set.circle ?? 4.5));
      return set.fast ? Math.min(deep, (50 - 15 * x * x * (3 - 2 * x)) / 57.29578) : deep;
    };
  }
  if (set.line && rider.snapMove?.itsLine) {
    const move = rider.snapMove, step = move.step.bind(move), { first = 0, leans, held: holds, hips, folds, ...its } = set.line;
    let begun = -1, clock = 0;
    move.itsLine = { ...move.itsLine, ...its };
    move.step = (dt: number, button: number, ...a: Any[]) => {
      const was = move.throws;
      if (holds && was !== 0 && button > 0) move.left = Math.max(move.left, 2 * dt);
      step(dt, button, ...a);
      clock += dt;
      if (move.throws !== 0 && move.throws !== was) { begun = clock; move.left += first; }
      if (move.throws !== 0 && folds) move.fold = 1;
      if (move.throws !== 0 && clock - begun < first - 1e-9) { move.side = 0; move.lean = 0; move.climb = leans ? Infinity : 0; }
      if (hips && move.throws === 0 && move.own && a[4] && move.past[0][1] && (hips !== 'stick' || Math.abs(a[0]) > 0.05)) move.held = button;
    };
  }
  if (set.long && rider.snapMove?.itsLine) {
    const { sits, at, until, most = 0.6, wound } = set.long, move = rider.snapMove, step = move.step.bind(move), kept = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(rider), 'crouchKept')!.get!, { predictor } = rider, tick = predictor.tick.bind(predictor);
    let from = false, down = false, since = 0;
    move.step = (dt: number, ...a: Any[]) => {
      const was = move.throws;
      step(dt, ...a);
      if (move.throws !== 0 && was === 0) { from = move.from < 0.19; down = false; since = 0; }
      if (move.throws === 0 && move.shows === 0) { from = false; return; }
      since += dt;
      const leans = move.shows * (a[2] as number) * 57.29578;
      if (from && until && move.throws !== 0 && leans < until && since < most) move.left = Math.max(move.left, 1.5 * dt);
      if (at === 'throw' || move.throws === 0 || leans >= 30 || -rider.leg.rest >= move.from + move.itsLine.sinks - 0.005) down = true;
    };
    if (sits) Object.defineProperty(rider, 'crouchKept', { get: () => Math.max(kept.call(rider), from && down ? 1 : 0) });
    if (wound) predictor.tick = (...a: Any[]) => {
      const u = tick(...a), turn = rider.twistBody.angle as number, side = Math.sign(turn);
      if (!from || side === 0) return u;
      const v = Array.from(u as ArrayLike<number>); v[1] = side * Math.min(side * v[1], 150 * (wound / 57.29578 - side * turn) - 20 * side * rider.twistBody.rate);
      return v;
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
  // The limits of the turn back, one by one (`long-turn-back/tools/lift.ts`).
  if (set.lift) lift(rider, set.lift);
  if (set.noFall) rider.fallCounts = () => false;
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
  if (set.shoulders && rider.snapMove) {
    const { lead, for: long, back: home } = set.shoulders, { predictor, snapMove: move } = rider, tick = predictor.tick.bind(predictor);
    let pressed = -1, thrown = -1, highest = -Infinity, done = -1;
    predictor.tick = (...a: Any[]) => {
      const beach = move.side || -(rider.upSide || move.low);
      let to: number | undefined;
      if (move.held <= 0) { pressed = -1; thrown = -1; done = -1; highest = -Infinity; } else {
        if (pressed < 0) pressed = now;
        if (move.side !== 0 && thrown < 0) thrown = now;
        const q = session.board.orientation, nose = Math.atan2(2 * (q.y * q.z - q.x * q.w), -2 * (q.x * q.z + q.w * q.y));
        if (thrown >= 0 && done < 0) { highest = Math.max(highest, nose); if (now - thrown > 0.44 || (now - thrown > 0.08 && nose < highest - 3 / 57.29578)) done = now; }
        if (long === undefined ? thrown < 0 : now < pressed + long - 1e-9) to = lead;
        else if (thrown >= 0 && (done < 0 || now < done + 0.4)) to = home;
      }
      if (to !== undefined && beach) { const { angle, rate } = rider.twistBody; predictor.held[1] = beach * Math.max(-100, Math.min(100, 150 * (to - beach * angle) - 20 * beach * rate)); }
      const u = tick(...a);
      predictor.held[1] = Number.NaN;
      return u;
    };
  }
  let begun: number | undefined, waits = false, well = true;
  const legsFirst = set.legsFirst && rider.snapMove ? (held: Any): void => {
    const { deep = Infinity, after = Infinity, leans } = set.legsFirst, move = rider.snapMove;
    if (held.snap <= 0 || Math.abs(held.stick) <= 0.05) { begun = undefined; waits = false; return; }
    if (begun === undefined) { begun = now; waits = true; well = move.ready; }
    if (!waits) return;
    if (-rider.leg.rest >= deep - 1e-9 || now >= begun + after - 1e-9) { waits = false; if (leans) move.ready = well; } else if (!leans) held.stick = 0; else move.ready = false;
  } : undefined;
  if (legsFirst) {
    const move = rider.snapMove, step = move.step.bind(move);
    move.step = (dt: number, button: number, steer: number, lean: number, able: boolean, up: number, beach: boolean, fit: boolean) => { step(dt, button, steer, lean, able, up, beach, !(waits && set.legsFirst.leans) && fit); if (waits) move.fold = move.held; };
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
    legsFirst?.(held);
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
