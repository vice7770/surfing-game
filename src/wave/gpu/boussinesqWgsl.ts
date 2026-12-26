import { FROUDE_CAP, MADSEN_SORENSEN_B } from '../BoussinesqSolver';
import { FACE_SLOPE } from '../breakingAge';

/**
 * WGSL for the stage 2 step on the GPU (plan P6). Every kernel mirrors the CPU
 * reference in `ShallowWaterSolver` and `BoussinesqSolver` line for line, in
 * 32-bit floats. All per-cell fields share one storage buffer, field k at
 * offset k·N, so each kernel binds three buffers: the fields, the per-row and
 * per-column grid, and the sea components for the relaxation zone.
 */
export const FIELD = {
  H: 0, QX: 1, QZ: 2, BED: 3, STILL: 4, MASK: 5, PBAR: 6, QBAR: 7, RATEH: 8, RATEQX: 9, RATEQZ: 10, U: 11, W: 12, ETA: 13,
  XHW: 14, XHE: 15, XETAW: 16, XETAE: 17, XUW: 18, XUE: 19, XWW: 20, XWE: 21,
  ZHS: 22, ZHN: 23, ZETAS: 24, ZETAN: 25, ZWS: 26, ZWN: 27, ZUS: 28, ZUN: 29,
  HALF: 30, SRCX: 31, SRCZ: 32, PREDX: 33, PREDZ: 34, STARTP: 35, STARTQ: 36,
  STRENGTH: 37, AGE: 38, NEXTSTRENGTH: 39, NEXTAGE: 40, NU: 41, VISCX: 42, VISCZ: 43, SHEAR: 44,
  DDX: 45, DDZ: 46, WET: 47, TC: 48, TR: 49, WEIGHT: 50, RISE: 51, HOLD: 52, ONSET: 53, JOIN: 54, END: 55,
} as const;
export const FIELD_COUNT = 56;

/** Grid buffer layout: x centres (nx), then per row: z centre, dz, below, above, gap. */
export const ROW_STRIDE = 5;
/** Sea component layout: amplitude, kx, kz, speedX, speedZ, phase at the frame's start, omega, unused. */
export const COMPONENT_STRIDE = 8;

/** Params uniform, as 32-bit words (see `writeParams`). */
export const PARAM_WORDS = 32;

/** The eddy-viscosity terms of the currents in fields `P` and `Q`; `out` writes them, `vx` and `vz`. */
const viscous = (name: string, P: number, Q: number, out: string) => /* wgsl */ `@compute @workgroup_size(64) fn ${name}(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let nx = P.nx; let ix = i % nx; let iz = i / nx;
  let nu = at(${FIELD.NU}u, i);
  let periodic = P.boundary == PERIODIC;
  let pEdge = select(1.0, -1.0, P.boundary == WALL);
  let hasL = ix > 0u || periodic; let hasR = ix < nx - 1u || periodic;
  let l = select(i - ix + nx - 1u, i - 1u, ix > 0u); let r = select(i - ix, i + 1u, ix < nx - 1u);
  let nuL = select(nu, 0.5 * (nu + at(${FIELD.NU}u, l)), hasL); let nuR = select(nu, 0.5 * (nu + at(${FIELD.NU}u, r)), hasR);
  let pi = at(${P}u, i);
  let pL = select(pEdge * pi, at(${P}u, l), hasL); let pR = select(pEdge * pi, at(${P}u, r), hasR);
  var vx = (nuR * (pR - pi) - nuL * (pi - pL)) / (P.dx * P.dx);
  let m = belowr(iz); let p = abover(iz);
  let hasD = iz > 0u; let hasU = iz < P.nz - 1u;
  let dn = select(i, i - nx, hasD); let upc = select(i, i + nx, hasU);
  let nuD = select(nu, 0.5 * (nu + at(${FIELD.NU}u, dn)), hasD); let nuU = select(nu, 0.5 * (nu + at(${FIELD.NU}u, upc)), hasU);
  let qi = at(${Q}u, i);
  let qD = select(-qi, at(${Q}u, dn), hasD); let qU = select(-qi, at(${Q}u, upc), hasU);
  var vz = (nuU * (qU - qi) / p - nuD * (qi - qD) / m) * (2.0 / (m + p));
  vx += 0.5 * ddz(${FIELD.SHEAR}u, ix, iz, true);
  vz += 0.5 * ddx(${FIELD.SHEAR}u, ix, iz, true);
${out}}
`;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/**
 * The shader. `periodic` (a solver periodic along shore, barrel-gpu 2026-11-06) adds the rows' cyclic solve; without it the
 * text is the shader as before, so the spots with walls or open edges compile exactly what they did. `sharpCrests` (the
 * solver's own, canyon-reef 2026-12-23) reads the water's faces across shore to third order, unlimited where the cell
 * disperses; without it the text is again the shader as before. `halves` adds the breaking's mixing in two halves
 * (`HALF_KERNELS`; `BoussinesqSolver.mixesTwice`).
 */
export function boussinesqWgsl(periodic = false, sharpCrests = false, halves = false): string {
  const B = MADSEN_SORENSEN_B;
  const ALPHA = B + 1 / 3;
  // A field's half slope toward its cell's south and north face: one for both (`shz`), or each its own (`shS`, `shN`).
  const south = (slope: string) => slope + (sharpCrests ? 'S' : 'z'), north = (slope: string) => slope + (sharpCrests ? 'N' : 'z');
  return /* wgsl */ `
struct Params {
  nx: u32, nz: u32, n: u32, boundary: u32,
  dx: f32, dt: f32, g: f32, dryDepth: f32,
  manning: f32, restLevel: f32, onset: f32, endShare: f32,
  transition: f32, mixing: f32, dispersive: u32, breaks: u32,
  components: u32, zoneFirst: u32, zoneRows: u32, tau: f32,
  feedSlots: u32, feedComponents: u32, diagonalJoin: f32, onsetField: u32,
  joinField: u32, endField: u32, pad6: f32, pad7: f32,
  pad8: f32, pad9: f32, pad10: f32, pad11: f32,
};

@group(0) @binding(0) var<storage, read_write> F: array<f32>;
@group(0) @binding(1) var<storage, read> G: array<f32>;
@group(0) @binding(2) var<storage, read> S: array<f32>;
@group(0) @binding(3) var<uniform> P: Params;
@group(0) @binding(4) var<storage, read> D: array<f32>;

const WALL: u32 = 0u;
const PERIODIC: u32 = 1u;
const OPEN: u32 = 2u;
const ALPHA: f32 = ${f(ALPHA)};
const BCOEF: f32 = ${f(B)};
const DISPERSIVE_DEPTH: f32 = 0.05;
const SWITCH_RATIO: f32 = 0.8;
const SWITCH_FROUDE: f32 = 2.0;
const BREAKING_DEPTH: f32 = 0.05;
const FROUDE_CAP: f32 = ${f(FROUDE_CAP.froude)};
const FROUDE_WET_DEPTH: f32 = ${f(FROUDE_CAP.wetDepth)};
const MAX_EDDY: f32 = 0.3;

fn at(field: u32, i: u32) -> f32 { return F[field * P.n + i]; }
fn put(field: u32, i: u32, value: f32) { F[field * P.n + i] = value; }
fn xc(ix: u32) -> f32 { return G[ix]; }
fn rowG(iz: u32, k: u32) -> f32 { return G[P.nx + iz * ${ROW_STRIDE}u + k]; }
fn zcen(iz: u32) -> f32 { return rowG(iz, 0u); }
fn dzr(iz: u32) -> f32 { return rowG(iz, 1u); }
fn belowr(iz: u32) -> f32 { return rowG(iz, 2u); }
fn abover(iz: u32) -> f32 { return rowG(iz, 3u); }
fn gapr(iz: u32) -> f32 { return rowG(iz, 4u); }

// A neighbour's value along x with the ghost rule: wrap (periodic), mirror negated when odd (wall), extend (open).
fn nbx(field: u32, ix: i32, iz: u32, odd: bool) -> f32 {
  let nx = i32(P.nx);
  if (ix >= 0 && ix < nx) { return at(field, iz * P.nx + u32(ix)); }
  if (P.boundary == PERIODIC) { return at(field, iz * P.nx + u32((ix + nx) % nx)); }
  let edge = select(u32(nx - 1), 0u, ix < 0);
  let v = at(field, iz * P.nx + edge);
  return select(v, -v, odd && P.boundary == WALL);
}
// Along z, walls at both ends: mirror, negated when odd.
fn nbz(field: u32, ix: u32, iz: i32, odd: bool) -> f32 {
  let nz = i32(P.nz);
  if (iz >= 0 && iz < nz) { return at(field, u32(iz) * P.nx + ix); }
  let edge = select(u32(nz - 1), 0u, iz < 0);
  let v = at(field, edge * P.nx + ix);
  return select(v, -v, odd);
}
fn ddx(field: u32, ix: u32, iz: u32, odd: bool) -> f32 {
  return (nbx(field, i32(ix) + 1, iz, odd) - nbx(field, i32(ix) - 1, iz, odd)) / (2.0 * P.dx);
}
fn ddxx(field: u32, ix: u32, iz: u32, odd: bool) -> f32 {
  return (nbx(field, i32(ix) + 1, iz, odd) - 2.0 * at(field, iz * P.nx + ix) + nbx(field, i32(ix) - 1, iz, odd)) / (P.dx * P.dx);
}
fn ddz(field: u32, ix: u32, iz: u32, odd: bool) -> f32 {
  let m = belowr(iz); let p = abover(iz); let s = m + p;
  return (m / (p * s)) * nbz(field, ix, i32(iz) + 1, odd) - (p / (m * s)) * nbz(field, ix, i32(iz) - 1, odd) + ((p - m) / (p * m)) * at(field, iz * P.nx + ix);
}
fn ddzz(field: u32, ix: u32, iz: u32, odd: bool) -> f32 {
  let m = belowr(iz); let p = abover(iz); let s = m + p;
  let wp = 2.0 / (p * s); let wm = 2.0 / (m * s);
  return wp * nbz(field, ix, i32(iz) + 1, odd) + wm * nbz(field, ix, i32(iz) - 1, odd) - (wp + wm) * at(field, iz * P.nx + ix);
}
// Mixed derivatives as the CPU composes them: ∂x of a z-derivative (z parity inside, x parity outside), and ∂z of an x-derivative.
fn dzAt(field: u32, ix: i32, iz: u32, oddZ: bool, oddX: bool) -> f32 {
  let nx = i32(P.nx);
  if (ix >= 0 && ix < nx) { return ddz(field, u32(ix), iz, oddZ); }
  if (P.boundary == PERIODIC) { return ddz(field, u32((ix + nx) % nx), iz, oddZ); }
  let edge = select(u32(nx - 1), 0u, ix < 0);
  let v = ddz(field, edge, iz, oddZ);
  return select(v, -v, oddX && P.boundary == WALL);
}
fn dxOfDz(field: u32, ix: u32, iz: u32, oddZ: bool, oddX: bool) -> f32 {
  return (dzAt(field, i32(ix) + 1, iz, oddZ, oddX) - dzAt(field, i32(ix) - 1, iz, oddZ, oddX)) / (2.0 * P.dx);
}
fn dxAt(field: u32, ix: u32, iz: i32, oddX: bool, oddZ: bool) -> f32 {
  let nz = i32(P.nz);
  if (iz >= 0 && iz < nz) { return ddx(field, ix, u32(iz), oddX); }
  let edge = select(u32(nz - 1), 0u, iz < 0);
  let v = ddx(field, ix, edge, oddX);
  return select(v, -v, oddZ);
}
fn dzOfDx(field: u32, ix: u32, iz: u32, oddX: bool, oddZ: bool) -> f32 {
  let m = belowr(iz); let p = abover(iz); let s = m + p;
  return (m / (p * s)) * dxAt(field, ix, i32(iz) + 1, oddX, oddZ) - (p / (m * s)) * dxAt(field, ix, i32(iz) - 1, oddX, oddZ) + ((p - m) / (p * m)) * ddx(field, ix, iz, oddX);
}

fn cellOf(id: vec3<u32>) -> u32 { return id.x; }
// Row solves run one row per lane. Transpose only their dead face fields so neighbouring lanes use neighbouring addresses.
fn rowScratch(ix: u32, iz: u32) -> u32 { return ix * P.nz + iz; }

// Monotonized-central limited slope.
fn limited(back: f32, forward: f32) -> f32 {
  if (back * forward <= 0.0) { return 0.0; }
  let m = min(abs(0.5 * (back + forward)), min(2.0 * abs(back), 2.0 * abs(forward)));
  return select(-m, m, back > 0.0);
}

${sharpCrests ? `// Half the third-order slope toward the face on near's side, limited unless free (ShallowWaterSolver.thirdOrder).
fn thirdOrder(far: f32, near: f32, free: bool) -> f32 {
  let slope = (far + 2.0 * near) / 3.0;
  if (free) { return 0.5 * slope; }
  if (far * near <= 0.0) { return 0.0; }
  let m = 0.5 * min(min(2.0 * abs(far), 2.0 * abs(near)), abs(slope));
  return select(-m, m, near > 0.0);
}

` : ''}struct Flux { mass: f32, normal: f32, tangent: f32, left: f32, right: f32 };

// HLL with Audusse hydrostatic reconstruction (ShallowWaterSolver.interfaceFlux).
fn hll(hL: f32, etaL: f32, uL: f32, vL: f32, hR: f32, etaR: f32, uR: f32, vR: f32) -> Flux {
  let g = P.g;
  var out: Flux;
  let bedStar = max(etaL - hL, etaR - hR);
  let hLs = max(0.0, etaL - bedStar);
  let hRs = max(0.0, etaR - bedStar);
  out.left = 0.5 * g * (hL * hL - hLs * hLs);
  out.right = 0.5 * g * (hR * hR - hRs * hRs);
  if (hLs <= 0.0 && hRs <= 0.0) { out.mass = 0.0; out.normal = 0.0; out.tangent = 0.0; return out; }
  let cL = sqrt(g * hLs);
  let cR = sqrt(g * hRs);
  var sL: f32; var sR: f32;
  if (hLs <= 0.0) { sL = uR - 2.0 * cR; sR = uR + cR; }
  else if (hRs <= 0.0) { sL = uL - cL; sR = uL + 2.0 * cL; }
  else { sL = min(uL - cL, uR - cR); sR = max(uL + cL, uR + cR); }
  let massL = hLs * uL; let massR = hRs * uR;
  let normalL = massL * uL + 0.5 * g * hLs * hLs;
  let normalR = massR * uR + 0.5 * g * hRs * hRs;
  let tangentL = massL * vL; let tangentR = massR * vR;
  if (sL >= 0.0) { out.mass = massL; out.normal = normalL; out.tangent = tangentL; return out; }
  if (sR <= 0.0) { out.mass = massR; out.normal = normalR; out.tangent = tangentR; return out; }
  let inv = 1.0 / (sR - sL);
  out.mass = (sR * massL - sL * massR + sL * sR * (hRs - hLs)) * inv;
  out.normal = (sR * normalL - sL * normalR + sL * sR * (massR - massL)) * inv;
  out.tangent = (sR * tangentL - sL * tangentR + sL * sR * (hRs * vR - hLs * vL)) * inv;
  return out;
}

// K1: the step's start: P and Q kept for the predictor's memory, velocities, surface, wet cells.
@compute @workgroup_size(64) fn begin(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let h = at(${FIELD.H}u, i);
  let wet = h > P.dryDepth;
  put(${FIELD.STARTP}u, i, at(${FIELD.QX}u, i));
  put(${FIELD.STARTQ}u, i, at(${FIELD.QZ}u, i));
  put(${FIELD.U}u, i, select(0.0, at(${FIELD.QX}u, i) / h, wet));
  put(${FIELD.W}u, i, select(0.0, at(${FIELD.QZ}u, i) / h, wet));
  put(${FIELD.ETA}u, i, h + at(${FIELD.BED}u, i));
  put(${FIELD.WET}u, i, select(0.0, 1.0, h > DISPERSIVE_DEPTH && at(${FIELD.STILL}u, i) > DISPERSIVE_DEPTH));
}

fn wetAt(ix: i32, iz: i32) -> f32 {
  let nx = i32(P.nx); let nz = i32(P.nz);
  var cx = ix; var cz = clamp(iz, 0, nz - 1);
  if (cx < 0) { cx = select(0, cx + nx, P.boundary == PERIODIC); }
  if (cx >= nx) { cx = select(nx - 1, cx - nx, P.boundary == PERIODIC); }
  return at(${FIELD.WET}u, u32(cz) * P.nx + u32(cx));
}

// K2: the dispersive mask (BoussinesqSolver.updateMask): every cell the stencils reach is wet, within the Tonelli–Petti ratio
// (crest and trough), subcritical, and outside a jet's plunge zone.
@compute @workgroup_size(64) fn mask(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i32(i % P.nx); let iz = i32(i / P.nx);
  let h = at(${FIELD.H}u, i); let p = at(${FIELD.QX}u, i); let q = at(${FIELD.QZ}u, i);
  let weak = !(at(${FIELD.HOLD}u, i) > 0.0) && abs(h - at(${FIELD.STILL}u, i)) <= SWITCH_RATIO * at(${FIELD.STILL}u, i)
    && p * p + q * q <= SWITCH_FROUDE * SWITCH_FROUDE * P.g * h * h * h;
  var dispersing = at(${FIELD.WET}u, i) > 0.0 && weak;
  for (var k = -2; k <= 2; k++) { dispersing = dispersing && wetAt(ix + k, iz) > 0.0 && wetAt(ix, iz + k) > 0.0; }
  for (var a = -1; a <= 1; a++) { for (var b = -1; b <= 1; b++) { dispersing = dispersing && wetAt(ix + a, iz + b) > 0.0; } }
  put(${FIELD.MASK}u, i, select(0.0, 1.0, dispersing && P.dispersive == 1u));
}

// K3: P̄ and Q̄ (BoussinesqSolver.modifiedFluxes).
@compute @workgroup_size(64) fn modified(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  let p = at(${FIELD.QX}u, i); let q = at(${FIELD.QZ}u, i);
  if (at(${FIELD.MASK}u, i) <= 0.0) { put(${FIELD.PBAR}u, i, p); put(${FIELD.QBAR}u, i, q); return; }
  let d = at(${FIELD.STILL}u, i); let dx = at(${FIELD.DDX}u, i); let dz = at(${FIELD.DDZ}u, i);
  let pxx = ddxx(${FIELD.QX}u, ix, iz, true);
  let px = ddx(${FIELD.QX}u, ix, iz, true);
  let qy = ddz(${FIELD.QZ}u, ix, iz, true);
  let qxy = dxOfDz(${FIELD.QZ}u, ix, iz, true, false);
  let qx = ddx(${FIELD.QZ}u, ix, iz, false);
  put(${FIELD.PBAR}u, i, p - ALPHA * d * d * (pxx + qxy) - d * dx * (px / 3.0 + qy / 6.0) - d * dz * qx / 6.0);
  let qyy = ddzz(${FIELD.QZ}u, ix, iz, true);
  let pxy = dzOfDx(${FIELD.QX}u, ix, iz, true, false);
  let py = ddz(${FIELD.QX}u, ix, iz, false);
  put(${FIELD.QBAR}u, i, q - ALPHA * d * d * (qyy + pxy) - d * dz * (qy / 3.0 + px / 6.0) - d * dx * py / 6.0);
}

// K4: MC-limited faces advanced half a step by the Hancock predictor (ShallowWaterSolver.predictFaces).
@compute @workgroup_size(64) fn predict(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let nx = P.nx; let ix = i % nx; let iz = i / nx;
  let halfDt = 0.5 * P.dt; let g = P.g;
  let periodic = P.boundary == PERIODIC; let wallX = P.boundary == WALL;
  let hasLeft = ix > 0u || periodic; let hasRight = ix < nx - 1u || periodic;
  let left = select(i - ix + nx - 1u, i - 1u, ix > 0u);
  let right = select(i - ix, i + 1u, ix < nx - 1u);
  let hasBelow = iz > 0u; let hasAbove = iz < P.nz - 1u;
  let below = select(i, i - nx, hasBelow); let above = select(i, i + nx, hasAbove);
  let dz = dzr(iz);
  let backScale = select(1.0, dz / gapr(iz - select(0u, 1u, hasBelow)), hasBelow);
  let forwardScale = select(1.0, dz / gapr(iz), hasAbove);
  let invDx = 1.0 / P.dx; let invDz = 1.0 / dz;
  let hi = at(${FIELD.H}u, i);
  let hL = select(hi, at(${FIELD.H}u, left), hasLeft); let hR = select(hi, at(${FIELD.H}u, right), hasRight);
  let hB = select(hi, at(${FIELD.H}u, below), hasBelow); let hA = select(hi, at(${FIELD.H}u, above), hasAbove);
  let ei = at(${FIELD.ETA}u, i);
  if (hi <= 0.0 && hL <= 0.0 && hR <= 0.0 && hB <= 0.0 && hA <= 0.0) {
    put(${FIELD.XHW}u, i, 0.0); put(${FIELD.XHE}u, i, 0.0); put(${FIELD.XETAW}u, i, ei); put(${FIELD.XETAE}u, i, ei);
    put(${FIELD.XUW}u, i, 0.0); put(${FIELD.XUE}u, i, 0.0); put(${FIELD.XWW}u, i, 0.0); put(${FIELD.XWE}u, i, 0.0);
    put(${FIELD.ZHS}u, i, 0.0); put(${FIELD.ZHN}u, i, 0.0); put(${FIELD.ZETAS}u, i, ei); put(${FIELD.ZETAN}u, i, ei);
    put(${FIELD.ZWS}u, i, 0.0); put(${FIELD.ZWN}u, i, 0.0); put(${FIELD.ZUS}u, i, 0.0); put(${FIELD.ZUN}u, i, 0.0);
    return;
  }
  let ui = at(${FIELD.U}u, i); let wi = at(${FIELD.W}u, i);
  let eL = select(ei, at(${FIELD.ETA}u, left), hasLeft); let eR = select(ei, at(${FIELD.ETA}u, right), hasRight);
  let eB = select(ei, at(${FIELD.ETA}u, below), hasBelow); let eA = select(ei, at(${FIELD.ETA}u, above), hasAbove);
  let uL = select(select(ui, -ui, wallX), at(${FIELD.U}u, left), hasLeft); let uR = select(select(ui, -ui, wallX), at(${FIELD.U}u, right), hasRight);
  let wL = select(wi, at(${FIELD.W}u, left), hasLeft); let wR = select(wi, at(${FIELD.W}u, right), hasRight);
  let wB = select(-wi, at(${FIELD.W}u, below), hasBelow); let wA = select(-wi, at(${FIELD.W}u, above), hasAbove);
  let uB = select(ui, at(${FIELD.U}u, below), hasBelow); let uA = select(ui, at(${FIELD.U}u, above), hasAbove);
  let shx = 0.5 * limited(hi - hL, hR - hi);
  let sex = 0.5 * limited(ei - eL, eR - ei);
  let sux = 0.5 * limited(ui - uL, uR - ui);
  let swx = 0.5 * limited(wi - wL, wR - wi);
${sharpCrests ? `  // The half slopes toward the south and the north face, each its own, unlimited where the cell disperses.
  let free = at(${FIELD.MASK}u, i) > 0.0;
  let hBack = (hi - hB) * backScale; let hForward = (hA - hi) * forwardScale;
  let eBack = (ei - eB) * backScale; let eForward = (eA - ei) * forwardScale;
  let wBack = (wi - wB) * backScale; let wForward = (wA - wi) * forwardScale;
  let shS = thirdOrder(hForward, hBack, free); let shN = thirdOrder(hBack, hForward, free);
  let seS = thirdOrder(eForward, eBack, free); let seN = thirdOrder(eBack, eForward, free);
  let swS = thirdOrder(wForward, wBack, free); let swN = thirdOrder(wBack, wForward, free);
` : `  let shz = 0.5 * limited((hi - hB) * backScale, (hA - hi) * forwardScale);
  let sez = 0.5 * limited((ei - eB) * backScale, (eA - ei) * forwardScale);
  let swz = 0.5 * limited((wi - wB) * backScale, (wA - wi) * forwardScale);
`}  let suz = 0.5 * limited((ui - uB) * backScale, (uA - ui) * forwardScale);
  let hW = max(hi - shx, 0.0); let hE = max(hi + shx, 0.0); let hS = max(hi - ${south('sh')}, 0.0); let hN = max(hi + ${north('sh')}, 0.0);
  let uW = ui - sux; let uE = ui + sux; let vW = wi - swx; let vE = wi + swx;
  let wS = wi - ${south('sw')}; let wN = wi + ${north('sw')}; let tS = ui - suz; let tN = ui + suz;
  let etaW = ei - sex; let etaE = ei + sex; let etaS = ei - ${south('se')}; let etaN = ei + ${north('se')};
  let massX = hE * uE - hW * uW;
  let massZ = hN * wN - hS * wS;
  let pressureX = hE * uE * uE + 0.5 * g * hE * hE - hW * uW * uW - 0.5 * g * hW * hW - g * 0.5 * (hW + hE) * ((etaW - hW) - (etaE - hE));
  let pressureZ = hN * wN * wN + 0.5 * g * hN * hN - hS * wS * wS - 0.5 * g * hS * hS - g * 0.5 * (hS + hN) * ((etaS - hS) - (etaN - hN));
  let shearX = hE * uE * vE - hW * uW * vW;
  let shearZ = hN * wN * tN - hS * wS * tS;
  let dH = -halfDt * (massX * invDx + massZ * invDz);
  var dQx = -halfDt * (pressureX * invDx + shearZ * invDz);
  var dQz = -halfDt * (shearX * invDx + pressureZ * invDz);
  // The step before's acceleration, only where the cell still disperses (the mask kernel has run): one just switched to shallow water keeps none.
  if (at(${FIELD.MASK}u, i) > 0.0) { dQx += halfDt * at(${FIELD.PREDX}u, i); dQz += halfDt * at(${FIELD.PREDZ}u, i); }
  var depth = hW + dH;
  if (depth > P.dryDepth) { put(${FIELD.XUW}u, i, (hW * uW + dQx) / depth); put(${FIELD.XWW}u, i, (hW * vW + dQz) / depth); }
  else { depth = max(depth, 0.0); put(${FIELD.XUW}u, i, 0.0); put(${FIELD.XWW}u, i, 0.0); }
  put(${FIELD.XETAW}u, i, etaW + depth - hW); put(${FIELD.XHW}u, i, depth);
  depth = hE + dH;
  if (depth > P.dryDepth) { put(${FIELD.XUE}u, i, (hE * uE + dQx) / depth); put(${FIELD.XWE}u, i, (hE * vE + dQz) / depth); }
  else { depth = max(depth, 0.0); put(${FIELD.XUE}u, i, 0.0); put(${FIELD.XWE}u, i, 0.0); }
  put(${FIELD.XETAE}u, i, etaE + depth - hE); put(${FIELD.XHE}u, i, depth);
  depth = hS + dH;
  if (depth > P.dryDepth) { put(${FIELD.ZWS}u, i, (hS * wS + dQz) / depth); put(${FIELD.ZUS}u, i, (hS * tS + dQx) / depth); }
  else { depth = max(depth, 0.0); put(${FIELD.ZWS}u, i, 0.0); put(${FIELD.ZUS}u, i, 0.0); }
  put(${FIELD.ZETAS}u, i, etaS + depth - hS); put(${FIELD.ZHS}u, i, depth);
  depth = hN + dH;
  if (depth > P.dryDepth) { put(${FIELD.ZWN}u, i, (hN * wN + dQz) / depth); put(${FIELD.ZUN}u, i, (hN * tN + dQx) / depth); }
  else { depth = max(depth, 0.0); put(${FIELD.ZWN}u, i, 0.0); put(${FIELD.ZUN}u, i, 0.0); }
  put(${FIELD.ZETAN}u, i, etaN + depth - hN); put(${FIELD.ZHN}u, i, depth);
}

// K5: each cell's conservative rates from its four interfaces and the well-balanced bed source (fluxAlongX, fluxAlongZ).
@compute @workgroup_size(64) fn rates(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let nx = P.nx; let ix = i % nx; let iz = i / nx; let g = P.g;
  let periodic = P.boundary == PERIODIC; let wall = P.boundary == WALL;
  let invDx = 1.0 / P.dx; let invDz = 1.0 / dzr(iz);
  var rh = 0.0; var rqx = 0.0; var rqz = 0.0;
  // West interface: this cell is its right side.
  if (ix > 0u || periodic) {
    let l = select(i - ix + nx - 1u, i - 1u, ix > 0u);
    if (!(at(${FIELD.XHE}u, l) <= 0.0 && at(${FIELD.XHW}u, i) <= 0.0)) {
      let fl = hll(at(${FIELD.XHE}u, l), at(${FIELD.XETAE}u, l), at(${FIELD.XUE}u, l), at(${FIELD.XWE}u, l), at(${FIELD.XHW}u, i), at(${FIELD.XETAW}u, i), at(${FIELD.XUW}u, i), at(${FIELD.XWW}u, i));
      rh += fl.mass * invDx; rqx += (fl.normal + fl.right) * invDx; rqz += fl.tangent * invDx;
    }
  } else if (at(${FIELD.XHW}u, i) > 0.0) {
    let fl = hll(at(${FIELD.XHW}u, i), at(${FIELD.XETAW}u, i), select(at(${FIELD.XUW}u, i), -at(${FIELD.XUW}u, i), wall), at(${FIELD.XWW}u, i), at(${FIELD.XHW}u, i), at(${FIELD.XETAW}u, i), at(${FIELD.XUW}u, i), at(${FIELD.XWW}u, i));
    rh += fl.mass * invDx; rqx += (fl.normal + fl.right) * invDx; rqz += fl.tangent * invDx;
  }
  // East interface: this cell is its left side.
  if (ix < nx - 1u || periodic) {
    let r = select(i - ix, i + 1u, ix < nx - 1u);
    if (!(at(${FIELD.XHE}u, i) <= 0.0 && at(${FIELD.XHW}u, r) <= 0.0)) {
      let fl = hll(at(${FIELD.XHE}u, i), at(${FIELD.XETAE}u, i), at(${FIELD.XUE}u, i), at(${FIELD.XWE}u, i), at(${FIELD.XHW}u, r), at(${FIELD.XETAW}u, r), at(${FIELD.XUW}u, r), at(${FIELD.XWW}u, r));
      rh -= fl.mass * invDx; rqx -= (fl.normal + fl.left) * invDx; rqz -= fl.tangent * invDx;
    }
  } else if (at(${FIELD.XHE}u, i) > 0.0) {
    let fl = hll(at(${FIELD.XHE}u, i), at(${FIELD.XETAE}u, i), at(${FIELD.XUE}u, i), at(${FIELD.XWE}u, i), at(${FIELD.XHE}u, i), at(${FIELD.XETAE}u, i), select(at(${FIELD.XUE}u, i), -at(${FIELD.XUE}u, i), wall), at(${FIELD.XWE}u, i));
    rh -= fl.mass * invDx; rqx -= (fl.normal + fl.left) * invDx; rqz -= fl.tangent * invDx;
  }
  let dsx = at(${FIELD.XHW}u, i) + at(${FIELD.XHE}u, i);
  if (dsx > 0.0) { rqx += g * 0.5 * dsx * ((at(${FIELD.XETAW}u, i) - at(${FIELD.XHW}u, i)) - (at(${FIELD.XETAE}u, i) - at(${FIELD.XHE}u, i))) * invDx; }
  // South interface (walls at both cross-shore ends).
  if (iz > 0u) {
    let lo = i - nx;
    if (!(at(${FIELD.ZHN}u, lo) <= 0.0 && at(${FIELD.ZHS}u, i) <= 0.0)) {
      let fl = hll(at(${FIELD.ZHN}u, lo), at(${FIELD.ZETAN}u, lo), at(${FIELD.ZWN}u, lo), at(${FIELD.ZUN}u, lo), at(${FIELD.ZHS}u, i), at(${FIELD.ZETAS}u, i), at(${FIELD.ZWS}u, i), at(${FIELD.ZUS}u, i));
      rh += fl.mass * invDz; rqz += (fl.normal + fl.right) * invDz; rqx += fl.tangent * invDz;
    }
  } else if (at(${FIELD.ZHS}u, i) > 0.0) {
    let fl = hll(at(${FIELD.ZHS}u, i), at(${FIELD.ZETAS}u, i), -at(${FIELD.ZWS}u, i), at(${FIELD.ZUS}u, i), at(${FIELD.ZHS}u, i), at(${FIELD.ZETAS}u, i), at(${FIELD.ZWS}u, i), at(${FIELD.ZUS}u, i));
    rh += fl.mass * invDz; rqz += (fl.normal + fl.right) * invDz; rqx += fl.tangent * invDz;
  }
  if (iz < P.nz - 1u) {
    let up = i + nx;
    if (!(at(${FIELD.ZHN}u, i) <= 0.0 && at(${FIELD.ZHS}u, up) <= 0.0)) {
      let fl = hll(at(${FIELD.ZHN}u, i), at(${FIELD.ZETAN}u, i), at(${FIELD.ZWN}u, i), at(${FIELD.ZUN}u, i), at(${FIELD.ZHS}u, up), at(${FIELD.ZETAS}u, up), at(${FIELD.ZWS}u, up), at(${FIELD.ZUS}u, up));
      rh -= fl.mass * invDz; rqz -= (fl.normal + fl.left) * invDz; rqx -= fl.tangent * invDz;
    }
  } else if (at(${FIELD.ZHN}u, i) > 0.0) {
    let fl = hll(at(${FIELD.ZHN}u, i), at(${FIELD.ZETAN}u, i), at(${FIELD.ZWN}u, i), at(${FIELD.ZUN}u, i), at(${FIELD.ZHN}u, i), at(${FIELD.ZETAN}u, i), -at(${FIELD.ZWN}u, i), at(${FIELD.ZUN}u, i));
    rh -= fl.mass * invDz; rqz -= (fl.normal + fl.left) * invDz; rqx -= fl.tangent * invDz;
  }
  let dsz = at(${FIELD.ZHS}u, i) + at(${FIELD.ZHN}u, i);
  if (dsz > 0.0) { rqz += g * 0.5 * dsz * ((at(${FIELD.ZETAS}u, i) - at(${FIELD.ZHS}u, i)) - (at(${FIELD.ZETAN}u, i) - at(${FIELD.ZHN}u, i))) * invDz; }
  put(${FIELD.RATEH}u, i, rh); put(${FIELD.RATEQX}u, i, rqx); put(${FIELD.RATEQZ}u, i, rqz);
  put(${FIELD.HALF}u, i, 0.25 * (at(${FIELD.XETAW}u, i) + at(${FIELD.XETAE}u, i) + at(${FIELD.ZETAS}u, i) + at(${FIELD.ZETAN}u, i)));
}

// K6: the dispersive sources at the half step (BoussinesqSolver.dispersiveSources).
@compute @workgroup_size(64) fn sources(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  if (at(${FIELD.MASK}u, i) <= 0.0) { put(${FIELD.SRCX}u, i, 0.0); put(${FIELD.SRCZ}u, i, 0.0); return; }
  let d = at(${FIELD.STILL}u, i); let dx = at(${FIELD.DDX}u, i); let dz = at(${FIELD.DDZ}u, i);
  let exx = etaXX(ix, iz);
  let ezz = ddzz(${FIELD.HALF}u, ix, iz, false);
  let exz = dxOfDz(${FIELD.HALF}u, ix, iz, false, false);
  // Third derivatives: ∂x of η_xx and η_zz, ∂z of η_zz and η_xx, each from its neighbours' second derivatives.
  let nxl = i32(ix) - 1; let nxr = i32(ix) + 1;
  let exxx = (secondXAt(nxr, iz) - secondXAt(nxl, iz)) / (2.0 * P.dx);
  let exzz = (secondZAtX(nxr, iz) - secondZAtX(nxl, iz)) / (2.0 * P.dx);
  let m = belowr(iz); let p = abover(iz); let s = m + p;
  let ezzz = (m / (p * s)) * secondZAtZ(ix, i32(iz) + 1) - (p / (m * s)) * secondZAtZ(ix, i32(iz) - 1) + ((p - m) / (p * m)) * ezz;
  let exxz = (m / (p * s)) * secondXAtZ(ix, i32(iz) + 1) - (p / (m * s)) * secondXAtZ(ix, i32(iz) - 1) + ((p - m) / (p * m)) * exx;
  let scale = BCOEF * P.g * d * d;
  put(${FIELD.SRCX}u, i, scale * (d * (exxx + exzz) + dx * (2.0 * exx + ezz) + dz * exz));
  put(${FIELD.SRCZ}u, i, scale * (d * (ezzz + exxz) + dz * (2.0 * ezz + exx) + dx * exz));
}
// η_xx, carried across an open edge from the inner neighbour (BoussinesqSolver.carryCurvatureAcrossOpenEdges).
fn etaXX(ix: u32, iz: u32) -> f32 {
  var cx = ix;
  if (P.boundary == OPEN && P.nx > 1u) {
    if (ix == 0u) { cx = 1u; } else if (ix == P.nx - 1u) { cx = P.nx - 2u; }
  }
  return ddxx(${FIELD.HALF}u, cx, iz, false);
}
fn secondXAt(ix: i32, iz: u32) -> f32 {
  let nx = i32(P.nx);
  if (ix >= 0 && ix < nx) { return etaXX(u32(ix), iz); }
  if (P.boundary == PERIODIC) { return etaXX(u32((ix + nx) % nx), iz); }
  return etaXX(select(u32(nx - 1), 0u, ix < 0), iz);
}
fn secondZAtX(ix: i32, iz: u32) -> f32 {
  let nx = i32(P.nx);
  if (ix >= 0 && ix < nx) { return ddzz(${FIELD.HALF}u, u32(ix), iz, false); }
  if (P.boundary == PERIODIC) { return ddzz(${FIELD.HALF}u, u32((ix + nx) % nx), iz, false); }
  return ddzz(${FIELD.HALF}u, select(u32(nx - 1), 0u, ix < 0), iz, false);
}
fn secondZAtZ(ix: u32, iz: i32) -> f32 {
  let nz = i32(P.nz);
  return ddzz(${FIELD.HALF}u, ix, u32(clamp(iz, 0, nz - 1)), false);
}
fn secondXAtZ(ix: u32, iz: i32) -> f32 {
  let nz = i32(P.nz);
  return etaXX(ix, u32(clamp(iz, 0, nz - 1)));
}

// A breaking parent's age, if it is older than what the cell carries.
fn parentAge(current: f32, j: u32) -> f32 {
  return select(current, max(current, at(${FIELD.AGE}u, j)), at(${FIELD.STRENGTH}u, j) > 0.0);
}

// K7: Kennedy breaking from the step's rise rate (BoussinesqSolver.breakingTerms, first half).
@compute @workgroup_size(64) fn breaking(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let nx = P.nx; let ix = i % nx; let iz = i / nx; let g = P.g;
  let depth = at(${FIELD.H}u, i); let rise = at(${FIELD.RATEH}u, i);
  put(${FIELD.RISE}u, i, rise);
  if (P.breaks == 0u || depth <= BREAKING_DEPTH) { put(${FIELD.NEXTSTRENGTH}u, i, 0.0); put(${FIELD.NEXTAGE}u, i, 0.0); put(${FIELD.NU}u, i, 0.0); return; }
  // The breaking age comes only from behind the cell's front face, up the half-step surface's slope (breakingAge.ts);
  // through the diagonal parents only where the cell's own rise rate reaches diagonalJoin √(g h) (0: always).
  let still = max(BREAKING_DEPTH, at(${FIELD.STILL}u, i));
  // The join where it varies along the bed (KennedyOptions.joinAt): the cell's own.
  let join = select(P.diagonalJoin, at(${FIELD.JOIN}u, i), P.joinField != 0u);
  let diagonals = join <= 0.0 || rise >= join * sqrt(g * still);
  var inherited = select(0.0, at(${FIELD.AGE}u, i), at(${FIELD.STRENGTH}u, i) > 0.0);
  let sx = ddx(${FIELD.HALF}u, ix, iz, false);
  let sz = ddz(${FIELD.HALF}u, ix, iz, false);
  if (sx * sx + sz * sz > ${f(FACE_SLOPE * FACE_SLOPE)}) {
    if (abs(sx) >= abs(sz)) {
      let bx = i32(ix) + i32(sign(sx));
      if (bx >= 0 && bx < i32(nx)) {
        let j = iz * nx + u32(bx);
        inherited = parentAge(inherited, j);
        if (diagonals && iz > 0u) { inherited = parentAge(inherited, j - nx); }
        if (diagonals && iz < P.nz - 1u) { inherited = parentAge(inherited, j + nx); }
      }
    } else {
      let bz = i32(iz) + i32(sign(sz));
      if (bz >= 0 && bz < i32(P.nz)) {
        let j = u32(bz) * nx + ix;
        inherited = parentAge(inherited, j);
        if (diagonals && ix > 0u) { inherited = parentAge(inherited, j - 1u); }
        if (diagonals && ix < nx - 1u) { inherited = parentAge(inherited, j + 1u); }
      }
    }
  }
  let ramp = min(1.0, inherited / (P.transition * sqrt(still / g)));
  // The onset where it varies over the bed (KennedyOptions.onsetAt): the cell's factor on P.onset, 1 where they agree.
  let onset = select(P.onset, P.onset * at(${FIELD.ONSET}u, i), P.onsetField != 0u);
  // The end where it varies over the bed (KennedyOptions.endAt, canyon-bar-break): the cell's own.
  let endShare = select(P.endShare, at(${FIELD.END}u, i), P.endField != 0u);
  let threshold = sqrt(g * still) * (onset + (endShare - onset) * ramp);
  let b = min(1.0, max(0.0, rise / threshold - 1.0));
  put(${FIELD.NEXTSTRENGTH}u, i, b);
  put(${FIELD.NEXTAGE}u, i, select(0.0, inherited + P.dt, b > 0.0));
  put(${FIELD.NU}u, i, select(0.0, min(MAX_EDDY * depth * sqrt(g * depth), b * P.mixing * depth * rise), b > 0.0));
}

// K8: commit the breaking state, and the shear ν(P_y + Q_x).
@compute @workgroup_size(64) fn shear(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  put(${FIELD.STRENGTH}u, i, at(${FIELD.NEXTSTRENGTH}u, i));
  put(${FIELD.AGE}u, i, at(${FIELD.NEXTAGE}u, i));
  put(${FIELD.SHEAR}u, i, at(${FIELD.NU}u, i) * (ddz(${FIELD.QX}u, ix, iz, false) + ddx(${FIELD.QZ}u, ix, iz, false)));
}

// K9: the eddy-viscosity terms (BoussinesqSolver.breakingTerms, second half).
${viscous('viscous', FIELD.QX, FIELD.QZ, `  put(${FIELD.VISCX}u, i, select(0.0, vx, P.breaks == 1u));
  put(${FIELD.VISCZ}u, i, select(0.0, vz, P.breaks == 1u));
`)}${halves ? `
// K9b: the currents after the first half of the mixing, into two face fields that nothing reads any more this step.
@compute @workgroup_size(64) fn halfway(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let share = select(0.0, 0.5 * P.dt, at(${FIELD.H}u, i) > P.dryDepth);
  put(${FIELD.XHW}u, i, at(${FIELD.QX}u, i) + share * at(${FIELD.VISCX}u, i));
  put(${FIELD.XHE}u, i, at(${FIELD.QZ}u, i) + share * at(${FIELD.VISCZ}u, i));
}

// K9c: their shear.
@compute @workgroup_size(64) fn shearHalfway(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  put(${FIELD.SHEAR}u, i, at(${FIELD.NU}u, i) * (ddz(${FIELD.XHW}u, ix, iz, false) + ddx(${FIELD.XHE}u, ix, iz, false)));
}

// K9d: their mixing, and the mean of the two halves'.
${viscous('viscousHalfway', FIELD.XHW, FIELD.XHE, `  put(${FIELD.VISCX}u, i, select(0.0, 0.5 * (at(${FIELD.VISCX}u, i) + vx), P.breaks == 1u));
  put(${FIELD.VISCZ}u, i, select(0.0, 0.5 * (at(${FIELD.VISCZ}u, i) + vz), P.breaks == 1u));
`)}` : ''}
// K10: advance h, P̄ and Q̄.
@compute @workgroup_size(64) fn update(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let h = max(0.0, at(${FIELD.H}u, i) + P.dt * at(${FIELD.RATEH}u, i));
  put(${FIELD.H}u, i, h);
  let wet = h > P.dryDepth;
  put(${FIELD.PBAR}u, i, select(0.0, at(${FIELD.PBAR}u, i) + P.dt * (at(${FIELD.RATEQX}u, i) + at(${FIELD.SRCX}u, i) + at(${FIELD.VISCX}u, i)), wet));
  put(${FIELD.QBAR}u, i, select(0.0, at(${FIELD.QBAR}u, i) + P.dt * (at(${FIELD.RATEQZ}u, i) + at(${FIELD.SRCZ}u, i) + at(${FIELD.VISCZ}u, i)), wet));
}

// K11: the row systems for P from P̄, one cell per thread: bands a, b, c and the right side, into the dead face fields.
@compute @workgroup_size(64) fn rowTerms(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  var a = 0.0; var b = 1.0; var c = 0.0; var r = at(${FIELD.PBAR}u, i);
  if (at(${FIELD.MASK}u, i) > 0.0) {
    let d = at(${FIELD.STILL}u, i); let dx = at(${FIELD.DDX}u, i); let dz = at(${FIELD.DDZ}u, i);
    let A = ALPHA * d * d / (P.dx * P.dx);
    let E = (d * dx / 3.0) / (2.0 * P.dx);
    a = -(A - E); b = 1.0 + 2.0 * A; c = -(A + E);
    let qy = ddz(${FIELD.QZ}u, ix, iz, true);
    let qxy = dxOfDz(${FIELD.QZ}u, ix, iz, true, false);
    let qx = ddx(${FIELD.QZ}u, ix, iz, false);
    r += ALPHA * d * d * qxy + d * dx * qy / 6.0 + d * dz * qx / 6.0;
${periodic ? `    // Edge ghosts: P odd at a wall, extended at an open edge. Periodic along shore, the edge cells keep their bands:
    // the first row's a and the last's c couple the row's two ends, which cyclicRow solves.
    if (P.boundary != PERIODIC) {
      let edge = select(1.0, -1.0, P.boundary == WALL);
      if (ix == 0u) { b += edge * a; a = 0.0; }
      if (ix == P.nx - 1u) { b += edge * c; c = 0.0; }
    }` : `    // Edge ghosts: P odd at a wall, extended at an open edge.
    let edge = select(1.0, -1.0, P.boundary == WALL);
    if (ix == 0u) { b += edge * a; a = 0.0; }
    if (ix == P.nx - 1u) { b += edge * c; c = 0.0; }`}
  }
  let scratch = rowScratch(ix, iz);
  put(${FIELD.XHW}u, scratch, a); put(${FIELD.XHE}u, scratch, b); put(${FIELD.XETAW}u, scratch, c); put(${FIELD.XETAE}u, scratch, r);
}

// K12: P from P̄, one row per thread (Thomas)${periodic ? '; periodic along shore, the cyclic system (cyclicRow)' : ''}.
@compute @workgroup_size(64) fn rows(@builtin(global_invocation_id) id: vec3<u32>) {
  let iz = id.x; if (iz >= P.nz) { return; }
${periodic ? '  if (P.boundary == PERIODIC) { cyclicRow(iz); return; }\n' : ''}  let nx = P.nx; let row = iz * nx;
  var cPrev = 0.0; var rPrev = 0.0;
  for (var ix = 0u; ix < nx; ix++) {
    let i = rowScratch(ix, iz);
    let a = select(at(${FIELD.XHW}u, i), 0.0, ix == 0u);
    let denominator = at(${FIELD.XHE}u, i) - a * cPrev;
    cPrev = at(${FIELD.XETAW}u, i) / denominator;
    rPrev = (at(${FIELD.XETAE}u, i) - a * rPrev) / denominator;
    put(${FIELD.TC}u, i, cPrev); put(${FIELD.TR}u, i, rPrev);
  }
  var next = rPrev;
  put(${FIELD.QX}u, row + nx - 1u, next);
  for (var k = i32(nx) - 2; k >= 0; k--) {
    let i = row + u32(k);
    let scratch = rowScratch(u32(k), iz);
    next = at(${FIELD.TR}u, scratch) - at(${FIELD.TC}u, scratch) * next;
    put(${FIELD.QX}u, i, next);
  }
}

${periodic ? `// A periodic row's cyclic system by Sherman–Morrison, as the CPU solves it (BoussinesqSolver.cyclic, barrel-gpu): the
// corners β = a₀ and α = c₍ₙ₋₁₎ folded into the diagonal (b₀ − γ, b₍ₙ₋₁₎ − αβ/γ, γ = −b₀), one Thomas sweep for the right
// side and one for u = (γ, 0, …, 0, α) on the same bands (their c′ shared), then P = x − z (x₀ + βx₍ₙ₋₁₎/γ) /
// (1 + z₀ + βz₍ₙ₋₁₎/γ). The u sweep and z use ZHS, dead between the rates and the next substep's predictor, transposed as
// the bands are.
fn cyclicRow(iz: u32) {
  let nx = P.nx; let row = iz * nx;
  let first = rowScratch(0u, iz); let last = rowScratch(nx - 1u, iz);
  let beta = at(${FIELD.XHW}u, first); let alpha = at(${FIELD.XETAW}u, last); let gamma = -at(${FIELD.XHE}u, first);
  let bFirst = at(${FIELD.XHE}u, first) - gamma;
  let bLast = at(${FIELD.XHE}u, last) - (alpha * beta) / gamma;
  var cPrev = 0.0; var rPrev = 0.0; var uPrev = 0.0;
  for (var ix = 0u; ix < nx; ix++) {
    let i = rowScratch(ix, iz);
    let a = select(at(${FIELD.XHW}u, i), 0.0, ix == 0u);
    let b = select(select(at(${FIELD.XHE}u, i), bLast, ix == nx - 1u), bFirst, ix == 0u);
    let u = select(select(0.0, alpha, ix == nx - 1u), gamma, ix == 0u);
    let denominator = b - a * cPrev;
    cPrev = at(${FIELD.XETAW}u, i) / denominator;
    rPrev = (at(${FIELD.XETAE}u, i) - a * rPrev) / denominator;
    uPrev = (u - a * uPrev) / denominator;
    put(${FIELD.TC}u, i, cPrev); put(${FIELD.TR}u, i, rPrev); put(${FIELD.ZHS}u, i, uPrev);
  }
  var x = rPrev; var z = uPrev;
  put(${FIELD.QX}u, row + nx - 1u, x);
  for (var k = i32(nx) - 2; k >= 0; k--) {
    let scratch = rowScratch(u32(k), iz);
    x = at(${FIELD.TR}u, scratch) - at(${FIELD.TC}u, scratch) * x;
    z = at(${FIELD.ZHS}u, scratch) - at(${FIELD.TC}u, scratch) * z;
    put(${FIELD.QX}u, row + u32(k), x); put(${FIELD.ZHS}u, scratch, z);
  }
  let factor = (at(${FIELD.QX}u, row) + (beta * at(${FIELD.QX}u, row + nx - 1u)) / gamma)
    / (1.0 + at(${FIELD.ZHS}u, first) + (beta * at(${FIELD.ZHS}u, last)) / gamma);
  for (var ix = 0u; ix < nx; ix++) {
    put(${FIELD.QX}u, row + ix, at(${FIELD.QX}u, row + ix) - factor * at(${FIELD.ZHS}u, rowScratch(ix, iz)));
  }
}

` : ''}// K13: the column systems for Q from Q̄ (walls at both cross-shore ends), one cell per thread.
@compute @workgroup_size(64) fn columnTerms(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let ix = i % P.nx; let iz = i / P.nx;
  var a = 0.0; var b = 1.0; var c = 0.0; var r = at(${FIELD.QBAR}u, i);
  if (at(${FIELD.MASK}u, i) > 0.0) {
    let m = belowr(iz); let p = abover(iz); let s = m + p;
    let d = at(${FIELD.STILL}u, i); let dx = at(${FIELD.DDX}u, i); let dz = at(${FIELD.DDZ}u, i);
    let A = ALPHA * d * d; let E = d * dz / 3.0;
    a = -(A * (2.0 / (m * s)) + E * (-p / (m * s)));
    b = 1.0 - (A * (-2.0 / (m * p)) + E * ((p - m) / (p * m)));
    c = -(A * (2.0 / (p * s)) + E * (m / (p * s)));
    let px = ddx(${FIELD.QX}u, ix, iz, true);
    let pxy = dzOfDx(${FIELD.QX}u, ix, iz, true, false);
    let py = ddz(${FIELD.QX}u, ix, iz, false);
    r += A * pxy + d * dz * px / 6.0 + d * dx * py / 6.0;
    if (iz == 0u) { b -= a; a = 0.0; }
    if (iz == P.nz - 1u) { b -= c; c = 0.0; }
  }
  put(${FIELD.XUW}u, i, a); put(${FIELD.XUE}u, i, b); put(${FIELD.XWW}u, i, c); put(${FIELD.XWE}u, i, r);
}

// K14: Q from Q̄, one column per thread (Thomas); neighbouring threads read neighbouring cells.
@compute @workgroup_size(64) fn columns(@builtin(global_invocation_id) id: vec3<u32>) {
  let ix = id.x; if (ix >= P.nx) { return; }
  let nx = P.nx;
  var cPrev = 0.0; var rPrev = 0.0;
  for (var iz = 0u; iz < P.nz; iz++) {
    let i = iz * nx + ix;
    let a = select(at(${FIELD.XUW}u, i), 0.0, iz == 0u);
    let denominator = at(${FIELD.XUE}u, i) - a * cPrev;
    cPrev = at(${FIELD.XWW}u, i) / denominator;
    rPrev = (at(${FIELD.XWE}u, i) - a * rPrev) / denominator;
    put(${FIELD.TC}u, i, cPrev); put(${FIELD.TR}u, i, rPrev);
  }
  var next = rPrev;
  put(${FIELD.QZ}u, (P.nz - 1u) * nx + ix, next);
  for (var k = i32(P.nz) - 2; k >= 0; k--) {
    let i = u32(k) * nx + ix;
    next = at(${FIELD.TR}u, i) - at(${FIELD.TC}u, i) * next;
    put(${FIELD.QZ}u, i, next);
  }
}

// K15: dry cells, the predictor's memory, and Manning friction.
@compute @workgroup_size(64) fn finish(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = cellOf(id); if (i >= P.n) { return; }
  let h = at(${FIELD.H}u, i);
  var qx = at(${FIELD.QX}u, i); var qz = at(${FIELD.QZ}u, i);
  if (h > P.dryDepth) {
    if (P.dispersive == 1u) {
      put(${FIELD.PREDX}u, i, (qx - at(${FIELD.STARTP}u, i)) / P.dt - at(${FIELD.RATEQX}u, i));
      put(${FIELD.PREDZ}u, i, (qz - at(${FIELD.STARTQ}u, i)) / P.dt - at(${FIELD.RATEQZ}u, i));
    }
    if (P.manning > 0.0) {
      let speed = sqrt(qx * qx + qz * qz) / h;
      let damping = 1.0 + (P.dt * P.g * P.manning * P.manning * speed) / (h * pow(h, 1.0 / 3.0));
      qx /= damping; qz /= damping;
    }
    // FUNWAVE-TVD's Froude cap (BoussinesqSolver.capFroude): under ten wave speeds, from its 1 cm wet depth.
    let limit = FROUDE_CAP * sqrt(P.g * h);
    let speed = sqrt(qx * qx + qz * qz) / h;
    if (h >= FROUDE_WET_DEPTH && speed > limit) {
      qx *= limit / speed; qz *= limit / speed;
      put(${FIELD.PREDX}u, i, 0.0); put(${FIELD.PREDZ}u, i, 0.0);
    }
  } else {
    qx = 0.0; qz = 0.0;
    put(${FIELD.PREDX}u, i, 0.0); put(${FIELD.PREDZ}u, i, 0.0);
  }
  put(${FIELD.QX}u, i, qx); put(${FIELD.QZ}u, i, qz);
}

// K16: the offshore relaxation zone blends toward the linear sea (SeaStateBoundary.target).
@compute @workgroup_size(64) fn relax(@builtin(global_invocation_id) id: vec3<u32>) {
  let local = id.x; if (local >= P.zoneRows * P.nx) { return; }
  let i = P.zoneFirst * P.nx + local;
  let weight = at(${FIELD.WEIGHT}u, i);
  if (weight <= 0.0) { return; }
  let x = xc(i % P.nx); let z = zcen(i / P.nx);
  var eta = 0.0; var qx = 0.0; var qz = 0.0;
  for (var c = 0u; c < P.components; c++) {
    let o = c * ${COMPONENT_STRIDE}u;
    let value = S[o] * cos(S[o + 1u] * x + S[o + 2u] * z + S[o + 5u] - S[o + 6u] * P.tau);
    eta += value; qx += S[o + 3u] * value; qz += S[o + 4u] * value;
  }
  let bed = at(${FIELD.BED}u, i);
  let goal = max(0.0, eta - bed);
  var h = at(${FIELD.H}u, i);
  h += weight * (goal - h);
  put(${FIELD.H}u, i, h);
  let wet = h > P.dryDepth;
  put(${FIELD.QX}u, i, select(0.0, at(${FIELD.QX}u, i) + weight * (qx - at(${FIELD.QX}u, i)), wet));
  put(${FIELD.QZ}u, i, select(0.0, at(${FIELD.QZ}u, i) + weight * (qz - at(${FIELD.QZ}u, i)), wet));
}

// K17: the side strips blend toward the incoming sea (SideFeed.target, the wave-sizes spec). Per slot: cell,
// weight, row factors' start, column factors' start; per component: cos ωs and sin ωs at the frame's start, and ω.
// These time factors are identical for all 64 slots. One lane computes each component; chunks support any count.
var<workgroup> sideTimes: array<vec2<f32>, 64>;
@compute @workgroup_size(64) fn relaxSides(@builtin(global_invocation_id) id: vec3<u32>, @builtin(local_invocation_index) lane: u32) {
  let slot = id.x;
  let hasSlot = slot < P.feedSlots;
  var i = 0u; var weight = 0.0; var rowAt = 0u; var columnAt = 0u;
  if (hasSlot) {
    let record = P.feedComponents * 3u + slot * 4u;
    i = u32(D[record]); weight = D[record + 1u];
    rowAt = u32(D[record + 2u]); columnAt = u32(D[record + 3u]);
  }
  var eta = 0.0; var qx = 0.0; var qz = 0.0;
  for (var first = 0u; first < P.feedComponents; first += 64u) {
    let c = first + lane;
    if (c < P.feedComponents) {
      let c0 = D[c * 3u]; let s0 = D[c * 3u + 1u];
      let angle = D[c * 3u + 2u] * P.tau;
      let ca = cos(angle); let sa = sin(angle);
      let timeCos = c0 * ca - s0 * sa;
      let timeSin = s0 * ca + c0 * sa;
      sideTimes[lane] = vec2<f32>(timeCos, timeSin);
    }
    workgroupBarrier();
    if (hasSlot) {
      for (var c = first; c < min(first + 64u, P.feedComponents); c++) {
        let timeCos = sideTimes[c - first].x; let timeSin = sideTimes[c - first].y;
        let r = rowAt + c * 4u; let k = columnAt + c * 2u;
        let real = D[r] * D[k] - D[r + 1u] * D[k + 1u];
        let imaginary = D[r] * D[k + 1u] + D[r + 1u] * D[k];
        let value = real * timeCos + imaginary * timeSin;
        eta += value; qx += D[r + 2u] * value; qz += D[r + 3u] * value;
      }
    }
    // Keep every lane here until all slots finish this chunk, before its factors are overwritten.
    workgroupBarrier();
  }
  if (!hasSlot) { return; }
  let bed = at(${FIELD.BED}u, i);
  let goal = max(0.0, eta - bed);
  var h = at(${FIELD.H}u, i);
  h += weight * (goal - h);
  put(${FIELD.H}u, i, h);
  let wet = h > P.dryDepth;
  put(${FIELD.QX}u, i, select(0.0, at(${FIELD.QX}u, i) + weight * (qx - at(${FIELD.QX}u, i)), wet));
  put(${FIELD.QZ}u, i, select(0.0, at(${FIELD.QZ}u, i) + weight * (qz - at(${FIELD.QZ}u, i)), wet));
}
`;
}

/** Entry points in the order one substep runs them (the relaxation zone after, as on the CPU). */
export const STEP_KERNELS = ['begin', 'mask', 'modified', 'predict', 'rates', 'sources', 'breaking', 'shear', 'viscous', 'update', 'rowTerms', 'rows', 'columnTerms', 'columns', 'finish', 'relax', 'relaxSides'] as const;
/** With `halves`: after `viscous`, in this order, in a step whose mixing goes in two halves (`BoussinesqSolver.mixesTwice`). */
export const HALF_KERNELS = ['halfway', 'shearHalfway', 'viscousHalfway'] as const;
