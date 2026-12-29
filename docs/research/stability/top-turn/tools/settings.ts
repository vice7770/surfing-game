/**
 * What a plan changes on one surfer alone, to see which limit is reached first (never in the game's code).
 * `today`: the turning rule off; `quick`: quick hands; `noFall`: the capture point's fall test never ends the ride (the body still falls over, the posture's test still counts);
 * `pace`: the asked lean goes over so many times as fast; `reads`: the bench's readings of a body on a steep board (`AttachedRiderOptions`): any of 'swing', 'body', 'roll', 'ankle'.
 * From the throw (the stick from one side to the other within 0.3 s) on:
 * `cross`: the asked lean goes over as fast as the stick, for 0.5 s;
 * `up`: deg: the game's own quick way out of a lean (`comeUpStep`: the asked lean 4 times as fast, the plan's quick gains) goes on through the thrown stick until the body leans so far to the new side;
 * `legs`: a list of [after, for, share]: the legs push or give, no faster than the game's own (MAX_LEG_SPEED, 0.45 m deep at most), so that the feet carry that share of the body's weight;
 * `hips`: [after, for, N m]: the hips turn the board under the shoulders by so much (+ back toward the beach) in place of the balance's own twist, never more than the game lets the hips and the
 * feet's grip give at that moment (`humanBank`: min(TWIST_BODY_TORQUE, grip)), or `free` times that. `twist`: the same with [from, to, N m] in s after the stand.
 */
import type { Any } from './sea';
const LEG_SPEED = 2.5, DEEPEST = 0.45, G = 9.81, FAST = 100, COME_PACE = 4;
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session, spans: [number, number, number][] = [...(set.twist ?? [])], pace = rider.leanPace * (set.pace ?? 1);
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
  if (set.noFall) rider.fallCounts = () => false;
  rider.leanPace = pace;
  for (const r of (set.reads ?? '').split(' ').filter(Boolean)) rider[{ swing: 'swingsOnBoard', body: 'readsBody', roll: 'readsRoll', ankle: 'readsAnkle' }[r as 'swing']] = true;
  let now = -1, wave = -1, over: number | undefined;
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
    if (set.cross) rider.leanPace = over !== undefined && since < over + 0.5 ? FAST : pace;
  };
}
