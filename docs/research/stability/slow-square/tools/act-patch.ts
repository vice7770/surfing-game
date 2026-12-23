import '../../../../../scripts/stability-location';
import { RideSession } from '../../../../../src/physics/RideSession';

/**
 * What a player does on a slow board after the turn (M6), several surfers in one sea. A script is `none:left:pump:sq`: the stance and the side of the ride script, then the action, then the arm (`off` or `sq`,
 * the law of `?slowBoard=square` left out or in; every other switch is the address's). Seconds are after the stand; the stick is over from 1.0 to 2.0 in all of them.
 * - `plain`: nothing more.
 * - `pump`: the owner's: L2 held (Crouch) from 2.2, R2 (Compress) pressed 0.5 s of every 1.05 from 2.7 on.
 * - `foot`: the button of the back foot from 3.0 to 3.5 and from 5.0 to 5.5, the stick centred.
 * - `footturn`: the same button from 3.0 to 3.6 with the stick out to the other side from 3.0 to 4.0.
 * - `front`: the front pump pressed at 3.0, 4.0 and 5.0.
 * - `up`: with Compress as the stance: it is let go with the stick at 2.0 (`comeUp=quick`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const ACTS = ['plain', 'pump', 'foot', 'footturn', 'front', 'up'];
const SCRIPTS = (process.env.SCRIPTS ?? '').split(',').filter(Boolean).map((s) => s.trim().split(':'));
for (const s of SCRIPTS) if (s.length !== 4 || !ACTS.includes(s[2]) || !['off', 'sq'].includes(s[3])) throw new Error(`not a script of M6: ${s.join(':')}`);
interface Kept { side: number; act: string; square: boolean; n: number }
const kept = new WeakMap<object, Kept>();
let made = 0;
const place = RideSession.prototype.place;
RideSession.prototype.place = function (this: RideSession, ...args: Parameters<RideSession['place']>) {
  // The ride script places one surfer after the other, in the order of its scripts, wave by wave.
  if (!kept.has(this)) { const [, side, act, arm] = SCRIPTS[made % SCRIPTS.length]; kept.set(this, { side: side === 'left' ? 1 : -1, act, square: arm === 'sq', n: -1 }); made += 1; }
  return place.apply(this, args);
};
const step = RideSession.prototype.step;
RideSession.prototype.step = function (this: RideSession, ...args: Parameters<RideSession['step']>) {
  const k = kept.get(this)!;
  if (k.n >= 0) k.n += 1;
  (this.rider as Any).waterBalance.squares = k.square;
  const { n, act } = k;
  const from = (a: number, b = Number.POSITIVE_INFINITY): boolean => n >= Math.round(a * 60) && n < b * 60 - 1e-6;
  const input: Any = { ...args[2] };
  if (act === 'pump' && from(2.2)) { input.crouch = 1; if (from(2.7) && (n - 162) % 63 < 30) input.compress = 1; }
  if (act === 'foot' && (from(3, 3.5) || from(5, 5.5))) input.backFoot = true;
  if (act === 'footturn' && from(3, 4)) { input.steer = -k.side; if (from(3, 3.6)) input.backFoot = true; }
  if (act === 'front' && (n === 180 || n === 240 || n === 300)) input.frontPump = true;
  if (act === 'up' && from(2)) delete input.compress;
  args[2] = input;
  const out = step.apply(this, args);
  if (k.n < 0 && this.phase === 'standing') k.n = 0;
  return out;
};
