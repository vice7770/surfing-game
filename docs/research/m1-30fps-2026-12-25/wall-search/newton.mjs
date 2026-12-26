// The face's part of the search with the shape's own slope (Newton), kept between two ends.
import { ownToday, placeX, smooth, SHOULDER, TOPS, BACK, AHEAD, reaches } from './shape.mjs';
export const tally = { steps: 0, asks: 0 };
export function ownNewton(a, b, z, top, { back = 3, face = 4, foot = 3, start } = {}) {
  const ahead = z - a[0]; if (!reaches(a, b, ahead)) return z;
  const L = a[1], H = a[3] - b[0], d = b[1], g = b[2]; if (H <= 0.05) return z;
  tally.asks += 1;
  if (ahead <= d) { let u = Math.min(0, ahead - d); for (let i = 0; i < back; i += 1) { const t = Math.max(0, Math.min(1, 1 + u / BACK)), f = u + d * t * t * (3 - 2 * t) - ahead, s = 1 + d * 6 * t * (1 - t) / BACK; u -= f / s; } return a[0] + Math.min(0, Math.max(-BACK, u)); }
  const angle = top[0] + (top[1] - top[0]) * Math.min(1, Math.max(0, (H - TOPS[0]) / (TOPS[1] - TOPS[0]))), sin = Math.sin(angle), rise = 1 - Math.cos(angle);
  const end = d + Math.pow(H * sin / rise, g) * Math.pow(L, 1 - g);
  if (ahead >= end) { const D = end - L; let u = Math.max(L, ahead); for (let i = 0; i < foot; i += 1) { const t = Math.max(0, Math.min(1, (u - L) / AHEAD)), f = u + D * (1 - t * t * (3 - 2 * t)) - ahead, s = 1 - D * 6 * t * (1 - t) / AHEAD; u -= f / Math.max(0.05, s); } return a[0] + Math.min(L + AHEAD, Math.max(L, u)); }
  const want = ahead - d, k = a[2] / (L - a[2]); let lo = 0, hi = L, u = start !== undefined && start > 0 && start < L ? start : L * want / (end - d);
  // A better first guess: the steepest shape has the height's own circle, solved without a search.
  if (start === undefined) { const T1 = Math.min(want, 0.999 * H * sin / rise) / H, p1 = (() => { const r1 = SHOULDER / rise, at = Math.sqrt(SHOULDER * (2 * r1 - SHOULDER)); if (T1 <= at) return r1 - Math.sqrt(Math.max(0, r1 * r1 - T1 * T1)); const r2 = (1 - SHOULDER) / rise, c = sin / rise - T1; return 1 - (r2 - Math.sqrt(Math.max(0, r2 * r2 - c * c))); })(); const s1 = 0.5 - Math.sin(Math.asin(1 - 2 * Math.min(1, Math.max(0, p1))) / 3), steep = L * k * s1 / (1 - s1 + k * s1); u = u * (1 - g) + steep * g; u = Math.min(0.999 * L, Math.max(0.001 * L, u)); }
  for (let i = 0; i < face; i += 1) { tally.steps += 1;
    const m = u + k * (L - u), s = u / m, p = s * s * (3 - 2 * s), dp = 6 * s * (1 - s) * k * L / (m * m); let T, dT; if (p <= SHOULDER) { const r1 = SHOULDER / rise; T = Math.sqrt(Math.max(1e-12, p * (2 * r1 - p))); dT = (r1 - p) / T; } else { const q = Math.max(0, 1 - p), r2 = (1 - SHOULDER) / rise, w = Math.sqrt(Math.max(1e-12, q * (2 * r2 - q))); T = sin / rise - w; dT = (r2 - q) / w; }
    const at = Math.pow(H * T, g) * Math.pow(u, 1 - g), f = at - want, slope = at * (g * dT * dp / T + (1 - g) / u);
    if (f < 0) lo = u; else hi = u; const next = u - f / Math.max(1e-3, slope); u = next >= lo && next <= hi ? next : 0.5 * (lo + hi); }
  return a[0] + u;
}
if (process.argv[1].endsWith('newton.mjs')) {
  const top = [1.35, 1.6]; let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const err = {}; const put = (k, e) => (err[k] ??= []).push(e);
  for (let i = 0; i < 60000; i += 1) { const L = 4 + 8 * r(), H = 0.4 + 2.6 * r(), g = r(), d = 5 * r(), a = [0, L, L * (0.2 + 0.5 * r()), H], b = [0, d, g, 0], end = placeX(a, b, L, top), z = d + (end - d) * r(); if (end <= d) continue; const t = ownToday(a, b, z, top, 45); let mono = true, last = -1e9; for (let u = 0; u <= L; u += 0.1) { const x = placeX(a, b, u, top); if (x < last - 1e-6) mono = false; last = x; } if (!mono) continue; put('today', Math.abs(ownToday(a, b, z, top) - t)); for (const n of [2, 3, 4, 5, 6]) put(`newton${n}`, Math.abs(ownNewton(a, b, z, top, { face: n }) - t)); }
  for (const [k, v] of Object.entries(err)) { v.sort((x, y) => x - y); console.log(k.padEnd(9), v.length, 'middle', (1000 * v[v.length >> 1]).toFixed(4), 'mm; 99 %', (1000 * v[Math.floor(0.99 * v.length)]).toFixed(3), '; 99.9 %', (1000 * v[Math.floor(0.999 * v.length)]).toFixed(2), '; most', (1000 * v.at(-1)).toFixed(1)); }
}
