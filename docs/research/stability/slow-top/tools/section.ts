/** The water across the shore at one place of a recorded wave: SEA WAVE ADDRESS T (s after the stand) SIDE (m into the white from its edge along the wave, - before it). */
import { readFileSync } from 'node:fs';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { Player as Tape, seaOf, type Any } from '../../top-turn/tools/sea';
import { edgeOf, lineAt } from './wave';

const E = process.env, DIR = E.SEA!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, sea = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim(), info.swell, info.seed), { sim, water } = sea, tape = new Tape(sim, DIR, Number(E.WAVE)), { head } = tape, s = createWaterSample();
const at = (t: number): number => head.frames.findIndex((f: Any) => f.t - head.placed >= head.stand! + t - 1e-6);
const n = (x: number | undefined, d = 1): string => (x === undefined ? '-' : x.toFixed(d)).padStart(6);
for (const t of E.T!.split(',').map(Number)) for (const side of E.SIDE!.split(',').map(Number)) {
  const i = at(t); tape.apply(i - 15); const e0 = edgeOf(sim, water, head.frames[i - 15] as Any), z0 = lineAt(water, e0.x + side, e0.z).crestZ; tape.apply(i);
  const e = edgeOf(sim, water, head.frames[i] as Any), x = e.x + side, l = lineAt(water, x, e.z), pace = (lineAt(water, e0.x + side, e0.z).crestZ - z0) / 0.25;
  console.log(`${E.WAVE} t ${t} edge x ${(e.x - sea.startX).toFixed(1)}, side ${side}: crest pace ${pace.toFixed(2)} m/s, high ${(l.crestY - l.troughY).toFixed(2)}, still depth ${water.sampleAt(x, l.crestY, l.crestZ, s).stillDepth.toFixed(1)}`);
  console.log(' ahead  share breaking  void | flow at the surface x y z | 0.15 m under x y z | 0.4 m under x y z | lens share scale thick speedX speedZ grip | slope');
  for (let d = -2; d <= 8; d += 0.5) {
    const z = l.crestZ + d, y = water.surfaceAt(x, z), a = { ...water.sampleAt(x, y - 0.01, z, s) }, b = { ...water.sampleAt(x, y - 0.15, z, s) }, c = { ...water.sampleAt(x, y - 0.4, z, s) };
    console.log(`${n(d)} ${n((y - l.troughY) / (l.crestY - l.troughY), 2)} ${n(a.breaking, 2)} ${n(b.voidFraction, 2)} | ${n(a.flowX)}${n(a.flowY)}${n(a.flowZ)} | ${n(b.flowX)}${n(b.flowY)}${n(b.flowZ)} | ${n(c.flowX)}${n(c.flowY)}${n(c.flowZ)} | ${n(b.lensShare, 2)}${n(b.lensScale, 2)}${n(b.lensThickness, 2)}${n(b.lensSpeedX)}${n(b.lensSpeedZ)}${n(b.lensGrip, 0)} | ${n(a.slopeX, 2)}${n(a.slopeZ, 2)}`);
  }
}
tape.close();
