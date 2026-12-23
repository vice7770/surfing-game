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
  folds: 0.4,
  /** Half the width of a rim, in cells, and in the height the pattern climbs over a pixel (P): 3 cm in all beside the board, no steps far off. */
  rim: [0.03, 0.7] as const,
  /** From which foam and to which its white is the pieces' own, and how much more light that sends back than the lit surface (P). */
  fresh: [0.25, 0.9] as const,
  gain: 1.5,
  /** Foam is no mirror: so much of the sky in the water under it is gone. Low over the water it was blue white with it, brighter than the foam that stands (P). */
  matte: 1,
  /** Of `thinFoam`'s thin layer, what is left on an old thread: its 0.18 is a mean over foam with its holes, and here the holes are cut (P). */
  film: 0.75,
  /**
   * Toward its rim a thread is thinner: over so much of the net's height, and of the grain's in a pore, about 3 cm, it is let through to
   * the first share and darker to the second (P). The cut itself stays sharp.
   */
  thins: [0.1, 0.12] as const,
  rims: [0.7, 0.86] as const,
  /** In a hole one sees the water's own blue, and only so much of the bubbles under it (P). */
  bubbles: 0.3,
  /** The white's colour at a luminance of one: what makes the lit flat foam the colour of the lit pieces, measured in the Canyon's midday. */
  white: [0.95, 1.014, 1.008] as const,
} as const;

const f = (v: number) => v.toFixed(4);
const LUMINANCE = 'vec3( 0.2126, 0.7152, 0.0722 )';

const WHITE = `uniform vec3 waterFoamColor;\n#define waterFoamWhite ( dot( waterFoamColor, ${LUMINANCE} ) * vec3( ${FOAM_LACE.white.map(f).join(', ')} ) )`;

const PARS = /* glsl */ `
// Where the net is read for a point the water carries: big cells and small ones, and they go along with it.
vec2 foamLaceAt( vec2 p ) {
  return p + ${f(FOAM_LACE.sizes)} * sin( mat2( 1.7, -1.6, 1.3, 2.1 ) * p + 0.9 * sin( mat2( -0.7, 1.1, 0.9, 0.6 ) * p ) );
}
// The live foam's lace: the share \`foam\` of the water, cut from the net's walls; and how thick it is there, 0 at a rim, 1 inside.
vec2 foamLaceCover( vec2 p, vec2 flow, float foam, float air, vec3 froth, vec2 footprint ) {
  float share = clamp( foam, 0.0, 1.0 ) * mix( ${f(FOAM_LACE.closed)}, 1.0, smoothstep( ${f(FOAM_LACE.airs[0])}, ${f(FOAM_LACE.airs[1])}, air ) );
  if ( share <= 0.004 ) return vec2( 0.0, 1.0 );
  const vec2 cell = FOAM_CELL * vec2( ${FOAM_LACE.cell.map(f).join(', ')} );
  // Not the longest side of the pixel's own patch of water, or everything low over the water would be a haze.
  float metres = mix( min( footprint.x, footprint.y ), max( footprint.x, footprint.y ), 0.35 );
  float pixel = metres / cell.x;
  float a = fract( waterTime / FOAM_FLOW_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  float offset = smoothstep( 0.0, 0.5, length( flow ) * FOAM_FLOW_PERIOD / FOAM_CELL );
  vec2 one = texture( waterFoamTile, foamLaceAt( p - flow * a * FOAM_FLOW_PERIOD ) / ( cell * FOAM_TILE ) ).rg;
  vec2 two = texture( waterFoamTile, foamLaceAt( p - flow * b * FOAM_FLOW_PERIOD ) / ( cell * FOAM_TILE ) + vec2( 17.3, 5.9 ) / FOAM_TILE * offset ).rg;
  // Half way two different nets lie over each other and their walls are half as deep: give them their depth back.
  float deep = 1.0 + 1.6 * w * ( 1.0 - w ) * offset;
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
  // Far off, where a cell is no more than a pixel, only the share is left.
  float net = mix( 1.0 - smoothstep( at - rim, at + rim, wall ), share, smoothstep( 0.35, 1.2, pixel ) );
  // The pores: the grain's lowest parts, as many as make up the rest of the share. Its spread, by a cubic.
  float pores = 1.0 - all / share;
  float off = pores - 0.5;
  float low = 0.545 + 0.47 * off + 0.5 * off * off * off - 0.35 * smoothstep( 0.12, 0.0, pores );
  float soft = max( ${f(FOAM_LACE.pore[0])}, min( 0.5, ${f(FOAM_LACE.pore[1])} * fwidth( froth.y ) ) );
  float cover = smoothstep( 0.004, 0.02, all ) * net * mix( 1.0 - pores, smoothstep( low - soft, low + soft, froth.y ), froth.z );
  float thick = min( smoothstep( 0.0, ${f(FOAM_LACE.thins[0])}, at - wall ), mix( 1.0, smoothstep( 0.0, ${f(FOAM_LACE.thins[1])}, froth.y - low ), froth.z ) );
  return vec2( cover, mix( thick, 1.0, smoothstep( 0.03, 0.12, pixel ) ) );
}
`;

const MIRROR = 'material.dfg = waterSkyDfg;';
const OLD_NET = /float waterLace = mix\( vWaterFoam, water\w*FoamCover\( .*\), waterFoamPattern \);/;
const DRAWN = /(?:\/\/ \?thinFoam=on .*\n[\s\S]*?)?diffuseColor\.rgb = mix\( waterUnder, .*, waterCover \);/;

/** The Canyon's Rich fragment, with `withCanyonFoam` in it, drawing the live foam's lace. Throws where a line it stands on is not there once. */
export function withFoamLace(fragment: string): string {
  const once = (what: string | RegExp) => { if (fragment.split(what).length !== 2) throw new Error(`Foam lace: expected once: ${what}`); };
  for (const what of [OLD_NET, DRAWN, 'uniform vec3 waterFoamColor;', 'vec3 froth = canyonFroth(', 'const float FOAM_THRESHOLDS', 'void main() {']) once(what);
  const band = fragment.includes('float waterBandShare') ? '  waterRollerCover = 0.0;\n  waterBandShare = 0.0;\n' : '';
  return fragment
    .replace(OLD_NET, 'float waterLace = vWaterFoam;')
    .replace(DRAWN, (drawn) => `vec2 laced = foamLaceCover( vWaterWorld.xz, vWaterFlow, vWaterFoam, vWaterAir, froth, waterFootprint );
  waterCover = laced.x * mix( ${f(FOAM_LACE.rims[0])}, 1.0, laced.y );
  waterUnder = mix( waterUnder, waterBody * waterBodyGain, ${f(1 - FOAM_LACE.bubbles)} * smoothstep( 0.2, 0.7, vWaterFoam ) );
  float laceFresh = max( smoothstep( ${f(FOAM_LACE.airs[0])}, ${f(FOAM_LACE.airs[1])}, vWaterAir ), smoothstep( ${f(FOAM_LACE.fresh[0])}, ${f(FOAM_LACE.fresh[1])}, vWaterFoam ) );
  waterCrease = mix( 1.0, waterCrease, ${f(FOAM_LACE.folds)} ) * mix( 1.0, ${f(FOAM_LACE.gain)}, laceFresh ) * mix( ${f(FOAM_LACE.rims[1])}, 1.0, laced.y );
${band}  ${drawn.replace(/(float waterThinShare = [^;]*;)/, `$1\n  waterThinShare *= ${f(FOAM_LACE.film)} * ( 1.0 - laceFresh );`)}`)
    .replace(/\bwaterFoamColor\b/g, 'waterFoamWhite')
    .replace('uniform vec3 waterFoamWhite;', WHITE)
    .replace('void main() {', `${PARS}\nvoid main() {`);
}

/** The same fragment once the horizon's mirror of the sky is in it (`skyReflection.ts`): the lace mirrors next to nothing. */
export function withMatteLace(fragment: string): string {
  if (fragment.split(MIRROR).length !== 2) throw new Error(`Foam lace: expected once: ${MIRROR}`);
  return fragment.replace(MIRROR, `material.dfg = waterSkyDfg * ( 1.0 - ${f(FOAM_LACE.matte)} * waterGlitterCover );`);
}
