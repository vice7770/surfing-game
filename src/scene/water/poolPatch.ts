import { BufferAttribute, DynamicDrawUsage, ShaderChunk } from 'three';
import type { PoolWave } from '../../wave/pool/PoolWave';
import { gradedAxis } from '../gridGeometry';
import { createPatchGeometry, type PatchRect } from './richPatch';

// The original 1 m texture can miss the crest of a 1.5 m face by over 20 cm.
// Keep the close-up spacing around the rider, then grade out to a quarter
// metre so a passing train stays resolved well beyond the old 32 m patch.
export const POOL_PATCH_SIZE = 64;
const MID = POOL_PATCH_SIZE / 2;
const SPACING = 0.125;
const OUTER = 0.25;
const axis = gradedAxis(0, POOL_PATCH_SIZE, MID - 10, MID + 10, SPACING, OUTER);
const SIDE = axis.length;
const PAD = SIDE + 2;
const offsets = new Float32Array([-OUTER, ...axis, POOL_PATCH_SIZE + OUTER]);
const invSpan = Float32Array.from(axis, (_, i) => 1 / (offsets[i + 2] - offsets[i]));
const stepChange = Float32Array.from(axis, (_, i) => offsets[i + 2] - 2 * offsets[i + 1] + offsets[i]);

/** Heights and slopes of the analytic wave, on the same triangles as the Rich water. */
export class PoolPatch {
  readonly geometry = createPatchGeometry(SIDE - 1, 1);
  private readonly positions = this.geometry.getAttribute('position') as BufferAttribute;
  private readonly normals = new BufferAttribute(new Float32Array(this.positions.count * 3), 3);
  // One extra node each side, for centred differences. Interleaved as the worker's render grid.
  private readonly samples = new Float32Array(2 * PAD * PAD);
  private lastTime = NaN;
  rect?: PatchRect;

  constructor(readonly wave: PoolWave) {
    // Remap the regular lattice, including the duplicate vertices of the skirt.
    const half = (SIDE - 1) / 2;
    for (let v = 0; v < this.positions.count; v++) {
      this.positions.setX(v, axis[this.positions.getX(v) + half] - MID);
      this.positions.setZ(v, axis[this.positions.getZ(v) + half] - MID);
    }
    // The edge band also uses this shader, with onPatch=1 to bypass the coarse discard.
    (this.geometry.getAttribute('onPatch') as BufferAttribute).array.fill(2);
    this.positions.setUsage(DynamicDrawUsage);
    this.normals.setUsage(DynamicDrawUsage);
    this.geometry.setAttribute('normal', this.normals);
  }

  update(time: number, rect: PatchRect): void {
    if (time === this.lastTime && rect.x0 === this.rect?.x0 && rect.z0 === this.rect.z0) return;
    this.lastTime = time;
    this.rect = rect;
    const h = this.samples;
    const grid = { xMin: rect.x0, zMin: rect.z0, nx: PAD, nz: PAD, spacing: SPACING };
    // This is the page's copy of the wave, sampled at the clock of the displayed snapshot.
    this.wave.time = time;
    this.wave.writeSurface(h, grid, offsets);
    const row = 2 * PAD;
    for (let j = 0; j < SIDE; j++) {
      for (let i = 0; i < SIDE; i++) {
        const k = (j + 1) * row + 2 * (i + 1);
        const v = j * SIDE + i;
        // A chord under a convex crest can leave daylight between the water and the lip.
        // Bound the chord error from the local second difference. The trough
        // and linear sections are unchanged. The normal follows the unpadded profile.
        const sx = (h[k + 2] - h[k - 2]) * invSpan[i];
        const sz = (h[k + row] - h[k - row]) * invSpan[j];
        // Remove the contribution of a straight slope across unequal steps.
        const dz = 2 * h[k] - h[k - row] - h[k + row] + sz * stepChange[j];
        const dx = 2 * h[k] - h[k - 2] - h[k + 2] + sx * stepChange[i];
        const crown = Math.min(0.016, Math.max(0, 0.37 * dz + 0.24 * dx));
        this.positions.setY(v, h[k] + crown);
        this.normals.setXYZ(v, -sx, 1, -sz);
      }
    }
    // The skirt stays on the coarse surface, as does the outer half metre of the patch.
    this.positions.needsUpdate = true;
    this.normals.needsUpdate = true;
  }
}

/** Blend to the original surface by the patch skirt, and where the analytic grid ends at the beach. */
export const poolPatchSample = /* glsl */ `
if ( onPatch > 1.5 ) {
  float edge = ${(POOL_PATCH_SIZE / 2).toFixed(1)} - max( abs( position.x ), abs( position.z ) );
  float detail = smoothstep( 0.5, 2.5, edge ) * smoothstep( 25.25, 27.25, -waterXZ.y );
  waterCubicSample = mix( waterCubicSample, vec3( position.y, -normal.xz ), detail );
}
`;

// The current reverses at the toe of the steep face. Stretching a second
// foam tile by the local speed packs many cells into a single pixel there.
// Use three scales of tumbling foam carried shoreward, perturbed by the
// existing mip-filtered ripples. Keep the simulation's air and foam envelope.
const poolFoam = /* glsl */ `
  float waterLace = vWaterFoam;
  vec2 waterChurn = vec2( 0.0, 0.5 );
  if ( vWaterFoam > 0.001 || vWaterAir > 0.001 || vPoolWake > 0.001 ) {
    // Carry larger rolling cells down the bore, folding in the vertical
    // distance on the steep wall so they don't stretch into vertical bars.
    vec2 poolDrift = vec2( vWaterWorld.x, vWaterWorld.z - 0.62 * vWaterWorld.y ) - vec2( -0.22, 2.0 ) * waterTime;
    vec2 poolSwirl = texture( waterRippleMap, poolDrift * 0.16 ).xy;
    vec2 poolFold = texture( waterRippleMap, 0.54 * poolDrift + 0.12 * poolSwirl ).xy;
    vec2 poolUV = poolDrift + 0.57 * poolSwirl + 0.20 * poolFold;
    vec2 billow = waterChurnTap( 0.92 * poolUV + 0.12 * poolFold );
    vec2 bubbles = waterChurnTap( 4.2 * poolUV + vec2( 0.16, 0.68 ) * waterTime + 0.3 * poolFold );
    vec2 grain = waterChurnTap( 17.0 * poolUV );
    waterChurn = 0.49 * billow + 0.33 * bubbles + 0.18 * grain;
    float froth = vWaterFoam + 1.30 * ( waterChurn.y - 0.43 ) + 1.20 * poolFold.x;
    waterLace = mix( vWaterFoam, smoothstep( 0.09, 0.42, vWaterFoam ) * smoothstep( 0.19, 0.85, froth ), waterFoamPattern );
    float poolFroth = smoothstep( 0.04, 0.86, vPoolWake * ( 0.94 + 1.45 * poolFold.x + 0.46 * bubbles.y ) );
    waterLace = max( waterLace, poolFroth * ( 0.20 + 0.48 * grain.y ) );
  }`;

// A moving translucent receiver scatters light under the rider. Limit the
// contrast of the projected silhouette, especially in the aerated bore.
// Keep contact shadows on the board, the rider and the bed unchanged.
const poolLights = ShaderChunk.lights_fragment_begin
  .replace('directionalLightShadow.shadowIntensity',
    'directionalLightShadow.shadowIntensity * mix( 0.34, 0.075, smoothstep( 0.0, 0.07, vWaterAir ) )')
  .replace('directionalLightShadow.shadowRadius', 'directionalLightShadow.shadowRadius * 2.5');

// Turn the same pair of ripple layers along the crest. Project the tilt
// into the sloping face and pass its variance on to the glitter and gloss.
const poolRipples = /* glsl */ `
  vec2 g = waterRippleSlopeAt( vec2( vWaterWorld.z, -vWaterWorld.x ), vec2( vWaterFlow.y, -vWaterFlow.x ) );
  vec2 s = vec2( -g.y, g.x );
  // Small cross ripples remain on the surface in a windless pool. The
  // second pair of moments folds the subpixel detail into the roughness.
  vec4 poolCapillary = texture( waterRippleMap, vWaterWorld.xz * vec2( 0.84, 1.38 )
    + vec2( 0.055, -0.29 ) * waterTime + 0.08 * vWaterWorld.y );
  float smallGain = 0.16 * ( 1.0 - smoothstep( 0.01, 0.26, vWaterFoam ) );
  s += smallGain * poolCapillary.xy;
  vec2 microVariance = max( vec2( 0.0 ), poolCapillary.zw - poolCapillary.xy * poolCapillary.xy ) * smallGain * smallGain;
  waterRippleCov.xy += microVariance.yx;
  waterRippleVariance += microVariance.x + microVariance.y;
  float steep = length( waterSurfaceSlope );
  // A clean wall carries fine capillary ripples. Stretch them up the
  // slope without multiplying the sky reflection into large white patches.
  float face = smoothstep( 0.10, 0.66, -waterSurfaceSlope.y ) * ( 1.0 - smoothstep( 0.04, 0.28, vWaterFoam ) );
  float gain = mix( 1.08, 1.34, face );
  waterSlope = mix( waterSlope, waterSurfaceSlope, 0.55 * face );
  vec2 d = steep > 1e-4 ? waterSurfaceSlope / steep : vec2( 0.0, 1.0 );
  vec2 e = vec2( -d.y, d.x );
  float along = 1.0 + steep * steep;
  s -= 0.35 * face * d * dot( s, d );
  waterSlope += gain * ( d * dot( s, d ) * along + e * dot( s, e ) * sqrt( along ) );
  vec2 c = waterRippleCov.yx;
  float base = GLITTER_FLOOR + waterGlitterUnresolved.x;
  float acrossGain = gain * ( 1.0 - 0.35 * face );
  float cd = acrossGain * acrossGain * dot( d * d, c ) * along * along + base * ( along * along - 1.0 );
  float ce = gain * gain * dot( e * e, c ) * along + base * ( along - 1.0 );
  waterRippleCov = vec3( d * d * cd + e * e * ce, 0.0 );
  waterRippleVariance *= 0.5 * ( acrossGain * acrossGain * along * along + gain * gain * along );
`;

/**
 * Rich Peeling tube only, after the optional water looks have run. `live`: under the live foam's pieces, whose lace
 * (`foamLace.ts`) is the foam here, with its own light; what the pool painted in their place is left out. `run`: the new tube's foam
 * is laid along its steep front, not seen from above through it: there it was drawn out.
 */
export function withPoolWater(fragment: string, live = false, run = false): string {
  if (live) return withPoolFace(run ? withTubePile(withLiveWake(fragment)) : withLiveWake(fragment));
  return withPoolFace(fragment)
    .replace(/float waterLace = [^;]*;\s*vec2 waterChurn = waterChurnAt\( vWaterWorld.xz, vWaterFlow \);/, poolFoam)
    .replace('float waterCrease = mix( 1.0, 0.88 + 0.12 * waterChurn.y, waterFresh );',
      'float waterCrease = mix( 1.0, 0.76 + 0.54 * waterChurn.y, waterCover );')
    // The falling lip sees the full sky. Carry some of the same scattered
    // daylight into the dense splash, even on a face turned away from the
    // sun.
    .replace('roughnessFactor = mix( roughnessFactor, 0.7, waterCover );', `$&
      // Diffuse sky light through the wall. The thin shoulder catches more
      // light than the trough and the overhanging sheet screens the sky.
      float poolWall = smoothstep( 0.045, 0.72, -waterSurfaceSlope.y ) * ( 1.0 - waterCover );
      float poolHeight = smoothstep( -0.46, 1.38, vWaterWorld.y );
      float poolScreen = vTubeShade.w * smoothstep( 0.0, 0.50, vTubeShade.y );
      // Scatter the surface glint where the rising wall meets the trough.
      float toe = smoothstep( 0.025, 0.28, -waterSurfaceSlope.y ) * ( 1.0 - smoothstep( 0.30, 0.85, -waterSurfaceSlope.y ) );
      roughnessFactor = max( roughnessFactor, 0.255 * toe );
      vec3 poolBeam = exp( -waterDiffuseAttenuation * mix( 8.0, 3.8, poolHeight ) );
      vec3 poolSun = max( 0.0, waterSunDirection.y ) * waterSunRadiance * RECIPROCAL_PI;
      totalEmissiveRadiance += poolWall * ( 0.068 + 0.19 * poolHeight ) * ( 1.0 - 0.46 * poolScreen ) * poolBeam * poolSun;
      // Fine entrained bubbles backscatter into the shade of the curl.
      float railAir = vPoolWake * clamp( 0.76 + 0.65 * waterChurn.y, 0.0, 1.0 );
      // A plunging crest lights its front even where the normal faces away
      // from the sun. Follow the air actually entrained at the landing.
      float impactAir = smoothstep( 0.015, 0.13, vWaterAir ) * smoothstep( 0.06, 0.44, vWaterFoam );
      float poolScatter = max( 0.80 * smoothstep( 0.12, 0.88, vWaterFoam ) * waterCover,
        impactAir * ( 0.16 + 0.60 * waterCover ) );
      if ( poolScatter > 0.0 || railAir > 0.0 ) {
        vec3 poolDaylight = getAmbientLightIrradiance( ambientLightColor );
        #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
          poolDaylight += getIBLIrradiance( viewMatrix[ 1 ].xyz );
        #endif
        poolDaylight += waterSunRadiance * max( 0.0, waterSunDirection.y );
        totalEmissiveRadiance += railAir * ( 0.34 + 1.12 * waterCover ) * waterFoamColor * poolDaylight * RECIPROCAL_PI;
        diffuseColor.rgb *= 1.0 - poolScatter;
        totalEmissiveRadiance += poolScatter * waterFoamColor * waterCrease * poolDaylight * RECIPROCAL_PI;
      }
    `);
}

/** The board's own wake as foam of the live kind: the lace and its grain take the more of the two. */
function withLiveWake(fragment: string): string {
  const swaps = [
    ['foamLaceCover( vWaterWorld.xz, vWaterFlow, vWaterFoam, vWaterAir, froth )', 'foamLaceCover( vWaterWorld.xz, vWaterFlow, max( vWaterFoam, 0.7 * vPoolWake ), max( vWaterAir, vPoolWake ), froth )'],
    ['canyonFroth( vWaterWorld.xz, vWaterFlow, max( vWaterFoam, waterCover ) )', 'canyonFroth( vWaterWorld.xz, vWaterFlow, max( vPoolWake, max( vWaterFoam, waterCover ) ) )'],
  ];
  for (const [from, to] of swaps) {
    if (fragment.split(from).length !== 2) throw new Error(`The pool's live foam needs once: ${from}`);
    fragment = fragment.replace(from, () => to);
  }
  return fragment;
}

/**
 * The white of the new tube's pile: its picture is laid along the steep front, not straight down through it, and its fresh foam keeps only
 * `PILE_PAINT` of the lumps and hollows the lace paints on it. Here the water itself stands in lumps (`tubeLumps.ts`) and the light falls on those;
 * painted ones on top were dark blue streaks over the whole young front.
 */
const PILE_PAINT = 0.3;
/** With air under it the foam is closed from this share of it on, and is none below the first: the lace's net began half a metre behind the pile's toe, in blue holes (P). */
const PILE_EDGE = 'smoothstep( 0.3, 0.72, vWaterFoam )';
/**
 * The pile's foam goes with the pile and the water's round it with the water (`tubeFlow`): across the one triangle of the mesh between the two the
 * whole net is squeezed, and drew a row of blue points. There the white is even. Nowhere else does the flow change by so many m/s in a metre (P).
 */
const FLOW_STEP = `
  vec2 flowStep = fwidth( vWaterFlow );
  float squeezed = smoothstep( 5.0, 12.0, length( flowStep ) / max( 1e-3, length( fwidth( vWaterWorld.xz ) ) ) ) * smoothstep( 0.3, 0.55, vWaterAir );
  laced = mix( laced, vec3( max( laced.x, ${PILE_EDGE} ), 1.0, 1.0 ), squeezed );
  waterCrease = mix( waterCrease, 1.0, squeezed );`;
function withTubePile(fragment: string): string {
  const laced = /vec3 laced = foamLaceCover\([^;]*;/;
  if (!laced.test(fragment)) throw new Error('The new tube\'s white needs the live foam\'s lace');
  const foam = 'foamLaceCover( vWaterWorld.xz, vWaterFlow, max( vWaterFoam,';
  if (fragment.split(foam).length !== 2) throw new Error('The new tube\'s white needs the lace\'s share once');
  return fragment.replace(foam, `foamLaceCover( vWaterWorld.xz, vWaterFlow, max( mix( vWaterFoam, ${PILE_EDGE}, smoothstep( 0.3, 0.55, vWaterAir ) ),`).replace(/(foamLaceCover|canyonFroth)\( vWaterWorld\.xz, vWaterFlow/g, '$1( vec2( vWaterWorld.x, vWaterWorld.z - 0.6 * vWaterWorld.y ), vWaterFlow')
    .replace(laced, (line) => `${line}\n  laced.z = mix( laced.z, 1.0, ${(1 - PILE_PAINT).toFixed(2)} * foamLaceFresh );\n  waterCrease = mix( waterCrease, 1.0, ${(1 - PILE_PAINT).toFixed(2)} * foamLaceFresh );${FLOW_STEP}`);
}

/** The pool's own water, whatever foam lies on it: its bed's light, the shadows on it and the ripples of its wall. */
function withPoolFace(fragment: string): string {
  return fragment
    // The projected bed caustic uses metre-spaced water. A steep face
    // compresses it to a bright line at the toe. Let the moving water
    // scatter that focus while retaining caustics on the level pool.
    .replace('causticLightAt( waterBedXZ )', `mix( 1.0, causticLightAt( waterBedXZ ),
      1.0 - 0.94 * smoothstep( 0.04, 0.30, max( -vWaterWorld.y, -waterSurfaceSlope.y ) ) )`)
    .replace('#include <lights_fragment_begin>', poolLights)
    .replace('waterSlope += waterRippleSlopeAt( vWaterWorld.xz, vWaterFlow );', poolRipples);
}
