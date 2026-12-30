/**
 * Does the plant of the balance's picture answer a force on the hull as the game does? A surfer in a low turn on level water is copied at a tick; one copy rides the tick as it is, the others with 10 N m more roll moment, 30 N more side force or
 * 10 N m more yaw moment on the board all through it. What that adds to the four states of the law, beside `Answer`'s.
 *   env ADDRESS SPEEDS AMOUNTS HANDS
 */
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { railPull } from '../../../../../src/physics/predictiveBalance';
import { LAW_STATES } from '../../../../../src/physics/waterLaw';
import { COLUMNS, rowOf } from '../../turn-force/tools/rows';
import { Answer, Hull, optionsOf, type Any, type At } from './hull';

const E = process.env, STEP = 1 / 60, RAD = Math.PI / 180, nums = (v: string): number[] => v.split(',').map(Number), options = optionsOf(readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? '')), water = new PlaneWater({ depth: 6 }), sea = { water } as Any;
const I = Object.fromEntries(COLUMNS.map((c, i) => [c, i])) as Record<string, number>, W = COLUMNS.length, f = new Vector3(), answer = new Answer((new RideSession(options).rider as Any).waterBalance.water.weights);
const read = (s: Any, input: Any): { x: number[]; at: (c: string) => number } => {
  const row = new Float32Array(W); rowOf(sea, s, 0, undefined, input, row, 0); const at = (c: string): number => row[I[c]], q = [0, 1, 2, 3, 4, 5, 6].map((i) => at(`s${i}`));
  return { x: [q[0] - q[5], q[1] - q[6], q[0], q[1], q[2] - q[4], -Math.atan2(at('side'), Math.max(1, at('forward')))], at };
};
const F = [[10, 0, 0], [0, 30, 0], [0, 0, 10]], name = ['yaw', 'side', 'roll', 'the other hull'];
// The fourth copy rides the tick on the repaired hull. Beside it what the two hulls' forces differ by, set down as the board lies, through `Answer`.
const text = readFileSync(E.ADDRESS!, 'utf8').trim().replace(/&wallGlide=[^&]*/, ''), hulls = [new Hull(optionsOf(`${text}&wallGlide=on`)), new Hull(optionsOf(text))], nose = new Vector3();
for (const speed of nums(E.SPEEDS!)) for (const hands of E.HANDS!.split(',')) for (const amount of nums(E.AMOUNTS!)) {
  const s = new RideSession(options) as Any; s.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water); const r = s.rider, b = s.board, hold = { stick: 0, r2: hands === 'compress' ? 1 : 0, l2: hands === 'crouch' ? 1 : 0 };
  const input = (): Any => ({ paddle: false, steer: hold.stick, ...(hold.l2 > 0 ? { crouch: hold.l2 } : {}), ...(hold.r2 > 0 ? { compress: hold.r2 } : {}) });
  for (let i = 0; i < 60; i += 1) { s.step(STEP, water, input()); f.set(0, 0, 1).applyQuaternion(r.heading); const miss = speed - b.velocity.dot(f); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss); }
  const got = [...F, 0].map(() => [0, 1, 2, 3].map(() => [] as number[])), told = [...F, 0].map(() => [0, 1, 2, 3].map(() => [] as number[])); let lean = 0, v = 0, n = 0;
  for (let i = 0; i < 110 && r.attached; i += 1) {
    hold.stick = Math.min(amount, hold.stick + STEP / 0.1);
    if (i >= 40 && i % 10 === 0) {
      const from = read(s, hold), ask = Math.abs(from.at('ask')) * RAD, speedNow = from.at('forward'); let rail = ask; for (let k = 0; k < 2; k += 1) rail = Math.atan(Math.tan(ask) / railPull(speedNow, rail)); rail = Math.min(12 * RAD, rail);
      const g = answer.at(Math.min(10.5, speedNow), from.at('depth'), rail);
      // A step's senses are those it began with, so the state after a tick is read from the next step, ridden without the force; the slide is the step's own.
      const after = (c: Any): number[] => { const slide = read(c, hold).x[5]; delete c.board.applyFoils; if (!b.steep) { c.board.steep = undefined; c.board.steepSquare = 0; c.board.steepColumn = false; } c.step(STEP, water, input()); const x = read(c, hold).x; x[5] = slide; return x; };
      const ride = (force?: number[]): number[] => {
        const c = forkOf(s, [water, b.shape]) as Any, board = c.board;
        if (force) {
          const own = Object.getPrototypeOf(board).applyFoils, ahead = new Vector3();
          board.applyFoils = function kicked(this: Any, ...a: Any[]) { own.apply(this, a); ahead.set(0, 0, 1).applyQuaternion(this.orientation); const ft = this.foilTotals; ft[3] += force[2] * ahead.x; ft[4] += force[2] * ahead.y - force[0]; ft[5] += force[2] * ahead.z; ft[0] -= force[1] * f.z; ft[2] += force[1] * f.x; };
        }
        c.step(STEP, water, input()); return after(c);
      };
      f.set(0, 0, 1).applyQuaternion(r.heading); const base = ride();
      F.forEach((force, j) => { const x = ride(force); LAW_STATES.forEach((q, k) => { got[j][k].push((x[q] - base[q]) / STEP); told[j][k].push(force.reduce((sum, w, m) => sum + w * g[q][m], 0) / STEP); }); });
      const other = forkOf(s, [water, b.shape]) as Any; other.board.steepSquare = 1; other.board.steepColumn = true; other.board.steep = { cross: true, column: 0 }; other.step(STEP, water, input());
      const x = after(other), x0 = from.x, state: At = { roll: x0[0], rollRate: x0[1], turn: x0[4], slip: x0[5], speed: speedNow }, trim = Math.asin(nose.set(0, 0, 1).applyQuaternion(b.orientation).y);
      const [p, o] = hulls.map((h) => h.here(state, -b.centerOfMass.y, trim, from.at('copz'))), force = [p.yaw - o.yaw, p.side - o.side, p.roll - o.roll];
      LAW_STATES.forEach((q, k) => { got[3][k].push((x[q] - base[q]) / STEP); told[3][k].push(force.reduce((sum, w, m) => sum + w * g[q][m], 0) / STEP); });
      lean += Math.abs(from.x[2]) / RAD; v += speedNow; n += 1;
    }
    s.step(STEP, water, input());
  }
  const mid = (a: number[]): string => { const q = [...a].sort((p, t) => p - t); return q.length ? q[Math.floor(q.length / 2)].toFixed(2) : '-'; };
  console.log(`${hands} ${speed} m/s stick ${amount}: ${n} ticks, lean ${(lean / n).toFixed(0)}, ${(v / n).toFixed(1)} m/s`);
  name.forEach((_, j) => console.log(`   ${name[j]}: roll ${mid(got[j][0])} / ${mid(told[j][0])}, lean ${mid(got[j][1])} / ${mid(told[j][1])}, turn ${mid(got[j][2])} / ${mid(told[j][2])}, slip ${mid(got[j][3])} / ${mid(told[j][3])}`));
}
