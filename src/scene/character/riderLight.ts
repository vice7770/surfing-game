import { Vector2, Vector3, Vector4, Material, ShaderChunk, type Object3D, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { LUMP_CELLS, SLOPE_RANGE, waterLumps } from './waterLumps';

/**
 * `?riderLight=sea` (off by default; docs/research/rider-light-2026-12-30): the drawn surfer and the board stand in the light of
 * the place, and mirror it. Without it they are lit by the photo of the sky alone, three times over at midday, whose lower half is
 * one dark sea: no white water, no wave and no board is in their light or in their wet shine.
 *
 * - **Light on matt surfaces**: what comes from every side at the feet and at the head (`PlaceLight`: the sea's heights as they
 *   are drawn, its foam, the sky), as nine numbers each (Ramamoorthi & Hanrahan 2001, "An Efficient Representation for
 *   Irradiance Environment Maps").
 * - **The mirror**: one ray a pixel against the same heights. Where it meets the sea it shows the foam or the water there, elsewhere
 *   the photo's sky. A rough surface looks along a cone, not a line.
 * - **The body and the board stand in each other's light**: twelve bars and one strip hide a part of the light and of the mirror
 *   (Quilez, "capsule occlusion"; Iwanicki, "Lighting Technology of The Last of Us", SIGGRAPH 2013) and give back a little of
 *   their own colour (Jimenez et al. 2016, "Practical Realtime Strategies for Accurate Indirect Occlusion").
 * - **The film of water**: n = 1.33, so 0.02 of the light square on; under it the skin or the neoprene has nearly no mirror of its
 *   own (`underFilm`). Water that stands in sheets is smooth, a film thinner than the skin's relief follows it.
 *
 * Drawing only: no light of the scene, no exposure and no other material is touched.
 */
export const riderLight: { on: boolean; version: string } = { on: false, version: '' };
const listeners = new Set<() => void>();

/** `?riderLight=sea`; anything else: off. */
export function riderLightSwitch(search?: string): boolean {
  return devParam('riderLight', search)?.trim().toLowerCase() === 'sea';
}

/** The switch as a sea's config spreads it: absent when off. */
export function riderLightConfig(search?: string): { riderLight?: 'sea' } {
  return riderLightSwitch(search) ? { riderLight: 'sea' } : {};
}

/** The switch as a sea's config says (absent: off; a room's is). */
export function applyRiderLightConfig(config: { riderLight?: 'sea' } | undefined): void {
  setRiderLight(config?.riderLight === 'sea');
}

/** Tell `listener` when the switch turns. */
export function onRiderLightChange(listener: () => void): void { listeners.add(listener); }
/** The same for a thing of a surfer or a board, held weakly: one swapped for another is let go without being disposed. */
export function whileRiderLit<T extends object>(thing: T, change: (live: T) => void): void {
  const held = new WeakRef(thing);
  const listener = () => {
    const live = held.deref();
    if (live) change(live);
    else listeners.delete(listener);
  };
  listeners.add(listener);
}

export function setRiderLight(on: boolean, version = riderLight.version): void {
  if (on === riderLight.on && version === riderLight.version) return;
  Object.assign(riderLight, { on, version });
  for (const listener of listeners) listener();
}

/** Cells along a side of each of the two pictures of the place, and how wide a cell is in each, m: 12 m round the surfer finely, 48 m coarsely. */
export const PLACE_CELLS = 64;
export const PLACE_CELL = [0.1875, 0.75] as const;
/** Bars a body is made of here: trunk, thighs and shins, then the head, the arms and the feet, which a surfer far away does without (`FAR_BARS`). */
export const BARS = 12, FAR_BARS = 5;
/** What foam sends back at its whitest, as the foam's own colour has it (`foamAlbedo.ts`). */
export const FOAM_WHITE = 0.529;

const bars = (count: number) => Array.from({ length: count }, () => new Vector4());
export const riderLightUniforms = {
  /** The place from above (`PlaceLight`): how white the sea is there (under 0: the share of sand); how much of it is covered by what the board throws, as long as that flies; the sea's height over the feet and that of what flies there, m. Two sizes side by side. */
  rlPlace: { value: null as unknown },
  /** The light from every side as nine numbers at the feet (lower row) and at the head, and last the sky's on level water. */
  rlLight: { value: null as unknown },
  /** The body: x, z, the feet's height, and how far over it the head's row of light is, m. */
  rlBody: { value: new Vector4(0, 0, 0, 1.2) },
  /** The two pictures' first corners (x, z). */
  rlCorner: { value: new Vector4() },
  /** 1 once the place is known; before that they are lit as without the switch. The sky's light over the scene's `environmentIntensity`; the share of the sun they take. */
  rlOn: { value: new Vector3(0, 1, 1) },
  /** Toward the sun; the sun on the foam and on the water, as the foam's pieces have it; how much of the sky the foam takes. */
  rlSun: { value: new Vector3(0, 1, 0) },
  rlSunFoam: { value: new Vector4() },
  rlSunSea: { value: new Vector3() },
  /** The water's own colour as deep as it is here, a share of the light on it; the sand's, and how much of the photo's sky the sand is drawn with. */
  rlSea: { value: new Vector3() },
  rlSand: { value: new Vector4() },
  /** The bars: one end and the thickness, the other end. */
  rlBars: { value: bars(2 * BARS) },
  /** How many of the bars are counted. */
  rlMany: { value: BARS },
  /** 1 near the camera, 0 where a surfer is far away. */
  rlFine: { value: 1 },
  /** The gain of the sun in the film of water: the one the sea's own glints have at this hour (`waterMoodGlint`). */
  rlGlint: { value: 1 },
  /** The board: its middle and half its length; toward the nose and half its width; out of the deck, and how wet that is; the deck's colour, and how much of it stands in the sun. */
  rlDeck: { value: bars(4) },
  /** Where water stands on the deck (`waterLumps`). */
  rlLumps: { value: null as unknown },
};

/** The sun's and the sky's share on a limb seen through the water, which the water's program lights (`limbLight`). */
export const riderLimbUniforms = { riderLimb: { value: new Vector2(1, 1) } };
/** As `steepLimbs.ts` and `poolUnder.ts` write the light on such a limb, and `hourTints.ts` at dawn and sunset: three times the sky at midday, as above the water without the switch. */
const LIMB_SKY = /iblIrradiance = mix\( iblIrradiance, (?:\d\.\d+|hourUnder\.x) \* getIBLIrradiance\(/g, LIMB_SUN = 'moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );';

/** The water's pixel program with the surfer's own sun and sky on what of them is seen through it, after every other rewrite; off, or without such a limb, the program as it is. */
export function withRiderLimbs(shader: { uniforms: Record<string, { value: unknown }>; fragmentShader: string }): void {
  if (!riderLight.on || !shader.fragmentShader.includes(LIMB_SUN)) return;
  Object.assign(shader.uniforms, riderLimbUniforms);
  shader.fragmentShader = `uniform vec2 riderLimb;\n${shader.fragmentShader.replace(LIMB_SKY, 'iblIrradiance = mix( iblIrradiance, riderLimb.y * getIBLIrradiance(').replaceAll(LIMB_SUN, LIMB_SUN.replace('vec3( ', 'vec3( riderLimb.x * '))}`;
}
/** The water's cache key's part: empty without the switch. */
export const riderLimbKey = (): string => (riderLight.on ? '-riderLimbs' : '');

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/** GLSL: the place and what its surface sends to an eye. For the passes of `PlaceLight` and for the surfer's own programs. */
export const placePars = /* glsl */ `
uniform sampler2D rlPlace;
uniform vec4 rlBody;
uniform vec4 rlCorner;
uniform vec3 rlSun;
uniform vec4 rlSunFoam;
uniform vec3 rlSunSea;
uniform vec3 rlSea;
uniform vec4 rlSand;
vec4 rlTile( vec2 xz, float coarse ) {
  vec2 cell = clamp( ( xz - mix( rlCorner.xy, rlCorner.zw, coarse ) ) / mix( ${f(PLACE_CELL[0])}, ${f(PLACE_CELL[1])}, coarse ), 0.5, ${f(PLACE_CELLS - 0.5)} );
  return textureLod( rlPlace, vec2( cell.x + ${f(PLACE_CELLS)} * coarse, cell.y ) / ${f(PLACE_CELLS)} * vec2( 0.5, 1.0 ), 0.0 );
}
/** The place at a point, as fine as \`wide\` m of it are looked at. */
vec4 rlPlaceAt( vec2 xz, float wide ) {
  vec2 off = abs( xz - rlBody.xy );
  float coarse = max( smoothstep( 4.2, 5.6, max( off.x, off.y ) ), smoothstep( 0.35, 1.0, wide ) );
  return coarse <= 0.0 ? rlTile( xz, 0.0 ) : coarse >= 1.0 ? rlTile( xz, 1.0 ) : mix( rlTile( xz, 0.0 ), rlTile( xz, 1.0 ), coarse );
}
/**
 * How much of a cone from \`from\` (its height over the feet) along \`way\` meets the sea or what is thrown over it, where in the mean, and how white it is there
 * (under 0: sand). \`spread\`: half the cone's width over its length. What it meets first covers what is behind by its share, so a crest or a splash before the sky
 * has a soft edge. A ray that goes down and has met nothing meets the open sea.
 */
float rlTrace( vec3 from, vec3 way, float spread, out vec3 at, out float white ) {
  from.y += max( 0.0, 0.03 - ( from.y - rlPlaceAt( from.xz, 0.0 ).z ) );
  float t = 0.16, was = 0.0, over = 0.03, met = 0.0, open = 1.0, all_ = 0.0, found = 0.0;
  bool under = false;
  vec3 hit;
  at = vec3( 0.0 );
  white = 0.0;
  for ( int k = 0; k < 7; k ++ ) {
    vec3 p = from + t * way;
    vec4 here = rlPlaceAt( p.xz, spread * t );
    float gap = p.y - here.z;
    // Pieces in the air cover as much from the side as from above: their area over the height they fly in, for each metre of the way.
    if ( here.y > 0.001 ) {
      float high = max( 0.15, here.w - here.z ), hides = open * ( 1.0 - met ) * ( 1.0 - exp( - here.y * ( t - was ) / high ) ) * clamp( 0.5 + ( here.w - p.y ) / ( 0.2 + spread * t ), 0.0, 1.0 );
      at += hides * p;
      white += hides * ${f(FOAM_WHITE)};
      all_ += hides;
      open -= hides;
    }
    // Half the cone is in the sea where its middle meets it, all of it only as deep under as the cone is wide; a cell's height is known to some 4 cm.
    float share = clamp( 0.5 - 0.5 * gap / ( spread * t + 0.04 ), 0.0, 1.0 );
    if ( ! under && gap < 0.0 ) {
      under = true;
      hit = from + mix( was, t, over / ( over - gap ) ) * way;
      found = rlPlaceAt( hit.xz, spread * t ).x;
    }
    if ( share > met ) {
      float more = open * ( share - met );
      at += more * ( under ? hit : p );
      white += more * ( under ? found : here.x );
      all_ += more;
      met = share;
    }
    if ( met >= 1.0 ) break;
    was = t;
    over = gap;
    t *= 2.3;
  }
  float level = clamp( 0.5 - 0.5 * way.y / max( spread, 0.01 ), 0.0, 1.0 );
  if ( level > met ) {
    vec3 p = from + 24.0 * way;
    float more = open * ( level - met );
    at += more * ( under ? hit : p );
    white += more * ( under ? found : rlPlaceAt( p.xz, 1.0 ).x );
    all_ += more;
  }
  if ( all_ > 0.0 ) {
    at /= all_;
    white /= all_;
  }
  return all_;
}
/** Up from the sea's surface there. */
vec3 rlUp( vec3 at, float wide ) {
  float d = max( 0.2, wide );
  return normalize( vec3( rlPlaceAt( at.xz - vec2( d, 0.0 ), wide ).z - rlPlaceAt( at.xz + vec2( d, 0.0 ), wide ).z, 2.0 * d, rlPlaceAt( at.xz - vec2( 0.0, d ), wide ).z - rlPlaceAt( at.xz + vec2( 0.0, d ), wide ).z ) );
}
/**
 * What the surface there sends back along \`way\`. Foam: its whiteness in the sun and the sky as the drawn pieces take them (\`FoamPieces.ts\`, \`foamShade.ts\`).
 * Water: its own colour in the same light, and by Fresnel the sky it mirrors (\`mirrored\`). \`sky\`: the sky's light on level water.
 */
vec3 rlSends( float place, vec3 up, vec3 way, vec3 sky, vec3 mirrored ) {
  float faces = min( 1.25, max( 0.0, dot( up, rlSun ) + 0.6 ) / ( max( 0.2, rlSun.y ) + 0.6 ) ), own = clamp( place, 0.0, ${f(FOAM_WHITE)} ), white = own / ${f(FOAM_WHITE)}, sand = clamp( - place, 0.0, 1.0 );
  vec3 foam = own * ( rlSunFoam.rgb * faces + rlSunFoam.a * sky * ( 0.65 + 0.35 * up.y ) );
  vec3 light = rlSunSea * max( 0.0, dot( up, rlSun ) ) + sky * mix( 1.0, rlSand.w, sand ) * ( 0.5 + 0.5 * up.y );
  vec3 sea = mix( rlSea, rlSand.rgb, sand ) * light;
  float back = 0.02 + 0.98 * pow( 1.0 - clamp( - dot( way, up ), 0.0, 1.0 ), 5.0 );
  return ${f(1 / Math.PI)} * ( foam + ( 1.0 - white ) * sea ) + ( 1.0 - white ) * ( 1.0 - sand ) * back * mirrored;
}
`;

const names = (chunk: string) => chunk.replace('vec3 getIBLIrradiance(', 'vec3 skyIBLIrradiance(').replace('vec3 getIBLRadiance(', 'vec3 skyIBLRadiance(');

/** GLSL in place of three's `envmap_physical_pars_fragment`: the same two questions, answered by the place. */
const surroundings = (part: 'body' | 'board' | 'hair') => /* glsl */ `${part === 'body' ? '' : part === 'board' ? '#define RL_BOARD\n' : '#define RL_HAIR\n'}vec3 getIBLIrradiance( const in vec3 normal );
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness );
${names(ShaderChunk.envmap_physical_pars_fragment)}
/** The surface's own colour: what the bars and the strip that hide the light give back of it. */
vec3 rlOwn = vec3( 0.2 );
/** What of its light a surface still gets past the bars (x) and past the board (y). */
vec2 rlFree = vec2( 1.0 );
/** How whole the film of water over it is; three asks for the mirror under the film first, then for the film's. */
float rlFilm = 0.0;
bool rlUnder = true;
/** How much of what mirrors the sun is water: that share glints as the sea does. */
float rlWet = 0.0;
/** The film's own alpha, before a highlight smaller than a pixel is widened. */
float rlOwnAlpha = 1.0;
/** What of the normals' lean is a cloth's grain, whose fineness is already in its roughness: no reason to widen a highlight again. */
vec3 rlGrit = vec3( 0.0 ), rlGritFilm = vec3( 0.0 );
uniform vec3 rlOn;
uniform float rlGlint;
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
${placePars}
uniform sampler2D rlLight;
uniform vec4 rlBars[ ${2 * BARS} ];
uniform vec4 rlDeck[ 4 ];
#ifdef RL_BOARD
uniform highp sampler3D rlLumps;
#endif
uniform int rlMany;
uniform float rlFine;
vec3 rlHere() { return cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz; }
/** The light on a surface that looks along \`n\`, from the nine numbers at its height. */
vec3 rlShine( vec3 n, float high ) {
  float row = 0.25 + 0.5 * clamp( ( high - rlBody.z - 0.3 ) / rlBody.w, 0.0, 1.0 );
  #define RL( k ) textureLod( rlLight, vec2( ( float( k ) + 0.5 ) / 10.0, row ), 0.0 ).rgb
  return max( vec3( 0.0 ), RL( 0 ) + RL( 1 ) * n.y + RL( 2 ) * n.z + RL( 3 ) * n.x + RL( 4 ) * n.x * n.y + RL( 5 ) * n.y * n.z + RL( 6 ) * ( 3.0 * n.z * n.z - 1.0 ) + RL( 7 ) * n.x * n.z + RL( 8 ) * ( n.x * n.x - n.y * n.y ) );
}
vec3 rlLevelSky() { return textureLod( rlLight, vec2( 0.95, 0.5 ), 0.0 ).rgb; }
/** The point of a bar nearest to \`p\`. */
vec3 rlNear( vec3 p, vec3 a, vec3 along ) { return a + along * clamp( dot( p - a, along ) / max( 1e-5, dot( along, along ) ), 0.0, 1.0 ); }
/** The deck's light, as far as the sun reaches it past the surfer (\`sunOn\`). */
vec3 rlDeckSends() { return rlDeck[ 3 ].rgb * ( rlShine( rlDeck[ 2 ].xyz, rlDeck[ 0 ].y ) + rlOn.z * rlDeck[ 3 ].w * rlSunSea * max( 0.0, dot( rlDeck[ 2 ].xyz, rlSun ) ) ); }
/** The share of its light a bar takes from a surface: the form factor between a ball's and an endless rod's. \`toward\`: the way to the nearest point of the bar along the normal, \`away2\` its square, \`half2\`
 * the square of half the bar's length. Never more than all of it, or what is left turns negative and the light that goes to and fro has no end. Inside a bar it takes less the nearer the axis is: that is
 * the limb the surface itself lies on, or toes that are thinner than their bar. */
float rlBar( float toward, float away2, float thick, float half2 ) {
  float far2 = max( away2, thick * thick );
  return clamp( toward * inversesqrt( far2 ), 0.0, 1.0 ) * min( 1.0, thick * ( thick + sqrt( half2 ) ) * inversesqrt( far2 * ( far2 + half2 ) ) );
}
/** The share of its light a surface still gets past the bars (x) and past the board (y), which hides as a plate does. */
vec2 rlOpen( vec3 p, vec3 n ) {
  float open = 1.0;
  for ( int k = 0; k < rlMany; k ++ ) {
    vec4 a = rlBars[ 2 * k ];
    vec3 along = rlBars[ 2 * k + 1 ].xyz - a.xyz, d = rlNear( p, a.xyz, along ) - p;
    open *= 1.0 - rlBar( dot( n, d ), dot( d, d ), a.w, 0.25 * dot( along, along ) );
  }
  #ifdef RL_BOARD
    return vec2( open, 1.0 );
  #endif
  vec3 c = p - rlDeck[ 0 ].xyz;
  float high = dot( c, rlDeck[ 2 ].xyz ), u = dot( c, rlDeck[ 1 ].xyz );
  vec3 across = cross( rlDeck[ 2 ].xyz, rlDeck[ 1 ].xyz );
  float v = dot( c, across );
  vec3 d = ( clamp( u, -rlDeck[ 0 ].w, rlDeck[ 0 ].w ) - u ) * rlDeck[ 1 ].xyz + ( clamp( v, -rlDeck[ 1 ].w, rlDeck[ 1 ].w ) - v ) * across - high * rlDeck[ 2 ].xyz;
  float far2 = dot( d, d ) + 1e-4, far = sqrt( far2 ), area = 4.0 * rlDeck[ 1 ].w * min( rlDeck[ 0 ].w, rlDeck[ 1 ].w + 1.5 * far );
  return vec2( open, 1.0 - step( 0.02, abs( high ) ) * clamp( dot( n, d ) / far, 0.0, 1.0 ) * abs( high ) / far * area / ( PI * far2 + area ) );
}
/** How much of a cone from \`p\` along \`way\` the bars (x) and the board (y) stand in. */
vec2 rlHides( vec3 p, vec3 way, float spread ) {
  float open = 1.0;
  for ( int k = 0; k < rlMany; k ++ ) {
    vec4 a = rlBars[ 2 * k ];
    vec3 along = rlBars[ 2 * k + 1 ].xyz - a.xyz, w = p - a.xyz;
    // The ray's and the bar's points nearest to each other.
    float b = dot( way, along ), c = max( 1e-5, dot( along, along ) ), d = dot( way, w ), e = dot( along, w ), det = max( 1e-5, c - b * b );
    float s = clamp( ( e - b * d ) / det, 0.0, 1.0 ), t = b * s - d;
    // A ray meets another limb's axis no nearer than that limb is thick: what comes nearer is the bar the surface itself lies on.
    float other = smoothstep( 0.8, 1.6, t / a.w );
    if ( other <= 0.0 ) continue;
    // The bars are a finger's width off the skin as drawn: no edge of theirs is sharper than that.
    float gap = length( w + t * way - s * along ) - a.w;
    open *= 1.0 - other * clamp( 0.5 - 0.5 * gap / ( spread * t + 0.02 ), 0.0, 1.0 );
  }
  #ifdef RL_BOARD
    return vec2( 1.0 - open, 0.0 );
  #endif
  vec3 c = p - rlDeck[ 0 ].xyz;
  float high = dot( c, rlDeck[ 2 ].xyz ), t = - high / ( abs( dot( way, rlDeck[ 2 ].xyz ) ) < 1e-3 ? 1e-3 : dot( way, rlDeck[ 2 ].xyz ) );
  float plate = 0.0;
  if ( t > 0.0 && abs( high ) > 0.02 ) {
    vec3 at = c + t * way;
    vec2 room = vec2( rlDeck[ 0 ].w - abs( dot( at, rlDeck[ 1 ].xyz ) ), rlDeck[ 1 ].w - abs( dot( at, cross( rlDeck[ 2 ].xyz, rlDeck[ 1 ].xyz ) ) ) );
    room = clamp( 0.5 + 0.5 * room / ( spread * t + 0.02 ), 0.0, 1.0 );
    plate = room.x * room.y;
  }
  return vec2( 1.0 - open, plate );
}
vec3 getIBLIrradiance( const in vec3 normal ) {
  if ( rlOn.x < 0.5 ) return skyIBLIrradiance( normal );
  vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix ), p = rlHere(), light = rlShine( n, p.y );
  #ifdef RL_HAIR
    return light;
  #endif
  rlFree = rlOpen( p, n );
  // A limb that hides the light gives back its own share, and the light goes to and fro; the board gives back the deck's.
  return rlFree.x * ( light * rlFree.y / ( 1.0 - rlOwn * ( 1.0 - rlFree.x ) ) + ( 1.0 - rlFree.y ) * ( dot( p - rlDeck[ 0 ].xyz, rlDeck[ 2 ].xyz ) > 0.0 ? rlDeckSends() : vec3( 0.0 ) ) );
}
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
  if ( rlOn.x < 0.5 ) return skyIBLRadiance( viewDir, normal, roughness );
  vec3 way = transformDirectionByInverseViewMatrix( normalize( mix( reflect( - viewDir, normal ), normal, pow4( roughness ) ) ), viewMatrix ), p = rlHere(), at;
  float place;
  vec3 around = ${f(1 / Math.PI)} * rlShine( way, p.y );
  // Half the width of the lobe over its length: half the facets of GGX lean less than its alpha, and a mirror that leans turns the ray twice as far.
  float spread = max( 0.012, 2.0 * roughness * roughness );
  #ifdef RL_HAIR
    return around;
  #endif
  // Under a whole film a tenth of the mirror is left (underWater): no ray for that.
  bool under = rlUnder;
  rlUnder = false;
  if ( under && rlFilm > 0.85 ) return rlFree.x * around;
  #ifdef RL_BOARD
    // From far away a board is a dozen pixels high: the light from that side will do.
    if ( rlFine <= 0.0 ) return rlFree.x * around;
  #endif
  // So wide a lobe takes in nearly all the hemisphere: the nine numbers have it.
  float broad = smoothstep( 0.45, 0.65, roughness );
  #ifdef RL_BOARD
    broad = max( broad, 1.0 - rlFine );
  #endif
  vec3 seen = around;
  if ( broad < 1.0 ) {
    vec3 sky = textureCubeUV( envMap, envMapRotation * way, roughness ).rgb * envMapIntensity * rlOn.y;
    float met = rlTrace( vec3( p.x, p.y - rlBody.z, p.z ), way, spread, at, place );
    float wide = spread * length( at - vec3( p.x, p.y - rlBody.z, p.z ) );
    if ( met > 0.0 ) {
      vec3 up = rlUp( at, wide );
      sky = mix( sky, rlSends( place, up, way, rlLevelSky(), ${f(1 / Math.PI)} * rlShine( reflect( way, up ), p.y ) ), met );
    }
    seen = mix( sky, around, broad );
  }
  vec2 hidden = rlHides( p, way, spread );
  // The limb there turns this way, and we stand in its light as it does in ours.
  return mix( hidden.y > 0.0 ? mix( seen, ${f(1 / Math.PI)} * rlDeckSends(), hidden.y ) : seen, ${f(1 / Math.PI)} * rlFree.x * rlOwn * rlShine( - way, p.y ), hidden.x );
}
#else
vec3 getIBLIrradiance( const in vec3 normal ) { return vec3( 0.0 ); }
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) { return vec3( 0.0 ); }
#endif
`;

const SURROUNDINGS = '#include <envmap_physical_pars_fragment>', LIGHTS = '#include <lights_physical_fragment>';

/** The film of water as it is, in the program of a dressed body (`dressMaterial`): from, to. */
export const FILM: readonly (readonly [today: string, film: string])[] = [
  // Closed over all that is wet: how much of the light it throws back is n's word, not a share.
  ['material.clearcoat = clamp(0.045 + material.clearcoat * wet + 0.28 * surfaceFilm + 0.24 * bead, 0.0, 0.89);', 'material.clearcoat = mix(0.045, 1.0, wet);\n            material.clearcoatF0 = vec3(mix(0.04, 0.02, wet));'],
  // It stands in sheets and runs, and between them it is thinner than the skin's own relief and follows it. No sheet on a moving body is flat: on the owner's photos the
  // shine of wet skin and neoprene is soft streaks a finger wide, and no picture of the wave stands in it.
  ['material.clearcoat *= 1.0 - bareWet * (0.80 - 0.36 * smoothstep(0.45, 0.85, runs));', ''],
  ['material.clearcoatRoughness += bareWet * (0.18 - 0.12 * runs);', `material.clearcoatRoughness = mix(material.clearcoatRoughness, mix(0.38, 0.22, smoothstep(0.3, 0.75, runs)), bareWet);
              material.clearcoatRoughness = max(material.clearcoatRoughness, 0.34 * wet * fabric);
              float underWater = mix(1.0, 0.09, wet);
              rlFilm = wet;
              rlWet = wet;
              material.specularColor *= underWater;
              material.specularColorBlended *= underWater;
              material.specularF90 *= underWater;`],
  // A film of water throws light back into a rough matt thing, so wet cloth is darker (Lekner & Dorf 1988). Skin does that inside its own smooth surface already, dry or wet, so it
  // keeps its colour; no measurement of wet skin in visible light was found. It was cut to 0.84, a sixth of every wet skin's light.
  ['mix(0.84, 0.57, fabric), wet)', 'mix(1.0, 0.57, fabric), wet)'],
  // Skin that looks down mirrors the sea and the board now: the emergency cut goes.
  ['float looksDown = 0.95 *', 'float looksDown = 0.0 *'],
];

/** A line of the hair's program (`hairFinish`). Its cards lie over each other round the head's bar and look every way: no bar is in its light, and its mirror is the light from that side. */
const HAIR = 'float soaked = smoothstep(0.0, 0.93, vMoisture);';

/** Loose cloth's film of water (`clothMaterial`). */
const CLOTH = 'float film = pow(soaked, 5.0);';
/** How much the film's facets hide each other: by its own roughness, not by the widened one, which took a twentieth of the light away. */
const HIDES = /(vec3 BRDF_GGX_Clearcoat\([\s\S]*?V_GGX_SmithCorrelated\( )alpha,/;
/** The sun in the film (three's `RE_Direct_Physical`): with the gain the sea's own glints have, and no other light. */
const GLINT = ['clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat(', 'clearcoatSpecularDirect += ( rlOn.x < 0.5 ? 1.0 : mix( 1.0, rlGlint, rlWet ) ) * ccIrradiance * BRDF_GGX_Clearcoat('] as const, DIRECT = '#include <lights_physical_pars_fragment>';

/** The deck's water: how wide its picture is, m, and its slope in the mean. */
export const WATER = { wide: 0.2, lumps: 0.15 };
/** The wet deck: over the wax, which stays matt, the water lies smooth between the bumps (`waxPixels`: the wax is the rough part). Only where the place is known: before the sky has come `rlDeck` and `rlHere` don't stand in the program, and the board's didn't compile. */
const wetDeck = () => `#if defined( USE_ROUGHNESSMAP ) && defined( RL_BOARD ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
  float lies = rlDeck[ 2 ].w * smoothstep( 0.78, 0.5, roughnessFactor );
  material.clearcoat = mix( material.clearcoat, 1.0, lies );
  material.clearcoatF0 = mix( material.clearcoatF0, vec3( 0.02 ), lies );
  material.clearcoatRoughness = mix( material.clearcoatRoughness, 0.12, lies );
  rlWet = lies;
  vec3 off = rlHere() - rlDeck[ 0 ].xyz, across = cross( rlDeck[ 2 ].xyz, rlDeck[ 1 ].xyz ), at = vec3( dot( off, rlDeck[ 1 ].xyz ), 0.5 * dot( off, across ), 0.0 ) / ${f(WATER.wide)}, atX = dFdx( at ), atY = dFdy( at );
  if ( lies > 0.0 ) {
    // The water lies on the wax in lumps, nearly flat but for their edges: what of the slopes is wider than a pixel glints one by one as the sea does, the rest is in the lobe.
    vec2 slopes = ${f(SLOPE_RANGE)} * vec2( 1.0, 0.5 ) * ( textureGrad( rlLumps, at, 0.5 * atX, 0.5 * atY ).rg - 0.498 );
    slopes *= lies * ${f(WATER.lumps)} * ( 0.25 + 0.6 * dot( slopes, slopes ) );
    slopes *= min( 1.0, 0.7 / max( length( slopes ), 1e-4 ) );
    clearcoatNormal = normalize( clearcoatNormal - ( viewMatrix * vec4( slopes.x * rlDeck[ 1 ].xyz + slopes.y * across, 0.0 ) ).xyz );
    float pixels = 0.7 * length( vec2( length( atX ), length( atY ) ) ) * ${f(LUMP_CELLS / 5)};
    material.clearcoatRoughness = sqrt( sqrt( pow4( material.clearcoatRoughness ) + 2.0 * lies * ${f(+(WATER.lumps ** 2).toFixed(5))} * ( 1.0 - 1.0 / ( 1.0 + pixels * pixels ) ) ) );
  }
#endif`;
/**
 * A highlight smaller than a pixel: what the normal turns within the pixel is added to the lobe, so that it is neither lost nor sparkles (Tokuyoshi & Kaplanyan 2019,
 * "Improved Geometric Specular Antialiasing": a kernel of 1/(2 pi) of a pixel's variance, no more than 0.18). Its facets hide each other no more than before (`HIDES`). After the film, whose own roughness is written over three's.
 */
const FILTERED = `{
  vec3 du = dFdx( normal + rlGrit ), dv = dFdy( normal + rlGrit );
  material.roughness = sqrt( sqrt( pow4( material.roughness ) + min( 0.18, 0.3183 * ( dot( du, du ) + dot( dv, dv ) ) ) ) );
  #ifdef USE_CLEARCOAT
    rlOwnAlpha = pow2( material.clearcoatRoughness );
    du = dFdx( clearcoatNormal + rlGritFilm );
    dv = dFdy( clearcoatNormal + rlGritFilm );
    material.clearcoatRoughness = sqrt( sqrt( pow4( material.clearcoatRoughness ) + min( 0.18, 0.3183 * ( dot( du, du ) + dot( dv, dv ) ) ) ) );
  #endif
}`, BEGIN = '#include <lights_fragment_begin>';
/**
 * What lies under the film loses what the film throws back, no more: three takes a smooth mirror's Fresnel there, which goes to 1 at every outline, while a rough film throws
 * back a third of that, so every limb had a dark line round it (Kulla & Conty 2017, "Revisiting Physically Based Shading at Imageworks": one less the coat's own albedo).
 */
const COAT = ['vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );', 'vec3 Fcc = EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );'] as const;
/** The sun as the drawn foam has it at this hour (`hourFoam`): one sun for the surfer and the white water beside them. */
const SUN = '#define getDirectionalLightInfo( l, d ) getDirectionalLightInfo( l, d ); d.color *= ( rlOn.x < 0.5 ? 1.0 : rlOn.z )';

function lit(shader: WebGLProgramParametersWithUniforms, board: boolean): void {
  let { fragmentShader } = shader;
  if (!fragmentShader.includes(SURROUNDINGS)) return;
  fragmentShader = fragmentShader.replace(SURROUNDINGS, () => surroundings(board ? 'board' : fragmentShader.includes(HAIR) ? 'hair' : 'body')).replace(LIGHTS, () => `rlOwn = min( diffuseColor.rgb, 0.95 );\n${LIGHTS}\n${board ? wetDeck() : ''}\n${SUN}`).replace(BEGIN, () => `${FILTERED}\n${BEGIN}`).replace(COAT[0], () => COAT[1])
    .replace(DIRECT, () => ShaderChunk.lights_physical_pars_fragment.replace(GLINT[0], () => GLINT[1]).replace(HIDES, '$1rlOwnAlpha,')).replace(HAIR, () => `${HAIR}\nrlWet = soaked;`).replace(CLOTH, () => `${CLOTH}\nrlWet = film;`);
  if (fragmentShader.includes(FILM[1][0])) for (const [today, film] of FILM) fragmentShader = fragmentShader.replace(today, () => film);
  shader.fragmentShader = fragmentShader;
  if (board) riderLightUniforms.rlLumps.value ??= waterLumps();
  Object.assign(shader.uniforms, riderLightUniforms);
}

const taken = new WeakSet<Material>();

/** Light the materials under `root` by the place while the switch is on (`?riderLight=sea`); off, their programs and keys are what they were, to the letter. After `hazeObject`. */
export function riderLit(root: Object3D, board = false): void {
  root.traverse((object) => {
    const { material } = object as Object3D & { material?: Material | Material[] };
    if (material) for (const each of ([] as Material[]).concat(material)) if ((each as Material & { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial) take(each, board);
  });
}

function take(material: Material, board: boolean): void {
  if (taken.has(material)) return;
  taken.add(material);
  const before = material.onBeforeCompile, ownKey = material.customProgramCacheKey;
  // Three's own key is the text of `onBeforeCompile`, which becomes this one's.
  const own = ownKey === Material.prototype.customProgramCacheKey ? before.toString() : undefined;
  material.onBeforeCompile = function riderLitCompile(this: Material, shader: WebGLProgramParametersWithUniforms, renderer: WebGLRenderer) {
    before.call(this, shader, renderer);
    if (riderLight.on) lit(shader, board);
  };
  keepCompiledUniforms(material);
  material.customProgramCacheKey = function riderLitKey(this: Material) {
    return `${own ?? ownKey.call(this)}${riderLight.on ? `-riderLight${board ? 'Board' : ''}${riderLight.version}` : ''}`;
  };
  whileRiderLit(material, (live) => { live.needsUpdate = true; });
  if (riderLight.on) material.needsUpdate = true;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { riderLightUniforms, setRiderLight, riderLightFilm: FILM, riderWater: WATER });
