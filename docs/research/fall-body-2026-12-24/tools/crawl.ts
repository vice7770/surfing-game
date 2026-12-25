/**
 * The drawn crawl on still water and in a wind chop, today beside new: 4 to 16 s after a fall with the swim key held: how often the left hand goes round its shoulder, how far the drawn chest rolls each way (0: face down), how far the face is from straight down, how far the hands reach
 * ahead of, behind, over and under their shoulders, and how fast the chest rolls. Env: ARMS (JSON: name -> options), LINES (print every nth picture), HZ (60).
 */
import { Quaternion, Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { ChopWater } from '../../../../src/physics/testing/ChopWater';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { STEP } from './common';
import { DrawnSurfer } from './drawn';

const E = process.env, D = 180 / Math.PI, idle: RideInput = { paddle: false, popUp: false, steer: 0 }, wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
const q = (v: number[], p: number) => v.slice().sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(p * v.length))];
for (const [arm, options] of Object.entries(JSON.parse(E.ARMS!)) as [string, any][]) for (const kind of ['still water', 'chop']) {
  const s = new RideSession(options), flat = new PlaneWater({ depth: 3 }), chop = new ChopWater(1, 1), water: any = kind === 'chop' ? chop : flat;
  s.place({ x: 0, z: 0, heading: 0, speed: 4, phase: 'standing', followSurface: true }, water); const who = new DrawnSurfer(s, options), at = (n: string) => who.bones.get(n)!.getWorldPosition(new Vector3());
  for (let i = 0; i < 60; i += 1) { s.step(STEP, water, idle); if (kind === 'chop') chop.advance(STEP); who.draw((i + 1) * STEP, idle); }
  s.separate('balance'); const rolls: number[] = [], faces: number[] = [], hand = { ahead: [] as number[], up: [] as number[] }, rates: number[] = []; let was = NaN, time = 0, whole = 0, wasRoll = NaN;
  for (let n = 0; n < 16 / STEP; n += 1) {
    const input = { ...idle, paddle: true, steer: Math.max(-1, Math.min(1, 2 * wrap(Math.PI - s.surfer.heading))) }; s.step(STEP, water, input); if (kind === 'chop') chop.advance(STEP); who.draw(1 + (n + 1) * STEP, input); if (n * STEP < 4) continue;
    const across = at(BONES.arm.left).sub(at(BONES.arm.right)), spine = at(BONES.neck).sub(at(BONES.hips)).normalize(), front = across.clone().cross(spine).normalize(), level = new Vector3().crossVectors(spine, new Vector3(0, 1, 0)).normalize(), roll = Math.atan2(across.dot(new Vector3().crossVectors(level, spine)), -across.dot(level)) * D;
    rolls.push(roll); if (!Number.isNaN(wasRoll)) rates.push(Math.abs(wrap((roll - wasRoll) / D)) * D / STEP); wasRoll = roll;
    faces.push(new Vector3(0, 0, 1).applyQuaternion(who.bones.get(BONES.head)!.getWorldQuaternion(new Quaternion())).angleTo(new Vector3(0, -1, 0)) * D);
    const nose = new Vector3(Math.sin(s.surfer.heading), 0, Math.cos(s.surfer.heading)), h = at(BONES.hand.left).sub(at(BONES.arm.left)), a = h.dot(nose), u = h.dot(front.clone().negate()); hand.ahead.push(a); hand.up.push(u);
    const turn = Math.atan2(u, a); if (!Number.isNaN(was)) whole += wrap(turn - was); was = turn; time += STEP;
    if (E.LINES && n % Number(E.LINES) === 0) console.log((n * STEP).toFixed(2), 'roll', roll.toFixed(0), 'hand ahead', a.toFixed(2), 'up', u.toFixed(2), 'under', s.surfer.underwater);
  }
  console.log(`${arm.padEnd(6)} ${kind.padEnd(11)} left hand round ${(whole / 2 / Math.PI / time).toFixed(2)} times a second | chest rolls ${q(rolls, 0.02).toFixed(0)} to ${q(rolls, 0.98).toFixed(0)}°, middle ${q(rolls, 0.5).toFixed(0)} | fastest ${q(rates, 0.99).toFixed(0)}°/s | face off straight down ${q(faces, 0.5).toFixed(0)} [${q(faces, 0.95).toFixed(0)}]° | hand ahead ${q(hand.ahead, 0.02).toFixed(2)} to ${q(hand.ahead, 0.98).toFixed(2)} m, over its shoulder ${q(hand.up, 0.02).toFixed(2)} to ${q(hand.up, 0.98).toFixed(2)}`);
}
