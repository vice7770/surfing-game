import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS } from '../../wave/steepMap';
import { steepPars } from '../water/steepGlsl';
import { waterHeightPars } from '../WaterSurface';

/**
 * Where the foam's pieces are drawn and lit, the water's height is the Canyon's steep face as it is drawn (`?canyonFace=steep`). A piece is cut off at the
 * water: by the sea's own height every piece that hangs on the wall was under water, and the wall stood bare with a thousand pieces a metre on it.
 */

/** Halvings of the 27 m or so the map moves, down to 3 cm; from there a straight line between the two ends. */
const HALVINGS = 10;
const n = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

const steepHeights = /* glsl */ `
float waterHeightAt( vec2 xz ) {
  if ( steepShown > 0.5 ) for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    vec4 a, b;
    if ( ! steepLaneAt( slot, xz.x, a, b ) || b.z <= 0.0 ) continue;
    float out_ = xz.y - a.x, near = - ${n(STEEP_BACK)}, far = a.y + ${n(STEEP_AHEAD)}, nearAt = near, farAt = far;
    if ( out_ <= near || out_ >= far ) continue;
    // The water that stands here: how far ahead of its own crest it is.
    for ( int i = 0; i < ${HALVINGS}; i ++ ) {
      float half_ = 0.5 * ( near + far ), at = steepPlace( a, b, half_ ).x;
      if ( at < out_ ) { near = half_; nearAt = at; } else { far = half_; farAt = at; }
    }
    float u = mix( near, far, clamp( ( out_ - nearAt ) / max( 1e-4, farAt - nearAt ), 0.0, 1.0 ) ), sea = waterSeaHeightAt( vec2( xz.x, a.x + u ) );
    vec3 at = steepPlace( a, b, u );
    return sea + at.z * ( b.x + ( a.w - b.x ) * at.y - sea );
  }
  return waterSeaHeightAt( xz );
}
`;

/** A program that asks the water's own texture for its height, with the drawn wall in it. */
export function withSteepHeights(program: string): string {
  if (program.includes(steepPars) || program.split(waterHeightPars).length !== 2) throw new Error('The steep face needs the water\'s height in the foam\'s program once');
  return program.replace(waterHeightPars, () => waterHeightPars.replace('float waterHeightAt(', 'float waterSeaHeightAt(') + steepPars + steepHeights);
}
