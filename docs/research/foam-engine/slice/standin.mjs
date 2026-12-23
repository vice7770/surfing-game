// The tank's own particles as raw particles for pack.mjs, until Blender's are there:
//   node standin.mjs <loose.bin> <raw.bin of outline.c> <out> [many=5000]
// loose.bin comes from loose.mjs. What counts as thrown is measured: a particle on the head's outline or outside it with
// little water round it. What it is (drop, torn clump, mist) and how large it looks is made up from how alone it flies, for
// the tank knows neither: its particles are 8 g of water each.
//
// The raw file (little-endian; Blender writes the same): 8 int32 (magic 0x42495453, version 1, frames, rate, most particles
// in a frame, 0, 0, 0), then each frame an int32 n and n records of 8 float32: number (stays with a particle for life, under
// 2^24), x across, y up, z toward the beach (m, the tank's axes and origin), kind (0 drop, 1 clump, 2 mist), radius m,
// speed m/s, the water it stands for in kg (0: not known).
import { closeSync, fstatSync, openSync, readFileSync, readSync, writeSync } from 'node:fs';

const [loosePath, linePath, out, ...rest] = process.argv.slice(2);
const MANY = Number(rest.find((a) => a.startsWith('many='))?.slice(5) ?? 5000);
const WIDE = 6, DEEP = 0.45, REACH = 3.4, RATE = 30, KG = 0.008;
const line = readFileSync(linePath);
const [keep, nu, nv, over] = new Int32Array(line.buffer, line.byteOffset, 4);
const when = new Float32Array(line.buffer, line.byteOffset + 16, keep + over);
const at = new Float32Array(line.buffer, line.byteOffset + 16 + 4 * (keep + over), keep * nu * nv * 2);
let seed = 20261223;
const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** How far outside the head's outline a place is, m (inside: less than 0). */
function outside(t, x, y, z) {
  const u = Math.min(nu - 1, Math.floor((x / WIDE) * nu));
  let best = 9, side = 1;
  for (let v = 0; v < nv - 1; v += 1) {
    const o = ((t * nu + u) * nv + v) * 2;
    const bz = at[o + 2] - at[o], by = at[o + 3] - at[o + 1], long = bz * bz + by * by;
    const k = long > 0 ? Math.min(1, Math.max(0, ((z - at[o]) * bz + (y - at[o + 1]) * by) / long)) : 0;
    const dz = z - at[o] - k * bz, dy = y - at[o + 1] - k * by, d = dz * dz + dy * dy;
    if (d < best) { best = d; side = bz * dy - by * dz >= 0 ? 1 : -1; }
  }
  return side * Math.sqrt(best);
}

// The paths: a number met in one frame after the other.
const fd = openSync(loosePath, 'r');
const size = fstatSync(fd).size;
const word = Buffer.alloc(4);
const live = new Map();
const paths = [];
let place = 0;
for (let f = 0; f < keep + over && place < size; f += 1) {
  readSync(fd, word, 0, 4, place);
  const n = word.readUInt32LE(0);
  const bytes = Buffer.alloc(n * 20);
  for (let got = 0; got < bytes.length;) got += readSync(fd, bytes, got, Math.min(1 << 28, bytes.length - got), place + 4 + got);
  place += 4 + bytes.length;
  const v = new Float32Array(bytes.buffer, bytes.byteOffset, n * 5);
  const id = new Uint32Array(bytes.buffer, bytes.byteOffset, n * 5);
  for (let q = 0; q < v.length; q += 5) {
    const water = v[q + 4];
    if (water > 3) continue;
    const z = v[q + 3] - when[f], ahead = 1 + z / REACH;
    if (ahead < -0.12 || (ahead > 0.95 && v[q + 2] < DEEP + 0.1)) continue; // the wake, and the sea it runs over
    const off = outside(((f - over) % keep + keep) % keep, v[q + 1], v[q + 2], z);
    // The first frames of the run stand against the loop's end, where the outline is half theirs: more room there.
    if (off < (f < over ? -0.15 : -0.05)) continue;
    let path = live.get(id[q]);
    if (!path || path.last !== f - 1) { path = { from: f, last: f, water: 0, off: 0, top: -9, p: [] }; live.set(id[q], path); paths.push(path); }
    path.last = f;
    path.water += water;
    path.off = Math.max(path.off, off);
    path.top = Math.max(path.top, v[q + 2]);
    path.p.push(v[q + 1], v[q + 2], v[q + 3]);
  }
}
closeSync(fd);

const kinds = [[], [], []];
let air = 0;
for (const path of paths) {
  const n = path.p.length / 3;
  air += n;
  const water = path.water / n;
  const alone = water < 1.4 && path.off > 0.06;
  // A clump that is gone in a moment is a flicker: only those that hold.
  if (n < (alone ? 6 : 11)) continue;
  path.kind = alone ? (path.off > 0.3 && random() < 0.2 ? 2 : random() < 0.85 ? 0 : 1) : 1;
  // The tank has no air to hold a drop back, so its spray runs too far ahead: past the foot ever fewer of it are kept.
  let ahead = 0;
  for (let k = 0; k < n; k += 1) ahead += (path.p[3 * k + 2] - when[path.from + k]) / n;
  if (random() > Math.exp(-Math.max(0, ahead + 0.1) / 0.45)) continue;
  const r = random();
  path.radius = path.kind === 0 ? 0.003 + 0.007 * r * r : path.kind === 2 ? 0.13 + 0.17 * r : (0.035 + 0.075 * r * r) * (alone ? 0.75 : 1);
  kinds[path.kind].push(path);
}
// So many of each at a time: half drops, most of the rest clumps, a little mist.
const share = [0.45, 0.47, 0.08];
const kept = [];
kinds.forEach((list, kind) => {
  const there = list.reduce((sum, path) => sum + path.p.length / 3, 0) / (keep + over);
  const take = Math.min(1, (MANY * share[kind]) / there);
  // What is kept stands for all that is thrown.
  for (const path of list) if (random() < take) { path.kg = KG / take; kept.push(path); }
  console.log(`${['drops', 'clumps', 'mist'][kind]}: ${list.length} paths, ${there.toFixed(0)} at a time, ${(100 * take).toFixed(0)} % kept`);
});
const frames = Array.from({ length: keep + over }, () => []);
kept.forEach((path, id) => {
  for (let k = 0; k < path.p.length / 3; k += 1) {
    const a = 3 * Math.max(0, k - 1), b = 3 * Math.min(path.p.length / 3 - 1, k + 1);
    const across = path.p[b] - path.p[a];
    const speed = (Math.hypot(across - WIDE * Math.round(across / WIDE), path.p[b + 1] - path.p[a + 1], path.p[b + 2] - path.p[a + 2]) * RATE * 3) / Math.max(1, b - a);
    frames[path.from + k].push(id, path.p[3 * k], path.p[3 * k + 1], path.p[3 * k + 2], path.kind, path.radius, speed, path.kg);
  }
});
const file = openSync(out, 'w');
writeSync(file, new Int32Array([0x42495453, 1, frames.length, RATE, Math.max(...frames.map((v) => v.length / 8)), 0, 0, 0]));
for (const v of frames) { writeSync(file, new Int32Array([v.length / 8])); writeSync(file, new Float32Array(v)); }
closeSync(file);
console.log(`${kept.length} paths written, ${(kept.reduce((sum, path) => sum + path.p.length / 3, 0) / frames.length).toFixed(0)} particles a frame; ${((air * KG) / frames.length / WIDE).toFixed(1)} kg on and over the outline a metre`);
