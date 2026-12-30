/**
 * The hull law alone beside towed flat plates: a rectangular plate laid out in the game's own patches (`planingScales`, `patchForce`), towed steadily over still water, its deck dry. No surfer, no wave, no fins.
 * Coefficients on the wetted area (lift, drag, N / (1/2 rho V^2 lambda b^2)); the centre is that of the pushes on the bottom, in wetted lengths in front of the tail edge.
 * Beside it: Shuford 1957 (NACA TN 3939), eq. 23 and 25 and the four values of his Table I at three beams that the project's notes hold; Savitsky 1964. Env: V (m/s, default 6 and 9), B (the plate's beam, m, default 0.4).
 *   node_modules/.bin/rolldown docs/research/stability/wall-glide/tools/plates.ts -o <out>/plates.mjs --format esm --platform node && node <out>/plates.mjs
 */
import { STEEP_PLATE, WATER, columnShare, createPatchForce, patchForce, planingScales, savitskyLift, wettedShare } from '../../../../../src/physics/hullForces';
const D = 180 / Math.PI;
type Law = 'before' | 'cross' | 'on' | 'root';
/** One plate. */
export function plate(trim: number, lambda: number, v: number, b: number, law: Law): { lift: number; drag: number; push: number; at: number; still: number; draft: number } {
  const t = trim / D, stations = 48, L = 6 * b, ds = L / stations, out = createPatchForce(), draft = lambda * b * Math.sin(t), normal = { x: 0, y: -Math.cos(t), z: Math.sin(t) };
  const depths = Array.from({ length: stations }, (_, i) => draft - (L - (i + 0.5) * ds) * Math.sin(t)), shares = depths.map(wettedShare), scales = new Float64Array(stations), ahead = new Float64Array(stations);
  planingScales(shares, ds, shares.map(() => b), Math.cos(t) ** 2, scales, law === 'root' ? STEEP_PLATE.fall : 0.5, ahead, law !== 'before');
  const steep = law === 'before' ? undefined : { cross: true, column: law !== 'cross' ? columnShare(lambda * b, lambda * b * b) : 0 };
  let y = 0, z = 0, push = 0, moment = 0, still = 0;
  for (let i = 0; i < stations; i += 1) {
    const s = L - (i + 0.5) * ds;
    patchForce({ position: { x: 0, y: -depths[i], z: s * Math.cos(t) }, normal, area: ds * b, thickness: 0.05 }, { surfaceY: 0, wet: true, outsideDomain: false, slopeX: 0, slopeZ: 0, normalX: 0, normalY: 1, normalZ: 0, flowX: 0, flowY: 0, flowZ: 0 } as never,
      { x: 0, y: 0, z: v }, lambda * b, out, scales[i], 0, 0, law === 'on' || law === 'root' ? 1 : 0, 0, -1, steep);
    const { pressure: p, buoyancy: u, friction: f } = out, n = -(p.y + u.y) * normal.y - (p.z + u.z) * normal.z;
    push += n; moment += n * s - ahead[i] * out.rootShare * (p.y * normal.y + p.z * normal.z); still += u.y; y += p.y + u.y + f.y; z += p.z + u.z + f.z;
  }
  const q = 0.5 * WATER.density * v * v * lambda * b * b;
  return { lift: y / q, drag: -z / q, push: push / q, at: moment / push / (lambda * b), still: still / q, draft };
}
/** Shuford's eq. 23 (lift) and 25 (centre) for a flat plate at high speed: the linear part at 7/8, the cross-flow at 1/2 of the wetted length. */
export function shuford(trim: number, lambda: number, c = 4 / 3): { lift: number; at: number } {
  const t = trim / D, A = 1 / lambda, linear = ((Math.PI / 2) * A * t * Math.cos(t) ** 2) / (1 + A), cross = c * Math.sin(t) ** 2 * Math.cos(t);
  return { lift: (linear + cross) * Math.cos(t), at: (0.875 * linear + 0.5 * cross) / (linear + cross) };
}
export const savitskyCentre = (lambda: number, cv: number): number => 0.75 - 1 / ((5.21 * cv * cv) / (lambda * lambda) + 2.39);
/** TN 3939, Table I, taken to three beams wet (the notes of 14 November 2026). */
export const TOWED = { 12: 0.133, 18: 0.214, 24: 0.303, 30: 0.369 } as Record<number, number>;
if (process.argv[1]?.includes('plates')) {
  const b = Number(process.env.B ?? 0.4), f = (x: number, n = 3): string => x.toFixed(n);
  console.log(`High speed (the standing pressure is nothing), ${b} m wide, 30 m/s: lift before | after | towed | Shuford eq. 23, sharp edge | rounded, 1.15`);
  for (const trim of [4, 6, 8, 12, 18, 24, 30, 34]) for (const l of [1, 2, 3, 4, 5]) { const a = plate(trim, l, 30, b, 'before'), c = plate(trim, l, 30, b, 'on'); console.log(`${String(trim).padStart(3)} ${l} | ${f(a.lift)} | ${f(c.lift)} | ${l === 3 && TOWED[trim] ? f(TOWED[trim]) : '  -  '} | ${f(shuford(trim, l).lift)} | ${f(shuford(trim, l, STEEP_PLATE.cross).lift)} || centre ${f(a.at, 2)} ${f(c.at, 2)} Shuford ${f(shuford(trim, l).at, 2)} || drag/lift ${f(a.drag / a.lift)} ${f(c.drag / c.lift)} tan ${f(Math.tan(trim / D))}`); }
  if (process.env.EDGE) {
    // The bottom's push on the wetted area at high speed, shares of Shuford's eq. 23 with the same rounded edge (1.15): before and with the repair, from a quarter of a beam wet; in brackets the repair over his sharp edge.
    for (const trim of [4, 8, 12, 18, 24, 30, 34]) console.log(`| ${trim} | ${[0.25, 0.5, 1, 2, 3, 5].map((l) => { const u = shuford(trim, l, 1.15).lift, w = shuford(trim, l).lift, c = plate(trim, l, 60, b, 'on').lift; return `${f(plate(trim, l, 60, b, 'before').lift / u, 2)} → ${f(c / u, 2)} (${f(c / w, 2)})`; }).join(' | ')} |`);
    process.exit(0);
  }
  if (process.env.TABLE) {
    // The README's table: at one speed, lift, drag and the centre, ours before and after beside the fits.
    const v = Number(process.env.TABLE), cv = v / Math.sqrt(WATER.gravity * b);
    for (const trim of [4, 6, 8, 12, 18, 24, 30]) for (const l of [1, 3, 5]) { const a = plate(trim, l, v, b, 'before'), c = plate(trim, l, v, b, 'on'), s = savitskyLift(trim, l, cv), u = shuford(trim, l), still = s.buoyant / l; console.log(`| ${trim} | ${l} | ${f(a.lift)} | ${f(c.lift)} | ${trim <= 15 && l <= 4 ? f(s.total / l) : '-'} | ${f(u.lift + still)} | ${f(a.drag)} | ${f(c.drag)} | ${f((u.lift + still) * Math.tan(trim / D))} | ${f(a.at, 2)} | ${f(c.at, 2)} | ${f(savitskyCentre(l, cv), 2)} | ${f((u.lift * u.at + still / 3) / (u.lift + still), 2)} |`); }
    process.exit(0);
  }
  for (const v of (process.env.V ?? '6,9').split(',').map(Number)) {
    const cv = v / Math.sqrt(WATER.gravity * b);
    console.log(`\n${v} m/s, ${b} m wide, Cv ${f(cv, 2)}: lift before | cross-flow alone | both | Savitsky 1964 (to 15 degrees, 4 beams) || of it standing pressure: before, both, Savitsky || centre before, both, Savitsky || tail under, m`);
    for (const trim of [4, 6, 8, 12, 15, 18, 24, 30]) for (const l of [1, 2, 3, 4, 5]) { const a = plate(trim, l, v, b, 'before'), x = plate(trim, l, v, b, 'cross'), c = plate(trim, l, v, b, 'on'), s = savitskyLift(trim, l, cv); console.log(`${String(trim).padStart(3)} ${l} | ${f(a.lift)} | ${f(x.lift)} | ${f(c.lift)} | ${f(s.total / l)} || ${f(a.still)} ${f(c.still)} ${f(s.buoyant / l)} || ${f(a.at, 2)} ${f(c.at, 2)} ${f(savitskyCentre(l, cv), 2)} || ${f(a.draft, 2)}`); }
  }
}
