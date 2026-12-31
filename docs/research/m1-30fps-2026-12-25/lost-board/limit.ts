/** Boards alone in the air for 10 s, 300 directions of the spin at each rate: does the spin's energy grow without end around the limit of 10 rad/s? */
import { Quaternion, Vector3 } from 'three';
import { BoardBody } from '../src/physics/BoardBody';
import { PlaneWater } from '../src/physics/PlaneWater';
import { seededRandom } from '../src/wave/random';
const random = seededRandom(5, 11), water = new PlaneWater();
const energy = (b: any) => b.kineticEnergy() - 0.5 * b.mass * b.velocity.lengthSq();
for (const rate of [6, 8, 9, 10, 11, 12, 14, 18]) {
  const by: number[][] = [], most: number[] = [];
  for (let n = 0; n < 300; n += 1) {
    const board = new BoardBody() as any, u = 2 * random() - 1, a = 2 * Math.PI * random(), r = Math.sqrt(1 - u * u);
    board.place(new Vector3(0, 900, 0), new Quaternion(), new Vector3(), new Vector3(r * Math.cos(a), u, r * Math.sin(a)).multiplyScalar(rate));
    const e = energy(board), row: number[] = []; let top = rate;
    for (let i = 1; i <= 600; i += 1) { board.step(1 / 60, water); top = Math.max(top, board.angularVelocity.length()); if (i === 60 || i === 180 || i === 600) row.push(energy(board) / e); }
    by.push(row); most.push(top);
  }
  const q = (k: number, s: number) => { const v = by.map((row) => row[k]).sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(s * v.length))].toFixed(3); };
  console.log(`${rate} rad/s: energy after 1 s, 3 s, 10 s: half ${q(0, 0.5)} ${q(1, 0.5)} ${q(2, 0.5)}; most ${q(0, 1)} ${q(1, 1)} ${q(2, 1)}; fastest turn ${Math.max(...most).toFixed(1)} rad/s`);
}
