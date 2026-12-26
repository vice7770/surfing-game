/**
 * Swimming and coming back on still water and in a wind chop, with any switches: how fast a stroke goes, how the body lies in it, and how soon the surfer lies on the board again after twelve falls
 * (3 to 6 m/s, after 0.5 to 1.5 s standing), holding the get-up button, or swimming to the board as well, the stick let go as the hands have it or held on (then the pair can turn in circles). Env: ARMS (JSON: name -> options).
 */
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { ChopWater } from '../../../../src/physics/testing/ChopWater';
import { STEP } from './common';

const idle: RideInput = { paddle: false, popUp: false, steer: 0 }, D = 180 / Math.PI, v = new Vector3();
const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x)), aim = (s: RideSession, at: number) => Math.max(-1, Math.min(1, 2 * wrap(at - s.surfer.heading)));
const mid = (x: number[]) => x.slice().sort((a, b) => a - b)[Math.floor(x.length / 2)];
function wipeout(options: any, speed = 4, ride = 1) {
  const s = new RideSession(options), water = new PlaneWater({ depth: 3 }); s.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing', followSurface: true }, water);
  for (let i = 0; i < Math.round(ride / STEP); i += 1) s.step(STEP, water, idle); s.separate('balance'); return { s, water };
}
/** The mean pace along the heading, m/s, the spine from level and each leg's from the spine, degrees, and the share of the time the face is under. */
function pace(s: RideSession, water: any, from: number, to: number, each: () => void) {
  let along = 0, time = 0, under = 0; const spine: number[] = [], legs: number[] = [];
  for (let n = 0; n < to / STEP; n += 1) { s.step(STEP, water, { ...idle, paddle: true, steer: aim(s, Math.PI) }); each(); const { surfer } = s; if (n * STEP < from || surfer.controlGain < 0.5) continue;
    const m = surfer.linearMomentum(v); along += ((m.x * Math.sin(surfer.heading) + m.z * Math.cos(surfer.heading)) / surfer.mass) * STEP; time += STEP; if (surfer.underwater) under += STEP;
    const P = (i: number) => surfer.nodes[i].position, up = P(1).clone().sub(P(0)).normalize(); spine.push(Math.asin(up.y) * D); legs.push(up.angleTo(P(0).clone().sub(P(5).clone().add(P(6)).multiplyScalar(0.5))) * D); }
  return `${(along / time).toFixed(2)} m/s, spine ${mid(spine).toFixed(0)}° up from level, legs ${mid(legs).toFixed(0)}° from its line, face under ${((100 * under) / time).toFixed(0)} %`;
}
for (const [arm, options] of Object.entries(JSON.parse(process.env.ARMS ?? '{"today":{},"up":{"fallUp":"on"},"muscles":{"fallUp":"on","fallBody":"muscles"}}')) as [string, any][]) {
  { const { s, water } = wipeout(options); console.log(arm.padEnd(8), 'still water:', pace(s, water, 4, 12, () => undefined)); }
  { const s = new RideSession(options), water = new ChopWater(1, 1); s.reset(new Vector3(), 0, water); for (let i = 0; i < 60; i += 1) { s.step(STEP, water, idle); water.advance(STEP); } s.separate('balance'); console.log(arm.padEnd(8), 'chop:       ', pace(s, water, 2, 16, () => water.advance(STEP))); }
  for (const swims of ['', 'swimming and', 'swimming, the stick held on, and']) { const times: string[] = [];
    for (const speed of [3, 4, 5, 6]) for (const ride of [0.5, 1, 1.5]) { const { s, water } = wipeout(options, speed, ride); let back = NaN, grab = NaN, round = 0, was = NaN;
      for (let n = 0; n < 20 / STEP && Number.isNaN(back); n += 1) { const c = s.surfer.active ? s.surfer.centerOfMass(new Vector3()) : s.board.position;
        s.step(STEP, water, s.rider.attached ? idle : { ...idle, popUp: n === 0, reel: true, ...(swims ? { paddle: s.recovery.state === 'free', steer: s.recovery.state !== 'free' && swims === 'swimming and' ? 0 : aim(s, Math.atan2(s.board.position.x - c.x, s.board.position.z - c.z)) } : {}) });
        if (Number.isNaN(grab) && s.recovery.state !== 'free') grab = (n + 1) * STEP; if (s.recovery.state !== 'free') { if (!Number.isNaN(was)) round += wrap(s.surfer.heading - was); was = s.surfer.heading; } if (s.rider.attached && !s.rider.climbingOn && s.phase === 'prone') back = (n + 1) * STEP; }
      times.push(`${back.toFixed(1)} (${grab.toFixed(1)}${Math.abs(round) > Math.PI ? `, turned ${Math.abs(round * D).toFixed(0)}°` : ''})`); }
    console.log(arm.padEnd(8), swims ? `${swims} the button` : 'the button alone', '- on the board after s (hands on it):', times.join('  ')); }
}
