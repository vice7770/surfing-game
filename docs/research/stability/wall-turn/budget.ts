/**
 * What turns the board round the top of a ride: every source of the solve that moves board and surfer, as a turning about the board's own upright (the game's ledger, `bankLedger`, read about that axis), tick by tick; and how near the body's numbers are to their limits.
 *   env ADDRESS=<file> [SEA=… KEEPWAVE=… SWELL=… SEED=…] [FROM=-0.5 TILL=0.5] node budget.mjs <file.jsonl>[:line] …
 * Plus is the way the turn goes: from up the wave over the wall's side to along it and down.
 */
import { readFileSync } from 'node:fs';
import { bankLedger, type BankSource } from '../../../../src/physics/bankLedger';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { bench } from './answers';
import { exactSea } from './exactSea';
import { SNAP, seen, snapOf, told } from './snap';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

const D = 180 / Math.PI, r = (x: number, d = 0): number => Math.round(x * 10 ** d) / 10 ** d;
/** Whose doing each source is. The legs' twist, its spring and the hips' stop act between body and board; the legs' push, the ankles' (across and along) and the upper body's sway act through the feet, so they turn the board as far as the body stands beside its upright; the water's are the hull's, the fins' and the rails'. */
const WHO: Record<string, BankSource[]> = { twist: ['yawCouple', 'twist'], legs: ['leg'], ankles: ['ankle', 'pitch'], sway: ['swing', 'limbs', 'hand', 'drive', 'assist'], weight: ['gravity', 'riderWater', 'carry', 'weight'], hull: ['pressure', 'suction', 'friction', 'buoyancy', 'addedMass', 'froth'], fins: ['fins', 'rails'], gyro: ['gyro'] }, NAMES = Object.keys(WHO);
interface Tick { t: number; spin: number; by: number[]; sum: number; apart: number; twist: number; rate: number; pushed: number; stop: number; grip: number; load: number; legs: number; used: Any; inertia: number; upper: number; stands: [number, number, number]; pushes: [number, number, number] }
export function budget(spec: Any, wall: Any): { rows: Row[]; ticks: Tick[]; fell?: number } {
  const b = bench(rideOf(spec), wall), { run, held } = b, { read } = judgeOf(run, {}), { board } = run.session, rider = run.session.rider as Any, rows: Row[] = [], ticks: Tick[] = [], set = bankLedger.setPitchAxis.bind(bankLedger), R = (board as Any).rotation as Float64Array; let fell: number | undefined;
  bankLedger.on = true; bankLedger.pitch = true; BoardBody.pitchLedger = true; bankLedger.setPitchAxis = (): void => set(R[1], R[4], R[7]);
  const inBoard = (x: number, y: number, z: number): [number, number, number] => [-s0 * (R[0] * x + R[3] * y + R[6] * z), R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z], s0 = run.side, from = board.velocity.clone();
  for (let k = 0; k < 420; k += 1) {
    from.copy(rider.velocity); b.step(); if (b.fell()) { fell = run.time; break; } const w = board.angularVelocity, up = [R[1], R[4], R[7]], s = -run.side, tb = rider.twistBody, over = Math.abs(tb.angle) - Number(process.env.TWIST ?? 0.87); rows.push(read());
    ticks.push({ t: rows[rows.length - 1].t, spin: s * (w.x * up[0] + w.y * up[1] + w.z * up[2]), by: NAMES.map((n) => s * WHO[n].reduce((a, q) => a + bankLedger.pitchAccel[q], 0)), sum: s * bankLedger.pitchAccelTotal, apart: bankLedger.apart / Math.max(1, bankLedger.steps), twist: s * tb.angle, rate: s * tb.rate, pushed: s * tb.active, stop: over > 0 ? s * 2000 * Math.sign(tb.angle) * over : 0, grip: 0.8 * Math.max(0, rider.legLoad ?? 0) * 0.315, load: rows[rows.length - 1].load, legs: rider.leg.extension, used: { ...held.used }, inertia: bankLedger.yawPer ? 1 / bankLedger.yawPer : 0, upper: tb.inertia, stands: inBoard(rider.position.x - board.centerOfMass.x, rider.position.y - board.centerOfMass.y, rider.position.z - board.centerOfMass.z), pushes: inBoard(-rider.mass * (rider.velocity.x - from.x) / STEP, -rider.mass * ((rider.velocity.y - from.y) / STEP + 9.81), -rider.mass * (rider.velocity.z - from.z) / STEP) });
  }
  bankLedger.on = false; bankLedger.pitch = false; BoardBody.pitchLedger = false; bankLedger.setPitchAxis = set; return { rows, ticks, fell };
}
if (process.argv[1]?.includes('budget')) {
  exactSea(); const from = Number(process.env.FROM ?? -0.5), till = Number(process.env.TILL ?? 0.5);
  for (const arg of process.argv.slice(2)) {
    const [file, which] = arg.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), one = all[Number(which ?? all.length - 1)], { rows, ticks, fell } = budget(one.spec, wallOf(one)), s = snapOf(rows, fell, { ...SNAP, bySeen: true }); console.log(`${file.split('/').pop()}: ${told(s)}`); if (!s) continue;
    const top = rows.reduce((a, o, k) => (Math.abs(o.t - s.t) < Math.abs(rows[a].t - s.t) ? k : a), 0), at = (d: number): number => Math.min(ticks.length - 1, Math.max(0, top + Math.round(d / STEP)));
    console.log('  s from top| nose| spin|by a tick, deg/s in 0.05 s: ' + NAMES.join(' ') + ' | sum, really | apart | twist deg, deg/s | hips push N m, stop N m, grip N m | load | shoulders told, twist told, legs told | inertia the board meets, upper body kg m2 | the body from the board\'s middle: down the wave, up, ahead cm | what it puts on the board: down the wave, up, ahead N');
    for (let d = from; d <= till + 1e-9; d += 0.05) {
      const a = at(d - 0.05) + 1, e = at(d), some = ticks.slice(a, e + 1), q = ticks[e]; if (!some.length) continue; const m = (f: (x: Tick) => number): number => some.reduce((p, x) => p + f(x), 0) / some.length;
      console.log(`  ${d.toFixed(2).padStart(6)} |${r(seen(rows[e])).toString().padStart(4)} |${r(q.spin * D).toString().padStart(5)} |${NAMES.map((_, i) => r(some.reduce((p, x) => p + x.by[i] * STEP, 0) * D).toString().padStart(6)).join('')} |${r(some.reduce((p, x) => p + x.sum * STEP, 0) * D).toString().padStart(6)}${r((q.spin - ticks[a - 1].spin) * D).toString().padStart(6)} |${m((x) => x.apart).toFixed(1).padStart(4)} |${r(q.twist * D).toString().padStart(5)}${r(q.rate * D).toString().padStart(6)} |${r(m((x) => x.pushed)).toString().padStart(6)}${r(m((x) => x.stop)).toString().padStart(6)}${r(m((x) => x.grip)).toString().padStart(6)} |${q.load.toFixed(2).padStart(6)} |${(run0(q.used.shoulders) * D).toFixed(0).padStart(5)}${(-run0(q.used.twist)).toFixed(0).padStart(6)}${run0(q.used.legs).toFixed(2).padStart(6)} |${m((x) => x.inertia).toFixed(1).padStart(5)}${q.upper.toFixed(1).padStart(5)} |${q.stands.map((x) => r(x * 100).toString().padStart(5)).join('')} |${[0, 1, 2].map((i) => r(m((x) => x.pushes[i])).toString().padStart(6)).join('')}`);
    }
    // The angle turned in the quickest quarter second, shared out: what each source gave the spin before and in it, each push counted for as long as the window went on after it.
    let best = 0, k0 = top; for (let k = Math.max(0, top - 6); k <= top + 24 && k + 15 < ticks.length; k += 1) { const x = seen(rows[k]) - seen(rows[k + 15]); if (x > best) { best = x; k0 = k; } } const n = 15, share = (i: number): number => { let v = 0; for (let k = Math.max(1, at(from)); k < k0 + n; k += 1) v += ticks[k].by[i] * STEP * (k0 + n - Math.max(k, k0)) * STEP; return v * D; }, turned = ticks.slice(k0, k0 + n).reduce((a, x) => a + x.spin * STEP, 0) * D;
    console.log(`  the quickest quarter second begins ${r((k0 - top) * STEP, 2)} s after the highest nose: ${r(best)} degrees seen from the beach, ${r(turned)} about the board's upright; of these by ${NAMES.map((q, i) => `${q} ${r(share(i))}`).join(', ')}, from the spin at ${from} s ${r(ticks[at(from)].spin * D * n * STEP)}`);
  }
}
function run0(x: number | undefined): number { return x ?? 0; }
