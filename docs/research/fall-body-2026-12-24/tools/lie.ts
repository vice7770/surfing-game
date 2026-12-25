/** Lying on still water: where the drawn head, neck and chest are beside the physics' own, m over the deck and over the water. Env: OPTS (JSON). */
import { Quaternion, Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { deckHeight } from '../../../../src/physics/riderPosture';
import { RideSession } from '../../../../src/physics/RideSession';
import { STEP } from './common';
import { DrawnSurfer } from './drawn';
const opts = JSON.parse(process.env.OPTS ?? '{}');
for (const paddle of [false, true]) {
  const water = new PlaneWater({ depth: 6 }), s = new RideSession(opts), who = new DrawnSurfer(s, opts), v = new Vector3(), q = new Quaternion();
  s.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  if (process.argv.includes('names') && !paddle) console.log([...who.bones.keys()].filter((n) => /head|neck|spine/i.test(n)).join(' '));
  for (let n = 1; n <= 360; n += 1) {
    s.step(STEP, water, { paddle, popUp: false, steer: 0 }); const d = who.draw(n * STEP, { paddle });
    if (n % 72) continue;
    q.copy(s.board.orientation).invert();
    const at = (p: number[] | Vector3) => { v.copy(Array.isArray(p) ? new Vector3(...p) : p); const over = v.y - water.surfaceAt(v.x, v.z); v.sub(s.board.position).applyQuaternion(q).add(s.board.shape.centerOfMass as Vector3); return `z ${v.z.toFixed(2)} deck +${(v.y - deckHeight(s.board.shape, v.z)).toFixed(2)} water ${over >= 0 ? '+' : ''}${over.toFixed(2)}`; };
    console.log(paddle ? 'paddling' : 'still   ', (n * STEP).toFixed(1), '| physics head', at(s.renderPoint(2, new Vector3())), 'chest', at(s.renderPoint(1, new Vector3())), '| drawn head joint', at(d.head), 'crown', at(d.top), 'neck', at(d.neck), 'chest', at(d.chest), 'hips', at(d.hips));
  }
}
