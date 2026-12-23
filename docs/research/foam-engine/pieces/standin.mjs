// The sheet of single pieces, made up until Blender's is there: node standin.mjs <out folder>
// 6 x 4 cells of 128 from the upper left. Rows 1 to 3: the same six forms (four clumps, two strands along the cell's width) at
// three ages: dense, torn, lace. Row 4: two groups of crumbs, two drops, two of mist.
// pieces-a.png: red, green, blue = lit from the right, from above, from the eye; alpha = cover (straight).
// pieces-b.png: red, green, blue = lit from the left, from below, from behind; alpha = relief, 0.5 the middle, 1 a radius nearer.
//
// A piece is cut out of a box of warped noise: dense along a bent line, torn into threads and holes where the noise wins. Light goes
// into the box from each of the six sides and is held back by the foam it passes; what the outermost foam gets it sends to the eye.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const CELL = 128, COLS = 6, ROWS = 4, N = 64;
const out = process.argv[2];
let seed = 1;
const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const smooth = (l, h, v) => { const t = Math.min(1, Math.max(0, (v - l) / (h - l))); return t * t * (3 - 2 * t); };

// Noise on a lattice of 32, smooth between its points.
const LAT = 32, lattice = Float32Array.from({ length: LAT ** 3 }, random);
const lat = (i, j, k) => lattice[((k & 31) * LAT + (j & 31)) * LAT + (i & 31)];
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = (v) => v * v * (3 - 2 * v), u = f(x - i), v = f(y - j), w = f(z - k);
  const m = (p, q, t) => p + (q - p) * t;
  return m(m(m(lat(i, j, k), lat(i + 1, j, k), u), m(lat(i, j + 1, k), lat(i + 1, j + 1, k), u), v),
    m(m(lat(i, j, k + 1), lat(i + 1, j, k + 1), u), m(lat(i, j + 1, k + 1), lat(i + 1, j + 1, k + 1), u), v), w);
}
/** Sharp crests where the noise crosses its middle: threads and thin walls. */
const ridge = (x, y, z) => 1 - Math.abs(2 * noise(x, y, z) - 1);

/** How much foam a form has at a place (over 0 is foam), at an age (0 dense, 1 torn, 2 lace). */
function formAt(form, age) {
  const strand = form >= 4 && form < 6, s = 7.3 * form + 1.7;
  const long = strand ? 0.86 : 0.8, wide = strand ? 0.25 : 0.52 + 0.04 * (form % 3), bend = (strand ? 0.2 : 0.13) * (form % 2 ? 1 : -1);
  return (x, y, z) => {
    // Pulled along its length, and folded on the way.
    const wx = x + 0.2 * (noise(2.1 * x + s, 2.4 * y, 2.1 * z) - 0.5), wy = y + 0.34 * (noise(2.3 * x, 2.3 * y + s, 2.2 * z + 9) - 0.5);
    const e = Math.hypot(wx / long, (wy - bend * Math.cos(2.6 * wx)) / wide, z / (0.72 * wide));
    if (e > 1.35) return -1;
    const rough = 0.5 * ridge(3.1 * wx + s, 5 * wy, 4.4 * z) + 0.3 * ridge(7 * wx, 10.5 * wy + s, 9 * z) + 0.2 * ridge(15 * wx + s, 21 * wy, 18 * z);
    const hole = 0.62 * noise(3.3 * wx + 3 * s, 4.6 * wy, 0.4 * z + s) + 0.38 * noise(8 * wx, 10.5 * wy + 3 * s, 0.8 * z);
    // Its rim is as torn as its middle is closed; with age holes open right through it and only threads are left.
    const body = 1 - e - 1.15 * smooth(0.25, 1.05, e) * (0.78 - rough);
    return Math.min(body, age === 0 ? 1 : (age === 1 ? 0.53 : 0.435) - hole + 0.35 * (rough - 0.62));
  };
}
/** Crumbs: what is left of a piece the air has torn up. */
function crumbAt(kind) {
  const s = 61 + 13 * kind;
  return (x, y, z) => {
    const e = Math.hypot(x / 0.9, y / (kind ? 0.5 : 0.8), z / 0.5);
    if (e > 1) return -1;
    return 0.72 * noise(4.6 * x + s, 5.6 * y, 4.6 * z) + 0.28 * noise(11 * x, 13 * y + s, 11 * z) - 0.56 - 0.2 * e * e;
  };
}

const a = new Float32Array(COLS * ROWS * CELL * CELL * 4), b = new Float32Array(a.length);
const cover = [];
for (let cell = 0; cell < COLS * ROWS; cell += 1) {
  const col = cell % COLS, row = Math.floor(cell / COLS);
  const at3 = row < 3 ? formAt(col, row) : crumbAt(col);
  const set = (i, j, lit, alpha, relief) => { const o = 4 * ((row * CELL + j) * COLS * CELL + col * CELL + i); a.set([lit[0], lit[1], lit[2], alpha], o); b.set([lit[3], lit[4], lit[5], relief], o); };
  if (row === 3 && col >= 2) {
    for (let j = 0; j < CELL; j += 1) for (let i = 0; i < CELL; i += 1) {
      const x = ((i + 0.5) / CELL) * 2 - 1, y = 1 - ((j + 0.5) / CELL) * 2, r = Math.hypot(x, y);
      if (col < 4) { // drops: bright where the light is gathered, across from where it comes
        const q = Math.hypot(x, y * (col === 2 ? 1 : 1.9)), h = Math.sqrt(Math.max(0, 1 - q * q));
        const spot = (dx, dy) => 0.5 + 0.35 * (dx * x + dy * y) + 0.9 * Math.exp(-((x + 0.45 * dx) ** 2 + (y + 0.45 * dy) ** 2) / 0.06);
        set(i, j, [spot(1, 0), spot(0, 1), 0.75, spot(-1, 0), spot(0, -1), 1], smooth(1, 0.75, q), 0.5 + 0.5 * h);
      } else set(i, j, [0.85, 0.95, 0.85, 0.85, 0.8, 1], smooth(1, 0.1, r) ** 2 * 0.8, 0.5);
    }
    continue;
  }
  // How much foam stands in each small box, and what is left of the light that comes in from each side.
  const full = new Float32Array(N ** 3), at = (i, j, k) => (k * N + j) * N + i;
  for (let k = 0; k < N; k += 1) for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) full[at(i, j, k)] = smooth(-0.02, 0.05, at3(((i + 0.5) / N) * 2 - 1, ((j + 0.5) / N) * 2 - 1, ((k + 0.5) / N) * 2 - 1));
  const HOLD = 3.4 / N; // light falls by e over so much foam: a piece is bright all through, a little less behind
  const left = Array.from({ length: 6 }, () => new Float32Array(N ** 3));
  for (let p = 0; p < N; p += 1) for (let q = 0; q < N; q += 1) for (let side = 0; side < 6; side += 1) {
    let sum = 0;
    const axis = side % 3;
    for (let s = 0; s < N; s += 1) {
      const t = side < 3 ? N - 1 - s : s, o = axis === 0 ? at(t, p, q) : axis === 1 ? at(p, t, q) : at(p, q, t);
      left[side][o] = Math.exp(-HOLD * sum); sum += full[o];
    }
  }
  const soft = (field, x, y, z) => { // a little spread, or each crumb is a dot of its own
    let s = 0, n = 0;
    for (let k = -2; k <= 2; k += 1) for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) { const q = [x + i, y + j, z + k].map((v) => Math.min(N - 1, Math.max(0, Math.round(v)))); s += field[at(...q)]; n += 1; }
    return s / n;
  };
  let sum = 0;
  for (let j = 0; j < CELL; j += 1) for (let i = 0; i < CELL; i += 1) {
    const x = ((i + 0.5) / CELL) * 2 - 1, y = 1 - ((j + 0.5) / CELL) * 2;
    // From the eye into the box until there is foam. A pixel that only grazes some is a soft edge.
    let top = -9, most = -1;
    for (let z = 0.75; z > -0.75; z -= 0.02) { const f = at3(x, y, z); most = Math.max(most, f); if (f > 0) { top = z; break; } }
    const edge = smooth(-0.045, 0.005, most);
    if (edge <= 0) continue;
    if (top < -5) top = 0;
    const d = 0.03, n = [at3(x - d, y, top) - at3(x + d, y, top), at3(x, y - d, top) - at3(x, y + d, top), at3(x, y, top - d) - at3(x, y, top + d)], len = Math.hypot(...n) || 1;
    n.forEach((v, c) => { n[c] = Math.max(-1, Math.min(1, v / len)); });
    const g = [x, y, top - 0.03].map((v) => ((v + 1) / 2) * N - 0.5);
    const facing = [n[0], n[1], n[2], -n[0], -n[1], -n[2]];
    const lit = left.map((field, side) => soft(field, ...g) * (0.8 + 0.2 * facing[side]));
    const rim = smooth(1, 0.9, Math.hypot(x, y));
    sum += edge * rim;
    set(i, j, lit, edge * rim, 0.5 + 0.5 * Math.max(-1, Math.min(1, top)));
  }
  cover.push(+(sum / CELL ** 2).toFixed(2));
}
// Its colour and relief run on past its edge.
for (let turn = 0; turn < 6; turn += 1) for (const tex of [b, a]) {
  const was = tex.slice(), W = COLS * CELL, H = ROWS * CELL;
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const o = 4 * (j * W + i);
    if (a[o + 3] > 0.02 || was[o + 2] > 0) continue;
    const sum = [0, 0, 0, 0]; let n = 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = i + di, y = j + dj;
      if (x < 0 || y < 0 || x >= W || y >= H || Math.floor(x / CELL) !== Math.floor(i / CELL) || Math.floor(y / CELL) !== Math.floor(j / CELL)) continue;
      const q = 4 * (y * W + x);
      if (was[q + 2] > 0) { n += 1; for (let c = 0; c < 4; c += 1) sum[c] += was[q + c]; }
    }
    if (n) for (let c = 0; c < (tex === a ? 3 : 4); c += 1) tex[o + c] = sum[c] / n;
  }
}
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), q = Buffer.alloc(body.length + 8); q.writeUInt32BE(data.length); body.copy(q, 4); q.writeUInt32BE(crc32(body), body.length + 4); return q; };
mkdirSync(out, { recursive: true });
for (const [name, tex] of [['pieces-a', a], ['pieces-b', b]]) {
  const W = COLS * CELL, H = ROWS * CELL, rows = Buffer.alloc(H * (4 * W + 1)), head = Buffer.alloc(13);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < 4 * W; i += 1) rows[j * (4 * W + 1) + 1 + i] = Math.round(255 * Math.min(1, Math.max(0, tex[j * 4 * W + i])));
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head.set([8, 6, 0, 0, 0], 8);
  writeFileSync(`${out}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const KINDS = [...Array(3).fill(['clump', 'clump', 'clump', 'clump', 'strand', 'strand']).flat(), 'crumb', 'crumb', 'drop', 'drop', 'mist', 'mist'];
const pieces = KINDS.map((kind, cell) => {
  const sum = [0, 0, 0, 0, 0, 0]; let n = 0;
  for (let j = 0; j < CELL; j += 1) for (let i = 0; i < CELL; i += 1) {
    const o = 4 * ((Math.floor(cell / COLS) * CELL + j) * COLS * CELL + (cell % COLS) * CELL + i);
    if (a[o + 3] < 0.5) continue;
    n += 1; for (let c = 0; c < 6; c += 1) sum[c] += (c < 3 ? a : b)[o + (c % 3)];
  }
  return { cell, kind, age: cell < 18 ? Math.floor(cell / COLS) : 0, cover: cover[cell] ?? 0, light: sum.map((v) => +(v / Math.max(1, n)).toFixed(3)) };
});
writeFileSync(`${out}/pieces.json`, `${JSON.stringify({ source: 'docs/research/foam-engine/pieces/standin.mjs', cells: [COLS, ROWS], pixels: CELL, pieces }, null, 1)}\n`);
console.log('share of its square each covers', cover.join(' '));
