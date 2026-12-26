/**
 * Looking for the least of something by many tries (CMA-ES, Hansen 2016, with a spread of its own for every number and none between them: Ros and Hansen 2008): each round is drawn round the middle of the better half of the one before. For `seek.ts` and `quicker.ts`.
 */
export interface Found { x: Float64Array; cost: number }
/** The least of what `all` says of a round of tries, from `x0` with the spread `sigma`; one spread for each number. */
export function spread(n: number, all: (xs: Float64Array[]) => number[], o: { sigma: number; seed: number; tries: number; over: (best: Found) => boolean; better: (best: Found, round: number, tries: number, sigma: number, costs: number[]) => void; x0?: Float64Array }): Found {
  let s = o.seed >>> 0; const even = (): number => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, normal = (): number => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even());
  const L = o.tries, half = Math.floor(L / 2), raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, x) => a + x, 0), W = raw.map((x) => x / sum), mu = 1 / W.reduce((a, x) => a + x * x, 0);
  const cc = (4 + mu / n) / (n + 4 + (2 * mu) / n), cs = (mu + 2) / (n + mu + 5), easy = (n + 1.5) / 3, c1 = Math.min(1, easy * (2 / ((n + 1.3) ** 2 + mu))), cm = Math.min(1 - c1, easy * ((2 * (mu - 2 + 1 / mu)) / ((n + 2) ** 2 + mu))), damp = 1 + 2 * Math.max(0, Math.sqrt((mu - 1) / (n + 1)) - 1) + cs, chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  const m = Float64Array.from(o.x0 ?? new Float64Array(n)), pc = new Float64Array(n), ps = new Float64Array(n), C = new Float64Array(n).fill(1); let sigma = o.sigma, tries = 1, best: Found = { x: m.slice(), cost: all([m])[0] }; o.better(best, 0, 1, sigma, [best.cost]);
  for (let g = 0; !o.over(best); g += 1) {
    const tried = Array.from({ length: L }, () => { const z = Float64Array.from({ length: n }, normal), y = z.map((v, i) => v * Math.sqrt(C[i])); return { z, y, x: m.map((v, i) => v + sigma * y[i]), cost: 0 }; }), costs = all(tried.map((t) => t.x)); tried.forEach((t, i) => { t.cost = costs[i]; }); tries += L; tried.sort((a, b) => a.cost - b.cost);
    const y = new Float64Array(n), z = new Float64Array(n); W.forEach((w, k) => { for (let i = 0; i < n; i += 1) { y[i] += w * tried[k].y[i]; z[i] += w * tried[k].z[i]; } });
    for (let i = 0; i < n; i += 1) { m[i] += sigma * y[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * mu) * z[i]; } const long = Math.hypot(...ps), h = long / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
    for (let i = 0; i < n; i += 1) { pc[i] = (1 - cc) * pc[i] + h * Math.sqrt(cc * (2 - cc) * mu) * y[i]; let rank = 0; W.forEach((w, k) => { rank += w * tried[k].y[i] ** 2; }); C[i] = (1 - c1 - cm) * C[i] + c1 * (pc[i] ** 2 + (1 - h) * cc * (2 - cc) * C[i]) + cm * rank; }
    sigma *= Math.exp((cs / damp) * (long / chi - 1)); if (tried[0].cost < best.cost) best = { x: tried[0].x, cost: tried[0].cost }; o.better(best, g + 1, tries, sigma, tried.map((t) => t.cost));
  }
  return best;
}
