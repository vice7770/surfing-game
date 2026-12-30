import { devParam } from '../../devTools';
import { CHURN_SIZE, CHURN_TILE } from '../water/churnTexture';
import { onWaterMoodChange, waterMood } from '../water/waterMood';
import { FOAM_LACE } from './foamLace';

/**
 * `?foamLight=snow`, off by default: the flat foam near the eye lit as what it is, a white mat that stands up, as snow is lit.
 *
 * Without it the lace's lumps are painted: a high place is light and a low one dark, whatever the hour, and the sun falls on all of
 * it alike. Here the lace's own height is looked up once more a hand's breadth toward the sun. The difference is a slope; what turns
 * to the sun gets more of it, what turns away less, and each side takes the sky as that side sees it: warm toward a low sun, blue away
 * from it, from the hour's own sky and no fixed tint. In the mean the mat gets as much sun as before. It has no light of its own, no
 * glitter and no texture of its own; it moves with the pattern, for it is the pattern's height, and is gone before a lump is under two
 * pixels. What the live pieces and the board's splash leave lying flat on the water lies on the same lumps.
 *
 * It acts in the big-wave light only (`waterMood.ts`). Off, every program is the same to the letter.
 */
export const FOAM_SNOW = {
  /** How far toward the sun the mat's height is looked for, m, for its slope; no nearer than a pixel is long. */
  look: 0.06,
  /**
   * How high the lumps stand, m, by the churn's folds (0.75 m and less) (P). The churn's small folds, its bubbles' rims and the net's own threads were looked
   * up here too: for four times the reads nobody saw them.
   */
  tall: 1.1,
  /** Of the lumps, what is left on a mat that is not fresh (P). */
  aged: 0.4,
  /** Light goes on round a lump: the cosine to the sun levels off to nothing over so much (P). */
  wrap: 0.2,
  /** How steep the lumps are in the mean, m a metre (P): so much sun as falls on the flat mat falls on them all together, no more. */
  steep: 0.4,
  /** Foam stands no steeper than this, m a metre, under a low sun and from a sun this high (its sine) on (P): a side of the churn's folds climbs two and more, and was one bright smear. */
  stand: [0.55, 1, 0.45] as const,
  /** Under a low sun so much of the slopes is left (P): with all of it the foam fell into two flat tones, warm and blue. */
  low: 0.7,
  /** In full sun it levels off: the cosine at which it is half way to nothing more (P). */
  cap: 0.45,
  /** What the side away gets from sunny foam round it, share of the sun on a flat mat: white that is half white hands on about a quarter (P). */
  thrown: 0.17,
  /** A side that leans sees less sky and more of the foam round it, not dark water as the sky's picture has it below the horizon: so much of the sky on the flat mat, times how far it leans off the water under it (P). */
  round: 0.6,
  /** Where the surfer or the wave stands before the sun only so much of the relief is left, in the sky's light: the shade lies over it, as clear as on the flat mat (P). */
  shaded: 0.35,
  /**
   * The side away is bluer, and no darker for it: what sun still comes round a lump has the hour's own sky's colour there, as bright as it was.
   * `from`: by so much less sun than on the flat mat it is whole; `most`: so much of it, under a low sun and from a sun as high as `stand` says (P). Without it lit and
   * shaded white were one grey at midday. Under a low sun the sky's side is blue by itself, and with this on top the foam was cream and blue paint.
   */
  blue: { from: 0.25, most: [0, 0.8] },
  /** Under the surfer's or the wave's own shadow the mat has so much of its sky: who stands before the sun hides some of that too (P). */
  under: 0.93,
  /** Of what was painted before in its place, lumps and folds, so much goes (P). */
  painted: [0.45, 0.25] as const,
  /**
   * Of the live pieces those that lie flat on the water (`PIECES_LOOK.laid`) take the same lumps' light, corner by corner. With one light for all
   * of them they were a grey sheet over the lit foam. `sky`: how much more sky a metre of fall toward the sun sees (P; at midday 0.2 more at half a metre).
   */
  laid: { sky: 0.4 },
  /**
   * The swells of the foam that stands up, a metre or two across, turn to the sun too: how much steeper it falls toward the sun over 0.6 m than over twice `wide`, m,
   * counts as standing so much higher among the foam round it, m, under a low sun and from a sun as high as `stand` says (P); at 0.3 and 0.5 the shade in the pile wavered, 27 % more there and back than today. Where the pile itself
   * falls as steep as `front`, m a metre, it is gone: a crest's whole front was one swell, and flat blue paint.
   */
  swells: { wide: 1.5, lift: [0.08, 0.15], front: [0.2, 0.6] } as const,
  /** The pixel's long side, m, up to which it is drawn whole and from which it is gone: a lump is then two pixels (P). */
  far: [0.12, 0.3] as const,
  /** On water that stands up so far (its upright's height) it comes in: on a groove's wall the pattern is drawn out to stripes, and has no lumps (P). */
  stands: [0.6, 0.85] as const,
} as const;

export function foamSnowSwitch(search?: string): boolean {
  return devParam('foamLight', search)?.trim().toLowerCase() === 'snow';
}

/** The switch as a sea's config spreads it: only where the sea is drawn in the big-wave light. */
export function foamSnowConfig(sea: { waterMood?: 'bold' }, search?: string): { foamLight?: 'snow' } {
  return sea.waterMood === 'bold' && foamSnowSwitch(search) ? { foamLight: 'snow' } : {};
}

let asked = false, on = false;
const listeners = new Set<() => void>();
const refresh = (): void => {
  if (on === (asked && waterMood.on)) return;
  on = !on;
  for (const listener of listeners) listener();
};
onWaterMoodChange(refresh);

/** Whether the programs are made with it now. */
export const foamSnowOn = (): boolean => on;
/** Its part of a program's key: nothing without it. */
export const foamSnowKey = (): string => (on ? '-snow' : '');

/** Called whenever that changes: the programs compile again. */
export function onFoamSnowChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyFoamSnowConfig(config: { foamLight?: 'snow' } | undefined): void {
  asked = config?.foamLight === 'snow';
  refresh();
}

const f = (v: number) => v.toFixed(4);
const S = FOAM_SNOW, L = FOAM_LACE;
/**
 * The mat's lumps: how high they stand, as the churn's folds are carried and turned in `canyonFroth`; how they climb; and the sun on a place of the mat, its cosine
 * there `faces`, against the flat mat's: soft round the lumps, level in full sun, as much in the mean as on the flat mat.
 */
const lumps = /* glsl */ `
float snowLump( vec2 p, vec2 flow, float level ) {
  const float period = 1.15;
  vec2 bend = sin( mat2( 0.61, -0.78, 0.88, 0.49 ) * p );
  float a = fract( waterTime / period + 0.08 * bend.y );
  float b = fract( a + 0.5 );
  float w = smoothstep( 0.0, 1.0, 1.0 - abs( 2.0 * a - 1.0 ) );
  vec2 shift = flow * ( period / ${f(CHURN_TILE)} );
  vec2 uv = ( p + 0.24 * bend ) / ${f(CHURN_TILE)};
  float folds = mix( textureLod( waterChurnMap, uv - ( b - 0.5 ) * shift + 0.18 * vec2( shift.y, -shift.x ), level ).b, textureLod( waterChurnMap, uv - ( a - 0.5 ) * shift, level ).b, w );
  return ( 1.0 + 1.4 * w * ( 1.0 - w ) * smoothstep( 0.0, 0.5, length( flow ) ) ) * ( folds - 0.5 );
}
// The churn's level for a pixel so long, m.
float snowLevel( float pixel ) { return max( 0.0, log2( ${f(CHURN_SIZE / CHURN_TILE)} * pixel ) ); }
// How they climb over a step, as steep as foam stands, and flatter under a low sun.
float snowClimb( float more, float apart ) {
  float rise = ${f(S.tall)} * more / apart, high = smoothstep( 0.0, ${f(S.stand[2])}, waterSunDirection.y ), most = mix( ${f(S.stand[0])}, ${f(S.stand[1])}, high );
  return mix( ${f(S.low)}, 1.0, high ) * rise / sqrt( 1.0 + rise * rise / ( most * most ) );
}
float snowFaces( float faces, float flat_ ) {
  vec2 soft = 0.5 * ( vec2( faces, flat_ ) + sqrt( vec2( faces * faces, flat_ * flat_ + ${f(S.steep ** 2)} * ( 1.0 - flat_ * flat_ ) ) + ${f(4 * S.wrap ** 2)} ) );
  float all = soft.x * flat_ / soft.y;
  return all * ( ${f(S.cap)} + flat_ ) / ( ${f(S.cap)} + all );
}
`;
const shared = /* glsl */ `
// \`?foamLight=snow\`: how much of the mat's own shape is drawn here; how it rises toward the sun, m a metre; its own upright, and the water's under it; the sun on it, how much of the sun nothing stands before; how far it turns away from it.
float snowOn = 0.0;
float snowRise = 0.0;
vec3 snowUp = vec3( 0.0, 1.0, 0.0 );
vec3 snowFlat = vec3( 0.0, 1.0, 0.0 );
vec3 snowSide = vec3( 0.0, 1.0, 0.0 );
float snowSun = 0.0;
float snowSeen = 1.0;
float snowAway = 0.0;
// The churn's folds here, about 0, as \`canyonFroth\` has just read them.
float snowRead = 0.0;
float snowHere = 0.0;
`;

/** Its shape, where the lace's own sums are at hand: the last lines of `foamLaceCover`. */
const shape = () => /* glsl */ `
  vec2 snowDx = dFdx( p ) / CHURN_TILE, snowDy = dFdy( p ) / CHURN_TILE, snowFlowX = dFdx( flowAll ), snowFlowY = dFdy( flowAll );
  snowOn = froth.z * smoothstep( 0.02, 0.15, cover ) * ( 1.0 - smoothstep( ${f(S.far[0])}, ${f(S.far[1])}, metres ) )
    * smoothstep( ${f(S.stands[0])}, ${f(S.stands[1])}, abs( normalize( cross( dFdx( vWaterWorld ), dFdy( vWaterWorld ) ) ).y ) );
  if ( snowOn > 0.0 ) {
    vec2 snowWay = normalize( waterSunDirection.xz );
    float snowApart = max( ${f(S.look)}, metres );
    // The current there, from how it changes over a pixel: where it changes fast the pattern is drawn stretched, and its slopes are as much less. With the current from here a steep place was a smear of one light.
    float snowDet = snowDx.x * snowDy.y - snowDx.y * snowDy.x;
    vec2 snowTo = snowApart / CHURN_TILE * vec2( snowWay.x * snowDy.y - snowWay.y * snowDy.x, snowDx.x * snowWay.y - snowDx.y * snowWay.x ) / ( abs( snowDet ) > 1e-12 ? snowDet : 1e-12 );
    vec2 snowBend = clamp( snowFlowX * snowTo.x + snowFlowY * snowTo.y, -0.5, 0.5 );
    snowRise = snowClimb( mix( ${f(S.aged)}, 1.0, fresh ) * ( snowLump( p + snowApart * snowWay, flowAll + snowBend, snowLevel( metres ) ) - snowHere ), snowApart );
    light -= snowOn * ( 1.0 - laceNear ) * ${f(S.painted[0] * L.lumps)} * fresh * lumps;
  }
`;

/** The sun on it, once the water's own normal stands. */
const sun = () => /* glsl */ `
  snowSun = moodFoamSun;
  if ( snowOn > 0.0 ) {
    snowFlat = normalize( waterN + waterN.y * vec3( moodStill.x, 0.0, moodStill.y ) );
    vec2 snowWay = normalize( waterSunDirection.xz );
    snowUp = normalize( snowFlat / max( 0.2, snowFlat.y ) - snowRise * vec3( snowWay.x, 0.0, snowWay.y ) );
    float faces = dot( snowUp, waterSunDirection );
    float flat_ = max( 0.05, moodFoamSun );
    faces = snowFaces( faces, flat_ );
    snowAway = snowOn * smoothstep( 0.0, ${f(S.blue.from)}, 1.0 - faces / flat_ );
    snowSun = mix( snowSun, faces + ${f(S.thrown)} * max( 0.0, flat_ - faces ), snowOn );
  }`;

const once = (text: string, from: string, to: string): string => {
  if (text.split(from).length !== 2) throw new Error(`foamSnow: expected once: ${from}`);
  return text.replace(from, () => to);
};

const HEAD = '// The live foam\'s lace: the share `foam` of the water,';
const COVER = 'vec3 foamLaceCover( vec2 p, vec2 flow, float foam, float air, vec3 froth ) {';
const READ = 'vec2 small = textureGrad( waterChurnMap, fine * p, fine * dx, fine * dy ).ba;';
const PHASES = ['vec2 phaseA = canyonFoamPhase( uv - ( a - 0.5 ) * shift, dx, dy );', 'vec2 creases = clamp( 0.5 + ( mix( phaseB, phaseA, w ) - 0.5 ) * contrast, 0.0, 1.0 );'];
const SEES = 'iblIrradiance += getIBLIrradiance( geometryNormal );';
const SUN = /\n {2}moodFoamSun = max\( 0\.0, dot\( normalize\( waterN [^;]*;/g;
const SKY = /iblIrradiance \*= mix\( moodSky, (vec3\( (?:1\.0|hourFoam\.y) \)), waterGlitterCover \);/g;

/** The water's pixel program with the lace in it, after every other rewrite; as it is without the switch, and where it has not the big-wave light. */
export function withFoamSnow(fragment: string, wanted = on): string {
  if (!wanted || !fragment.includes(COVER) || !fragment.includes('float moodFoamSun = 0.0;')) return fragment;
  let out = once(fragment, 'float moodFoamSun = 0.0;', `float moodFoamSun = 0.0;${shared}`);
  out = once(out, HEAD, `${lumps}${HEAD}`);
  // The lace scales the flow where the water hardly moves; the churn takes it as it is.
  out = once(out, COVER, `${COVER}\n  vec2 flowAll = flow;`);
  out = once(out, '  return vec3( cover, thick, light );', `${shape()}  return vec3( cover, thick, light );`);
  out = once(out, `, ${f(L.folds)} ) * mix( 1.0, ${f(L.gain)}, laceFresh )`, `, ${f(L.folds)} * ( 1.0 - ${f(S.painted[1])} * snowOn ) ) * mix( 1.0, ${f(L.gain)}, laceFresh )`);
  for (const line of [SUN, SKY]) if (out.match(line)?.length !== 1) throw new Error(`foamSnow: expected once: ${line}`);
  out = out.replace(SUN, (line) => `${line}${sun()}`);
  out = once(out, 'vec3( moodFoamSun ), clamp(', 'vec3( snowSun ), clamp(');
  out = once(out, 'vec3 moodDirect = ', `#if NUM_DIR_LIGHTS > 0
  snowSeen = clamp( directLight.color.g / max( 1e-4, directionalLights[ 0 ].color.g ), 0.0, 1.0 );
#endif
  vec3 moodDirect = `);
  // The churn is read once, there where the lace's grain is.
  out = once(once(once(out, READ, `${READ}\n  snowRead = broad.x;`), PHASES[0], `${PHASES[0]}\n  snowHere = snowRead;`), PHASES[1], `${PHASES[1]}\n  snowHere = contrast * ( mix( snowRead, snowHere, w ) - 0.5 );`);
  out = once(out, SEES, `if ( snowOn > 0.0 ) snowSide = normalize( mix( snowFlat, snowUp, mix( ${f(S.shaded)}, 1.0, snowSeen ) ) );
      ${SEES.replace('geometryNormal', 'snowOn > 0.0 ? normalize( mix( geometryNormal, ( viewMatrix * vec4( snowSide, 0.0 ) ).xyz, snowOn * waterGlitterCover ) ) : geometryNormal')}`);
  // The sky as the mat's side sees it: warm and bright toward the sun, blue and less on the side away, at each hour its own.
  return out.replace(SKY, (_line, flat: string) => `{
    vec3 snowSky = iblIrradiance;
    if ( snowOn > 0.0 ) {
      snowSky *= 1.0 + ${f(S.round)} * snowOn * ( 1.0 - dot( snowSide, snowFlat ) );
#if NUM_DIR_LIGHTS > 0
      const vec3 weigh = vec3( 0.2126, 0.7152, 0.0722 );
      vec3 round_ = mix( ${f(S.blue.most[0])}, ${f(S.blue.most[1])}, smoothstep( 0.0, ${f(S.stand[2])}, waterSunDirection.y ) ) * snowAway * snowSeen * snowSun * directionalLights[ 0 ].color;
      snowSky = snowSky * ( mix( 1.0, mix( ${f(S.under)}, 1.0, snowSeen ), snowOn ) + dot( round_, weigh ) / max( 1e-4, dot( snowSky, weigh ) ) ) - round_;
#endif
    }
    iblIrradiance = mix( iblIrradiance * moodSky, snowSky * ${flat}, waterGlitterCover );
  }`);
}

const PIECES_LIGHT = 'vFpLight = vec3( mix( vec2( ';
/** The live pieces' corner program (`FoamPieces`): what lies flat on the water lies on the same lumps. */
export function withSnowPieces(vertex: string, wanted = on): string {
  if (!wanted || !vertex.includes('vec3 foamSpeedAt(')) return vertex;
  const [before, after] = vertex.split(PIECES_LIGHT);
  if (after === undefined || vertex.split(PIECES_LIGHT).length !== 2) throw new Error('foamSnow: expected once: the light of a piece that lies');
  const laid = after.slice(0, after.indexOf(' )'));
  return `${before.replace('void main() {', () => `${flatLumps()}\nvoid main() {`)}vec2 fpLaid = vec2( ${laid} );
    if ( piled < 1.0 ) fpLaid *= snowLaid( world.xz, foamSpeedAt( world.xz ).xz, fpAway / ( projectionMatrix[ 1 ][ 1 ] * 0.5 * fpScreen.w ) );
    vFpLight = vec3( mix( fpLaid${after.slice(after.indexOf(' )') + 2)}`;
}

const SPLASH_LIGHT = /\n( *light = vec2\( [\d.]+ \) \* vec2\( clamp\( dot\( normal_, waterSunDirection \)[^;]*;)/g;
const SPLASH_SEEN = '\nif ( fpCover < 0.006 ) discard;\n';
/** The board's splash (`BoardPieces`): what lies of it on the water, the same, but by the pixel: its pieces are as wide as the lumps. */
export function withSnowSplash(program: { vertexShader: string; fragmentShader: string }, wanted = on): void {
  if (!wanted) return;
  if (program.vertexShader.match(SPLASH_LIGHT)?.length !== 1) throw new Error('foamSnow: expected once: the light of a splash that lies');
  program.vertexShader = once(program.vertexShader, 'void main() {', 'varying vec4 vSnowAt;\nvarying float vSnowLies;\nvoid main() {\n  vSnowAt = vec4( 0.0 );\n  vSnowLies = 0.0;')
    .replace(SPLASH_LIGHT, (_all, line: string) => `\n${line}\n      vSnowAt = vec4( at.xz + off, move.xz );\n      vSnowLies = smoothstep( ${f(S.stands[0])}, ${f(S.stands[1])}, normal_.y );`);
  program.fragmentShader = once(once(program.fragmentShader, SPLASH_SEEN, `${SPLASH_SEEN}if ( vSpForm.x > 0.5 && vSnowLies > 0.0 ) snowLit *= mix( vec2( 1.0 ), snowLaid( vSnowAt.xy, vSnowAt.zw, vSpDrops.z ), vSnowLies );\n`)
    .replace(/vFpLight\.([xy])\b/g, 'snowLit.$1'), 'void main() {', `varying vec4 vSnowAt;\nvarying float vSnowLies;\n${flatLumps()}\nvoid main() {\n  vec2 snowLit = vFpLight.xy;`);
}

const flatLumps = () => /* glsl */ `
uniform sampler2D waterChurnMap;
uniform float waterTime;
${lumps}// The sun and the sky on the lumps at a place, over those on a flat mat; \`pixel\`: m across a pixel there.
vec2 snowLaid( vec2 at, vec2 flow, float pixel ) {
  vec2 way = normalize( waterSunDirection.xz );
  float level = snowLevel( pixel ), apart = max( ${f(S.look)}, 2.0 * pixel );
  float rise = snowClimb( snowLump( at + apart * way, flow, level ) - snowLump( at, flow, level ), apart );
  float faces = dot( normalize( vec3( - rise * way.x, 1.0, - rise * way.y ) ), waterSunDirection );
  float flat_ = max( 0.05, waterSunDirection.y );
  faces = snowFaces( faces, flat_ ) / flat_;
  return vec2( faces + ${f(S.thrown)} * max( 0.0, 1.0 - faces ), clamp( 1.0 - ${f(S.laid.sky)} * rise, 0.6, 1.4 ) );
}
`;

/** How the pile lies, in `FoamShade`'s small pass. */
const LIES = 'lies.xyz = fpLies( xz, sea, fpPileAt( xz ) );';

/** The small pass that says how the foam lies (`foamShade.ts`), with its swells turned to the sun: twice more the pile's top a cell, nothing more at a pixel or a corner. `reach`: `PIECES_LOOK.between.reach`. */
export function withSnowSwells(fragment: string, reach: number, wanted = on): string {
  if (!wanted) return fragment;
  return once(fragment, LIES, `${LIES}
  vec2 swellWay = normalize( waterSunDirection.xz ), swellFar = ${f(S.swells.wide)} * swellWay;
  float swellWide = ( fpTop( xz - swellFar ) - fpTop( xz + swellFar ) ) * ${f(+(0.5 / S.swells.wide).toFixed(4))};
  vec2 swellFalls = lies.xy * ${f(+(0.5 / reach).toFixed(4))};
  float swell = dot( swellFalls, swellWay ) - swellWide;
  lies.z -= mix( ${f(S.swells.lift[0])}, ${f(S.swells.lift[1])}, smoothstep( 0.0, ${f(S.stand[2])}, waterSunDirection.y ) ) * swell / sqrt( 1.0 + swell * swell )
    * ( 1.0 - smoothstep( ${f(S.swells.front[0])}, ${f(S.swells.front[1])}, max( abs( swellWide ), 0.5 * length( swellFalls ) ) ) );`);
}
