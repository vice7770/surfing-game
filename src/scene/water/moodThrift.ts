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
 */
export const THRIFT_WAYS = ['filter', 'level', 'mirror'] as const;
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
