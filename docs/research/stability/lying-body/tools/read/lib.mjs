// Reads a probe run: columns as Float64Arrays per segment.
import { existsSync, readFileSync } from 'node:fs';
// A sea stopped early has rows but no header: columns as the flat run's, the rides' times read off the rows.
const SCRIPTS = (process.env.SCRIPTS ?? 'none,compress,idle,turn,out,inlie').split(',');
function headless(path) { const [, swell, seed] = /(medium|big)_s(\d)/.exec(path) ?? []; return { columns: JSON.parse(readFileSync(new URL('./runs/flat.json', import.meta.url), 'utf8')).columns, swell, seed, segments: null }; }
export function load(path) {
  const h = existsSync(`${path}.json`) ? JSON.parse(readFileSync(`${path}.json`, 'utf8')) : headless(path);
  const buf = readFileSync(`${path}.bin`);
  const a = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
  const n = h.columns.length, rows = Math.floor(a.length / n), col = Object.fromEntries(h.columns.map((c, i) => [c, i]));
  const by = new Map();
  for (let r = 0; r < rows; r += 1) { const s = a[r * n]; if (!by.has(s)) by.set(s, []); by.get(s).push(r); }
  if (!h.segments) h.segments = [...by.keys()].sort((x, y) => x - y).map((seg) => {
    const rs = by.get(seg), at = (c, f) => { const r = rs.find((k) => f(a[k * n + col[c]])); return r === undefined ? null : a[r * n + col.t]; };
    return { seg, name: SCRIPTS[seg % SCRIPTS.length], wave: Math.floor(seg / SCRIPTS.length), popAt: at('phase', (x) => x === 1), standAt: at('phase', (x) => x === 3), fellAt: at('att', (x) => x === 0) };
  });
  const segs = h.segments.map((s) => {
    const rs = by.get(s.seg) ?? [];
    const cache = {};
    return { ...s, n: rs.length, c: (name) => (cache[name] ??= Float64Array.from(rs, (r) => a[r * n + col[name]])), get v() { return (name) => ['x', 'y', 'z'].map((k) => this.c(`${name}.${k}`)); } };
  });
  return { ...h, segs };
}
export const DT = 1 / 60, DEG = 180 / Math.PI;
export const diff = (x) => Float64Array.from({ length: Math.max(0, x.length - 1) }, (_, i) => (x[i + 1] - x[i]) / DT);
export const q = (x, p) => { const s = Array.from(x).filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))] : NaN; };
export const max = (x) => { let m = 0; for (const v of x) if (Math.abs(v) > m) m = Math.abs(v); return m; };
export const mean = (x) => { let s = 0, n = 0; for (const v of x) if (Number.isFinite(v)) { s += v; n += 1; } return s / n; };
export const rms = (x) => { const m = mean(x); let s = 0; for (const v of x) s += (v - m) ** 2; return Math.sqrt(s / x.length); };
/** Pitch (nose up +), roll (left rail up +) and yaw (unwrapped, toward +x) of a quaternion column set, rad. */
export function angles(s, name) {
  const [x, y, z, w] = ['x', 'y', 'z', 'w'].map((k) => s.c(`${name}.${k}`));
  const n = x.length, pitch = new Float64Array(n), roll = new Float64Array(n), yaw = new Float64Array(n);
  let turn = 0;
  for (let i = 0; i < n; i += 1) {
    const fx = 2 * (x[i] * z[i] + w[i] * y[i]), fy = 2 * (y[i] * z[i] - w[i] * x[i]), fz = 1 - 2 * (x[i] * x[i] + y[i] * y[i]);
    const sy = 2 * (x[i] * y[i] + w[i] * z[i]);
    pitch[i] = Math.asin(Math.max(-1, Math.min(1, fy)));
    roll[i] = Math.asin(Math.max(-1, Math.min(1, sy)));
    let h = Math.atan2(fx, fz) + turn;
    if (i) { while (h - yaw[i - 1] > Math.PI) { h -= 2 * Math.PI; turn -= 2 * Math.PI; } while (h - yaw[i - 1] < -Math.PI) { h += 2 * Math.PI; turn += 2 * Math.PI; } }
    yaw[i] = h;
  }
  return { pitch, roll, yaw };
}
