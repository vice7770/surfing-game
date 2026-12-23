/**
 * Dev only: a still cloud of single pieces of foam along the Canyon's breaking fronts, in the engine's own format (part 5,
 * 3.3 and 3.4), to judge the drawing (`FoamPieces`) before the engine's pieces move. Nothing of it reaches the game.
 *
 * How much foam lies there, how long and deep it is, how many pieces and how large: by the laws, from one power for the whole
 * crest (docs/research/foam-engine/LAWS.md). Only the form is made up: a lens on the front with gusts along the crest, lumps
 * as large as the eddies, hollows between them, a toe with fingers and a wake that thins.
 */
import { DataTexture, DataUtils, FloatType, HalfFloatType, LinearFilter, NearestFilter, RGBAFormat, Vector4 } from 'three';
import { FOAM_HEAD, HEAD_PIECE_STRIDE, SectionRows, layHeadPieces } from '../wave/foamEngine/headPieces';
import { PIECE_WIDE, type FoamPile } from '../scene/foamLive/FoamPieces';
import { PIECE_KIND } from '../scene/foamLive/piecesAsset';

export const STILL_CLOUD = {
  width: 512,
  height: 256,
  /** What the front loses, W a metre of crest. */
  power: 20000,
  /** The front's slope where the foam rides on it, and foam's density in shares of water's (LAWS). */
  beta: 0.3,
  light: 0.45,
  /** Pieces lie this many deep, by their counted size (LAWS). */
  layers: 5,
  /** Across, m: the smallest, the largest at most, and in shares of the mean depth (LAWS). */
  size: [0.035, 0.35, 1.3] as const,
  /** From so many m on the smallest grows with the distance (LAWS). */
  grows: 12,
  /** Of what lies in the mass, the share that is strands, as the motion has it: the drawing takes more of them as torn. */
  strands: 0.07,
  /** How deep the lumps and hollows cut the lens, and how far the toe's fingers reach (P). */
  lumps: 1,
  fingers: 0.5,
  /** The foam along the crest comes in gusts: every so many m, give or take this share (LAWS: 1.2 and 5 depths). */
  gusts: [[1.8, 0.45], [7.5, 0.35]] as const,
  /** Behind the crest the foam falls by e in so many s, and is gone after the second (LAWS). */
  wake: [0.45, 1.1] as const,
  /** Loose bits over the front, a metre of crest (LAWS: 15 to 35), and their size, m. */
  loose: 35,
  far: 60,
  cell: 0.25,
};
type Loose<T> = T extends number ? number : { readonly [K in keyof T]: Loose<T[K]> };
export type StillLook = Loose<typeof STILL_CLOUD>;

/** The foam on a front that loses `power` W/m, going at `pace`, `high` m tall: m³ a metre, how long, how deep in the mean (LAWS). */
export function foamFor(power: number, pace: number, high: number, C: StillLook = STILL_CLOUD): { full: number; long: number; deep: number } {
  const water = Math.min(0.35 * high * high, power / (1025 * 9.81 * pace * C.beta));
  const full = water / C.light;
  const long = 3.3 * Math.sqrt(full);
  return { full, long, deep: full / long };
}

const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
function random(seed: number): () => number {
  let s = seed | 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The crest's pace, m/s, which the fill calls the mean speed everywhere here. */
const PACE = 6.35;
const LAT = 32;
const lattice = (() => { const r = random(11); return Float32Array.from({ length: LAT ** 3 }, r); })();
function noise(x: number, y: number, z: number): number {
  const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z);
  const s = (v: number) => v * v * (3 - 2 * v);
  const u = s(x - i); const v = s(y - j); const w = s(z - k);
  const at = (a: number, b: number, c: number) => lattice[(((k + c) & 31) * LAT + ((j + b) & 31)) * LAT + ((i + a) & 31)];
  const m = (p: number, q: number, t: number) => p + (q - p) * t;
  return m(m(m(at(0, 0, 0), at(1, 0, 0), u), m(at(0, 1, 0), at(1, 1, 0), u), v), m(m(at(0, 0, 1), at(1, 0, 1), u), m(at(0, 1, 1), at(1, 1, 1), u), v), w);
}

/** How high the foam stands `a` m ahead of the crest and `u` m along it, in shares of the lens's mean depth. */
function topAt(u: number, a: number, long: number, eddy: number, C: StillLook): number {
  // Drawn aside by the eddies, so no lump is round.
  const wu = u + 0.5 * eddy * (noise(1.2 * u / eddy, 1.1 * a / eddy, 2.5) - 0.5) + 0.35 * a * (noise(0.5 * u / eddy, 9.5, 1) - 0.5);
  const wa = a + 0.6 * eddy * (noise(1.1 * u / eddy + 9, 1.2 * a / eddy, 7.5) - 0.5);
  let gust = 1;
  C.gusts.forEach(([every, share], n) => { gust *= Math.max(0, 1 + share * 2.6 * (noise(1.6 * u / every + 17 * n, 0.4 * a / every, 3.5 + n) - 0.5)); });
  // Its toe runs ahead in fingers, further where more foam comes.
  const reach = long * Math.sqrt(gust) * (1 + C.fingers * (1.8 * noise(1.1 * wu / eddy, 3.5, 0.3 * wa / eddy) - 0.9) + 0.35 * C.fingers * (noise(3.3 * wu / eddy, 1.5, 4) - 0.5));
  const s = wa / reach;
  if (s >= 1.25) return 0;
  const back = -wa / PACE;
  // Ahead a lens whose last quarter frays out; behind, what the wave has left behind it.
  const lens = 1.75 * (s > 0 ? Math.max(0, 1 - 0.93 * s) ** 0.75 * (1 - smooth((s - 0.55) / 0.7)) : Math.exp(-back / C.wake[0]) * smooth((C.wake[1] - back) / 0.5));
  const lump = 0.55 * noise(0.75 * wu / eddy, 0.6 * wa / eddy, 0.5) + 0.3 * noise(1.7 * wu / eddy + 5, 1.3 * wa / eddy, 8.5) + 0.15 * noise(3.7 * wu / eddy, 2.9 * wa / eddy + 3, 4.5);
  return gust * lens * Math.max(0, 1 + C.lumps * 4.2 * (lump - 0.5));
}

export interface StillCloud { place: DataTexture; move: DataTexture; pile: FoamPile; count: number; crest: number; foam: { full: number; long: number; deep: number }; perMetre: number; perSquare: number; across: number[]; /** Foam a piece stands for, over its width cubed. */ each: number; dispose(): void }

/** Lay the cloud along what now breaks near the eye; `height` is the drawn water's. */
export function layStillCloud(sea: { foamSections?: Float32Array; foamSectionCount?: number }, dx: number, eye: { x: number; y: number; z: number }, height: (x: number, z: number) => number, C: StillLook = STILL_CLOUD): StillCloud {
  const rows = new SectionRows(sea.foamSections!, sea.foamSectionCount!, dx);
  const pieces = new Float32Array(420 * HEAD_PIECE_STRIDE);
  const laid = layHeadPieces(rows, pieces, (x, z) => Math.hypot(x - eye.x, z - eye.z) < C.far);
  const most = C.width * C.height;
  const rnd = random(5);
  const HIGH = 1.4;
  const foam = foamFor(C.power, PACE, HIGH, C);
  const { full, long, deep } = foam;
  const eddy = 0.3 * HIGH;
  const at: number[][] = []; // x, over the water, z, across, the share of the length it lies at, the share of the depth
  const large = Math.max(1.6 * C.size[0], Math.min(C.size[1], C.size[2] * deep));
  // How far it is from each piece's middle to where its crest ends, m, to either side.
  const runs = Array.from({ length: laid }, (_, n) => [-1, 1].map((side) => {
    let steps = 0;
    for (let now = n; steps < 3; steps += 1) {
      const o = now * HEAD_PIECE_STRIDE;
      const next = Array.from({ length: laid }, (_q, m) => m).find((m) => m !== now && Math.abs(pieces[m * HEAD_PIECE_STRIDE + 20] - pieces[o + 20] - side * pieces[o + 21]) < 0.2 && Math.abs(pieces[m * HEAD_PIECE_STRIDE + 8] - pieces[o + 8]) < 3 && pieces[m * HEAD_PIECE_STRIDE + 10] > 0.15);
      if (next === undefined) break;
      now = next;
    }
    return (steps + 0.5) * pieces[n * HEAD_PIECE_STRIDE + 21];
  }));
  let crest = 0;
  let filled = 0; // metres of crest that got their pieces: the ring may be full before all have
  let near = 0;
  let nearPieces = 0;
  for (let n = 0; n < laid; n += 1) {
    const o = n * HEAD_PIECE_STRIDE;
    const x0 = pieces[o + 20];
    const w = pieces[o + 21];
    const curve = (field: number, q: number) => { const g = Math.min(FOAM_HEAD.controls - 1.001, Math.max(0, 1 + 2 * q)); const i = Math.floor(g); return pieces[o + 4 * i + field] * (1 - g + i) + pieces[o + 4 * i + 4 + field] * (g - i); };
    // Where the crest ends the foam does.
    if (curve(2, 0.5) < 0.15) continue;
    const endsAt = (q: number) => smooth(Math.min(runs[n][0] + (q - 0.5) * w, runs[n][1] - (q - 0.5) * w) / 3);
    crest += w;
    const away = Math.hypot(x0 - eye.x, height(x0, curve(0, 0.5)) - eye.y, curve(0, 0.5) - eye.z);
    const least = C.size[0] * Math.max(1, away / C.grows);
    const top = Math.max(large, 2 * least);
    // N(d) ~ 1/d^3: every doubling covers the same. The mean of d^2 for the number that lies `layers` deep.
    const size = () => (least ** -2 - rnd() * (least ** -2 - top ** -2)) ** -0.5;
    const square = (2 * Math.log(top / least)) / (least ** -2 - top ** -2);
    const count = Math.round((1.35 * w * C.layers * long) / ((Math.PI / 4) * square));
    let left = count;
    for (let turn = 0; turn < 90 * count && left > 0 && at.length < most; turn += 1) {
      const q = rnd();
      const x = x0 + (q - 0.5) * w;
      const a = -C.wake[1] * PACE + (C.wake[1] * PACE + 1.7 * long) * rnd();
      const stands = topAt(x, a, long, eddy, C) * endsAt(q);
      // As many as there is foam over the place.
      const h = 5.5 * rnd();
      if (h > stands) continue;
      const d = size();
      // Half sunk at the bottom, and never standing further out than half of itself.
      at.push([x, Math.max(0.15 * d, Math.min(h * deep, stands * deep - 0.3 * d)), curve(0, q) + a, d, a / long, h / stands]);
      left -= 1;
    }
    filled += w * (1 - left / count);
    if (away < C.grows) { near += w; nearPieces += count - left; }
    // Loose bits, low over the front and few higher up, in bursts along the crest.
    for (let k = 0; k < C.loose * w * 3 && at.length < most; k += 1) {
      const q = rnd();
      const x = x0 + (q - 0.5) * w;
      const a = long * (-0.1 + 0.9 * rnd());
      const burst = smooth((noise(0.9 * x, 1.1 * a, 13) - 0.45) / 0.35);
      if (rnd() > burst * endsAt(q)) continue;
      const out = rnd() ** 2.5;
      at.push([x, topAt(x, a, long, eddy, C) * deep + 0.03 + 1.8 * deep * out, curve(0, q) + a, Math.max(0.6 * least, 0.015 + 0.06 * rnd() ** 2 * (1 - 0.7 * out)), -9, 1]);
    }
  }
  // The pile: each piece's foam into the four nearest cells of its layer. All of them together hold what the front carries.
  const lo = [Infinity, Infinity];
  const hi = [-Infinity, -Infinity];
  for (const [x, , z] of at) { lo[0] = Math.min(lo[0], x); lo[1] = Math.min(lo[1], z); hi[0] = Math.max(hi[0], x); hi[1] = Math.max(hi[1], z); }
  const [x0, z0] = [lo[0] - 4 * C.cell, lo[1] - 4 * C.cell];
  const nx = Math.ceil((hi[0] - x0) / C.cell) + 4;
  const nz = Math.ceil((hi[1] - z0) / C.cell) + 4;
  const layer = 0.6 * deep;
  const pile = new Float32Array(nx * nz * 4);
  const held = at.reduce((sum, p) => sum + (p[4] > -5 ? p[3] ** 3 : 0), 0);
  // The lens itself holds `full`; what trails behind the crest comes on top.
  const each = (1.35 * full * filled) / held / C.cell ** 2;
  for (const [x, h, z, d, s] of at) {
    if (s < -5) continue;
    const gx = (x - x0) / C.cell - 0.5;
    const gz = (z - z0) / C.cell - 0.5;
    const [i, j] = [Math.floor(gx), Math.floor(gz)];
    const k = Math.min(3, Math.floor(h / layer));
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pile[4 * ((j + dj) * nx + i + di) + k] += each * d ** 3 * Math.abs(1 - di - gx + i) * Math.abs(1 - dj - gz + j);
  }
  const sheet = new DataTexture(Uint16Array.from(pile, DataUtils.toHalfFloat), nx, nz, RGBAFormat, HalfFloatType);
  Object.assign(sheet, { minFilter: LinearFilter, magFilter: LinearFilter, needsUpdate: true });
  // In no order, as the engine's ring has none.
  for (let n = at.length - 1; n > 0; n -= 1) { const k = Math.floor(rnd() * (n + 1)); [at[n], at[k]] = [at[k], at[n]]; }
  const place = new Float32Array(4 * most).fill(-1);
  const move = new Float32Array(4 * most);
  at.forEach(([x, h, z, d, s, up], n) => {
    const loose = s < -5;
    const roll = rnd();
    const kind = loose ? (d < 0.03 ? PIECE_KIND.drop : roll < 0.5 ? PIECE_KIND.crumb : PIECE_KIND.strand) : roll < C.strands ? PIECE_KIND.strand : roll < 0.92 ? PIECE_KIND.clump : PIECE_KIND.crumb;
    place.set([x, height(x, z) + h, z, loose ? 0.2 : Math.max(0, 0.9 - s)], 4 * n);
    // The top runs over the bottom, down along the front as it slopes, and an eddy turns it aside.
    const run = PACE * (0.5 + 0.65 * up);
    const falls = (height(x, z + 0.3) - height(x, z - 0.3)) / 0.6;
    const stir = (k: number) => 2.6 * (noise(x / eddy + k, h / eddy, z / eddy) - 0.5) * 1.3;
    move.set([stir(0), (run - 0.85 * PACE) * falls - (loose ? 0 : 1.1 * smooth((s - 0.3) / 0.6)) + stir(5) + (loose ? 1 : 0), run + stir(9), kind + Math.min(0.999, d / 2 / PIECE_WIDE)], 4 * n);
  });
  const across = at.map((p) => p[3]).sort((a, b) => a - b);
  const texture = (data: Float32Array) => { const t = new DataTexture(data, C.width, C.height, RGBAFormat, FloatType); Object.assign(t, { minFilter: NearestFilter, magFilter: NearestFilter, needsUpdate: true }); return t; };
  const [placed, moving] = [texture(place), texture(move)];
  return {
    each: each * C.cell ** 2, place: placed, move: moving, count: at.length, crest, foam, perMetre: near ? nearPieces / near : 0, perSquare: near ? nearPieces / near / (1.45 * long) : 0,
    across: [0.1, 0.5, 0.9, 1].map((q) => +across[Math.floor(q * (across.length - 1))].toFixed(3)),
    pile: {
      key: 'still',
      glsl: `uniform sampler2D fsPile; uniform vec4 fsFrom;
vec4 foamPileAt( vec2 place ) { return textureLod( fsPile, ( place - fsFrom.xy ) / ( fsFrom.z * vec2( textureSize( fsPile, 0 ) ) ), 0.0 ); }
float foamLayerAt( vec2 place ) { return fsFrom.w; }
vec3 foamSpeedAt( vec2 place ) { return vec3( 0.0, 0.0, ${0.85 * PACE} ); }`,
      uniforms: { fsPile: { value: sheet }, fsFrom: { value: new Vector4(x0, z0, C.cell, layer) } },
    },
    dispose: () => { for (const t of [placed, moving, sheet]) t.dispose(); },
  };
}
