import { Vector2, Vector3, Vector4, Material, ShaderChunk, type Object3D, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';
import { keepCompiledUniforms } from '../water/keptUniforms';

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

export function setRiderLight(on: boolean, version = riderLight.version): void {
  if (on === riderLight.on && version === riderLight.version) return;
  Object.assign(riderLight, { on, version });
  for (const listener of listeners) listener();
}

/** Cells along a side of each of the two pictures of the place, and how wide a cell is in each, m: 12 m round the surfer finely, 48 m coarsely. */
export const PLACE_CELLS = 64;
export const PLACE_CELL = [0.1875, 0.75] as const;
/** Bars a body is made of here: trunk, head, two each for the arms and the legs, two feet. */
export const BARS = 12;
/** What foam sends back at its whitest, as the foam's own colour has it (`foamAlbedo.ts`). */
export const FOAM_WHITE = 0.529;

const bars = (count: number) => Array.from({ length: count }, () => new Vector4());
export const riderLightUniforms = {
  /** The place from above (`PlaceLight`): the foam's whiteness, the share of sand, the sea's height over the feet and that of what is thrown there, m. Two sizes side by side. */
  rlPlace: { value: null as unknown },
  /** The light from every side as nine numbers at the feet (lower row) and at the head, and last the sky's on level water. */
  rlLight: { value: null as unknown },
  /** The body: x, z, the feet's height, and how far over it the head's row of light is, m. */
  rlBody: { value: new Vector4(0, 0, 0, 1.2) },
  /** The two pictures' first corners (x, z). */
  rlCorner: { value: new Vector4() },
  /** 1 once the place is known; before that they are lit as without the switch. The sky's light over the scene's `environmentIntensity`. */
  rlOn: { value: new Vector2(0, 1) },
  /** Toward the sun; the sun on the foam and on the water, as the foam's pieces have it; how much of the sky the foam takes. */
  rlSun: { value: new Vector3(0, 1, 0) },
  rlSunFoam: { value: new Vector4() },
  rlSunSea: { value: new Vector3() },
  /** The deep water's own colour, a share of the light on it; the sand's. */
  rlSea: { value: new Vector3() },
  rlSand: { value: new Vector3() },
  /** The bars: one end and the thickness, the other end. */
  rlBars: { value: bars(2 * BARS) },
  /** The board: its middle and half its length; toward the nose and half its width; out of the deck; the deck's colour. */
  rlDeck: { value: bars(4) },
};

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
uniform vec3 rlSand;
vec4 rlTile( vec2 xz, float coarse ) {
  vec2 cell = clamp( ( xz - mix( rlCorner.xy, rlCorner.zw, coarse ) ) / mix( ${f(PLACE_CELL[0])}, ${f(PLACE_CELL[1])}, coarse ), 0.5, ${f(PLACE_CELLS - 0.5)} );
  return textureLod( rlPlace, vec2( cell.x + ${f(PLACE_CELLS)} * coarse, cell.y ) / ${f(PLACE_CELLS)} * vec2( 0.5, 1.0 ), 0.0 );
}
/** The place at a point, as fine as \`wide\` m of it are looked at: its height over the feet, m, its foam's whiteness, the share of sand. */
vec4 rlPlaceAt( vec2 xz, float wide ) {
  vec2 off = abs( xz - rlBody.xy );
  float coarse = max( smoothstep( 4.2, 5.6, max( off.x, off.y ) ), smoothstep( 0.35, 1.0, wide ) );
  vec4 all_ = coarse <= 0.0 ? rlTile( xz, 0.0 ) : coarse >= 1.0 ? rlTile( xz, 1.0 ) : mix( rlTile( xz, 0.0 ), rlTile( xz, 1.0 ), coarse );
  // What flies over the water stands in the way as far as it covers it.
  float white = min( ${f(FOAM_WHITE)}, all_.x );
  return vec4( mix( all_.z, max( all_.z, all_.w ), white / ${f(FOAM_WHITE)} ), white, all_.y, 0.0 );
}
/**
 * How much of a cone from \`from\` (its height over the feet) along \`way\` meets the sea, and where. \`spread\`: half the cone's width over its length.
 * A ray that goes down and has met nothing meets the open sea.
 */
float rlTrace( vec3 from, vec3 way, float spread, out vec3 at ) {
  from.y += max( 0.0, 0.03 - ( from.y - rlPlaceAt( from.xz, 0.0 ).x ) );
  float t = 0.16, was = 0.0, over = 0.03, met = 0.0;
  at = from + 24.0 * way;
  for ( int k = 0; k < 10; k ++ ) {
    vec3 p = from + t * way;
    float gap = p.y - rlPlaceAt( p.xz, spread * t ).x;
    float share = clamp( 0.5 - 0.5 * gap / ( spread * t + 0.01 ), 0.0, 1.0 );
    if ( share > met ) { met = share; at = p; }
    if ( gap < 0.0 ) {
      at = from + mix( was, t, clamp( over / max( 1e-4, over - gap ), 0.0, 1.0 ) ) * way;
      met = 1.0;
      break;
    }
    was = t;
    over = gap;
    t *= 1.75;
  }
  return max( met, clamp( 0.5 - 0.5 * way.y / max( spread, 0.01 ), 0.0, 1.0 ) );
}
/** Up from the sea's surface there. */
vec3 rlUp( vec3 at, float wide ) {
  float d = max( 0.2, wide );
  return normalize( vec3( rlPlaceAt( at.xz - vec2( d, 0.0 ), wide ).x - rlPlaceAt( at.xz + vec2( d, 0.0 ), wide ).x, 2.0 * d, rlPlaceAt( at.xz - vec2( 0.0, d ), wide ).x - rlPlaceAt( at.xz + vec2( 0.0, d ), wide ).x ) );
}
/**
 * What the surface there sends back along \`way\`. Foam: its whiteness in the sun and the sky as the drawn pieces take them (\`FoamPieces.ts\`, \`foamShade.ts\`).
 * Water: its own colour in the same light, and by Fresnel the sky it mirrors (\`mirrored\`). \`sky\`: the sky's light on level water.
 */
vec3 rlSends( vec4 place, vec3 up, vec3 way, vec3 sky, vec3 mirrored ) {
  float faces = min( 1.25, max( 0.0, dot( up, rlSun ) + 0.6 ) / ( max( 0.2, rlSun.y ) + 0.6 ) ), white = min( 1.0, place.y / ${f(FOAM_WHITE)} );
  vec3 foam = place.y * ( rlSunFoam.rgb * faces + rlSunFoam.a * sky * ( 0.65 + 0.35 * up.y ) );
  vec3 light = rlSunSea * max( 0.0, dot( up, rlSun ) ) + sky * ( 0.5 + 0.5 * up.y );
  vec3 sea = mix( rlSea, rlSand, place.z ) * light;
  float back = 0.02 + 0.98 * pow( 1.0 - clamp( - dot( way, up ), 0.0, 1.0 ), 5.0 );
  return ${f(1 / Math.PI)} * ( foam + ( 1.0 - white ) * sea ) + ( 1.0 - white ) * ( 1.0 - place.z ) * back * mirrored;
}
`;

const names = (chunk: string) => chunk.replace('vec3 getIBLIrradiance(', 'vec3 skyIBLIrradiance(').replace('vec3 getIBLRadiance(', 'vec3 skyIBLRadiance(');

/** GLSL in place of three's `envmap_physical_pars_fragment`: the same two questions, answered by the place. */
const surroundings = (first: number) => /* glsl */ `#define RL_FROM ${first}
vec3 getIBLIrradiance( const in vec3 normal );
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness );
${names(ShaderChunk.envmap_physical_pars_fragment)}
/** The surface's own colour: what the bars and the strip that hide the light give back of it. */
vec3 rlOwn = vec3( 0.2 );
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
${placePars}
uniform sampler2D rlLight;
uniform vec2 rlOn;
uniform vec4 rlBars[ ${2 * BARS} ];
uniform vec4 rlDeck[ 4 ];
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
/** The share of its light a surface still gets: a bar takes the form factor between a ball's and an endless rod's, the board a plate's. */
float rlOpen( vec3 p, vec3 n ) {
  float open = 1.0;
  for ( int k = RL_FROM; k < ${BARS}; k ++ ) {
    vec4 a = rlBars[ 2 * k ];
    vec3 along = rlBars[ 2 * k + 1 ].xyz - a.xyz, d = rlNear( p, a.xyz, along ) - p;
    float far2 = max( dot( d, d ), a.w * a.w ), half2 = 0.25 * dot( along, along );
    open *= 1.0 - clamp( dot( n, d ) * inversesqrt( max( 1e-6, dot( d, d ) ) ), 0.0, 1.0 ) * a.w * ( a.w + sqrt( half2 ) ) * inversesqrt( far2 * ( far2 + half2 ) );
  }
  vec3 c = p - rlDeck[ 0 ].xyz;
  float high = dot( c, rlDeck[ 2 ].xyz ), u = dot( c, rlDeck[ 1 ].xyz );
  vec3 across = cross( rlDeck[ 2 ].xyz, rlDeck[ 1 ].xyz );
  float v = dot( c, across );
  vec3 d = ( clamp( u, -rlDeck[ 0 ].w, rlDeck[ 0 ].w ) - u ) * rlDeck[ 1 ].xyz + ( clamp( v, -rlDeck[ 1 ].w, rlDeck[ 1 ].w ) - v ) * across - high * rlDeck[ 2 ].xyz;
  float far2 = dot( d, d ) + 1e-4, far = sqrt( far2 ), area = 4.0 * rlDeck[ 1 ].w * min( rlDeck[ 0 ].w, rlDeck[ 1 ].w + 1.5 * far );
  return open * ( 1.0 - step( 0.02, abs( high ) ) * clamp( dot( n, d ) / far, 0.0, 1.0 ) * abs( high ) / far * area / ( PI * far2 + area ) );
}
/** How much of a cone from \`p\` along \`way\` the bars (x) and the board (y) stand in. */
vec2 rlHides( vec3 p, vec3 way, float spread ) {
  float open = 1.0;
  for ( int k = RL_FROM; k < ${BARS}; k ++ ) {
    vec4 a = rlBars[ 2 * k ];
    vec3 along = rlBars[ 2 * k + 1 ].xyz - a.xyz, w = p - a.xyz;
    // The ray's and the bar's points nearest to each other.
    float b = dot( way, along ), c = max( 1e-5, dot( along, along ) ), d = dot( way, w ), e = dot( along, w ), det = max( 1e-5, c - b * b );
    float s = clamp( ( e - b * d ) / det, 0.0, 1.0 ), t = b * s - d;
    // Behind it, or the bar it lies on itself.
    if ( t <= 0.4 * a.w ) continue;
    float gap = length( w + t * way - s * along ) - a.w;
    open *= clamp( 0.5 + 0.5 * gap / ( spread * t + 0.004 ), 0.0, 1.0 );
  }
  vec3 c = p - rlDeck[ 0 ].xyz;
  float high = dot( c, rlDeck[ 2 ].xyz ), t = - high / ( abs( dot( way, rlDeck[ 2 ].xyz ) ) < 1e-3 ? 1e-3 : dot( way, rlDeck[ 2 ].xyz ) );
  float plate = 0.0;
  if ( t > 0.0 && abs( high ) > 0.02 ) {
    vec3 at = c + t * way;
    vec2 room = vec2( rlDeck[ 0 ].w - abs( dot( at, rlDeck[ 1 ].xyz ) ), rlDeck[ 1 ].w - abs( dot( at, cross( rlDeck[ 2 ].xyz, rlDeck[ 1 ].xyz ) ) ) );
    room = clamp( 0.5 + 0.5 * room / ( spread * t + 0.004 ), 0.0, 1.0 );
    plate = room.x * room.y;
  }
  return vec2( 1.0 - open, plate );
}
vec3 getIBLIrradiance( const in vec3 normal ) {
  if ( rlOn.x < 0.5 ) return skyIBLIrradiance( normal );
  vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix ), p = rlHere(), light = rlShine( n, p.y );
  float open = rlOpen( p, n );
  // What hides the light gives back its own share, and the light goes to and fro.
  return light * open / ( 1.0 - rlOwn * ( 1.0 - open ) );
}
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
  if ( rlOn.x < 0.5 ) return skyIBLRadiance( viewDir, normal, roughness );
  vec3 way = transformDirectionByInverseViewMatrix( normalize( mix( reflect( - viewDir, normal ), normal, pow4( roughness ) ) ), viewMatrix ), p = rlHere(), at;
  vec3 around = ${f(1 / Math.PI)} * rlShine( way, p.y );
  // Half the width of the lobe over its length: the tangent the GGX lobe has half its light within is its alpha.
  float spread = max( 0.012, roughness * roughness );
  // So wide a lobe takes in nearly all the hemisphere: the nine numbers have it.
  float broad = smoothstep( 0.45, 0.65, roughness );
  vec3 seen = around;
  if ( broad < 1.0 ) {
    vec3 sky = textureCubeUV( envMap, envMapRotation * way, roughness ).rgb * envMapIntensity * rlOn.y;
    float met = rlTrace( vec3( p.x, p.y - rlBody.z, p.z ), way, spread, at );
    float wide = spread * length( at - vec3( p.x, p.y - rlBody.z, p.z ) );
    if ( met > 0.0 ) {
      vec3 up = rlUp( at, wide );
      sky = mix( sky, rlSends( rlPlaceAt( at.xz, wide ), up, way, rlLevelSky(), ${f(1 / Math.PI)} * rlShine( reflect( way, up ), p.y ) ), met );
    }
    seen = mix( sky, around, broad );
  }
  vec2 hidden = rlHides( p, way, spread );
  vec3 deck = ${f(1 / Math.PI)} * rlDeck[ 3 ].rgb * rlShine( rlDeck[ 2 ].xyz, rlDeck[ 0 ].y );
  return mix( mix( seen, deck, hidden.y ), rlOwn * around, hidden.x );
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
  // It stands in sheets and runs, smooth, and between them it is thinner than the skin's own relief and follows it.
  ['material.clearcoat *= 1.0 - bareWet * (0.80 - 0.36 * smoothstep(0.45, 0.85, runs));', ''],
  ['material.clearcoatRoughness += bareWet * (0.18 - 0.12 * runs);', `material.clearcoatRoughness = mix(material.clearcoatRoughness, mix(0.32, 0.09, smoothstep(0.3, 0.75, runs)), bareWet);
              float underWater = mix(1.0, 0.09, wet);
              material.specularColor *= underWater;
              material.specularColorBlended *= underWater;
              material.specularF90 *= underWater;`],
  // Skin that looks down mirrors the sea and the board now: the emergency cut goes.
  ['float looksDown = 0.95 *', 'float looksDown = 0.0 *'],
];

/** A line of the hair's program (`hairFinish`). Hair lies round the head's bar and its cards look every way: the trunk's and the head's bars are not in its light. */
const HAIR = 'float soaked = smoothstep(0.0, 0.93, vMoisture);';

function lit(shader: WebGLProgramParametersWithUniforms): void {
  let { fragmentShader } = shader;
  if (!fragmentShader.includes(SURROUNDINGS)) return;
  fragmentShader = fragmentShader.replace(SURROUNDINGS, () => surroundings(fragmentShader.includes(HAIR) ? 2 : 0)).replace(LIGHTS, () => `rlOwn = diffuseColor.rgb;\n${LIGHTS}`);
  if (fragmentShader.includes(FILM[1][0])) for (const [today, film] of FILM) fragmentShader = fragmentShader.replace(today, () => film);
  shader.fragmentShader = fragmentShader;
  Object.assign(shader.uniforms, riderLightUniforms);
}

const taken = new WeakSet<Material>();

/** Light the materials under `root` by the place while the switch is on (`?riderLight=sea`); off, their programs and keys are what they were, to the letter. After `hazeObject`. */
export function riderLit(root: Object3D): void {
  root.traverse((object) => {
    const { material } = object as Object3D & { material?: Material | Material[] };
    if (material) for (const each of ([] as Material[]).concat(material)) if ((each as Material & { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial) take(each);
  });
}

function take(material: Material): void {
  if (taken.has(material)) return;
  taken.add(material);
  const before = material.onBeforeCompile, ownKey = material.customProgramCacheKey;
  // Three's own key is the text of `onBeforeCompile`, which becomes this one's.
  const own = ownKey === Material.prototype.customProgramCacheKey ? before.toString() : undefined;
  material.onBeforeCompile = function riderLitCompile(this: Material, shader: WebGLProgramParametersWithUniforms, renderer: WebGLRenderer) {
    before.call(this, shader, renderer);
    if (riderLight.on) lit(shader);
  };
  keepCompiledUniforms(material);
  material.customProgramCacheKey = function riderLitKey(this: Material) {
    return `${own ?? ownKey.call(this)}${riderLight.on ? `-riderLight${riderLight.version}` : ''}`;
  };
  // Held weakly: a body swapped for another is let go without being disposed.
  const held = new WeakRef(material);
  const listener = () => {
    const live = held.deref();
    if (live) live.needsUpdate = true;
    else listeners.delete(listener);
  };
  listeners.add(listener);
  if (riderLight.on) material.needsUpdate = true;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { riderLightUniforms, setRiderLight, riderLightFilm: FILM });
