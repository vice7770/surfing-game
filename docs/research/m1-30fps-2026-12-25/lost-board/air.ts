/** A board alone in the air, far over still water: what becomes of its spin. */
import { Quaternion, Vector3 } from 'three';
import { BoardBody } from '../src/physics/BoardBody';
import { PlaneWater } from '../src/physics/PlaneWater';
type Any = any;
const f = (v: number, n = 2) => (Number.isFinite(v) ? (Math.abs(v) > 1e6 ? v.toExponential(1) : v.toFixed(n)) : String(v));
const water = new (PlaneWater as Any)({ height: -500, depth: 50 });
console.log('inertia about its own axes (across, up, along), kg m²:', ((new BoardBody() as Any).shape.inertia as number[]).map((v) => f(v, 3)).join(' '), ' substeps', (new BoardBody() as Any).substeps);
for (const spin of [[3, 0, 3], [6, 2, 6], [8, 3, 8], [10, 5, 10], [12, 12, 12], [15, 5, 15], [20, 5, 20], [30, 10, 30]]) {
  const board = new BoardBody() as Any;
  board.plateAllowed = false;
  board.place(new Vector3(0, 100, 0), new Quaternion(), new Vector3(0, 0, 0), new Vector3(...(spin as [number, number, number])));
  const said: string[] = [], first = Math.hypot(...spin);
  let gone = '';
  const energy = () => board.kineticEnergy() - 0.5 * board.mass * board.velocity.lengthSq(), e0 = (board.updateRotation(), energy());
  for (let step = 1; step <= 180; step += 1) {
    board.step(1 / 60, water);
    const w = board.angularVelocity.length();
    if (!Number.isFinite(w)) { gone = `, no number after ${f(step / 60)} s`; break; }
    if ([15, 30, 60, 90, 120, 180].includes(step)) said.push(`${f(step / 60)} s ${f(w, 1)} (energy x ${f(energy() / e0, 2)})`);
  }
  console.log(`spin ${f(first, 1)} rad/s (${spin}): ${said.join(', ')}${gone}`);
}
