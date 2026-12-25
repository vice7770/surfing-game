/**
 * The plunging lip (`?canyonTube=near`, `src/wave/tube/tubeLip.ts`) in the water's program, after the steep face's rewrites (`steepGlsl.ts`). Its points come
 * worked out from the page (`TubeLipMesh`): each has its place, the way its surface looks and the sea's own place of the water it is made of, so its colour, its ripples
 * and its light are those of the wall at the same height. The wall's light is told by a slope, which ends at the upright; a lip leans over, so here the ripples
 * and the mirror are turned by the angle itself, from up over the front to straight down and on. Programs built without it are byte for byte what they were.
 */
import { STEEP_SLOTS } from '../../wave/steepMap';
import { ON_STRIP, STEEP_LIGHT, STRIP_FLAG } from './steepGlsl';

/** What `onPatch` says on a lip: over every strip's own number. */
export const LIP_FLAG = STRIP_FLAG + STEEP_SLOTS;
const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));
/** Over this it is a lip's. */
export const ON_LIP = f(LIP_FLAG - 0.5);
/** The slope that stands for a surface leaning over, for what counts in slopes. */
const STEEPEST = 12;

const LEVEL = 'vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y )';
const LEVEL_LACE = 'vec3( - waterSurfaceSlope.x, 1.0, - waterSurfaceSlope.y )';
const MIRROR = '  return moodMirror;\n';
const TURN = `float turn = atan( steepS ) - ${f(Math.atan(STEEP_LIGHT.calm))}`;
const CALM = `waterSurfaceSample.yz = steepSlope * min( 1.0, ${f(STEEP_LIGHT.calm)} / max( steepS, 1e-4 ) );`;
const LEAN = '- atan( steepLean.z );';
const OTHER = `if ( vPatch > ${ON_STRIP} && steepOther(`;
const STRIP = 'if ( onSteep ) {\n  int slot';
const OWN = 'vSteepOwn = waterXZ;';

function once(program: string, line: string, put: string): string {
  if (program.split(line).length !== 2) throw new Error(`The lip needs this line of the water's program once: ${line}`);
  return program.replace(line, () => put);
}

export function withTubeLip(shader: { vertexShader: string; fragmentShader: string }): void {
  let vertex = once(shader.vertexShader, 'void main() {', 'attribute vec4 lipWay;\nvoid main() {');
  vertex = once(vertex, STRIP, STRIP.replace('onSteep', `onSteep && onPatch < ${ON_LIP}`));
  vertex = once(vertex, OWN, `if ( onPatch > ${ON_LIP} ) {
  waterXZ = vec2( position.x, lipWay.w );
  steepDrawn = true;
  steepAt = vSteepAt = position;
  vSteepNormal = lipWay.xyz;
  vSteepWeight = 1.0;
}
${OWN}`);
  let fragment = once(shader.fragmentShader, 'vec3 steepLean = vec3( 0.0 );', `vec3 steepLean = vec3( 0.0 );
// On a lip: the way its surface looks without the ripples; and how far that is turned from up, over the front, 0 to 270 degrees.
vec3 lipUp = vec3( 0.0, 1.0, 0.0 );
float steepAngle = 0.0;`);
  fragment = once(fragment, OTHER, OTHER.replace('&&', `&& vPatch < ${ON_LIP} &&`));
  fragment = once(fragment, CALM, `${CALM}
    steepAngle = atan( steepS );
    if ( vPatch > ${ON_LIP} ) {
      lipUp = normalize( vSteepNormal );
      // Over the front: the way the crest is thrown, toward the beach.
      vec2 front = normalize( lipUp.xz * ( lipUp.z < 0.0 ? -1.0 : 1.0 ) + vec2( 0.0, 0.15 ) );
      steepAngle = atan( dot( lipUp.xz, front ), lipUp.y );
      if ( steepAngle < -1.5708 ) steepAngle += 6.28319;
      if ( steepAngle > ${f(Math.atan(STEEP_LIGHT.calm))} ) {
        steepS = steepAngle < 1.48 ? min( tan( steepAngle ), ${f(STEEPEST)} ) : ${f(STEEPEST)};
        steepSlope = - front * steepS;
        waterSurfaceSample.yz = - front * ${f(STEEP_LIGHT.calm)};
      }
    }`);
  fragment = once(fragment, TURN, TURN.replace('atan( steepS )', 'steepAngle'));
  for (const level of [LEVEL, LEVEL_LACE]) fragment = fragment.split(level).join(`( vPatch > ${ON_LIP} ? lipUp : ${level} )`);
  // The big-wave light's own words, where it is on.
  if (fragment.includes(LEAN)) fragment = once(fragment, LEAN, `- steepAngle;\n        if ( moodTurn < -3.14159 ) moodTurn += 6.28319;`);
  // What hangs over sees the water under it, not the sky: with the sky's low light its underside shone like a lamp.
  if (fragment.includes(MIRROR)) fragment = once(fragment, MIRROR, `  if ( vPatch > ${ON_LIP} && face > 0.0 ) moodMirror = mix( moodMirror, waterMoodWall * waterDeepReflectance * waterBodyGain * waterSunRadiance, smoothstep( 0.15, -0.25, moodAway.y ) * smoothstep( 0.1, -0.2, lipUp.y ) );\n${MIRROR}`);
  shader.vertexShader = vertex;
  shader.fragmentShader = fragment;
}
