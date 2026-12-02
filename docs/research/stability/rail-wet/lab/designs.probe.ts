// 3.8m: the balance's designs on the re-measured tables (`railPlant: 'wet'`) against today's, at every knot of the
// schedule his address reads (17 speeds × the four depths × the six rails; the two-body rider, the 6 m/s floor): the
// nominal closed loop's spectral radius (`closedLoop` on the design's own plant, the senses as late as it assumes) and
// the LQR gains' size. One JSON line per knot to OUT. Read only.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { DEFAULT_WEIGHTS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, closedLoop, scheduledDesign, type DesignWeights } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';

function emit(line: unknown): void {
  if (process.env.OUT) appendFileSync(process.env.OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
}
/** The spectral radius: the eigenvalues where they converge, else Gelfand's ‖M^(2^12)‖^(1/2^12) by scaled squaring. */
function radius(m: number[][]): number {
  try {
    return Math.max(...eigenvalues(m, { balance: true, maxIterations: 5000 }).map((e) => Math.hypot(e.re, e.im)));
  } catch {
    let a = m.map((row) => row.slice());
    let logScale = 0;
    const n = a.length;
    for (let k = 0; k < 12; k += 1) {
      const b = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      for (let i = 0; i < n; i += 1) for (let l = 0; l < n; l += 1) { const x = a[i][l]; if (x !== 0) for (let j = 0; j < n; j += 1) b[i][j] += x * a[l][j]; }
      const norm = Math.max(...b.map((row) => row.reduce((s, x) => s + Math.abs(x), 0)));
      logScale = 2 * logScale + Math.log(norm);
      a = b.map((row) => row.map((x) => x / norm));
    }
    return Math.exp(logScale / 4096);
  }
}

it('the designs, today and wet', () => {
  const today: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
  const wet: DesignWeights = { ...today, railPlant: 'wet' };
  for (const v of SCHEDULE_SPEEDS) for (const depth of SCHEDULE_DEPTHS_DEEP) for (const rail of SCHEDULE_RAILS) {
    const row: Record<string, unknown> = { v, depth, rail: Math.round((rail * 180) / Math.PI) };
    for (const [name, w] of [['today', today], ['wet', wet]] as const) {
      const d = scheduledDesign(v, depth, rail, w);
      const k = d.k.flat();
      row[name] = { rho: +radius(closedLoop(d.phi, d.gamma, d.steps, d)).toFixed(5), kMax: +Math.max(...k.map(Math.abs)).toFixed(3), finite: k.every(Number.isFinite) };
    }
    emit(row);
  }
});
