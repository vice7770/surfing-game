/**
 * The relief of the new tube's pile (`tubeRun=on`): lumps that roll from its crest to its toe (docs/research/pool-tube-2027-01-02/
 * advice-pile.md, 4). **Drawn only.** The water one rides keeps its smooth pile, so round the surfer the lumps die down to it.
 *
 * `TubeProfile.drawn` works them out on the page and `TUBE_LUMPS_GLSL` on the card, by the same sums: both must give one surface.
 * The noise counts in whole numbers under 2^24, which the card's floats hold exactly. The third size, the crumbs of 0.1 to 0.35 m,
 * is finer than the water's nodes; it is the pieces and the lace's grain.
 *
 * Times are for a wave of 1.8 m and go with the root of its height, lengths go with its height. (P): settled by eye.
 */
export const TUBE_LUMPS = {
  /** Across, m; peak to valley, m; how fast they roll ahead of the crest, m/s (P: they cross the front within their life). */
  heaps: [2.1, 0.44, 1.3],
  small: [0.8, 0.24, 2.3],
  /** They grow between these, are halved between these and gone between these, s after the landing. */
  grows: [0.15, 0.8],
  halves: [1, 4],
  gone: [5, 8.5],
  /** The heaps surge: by so much of their height, every so many s, dying down in so many. */
  surge: [0.45, 0.7, 1.4],
  /** The share of a lump that lies under the smooth pile (P). */
  sunk: 0.3,
  /** They begin behind the landing by so much, m, and reach back to so far behind the crest while the void fills, s. */
  begins: 0.4,
  back: 1.5,
  fills: [0.6, 1.25],
  /** Over so many m they come in there; they go out from this share of the way to the toe to so many m past it. */
  comes: 1.2,
  out: [0.6, 0.3],
  /** Nothing of it up to so many m from the surfer, and all of it from the second on. */
  near: [1.1, 3.1],
} as const;
/** Lanes without a surfer near: a place far from any pool. */
export const NOBODY = 1e5;

const step = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const mod = (a: number, b: number) => a - b * Math.floor(a / b);

function hash(x: number, y: number): number {
  let a = mod(x, 289);
  a = mod(mod((34 * a + 1) * a, 289) + mod(y, 289), 289);
  return mod((34 * a + 1) * a, 289) / 288;
}
/** Even noise, 0 to 1. */
export function tubeNoise(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = step(0, 1, x - i), v = step(0, 1, y - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
/** Rounded tops and creased valleys, 0 to 1. */
function lump(x: number, y: number): number {
  const n = 2 * tubeNoise(x, y) - 1;
  return Math.sqrt(n * n + 0.01);
}

/** How high a lane's lumps are, a share of their height above, `since` s after the landing (of a 1.8 m wave). */
export const lumpsAt = (since: number): number => {
  const L = TUBE_LUMPS;
  return step(L.grows[0], L.grows[1], since) * (1 - 0.5 * step(L.halves[0], L.halves[1], since)) * (1 - step(L.gone[0], L.gone[1], since));
};
/** What the lumps add `d` m ahead of the crest in lane `x`, m. `center`, `fall`: the smooth pile's ridge; `rolled`: s since the crest was at the focus. */
export function lumpsOver(x: number, d: number, since: number, high: number, rolled: number, s: number, center: number, rise: number, fall: number): number {
  const L = TUBE_LUMPS, toe = center + fall;
  if (!(high > 0) || d > toe + L.out[1] * s || d < -L.back * s) return 0;
  const landed = center - rise - L.begins * s;
  const from = landed + (-L.back * s - landed) * step(L.fills[0], L.fills[1], since);
  const here = step(from, from + L.comes * s, d) * (1 - step(L.out[0] * toe, toe + L.out[1] * s, d));
  if (!(here > 0)) return 0;
  const surge = 1 + L.surge[0] * Math.cos((6.2831853 * since) / L.surge[1]) * Math.exp(-since / L.surge[2]);
  return high * here * (L.heaps[1] * surge * (lump(x / (L.heaps[0] * s), (d - L.heaps[2] * rolled) / (L.heaps[0] * s)) - L.sunk)
    + L.small[1] * (lump(x / (L.small[0] * s) + 7.3, (d - L.small[2] * rolled) / (L.small[0] * s)) - L.sunk));
}
/** How much of it is drawn so far from the surfer, m. */
export const lumpsNear = (x: number, z: number): number => step(TUBE_LUMPS.near[0], TUBE_LUMPS.near[1], Math.sqrt(x * x + z * z));

/**
 * The crest feathers before its lip is thrown: a narrow white edge, torn by the lace, for some metres along the crest ahead of the throw (the
 * owner's Surf Abu Dhabi clip). Drawn only.
 */
export const TUBE_FEATHER = {
  /** It comes between these, s before the landing of a 1.8 m wave (its lip flies 0.76 s and the throw runs 3 m along the crest in a second), and the pile's own white takes over between these after it. */
  comes: [-1.75, -0.8],
  goes: [0, 0.3],
  /** How white it gets: under 1, so that it stays a net (P). */
  white: 0.72,
  /** Its middle lies so far ahead of the crest, and it reaches so far to each side, whole and at all, of a 1.8 m wave, m (P). The clean face begins behind it. */
  lies: -0.12,
  wide: [0.08, 0.36],
} as const;
/** How white the feathering crest is `d` m ahead of it, `since` s after the landing (negative: to come), where the share `open` of the lip will be thrown. */
export function featherAt(since: number, d: number, open: number, s: number): number {
  const F = TUBE_FEATHER;
  return F.white * open * step(F.comes[0], F.comes[1], since) * (1 - step(F.goes[0], F.goes[1], since)) * (1 - step(F.wide[0], F.wide[1], Math.abs(d / s - F.lies)));
}

/** `hash` for the card. */
export const TUBE_HASH_GLSL = /* glsl */ `float tubeHash( float x, float y ) {
  float a = mod( x, 289.0 );
  a = mod( mod( ( 34.0 * a + 1.0 ) * a, 289.0 ) + mod( y, 289.0 ), 289.0 );
  return mod( ( 34.0 * a + 1.0 ) * a, 289.0 ) / 288.0;
}`;
const f = (v: number) => { const t = String(v); return /[.e]/.test(t) ? t : `${t}.0`; };
const L = TUBE_LUMPS, E = TUBE_FEATHER;
/** The same for the card: `tubeLump` is the lane (s since its landing, its lumps' height or, before the landing, less than nothing by the share of its lip that will be thrown, what its smooth ridge has over the ridden one, and the water it has lost behind its crest), `tubeAt` the place, `tubeRolled` the s since its crest was at the focus. */
export const TUBE_LUMPS_GLSL = /* glsl */ `
vec4 tubeLump = vec4( 0.0 );
vec2 tubeAt = vec2( 0.0 );
float tubeRolled = 0.0;
${TUBE_HASH_GLSL}
float tubeRound( float x, float y ) {
  float i = floor( x ), j = floor( y ), u = smoothstep( 0.0, 1.0, x - i ), v = smoothstep( 0.0, 1.0, y - j );
  float a = tubeHash( i, j ), b = tubeHash( i + 1.0, j ), c = tubeHash( i, j + 1.0 ), d = tubeHash( i + 1.0, j + 1.0 );
  float n = 2.0 * ( a + ( b - a ) * u + ( c - a + ( a - b - c + d ) * u ) * v ) - 1.0;
  return sqrt( n * n + 0.01 );
}
float tubeNear() {
  float x = tubeAt.x - tubeShape[3].x, z = tubeAt.y - tubeShape[3].y;
  return smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, sqrt( x * x + z * z ) );
}
// Where the broken water begins, m ahead of the crest: behind the landing while the void fills, then behind the crest.
float tubeBroken( float s, float since ) {
  float landed = tubeShape[1].x - tubeShape[1].y - ${f(L.begins)} * s;
  return landed + ( - ${f(L.back)} * s - landed ) * smoothstep( ${f(L.fills[0])}, ${f(L.fills[1])}, since );
}
float tubeLumps( float d ) {
  float s = tubeShape[3].z, toe = tubeShape[1].x + tubeShape[1].z, since = tubeLump.x;
  if ( tubeLump.y <= 0.0 || d > toe + ${f(L.out[1])} * s || d < - ${f(L.back)} * s ) return 0.0;
  float from = tubeBroken( s, since );
  float here = smoothstep( from, from + ${f(L.comes)} * s, d ) * ( 1.0 - smoothstep( ${f(L.out[0])} * toe, toe + ${f(L.out[1])} * s, d ) );
  if ( here <= 0.0 ) return 0.0;
  float surge = 1.0 + ${f(L.surge[0])} * cos( 6.2831853 * since / ${f(L.surge[1])} ) * exp( - since / ${f(L.surge[2])} );
  float x = tubeAt.x - tubeShape[3].w, heaps = ${f(L.heaps[0])} * s, few = ${f(L.small[0])} * s;
  return tubeLump.y * here * ( ${f(L.heaps[1])} * surge * ( tubeRound( x / heaps, ( d - ${f(L.heaps[2])} * tubeRolled ) / heaps ) - ${f(L.sunk)} )
    + ${f(L.small[1])} * ( tubeRound( x / few + 7.3, ( d - ${f(L.small[2])} * tubeRolled ) / few ) - ${f(L.sunk)} ) );
}
// How white the crest is before its lip is thrown (featherAt).
float tubeFeather( float d ) {
  float s = tubeShape[3].z, open = clamp( - tubeLump.y / s, 0.0, 1.0 );
  return ${f(E.white)} * open * smoothstep( ${f(E.comes[0])}, ${f(E.comes[1])}, tubeLump.x ) * ( 1.0 - smoothstep( ${f(E.goes[0])}, ${f(E.goes[1])}, tubeLump.x ) )
    * ( 1.0 - smoothstep( ${f(E.wide[0])}, ${f(E.wide[1])}, abs( d / s - ${f(E.lies)} ) ) );
}
// The foam on the pile goes with it and rolls as its heaps do. Carried by the water's own flow, which turns round between crest and toe, its picture was drawn out into streaks.
// It changes at once and under closed white: spread over a metre, the change tore the picture into a strip of single white and blue points.
vec2 tubeFlow( vec2 flow, float d ) {
  float s = tubeShape[3].z, toe = tubeShape[1].x + tubeShape[1].z, from = tubeBroken( s, tubeLump.x );
  if ( tubeLump.x < 0.5 || tubeLump.y <= 0.0 || d < from + 0.3 * s || d > toe - 0.6 * s ) return flow;
  return vec2( 0.0, tubeShape[2].z + ${f(L.heaps[2])} );
}`;
