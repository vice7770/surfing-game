import { waterMood } from './waterMood';

/**
 * `?waterMood=bold` on the board's own spray (`BoardFanMesh`): the same drops in the same places, their light and how
 * much of the view they cover changed. Drops throw the sun on forward, so spray between the eye and a low sun glows;
 * where the bundles are thick the sun does not get through and they are the sky's grey blue, so the fan is brightest at
 * its thin edges. Thin bundles let the water behind them show.
 */
const STREAK_LIGHT = 'vLight = 0.45 + spraySunRadiance * ( 0.3 + 0.45 * phase );';
const STREAK_MOOD = /* glsl */ `// ?waterMood=bold (moodSpray.ts)
    float moodThin = exp( -1.2 * depthOptical );
    float moodPhase = 12.566370614 * henyeyGreenstein( dot( normalize( p - cameraPosition ), spraySunDirection ), 0.74 ) * 0.25;
    vLight = vec3( 0.10, 0.15, 0.20 ) + spraySunRadiance * ( 0.04 + 0.7 * min( 3.0, moodPhase ) * mix( 0.05, 1.0, moodThin ) );
    vAlpha *= mix( 0.55, 0.28, moodThin );`;
const MIST_LIGHT = 'vLight = 0.35 + spraySunRadiance * min( 4.0, phase ) * 0.5;';
const MIST_MOOD = 'vLight = vec3( 0.18, 0.24, 0.29 ) + spraySunRadiance * min( 4.0, phase ) * 0.5; // ?waterMood=bold';

/** A fan program's vertex text with the mood's light; off, the text itself. */
export function moodFanLight(vertex: string, part: 'streaks' | 'mist', on = waterMood.on): string {
  if (!on) return vertex;
  const [from, to] = part === 'streaks' ? [STREAK_LIGHT, STREAK_MOOD] : [MIST_LIGHT, MIST_MOOD];
  if (vertex.split(from).length !== 2) throw new Error(`moodSpray: the ${part} have no light to change`);
  return vertex.replace(from, () => to);
}
