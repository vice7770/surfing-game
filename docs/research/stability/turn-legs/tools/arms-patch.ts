import '../../../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { RideSession } from '../../../../../src/physics/RideSession';

/**
 * Several surfers of the stability report's ride script in one sea, each with its own arm and its own hands, after order 11's (`../../low-landing/tools/arms-patch.ts`, whose hands `plain` and `pump`
 * and whose arms `off`, `low`, `sq`, `lowsq` mean the same here, so that its rows are the other side of a pair). A script is `crouch:left:pump3i:turn`: the stance and the side of the ride script, what
 * the hands do, and the arm. Riders on the Canyon read the water and never push it, so the arms of one wave ride the same water.
 *
 * **The arms** are words put together: `low` (`standRise=low`, else `gentle`), then `turn`, `rise` or `crouch` (`legPace`, else `feet`) or `step`, `once` or `grow`, then `sq` (`slowBoard=square`); `off` is none of them. `step` is `crouch` with today's pace from the step on that L2 is let go in the middle of a way up; `once` is `crouch` with the pace of a way up kept when the stick comes back too. `grow` is
 * `turn` without its rule for the quick way up: a stance counts as let go for as long as the slower legs still come up from it, as on the bench. The address has to have `standRise=low` or `gentle`,
 * `legPace=turn`, `rise`, `crouch` or `feet`, and `waterPicture=face`.
 *
 * **The hands** (s after the stand; L2 is Crouch, held from 0.2 s, and none for a script `none:…`; R2 is Compress; the ride script's own stick is over from 1.0 to 2.0 s; a number is in tenths of a second):
 * - `plain`: the ride script's.
 * - `pump<t><i|r>`: the owner's: L2 from the stand, R2 from t to 1.2, then 1.0 s of every 1.3 from 1.5 on. `i`: at once; `r`: each over 0.2 s, down and up.
 * - `to<t>`: R2 from 0.3 s (with `h` from the stand) to t. `on<t>`: R2 from t on. `gap<t>`: R2 from 0.3 s, let go at t for 0.3 s, and pressed again. With an `r` at the end each over 0.2 s.
 * In front of them: `h`: L2 held already at the stand; `k`: pressed there by a key, over 0.2 s. Then `e<t>`: the stick is over from t for one second; `m`: two turns, from 1.0 to 1.7 s and from 3.5 to 4.7 s the other way.
 * After them: `F<t>`: the button of the back foot from t for 0.8 s, with `backFoot=press` in the address; `P<t>`: the front pump pressed once at t; `L<t>`: L2 let go at t and not held again. `he2to4`, `mpump3i`, `pump3iF10`, `to12P13`, `to12L16`.
 *
 * `<OUT>.legs`: of each surfer, up to 1.5 s after the stand and to the end, the least and the most of the leg's extension and rest and of the body's height over the feet along the leg, m; and when the
 * quick way up began and ended, s after the stand.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const ARM = /^(?:off|(low)?(turn|rise|crouch|step|once|grow)?(sq)?)$/;
const HANDS = /^([hk]?)(m|e[0-9]+)?(plain|pump([0-9])([ir])|(to|on|gap)([0-9]+)(r?))(?:F([0-9]+))?(?:P([0-9]+))?(?:L([0-9]+))?$/;
const SCRIPTS = (process.env.SCRIPTS ?? '').split(',').filter(Boolean).map((s) => s.trim());
const tenths = (s: string | undefined): number | undefined => (s === undefined ? undefined : Number(s) / 10);
const words = SCRIPTS.map((s) => {
  const [stance, way, hands, arm] = s.split(':');
  const m = HANDS.exec(hands ?? ''), a = arm ? ARM.exec(arm) : null;
  if (!m || !a) throw new Error(`not a script of these: ${s}`);
  const [, held, turn, act, pumpAt, pumpHow, press, pressAt, pressHow, foot, front, loose] = m;
  return {
    l2: stance === 'crouch', side: way === 'left' ? 1 : way === 'right' ? -1 : 0, held, turns: turn === 'm' ? [[1, 1.7, 1], [3.5, 4.7, -1]] : turn ? [[Number(turn.slice(1)) / 10, Number(turn.slice(1)) / 10 + 1, 1]] : undefined,
    act: act === 'plain' ? 'plain' : press ?? 'pump', at: tenths(pumpAt ?? pressAt) ?? 0, ramp: pumpHow === 'r' || pressHow === 'r', foot: tenths(foot), front: tenths(front), loose: tenths(loose), low: !!a[1], legs: a[2], square: !!a[3],
  };
});
interface Kept { n: number; i: number; crouch: number; compress: number; legs: number[][]; ups: number[][] }
const kept = new WeakMap<object, Kept>();
const all: Kept[] = [];
const place = RideSession.prototype.place;
RideSession.prototype.place = function (this: RideSession, ...args: Parameters<RideSession['place']>) {
  // The ride script places one surfer after the other, in the order of its scripts, wave by wave.
  if (!kept.has(this)) {
    const k: Kept = { n: -1, i: all.length, crouch: 0, compress: 0, legs: [0, 1].map(() => [9, -9, 9, -9, 9, -9]), ups: [] };
    kept.set(this, k);
    all.push(k);
    const w = words[k.i % words.length];
    const rider = this.rider as Any;
    if (rider.waterBalance === undefined || !rider.riseGentle || !rider.legsWait || !rider.comesUp) throw new Error('the address needs standRise=low or gentle, legPace=turn, rise, crouch or feet, comeUp=quick and waterPicture=face');
    if (w.foot !== undefined && !rider.press) throw new Error('the back foot needs backFoot=press in the address');
    rider.landsLow = w.low;
    rider.legsSlow = w.legs !== undefined;
    rider.foldsSlow = w.legs === 'turn' || w.legs === 'grow';
    rider.slowInCrouch = w.legs === 'crouch' || w.legs === 'step' || w.legs === 'once';
    rider.keepsPace = w.legs === 'once';
    if (w.legs === 'step') Object.defineProperty(rider, 'wayInCrouch', { get: () => rider.crouch > 0, set: () => {} });
    if (w.legs === 'grow') Object.defineProperty(rider.oldLegs, 'on', { get: () => false, set: () => {} });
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
  const t = k.n / 60 + 1e-9;
  if (k.n >= 0 && this.phase === 'standing') {
    const over = (a: number, b = Number.POSITIVE_INFINITY): boolean => t >= a && t < b;
    const go = (value: number, held: boolean): number => (w.ramp ? Math.max(0, Math.min(1, value + (held ? 1 : -1) / 12)) : held ? 1 : 0);
    const input: Any = { ...args[2] };
    if (w.turns) { const on = w.turns.find(([a, b]) => over(a, b)); input.steer = on ? w.side * on[2] : 0; }
    if (w.held && w.l2) input.crouch = w.held === 'h' ? 1 : Math.min(1, k.n / 12);
    if (w.act !== 'plain') {
      const from = w.held === 'h' ? 0 : 0.3;
      const pressed = w.act === 'pump' ? over(w.at, 1.2) || (t >= 1.5 && (t - 1.5) % 1.3 < 1) : w.act === 'to' ? over(from, w.at) : w.act === 'on' ? over(w.at) : over(from, w.at) || over(w.at + 0.3);
      if (w.act === 'pump' && w.l2) { k.crouch = go(k.crouch, true); input.crouch = k.crouch; }
      k.compress = go(k.compress, pressed);
      if (k.compress > 0) input.compress = k.compress; else delete input.compress;
    }
    if (w.loose !== undefined && over(w.loose)) delete input.crouch;
    if (w.foot !== undefined && over(w.foot, w.foot + 0.8)) input.backFoot = true;
    if (w.front !== undefined && k.n === Math.round(w.front * 60)) input.frontPump = true;
    // A stick or a stance that isn't a number throws the surfer to NaN, and the water stops the whole sea there.
    for (const x of [input.steer, input.crouch ?? 0, input.compress ?? 0]) if (!Number.isFinite(x)) throw new Error(`${SCRIPTS[k.i % words.length]}: not a number in ${JSON.stringify(input)}`);
    args[2] = input;
  }
  const out = step.apply(this, args);
  if (k.n < 0 && this.phase === 'standing') k.n = 0;
  if (k.n >= 0 && rider.attached && this.phase === 'standing') {
    const { extension, rest, height } = rider.leg;
    for (const row of k.n <= 90 ? k.legs : [k.legs[1]]) [extension, rest, height + extension].forEach((x, j) => { row[2 * j] = Math.min(row[2 * j], x); row[2 * j + 1] = Math.max(row[2 * j + 1], x); });
    const last = k.ups[k.ups.length - 1];
    if (rider.comingUp && (!last || last.length === 2)) k.ups.push([Number(t.toFixed(3))]);
    else if (!rider.comingUp && last?.length === 1) last.push(Number(t.toFixed(3)));
  }
  return out;
};
process.on('exit', () => {
  if (!process.env.OUT) return;
  writeFileSync(`${process.env.OUT}.legs`, all.filter((k) => k.n >= 0).map((k) => JSON.stringify({ wave: Math.floor(k.i / words.length) + 1, script: SCRIPTS[k.i % words.length], legs: k.legs.map((row) => row.map((x) => Number(x.toFixed(4)))), ups: k.ups })).join('\n'));
});
