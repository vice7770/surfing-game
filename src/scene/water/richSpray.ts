import { waterHeightPars } from '../WaterSurface';
import { CHURN_TILE } from './churnTexture';
import { mistPars } from './mist';
import { waterTubeCarvePars } from './tubeCarve';

/**
 * `clearLens` (`?sprayMist=thin`): a cluster of drops stands for a handful of drops of 2 to 3 mm. From a few metres on it
 * is a fleck; right before the lens it was some twenty sharp round dots in a fixed pattern, a snowflake. One such drop
 * crosses several centimetres in a picture's exposure there and is hardly seen, so a cluster goes as it comes that near:
 * by the angle it fills, from 6.7 m for one 10 cm wide to nothing at 2.5 m.
 */
export const CLEAR_LENS = { from: 0.015, gone: 0.04 } as const;

/**
 * `loose` (`?sprayMist=loose`, which is `thin` and this): one drop in every room of a cluster, all nearly of one size and cut round, with a haze
 * in the middle, is a star wherever a cluster stands alone in the air: ten dots in the same places in every picture. Loose, a
 * few drops of unequal size, as thrown water breaks up: `rooms` side by side, a row shifted against the next, `misses` of
 * them empty and more and more to the end of a cloud longer than wide (`long`), none past the second of `inside`, radii in rooms by a cube law, so many small
 * and one or two large, each with its own brightness from `faint` up. The haze goes to `haze` of itself as the drops can be
 * told apart (`tells`, the cluster's pixels). Through a lens of 20 degrees
 * a cluster alone gives 0.64 of the star's light 10 m off, 0.84 at 18 m and all of it from 24 m on. By arithmetic: it has no lookup left.
 */
export const LOOSE_DROPS = { rooms: 7, misses: 0.15, inside: [0.35, 0.9], long: 1.35, radius: [0.15, 0.46], faint: 0.5, haze: 0.1, tells: [3, 12] } as const;

const f = (x: number) => x.toFixed(4);
const looseDrops = /* glsl */ `    if ( vDropPatch.z > 0.0 ) {
      // A few drops of unequal size, fixed in the cluster as it flies (LOOSE_DROPS).
      mat2 turn = mat2( vDropPatch.xy, -vDropPatch.y, vDropPatch.x );
      vec2 at = turn * ( gl_PointCoord - 0.5 ) * ${f(LOOSE_DROPS.rooms)};
      float shift = fract( 0.754877 * floor( at.y ) + vDropPatch.x );
      vec2 room = floor( at + vec2( shift, 0.0 ) );
      vec2 middle = ( room + 0.5 - vec2( shift, 0.0 ) ) * vec2( ${f(1 / LOOSE_DROPS.long)}, ${f(LOOSE_DROPS.long)} ) * ${f(2 / LOOSE_DROPS.rooms)};
      vec4 die = fract( vec4( ( room + 17.0 ).xyx, vDropPatch.x + 3.0 * vDropPatch.y ) * vec4( 0.1031, 0.1030, 0.0973, 1.0 ) + vDropPatch.y );
      die += dot( die, die.wzxy + 33.33 );
      die = fract( ( die.xxyz + die.yzzw ) * die.zywx );
      float drops = 0.0;
      if ( die.w > ${f(LOOSE_DROPS.misses)} + ${f(1 - LOOSE_DROPS.misses)} * smoothstep( ${f(LOOSE_DROPS.inside[0])}, ${f(LOOSE_DROPS.inside[1])}, length( middle ) ) ) {
        float radius = mix( ${f(LOOSE_DROPS.radius[0])}, ${f(LOOSE_DROPS.radius[1])}, die.x * die.x * die.x );
        float soft = min( 0.3, 5.0 * vDropPatch.w );
        vec2 delta = fract( at + vec2( shift, 0.0 ) ) - 0.5 - 2.0 * ( die.yz - 0.5 ) * max( 0.1, 0.5 - radius - 0.5 * soft );
        drops = ( 1.0 - smoothstep( 0.3 * radius, radius + soft, length( delta ) ) ) * mix( ${f(LOOSE_DROPS.faint)}, 1.0, fract( 37.0 * die.w ) );
      }
      float core = 0.36 * mix( 1.0, ${f(LOOSE_DROPS.haze)}, smoothstep( ${f(LOOSE_DROPS.tells[0])}, ${f(LOOSE_DROPS.tells[1])}, 1.0 / vDropPatch.w ) ) * ( 1.0 - smoothstep( 0.0, 0.62, r ) );
      disc = mix( disc, mix( core, 1.0, drops ) * ( 1.0 - smoothstep( 0.8, 1.0, r ) ), vDropPatch.z );
    }
`;

/**
 * The Rich spray's shaders (G8): mist (the wide sprites) drawn larger and
 * lit by forward scattering, so it glows toward the sun; drops lit plainly;
 * both fading out just under the water's surface, so no hard line shows
 * where a sprite meets it. The foam ball (G9) is a ball of churned
 * whitewater, opaque to near its rim, lit by the sun and the sky.
 */
export function richSprayShaders(poolImpact: boolean, canyonDrops = false, clearLens = false, loose = false) {
  const clusters = canyonDrops && !poolImpact;
  const dropPars = clusters ? '\nvarying vec4 vDropPatch;' : '';
  const vertexShader = /* glsl */ `
attribute vec2 look;
attribute float kind;
uniform float pixelsPerMetre;
uniform vec3 spraySunDirection;
uniform vec3 spraySunRadiance;
${waterHeightPars}
${waterTubeCarvePars}
${mistPars}
varying float vOpacity;
varying float vAbove;
varying float vMist;
varying float vKind;
varying vec3 vSprayWorld;
varying vec3 vSprayLight;
varying float vThin;
varying vec3 vSunView;${dropPars}

void main() {
  vec4 view = modelViewMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * view;
  vMist = abs( kind - 1.0 ) < 0.5 || abs( kind - 4.0 ) < 0.5 ? 1.0 : 0.0;
  vKind = kind;
  gl_PointSize = max( 1.0, look.x * mix( 1.0, 1.6, vMist ) * pixelsPerMetre / max( 0.1, -view.z ) );
  vOpacity = look.y;${clusters ? /* glsl */ `
  // Kind 0 represents a cluster. Its width is stable throughout its flight,
  // unlike the packed particle index or its position in the moving spray.
  float resolved = kind < 0.5 ? smoothstep( 2.0, 9.0, gl_PointSize ) : 0.0;
  // Vary the angle between clusters and cap their angular width close to the camera.
  float angle = 172.0 * look.x;
${clearLens ? /* glsl */ `  // No snowflake before the lens (CLEAR_LENS).
  if ( kind < 0.5 ) {
    vOpacity *= 1.0 - smoothstep( ${CLEAR_LENS.from}, ${CLEAR_LENS.gone}, look.x / max( 0.1, -view.z ) );
    if ( vOpacity <= 0.0 ) gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
  }
` : ''}  gl_PointSize = mix( gl_PointSize, min( gl_PointSize * 1.22, max( 9.0, 0.06 * pixelsPerMetre ) ), resolved );
  vDropPatch = vec4( cos( angle ), sin( angle ), resolved, 1.0 / gl_PointSize );` : ''}
  vec3 world = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
  vSprayWorld = world;
  vAbove = world.y - waterCarve( world.xz, waterHeightAt( world.xz ) );
  // One vertex is one sprite: its view direction and lighting are constant across all its fragments.
  float phase = vMist > 0.5
    ? 12.566370614 * henyeyGreenstein( dot( normalize( world - cameraPosition ), spraySunDirection ), MIST_G ) * 0.25
    : 1.0;
  vSprayLight = 0.35 + spraySunRadiance * phase * 0.5;
${poolImpact ? /* glsl */ `    // Repeated splashes overlap at the sheet's foot. Keep the sky fill and
    // reserve the strongest warm forward scatter for the mist.
    if (vMist < 0.5) {
      // The plunging sheet already supplies continuous whitewater. Keep
      // airborne drops small and soften the churn at their feet.
      bool foam = abs(kind - 2.0) < 0.5;
      gl_PointSize = min(gl_PointSize * (foam ? 0.74 : 0.60), foam ? 44.0 : 5.0);
      vOpacity *= foam ? 0.74 : 0.85;
      vSprayLight = vec3(0.65, 0.71, 0.75) + 0.16 * spraySunRadiance;
    }
` : ''}  vThin = vMist > 0.5 ? min( 1.0, max( vSprayLight.r, max( vSprayLight.g, vSprayLight.b ) ) ) : 1.0;
  vSunView = normalize( ( viewMatrix * vec4( spraySunDirection, 0.0 ) ).xyz );
}
`;

  const fragmentShader = /* glsl */ `
uniform vec3 sprayColor;
uniform vec3 spraySunRadiance;
uniform sampler2D waterChurnMap;
const float CHURN_TILE = ${CHURN_TILE.toFixed(3)};
varying float vOpacity;
varying float vAbove;
varying float vMist;
varying float vKind;
varying vec3 vSprayWorld;
varying vec3 vSprayLight;
varying float vThin;
varying vec3 vSunView;${dropPars}

void main() {
  float r = length( gl_PointCoord - 0.5 ) * 2.0;
  if ( r > 1.0 ) discard;
  if ( abs( vKind - 2.0 ) < 0.5 ) {
    // A foam ball: churn over a sphere, lit by the sky all round and the sun on its lit side.
    vec2 q = ( gl_PointCoord - 0.5 ) * 2.0;
    vec3 ballNormal = normalize( vec3( q.x, -q.y, sqrt( max( 0.0, 1.0 - r * r ) ) ) );
    vec2 churn = texture( waterChurnMap, ( gl_PointCoord * 0.6 + vSprayWorld.xz + vec2( vSprayWorld.y ) ) / CHURN_TILE ).rg;
    vec3 ballLight = 0.45 + spraySunRadiance * 0.6 * max( 0.0, dot( ballNormal, vSunView ) );
${poolImpact ? /* glsl */ `      // An unbroken stream of overlapping spray at the landing. Small-scale
      // churn tears its silhouette and the lowest fragments dissolve in water.
      vec2 uv = (vSprayWorld.xz + vec2(vSprayWorld.y) + 1.15 * gl_PointCoord) / CHURN_TILE;
      vec2 grit = texture(waterChurnMap, 4.7 * uv).rg;
      float edge = smoothstep(0.06, 0.85, 1.0 - r + 0.57 * (grit.x - 0.5));
      float coverage = edge * smoothstep(0.01, 0.56, 0.37 * churn.y + 0.63 * grit.y);
      ballLight = vec3(0.64, 0.77, 0.81) + 0.11 * spraySunRadiance * (0.25 + 0.75 * grit.x);
      gl_FragColor = vec4(sprayColor * ballLight, 0.79 * vOpacity * coverage * smoothstep(-0.2, 0.14, vAbove));` : /* glsl */ `    gl_FragColor = vec4( sprayColor * ballLight * ( 0.8 + 0.2 * churn.y ), vOpacity * ( 1.0 - smoothstep( 0.55, 1.0, r ) ) * mix( 0.55, 1.0, churn.x ) * smoothstep( -0.3, 0.1, vAbove ) );`}
  } else {
    // Dim mist thins out rather than greying: its dimness goes into its opacity.
    // Mist is a softer disc than a drop cluster.
    float disc = vMist > 0.5 ? ( 1.0 - r ) * ( 1.0 - r ) : 1.0 - r * r;
${poolImpact ? /* glsl */ `      if (vMist < 0.5) {
        // Break up overlapping circular sprites with the foam ball's churn map.
        vec2 uv = (vSprayWorld.xz + vec2(vSprayWorld.y) + 0.42 * gl_PointCoord) / CHURN_TILE;
        vec2 foam = texture(waterChurnMap, uv).rg;
        disc *= (1.0 - smoothstep(0.15, 1.0, r)) * mix(0.12, 0.78, foam.x);
        disc *= mix(0.65, 1.0, foam.y);
      }
` : ''}${clusters && loose ? looseDrops : clusters ? /* glsl */ `    if ( vDropPatch.z > 0.0 ) {
      // Jitter tiny beads within each cluster. Sample one seed per cell,
      // fixed in the spray as it moves. Fade to a soft core at distance.
      mat2 turn = mat2( vDropPatch.xy, -vDropPatch.y, vDropPatch.x );
      vec2 cell = turn * ( gl_PointCoord - 0.5 ) * vec2( 5.0, 4.0 ) + 0.5;
      vec2 uv = vDropPatch.xy + floor( cell ) * vec2( 0.371, 0.263 );
      vec4 seed = textureLod( waterChurnMap, uv, 0.0 );
      vec2 delta = fract( cell ) - 0.5 - 0.56 * ( seed.ba - 0.5 );
      float radius = 0.07 + 0.15 * seed.y;
      float soft = min( 0.24, 2.5 * vDropPatch.w );
      float drops = 1.0 - smoothstep( radius - soft, radius + soft, length( delta ) );
      float core = 0.36 * ( 1.0 - smoothstep( 0.0, 0.62, r ) );
      float opacity = mix( core, 1.0, drops ) * ( 1.0 - smoothstep( 0.42, 1.0, r ) );
      disc = mix( disc, opacity, vDropPatch.z );
    }
` : ''}    gl_FragColor = vec4( sprayColor * vSprayLight / vThin, vOpacity * disc * vThin * smoothstep( -0.1, 0.35, vAbove ) );
  }
  // Lit by a coloured sun the spray can pass 1: tone-map it like the rest of the scene rather than clip it.
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

  return { vertexShader, fragmentShader };
}

export const { vertexShader: richSprayVertex, fragmentShader: richSprayFragment } = richSprayShaders(false);
