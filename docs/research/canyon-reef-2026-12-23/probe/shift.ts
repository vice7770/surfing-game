import { place, own, target, type Lane, type Point } from './steep';
/** How far the face moves across shore at a height as the new shape comes in, m, + toward the beach. */
const p: Point = { z: 0, q: 0, w: 0 };
for (const [name, H, L, m] of [['Big', 2.2, 9, 4], ['Medium', 1.5, 6, 2.6]] as const) {
  const lane = (g: number): Lane => { let gap = 0; for (let j = 0; j < 40; j += 1) { const u = L * ((j + 0.5) / 40); gap += (own(L * (j / 40), L, m) - own(L * ((j + 1) / 40), L, m)) * (u - target(1 - own(u, L, m), H) ** g * u ** (1 - g)); } return { zc: 0, L, m, top: H, low: 0, d: 0.5 * gap, g, c: 6 }; };
  const at = (g: number, q: number) => { const l = lane(g); let u = 0.001; while (u < L && own(u, L, m) > q) u += 0.002; place(l, u, p); return p.z; };
  const QS = [0.05, 0.15, 0.3, 0.5, 0.7, 0.85, 0.97];
  console.log(`${name}: moved toward the beach at ${QS.map((q) => (q * 100).toFixed(0)).join(' / ')} % of the height, whole shape: ${QS.map((q) => (at(1, q) - at(0, q)).toFixed(1)).join(' / ')} m; fastest at 0.8 a second: ${QS.map((q) => { let b = 0; for (let g = 0.02; g < 1; g += 0.02) { const v = (at(g + 0.01, q) - at(g - 0.01, q)) * 40; if (Math.abs(v) > Math.abs(b)) b = v; } return b.toFixed(1); }).join(' / ')} m/s`);
}
