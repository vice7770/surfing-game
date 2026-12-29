import { devParam } from '../../devTools';
import { waterMood } from './waterMood';

/**
 * The wind chop's six waves are endless and straight (`waterChop.ts`), and the crests of three run out to sea, 20 to 40 degrees to the
 * right: away from the eye, so upright in the picture. The sun's road ended on such a crest, in a line as of a ruler. In the big-wave
 * light each crest can swing to and fro over twice the wave's length, as far as takes its mean along the line to nothing (2.4, the
 * Bessel function's first root). The slopes stay as steep as they were. Dawn and sunset have it with `?moodHours=on` (`hourTints.ts`);
 * midday has it with `?glintEdge=soft`, off by default, and without that its program is left as it is. It shows only where these six
 * waves are drawn: on Medium, and on High and Ultra where the sea does not run on the graphics card (else `FftChop` is the wind sea).
 */
const CHOP_PHASE = 'float phase = k * dot( wave.xy, p ) - sqrt( 9.81 * k ) * t + float( i ) * 1.7;';
export const CHOP_SWING = ' + 2.4 * sin( 0.5 * k * dot( vec2( -wave.y, wave.x ), p ) + float( i ) * 2.3 )';
export const CHOP_SWINGS = [CHOP_PHASE, CHOP_PHASE.replace(';', `${CHOP_SWING};`)] as const;

export function glintEdgeSwitch(search?: string): boolean {
  return devParam('glintEdge', search)?.trim().toLowerCase() === 'soft';
}

/** The switch as a sea's config spreads it: only where the sea is drawn in the big-wave light. */
export function glintEdgeConfig(sea: { waterMood?: 'bold' }, search?: string): { glintEdge?: 'soft' } {
  return sea.waterMood === 'bold' && glintEdgeSwitch(search) ? { glintEdge: 'soft' } : {};
}

/** The water's pixel program in midday's big-wave light, after every other rewrite. Without the switch the program as it is. */
export function withSoftGlint(shader: { fragmentShader: string }, on = waterMood.softGlint): void {
  // Where the light has nothing to build on, the water has none of it (`moodRewrite`).
  if (on && shader.fragmentShader.includes('uniform float moodChop;')) shader.fragmentShader = shader.fragmentShader.replaceAll(...CHOP_SWINGS);
}
