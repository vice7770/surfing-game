import { keepCompiledUniforms } from '../water/keptUniforms';
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, MeshPhysicalMaterial } from 'three';
import { LANDMARK, PROFILE_POINTS } from '../../wave/barrel/ProfileLibrary';
import { sheetExitNormals } from '../../wave/barrel/lipSheet';
import { LOFT, LOFT_SAMPLES, THROAT, type LoftResult } from '../../wave/barrel/sweptLoft';
import type { WaterLook } from '../water/waterLook';
import { RICH_FAR_FOAM, RICH_REFLECTION, richFarNormal, richFragmentPars, richReflectionPars } from '../water/richWaterGlsl';
import { waterRipplePars } from '../water/rippleTexture';
import { CLASSIC_ROUGHNESS, RICH_BASE_ROUGHNESS, waterSpecularPars } from '../water/specular';
import { waterChopMomentPars, waterChopNormal } from '../waterChop';
import { RICH_SHEET_GLITTER, glitterProgramKey, onGlitterChange, richGlitterLights, waterGlitterPars } from '../water/glitter';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { CLASSIC_FOAM, CREST_SCATTER, WATER_ABSORPTION, WATER_IOR, waterBodyFragment } from '../waterOptics';
import { waterFragmentPars, waterVertexPars } from '../WaterSurface';
import { SWEPT_BARREL_DISCARD, waterBarrelMaskPars } from './barrelMaskGlsl';
import { lipFoamAt, lipSprayAt, whiteAge } from './brokenCrest';
import {
  LIP_AGE_MAX, LIP_FRAY_PARS, LIP_FRAY_VOLUME, LIP_LOOK_FRAY, LIP_SPRAY_STEPS, LIP_SPRAY_VERTEX, LIP_SPRAY_VERTEX_PARS,
  curlWhiteFoam,
} from './lipLook';
import { configureBarrelCoverage } from './barrelFallback';
import { withNormalGuard, withWallRipple } from '../water/tubeLook';
import { lookSwitchKey, lookSwitchState, lookTuneUniforms, onLookSwitchChange } from '../water/lookSwitches';
import { withCausticSun } from '../CausticMap';
import { SWEPT_SKY_GLOW, withGains } from '../water/waterGlow';
import { withBarrelFaceStreaks } from '../water/faceStreaks';
import { TUBE_SHADE_LIGHT, withTubeShade } from '../water/tubeShade';
import { onRippleKeepChange, rippleKeepProgramKey, withRippleKeep } from '../water/rippleKeep';

/** The most vertices, and triangle indices, a loft fills (its budget and one slice more). */
const VERTICES = LOFT.budget + LOFT_SAMPLES;
const INDICES = 6 * (LOFT_SAMPLES - 1) * Math.ceil(VERTICES / LOFT_SAMPLES);

/**
 * A dev view of the curl (`?barrelView=`, dev tools only), flat-coloured in place of its shading:
 * - `phase`: each slice by its phase, blue before its face goes vertical, green open, red after touchdown (the tube
 *   review; tube-colour-fix.md, "Not solved by this");
 * - `front`: each slice by its front, a hue per front;
 * - `sheet`: the lip's thickness where it is shaded as a sheet, white thin to blue 1 m thick, grey elsewhere;
 * - `region`: unshaded, the lip red (a sheet), the tube's back wall blue (throat to toe on an open slice), the
 *   shoulder's face yellow (crest to toe before the face goes vertical), the rest green: the water sheet's luminance
 *   check reads its pixels.
 * All but `region` are dimmed where the vertex rests on the water.
 */
export type SweptBarrelView = 'phase' | 'front' | 'sheet' | 'region';
export const SWEPT_BARREL_VIEWS: readonly SweptBarrelView[] = ['phase', 'front', 'sheet', 'region'];
const PHASE_COLOURS: readonly (readonly [number, number, number])[] = [[0.15, 0.4, 1], [0.1, 0.85, 0.2], [1, 0.15, 0.1]];
/** The share of a view's colour a vertex resting on the water keeps; a lifted one keeps it all. */
const RESTING_SHARE = 0.3;
/** The region view's sheet and back wall: a vertex this far a sheet, or lifted, belongs to it. */
const REGION_SHARE = 0.5;

/** A front's hue in the front view: golden-angle steps, so neighbouring IDs differ. */
function frontColour(front: number, out: Float32Array, o: number): void {
  const hue = (((front * 0.618034) % 1) + 1) % 1;
  for (let c = 0; c < 3; c += 1) {
    const k = (hue * 6 + [5, 3, 1][c]) % 6;
    out[o + c] = 1 - Math.max(0, Math.min(k, 4 - k, 1)) * 0.85;
  }
}

/** Each vertex's colour in a dev view, into `out` (3 floats a vertex). */
export function sweptViewColours(view: SweptBarrelView, loft: LoftResult, out: Float32Array): void {
  const vertices = Math.min(loft.vertexCount, out.length / 3);
  for (let v = 0; v < vertices; v += 1) {
    const slice = Math.floor(v / LOFT_SAMPLES);
    const o = 3 * v;
    if (view === 'region') {
      const point = (v % LOFT_SAMPLES) - LOFT.extensionSamples;
      const lip = loft.sheetWeight[v] >= REGION_SHARE;
      const standing = loft.lift[v] >= REGION_SHARE;
      // The back wall a lip covers: throat to toe of an open slice whose underside has formed (the throat's weight, its
      // lift in it). Before the underside forms there is no cavity: the face below a throwing crest is the rest.
      const wall = !lip && loft.slicePhase[slice] === 1 && loft.throat[4 * v + 3] >= REGION_SHARE && point >= LANDMARK.throat && point <= LANDMARK.toe;
      const face = loft.slicePhase[slice] === 0 && standing && point >= LANDMARK.crest && point <= LANDMARK.toe;
      out[o] = lip || face ? 1 : 0;
      out[o + 1] = lip || wall ? 0 : 1;
      out[o + 2] = wall ? 1 : 0;
      continue;
    }
    if (view === 'phase') {
      const colour = PHASE_COLOURS[Math.min(2, loft.slicePhase[slice])];
      out[o] = colour[0];
      out[o + 1] = colour[1];
      out[o + 2] = colour[2];
    } else if (view === 'front') {
      frontColour(loft.sliceFront[slice], out, o);
    } else {
      // The sheet: white where thin, to blue at 1 m, by its weight; grey where the vertex is no sheet.
      const w = loft.sheetWeight[v];
      const t = Math.min(1, loft.sheet[v]);
      out[o] = 0.5 * (1 - w) + w * (1 - t);
      out[o + 1] = 0.5 * (1 - w) + w * (1 - 0.6 * t);
      out[o + 2] = 0.5 * (1 - w) + w;
    }
    const share = RESTING_SHARE + (1 - RESTING_SHARE) * loft.lift[v];
    out[o] *= share;
    out[o + 1] *= share;
    out[o + 2] *= share;
  }
}

const sweptViewVertexPars = /* glsl */ `attribute vec3 sweptView;
varying vec3 vSweptView;`;
const sweptViewFragmentPars = /* glsl */ `varying vec3 vSweptView;`;
/** The view's flat colour, shaded a little by how squarely the surface faces the camera so its shape still reads. */
const SWEPT_VIEW_OUTPUT = /* glsl */ `#include <opaque_fragment>
gl_FragColor = vec4( vSweptView * ( 0.45 + 0.55 * abs( normalize( normal ).z ) ), 1.0 );`;
/** The region view's colour as it is, unshaded, so its pixels read back as their region. */
const SWEPT_REGION_OUTPUT = /* glsl */ `#include <opaque_fragment>
gl_FragColor = vec4( vSweptView, 1.0 );`;

/** `sweptLift`'s whole part: the lift in these steps (its fraction is the lifted water's own foam, below 1). */
export const SWEPT_LIFT_STEPS = 1023;
/** The most foam `sweptLift`'s fraction holds: under 1 by more than a float's step at its largest whole part. */
const LIP_FOAM_MAX = 0.998;

/**
 * The length the back wall's unit normal carries (`sweptWallNormal`; WebGL2's attribute budget is full): 1 plus the wall
 * point's view of the sky through the tube's opening F_w (0–1), plus twice its view of the lip F_l in 255ths. The vertex
 * shader decodes both and normalizes the normal.
 */
export function packWallViews(sky: number, lip: number): number {
  return 1 + Math.min(1, Math.max(0, sky)) + 2 * Math.round(255 * Math.min(1, Math.max(0, lip)));
}

/** `sweptLift` for a vertex lifted `lift` (0–1) whose lifted water carries `foam` (0–1). */
export function packSweptLift(lift: number, foam: number): number {
  return Math.round(Math.min(1, Math.max(0, lift)) * SWEPT_LIFT_STEPS) + Math.min(LIP_FOAM_MAX, Math.max(0, foam));
}

/**
 * `sweptSpray` for a vertex whose torn water is `spray` (0–1, `lipSprayAt`) and whose landing white is `age` as bright
 * as its first instant (0–1, `whiteAge`): the share in `LIP_SPRAY_STEPS` steps as the whole part, the age as the
 * fraction (`LIP_AGE_MAX`), as `packSweptLift` packs two values into one attribute.
 */
export function packSweptSpray(spray: number, age: number): number {
  return Math.round(Math.min(1, Math.max(0, spray)) * LIP_SPRAY_STEPS) + LIP_AGE_MAX * Math.min(1, Math.max(0, age));
}

/** The barrel's foam composition: the water's lace only where the curl rests on the water (`vSweptLace`), a tint elsewhere. */
function sweptFoam(foam: string): string {
  const pattern = 'waterFoamPattern );';
  if (!foam.includes(pattern)) throw new Error('The barrel foam composition has no lace pattern to weigh');
  return foam.replace(pattern, 'waterFoamPattern * vSweptLace );');
}

// The loft's vertices are world positions and normals: the water's depth, foam and current are read where each lies.
// The curl takes the water's foam only as far as it lies on the water: the solver breaks where the tube is, so its
// roller's whitewater there is the tube's water, not foam on it; the tube's own foam comes with the crash curve (PR 5).
// `sweptLift` packs two values (WebGL2's guaranteed 16 attributes: a 14th would leave the dev view one): its whole part,
// the lift in thousandths (`SWEPT_LIFT_STEPS`), and its fraction, the foam the lifted water itself carries (T3,
// `lipFoamAt`: a broken crest's foam carried onto its lip, thinned and capped until touchdown, then the landing's white).
// The water's own foam weighs only where the vertex rests on it, and the lace only there (`sweptLipLace`); lifted water
// takes its own foam as a plain tint. With `?lipFoam=old` the fraction is 0, the lift is less the share a slice on a
// crest already white keeps (`brokenCrest.ts`, the owner's option (a)), and the lace lies over it all, as before T3.
// The lip's thickness and its weight as a sheet come from the loft (`sheetAcross`).
const sweptVertexPars = /* glsl */ `attribute float sweptLift;
uniform float sweptLipLace;
varying float vSweptLace;
attribute float sweptMask;
attribute float sweptSheet;
attribute float sweptSheetWeight;
attribute float sweptSheetBack;
attribute vec3 sweptWall;
attribute vec3 sweptWallNormal;
varying float vSweptMask;
varying float vSweptSheet;
varying float vSweptSheetWeight;
varying float vSweptSheetBack;
varying float vSweptWallDepth;
varying vec3 vSweptWallNormal;`;
const sweptBeginNormal = /* glsl */ `vec3 objectNormal = vec3( normal );
vWaterDepth = max( 0.0, position.y - waterBedAt( position.xz ) );
float sweptLiftSteps = floor( sweptLift );
float sweptLifted = sweptLiftSteps / ${SWEPT_LIFT_STEPS.toFixed(1)};
vWaterFoam = ( 1.0 - sweptLifted ) * waterFoamAt( position.xz ) + sweptLifted * ( sweptLift - sweptLiftSteps );
vSweptLace = 1.0 - sweptLipLace * sweptLifted;
vWaterFlow = waterFlowAt( position.xz );
vSweptMask = sweptMask;
vSweptSheet = sweptSheet;
vSweptSheetWeight = sweptSheetWeight;
vSweptSheetBack = sweptSheetBack;
vSweptWallDepth = max( 0.0, sweptWall.y - waterBedAt( sweptWall.xz ) );
vSweptWallNormal = sweptWallNormal / length( sweptWallNormal );`;
const sweptFragmentPars = /* glsl */ `varying float vSweptLace;
varying float vSweptMask;
varying float vSweptSheet;
varying float vSweptSheetWeight;
varying float vSweptSheetBack;
varying float vSweptWallDepth;
varying vec3 vSweptWallNormal;`;
/**
 * The back wall behind the lip, sampled at this far down it from the throat, profile points (the advisor, 2026-10-01: the
 * column body at the throat's or the back wall's depth and normal) [provisional: a third of the way to the toe].
 */
export const WALL_POINT = LANDMARK.throat + 8;


/**
 * Rich's two-interface approximation: enter on the fragment normal, leave on the local opposite sheet normal.
 * Both normals point toward the incident medium for GLSL refract; orient the far normal into the sheet, toward the
 * entry side. The opposite normal comes from the nearest point on the other lip run of the drawn contour.
 * No ray is marched to an exit point; this remains a thin-sheet approximation, including at grazing angles.
 * A ray heading away from that interface, or totally internally reflected there, carries no sky radiance; the sheet
 * uses its modeled wall background instead. This does not trace an internal reflection or an actual wall hit.
 */
export const RICH_SHEET_TRANSMISSION = /* glsl */ `
    vec3 sweptOppositeN = dot( vSweptExitNormal, vSweptExitNormal ) > 0.0 ? normalize( vSweptExitNormal ) : waterN;
    vec3 sweptFarInwardN = dot( waterN, sweptOppositeN ) >= 0.0 ? sweptOppositeN : -sweptOppositeN;
    vec3 sweptInside = refract( -waterV, waterN, ${(1 / WATER_IOR).toFixed(6)} );
    vec3 sweptOutgoing = refract( sweptInside, sweptFarInwardN, ${WATER_IOR.toFixed(6)} );
    sweptSkyTransmission = dot( sweptInside, sweptFarInwardN ) < 0.0 && length( sweptOutgoing ) > 0.0 ? 1.0 : 0.0;
    // Never sample the environment with refract's zero vector on total internal reflection.
    sweptSkyRay = sweptSkyTransmission > 0.0 ? sweptOutgoing : -waterV;`;

/**
 * The lip as a thin sheet lit from behind, in both looks (docs/research/water-physics/tube-colour-fix.md, step 2; the
 * advisor's rulings, 2026-10-01), not a column of water over the reef: the view ray crosses the sheet's thickness,
 * lengthened by its refracted angle (at least 0.2), t. The sheet's own backscatter builds up with that path (two-flux:
 * R∞ (1 − e^{−2ct})) and is lit from the front as the body is, in the albedo; the light behind it comes through
 * attenuated by Beer–Lambert on the water's own absorption and scattering, e^{−ct}, as emitted radiance, with no body
 * gain. Behind it: E_back = F · π L_sky(exit ray) + (1 − F) · E_wall, F the far side's view of the sky through the tube's
 * opening (`sheetAcross`), L_sky the environment's directional radiance, filtered by the material's roughness. Rich refracts through the
 * fragment's normal and the drawn contour's local opposite-sheet normal; it suppresses that radiance if the
 * approximate exit refracts to zero, assigning that background share to the modeled wall. Classic retains the diffuse environment background. Ambient
 * irradiance retains the painted-sky fallback. E_wall is
 * the back wall as drawn: its column body (the body's
 * gain on the reflectance at its depth over the bed) under the sky and sun on its own normal (`WALL_POINT`; the
 * advisor, 2026-10-01) [provisional]. And the sun's crest light where it is behind, over its own path through the
 * sheet, t / |n·L| (at least 0.2). The height field's march is never run on the curl.
 */
function sweptSheetBody(transmission = '', perRay = false): string {
  const ray = transmission ? `\n    vec3 sweptSkyRay = -waterV;\n    float sweptSkyTransmission = 1.0;${transmission}` : '';
  const sky = transmission
    ? 'PI * textureCubeUV( envMap, envMapRotation * sweptSkyRay, roughnessFactor ).rgb * envMapIntensity'
    : 'getIBLIrradiance( -normal )';
  const back = !transmission
    ? 'vec3 sweptBack = vSweptSheetBack * sweptSky + ( 1.0 - vSweptSheetBack ) * sweptWall;'
    : perRay
      ? `${RICH_SHEET_BACK_PER_RAY}
    vec3 sweptBack = sweptSkyShare * sweptSky + ( 1.0 - sweptSkyShare ) * sweptWall;`
      : `float sweptSkyShare = clamp( vSweptSheetBack, 0.0, 1.0 ) * sweptSkyTransmission;
    vec3 sweptBack = sweptSkyShare * sweptSky + ( 1.0 - sweptSkyShare ) * sweptWall;`;
  return /* glsl */ `
    float sweptPath = vSweptSheet / max( 0.2, waterRefractedCosine( waterViewCos ) );
    vec3 sweptReach = exp( -waterAttenuation * sweptPath );
    waterBody = mix( waterBody, waterDeepReflectance * ( 1.0 - sweptReach * sweptReach ), vSweptSheetWeight );${ray}
    vec3 sweptSky = getAmbientLightIrradiance( ambientLightColor );
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      sweptSky += ${sky};
    #endif
    vec3 sweptWallN = normalize( vSweptWallNormal );
    float sweptWallSun = max( 0.0, dot( sweptWallN, waterSunDirection ) );
    ${perRay ? RICH_SHEET_WALL_SHADED : `vec3 sweptWallLight = getAmbientLightIrradiance( ambientLightColor ) + sweptWallSun * waterSunRadiance;
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      sweptWallLight += getIBLIrradiance( ( viewMatrix * vec4( sweptWallN, 0.0 ) ).xyz );
    #endif`}
    vec3 sweptWall = waterBodyGain * waterBodyReflectance( vSweptWallDepth, max( 0.05, dot( sweptWallN, waterV ) ), sweptWallSun ) * sweptWallLight;
    ${back}
    float sweptSunPath = vSweptSheet / max( 0.2, abs( dot( waterN, waterSunDirection ) ) );
    ${perRay ? RICH_SHEET_SUN_GATED : 'float sweptSunBehind = pow( max( 0.0, dot( -waterV, waterSunDirection ) ), 4.0 );'}
    totalEmissiveRadiance += vSweptSheetWeight * ( 1.0 - vWaterFoam ) * ( 1.0 - waterFresnel( waterViewCos ) ) * (
      sweptReach * sweptBack * RECIPROCAL_PI + ${CREST_SCATTER.toFixed(6)} * sweptSunBehind * waterSunRadiance * exp( -waterAttenuation * sweptSunPath ) );`;
}
/**
 * The back wall behind the Rich lip, lit as the drawn back wall is (the pale band's second term; the water-physics
 * advisor's re-ruling, 2026-11-01: its E_wall was the wall body under the full sun and sky, while the drawn wall is
 * shaded by the lip, `RICH_THROAT`): at the slice's wall point (`WALL_POINT`), its sky and ambient light through the
 * opening's view F_w, the lip's F_l through the lip's thickness here (e^{−ct}: the light from above through the lip), and
 * R∞ of the rest; its sun direct where the sun leaves the tube from the wall point, else through the lip on the slant
 * path t / max(0.2, |n_lip·L|). F_w, F_l and whether the sun gets in come from the vertex (`vSweptWallView`). The 2D view
 * factors are exact for an extruded tube; the magnitudes are provisional, as the throat's.
 */
const RICH_SHEET_WALL_SHADED = /* glsl */ `vec3 sweptWallThrough = exp( -waterAttenuation * vSweptSheet );
    vec3 sweptWallOwn = vSweptWallView.x + max( 0.0, 1.0 - vSweptWallView.x - vSweptWallView.y ) * waterDeepReflectance;
    vec3 sweptWallAbove = max( 0.0, waterSunDirection.y ) * waterSunRadiance;
    vec3 sweptWallSky = getAmbientLightIrradiance( ambientLightColor );
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      sweptWallSky += getIBLIrradiance( ( viewMatrix * vec4( sweptWallN, 0.0 ) ).xyz );
      sweptWallAbove += getIBLIrradiance( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
    #endif
    vec2 sweptWallSunPlane = vec2( dot( waterSunDirection.xz, vSweptRay.xy ), waterSunDirection.y );
    vec3 sweptWallSunThrough = mix( exp( -waterAttenuation * vSweptSheet / max( 0.2, abs( dot( vSweptRay.zw, sweptWallSunPlane ) ) ) ), vec3( 1.0 ), vSweptWallView.z );
    vec3 sweptWallLight = sweptWallSky * sweptWallOwn + vSweptWallView.y * sweptWallThrough * sweptWallAbove + sweptWallSun * waterSunRadiance * sweptWallSunThrough;`;

/**
 * The Rich lip's crest light from a sun behind it (the pale band's third term; the advisor's re-ruling, 2026-11-01): seawater
 * scatters strongly forward (Petzold's backscatter fraction 0.0183, via Mobley 1994), so the sheet's lobe narrows from
 * pow 4 (6 % at 60° off the sun: the band from in front at midday) to pow 16 (nothing at 60°, 0.37 at 20°, 0.78 at 10°)
 * [the exponent inferred]; and on the lip's outer run (the inner face's weight, `vSweptThroat.w`, keeps it) only where the
 * sun is behind the wave or gets into the tube (`vSweptWallView.z`, from the slice's wall point: from a point on the sheet
 * near the tip the tip's vector shrinks to nothing and the test flips, measured), so a lit lip seen toward a low sun stays lit.
 */
const RICH_SHEET_SUN_GATED = /* glsl */ `float sweptSunBack = dot( waterSunDirection.xz, vSweptRay.xy ) < 0.0 ? 1.0 : vSweptWallView.z;
    float sweptSunBehind = pow( max( 0.0, dot( -waterV, waterSunDirection ) ), 16.0 ) * mix( sweptSunBack, 1.0, clamp( vSweptThroat.w, 0.0, 1.0 ) );`;

/**
 * What the Rich lip shows behind it, per view ray (the pale band's fix; the water-physics advisor, 2026-11-01): the sky
 * only where the ray, having crossed the lip and left it through its underside into the cavity, leaves the tube along the
 * crest out of its mouth (`sweptLeavesAlong`, from the exit point: the cavity's opening in the slice's plane lies below the
 * tip, facing the water ahead, so a ray through the outer run reaches the sky only out of the mouth; the full test from a
 * point near the tip flipped with the tip's vanishing vector and let 0.1 of sky through, measured), the wall otherwise, weighed by the far surface's Fresnel transmission water to air, so the
 * curtain fades to total internal reflection rather than switching off there. Before it, every point of the lip's outer
 * surface took the underside's diffuse view of the sky (`sheetAcross`) and sampled the sky along the exit ray: from in
 * front, level with the lip, that ray meets the back wall, yet the lip showed the horizon through 0.3–1 m of clear water,
 * a pale band. The underside (the inner face's weight, `vSweptThroat.w`) keeps its far side's view of the sky: seen from
 * inside or below, the lip's far side faces the sky, the bright lip surfers see.
 */
const RICH_SHEET_BACK_PER_RAY = /* glsl */ `float sweptExitCos = max( 0.0, -dot( sweptInside, sweptFarInwardN ) );
    float sweptExitSin = ${WATER_IOR.toFixed(6)} * sqrt( max( 0.0, 1.0 - sweptExitCos * sweptExitCos ) );
    float sweptExitT = 0.0;
    if ( sweptSkyTransmission > 0.0 && sweptExitSin < 1.0 ) {
      float sweptAirCos = sqrt( 1.0 - sweptExitSin * sweptExitSin );
      float sweptRs = ( ${WATER_IOR.toFixed(6)} * sweptExitCos - sweptAirCos ) / ( ${WATER_IOR.toFixed(6)} * sweptExitCos + sweptAirCos );
      float sweptRp = ( sweptAirCos - ${WATER_IOR.toFixed(6)} * sweptExitCos ) / ( sweptAirCos + ${WATER_IOR.toFixed(6)} * sweptExitCos );
      sweptExitT = 1.0 - 0.5 * ( sweptRs * sweptRs + sweptRp * sweptRp );
    }
    vec3 sweptExitPoint = vWaterWorld - waterN * vSweptSheet;
    vec2 sweptExitTip = vec2( dot( vSweptTube.xz - sweptExitPoint.xz, vSweptRay.xy ), vSweptTube.y - sweptExitPoint.y );
    float sweptRayLeaves = sweptLeavesAlong( sweptSkyRay, sweptExitTip ) ? 1.0 : 0.0;
    float sweptSkyShare = mix( sweptRayLeaves, clamp( vSweptSheetBack, 0.0, 1.0 ), clamp( vSweptThroat.w, 0.0, 1.0 ) ) * sweptExitT;`;

export const SWEPT_SHEET_BODY = sweptSheetBody();
export const RICH_SHEET_BODY = sweptSheetBody(RICH_SHEET_TRANSMISSION);
/** Rich's sheet with the background chosen per ray (`RICH_SHEET_BACK_PER_RAY`), the default; `?lipBack=old` draws `RICH_SHEET_BODY`. */
export const RICH_SHEET_BODY_PER_RAY = sweptSheetBody(RICH_SHEET_TRANSMISSION, true);
/** The sheet's mean entry and exit use geometric normals; surface ripples still shade its gloss. */
export const RICH_SHEET_BODY_NORMAL = /* glsl */ `vec3 waterN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  vec3 sweptMeanN = normalize( ( vec4( nonPerturbedNormal, 0.0 ) * viewMatrix ).xyz );
  waterN = normalize( mix( waterN, sweptMeanN, vSweptSheetWeight ) );`;
/**
 * The lip glow's path lengthening for multiple scattering (the spec's item 16: exp(−σ·k·d), k ≈ 5–20; the advisor's
 * start, 8, 2026-10-01): a thin, aerated lip scatters far more than clear water [provisional: to tune by eye against
 * backlit lips].
 */
export const LIP_GLOW_PATH = 8;
const glslVec3 = (rgb: readonly number[]) => `vec3( ${rgb.map((c) => c.toFixed(6)).join(', ')} )`;

/**
 * Rich vertex pieces: the inner face's views, the lip's thickness and the face's weight; each slice's tip and mouth; its
 * ray (x, z) and the lip's normal in its plane (across, up).
 */
const richThroatVertexPars = /* glsl */ `attribute vec4 sweptThroat;
attribute vec4 sweptTube;
attribute vec4 sweptRay;
attribute vec3 sweptExitNormal;
uniform vec3 waterSunDirection;
varying vec3 vSweptWallView;
// \`sweptLeaves\` at the vertex, from the slice's wall point: whether the sun gets into the tube there.
bool sweptWallLeaves( vec3 direction, vec2 tip ) {
  vec2 across = vec2( dot( direction.xz, sweptRay.xy ), direction.y );
  float along = abs( dot( direction.xz, vec2( sweptRay.y, -sweptRay.x ) ) );
  bool opening = across.y >= 0.0 && across.x * tip.y - across.y * tip.x >= 0.0;
  return opening || along * length( tip ) > sweptTube.w * length( across );
}
varying vec4 vSweptThroat;
varying vec4 vSweptTube;
varying vec4 vSweptRay;
varying vec3 vSweptExitNormal;`;
const richThroatVertex = /* glsl */ `
float sweptWallPacked = length( sweptWallNormal ) - 1.0;
float sweptWallLipSteps = floor( 0.5 * sweptWallPacked );
vec2 sweptWallTip = vec2( dot( sweptTube.xz - sweptWall.xz, sweptRay.xy ), sweptTube.y - sweptWall.y );
vSweptWallView = vec3( sweptWallPacked - 2.0 * sweptWallLipSteps, sweptWallLipSteps / 255.0, sweptWallLeaves( waterSunDirection, sweptWallTip ) ? 1.0 : 0.0 );
vSweptThroat = sweptThroat;
vSweptTube = sweptTube;
vSweptRay = sweptRay;
vSweptExitNormal = sweptExitNormal;`;
const richThroatFragmentPars = /* glsl */ `varying vec3 vSweptWallView;
varying vec4 vSweptThroat;
varying vec4 vSweptTube;
varying vec4 vSweptRay;
varying vec3 vSweptExitNormal;

// Whether a direction (world) leaves the tube from a point whose slice sees its lip's tip at \`tip\` (along the ray, up):
// through the opening in the slice's plane, from the horizon up to the tip, or along the crest out of the tube's mouth
// before it meets the wall, |along| / |across| > L_mouth / d_wall, the tip's distance standing for the wall's.
bool sweptLeaves( vec3 direction, vec2 tip ) {
  vec2 across = vec2( dot( direction.xz, vSweptRay.xy ), direction.y );
  float along = abs( dot( direction.xz, vec2( vSweptRay.y, -vSweptRay.x ) ) );
  bool opening = across.y >= 0.0 && across.x * tip.y - across.y * tip.x >= 0.0;
  return opening || along * length( tip ) > vSweptTube.w * length( across );
}
// Whether a direction leaves the tube along the crest, out of its mouth, from a point that sees its tip at \`tip\`.
bool sweptLeavesAlong( vec3 direction, vec2 tip ) {
  vec2 across = vec2( dot( direction.xz, vSweptRay.xy ), direction.y );
  float along = abs( dot( direction.xz, vec2( vSweptRay.y, -vSweptRay.x ) ) );
  return along * length( tip ) > vSweptTube.w * length( across );
}`;

/**
 * The lip's glow (Rich; the spec's item 16; the advisor's rulings, 2026-10-01): sunlight entering the sheet's far side
 * scatters through it and leaves toward the viewer diffusely, over a path lengthened k times its thickness and absorbed
 * by the water alone (Pope & Fry; k stands for the scattering, so not the beam attenuation), only when the sun is on
 * the far side: weight · (1 − F) · max(0, −n·L) · E_sun · e^{−a k d} / π, on top of the forward crest light.
 */
export const RICH_LIP_GLOW = /* glsl */ `
    totalEmissiveRadiance += vSweptSheetWeight * ( 1.0 - vWaterFoam ) * ( 1.0 - waterFresnel( waterViewCos ) )
      * max( 0.0, -dot( waterN, waterSunDirection ) ) * waterSunRadiance
      * exp( -${glslVec3(WATER_ABSORPTION)} * ${LIP_GLOW_PATH.toFixed(1)} * vSweptSheet ) * RECIPROCAL_PI;`;

/**
 * The glow on the lip's outer run only where the sun reaches the sheet's far side (the pale band's first term; the
 * advisor's re-ruling, 2026-11-01): `max(0, −n·L)` assumes a flat sheet whose far side faces the sun, but the outer run's
 * far side is the underside, which faces the cavity and sees the sun only through the opening or out of the mouth
 * (whether the sun gets into the tube, `vSweptWallView.z`, tested from the slice's wall point: from a point on the
 * sheet near the tip, even its far point, the tip's vector shrinks to nothing and the opening test flips, measured).
 * Near the tip both faces turn from a high sun, and the glow fired on the curl's front at midday. The underside (the inner
 * face's weight) keeps it: its far side is the top, which faces the sun (the lit lip from inside).
 */
export const RICH_LIP_GLOW_GATED = RICH_LIP_GLOW.replace(
  '* max( 0.0, -dot( waterN, waterSunDirection ) ) * waterSunRadiance',
  '* max( 0.0, -dot( waterN, waterSunDirection ) ) * mix( vSweptWallView.z, 1.0, clamp( vSweptThroat.w, 0.0, 1.0 ) ) * waterSunRadiance',
);

/**
 * The dark throat (Rich; the spec's item 16; the advisor's rulings, 2026-10-01), once the image-based light is
 * gathered, on the inner face as far as its weight says (points 64–112 of a slice with an underside):
 * - its sky light: the sky it sees through the opening (the 2D view factor F_w), the light through the lip (the lip's
 *   view factor F_l × the sky and sun above the lip through its mean thickness, e^{−ct}), and R∞ of the sky for the
 *   rest, the tube's own water [the magnitudes provisional]; the ambient light, the same everywhere, as the sky;
 * - its reflections, only where the mirrored ray leaves the tube (`sweptLeaves`: the advisor's mirrored mouth);
 * - the sun, where its direction doesn't leave the tube: its direct light through the lip on the slant path
 *   t / max(0.2, |n_lip · L|), e^{−c path} per channel (red goes first: the green room), and no glint [the path
 *   provisional]. A low sun down the crest and out of the mouth is unchanged: the light down the tube. With the old
 *   sky's fill light, the fill is shadowed with it.
 */
export const RICH_THROAT = /* glsl */ `
#if defined( RE_IndirectSpecular ) && defined( RE_IndirectDiffuse )
if ( vSweptThroat.w > 0.0 ) {
  vec3 sweptThrough = exp( -waterAttenuation * vSweptThroat.z );
  vec3 sweptOwn = vSweptThroat.x + max( 0.0, 1.0 - vSweptThroat.x - vSweptThroat.y ) * waterDeepReflectance;
  vec3 sweptAbove = max( 0.0, waterSunDirection.y ) * waterSunRadiance;
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    sweptAbove += getIBLIrradiance( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  #endif
  irradiance = mix( irradiance, ( sweptOwn + vSweptThroat.y * sweptThrough ) * irradiance, vSweptThroat.w );
  iblIrradiance = mix( iblIrradiance, sweptOwn * iblIrradiance + vSweptThroat.y * sweptThrough * sweptAbove, vSweptThroat.w );
  vec2 sweptTip = vec2( dot( vSweptTube.xz - vWaterWorld.xz, vSweptRay.xy ), vSweptTube.y - vWaterWorld.y );
  vec3 sweptMirror = ( vec4( reflect( -geometryViewDir, geometryNormal ), 0.0 ) * viewMatrix ).xyz;
  radiance *= mix( 1.0, sweptLeaves( sweptMirror, sweptTip ) ? 1.0 : 0.0, vSweptThroat.w );
  if ( !sweptLeaves( waterSunDirection, sweptTip ) ) {
    vec2 sweptSun = vec2( dot( waterSunDirection.xz, vSweptRay.xy ), waterSunDirection.y );
    float sweptSlant = vSweptThroat.z / max( 0.2, abs( dot( vSweptRay.zw, sweptSun ) ) );
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), exp( -waterAttenuation * sweptSlant ), vSweptThroat.w );
    reflectedLight.directSpecular *= 1.0 - vSweptThroat.w;
  }
}
#endif`;

const sweptBeginVertex = /* glsl */ `vec3 transformed = vec3( position );
vWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`;

/**
 * The swept barrel as drawn (the Padang Padang spec, Part B, PR 3): the loft's grid, shaded as the water is in either
 * look (spec 15: Classic with its existing shading), on the water's own uniforms, opaque, except that its lip is shaded
 * as a thin sheet lit from behind (`SWEPT_SHEET_BODY`). It retains the loft's authored coverage when the seam texture
 * misses it, with the same dither deciding each pixel of the band. The height field's crest light is not marched on it: under a lip it
 * reads the hump, not the lip; the lip takes the crest light over its own thickness.
 */
export class SweptBarrelMesh {
  readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private readonly positions = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
  private readonly normals = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
  private readonly lift = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  private readonly mask = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  private readonly sheet = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  private readonly sheetWeight = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  private readonly sheetBack = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  /** `?lipLook=fray` only: the lip's torn water and the age of its landing white (`packSweptSpray`). */
  private readonly spray = new BufferAttribute(new Float32Array(VERTICES), 1).setUsage(DynamicDrawUsage);
  private readonly wall = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
  private readonly wallNormal = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
  /** The Rich look's dark throat (`RICH_THROAT`): per vertex, as `richThroatVertexPars` lays them out. */
  private readonly throat = new BufferAttribute(new Float32Array(4 * VERTICES), 4).setUsage(DynamicDrawUsage);
  private readonly tube = new BufferAttribute(new Float32Array(4 * VERTICES), 4).setUsage(DynamicDrawUsage);
  private readonly ray = new BufferAttribute(new Float32Array(4 * VERTICES), 4).setUsage(DynamicDrawUsage);
  private readonly exitNormal = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
  private readonly sheetProfile = new Float64Array(2 * PROFILE_POINTS);
  private readonly oppositeNormals = new Float32Array(3 * PROFILE_POINTS);
  private readonly index = new BufferAttribute(new Uint32Array(INDICES), 1).setUsage(DynamicDrawUsage);
  /** The dev view's colours, made with the first view. */
  private viewColours?: BufferAttribute;
  private currentView?: SweptBarrelView;
  private look: WaterLook = 'classic';
  /** Dev only: false draws the lip as the column it was before the sheet (the water sheet's before-and-after). */
  sheetShown = true;
  /**
   * Dev only: false draws every curl without the solver's foam, as before the owner's option (a), whatever its crest
   * (the water sheet's before-and-after, `brokenCrest.ts`).
   */
  brokenFoam = true;
  /**
   * Each triangle faces the way its vertices' normals point. The loft winds its quads the other way (its front faces
   * look along −n), so a double-sided material saw every outer face as a back face and turned its normal into the
   * water: the view cosine came out negative, the body fell to R∞ with no bed, and the lights lit the water's inside.
   * At the lip's tip and the throat, where the profile folds back, a cell's vertex normals lean across the fold; such
   * a cell keeps the loft's order, so the material turns its normal back out (the advisor, 2026-10-01). Dev only: false
   * draws the loft's own winding (the water sheet's before-and-after).
   */
  facesOut = true;
  /**
   * The foam a curl's lifted water carries (T3, `lipFoamAt`): 'carried', the default, its crest's and face's foam carried
   * onto the lip, thinned, capped until touchdown, then the landing's white; 'old', the `?lipFoam=old` dev switch, the
   * water's foam under each vertex on a crest already white (the owner's option (a), as main drew it before T3).
   */
  lipFoam: 'carried' | 'old' = 'carried';
  /**
   * The lip's look (ruling 9, `lipLook.ts`): 'clean', the default, glass until touchdown; 'fray', the `?lipLook=fray` dev
   * switch, white where its sheet is thin (the tip), clean where it is thick. Drawing only.
   */
  lipLook: 'clean' | 'fray' = LIP_LOOK_FRAY ? 'fray' : 'clean';
  /**
   * How `update` turns the loft's triangles to face out (pool-barrel-perf, 2026-11-06): 'fast', the default, without the
   * three-element arrays it built per triangle; 'old', the `?barrelMesh=old` dev switch, as before. The same indices.
   */
  faces: 'fast' | 'old' = 'fast';
  /**
   * Rich only: what the lip shows behind it (`RICH_SHEET_BACK_PER_RAY`): 'ray', the default, per view ray; 'old', the
   * `?lipBack=old` dev switch, the underside's diffuse view of the sky everywhere (the pale band from in front).
   */
  private lipBackShown: 'ray' | 'old' = 'ray';
  /** The mesh's own uniforms: whether the water's lace lies over lifted water (`?lipFoam=old`) or only where it rests. */
  private readonly ownUniforms = { sweptLipLace: { value: 1 } };

  /** `view`: a dev view of the curl in place of its shading (`SweptBarrelView`); none draws it as the water. */
  constructor(private readonly uniforms: Record<string, { value: unknown }>, view?: SweptBarrelView) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('normal', this.normals);
    geometry.setAttribute('sweptLift', this.lift);
    geometry.setAttribute('sweptMask', this.mask);
    geometry.setAttribute('sweptSheet', this.sheet);
    geometry.setAttribute('sweptSheetWeight', this.sheetWeight);
    geometry.setAttribute('sweptSheetBack', this.sheetBack);
    geometry.setAttribute('sweptSpray', this.spray);
    geometry.setAttribute('sweptWall', this.wall);
    geometry.setAttribute('sweptWallNormal', this.wallNormal);
    geometry.setAttribute('sweptThroat', this.throat);
    geometry.setAttribute('sweptTube', this.tube);
    geometry.setAttribute('sweptRay', this.ray);
    geometry.setAttribute('sweptExitNormal', this.exitNormal);
    geometry.setIndex(this.index);
    geometry.setDrawRange(0, 0);
    const material = new MeshPhysicalMaterial({ color: '#ffffff', roughness: CLASSIC_ROUGHNESS, metalness: 0, ior: WATER_IOR, side: DoubleSide });
    configureBarrelCoverage(material);
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, this.ownUniforms);
      const rich = this.look === 'rich';
      // `?lipLook=fray` (ruling 36): the torn water at the tip and the crest lit as a volume of ligaments and drops, and
      // the curl's three whites; without it the program is untouched.
      const fray = this.lipLook === 'fray';
      const frayed = fray ? LIP_FRAY_VOLUME : '';
      const sprayPars = fray ? `\n${LIP_SPRAY_VERTEX_PARS}` : '';
      const frayPars = fray ? `\n${LIP_FRAY_PARS}` : '';
      // The curl's own foam: three materials where there was one white (`curlWhiteFoam`).
      const composed = (foam: string) => (fray ? curlWhiteFoam(sweptFoam(foam)) : sweptFoam(foam));
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', rich ? `#include <common>\n${waterVertexPars}\n${sweptVertexPars}${sprayPars}\n${richThroatVertexPars}` : `#include <common>\n${waterVertexPars}\n${sweptVertexPars}${sprayPars}`)
        .replace('#include <beginnormal_vertex>', (rich ? sweptBeginNormal + richThroatVertex : sweptBeginNormal) + (fray ? LIP_SPRAY_VERTEX : ''))
        .replace('#include <begin_vertex>', sweptBeginVertex);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', rich
          ? `#include <common>\n${waterFragmentPars}\n${richFragmentPars}\n${waterRipplePars}\n${waterSpecularPars}\n${waterGlitterPars}\n${waterChopMomentPars}\n${richReflectionPars}\n${waterBarrelMaskPars}\n${sweptFragmentPars}${frayPars}\n${richThroatFragmentPars}`
          : `#include <common>\n${waterFragmentPars}\n${waterBarrelMaskPars}\n${sweptFragmentPars}${frayPars}`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${SWEPT_BARREL_DISCARD}`)
        .replace('#include <normal_fragment_begin>', rich ? `${richFarNormal}${RICH_SHEET_GLITTER}` : waterChopNormal)
        .replace('#include <color_fragment>', '')
        .replace('#include <emissivemap_fragment>', rich
          ? waterBodyFragment(false, true, composed(RICH_FAR_FOAM), (this.lipBackShown === 'ray' ? RICH_SHEET_BODY_PER_RAY + RICH_LIP_GLOW_GATED : RICH_SHEET_BODY + RICH_LIP_GLOW) + (lookSwitchState.waterGlow ? SWEPT_SKY_GLOW : '') + frayed)
            .replace('vec3 waterN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );', RICH_SHEET_BODY_NORMAL)
          : waterBodyFragment(false, true, composed(CLASSIC_FOAM), SWEPT_SHEET_BODY + frayed))
        .replace('#include <lights_fragment_maps>', rich ? RICH_REFLECTION + RICH_THROAT + (lookSwitchState.tubeShade ? TUBE_SHADE_LIGHT : '') : '#include <lights_fragment_maps>')
        // The sun's glitter about the sheet's own normal, from the screen-space term alone (item 5).
        .replace('#include <lights_physical_pars_fragment>', rich ? richGlitterLights(true) : '#include <lights_physical_pars_fragment>');
      // The horizon haze over the barrel, as over the water it rises from (the haze-land follow-up).
      const haze = this.currentView ? undefined : hazeLandRoute('barrel', this.look);
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: 'vWaterWorld - cameraPosition' });
      }
      // `?tubeLook=merge` (ruling 10): the normal guard and the wall's ripples; without it the program is untouched.
      // `?faceStreaks=on` (round G1): the streaks along each profile; before the wall ripple, which keeps its line.
      Object.assign(shader.uniforms, lookTuneUniforms);
      if (rich && lookSwitchState.waterGlow) shader.fragmentShader = withGains(shader.fragmentShader);
      if (rich && lookSwitchState.faceStreaks) shader.fragmentShader = withBarrelFaceStreaks(shader.fragmentShader);
      // `?tubeShade=on` (round G1): the thrown lip's shade on the face under it (`tubeShade.ts`).
      if (rich && lookSwitchState.tubeShade) withTubeShade(shader);
      // `?causticSun=on` (round G4): the bed under the face lit with the direct sun's share of the caustics.
      if (rich && lookSwitchState.causticSun) shader.fragmentShader = withCausticSun(shader.fragmentShader);
      shader.fragmentShader = withWallRipple(withNormalGuard(shader.fragmentShader));
      // `?rippleKeep=on` (round G9): the ripples' two phases summed at constant contrast; off, the program as it is.
      if (rich) shader.fragmentShader = withRippleKeep(shader.fragmentShader);
      const view = this.currentView;
      if (!view) return;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${sweptViewVertexPars}`)
        .replace('#include <project_vertex>', 'vSweptView = sweptView;\n#include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${sweptViewFragmentPars}`)
        .replace('#include <opaque_fragment>', view === 'region' ? SWEPT_REGION_OUTPUT : SWEPT_VIEW_OUTPUT);
    };
    // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-swept-barrel-authored-mask-${this.look}${this.lipLook === 'fray' ? '-lip-fray' : ''}${this.look === 'rich' && this.lipBackShown === 'old' ? '-lip-back-old' : ''}${this.currentView ? `-view-${this.currentView}` : ''}${this.look === 'rich' ? `${glitterProgramKey()}${lookSwitchKey(['waterGlow', 'faceStreaks', 'tubeShade', 'causticSun'])}${rippleKeepProgramKey()}` : ''}${this.currentView ? '' : hazeLandKey(hazeLandRoute('barrel', this.look))}`;
    onGlitterChange(() => {
      if (this.look === 'rich') material.needsUpdate = true;
    });
    onHazeLandChange(() => {
      if (this.look === 'rich') material.needsUpdate = true;
    });
    onLookSwitchChange(() => {
      if (this.look === 'rich') material.needsUpdate = true;
    });
    onRippleKeepChange(() => {
      if (this.look === 'rich') material.needsUpdate = true;
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.setView(view);
  }

  get view(): SweptBarrelView | undefined {
    return this.currentView;
  }

  /** Dev only: draw the curl in a dev view, or (none) shaded as the water; it takes effect from the next `update`. */
  setView(view: SweptBarrelView | undefined): void {
    if (view === this.currentView) return;
    this.currentView = view;
    if (view && !this.viewColours) {
      this.viewColours = new BufferAttribute(new Float32Array(3 * VERTICES), 3).setUsage(DynamicDrawUsage);
      this.mesh.geometry.setAttribute('sweptView', this.viewColours);
    }
    this.mesh.material.needsUpdate = true;
  }

  /** Rich only: what the lip shows behind it, per ray (the default) or as before (`?lipBack=old`); recompiles on a change. */
  get lipBack(): 'ray' | 'old' {
    return this.lipBackShown;
  }

  set lipBack(value: 'ray' | 'old') {
    if (value === this.lipBackShown) return;
    this.lipBackShown = value;
    this.mesh.material.needsUpdate = true;
  }

  /** Graphics setting (G8): shaded as the Classic water, or the Rich. */
  setLook(look: WaterLook): void {
    if (look === this.look) return;
    this.look = look;
    this.mesh.material.roughness = look === 'rich' ? RICH_BASE_ROUGHNESS : CLASSIC_ROUGHNESS;
    this.mesh.material.needsUpdate = true;
  }

  /** Mark only surviving ORIGINAL fragments. No geometry, colour, depth or discard changes. */
  syncScreenFallback(): void {
    this.mesh.material.stencilWrite = this.uniforms.waterBarrelScreenFallback?.value === 1
      && this.uniforms.waterBarrelMaskActive.value === 1 && this.mesh.visible && this.mesh.geometry.drawRange.count > 0;
  }

  /**
   * Draw a loft's grid; none, or an empty one, hides the mesh. `kept`: per slice, the share of the solver's foam its
   * lifted water keeps (`BrokenCrests`); `lip`: per slice, the foam its lip's outer surface and its underside and back
   * wall carry (`BrokenCrests.outer`, `.face`; T3). Without `lip`, or with `lipFoam` 'old', the lifted water keeps `kept`'s
   * share of the water's foam under it, as before T3; with neither, none.
   */
  update(loft: LoftResult | undefined, kept?: Float32Array, lip?: { outer: Float32Array; face: Float32Array }): void {
    if (!loft || loft.indexCount === 0) {
      this.mesh.visible = false;
      this.mesh.geometry.setDrawRange(0, 0);
      this.syncScreenFallback();
      return;
    }
    const vertices = Math.min(loft.vertexCount, VERTICES);
    const indices = Math.min(loft.indexCount, INDICES);
    (this.positions.array as Float32Array).set(loft.positions.subarray(0, 3 * vertices));
    (this.normals.array as Float32Array).set(loft.normals.subarray(0, 3 * vertices));
    const lift = this.lift.array as Float32Array;
    const carried = this.lipFoam === 'carried';
    this.ownUniforms.sweptLipLace.value = carried ? 1 : 0;
    if (carried) {
      // The lift, and the foam its lifted water carries (T3): none on a clean crest's lip before touchdown.
      const own = lip && this.brokenFoam;
      const fray = this.lipLook === 'fray';
      const spray = this.spray.array as Float32Array;
      for (let s = 0; s * LOFT_SAMPLES < vertices; s += 1) {
        const outer = own ? lip.outer[s] : 0;
        const face = own ? lip.face[s] : 0;
        const [stretch, after, collapse] = [loft.sliceStretch[s], loft.sliceAfter[s], loft.sliceCollapse[s]];
        // `?lipLook=fray`: the torn water grows on the slice's own clock, and its landing white ages (ruling 36).
        const life = fray ? loft.sliceLife[s] : 0;
        const age = fray ? whiteAge(after) : 1;
        // The fringe is largest at the tip and the feather at the crest, so with neither the slice carries none at all
        // and its whole run takes one value.
        const dry = fray && lipSprayAt(LANDMARK.lip, life, after) === 0 && lipSprayAt(LANDMARK.crest, life, after) === 0;
        if (dry) spray.fill(packSweptSpray(0, age), s * LOFT_SAMPLES, Math.min(vertices, (s + 1) * LOFT_SAMPLES));
        for (let j = 0; j < LOFT_SAMPLES && s * LOFT_SAMPLES + j < vertices; j += 1) {
          const v = s * LOFT_SAMPLES + j;
          const point = j - LOFT.extensionSamples;
          const inProfile = point >= 0 && point < PROFILE_POINTS;
          const foam = inProfile ? lipFoamAt(point, outer, face, stretch, loft.sheetWeight[v], after, collapse) : 0;
          lift[v] = packSweptLift(loft.lift[v], foam);
          if (fray && !dry) spray[v] = packSweptSpray(inProfile ? lipSprayAt(point, life, after) : 0, age);
        }
      }
    } else if (kept && this.brokenFoam) {
      // As before T3: the foam's weight is the lift, less the share a slice on a broken crest keeps (`brokenCrest.ts`).
      for (let v = 0; v < vertices; v += 1) lift[v] = packSweptLift(loft.lift[v] * (1 - kept[Math.floor(v / LOFT_SAMPLES)]), 0);
    } else {
      for (let v = 0; v < vertices; v += 1) lift[v] = packSweptLift(loft.lift[v], 0);
    }
    (this.mask.array as Float32Array).set(loft.mask.subarray(0, vertices));
    (this.sheet.array as Float32Array).set(loft.sheet.subarray(0, vertices));
    (this.sheetBack.array as Float32Array).set(loft.sheetBack.subarray(0, vertices));
    // Each slice's back wall, the same for all its vertices; its unit normal's length carries the wall point's views of
    // the sky through the opening and of the lip (`packWallViews`), for the Rich lip's shaded wall.
    const wall = this.wall.array as Float32Array;
    const wallNormal = this.wallNormal.array as Float32Array;
    for (let s = 0; s * LOFT_SAMPLES < vertices; s += 1) {
      const point = s * LOFT_SAMPLES + LOFT.extensionSamples + WALL_POINT;
      const from = 3 * point;
      const views = point < vertices ? packWallViews(loft.throat[4 * point], loft.throat[4 * point + 1]) : 1;
      for (let j = 0; j < LOFT_SAMPLES && s * LOFT_SAMPLES + j < vertices; j += 1) {
        const o = 3 * (s * LOFT_SAMPLES + j);
        for (let c = 0; c < 3; c += 1) {
          wall[o + c] = loft.positions[from + c];
          wallNormal[o + c] = loft.normals[from + c] * views;
        }
      }
    }
    if (this.look === 'rich') {
      (this.throat.array as Float32Array).set(loft.throat.subarray(0, 4 * vertices));
      const tube = this.tube.array as Float32Array;
      const ray = this.ray.array as Float32Array;
      const exitNormal = this.exitNormal.array as Float32Array;
      const p = loft.positions;
      // The loft already owns the final positions and 3D normals. Pair its two sheet runs locally, after all
      // formation and seam blending, rather than using one chord normal for an entire curved lip.
      exitNormal.set(loft.normals.subarray(0, 3 * vertices));
      for (let s = 0; s * LOFT_SAMPLES < vertices; s += 1) {
        const [rayX, rayZ] = [loft.sliceRayX[s], loft.sliceRayZ[s]];
        const profileStart = s * LOFT_SAMPLES + LOFT.extensionSamples;
        if (profileStart + PROFILE_POINTS <= vertices && loft.sliceFormed[s] > 0) {
          const origin = 3 * (profileStart + LANDMARK.crest);
          for (let j = 0; j < PROFILE_POINTS; j += 1) {
            const o = 3 * (profileStart + j);
            this.sheetProfile[2 * j] = (p[o] - p[origin]) * rayX + (p[o + 2] - p[origin + 2]) * rayZ;
            this.sheetProfile[2 * j + 1] = p[o + 1] - p[origin + 1];
          }
          sheetExitNormals(this.sheetProfile, loft.normals.subarray(3 * profileStart, 3 * (profileStart + PROFILE_POINTS)), this.oppositeNormals);
          exitNormal.set(this.oppositeNormals, 3 * profileStart);
        }
        // The lip's outer face, in the slice's plane: its chord over the points its mean thickness is taken on, turned
        // a right angle out of the water.
        const from = 3 * (s * LOFT_SAMPLES + LOFT.extensionSamples + THROAT.thicknessFrom);
        const to = 3 * (s * LOFT_SAMPLES + LOFT.extensionSamples + THROAT.thicknessTo);
        const across = (p[to] - p[from]) * rayX + (p[to + 2] - p[from + 2]) * rayZ;
        const up = p[to + 1] - p[from + 1];
        const chord = Math.sqrt(across * across + up * up);
        const [lipAcross, lipUp] = chord > 0 ? [-up / chord, across / chord] : [0, 1];
        for (let j = 0; j < LOFT_SAMPLES && s * LOFT_SAMPLES + j < vertices; j += 1) {
          const v = s * LOFT_SAMPLES + j;
          tube[4 * v] = loft.sliceTipX[s];
          tube[4 * v + 1] = loft.sliceTipY[s];
          tube[4 * v + 2] = loft.sliceTipZ[s];
          tube[4 * v + 3] = loft.sliceMouth[s];
          ray[4 * v] = rayX;
          ray[4 * v + 1] = rayZ;
          ray[4 * v + 2] = lipAcross;
          ray[4 * v + 3] = lipUp;
        }
      }
      for (const [attribute, size] of [[this.throat, 4], [this.tube, 4], [this.ray, 4], [this.exitNormal, 3]] as const) {
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, size * vertices);
        attribute.needsUpdate = true;
      }
    }
    if (this.sheetShown) (this.sheetWeight.array as Float32Array).set(loft.sheetWeight.subarray(0, vertices));
    else (this.sheetWeight.array as Float32Array).fill(0, 0, vertices);
    const index = this.index.array as Uint32Array;
    if (this.facesOut && this.faces === 'fast') {
      const { positions: p, normals: n, indices: from } = loft;
      for (let i = 0; i + 2 < indices; i += 3) {
        const a = from[i];
        const b = from[i + 1];
        const c = from[i + 2];
        const a3 = 3 * a;
        const b3 = 3 * b;
        const c3 = 3 * c;
        const e1x = p[b3] - p[a3];
        const e1y = p[b3 + 1] - p[a3 + 1];
        const e1z = p[b3 + 2] - p[a3 + 2];
        const e2x = p[c3] - p[a3];
        const e2y = p[c3 + 1] - p[a3 + 1];
        const e2z = p[c3 + 2] - p[a3 + 2];
        // The loft's order's front face against its vertices' normals (their sum): turn it round, else keep it.
        const facing = (e1y * e2z - e1z * e2y) * (n[a3] + n[b3] + n[c3]) + (e1z * e2x - e1x * e2z) * (n[a3 + 1] + n[b3 + 1] + n[c3 + 1])
          + (e1x * e2y - e1y * e2x) * (n[a3 + 2] + n[b3 + 2] + n[c3 + 2]);
        index[i] = a;
        index[i + 1] = facing < 0 ? c : b;
        index[i + 2] = facing < 0 ? b : c;
      }
    } else if (this.facesOut) {
      const { positions: p, normals: n, indices: from } = loft;
      for (let i = 0; i + 2 < indices; i += 3) {
        const a = from[i];
        const b = from[i + 1];
        const c = from[i + 2];
        const [a3, b3, c3] = [3 * a, 3 * b, 3 * c];
        const e1x = p[b3] - p[a3];
        const e1y = p[b3 + 1] - p[a3 + 1];
        const e1z = p[b3 + 2] - p[a3 + 2];
        const e2x = p[c3] - p[a3];
        const e2y = p[c3 + 1] - p[a3 + 1];
        const e2z = p[c3 + 2] - p[a3 + 2];
        // The loft's order's front face against its vertices' normals (their sum): turn it round, else keep it.
        const facing = (e1y * e2z - e1z * e2y) * (n[a3] + n[b3] + n[c3]) + (e1z * e2x - e1x * e2z) * (n[a3 + 1] + n[b3 + 1] + n[c3 + 1])
          + (e1x * e2y - e1y * e2x) * (n[a3 + 2] + n[b3 + 2] + n[c3 + 2]);
        index[i] = a;
        index[i + 1] = facing < 0 ? c : b;
        index[i + 2] = facing < 0 ? b : c;
      }
    } else {
      index.set(loft.indices.subarray(0, indices));
    }
    if (this.currentView && this.viewColours) {
      sweptViewColours(this.currentView, loft, this.viewColours.array as Float32Array);
      this.viewColours.clearUpdateRanges();
      this.viewColours.addUpdateRange(0, 3 * vertices);
      this.viewColours.needsUpdate = true;
    }
    for (const attribute of [this.positions, this.normals, this.wall, this.wallNormal]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, 3 * vertices);
      attribute.needsUpdate = true;
    }
    const touched = this.lipLook === 'fray' && this.lipFoam === 'carried'
      ? [this.lift, this.mask, this.sheet, this.sheetWeight, this.sheetBack, this.spray]
      : [this.lift, this.mask, this.sheet, this.sheetWeight, this.sheetBack];
    for (const attribute of touched) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, vertices);
      attribute.needsUpdate = true;
    }
    this.index.clearUpdateRanges();
    this.index.addUpdateRange(0, indices);
    this.index.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, indices);
    this.mesh.visible = true;
    this.syncScreenFallback();
  }
}
