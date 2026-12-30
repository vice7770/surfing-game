/**
 * A plate or a V-bottom towed trimmed AND rolled over still water, its deck dry, laid out in the game's own patch law on a fine grid: where the push stands across the beam and how hard the hull rights itself, in three arms: `shipped`, `on` (`wallGlide=on`),
 * `wet` (with `railWet=on` on top: the wetting line climbs the raised side as a wedge's spray root does). No surfer, no fins, no rocker.
 *   env MODE (`towed`: at a trim and a mean wetted length, the towed plates' way; `load`: at the draft that carries LOAD), B (beam, m), CV or V, TRIMS, ROLLS (deg), DEAD (deadrise of a V-bottom, deg), LAMBDAS (mean wetted lengths in beams, on the line the arm itself wets), LOAD (N, up)
 *   node_modules/.bin/rolldown docs/research/stability/turn-rail/tools/rolled.ts -o <out>/rolled.mjs --format esm --platform node && node <out>/rolled.mjs
 */
import { WATER, columnShare, createPatchForce, patchForce, planingScales, railWetShare, wettedShare } from '../../../../../src/physics/hullForces';
const D = 180 / Math.PI;
export type Arm = 'shipped' | 'on' | 'wet';
export interface Rolled { push: number; moment: number; at: number; lambda: number; lift: number; side: number; still: number }
/** `draft`: how deep the tail's keel lies. Moments about the keel, + righting (the push stands on the low side); `at` = the push's place across the beam, in beams; `side`: the sideways push toward the raised side, N. */
export function rolled(trim: number, roll: number, draft: number, v: number, b: number, arm: Arm, dead = 0, thickness = 0.05): Rolled {
  const t = trim / D, nx = 90, ny = 24, L = 8 * b, ds = L / nx, dy = b / ny, out = createPatchForce(), steep = arm === 'shipped' ? undefined : { cross: true, column: 0 }, ct = Math.cos(t), st = Math.sin(t);
  // Strips across the beam, + toward the low side; each lies at its own slope: a V's low side rises at (dead − roll), its raised side at (dead + roll).
  const strips = Array.from({ length: ny }, (_, j) => { const y = -b / 2 + (j + 0.5) * dy, fall = (y > 0 ? roll - dead : -(roll + dead)) / D, wide = Math.abs(y) / Math.cos(dead / D), x = Math.sign(y) * wide * Math.cos(fall), h = -wide * Math.sin(fall); return { y, x, h, tilt: y > 0 ? fall : -fall, wide: dy / Math.cos(dead / D) }; });
  const depth = (s: number, j: number): number => draft - s * st - strips[j].h * ct, lift = new Float64Array(nx * ny);
  if (arm === 'wet') for (let i = 0; i < nx; i += 1) {
    const s = L - (i + 0.5) * ds; let low = -Infinity; for (let j = 0; j < ny; j += 1) low = Math.max(low, depth(s, j));
    if (low > 0) for (let j = 0; j < ny; j += 1) lift[i * ny + j] = railWetShare(Math.abs(strips[j].tilt)) * ((v * v) / (v * v + WATER.gravity * low)) * (low - depth(s, j));
  }
  let area = 0, longest = 0; const scales = strips.map((strip, j) => { const shares = Array.from({ length: nx }, (_, i) => wettedShare(depth(L - (i + 0.5) * ds, j) + lift[i * ny + j])); let wet = 0; for (const q of shares) wet += q * ds; area += wet * dy; longest = Math.max(longest, wet); const to = new Float64Array(nx); planingScales(shares, ds, shares.map(() => b), ct * ct, to); return to; });
  if (steep) steep.column = columnShare(longest, area);
  const relative = { x: 0, y: 0, z: v }, sum = { push: 0, moment: 0, still: 0, up: 0, side: 0 };
  strips.forEach((strip, j) => {
    // The low side is +x: a strip that falls toward +x faces down and toward −x.
    const normal = { x: -Math.sin(strip.tilt), y: -Math.cos(strip.tilt) * ct, z: Math.cos(strip.tilt) * st };
    for (let i = 0; i < nx; i += 1) {
      const d = depth(L - (i + 0.5) * ds, j); if (!(d + lift[i * ny + j] > -0.01)) continue;
      patchForce({ position: { x: 0, y: -d, z: 0 }, normal, area: ds * strip.wide, thickness }, { surfaceY: 0, wet: true, outsideDomain: false, slopeX: 0, slopeZ: 0, normalX: 0, normalY: 1, normalZ: 0, flowX: 0, flowY: 0, flowZ: 0 } as never,
        relative, Math.max(ds, longest), out, scales[j][i], 0, 0, arm === 'shipped' ? 0 : 1, lift[i * ny + j], -1, steep);
      const p = out.pressure, u = out.buoyancy, fx = p.x + u.x, fy = (p.y + u.y) / ct, h = out.buoyancyPoint.y + d;
      sum.push += Math.hypot(fx, fy); sum.up += p.y + u.y; sum.side -= fx; sum.moment += strip.x * fy - (strip.h * fx + h * u.x); sum.still += (strip.x * u.y) / ct - (strip.h + h) * u.x;
    }
  });
  return { push: sum.push, moment: sum.moment, at: sum.moment / sum.push / b, lambda: area / (b * b), lift: sum.up, side: sum.side, still: sum.still };
}
/** The draft at which `f` of the plate reaches `want`. */
export const solve = (want: number, f: (draft: number) => number): number => { let a = -0.5, b = 4; for (let i = 0; i < 40; i += 1) { const m = (a + b) / 2; if (f(m) < want) a = m; else b = m; } return (a + b) / 2; };
if (process.argv[1]?.includes('rolled')) {
  const E = process.env, nums = (s: string): number[] => s.split(',').map(Number), b = Number(E.B ?? 0.464), root = Math.sqrt(WATER.gravity * b), arms: Arm[] = ['shipped', 'on', 'wet'], f = (x: number, n = 2): string => x.toFixed(n);
  const speeds = E.V ? nums(E.V) : nums(E.CV ?? '10').map((c) => c * root), rolls = nums(E.ROLLS ?? '5,10,15');
  for (const v of speeds) for (const trim of nums(E.TRIMS ?? '6,12,18,24,30')) for (const dead of nums(E.DEAD ?? '0')) {
    if (E.MODE === 'load') {
      const load = Number(E.LOAD ?? 741);
      for (const roll of rolls) console.log(`Cv ${f(v / root, 1)} trim ${trim} V ${dead} roll ${String(roll).padStart(2)} | ` + arms.map((arm) => { const p = rolled(trim, roll, solve(load, (d) => rolled(trim, roll, d, v, b, arm, dead).lift), v, b, arm, dead), K = p.moment / (roll / D), law = (0.055 * load * b) / ((trim / D) * p.lambda); return `${arm}: lambda ${f(p.lambda)}, ${f(K / (load * b))} load b/rad (law ${f(law / (load * b))}, x${f(K / law)}), ${f((1000 * p.moment) / load, 0)} mm, side ${f(p.side / load)}`; }).join(' | '));
    } else for (const l of nums(E.LAMBDAS ?? '1,2,3,5')) console.log(`Cv ${f(v / root, 1)} trim ${String(trim).padStart(2)} lambda ${l} | ` + arms.map((arm) => `${arm} ` + rolls.map((roll) => { const p = rolled(trim, roll, solve(l, (d) => rolled(trim, roll, d, v, b, arm, dead).lambda), v, b, arm, dead); return `${f(p.at, 3)} (${f(p.at / (roll / D))}/rad)`; }).join(' ')).join(' | '));
  }
}
