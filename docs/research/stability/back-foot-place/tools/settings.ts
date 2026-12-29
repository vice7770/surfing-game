/**
 * What a plan sets on one surfer alone, on a copy of the surfer at the pop-up: `rear`: the rear foot's place, m from the tail, where it goes `from` s (0.8) after the stand within `over` s (0.4) and then stays;
 * `told`: the share of the way the balance is told of; `front`: the share of the weight on the front foot from the moment the foot moves (0.5).
 */
import { Weight, setFoot } from './foot';
import type { Any } from '../../turn-force/tools/sea';

export interface Told { before?: (session: Any, since: number) => void }
export function settle(session: Any, set: Any): Told {
  if (!set || set.rear === undefined) return {};
  const from = set.from ?? 0.8, over = set.over ?? 0.4; setFoot(session.rider, set.rear, from, over, set.told ?? 0);
  if (set.front === undefined) return {};
  const weight = new Weight(session.rider, set.rear); let gone = false;
  return { before: (_, since) => { if (!gone && since >= from) { weight.go(since, set.front, over); gone = true; } weight.step(since); } };
}
