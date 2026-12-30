/**
 * Dev only: what a switch costs a picture: the same ride ROUNDS times, with and without by turns, and of every picture the fastest time of `PosedBody.update`. Millionths of a second, the mean and the slowest twentieth: all of the ride
 * on the feet, and the pictures in which the drawn body differs. The water here is a small table of heights; `asked` is how often a picture asks for one, to be multiplied by what the page's own water takes.
 * Args: states files; ROUNDS (12), SWITCH (deepBody=on), BODY.
 */
import '../../../../scripts/stability-location';
import { DeepBody } from '../../../../src/scene/rig/deepBody';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { lay, statesOf, type Picture } from '../../draw-top-2026-12-30/tools/lay';
const rounds = Number(process.env.ROUNDS ?? 12), [key, value] = (process.env.SWITCH ?? 'deepBody=on').split('='), body = `public/assets/surfers/new/${process.env.BODY ?? 'surfer1'}.glb`, own = PosedBody.prototype.update, deep = DeepBody.prototype.apply;
let took: number[] = [], asked = 0, asks: number[] = [], counts = false;
DeepBody.prototype.apply = function (state) { if (!counts || !state.water) return deep.call(this, state); const { water } = state; state.water = (x, z) => { asked += 1; return water(x, z); }; deep.call(this, state); state.water = water; };
PosedBody.prototype.update = function (...a: Parameters<typeof own>) { asked = 0; const at = performance.now(); own.apply(this, a); took.push(performance.now() - at); asks.push(asked); };
for (const file of process.argv.slice(2)) {
  const best: Record<string, number[]> = {}, rows: Record<string, Picture[]> = {};
  for (let round = 0; round < rounds; round += 1) for (const on of round % 2 ? [true, false] : [false, true]) {
    took = []; rows[`${on}`] = lay(file, { body, switches: on ? { [key]: value } : {} });
    const was = best[`${on}`]; best[`${on}`] = was ? was.map((x, i) => Math.min(x, took[i])) : took;
  }
  counts = true; asks = []; lay(file, { body, switches: { [key]: value } }); counts = false;
  const A = rows.false, B = rows.true, stood = A.map((_, i) => i).filter((i) => A[i].phase === 'standing'), other = stood.filter((i) => Object.keys(A[i].at).some((k) => A[i].at[k].some((x, j) => x !== B[i].at[k][j])));
  for (const [what, among] of [['on the feet', stood], ['where it differs', other]] as const) {
    const line = (k: string) => { const v = among.map((i) => best[k][i] * 1000).sort((x, y) => x - y); return `${(v.reduce((x, y) => x + y, 0) / v.length).toFixed(1)} mean, ${v[Math.floor(v.length * 0.95)]?.toFixed(1)} slowest twentieth`; };
    if (among.length) console.log(`${statesOf(file).name}, ${what}, ${among.length} pictures: off ${line('false')} | on ${line('true')} | asked ${(among.reduce((n, i) => n + asks[i], 0) / among.length).toFixed(0)} mean, ${Math.max(...among.map((i) => asks[i]))} most`);
  }
}
