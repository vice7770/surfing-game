import {
  BufferAttribute, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer,
  InterleavedBufferAttribute, Mesh, ShaderMaterial,
} from 'three';
import type { CurlRibbon } from '../SpillingCurlMesh';
import { tintSprites } from './hourTints';
import { movePocketSprites } from './pocketGlsl';
import { moveSteepSprites } from './steepGlsl';

const FANS = 10;
const vertexShader = /* glsl */ `
attribute vec4 crestA;
attribute vec4 crestB;
uniform float waterTime;
uniform float crestWind;
varying vec2 vLocal;
varying vec4 vFan;
varying vec3 vLife;

vec3 mistSeed( vec3 p ) {
  p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) );
  p += dot( p, p.yxz + 33.33 );
  return fract( ( p.xxy + p.yxx ) * p.zyx );
}

void main() {
  gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
  float id = position.z;
  // Anchor the cycle to a shore column, not its index in the changing list
  // of breaking waves. No time steps, random state or frame history.
  float column = floor( crestA.x + 0.05 );
  vec3 seed = mistSeed( vec3( column, id + 2.0, 5.3 ) );
  float time = waterTime / ( 0.48 + 0.48 * seed.z ) + seed.x;
  float t = fract( time );
  vec3 rnd = mistSeed( vec3( column, id + 1.0, floor( time ) ) );
  float f = fract( 0.618034 * id + rnd.x * 0.35 );
  vec4 source = mix( crestA, crestB, f );
  if ( source.w < 0.015 ) return;

  // Positive wind is onshore (+z). Fine mist travels farther than the
  // heavier drops, which fall back onto the lip even in an offshore gust.
  float mist = float( id < 4.0 );
  float fringe = float( id >= 7.0 );
  float offshore = clamp( -crestWind / 5.0, 0.0, 1.5 );
  float breeze = clamp( abs( crestWind ) / 5.0, 0.0, 1.5 );
  float wind = clamp( crestWind, -9.0, 9.0 );
  float gust = 0.77 + 0.23 * sin( 2.7 * waterTime + 1.26 * source.x );
  float arc = 4.0 * t * ( 1.0 - t );
  float lift = ( 0.09 + 0.075 * breeze + 0.26 * offshore ) * ( 0.44 + 0.78 * rnd.y ) * gust;
  lift *= 1.0 - 0.76 * fringe;
  vec3 travel = vec3( ( rnd.x - 0.5 ) * 0.25 * t, arc * lift, 0.21 * t + 0.16 * fringe );
  travel.z += wind * t * t * ( 0.09 + 0.26 * mist ) * gust * ( 1.0 - 0.90 * fringe );
  vec4 eye = modelViewMatrix * vec4( source.xyz + travel * source.w, 1.0 );
  float fade = smoothstep( 0.45, 1.7, -eye.z ) * ( 1.0 - smoothstep( 38.0, 75.0, -eye.z ) );
  if ( fade <= 0.0 ) return;
  float radius = ( 0.135 + 0.16 * mist ) * ( 0.72 + 0.54 * seed.y ) * ( 0.8 + 0.75 * t );
  vec2 size = vec2( radius, radius * ( 0.58 + 0.40 * breeze ) ) * source.w;
  vec2 offset = position.xy * size;
  // Shear the spray along the projected wind, including from the side.
  offset += ( mat3( viewMatrix ) * vec3( 0.0, 0.0, 1.0 ) ).xy * offset.y * wind * 0.14;
  eye.xy += offset;
  gl_Position = projectionMatrix * eye;
  vLocal = position.xy;
  vFan = vec4( rnd.xy, t, mist );
  float opacity = mix( 0.60, 0.38, mist ) * ( 0.50 + 0.30 * breeze + 0.31 * offshore + 0.55 * fringe );
  vLife = vec3( fade * opacity * arc * smoothstep( 0.0, 0.62, source.w ), seed.y, fringe );
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D waterChurnMap;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
varying vec2 vLocal;
varying vec4 vFan;
varying vec3 vLife;

void main() {
  vec2 uv = vFan.xy + vLocal * vec2( 0.21, 0.15 ) - vec2( 0.0, 0.10 * vFan.z );
  vec4 veil = texture( waterChurnMap, uv );
  vec4 fine = texture( waterChurnMap, uv.yx * 3.2 + 0.04 * veil.bg );
  vec4 beads = texture( waterChurnMap, uv * 9.7 + 0.18 * vLife.y );
  float r = dot( vLocal, vLocal );
  float cover = 1.0 - smoothstep( 0.18, 1.0, r );
  float clump = smoothstep( 0.19, 0.71, 0.50 * veil.b + 0.30 * fine.b + 0.20 * fine.a );
  float glint = smoothstep( 0.63, 0.80, 0.55 * beads.b + 0.45 * beads.a );
  float alpha = cover * clump * vLife.x * ( 0.13 + 0.55 * vFan.w + 0.48 * vLife.z + 1.5 * glint );
  if ( alpha < 0.003 ) discard;
  float sun = 0.095 + 0.33 * max( 0.0, waterSunDirection.y ) + 0.50 * glint;
  gl_FragColor = vec4( vec3( 0.65, 0.82, 0.91 ) + sun * waterSunRadiance, alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** One instance per connected pair of crest samples. The GPU spreads the
 * fans between them. The only stream is two vec4s per segment per snapshot. */
export class CrestSpray {
  private readonly anchors: InstancedInterleavedBuffer;
  readonly wind = { value: 0 };
  readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

  constructor(uniforms: Record<string, { value: unknown }>, capacity: number) {
    const geometry = new InstancedBufferGeometry();
    this.anchors = new InstancedInterleavedBuffer(new Float32Array(8 * capacity), 8).setUsage(DynamicDrawUsage);
    geometry.setAttribute('crestA', new InterleavedBufferAttribute(this.anchors, 4, 0));
    geometry.setAttribute('crestB', new InterleavedBufferAttribute(this.anchors, 4, 4));
    const vertices = [], indices = [];
    for (let id = 0; id < FANS; id++) {
      const i = 4 * id;
      vertices.push(-1, -1, id, 1, -1, id, 1, 1, id, -1, 1, id);
      indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3));
    geometry.setIndex(indices);
    geometry.instanceCount = 0;
    this.mesh = new Mesh(geometry, new ShaderMaterial({
      uniforms: { ...uniforms, crestWind: this.wind }, vertexShader, fragmentShader,
      transparent: true, depthTest: true, depthWrite: false,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.mesh.name = 'Canyon crest spray';
    movePocketSprites(this.mesh.material, 'canyon-crest-spray', { line: 'if ( source.w < 0.015 ) return;', point: 'source', xz: 'source.xz' });
    moveSteepSprites(this.mesh.material, { line: 'if ( source.w < 0.015 ) return;', point: 'source', xz: 'source.xz' });
    tintSprites(this.mesh.material, fragmentShader, 'crest');
  }

  update(ribbon: CurlRibbon, points: number): void {
    const data = this.anchors.array;
    let used = 0;
    // Each strip starts with triangle (a, a+1, b). Follow its two connected
    // columns, never the gap between two disjoint runs in the vertex array.
    for (let i = 0; i < ribbon.indexCount; i += (points - 1) * 6) {
      for (let side = 0; side < 2; side++) {
        const peak = ribbon.indices[i + 2 * side] + 2;
        const lip = peak + 1;
        data[used++] = ribbon.positions[3 * peak];
        data[used++] = ribbon.positions[3 * peak + 1];
        data[used++] = ribbon.positions[3 * peak + 2];
        data[used++] = Math.min(1.65, 12 * ribbon.sheet[peak]) * ribbon.alpha[lip] * (1 - ribbon.foam[lip]);
      }
    }
    this.mesh.geometry.instanceCount = used / 8;
    this.anchors.clearUpdateRanges();
    this.anchors.addUpdateRange(0, used);
    this.anchors.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
