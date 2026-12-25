/** The bed of the two floors against today's (Big), from the game's own code: `map.json` for `map.py`, and the table of how much deeper it is at the step's foot. Env OUT. */
import { writeFileSync } from 'node:fs';
import { canyonReefEdgeZ, canyonRunLineZ, createSpot, type CanyonReef } from '../../../src/wave/Bathymetry';
const spot = (canyonReef?: CanyonReef) => createSpot('canyon', 1, { canyonBed: 'b', canyonLine: 'reef', canyonHeight: 2.4, canyonReef });
const today = spot(), edge = spot('edge'), edge14 = spot('edge14'), X0 = -90, X1 = 160, Z0 = -240, Z1 = -30;
const grid = (s: typeof today) => { const out: number[][] = []; for (let z = Z0; z <= Z1; z += 1) { const row: number[] = []; for (let x = X0; x <= X1; x += 1) row.push(Math.round((s.depthAt(x, z) - today.depthAt(x, z)) * 1000) / 1000); out.push(row); } return out; };
const depths: number[][] = []; for (let z = Z0; z <= Z1; z += 1) { const row: number[] = []; for (let x = X0; x <= X1; x += 1) row.push(Math.round(today.depthAt(x, z) * 100) / 100); depths.push(row); }
const line = (at: (x: number) => number, from: number, to: number) => { const out: number[][] = []; for (let x = from; x <= to; x += 1) out.push([x, at(x)]); return out; };
const cut = (s: typeof today) => { const out: number[][] = []; for (let z = -170; z <= -40; z += 0.5) out.push([z, Math.round(s.depthAt(-14, z) * 1000) / 1000]); return out; };
writeFileSync(process.env.OUT!, JSON.stringify({ x0: X0, z0: Z0, depths, edge: grid(edge), edge14: grid(edge14), reef: line(canyonReefEdgeZ, -45, 55), run: line((x) => canyonRunLineZ(x, 1), -60, 144), cut: { today: cut(today), edge: cut(edge), edge14: cut(edge14) } }));
console.log('x | edge z | step foot z (10 m out) | today there | edge | deeper || most deeper anywhere at this x');
for (const x of [55, 40, 20, 0, -14, -30, -45, -51]) {
  const e = canyonReefEdgeZ(x), foot = e - 10; let most = 0, at = 0; for (let z = -230; z < -30; z += 0.25) { const d = edge.depthAt(x, z) - today.depthAt(x, z); if (d > most) { most = d; at = z; } }
  console.log([x, e.toFixed(1), foot.toFixed(1), today.depthAt(x, foot).toFixed(2), edge.depthAt(x, foot).toFixed(2), (edge.depthAt(x, foot) - today.depthAt(x, foot)).toFixed(2), `|| ${most.toFixed(2)} at z ${at.toFixed(0)}`].join(' | '));
}
let area = 0, water = 0, up = 0; for (let z = -240; z < 0; z += 1) for (let x = -200; x <= 200; x += 1) { const d = edge.depthAt(x, z) - today.depthAt(x, z); if (d > 0.05) area += 1; water += d; const h = edge14.depthAt(x, z) - today.depthAt(x, z); if (h < 0) up += -h; }
console.log(`edge: ${area} m2 deeper by over 5 cm, ${water.toFixed(0)} m3 more water; edge14's higher top: ${up.toFixed(0)} m3 of rock`);
