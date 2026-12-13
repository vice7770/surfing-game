import { Vector3, type Object3D } from 'three';
import type { BoardShape } from '../../physics/boardShape';
import type { PoolWave } from '../../wave/pool/PoolWave';

const KNOTS = 12;
const STEP = 1 / 16;
const LIFE = (KNOTS - 1) * STEP;

// A short-lived trail of air on the moving surface. A steeply banked board
// can have a dry centre and a very wet rail. Find the centre of its wet
// footprint from the same underside samples as the hull, in world metres.
class PoolWake {
  readonly knots = new Float32Array(4 * KNOTS);
  private readonly point = new Vector3();
  private last = -Infinity;
  private saved = -Infinity;

  update(wave: PoolWave, time: number, board: Pick<Object3D, 'position' | 'quaternion'>, shape: BoardShape, speed: number): void {
    if (time === this.last) return;
    const a = this.knots;
    if (time < this.last || time - this.last > LIFE) {
      a.fill(0);
      this.saved = -Infinity;
    }
    // Keep the aerated rail track in the wave's moving frame. A mark
    // left at fixed world coordinates would climb the wall to the crest.
    const dt = time - this.last;
    for (let k = 0; k < a.length; k += 4) {
      if (a[k + 3] <= 0) continue;
      if (time - a[k + 2] >= LIFE) a[k + 3] = 0;
      else a[k + 1] += 0.88 * dt * wave.crestSpeedAt(a[k], a[k + 1], time);
    }
    this.last = time;
    let x = 0, z = 0, wet = 0;
    if (speed > 1.5) {
      for (const patch of shape.patches) {
        const p = this.point.copy(patch.position).applyQuaternion(board.quaternion).add(board.position);
        const depth = wave.surfaceAt(p.x, p.z, time) - p.y;
        if (depth <= 0) continue;
        const area = patch.area * Math.min(1, depth / 0.02);
        x += p.x * area;
        z += p.z * area;
        wet += area;
      }
    }
    if (time - this.saved >= STEP) {
      a.copyWithin(4, 0, a.length - 4);
      this.saved = time;
    }
    if (wet > 0) {
      x /= wet;
      z /= wet;
      if (a[7] > 0 && Math.hypot(x - a[4], z - a[5]) > 1.8) a.fill(0);
    }
    a[0] = x;
    a[1] = z;
    a[2] = time;
    a[3] = Math.min(1, wet / 0.10) * Math.max(0, Math.min(1, (speed - 1.5) / 3));
  }
}

const wakes = new WeakMap<PoolWave, PoolWake>();
export function poolWakeFor(wave: PoolWave): PoolWake {
  let wake = wakes.get(wave);
  if (!wake) wakes.set(wave, wake = new PoolWake());
  return wake;
}

export const wakePars = /* glsl */ `
uniform vec4 poolRail[ ${KNOTS} ];
uniform float poolRailTime;
varying float vPoolWake;
`;

// Interpolate between saved contacts on the water mesh. Restrict the
// segment work to the small area around each spray footprint.
export const wakeVertex = /* glsl */ `
vPoolWake = 0.0;
if ( onPatch > 1.5 ) {
  for ( int j = 1; j < ${KNOTS}; ++j ) {
    vec4 a = poolRail[ j - 1 ];
    vec4 b = poolRail[ j ];
    if ( a.w + b.w <= 0.0 ) continue;
    if ( a.w <= 0.0 ) a = b;
    if ( b.w <= 0.0 ) b = a;
    vec2 offset = vWaterWorld.xz - a.xy;
    if ( dot( offset, offset ) > 6.25 ) continue;
    vec2 line = b.xy - a.xy;
    float t = clamp( dot( offset, line ) / max( 0.00001, dot( line, line ) ), 0.0, 1.0 );
    vec2 mark = mix( a.zw, b.zw, t );
    float age = clamp( ( poolRailTime - mark.x ) / ${LIFE.toFixed(5)}, 0.0, 1.0 );
    float radius = 0.22 + 0.33 * age;
    float d = length( offset - t * line ) / radius;
    vPoolWake = max( vPoolWake, mark.y * ( 1.0 - smoothstep( 0.14, 1.0, d ) ) * ( 1.0 - smoothstep( 0.04, 1.0, age ) ) );
  }
}
`;
