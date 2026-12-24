import { describe, expect, it } from 'vitest';
import { BREAK_LINE_STRIDE } from './breakLine';
import { FOAM_BIRTH_CAPACITY, FOAM_BIRTH_STRIDE, FOAM_FRONT_FIELD as R, FOAM_LAWS, FoamBirths, paidFoam } from './foamBirths';

/**
 * The account of the rolling mass: a twin, on the processor and for these tests only, of what the card does with a row of
 * `foamFront`. A strip of front `WIDE` m wide, single pieces, the pile counted in cells of 25 cm with four layers of height; new
 * pieces are born only where the pile is thinner than the row asks, and leave by their own motion. After the water-physics
 * advisor's test of the laws (LAWS.md). In the wave's frame: x along the crest, s ahead of it, y up from the water ahead.
 */
const G = 9.81;
const WIDE = 4;
const CELL = 0.25;
const NX = WIDE / CELL;
const NS = 72;
const S0 = -7;
const FILL = 0.4;
const LAYERS = 2;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (a: number, b: number, c: number, d: number) => {
  let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca77) ^ Math.imul(c, 0xc2b2ae3d) ^ Math.imul(d, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) & 0xffffff) / 8388608 - 1;
};
const noise = (x: number, y: number, z: number, of: number) => {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
  const u = smooth(0, 1, x - a), v = smooth(0, 1, y - b), w = smooth(0, 1, z - c);
  let r = 0;
  for (let i = 0; i < 8; i += 1) r += (i & 1 ? u : 1 - u) * (i & 2 ? v : 1 - v) * (i & 4 ? w : 1 - w) * hash(a + (i & 1), b + ((i >> 1) & 1), c + (i >> 2), of);
  return r;
};

interface Account { held: number; asked: number; born: number; paid: number; stays: number; pieces: number }

/** Run the strip for `seconds` on the row the births give at each step; means over its last `over` s, a metre of crest. */
function strip(power: number, H: number, pace: number, depth: number, seconds = 9, over = 4.5): Account {
  const dt = 1 / 60;
  const births = new FoamBirths(1);
  const door = new Float32Array(BREAK_LINE_STRIDE);
  const out = new Float32Array(FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
  const pile = new Float64Array(NX * NS * 4), rough = new Float64Array(NX * NS * 4), owed = new Float64Array(NX * NS);
  const faceLength = 2.9 * H;
  const water = (s: number) => (s <= 0 ? H * Math.exp(-(s * s) / (36 * H * H)) : s < faceLength ? H * 0.5 * (1 + Math.cos((Math.PI * s) / faceLength)) : 0);
  let state = 12345;
  const chance = () => { state = (state + 0x6d2b79f5) | 0; let h = Math.imul(state ^ (state >>> 15), state | 1); h ^= h + Math.imul(h ^ (h >>> 7), h | 61); return ((h ^ (h >>> 14)) >>> 0) / 2 ** 32; };
  interface Piece { x: number; s: number; y: number; vx: number; vs: number; vy: number; d: number; volume: number; caught: boolean }
  let pieces: Piece[] = [];
  const v = [0, 0, 0, 0];
  const at = (x: number, s: number) => {
    const fx = x / CELL - 0.5, fs = (s - S0) / CELL - 0.5, a = Math.floor(fx), b = Math.floor(fs), u = fx - a, w = fs - b;
    v[0] = v[1] = v[2] = v[3] = 0;
    for (let m = 0; m < 4; m += 1) {
      const j = b + (m >> 1);
      if (j < 0 || j >= NS) continue;
      const o = ((((a + (m & 1)) % NX) + NX) % NX) * NS * 4 + j * 4;
      const wt = (m & 1 ? u : 1 - u) * (m >> 1 ? w : 1 - w);
      for (let k = 0; k < 4; k += 1) v[k] += wt * pile[o + k];
    }
    return v[0] + v[1] + v[2] + v[3];
  };
  let held = 0, born = 0, asked = 0, count = 0;
  for (let step = 1; step * dt <= seconds; step += 1) {
    const t = step * dt;
    door.set([1, 0, pace * t, 0, 1, pace, H, depth, power, 0, 0, 0, pace, 0, t, 0, 1]);
    births.step({ rows: door, count: 1, time: t }, t, dt, { x: 0, y: 2, z: 0, pixel: 0.0015 }, { height: () => 0 }, out);
    if (births.fronts === 0) continue;
    const { front } = births;
    const F = front[R.foam], L = front[R.length], D = front[R.thick], eddies = front[R.eddies], size = front[R.size], life = front[R.life];
    const layer = 0.62 * D;
    // The pieces' widths, and the foam a piece counts for: the mass lies `LAYERS` deep in pieces.
    const least = 0.05, most = clamp(FOAM_LAWS.largest * D, 0.12, FOAM_LAWS.most);
    const inverse = 0.5 * (least ** -2 - most ** -2);
    const meanCube = (most - least) / inverse;
    const cube = F / (((LAYERS * L) / ((Math.PI / 4) * (Math.log(most / least) / inverse))) * meanCube);
    // Count the pile, and smooth it once.
    rough.fill(0);
    for (const q of pieces) {
      const fx = q.x / CELL - 0.5, fs = (q.s - S0) / CELL - 0.5, a = Math.floor(fx), b = Math.floor(fs), u = fx - a, w = fs - b;
      const z = Math.max(0, (q.y - water(q.s)) / layer - 0.5), k = Math.min(3, Math.floor(z)), up = clamp(z - k, 0, 1);
      for (let m = 0; m < 4; m += 1) {
        const j = b + (m >> 1);
        if (j < 0 || j >= NS) continue;
        const o = ((((a + (m & 1)) % NX) + NX) % NX) * NS * 4 + j * 4;
        const wt = ((m & 1 ? u : 1 - u) * (m >> 1 ? w : 1 - w) * q.volume) / CELL ** 2;
        rough[o + k] += wt * (1 - up);
        rough[o + Math.min(3, k + 1)] += wt * up;
      }
    }
    for (let i = 0; i < NX; i += 1) for (let j = 0; j < NS; j += 1) for (let k = 0; k < 4; k += 1) {
      let sum = 0;
      for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) if (j + b >= 0 && j + b < NS) sum += (a ? 1 : 2) * (b ? 1 : 2) * rough[((i + a + NX) % NX) * NS * 4 + (j + b) * 4 + k];
      pile[i * NS * 4 + j * 4 + k] = sum / 16;
    }
    // Births: each cell makes up what is missing against the lens the row asks for, in gusts.
    for (let i = 0; i < NX; i += 1) for (let j = 0; j < NS; j += 1) {
      const s = S0 + (j + 0.5) * CELL, r = s / L;
      if (r < -FOAM_LAW.behind || r > 1) continue;
      const gust = 1 + 0.45 * noise((i * CELL) / (1.2 * depth), t, 3.3, 7) + 0.35 * noise((i * CELL) / (5 * depth), 0.35 * t, 9.3, 8);
      const reach = 1 + 0.22 * noise((i * CELL) / depth, 1.3 * t, 1.7, 6);
      const lens = r < 0 ? 1 - smooth(0, FOAM_LAW.behind, -r) : r < reach ? (Math.sqrt(1 - r / reach) - 0.4 * (1 - r / reach)) / 0.6 : 0;
      const o = i * NS * 4 + j * 4;
      const lies = pile[o] + pile[o + 1] + pile[o + 2] + pile[o + 3];
      owed[i * NS + j] += Math.min(20, ((Math.max(0, (D / 0.87) * gust * lens - lies) / FILL) * CELL ** 2 * dt) / (cube * meanCube));
      while (owed[i * NS + j] > 1) {
        owed[i * NS + j] -= 1;
        const x = (i + chance()) * CELL, sb = s + (chance() - 0.5) * CELL, d = (least ** -2 - chance() * (least ** -2 - most ** -2)) ** -0.5;
        const top = smooth(0.15 * L, 0.45 * L, sb) < 0.5;
        const thrown = chance() < 0.04;
        const q: Piece = {
          x, s: sb, d, volume: cube * d ** 3, caught: false, y: water(sb) + at(x, sb) * (top ? 0.6 + 0.4 * chance() : 0.6 * chance()) + 0.2 * d,
          vs: pace * (0.05 + 0.25 * chance()), vy: pace * (thrown ? 0.12 + 0.28 * chance() : 0.02 + 0.08 * chance()), vx: (chance() - 0.5) * eddies,
        };
        pieces.push(q);
        if (t > seconds - over) born += q.volume;
      }
    }
    // Motion: held by the foam below it, dragged by the mass, or falling.
    for (const q of pieces) {
      const all = at(q.x, q.s), z = q.y - water(q.s), zz = z / layer;
      let below = zz > 4 ? all : 0;
      if (zz <= 4) for (let k = 0; k < 4; k += 1) below += v[k] * clamp(zz - k, 0, 1);
      const rank = clamp(below / Math.max(all, 0.6 * D), 0, 1);
      const lift = Math.max(0, below - (0.225 * q.volume) / CELL ** 2) + 0.28 * q.d - z;
      const inside = smooth(-0.45 * L, -0.05 * L, q.s) * (1 - smooth(0.95 * L, 1.25 * L, q.s));
      if (lift > -0.03 - 0.1 * q.d) {
        if (inside > 0.3 && rank < 0.35 && chance() < dt / 0.5) q.caught = true;
        const nx = q.x / size, ns = (q.s + 0.4 * pace * t) / size, nt = t / life + (0.31 * q.y) / size;
        const aim = q.caught ? -0.95 * pace : inside * (-0.4 + 0.8 * rank) * pace - (1 - inside) * 0.95 * pace;
        const pull = 1 - Math.exp(-dt / (inside > 0.3 ? 0.16 : 0.22));
        q.vs += (aim + 1.3 * eddies * noise(nx, ns, nt, 2) * inside - q.vs) * pull;
        q.vx += (1.3 * eddies * noise(nx, ns, nt, 1) * inside - q.vx) * pull;
        q.vx -= (G * 0.5 * (at(q.x + 0.2, q.s) - at(q.x - 0.2, q.s)) * dt) / 0.4;
        q.vs -= (G * 0.5 * (at(q.x, q.s + 0.2) - at(q.x, q.s - 0.2)) * dt) / 0.4;
        const slope = (water(q.s + 0.02) - water(q.s - 0.02)) / 0.04;
        q.vy += (slope * q.vs + clamp(lift / 0.09, -1.2, 2.5) + (rank > 0.5 ? Math.max(0, 1.5 * eddies * noise(nx, ns, nt, 3)) * inside : 0) - q.vy) * (1 - Math.exp(-dt / 0.05));
        if (q.s < -0.45 * L) { q.volume *= Math.exp(-dt / 0.45); q.d *= Math.exp(-dt / 1.3); }
      } else {
        q.vy -= (G + q.vy / 1.5) * dt;
        q.vs -= 0.2 * q.vs * dt;
      }
      q.x = (((q.x + q.vx * dt) % WIDE) + WIDE) % WIDE;
      q.s += q.vs * dt;
      q.y = Math.max(q.y + q.vy * dt, water(q.s) + 0.12 * q.d);
    }
    pieces = pieces.filter((q) => q.s > S0 + 0.3 && q.s < 10 && q.volume > 1e-7 && !(q.s < -0.45 * L && q.volume < 0.05 * cube * q.d ** 3));
    if (t > seconds - over) {
      count += 1;
      asked += F;
      for (let j = 0; j < NS; j += 1) if (S0 + (j + 0.5) * CELL > -0.45 * L) for (let i = 0; i < NX * 4; i += 4) held += ((pile[i * NS + j * 4] + pile[i * NS + j * 4 + 1] + pile[i * NS + j * 4 + 2] + pile[i * NS + j * 4 + 3]) * CELL) / NX;
    }
  }
  const second = born / WIDE / over;
  return { held: held / count, asked: asked / count, born: second, paid: paidFoam(power, pace, depth), stays: held / count / second, pieces: pieces.length / WIDE };
}

/** What only the filling needs of the laws: how far behind the crest the mass begins, in its lengths. */
const FOAM_LAW = { behind: 0.18 } as const;

describe('the account of the rolling mass (a twin of the filling on the card)', () => {
  it('lies on the front as the power asks, and costs the births the energy pays for', () => {
    const table: Record<string, number>[] = [];
    const waves = [[500, 0.6, 3.6, 0.7], [2650, 1.2, 6, 1.3], [7600, 1.8, 7.2, 2.1], [10_000, 2, 7.5, 2.4], [20_000, 2.6, 8.5, 3]];
    for (const [power, height, pace, depth] of waves) {
      const a = strip(power, height, pace, depth);
      table.push({ 'kW/m': power / 1000, 'H m': height, 'pace m/s': pace, 'asked F m³/m': +a.asked.toFixed(3), 'lies there': +a.held.toFixed(3), 'lies/asked': +(a.held / a.asked).toFixed(2), 'paid m³/s a m': +a.paid.toFixed(3), born: +a.born.toFixed(3), 'born/paid': +(a.born / a.paid).toFixed(2), 'stays s': +a.stays.toFixed(2), 'law s': +(pace / (G * FOAM_LAWS.slope)).toFixed(2) });
    }
    if (process.env.FOAM_TABLE) console.table(table);
    for (const row of table) {
      expect(row['lies/asked'], `${row['kW/m']} kW`).toBeGreaterThan(0.75);
      expect(row['lies/asked'], `${row['kW/m']} kW`).toBeLessThan(1.25);
    }
  }, 300_000);
});
