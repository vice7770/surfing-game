import { BufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { tintSprites } from './hourTints';
import { movePocketSprites } from './pocketGlsl';
import { moveSteepSprites } from './steepGlsl';

// Each roller patch carries overlapping whorls in three groups: the rolling
// head, smaller clumps on the face and fine spray lofted at touchdown. All
// sample the same two columns as the front. No particle simulation or history.
const CLUMPS = 9;
const vertexShader = /* glsl */ `
${waterHeightPars}
uniform highp sampler2D waterRoller;
uniform highp sampler2D rfLook;
uniform float waterRollerColumn0;
uniform float waterRollerColumnWidth;
uniform float waterTime;
uniform vec3 waterSunDirection;
#ifdef RF_FAR
uniform vec2 rfFar;
#endif
attribute vec2 rfPatch;
varying vec2 vLocal;
varying vec4 vPatch;
varying vec4 vWhite;
varying vec3 vSun;

vec3 foamSeed( vec3 p ) {
  p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) );
  p += dot( p, p.yxz + 33.33 );
  return fract( ( p.xxy + p.yxx ) * p.zyx );
}

void main() {
  // Collapse empty patches beyond the far plane, before reading height or age.
  gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
  ivec2 i = ivec2( rfPatch );
  ivec2 cell = ivec2( 2 * i.x, i.y );
  vec4 a = texelFetch( waterRoller, cell, 0 );
  vec4 b = texelFetch( waterRoller, cell + ivec2( 2, 0 ), 0 );
  if ( max( a.z, b.z ) <= 0.0 ) return;

  float id = position.z;
  vec3 seed = foamSeed( vec3( rfPatch, id + 1.0 ) );
  float t = fract( 0.618034 * id + seed.x * 0.28 );
  float weight = mix( a.z, b.z, t );
  float u = a.z <= 0.0 ? 1.0 : ( b.z <= 0.0 ? 0.0 : t );
  vec2 look = mix( texelFetch( rfLook, i, 0 ).rg, texelFetch( rfLook, i + ivec2( 1, 0 ), 0 ).rg, u );
  float age = look.x;
  float h = look.y;
  if ( h < 0.05 || age <= 0.0 || age >= 12.0 || weight <= 0.001 ) return;
  vec2 band = mix( a.xy, b.xy, u );
  vec2 speed = mix( texelFetch( waterRoller, cell + ivec2( 1, 0 ), 0 ).xy,
                    texelFetch( waterRoller, cell + ivec2( 3, 0 ), 0 ).xy, u );

  bool mist = id >= 6.0;
  bool head = id < 4.0;
  // A new placement at each birth. Both ends of the arc are transparent.
  // Keep the clock independent of changing wave height. Otherwise the
  // same small change in height can skip many cycles late in a session.
  float cycle = waterTime / ( 0.77 + 0.67 * seed.y ) + seed.z;
  float phase = fract( cycle );
  vec3 rnd = foamSeed( vec3( rfPatch.x, floor( cycle ) + 13.0 * id, rfPatch.y + 7.0 ) );
  float rise = 4.0 * phase * ( 1.0 - phase );
  float fresh = exp( -age * 0.54 );
  float lift = mix( 0.22, 1.0, fresh );
  float foam = smoothstep( 0.0, 0.22, age ) * ( 1.0 - smoothstep( 5.0, 12.0, age ) );
  float spread = head ? 0.82 + 0.17 * rnd.y : 0.18 + 0.53 * rnd.y;
  vec2 xz = vec2( waterRollerColumn0 + ( rfPatch.x + t ) * waterRollerColumnWidth,
                  band.x + spread * band.y );
  xz += ( phase - 0.5 ) * ( mist ? 0.14 : 0.09 ) * speed;
  float above = mist ? ( 0.07 + 0.54 * rnd.z ) * rise * lift
                     : ( 0.008 + 0.13 * rise * lift );
  float size = ( 0.62 + 0.67 * rnd.x ) * ( 0.80 + 0.20 * rise );
  float width = h * size * ( mist ? 0.43 : ( head ? 0.49 : 0.38 ) ) * ( 0.60 + 0.40 * lift );
  float height = width * ( mist ? 0.85 : 0.53 + 0.27 * lift );
  vec3 centre = vec3( xz.x, waterHeightAt( xz ) + h * above, xz.y );
  vec4 eye = modelViewMatrix * vec4( centre, 1.0 );
  float distanceToEye = -eye.z;
  // Keep the near camera clear, and let the existing roller take over at distance.
  float fade = smoothstep( 0.55, 1.65, distanceToEye / max( h, 0.4 ) )
             * ( 1.0 - smoothstep( 48.0, 90.0, distanceToEye ) );
  if ( fade <= 0.0 ) return;
  float alpha = foam * smoothstep( 0.0, 0.63, weight ) * fade * smoothstep( 0.0, 0.65, rise );
  alpha *= mist ? 0.58 * fresh : mix( 0.18, 0.88, lift );
  if ( alpha < 0.002 ) return;
  vLocal = position.xy;
  vPatch = vec4( rnd.xy, phase, seed.x );
  vWhite = vec4( alpha, float( mist ), fresh, rnd.z );
  vSun = mat3( viewMatrix ) * waterSunDirection;
  eye.xy += position.xy * vec2( width, height );
#ifdef RF_FAR
  // Beside the live foam only far from the camera, as the front (RollerFrontMesh, ROLLER_FRONT_FAR).
  vWhite.x *= smoothstep( rfFar.x, rfFar.y, length( eye.xyz ) );
#endif
  gl_Position = projectionMatrix * eye;
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D waterChurnMap;
uniform vec3 waterSunRadiance;
uniform vec3 waterSunDirection;
uniform vec3 waterFoamColor;
varying vec2 vLocal;
varying vec4 vPatch;
varying vec4 vWhite;
varying vec3 vSun;

void main() {
  // Roll the texture up through the crown. The coarse folds define its
  // silhouette, a finer scale shreds it into translucent flecks at the rim.
  vec2 q = vLocal;
  float phase = vPatch.z;
  vec2 uv = vPatch.xy + 0.155 * q - vec2( 0.04 * ( vPatch.w - 0.5 ), 0.13 ) * phase;
  vec4 folds = texture( waterChurnMap, uv );
  vec4 fine = texture( waterChurnMap, vec2( uv.y, -uv.x ) * 3.8 + vec2( 0.23 * phase, 0.0 ) );
  float noise = dot( vec3( folds.b, folds.g, fine.b ) - 0.5, vec3( 0.54, 0.32, 0.29 ) );
  float r = dot( q, q );
  float mist = vWhite.y;
  float edge = 0.58 - r + 1.08 * noise;
  float cover = smoothstep( -0.13, 0.28, edge );
  float grain = 0.52 * fine.a + 0.48 * fine.b;
  float opacity = cover * mix( smoothstep( 0.06, 0.43, grain ), 1.0, smoothstep( 0.0, 0.46, edge ) );
  // Bright droplets separate from the veil at its top. The same mip
  // chain softens the flecks into diffuse spray as the camera moves away.
  float glint = 0.0;
  if ( mist > 0.5 ) {
    vec4 spray = texture( waterChurnMap, uv * 12.0 );
    glint = smoothstep( 0.61, 0.84, spray.a * 0.55 + spray.b * 0.45 );
    opacity = cover * ( 0.12 + 0.44 * smoothstep( 0.31, 0.74, grain ) + 0.62 * glint );
  }
  // Feather the submerged edge where the raised front cuts the plume.
  float contact = smoothstep( -0.51, 0.18, q.y + 0.25 * noise );
  float alpha = opacity * vWhite.x * contact * ( 1.0 - smoothstep( 0.75, 1.0, r ) );
  if ( alpha < 0.002 ) discard;
  vec3 n = normalize( vec3( q, sqrt( max( 0.01, 1.0 - r ) ) ) );
  float wrap = max( 0.0, 0.5 + 0.5 * dot( n, vSun ) );
  float scatter = 0.34 + 0.66 * wrap + 0.22 * mist * max( 0.0, -vSun.z );
  float depth = smoothstep( -0.23, 0.57, q.y * 0.64 + 1.33 * noise + 0.35 * ( vWhite.w - 0.5 ) + 0.075 * vWhite.z );
  // Match the diffuse front in low sun. Only the glints catch the full
  // direct colour, the body gets skylight even in the shade of the lip.
  float daylight = smoothstep( 0.0, 0.68, waterSunDirection.y );
  vec3 sky = waterFoamColor * vec3( 0.68, 0.76, 0.88 ) * ( 0.72 + 0.28 * daylight + 0.58 * depth );
  vec3 sun = vec3( 1.07, 0.98, 0.95 ) * waterSunRadiance;
  float direct = ( 0.025 + 0.50 * depth ) * ( 0.33 + 0.67 * daylight );
  gl_FragColor = vec4( sky + sun * scatter * ( direct + 0.54 * glint ), alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Reuse the roller's static (column, slot) instancing and its two live textures. */
export function createCanyonWhitewater(uniforms: Record<string, { value: unknown }>) {
  const geometry = new InstancedBufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < CLUMPS; i++) {
    vertices.push(-1, -1, i, 1, -1, i, 1, 1, i, -1, 1, i);
    const v = 4 * i;
    indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3));
  geometry.setIndex(indices);
  geometry.instanceCount = 0;
  const mesh = new Mesh(geometry, new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthTest: true, depthWrite: false,
  }));
  mesh.name = 'Canyon whitewater';
  movePocketSprites(mesh.material, 'canyon-whitewater', { line: 'vec3 centre = vec3( xz.x, waterHeightAt( xz ) + h * above, xz.y );', point: 'centre', xz: 'xz' });
  moveSteepSprites(mesh.material, { line: 'vec3 centre = vec3( xz.x, waterHeightAt( xz ) + h * above, xz.y );', point: 'centre', xz: 'xz', sea: 'waterHeightAt( xz )' });
  tintSprites(mesh.material, fragmentShader, 'whitewater');
  mesh.frustumCulled = false;
  return mesh;
}
