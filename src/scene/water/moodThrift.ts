import { DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three';
import { devParam } from '../../devTools';

/**
 * `?lightThrift=<ways>`, off by default: cheaper ways to draw the Canyon's big-wave light on Medium (`?mediumLight=on`), each by itself
 * or together (`all`), so that each can be priced and looked at alone (docs/research/medium-ocean-2026-12-26). They act on
 * Medium's sea only: with the rich sea (High, Ultra) the programs are the light's own, letter for letter.
 *
 * - `filter`: the ripple map is read twice along a flat view in place of eight times.
 * - `level`: at a corner where the water is nearly level and nearly straight, the light in the wave is a level slope's own
 *   sum (`LEVEL_LIGHT`) and not added up in five steps.
 * - `mirror`: whether the mirrored ray meets the wave is asked at the mesh's corners. It hangs on the wave's own slope, not on the ripples.
 * - `baked`: the three layers of ripples lie added up in one map (`bakedRipples`), so a pixel reads it once in each of the two phases,
 *   two times and not six; past 32 m a third time for the long layer, which goes without the current.
 */
export const THRIFT_WAYS = ['filter', 'level', 'mirror', 'baked'] as const;
export type ThriftWay = (typeof THRIFT_WAYS)[number];

/** The ways an address names, in `THRIFT_WAYS`' order; none without the switch, all with `all`. */
export function lightThriftSwitch(search?: string): readonly ThriftWay[] {
  const named = (devParam('lightThrift', search) ?? '').toLowerCase().split(/[\s,-]+/);
  return named.includes('all') ? THRIFT_WAYS : THRIFT_WAYS.filter((way) => named.includes(way));
}

/** The part of a program's key that tells the ways that change its text (`filter` is a value of the map itself). */
export function thriftKey(ways: readonly ThriftWay[]): string {
  const written = ways.filter((way) => way !== 'filter');
  return written.length ? `-thrift-${written.join('-')}` : '';
}

/** How many readings along a flat view the map's filter takes, with `filter` and without. */
export const THRIFT_ANISOTROPY = 2;
export const MOOD_ANISOTROPY = 8;

/** Below this slope, and this much bend down the profile, a corner's water counts as level (`level`): 0.8 % off the five steps' sum in the mean over made-up profiles, 7 % at the worst. */
const LEVEL_SLOPE = 0.12, LEVEL_BEND = 0.05;

type Texts = { vertexShader: string; fragmentShader: string };

function once(source: string, target: string, replacement: string): string {
  const found = source.split(target).length - 1;
  if (found !== 1) throw new Error(`moodThrift: the program needs ${target.trim().split('\n')[0]} once, found ${found}`);
  return source.replace(target, () => replacement);
}

const SUMS = '  moodThrough( ray, waterMoodLight.x * waterMoodWater';
/**
 * Under a straight slope m the light the steps add up has an end: the water over the ray grows evenly with the way, so each
 * part of the light falls off evenly, and the sum over all of the ray against a level sea's is the one rate over the other.
 * What comes in past here, where the water leans more to the sun, is drawn 28 times as strong (`waterMoodLight.w`), so it is not left
 * out: three places on the ray, each with its share of a light that falls off evenly.
 */
const LEVEL_LIGHT = /* glsl */ `  {
    // ?lightThrift=level (moodThrift.ts)
    // The water the light comes from is mostly the near one.
    float moodMean = dot( moodM, vec4( 0.35, 0.3, 0.2, 0.15 ) );
    if ( all( lessThan( abs( moodM ), vec4( ${LEVEL_SLOPE} ) ) ) && all( lessThan( abs( moodM - moodMean ), vec4( ${LEVEL_BEND} ) ) ) ) {
      float moodDown = max( -ray.y, 0.0 );
      float moodAlong = max( dot( ray.xz, moodDip ), 0.0 );
      float moodOver = max( 0.0, moodDown + moodMean * moodAlong );
      float moodSunDown = 1.0 / moodSunIn().y;
      float moodSunFlat = dot( waterSunDirection.xz, moodDip ) / max( waterSunDirection.y, 0.05 );
      float moodRate = moodOver * moodSunDown + 1.0;
      float moodShare = ( moodDown * moodSunDown + 1.0 ) / moodRate;
      fromSun = vec3( clamp( 1.0 - moodMean * moodSunFlat, 0.0, 3.0 ) * moodShare );
      fromSky = vec3( ( moodDown * 1.18 + 1.0 ) / ( moodOver * 1.18 + 1.0 ) );
      vec3 moodPast = max( vec3( 0.0 ), 1.0 - max( 1.0, 1.0 - moodM.x * moodSunFlat )
        - moodSunFlat * vec3( moodSlopeAt( 0.6 * moodAlong ), moodSlopeAt( 2.0 * moodAlong ), moodSlopeAt( 5.0 * moodAlong ) ) );
      vec3 moodThin = -moodRate * waterMoodRipple.w * waterMoodWater;
      vec3 moodFirst = exp( 1.2 * moodThin ), moodSecond = exp( 3.2 * moodThin );
      fromBack = moodShare * ( moodPast.x * ( 1.0 - moodFirst ) + moodPast.y * ( moodFirst - moodSecond ) + moodPast.z * moodSecond );
      return;
    }
  }
`;

const HIDDEN = /float moodHidden\( vec3 ray, float eyeDistance \) \{[\s\S]*?\n\}/;
const CORNER_PROFILE = '  vMoodH = moodH;';
const CORNERS_START = 'vMoodH = vec4( vWaterWorld.y );';

/** The ways on a program that carries the light, after `moodRewrite`; the far sea has no corners. */
export function thriftRewrite(shader: Texts, part: 'tank' | 'far', ways: readonly ThriftWay[]): void {
  if (ways.includes('baked')) shader.fragmentShader = withBakedRipples(shader.fragmentShader);
  if (part !== 'tank') return;
  if (ways.includes('level')) shader.vertexShader = once(shader.vertexShader, SUMS, `${LEVEL_LIGHT}${SUMS}`);
  if (ways.includes('mirror')) {
    const own = HIDDEN.exec(shader.fragmentShader)?.[0];
    if (!own) throw new Error('moodThrift: no mirror of the wave');
    // The call stays as it is: the steep wall takes its own share of it (`withSteepMood`).
    shader.fragmentShader = shader.fragmentShader.replace(own, () => 'varying float vMoodHid;\nfloat moodHidden( vec3 ray, float eyeDistance ) { return vMoodHid; } // ?lightThrift=mirror (moodThrift.ts)');
    let v = once(shader.vertexShader, 'void main() {', `varying float vMoodHid;\n${own}\nvoid main() {`);
    v = once(v, CORNERS_START, `vMoodHid = 0.0;\n${CORNERS_START}`);
    shader.vertexShader = once(v, CORNER_PROFILE, `${CORNER_PROFILE}
  {
    vec3 moodUp = normalize( vec3( -moodSlope.x, 1.0, -moodSlope.y ) );
    moodUp = normalize( moodUp + moodV * max( 0.0, 0.06 - dot( moodUp, moodV ) ) );
    vMoodHid = moodHidden( reflect( -moodV, moodUp ), distance( vWaterWorld, cameraPosition ) );
  }`);
  }
}

/** The baked map's points a side: 5 mm of water each. */
const BAKED_SIZE = 1024;
/**
 * The layers in it: their weight, and how each lies in the first one's square of 5.3 m, as whole numbers of its tile along and
 * across, so that the sum closes on itself. For the light's own tiles of 1.9 m turned 22 degrees back and 0.66 m turned 19 on, the
 * nearest are 1.68 m at 18 back and 0.70 m at 23 on.
 */
const BAKED_LAYERS = [[1, 1, 0], [0.9, 3, -1], [1, 7, 3]] as const;
/**
 * The baked map's own tile, m, its two phases' own ways (m/s along and across it) and the long layer's tile, m, and own way.
 * The three layers go 0.55, 0.40 and 0.25 m/s at 90, 68 and 109 degrees: the phases go the middle of the first two and of the last two, or the glints drift along the crest to the wrong side.
 */
const BAKED_TILE = 5.3, BAKED_OWN = [[0.47, -0.07], [0.32, -0.02]] as const, LONG_TILE = 23, LONG_OWN = [1.6, -0.11] as const;

/** The three layers' slopes (along and across the first) and their squares, once for the whole game. `one`: the ripple map's own points, `size` a side. */
export function bakedRipples(one: Uint16Array, size: number): DataTexture {
  // Every second level of the map for a layer that lies in it small: the mean slope and square over the points it leaves out.
  type Level = { side: number; at: Float32Array };
  const levels: Level[] = [{ side: size, at: new Float32Array(4 * size * size) }];
  for (let k = 0; k < 4 * size * size; k += 1) levels[0].at[k] = DataUtils.fromHalfFloat(one[k]);
  const level = (n: number): Level => {
    if (levels[n]) return levels[n];
    const from = level(n - 1), side = from.side / 2, at = new Float32Array(4 * side * side);
    for (let j = 0; j < side; j += 1) for (let i = 0; i < side; i += 1) for (let c = 0; c < 4; c += 1) {
      const a = 4 * (2 * j * from.side + 2 * i) + c, b = a + 4 * from.side;
      at[4 * (j * side + i) + c] = 0.25 * (from.at[a] + from.at[a + 4] + from.at[b] + from.at[b + 4]);
    }
    return (levels[n] = { side, at });
  };
  const sum = new Float32Array(4 * BAKED_SIZE * BAKED_SIZE), read = [0, 0, 0, 0];
  for (const [weight, along, across] of BAKED_LAYERS) {
    const ratio = Math.hypot(along, across), c = along / ratio, d = across / ratio;
    const { side, at } = level(Math.max(0, Math.round(Math.log2((size * ratio) / BAKED_SIZE)))), step = side / BAKED_SIZE;
    for (let j = 0; j < BAKED_SIZE; j += 1) for (let i = 0; i < BAKED_SIZE; i += 1) {
      const u = (along * (i + 0.5) + across * (j + 0.5)) * step - 0.5, v = (along * (j + 0.5) - across * (i + 0.5)) * step - 0.5;
      const i0 = Math.floor(u), j0 = Math.floor(v), fu = u - i0, fv = v - j0, mask = side - 1;
      const p = 4 * ((j0 & mask) * side + (i0 & mask)), q = 4 * ((j0 & mask) * side + ((i0 + 1) & mask));
      const r = 4 * (((j0 + 1) & mask) * side + (i0 & mask)), t = 4 * (((j0 + 1) & mask) * side + ((i0 + 1) & mask));
      for (let k = 0; k < 4; k += 1) read[k] = (1 - fv) * ((1 - fu) * at[p + k] + fu * at[q + k]) + fv * ((1 - fu) * at[r + k] + fu * at[t + k]);
      const [x, y, xx, yy] = read, vx = Math.max(0, xx - x * x), vy = Math.max(0, yy - y * y), o = 4 * (j * BAKED_SIZE + i);
      sum[o] += weight * (c * x - d * y);
      sum[o + 1] += weight * (d * x + c * y);
      sum[o + 2] += weight * weight * (c * c * vx + d * d * vy);
      sum[o + 3] += weight * weight * (d * d * vx + c * c * vy);
    }
  }
  const data = new Uint16Array(sum.length);
  for (let k = 0; k < sum.length; k += 4) {
    const x = sum[k], y = sum[k + 1];
    data[k] = DataUtils.toHalfFloat(x); data[k + 1] = DataUtils.toHalfFloat(y);
    data[k + 2] = DataUtils.toHalfFloat(x * x + sum[k + 2]); data[k + 3] = DataUtils.toHalfFloat(y * y + sum[k + 3]);
  }
  const map = new DataTexture(data, BAKED_SIZE, BAKED_SIZE, RGBAFormat, HalfFloatType);
  map.wrapS = map.wrapT = RepeatWrapping; map.magFilter = LinearFilter; map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true; map.needsUpdate = true;
  return map;
}

const LAYERS_START = '  const vec2 layers[ 4 ] =', LAYERS_END = '  float steep = length( surfaceSlope );\n  float gain = mix( waterMoodRipple.y';
/** Two readings of the baked map: its first axis runs along the world's z, as the light's first layer does. The two phases go each its own way, so the ripples never move as one picture. */
const BAKED_READ = /* glsl */ `  // ?lightThrift=baked (moodThrift.ts)
  float a = fract( waterTime / RIPPLE_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  vec2 px = dFdx( p ), py = dFdy( p );
  float keep = mix( 1.0, inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ), 0.8 );
  const float tile = ${(1 / BAKED_TILE).toFixed(6)};
  vec2 pa = p - flow * a * RIPPLE_PERIOD, pb = p - flow * b * RIPPLE_PERIOD;
  vec2 gx = tile * vec2( px.y, -px.x ), gy = tile * vec2( py.y, -py.x );
  vec4 x = textureGrad( moodRippleTile, tile * ( vec2( pa.y, -pa.x ) - waterTime * vec2( ${BAKED_OWN[0].map((v) => v.toFixed(2)).join(', ')} ) ), gx, gy );
  vec4 y = textureGrad( moodRippleTile, tile * ( vec2( pb.y, -pb.x ) - waterTime * vec2( ${BAKED_OWN[1].map((v) => v.toFixed(2)).join(', ')} ) ) + vec2( 0.31, 0.64 ), gx, gy );
  vec2 g = keep * ( w * x.xy + ( 1.0 - w ) * y.xy );
  vec2 v = w * waterRippleLayerCov( x ).xy + ( 1.0 - w ) * waterRippleLayerCov( y ).xy;
  float moodFar = distance( vWaterWorld, cameraPosition );
  // Far off a longer layer breaks the sun's road, as in the light itself; it stands still in the current, so it needs no second phase.
  if ( moodFar > 32.0 ) {
    float weight = 0.9 * smoothstep( 32.0, 60.0, moodFar );
    vec4 z = textureGrad( moodRippleTile, ${(1 / LONG_TILE).toFixed(6)} * ( vec2( p.y, -p.x ) - waterTime * vec2( ${LONG_OWN.map((v) => v.toFixed(2)).join(', ')} ) ), ${(BAKED_TILE / LONG_TILE).toFixed(6)} * gx, ${(BAKED_TILE / LONG_TILE).toFixed(6)} * gy );
    g += weight * z.xy;
    v += weight * weight * waterRippleLayerCov( z ).xy;
  }
  vec2 slope = vec2( -g.y, g.x ), spread = v.yx;
`;

/** The ripples' reading in a program's text, the light's own out and the baked one in. */
export function withBakedRipples(fragment: string): string {
  const from = fragment.indexOf(LAYERS_START), to = fragment.indexOf(LAYERS_END);
  if (from < 0 || to < from) throw new Error('moodThrift: no ripple layers');
  return fragment.slice(0, from) + BAKED_READ + fragment.slice(to);
}
