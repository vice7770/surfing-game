/** Boards alone in the air for 10 s, 300 directions: how many are no number at the end? */
import { Quaternion, Vector3 } from 'three';
import { BoardBody } from '../src/physics/BoardBody';
import { PlaneWater } from '../src/physics/PlaneWater';
import { seededRandom } from '../src/wave/random';
const random = seededRandom(5, 11), water = new PlaneWater();
for (const rate of [10, 12, 14, 18]) { let lost = 0, first = Infinity; for (let n = 0; n < 300; n += 1) { const board = new BoardBody() as any, u = 2 * random() - 1, a = 2 * Math.PI * random(), r = Math.sqrt(1 - u * u); board.place(new Vector3(0, 900, 0), new Quaternion(), new Vector3(), new Vector3(r * Math.cos(a), u, r * Math.sin(a)).multiplyScalar(rate)); for (let i = 1; i <= 600; i += 1) { board.step(1 / 60, water); if (!Number.isFinite(board.angularVelocity.length())) { lost += 1; first = Math.min(first, i / 60); break; } } } console.log(`${rate} rad/s: ${lost} of 300 are no number after 10 s, the first after ${first.toFixed(1)} s`); }
