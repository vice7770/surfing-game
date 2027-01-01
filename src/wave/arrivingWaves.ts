import { GRAVITY } from './dispersion';
import type { SeaState } from './SeaState';

/** The bed's roughness the tank runs with (Manning), s/m^(1/3): `ShallowWaterSolver`'s own. */
const MANNING = 0.02;
/** Metres a step across shore, and the quickest beat kept, rad/s: shorter ripples than 3 s are not the waves'. */
const STEP = 2, QUICKEST = 2;

/** The discrete Fourier transform of `re` + i `im` in place, for a length that is a power of two; `back` undoes it. */
export function fourier(re: Float64Array, im: Float64Array, back = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let half = 1; half < n; half *= 2) {
    const turn = ((back ? 1 : -1) * Math.PI) / half;
    for (let k = 0; k < half; k += 1) {
      const c = Math.cos(turn * k), s = Math.sin(turn * k);
      for (let i = k; i < n; i += 2 * half) {
        const j = i + half, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c;
        re[j] = re[i] - x; im[j] = im[i] - y;
        re[i] += x; im[i] += y;
      }
    }
  }
  if (back) for (let i = 0; i < n; i += 1) { re[i] /= n; im[i] /= n; }
}

/**
 * The water the linear sea has at `place` once it has run in from `referenceZ`, one round of `cycle` s: every beat at its own speed over the floor, and every crest faster the higher it
 * is. That is the Korteweg and de Vries equation told in time at each place, with the slope and the bed (El, Grimshaw and Kamchatnov 2007, J. Fluid Mech. 585, equation 2), here with the
 * sea's own speeds and the tank's bed. The sum of sines itself comes to the surfer otherwise than it goes in: crests steepen, fall apart and run each other over, and this is that, without
 * the tank. Returns the surface over the still water at equal times from 0.
 */
export function arrivingWater(sea: SeaState, depthAt: (z: number) => number, referenceZ: number, place: { x: number; z: number }, cycle: number): Float64Array {
  let n = 1024;
  while (cycle / n > 0.45) n *= 2;
  const dt = cycle / n, re = new Float64Array(n), im = new Float64Array(n), { components } = sea;
  for (const c of components) {
    if (c.kz <= 0) continue;
    const phase = c.kx * place.x + c.kz * referenceZ + c.phase;
    for (let i = 0; i < n; i += 1) re[i] += c.amplitude * Math.cos(phase - c.omega * dt * i);
  }
  fourier(re, im);
  const omega = (i: number) => ((i <= n / 2 ? i : i - n) * 2 * Math.PI) / cycle;
  for (let i = 0; i < n; i += 1) if (Math.abs(omega(i)) > QUICKEST) { re[i] = 0; im[i] = 0; }
  const ur = new Float64Array(n), ui = new Float64Array(n), mr = new Float64Array(n), mi = new Float64Array(n);
  /** What the crests' own push and the bed do to the spectrum over a metre: into `ur`, `ui`. */
  const push = (ar: Float64Array, ai: Float64Array, depth: number) => {
    ur.set(ar); ui.set(ai);
    fourier(ur, ui, true);
    const rub = (GRAVITY * MANNING * MANNING) / (2 * depth ** (7 / 3)), steepen = 3 / (4 * Math.sqrt(GRAVITY * depth) * depth);
    // Two real lists in one transform: the square's change and the bed's share.
    for (let i = 0; i < n; i += 1) { const u = ur[i]; ur[i] = u * u; ui[i] = u * Math.abs(u); }
    fourier(ur, ui);
    for (let i = 0; i <= n / 2; i += 1) {
      const j = (n - i) % n, w = omega(i), on = Math.abs(w) > QUICKEST ? 0 : 1;
      const pr = (ur[i] + ur[j]) / 2, pi = (ui[i] - ui[j]) / 2, qr = (ui[i] + ui[j]) / 2, qi = (ur[j] - ur[i]) / 2;
      const r = on * (-w * steepen * pi - rub * qr), q = on * (w * steepen * pr - rub * qi);
      ur[i] = r; ui[i] = q; ur[j] = r; ui[j] = i === j ? 0 : -q;
    }
  };
  const steps = Math.max(1, Math.ceil((place.z - referenceZ) / STEP)), step = (place.z - referenceZ) / steps, turnRe = new Float64Array(n), turnIm = new Float64Array(n);
  let told = Infinity;
  for (let s = 0; s < steps; s += 1) {
    const z = referenceZ + s * step, depth = depthAt(z + step / 2), grow = (depthAt(z) / depthAt(z + step)) ** 0.25;
    if (Math.abs(depth - told) > 1e-3) {
      told = depth;
      for (let i = 0; i < n; i += 1) { const w = Math.abs(omega(i)), turn = w > QUICKEST || w === 0 ? 0 : (Math.sign(omega(i)) * sea.waveNumberAt(w, depth) * step) / 2; turnRe[i] = Math.cos(turn); turnIm[i] = -Math.sin(turn); }
    }
    const turn = (much: number) => { for (let i = 0; i < n; i += 1) { const x = re[i] * turnRe[i] - im[i] * turnIm[i]; im[i] = much * (re[i] * turnIm[i] + im[i] * turnRe[i]); re[i] = much * x; } };
    turn(grow);
    push(re, im, depth);
    for (let i = 0; i < n; i += 1) { mr[i] = re[i] + (step / 2) * ur[i]; mi[i] = im[i] + (step / 2) * ui[i]; }
    push(mr, mi, depth);
    for (let i = 0; i < n; i += 1) { re[i] += step * ur[i]; im[i] += step * ui[i]; }
    turn(1);
  }
  fourier(re, im, true);
  return re;
}

/**
 * The waves in one round of water: every crest that is the highest within `apart` s, with its height over the lowest water in the `front` s before it, as the surfer meets it. In the order they come.
 */
export function wavesOf(water: Float64Array, cycle: number, apart: number, front: number, least: number): { crest: number; height: number }[] {
  const n = water.length, dt = cycle / n, at = (i: number) => water[((i % n) + n) % n], back = Math.round(front / dt), found: { crest: number; height: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const [a, b, c] = [at(i - 1), at(i), at(i + 1)];
    if (b < a || b <= c) continue;
    let low = b;
    for (let k = 1; k <= back; k += 1) low = Math.min(low, at(i - k));
    if (b - low >= least) found.push({ crest: (i + (0.5 * (a - c)) / (a - 2 * b + c)) * dt, height: b - low });
  }
  const kept: { crest: number; height: number }[] = [], far = (p: number, q: number) => { const d = Math.abs(p - q) % cycle; return Math.min(d, cycle - d); };
  for (const wave of [...found].sort((p, q) => q.height - p.height)) if (kept.every((o) => far(o.crest, wave.crest) >= apart)) kept.push(wave);
  return kept.sort((p, q) => p.crest - q.crest);
}
