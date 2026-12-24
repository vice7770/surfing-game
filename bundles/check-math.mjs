
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const n = 400000;
let s = 0x9e3779b9 >>> 0;
const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
const a = new Float64Array(n), b = new Float64Array(n);
for (let i = 0; i < n; i += 1) { a[i] = (next() - 0.5) * 40; b[i] = next() * 12 + 1e-6; }
const of = (f) => { const out = new Float64Array(n); for (let i = 0; i < n; i += 1) out[i] = f(a[i], b[i]); return createHash('sha256').update(new Uint8Array(out.buffer)).digest('hex').slice(0, 16); };
const table = {
  inputs: of((x) => x), inputs2: of((x, y) => y),
  sin: of((x) => Math.sin(x)), cos: of((x) => Math.cos(x)), tan: of((x) => Math.tan(x)), asin: of((x) => Math.asin(x / 20)), acos: of((x) => Math.acos(x / 20)),
  atan: of((x) => Math.atan(x)), atan2: of((x, y) => Math.atan2(x, y)), sinh: of((x) => Math.sinh(x / 4)), cosh: of((x) => Math.cosh(x / 4)), tanh: of((x) => Math.tanh(x)),
  exp: of((x) => Math.exp(x)), expm1: of((x) => Math.expm1(x / 8)), log: of((x, y) => Math.log(y)), log1p: of((x, y) => Math.log1p(y)), log2: of((x, y) => Math.log2(y)), log10: of((x, y) => Math.log10(y)),
  pow: of((x, y) => Math.pow(y, x / 8)), powHalf: of((x, y) => y ** 1.5), cbrt: of((x) => Math.cbrt(x)), sqrt: of((x, y) => Math.sqrt(y)), hypot2: of((x, y) => Math.hypot(x, y)), hypot3: of((x, y) => Math.hypot(x, y, x * y)),
  mulAdd: of((x, y) => x * y + x), divide: of((x, y) => x / y), fround: of((x, y) => Math.fround(x * y) + Math.fround(x)), remainder: of((x, y) => x % y),
};
const f32 = new Float32Array(n); for (let i = 0; i < n; i += 1) f32[i] = Math.sin(a[i]) * b[i];
table.float32 = createHash('sha256').update(new Uint8Array(f32.buffer)).digest('hex').slice(0, 16);
const line = { kind: 'math', node: process.version, v8: process.versions.v8, arch: process.arch, table };
if (process.env.OUT) writeFileSync(process.env.OUT, `${JSON.stringify(line)}\n`);
console.log(JSON.stringify(line));
