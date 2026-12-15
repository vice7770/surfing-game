/**
 * The new surfer, step 3.2d (the advisor's ruling 29h; docs/research/new-rider/3.2, Part 4): balance by prediction.
 *
 * The plant is step 3.2c's (`rollModel.ts` `twistRows`): the board's roll, sway and yaw on the water's measured captive
 * derivatives, the body a point mass on its leg over the feet, the upper body a second yaw body on the legs' twist, and
 * the two commands (the ankle's rest and the twist's torque) through the muscles' 0.05 s lag. The human:
 * - senses the body's bank and its rate (the vestibular organs), the head's yaw rate (the canals; the head turns with
 *   the upper body), the twist's angle and rate, and the ankle's own angle and rate (the legs' own sense). Not the slip,
 *   and not the board's roll except through the ankle and the bank. Everything sensed arrives `delay` s late;
 * - keeps an internal model of the plant: a steady Kalman filter estimates the whole state as it was `delay` ago, and a
 *   predictor runs the model forward over the delay with the commands already sent, to now (Kuo 2005; Miall, Weir,
 *   Wolpert and Stein 1993: a Smith predictor; recalled);
 * - acts on the prediction with LQR gains (both channels). A surprise is still answered `delay` s late.
 * Everything runs at the frame's rate (`CONTROL_STEP`), the commands held over each frame. Gains and the model are
 * designed at each speed and stance of a table and interpolated between them.
 *
 * State order here: [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a] (the board's roll and its rate, the body's bank and its rate,
 * the board's yaw rate, its slip, the twist and the upper body's yaw rate, the ankle's lagged rest and the twist's
 * lagged torque); commands [u_a, u_t].
 */
import { HEAVE_AT, N_HEAVE, boardDerivatives, lateralCompliance, twistRows, twistStateCount, type HeavePlant, type RiderBody, type TwistPlant, type YawPlant } from './rollModel';
import { WOBBLE } from './wobbleKnobs';
import { MEASURED_PICTURE, MEASURED_WATER, measuredMultipliers, type MeasuredMultipliers } from './measuredPicture';
import { deepPictureMultipliers } from './refitPicture';
import { buildRailTable, type RailRows } from './railRows';

export type Mat = number[][];
export const zeros = (r: number, c: number): Mat => Array.from({ length: r }, () => new Array<number>(c).fill(0));
export const eye = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
export const transpose = (a: Mat): Mat => a[0].map((_, j) => a.map((row) => row[j]));
export function mul(a: Mat, b: Mat): Mat {
  const out = zeros(a.length, b[0].length);
  for (let i = 0; i < a.length; i += 1) for (let k = 0; k < b.length; k += 1) {
    const v = a[i][k];
    if (v === 0) continue;
    const bk = b[k];
    const oi = out[i];
    for (let j = 0; j < bk.length; j += 1) oi[j] += v * bk[j];
  }
  return out;
}
export const add = (a: Mat, b: Mat, s = 1): Mat => a.map((row, i) => row.map((v, j) => v + s * b[i][j]));
export const scale = (a: Mat, s: number): Mat => a.map((row) => row.map((v) => v * s));
const norm1 = (a: Mat) => a.reduce((s, row) => s + row.reduce((t, v) => t + Math.abs(v), 0), 0);
export function inverse(a: Mat): Mat {
  const n = a.length;
  const m = a.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c += 1) {
    let p = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (m[p][c] === 0) throw new Error('singular');
    [m[c], m[p]] = [m[p], m[c]];
    const d = m[c][c];
    for (let j = 0; j < 2 * n; j += 1) m[c][j] /= d;
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const f = m[r][c];
      if (f === 0) continue;
      for (let j = 0; j < 2 * n; j += 1) m[r][j] -= f * m[c][j];
    }
  }
  return m.map((row) => row.slice(n));
}
/** e^A by scaling and squaring with a Taylor series (the matrices here are small). */
export function expm(a: Mat): Mat {
  const n = a.length;
  const size = norm1(a) / n;
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(size, 1e-12) / 0.25)));
  const as = scale(a, 2 ** -s);
  let term = eye(n);
  let sum = eye(n);
  for (let k = 1; k <= 14; k += 1) {
    term = scale(mul(term, as), 1 / k);
    sum = add(sum, term);
  }
  for (let i = 0; i < s; i += 1) sum = mul(sum, sum);
  return sum;
}
/** The zero-order-hold discretisation over `t`: Φ = e^{A t}, Γ = ∫₀ᵗ e^{A s} ds B. */
export function discretise(a: Mat, b: Mat, t: number): { phi: Mat; gamma: Mat } {
  const n = a.length;
  const m = b[0].length;
  const big = zeros(n + m, n + m);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) big[i][j] = a[i][j] * t;
    for (let j = 0; j < m; j += 1) big[i][n + j] = b[i][j] * t;
  }
  const e = expm(big);
  return { phi: e.slice(0, n).map((row) => row.slice(0, n)), gamma: e.slice(0, n).map((row) => row.slice(n)) };
}
/**
 * The discrete algebraic Riccati equation X = AᵀXA − AᵀXB (R + BᵀXB)⁻¹ BᵀXA + Q by the structure-preserving doubling
 * algorithm (Chu, Fan, Lin and Wang 2004); returns X.
 */
export function dare(a: Mat, b: Mat, q: Mat, r: Mat): Mat {
  const n = a.length;
  let A = a;
  let G = mul(mul(b, inverse(r)), transpose(b));
  let H = q;
  for (let it = 0; it < 80; it += 1) {
    const w = inverse(add(eye(n), mul(G, H)));
    const aw = mul(A, w);
    const nextA = mul(aw, A);
    const nextG = add(G, mul(mul(aw, G), transpose(A)));
    const nextH = add(H, mul(mul(mul(transpose(A), H), w), A));
    const change = norm1(add(nextH, H, -1));
    A = nextA; G = nextG; H = nextH;
    if (change <= 1e-12 * Math.max(1, norm1(H))) break;
  }
  return H.map((row, i) => row.map((v, j) => (v + H[j][i]) / 2));
}
/** The discrete LQR gain (u = −K x). */
export function dlqr(phi: Mat, gamma: Mat, q: Mat, r: Mat): Mat {
  const x = dare(phi, gamma, q, r);
  const gt = transpose(gamma);
  return mul(inverse(add(r, mul(mul(gt, x), gamma))), mul(mul(gt, x), phi));
}
/** The steady Kalman filter's gain in the current form (x̂ = x̂⁻ + L (y − C x̂⁻)) for process noise W and sensor noise V. */
export function kalman(phi: Mat, c: Mat, w: Mat, v: Mat): Mat {
  const p = dare(transpose(phi), transpose(c), w, v);
  const ct = transpose(c);
  return mul(mul(p, ct), inverse(add(mul(mul(c, p), ct), v)));
}

/** Indices of the state, and the sizes. */
export const N_STATE = 10;
export const N_SENSE = 7;
export const N_COMMAND = 2;
/** The frame: the controller's step, s. */
export const CONTROL_STEP = 1 / 60;
/** The sensing delay the internal model assumes, s (as 3.2's `BALANCE_DELAY`), and the muscles' lag. */
export const PREDICT_DELAY = 0.1;
export const PREDICT_LAG = 0.05;

/**
 * The senses as rows over the state: the bank, its rate, the head's yaw rate, the twist, its rate, the ankle's angle
 * (θ − φ) and rate.
 *
 * **With the board's heave and pitch carried as states, two more (step 3.2p, ruling 29w item 1).** 3.2m found the
 * least damped mode of the whole loop is then the board's own 0.33–0.74 Hz heave and pitch, and that the balance runs
 * it **open-loop** because nothing in this matrix touches those states. A real rider has both senses:
 * - **the load through the feet**, which is the vertical specific force at the deck, m/s², + up. On this plant that is
 *   the heave's own acceleration row of A, so the caller passes it in (`load`); it carries h, the pitch, their rates
 *   and the four states the ten-state model already had, each at its measured weight. The soles and the Golgi organs
 *   sense force, not position, and this is the force they sense.
 * - **the board's nose-up pitch rate**, rad/s, which the canals sense directly as they sense the head's yaw rate, and
 *   which the legs feel as the deck's angle changing under the feet.
 * Neither is a new measurement in the game: `rider.contact.load` and the board's own spin are both already there. Both
 * arrive through the same 0.1 s sensing line as every other channel.
 */
export function senseMatrix(n = N_STATE, load?: readonly number[]): Mat {
  const rows = load && n > N_STATE ? N_SENSE + 2 : N_SENSE;
  const c = zeros(rows, n);
  c[0][2] = 1;
  c[1][3] = 1;
  c[2][7] = 1;
  c[3][6] = 1;
  c[4][7] = 1; c[4][4] = -1;
  c[5][2] = 1; c[5][0] = -1;
  c[6][3] = 1; c[6][1] = -1;
  if (rows > N_SENSE) {
    // The load through the feet: ẇ, the second heave row of A (h at N_STATE, ḣ at N_STATE + 1).
    for (let j = 0; j < n; j += 1) c[N_SENSE][j] = load![j];
    // The board's pitch rate, θ̇_b at N_STATE + 3.
    c[N_SENSE + 1][N_STATE + 3] = 1;
  }
  return c;
}

/**
 * The continuous plant (A, B) in this file's state order, from `YawPlant` and `TwistPlant`, with the muscles' lag.
 *
 * Ten states as before, or **fourteen** when the plant carries the board's heave and pitch (`YawPlant.heave`, ruling
 * 29t item 2): the four new states go on the end, so every index the game's controller uses stays where it was and a
 * plant without the block is byte-for-byte the plant it always was.
 */
export function continuousPlant(y: YawPlant, t: TwistPlant, lag = PREDICT_LAG, load = 1): { a: Mat; b: Mat } {
  const fixed = twistStateCount(y);
  const rows = twistRows(y, t, load, fixed);
  // twistRows' order: [φ, φ̇, θ, θ̇, r, β, δ, ι, θ_t, ω_u, τ_a, (h, ḣ, θ_b, θ̇_b)];
  // here [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a, (h, ḣ, θ_b, θ̇_b)].
  const map = fixed > HEAVE_AT ? [0, 1, 2, 3, 4, 5, 8, 9, 6, 10, 11, 12, 13, 14] : [0, 1, 2, 3, 4, 5, 8, 9, 6, 10];
  const n = map.length;
  const a = zeros(n, n);
  // Every row but the two muscle lags (8 and 9), which are the commands' own.
  for (let i = 0; i < n; i += 1) {
    if (i === 8 || i === 9) continue;
    for (let j = 0; j < n; j += 1) a[i][j] = rows[map[i]][map[j]];
  }
  a[8][8] = -1 / lag;
  a[9][9] = -1 / lag;
  const b = zeros(n, N_COMMAND);
  b[8][0] = 1 / lag;
  b[9][1] = 1 / lag;
  return { a, b };
}

/**
 * The water's captive derivatives with the rigid point rider (docs/research/new-rider/roll-plant `plant.ts`, part
 * `captive`): [N, Y, K] per rad of roll, per rad of slip, per rad/s of yaw rate and per rad/s of roll rate about the
 * deck, in the lab's axes. 5, 7 and 9 m/s from the roll-plant study (`results/plant-point.jsonl`); the other speeds
 * measured the same way for step 3.2d (`3.2/results/plant-speeds.jsonl`); the roll rate's is the mean of 0.2 and
 * 0.5 rad/s. Below 5 m/s the board does not plane (it trims 26° at 4.5 m/s, 46° at 4). `drag` is the terminal plane's sine (the
 * feet carry the hull's drag forward; `bars.probe.ts`'s TERMINAL at 5, 7, 9 and 12 m/s, linear between, held below 5).
 */
export interface LabPlant { roll: number[]; slip: number[]; yaw: number[]; rate: number[]; drag: number }
export const PLANT_SPEEDS: Record<string, LabPlant> = {
  '4': { roll: [-37.2, -177.6, -268.7], slip: [143.8, 343.8, -63.0], yaw: [-18.7, 43.0, -61.3], rate: [-7.69, -8.0, -4.33], drag: 0.2312 }, // trim 46.4°, draft 0.513 m
  '4.5': { roll: [-98.0, -326.6, -322.0], slip: [41.3, 550.0, -191.4], yaw: [-3.8, 31.0, -32.5], rate: [-3.52, -12.0, -1.51], drag: 0.2312 }, // trim 25.9°, draft 0.293 m
  '5': { roll: [-98.0, -361.0, -310.0], slip: [-28.6, 704.7, -272.7], yaw: [-3.3, 37.0, -30.0], rate: [-1.63, -13.9, -0.84], drag: 0.2312 }, // trim 19.3°, draft 0.215 m
  '5.5': { roll: [-98.5, -383.9, -299.7], slip: [-95.1, 865.2, -354.1], yaw: [-5.1, 43.0, -30.7], rate: [-0.27, -15.55, -0.43], drag: 0.2212 }, // trim 15.3°, draft 0.166 m
  '6': { roll: [-105.4, -395.3, -296.8], slip: [-161.0, 1031.3, -411.4], yaw: [-7.6, 50.0, -31.7], rate: [0.87, -17.0, -0.62], drag: 0.2112 }, // trim 12.6°, draft 0.133 m
  '6.5': { roll: [-107.7, -401.1, -296.2], slip: [-226.3, 1203.2, -458.9], yaw: [-10.3, 56.0, -32.6], rate: [1.79, -18.35, -1.24], drag: 0.2011 }, // trim 10.7°, draft 0.109 m
  '7': { roll: [-104.9, -412.5, -285.3], slip: [-296.2, 1398.0, -530.6], yaw: [-13.1, 63.0, -34.5], rate: [2.63, -19.55, -1.52], drag: 0.191 }, // trim 9.2°, draft 0.091 m
  '7.5': { roll: [-68.8, -429.7, -143.2], slip: [-369.0, 1627.2, -641.7], yaw: [-16.2, 70.0, -38.2], rate: [3.31, -21.1, -1.28], drag: 0.1882 }, // trim 8.8°, draft 0.085 m
  '8': { roll: [-98.5, -401.1, -227.5], slip: [-452.6, 1776.2, -662.9], yaw: [-19.3, 75.0, -37.5], rate: [4.27, -21.55, -2.19], drag: 0.1855 }, // trim 5.6°, draft 0.056 m
  '8.5': { roll: [-112.3, -441.2, -229.2], slip: [-536.9, 2079.8, -829.6], yaw: [-22.2, 83.0, -43.6], rate: [4.92, -23.9, -1.43], drag: 0.1828 }, // trim 7.3°, draft 0.07 m
  '9': { roll: [-122.0, -418.3, -326.6], slip: [-573.0, 2234.5, -775.2], yaw: [-21.5, 86.0, -40.7], rate: [4.92, -24.0, -2.62], drag: 0.18 }, // trim 5.7°, draft 0.045 m
  '9.5': { roll: [-143.8, -401.1, -318.0], slip: [-702.4, 2475.2, -842.2], yaw: [-26.9, 92.0, -41.3], rate: [6.14, -25.1, -3.99], drag: 0.1821 }, // trim 4.8°, draft 0.042 m
  '10': { roll: [-140.9, -441.2, -283.0], slip: [-781.5, 2790.3, -1020.4], yaw: [-28.7, 99.0, -47.4], rate: [6.5, -26.9, -3.0], drag: 0.1842 }, // trim 5.7°, draft 0.047 m
  '10.5': { roll: [-135.8, -406.8, -350.1], slip: [-833.7, 2962.2, -930.5], yaw: [-28.3, 102.0, -43.5], rate: [6.58, -27.45, -4.12], drag: 0.1863 }, // trim 4.3°, draft 0.027 m
  '11': { roll: [-157.0, -401.1, -357.0], slip: [-966.6, 3242.9, -998.1], yaw: [-33.1, 108.0, -44.0], rate: [7.57, -28.45, -5.56], drag: 0.1884 }, // trim 4.4°, draft 0.034 m
  '11.5': { roll: [-165.6, -424.0, -387.9], slip: [-1038.8, 3558.1, -1127.6], yaw: [-33.6, 114.0, -48.3], rate: [7.68, -29.9, -4.89], drag: 0.1904 }, // trim 4.8°, draft 0.03 m
  '12': { roll: [-161.0, -395.3, -448.6], slip: [-1115.5, 3741.4, -1006.1], yaw: [-34.4, 117.0, -43.3], rate: [8.01, -30.1, -6.15], drag: 0.1925 }, // trim 2.9°, draft 0.017 m
};

/**
 * The water's derivatives at a HELD RAIL, **every hold shown settled** (ruling 29t item 1; step 3.2m). At 5, 7 and
 * 9 m/s and rails of 0, 10, 15, 20, 30 and 40°
 * (`../../docs/research/new-rider/rail-dig/settled.probe.ts` PART=free, `results/settled-long.jsonl`). At each point the
 * board is first held at that roll with its yaw and its sideslip free, so it settles into the turn that rail makes
 * (`trimYaw`, rad/s; `trimSlipDeg`, the path's angle in the level plane; `pull`, the turn's pull over what the rail's
 * own lean would balance). The twelve derivatives are then central differences about that trim, held.
 *
 * **This table replaces step 3.2f's, and the numbers are three to nine times smaller.** 3.2f held each perturbation
 * 0.6 s and averaged its last quarter-second. At a rail that lands on the overshoot of the board's own heave: a slide
 * at heel costs the flat bottom its lift, the board drops, and the drop takes one to two seconds and rings
 * (`docs/research/new-rider/rail-dig/README.md` §5.1, ruling 29t). Held until it stops moving, the side force per
 * radian of sideslip at 7 m/s runs +1409, +936, +406, −188, −800, −559 over 0 to 40° of rail, where 3.2f read +1398,
 * +825, —, −1387, −2610, −4143.
 *
 * What survives and what does not:
 * - **The sign change survives.** The side force per sideslip still crosses zero, at about 18° of rail at 7 and
 *   9 m/s. **At 5 m/s it does not cross at all** up to 20°, where 3.2f read −378.
 * - **"The plant past 15° cannot be stabilised by any controller" does not survive.** On this table a controller
 *   designed at the rail is positively damped at every point measured, 7 m/s at 40° included, where 3.2f's numbers
 *   gave −1 (`3.2/results/predict-railmodel-32m.jsonl`). That was the whole argument for ruling 29s, and for keeping
 *   `SCHEDULE_RAIL_CAP` at 5°.
 * - **The righting moment about the feet still turns over past about 18°, but by a twentieth of what was read**
 *   (K per roll at 7 m/s: −283, −121, −45, +40, +54, +70, against 3.2f's −285, −180, +250, +286, +435), and at 5 m/s
 *   it stays righting at every rail.
 *
 * **The standing rule this table is kept under (ruling 29t): a captive hold's number is not used until the hold is
 * shown settled.** Each number here is a whole second's mean at the end of a ten-second hold, and the probe prints a
 * ladder against how long the hold has run beside every one, so a reader can see it settled rather than be told. The
 * few cells that were still moving after ten seconds carry a comment saying so; they are the 30° and 40° rows whose
 * trim 3.2f had already flagged as the least steady.
 *
 * - **Measured:** every point here. 5 m/s at 30° and 40° is missing: the board does not hold a turn there (at 30° the
 *   run goes non-finite, at 40° it spins out to 71° of sideslip and sinks). At 5 m/s the rail is clamped to 20°.
 * - The 0° rows are **this method's own**, not `PLANT_SPEEDS`'. `railCorrection` adds the difference from the 0° row to
 *   `PLANT_SPEEDS`, so straight running is untouched and the rail's effect is internally consistent. Rail 0 reproduces
 *   `PLANT_SPEEDS` within 1 % on eleven of the twelve; the twelfth, the side force per yaw rate, differs because
 *   `PLANT_SPEEDS` takes it one-sided (46 against 63 at 7 m/s) and this is a central difference. That derivative is
 *   noticeably non-linear in the yaw rate even at no rail.
 * - A symmetric hull's derivatives are even in the rail (the mirror flips the state and the moments together), so the
 *   table is read at |rail|.
 */
export interface RailPlant { roll: number[]; slip: number[]; yaw: number[]; rate: number[]; trimYaw: number; trimSlipDeg: number; pull: number | null }
export const RAIL_PLANT: Record<string, RailPlant> = {
  '5|0': { roll: [-97.9,-360.7,-312.6], slip: [-28.5,712,-278.7], yaw: [-3.3,9.3,-7.7], rate: [-1.5,-14.1,-0.6], trimYaw: 0, trimSlipDeg: 0, pull: null },
  '5|10': { roll: [-31.8,-454.8,-80.6], slip: [-119.4,521,-167], yaw: [-5.5,9.8,-7.7], rate: [-0.8,-8.9,-3.3], trimYaw: -0.2925, trimSlipDeg: -3.513, pull: 0.845 },
  '5|15': { roll: [-105.9,-553,-67.8], slip: [-216.8,250.1,43.9], yaw: [-8.7,7.8,-7.4], rate: [3.1,-2.2,-3], trimYaw: -0.4527, trimSlipDeg: -5.286, pull: 0.861 },
  '5|20': { roll: [-171.3,-633.3,-81.8], slip: [-308,107.1,76], yaw: [-12.6,8.4,-8.4], rate: [0.9,1.9,-1.8], trimYaw: -0.5903, trimSlipDeg: -7.222, pull: 0.827 },
  '7|0': { roll: [-103.6,-408.8,-282.5], slip: [-296.2,1408.7,-539.5], yaw: [-13.1,46.1,-21], rate: [2.8,-19.8,-1.3], trimYaw: 0, trimSlipDeg: 0, pull: null },
  '7|10': { roll: [-86.2,-455.1,-134.1], slip: [-406.8,936.4,-212.5], yaw: [-17.7,28.3,-8.6], rate: [3.7,-12.8,-4.3], trimYaw: -0.2164, trimSlipDeg: -1.503, pull: 0.876 }, // held 10 s and still moving: roll, rate
  '7|15': { roll: [-105.5,-587.5,-44.9], slip: [-514.3,404.9,131], yaw: [-24.7,15.2,-7.2], rate: [5.5,-5.5,-6.2], trimYaw: -0.3213, trimSlipDeg: -2.286, pull: 0.856 },
  '7|20': { roll: [-173.5,-758.8,40.5], slip: [-647.1,-187.6,486.9], yaw: [-25.9,-11.3,12.9], rate: [9.8,-1.4,-4.9], trimYaw: -0.4309, trimSlipDeg: -3.314, pull: 0.845 },
  '7|30': { roll: [-312.9,-988.3,39.6], slip: [-888.6,-794.7,532.8], yaw: [-42.8,-7.8,-4.2], rate: [11.9,4.4,-3.6], trimYaw: -0.6778, trimSlipDeg: -5.636, pull: 0.838 },
  '7|40': { roll: [-223.4,-1151.2,60.3], slip: [-368.4,-576.1,422.5], yaw: [-38.9,-3.4,-5.6], rate: [5.3,6.2,-4.2], trimYaw: -0.9685, trimSlipDeg: -9.088, pull: 0.824 },
  '9|0': { roll: [-121.3,-417.2,-284.5], slip: [-600.3,2274.4,-833.6], yaw: [-23.5,71.5,-29.4], rate: [5.4,-24.6,-2.4], trimYaw: 0, trimSlipDeg: 0, pull: null }, // held 10 s and still moving: roll
  '9|10': { roll: [-94.5,-405.7,-146.3], slip: [-717.9,1581.8,-127.8], yaw: [-29.7,45.8,-9.7], rate: [6.7,-16.9,-6.6], trimYaw: -0.1663, trimSlipDeg: -0.895, pull: 0.865 }, // held 10 s and still moving: slip
  '9|15': { roll: [-151.4,-489.2,-84.6], slip: [-766.3,589.4,629.2], yaw: [-34,17.3,9.6], rate: [10.1,-10.4,-7.2], trimYaw: -0.2422, trimSlipDeg: -1.52, pull: 0.829 },
  '9|20': { roll: [-225.1,-656.8,20.7], slip: [-896,-151.6,740.5], yaw: [-39,-5.6,13.2], rate: [16.3,-5.4,-6.8], trimYaw: -0.3194, trimSlipDeg: -2.325, pull: 0.805 },
  '9|30': { roll: [-422.5,-985.3,76.6], slip: [-891.4,-547.5,525.8], yaw: [-46.4,-17.8,5.7], rate: [34.6,6.8,-6.2], trimYaw: -0.4878, trimSlipDeg: -4.737, pull: 0.775 }, // held 10 s and still moving: slip
  '9|40': { roll: [-488.9,-1247.6,47.4], slip: [-766,-537.2,314.5], yaw: [-52.5,-22.4,1.8], rate: [44.8,13.7,-4.8], trimYaw: -0.6924, trimSlipDeg: -7.919, pull: 0.757 },
};
export const RAIL_SPEEDS = [5, 7, 9];
export const RAIL_ANGLES = [0, 10, 15, 20, 30, 40];
/**
 * **A rail table** (step 3.9v phase 2): the speeds its rows are measured at (m/s, rising) and its rows (`RAIL_PLANT`'s
 * keys and shape). `railCorrection` and `railPull` read the one they are given; the balance's is chosen per rider by
 * `DesignWeights.railRows` (`railTableFor`, the `?fastRail` dev switch).
 */
export interface RailTable { readonly speeds: readonly number[]; readonly plant: Readonly<Record<string, RailPlant>> }
/** Today's rail table: `RAIL_SPEEDS` and `RAIL_PLANT` themselves, which nothing in `src` writes. */
export const TODAY_RAIL: RailTable = { speeds: RAIL_SPEEDS, plant: RAIL_PLANT };
/** The tables of the measured rows, each built once on first use (`railTableFor`). */
const railTables = new Map<RailRows, RailTable>();
/**
 * **The rail table a balance with these weights reads** (step 3.9v phase 2, `DesignWeights.railRows`, the `?fastRail`
 * dev switch): today's (`TODAY_RAIL`) without `railRows`; otherwise `railRows.buildRailTable`'s table, built once and
 * kept, so every design and every pull of that table reads the same object. Today's table is never written.
 *
 * `railRows` with `heaveSense` is refused: the held tables (`FROZEN_PLANT`, `HEAVE_PLANT`) have no rows above 9 m/s, so
 * a balance on the held plant would read today's rows under a pull from the measured ones. The 3.9v probe refused the
 * same pair (`assertNoSink`). No address sets `heaveSense`.
 */
export function railTableFor(weights?: Pick<DesignWeights, 'railRows' | 'heaveSense'>): RailTable {
  const rows = weights?.railRows;
  if (rows === undefined) return TODAY_RAIL;
  if (weights?.heaveSense) throw new Error(`railRows ${rows} (?fastRail) does not combine with heaveSense: FROZEN_PLANT and HEAVE_PLANT have no rows above 9 m/s`);
  let table = railTables.get(rows);
  if (!table) {
    table = buildRailTable(rows, TODAY_RAIL, RAIL_ANGLES);
    railTables.set(rows, table);
  }
  return table;
}
/** The largest rail the table has at a speed, rad (5 m/s stalls above 20°). */
export function railLimit(speed: number): number {
  const most = speed < 6 ? 20 + ((speed - 5) / 1) * 20 : 40;
  return (Math.min(40, Math.max(10, most)) * Math.PI) / 180;
}
/**
 * The rail's correction to the twelve derivatives at a speed, as differences from the same method's 0° row: the straight
 * table (`PLANT_SPEEDS`, all 17 speeds) is left exactly as it was, and the rail only adds. Linear in the rail between
 * the table's angles and in the speed between 5, 7 and 9 m/s, held outside.
 * Step 3.9v phase 2: `table` is the rail table read (`railTableFor`); omitted, today's, bit for bit as before.
 */
export function railCorrection(speed: number, rail: number, table: RailTable = TODAY_RAIL): { roll: number[]; slip: number[]; yaw: number[]; rate: number[] } {
  return correctionIn(table.plant, speed, rail, table.speeds);
}
/** The twelve derivatives a rail table carries, in the lab's axes (`railCorrection`'s and `frozenCorrection`'s shape). */
type Twelve = { roll: number[]; slip: number[]; yaw: number[]; rate: number[] };
/**
 * `railCorrection`'s own body, over whichever table is given: the free one (`RAIL_PLANT`, the shipped ten-state plant)
 * or the held one (`FROZEN_PLANT`, the plant a controller that carries heave and pitch must read). The arithmetic is
 * unchanged, so the free path is bit-for-bit what it was.
 * Step 3.9v phase 2: `speeds` are the table's own (`RailTable.speeds`); the held table reads today's, `RAIL_SPEEDS`.
 */
function correctionIn<T extends Twelve>(table: Readonly<Record<string, T>>, speed: number, rail: number, speeds: readonly number[]): Twelve {
  const deg = (Math.min(railLimit(speed), Math.abs(rail)) * 180) / Math.PI;
  const zero = { roll: [0, 0, 0], slip: [0, 0, 0], yaw: [0, 0, 0], rate: [0, 0, 0] };
  if (deg <= 0) return zero;
  const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
  let i = 0;
  while (i < speeds.length - 2 && v > speeds[i + 1]) i += 1;
  const fv = (v - speeds[i]) / (speeds[i + 1] - speeds[i]);
  let j = 0;
  while (j < RAIL_ANGLES.length - 2 && deg > RAIL_ANGLES[j + 1]) j += 1;
  const fa = (deg - RAIL_ANGLES[j]) / (RAIL_ANGLES[j + 1] - RAIL_ANGLES[j]);
  // At a speed whose row is missing (5 m/s above 20°), that speed's largest measured angle stands in.
  const pick = (sp: number, angle: number): T | undefined => {
    let a = angle;
    while (a > 0 && !table[`${sp}|${a}`]) a -= 10;
    return table[`${sp}|${a}`] ?? table[`${sp}|0`];
  };
  const at = (sp: number) => {
    const lo = pick(sp, RAIL_ANGLES[j])!;
    const hi = pick(sp, RAIL_ANGLES[j + 1])!;
    const base = table[`${sp}|0`];
    const mix = (k: 'roll' | 'slip' | 'yaw' | 'rate') => lo[k].map((x, q) => x + fa * (hi[k][q] - x) - base[k][q]);
    return { roll: mix('roll'), slip: mix('slip'), yaw: mix('yaw'), rate: mix('rate') };
  };
  const a = at(speeds[i]);
  const b = at(speeds[i + 1]);
  const mix = (k: 'roll' | 'slip' | 'yaw' | 'rate') => a[k].map((x, q) => x + fv * (b[k][q] - x));
  return { roll: mix('roll'), slip: mix('slip'), yaw: mix('yaw'), rate: mix('rate') };
}
/**
 * The turn's pull over what the rail's own lean would balance (`pull`), at a speed and rail: 1 at no rail.
 * Step 3.9v phase 2: `table` is the rail table read (the rider's, `railTableFor`); omitted, today's, bit for bit as before.
 */
export function railPull(speed: number, rail: number, table: RailTable = TODAY_RAIL): number {
  const deg = (Math.min(railLimit(speed), Math.abs(rail)) * 180) / Math.PI;
  if (deg <= 0) return 1;
  const speeds = table.speeds;
  const plant = table.plant;
  const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
  let i = 0;
  while (i < speeds.length - 2 && v > speeds[i + 1]) i += 1;
  const fv = (v - speeds[i]) / (speeds[i + 1] - speeds[i]);
  let j = 0;
  while (j < RAIL_ANGLES.length - 2 && deg > RAIL_ANGLES[j + 1]) j += 1;
  const fa = (deg - RAIL_ANGLES[j]) / (RAIL_ANGLES[j + 1] - RAIL_ANGLES[j]);
  const one = (sp: number, angle: number): number => {
    let a = Math.max(10, angle);
    while (a > 10 && !plant[`${sp}|${a}`]) a -= 10;
    return plant[`${sp}|${a}`]?.pull ?? 0.85;
  };
  const a = one(speeds[i], RAIL_ANGLES[j]) + fa * (one(speeds[i], RAIL_ANGLES[j + 1]) - one(speeds[i], RAIL_ANGLES[j]));
  const b = one(speeds[i + 1], RAIL_ANGLES[j]) + fa * (one(speeds[i + 1], RAIL_ANGLES[j + 1]) - one(speeds[i + 1], RAIL_ANGLES[j]));
  return a + fv * (b - a);
}

/**
 * **The water's derivatives with the board's heave and pitch HELD TOO** (step 3.2p; the `frozen` set of
 * `../../docs/research/new-rider/rail-dig/settled.probe.ts`, `results/settled.jsonl`, measured for step 3.2m).
 *
 * Same lab, same trim, same axes and the same settling rule as `RAIL_PLANT` above, with two more constraints: the
 * board's pitch and the centre of mass's height are held at the trim as well. That leaves the board no free degree of
 * freedom at all, so the water's force is a function of the state with no transient to wait for — **every number here
 * is constant to the digit from 0.35 s of hold to 4 s**, which is why the settling rule is trivially met (3.2m §2.3).
 *
 * **This is the table a controller that carries heave and pitch as states must read, and `RAIL_PLANT` is not.**
 * `RAIL_PLANT`'s numbers are the water's answer *plus* the board's whole re-trim, folded in as if it arrived at once;
 * carrying the states and reading the free table would count the re-trim twice. `HEAVE_PLANT` is the other half of the
 * same measurement — what the water does per metre of heave and per radian of pitch — which is what the folding threw
 * away, and 3.2m showed the folding is ill conditioned anyway (the free derivative is the residual of terms ten to
 * eighteen times its own size).
 *
 * As with `RAIL_PLANT`, 5 m/s has no 30° or 40° row: the board does not hold a turn there.
 * `pitchTrim` is the board's nose-up trim at that point, degrees — a read-out, nothing reads it.
 */
export const FROZEN_PLANT: Record<string, Twelve & { pitchTrim: number }> = {
  '5|0': { roll: [-101.8, -354.6, -328.1], slip: [-28.7, 712, -278.8], yaw: [-3.3, 9.3, -7.7], rate: [-1.5, -14.1, -0.6], pitchTrim: 19.33 },
  '5|10': { roll: [3.8, -367.4, -86.7], slip: [-29.1, 767.6, -175.3], yaw: [-4.7, 12.2, -7.2], rate: [-1.6, -10, -2.8], pitchTrim: 18.57 },
  '5|15': { roll: [47.7, -309.9, -86], slip: [-16.2, 827.2, -120.5], yaw: [-6.3, 13.5, -6.7], rate: [-2.1, -4.4, -4], pitchTrim: 18.77 },
  '5|20': { roll: [118.9, -110.7, -114.8], slip: [-8.2, 884.3, -51.7], yaw: [-8.4, 16.3, -6.1], rate: [-2.8, 0.4, -3], pitchTrim: 18.64 },
  '7|0': { roll: [-105.6, -404.3, -294.5], slip: [-296.4, 1408.9, -540], yaw: [-13.1, 46.1, -21], rate: [2.8, -19.8, -1.3], pitchTrim: 9.19 },
  '7|10': { roll: [-7.5, -104.3, -354.9], slip: [-279.8, 1542.4, -276.9], yaw: [-15.7, 45.3, -12.6], rate: [3.5, -12.9, -4.5], pitchTrim: 8.84 },
  '7|15': { roll: [118.7, -55.2, -125.6], slip: [-252.9, 1684.9, -107.2], yaw: [-18, 44.2, -7.8], rate: [4.2, -4.6, -6], pitchTrim: 8.84 },
  '7|20': { roll: [239.4, 386, -275.6], slip: [-220.4, 1816.1, 58.8], yaw: [-19, 43.1, -3.4], rate: [4.7, 4, -6.6], pitchTrim: 9.29 },
  '7|30': { roll: [243.1, 574.9, -37.5], slip: [-146.9, 2081.3, 201], yaw: [-24.1, 43.2, -2.1], rate: [4.5, 21.5, -5.7], pitchTrim: 9.97 },
  '7|40': { roll: [563.5, 1701.2, 15.3], slip: [-47.1, 2229.1, 253.5], yaw: [-31.3, 43.5, -3.2], rate: [2.9, 35.3, -4], pitchTrim: 10.55 },
  '9|0': { roll: [-89.8, -439.5, -169.7], slip: [-598.9, 2290.3, -871.5], yaw: [-23.5, 71.2, -30.4], rate: [5.4, -24.8, -1.9], pitchTrim: 5.84 },
  '9|10': { roll: [13.3, -9.4, -300.9], slip: [-565.2, 2469.3, -315.4], yaw: [-26.5, 67.8, -13.3], rate: [6.4, -16.3, -6.2], pitchTrim: 5.65 },
  '9|15': { roll: [108.8, 345.6, -255.8], slip: [-512.4, 2637.2, 95.9], yaw: [-27.6, 63.6, -2], rate: [7.1, -9, -8], pitchTrim: 6.03 },
  '9|20': { roll: [60.6, 800.6, -155], slip: [-439.3, 2699.8, 400.7], yaw: [-27.2, 57.6, 4.5], rate: [7.6, -3, -8], pitchTrim: 6.59 },
  '9|30': { roll: [276.9, 1695.7, 16.4], slip: [-289.8, 2723.2, 543.1], yaw: [-24.8, 47.5, 5.6], rate: [9, 2.9, -5.3], pitchTrim: 7.83 },
  '9|40': { roll: [34.5, 2888, 186.6], slip: [-167.6, 2699.2, 483.7], yaw: [-27.2, 44.3, 2.4], rate: [5.7, 18.3, -2.8], pitchTrim: 8.5 },
};
/**
 * **What the water does to the board's heave and pitch** (the same `frozen` rows): [N, Y, K, M, Z] per metre of heave
 * (+ up), per m/s of heave rate, per rad of pitch (nose up +) and per rad/s of pitch rate, in the **lab's** axes; and
 * `vert`, the [M, Z] the four states the ten-state model already carries make (per rad of roll, per rad of slip, per
 * rad/s of yaw rate, per rad/s of roll rate). `heavePlantAt` turns them into the model's axes.
 *
 * The two numbers that matter most, and they are why this block exists:
 * - **Z per metre of heave** is −701 / −3910 / −9065 N/m at 5 / 7 / 9 m/s: with the pair's 75.5 kg that is a heave
 *   stiffness of 9 / 52 / 120 s⁻², and Z per m/s of heave rate (−364 / −539 / −703) damps it at about half critical.
 * - **M per rad of pitch** is −1770 / −953 / −498 N·m/rad against a pitch inertia of about 52 kg·m², so the board's
 *   pitch is a 0.9 / 0.68 / 0.49 Hz pendulum — and **M per rad/s of pitch rate is only −8 to −48 N·m·s/rad**, a damping
 *   ratio of two to five per cent. That lightly damped pitch is the 0.33–0.74 Hz mode 3.2m found the loop running
 *   open, and it is the mode this step gives the rider a sense of.
 * - At no rail the cross terms are zero by the hull's own symmetry (a roll or a slide makes no net M or Z), as measured.
 */
export interface HeaveRow { heave: number[]; heaveRate: number[]; pitch: number[]; pitchRate: number[]; vert: { roll: number[]; slip: number[]; yaw: number[]; rate: number[] } }
export const HEAVE_PLANT: Record<string, HeaveRow> = {
  '5|0': {
    heave: [0, 0, 0, -1648.2, -701.2], heaveRate: [0, 0, 0, 7.4, -364.4],
    pitch: [0, 0, 0, -1769.7, 319.3], pitchRate: [0, 0, 0, -7.7, 72.8],
    vert: { roll: [0, 0], slip: [0, 0], yaw: [0, 0], rate: [0, 0] },
  },
  '5|10': {
    heave: [153.6, 386.2, -161.6, -1104.8, -582.5], heaveRate: [1.7, 39.3, 7.5, -6.6, -334.3],
    pitch: [42, 47.2, -40, -283.7, 556.9], pitchRate: [4.5, -19.1, 2.5, -11.9, 82.5],
    vert: { roll: [155.1, -628.1], slip: [407.4, -1516.7], yaw: [7.9, -26.4], rate: [-10.6, -1] },
  },
  '5|15': {
    heave: [339.7, 724.5, -196.3, -1371.1, -750.7], heaveRate: [0.9, 56.7, 6.6, -12.1, -294.9],
    pitch: [227.2, 192.9, 1.1, -593.8, 478.9], pitchRate: [6.8, -28.9, 2.2, -14.6, 96.4],
    vert: { roll: [34.5, -713.7], slip: [439.9, -1731.2], yaw: [9.2, -33], rate: [-13, -11.4] },
  },
  '5|20': {
    heave: [430.8, 861.4, -176.1, -1280.5, -815.6], heaveRate: [2.8, 70.1, 11.3, -18.5, -269.2],
    pitch: [258, 248.5, 0.7, -542.9, 308.5], pitchRate: [10.5, -37.8, 3.2, -19.9, 99.1],
    vert: { roll: [-164.2, -930.1], slip: [443.8, -1784.9], yaw: [13.4, -38.7], rate: [-11.9, -23.9] },
  },
  '7|0': {
    heave: [0, 0, 0, -1566.6, -3910.4], heaveRate: [0, 0, 0, -23.3, -538.5],
    pitch: [0, 0, 0, -953, -357.2], pitchRate: [0, 0, 0, -11.2, 17.3],
    vert: { roll: [0, 0], slip: [0, 0], yaw: [0, 0], rate: [0, 0] },
  },
  '7|10': {
    heave: [418, 1009.8, -302.8, -2108.7, -3478.6], heaveRate: [13.2, 70.2, 6.1, -31.8, -462.1],
    pitch: [53.4, 37.2, -183.2, -631.2, 900.7], pitchRate: [7, -10.1, 3.7, -16.2, 33.3],
    vert: { roll: [-323.4, -1042], slip: [750.7, -3038.4], yaw: [30.3, -86], rate: [-14.3, 0.5] },
  },
  '7|15': {
    heave: [465.7, 1370.4, -579.8, -1826.6, -1998.3], heaveRate: [17.1, 98.2, 7.9, -37.4, -410.2],
    pitch: [277.8, 67.8, -77, -907.9, 973.6], pitchRate: [11.1, -16.2, 4.5, -20.3, 45.1],
    vert: { roll: [-383.5, -1297.9], slip: [815.4, -3843.2], yaw: [35.3, -104.4], rate: [-17.2, -8.8] },
  },
  '7|20': {
    heave: [625.3, 1676.1, -466.9, -1822.3, -2157], heaveRate: [19.2, 116, 8.1, -38.5, -356.3],
    pitch: [304.8, 82.3, -78.8, -850.4, 814.2], pitchRate: [15.4, -23.6, 3.9, -25.6, 60.5],
    vert: { roll: [-628.8, -1656.5], slip: [808.7, -3986.6], yaw: [37.3, -101.3], rate: [-18.2, -22.7] },
  },
  '7|30': {
    heave: [915.7, 3008.6, -351.8, -1934.9, -3472.6], heaveRate: [20.5, 136.5, 9.6, -42.9, -271.6],
    pitch: [253.8, -321.3, -1.4, -495.3, 1043.4], pitchRate: [26, -39.6, 4.3, -37.5, 73],
    vert: { roll: [-385.3, -2008.4], slip: [640.5, -3577.5], yaw: [40.3, -81.1], rate: [-19.5, -44.5] },
  },
  '7|40': {
    heave: [357.6, 3989.4, -287.2, -816.8, -4030.8], heaveRate: [18.6, 142.9, 10.3, -41.4, -204.8],
    pitch: [614, 284.9, 39.9, -918.8, 253.5], pitchRate: [36.5, -53.8, 3.9, -48.3, 72.6],
    vert: { roll: [-795.9, -2903.3], slip: [417.9, -2866.6], yaw: [45.1, -61.3], rate: [-19.3, -52.6] },
  },
  '9|0': {
    heave: [0, 0, 0, -3535.9, -9064.7], heaveRate: [0, 0, 0, -33.5, -702.5],
    pitch: [0, 0, 0, -498.1, 2122.5], pitchRate: [0, 0, 0, -16.3, -4.7],
    vert: { roll: [0, 0], slip: [0, 0], yaw: [0, 0], rate: [0, 0] },
  },
  '9|10': {
    heave: [532.6, 1781.2, -625.7, -2848.3, -6540.9], heaveRate: [19.4, 92.2, 6.1, -36.1, -588.1],
    pitch: [168.8, -115.4, -55.7, -962.3, 1862.4], pitchRate: [9.2, -5.6, 5.7, -21.7, 13.8],
    vert: { roll: [-398.7, -1501.3], slip: [1090.8, -4470.6], yaw: [42, -113.9], rate: [-14.1, -6.5] },
  },
  '9|15': {
    heave: [541.6, 2525.4, -694.9, -2272.2, -6012.9], heaveRate: [23.5, 116.4, 11.3, -36.2, -506.4],
    pitch: [262.3, -171.5, -23.1, -1031.9, 1758.5], pitchRate: [14.5, -11.7, 6.7, -28.4, 29.8],
    vert: { roll: [-502.7, -2194.6], slip: [1266.6, -5825.6], yaw: [50.1, -140.2], rate: [-16.3, -11.9] },
  },
  '9|20': {
    heave: [553.9, 3289.9, -440, -1820.8, -6593.6], heaveRate: [24.5, 125.9, 16.2, -34.7, -424.2],
    pitch: [258.6, -607.9, 63.8, -827.9, 2155.7], pitchRate: [18.7, -18.6, 5.7, -33.8, 45.2],
    vert: { roll: [-272.1, -3045], slip: [1172.2, -6024.8], yaw: [49.1, -133], rate: [-16.8, -18.4] },
  },
  '9|30': {
    heave: [532.4, 4127.8, -59.9, -1203.5, -6264.6], heaveRate: [23.3, 117.9, 18.2, -34.6, -267.5],
    pitch: [684.5, -282.4, 66.8, -1386.3, 1225], pitchRate: [20.3, -31, 0.5, -30.9, 58.4],
    vert: { roll: [-523.7, -3899.9], slip: [887.5, -4962.8], yaw: [41.1, -92.2], rate: [-20.1, -20.1] },
  },
  '9|40': {
    heave: [683.7, 5509.2, 275.7, -1143.1, -6455.6], heaveRate: [16.5, 122.9, 16.1, -27.5, -194.7],
    pitch: [936.9, -258.4, -3.7, -1502.3, 1022.8], pitchRate: [27.3, -47, -0.6, -37.3, 64.1],
    vert: { roll: [-51.9, -4791.6], slip: [584.4, -3668.6], yaw: [39.8, -63.7], rate: [-16.1, -35.7] },
  },
};
/**
 * The held table's rail correction, in exactly the form `railCorrection` uses: the straight table (`PLANT_SPEEDS`) is
 * the anchor at no rail and the rail only adds, so straight running is untouched whichever table is read. At no rail
 * the two tables agree to within 2 % on every one of the twelve (the biggest gap at 7 m/s is the roll moment per rad of
 * roll, −294.5 against −282.5), which is what makes one anchor legitimate for both.
 * Step 3.9v phase 2: it stays on today's speeds (`RAIL_SPEEDS`); the measured rows above 9 m/s are the free table's only.
 */
export function frozenCorrection(speed: number, rail: number): Twelve {
  return correctionIn(FROZEN_PLANT, speed, rail, RAIL_SPEEDS);
}
/** The reference rider and board the heave block's inertia is built from: 73 kg on a 2.54 kg board, 0.60 kg·m² in pitch. */
const RIDER_MASS = 73;
const BOARD_MASS = 2.54;
const BOARD_PITCH_INERTIA = 0.6;
/**
 * The water's answer to the board's heave and pitch at a speed, rail and stance (`HEAVE_PLANT`), in the model's axes:
 * N and Y flip as every other N and Y does, K, M and Z keep, and the yaw rate's own variable flips so the [M, Z] it
 * makes flips with it (`boardDerivatives`' mapping, which is a half turn about the board's long axis). Linear in the
 * rail between the table's angles and in the speed between 5, 7 and 9 m/s, held outside, as the rail table is read.
 *
 * `mass` and `pitchInertia` are the **pair's**, about the deck under the rider: this model gives the rider no heave or
 * pitch freedom of its own, so the rider and the board move as one (step 3.2m's `heaveOf`, reproduced here).
 */
export function heavePlantAt(speed: number, rail: number, height: number): HeavePlant {
  const deg = (Math.min(railLimit(speed), Math.abs(rail)) * 180) / Math.PI;
  const v = Math.max(RAIL_SPEEDS[0], Math.min(RAIL_SPEEDS[RAIL_SPEEDS.length - 1], speed));
  let i = 0;
  while (i < RAIL_SPEEDS.length - 2 && v > RAIL_SPEEDS[i + 1]) i += 1;
  const fv = (v - RAIL_SPEEDS[i]) / (RAIL_SPEEDS[i + 1] - RAIL_SPEEDS[i]);
  let j = 0;
  while (j < RAIL_ANGLES.length - 2 && deg > RAIL_ANGLES[j + 1]) j += 1;
  const fa = (deg - RAIL_ANGLES[j]) / (RAIL_ANGLES[j + 1] - RAIL_ANGLES[j]);
  const pick = (sp: number, angle: number): HeaveRow => {
    let a = angle;
    while (a > 0 && !HEAVE_PLANT[`${sp}|${a}`]) a -= 10;
    return HEAVE_PLANT[`${sp}|${a}`] ?? HEAVE_PLANT[`${sp}|0`];
  };
  const at = (sp: number) => {
    const lo = pick(sp, RAIL_ANGLES[j]);
    const hi = pick(sp, RAIL_ANGLES[j + 1]);
    const five = (k: 'heave' | 'heaveRate' | 'pitch' | 'pitchRate') => lo[k].map((x, q) => x + fa * (hi[k][q] - x));
    const two = (k: 'roll' | 'slip' | 'yaw' | 'rate') => lo.vert[k].map((x, q) => x + fa * (hi.vert[k][q] - x));
    return {
      heave: five('heave'), heaveRate: five('heaveRate'), pitch: five('pitch'), pitchRate: five('pitchRate'),
      vert: { roll: two('roll'), slip: two('slip'), yaw: two('yaw'), rate: two('rate') },
    };
  };
  const a = at(RAIL_SPEEDS[i]);
  const b = at(RAIL_SPEEDS[i + 1]);
  const five = (k: 'heave' | 'heaveRate' | 'pitch' | 'pitchRate') => a[k].map((x, q) => x + fv * (b[k][q] - x));
  const two = (k: 'roll' | 'slip' | 'yaw' | 'rate') => a.vert[k].map((x, q) => x + fv * (b.vert[k][q] - x));
  // The model's axes: N and Y flip, K, M and Z keep.
  const flip = (d: number[]) => [-d[0], -d[1], d[2], d[3], d[4]];
  const yaw = two('yaw');
  return {
    mass: RIDER_MASS + BOARD_MASS,
    pitchInertia: RIDER_MASS * height * height + BOARD_PITCH_INERTIA + BOARD_MASS * 0.08 * 0.08,
    perHeave: flip(five('heave')), perHeaveRate: flip(five('heaveRate')),
    perPitch: flip(five('pitch')), perPitchRate: flip(five('pitchRate')),
    pitchVert: { roll: two('roll'), slip: two('slip'), yaw: [-yaw[0], -yaw[1]], rate: two('rate') },
  };
}

/** The stances (3.2c's split; the body over its feet as 3.2b's model read the traces): by the leg's depth, m. */
export const STANCE_TABLE = [
  { depth: 0, height: 0.84, lower: 1.37, upper: 1.44 },
  { depth: 0.195, height: 0.65, lower: 1.37, upper: 1.68 },
  { depth: 0.3, height: 0.55, lower: 1.24, upper: 1.96 },
] as const;
/**
 * **Step 3.5b: the fourth rung, the tube tuck** — 0.45 m of leg depth (`AttachedRider.MANUAL_CROUCH_DEPTH`, which is
 * also what `?snapDepth=deep` loads Snap to and what the deepen button asks for), so the hips 0.78 − 0.45 = 0.33 m
 * over the deck. **Measured, not guessed:** `docs/research/new-rider/3.2/inertia.probe.ts` posed at that hip height
 * in the game's own arm pose, the same de Leva (1996) segment table and the same two readings the three rows above
 * were taken from — `yawSplit(…, 'com')`'s `withBoard` and `twist` for `lower` and `upper`, which reproduce
 * 1.373/1.435, 1.372/1.679 and 1.241/1.958 for tall, crouch and Compress to the thousandth.
 *
 * `height` is the whole body's centre of mass over the feet, m, and 0.40 is **`docs/research/new-rider/design.md`'s
 * own tube-tuck row** (its ladder 0.85 / 0.65 / 0.55 / 0.40 is where the three rows above came from), confirmed by the
 * probe at 0.394 m above its ankle line — the same reading sits 0.012–0.031 m under the three shipped rows, so 0.40
 * is both the design's value and the measurement's, inside the posture's own 0.363–0.423 m spread.
 *
 * **The row's error bar is the posture, and it was swept rather than asserted** (`3.2/inertia.probe.ts`, *the tuck
 * posture's own spread*): the hip height is fixed by the leg depth, but how far the hips sit back (`back`) and how far
 * the trunk leans (`lean`) are this ladder's own trend carried on — 0.13 m and 0.714 rad from the last segment's
 * slopes, 0.131 and 0.661 from a straight fit through all three. Over back 0.10–0.16 m × lean 0.50–0.90 rad the row
 * reads `lower` 0.748–1.027, `upper` 1.973–2.873 and the frontal share 0.2527–0.2811. **So `upper` is the soft number
 * (±18 %) and `lower` the firm one (±14 %), and neither is tuned to the thousandth.**
 *
 * Two things the row says that are worth reading before riding it: going from Compress to the tuck the rider's yaw
 * inertia **on the board falls 31 %** (1.241 → 0.857) while the twist rotor's **rises 25 %** (1.958 → 2.440), because
 * the thighs' share moves from the board onto the twist as the knees fold; and the pendulum shortens 0.55 → 0.40 m,
 * which is ω₀ = √(g/L) **4.22 → 4.95 rad/s** and `m h²` **22.1 → 11.7 kg·m²**.
 */
export const STANCE_TUCK = { depth: 0.45, height: 0.4, lower: 0.857, upper: 2.44 } as const;
/** Step 3.5b: the ladder with the tuck's row, which `stanceAt(depth, true)` reads; shipped by default since 3.5c. */
export const STANCE_TABLE_DEEP = [...STANCE_TABLE, STANCE_TUCK] as const;
export const TWIST_STIFFNESS = 20;
export const TWIST_DAMPING = 3;
/**
 * **Step 3.8b: the legs' twist in the balance's picture** (`DesignWeights.twistLegs`, the `?twistPicture=on` dev switch
 * with `?legTwist=chain|braced`; `docs/research/stability/agile-compress/README.md`). 3.8a's `legTwist` gives the body's
 * twist the planted legs' passive impedance: the ankles' spring (`HUMAN_ANKLE_STIFFNESS`, 800 N·m/rad) through
 * (`TWIST_HIP_HALF` / D)², D the hip-to-ankle length, with damping at the across ankle's 0.1 s (`chain`) or the braced
 * stance's `PITCH_DAMPING_TIME` 0.3 s (`braced`). The picture reads D at the schedule's depth as the posture holds it:
 * D = LEG_TWIST_TALL − depth, the leg's 0.705 m standing tall (the knees' 3.0 body weights, `kneeStrength`) less the
 * depth. The constants are the physics' own, copied here to keep this file's imports as they are, and the test
 * (`twistPicture.test.ts`) holds them equal to `AttachedRider`'s and to its `chainTwist` in a ride.
 */
export const LEG_TWIST_ANKLE = 800;
/** Step 3.8c (`DesignWeights.ankleLever`): the stance table's tall height, m, at which the picture's ankle keeps 800. */
export const ANKLE_LEVER_HEIGHT = 0.84;
/** Step 3.8c: the picture's ankle at a stance's height, the body's law (× min(1, height / ANKLE_LEVER_HEIGHT)). */
export function ankleLeverAt(height: number): { ankleStiffness: number; ankleDamping: number } {
  const s = Math.min(1, height / ANKLE_LEVER_HEIGHT);
  return { ankleStiffness: 800 * s, ankleDamping: 80 * s };
}
export const LEG_TWIST_HIP_HALF = 0.085;
export const LEG_TWIST_TALL = 0.705;
export const LEG_TWIST_TIME = { chain: 0.1, braced: 0.3 } as const;
/**
 * Step 3.8b's damping lever (`DesignWeights.twistLegDamp` and `AttachedRiderOptions.legTwistDamp`, a sensitivity, his
 * ruling): the legs' damping moved from `braced`'s toward 3.8a's CF8 (the twist's whole damping LEG_TWIST_CF8_DAMPING
 * N·m·s/rad at every depth) by a share λ in [0, 1]. λ = 0 is `braced`, λ = 1 is CF8's damping with the legs' stiffness.
 */
export const LEG_TWIST_CF8_DAMPING = 12;
/**
 * The twist's whole passive stiffness and damping with the planted legs at a leg depth, m (3.8a's `legTwist`, as the
 * physics has it at that depth): TWIST_STIFFNESS + k_legs and TWIST_DAMPING + τ k_legs, k_legs = 800 (0.085 / D)², and
 * with `lambda` > 0 the damping moved toward LEG_TWIST_CF8_DAMPING by that share (`braced` only).
 */
export function legTwistAt(depth: number, legs: 'chain' | 'braced', lambda = 0): { stiffness: number; damping: number; legs: number } {
  const lever = LEG_TWIST_HIP_HALF / Math.max(0.1, LEG_TWIST_TALL - Math.max(0, depth));
  const k = LEG_TWIST_ANKLE * lever * lever;
  const c = TWIST_DAMPING + LEG_TWIST_TIME[legs] * k;
  return { stiffness: TWIST_STIFFNESS + k, damping: lambda > 0 ? c + lambda * (LEG_TWIST_CF8_DAMPING - c) : c, legs: k };
}
/** 3.2d's guess at the board's roll inertia with the water's, kg·m² (the gate's range 0.03–0.3). Step 3.2e uses the game's own (BOARD_INERTIA). */
export const BOARD_ROLL_INERTIA = 0.1;
/**
 * The board's roll and yaw inertia as its own solve meets them, kg·m² about its centre of mass: its own (0.026 and
 * 0.449) and the water's implicit share (the hull's added mass, mostly), by speed (step 3.2e, docs/research/new-rider/3.2
 * `e32.probe.ts` PART=inertia: the new rider standing tall, a steady glide on the terminal plane, 16 substeps; crouch
 * and Compress within 0.15 above 4.5 m/s). The internal model uses the game's own values (ruling 29i).
 */
export const BOARD_INERTIA: Record<string, [number, number]> = {
  '4': [1.396, 0.697], '4.5': [1.218, 0.589], '5': [1.071, 0.559], '5.5': [1.049, 0.559], '6': [1.055, 0.56], '6.5': [1.056, 0.56],
  '7': [0.933, 0.552], '7.5': [0.991, 0.561], '8': [0.737, 0.566], '8.5': [0.756, 0.559], '9': [0.766, 0.562], '9.5': [0.755, 0.569],
  '10': [0.728, 0.576], '10.5': [0.638, 0.582], '11': [0.596, 0.586], '11.5': [0.579, 0.591], '12': [0.552, 0.596],
};
/** The board's roll and yaw inertia (BOARD_INERTIA) at a speed, linear between the table's speeds, held at its ends. */
export function boardInertiaAt(speed: number): { roll: number; yaw: number } {
  const speeds = Object.keys(BOARD_INERTIA).map(Number).sort((x, y) => x - y);
  const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
  let i = 0;
  while (i < speeds.length - 2 && v > speeds[i + 1]) i += 1;
  const lo = BOARD_INERTIA[String(speeds[i])];
  const hi = BOARD_INERTIA[String(speeds[i + 1])];
  const f = (v - speeds[i]) / (speeds[i + 1] - speeds[i]);
  return { roll: lo[0] + f * (hi[0] - lo[0]), yaw: lo[1] + f * (hi[1] - lo[1]) };
}

/**
 * **Step 3.4a (the two-body rider): the body's own frontal-plane inertia as a share of `m h²`**, by stance depth, from
 * de Leva's (1996) segment table posed in the game's own three stances — the same `posture` and the same table the
 * rider's yaw inertia in `STANCE_TABLE` was read from (`3.2/inertia.probe.ts`, the game's own arm pose). The absolute
 * numbers are 9.686 / 7.010 / 5.620 kg·m² about the body's own centre of mass, against `m h²` of 47.79 / 29.56 /
 * 21.16, and the **share** is carried rather than the absolute so that the plant's own `height` sets the scale.
 *
 * The three sit at `STANCE_TABLE`'s own depths, so they are read with the interpolation `stanceAt` uses.
 */
export const BODY_FRONTAL_SHARE = [0.1685, 0.1917, 0.2099] as const;
/**
 * Step 3.5b: the tuck's own frontal share, read from the same probe, the same posture and the same arm pose as
 * `STANCE_TUCK` (0.2624; its absolute is 4.026 kg·m² against `m h²` of 11.318). Swept over the posture's spread it is
 * 0.2527–0.2811, so it is good to about ±7 %.
 */
export const BODY_FRONTAL_SHARE_TUCK = 0.2624;
/** Step 3.5b: the shares with the tuck's, read with `STANCE_TABLE_DEEP`'s interpolation; shipped by default (3.5c). */
export const BODY_FRONTAL_SHARE_DEEP = [...BODY_FRONTAL_SHARE, BODY_FRONTAL_SHARE_TUCK] as const;

/**
 * The body's own frontal-plane inertia about its own centre of mass, kg·m² (`BODY_FRONTAL_SHARE` × m h²).
 *
 * `deep` (step 3.5b; what ships since 3.5c): the tuck's row is read too, so a depth past Compress's 0.30 m is interpolated
 * toward 0.45 m instead of being clamped there. Omitted or false, the three shipped shares and the 0.30 m clamp, bit
 * for bit as they were.
 */
export function bodyInertiaAt(mass: number, depth: number, height: number, deep = false): number {
  const shares = deep ? BODY_FRONTAL_SHARE_DEEP : BODY_FRONTAL_SHARE;
  const table = deep ? STANCE_TABLE_DEEP : STANCE_TABLE;
  const last = table.length - 1;
  const d = Math.max(0, Math.min(table[last].depth, depth));
  let i = 0;
  while (i < last - 1 && d > table[i + 1].depth) i += 1;
  const f = (d - table[i].depth) / (table[i + 1].depth - table[i].depth);
  const share = shares[i] + f * (shares[i + 1] - shares[i]);
  return share * mass * height * height;
}

/**
 * The stance at a leg depth, m: the body's centre of mass over the feet and the yaw inertia's two shares, linear
 * between the table's own depths and held at its ends.
 *
 * `deep` (step 3.5b; what ships since 3.5c, `?stanceDeep=off` to turn it off): the tuck's row (`STANCE_TUCK`) is read too, so the ladder reaches 0.45 m
 * instead of stopping at Compress's 0.30. **This is not a purely additive change and it is not meant to look like
 * one:** on `?rider=new` the ACHIEVED depth already passes 0.30 m in 0.28–0.95 of Compress's live ticks (step 3.3f's
 * uncommanded knee drop, up to 0.044 m on top of the command), so those ticks stop being clamped onto Compress's row
 * and start being interpolated toward the tuck's. That is the whole point of the switch and it is why it is a switch.
 * Omitted or false, the 0.30 m clamp and the three shipped rows, bit for bit as they were.
 */
export function stanceAt(depth: number, deep = false): { height: number; lower: number; upper: number } {
  const table = deep ? STANCE_TABLE_DEEP : STANCE_TABLE;
  const last = table.length - 1;
  const d = Math.max(0, Math.min(table[last].depth, depth));
  let i = 0;
  while (i < last - 1 && d > table[i + 1].depth) i += 1;
  const a = table[i];
  const b = table[i + 1];
  const f = (d - a.depth) / (b.depth - a.depth);
  return { height: a.height + f * (b.height - a.height), lower: a.lower + f * (b.lower - a.lower), upper: a.upper + f * (b.upper - a.upper) };
}
/**
 * The lab's plant at any speed in the table's range, linear between its speeds.
 *
 * **`floor`, the lowest row the lookup may land on, m/s** (step 3.4m, `?plantFloor`): omitted, it is the table's own
 * first speed — 4 — so **every design below 4 m/s is built on row `'4'`**. That row is the table's own
 * **sign-turnover row**: measured at trim 46.4° and draft 0.513 m, the deepest and most trimmed row the table owns,
 * with the yaw moment per radian of slip running **+143.8 at 4, +41.3 at 4.5, −28.6 at 5 and −161.0 at 6** (negative
 * to 12) and the roll moment per radian of roll **−37.2 at 4** against −98.0 at both 4.5 and 5. So the clamp does not
 * extrapolate the planing table downward; it pins every sub-4 m/s design to the one row where the hull has changed
 * regime and the signs have turned over (README Part 11 §2), and the game's own board down there is at 16.0–17.3° of
 * trim and 0.273–0.301 m of draft, whose nearest measured row is `'4.5'` (README Part 12 §2). A `floor` above the
 * table's first speed makes the lookup land on the next **measured** row instead — no row is invented, and nothing at
 * or above the floor moves. README Part 13.
 */
export function labAt(speed: number, floor?: number): LabPlant {
  const speeds = Object.keys(PLANT_SPEEDS).map(Number).sort((x, y) => x - y);
  if (speeds.length === 0) throw new Error('no plant table');
  // A floor outside the table, or not a number at all, is the table's own first speed: the lookup must not be able to
  // return a NaN plant because a caller handed it one (`Number(null) === 0`, and 0 would simply be the shipped floor).
  const asked = floor !== undefined && Number.isFinite(floor) ? floor : speeds[0];
  const lowest = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], asked));
  const v = Math.max(lowest, Math.min(speeds[speeds.length - 1], speed));
  let i = 0;
  while (i < speeds.length - 2 && v > speeds[i + 1]) i += 1;
  const lo = PLANT_SPEEDS[String(speeds[i])];
  const hi = PLANT_SPEEDS[String(speeds[i + 1])];
  const f = speeds[i + 1] === speeds[i] ? 0 : (v - speeds[i]) / (speeds[i + 1] - speeds[i]);
  const mix = (a: number[], b: number[]) => a.map((x, k) => x + f * (b[k] - x));
  return { roll: mix(lo.roll, hi.roll), slip: mix(lo.slip, hi.slip), yaw: mix(lo.yaw, hi.yaw), rate: mix(lo.rate, hi.rate), drag: lo.drag + f * (hi.drag - lo.drag) };
}
/** The drag a 7 m/s glide's feet carry forward, N (the roll-plant study: about 0.2 g; 1.5 N·m per cm of offset). */
const FEET_FORWARD_AT_7 = 150;
const DRAG_AT_7 = Math.sin((11.01 * Math.PI) / 180);

/**
 * 3.2c's plant at a speed and stance: `YawPlant` and `TwistPlant`. `scales` multiplies the water's twelve derivatives
 * (the robustness gate); `feetScale` the along-board force the feet carry (step 3.2e's errors by contributor).
 */
export function plantAt(speed: number, depth: number, opts: { rollInertia?: number; yawInertia?: number; twistStiffness?: number; twistDamping?: number; scales?: number[]; feetScale?: number; rail?: number; heave?: HeavePlant; sink?: boolean; body?: boolean | number | RiderBody; plantFloor?: number; stanceDeep?: boolean; tableSpeed?: number; ankleLever?: boolean; railTable?: RailTable } = {}): { y: YawPlant; t: TwistPlant } {
  // Step 3.4m (`?plantFloor`): the lowest row of `PLANT_SPEEDS` the water's twelve derivatives may be read at. Only
  // the table lookup moves — `speed` itself still enters the kinematic rows, the rail correction, the board's inertia
  // and the heave plant at its true value, as it always did.
  // Step 3.5w (`?plantSpeed=face`): `tableSpeed`, when given, is the speed every WATER table is read at (the twelve,
  // the rail correction, the held and heave tables); the floor clamps after it. The drag the feet carry, the board's
  // game-measured inertia and the kinematic V stay at `speed`. Omitted, every read below is the shipped one.
  const water = opts.tableSpeed ?? speed;
  const lab = labAt(water, opts.plantFloor);
  const drag = opts.tableSpeed === undefined ? lab.drag : labAt(speed, opts.plantFloor).drag;
  const s = opts.scales ?? new Array<number>(12).fill(1);
  // Step 3.2f: the rail's own correction (`railCorrection`), so the schedule covers carving as it covers speed and stance.
  // Step 3.2p: `sink` reads the HELD table instead (`frozenCorrection`) and carries the board's heave and pitch as four
  // more states, which is the only consistent pair: the free table has the re-trim folded in already.
  // Step 3.9v phase 2 (`railTable`, `DesignWeights.railRows`, `?fastRail`): the free table's correction read from that
  // rail table. Omitted, today's, bit for bit. The held table has no rows above 9 m/s, so the two are not combined.
  if (opts.sink && opts.railTable !== undefined && opts.railTable !== TODAY_RAIL) throw new Error('plantAt: a rail table other than today\'s does not combine with sink (the held table has no rows above 9 m/s)');
  const c = opts.sink ? frozenCorrection(water, opts.rail ?? 0) : railCorrection(water, opts.rail ?? 0, opts.railTable);
  const scaled = { roll: lab.roll.map((x, k) => (x + c.roll[k]) * s[k]), slip: lab.slip.map((x, k) => (x + c.slip[k]) * s[3 + k]), yaw: lab.yaw.map((x, k) => (x + c.yaw[k]) * s[6 + k]), rate: lab.rate.map((x, k) => (x + c.rate[k]) * s[9 + k]) };
  // Step 3.5b (shipped since 3.5c): the ladder reads the tuck's row too, so a depth past 0.30 m is no longer clamped
  // onto Compress's pendulum, inertia and bank limit. Omitted, the three rows and the 0.30 m clamp as they shipped.
  const st = stanceAt(depth, opts.stanceDeep);
  const heave = opts.heave ?? (opts.sink ? heavePlantAt(water, opts.rail ?? 0, st.height) : undefined);
  const board = boardInertiaAt(speed);
  const y: YawPlant = {
    speed, boardRollInertia: opts.rollInertia ?? board.roll, boardYawInertia: opts.yawInertia ?? board.yaw, riderYawInertia: st.lower, boardMass: 2.54,
    mass: 73, height: st.height, ankleStiffness: 800, ankleDamping: 80, ...boardDerivatives(scaled, speed, 0.236),
    // Step 3.8c (`ankleLever`): the ankle by the body's law at this stance's height; omitted, today's 800 / 80.
    ...(opts.ankleLever ? ankleLeverAt(st.height) : {}),
    feetForward: ((opts.feetScale ?? 1) * FEET_FORWARD_AT_7 * drag) / DRAG_AT_7, feetStation: -0.244, deckHeight: 0.031,
    // The board's heave and pitch as states (ruling 29t item 2), when the caller supplies the water's answer to them or
    // asks for the measured one (`sink`, step 3.2p). Without either, the plant is the ten-state one it always was.
    ...(heave ? { heave } : {}),
  };
  // **Step 3.4a (the two-body rider)**: the rider's body as a segment with an inertia of its own, so that the four
  // lateral accelerations are solved together and the force at the feet is an outcome. `true` takes the sourced share
  // (`bodyInertiaAt`); a number is the inertia outright, and **0 is the control** that must reproduce this plant
  // exactly — which is why the test is not truthiness: `false` is off, `0` is the control.
  if (opts.body !== undefined && opts.body !== false) {
    y.body = opts.body === true ? { inertia: bodyInertiaAt(y.mass, depth, st.height, opts.stanceDeep) }
      : typeof opts.body === 'number' ? { inertia: opts.body } : opts.body;
  }
  return { y, t: { inertia: st.upper, stiffness: opts.twistStiffness ?? TWIST_STIFFNESS, damping: opts.twistDamping ?? TWIST_DAMPING } };
}

/**
 * **Step 3.6m (`DesignWeights.picture: 'measured'`): `plantAt` with 3.6e's fitted multipliers** (`measuredPicture.ts`,
 * `docs/research/stability/measured-picture/README.md` §0.1), applied exactly as 3.6e's `buildPlant` applied them
 * (`board-fit/fitLib.ts`): the water's scales, the board's inertias, the body's frontal inertia and the twist's stiffness
 * and damping through `plantAt`'s own options, then the legs' yaw inertia and the trunk's rotor scaled on the plant it
 * returns. `opts` are the shipped call's (the rider body, the floor, the ladder, the rail); with every multiplier 1 the
 * plant is that call's, bit for bit (`measuredPicture.test.ts`).
 */
export function measuredPlantAt(speed: number, depth: number, opts: { rail?: number; body?: boolean | RiderBody; plantFloor?: number; stanceDeep?: boolean; railTable?: RailTable },
  table: typeof MEASURED_PICTURE = MEASURED_PICTURE): { y: YawPlant; t: TwistPlant } {
  return multipliedPlantAt(speed, depth, measuredMultipliers(speed, depth, table), opts);
}
/**
 * `plantAt` with a full set of multipliers (3.6e's `buildPlant`'s arithmetic): `measuredPlantAt`'s body (step 3.6m),
 * shared since step 3.6t with the deep picture (`picture: 'deep'`, `refitPicture.ts`). With every multiplier 1 the plant
 * is the shipped call's, bit for bit.
 */
export function multipliedPlantAt(speed: number, depth: number, m: Required<MeasuredMultipliers>,
  opts: { rail?: number; body?: boolean | RiderBody; plantFloor?: number; stanceDeep?: boolean; railTable?: RailTable }): { y: YawPlant; t: TwistPlant } {
  const deep = opts.stanceDeep ?? true;
  const st = stanceAt(depth, deep);
  const bi = boardInertiaAt(speed);
  const scales = MEASURED_WATER.map((k) => m[k]);
  // His two-body rider takes the sourced frontal inertia (as `plantAt`'s `body: true` reads it) times `J`; any other
  // rider body passes through unchanged.
  const body = opts.body === true ? bodyInertiaAt(73, depth, st.height, deep) * m.J : opts.body;
  const { y, t } = plantAt(speed, depth, {
    rail: opts.rail ?? 0, ...(body !== undefined ? { body } : {}), ...(opts.plantFloor !== undefined ? { plantFloor: opts.plantFloor } : {}), stanceDeep: deep,
    scales, rollInertia: bi.roll * m.Ix, yawInertia: bi.yaw * m.Iz, twistStiffness: TWIST_STIFFNESS * m.kt, twistDamping: TWIST_DAMPING * m.ct,
    // Step 3.9v phase 2: the rail table, only when one is given.
    ...(opts.railTable !== undefined ? { railTable: opts.railTable } : {}),
  });
  y.riderYawInertia *= m.lower;
  t.inertia *= m.upper;
  return { y, t };
}

/** The design's weights: LQR (Bryson's scales of the state and the commands, ρ) and the filter's noises. */
export interface DesignWeights {
  /** The largest acceptable state, [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u] (rad, rad/s). */
  stateScale: number[];
  /** The largest acceptable commands: the ankle's rest (rad) and the twist torque (N·m), and ρ on both. */
  commandScale: number[];
  rho: number;
  /** The process noise's standard deviations per √s on [φ̇, θ̇, r, β, ω_u] (rad/s², or rad/s for the slip) and the senses' noise. */
  processNoise: number[];
  senseNoise: number[];
  /**
   * The muscles' slow bias, a random walk per √s on each command (the ankle's rest, rad; the twist, N·m), which the
   * internal model estimates and the commands cancel (offset-free control). Empty: none.
   */
  bias: number[];
  /**
   * **The largest acceptable capture point across, m** (step 3.2j, ruling 29n): the cost on where the body's weight
   * sits over its feet. Omitted or 0: none, which is what every design before 3.2j had.
   *
   * The capture point across is **not a new state** — on this plant the body is a point mass on its leg, so it is the
   * linear functional ξ = L (θ + θ̇/ω₀) of two states the loop already carries (`captureRow`). What the loop was missing
   * is not the measurement but the **cost**: a diagonal Q penalises θ² and θ̇² separately and never the cross term
   * 2 θ θ̇ / ω₀, and that cross term is the whole difference between a bank that is coming back and one that is going
   * over. Weighting ξ² adds it, as a rank-one term.
   */
  captureScale?: number;
  /**
   * **The feet's half-width, m** (step 3.2n, ruling 29w item 2; the owner's "the balance is too soft when lowered").
   * When given, the bank's own cost stops being one angle for every stance and becomes **each stance's own limit**.
   *
   * `stateScale[2]` is the largest acceptable bank, in radians, and one number served all three stances: 0.05 rad,
   * 2.9°. But the lean at which a stance runs out of feet is not an angle, it is a distance: the capture point
   * ξ = L (θ + θ̇/ω₀) leaves the feet at `feetReach`, so the lean that reaches the edge is `feetReach / L` and it is
   * **8.9° standing, 11.5° crouched and 13.5° in Compress** (`3.2/README.md` Part 12 §11.4). A single 2.9° told the
   * designer all three stances have the same room, when the lowest has 53 % more than the tallest — and the owner can
   * feel it: he reached for the stance that should save him and it dropped him.
   *
   * **Step 3.4b corrects two sentences that stood here.** (1) *"It also sets the capture point's own cost
   * (`captureScale`) to the same metres unless that is given separately"* — **it does not**: `design` reads
   * `w.captureScale` with no fallback to this weight, and the comment at the rank-one term says the opposite
   * (*"`feetReach` sets the bank's ranking and nothing else"*). The capture point's cost is reached only by setting
   * `captureScale` outright. (2) The ω₀ in the sentence that followed, *"each stance's own ω₀ = √(g/L) … 4.22 against
   * 3.42"*, is the rate of a pendulum whose **feet are nailed down**; this plant's feet are free, and its own rate is
   * 15–17 rad/s (`captureOmega`, Part 2 §3). The **cross term** this weight is about is real; its coefficient was the
   * wrong plant's.
   *
   * **The limit itself is inertia-free and step 3.4b did not change it.** `feetReach / L` is where the centre of mass
   * sits over the feet, `h sin θ`, which is the same for a point mass and for a body with any `J` — so of 3.4a's two
   * named point-mass constants only `captureRow`'s ω₀ was one (Part 2 §5).
   */
  feetReach?: number;
  /**
   * **Step 3.4b: which plant's own lean divergence rate the capture point's row uses** (`captureRow`, `captureOmega`).
   * Omitted: `'line'`, `√(g/L)`, exactly what shipped. `'fixed'` adds the body's own inertia with the feet held;
   * `'solved'` reads the plant's own lateral compliance, which is the plant the design is actually built on.
   *
   * **It reaches nothing unless `captureScale` is set**, which no default does — so this weight cannot move the
   * shipped rider, and the column that says so is Part 2 §2.
   */
  captureOmega?: CaptureOmega;
  /**
   * The largest acceptable heave, heave rate, pitch and pitch rate (m, m/s, rad, rad/s), used only when the plant
   * carries them as states (`YawPlant.heave`, ruling 29t item 2). **Omitted, and omitted by default, they carry no
   * cost at all** — the states are carried so their dynamics are right, and not steered, because this balance has no
   * command that reaches them (`design`, step 3.2p: a cost on them asks for a gain that cannot exist, and at no rail
   * at 5 and 9 m/s the Riccati equation answers with a non-finite one).
   */
  heaveScale?: number[];
  /** The process noise on the heave rate and the pitch rate per √s; the slip's by default. */
  heaveNoise?: number;
  /**
   * **The board's heave and pitch sensed** (step 3.2p, ruling 29w item 1). With this set, the plant carries the
   * board's heave and pitch as four more states (the held table, `plantAt`'s `sink`) **and the rider feels two of
   * them**: the load through the feet and the board's pitch rate (`senseMatrix`). Without it the four states are
   * carried but unsensed, which is what 3.2m measured and found worse than the ten-state loop — the loop runs the
   * board's own least damped mode open, and a frame of timing error takes it negative at almost every rail.
   *
   * It is not a switch over a tuning: with it the whole design changes, because the plant it is designed on changes.
   */
  heaveSense?: boolean;
  /**
   * The two new senses' noise: the load through the feet, m/s², and the board's pitch rate, rad/s.
   * `HEAVE_SENSE_NOISE` by default.
   */
  heaveSenseNoise?: number[];
  /**
   * **Which plant the LQR's gains are designed on** when the board's heave and pitch are carried (step 3.2p):
   * - `'free'` (the default): the **free** ten-state plant, which is the design that ships — `RAIL_PLANT`, the same
   *   numbers and the same gains 3.2m measured and the owner has ridden, padded with no gain on the four board states.
   * - `'held'`: the held fourteen-state plant the rest of the controller runs on.
   *
   * It is a split, and it is a measured one. The free derivatives are the water's answer **including** the board's own
   * re-trim; the held ones are its answer before the re-trim arrives. The re-trim is not slow compared with a turn:
   * the board's own heave-and-pitch mode is measured in the game at **1.0–1.4 Hz**, a period of 0.7–1.0 s, so by the
   * time a turn has developed it has happened. The gains act over that second; the predictor and the filter act over
   * the 0.1 s of the sensing delay, which is inside it. So each is designed on the plant it actually meets.
   *
   * Measured on the owner's test, which is why it is the default: designing the gains on the held plant makes the
   * rider fall at **0.55–0.93 s** (and 0.50–0.72 s with the senses on), against **1.10–3.43 s** for the gains that
   * ship. The difference is the plant, not the sense: it is the same either way with the senses switched off.
   */
  heaveGains?: 'free' | 'held';
  /**
   * **The water's own heel datum** (step 3.3p, `?waterHeel=tilt|predict`): with this set, the twelve captive derivatives'
   * three **heel** coefficients (`heelRoll`, `heelSide`, `heelYaw`) are read at the board's heel **against the
   * water** instead of at `φ`, its roll from the world's level, and the difference — the face's own tilt under the
   * board — enters the internal model as a **measured third input** (`Design.gammaD`, `Design.predD`).
   *
   * **It is a datum defect found by reading.** Every derivative in `PLANT_SPEEDS`, `RAIL_PLANT` and `FROZEN_PLANT`
   * was measured in a lab per radian of the board's heel against a flat free surface; the model is fed the board's
   * roll from the world's level, which is what the sense line carries and what the board's own angular dynamics
   * integrate. On flat water they are the same angle. On a wave face they differ by the face's tilt, and the
   * ten-state plant has neither a state nor an input for it.
   *
   * **And it is not a fix, measured.** Step 3.3p scored it on step 3.3o's own two rows over 96 runs: the model's own
   * water roll moment goes from **2.06–3.59× the game's to 0.97–2.93×**, and the share of ticks whose roll-
   * acceleration **sign** the model gets right goes from **0.190–0.462 to 0.390–0.825** on the unsteered deck arm
   * (the lean row's from 0.491–0.845 to 0.580–0.877) — while the two rows' **magnitudes get worse** (the roll row's
   * relative error 4.300–16.386 → 6.440–30.943, a median of the per-run medians 10.050 → 11.640), because that row
   * is a near-cancellation whose net is a third to a sixteenth of its own largest term (Part 39 §4). **It trades
   * size for direction, as every repair this folder has measured trades one thing for another.**
   *
   * And ridden it trades too: `'predict'` **doubles** the unsteered ride (median 1.183 → 2.433 s on 24) and
   * **halves the owner's own low-speed cell** (1.033 → 0.450 on 18) and a held turn (3.067 → 1.167 on 18), while
   * `'both'` drops the rider in 0.283 s. **Off by default for that reason and for no other.** `3.3/README.md`
   * Part 39.
   *
   * Φ, Γ, the LQR gain and the filter are **untouched** by it: the tilt is an input, not a state, so with the flag
   * off the design is byte-for-byte the design that ships.
   *
   * **Three** values, because the correction has two halves and the switch is the 2×2 of them. Step 3.3p built and
   * measured three of the four cells; step 3.4e adds the fourth (`'ref'`) so that "the reference is the destabiliser"
   * can be read off an arm that changes the reference and nothing else, instead of inferred from the difference of
   * two arms that differ in both halves:
   * - `'both'` — the tilt propagates through the forward prediction over the sensing delay **and** into the
   *   reference, whose steady turn is then the trim **on this face** rather than on flat water.
   * - `'predict'` — the forward prediction only; the reference is the flat-water one that ships.
   * - `'ref'` — **the reference only** (step 3.4e): the trim the loop holds is the steady turn on this face, and the
   *   forward prediction is the flat-water one that ships. `Design.predD` is still built — the design is the same
   *   object for all three values — and `tick` does not apply it, which is the one line the value is.
   *
   * The reference the two reference-moving values hold is **measured**, not assumed: on the Canyon-matched face
   * (3.3's own unsteered cell, tilt 8.81° under the board at the mount) `|φ_ref|` is **9.105°** at frame 1 against
   * the **exactly 0.0000°** step 3.4d read at every one of 18 182 frames with the flag off — i.e. the trim does move
   * from "the board level with the world" to "the board flush with the face". Step 3.4e §2.
   */
  waterHeel?: 'both' | 'predict' | 'ref';
  /**
   * **The two-body rider** (step 3.4a, `?riderBody=two`): the plant the design, the filter and the predictor all run
   * on gives the rider's body an inertia of its own in the frontal plane (`YawPlant.body`, `RiderBody`) instead of
   * treating it as a point mass on a massless leg, so the four lateral accelerations are solved together and the force
   * at the feet is an outcome of the solve rather than the substituted `τ / h − m g θ`.
   *
   * **It is a change of plant, not of controller.** Φ, Γ, K, L and the reference are all rebuilt on it, as they are
   * rebuilt for any other plant; the cost function, the senses, the delay, the filter's noises and `captureRow`'s own
   * point-mass ω₀ = √(g/L) are **untouched** — which is deliberate and is the step's own scope line
   * (`docs/research/new-rider/3.4/README.md`).
   *
   * Off by default and pinned off for online rooms. `'two'` takes the sourced inertia (`bodyInertiaAt`); `'control'`
   * takes the same assembly with the inertia at **zero**, which must reproduce the shipped plant exactly and is the
   * positive control shipped so that it can be ridden as well as tested.
   */
  riderBody?: 'two' | 'control' | 'symmetric';
  /**
   * **The lowest row of `PLANT_SPEEDS` the design may read, m/s** (step 3.4m, `?plantFloor=4.5|5|6`). Omitted, it is
   * the table's own first speed, 4 — which is what ships, and which makes every design at or below 4 m/s read row
   * `'4'`, **the table's own sign-turnover row** (`labAt` has the derivatives that turn over, README Part 11 §2).
   *
   * **It is a change of plant, not of controller**, the same shape as `riderBody` and 3.4a's own scope line: Φ, Γ, K
   * and L are rebuilt on a different row of a table the lab already measured, and nothing else moves. The table is
   * read by `plantAt` alone and `plantAt` by this file alone, so **no water force in the game is computed from it**
   * (README Part 11 §5); the only thing that changes outside the model is the ankle's commanded rest angle, and the
   * ankle is a real spring whose torque is already paired by its reaction on the board's roll row. Not a hidden motor.
   *
   * The value must be a speed the table measured. `4.5` is the row the game's own board picks out below 4 m/s by its
   * draft (modal nearest row per tick, all three stances; README Part 12 §2); `5` and `6` are the other two rows
   * step 3.4k's sensitivity swapped in, kept so the bracket can be ridden. Off by default and pinned off for online
   * rooms.
   */
  plantFloor?: number;
  /**
   * **The water's tables read at an equivalent speed** (step 3.5w, `?plantSpeed=face`;
   * `docs/research/new-rider/3.5/plant-rows.md` §8). With `'face'`, every table of the **water's** captive answer
   * (`PLANT_SPEEDS`' twelve, the rail correction and its range and pull, the held and heave tables) is read at
   * `equivalentSpeed(v)` = min(12, `EQUIVALENT_SPEED_FACTOR` · v) instead of v, and the schedule gains knots at 3 and
   * 3.5 m/s (`SCHEDULE_SPEEDS_FACE`). The factor is the mean of ten matches of the game's ridden attitude (trim and
   * draft at 3–5 m/s) to the table's own free-trim rows. The kinematic V, the drag the feet carry and the board's
   * game-measured inertia stay at the true speed.
   *
   * **It is a change of plant, not of controller**, the shape of `plantFloor`: Φ, Γ, K and L are rebuilt on rows the lab
   * measured, and no water force in the game is computed from them. It reads a **stiffer** water than the board meets
   * at these speeds (the ridden geometry carries 90–98 % of the game's support on flat water at the true speed,
   * plant-rows.md §8.1), so it is a design choice, ridden and measured. Off by default and pinned off for online rooms.
   * With `plantFloor` the floor clamps the lookup after the map.
   *
   * `'taper'` (step 3.5w phase 3, plant-rows.md §9): the same, with v_eq = max(v, min(1.68 v, 7.8)) — `face` below
   * 4.64 m/s, the plateau of the attitude match (7.8 m/s water) up to a true 7.8 m/s, and the shipped plant above.
   */
  plantSpeed?: PlantSpeed;
  /**
   * **The stance ladder's fourth rung read, the tube tuck's 0.45 m** (step 3.5b; **shipped by default since step 3.5c
   * and the owner's ruling D of 2026-11-17, "keep the row"**).
   *
   * **`undefined` means SET.** Only an explicit `false` goes back to the three shipped rows and `stanceAt`'s 0.30 m
   * clamp, under which every depth past Compress is designed with Compress's pendulum length (0.55 m, **37.5 % too
   * long**), body inertia (**1.89x** out), rider yaw inertia and bank limit - which on `?rider=new` is already
   * 0.28-0.95 of Compress's own live ticks, because the balance's uncommanded knee drop adds up to 0.044 m on top of
   * the command (step 3.3f). A partial weights object that omits the field therefore gets the shipped row, not the
   * old plant, and `DEFAULT_WEIGHTS` states it as `true` out loud so the shipped value is readable in one place.
   *
   * Set, two things happen together and neither works without the other: `plantAt` reads `STANCE_TUCK` (so the
   * pendulum, `m h^2`, `riderYawInertia`, the twist rotor and `riderCost`'s bank limit all reach the tuck's values),
   * and the gain schedule gains a fourth knot at 0.45 m (`SCHEDULE_DEPTHS_DEEP`) so a design is actually built there.
   *
   * It changes the **plant**, not the control law, and it is **not purely additive** - see `stanceAt`.
   */
  stanceDeep?: boolean;
  /**
   * **The face as the internal model's own sensed input** (step 3.5r, `?faceTrim=on|model`;
   * `docs/research/new-rider/3.5/face-trim.md`). The face's tilt across the heading enters the model through its whole
   * first-order column (`faceColumn`): the water's heel terms read at the heel against the face **and** the water's
   * support of the pair turned through the face, which is what `waterHeel`'s column leaves out and is larger than the
   * heel terms and of the other sign on the body's bank, the yaw and the slip. The tilt is sensed: it rides the same
   * `delay` line as the senses, so the model knows it as it was then and holds it over the delay.
   *
   * - `'model'`: the column in the filter's one-step model and in the predictor; the reference as shipped.
   * - `'on'`: those, and the reference holds the face's **neutral trim** (`faceTrimPoint`): the bank target is the
   *   lean asked, as shipped, and the board's roll, the slip and the ankle's rest move to the straight trim on this
   *   face at which the rail's roll moment and the slip's cancel, so a plumb body holds it with no ankle torque.
   *
   * Φ, Γ, K and L are untouched (the face is an input, not a state), so with the tilt at zero the controller is the
   * shipped one exactly. It adds no authority: the same two commands, the same clamps. Off by default; not meant to be
   * combined with `waterHeel`.
   */
  faceTrim?: 'on' | 'model';
  /**
   * **The line held with the stick centred** (step 3.5s, `?holdLine=ref`; `docs/research/new-rider/3.5/hold-line.md`).
   * Standing, the stick centred and the hand unused, the rider holds the line he came out of a turn on (the old rider's
   * latch, a world heading, which the caller hands `tick` as `hold`). The heading rides the senses' own 0.1 s line and
   * is brought forward over the delay by the estimate's and the prediction's yaw rate; the reference then asks the turn
   * rate back to the line, r = −ψ̂ / HOLD_LINE_TIME within ±HOLD_LINE_RATE, through the **coordinated lean** of that
   * turn, atan(v r / g), within the caller's lean cap, added to the bank asked before the steady turn (and `faceTrim`'s
   * trim). The coordinated turn is the relation the game measures on the face (hold-line.md §1.2); the model's own yaw
   * row is singular at 5 m/s and is not used.
   *
   * A change of reference only: Φ, Γ, K, L and the design are untouched, the same two commands through the same
   * clamps, and with no line (`hold` absent or its heading NaN) the added bank is exactly zero, so the controller is
   * the one without it tick for tick. No integral: one fails the model gate at 5 m/s (hold-line.md §3.3).
   */
  holdLine?: 'ref';
  /**
   * **The turn left free** (step 3.6j, `?turnFirst=aim|on`; `docs/research/stability/turn-first/README.md`): the board's
   * yaw rate (state 4) and slip (state 5) carry no weight in the cost, every other weight as given. The design then also
   * carries its continuous plant (`Design.a`, `Design.b`), which the switch's feed-forward is solved on. Omitted: the
   * design as it ships, bit for bit (and the cache's key, which `JSON.stringify` builds, is the shipped one).
   */
  turnFree?: boolean;
  /**
   * **The measured picture** (step 3.6m; `docs/research/stability/measured-picture/README.md`): the plant every design is
   * built on is 3.6e's fit of the board's measured response to small nudges (`measuredPlantAt`, `measuredPicture.ts`)
   * instead of `plantAt`'s. Every weight, the delay, the lag and the commands are unchanged; only the plant changes, so
   * the filter, the prediction and the gains change with it. Omitted (and omitted by default): the shipped plant, and
   * the cache's key the shipped one. It does not combine with `heaveSense` or `plantSpeed`, which no address of his sets.
   *
   * **The deep picture** (step 3.6t, `'deep'`, the `?deepPicture=on` dev switch;
   * `docs/research/stability/deep-picture/README.md`): at depths of 0.30 m and deeper (the schedule's Compress and tuck
   * knots) the plant is 3.6n's physical refit R1 at rail 0, fading to today's plant by the 12° cap
   * (`refitPicture.deepPictureMultipliers`, 3.6r's arm `picture`); shallower (the 0 and 0.195 m knots, standing tall)
   * the shipped plant. The design, the filter, the prediction and the aim follow the plant; his weights are unchanged.
   * It does not combine with `heaveSense` or `plantSpeed` either.
   */
  picture?: 'measured' | 'deep';
  /**
   * **Step 3.8b: the legs' twist in the picture** (`?twistPicture=on`, only with `?legTwist=chain|braced`;
   * `docs/research/stability/agile-compress/README.md`). The plant every design is built on gives the twist the planted
   * legs' passive stiffness and damping at the design's depth, as 3.8a's `legTwist` gives the body (`legTwistAt`), in
   * place of the trunk's 20 N·m/rad and 3 N·m·s/rad. The filter, the prediction, the gains and the steady turn's aim all
   * follow the plant; the weights are unchanged. Omitted (and omitted by default): the shipped twist, and the cache's
   * key the shipped one. It acts on `plantAt`'s path only (not with `picture`).
   */
  twistLegs?: 'chain' | 'braced';
  /** Step 3.8b: with `twistLegs: 'braced'`, the damping lever's share λ (`legTwistAt`); omitted, 0. */
  twistLegDamp?: number;
  /**
   * Step 3.8b's diagnostic halves (registration addendum 1): with `twistLegs`, only one half of the design on the legs'
   * picture. `'estimate'`: the model the filter, the prediction and the steady turn run on (Φ, Γ, L, the predictor's
   * terms) from the legs' picture, the LQR gains K from today's; `'gains'`: K from the legs' picture, the rest today's.
   * Omitted: the whole design on the legs' picture.
   */
  twistLegsPart?: 'estimate' | 'gains';
  /**
   * **Step 3.8c: the ankle's spring against the weight's lever in the picture** (`?ankleLever=on`;
   * `docs/research/stability/deep-lean/README.md`): the plant's ankle (800 N·m/rad, 80 N·m·s/rad) × min(1, height /
   * ANKLE_LEVER_HEIGHT) at each knot, the body's law (`AttachedRiderOptions.ankleLever`) read at the stance table's own
   * height. A model correction that follows the body; no motor, bound, gain weight or sense changes. Omitted: today's.
   */
  ankleLever?: boolean;
  /**
   * **Step 3.9v phase 2: the rail table with the measured rows above 11.0 or 10.5 m/s** (`?fastRail=on|early`;
   * `docs/research/stability/fast-rail/BRIEF.md`, the evidence `docs/research/stability/carve-falls/README.md` §10).
   * Every design's rail correction (`plantAt`, through `scheduledDesign`) and the rider's pull (`railPull` in
   * `AttachedRider`) read `railTableFor`'s table: `'G12b'` (`on`) today's up to 11.0 m/s and 3.9q phase 4's measured
   * rows above it; `'G12'` (`early`) the same from 10.5 m/s (`railRows.ts`). The weights, the delay, the senses and every
   * bound are unchanged. Omitted (and omitted by default): today's table, and the cache's key the shipped one. It is
   * refused with `heaveSense`.
   */
  railRows?: RailRows;
}
/**
 * The two new senses' noise (step 3.2p):
 * - **the load, 1.1 m/s²** — measured, not chosen: the spread of the washed-out load the game hands the controller over
 *   a steady glide and a turn (`sink.probe.ts` PART=noise). The feet are a good force sense and a noisy one, because
 *   the hull's own patch sampling moves the load from substep to substep.
 * - **the pitch rate, 0.017 rad/s** — the same as the head's yaw rate already in `senseNoise`, because it is the same
 *   organ. (Benson, Hutt and Brown 1989 put the canals' threshold for an angular acceleration ramp at about 0.5–2 °/s²;
 *   this is the value the balance already uses for yaw and it is not re-derived here.)
 * Both are on the re-check list for two-way coupling.
 */
export const HEAVE_SENSE_NOISE = [1.1, 0.017];
export const DEFAULT_WEIGHTS: DesignWeights = {
  stateScale: [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1],
  // Step 3.2j (ruling 29n): the ankle's scale is its **actual range**, ANKLE_REST_RANGE 0.25 rad. It was 0.09 — 36 % of
  // the bound — and Bryson's rule is that the command's scale is the largest *acceptable* command, so the design was
  // being told the ankle may only give a third of what it has. That is why the loop asked for 3.8° at 11° of body bank
  // and reached its range only at about 40°, by which time the board was 50° over (`3.2/README.md` Part 9 §5).
  /**
   * The ankle's scale, rad. **It is 36 % of the ankle's actual range** (ANKLE_REST_RANGE 0.25), and Bryson's rule is
   * that a command's scale is the largest *acceptable* command — so the design is told the ankle may give a third of
   * what it has, which is why the loop asks 3.8° at 11° of body bank and reaches its range only near 40°, with the
   * board already 50° over (`3.2/README.md` Part 9 §5).
   *
   * Step 3.2j raised it to 0.25, with and without the capture point's cost, and **it is not kept**: on the model it buys
   * up to +65 % of disturbance margin at 5 m/s, and in the game **every variant that raises the ankle's gain collapses
   * the saved shove in the lower stances** — the crouch from 2.127 to 0.79–0.89 m/s and Compress from 2.326 to
   * 0.42–0.79, against a tall row that tolerates it. The model's own robustness warned (the delayed-sense damping at
   * 5 m/s −0.128 → −0.241), and the margin's gain comes from exactly the gain rise the shove bar refuses. Part 10 §4.
   */
  commandScale: [0.09, 30],
  rho: 10,
  // Step 3.2n: the feet's half-width, so the bank's cost is each stance's own limit rather than one 2.9 degrees for
  // all three (`feetReach`). 0.13 m is the half-width the rest of the rider already uses: the largest moment the feet
  // can apply is the load times it (`AttachedRider`'s note on LEAN_IN_RATE, m g d = 716 N x 0.13 m = 93 N.m), and it
  // is `bankAuthority`'s `footReach`. Measured: the gains fall most for the lowest stance (Compress -22 to -25 %
  // against tall's -10 %) and the margin against a frame of timing error rises at every one of the eighteen table
  // points, most for Compress (5 m/s, no rail: 0.036 to 0.052), with the nominal damping unchanged within 0.04.
  processNoise: [2, 1, 1, 0.2, 1],
  senseNoise: [0.017, 0.009, 0.017, 0.017, 0.05, 0.009, 0.02],
  bias: [0.01, 5],
  // Step 3.2p (ruling 29w item 1): the board's heave and pitch sensed - **built, measured, and OFF, because the plant
  // it needs is the wrong plant for this loop.** `heaveSense` is reachable as
  // BALANCE='{"weights":{"heaveSense":true}}'.
  //
  // What it buys, in the model: the four board states go from unobservable at no rail (rank 10 of 14, not
  // reconstructable at all) to rank 14 of 14 at every table point; the filter's error on the board's pitch falls from
  // 1.1-2.8 degrees to 0.18-0.35 and on its pitch rate from 5.7-11.4 deg/s to 1.7-1.9; and at the rails the schedule's
  // cap allows, a frame of timing error turns a growing mode into a decaying one (7 m/s, rail 10: -0.104 / -0.160 to
  // +0.016 / +0.058 tall). The pitch rate carries nearly all of that; the load alone barely helps.
  //
  // Why it is off: a sense is of a state, so the states have to be carried, and carrying them means reading the HELD
  // table (`FROZEN_PLANT`) - the free one has the re-trim folded in already. In the game the held table is worse in
  // every role it can take, measured on the owner's acceptance test: gains designed on it fall at 0.55-0.93 s, with
  // the senses 0.50-0.72 s, and with the shipped gains and the held plant only in the predictor and the filter
  // 0.47-1.68 s - against **1.10-3.43 s** for what ships. The cause is in the same measurement: the board's own
  // heave-and-pitch mode runs at **1.0-1.4 Hz in the game**, a period of 0.7-1.0 s, so a loop acting over a turn meets
  // the water's answer with the re-trim already in it, which is the free table. `3.2/README.md` Part 14.
  heaveSense: false,
  // The capture point's own cost is **off** (step 3.2j): 0.013 m is the tightest value at which the loop reaches the
  // ankle's bound at 5 m/s before the capture point leaves the feet, and the peak of the model's disturbance margin in
  // all three stances (tall 47.7 → 78.7 rad/s², crouch 48.2 → 78.9, Compress 48.4 → 73.1). In the game it costs the
  // crouch and Compress saved shove as above, so it stays a measured design and not the default. Part 10 §2 and §4.
  // **The stance ladder's fourth rung SHIPS** (step 3.5c, the owner's ruling D of 2026-11-17, "keep the row"): the
  // tuck's measured pendulum (0.40 m against the clamp's 0.55, 37.5 % too long), body inertia (1.89x out) and bank
  // limit, instead of every leg deeper than Compress being designed on Compress's row. Stated here out loud as well
  // as defaulted at each read site, so the shipped value is readable in one place. `false` is `?stanceDeep=off`.
  stanceDeep: true,
};

/**
 * **Step 3.4b: the two weights `?riderCost` turns on, at the values earlier rounds measured and did not keep** —
 * `feetReach` the feet's own half-width (0.13 m, step 3.2n, the same half-width the rest of the rider uses) and
 * `captureScale` the capture point's own cost (0.013 m, step 3.2j's margin peak in all three stances). **Neither is
 * tuned here**: 3.4b changes which plant's ω₀ the second one is built with and nothing else about either.
 */
export const COST_FEET_REACH = 0.13;
export const COST_CAPTURE_SCALE = 0.013;
/**
 * The weights `AttachedRiderOptions.riderCost` sets, by value: `'point'` turns the two costs on with the **point
 * mass's** ω₀ = √(g/L), which is 3.2j's and 3.2n's own design and the control that separates the weights from the
 * constant; `'fixed'` and `'plant'` are the same two weights with `captureOmega` the body's own held-feet rate and the
 * plant's own solved rate. Unset: nothing — the shipped cost function has neither weight (Part 2 §2).
 */
export function costWeights(mode: 'point' | 'fixed' | 'plant'): { feetReach: number; captureScale: number; captureOmega: CaptureOmega } {
  const captureOmega: CaptureOmega = mode === 'plant' ? 'solved' : mode === 'fixed' ? 'fixed' : 'line';
  return { feetReach: COST_FEET_REACH, captureScale: COST_CAPTURE_SCALE, captureOmega };
}

/**
 * One design: the internal model (Φ, Γ, the senses; with the bias, the estimate's model has the two bias states after
 * the ten), the LQR gain on the ten, the filter's gain and the predictor's terms over `steps` frames.
 */
export interface Design {
  phi: Mat;
  gamma: Mat;
  c: Mat;
  k: Mat;
  /** The estimate's model (ne = 10, or 12 with the bias): Φe, Γe, Ce, and the filter's gain L (ne × 7). */
  phiE: Mat;
  gammaE: Mat;
  cE: Mat;
  l: Mat;
  /** Φ^N and Φ^{N−1−j} Γ, j = 0..N−1. */
  phiN: Mat;
  pred: Mat[];
  steps: number;
  /** The bias states are estimated (the commands add −b̂). */
  bias: boolean;
  /**
   * **Step 3.3p, `DesignWeights.waterHeel` only**: the water's heel datum as a third, measured input — the discrete
   * input column for the face's own tilt (n × 1) and `Φ^{N−1−j} Γ_d` over the delay, exactly as `gamma` and `pred`
   * are the commands'. Absent unless the flag is set, and then the ten rows of Φ, Γ, K and L are unchanged.
   */
  gammaD?: Mat;
  predD?: Mat[];
  /**
   * **Step 3.5r, `DesignWeights.faceTrim` only**: the face's own input column, discretised (n × 1), the same column
   * padded for the estimate's model (ne × 1, nothing on the bias states), its sum over the delay with the tilt held
   * (n × 1), and the reference's trim per radian of tilt (`trimX` n × 1, `trimU` 2 × 1; zero for `'model'`).
   */
  gammaF?: Mat;
  gammaFE?: Mat;
  predF?: Mat;
  trimX?: Mat;
  trimU?: Mat;
  /** Step 3.6j (`DesignWeights.turnFree` only): the continuous plant the design was discretised from (`continuousPlant`). */
  a?: Mat;
  b?: Mat;
}
/**
 * The capture point across as a row over the state, m per rad: ξ = L (θ + θ̇/ω₀) with L the centre of mass over the feet
 * and ω₀ = √(g/L) (Hof, Gazendam and Sinke 2005, on this plant's point-mass body). The feet can bring it back while it
 * is inside their half-width; past that the ankle has no authority left, whatever rest it is asked for.
 *
 * **Step 3.4b: `mode` is whose divergence rate ω₀ is** (`DesignWeights.captureOmega`), because `√(g/L)` is the
 * **point-mass, held-feet** one and step 3.4a's plant is neither:
 *
 * - `'line'` — `√(g/L)`, what ships: a point mass whose feet are nailed down.
 * - `'fixed'` — `√(m g L / (J + m L²))`, the same body with **its own inertia** and its feet still nailed down.
 * - `'solved'` — `√(C₁₁ m g L)`, the body's own weight `m g L θ` put through the plant's **own** lateral compliance,
 *   i.e. with the board free to recoil under the feet, which is what the plant the design is built on actually does.
 *
 * The three coincide only when the body has no inertia **and** the feet are held; this plant's feet are not held, so
 * even with no body `'line'` and `'solved'` differ, and by far more than the body's inertia moves either (Part 2 §3).
 */
export function captureRow(y: YawPlant, gravity = 9.81, n = N_STATE, mode: CaptureOmega = 'line'): number[] {
  const row = new Array<number>(n).fill(0);
  row[2] = y.height;
  row[3] = y.height / captureOmega(y, gravity, mode);
  return row;
}
/** Which plant's own lean divergence rate the capture point's row uses (`captureRow`, step 3.4b). */
export type CaptureOmega = 'line' | 'fixed' | 'solved';
/**
 * **Step 3.4b: the lean's own divergence rate ω₀, rad/s, by `captureRow`'s three definitions** — the one place in the
 * cost function that holds one, so the plant's own body and the plant's own freedoms reach it from a single line.
 */
export function captureOmega(y: YawPlant, gravity = 9.81, mode: CaptureOmega = 'line'): number {
  const h = y.height;
  if (mode === 'line') return Math.sqrt(gravity / h);
  const j = y.body?.inertia ?? 0;
  if (mode === 'fixed') return Math.sqrt((y.mass * gravity * h) / (j + y.mass * h * h));
  // The plant's own: the body's weight is `m g h` on the bank row's own generalised force and the plant answers it
  // with `C₁₁ m g h θ` — the same compliance the bank ledger publishes and `lateralMass` assembles. With no body and
  // the shipped asymmetric coupling this is the **shipped** plant's own answer, and it is not `g/h`: the board is free
  // to recoil under the feet, and `√(g/h)` is the rate of a pendulum whose feet are nailed down.
  const c = lateralCompliance(y, y.body ?? { inertia: 0, feetRoll: false });
  const solved = c[1][1] * y.mass * gravity * h;
  return solved > 0 ? Math.sqrt(solved) : Math.sqrt(gravity / h);
}
/**
 * **Step 3.3p: the part of the plant's first column the water's three HEEL derivatives own**, per radian of `φ`, by
 * differencing the same `continuousPlant` the design is built from — the code's own function, not a reimplementation
 * of it. `heelRoll`, `heelSide` and `heelYaw` are the only three of the twelve that multiply `φ`, so the difference
 * is exactly their column and every other term's is untouched.
 *
 * With `DesignWeights.waterHeel` set, the plant's water terms are read at `φ − tilt` instead of `φ`, which is the
 * same plant with `−heelColumn` as an extra input column driven by the measured tilt.
 */
export function heelColumn(y: YawPlant, t: TwistPlant): number[] {
  const full = continuousPlant(y, t);
  const bare = continuousPlant({ ...y, heelRoll: 0, heelSide: 0, heelYaw: 0 }, t);
  return full.a.map((row, i) => row[0] - bare.a[i][0]);
}

/** The water's support of the pair, N: the rider's and the board's weight, which the hull carries (step 3.5r). */
export function faceSupport(y: YawPlant, gravity = 9.81): number {
  return (y.mass + y.boardMass) * gravity;
}
/**
 * **Step 3.5r: the face's whole first-order column**, per radian of the face's tilt τ across the heading (the model's
 * sign: a board flush with the face has φ = τ). The lab measured the water's force on flat water with the side force on
 * the LEVEL axis (`roll-plant/plant.probe.ts`, `F.dot(levelLeft)`); on a face the same force arises at the same heel
 * **against the face** (ψ = φ − τ) but in the face's frame. Turned into the level frame the model integrates in, to
 * first order: the roll and yaw moments are the heel terms at ψ, and the side force is the heel terms at ψ **plus the
 * support turned through τ**, `faceSupport · τ`, downhill. So the column is `−heelColumn` (the heel datum, which is
 * `waterHeel`'s whole column) plus the support on the board's sway row, both by differencing the code's own
 * `continuousPlant`, so the side force reaches every row through the same solve the plant's own forces do.
 */
export function faceColumn(y: YawPlant, t: TwistPlant): number[] {
  const heel = heelColumn(y, t);
  const bare = { ...y, heelRoll: 0, heelSide: 0, heelYaw: 0 };
  const base = continuousPlant(bare, t).a;
  const unit = continuousPlant({ ...bare, heelSide: 1 }, t).a;
  const support = faceSupport(y);
  return heel.map((h, i) => -h + support * (unit[i][0] - base[i][0]));
}
/**
 * **Step 3.5r: the face's neutral trim**, per radian of tilt: the straight trim (the board's roll and sway and the
 * body's bank balanced, the turn held) at which the rail's own roll moment and the slip's cancel, so the body holds it
 * plumb and the ankle unloaded (`face-trim.md` §1). Closed form from the design point's own derivatives:
 * sway `Y_φ ψ + Y_β β + S τ = 0`, roll `K_φ ψ + K_β β = 0` (no ankle torque), so
 * `ψ/τ = −S / (Y_φ − Y_β K_φ / K_β)`, `β = −K_φ ψ / K_β`, the board's roll `φ = τ + ψ`, and the ankle's rest
 * `δ = θ − φ = −φ` with the bank unchanged. Returned per radian of τ; zero if the derivatives give no finite trim.
 */
export function faceTrimPoint(y: YawPlant): { roll: number; slip: number; rest: number } {
  const denominator = y.heelSide - (y.slipSide * y.heelRoll) / y.slipRoll;
  const psi = -faceSupport(y) / denominator;
  const slip = (-y.heelRoll * psi) / y.slipRoll;
  const roll = 1 + psi;
  if (!Number.isFinite(psi) || !Number.isFinite(slip) || !(denominator > 0)) return { roll: 0, slip: 0, rest: 0 };
  return { roll, slip, rest: -roll };
}

export function design(y: YawPlant, t: TwistPlant, w: DesignWeights = DEFAULT_WEIGHTS, delay = PREDICT_DELAY, step = CONTROL_STEP): Design {
  const { a, b } = continuousPlant(y, t);
  const { phi, gamma } = discretise(a, b, step);
  // The state's size is the plant's, not this file's constant: ten as before, fourteen with the heave and pitch pair.
  const nState = a.length;
  const q = zeros(nState, nState);
  for (let i = 0; i < 8; i += 1) q[i][i] = 1 / (w.stateScale[i] * w.stateScale[i]);
  // Step 3.6j (`turnFree`): the board's yaw rate and slip unweighted; nothing else moves.
  if (w.turnFree) { q[4][4] = 0; q[5][5] = 0; }
  // The bank's cost as this stance's own limit, not one angle for every stance (`feetReach`): the lean at which the
  // capture point leaves the feet, feetReach / L.
  if (w.feetReach) {
    // **The ranking, not the level.** The physical limit is `feetReach / L`, which is 8.9 / 11.5 / 13.5 degrees for the
    // three stances against the one 2.9 degrees that served them all - but adopting those outright loosens every gain
    // three to five times and costs the standing stance its quarter-circle turn (measured: the held carve 2.13 s to
    // 1.12 s, and 90 degrees no longer reached). The level of `stateScale[2]` was set against the bars by earlier
    // rounds and is not what is wrong; what is wrong is that all three stances were given the same one. So the limit
    // keeps the tall stance's own value and scales with 1 / L from there, which is the same ratio the physics gives
    // (feetReach cancels) and leaves the tall design byte-identical.
    const bankLimit = w.stateScale[2] * (STANCE_TABLE[0].height / y.height);
    q[2][2] = 1 / (bankLimit * bankLimit);
  }
  // The heave and pitch states' own cost, when they are carried: **none by default, and that is not a loose weight,
  // it is the only weight the plant admits** (step 3.2p).
  //
  // This balance has two commands, the ankle across and the twist's torque. Neither can heave or pitch the board: in
  // the game the board's trim is held by a different loop, the pitch ankle (`StandingBody`), which is not part of
  // this controller. In the plant that shows up exactly: at no rail the hull's own symmetry makes a roll, a slide or a
  // yaw rate produce no net vertical force and no net pitching moment (measured, `HEAVE_PLANT`'s zero cross terms), so
  // **the four board states are uncontrollable there.** And the block's own pair is unstable at 5 and 9 m/s - the
  // game's board pitch barely damps at 5 m/s too (+0.03 to -0.08 across kick sizes), so the block is not simply wrong
  // there - and an unstable mode no command reaches is not stabilisable. A cost on it asks the Riccati equation for a gain that
  // cannot exist, and it answers with a non-finite one: 3.2m's weight of 1 is why its own table reads `null` at 5 and
  // 9 m/s at no rail, and why the first build of this step dropped the rider in 0.2 s in straight running.
  //
  // With no cost on them the states are still carried, which is the whole point: the internal model predicts the
  // board sinking and pitching over the sensing delay, and the roll moment it feeds back depends on the heave at
  // −300 to −700 N·m per metre at a rail. The rider feels and anticipates the board; it does not pretend to steer it.
  // `heaveScale` remains for the sweep that measured this (`3.2/README.md` Part 14).
  if (nState > N_STATE && w.heaveScale) {
    const hs = w.heaveScale;
    for (let i = 0; i < nState - N_STATE; i += 1) q[N_STATE + i][N_STATE + i] = 1 / (hs[i] * hs[i]);
  }
  // The capture point's cost (step 3.2j): a rank-one term on ξ = L (θ + θ̇/ω₀), which is where the cross term between
  // the bank and its rate comes from. A diagonal Q cannot express it.
  // The capture point's cost, only when asked for outright: `feetReach` sets the bank's ranking and nothing else, so
  // that the tall stance's design does not move (step 3.2n).
  const capture = w.captureScale;
  if (capture) {
    // Step 3.4b: `captureOmega` is which plant's own divergence rate the row's rate coefficient is; omitted it is
    // `'line'`, `√(g/L)`, byte for byte what shipped.
    const row = captureRow(y, 9.81, nState, w.captureOmega ?? 'line');
    const weight = 1 / (capture * capture);
    for (let i = 0; i < nState; i += 1) for (let j = 0; j < nState; j += 1) q[i][j] += weight * row[i] * row[j];
  }
  // The weights per step (the continuous cost sampled): Q T, R T.
  const qd = scale(q, step);
  const rd = [[(w.rho * step) / (w.commandScale[0] ** 2), 0], [0, (w.rho * step) / (w.commandScale[1] ** 2)]];
  const k = dlqr(phi, gamma, qd, rd);
  // The senses: seven, or nine when the plant carries the board's heave and pitch and the rider is given a sense of
  // them (step 3.2p). The load's row is the plant's own ẇ row, which is what the feet feel.
  const c = senseMatrix(nState, w.heaveSense && nState > N_STATE ? a[N_STATE + 1] : undefined);
  const nSense = c.length;
  const bias = w.bias.length === 2;
  const ne = bias ? nState + 2 : nState;
  // The estimate's model: the bias enters as the commands do, and stays.
  const phiE = zeros(ne, ne);
  const gammaE = zeros(ne, N_COMMAND);
  for (let i = 0; i < nState; i += 1) {
    for (let j = 0; j < nState; j += 1) phiE[i][j] = phi[i][j];
    for (let j = 0; j < N_COMMAND; j += 1) { gammaE[i][j] = gamma[i][j]; if (bias) phiE[i][nState + j] = gamma[i][j]; }
  }
  if (bias) { phiE[nState][nState] = 1; phiE[nState + 1][nState + 1] = 1; }
  const cE = c.map((row) => [...row, ...new Array<number>(ne - nState).fill(0)]);
  // The process noise enters the rates (φ̇, θ̇, r, β, ω_u), over a step; the bias as a random walk; the senses' noise as given.
  const g = zeros(ne, ne);
  const at = [1, 3, 4, 5, 7];
  for (let i = 0; i < at.length; i += 1) g[at[i]][at[i]] = w.processNoise[i] ** 2 * step;
  // The heave rate and the pitch rate take the same noise as the slip, so the filter does not trust them absolutely.
  if (nState > N_STATE) for (const i of [N_STATE + 1, N_STATE + 3]) g[i][i] = (w.heaveNoise ?? w.processNoise[3]) ** 2 * step;
  if (bias) { g[nState][nState] = w.bias[0] ** 2 * step; g[nState + 1][nState + 1] = w.bias[1] ** 2 * step; }
  for (let i = 0; i < ne; i += 1) g[i][i] += 1e-10;
  const v = zeros(nSense, nSense);
  const heaveNoise = w.heaveSenseNoise ?? HEAVE_SENSE_NOISE;
  for (let i = 0; i < nSense; i += 1) v[i][i] = (i < N_SENSE ? w.senseNoise[i] : heaveNoise[i - N_SENSE]) ** 2;
  const l = kalman(phiE, cE, g, v);
  const steps = Math.round(delay / step);
  let power = eye(nState);
  const pred: Mat[] = new Array<Mat>(steps);
  for (let j = steps - 1; j >= 0; j -= 1) {
    pred[j] = mul(power, gamma);
    power = mul(power, phi);
  }
  // Step 3.3p: the tilt's own input column, discretised over the same step and carried over the same delay. The
  // zero-order hold is taken on [A | −heelColumn] jointly, so Γ_d is `∫₀ʰ e^{A s} ds · (−heelColumn)` exactly, the
  // same integral `gamma` is, and Φ above is untouched (the same `discretise` on the same A).
  let gammaD: Mat | undefined;
  let predD: Mat[] | undefined;
  if (w.waterHeel) {
    const col = heelColumn(y, t);
    const bd: Mat = Array.from({ length: nState }, (_, i) => [-col[i]]);
    gammaD = discretise(a, bd, step).gamma;
    let powerD = eye(nState);
    predD = new Array<Mat>(steps);
    for (let j = steps - 1; j >= 0; j -= 1) {
      predD[j] = mul(powerD, gammaD);
      powerD = mul(powerD, phi);
    }
  }
  // Step 3.5r (`faceTrim`): the face's own column (`faceColumn`), discretised over the same step as Γ; the estimate's
  // copy with nothing on the bias states; its sum over the delay (the tilt is held at its sensed value there); and the
  // reference's neutral trim per radian of tilt (`faceTrimPoint`), zero unless `'on'`. Φ, Γ, K and L above untouched.
  let face: Pick<Design, 'gammaF' | 'gammaFE' | 'predF' | 'trimX' | 'trimU'> = {};
  if (w.faceTrim) {
    const col = faceColumn(y, t);
    const gammaF = discretise(a, col.map((x) => [x]), step).gamma;
    const gammaFE = Array.from({ length: ne }, (_, i) => [i < nState ? gammaF[i][0] : 0]);
    let powerF = eye(nState);
    const predF = zeros(nState, 1);
    for (let j = steps - 1; j >= 0; j -= 1) {
      const term = mul(powerF, gammaF);
      for (let i = 0; i < nState; i += 1) predF[i][0] += term[i][0];
      powerF = mul(powerF, phi);
    }
    const trimX = zeros(nState, 1);
    const trimU = zeros(N_COMMAND, 1);
    if (w.faceTrim === 'on') {
      const p = faceTrimPoint(y);
      trimX[0][0] = p.roll;
      trimX[5][0] = p.slip;
      trimX[8][0] = p.rest;
      trimU[0][0] = p.rest;
    }
    face = { gammaF, gammaFE, predF, trimX, trimU };
  }
  return { phi, gamma, c, k, phiE, gammaE, cE, l, phiN: power, pred, steps, bias, ...(gammaD && predD ? { gammaD, predD } : {}), ...face, ...(w.turnFree ? { a, b } : {}) };
}

/**
 * The closed loop of the true plant (`truePhi`, `trueGamma`, its senses `trueSteps` frames late) with a controller
 * (`d`): the augmented state [x, the senses' line (7 × trueSteps), the estimate of the state `d.steps` frames ago (and
 * the bias), the commands sent over the last d.steps + 1 frames]. Returns M with z' = M z. The controller each frame:
 * - the estimate: pred = Φe ê + Γe u_{k−N−1}; ê = pred + L (y − Ce pred), y the senses `trueSteps` frames old;
 * - the prediction: x̂ = Φ^N x̂_{k−N} + Σ_j Φ^{N−1−j} Γ (u_{k−N+j} + b̂);
 * - the command: u = −K x̂ − b̂.
 */
export function closedLoop(truePhi: Mat, trueGamma: Mat, trueSteps: number, d: Design): Mat {
  const n = truePhi.length; const p = d.c.length; const m = N_COMMAND;
  const ne = d.phiE.length;
  const N = d.steps;
  const ox = 0; const os = n; const oe = n + p * trueSteps; const ou = oe + ne;
  const D = ou + m * (N + 1);
  const predMap = zeros(ne, D);
  for (let i = 0; i < ne; i += 1) {
    for (let j = 0; j < ne; j += 1) predMap[i][oe + j] = d.phiE[i][j];
    for (let j = 0; j < m; j += 1) predMap[i][ou + m * N + j] = d.gammaE[i][j];
  }
  const eMap = mul(add(eye(ne), mul(d.l, d.cE), -1), predMap);
  for (let i = 0; i < ne; i += 1) for (let j = 0; j < p; j += 1) eMap[i][os + p * (trueSteps - 1) + j] += d.l[i][j];
  // The estimated bias, as a map (2 × D), or nothing.
  const bMap = d.bias ? [eMap[n], eMap[n + 1]] : [new Array<number>(D).fill(0), new Array<number>(D).fill(0)];
  const xMap = mul(d.phiN, eMap.slice(0, n));
  const predSum = zeros(n, m);
  for (let jj = 0; jj < N; jj += 1) {
    const slot = N - 1 - jj;
    for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) { xMap[i][ou + m * slot + j] += d.pred[jj][i][j]; predSum[i][j] += d.pred[jj][i][j]; }
  }
  // The bias acts through the whole delay too.
  const xPlus = add(xMap, mul(predSum, bMap));
  const uMap = add(scale(mul(d.k, xPlus), -1), bMap, -1);
  const M = zeros(D, D);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) M[ox + i][ox + j] = truePhi[i][j];
    for (let j = 0; j < D; j += 1) for (let q = 0; q < m; q += 1) M[ox + i][j] += trueGamma[i][q] * uMap[q][j];
  }
  const c = d.c;
  for (let i = 0; i < p; i += 1) for (let j = 0; j < n; j += 1) M[os + i][ox + j] = c[i][j];
  for (let s2 = 1; s2 < trueSteps; s2 += 1) for (let i = 0; i < p; i += 1) M[os + p * s2 + i][os + p * (s2 - 1) + i] = 1;
  for (let i = 0; i < ne; i += 1) for (let j = 0; j < D; j += 1) M[oe + i][j] = eMap[i][j];
  for (let q = 0; q < m; q += 1) for (let j = 0; j < D; j += 1) M[ou + q][j] = uMap[q][j];
  for (let s2 = 1; s2 <= N; s2 += 1) for (let q = 0; q < m; q += 1) M[ou + m * s2 + q][ou + m * (s2 - 1) + q] = 1;
  return M;
}

/** The least damping ratio of a discrete closed loop at `step` (each eigenvalue z as s = ln z / step), and its frequency, Hz. */
export function leastDamping(values: readonly { re: number; im: number }[], step = CONTROL_STEP): { damping: number; frequency: number; radius: number } {
  let w = { damping: Infinity, frequency: 0, radius: 0 };
  for (const z of values) {
    const radius = Math.hypot(z.re, z.im);
    if (radius < 1e-9) continue;
    const re = Math.log(radius) / step;
    const im = Math.atan2(z.im, z.re) / step;
    if (im < 0) continue;
    const size = Math.hypot(re, im);
    const damping = size > 0 ? -re / size : 1;
    if (damping < w.damping) w = { damping, frequency: im / (2 * Math.PI), radius };
  }
  return w;
}

/**
 * Step 3.2e (the advisor's ruling 29i): the controller above, run in the game (`AttachedRider` under `rider: 'new'`).
 * The design's table (4–12 m/s every 0.5, the three stances) is made lazily, once per page, and read between its points
 * as 3.2d's `between` read it: the four nearest designs blended. Each tick (CONTROL_STEP of simulated time, the commands
 * held between) it does what `closedLoop` and 3.2d's time runs do:
 * - the senses (this file's order and signs: the body's bank and its rate, the head's yaw rate, the twist and its rate,
 *   the ankle's angle and rate) go into a line and come out `steps` ticks later;
 * - the filter updates the estimate of the state as it was then (and the commands' bias);
 * - the predictor runs the internal model over the delay with the commands already sent, to now;
 * - the command is the reference's plus the LQR gains on the error, less the bias: u = u_ref − K (x̂ − x_ref) − b̂.
 * The reference is the plant's own steady turn for the lean asked for (and the twist asked for), from the same blended
 * model: (Φ − I) x + Γ u = 0 with the bank and the twist set, the rates nothing. The commands are clamped to what the
 * body can give (the ankle's reach, the twist's torque), and the predictor is fed what was sent.
 */
export const SCHEDULE_SPEEDS = Array.from({ length: 17 }, (_, i) => 4 + 0.5 * i);
export const SCHEDULE_DEPTHS = [0, 0.195, 0.3];
/**
 * **Step 3.5w (`DesignWeights.plantSpeed`, `?plantSpeed=face`): the equivalent speed the water's tables are read at.**
 * v_eq = min(12, 1.68 v): 1.68 is the mean of ten matches of the game's ridden attitude at 3–5 m/s (its trim against
 * the face and its tail immersion, 3.5v's standing frames) to the speeds at which `PLANT_SPEEDS`' own free-trim rows
 * have that trim and that draft (ratios 1.54–1.86; `docs/research/new-rider/3.5/plant-rows.md` §8.2). Capped at the
 * table's top, 12 m/s, which every water table already clamps to.
 */
export const EQUIVALENT_SPEED_FACTOR = 1.68;
export const EQUIVALENT_SPEED_TOP = 12;
/** The `plantSpeed` maps (`DesignWeights.plantSpeed`): `'face'` (3.5w phase 2) and `'taper'` (phase 3). */
export type PlantSpeed = 'face' | 'taper';
/**
 * **Step 3.5w phase 3 (`?plantSpeed=taper`): the plateau of the attitude match**, m/s. From 4.5 to 6 m/s the game's
 * ridden attitude matches the free-trim rows at 7.57–7.98 m/s (mean of seven matches 7.80; plant-rows.md §9.1).
 */
export const EQUIVALENT_SPEED_CAP = 7.8;
/**
 * The map for a `plantSpeed` value. `'face'`: min(12, 1.68 v). `'taper'`: max(v, min(1.68 v, `EQUIVALENT_SPEED_CAP`)):
 * face's below 7.8 / 1.68 = 4.64 m/s, the plateau's 7.8 m/s water up to a true 7.8 m/s, and the speed itself above.
 */
export function equivalentSpeed(speed: number, map: PlantSpeed = 'face'): number {
  if (map === 'taper') return Math.max(speed, Math.min(EQUIVALENT_SPEED_FACTOR * speed, EQUIVALENT_SPEED_CAP));
  return Math.min(EQUIVALENT_SPEED_TOP, EQUIVALENT_SPEED_FACTOR * speed);
}
/** The speed the water's tables are read at for these weights: `equivalentSpeed` with a `plantSpeed`, else the speed itself. */
export function tableSpeedFor(speed: number, weights?: Pick<DesignWeights, 'plantSpeed'>): number {
  return weights?.plantSpeed !== undefined ? equivalentSpeed(speed, weights.plantSpeed) : speed;
}
/**
 * Step 3.5w: the schedule's speeds with `plantSpeed: 'face'`: two more knots, at 3 and 3.5 m/s (their water read at 5.04
 * and 5.88), so the board's own 3–4 m/s gets designs of its own; below 3 the controller holds the 3 m/s design, as the
 * shipped one holds 4's. No design with the switch on reads row '4' or '4.5'.
 */
export const SCHEDULE_SPEEDS_FACE = [3, 3.5, ...SCHEDULE_SPEEDS];
/**
 * **Step 3.5b: the gain schedule's own fourth knot, the tuck's 0.45 m — shipped by default since step 3.5c.**
 *
 * This is a SECOND clamp on the same quantity, and it is independent of `stanceAt`'s. The designs the controller
 * blends are only ever computed at the knots in this list (`PredictiveController.blend` -> `scheduledDesign`), and the
 * depth is clamped to the last one before the knots are picked - so **a fourth `STANCE_TABLE` row on its own would
 * change no gain at all**: every design would still be built at depth 0.30 and read Compress's row. The row reaches
 * the gains only through the knot, so the two go together and one switch turns both on.
 */
export const SCHEDULE_DEPTHS_DEEP = [0, 0.195, 0.3, 0.45];
/** Step 3.2f: the schedule's rails, rad (the measured table's angles). */
export const SCHEDULE_RAILS = RAIL_ANGLES.map((a) => (a * Math.PI) / 180);
const designCache = new Map<string, Design>();
/** The design at a table point (cached for the page; the default weights unless given). */
export function scheduledDesign(speed: number, depth: number, rail = 0, weights?: DesignWeights): Design {
  // Step 3.6d's diagnostic knob (`wobbleKnobs.ts`, `designDelay`; −1 by default, read by no address): the ticks ride in
  // the key only when it is set, so at −1 the shipped key, bit for bit.
  const key = WOBBLE.designDelay < 0 ? `${speed}|${depth}|${r3(rail)}|${weights ? JSON.stringify(weights) : ''}`
    : `${speed}|${depth}|${r3(rail)}|${weights ? JSON.stringify(weights) : ''}|delay${WOBBLE.designDelay}`;
  let d = designCache.get(key);
  if (!d) {
    const w = weights ?? DEFAULT_WEIGHTS;
    // Step 3.2p: with the heave and pitch sensed, the plant the internal model, the filter and the predictor run on is
    // the held table with those four states carried. The two go together — the sense is of a state, so the state has
    // to be there.
    // Step 3.4a: the two-body rider is a plant, so it enters here and nowhere else — the cache's key already carries
    // the weights, so the two designs cannot be confused.
    const body: boolean | RiderBody | undefined = w.riderBody === 'two' ? true
      : w.riderBody === 'control' ? { inertia: 0, feetRoll: false }
        : w.riderBody === 'symmetric' ? { inertia: 0 } : undefined;
    // Step 3.4m: the table's floor is a plant too, so it enters here beside the body, through the same weights the
    // cache's key already carries. `undefined` is the shipped floor and leaves `labAt` exactly as it was.
    const floor: { plantFloor: number } | undefined = w.plantFloor !== undefined ? { plantFloor: w.plantFloor } : undefined;
    // Step 3.5b: the tuck's row is a plant too, so it enters beside the body and the floor, through the same weights
    // the cache's key already carries. `undefined` leaves `stanceAt` on its three shipped rows.
    // Step 3.5c (ruling D): the row ships, so `undefined` is `true` here and only an explicit `false` reaches the
    // three-row ladder. A partial weights object that never heard of the field gets the shipped plant.
    const ladder: { stanceDeep: boolean } = { stanceDeep: w.stanceDeep ?? true };
    // Step 3.5w: the equivalent speed is a plant too: the water's tables read at v_eq, through the same weights the
    // cache's key carries. Omitted, `plantAt` reads every table at `speed`, exactly as it did.
    const face: { tableSpeed: number } | undefined = w.plantSpeed !== undefined ? { tableSpeed: equivalentSpeed(speed, w.plantSpeed) } : undefined;
    // Step 3.6m (`picture: 'measured'`): 3.6e's fitted multipliers on the same call. Omitted, the shipped call below.
    // Step 3.6t (`picture: 'deep'`): R1 fading to today's by the cap, at the 0.30 and 0.45 m knots only; shallower, the
    // shipped call below.
    const deepM = w.picture === 'deep' ? deepPictureMultipliers(speed, depth, rail) : undefined;
    // Step 3.8b (`twistLegs`): the legs' twist at this knot's depth (`legTwistAt`). Omitted, the shipped call below.
    const legs = w.twistLegs === 'chain' || w.twistLegs === 'braced' ? legTwistAt(depth, w.twistLegs, w.twistLegs === 'braced' ? (w.twistLegDamp ?? 0) : 0) : undefined;
    const twist: { twistStiffness: number; twistDamping: number } | undefined = legs ? { twistStiffness: legs.stiffness, twistDamping: legs.damping } : undefined;
    // Step 3.8c (`ankleLever`): the ankle by the body's law at each knot. Omitted, nothing is spread and the call is the shipped one.
    const lever: { ankleLever: true } | undefined = w.ankleLever ? { ankleLever: true } : undefined;
    // Step 3.9v phase 2 (`railRows`, `?fastRail`): the rail's correction read from that table (`railTableFor`) on every
    // plant below, through the same weights the cache's key carries, so each table's designs are kept apart. Omitted,
    // nothing is spread and every call is the shipped one.
    const railT: { railTable: RailTable } | undefined = w.railRows !== undefined ? { railTable: railTableFor(w) } : undefined;
    const { y, t } = w.picture === 'measured' ? measuredPlantAt(speed, depth, { rail, ...(body !== undefined ? { body } : {}), ...floor, ...ladder, ...railT })
      : deepM ? multipliedPlantAt(speed, depth, deepM, { rail, ...(body !== undefined ? { body } : {}), ...floor, ...ladder, ...railT })
      : plantAt(speed, depth, { rail, sink: w.heaveSense, ...(body !== undefined ? { body } : {}), ...floor, ...ladder, ...face, ...twist, ...lever, ...railT });
    // Step 3.6d (`designDelay`): the design built for that many ticks; at −1 the shipped call.
    d = WOBBLE.designDelay < 0 ? design(y, t, w) : design(y, t, w, WOBBLE.designDelay * CONTROL_STEP);
    // Step 3.8b (`twistLegsPart`, a diagnostic): one half of the design on the legs' picture, the other on today's twist.
    if (twist && w.twistLegsPart !== undefined) {
      const today = plantAt(speed, depth, { rail, sink: w.heaveSense, ...(body !== undefined ? { body } : {}), ...floor, ...ladder, ...face, ...railT });
      const other = WOBBLE.designDelay < 0 ? design(today.y, today.t, w) : design(today.y, today.t, w, WOBBLE.designDelay * CONTROL_STEP);
      d = w.twistLegsPart === 'estimate' ? { ...d, k: other.k } : { ...other, k: d.k };
    }
    if (w.heaveSense && (w.heaveGains ?? 'free') === 'free' && d.phi.length > N_STATE) {
      // The gains stay the shipped ones, designed on the free plant, with no gain on the four board states: the rider
      // feels and anticipates the board, and does not try to steer it. `DesignWeights.heaveGains` has the measurement.
      const ten = plantAt(speed, depth, { rail, ...(body !== undefined ? { body } : {}), ...floor, ...ladder, ...face, ...twist, ...lever, ...railT });
      const gains = WOBBLE.designDelay < 0 ? design(ten.y, ten.t, { ...w, heaveSense: false })
        : design(ten.y, ten.t, { ...w, heaveSense: false }, WOBBLE.designDelay * CONTROL_STEP);
      const pad = new Array<number>(d.phi.length - N_STATE).fill(0);
      d = { ...d, k: gains.k.map((row) => [...row, ...pad]) };
    }
    designCache.set(key, d);
  }
  return d;
}
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Solves the small dense system a x = b in place (Gaussian elimination with partial pivoting); returns x. */
function solveSmall(a: number[][], b: number[]): number[] {
  const n = b.length;
  for (let c = 0; c < n; c += 1) {
    let p = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (p !== c) { const t = a[p]; a[p] = a[c]; a[c] = t; const u = b[p]; b[p] = b[c]; b[c] = u; }
    const piv = a[c][c];
    if (Math.abs(piv) < 1e-14) continue;
    for (let r = c + 1; r < n; r += 1) {
      const f = a[r][c] / piv;
      if (f === 0) continue;
      for (let k = c; k < n; k += 1) a[r][k] -= f * a[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) {
    let s = b[r];
    for (let k = r + 1; k < n; k += 1) s -= a[r][k] * x[k];
    x[r] = Math.abs(a[r][r]) < 1e-14 ? 0 : s / a[r][r];
  }
  return x;
}

/**
 * The steady state of a discrete model (Φ, Γ) with the bank (x[2]) and the twist (x[6]) set and the rates φ̇, θ̇
 * nothing: (Φ − I) x + Γ u = 0 solved for the rest of x and u, by least squares (the ten rows are consistent).
 */
export function steadyTurn(phi: Mat, gamma: Mat, bank: number, twist: number, drive?: readonly number[]): { x: number[]; u: number[] } {
  const n = phi.length;
  // With the board's heave and pitch carried (step 3.2p), the steady turn's own draft and trim are free as well: in a
  // banked turn the board sits at a different height and a different pitch, and the loop must not be made to fight it.
  // Their rates stay at nothing, as the roll's and the bank's do, because this is an equilibrium.
  const free = n > N_STATE ? [0, 4, 5, 7, 8, 9, N_STATE, N_STATE + 2] : [0, 4, 5, 7, 8, 9];
  const cols = free.length + N_COMMAND;
  const m = zeros(n, cols);
  const rhs = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    free.forEach((j, c) => { m[i][c] = phi[i][j] - (i === j ? 1 : 0); });
    for (let q = 0; q < N_COMMAND; q += 1) m[i][free.length + q] = gamma[i][q];
    rhs[i] = -((phi[i][2] - (i === 2 ? 1 : 0)) * bank + (phi[i][6] - (i === 6 ? 1 : 0)) * twist);
    // Step 3.3p: a known input already acting on the plant (the face's own tilt through Γ_d) belongs on the
    // right-hand side of the equilibrium, so the reference is the steady turn ON this face and not on flat water.
    if (drive) rhs[i] -= drive[i];
  }
  const ata = zeros(cols, cols);
  const atb = new Array<number>(cols).fill(0);
  for (let a = 0; a < cols; a += 1) {
    for (let b = 0; b < cols; b += 1) { let s = 0; for (let i = 0; i < n; i += 1) s += m[i][a] * m[i][b]; ata[a][b] = s; }
    let s = 0; for (let i = 0; i < n; i += 1) s += m[i][a] * rhs[i]; atb[a] = s;
  }
  const z = solveSmall(ata, atb);
  const x = new Array<number>(n).fill(0);
  free.forEach((j, c) => { x[j] = z[c]; });
  x[2] = bank;
  x[6] = twist;
  return { x, u: [z[free.length], z[free.length + 1]] };
}

/**
 * Step 3.6s (`SlipAim`, `game`): `steadyTurn`'s equilibrium with some states held at given values. The held states move to
 * the right-hand side; the rest of the free states and both commands are solved by the same unweighted least squares
 * over the same rows. With more rows than unknowns the rows need not all hold, so the residual (Φ − I) x + Γ u of each
 * row is returned (rows that hold exactly read 0). With nothing held it is `steadyTurn` (residual 0, the rows consistent).
 */
export function steadyTurnHeld(phi: Mat, gamma: Mat, bank: number, twist: number, held: readonly (readonly [number, number])[], drive?: readonly number[]): { x: number[]; u: number[]; residual: number[] } {
  const n = phi.length;
  const all = n > N_STATE ? [0, 4, 5, 7, 8, 9, N_STATE, N_STATE + 2] : [0, 4, 5, 7, 8, 9];
  const fixed = new Map<number, number>(held.map(([i, v]) => [i, v]));
  const free = all.filter((j) => !fixed.has(j));
  const cols = free.length + N_COMMAND;
  const m = zeros(n, cols);
  const rhs = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    free.forEach((j, c) => { m[i][c] = phi[i][j] - (i === j ? 1 : 0); });
    for (let q = 0; q < N_COMMAND; q += 1) m[i][free.length + q] = gamma[i][q];
    rhs[i] = -((phi[i][2] - (i === 2 ? 1 : 0)) * bank + (phi[i][6] - (i === 6 ? 1 : 0)) * twist);
    for (const [j, v] of fixed) rhs[i] -= (phi[i][j] - (i === j ? 1 : 0)) * v;
    if (drive) rhs[i] -= drive[i];
  }
  const ata = zeros(cols, cols);
  const atb = new Array<number>(cols).fill(0);
  for (let a = 0; a < cols; a += 1) {
    for (let b = 0; b < cols; b += 1) { let s = 0; for (let i = 0; i < n; i += 1) s += m[i][a] * m[i][b]; ata[a][b] = s; }
    let s = 0; for (let i = 0; i < n; i += 1) s += m[i][a] * rhs[i]; atb[a] = s;
  }
  const z = solveSmall(ata, atb);
  const x = new Array<number>(n).fill(0);
  free.forEach((j, c) => { x[j] = z[c]; });
  for (const [j, v] of fixed) x[j] = v;
  x[2] = bank;
  x[6] = twist;
  const u = [z[free.length], z[free.length + 1]];
  const residual = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    let s = (drive ? drive[i] : 0) - x[i];
    for (let j = 0; j < n; j += 1) s += phi[i][j] * x[j];
    for (let q = 0; q < N_COMMAND; q += 1) s += gamma[i][q] * u[q];
    residual[i] = s;
  }
  return { x, u, residual };
}

/**
 * **Step 3.6s, the slip the board makes** (`?slipAim=loose|game|both`; `docs/research/stability/slip-aim/README.md`).
 * The game's board slips about 0.5–0.7° in the steer (3.6q §4) where the steady turn aims 3–12°, and the balance never
 * senses slip. Each arm keeps the picture, the yaw-rate aim, the lean asked, the delay, the muscles and every bound:
 * - `'loose'`: the slip's cost relaxed ten times, `stateScale[5]` 0.02 → `SLIP_AIM_LOOSE_SCALE` 0.2 rad; the designs
 *   (`scheduledDesign` with those weights) differ in K alone (the cost reaches nothing else). Nothing else changes.
 * - `'game'`: the aim's slip × `SLIP_AIM_GAME_SHARE` 0.1, the yaw rate held at today's aim, and the board's roll, the
 *   upper body's yaw rate, the lags and both commands (the feed-forward) re-solved by `steadyTurnHeld`.
 * - `'both'`: the two together.
 * Undefined: the controller as it ships, bit for bit.
 */
export type SlipAim = 'loose' | 'game' | 'both';
/** Step 3.6s (`'loose'`, `'both'`): the slip's acceptable error in the balance's cost, rad (shipped 0.02). */
export const SLIP_AIM_LOOSE_SCALE = 0.2;
/** Step 3.6s (`'game'`, `'both'`): the aim's slip as a share of the steady turn's (3.6q's game slip over today's aim). */
export const SLIP_AIM_GAME_SHARE = 0.1;
/** Step 3.6s: the weights with the slip's cost relaxed (`'loose'`). */
export function looseSlipWeights(w: DesignWeights = DEFAULT_WEIGHTS): DesignWeights {
  return { ...w, stateScale: w.stateScale.map((v, i) => (i === 5 ? SLIP_AIM_LOOSE_SCALE : v)) };
}

/**
 * **Step 3.6u, the turn on a calm entry** (`?deepScope=stance`, `?slipShare=third`;
 * `docs/research/stability/calm-turn/README.md`). Both act only while the caller's entry mark is on (3.6i's
 * `AttachedRider.entryOn`, handed to `tick` as `entryOn`: on while Compress or Crouch is asked and Snap is not held, kept
 * after they are let go until no lean is asked and the leg is back above `ENTRY_TALL_DEPTH`, off at once under Snap).
 * With the mark off, and with this undefined, the controller runs as it ships, bit for bit.
 * - `deep` (`?deepScope=stance`, with `?deepPicture=on`): the weights whose designs `blend` mixes while the mark is on
 *   (his, with 3.6t's `picture: 'deep'`); off the mark, the controller's own weights (his as they ship). The design cache
 *   is keyed by the weights, so the two sets of designs are built and kept apart; the blend's scratch is the same one, and
 *   everything mixed is rewritten each tick. At the mark's edges nothing else changes: the estimate (and its bias), the
 *   senses' and the commands' lines carry over, and the next filter step runs on the other design's matrices from them.
 * - `slipShare` (`?slipShare=third`): while the mark is on and a lean is asked, the 'tan' steady turn is 3.6s's
 *   `steadyTurnHeld` with the yaw rate held at the shipped steady turn's and the slip at this share of it, then the same
 *   tan scaling (3.6s's `'game'` with the share `SLIP_SHARE_THIRD` in place of 0.1). The gains, the filter and the
 *   prediction are untouched; only the reference and its feed-forward move.
 * - `slipEnd` (step 3.6w, `?slipEnd=release`, with `slipShare`; `docs/research/stability/less-stick/README.md`): the share
 *   acts only while the stick is held past its deadband (the caller's `stickHeld`, `|steer| > STEER_DEADBAND`); once the
 *   stick centres, the shipped steady turn returns in that tick, at the easing lean. The mark and `deep` are unchanged.
 * Neither combines with `turnGains`, `TurnFirst`, `SlipAim` or the entry tunings, which his address does not set.
 */
export interface CalmTurn { deep?: DesignWeights; slipShare?: number; slipEnd?: 'release' }
/** Step 3.6u (`?slipShare=third`): the aim's slip as a share of the steady turn's: the board's measured share in the steer (3.6s's review §11.2, 0.30–0.41). */
export const SLIP_SHARE_THIRD = 1 / 3;

/** The controller's limits on what it sends: the ankle's rest, rad (± or [least, most]), and the twist's torque, N·m (±). */
export interface ControlLimits { ankle: number | readonly [number, number]; twist: number }

/**
 * Step 3.5s (`DesignWeights.holdLine`): the line held, as the caller hands it to `tick` each tick: the board's heading
 * from the latched line NOW, rad, this file's sign (+ the nose to the right of the line), or NaN while no line is
 * latched; and the largest lean the stick's own ask may have now (the lean cap), rad.
 */
export interface HoldInput { heading: number; cap: number }
/** Step 3.5s: the hold's heading time, s (r = −ψ̂ / this), and its largest turn rate asked, rad/s (hold-line.md §2–§3). */
export const HOLD_LINE_TIME = 1.0;
export const HOLD_LINE_RATE = 0.2;

/**
 * **Step 3.6h, the drift round** (`docs/research/stability/drift/README.md`; `?pushAnkle`, `?pushTwist`, `?wobbleNotch`):
 * the balance's own command path tuned, opt-in, to stop the deep stances' 2.2–3.3 Hz swing. Nothing here touches the
 * design, the filter, the predictor, the reference, the clamps or any limb: only how the feedback part of the command
 * (`K (x̂ − x_ref)`) is formed before it is sent. The command sent is still what the filter and the predictor are fed,
 * so the controller's estimate stays consistent with what the board was given.
 *
 * Both act in proportion to the design's depth, `w = min(1, depth / DRIFT_FULL_DEPTH)`: nothing standing tall at depth 0,
 * fully at Compress's 0.30 m and deeper (the tuck's 0.45 m), and following the leg as it rises after Compress is let go.
 *
 * - `ankle`, `twist` (C1, the push matched to the board): the ankle row's and the twist row's feedback × (1 + (s − 1) w).
 *   3.6d measured the board answering the ankle's rest 2.05–2.75 times as strongly as the model in the deep stances, and
 *   the twist's torque 2.2–3.9 times in slip.
 * - `notchQ` (C2, the wobble filter): the ankle row's feedback passed through a second-order notch (the RBJ biquad,
 *   unit gain at 0 Hz) centred on the swing 3.6c measured at the design's depth (`wobbleHz`), quality factor Q, and blended
 *   into the unfiltered feedback by w. The ankle row only: 3.6c found it sets the swing's size, and with both rows
 *   notched the controller's own model loop no longer decays in Compress (with the ankle's alone it decays at every
 *   speed and depth checked). The feed-forward of the steady turn (`ref.u`) and the bias are not filtered, so the turn's
 *   own command passes as it ships.
 */
export interface CommandTuning {
  ankle?: number; twist?: number; notchQ?: number;
  /**
   * Step 3.6i (`?notchScope`; `docs/research/stability/turn-entry/README.md`), with `notchQ` only:
   * - `'state'` (N1): the notch filters the estimated state's part of the ankle row's feedback, `K x̂`, and the reference's
   *   part, `K x_ref`, goes to the command directly. The same notch, the same depth weight, the same unit gain at 0 Hz.
   * - `'stance'` (N2): the shipped notch (`K (x̂ − x_ref)` filtered), acting only while the entry mark is on (Compress or
   *   Crouch asked, or a turn begun in one; `tick`'s `entryOn`).
   * Undefined: 3.6h's notch, as it ships.
   */
  scope?: 'state' | 'stance';
}

/**
 * **Step 3.6i, the turn round** (`docs/research/stability/turn-entry/README.md`; `?turnAim`, `?turnPlan`): the balance's
 * reference during a turn, opt-in, acting only while the caller's entry mark is on (Compress or Crouch asked, or a turn
 * begun in one while the legs extend; `tick`'s `entryOn`). Neither touches the gains `K`, the filter, the predictor, the
 * clamps or any bound; the same lean is asked.
 *
 * - `aim` (E1, the aim matched to the board, `?turnAim=board`): the steady turn for the lean asked is the one the
 *   depth-0 design holds at the same speed and rail (its board roll, yaw rate, slip, lagged states and both commands
 *   together, with the 'tan' correction and the face's trim as `tick` applies them), in place of the deep design's. The
 *   board under a deep rider is the same hull on the same water: 3.6b measured the deep stances' course per degree of rail
 *   close to standing tall's (1.18 Compress, 0.95 Crouch, 1.26 tall over +1.5 to +2.0 s), while their own steady turn asks
 *   4–14 % less board roll per degree of lean (3.6b §5 item 5). **It is not an equilibrium of the deep design's model**:
 *   that model holds a lean at one board roll only (with the roll held 2–7° higher, its nearest steady turn by least
 *   squares asks 117–336 deg/s of yaw), so the aim is the tall design's whole steady turn, a coherent one, and the game is
 *   its test (README §0).
 * - `planBank` (E2, a planned lean, `?turnPlan=<s>`; `planRho` for model checks only): when a lean is asked, the reference
 *   is a planned movement: the design's own model (Φ, Γ, the same blended design) run forward from the reference of the
 *   tick before, driven toward the steady turn of the lean asked by the plan's own LQR gain (the design's weights with the
 *   body bank's acceptable error, `stateScale[2]`, times `planBank`), its command within today's ankle and twist clamps. The plan's state is the reference (bank, its rate,
 *   the board's roll and rate and every other state) and the plan's command is the feed-forward; the feedback is the
 *   shipped `K (x̂ − x_ref)` on it, unchanged. On the design's model, the plan is a trajectory the model can follow
 *   exactly (x_{k+1} = Φ x_k + Γ v_k). It ends once no lean is asked and the plan is back at the steady reference.
 * - Both (E12): the plan is driven toward E1's steady turn.
 */
export interface EntryTuning { aim?: boolean; planRho?: number; planBank?: number }
/** Step 3.6i: the plan ends once no lean is asked and every state of it is within this of the steady reference. */
export const PLAN_SETTLED = 1e-4;

/**
 * **Step 3.6j, turn first** (`?turnFirst=aim|on`; `docs/research/stability/turn-first/README.md`), the controller's mode:
 * - `'aim'`: the balance aims neither the board's yaw rate nor its slip. The designs are `DesignWeights.turnFree`'s (both
 *   unweighted), and the reference is the lean asked and the board's roll that holds it **at the turn the board is making
 *   now** (`freeReference`): the yaw rate and slip in the reference are the prediction's own (x̂₄, x̂₅), the upper body's
 *   yaw rate the same as the board's (the twist rate nothing), the rates of the roll and the bank nothing, the twist the
 *   twist asked; the board's roll φ and both commands are solved so that the board's roll, the body's bank and the upper
 *   body's yaw do not accelerate there (the continuous plant's rows 1, 3 and 7). Rows 4 and 5 — the yaw rate's and the
 *   slip's own — are not held.
 * - `'on'`: the same, with the reference's bank the felt vertical's lean (the caller's `TurnFirstInput.felt`, read off this
 *   controller's own senses' line, CONTROL_STEP × steps late) plus the caller's bank asked (the hand), and the board's roll
 *   that bank plus the tilt asked (`TurnFirstInput.tilt`): with both angles set, the two commands are the weighted least
 *   squares of the same three rows, each row weighted by the design's own cost on that rate (1 / stateScale²).
 * The estimate, the filter and the predictor are the shipped ones on the same plant. Undefined: the controller as it ships.
 */
export type TurnFirst = 'aim' | 'on';
/**
 * Step 3.6j: what the caller hands `tick` each tick while `TurnFirst` is set: whether it acts now (not under Snap), the felt
 * vertical's lean now (rad, this file's sign; it rides the senses' line whether or not it acts), the board's tilt past the
 * body asked (rad, this file's sign: φ − θ), and the schedule's rail cap (rad).
 */
export interface TurnFirstInput { active: boolean; felt: number; tilt: number; railCap: number }

/** Step 3.6h: the design depth at and below which the tuning acts in full, m (Compress's 0.30 m). */
export const DRIFT_FULL_DEPTH = 0.3;
/**
 * **The felt lean** (`PredictiveController.feltLean`, `AttachedRiderOptions.feltLean`, `?feltLean=deep|turn`;
 * `docs/research/stability/felt-lean/`): the balance carries its last surprise forward.
 *
 * The senses are `steps` ticks (0.1 s) old, so the balance acts on a forecast of now. Where the real board does not do
 * what the balance's picture says (deep on its rail, and in the first second of a turn), that forecast is wrong the same
 * way tick after tick. When the sense of a moment arrives, the balance compares it with the forecast it had made for that
 * moment, and adds the miss, times a weight, to the forecast its command reads now. Four states carry it, the ones the
 * body feels: the lean, its rate, the deck's roll and its rate. The forecast compared is always the one before its
 * correction, so it never feeds on itself. Nothing else moves: the filter, the bias, the gains, the aim and the limits.
 *
 * By form: `by`, the state whose forecast opens it (0 the deck's roll, 2 the lean); `from` and `to`, rad, where its weight
 * starts and where it is whole; `most`, the whole weight.
 * - `'deep'`: only with the board deep on its rail. The weight comes in from 20 to 30 deg of the deck's roll.
 * - `'turn'`: through the whole turn. It comes in from 8 to 16 deg of the lean, to 0.75: on paper the whole weight takes
 *   the damping of the loop's least damped mode under half of today's at 10 to 11 m/s and 12 deg of rail.
 */
export type FeltLean = 'deep' | 'turn';
export const FELT_LEAN: Readonly<Record<FeltLean, Readonly<{ by: 0 | 2; from: number; to: number; most: number }>>> = {
  deep: { by: 0, from: (20 * Math.PI) / 180, to: (30 * Math.PI) / 180, most: 1 },
  turn: { by: 2, from: (8 * Math.PI) / 180, to: (16 * Math.PI) / 180, most: 0.75 },
};
/** The weight of a form at a state's forecast (rad, either side): 0 to `from`, rising straight to `most` at `to`. */
export function feltLeanWeight(form: FeltLean, state: number): number {
  const f = FELT_LEAN[form];
  return f.most * Math.max(0, Math.min(1, (Math.abs(state) - f.from) / (f.to - f.from)));
}
/**
 * Step 3.6h: the deep swing's frequency at a design depth, Hz: 3.6c's measured peaks on Canyon Big's straight rides
 * (`docs/research/stability/wobble/README.md` §2.2, window 1): 2.31 Hz tall (0 m), 2.67 Compress (0.30 m), 2.90 the tuck
 * (0.45 m), linear between and held beyond.
 */
export function wobbleHz(depth: number): number {
  const d = Math.max(0, Math.min(0.45, depth));
  return d <= 0.3 ? 2.31 + (2.67 - 2.31) * (d / 0.3) : 2.67 + (2.9 - 2.67) * ((d - 0.3) / 0.15);
}

export class PredictiveController {
  private readonly weights?: DesignWeights;
  /** The senses' line (newest last) and the commands sent (newest last), at most steps + 1 of each. */
  private readonly senses: number[][] = [];
  private readonly commands: number[][] = [];
  /** The estimate of the state `steps` ticks ago (and the bias). */
  private estimate: number[] = [];
  /** Step 3.6z (read-only): the filter's estimate as the latest tick left it (the three-flow planner's features). */
  get estimateNow(): readonly number[] {
    return this.estimate;
  }
  /** The blended design (scratch, refilled each tick). */
  private blendedDesign?: Design;
  /**
   * The latest prediction of the state now, the reference and the command sent (this file's signs; for probes). Held at
   * the largest the plant can be (fourteen with the board's heave and pitch, step 3.2p); only the first `n` are used.
   */
  readonly predicted = new Array<number>(N_STATE + N_HEAVE).fill(0);
  readonly reference = { x: new Array<number>(N_STATE + N_HEAVE).fill(0), u: [0, 0] };
  readonly sent = [0, 0];
  /** The command before the clamps (the hip takes what the ankle cannot). */
  readonly raw = [0, 0];
  /** The estimated bias on each command (rad, N·m). */
  readonly bias = [0, 0];
  /** Ticks run since the reset. */
  ticks = 0;
  /**
   * Step 3.5r (`faceTrim`): the face's tilt as it rides the senses' line (newest last, at most steps + 2), and the
   * sensed value the last tick used, rad, the model's sign (for probes). Empty and 0 unless the design carries the face.
   */
  private readonly faces: number[] = [];
  faceSensed = 0;
  /**
   * Step 3.5s (`holdLine`): the heading from the line as it rides the senses' line (newest last, NaN while no line is
   * latched), and, for probes, the heading the last tick brought forward (rad, NaN when the hold did not act) and the
   * bank it added (rad, this file's sign; 0 when it did not act).
   */
  private readonly headings: number[] = [];
  holdHeading = Number.NaN;
  holdBank = 0;

  /**
   * The reference's steady turn: the turn that balances the lean asked ('tan', the default since step 3.2f and ruling
   * 29j's correction: a rider's lean is held by a coordinated turn, and the linearised plant's steady turn is only its
   * small-angle shadow), or the linearised plant's own ('linear', 3.2e's; probes only).
   */
  private readonly turn: 'linear' | 'tan';

  /**
   * Step 3.6b (`?turnGains=firm`): the weights whose LQR gains the command uses while a lean is asked (the bank asked
   * not 0). The same plant, filter and predictor (only `rho` differs, which reaches K alone), so the estimate runs on as
   * before; with no lean asked the command is the shipped design's, bit for bit. Undefined by default.
   */
  private readonly turnWeights?: DesignWeights;
  /** Step 3.6b: the turn weights' blend (scratch, refilled each tick it is used). */
  private turnBlended?: Design;

  /** Step 3.6h (`CommandTuning`): undefined by default, and then the command is formed as it ships, bit for bit. */
  private readonly tuning?: CommandTuning;
  /** Step 3.6h: the notch's history per command row, [x₋₁, x₋₂, y₋₁, y₋₂] of the feedback (zero after a reset). */
  private readonly notchState = [[0, 0, 0, 0], [0, 0, 0, 0]];

  /** Step 3.6i (`EntryTuning`): undefined by default, and then the reference is formed as it ships, bit for bit. */
  private readonly entry?: EntryTuning;
  /** Step 3.6i: the plan's weights (`rho` at `planRho`), its blend's scratch, its state and command, whether it runs. */
  private readonly planWeights?: DesignWeights;
  private planBlended?: Design;
  private tallBlended?: Design;
  readonly plan = { on: false, x: new Array<number>(N_STATE + N_HEAVE).fill(0), u: [0, 0] };

  /** Step 3.6j (`TurnFirst`): undefined by default, and then nothing below is read. */
  private readonly turnFirst?: TurnFirst;
  private readonly freeWeights?: DesignWeights;
  private freeBlended?: Design;
  /** Step 3.6j: the felt vertical's lean as it rides the senses' line (newest last, at most steps + 1), rad, this file's sign. */
  private readonly felts: number[] = [];
  /** Step 3.6j, for probes: the felt lean the last tick read (rad, this file's sign), and whether the free reference acted. */
  feltSensed = 0;
  freeOn = false;

  /** Step 3.6s (`SlipAim`): undefined by default; `slipGame` whether the aim's slip is the game's (`'game'`, `'both'`). */
  readonly slipAim?: SlipAim;
  private readonly slipGame: boolean = false;

  /** Step 3.6u (`CalmTurn`): undefined by default, and then nothing below reads the entry mark for it. */
  readonly calm?: CalmTurn;
  /** Step 3.6w (read-only, for the probes): whether `CalmTurn.slipShare` acted on the last tick. */
  slipOn = false;
  /**
   * Step 3.6x (`plannedTurn.ts`): the planned part of the two commands for the next tick [the ankle's, rad; the twist's,
   * N·m], this file's signs, set by `AttachedRider` only while a probe's plan runs; [0, 0] otherwise, and then `tick` adds
   * nothing.
   */
  readonly planned = [0, 0];
  /**
   * Step 3.8p (`AttachedRiderOptions.boardFirst`): when finite, the command for the next tick in place of the loop's own,
   * this file's signs, before the clamps, which still bind (`held[0]` the ankle's rest, rad; `held[1]` the twist's torque,
   * N·m); the filter and the predictor are fed the command sent, as always. Set by `AttachedRider` only inside the
   * board-first window at a reversal; NaN otherwise, and then `tick` reads nothing here.
   */
  readonly held = [Number.NaN, Number.NaN];
  /**
   * Step 3.8g (`ahead`, read-only): when set (by `AttachedRider` only with `?rollEdge=ahead` or the `edgeReadout` knob),
   * each tick keeps a copy of the one-step model and the gains it used (Φ, Γ, K) and the clamps it applied, so `ahead` can
   * run the balance's own loop forward from `predicted`. False by default, and then `tick` copies nothing.
   */
  keepDesign = false;
  private kept?: { phi: Mat; gamma: Mat; k: Mat; least: number; most: number; twist: number };
  /**
   * The felt lean (`FeltLean`): set by `AttachedRider` only with `?feltLean`. Undefined by default, and then `tick` keeps
   * no line, and its command reads `predicted` itself, bit for bit. `predicted` is always the forecast before the correction.
   */
  feltLean?: FeltLean;
  /** The felt lean: the last `steps` ticks' forecasts before their correction, [x̂₀, x̂₁, x̂₂, x̂₃] each (newest last). */
  private readonly forecasts: number[][] = [];
  /** The felt lean: the forecast the command reads, corrected (scratch). */
  private readonly feltState = new Array<number>(N_STATE + N_HEAVE).fill(0);
  /**
   * The felt lean, for the probes: the miss that arrived on the last tick, [the deck's roll, its rate, the lean, its rate]
   * (the sense less the forecast made for its moment; rad, this file's signs), and the weight it was added with.
   */
  readonly feltMiss = [0, 0, 0, 0];
  feltWeight = 0;

  constructor(weights?: DesignWeights, turn: 'linear' | 'tan' = 'tan', turnWeights?: DesignWeights, tuning?: CommandTuning, entry?: EntryTuning, turnFirst?: TurnFirst, slipAim?: SlipAim, calm?: CalmTurn) {
    // Step 3.6s (`'loose'`, `'both'`): the designs' weights with the slip's cost relaxed; otherwise the caller's, as they ship.
    this.weights = slipAim === 'loose' || slipAim === 'both' ? looseSlipWeights(weights) : weights;
    if (slipAim) {
      this.slipAim = slipAim;
      this.slipGame = slipAim === 'game' || slipAim === 'both';
    }
    // Step 3.6u: kept only when one of its parts is asked.
    if (calm && (calm.deep !== undefined || calm.slipShare !== undefined)) this.calm = calm;
    this.turn = turn;
    this.turnWeights = turnWeights;
    this.tuning = tuning;
    this.entry = entry;
    if (turnFirst) {
      this.turnFirst = turnFirst;
      this.freeWeights = { ...(weights ?? DEFAULT_WEIGHTS), turnFree: true };
    }
    if (entry?.planRho !== undefined || entry?.planBank !== undefined) {
      const base = weights ?? DEFAULT_WEIGHTS;
      this.planWeights = { ...base, rho: entry.planRho ?? base.rho, stateScale: base.stateScale.map((v, i) => (i === 2 ? v * (entry.planBank ?? 1) : v)) };
    }
  }

  reset(): void {
    this.senses.length = 0;
    this.commands.length = 0;
    this.faces.length = 0;
    this.faceSensed = 0;
    this.headings.length = 0;
    this.holdHeading = Number.NaN;
    this.holdBank = 0;
    this.estimate = [];
    this.ticks = 0;
    this.sent[0] = 0; this.sent[1] = 0;
    this.raw[0] = 0; this.raw[1] = 0;
    this.bias[0] = 0; this.bias[1] = 0;
    for (const z of this.notchState) z.fill(0);
    this.plan.on = false;
    this.plan.x.fill(0);
    this.plan.u[0] = 0; this.plan.u[1] = 0;
    this.felts.length = 0;
    this.feltSensed = 0;
    this.freeOn = false;
    this.planned[0] = 0; this.planned[1] = 0;
    this.held[0] = Number.NaN; this.held[1] = Number.NaN;
    this.forecasts.length = 0;
    this.feltMiss.fill(0);
    this.feltWeight = 0;
  }

  /** The nearest designs blended at a speed, depth and rail (clamped to the table): step 3.2f makes it eight. */
  private blend(speed: number, depth: number, rail: number, turning = false, slot?: 'plan' | 'tall' | 'free' | 'deep'): Design {
    // Step 3.6u (`CalmTurn.deep`): the slot 'deep' blends those weights' designs into the main scratch (`blendedDesign`).
    const weights = slot === 'plan' ? this.planWeights : slot === 'free' ? this.freeWeights : slot === 'deep' ? this.calm!.deep : turning ? this.turnWeights : this.weights;
    // Step 3.5w (`plantSpeed: 'face'` or `'taper'`): the schedule reaches down to 3 m/s. Otherwise the shipped list, unchanged.
    const speeds = weights?.plantSpeed !== undefined ? SCHEDULE_SPEEDS_FACE : SCHEDULE_SPEEDS;
    const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
    const v0 = Math.min(speeds[speeds.length - 2], Math.floor(v * 2) / 2);
    const fv = (v - v0) / 0.5;
    // Step 3.5b (`?stanceDeep`): the schedule's depths reach the tuck's 0.45 m knot. The walk over the knots gives
    // the same pair the three-knot list always computed (d <= 0.195 takes [0, 0.195] and anything deeper
    // [0.195, 0.3]), so the only ticks the fourth knot moves are the ones that were being clamped onto 0.30 m.
    // Step 3.5c (ruling D): the fourth knot SHIPS, so `undefined` weights and weights without the field both take it
    // and only an explicit `false` takes the three-knot list.
    const knots = (weights?.stanceDeep ?? true) ? SCHEDULE_DEPTHS_DEEP : SCHEDULE_DEPTHS;
    const deepest = knots.length - 1;
    const dp = Math.max(0, Math.min(knots[deepest], depth));
    let kd = 0;
    while (kd < deepest - 1 && dp > knots[kd + 1]) kd += 1;
    const i0 = knots[kd];
    const i1 = knots[kd + 1];
    const fd = (dp - i0) / (i1 - i0);
    const rails = SCHEDULE_RAILS;
    // Step 3.5w: the rail range is the water's table's at the speed it is read at.
    const a = Math.max(0, Math.min(railLimit(tableSpeedFor(v, weights)), Math.abs(rail)));
    let k = 0;
    while (k < rails.length - 2 && a > rails[k + 1]) k += 1;
    const fr = Math.max(0, Math.min(1, (a - rails[k]) / (rails[k + 1] - rails[k])));
    const r0 = rails[k];
    const r1 = rails[k + 1];
    const ds = [
      scheduledDesign(v0, i0, r0, weights), scheduledDesign(v0 + 0.5, i0, r0, weights), scheduledDesign(v0, i1, r0, weights), scheduledDesign(v0 + 0.5, i1, r0, weights),
      scheduledDesign(v0, i0, r1, weights), scheduledDesign(v0 + 0.5, i0, r1, weights), scheduledDesign(v0, i1, r1, weights), scheduledDesign(v0 + 0.5, i1, r1, weights),
    ];
    const ws = [(1 - fv) * (1 - fd) * (1 - fr), fv * (1 - fd) * (1 - fr), (1 - fv) * fd * (1 - fr), fv * fd * (1 - fr),
      (1 - fv) * (1 - fd) * fr, fv * (1 - fd) * fr, (1 - fv) * fd * fr, fv * fd * fr];
    const first = ds[0];
    let out = slot === 'plan' ? this.planBlended : slot === 'tall' ? this.tallBlended : slot === 'free' ? this.freeBlended : turning ? this.turnBlended : this.blendedDesign;
    if (!out) {
      const copy = (m: Mat) => m.map((row) => row.slice());
      out = {
        ...first, phi: copy(first.phi), gamma: copy(first.gamma), k: copy(first.k), phiE: copy(first.phiE),
        gammaE: copy(first.gammaE), l: copy(first.l), phiN: copy(first.phiN), pred: first.pred.map(copy),
        // Step 3.3p: the tilt's own column and its delay line, blended as every other matrix is.
        ...(first.gammaD && first.predD ? { gammaD: copy(first.gammaD), predD: first.predD.map(copy) } : {}),
        // Step 3.5r: the face's column, its estimate's copy, its sum over the delay and the trim, likewise.
        ...(first.gammaF && first.gammaFE && first.predF && first.trimX && first.trimU
          ? { gammaF: copy(first.gammaF), gammaFE: copy(first.gammaFE), predF: copy(first.predF), trimX: copy(first.trimX), trimU: copy(first.trimU) } : {}),
        // Step 3.6j: the continuous plant, only in the free slot's designs.
        ...(slot === 'free' && first.a && first.b ? { a: copy(first.a), b: copy(first.b) } : {}),
      };
      if (slot === 'plan') this.planBlended = out;
      else if (slot === 'tall') this.tallBlended = out;
      else if (slot === 'free') this.freeBlended = out;
      else if (turning) this.turnBlended = out;
      else this.blendedDesign = out;
    }
    const mix = (target: Mat, get: (d: Design) => Mat) => {
      const ms = ds.map(get);
      for (let i = 0; i < target.length; i += 1) {
        const row = target[i];
        for (let j = 0; j < row.length; j += 1) { let v2 = 0; for (let q = 0; q < ms.length; q += 1) v2 += ws[q] * ms[q][i][j]; row[j] = v2; }
      }
    };
    mix(out.phi, (d) => d.phi); mix(out.gamma, (d) => d.gamma); mix(out.k, (d) => d.k);
    mix(out.phiE, (d) => d.phiE); mix(out.gammaE, (d) => d.gammaE); mix(out.l, (d) => d.l); mix(out.phiN, (d) => d.phiN);
    for (let j = 0; j < out.pred.length; j += 1) mix(out.pred[j], (d) => d.pred[j]);
    if (out.gammaD && out.predD) {
      mix(out.gammaD, (d) => d.gammaD!);
      for (let j = 0; j < out.predD.length; j += 1) mix(out.predD[j], (d) => d.predD![j]);
    }
    if (out.gammaF && out.gammaFE && out.predF && out.trimX && out.trimU) {
      mix(out.gammaF, (d) => d.gammaF!); mix(out.gammaFE, (d) => d.gammaFE!); mix(out.predF, (d) => d.predF!);
      mix(out.trimX, (d) => d.trimX!); mix(out.trimU, (d) => d.trimU!);
    }
    if (slot === 'free' && out.a && out.b) { mix(out.a, (d) => d.a!); mix(out.b, (d) => d.b!); }
    return out;
  }

  /**
   * One tick: `sense` now (this file's order and signs), the board's speed through the water, m/s, the leg's depth, m,
   * and the bank and twist asked for (rad, this file's signs). Returns the commands to hold until the next tick
   * [the ankle's rest, rad; the twist's torque, N·m], clamped to `limits`.
   */
  tick(sense: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: ControlLimits, rail = 0, tilt = 0, face = 0, hold?: HoldInput, entryOn = false, turn?: TurnFirstInput, stickHeld = true): readonly number[] {
    // Step 3.6j (`TurnFirst`, opt-in): the felt lean rides the senses' line, read as old as every other sense; while the
    // switch acts, the free designs, and under `'on'` the bank is the felt lean plus the bank asked and the schedule's rail
    // that bank plus the tilt. Unset, `free` is false and `bankIn` and `railIn` are the caller's own, bit for bit.
    let free = false;
    let bankIn = bankAsked;
    let railIn = rail;
    if (this.turnFirst !== undefined && turn) {
      const lag = WOBBLE.designDelay < 0 ? Math.round(PREDICT_DELAY / CONTROL_STEP) : Math.round(WOBBLE.designDelay);
      this.felts.push(turn.felt);
      if (this.felts.length > lag + 1) this.felts.shift();
      this.feltSensed = this.felts.length > lag ? this.felts[this.felts.length - 1 - lag] : 0;
      free = turn.active;
      if (free && this.turnFirst === 'on') {
        bankIn = this.feltSensed + bankAsked;
        railIn = Math.min(turn.railCap, Math.abs(bankIn + turn.tilt));
      }
      this.freeOn = free;
    }
    // Step 3.6u (`CalmTurn`, opt-in): its parts act only while the entry mark is on; otherwise both are false, bit for bit.
    const calmDeep = this.calm?.deep !== undefined && entryOn;
    // Step 3.6w (`CalmTurn.slipEnd: 'release'`): the share only while the stick is held (`stickHeld`, read only then).
    const calmSlip = this.calm?.slipShare !== undefined && entryOn && (this.calm.slipEnd !== 'release' || stickHeld);
    const d = free ? this.blend(speed, depth, railIn, false, 'free') : calmDeep ? this.blend(speed, depth, rail, false, 'deep') : this.blend(speed, depth, rail);
    // The plant's own size: ten, or fourteen with the board's heave and pitch carried (step 3.2p).
    const n = d.phi.length;
    const p = d.c.length;
    const N = d.steps;
    const ne = d.phiE.length;
    if (this.estimate.length !== ne) this.estimate = new Array<number>(ne).fill(0);
    this.senses.push(sense.slice());
    // Step 3.6c's diagnostic knob (`wobbleKnobs.ts`, `senseShift`; 0 by default, read by no address): the filter reads
    // the sense `N + shift` ticks old, so the line keeps that many more. At 0 the shipped line, bit for bit.
    const shift = WOBBLE.senseShift;
    const age = N + shift;
    if (this.senses.length > Math.max(N, age) + 1) this.senses.shift();
    // Step 3.5r (`faceTrim`): the face's tilt rides the senses' own line, so the model knows it as it was `N` ticks
    // ago (`sensedFace`, held over the delay) and the filter's one-step model is driven by the one before that
    // (`stepFace`). Nothing is kept, and both are 0, unless the design carries the face.
    const faced = d.gammaF !== undefined;
    if (faced) {
      this.faces.push(face);
      if (this.faces.length > N + 2) this.faces.shift();
    }
    const sensedFace = faced && this.faces.length > N ? this.faces[this.faces.length - 1 - N] : 0;
    const stepFace = faced && this.faces.length > N + 1 ? this.faces[this.faces.length - 2 - N] : 0;
    this.faceSensed = sensedFace;
    const e = this.estimate;
    if (this.senses.length > age) {
      const yk = this.senses[this.senses.length - 1 - age];
      const old = this.commands.length > N ? this.commands[this.commands.length - 1 - N] : [0, 0];
      const pred = new Array<number>(ne);
      for (let i = 0; i < ne; i += 1) {
        let s = d.gammaE[i][0] * old[0] + d.gammaE[i][1] * old[1];
        if (d.gammaFE) s += d.gammaFE[i][0] * stepFace;
        const row = d.phiE[i];
        for (let j = 0; j < ne; j += 1) s += row[j] * e[j];
        pred[i] = s;
      }
      const innov = new Array<number>(p);
      for (let i = 0; i < p; i += 1) {
        let s = yk[i];
        const row = d.cE[i];
        for (let j = 0; j < ne; j += 1) s -= row[j] * pred[j];
        innov[i] = s;
      }
      for (let i = 0; i < ne; i += 1) {
        let s = pred[i];
        const row = d.l[i];
        for (let j = 0; j < p; j += 1) s += row[j] * innov[j];
        e[i] = s;
      }
    }
    const b0 = d.bias ? e[n] : 0;
    const b1 = d.bias ? e[n + 1] : 0;
    const xh = this.predicted;
    for (let i = 0; i < n; i += 1) {
      let s = 0;
      const row = d.phiN[i];
      for (let j = 0; j < n; j += 1) s += row[j] * e[j];
      xh[i] = s;
    }
    for (let jj = 0; jj < N; jj += 1) {
      const back = N - jj;
      const uc = this.commands.length >= back ? this.commands[this.commands.length - back] : [0, 0];
      const p = d.pred[jj];
      for (let i = 0; i < n; i += 1) xh[i] += p[i][0] * (uc[0] + b0) + p[i][1] * (uc[1] + b1);
    }
    // Step 3.3p (`DesignWeights.waterHeel`): the face's own tilt is a measured input, so it propagates over the
    // sensing delay exactly as the commands already sent do. Held at the tilt now over the whole delay — the water's
    // slope under the board turns far slower than the board's own modes (3.2p measured the board's at 1.0–1.4 Hz) —
    // and absent entirely with the flag off, where `predD` is undefined and these lines do not run.
    // Step 3.4e: `'ref'` is the 2×2's fourth cell — the reference moved and the prediction left alone — so the
    // propagation is gated on the value and not on `predD`'s presence. `'both'` and `'predict'` are the lines 3.3p
    // shipped, unchanged, and with the flag off `predD` is undefined and the condition is the same `if (d.predD)`.
    if (d.predD && this.weights?.waterHeel !== 'ref') for (let jj = 0; jj < N; jj += 1) for (let i = 0; i < n; i += 1) xh[i] += d.predD[jj][i][0] * tilt;
    // Step 3.5r: the face over the delay, held at its sensed value (the brain knows it only as of the senses' time).
    if (d.predF) for (let i = 0; i < n; i += 1) xh[i] += d.predF[i][0] * sensedFace;
    // The felt lean (`feltLean`): the forecast the command reads below, with the miss that arrived on this tick added. Off,
    // `x` is the forecast itself.
    const x = this.feltLean === undefined ? xh : this.feltForecast(this.feltLean, xh, n, N, age);
    // Step 3.5s (`holdLine: 'ref'`): the line held. The heading rides the senses' line, so the brain knows it as it
    // was N ticks ago, brought forward over the delay by the mean of the estimate's yaw rate then and the prediction's
    // now; the turn rate back to the line, within ±HOLD_LINE_RATE, is asked as the bank of its coordinated turn within
    // the lean cap. Only while a line is latched now and was N ticks ago; otherwise nothing is added and the bank asked
    // is the caller's own, bit for bit.
    let holdBank = 0;
    this.holdHeading = Number.NaN;
    if (this.weights?.holdLine === 'ref') {
      const now = hold && Number.isFinite(hold.heading) ? hold.heading : Number.NaN;
      this.headings.push(now);
      if (this.headings.length > N + 1) this.headings.shift();
      const sensed = this.headings.length > N ? this.headings[this.headings.length - 1 - N] : Number.NaN;
      if (hold && Number.isFinite(now) && Number.isFinite(sensed)) {
        const heading = sensed + (N * CONTROL_STEP * ((e[4] ?? 0) + xh[4])) / 2;
        const rate = Math.max(-HOLD_LINE_RATE, Math.min(HOLD_LINE_RATE, -heading / HOLD_LINE_TIME));
        const cap = Math.max(0, hold.cap);
        // `|| 0`: a zero cap gives −0 here, and the probes and the bit-for-bit check read a plain 0.
        holdBank = Math.max(-cap, Math.min(cap, Math.atan((Math.max(0, speed) * rate) / 9.81))) || 0;
        this.holdHeading = heading;
      }
    }
    this.holdBank = holdBank;
    const bank = holdBank === 0 ? bankIn : bankIn + holdBank;
    // `'predict'` leaves the reference the flat-water one that ships; `'both'` and `'ref'` solve the steady turn on
    // this face.
    const refHeel = this.weights?.waterHeel === 'both' || this.weights?.waterHeel === 'ref';
    const drive = d.gammaD && refHeel ? d.gammaD.map((row) => row[0] * tilt) : undefined;
    // Step 3.6j: the free reference (`freeReference`) in place of the steady turn while the switch acts.
    let ref = free ? this.freeReference(d, bank, this.turnFirst === 'on' ? turn!.tilt : undefined, twistAsked, xh) : steadyTurn(d.phi, d.gamma, bank, twistAsked, drive);
    const tanTurn = !free && this.turn === 'tan' && Math.abs(bank) > 1e-6;
    // Step 3.6s (`SlipAim` `'game'`, `'both'`): the same steady turn with its yaw rate held and its slip at the game's share.
    if (!free && this.slipGame && !tanTurn) ref = steadyTurnHeld(d.phi, d.gamma, bank, twistAsked, [[4, ref.x[4]], [5, SLIP_AIM_GAME_SHARE * ref.x[5]]], drive);
    this.slipOn = false;
    if (tanTurn) {
      // The turn that balances the lean asked (the linear model's bank is the lean's tangent in the body's balance), its
      // angles (the board's roll, the bank, the ankle's rest) brought back to the lean asked.
      const t0 = steadyTurn(d.phi, d.gamma, Math.tan(bank), twistAsked, drive);
      // Step 3.6u (`CalmTurn.slipShare`): under the mark, the same held solve at the share `slipShare`.
      const t = this.slipGame ? steadyTurnHeld(d.phi, d.gamma, Math.tan(bank), twistAsked, [[4, t0.x[4]], [5, SLIP_AIM_GAME_SHARE * t0.x[5]]], drive)
        : calmSlip ? steadyTurnHeld(d.phi, d.gamma, Math.tan(bank), twistAsked, [[4, t0.x[4]], [5, this.calm!.slipShare! * t0.x[5]]], drive) : t0;
      this.slipOn = !this.slipGame && calmSlip;
      const f = bank / Math.tan(bank);
      ref = { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
    }
    // Step 3.5r (`faceTrim: 'on'`): the steady turn for the lean asked, moved to the face's neutral trim by the sensed
    // tilt (the bank target stays the lean asked; `trimX` and `trimU` are zero for `'model'`).
    if (!free && d.trimX && d.trimU && sensedFace !== 0) {
      for (let i = 0; i < n; i += 1) ref.x[i] += d.trimX[i][0] * sensedFace;
      ref.u[0] += d.trimU[0][0] * sensedFace;
      ref.u[1] += d.trimU[1][0] * sensedFace;
    }
    // Step 3.6i (`EntryTuning`, opt-in): the aim matched to the board and the planned lean, while the entry mark is on.
    if (this.entry && !free) ref = this.entryReference(ref, d, speed, depth, rail, bank, twistAsked, drive, tilt, sensedFace, limits, entryOn);
    for (let i = 0; i < n; i += 1) this.reference.x[i] = ref.x[i];
    this.reference.u[0] = ref.u[0]; this.reference.u[1] = ref.u[1];
    const u = [0, 0];
    // Step 3.6b (`turnGains`): while a lean is asked, the turn weights' gains on the same estimate and reference.
    const gains = !free && this.turnWeights !== undefined && bank !== 0 ? this.blend(speed, depth, rail, true).k : d.k;
    // Step 3.6h (`CommandTuning`, opt-in): the feedback scaled and filtered in proportion to the depth. Off, the loop below.
    // Step 3.6i (N2, `scope: 'stance'`): with the entry mark off, the loop below as it ships, and the notch's history cleared.
    const scoped = this.tuning?.scope === 'stance' && !entryOn;
    if (scoped) for (const z of this.notchState) z.fill(0);
    if (this.tuning && !scoped) {
      this.tunedCommand(u, ref, b0, b1, gains, x, n, depth);
    } else for (let q = 0; q < N_COMMAND; q += 1) {
      let s = ref.u[q] - (q === 0 ? b0 : b1);
      const row = gains[q];
      // Step 3.6c's diagnostic knobs (`wobbleKnobs.ts`, `ankleGain`, `twistGain`; 1 by default, read by no address).
      const g = q === 0 ? WOBBLE.ankleGain : WOBBLE.twistGain;
      if (g === 1) for (let j = 0; j < n; j += 1) s -= row[j] * (x[j] - ref.x[j]);
      else {
        let fb = 0;
        for (let j = 0; j < n; j += 1) fb += row[j] * (x[j] - ref.x[j]);
        s -= g * fb;
      }
      u[q] = s;
    }
    // Step 3.6x (`plannedTurn.ts`, a probe's only): the planned part of each command, added before the clamps below, which
    // bind the total as they bind today's command; the filter and the predictor are fed the command sent, as always. Zero
    // unless a probe's plan runs, and then nothing is added, bit for bit.
    if (this.planned[0] !== 0) u[0] += this.planned[0];
    if (this.planned[1] !== 0) u[1] += this.planned[1];
    // Step 3.8p (`boardFirst`): inside its window, the command held in place of the loop's, before the clamps. NaN
    // otherwise, and then nothing is read here, bit for bit.
    if (!Number.isNaN(this.held[0])) u[0] = this.held[0];
    if (!Number.isNaN(this.held[1])) u[1] = this.held[1];
    this.raw[0] = u[0]; this.raw[1] = u[1];
    const [least, most] = typeof limits.ankle === 'number' ? [-limits.ankle, limits.ankle] : limits.ankle;
    u[0] = Math.max(least, Math.min(most, u[0]));
    u[1] = Math.max(-limits.twist, Math.min(limits.twist, u[1]));
    // Step 3.8g (`keepDesign`, off by default): a copy of this tick's model, gains and clamps, for `ahead`. Reads only.
    if (this.keepDesign) this.kept = { phi: d.phi.map((r) => r.slice()), gamma: d.gamma.map((r) => r.slice()), k: gains.map((r) => r.slice()), least, most, twist: limits.twist };
    this.commands.push(u);
    if (this.commands.length > N + 1) this.commands.shift();
    this.sent[0] = u[0]; this.sent[1] = u[1];
    this.bias[0] = b0; this.bias[1] = b1;
    this.ticks += 1;
    return this.sent;
  }

  /**
   * The felt lean (`FeltLean`): the forecast `xh` of this tick, with the miss of the moment whose sense arrived on it added
   * to the four states the body feels. That moment's sense is the one the filter has just read (`age` ticks old, the
   * senses' line), and its forecast the one made `N` ticks ago. Keeps this tick's forecast as it was before the correction.
   * Returns `xh` itself where the weight is nothing, and until the first forecast is `N` ticks old.
   */
  private feltForecast(form: FeltLean, xh: readonly number[], n: number, N: number, age: number): readonly number[] {
    const miss = this.feltMiss;
    const line = this.forecasts;
    let w = 0;
    if (N > 0 && line.length >= N && this.senses.length > age) {
      const y = this.senses[this.senses.length - 1 - age];
      const f = line[line.length - N];
      // The deck's roll and its rate reach the body through the ankle: the lean less the ankle's angle, and their rates.
      miss[0] = y[0] - y[5] - f[0];
      miss[1] = y[1] - y[6] - f[1];
      miss[2] = y[0] - f[2];
      miss[3] = y[1] - f[3];
      w = feltLeanWeight(form, xh[FELT_LEAN[form].by]);
      // A diagnostic knob (`wobbleKnobs.ts`, `feltWeight`; 1 by default, read by no address).
      if (WOBBLE.feltWeight !== 1) w *= WOBBLE.feltWeight;
    } else miss.fill(0);
    line.push([xh[0], xh[1], xh[2], xh[3]]);
    if (line.length > N) line.shift();
    this.feltWeight = w;
    if (w === 0) return xh;
    const x = this.feltState;
    for (let i = 0; i < n; i += 1) x[i] = xh[i];
    for (let i = 0; i < 4; i += 1) x[i] += w * miss[i];
    return x;
  }

  /**
   * **Step 3.8d: the moment tall's steady turn holds, over the one this stance's holds, for the same lean asked**
   * (`AttachedRiderOptions.leanMetres: 'moment'`; `docs/research/stability/lean-metres/README.md`). Read-only: called only
   * by that switch, it blends the depth-0 design (the `'tall'` scratch, which only `EntryTuning.aim` also uses) and this
   * depth's (the main scratch, which `tick` refills before it reads it), and changes nothing `tick` reads.
   *
   * The steady turn is linear in the lean (`tick`'s 'tan' space scales its angles by bank / tan(bank) alike), so per unit of
   * lean the ankle's torque it holds is k (θ − φ − δ) = k (1 − x₀ − x₈), k the ankle's stiffness. The rider's moment on
   * the board is that torque (3.8c §1.3: M = the load × the centre of mass's offset inside the felt vertical), so the
   * ratio is the lean, in this stance, that puts tall's moment on the board: about 1.12 in Compress and 1.26 in the tuck
   * at 9.5 m/s. The same ankle k at every depth (the shipped body), so k cancels.
   */
  momentRatio(speed: number, depth: number, rail: number): number {
    const tall = this.blend(speed, 0, rail, false, 'tall');
    const t = steadyTurn(tall.phi, tall.gamma, 1, 0);
    const own = this.blend(speed, depth, rail);
    const o = steadyTurn(own.phi, own.gamma, 1, 0);
    const lt = 1 - t.x[0] - t.x[8];
    const lo = 1 - o.x[0] - o.x[8];
    return lo > 1e-6 && lt > 0 ? lt / lo : 1;
  }

  /**
   * **Step 3.8g: the balance's own loop run forward** (`AttachedRiderOptions.rollEdge: 'ahead'`;
   * `docs/research/stability/edge-ahead/README.md`). Read-only: it changes nothing `tick` reads. From `predicted` (the state
   * the last tick predicted for its own time), with the model, the gains and the clamps that tick used (`keepDesign`), the
   * command that tick sent first (it is already on its way), then the balance's own law each tick after: the reference the
   * steady turn for `bankAsked` and `twistAsked` held (this file's signs; the 'tan' space as `tick`'s default path), the
   * command u = ref.u − b̂ − K (x − ref.x) within the same clamps, and x ← Φ x + Γ (u + b̂), b̂ the bias that tick used.
   * `at` lists the ticks ahead (ascending, ≥ 0); `out[i]` receives the state `at[i]` ticks after `predicted` (at 0, a copy
   * of `predicted` itself). Returns false, every `out[i]` a copy of `predicted`, until a tick has kept its design.
   * The reference here is `tick`'s plain steady turn: none of the opt-in references (`turnFirst`, `slipAim`, `CalmTurn`,
   * `EntryTuning`, `holdLine`, `waterHeel`, `faceTrim`) and no `CommandTuning` are carried, so it is the loop as his
   * address runs it.
   */
  ahead(bankAsked: number, twistAsked: number, at: readonly number[], out: number[][]): boolean {
    const kept = this.kept;
    const n = kept ? kept.phi.length : N_STATE;
    const x = this.predicted.slice(0, n);
    let i = 0;
    while (i < at.length && (!kept || at[i] <= 0)) { out[i] = x.slice(); i += 1; }
    if (!kept) return false;
    const { phi, gamma, k } = kept;
    const b = [this.bias[0], this.bias[1]];
    let ref: { x: number[]; u: number[] };
    if (this.turn === 'tan' && Math.abs(bankAsked) > 1e-6) {
      const t = steadyTurn(phi, gamma, Math.tan(bankAsked), twistAsked);
      const f = bankAsked / Math.tan(bankAsked);
      ref = { x: t.x.map((v, j) => (j === 0 || j === 2 || j === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
    } else ref = steadyTurn(phi, gamma, bankAsked, twistAsked);
    const u = [0, 0];
    const next = new Array<number>(n).fill(0);
    for (let s = 1; i < at.length; s += 1) {
      if (s === 1) { u[0] = this.sent[0]; u[1] = this.sent[1]; } else {
        for (let q = 0; q < N_COMMAND; q += 1) {
          let c = ref.u[q] - b[q];
          for (let j = 0; j < n; j += 1) c -= k[q][j] * (x[j] - ref.x[j]);
          u[q] = c;
        }
        u[0] = Math.max(kept.least, Math.min(kept.most, u[0]));
        u[1] = Math.max(-kept.twist, Math.min(kept.twist, u[1]));
      }
      for (let r = 0; r < n; r += 1) {
        let c = gamma[r][0] * (u[0] + b[0]) + gamma[r][1] * (u[1] + b[1]);
        for (let j = 0; j < n; j += 1) c += phi[r][j] * x[j];
        next[r] = c;
      }
      for (let r = 0; r < n; r += 1) x[r] = next[r];
      while (i < at.length && at[i] === s) { out[i] = x.slice(); i += 1; }
    }
    return true;
  }

  /**
   * **Step 3.6j: the free reference** (`TurnFirst`; README §0.2). The state the balance holds, with the board's yaw rate and
   * slip the prediction's own (x̂₄, x̂₅; free, so the feedback's yaw-rate and slip columns act on nothing), the upper body
   * turning with the board (ω_u = x̂₄: the twist rate nothing), the roll's and the bank's rates nothing, the twist the twist
   * asked, the lags at the commands; and the commands (the feed-forward) that hold it at that turn: on the continuous plant
   * (`Design.a`; the commands enter the three rows through the lags only), the rows of the board's roll acceleration (1),
   * the body's bank acceleration (3) and the upper body's yaw acceleration (7) at that state are nothing.
   * - `tilt` undefined (`'aim'`): the bank is `bank`, and the board's roll φ and both commands solve the three rows exactly.
   * - `tilt` given (`'on'`): the board's roll is `bank + tilt` as well, one command too few: the upper body's row is held
   *   exactly and the ankle's command is the least squares of the roll's and the bank's rows, each weighted by the
   *   design's own cost on its rate, 1 / stateScale[i]² (i = 1, 3).
   * In the 'tan' space as `tick`'s steady turn: solved with the bank at tan(bank) and the board's roll scaled alike, then
   * the roll, the bank, the ankle's lag and its command brought back by bank / tan(bank). So with the board turning and
   * slipping exactly as the shipped steady turn says, `'aim'`'s reference IS the shipped steady turn.
   */
  private freeReference(d: Design, bank: number, tilt: number | undefined, twist: number, xh: readonly number[]): { x: number[]; u: number[] } {
    const n = d.phi.length;
    const a = d.a!;
    const f = this.turn === 'tan' && Math.abs(bank) > 1e-6 ? bank / Math.tan(bank) : 1;
    const x = new Array<number>(n).fill(0);
    x[2] = bank / f;
    x[4] = xh[4];
    x[5] = xh[5];
    x[6] = twist;
    x[7] = xh[4];
    if (tilt !== undefined) x[0] = (bank + tilt) / f;
    const rows = [1, 3, 7];
    const known = rows.map((i) => { let s = 0; for (let j = 0; j < n; j += 1) s += a[i][j] * x[j]; return s; });
    let roll = x[0];
    let u0 = 0;
    let u1 = 0;
    if (tilt === undefined) {
      const z = solveSmall(rows.map((i) => [a[i][0], a[i][8], a[i][9]]), known.map((v) => -v));
      roll = z[0]; u0 = z[1]; u1 = z[2];
    } else {
      // The upper body's row held exactly (u1 = −(known₇ + a₇₈ u0) / a₇₉), and the ankle's command the least squares of
      // the roll's and the bank's rows, each weighted by the design's own cost on its rate, 1 / stateScale[i]² (i = 1, 3).
      const s = this.freeWeights!.stateScale;
      const q = [1 / (s[1] * s[1]), 1 / (s[3] * s[3])];
      const t9 = a[7][9];
      const g0 = Math.abs(t9) > 1e-12 ? -a[7][8] / t9 : 0;
      const g1 = Math.abs(t9) > 1e-12 ? -known[2] / t9 : 0;
      let num = 0;
      let den = 0;
      [1, 3].forEach((i, k) => {
        const c = a[i][8] + a[i][9] * g0;
        const r0 = known[k] + a[i][9] * g1;
        num -= q[k] * c * r0;
        den += q[k] * c * c;
      });
      u0 = den > 0 ? num / den : 0;
      u1 = g1 + g0 * u0;
    }
    x[0] = roll * f;
    x[2] = bank;
    x[8] = u0 * f;
    x[9] = u1;
    return { x, u: [u0 * f, u1] };
  }

  /**
   * Step 3.6i: the reference with the entry tuning (`EntryTuning`). `ref` is the steady turn `tick` built (the lean asked,
   * the 'tan' correction, the face's trim); with the mark off it is returned as it is and any plan ends.
   */
  private entryReference(ref: { x: number[]; u: number[] }, d: Design, speed: number, depth: number, rail: number, bank: number, twistAsked: number,
    drive: number[] | undefined, tilt: number, sensedFace: number, limits: ControlLimits, entryOn: boolean): { x: number[]; u: number[] } {
    const e = this.entry!;
    const n = d.phi.length;
    if (!entryOn) { this.plan.on = false; return ref; }
    let aimed = ref;
    if (e.aim && Math.abs(bank) > 1e-6) {
      // E1: the board's roll for this lean as the depth-0 design's steady turn holds it at this speed and rail (in the
      // tan space, as `tick` solves), the rest re-solved on this design with the roll and the bank held.
      const tall = this.blend(speed, 0, rail, false, 'tall');
      const lean = this.turn === 'tan' ? Math.tan(bank) : bank;
      const tallDrive = tall.gammaD && drive ? tall.gammaD.map((row) => row[0] * tilt) : undefined;
      const a = steadyTurn(tall.phi, tall.gamma, lean, twistAsked, tallDrive);
      const f = this.turn === 'tan' ? bank / Math.tan(bank) : 1;
      aimed = { x: a.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [a.u[0] * f, a.u[1]] };
      // The face's trim, as `tick` adds it to the shipped steady turn.
      if (d.trimX && d.trimU && sensedFace !== 0) {
        for (let i = 0; i < n; i += 1) aimed.x[i] += d.trimX[i][0] * sensedFace;
        aimed.u[0] += d.trimU[0][0] * sensedFace;
        aimed.u[1] += d.trimU[1][0] * sensedFace;
      }
    }
    if (this.planWeights === undefined) return aimed;
    const p = this.plan;
    if (!p.on) {
      if (Math.abs(bank) <= 1e-6) return aimed;
      // The plan starts from the reference of the tick before (the steady turn the loop was holding).
      p.on = true;
      for (let i = 0; i < n; i += 1) p.x[i] = this.reference.x[i];
    }
    const kp = this.blend(speed, depth, rail, false, 'plan').k;
    const [least, most] = typeof limits.ankle === 'number' ? [-limits.ankle, limits.ankle] : limits.ankle;
    const v = [0, 0];
    for (let q = 0; q < N_COMMAND; q += 1) {
      let s = aimed.u[q];
      for (let j = 0; j < n; j += 1) s -= kp[q][j] * (p.x[j] - aimed.x[j]);
      v[q] = q === 0 ? Math.max(least, Math.min(most, s)) : Math.max(-limits.twist, Math.min(limits.twist, s));
    }
    const out = { x: p.x.slice(0, n), u: v };
    // The plan's next state on the design's own model.
    const next = new Array<number>(n);
    let settled = Math.abs(bank) <= 1e-6;
    for (let i = 0; i < n; i += 1) {
      let s = d.gamma[i][0] * v[0] + d.gamma[i][1] * v[1];
      for (let j = 0; j < n; j += 1) s += d.phi[i][j] * p.x[j];
      next[i] = s;
      if (Math.abs(p.x[i] - aimed.x[i]) > PLAN_SETTLED) settled = false;
    }
    for (let i = 0; i < n; i += 1) p.x[i] = next[i];
    p.u[0] = v[0]; p.u[1] = v[1];
    if (settled) { p.on = false; return aimed; }
    return out;
  }

  /**
   * Step 3.6h: the command with the tuning (`CommandTuning`): u = ref.u − bias − N_w(g_w · K (x̂ − x_ref)), row by row,
   * g_w = 1 + (s − 1) w the scale and N_w the notch (the ankle row only) blended by w = min(1, depth / DRIFT_FULL_DEPTH).
   */
  private tunedCommand(u: number[], ref: { x: number[]; u: number[] }, b0: number, b1: number, gains: Mat, xh: readonly number[], n: number, depth: number): void {
    const t = this.tuning!;
    const w = Math.max(0, Math.min(1, depth / DRIFT_FULL_DEPTH));
    const q0 = t.notchQ !== undefined && t.notchQ > 0 ? t.notchQ : 0;
    let b = [1, 0, 0], a = [0, 0];
    if (q0 > 0) {
      // The RBJ notch at the swing's frequency, normalised by a0: unit gain at 0 Hz and at Nyquist, zero at f0.
      const w0 = 2 * Math.PI * wobbleHz(depth) * CONTROL_STEP;
      const cw = Math.cos(w0);
      const alpha = Math.sin(w0) / (2 * q0);
      const a0 = 1 + alpha;
      b = [1 / a0, (-2 * cw) / a0, 1 / a0];
      a = [(-2 * cw) / a0, (1 - alpha) / a0];
    }
    for (let q = 0; q < N_COMMAND; q += 1) {
      const row = gains[q];
      let fb = 0;
      for (let j = 0; j < n; j += 1) fb += row[j] * (xh[j] - ref.x[j]);
      const scale = q === 0 ? (t.ankle ?? 1) : (t.twist ?? 1);
      fb *= 1 + (scale - 1) * w;
      if (q0 > 0 && q === 0 && t.scope === 'state') {
        // Step 3.6i (N1): the notch on `K x̂` alone; `K x_ref` direct. fb = s·(K x̂) − s·(K x_ref), the first part filtered.
        let fr = 0;
        for (let j = 0; j < n; j += 1) fr += row[j] * ref.x[j];
        fr *= 1 + (scale - 1) * w;
        const fx = fb + fr;
        const z = this.notchState[q];
        const y = b[0] * fx + b[1] * z[0] + b[2] * z[1] - a[0] * z[2] - a[1] * z[3];
        z[1] = z[0]; z[0] = fx; z[3] = z[2]; z[2] = y;
        fb = fx + w * (y - fx) - fr;
      } else if (q0 > 0 && q === 0) {
        const z = this.notchState[q];
        const y = b[0] * fb + b[1] * z[0] + b[2] * z[1] - a[0] * z[2] - a[1] * z[3];
        z[1] = z[0]; z[0] = fb; z[3] = z[2]; z[2] = y;
        fb += w * (y - fb);
      }
      u[q] = ref.u[q] - (q === 0 ? b0 : b1) - fb;
    }
  }
}
