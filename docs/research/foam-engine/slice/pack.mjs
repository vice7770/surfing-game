// Raw particles to the particle texture the game plays (docs/superpowers/handoffs/2026-12-23-canyon-foam-from-blender.md):
//   node pack.mjs <raw particles> <raw.bin of outline.c> <the body, no extension> <out, no extension> [name=value ...]
// The raw file is described in standin.mjs; raw.bin is what outline.c writes with RAW=<file> for the same run.
//
// The particles go through the steps the body went through, so one that sat on it in the simulation sits on it in the game.
// That is checked on every run: the body's own points, taken from before those steps, must land where the body's file has them.
import { readFileSync, writeFileSync } from 'node:fs';

const [rawPath, linePath, bodyPath, out, ...rest] = process.argv.slice(2);
if (!out) throw new Error('node pack.mjs <raw particles> <raw.bin> <body> <out>');
// `power`: what the roller loses, W a metre, where it is not the plain bore of this height, depth and pace.
const opt = { power: 0, bins: 12, slots: 160, deep: 0.45, air: 0.45, rear: 0.22, seed: 7, source: 'docs/research/foam-engine/slice: tank.c, standin.mjs, pack.mjs' };
for (const a of rest) { const [k, v] = a.split('='); if (!(k in opt)) throw new Error(`what is ${k}?`); opt[k] = k === 'source' ? v : Number(v); }
const body = JSON.parse(readFileSync(`${bodyPath}.json`, 'utf8'));
const { wide, reach, rise, frames, rate, pace } = body;
const line = readFileSync(linePath);
const [keep, nu, nv, over] = new Int32Array(line.buffer, line.byteOffset, 4);
if (keep !== frames || nu !== body.columns || nv !== body.around) throw new Error(`${linePath} is not of ${bodyPath}`);
const when = new Float32Array(line.buffer, line.byteOffset + 16, keep + over);
const drawn = new Float32Array(line.buffer, line.byteOffset + 16 + 4 * (keep + over), keep * nu * nv * 2);

const smooth = (l, h, v) => { const t = Math.min(1, Math.max(0, (v - l) / (h - l))); return t * t * (3 - 2 * t); };
/** outline.c, "In the asset's own terms": z m from the front's mean toe and y m up, to ahead and up in the head's shares. */
function inShares(z, y) {
  const ahead = 1 + z / reach;
  const face = ahead < 0 ? 1 : ahead > 1 ? 0 : 1 - ahead * ahead;
  const inside = smooth(-opt.rear, 0.22, ahead);
  return [ahead, (((y - opt.deep) / rise) * (1 + opt.air * smooth(0.05, 0.6, ahead)) - face) * inside - 0.06 * (1 - inside)];
}
const half = (h) => { const e = (h >> 10) & 31, m = h & 1023; return (h >> 15 ? -1 : 1) * (e ? (1 + m / 1024) * 2 ** (e - 15) : m * 2 ** -24); };
const bodyBin = readFileSync(`${bodyPath}.bin`);
const texels = new Uint16Array(bodyBin.buffer, bodyBin.byteOffset, frames * nu * nv * 4);
/** Where the body's own point `v` of column `u` stood in the simulation, taken to its shares. */
function ownPoint(t, u, v) {
  const q = (f) => 2 * ((((f + frames) % frames) * nu + u) * nv + v);
  const even = (k) => 0.7 * drawn[q(t) + k] + 0.15 * (drawn[q(t + 1) + k] + drawn[q(t - 1) + k]);
  return inShares(even(0), even(1));
}
// settle.mjs evens the toe: it moves the front of a column, the back stays. How far each went is read off the body's file.
const toe = new Float32Array(frames * nu).fill(-9), moved = new Float32Array(frames * nu).fill(-9);
for (let t = 0; t < frames; t += 1) for (let u = 0; u < nu; u += 1) {
  const k = t * nu + u;
  for (let v = 0; v < nv; v += 1) {
    toe[k] = Math.max(toe[k], ownPoint(t, u, v)[0]);
    moved[k] = Math.max(moved[k], half(texels[4 * ((t * nv + v) * nu + u) + 1]));
  }
  moved[k] -= toe[k];
}
const settled = (t, u, ahead) => { const k = t * nu + u; return moved[k] * smooth(0.3, Math.min(0.9, toe[k]), ahead); };
/** The same for a place x m across the slab, between its two columns. */
const settledAt = (t, x, ahead) => {
  const g = ((((x / wide) * nu - 0.5) % nu) + nu) % nu, u = Math.floor(g);
  return (1 - (g - u)) * settled(t, u, ahead) + (g - u) * settled(t, (u + 1) % nu, ahead);
};
{
  let worst = 0;
  for (let t = 0; t < frames; t += 1) for (let u = 0; u < nu; u += 1) for (let v = 0; v < nv; v += 1) {
    const [ahead, up] = ownPoint(t, u, v);
    const o = 4 * ((t * nv + v) * nu + u);
    worst = Math.max(worst, reach * Math.abs(half(texels[o + 1]) - ahead - settled(t, u, ahead)), rise * Math.abs(half(texels[o + 2]) - up));
  }
  console.log(`the body's own points through these steps: at most ${(100 * worst).toFixed(2)} cm from the body's file; its toe was moved by up to ${(100 * reach * moved.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toFixed(0)} cm`);
  if (worst > 0.01) throw new Error('the body has been through a step the particles have not: bring that step in here first');
}

let seed = opt.seed;
const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (list) => { for (let n = list.length - 1; n > 0; n -= 1) { const k = Math.floor(random() * (n + 1)); [list[n], list[k]] = [list[k], list[n]]; } return list; };

// The paths, a number met in one frame after the other; the run's frames end in its first ones, as the body's do.
const raw = readFileSync(rawPath);
const [magic, version, many, rawRate] = new Int32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 32));
if (magic !== 0x42495453 || version !== 1 || rawRate !== rate || many < keep + over) throw new Error(`${rawPath}: not raw particles, or not ${keep + over} frames at ${rate} a second`);
const mix = (late) => smooth(0, 1, (late + 1) / (over + 1));
const live = new Map();
const paths = [];
const kg = [0, 0, 0];
const left = [0, 0, 0];
const massOf = (kind, r, given) => (given > 0 ? given : (4 / 3) * Math.PI * r ** 3 * [1000, 150, 1][kind]);
let at = raw.byteOffset + 32;
for (let f = 0; f < keep + over; f += 1) {
  const n = raw.readInt32LE(at - raw.byteOffset);
  const v = new Float32Array(raw.buffer.slice(at + 4, at + 4 + n * 32));
  at += 4 + n * 32;
  for (let q = 0; q < v.length; q += 8) {
    const [id, x, y, z, kind, radius, , given] = v.subarray(q, q + 8);
    let path = live.get(id);
    if (!path || path.last !== f - 1 || path.kind !== kind) {
      path = { from: f, last: f, kind, p: [], cut: random(), x: x };
      live.set(id, path);
      paths.push(path);
      if (f >= over && f > 0) left[kind] += massOf(kind, radius, given);
    }
    path.last = f;
    path.x += x - path.x - wide * Math.round((x - path.x) / wide); // on past the slab's end
    if (f >= over) kg[kind] += massOf(kind, radius, given);
    const [ahead, up] = inShares(z - when[f], y);
    path.p.push([path.x, ahead + settledAt((f - over + keep) % keep, path.x, ahead), up, radius]);
  }
}
/** The part of a path the loop shows: in the overlap one run's paths end where the other's begin. */
const shown = [];
for (const { from, kind, p, cut } of paths) {
  let a = 0, b = p.length;
  while (a < b && from + a < over && mix(from + a) <= cut) a += 1;
  while (b > a && from + b - 1 >= keep && mix(from + b - 1 - keep) > cut) b -= 1;
  if (b - a < 3) continue;
  const part = p.slice(a, b).map((v) => [...v]);
  // Cut off in its flight it grows in or thins out over three frames.
  part.forEach((v, n) => { v[3] *= Math.min(1, a > 0 ? (n + 1) / 4 : 1, b < p.length ? (part.length - n) / 4 : 1); });
  shown.push({ start: (from + a - over + keep) % keep, kind, p: part.slice(0, keep - 3) });
}
const { bins, slots } = opt;
const strips = Array.from({ length: bins }, () => []);
for (const path of shuffle(shown)) strips[Math.floor(((((path.p[0][0] % wide) + wide) % wide) / wide) * bins) % bins].push(path);

// Each slot is filled round the loop: after a path two empty frames, then the one that begins soonest.
const rows = bins * slots;
const SHORT = 14;
const texture = new Float32Array(rows * frames * 4);
let busy = 0, used = 0;
const drawnPaths = [];
strips.forEach((pool, bin) => {
  const begin = Array.from({ length: frames }, () => []);
  for (const path of pool) begin[path.start].push(path);
  const filled = [];
  for (let slot = 0; slot < slots; slot += 1) {
    const first = Math.floor((slot / slots) * frames);
    const chain = [];
    for (let t = 0; t < frames;) {
      const here = begin[(first + t) % frames];
      // The slot's first path starts it; none may run into that one again, nor leave a gap there that no path fills.
      const room = (path) => frames - t - path.p.length - 2;
      let k = here.findIndex((path) => room(path) === 0 || room(path) >= SHORT);
      if (k < 0) k = here.reduce((best, path, n) => (room(path) >= 0 && (best < 0 || room(path) < room(here[best])) ? n : best), -1);
      if (k < 0) { t += 1; continue; }
      const [path] = here.splice(k, 1);
      chain.push({ path, t: first + t });
      t += path.p.length + 2;
    }
    filled.push(chain);
  }
  shuffle(filled).forEach((chain, slot) => {
    const row = bin * slots + slot;
    const put = (t, x, ahead, up, a) => {
      const o = 4 * (row * frames + (((t % frames) + frames) % frames));
      texture.set([((x % wide) + wide) % wide, ahead, up, a], o);
    };
    if (chain.length === 0) for (let t = 0; t < frames; t += 1) put(t, ((bin + 0.5) * wide) / bins, 0.5, 0, 0);
    chain.forEach(({ path, t }, n) => {
      const { p, kind } = path;
      drawnPaths.push(path);
      used += 1;
      busy += p.length;
      p.forEach((v, k) => put(t + k, v[0], v[1], v[2], kind + Math.min(0.999, Math.max(0.001, v[3] / 0.32))));
      const next = (n + 1 < chain.length ? chain[n + 1].t : chain[0].t + frames) - (t + p.length);
      const on = (from, by, k) => from.map((v, q) => v + k * (v - by[q]));
      // On its way with no size for a frame; then the next one's way back from its start, likewise.
      const gone = on(p[p.length - 1], p[p.length - 2], 1);
      put(t + p.length, gone[0], gone[1], gone[2], kind);
      const to = (n + 1 < chain.length ? chain[n + 1] : chain[0]).path;
      const back = on(to.p[0], to.p[1], 1);
      for (let k = 1; k < next; k += 1) put(t + p.length + k, back[0], back[1], back[2], to.kind);
    });
  });
});

const toHalf = (value) => {
  const f32 = new Float32Array([value]);
  const bits = new Uint32Array(f32.buffer)[0];
  const sign = (bits >>> 16) & 0x8000;
  const e = ((bits >>> 23) & 255) - 112;
  const m = bits & 0x7fffff;
  if (e <= 0) return e < -10 ? sign : sign | (((m | 0x800000) >> (14 - e)) + ((((m | 0x800000) >> (13 - e)) & 1)));
  return e >= 31 ? sign | 0x7bff : sign | (((e << 10) | (m >> 13)) + ((m >> 12) & 1));
};
const packed = new Uint16Array(texture.length);
texture.forEach((v, n) => { packed[n] = toHalf(v); });
// A half can round a size up into the next kind.
for (let n = 3; n < packed.length; n += 4) if (Math.floor(half(packed[n])) > Math.floor(texture[n])) packed[n] -= 1;
writeFileSync(`${out}.bin`, packed);

const deep = opt.deep, behind = deep + rise;
// What a bore of this height and depth loses, W a metre of crest: rho g q (h2 - h1)^3 / (4 h1 h2).
const power = (1000 * 9.81 * pace * deep * rise ** 3) / (4 * deep * behind);
const round = (list, by) => list.map((v) => +(v / by / wide).toFixed(2));
const info = { name: out.split('/').pop(), source: opt.source, frames, rate, wide, bins, slots, reach, rise, pace, runPerFrame: body.runPerFrame, power: Math.round(opt.power || power), air: round(kg, keep), leave: round(left, keep / rate) };
writeFileSync(`${out}.json`, `${JSON.stringify(info, null, 2)}\n`);
const ahead = drawnPaths.flatMap(({ kind, p }) => p.map((v) => [kind, (v[1] - 1) * reach]));
const part = (list, test) => (100 * list.filter(test).length / Math.max(1, list.length)).toFixed(1);
console.log(`${paths.length} paths, ${shown.length} long enough, ${used} drawn; slots busy ${(100 * busy / rows / frames).toFixed(1)} %; ${(packed.byteLength / 1e6).toFixed(2)} MB`);
console.log(`ahead of the mean foot: ${['drops', 'clumps', 'mist'].map((name, kind) => `${name} ${part(ahead.filter((v) => v[0] === kind), (v) => v[1] > 0)} %`).join(', ')}; 0.3 to 1 m ahead ${part(ahead, (v) => v[1] > 0.3 && v[1] < 1)} % of all`);
console.log(JSON.stringify(info));
