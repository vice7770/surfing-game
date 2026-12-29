/**
 * What a plan changes on one surfer alone, to see which limit is reached first (never in the game's code).
 * `today`: the turning rule off; `quick`: quick hands; `noFall`: the capture point's fall test never ends the ride (the body still falls over, the posture's test still counts);
 * `pace`: the asked lean goes over so many times as fast; `twist`: [from, to, N m] s after the stand: the hips turn the board under the shoulders by so much (+ back toward the beach) in place of the balance's own twist,
 * never more than the game lets the hips and the feet's grip give at that moment (`humanBank`: min(TWIST_BODY_TORQUE, grip)), or `free` times that.
 */
import type { Any } from './sea';
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session;
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
  if (set.noFall) rider.fallCounts = () => false;
  if (set.pace) rider.leanPace *= set.pace;
  if (!set.twist) return undefined;
  let now = -1;
  const { predictor } = rider, tick = predictor.tick.bind(predictor), spans = set.twist as [number, number, number][];
  predictor.tick = (...a: Any[]) => {
    const u = tick(...a), s = spans.find(([from, to]) => now >= from - 1e-9 && now < to - 1e-9);
    if (!s) return u;
    const most = (set.free ?? 1) * a[5].twist, v = Array.from(u as ArrayLike<number>); v[1] = -Math.max(-most, Math.min(most, s[2]));
    return v;
  };
  return (_, since) => { now = since; };
}
