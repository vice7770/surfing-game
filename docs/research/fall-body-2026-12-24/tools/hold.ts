/** Still water: a surfer beside the board, under, the hands on it: the heights of head and chest over the water, the trunk's lean and what lifts, today beside `?fallUp=on`. */
import '../../../../scripts/stability-location';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../src/physics/RideSession';
type Any = any;
const STEP = 1 / 60, REST = { paddle: false, popUp: false, steer: 0 };
for (const [name, options] of [['today', { climbUnder: 'on', climbWater: 'board' }], ['up', { climbUnder: 'on', climbWater: 'board', fallUp: 'on' }]] as [string, Any][]) for (const turning of [true, false]) {
  const water = new PlaneWater({ depth: 8 }), s: Any = new RideSession(options); s.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water); s.separate('balance'); s.step(STEP, water, REST);
  for (const n of s.surfer.nodes) { n.position.add(new Vector3(0.7, -0.9, 0)); n.velocity.set(0, 0, 0); }
  s.surfer.controlGain = 1; s.recovery.tryGrab(s.board); if (turning) s.recovery.align = () => false;
  console.log(`${name}, ${turning ? 'the hands never get it turned' : 'as it goes'}`);
  for (let n = 0; n <= 150; n += 1) {
    const P = (i: number) => s.surfer.nodes[i].position as Vector3, t = P(1).clone().sub(P(0)).normalize();
    if (n % 10 === 0) console.log((n * STEP).toFixed(2), s.rider.attached ? `on the board, head ${(s.renderPoint(2, new Vector3()).y).toFixed(2)}` : `head ${P(2).y.toFixed(2)} chest ${P(1).y.toFixed(2)} hips ${P(0).y.toFixed(2)} legs ${P(5).y.toFixed(2)} trunk up ${(Math.asin(t.y) * 57.3).toFixed(0)} | gain ${s.surfer.controlGain.toFixed(2)} swim ${s.surfer.lastForces.swim.y.toFixed(0)} buoy ${s.surfer.lastForces.buoyancy.y.toFixed(0)} | board ${s.board.position.y.toFixed(2)} ${s.recovery.state}`);
    s.step(STEP, water, REST);
  }
}
