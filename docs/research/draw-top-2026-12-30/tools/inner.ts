/** Dev only: what brings the clips' shape at the top in (`LipTurn`), picture by picture. Args: states, from, to (s after the stand); PLAN as `table.ts`. */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Plan } from './lay';
const [, , file, from, to] = process.argv, { stand, frames } = statesOf(file), t0 = frames[0].t + stand, plan: Plan = JSON.parse(process.env.PLAN ?? '{"switches":{"topBody":"on"}}');
const rows = lay(file, plan).filter((q) => q.t - t0 >= +from && q.t - t0 <= +to), keys = Object.keys(rows[0].lip);
console.log(`     t  nose  roll climb ${keys.map((k) => k.padStart(7)).join('')} | pelvis chest head`);
rows.forEach((q) => { const f = frames.find((x: any) => x.t === q.t); console.log(`${(q.t - t0).toFixed(2)} ${q.as.nose.toFixed(0).padStart(5)} ${q.as.roll.toFixed(0).padStart(5)} ${(f.climb ?? Number.NaN).toFixed(1).padStart(5)} ${keys.map((k) => q.lip[k].toFixed(2).padStart(7)).join('')} | ${[q.as.pelvis, q.as.chest, q.as.head].map((x) => x.toFixed(0).padStart(5)).join('')}`); });
