/** Falls on still water at walking to surfing pace: when does the surfer lie on the board again? node back-on.mjs <out.json> <plain|old|owner> [address] */
import './stability-location';
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { configAt } from './m1-cpu-drive';
import { PlaneWater } from '../src/physics/PlaneWater';
import { RideSession } from '../src/physics/RideSession';
import { SurfZoneRunner } from '../src/wave/SurfZoneRunner';
type Any = any;
const [file, kind, address] = process.argv.slice(2), STEP = 1 / 60;
let options: Any = kind === 'old' ? { swim: 'old' } : {};
if (kind === 'owner') { new SurfZoneRunner({ ...configAt(address, 'canyon', 'medium', 2, 7232), compute: 'cpu', componentCount: undefined } as Any, { rider: true }, 'warm'); options = (globalThis as Any).__ride; if (!options) throw new Error('no options'); }
const rows: Any[] = [];
for (const speed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const lets of [0.2, 0.35, 0.5, 0.65, 0.8]) for (const steer of [0, 0.6]) {
  const water = new PlaneWater({ depth: 5 }), session = new RideSession(options) as Any;
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing', followSurface: true }, water);
  let fell = Number.NaN, back = Number.NaN, spin = 0, fast = 0;
  for (let i = 0; i < 25 / STEP; i += 1) {
    const t = i * STEP; if (session.rider.attached && t >= lets && Number.isNaN(fell)) session.separate('balance');
    session.step(STEP, water, { paddle: false, popUp: false, steer: t < lets ? steer : 0, reel: t > 2 });
    if (!session.rider.attached && Number.isNaN(fell)) fell = t;
    if (!session.rider.attached) { const w = session.board.angularVelocity.length(); if (session.recovery.state === 'free') { spin = Math.max(spin, w); if (w > 10) fast += STEP; } }
    if (!Number.isNaN(fell) && session.rider.attached) { back = t; break; }
  }
  rows.push({ speed, lets, steer, fell: +fell.toFixed(2), back: Number.isNaN(back) ? null : +back.toFixed(2), spin: +spin.toFixed(1), fast: +fast.toFixed(2) });
}
writeFileSync(file, JSON.stringify(rows));
const q = (v: number[], s: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(s * v.length))], on = rows.filter((r) => r.back !== null).map((r) => r.back);
console.log(`${kind}: ${rows.length} falls, on the board again within 25 s ${on.length}; after s (half, 9 of 10) ${q(on, 0.5)} ${q(on, 0.9)}; the loose board turned at most (half, 9 of 10, most) ${[0.5, 0.9, 1].map((s) => q(rows.map((r) => r.spin), s)).join(' ')} rad/s; over 10 rad/s in ${rows.filter((r) => r.fast > 0).length} falls`);
process.exit(0);
