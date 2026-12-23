import '../../../../../scripts/stability-location';
import { RideSession } from '../../../../../src/physics/RideSession';

/**
 * A diagnosis, never an arm to choose: the switch on for a part of the ride alone, each surfer by the third word of its script (`snap:left:in`), several in one sea.
 * `off` and `on` are the two arms of the report (their rows must be the report's own), `in` has the water climb the board up to the let-go of the stick (2.0 s after the
 * stand), `after` only from it, and `late` is `off` with the stick one step (1/60 s) later. It writes the board's own flag before each step, so it belongs to no build.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const ARMS = (process.env.SCRIPTS ?? process.env.SCRIPT ?? '').split(',').map((s) => s.trim().split(':').pop()!);
for (const arm of ARMS) if (!['off', 'on', 'in', 'after', 'late'].includes(arm)) throw new Error(`the last word of a script is its arm, not ${arm}`);
const LET_GO = 120;
interface Kept { arm: string; n: number; steer: number }
const kept = new WeakMap<object, Kept>();
let made = 0;
const place = RideSession.prototype.place;
RideSession.prototype.place = function (this: RideSession, ...args: Parameters<RideSession['place']>) {
  // The ride script places one surfer after the other, in the order of its scripts, wave by wave.
  if (!kept.has(this)) { kept.set(this, { arm: ARMS[made % ARMS.length], n: -1, steer: 0 }); made += 1; }
  return place.apply(this, args);
};
const step = RideSession.prototype.step;
RideSession.prototype.step = function (this: RideSession, ...args: Parameters<RideSession['step']>) {
  const k = kept.get(this)!;
  if (k.n >= 0) k.n += 1;
  (this.board as Any).railWet = k.arm === 'on' || (k.arm === 'in' && k.n < LET_GO) || (k.arm === 'after' && k.n >= LET_GO);
  if (k.arm === 'late') { const now = (args[2] as Any).steer ?? 0; args[2] = { ...(args[2] as Any), steer: k.steer }; k.steer = now; }
  const out = step.apply(this, args);
  if (k.n < 0 && this.phase === 'standing') k.n = 0;
  return out;
};
