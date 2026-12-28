import { writeFileSync } from 'node:fs';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { createBoardSpraySheet } from '../../../../src/physics/boardSpray';
const D = 180 / Math.PI, W = 741;
const flat: any = {
  surfaceAt: () => 0, addReaction() {},
  sampleAt(_x: number, _y: number, _z: number, o: any) { Object.assign(o, { surfaceY: 0, stillDepth: 3, waterDepth: 3, bedY: -3, wet: true, outsideDomain: false, slopeX: 0, slopeZ: 0, normalX: 0, normalY: 1, normalZ: 0, flowX: 0, flowY: 0, flowZ: 0, regime: 'profile', breaking: 0, voidFraction: 0, bedNormalX: 0, bedNormalY: 1, bedNormalZ: 0, bedMaterial: 'sand' }); return o; },
};
function pose(V: number, lean: number, trim: number, slip: number, yaw: number, y: number) {
  // Moving along +z; leaned with its left (+x) rail down for lean > 0; nose up by trim; nose turned into the turn by slip.
  const b = new BoardBody({ substeps: 1 } as any);
  const fwd = new Vector3(Math.sin(slip / D) * Math.cos(trim / D), Math.sin(trim / D), Math.cos(slip / D) * Math.cos(trim / D)).normalize();
  const left0 = new Vector3().crossVectors(new Vector3(0, 1, 0), fwd).normalize();
  const up0 = new Vector3().crossVectors(fwd, left0).normalize();
  const c = Math.cos(lean / D), s = Math.sin(lean / D);
  const left = left0.clone().multiplyScalar(c).addScaledVector(up0, -s);
  const up = new Vector3().crossVectors(fwd, left).normalize();
  const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(left, up, fwd));
  b.place(new Vector3(0, y, 0), q, new Vector3(0, 0, V), new Vector3(0, yaw / D, 0));
  b.step(1 / 4800, flat);
  return b as any;
}
function solve(V: number, lean: number, trim: number, slip: number, yaw: number) {
  let lo = -1.0, hi = 0.6;
  for (let n = 0; n < 26; n += 1) { const y = (lo + hi) / 2, b = pose(V, lean, trim, slip, yaw, y); const f = b.forces.pressure.y + b.forces.buoyancy.y; if (f > W) lo = y; else hi = y; }
  return pose(V, lean, trim, slip, yaw, (lo + hi) / 2);
}
const cases: [string, number, number, number, number, number][] = [
  ['straight', 3, 0, 15, 0, 0], ['straight', 5, 0, 12.2, 0, 0], ['straight', 7, 0, 7.8, 0, 0], ['straight', 8, 0, 6.7, 0, 0], ['straight', 9, 0, 5.6, 0, 0], ['straight', 12, 0, 2.5, 0, 0],
];
for (const V of [5, 8, 12]) for (const lean of [30, 45, 60]) for (const hard of [1, 2]) {
  const yaw = Math.min(150, (hard * 9.81 * Math.tan(lean / D) / V) * D);
  if (hard === 2 && yaw < 1.05 * (9.81 * Math.tan(lean / D) / V) * D) continue;
  cases.push([hard === 1 ? 'turn' : 'hard', V, lean, { 5: 11, 8: 9, 12: 6 }[V]!, hard === 1 ? 5 : 8, yaw]);
}
const out: any[] = [];
for (const [name, V, lean, trim, slip, yaw] of cases) {
  const b = solve(V, lean, trim, slip, yaw);
  const sheets = [createBoardSpraySheet(), createBoardSpraySheet()];
  const n = b.spraySheets(sheets);
  const s = b.sprayState, { stations, lanes, depth, across, point, width } = s;
  // Bottom's depth at each station, extended to the rails.
  const rows: any[] = [];
  for (let i = 0; i < stations; i += 1) {
    let sx = 0, sd = 0, sxx = 0, sxd = 0, beam = 0;
    for (let j = 0; j < lanes; j += 1) { const k = i * lanes + j; sx += across[k]; sd += depth[k]; sxx += across[k] ** 2; sxd += across[k] * depth[k]; beam += width[k]; }
    const m = (lanes * sxd - sx * sd) / (lanes * sxx - sx * sx), d0 = (sd - m * sx) / lanes;
    rows.push({ z: +s.along[i * lanes].toFixed(2), left: +(d0 + m * beam / 2).toFixed(3), right: +(d0 - m * beam / 2).toFixed(3), beam: +beam.toFixed(3) });
  }
  const row: any = { name, V, lean, trim, slip, yaw: +yaw.toFixed(0), up: +(b.forces.pressure.y + b.forces.buoyancy.y).toFixed(0), rows };
  row.sheets = sheets.slice(0, n).map((q: any) => ({ side: q.side, flux: +q.flux.toFixed(1), len: +q.length.toFixed(2), v: [q.vx, q.vy, q.vz].map((v) => +v.toFixed(2)), aft: [q.aftVX, q.aftVY, q.aftVZ].map((v: number) => +v.toFixed(2)), fore: [q.foreVX, q.foreVY, q.foreVZ].map((v: number) => +v.toFixed(2)), thick: +q.thickness.toFixed(4), tear: +q.breakup.toFixed(3), at: [q.x, q.y, q.z].map((v) => +v.toFixed(2)) }));
  out.push(row);
  const tail = rows[0], wet = rows.filter((r) => Math.max(r.left, r.right) > 0).length;
  console.log(`${name.padEnd(8)} V ${V} lean ${lean} trim ${trim} yaw ${yaw.toFixed(0)} up ${row.up} | tail low ${(100 * Math.max(tail.left, tail.right)).toFixed(0)} high ${(100 * Math.min(tail.left, tail.right)).toFixed(0)} cm, deepest ${(100 * Math.max(...rows.map((r) => Math.max(r.left, r.right)))).toFixed(0)}, wet stations ${wet} of ${stations} | ` + row.sheets.map((q: any) => `side ${q.side} ${q.flux} kg/s root ${q.len} m v ${q.v} aft ${q.aft} fore ${q.fore} thick ${(1000 * q.thick).toFixed(0)} mm tear ${q.tear}`).join(' || '));
}
writeFileSync(process.argv[2], JSON.stringify(out));
