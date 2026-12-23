import '../../../../../scripts/stability-location';
import { RideSession } from '../../../../../src/physics/RideSession';

/**
 * A diagnosis, never an arm: the switch on for a part of the ride alone. `HALF=in` has the water climb the board up to the let-go of the stick (2.0 s after the stand),
 * `HALF=after` only from it. It writes the board's own flag before each step, so it belongs to no build and no report.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const HALF = process.env.HALF;
if (HALF !== 'in' && HALF !== 'after') throw new Error(`HALF=in|after, not ${HALF}`);
const LET_GO = 120;
const steps = new WeakMap<object, number>();
const step = RideSession.prototype.step;
RideSession.prototype.step = function (this: RideSession, ...args: Parameters<RideSession['step']>) {
  const n = steps.has(this) ? steps.get(this)! + 1 : -1;
  if (n >= 0) steps.set(this, n);
  (this.board as Any).railWet = HALF === 'in' ? n < LET_GO : n >= LET_GO;
  const out = step.apply(this, args);
  if (n < 0 && this.phase === 'standing') steps.set(this, 0);
  return out;
};
