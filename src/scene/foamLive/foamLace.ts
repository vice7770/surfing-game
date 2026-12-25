import { FOAM_CELL } from '../foamPattern';
import { FOAM_REFLECTANCE } from '../water/foamAlbedo';

/**
 * The flat foam on the water between and behind the live pieces (`?foamEngine=on`, the Canyon): what the pieces leave when they
 * are gone. A rewrite of the Rich water's own foam, after every other one; without the engine it is not called, and the water's
 * program is the same to the letter.
 *
 * - **Lace, no blur.** The foam a node holds (`vWaterFoam`, near the fronts from their rows: `foamUnder.ts`) is the share of the
 *   water it covers. It is cut out of one net of cells whose walls it follows: nearly closed with holes, then a net, then threads.
 *   The two phases that carry the net along with the water are laid over each other before the cut, not after it: two finished
 *   nets faded into each other are a haze. The rims are frayed by the churn's fine grain, and the same grain cuts pores of a few
 *   centimetres into what the net leaves: its threads are froth, not paper.
 * - **It ages.** Closed foam opens as the air under it leaves (`vWaterAir`, a few seconds after the front), then its field thins.
 * - **No painted folds.** The old front's band drew blue shadows on the flat water; what stands up there now are the pieces.
 * - **White, no green.** `#d8f2e9` in the sun is a yellow green beside the pieces. It is held at its luminance and taken to theirs.
 *
 * No texture more, and fewer reads: the net it replaces is not read any more, and the grain is the one the Canyon's foam has.
 */
export const FOAM_LACE = {
  /** The net's cells against `FOAM_CELL` (0.7 m), across and along (`foamLook`'s). */
  cell: [0.75, 1.01] as const,
  /**
   * The net's picture has no smaller stages. Seen edge-on a pixel is long: where it is longer than the first share of a cell the net
   * is read at twice the size, and so on, softly, at most so many times, and then only the foam's share is left (P). Read on at its
   * own size it was a weave of dashes a pixel or two long, all along the foot of a wave one looks along.
   */
  grows: [0.25, 3] as const,
  /** How far the net is pushed about, m, over a couple of metres: its cells are from half to one and a half times their size (P). */
  sizes: 0.22,
  /** How far the churn's fine and coarse grain push the rims about, in cells (P). */
  frays: [0.55, 0.45] as const,
  /** How unevenly the foam gathers from patch to patch (P). */
  gathers: 0.7,
  /** What is left of closed foam when the air has gone from under it, and the air from which it opens and is closed (P). */
  closed: 0.76,
  airs: [0.03, 0.6] as const,
  /** Of the share, as a power, what the net leaves, for hardly any foam and for closed; the pores take the rest: threads first, then small holes (P). */
  net: [0.75, 0.3] as const,
  /** Half the width of a pore's rim, in the grain's own height, and in what that climbs over a pixel (P). */
  pore: [0.04, 0.7] as const,
  /** How much of the churn's light and dark the closed foam keeps (P). */
  folds: 0.7,
  /** Half the width of a rim, in cells, and in the height the pattern climbs over a pixel (P): 3 cm in all beside the board, no steps far off. */
  rim: [0.03, 0.7] as const,
  /** From which foam and to which its white is the pieces' own, and how much more light that sends back than the lit surface (P). */
  fresh: [0.25, 0.9] as const,
  gain: 0.9,
  /**
   * Where fresh foam goes over into old the net's cells decide, how much (P): first its walls are fresh, last its middles. By the air
   * alone it was a clean line across the water, along the front's straight edge.
   */
  breaks: 1,
  /** Foam is no mirror: so much of the sky in the water under it is gone. Low over the water it was blue white with it, brighter than the foam that stands (P). */
  matte: 1,
  /** Of `thinFoam`'s thin layer, what is left on an old thread: its 0.18 is a mean over foam with its holes, and here the holes are cut (P). */
  film: 0.75,
  /**
   * Toward its rim a thread is thinner: over so much of the net's height, and of the grain's in a pore, about 3 cm, it is let through to
   * the first share and darker to the second (P). The cut itself stays sharp.
   */
  thins: [0.1, 0.12] as const,
  rims: [0.95, 1] as const,
  /**
   * What is left lying is a film with a raft of bubbles at its edge: bright rims, thin middles. The rim's own light on top and how
   * wide it is in the net's height; then how much of a middle is see-through and how much darker, from which height of the net on
   * it is one, and how much of that the churn's grain decides (P). None of it in fresh foam, which lies thick.
   */
  raft: { light: 0.35, wide: 0.08, open: 0.75, dark: 0.2, from: [0.06, 0.4] as const, grain: 1 },
  /**
   * Old foam close to the eye is no cut-out: it lies thin at its edge and thicker inside, a grey veil with threads and crumbs of
   * bubbles on it. `eye`: up to where it is drawn so and where it is the far lace again, m from the eye. `edge`: from where to where in
   * the net's height foam comes in, some centimetres, and how far the grain moves that: at a quarter of it the lines ran smooth, like
   * smoke. `crumbs`: from where to where in the fine grain a crumb comes in, and how much sooner in the thick than at the edge; twice
   * that closes the middles, and it is paint again. `veil`: what the film between the crumbs covers. `white`: how much of its youth a
   * crumb keeps. `light`: of the film, and of a crumb more. `ripples`: how much more the ripples light it; three times that drew black
   * dashes (P).
   */
  near: { eye: [13, 24], edge: [-0.2, 0.26, 1], crumbs: [0.47, 0.74, 0.35], veil: 0.45, white: 0.7, light: [0.85, 0.25], ripples: 0.6 },
  /** Fresh foam is no sheet: lumps and hollows of the net's size, share of its light (P). They hold farther off than the grain does. */
  lumps: 0.5,
  /** What is darker in it is bluer: the sky lights it there and not the sun. At half the light its red, green and blue are so much more (P). */
  shade: [-0.16, 0.02, 0.2] as const,
  /** In a hole one sees the water's own blue, and only so much of the bubbles under it (P). */
  bubbles: 0.3,
  /** The white's colour at a luminance of one: what makes the lit flat foam the colour of the lit pieces, measured in the Canyon's midday. */
  white: [0.95, 1.014, 1.008] as const,
} as const;

/**
 * The sizes the net is drawn at for a pixel `metres` long, in times its own, and what is left of it beside the foam's bare share: the shader's own sum.
 */
export function laceSizes(metres: number): { small: number; large: number; left: number } {
  const cell = FOAM_CELL * FOAM_LACE.cell[0];
  const doubled = Math.min(FOAM_LACE.grows[1], Math.log2(Math.max(1, metres / (FOAM_LACE.grows[0] * cell))));
  const small = 2 ** Math.floor(doubled), far = Math.min(1, Math.max(0, (metres / (cell * 2 ** doubled) - 0.35) / 0.85));
  return { small, large: doubled % 1 > 0.2 ? 2 * small : small, left: 1 - far * far * (3 - 2 * far) };
}

const f = (v: number) => v.toFixed(4);
const LUMINANCE = 'vec3( 0.2126, 0.7152, 0.0722 )';

const white = () => `uniform vec3 waterFoamColor;\n#define waterFoamWhite ( dot( waterFoamColor, ${LUMINANCE} ) * vec3( ${FOAM_LACE.white.map(f).join(', ')} ) )`;

const pars = () => /* glsl */ `
// Where the net is read for a point the water carries: big cells and small ones, and they go along with it.
vec2 foamLaceAt( vec2 p ) {
  return p + ${f(FOAM_LACE.sizes)} * sin( mat2( 1.7, -1.6, 1.3, 2.1 ) * p + 0.9 * sin( mat2( -0.7, 1.1, 0.9, 0.6 ) * p ) );
}
// How fresh the foam is there, written by the cover below.
float foamLaceFresh = 0.0;
// Old foam near the eye (\`FOAM_LACE.near\`): how much of that is drawn here, and how thick a crumb lies.
float laceNear = 0.0;
float laceBody = 0.0;
const vec2 LACE_EYE = vec2( ${FOAM_LACE.near.eye.map(f).join(', ')} );
const vec3 LACE_EDGE = vec3( ${FOAM_LACE.near.edge.map(f).join(', ')} );
const vec3 LACE_CRUMBS = vec3( ${FOAM_LACE.near.crumbs.map(f).join(', ')} );
const float LACE_VEIL = ${f(FOAM_LACE.near.veil)};
const float LACE_WHITE = ${f(FOAM_LACE.near.white)};
const vec2 LACE_LIGHT = vec2( ${FOAM_LACE.near.light.map(f).join(', ')} );
const float LACE_RIPPLES = ${f(FOAM_LACE.near.ripples)};
// What the hollows' shade makes of the colour (\`FOAM_LACE.shade\`): the big-wave light needs it once more.
vec3 laceTint = vec3( 1.0 );
// The live foam's lace: the share \`foam\` of the water, cut from the net's walls; how thick it is there, 0 at a rim, 1 inside; its light.
vec3 foamLaceCover( vec2 p, vec2 flow, float foam, float air, vec3 froth ) {
  float share = clamp( foam, 0.0, 1.0 ) * mix( ${f(FOAM_LACE.closed)}, 1.0, smoothstep( ${f(FOAM_LACE.airs[0])}, ${f(FOAM_LACE.airs[1])}, air ) );
  foamLaceFresh = 0.0;
  if ( share <= 0.004 ) return vec3( 0.0, 1.0, 1.0 );
  const vec2 cell = FOAM_CELL * vec2( ${FOAM_LACE.cell.map(f).join(', ')} );
  // The pixel's own patch of water, its long side, and how often the net is doubled for it.
  float metres = max( length( dFdx( p ) ), length( dFdy( p ) ) );
  float doubled = log2( max( 1.0, metres / ( ${f(FOAM_LACE.grows[0])} * cell.x ) ) );
  doubled = min( doubled, ${f(FOAM_LACE.grows[1])} );
  float pixel = metres / ( cell.x * exp2( doubled ) );
  float a = fract( waterTime / FOAM_FLOW_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  // In still water one net lies still, in moving water two take turns. Between them the second is faded in: pushed from the first's
  // place to its own over the few centimetres where the water begins to move, it was a braid along the front's edge.
  float offset = smoothstep( 0.0, 0.5, length( flow ) * FOAM_FLOW_PERIOD / FOAM_CELL );
  flow *= offset;
  w = mix( 1.0, w, offset );
  vec2 oneAt = foamLaceAt( p - flow * a * FOAM_FLOW_PERIOD ) / ( cell * FOAM_TILE );
  vec2 twoAt = foamLaceAt( p - flow * b * FOAM_FLOW_PERIOD ) / ( cell * FOAM_TILE ) + vec2( 17.3, 5.9 ) / FOAM_TILE;
  float size = exp2( - floor( doubled ) ), next = smoothstep( 0.2, 0.8, fract( doubled ) );
  vec2 one = texture( waterFoamTile, oneAt * size ).rg;
  vec2 two = texture( waterFoamTile, twoAt * size ).rg;
  if ( next > 0.0 ) {
    one = mix( one, texture( waterFoamTile, 0.5 * oneAt * size ).rg, next );
    two = mix( two, texture( waterFoamTile, 0.5 * twoAt * size ).rg, next );
  }
  // Half way two different nets lie over each other and their walls are half as deep: give them their depth back.
  float deep = ( 1.0 + 1.6 * w * ( 1.0 - w ) ) * ( 1.0 + 1.6 * next * ( 1.0 - next ) );
  vec2 cells = max( vec2( 0.0 ), ${f(0.35)} + ( mix( two, one, w ) - ${f(0.35)} ) * deep );
  share = clamp( share * ( 1.0 + ${f(FOAM_LACE.gathers)} * ( 2.0 * cells.y - 1.0 ) * ( 1.0 - share ) ), 0.0, 1.0 );
  float all = share;
  share = pow( all, mix( ${f(FOAM_LACE.net[0])}, ${f(FOAM_LACE.net[1])}, all ) );
  float open = 1.0 - smoothstep( 0.9, 1.0, share );
  float wall = cells.x + froth.z * open * ( ${f(FOAM_LACE.frays[0])} * ( 0.5 - froth.y ) + ${f(FOAM_LACE.frays[1])} * ( 0.5 - froth.x ) );
  float s = share * float( FOAM_THRESHOLDS.length() - 1 );
  int k = min( FOAM_THRESHOLDS.length() - 2, int( s ) );
  float at = mix( FOAM_THRESHOLDS[ k ], FOAM_THRESHOLDS[ k + 1 ], s - float( k ) );
  float rim = max( ${f(FOAM_LACE.rim[0])}, min( 0.5, ${f(FOAM_LACE.rim[1])} * fwidth( wall ) ) );
  // Far off, where even the largest cell is no more than a pixel, only the share is left.
  float far = smoothstep( 0.35, 1.2, pixel );
  float net = mix( 1.0 - smoothstep( at - rim, at + rim, wall ), share, far );
  // The pores: the grain's lowest parts, as many as make up the rest of the share. Its spread, by a cubic.
  float pores = 1.0 - all / share;
  float off = pores - 0.5;
  float low = 0.545 + 0.47 * off + 0.5 * off * off * off - 0.35 * smoothstep( 0.12, 0.0, pores );
  float soft = max( ${f(FOAM_LACE.pore[0])}, min( 0.5, ${f(FOAM_LACE.pore[1])} * fwidth( froth.y ) ) );
  float cover = smoothstep( 0.004, 0.02, all ) * net * mix( 1.0 - pores, smoothstep( low - soft, low + soft, froth.y ), froth.z );
  float thick = min( smoothstep( 0.0, ${f(FOAM_LACE.thins[0])}, at - wall ), mix( 1.0, smoothstep( 0.0, ${f(FOAM_LACE.thins[1])}, froth.y - low ), froth.z ) );
  float fresh = max( smoothstep( ${f(FOAM_LACE.airs[0])}, ${f(FOAM_LACE.airs[1])}, air ), smoothstep( ${f(FOAM_LACE.fresh[0])}, ${f(FOAM_LACE.fresh[1])}, foam ) );
  float middle_ = smoothstep( 0.0, 0.7, cells.x );
  fresh += ${f(2 * FOAM_LACE.breaks)} * fresh * ( 1.0 - fresh ) * ( 1.0 - 2.0 * middle_ ) * ( 1.0 - far );
  foamLaceFresh = fresh;
  float grain = ( 0.6 * froth.x + 0.4 * froth.y - 0.5 ) * froth.z;
  // The film between the rafts of bubbles, and the raft along its rim.
  float middle = smoothstep( ${f(FOAM_LACE.raft.from[0])}, ${f(FOAM_LACE.raft.from[1])}, wall - ${f(FOAM_LACE.raft.grain)} * grain ) * ( 1.0 - far ) * ( 1.0 - fresh );
  float edge = ( at - wall ) / max( ${f(FOAM_LACE.raft.wide)}, rim );
  float raft = exp( - edge * edge ) * ( 1.0 - far ) * ( 1.0 - 0.6 * fresh );
  float lumps = ( 0.5 - middle_ + 1.5 * grain ) * ( 1.0 - far );
  cover *= 1.0 - ${f(FOAM_LACE.raft.open)} * middle * ( 1.0 - raft );
  thick = mix( thick, 1.0, smoothstep( 0.03, 0.12, pixel ) );
  float light = 1.0 + ${f(FOAM_LACE.raft.light)} * raft - ${f(FOAM_LACE.raft.dark)} * middle + ${f(FOAM_LACE.lumps)} * fresh * lumps;
  // Not in fresh foam and not far off: there the sums above stand as they are, to the last digit.
  laceNear = clamp( 1.0 - fresh, 0.0, 1.0 ) * froth.z * ( 1.0 - smoothstep( LACE_EYE.x, LACE_EYE.y, distance( vWaterWorld, cameraPosition ) ) );
  if ( laceNear > 0.0 ) {
    float lies = smoothstep( 0.004, 0.02, all ) * smoothstep( LACE_EDGE.x, LACE_EDGE.y, at - cells.x + LACE_EDGE.z * ( 0.65 * froth.x + 0.35 * froth.y - 0.5 ) );
    laceBody = lies * smoothstep( LACE_CRUMBS.x, LACE_CRUMBS.y, froth.y + LACE_CRUMBS.z * ( lies - 0.5 ) );
    cover = mix( cover, mix( LACE_VEIL * lies * smoothstep( 0.2, 0.6, 0.5 * ( froth.x + froth.y ) ), 1.0, laceBody ), laceNear );
    thick = mix( thick, 1.0, laceNear );
    light = mix( light, LACE_LIGHT.x + LACE_LIGHT.y * laceBody, laceNear );
  }
  return vec3( cover, thick, light );
}
`;

/** How much less light old foam sends back (`?foamAlbedo=on`): over the same hair of air, so it drew the same line. */
const AGES = 'waterCrease *= waterFoamAlbedoScale( vWaterAir, vWaterFoam );';
const MIRROR = 'material.dfg = waterSkyDfg;';
const OLD_NET = /float waterLace = mix\( vWaterFoam, water\w*FoamCover\( .*\), waterFoamPattern \);/;
const DRAWN = /(?:\/\/ \?thinFoam=on .*\n[\s\S]*?)?diffuseColor\.rgb = mix\( waterUnder, .*, waterCover \);/;

/** The Canyon's Rich fragment, with `withCanyonFoam` in it, drawing the live foam's lace. Throws where a line it stands on is not there once. */
export function withFoamLace(fragment: string): string {
  const once = (what: string | RegExp) => { if (fragment.split(what).length !== 2) throw new Error(`Foam lace: expected once: ${what}`); };
  for (const what of [OLD_NET, DRAWN, 'uniform vec3 waterFoamColor;', 'vec3 froth = canyonFroth(', 'const float FOAM_THRESHOLDS', 'void main() {']) once(what);
  const band = fragment.includes('float waterBandShare') ? '  waterRollerCover = 0.0;\n  waterBandShare = 0.0;\n' : '';
  const ages = fragment.includes(AGES);
  return fragment
    .replace(AGES, '')
    .replace(OLD_NET, 'float waterLace = vWaterFoam;')
    .replace(DRAWN, (drawn) => `vec3 laced = foamLaceCover( vWaterWorld.xz, vWaterFlow, vWaterFoam, vWaterAir, froth );
  waterCover = laced.x * mix( ${f(FOAM_LACE.rims[0])}, 1.0, laced.y );
  waterUnder = mix( waterUnder, waterBody * waterBodyGain, ${f(1 - FOAM_LACE.bubbles)} * smoothstep( 0.2, 0.7, vWaterFoam ) );
  float laceFresh = foamLaceFresh, laceYoung = laceFresh;
  if ( laceNear > 0.0 ) {
    laceYoung += ( 1.0 - laceFresh ) * laceNear * laceBody * LACE_WHITE;
    laced.z *= 1.0 + LACE_RIPPLES * laceNear * clamp( dot( waterN, waterSunDirection ) / max( 0.2, waterSunDirection.y ) - 1.0, -0.6, 0.6 );
  }
  waterCrease = mix( 1.0, waterCrease${ages ? ` * mix( ${f(FOAM_REFLECTANCE.aged / FOAM_REFLECTANCE.fresh)}, 1.0, laceYoung )` : ''}, ${f(FOAM_LACE.folds)} ) * mix( 1.0, ${f(FOAM_LACE.gain)}, laceFresh ) * mix( ${f(FOAM_LACE.rims[1])}, 1.0, laced.y ) * laced.z;
${band}  ${drawn.replace(/(float waterThinShare = [^;]*;)/, `$1\n  waterThinShare = ${f(FOAM_LACE.film)} * ( 1.0 - laceYoung );`)}
  laceTint = 1.0 + 2.0 * clamp( 1.0 - waterCrease / mix( 1.0, ${f(FOAM_LACE.gain)}, laceFresh ), 0.0, 0.7 ) * waterCover * vec3( ${FOAM_LACE.shade.map(f).join(', ')} );
  diffuseColor.rgb *= laceTint;`)
    .replace(/\bwaterFoamColor\b/g, 'waterFoamWhite')
    .replace('uniform vec3 waterFoamWhite;', white())
    .replace('void main() {', `${pars()}\nvoid main() {`);
}

/** The same fragment once the horizon's mirror of the sky is in it (`skyReflection.ts`): the lace mirrors next to nothing. */
export function withMatteLace(fragment: string): string {
  if (fragment.split(MIRROR).length !== 2) throw new Error(`Foam lace: expected once: ${MIRROR}`);
  return fragment.replace(MIRROR, `material.dfg = waterSkyDfg * ( 1.0 - ${f(FOAM_LACE.matte)} * waterGlitterCover );`);
}

/**
 * The same fragment once the big-wave light is in it (`waterMood.ts`). That sets the foam's own colour against the whole one, colour by
 * colour, to part the sun on the foam from the sun through the wave. The lace makes its hollows bluer only afterwards: without this the
 * foam's share was under one in blue, and before a low sun the wave's light came through there and made them violet.
 */
export function withMoodLace(fragment: string): string {
  if (!fragment.includes('\n  moodFoam = ')) return fragment;
  const kept = /\n {2}moodFoam = ([^;]*);/g;
  if (fragment.match(kept)!.length !== 1) throw new Error('Foam lace: expected once: moodFoam');
  return fragment.replace(kept, (_line, foam: string) => `\n  moodFoam = ( ${foam.replace('waterFoamColor', 'waterFoamWhite')} ) * laceTint;`);
}
