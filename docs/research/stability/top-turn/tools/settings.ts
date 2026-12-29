/** What a plan changes on one surfer alone, to see which limit is reached first. */
import type { Any } from './sea';
export function settle(session: Any, set: Any): ((session: Any, since: number, held: Any) => void) | undefined {
  if (!set) return undefined;
  const { rider } = session;
  if (set.today) rider.turnForce = undefined;
  if (set.quick) rider.setQuickHands(set.quick);
  return undefined;
}
