/**
 * The felt lean on paper (work order section 4.2): the damping of the balance's closed loop with the surprise carried
 * forward, beside today's. Read only, no ride.
 *
 * The loop is `predictiveBalance.closedLoop`'s: the true board and body, the senses 6 ticks late, the filter, the
 * predictor, the gains. Added: a line of the last 6 raw forecasts of the four sensed states (the lean, its rate, the
 * deck's roll, its rate). The command reads x = forecast + w (sense - the forecast made for the sense's moment), and the
 * line keeps the forecast before its correction.
 *
 * Checks printed first:
 *   weight 0 gives `closedLoop`'s own eigenvalues;
 *   with the true board equal to the picture's (no difference at all) the weight changes no eigenvalue.
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/felt-lean/tools/paper.ts -o <scratch>/paper.mjs --format esm --platform node
 *   node <scratch>/paper.mjs main|deep|late|scan|arms|arms-slow|modes
 * `main`, `deep`, `late` and `scan` read the channel sets and the weights one by one; `arms` reads the two arms as built, at
 * their own weights, and marks every cell that falls under half of today's damping; `arms-slow` the same from 5 to 8 m/s
 * (`../out/paper.txt` holds all of them).
 */
import {
  CONTROL_STEP, DEFAULT_WEIGHTS, FELT_LEAN, N_COMMAND, PredictiveController, TODAY_RAIL, closedLoop, continuousPlant, discretise, feltLeanWeight, leastDamping, plantAt, railTableFor, zeros,
  type Design, type DesignWeights, type FeltLean, type Mat, type RailTable,
} from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { MEASURED_RAIL_ROWS } from '../../../../../src/physics/railRowsData';

const RAD = Math.PI / 180;
/** Vicente's address's weights, as the saved rides' `weights` row prints them. */
const W = { ...DEFAULT_WEIGHTS, heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const DEPTH = 0.3;

/** The measured rows at their own speeds: today's table at 5, 7 and 9 m/s, 3.9q's at 11 and 13. */
const MEASURED: RailTable = { speeds: [...TODAY_RAIL.speeds, 11, 13], plant: { ...TODAY_RAIL.plant, ...MEASURED_RAIL_ROWS } };

const controller = new PredictiveController(W);
const blend = (v: number, rail: number): Design => (controller as unknown as { blend(v: number, d: number, r: number): Design }).blend(v, DEPTH, rail * RAD);
function board(v: number, rail: number, table: RailTable, scales?: number[]): { phi: Mat; gamma: Mat } {
  const { y, t } = plantAt(v, DEPTH, { rail: rail * RAD, body: true, plantFloor: 6, stanceDeep: true, railTable: table, ...(scales ? { scales } : {}) });
  const { a, b } = continuousPlant(y, t);
  return discretise(a, b, CONTROL_STEP);
}

/** The weights on the four sensed states' surprises: [the lean, its rate, the deck's roll, its rate]. */
export type Felt = readonly [number, number, number, number];
/** The states the four are, and the senses that give them: the deck's roll is the lean less the ankle. */
const STATE = [2, 3, 0, 1];
const SENSE: readonly (readonly [number, number])[][] = [[[0, 1]], [[1, 1]], [[0, 1], [5, -1]], [[1, 1], [6, -1]]];

/** `closedLoop` with the felt lean: its state and the line of the last N raw forecasts of the four (newest first). */
export function closedLoopFelt(truePhi: Mat, trueGamma: Mat, trueSteps: number, d: Design, w: Felt): Mat {
  const base = closedLoop(truePhi, trueGamma, trueSteps, d);
  const n = truePhi.length; const p = d.c.length; const m = N_COMMAND; const ne = d.phiE.length; const N = d.steps;
  const os = n; const oe = n + p * trueSteps; const ou = oe + ne;
  const D0 = base.length; const of = D0; const D = D0 + 4 * N;
  // The command is base's rows `ou` .. `ou + m - 1`: u = -K forecast - bias. The raw forecast itself as a map: rebuilt here.
  const predMap = zeros(ne, D0);
  for (let i = 0; i < ne; i += 1) {
    for (let j = 0; j < ne; j += 1) predMap[i][oe + j] = d.phiE[i][j];
    for (let j = 0; j < m; j += 1) predMap[i][ou + m * N + j] = d.gammaE[i][j];
  }
  const eMap = zeros(ne, D0);
  for (let i = 0; i < ne; i += 1) {
    const row = eMap[i];
    for (let q = 0; q < ne; q += 1) {
      let f = q === i ? 1 : 0;
      for (let s = 0; s < p; s += 1) f -= d.l[i][s] * d.cE[s][q];
      if (f !== 0) for (let j = 0; j < D0; j += 1) row[j] += f * predMap[q][j];
    }
    for (let s = 0; s < p; s += 1) row[os + p * (trueSteps - 1) + s] += d.l[i][s];
  }
  const raw = zeros(n, D0);
  for (let i = 0; i < n; i += 1) {
    for (let q = 0; q < n; q += 1) for (let j = 0; j < D0; j += 1) raw[i][j] += d.phiN[i][q] * eMap[q][j];
    for (let jj = 0; jj < N; jj += 1) for (let q = 0; q < m; q += 1) {
      raw[i][ou + m * (N - 1 - jj) + q] += d.pred[jj][i][q];
      if (d.bias) for (let j = 0; j < D0; j += 1) raw[i][j] += d.pred[jj][i][q] * eMap[n + q][j];
    }
  }
  const M = zeros(D, D);
  for (let i = 0; i < D0; i += 1) for (let j = 0; j < D0; j += 1) M[i][j] = base[i][j];
  // The change of the command: -K[state] w (sense - raw forecast N ticks ago), into the command's slot and the true board.
  for (let q = 0; q < m; q += 1) {
    const du = new Array<number>(D).fill(0);
    STATE.forEach((state, c) => {
      const g = -d.k[q][state] * w[c];
      for (const [s, sign] of SENSE[c]) du[os + p * (trueSteps - 1) + s] += g * sign;
      du[of + 4 * (N - 1) + c] -= g;
    });
    for (let j = 0; j < D; j += 1) { M[ou + q][j] += du[j]; for (let i = 0; i < n; i += 1) M[i][j] += trueGamma[i][q] * du[j]; }
  }
  STATE.forEach((state, c) => { for (let j = 0; j < D0; j += 1) M[of + c][j] = raw[state][j]; });
  for (let s = 1; s < N; s += 1) for (let c = 0; c < 4; c += 1) M[of + 4 * s + c][of + 4 * (s - 1) + c] = 1;
  return M;
}

const eig = (m: Mat) => eigenvalues(m, { balance: true, maxIterations: 600 });
/**
 * Only the modes that last: a size of 0.5 or more a tick (a mode of 0.5 is under 1 % in 7 ticks, 0.12 s). The delay lines
 * give the loop a chain of 12 to 20 modes at exactly zero, and the solver spreads such a chain on a circle of about 0.1
 * to 0.2 (rounding to the power of one over the chain's length). Those are not modes of the ride, and `leastDamping`
 * would read them first.
 */
const LASTS = 0.5;
const lasting = (m: Mat) => eig(m).filter((z) => Math.hypot(z.re, z.im) >= LASTS);
const least = (m: Mat) => leastDamping(lasting(m));
const radius = (m: Mat) => Math.max(...eig(m).map((z) => Math.hypot(z.re, z.im)));
const f3 = (x: number) => `${x < 0 ? '-' : ' '}${Math.abs(x).toFixed(3)}`;

const ALL: Felt = [1, 1, 1, 1];
const SETS: [string, Felt][] = [['lean+rate', [1, 1, 0, 0]], ['rate', [0, 1, 0, 0]], ['all four', ALL], ['half of all', [0.5, 0.5, 0.5, 0.5]], ['lean+rate+roll', [1, 1, 1, 0]]];

const mode = process.argv[2] ?? 'main';
{
  // The checks.
  let worst = 0; let worstSame = 0;
  for (const v of [8, 9, 10, 11, 12]) for (const rail of [0, 12, 30]) {
    const d = blend(v, Math.min(rail, 12));
    const t = board(v, rail, MEASURED);
    const a = eig(closedLoop(t.phi, t.gamma, d.steps, d)).map((z) => Math.hypot(z.re, z.im)).filter((r) => r > 1e-3).sort((x, y) => y - x);
    const b = eig(closedLoopFelt(t.phi, t.gamma, d.steps, d, [0, 0, 0, 0])).map((z) => Math.hypot(z.re, z.im)).filter((r) => r > 1e-3).sort((x, y) => y - x);
    for (let i = 0; i < Math.min(10, a.length); i += 1) worst = Math.max(worst, Math.abs(a[i] - b[i]));
  }
  // The true board equal to the controller's own model: only at the table's own points is the blend one model (between them
  // its forward run and its model are blended apart, so the picture misses a little of itself).
  for (const v of [8, 9, 10, 11, 12]) for (const rail of [0, 10, 15]) {
    const d = blend(v, rail);
    const x = least(closedLoop(d.phi, d.gamma, d.steps, d));
    const y = least(closedLoopFelt(d.phi, d.gamma, d.steps, d, ALL));
    worstSame = Math.max(worstSame, Math.abs(x.damping - y.damping));
  }
  console.log(`check: weight 0 against closedLoop, the ten largest radii, largest difference ${worst.toExponential(1)}`);
  console.log(`check: the true board the controller's own model, the least damping with the whole weight against none, largest difference ${worstSame.toExponential(1)}`);
}
const speeds = [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12];
function table(title: string, cases: [number, number, number][], truth: (v: number, rail: number) => { phi: Mat; gamma: Mat }, late = 0): void {
  console.log(`\n${title}`);
  console.log(`  speed rail design | today: damping (Hz) radius | ${SETS.map(([n]) => n).join(' | ')}   (damping, radius, x of today's damping)`);
  for (const [v, rail, dr] of cases) {
    const d = blend(v, dr);
    const t = truth(v, rail);
    const base = closedLoopFelt(t.phi, t.gamma, d.steps + late, d, [0, 0, 0, 0]);
    const b = least(base);
    const cells = SETS.map(([, w]) => { const m = closedLoopFelt(t.phi, t.gamma, d.steps + late, d, w); const q = least(m); return `${f3(q.damping)} (${q.frequency.toFixed(2)}) ${radius(m).toFixed(4)} ${b.damping > 0 ? `x${(q.damping / b.damping).toFixed(2)}` : `${f3(q.damping - b.damping)}`}`; });
    console.log(`  ${v.toFixed(1).padStart(4)}  ${String(rail).padStart(3)}  ${String(dr).padStart(3)}   | ${f3(b.damping)} (${b.frequency.toFixed(2)}) ${radius(base).toFixed(4)} | ${cells.join(' | ')}`);
  }
}
if (mode === 'main') {
  const cases = [0, 12].flatMap((rail) => speeds.map((v) => [v, rail, rail] as [number, number, number]));
  table('Compress, the board as today\'s picture has it (G12b)', cases, (v, rail) => board(v, rail, railTableFor(W)));
  table('Compress, the board as the measured rows have it', cases, (v, rail) => board(v, rail, MEASURED));
}
if (mode === 'deep') {
  const cases = [20, 30, 40].flatMap((rail) => speeds.map((v) => [v, rail, 12] as [number, number, number]));
  table('Compress, the board deep on its rail as the measured rows have it, the balance at its 12 deg', cases, (v, rail) => board(v, rail, MEASURED));
}
if (mode === 'late') {
  const cases = [0, 12].flatMap((rail) => speeds.map((v) => [v, rail, rail] as [number, number, number]));
  table('Compress, the measured rows, the senses one tick later than the balance thinks', cases, (v, rail) => board(v, rail, MEASURED), 1);
}
if (mode === 'modes') {
  // Every mode of a size of 0.4 or more a tick, at one point: its frequency, damping, size and the time it takes to halve.
  const [v, rail, dr] = (process.argv[3] ?? '10.5,12,12').split(',').map(Number);
  const d = blend(v, dr);
  const t = board(v, rail, process.argv[4] === 'picture' ? railTableFor(W) : MEASURED);
  for (const [name, w] of [['today', [0, 0, 0, 0]], ['rate', [0, 1, 0, 0]], ['lean+rate', [1, 1, 0, 0]], ['all four', ALL], ['half of all', [0.5, 0.5, 0.5, 0.5]]] as [string, Felt][]) {
    const list = eig(closedLoopFelt(t.phi, t.gamma, d.steps, d, w)).filter((z) => z.im >= 0 && Math.hypot(z.re, z.im) >= 0.4)
      .map((z) => { const r = Math.hypot(z.re, z.im); const re = Math.log(r) / CONTROL_STEP; const im = Math.atan2(z.im, z.re) / CONTROL_STEP; return { r, f: im / (2 * Math.PI), z: -re / Math.hypot(re, im), half: Math.log(0.5) / re }; })
      .sort((a, b) => a.f - b.f);
    console.log(`${v} m/s rail ${rail} design ${dr}, ${name}: ${list.map((m) => `${m.f.toFixed(2)} Hz z ${m.z.toFixed(2)} r ${m.r.toFixed(3)} half ${m.half < 0 ? 'GROWS ' : ''}${Math.abs(m.half).toFixed(2)} s`).join(' | ')}`);
  }
}
if (mode === 'scan') {
  // The least lasting damping against the weight, all four states, and the slow mode alone (under 4 Hz).
  const weights = [0, 0.25, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1];
  const slow = (m: Mat) => leastDamping(lasting(m).filter((z) => Math.abs(Math.atan2(z.im, z.re)) / CONTROL_STEP / (2 * Math.PI) < 4));
  for (const [rail, dr, name] of [[0, 0, 'rail 0'], [12, 12, 'rail 12'], [20, 12, 'rail 20, the balance at 12'], [30, 12, 'rail 30, the balance at 12']] as [number, number, string][]) {
    for (const [label, pick] of [['every lasting mode', least], ['the slow mode, under 4 Hz', slow]] as [string, typeof least][]) {
      console.log(`\nthe measured rows, ${name}, ${label}: damping at weight ${weights.join(', ')}`);
      for (const v of speeds) {
        const d = blend(v, dr); const t = board(v, rail, MEASURED);
        const got = weights.map((w) => pick(closedLoopFelt(t.phi, t.gamma, d.steps, d, [w, w, w, w])).damping);
        console.log(`  ${v.toFixed(1).padStart(4)}  ${got.map(f3).join(' ')}   x of today's: ${got.map((q) => (got[0] > 0 ? (q / got[0]).toFixed(2) : '  - ')).join(' ')}`);
      }
    }
  }
}
if (mode === 'arms' || mode === 'arms-slow') {
  // The two arms as built. The board at a rail, the balance at its own cap of 12 deg past that; the weight is the arm's at a
  // deck roll equal to the rail (`deep`) or at a lean equal to it (`turn`), so a flat-water reading of both.
  // `arms-slow`: the same under the work order's 8 m/s, where the board is deep on its rail too (`miss.py`, section 4).
  const speeds = mode === 'arms' ? [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12] : [5, 5.5, 6, 6.5, 7, 7.5, 8];
  const slow = (m: Mat) => leastDamping(lasting(m).filter((z) => Math.abs(Math.atan2(z.im, z.re)) / CONTROL_STEP / (2 * Math.PI) < 4));
  for (const form of ['deep', 'turn'] as FeltLean[]) for (const [name, truth] of [['the measured rows', MEASURED], ["today's picture", railTableFor(W)]] as [string, RailTable][]) {
    const f = FELT_LEAN[form];
    console.log(`\n${form} as built (by ${f.by === 0 ? "the deck's roll" : 'the lean'}, ${(f.from / RAD).toFixed(0)} to ${(f.to / RAD).toFixed(0)} deg, at most ${f.most}), Compress, the board on ${name}`);
    console.log('  rail weight | speed: every lasting mode, today > with it (x), then the slow mode under 4 Hz the same way; * under half of today\'s; ! unstable with it; (!) unstable today');
    // `turn` opens by the lean, and the body leans further than the deck rolls: so at 12 deg of rail also at its whole weight.
    for (const [rail, lean] of [[0, 0], [12, 12], ...(form === 'turn' ? [[12, 16]] : []), [20, 20], [25, 25], [30, 30], [35, 35], [40, 40]]) {
      const w = feltLeanWeight(form, lean * RAD);
      const cells = speeds.map((v) => {
        const d = blend(v, Math.min(rail, 12)); const t = board(v, rail, truth);
        const was = closedLoopFelt(t.phi, t.gamma, d.steps, d, [0, 0, 0, 0]), now = closedLoopFelt(t.phi, t.gamma, d.steps, d, [w, w, w, w]);
        return [least, slow].map((pick) => {
          const a = pick(was).damping, b = pick(now).damping;
          return `${f3(a)}>${f3(b)}${a > 0 ? ` x${(b / a).toFixed(3)}${b < 0.5 * a ? '*' : ' '}` : ' (!)   '}${b < 0 && a > 0 ? '!' : ' '}`;
        }).join('/');
      });
      console.log(`  ${String(rail).padStart(3)}${lean === rail ? '  ' : ` (lean ${lean} or more) `}${w.toFixed(2)}  | ${speeds.map((v, i) => `${v}: ${cells[i]}`).join(' | ')}`);
    }
  }
}
