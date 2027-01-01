import { GRAVITY } from './dispersion';
import { MADSEN_SORENSEN_B } from './BoussinesqSolver';

/**
 * Waves that keep their form, as the sea's own equations have them (Madsen & Sørensen 1992 with the full shallow-water fluxes, `BoussinesqSolver`), on a level
 * floor `depth` m deep. A wave that runs at c without changing carries q = c η, and its surface obeys
 *
 *   D η'' = C + c² d η / (d + η) − g (d η + η²/2),   D = (α c² − B g d) d²,   α = B + 1/3.
 *
 * C = 0 and a wave alone: its crest H gives its speed, c² = g (d H²/2 + H³/6) / (d (H − d ln(1 + H/d))).
 */
export function solitarySpeed(height: number, depth: number, g = GRAVITY): number {
  const r = height / depth;
  if (!(r > 1e-6)) return Math.sqrt(g * depth);
  // H − d ln(1 + H/d), by its series where the difference would lose its digits.
  const lost = r < 1e-2 ? depth * r * r * (1 / 2 - r / 3 + (r * r) / 4 - (r * r * r) / 5) : height - depth * Math.log1p(r);
  return Math.sqrt((g * ((depth * height * height) / 2 + height ** 3 / 6)) / (depth * lost));
}

/** One wave alone: its surface over the still water at equal steps of `step` m from the crest outward, until it is `least` of its height. */
export function solitaryShape(height: number, depth: number, step = 0.25, least = 1e-4, g = GRAVITY): { speed: number; step: number; eta: Float64Array } {
  const c = solitarySpeed(height, depth, g), d = depth, D = ((MADSEN_SORENSEN_B + 1 / 3) * c * c - MADSEN_SORENSEN_B * g * d) * d * d;
  const force = (eta: number) => ((c * c * d * eta) / (d + eta) - g * (d * eta + (eta * eta) / 2)) / D;
  // The slope belongs to the height (the first integral), so the far end can't run away as it does when the second-order law is marched.
  const slope = (eta: number) => {
    const r = eta / d, lost = r < 1e-2 ? d * r * r * (1 / 2 - r / 3 + (r * r) / 4 - (r * r * r) / 5) : eta - d * Math.log1p(r);
    return -Math.sqrt(Math.max(0, (2 / D) * (c * c * d * lost - g * ((d * eta * eta) / 2 + eta ** 3 / 6))));
  };
  const out = [height];
  // Off the crest, where the slope is nought, the first step is the curvature's.
  let eta = height + (force(height) * step * step) / 2;
  while (eta > least * height && out.length < 20000) {
    out.push(eta);
    const k1 = slope(eta), k2 = slope(eta + (step / 2) * k1), k3 = slope(eta + (step / 2) * k2), k4 = slope(eta + step * k3);
    eta += (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return { speed: c, step, eta: Float64Array.from(out) };
}
