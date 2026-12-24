/**
 * The steepest angle of the wall at a place, degrees, worked out from what the rows hold: its share, its height and how far its foot lies ahead of its crest. The shape is the game's own
 * (`src/wave/steepMap.ts`: `steepTarget`, `ownShare`, `steepPlace`; the steepest angle 65 degrees on a face of 1.2 m, 80 from 1.8 m on), the sea's own face under it, half its height 0.45 of its length down (tried 0.35 to 0.6: at 0.45 the 268 places with a share over a half are off by 0.2 degrees in the middle, 9 of 10 within 1.4, the furthest 4.1).
 * `node faceAngle.mjs <walls.txt>` tries it on places whose angle was measured on the drawn surface ("height/steepest/share/foot").
 */
import { readFileSync } from 'node:fs';
const DEG = 180 / Math.PI, SHOULDER = 0.08, clamp = (v) => Math.min(1, Math.max(0, v)), smooth = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
function target(p, H) {
  const angle = (65 + 15 * clamp((H - 1.2) / 0.6)) / DEG, rise = 1 - Math.cos(angle), hollow = (1 - SHOULDER) / rise, shoulder = SHOULDER / rise, length = Math.sin(angle) / rise;
  if (p <= SHOULDER) return H * Math.sqrt(Math.max(1e-12, p * (2 * shoulder - p)));
  const q = Math.max(0, 1 - p); return H * (length - Math.sqrt(q * (2 * hollow - q)));
}
export function faceAngle(share, H, foot, half = 0.45) {
  if (!(share > 0) || !(H > 0) || !(foot > 0)) return NaN;
  const g = Math.min(share, 0.995), L = (foot / target(1, H) ** g) ** (1 / (1 - g)), long = Math.min(Math.max(L, 2), 20), m = half * long;
  let steep = 0, was; const n = 400;
  for (let i = 0; i <= n; i += 1) {
    const u = (long * i) / n, along = u / (u + (m / (long - m)) * (long - u)), q = i === 0 ? 1 : i === n ? 0 : 1 - smooth(along), at = { z: target(1 - q, H) ** g * u ** (1 - g), y: q * H };
    // The angle over 5 cm across, as it was measured.
    if (was && at.z - was.z >= 0.05) { steep = Math.max(steep, Math.atan2(was.y - at.y, at.z - was.z) * DEG); was = at; } else if (!was) was = at;
  }
  return steep;
}
if (process.argv[1]?.endsWith('faceAngle.mjs') && process.argv[2]) {
  const places = [...readFileSync(process.argv[2], 'utf8').matchAll(/ (\d+)m ([\d.]+)\/(\d+)\/([\d.]+)\/([\d.]+)/g)].map((m) => ({ H: Number(m[2]), deg: Number(m[3]), share: Number(m[4]), foot: Number(m[5]) }));
  for (const half of [0.35, 0.4, 0.45, 0.5, 0.55, 0.6]) for (const [from, to] of [[0.5, 1.01], [0.5, 0.7], [0.7, 0.9], [0.9, 1.01], [0.2, 0.5]]) {
    const off = places.filter((p) => p.share >= from && p.share < to).map((p) => faceAngle(p.share, p.H, p.foot, half) - p.deg).sort((a, b) => a - b); if (!off.length) continue;
    const size = off.map(Math.abs).sort((a, b) => a - b); console.log(`half way at ${half}, share ${from} to ${to}: ${off.length} places, off by ${off[off.length >> 1].toFixed(1)} in the middle, ${off[0].toFixed(1)} to ${off.at(-1).toFixed(1)}; 9 of 10 within ${size[Math.floor(0.9 * (size.length - 1))].toFixed(1)}`);
  }
}
