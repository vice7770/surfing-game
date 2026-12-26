/**
 * The sea in steps of 1/30 s (`?seaStep=long`) against steps of 1/60 s: the same saved sea run on twice, nobody in it, on the processor (the
 * card works the same sums). Every 4 s: how far the two waters are apart by zone, the breaking and the foam; at the end the highest water at
 * the take-off, wave by wave, the longest step the rule allows, and how often a step of 1/30 needs two on the card.
 *
 * `--finer 1`: a third sea in steps of 1/120 s, and both others held against that one: how far today's own step is off.
 *
 * `--limit 1`: only the longest step the rule allows, second by second in steps of 1/30, and which cell asks for it.
 *
 *   npx rolldown docs/research/m1-30fps-2026-12-25/long-waves.ts -o <scratch>/long-waves.mjs --format esm --platform node
 *   node <scratch>/long-waves.mjs --size medium --seed 7232 --state <sea> --address docs/research/m1-30fps-2026-12-25/address-all.txt --seconds 40
 */
import { readFileSync } from 'node:fs';
import { configAt } from '../../../scripts/m1-cpu-drive';
import type { SwellSize } from '../../../src/game/SurfConditions';
import { cflSubsteps } from '../../../src/wave/ShallowWaterSolver';
import { SurfZoneRunner } from '../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../src/wave/surfZoneState';

const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
const seconds = Number(option('seconds') ?? 40);

async function main(): Promise<void> {
  const make = async () => {
    const config = configAt(option('address'), 'canyon', (option('size') ?? 'medium') as SwellSize, 2, Number(option('seed') ?? 7232), undefined, false);
    const runner = SurfZoneRunner.forWorker(config, { rider: false }, 'warm');
    runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('state')!))));
    await runner.spinUp();
    return runner;
  };
  if (option('limit')) return limits(await make());
  const arms = [];
  for (const dt of option('finer') ? [1 / 120, 1 / 60, 1 / 30] : [1 / 60, 1 / 30]) arms.push({ dt, runner: await make(), least: Infinity, steps: 0, twice: 0, tops: [] as number[] });
  const seas = arms.map(({ runner }) => runner.simulation), [a] = seas, names = arms.map(({ dt }) => `1/${Math.round(1 / dt)}`);
  // As in the game: the breaking's mixing in two halves inside the longer step; `--whole 1`: without, as until 11:30 UTC on 26 December.
  seas.at(-1)!.solver.mixingInHalves = option('whole') === undefined;
  const { nx, nz, bed, restLevel, xCenters, zCenters } = a.solver;
  const { focus } = arms[0].runner;
  console.log(`${option('size') ?? 'medium'}: ${nx} x ${nz} cells, sea second ${a.seaTime.toFixed(1)}, the take-off at x ${focus.x.toFixed(0)}, z ${focus.z.toFixed(0)}`);
  const zones = [['out', -1e9, -150], ['before the break', -150, -90], ['the break', -90, -45], ['the shore', -45, 1e9]] as const;
  const apart = (b: typeof a) => zones.map(([, from, to]) => {
    let sum = 0, own = 0, n = 0;
    for (let k = 0; k < nx * nz; k += 1) {
      const z = zCenters[Math.floor(k / nx)];
      if (z < from || z >= to || a.solver.h[k] < 0.05) continue;
      sum += (a.solver.h[k] - b.solver.h[k]) ** 2;
      own += (a.solver.h[k] + bed[k] - restLevel) ** 2;
      n += 1;
    }
    return `${(100 * Math.sqrt(sum / n)).toFixed(1)} of ${(100 * Math.sqrt(own / n)).toFixed(0)}`;
  }).join(' | ');
  /** The highest water within 10 m of the take-off's line and 25 m out from it. */
  const top = (sim: typeof a) => {
    let most = -Infinity;
    for (let k = 0; k < nx * nz; k += 1) {
      const x = xCenters[k % nx], z = zCenters[Math.floor(k / nx)];
      if (Math.abs(x - focus.x) <= 10 && z >= focus.z - 25 && z <= focus.z + 5) most = Math.max(most, sim.solver.h[k] + bed[k] - restLevel);
    }
    return most;
  };
  const cells = (sim: typeof a) => {
    let breaking = 0, foam = 0;
    for (let k = 0; k < nx * nz; k += 1) { if (sim.breaking.strength[k] > 0.05) breaking += 1; if (sim.foam.dense[k] > 0.1) foam += 1; }
    return [breaking, foam];
  };
  console.log(`s | cm apart, of the waves' own: ${zones.map(([name]) => name).join(' | ')} (${names.slice(1).join(', then ')} against ${names[0]}) || breaking cells ${names.join(', ')} | foam cells`);
  const broke = arms.map(() => 0), foamy = arms.map(() => 0);
  for (let s = 1; s <= seconds; s += 1) {
    for (const arm of arms) {
      const { solver } = arm.runner.simulation, count = Math.round(1 / arm.dt);
      for (let n = 0; n < count; n += 1) {
        const stable = solver.maxStableStep();
        arm.least = Math.min(arm.least, stable);
        arm.steps += 1;
        if (cflSubsteps(arm.dt, stable) > 1) arm.twice += 1;
        arm.runner.simulation.step(arm.dt);
        if (n % (count / 10) === count / 10 - 1) arm.tops.push(top(arm.runner.simulation));
      }
    }
    const counts = seas.map(cells);
    for (const k of counts.keys()) { broke[k] += counts[k][0]; foamy[k] += counts[k][1]; }
    if (s % 4 === 0 || s === 2) console.log(`${s} | ${seas.slice(1).map(apart).join(' || ')} || ${counts.map(([n]) => n).join(', ')} | ${counts.map(([, n]) => n).join(', ')}`);
  }
  // The waves at the take-off: the highest water of each stretch over half a metre.
  const waves: { tops: number[]; when: number[] }[] = [];
  let from = -1;
  const all = arms.map(({ tops }) => tops);
  for (let n = 0; n <= all[0].length; n += 1) {
    if (n < all[0].length && Math.max(...all.map((v) => v[n])) > 0.5) { if (from < 0) from = n; continue; }
    if (from >= 0) {
      const most = (v: number[]) => { const cut = v.slice(from, n), m = Math.max(...cut); return [m, (from + cut.indexOf(m) + 1) / 10] as const; };
      const found = all.map(most);
      waves.push({ tops: found.map(([m]) => m), when: found.map(([, t]) => t) });
      from = -1;
    }
  }
  console.log(`highest water at the take-off, m, ${names.join(', ')} (at s): ${waves.map(({ tops, when }) => `${tops.map((m) => m.toFixed(2)).join(' ')} (${when.map((t) => t.toFixed(1)).join(' ')})`).join('; ')}`);
  console.log(`over ${seconds} s, each second once: breaking cells ${broke.map((n) => (n / seconds).toFixed(0)).join(', ')}; foam cells ${foamy.map((n) => (n / seconds).toFixed(0)).join(', ')}`);
  for (const arm of arms) console.log(`steps of 1/${Math.round(1 / arm.dt)}: the rule allows ${(1000 * arm.least).toFixed(1)} ms at least; two needed in ${arm.twice} of ${arm.steps}`);
}
/** Which cell sets the longest step, once a second, and how the steps spread. */
function limits(runner: SurfZoneRunner): void {
  const { solver } = runner.simulation, { nx, nz, dx, dz, xCenters, zCenters } = solver;
  const all: number[] = [];
  // Read only: the solver's own mixing (its eddy viscosity), and the most of it that a step of 1/30 s may have (`maxStableStep`).
  const viscosity = (solver as unknown as { viscosity: Float64Array }).viscosity, cap = 0.2 * Math.min(dx, ...dz) ** 2 * 30, mixing = [0, 0, 0, 0, 0, 0];
  for (let s = 1; s <= seconds; s += 1) {
    for (let n = 0; n < 30; n += 1) {
      all.push(1000 * solver.maxStableStep());
      runner.simulation.step(1 / 30);
      // What a cap on the mixing, so that one step of 1/30 s will do, would take away.
      let cut = 0;
      for (const nu of viscosity) { if (nu > 0) mixing[0] += 1; mixing[1] += nu; if (nu > cap) { cut += 1; mixing[3] += nu - cap; mixing[4] = Math.max(mixing[4], nu / cap); } }
      mixing[2] += cut; if (cut) mixing[5] += 1;
    }
    let rate = 0, at = 0;
    for (let k = 0; k < nx * nz; k += 1) {
      const h = solver.h[k];
      if (h <= solver.dryDepth) continue;
      const c = Math.sqrt(9.81 * h), here = Math.max((Math.abs(solver.qx[k] / h) + c) / dx, (Math.abs(solver.qz[k] / h) + c) / dz[Math.floor(k / nx)]);
      if (here > rate) { rate = here; at = k; }
    }
    const h = solver.h[at];
    console.log(`${s}: ${all.at(-1)!.toFixed(1)} ms; the flow alone asks ${(450 / rate).toFixed(1)}: x ${xCenters[at % nx].toFixed(0)}, z ${zCenters[Math.floor(at / nx)].toFixed(0)}, ${h.toFixed(2)} m deep, ${Math.hypot(solver.qx[at] / h, solver.qz[at] / h).toFixed(1)} m/s`);
  }
  all.sort((a, b) => a - b);
  console.log(`cells ${dx.toFixed(2)} m along the beach, ${Math.min(...dz).toFixed(2)} to ${Math.max(...dz).toFixed(2)} m across`);
  console.log(`mixing over ${all.length} steps, the cap ${cap.toFixed(2)} m2/s: cells that mix ${(mixing[0] / all.length).toFixed(0)} a step, over the cap ${(mixing[2] / all.length).toFixed(1)} a step (in ${mixing[5]} steps), ${(100 * mixing[3] / mixing[1]).toFixed(2)} % of all mixing cut, the highest ${mixing[4].toFixed(2)} times the cap`);
  console.log(`ms, least, a tenth, a quarter, the middle, most: ${[0, 0.1, 0.25, 0.5, 1].map((q) => all[Math.min(all.length - 1, Math.floor(q * all.length))].toFixed(1)).join(', ')}; under 33.3 in ${all.filter((ms) => ms < 1000 / 30).length} of ${all.length}`);
}
void main().catch((error) => { console.error(error); process.exit(1); });
