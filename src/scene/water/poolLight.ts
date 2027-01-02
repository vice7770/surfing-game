import { DataTexture, FloatType, RGBAFormat, Vector2, Vector3, Vector4 } from 'three';
import { POOL } from '../../wave/pool';
import type { PoolWave } from '../../wave/pool/PoolWave';
import { TUBE_RUN, type TubeProfile } from '../../wave/pool/TubeRun';
import { TUBE_LUMPS_GLSL } from '../../wave/pool/tubeLumps';
import { THIN_LIP_LINES, THIN_LIP_PARS } from './thinLip';
import { POOL_SHADE_LIGHT } from './poolShade';
import { MOOD_CORNER, MOOD_READ, moodSeenWithin, waterMoodUniforms, type MoodShader } from './waterMood';

/**
 * The big-wave light (`waterMood.ts`) on the Wave Pool's Peeling tube (`?poolSea=light|new`, `poolSea.ts`): what a tube
 * needs over the Canyon's open wave. Drawing only.
 *
 * - **The wave's shape.** The Canyon's light reads the water's heights from the solver's metre-wide map. The pool's face
 *   is a metre and a half long, so that map misses the crest by up to 20 cm. Here the same sums read the machine's own
 *   cross-section (`PoolWave`), one a metre along the crest and five where the new tube breaks (`PoolLanes`).
 * - **Where the light comes from.** The sun stands behind the wave. The wall of a tube is therefore lit from behind,
 *   through the wave's open back, which no lip covers; the lip covers only the water in front of the crest. So each
 *   stretch of the eye's ray in the water knows whether the surface over it lies in front of the crest or behind it:
 *   behind, sun and sky come in whole; in front, the sky comes in by the tube's opening and the lip, and the sun only
 *   past the crest and through the lip.
 * - **The water's mirror inside.** A mirrored ray that does not leave the tube meets the lip from below, which the sky
 *   and the sun shine through: it shows that light, through the lip's water, where the game's day shows black.
 */
export const LANES = 65;
/** How far the pulse reaches from its crest, m (`PoolWave`'s trough ends at 19): past it the water is the map's. */
const REACH = 19;
// The new tube changes fastest just before release and through the landing. Follow those
// 24 m with a finer strip. Even the metre lanes take 195 vectors before the lip's 64.
const DETAIL = 24, PER_METRE = 5, ROWS = LANES + DETAIL * PER_METRE + 1;
const noShape = new Float32Array(0);

/** The same three texels for the light, the view through the wall and the moving foam. */
export function writeTubeLane(data: Float32Array, o: number, p: TubeProfile): void {
  data[o] = p.crest; data[o + 1] = p.height; data[o + 2] = p.back; data[o + 3] = p.depression;
  data[o + 4] = p.bore; data[o + 5] = p.f; data[o + 6] = p.k; data[o + 7] = p.mix;
  data[o + 8] = p.since; data[o + 9] = p.lumps; data[o + 10] = p.bare; data[o + 11] = p.shed;
}

export class PoolLanes {
  readonly uniforms = {
    /** Two of four a lane: crest z, height, front, depression; bore, bore's middle, 0, 0. The new tube has a third (`tubeLumps.ts`). */
    poolLanes: { value: new Float32Array(8 * LANES) as Float32Array },
    tubeShape: { value: noShape as Float32Array },
    /** The first lane's x. */
    poolLaneFrom: { value: 0 },
    /** Whether the water is drawn with them now: for the layer of what lies under it (`seeThrough.ts`), no program's. */
    poolLanesDrawn: { value: false },
  };

  // The water and the view through it keep these same bindings when the sea changes.
  readonly drawn = {
    ...this.uniforms,
    poolLanes: { value: this.uniforms.poolLanes.value as Float32Array | DataTexture },
    poolLaneFrom: { value: 0 as number | Vector2 },
  };
  private strip?: DataTexture;
  private readonly starts = new Vector2();

  bind(wave?: PoolWave): void {
    this.uniforms.tubeShape.value = wave?.tube?.shape ?? noShape;
    if (wave?.tube && !this.strip) {
      const rows = new Float32Array(12 * ROWS);
      this.uniforms.poolLanes.value = rows.subarray(0, 12 * LANES);
      this.drawn.poolLanes.value = this.strip = new DataTexture(rows, 3, ROWS, RGBAFormat, FloatType);
      this.drawn.poolLaneFrom.value = this.starts;
    } else if (!wave?.tube && this.strip) {
      this.strip.dispose();
      this.strip = undefined;
      this.drawn.poolLanes.value = this.uniforms.poolLanes.value = new Float32Array(8 * LANES);
      this.drawn.poolLaneFrom.value = this.uniforms.poolLaneFrom.value;
    }
  }

  /** The cross-sections of the pulse whose stretch of the pool holds (x, z). */
  update(wave: PoolWave, x: number, z: number, time: number): void {
    this.bind(wave);
    const from = this.uniforms.poolLaneFrom.value = Math.round(x) - (LANES - 1) / 2;
    const middle = wave['at'](x, z, time), id = middle.id;
    // The middle of the same pulse's stretch, so that no lane falls to the pulse before or after it.
    const across = middle.crest - wave.skew * x;
    const lanes = this.strip ? this.strip.image.data as Float32Array : this.uniforms.poolLanes.value;
    const read = (at: number, o: number) => {
      const p = wave['at'](at, across + wave.skew * at, time);
      if ('back' in p) {
        writeTubeLane(lanes, o, p);
        return;
      }
      const flat = p.id !== id;
      lanes[o] = flat ? 1e4 : p.crest; lanes[o + 1] = flat ? 0 : p.height; lanes[o + 2] = p.front; lanes[o + 3] = flat ? 0 : p.depression;
      lanes[o + 4] = flat ? 0 : p.bore;
      lanes[o + 5] = p.boreCenter;
      lanes[o + 6] = lanes[o + 7] = 0;
    };
    if (!this.strip) {
      this.drawn.poolLaneFrom.value = from;
      for (let k = 0; k < LANES; k++) read(from + k, 8 * k);
      return;
    }
    const pass = time - (id + 0.5) * POOL.period;
    // The break runs at a steady pace. Start four metres before the lip lets go.
    const release = wave.focus.x + (pass - wave.release(0)) / (wave.release(1) - wave.release(0));
    const first = Math.floor(release) - 4;
    this.starts.set(from, first);
    for (let k = 0; k < LANES; k++) read(from + k, 12 * k);
    // Join on whole metres so the two readings agree at either end.
    for (let k = 0; k <= DETAIL * PER_METRE; k++) {
      const at = first + k / PER_METRE, row = 12 * (LANES + k);
      if (at < from || at > from + LANES - 1) continue;
      if (k % PER_METRE) read(at, row);
      else lanes.copyWithin(row, 12 * (at - from), 12 * (at - from + 1));
    }
    this.strip.needsUpdate = true;
  }
}

/** What the mood reads of the water, by the names of its uniforms, on the pool; the rest is the Canyon's. */
export const POOL_MOOD = {
  /** The light that came in behind the crest is counted whole here, not only what the back's lean adds: a smaller gain. */
  waterMoodLight: new Vector4(3.5, 0.6, 5, 3),
  /** The pool's floor is pale and near: more of its light is lost on the way, or the trough is a grey brown. */
  waterMoodShore: new Vector4(2.4, 4.5, 0.4, 1.3),
  /** The wall in the water's mirror glows. */
  waterMoodWall: new Vector3(1.6, 1.8, 1.5),
} as const;
const canyon = Object.fromEntries(Object.keys(POOL_MOOD).map((name) => [name, waterMoodUniforms[name as keyof typeof POOL_MOOD].value.clone()])) as Record<keyof typeof POOL_MOOD, Vector3 | Vector4>;

/** The pool's own numbers of this light, tuned by eye. */
export const poolLightUniforms = {
  /**
   * What the wave takes from the sun that crosses it on the way to the water in front, 1/m, over the water's own; the
   * share of the light on the lip that goes on through it into the tube; the lip's light away from the sun and against it.
   */
  poolLight: { value: new Vector4(1.2, 0.5, 0.5, 1.3) },
};

/** Whether the pool's light is asked for (`?poolSea=light|new` on the solo Peeling tube): the mood's numbers are the pool's, else the Canyon's, to the bit. */
export const poolLight = { on: false };
export function applyPoolLight(on: boolean): void {
  if (poolLight.on === on) return;
  poolLight.on = on;
  for (const [name, own] of Object.entries(POOL_MOOD)) (waterMoodUniforms[name as keyof typeof POOL_MOOD].value as Vector4).copy((on ? own : canyon[name as keyof typeof POOL_MOOD]) as Vector4);
}

/** The machine's cross-section (`PoolWave`'s `Profile.level`), d metres in front of the crest: `a` its crest's z, height, front and drawdown, `b.xy` the ridge's height and middle. */
export const POOL_PROFILE = /* glsl */ `
float poolLevel( float d, vec4 a, vec4 b ) {
  float y = a.y * ( 1.0 - smoothstep( 0.0, d < 0.0 ? 17.0 - a.z : a.z, abs( d ) ) );
  if ( b.x > 0.0 ) {
    float q = d - b.y;
    y += b.x * ( 1.0 - smoothstep( 0.0, q < 0.0 ? 0.85 : 1.65, abs( q ) ) - 0.25 * ( 1.0 - smoothstep( 0.0, 5.0, abs( d + 8.0 ) ) ) );
  }
  return y - a.w * ( 1.0 - smoothstep( 15.0, ${REACH.toFixed(1)}, abs( d ) ) );
}`;
const LEAD = `${(TUBE_RUN.ahead * POOL.period).toFixed(4)} * tubeShape[2].z`, FOOT = TUBE_RUN.foot.toFixed(4);
/** New lanes keep the same eight floats. The steady pace, skew and ridge location
 * belong to the whole sea, leaving b.yzw for form, inverse length and bore mix.
 * Whoever reads a lane also leaves its third four and the place for the lumps (`TUBE_LUMPS_GLSL`). */
export const TUBE_PROFILE = /* glsl */ `
uniform vec4 tubeShape[ 4 ];
${TUBE_LUMPS_GLSL}
float tubeShare( float f, float q ) {
  if ( q > 20.0 ) return 0.0;
  float e = exp( -q );
  return 2.0 * e * ( 1.0 + f ) / ( 1.0 + e * ( 2.0 * f + e ) );
}
// A wave's own water: its trough behind the crest, and a quarter of its period ahead (PoolWave.ownerAt). Past it the map tells the next wave's.
bool tubeOwn( float d ) { return d > - tubeShape[0].w && d < ${LEAD}; }
float poolLevel( float d, vec4 a, vec4 b ) {
  vec4 face = tubeShape[0];
  vec4 ridge = tubeShape[1];
  float h = d < 0.0 ? 1.0 - smoothstep( 0.0, a.z, -d ) : tubeShare( b.y, b.z * d );
  if ( d >= 0.0 && b.w > 0.0 ) h += b.w * ( tubeShare( face.x, face.y * d ) - h );
  float trough = d < 0.0 ? smoothstep( 0.0, ridge.w, - d ) * ( 1.0 - smoothstep( face.z, face.w, - d ) ) : 0.0;
  float foot = ${FOOT} * tubeShape[3].z, u = 1.0 + ( d - ${LEAD} ) / foot;
  if ( u > 0.0 ) h -= ( 1.0 - b.w ) * tubeShare( b.y, b.z * ${LEAD} ) * u * u * ( 3.0 - 2.0 * u + foot * b.z * ( 1.0 - u ) );
  float y = a.y * h;
  float near = tubeLump.y > 0.0 || tubeLump.z != 0.0 ? tubeNear() : 0.0;
  float bore = b.x + near * tubeLump.z;
  tubeRolled = ( a.x - tubeShape[2].x - tubeShape[2].w * tubeAt.x ) / tubeShape[2].z;
  if ( near > 0.0 ) y += near * tubeLumps( d );
  if ( bore > 0.0 ) {
    float q = d - ridge.x;
    y += bore * ( 1.0 - smoothstep( 0.0, q < 0.0 ? ridge.y : ridge.z, abs( q ) ) );
  }
  if ( d < 0.0 && tubeLump.w != 0.0 ) {
    // The water the broken wave has lost, as far back as its crest has gone on since.
    float edge = tubeShape[2].y, room = face.z - edge;
    float reach = room * ( 1.0 - exp( - tubeShape[2].z * max( 0.0, tubeLump.x ) * sqrt( tubeShape[3].z ) / room ) );
    y += tubeLump.w * ( smoothstep( 0.0, edge, - d ) - smoothstep( reach, reach + edge, - d ) );
  }
  return y - a.w * trough;
}`;

/** The same, and the lane it is read from. */
export const POOL_LEVEL = /* glsl */ `
uniform vec4 poolLanes[ ${2 * LANES} ];
uniform float poolLaneFrom;
bool poolLane( vec2 xz, out vec4 a, out vec4 b ) {
  float at = xz.x - poolLaneFrom;
  if ( at < 0.0 || at >= ${(LANES - 1).toFixed(1)} ) return false;
  int i = int( at );
  float t = at - float( i );
  vec4 a0 = poolLanes[ 2 * i ];
  vec4 a1 = poolLanes[ 2 * i + 2 ];
  if ( max( a0.x, a1.x ) > 1e3 ) return false;
  a = mix( a0, a1, t );
  b = mix( poolLanes[ 2 * i + 1 ], poolLanes[ 2 * i + 3 ], t );
  return abs( xz.y - a.x ) < ${REACH.toFixed(1)};
}` + POOL_PROFILE;

export const TUBE_LEVEL = TUBE_PROFILE + /* glsl */ `
uniform highp sampler2D poolLanes;
uniform vec2 poolLaneFrom;
bool poolLane( vec2 xz, out vec4 a, out vec4 b ) {
  float at = xz.x - poolLaneFrom.x;
  if ( at < 0.0 || at >= ${(LANES - 1).toFixed(1)} ) return false;
  float fine = xz.x - poolLaneFrom.y;
  bool detail = fine >= 0.0 && fine < ${DETAIL}.0;
  if ( detail ) at = fine * ${PER_METRE}.0;
  int i = int( at ) + ( detail ? ${LANES} : 0 );
  float t = fract( at );
  a = mix( texelFetch( poolLanes, ivec2( 0, i ), 0 ), texelFetch( poolLanes, ivec2( 0, i + 1 ), 0 ), t );
  b = mix( texelFetch( poolLanes, ivec2( 1, i ), 0 ), texelFetch( poolLanes, ivec2( 1, i + 1 ), 0 ), t );
  tubeLump = mix( texelFetch( poolLanes, ivec2( 2, i ), 0 ), texelFetch( poolLanes, ivec2( 2, i + 1 ), 0 ), t );
  tubeAt = xz;
  return tubeOwn( xz.y - a.x );
}`;

/**
 * For the light in the wave the new tube's pile is smooth: its lumps lie under closed white, which takes the plain light. They were worked out
 * at each of the 10 to 14 places a corner reads: 0.7 ms a picture on an M1, for a picture 0.007 steps of 255 away (2.6 at the most, one held moment).
 */
const LANE_READ = 'return poolLane( xz, a, b ) ? poolLevel(', SMOOTH_READ = 'bool lane = poolLane( xz, a, b );\n  tubeLump.y = min( tubeLump.y, 0.0 );\n  return lane ? poolLevel(';
/**
 * The new tube's corners outside the picture get no light from so far on, m: on the patch round the surfer, and on the metre-wide water.
 * More than the longest side of a triangle there, 1.5 and 1.9 (`poolLight.test.ts`), so none that shows in the picture goes without.
 */
export const TUBE_MARGIN = [2, 3] as const;
const cornerPars = /* glsl */ `${POOL_LEVEL}
varying float vPoolSun;
uniform vec4 poolLight;
float moodRead( vec2 xz ) {
  vec4 a;
  vec4 b;
  return poolLane( xz, a, b ) ? poolLevel( xz.y - a.x, a, b ) : waterCarve( xz, waterHeightAt( xz ) );
}
// How far this corner lies in front of the crest, m, and the sun and the sky that reach the water there over what reaches open water.
float poolAhead = -1e3;
vec3 poolSunIn = vec3( 1.0 );
vec3 poolSkyIn = vec3( 1.0 );
// How far down the eye's ray the pool's floor is, m.
float poolBed = 1e3;
// The share of a stretch of the ray, its middle o metres along the profile, whose surface lies in front of the crest.
float poolFront( float o, float wide ) { return clamp( 0.5 + ( poolAhead + moodDip.y * o ) / max( wide, 0.2 ), 0.0, 1.0 ); }
// The 2D view factor of the opening ahead, from the horizon up to the lip's tip (\`poolShade.ts\`).
float poolOpening( vec2 n, vec2 tip ) {
  if ( tip.y <= 0.0 ) return 1.0;
  vec2 t = normalize( tip );
  float c1 = n.x, s1 = -n.y, c2 = dot( n, t ), s2 = n.x * t.y - n.y * t.x;
  if ( c1 < 0.0 && c2 < 0.0 ) return 0.0;
  return max( 0.0, 0.5 * ( ( c2 >= 0.0 ? s2 : 1.0 ) - ( c1 >= 0.0 ? s1 : -1.0 ) ) );
}
void poolLit( vec3 world, vec2 slope ) {
  vec4 a;
  vec4 b;
  poolAhead = poolLane( world.xz, a, b ) ? world.z - a.x : -1e3;
  if ( poolAhead < -0.5 || poolAhead > 8.0 ) return;
  // The sun over the crest: the metres of wave its ray crosses on the way down here. Light that came in through the
  // wave's back meets the steep face from inside at more than the critical angle and stays in, so little goes on.
  float flat_ = max( length( waterSunDirection.xz ), 0.05 );
  vec2 toward = waterSunDirection.xz / flat_;
  float rise = waterSunDirection.y / flat_;
  const float way[ 6 ] = float[ 6 ]( 0.2, 0.5, 1.0, 1.7, 2.7, 4.2 );
  float crossed = 0.0;
  float was = 0.0;
  float over = 0.0;
  for ( int i = 0; i < 6; i ++ ) {
    float next = moodRead( world.xz + toward * way[ i ] ) - world.y - rise * way[ i ];
    float under = over > 0.0 ? ( next > 0.0 ? 1.0 : over / ( over - next ) ) : ( next > 0.0 ? next / ( next - over ) : 0.0 );
    crossed += under * ( way[ i ] - was );
    was = way[ i ];
    over = next;
  }
  vec3 thin = waterMoodRipple.w * waterMoodWater;
  float cover = vTubeShade.w * smoothstep( 0.0, 0.42, vTubeShade.y );
  float lip = max( vTubeShade.z, 0.0 );
  poolSunIn = exp( -( thin + poolLight.x ) * crossed * sqrt( 1.0 + rise * rise ) ) * mix( vec3( 1.0 ), exp( -thin * lip / 0.5 ), cover );
  if ( cover > 0.0 && vTubeShade.y > 0.0 ) {
    vec2 up = normalize( vec2( -slope.y, 1.0 ) );
    float whole = poolOpening( up, vec2( -1.0, 1e-4 ) );
    float seen = whole > 1e-3 ? clamp( poolOpening( up, vTubeShade.xy ) / whole, 0.0, 1.0 ) : 1.0;
    poolSkyIn = mix( vec3( 1.0 ), seen + ( 1.0 - seen ) * poolLight.y * exp( -thin * lip / 0.7 ), cover );
  }
}`;

function once(source: string, target: string, replacement: string): string {
  const found = source.split(target).length - 1;
  if (found !== 1) throw new Error(`poolLight: the program needs ${target.trim().split('\n')[0]} once, found ${found}`);
  return source.replace(target, () => replacement);
}

const PROJECT = '#include <project_vertex>', LIGHTS = '#include <lights_physical_pars_fragment>';
const SUN_STRETCH = 'fromSun += lit * stepLong * (', SKY_STRETCH = 'fromSky += stepLong * (';
const BACK_STRETCH = 'fromBack += max( 0.0, lit - ownLit ) * stepLong', BACK_REST = 'fromBack += ( 1.0 - openBack ) * max( 0.0, litWas - ownLit )';
const HIDDEN_FAR = 'vec3 far = vec3( 2.0, 4.5, 10.0 ) / max( along, 0.05 );';
const FOAM_SUN = 'vec3( moodFoamSun )';
/**
 * How far a corner's light is worked out again for a ripple, as an angle. The mood has it as a slope, 0.2, eight degrees on
 * the Canyon's waves and two on this wall: there every ripple ran to the end of the scale and took the light of a face much
 * steeper than it was, and the wall had dark patches wherever a row of the mesh met its steepest line.
 */
const TILT = 0.15;
const tilted = (sign: string) => `moodSlope + ( tan( clamp( atan( dot( moodSlope, moodDip ) ) ${sign} ${TILT}, -1.5, 1.5 ) ) - dot( moodSlope, moodDip ) ) * moodDip`;
const PIXEL_BEND = 'dot( -moodN.xz / max( moodN.y, 0.2 ) - waterSurfaceSlope, moodDip ) / 0.2';
const PIXEL_ANGLE = `( atan( dot( -moodN.xz, moodDip ), max( moodN.y, 1e-3 ) ) - atan( dot( waterSurfaceSlope, moodDip ) ) ) / ${TILT}`;
const FACE_RIPPLE = 'slope = gain * ( d * dot( slope, d ) * along + e * dot( slope, e ) * sqrt( along ) );';
/**
 * The ripple turns the face by its own angle. The mood adds it as a slope, tilt times 1 + steepness², which holds for a
 * small tilt only: on the pool's wall (61 degrees at its steepest) a ripple of 24 degrees, one in twenty by the ripples'
 * own spread, carried the slope through level, so the water there looked away from the eye and mirrored the high sky whole.
 */
const TURNED_RIPPLE = /* glsl */ `float turned = tan( clamp( atan( steep ) + gain * dot( slope, d ), -1.2, 1.54 ) );
  slope = d * ( turned - steep ) + e * gain * dot( slope, e ) * sqrt( 1.0 + turned * turned );`;
const FLOOR_SUN = 'waterBody = waterBodyReflectanceLit( vWaterDepth, waterViewCos, max( 0.0, dot( waterN, waterSunDirection ) ), ';
const WALL_GLOW = /\n[^\n]*totalEmissiveRadiance \+= poolWall [^;]*;/;

/** After \`poolShade.ts\` said where the lip is: the light inside the tube, in the place of its shade. */
const TUBE_LIGHT = /* glsl */ `
float poolShade = vTubeShade.w * smoothstep( 0.0, 0.42, vTubeShade.y );
#if defined( RE_IndirectSpecular ) && defined( RE_IndirectDiffuse )
if ( poolShade > 0.0 && vTubeShade.y > 0.0 ) {
  vec2 tubeTip = vTubeShade.xy;
  vec3 tubeN = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
  vec2 tubeNormal = dot( tubeN.zy, tubeN.zy ) > 1e-6 ? normalize( tubeN.zy ) : vec2( 0.0, 1.0 );
  float tubeWhole = tubeOpeningView( tubeNormal, vec2( -1.0, 1e-4 ) );
  float tubeSeen = tubeWhole > 1e-3 ? clamp( tubeOpeningView( tubeNormal, tubeTip ) / tubeWhole, 0.0, 1.0 ) : 1.0;
  vec3 tubeThin = waterMoodRipple.w * waterMoodWater * max( vTubeShade.z, 0.0 );
  // The water's own share of the sky came in where the wave let it in (\`poolSkyIn\`): only the foam on it takes the shade here.
  vec3 tubeKeep = mix( vec3( 1.0 ), tubeSeen + ( 1.0 - tubeSeen ) * poolLight.y * exp( -tubeThin / 0.7 ), poolShade * waterGlitterCover );
  irradiance *= tubeKeep;
  iblIrradiance *= tubeKeep;
  // Inside, the mirror shows the lip from below, and through it the sky.
  vec3 tubeMirror = ( vec4( reflect( -geometryViewDir, geometryNormal ), 0.0 ) * viewMatrix ).xyz;
  radiance *= mix( vec3( 1.0 ), mix( exp( -tubeThin / 0.5 ), vec3( 1.0 ), tubeLeaves( tubeMirror, tubeTip ) ), poolShade );
  reflectedLight.directSpecular *= 1.0 - poolShade * ( 1.0 - tubeLeaves( waterSunDirection, tubeTip ) );
}
#endif`;

const FLOWS = 'vWaterFlow = waterFlowAt( waterXZ );';
/** The pool's light on a program the mood has already rewritten (`moodRewrite`, the tank's). */
export function withPoolLight(shader: MoodShader, lanes: PoolLanes): void {
  Object.assign(shader.uniforms, poolLightUniforms, lanes.drawn);
  let v = shader.vertexShader;
  const run = lanes.uniforms.tubeShape.value.length > 0;
  v = once(v, MOOD_READ, run ? once(cornerPars.replace(POOL_LEVEL, TUBE_LEVEL), LANE_READ, SMOOTH_READ) : cornerPars);
  if (run) v = once(v, FLOWS, `${FLOWS}
  vec4 pileLane, pileMore;
  if ( poolLane( waterXZ, pileLane, pileMore ) ) {
    vWaterFlow = tubeFlow( vWaterFlow, waterXZ.y - pileLane.x );
    vWaterFoam = max( vWaterFoam, tubeFeather( waterXZ.y - pileLane.x ) );
  }`);
  v = once(v, SUN_STRETCH, 'float front = poolFront( 0.5 * along * ( s + end ), along * stepLong );\n    float wet = clamp( ( poolBed - s ) / max( stepLong, 1e-3 ), 0.0, 1.0 );\n    fromSun += mix( vec3( 1.0 ), poolSunIn, front ) * lit * stepLong * (');
  v = once(v, SKY_STRETCH, 'fromSky += mix( vec3( 1.0 ), poolSkyIn, front ) * stepLong * (');
  // From the face, all that came in behind the crest came through the wave; behind it, as on the open sea.
  v = once(v, BACK_STRETCH, 'fromBack += wet * mix( max( 0.0, lit - ownLit ), ( 1.0 - front ) * lit, poolFace ) * stepLong');
  // What lies past the last step ends at the floor. As a yes or no it was there for one corner and gone for the next, and a
  // ripple between the two saw no light at all: violet patches along the wall's steepest line.
  v = once(v, BACK_REST, 'fromBack += ( 1.0 - exp( -thin * sunRate * max( 0.0, poolBed - s ) ) ) * ( 1.0 - openBack ) * mix( max( 0.0, litWas - ownLit ), litWas, poolFace )');
  v = once(v, 'float openBack = 0.0;', 'float openBack = 0.0;\n  float poolFace = smoothstep( -0.4, 0.2, poolAhead );\n  poolBed = vWaterDepth / max( -ray.y, 0.02 );');
  // The corner's light after the lip over it is known.
  v = once(v, MOOD_CORNER, '');
  let corner = once(MOOD_CORNER, 'vec3 moodRay = moodInto( moodSlope, moodV );', `poolLit( vWaterWorld, moodSlope );
  vPoolSun = dot( poolSunIn, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 moodRay = moodInto( moodSlope, moodV );`);
  corner = once(once(corner, 'moodSlope + 0.2 * moodDip', tilted('+')), 'moodSlope - 0.2 * moodDip', tilted('-'));
  if (run) corner = once(corner, moodSeenWithin(), moodSeenWithin(`( onPatch > 1.5 ? ${TUBE_MARGIN[0].toFixed(1)} : ${TUBE_MARGIN[1].toFixed(1)} )`));
  v = once(v, PROJECT, `vPoolSun = 1.0;${corner}\n${PROJECT}`);
  shader.vertexShader = v;
  let f = shader.fragmentShader;
  f = once(f, LIGHTS, `varying float vPoolSun;\nuniform vec4 poolLight;\n${LIGHTS}`);
  f = once(f, POOL_SHADE_LIGHT, TUBE_LIGHT);
  f = once(f, FACE_RIPPLE, TURNED_RIPPLE);
  f = once(f, PIXEL_BEND, PIXEL_ANGLE);
  // The bright lines on the floor are the sun's: none where the wave keeps the sun off. One ran along the foot of the wall.
  // (One number or three, by the caustics' own switch: written so that it holds for both.)
  const floor = f.indexOf(FLOOR_SUN) + FLOOR_SUN.length, floorEnd = f.indexOf(' );\n', floor);
  f = once(f, f.slice(floor - FLOOR_SUN.length, floorEnd), `${FLOOR_SUN}1.0 + ( ${f.slice(floor, floorEnd)} - 1.0 ) * vPoolSun`);
  f = once(f, FOAM_SUN, 'vec3( moodFoamSun * vPoolSun )');
  // The face is a metre and a half long: the mirror asks for the wall nearer by.
  f = once(f, HIDDEN_FAR, 'vec3 far = vec3( 0.8, 2.0, 4.5 ) / max( along, 0.05 );');
  f = f.replaceAll('moodH.yzw - moodH0', 'moodH.xyz - moodH0');
  // The light in the wave takes the place of the pool's painted glow of the wall (which `?thinFoam=on` leaves out already:
  // it rewrites the line `withPoolWater` hangs it on).
  f = f.replace(WALL_GLOW, '');
  shader.fragmentShader = f;
}

const LIP_WATER = 'vec3 lipThrough = exp( -waterDiffuseAttenuation * lipOpticalDepth );', LIP_SCATTER = 'vec3 lipScatter = lipWhite * lipThrough';
const LIP_FADE = '\n  gl_FragColor *= lipCoverage;', DISPLAY = '#include <colorspace_fragment>';
const LIP_LIT = '#include <lights_fragment_end>';
/**
 * The falling sheet under the same low sun (the pool's slab, `richLipEdge.ts`): the sun stands behind it, and water throws
 * light mostly onward, so against the sun the sheet is lit up and from inside, looking out, it is the darker for it. Its
 * water is the wave's (`waterMoodWater`), so the sheet and the wall it falls from have one colour. Its foam and its
 * opacity are as they were; the new tube's (`run`) is thin, clear and frayed (`thinLip.ts`).
 */
export function withPoolLip(shader: MoodShader, run = false): void {
  Object.assign(shader.uniforms, { waterMoodWater: waterMoodUniforms.waterMoodWater, ...poolLightUniforms });
  let f = shader.fragmentShader;
  f = once(f, 'void main() {', 'uniform vec3 waterMoodWater;\nuniform vec4 poolLight;\nvoid main() {');
  f = once(f, LIP_WATER, 'vec3 lipThrough = exp( -waterMoodWater * lipOpticalDepth );');
  f = once(f, LIP_SCATTER, `float lipLobe = mix( poolLight.z, poolLight.w, smoothstep( -0.3, 0.95, dot( -lipV, waterSunDirection ) ) );
  vec3 lipScatter = ( lipWhite + ( lipLobe - 1.0 ) * lipFreshFoam * waterSunRadiance * max( 0.0, waterSunDirection.y ) * RECIPROCAL_PI ) * lipThrough`);
  if (run) {
    f = once(f, 'void main() {', `${THIN_LIP_PARS}void main() {`);
    for (const [was, is] of THIN_LIP_LINES) f = once(f, was, is);
  }
  // What the sheet mirrors, the sun and the bright sky round it: nothing where it closes and foams, and short of white.
  // As the sheet slumps its back leans toward the low sun, and its mirror there was one white patch, like paint.
  f = once(f, LIP_LIT, `${LIP_LIT}
  float lipShine = dot( reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3( 0.2126, 0.7152, 0.0722 ) );
  lipShine = ( 1.0 - smoothstep( 0.0, 0.12, lipBlend ) ) / sqrt( 1.0 + 16.0 * lipShine * lipShine );
  reflectedLight.directSpecular *= lipShine;
  reflectedLight.indirectSpecular *= lipShine;`);
  // The sheet fades after the display's curve. Its foam is three times as bright as white here: faded before the curve, as
  // the day's light has it, a third of it was still white, and the wave behind came on top: a white patch where the sheet ends.
  f = once(f, LIP_FADE, '');
  f = once(f, DISPLAY, `${DISPLAY}\n  gl_FragColor *= lipCoverage;`);
  shader.fragmentShader = f;
}
