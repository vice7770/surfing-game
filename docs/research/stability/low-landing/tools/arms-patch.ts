import '../../../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { RideSession } from '../../../../../src/physics/RideSession';

/**
 * Several surfers of the stability report's ride script in one sea, each with its own arm and its own hands. A script is `crouch:left:plain:low`: the stance and the side of the ride script, what else the
 * hands do, and the arm. Riders on the Canyon read the water and never push it, so the arms of one wave ride the same water.
 *
 * The arms: `off` is `standRise=gentle`, `low` is `standRise=low`, `sq` and `lowsq` the same two with `slowBoard=square`. The address has to have `standRise=low` or `gentle` and `waterPicture=face`.
 *
 * The hands (s after the stand; the ride script's own stick is over from TURN_AT for TURN_FOR):
 * - `plain`: the ride script's.
 * - `pump<t><i|r>`: the owner's: L2 (Crouch) held from the stand, R2 (Compress) from 0.<t> to 1.2, then 1.0 s of every 1.3 from 1.5 on. `i`: at once; `r`: each over 0.2 s, down and up.
 * - `foot`: the button of the back foot from 0.6 to 1.4 (it starts to count at 0.8), with `backFoot=press` in the address.
 * - `front<t>`: the front pump pressed once at 0.<t>.
 * Before the hands: `h`: Crouch held already at the stand, as a trigger held through the pop-up gives it (the ride script's is from 0.2); `k`: pressed at the stand by a key, over 0.2 s; `e<t>`: the stick is over from 0.<t> for one second instead (`he2plain`, `e2pump2i`).
 *
 * `<OUT>.legs`: of each surfer, up to 1.5 s after the stand and to the end, the least and the most of the leg's extension and rest and of the body's height over the feet along the leg, m.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const HANDS = /^([hk]?)(?:e([0-9]))?(plain|foot|pump([0-9])([ir])|front([0-9]))$/;
const SCRIPTS = (process.env.SCRIPTS ?? '').split(',').filter(Boolean).map((s) => s.trim());
const words = SCRIPTS.map((s) => {
  const [, side, hands, arm] = s.split(':');
  const m = HANDS.exec(hands ?? '');
  if (!m || !['off', 'low', 'sq', 'lowsq'].includes(arm)) throw new Error(`not a script of these: ${s}`);
  return { side: side === 'left' ? 1 : side === 'right' ? -1 : 0, held: m[1], stick: m[2] === undefined ? undefined : Number(m[2]) / 10, act: m[3].replace(/[0-9].*$/, ''), at: Number(m[4] ?? m[6] ?? 0) / 10, ramp: m[5] === 'r', low: arm.startsWith('low'), square: arm.endsWith('sq') };
});
interface Kept { n: number; i: number; crouch: number; compress: number; legs: number[][] }
const kept = new WeakMap<object, Kept>();
const all: Kept[] = [];
const place = RideSession.prototype.place;
RideSession.prototype.place = function (this: RideSession, ...args: Parameters<RideSession['place']>) {
  // The ride script places one surfer after the other, in the order of its scripts, wave by wave.
  if (!kept.has(this)) {
    const k: Kept = { n: -1, i: all.length, crouch: 0, compress: 0, legs: [0, 1].map(() => [9, -9, 9, -9, 9, -9]) };
    kept.set(this, k);
    all.push(k);
    const w = words[k.i % words.length];
    const rider = this.rider as Any;
    if (rider.waterBalance === undefined || !rider.riseGentle) throw new Error('the address needs standRise=low or gentle, and waterPicture=face');
    rider.landsLow = w.low;
    rider.waterBalance.squares = w.square;
  }
  return place.apply(this, args);
};
const step = RideSession.prototype.step;
RideSession.prototype.step = function (this: RideSession, ...args: Parameters<RideSession['step']>) {
  const k = kept.get(this)!;
  const w = words[k.i % words.length];
  const rider = this.rider as Any;
  // The time since the stand as the ride script counts it: the first step after the one that stood is 1/60 s after it.
  if (k.n >= 0) k.n += 1;
  if (k.n >= 0 && this.phase === 'standing') {
    const t = k.n / 60 + 1e-9;
    const over = (a: number, b = Number.POSITIVE_INFINITY): boolean => t >= a && t < b;
    const input: Any = { ...args[2] };
    if (w.stick !== undefined) { input.steer = over(w.stick, w.stick + 1) ? w.side : 0; }
    if (w.held) input.crouch = w.held === 'h' ? 1 : Math.min(1, k.n / 12);
    if (w.act === 'pump') {
      const pressed = over(w.at, 1.2) || (t >= 1.5 && (t - 1.5) % 1.3 < 1);
      const go = (value: number, held: boolean): number => (w.ramp ? Math.max(0, Math.min(1, value + (held ? 1 : -1) / 12)) : held ? 1 : 0);
      k.crouch = go(k.crouch, true);
      k.compress = go(k.compress, pressed);
      input.crouch = k.crouch;
      if (k.compress > 0) input.compress = k.compress; else delete input.compress;
    }
    if (w.act === 'foot' && over(0.6, 1.4)) input.backFoot = true;
    if (w.act === 'front' && k.n === Math.round(w.at * 60)) input.frontPump = true;
    // A stick or a stance that isn't a number throws the surfer to NaN, and the water stops the whole sea there.
    for (const x of [input.steer, input.crouch ?? 0, input.compress ?? 0]) if (!Number.isFinite(x)) throw new Error(`${SCRIPTS[k.i % words.length]}: not a number in ${JSON.stringify(input)}`);
    args[2] = input;
  }
  const out = step.apply(this, args);
  if (k.n < 0 && this.phase === 'standing') k.n = 0;
  if (k.n >= 0 && rider.attached && this.phase === 'standing') {
    const { extension, rest, height } = rider.leg;
    for (const row of k.n <= 90 ? k.legs : [k.legs[1]]) [extension, rest, height + extension].forEach((x, j) => { row[2 * j] = Math.min(row[2 * j], x); row[2 * j + 1] = Math.max(row[2 * j + 1], x); });
  }
  return out;
};
process.on('exit', () => {
  if (!process.env.OUT) return;
  writeFileSync(`${process.env.OUT}.legs`, all.filter((k) => k.n >= 0).map((k) => JSON.stringify({ wave: Math.floor(k.i / words.length) + 1, script: SCRIPTS[k.i % words.length], legs: k.legs.map((row) => row.map((x) => Number(x.toFixed(4)))) })).join('\n'));
});
