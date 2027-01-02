import { STEEP_SLOTS } from '../../wave/steepMap';
import { steepOwnPars, steepPars } from '../water/steepGlsl';
import { waterHeightPars } from '../WaterSurface';

/**
 * Where the foam's pieces are drawn and lit, the water's height is the Canyon's steep face as it is drawn (`?canyonFace=steep`). A piece is cut off at the
 * water: by the sea's own height every piece that hangs on the wall was under water, and the wall stood bare with a thousand pieces a metre on it.
 */

const steepHeights = /* glsl */ `
float waterHeightAt( vec2 xz ) {
  if ( steepShown > 0.5 ) {
    vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
    ivec3 order;
    steepLanesAt( xz.x, xz.y, a, b, order );
    if ( b[ 0 ].z + b[ 1 ].z + b[ 2 ].z > 0.0 ) {
      // The water that stands here.
      float z = steepOwnAt( a, b, order, xz.y );
      vec3 at = steepPut( a, b, order, z );
      return at.y > 0.0 ? at.y * waterSeaHeightAt( vec2( xz.x, z ) ) + at.z : at.z;
    }
  }
  return waterSeaHeightAt( xz );
}
`;

/** A program that asks the water's own texture for its height, with the drawn wall in it. */
export function withSteepHeights(program: string): string {
  if (program.includes(steepPars()) || program.split(waterHeightPars).length !== 2) throw new Error('The steep face needs the water\'s height in the foam\'s program once');
  return program.replace(waterHeightPars, () => waterHeightPars.replace('float waterHeightAt(', 'float waterSeaHeightAt(') + steepPars() + steepOwnPars + steepHeights);
}
