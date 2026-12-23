import { place, own, target, type Lane, type Point } from './steep';
const p: Point = { z: 0, q: 0, w: 0 }; const H = 2.2, L = 9, m = 4, l: Lane = { zc: 0, L, m, top: H, low: 0, d: 0, g: 1, c: 6 }; const P = (u: number) => { place(l, u, p); return [p.z, p.q * H]; };
/** The furthest the true face stands from the straight pieces between the rows, and the largest turn between two pieces. */
function err(us: number[]) { let worst = 0, turn = 0, last = NaN; for (let i = 1; i < us.length; i += 1) { const a = P(us[i - 1]), b = P(us[i]), n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 1; k < 20; k += 1) { const c = P(us[i - 1] + ((us[i] - us[i - 1]) * k) / 20); worst = Math.max(worst, Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / n); } const s = Math.atan2(a[1] - b[1], b[0] - a[0]) * 57.3; if (last === last) turn = Math.max(turn, Math.abs(s - last)); last = s; } return `${(1000 * worst).toFixed(0)} mm off, ${turn.toFixed(0)} degrees between two pieces`; }
const even = (d: number, o: number) => { const v: number[] = [0.001]; for (let u = o; u < L; u += d) if (u > 0.002) v.push(u); v.push(L); return v; };
for (const d of [1, 0.5, 0.25]) console.log(`rows ${d} m apart on the sea's own water: ${[0, 0.5].map((o) => err(even(d, o * d))).join('; ')}`);
for (const n of [24, 40, 62]) console.log(`${n} rows of its own, closer at the shoulder: ${err(Array.from({ length: n + 1 }, (_, i) => Math.max(0.001, L * (i / n) ** 1.6)))}`);
void own; void target;
