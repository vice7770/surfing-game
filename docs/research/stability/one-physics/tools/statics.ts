// 3.9k phase 1 (docs/research/stability/one-physics/REGISTRATION.md §3): static float of the prone rider and board on still water, with the game's own shape, prone places and
// part-sphere wet law (AttachedRider.applyWater: wet between the surface and the deck). Not a game process: no stepping.
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { riderPose, riderPartMasses, riderPartVolumes, deckHeight } from '../../../../../src/physics/riderPosture';
import { REFERENCE_BOARD, REFERENCE_RIDER } from '../../../../../src/physics/boardReference';
const RHO = 1025, G = 9.81;
const shape = buildBoardShape(REFERENCE_BOARD, 12, 4, 'flat');
const L = shape.length;
function frac(depth: number, r: number) { if (depth <= -r) return 0; if (depth >= r) return 1; const w = depth + r; return (w * w * (3 * r - w)) / (4 * r * r * r); }
type Part = { x: number; y: number; z: number; m: number; v: number; deck: boolean };
function bodyParts(shift: number, lower: number[] | null): Part[] {
  const pose = riderPose(shape, 'prone', 'regular');
  const ms = riderPartMasses(REFERENCE_RIDER.mass), vs = riderPartVolumes(REFERENCE_RIDER.mass);
  const out: Part[] = [];
  for (let i = 0; i < 7; i++) {
    const z0 = pose.parts[i * 3 + 2];
    const z = z0 + shift;
    const h = pose.parts[i * 3 + 1] - deckHeight(shape, z0) + (lower ? lower[i] : 0);
    out.push({ x: pose.parts[i * 3], y: deckHeight(shape, z) + h, z, m: ms[i], v: vs[i], deck: Math.abs(z) < L / 2 });
  }
  return out;
}
// Board frame -> world for pitch th (nose up +) and heave y0 (board frame origin height); rotation about x.
function toWorld(p: { y: number; z: number }, th: number, y0: number) { const c = Math.cos(th), s = Math.sin(th); return { y: y0 + p.y * c + p.z * s, z: p.z * c - p.y * s }; }
function forces(th: number, y0: number, parts: Part[]) {
  let F = 0, M = 0, Fb = 0, Fbody = 0;
  // weight: board at its CoM, rider parts
  const cb = toWorld({ y: shape.centerOfMass.y, z: shape.centerOfMass.z }, th, y0);
  F -= shape.mass * G; M -= shape.mass * G * cb.z; // moment about origin, about x: nose-up + is force up at +z
  for (const p of parts) { const w = toWorld(p, th, y0); F -= p.m * G; M -= p.m * G * w.z; }
  // board buoyancy: each patch as a vertical column from bottom to deck (in board frame), wet fraction of the column
  for (const pa of shape.patches) {
    const bot = toWorld({ y: pa.position.y, z: pa.position.z }, th, y0), top = toWorld({ y: pa.position.y + pa.thickness, z: pa.position.z }, th, y0);
    const wet = Math.max(0, Math.min(1, (0 - bot.y) / Math.max(1e-9, top.y - bot.y)));
    const f = RHO * G * pa.volume * wet; F += f; Fb += f; M += f * (bot.z + top.z) / 2;
  }
  for (const p of parts) {
    const w = toWorld(p, th, y0); const r = Math.cbrt((3 * p.v) / (4 * Math.PI));
    let deckY = -Infinity; if (p.deck) deckY = toWorld({ y: deckHeight(shape, p.z), z: p.z }, th, y0).y;
    const bottom = Math.min(0, deckY);
    const wet = frac(0 - w.y, r) - (Number.isFinite(bottom) ? frac(bottom - w.y, r) : 0);
    const f = RHO * G * p.v * wet; F += f; Fbody += f; M += f * w.z;
  }
  return { F, M, Fb, Fbody };
}
function solve(parts: Part[]) {
  let th = 0.05, y0 = -0.1;
  for (let it = 0; it < 600; it++) {
    const e = 1e-5, a = forces(th, y0, parts), b = forces(th + e, y0, parts), c = forces(th, y0 + e, parts);
    const J = [[(b.F - a.F) / e, (c.F - a.F) / e], [(b.M - a.M) / e, (c.M - a.M) / e]];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const dth = (-a.F * J[1][1] + a.M * J[0][1]) / det, dy = (-a.M * J[0][0] + a.F * J[1][0]) / det;
    const k = it < 100 ? 0.3 : 1; th += k * Math.max(-0.02, Math.min(0.02, dth)); y0 += k * Math.max(-0.02, Math.min(0.02, dy));
  }
  const f = forces(th, y0, parts);
  const nose = toWorld({ y: shape.curves.rocker(1), z: L / 2 }, th, y0).y, tail = toWorld({ y: shape.curves.rocker(0), z: -L / 2 }, th, y0).y;
  const mid = toWorld({ y: shape.curves.rocker(0.5), z: 0 }, th, y0).y;
  return { pit: +(th * 180 / Math.PI).toFixed(2), noseCm: +(nose * 100).toFixed(1), midCm: +(mid * 100).toFixed(1), tailCm: +(tail * 100).toFixed(1), boardN: +f.Fb.toFixed(0), bodyN: +f.Fbody.toFixed(0), resF: +f.F.toFixed(2), resM: +f.M.toFixed(2) };
}
console.log('board CoM', shape.centerOfMass, 'volume', shape.volume, 'nose rocker', shape.curves.rocker(1), 'deck mid', deckHeight(shape, 0));
for (const s of [0, 0.03, 0.05, 0.1, 0.15]) console.log('shift', s, JSON.stringify(solve(bodyParts(s, null))));
// usage: rolldown statics.ts -o statics.mjs --format esm --platform node && node statics.mjs
// level-with-nose-out: what body force would that float need? board at pitch 0 with nose bottom at +2.5 cm
const zN = L / 2; const y0 = 0.025 - shape.curves.rocker(1);
const need = forces(0, y0, bodyParts(0, null));
console.log('level, nose +2.5 cm: total force residual', need.F.toFixed(0), 'N; board', need.Fb.toFixed(0), 'body', need.Fbody.toFixed(0), '; rider+board weight', ((REFERENCE_RIDER.mass + shape.mass) * G).toFixed(0));
for (const s of [0, 0.05, 0.1, 0.15, 0.2]) { const f = forces(0, y0, bodyParts(s, null)); console.log('  level nose+2.5 shift', s, 'body', f.Fbody.toFixed(0), 'board', f.Fb.toFixed(0), 'short by', (-f.F).toFixed(0), 'N'); }

// upper bound: level board, nose +h; body volume = a slab over the board's whole planform between deck and surface, plus both legs fully wet
for (const h of [0.02, 0.05]) {
  const y0b = h - shape.curves.rocker(1); let slab = 0, board = 0;
  for (const pa of shape.patches) { const deckY = y0b + pa.position.y + pa.thickness; if (deckY < 0) slab += pa.area * (-deckY); const bot = y0b + pa.position.y; board += pa.volume * Math.max(0, Math.min(1, -bot / pa.thickness)); }
  const legs = 2 * riderPartVolumes(REFERENCE_RIDER.mass)[5];
  const need = (REFERENCE_RIDER.mass + shape.mass) / RHO;
  console.log(`bound nose +${h*100} cm level: board ${(board*1000).toFixed(1)} L + deck slab over whole planform ${(slab*1000).toFixed(1)} L + legs ${(legs*1000).toFixed(1)} L = ${((board+slab+legs)*1000).toFixed(1)} L; need ${(need*1000).toFixed(1)} L`);
}
// with the place free: the shift that levels it, and the nose there
let lo = -0.3, hi = 0.6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; const r = solve(bodyParts(m, null)); if (r.pit > 0) lo = m; else hi = m; }
console.log('level at shift', lo.toFixed(3), JSON.stringify(solve(bodyParts(lo, null))));
