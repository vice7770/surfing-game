/**
 * Dev only: what the drawn body costs a picture with `?topBody=on` and without: the same ride gone through ROUNDS times, the two by turns, and of every picture the fastest time of `PosedBody.update` (the work is the same each
 * round, so what is more is the machine's). Millionths of a second, the mean and the slowest twentieth: all of the ride on the feet, and the second after the highest nose. Args: states files; ROUNDS (12).
 */
import '../../../../scripts/stability-location';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { lay, statesOf } from './lay';
const rounds = Number(process.env.ROUNDS ?? 12), own = PosedBody.prototype.update;
let took: number[] = [];
PosedBody.prototype.update = function (...a: Parameters<typeof own>) { const at = performance.now(); own.apply(this, a); took.push(performance.now() - at); };
for (const file of process.argv.slice(2)) {
  const best: Record<string, number[]> = {};
  let rows: ReturnType<typeof lay> = [];
  for (let round = 0; round < rounds; round += 1) for (const topBody of round % 2 ? ['on', undefined] : [undefined, 'on']) {
    took = []; rows = lay(file, { switches: topBody ? { topBody } : {} });
    const key = topBody ?? 'off', was = best[key]; best[key] = was ? was.map((x, i) => Math.min(x, took[i])) : took;
  }
  const { name } = statesOf(file), stood = rows.filter((p) => p.phase === 'standing'), top = stood.filter((p) => p.t > stood[0].t + 1).reduce((x, y) => (y.nose > x.nose ? y : x));
  for (const [what, among] of [['on the feet', stood], ['the turn', stood.filter((p) => p.t >= top.t && p.t < top.t + 1)]] as const) {
    const line = (key: string) => { const v = among.map((p) => best[key][rows.indexOf(p)] * 1000).sort((x, y) => x - y); return `${(v.reduce((x, y) => x + y, 0) / v.length).toFixed(1)} mean, ${v[Math.floor(v.length * 0.95)].toFixed(1)} slowest twentieth`; };
    console.log(`${name}, ${what}, ${among.length} pictures: off ${line('off')} | on ${line('on')}`);
  }
}
