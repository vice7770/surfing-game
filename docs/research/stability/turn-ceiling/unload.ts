/**
 * Why the feet lose the board on the way into a fast turn: a player's hands on level water as in `hands.ts`, at 9, 10.5 and 12 m/s, with everything that carries the surfer written down, and
 * arms that take one suspect away at a time. A push along the nose as strong as the straight drag. Needs the bundle made changeable by `bundle.sh`.
 *   env SPEEDS=9,10.5,12 HANDS=stand,crouch,compress,r2>crouch CAPS=0,45,50 OUT_S=1,1.4 LET=0.6 AFTER=1.5 (s ridden on after the stick) BACK=0.1 (s the stick takes back) ARMS=<list> OUT=<f> node …/unload.mjs
 *   arms:  base                 the game with the cap
 *          in<deg/s>            the lean asked is let grow no quicker than this once it is over 20 deg
 *          legs                 the legs held at their length, 20 times stiffer (no fold, no spring)
 *          yaw, pitch, roll     the board's turning about that axis calmed from outside (what is quicker than 0.3 s taken off with a time of 0.05 s): is it that swing?
 *          heave                the same for board and surfer up and down
 *          wait<load>           the lean asked stands still while the feet carry less than <load>/100 body weights, and grows at 100 deg/s else
 *          last<deg/s>          free up to 15 deg under the cap, no quicker than this from there
 *          soft<ms>             the pace of the lean asked falls with what is left of it: the smaller of the game's own and (cap - asked) / <ms>, 8 deg/s at least
 *          two<deg>_<ms>        in two parts: free up to <deg>, and the rest <ms> after the stick went out
 *          gap<deg>             the lean asked is never more than this ahead of the lean the body has
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, G, STEP, holdLean, read, riderOptions, session, tow, type Any, type Hold } from './lab';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', E.EXTRA ?? ''), rules = globalThis as Any, water = new PlaneWater({ depth: 6 }), f = new Vector3();
const list = (x: string | undefined, d: string): string[] => (x ?? d).split(',');
export const COLUMNS = ['t', 'asked', 'lean', 'roll', 'load', 'need', 'legs', 'legRate', 'push', 'deckUp', 'bodyUp', 'rollRate', 'leanRate', 'pull', 'pitch', 'slip', 'speed', 'reserve', 'rest', 'sink', 'wet', 'felt'];
const lines: string[] = [JSON.stringify({ columns: COLUMNS })], HAND = 0.1;
if (!rules.__turnRules) throw new Error('the bundle is not made changeable: bundle.sh');
function ride(hands: string, speed: number, out: number, cap: number, arm: string): Any {
  const s = session(options, speed, water), rider = s.rider as Any;
  const hold: Hold = { on: false, lean: 0, rate: 3, torque: 0, time: 0, rail: Number.NaN, seek: 0, moment: 0, calm: 0, yaw: 0 };
  holdLean(s, hold);
  const h = { stick: 0, r2: hands === 'compress' || hands.startsWith('r2') ? 1 : 0, l2: hands.endsWith('crouch') ? 1 : 0 };
  const input = (): Any => ({ paddle: false, steer: h.stick, ...(h.l2 > 0 ? { crouch: h.l2 } : {}), ...(h.r2 > 0 ? { compress: h.r2 } : {}) });
  rules.__turnRules(48, cap);
  let push = 0;
  for (let i = 0; i < 60; i += 1) { s.step(STEP, water, input()); const p = tow(s, speed, STEP); if (i >= 40) push += p / 20; }
  const rows: number[][] = [], long = rider.legLength as number, slow = arm.startsWith('in') ? Number(arm.slice(2)) : 0;
  const mean = [0, 0, 0, 0], axis = new Vector3(), nose = new Vector3();
  let v0 = s.board.velocity.y, b0 = rider.velocity.y, asked = 20, load = 1;
  for (let i = 1; i <= Math.round((out + Number(E.AFTER ?? 1.5)) / STEP); i += 1) {
    const t = i * STEP, go = (now: number, to: number, over = HAND): number => now + Math.max(-STEP / over, Math.min(STEP / over, to - now));
    h.stick = go(h.stick, t <= out ? 1 : 0, t <= out ? HAND : Number(E.BACK ?? HAND)); if (hands.startsWith('r2') && t > Number(E.LET ?? 0.6)) h.r2 = go(h.r2, 0);
    if (slow) { if (t > 0.15) asked = Math.min(cap || 45, asked + slow * STEP); rules.__turnRules(48, Math.min(cap || 45, asked)); }
    if (arm.startsWith('wait')) { if (load >= Number(arm.slice(4)) / 100) asked = Math.min(cap || 45, asked + 100 * STEP); rules.__turnRules(48, asked); }
    const most = cap || 45;
    if (arm.startsWith('last')) { if (t > 0.15 && (rider.bank.angle as number) * DEG > most - 25) asked = Math.min(most, Math.max(asked, most - 15) + Number(arm.slice(4)) * STEP); rules.__turnRules(48, Math.max(most - 15, asked)); }
    if (arm.startsWith('soft')) { const own = t <= STEP ? 0 : Math.min(asked, Math.abs(rider.leanAsked ?? 0) * DEG); asked = Math.min(most, own + Math.max(8, (most - own) / Number(arm.slice(4)) * 1000) * STEP); rules.__turnRules(48, Math.max(0.5, asked)); }
    if (arm.startsWith('two')) { const [first, late] = arm.slice(3).split('_').map(Number); rules.__turnRules(48, t * 1000 < late ? Math.min(first, most) : most); }
    if (arm.startsWith('gap')) rules.__turnRules(48, Math.max(12, Math.min(most, Math.abs(rider.bank.angle as number) * DEG + Number(arm.slice(3)))));
    if (arm === 'legs') hold.leg = { at: long, rate: 0 };
    s.step(STEP, water, input());
    if (!rider.attached) break;
    f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(push * STEP); s.board.velocity.add(f); rider.velocity.add(f);
    const w = s.board.angularVelocity as Vector3, k = ['yaw', 'pitch', 'roll', 'heave'].indexOf(arm);
    if (k >= 0) {
      nose.set(0, 0, 1).applyQuaternion(rider.heading);
      if (k === 0) axis.set(0, 1, 0); else if (k === 1) axis.set(1, 0, 0).applyQuaternion(rider.heading); else axis.copy(nose);
      const now = k === 3 ? s.board.velocity.y : w.dot(axis); mean[k] += (now - mean[k]) * (1 - Math.exp(-STEP / 0.3));
      const off = (now - mean[k]) * (1 - Math.exp(-STEP / 0.05));
      if (k === 3) { s.board.velocity.y -= off; rider.velocity.y -= off; } else w.addScaledVector(axis, -off);
    }
    const r = read(s); load = r.load;
    rows.push([t, rider.leanAsked * DEG, r.lean, r.rail, r.load, rider.legLoad / rider.mass / G, r.legs, rider.leg.rate, r.press * 1000, (s.board.velocity.y - v0) / STEP / G, (rider.velocity.y - b0) / STEP / G, w.dot(rider.rollAxis) * DEG,
      (rider.bank.rate ?? 0) * DEG, r.pull, r.pitch, r.slip, r.ground, rider.balanceReserve, r.rest, r.sink, r.wet, r.body].map((x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : 0)));
    v0 = s.board.velocity.y; b0 = rider.velocity.y;
  }
  return { fell: rider.attached ? null : rows.length * STEP, cause: rider.attached ? null : rider.fallTest, rows };
}
for (const arm of list(E.ARMS, 'base')) for (const speed of list(E.SPEEDS, '9,10.5,12').map(Number)) for (const cap of list(E.CAPS, '0,45,50').map(Number)) for (const hands of list(E.HANDS, 'stand,crouch,compress,r2>crouch')) for (const out of list(E.OUT_S, '1.4').map(Number))
  lines.push(JSON.stringify({ arm, speed, cap, hands, out, ...ride(hands, speed, out, cap, arm) }));
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
