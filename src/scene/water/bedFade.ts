import { Vector2 } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';
import type { SpotName } from '../../wave/Bathymetry';
import { SPOT_OPTICS, type WaterOptics } from '../waterOptics';

/**
 * Round G8 (docs/research/look-fixes): the Canyon's seabed kept out of sight through its water (`?bedFade=`, off by
 * default). The owner, 2026-12-10, on the Canyon: "The canyon bottom water should not be visible the bottom is confusing
 * make stange reflects". The tank's water colour (`waterBodyReflectanceLit`) mixes the deep water's reflectance with the
 * bed's, lit by the caustics, by the light that reaches the bed and returns, e^(−Kd·depth·(1/cos view + 1/cos sun));
 * the Canyon's clear water (turbidity 1, Kd 0.41/0.13/0.08 per m) lets its bed, and the caustics' network on it, show
 * through 5 to 10 m. Two values, for the owner to choose between:
 * - **`on`: the bed fades out with depth.** Its share of the colour goes to nothing between `BED_FADE_DEPTHS`' two
 *   depths, so past about a metre the water is the deep water's own colour; the bed shows only at the water's edge.
 * - **`flat`: the bed stays, its pattern goes.** The bed's light (the caustics, and `?bedDetail=on`'s ripples) goes to
 *   flat water's over the same depths, so the bed still tints the water but draws no network or ripples.
 * The Canyon only (`BED_FADE_DEPTHS`; elsewhere the depths are out of reach and the colour is today's); the Rich water's
 * tank only; drawing only. With the switch off the programs are today's, byte for byte.
 */
export type BedFadeMode = 'off' | 'on' | 'flat';

/** The depths, m, over which the bed (or its pattern) fades: full at the first, gone at the second. Null: no fade. */
export const BED_FADE_DEPTHS: Record<SpotName, readonly [number, number] | null> = {
  beach: null,
  point: null,
  reef: null,
  canyon: [0.25, 1.25],
  padang: null,
  pool: null,
};

/** Depths no water reaches: the fade's uniform where a spot has none. */
const NEVER = [1e4, 2e4] as const;

/** `?bedFade=on` or `=flat`; anything else: off. */
export function bedFadeSwitch(search?: string): BedFadeMode {
  const value = devParam('bedFade', search)?.trim().toLowerCase();
  return value === 'on' || value === 'flat' ? value : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.bedFade`): absent when off. */
export function bedFadeConfig(search?: string): { bedFade?: 'on' | 'flat' } {
  const mode = bedFadeSwitch(search);
  return mode === 'off' ? {} : { bedFade: mode };
}

/**
 * What the programs compile with now: off until a sea's config says otherwise (`applyBedFade` at the sea's build, as
 * the seven look switches), so an online room, which pins `bedFade` absent, draws it off whatever the address says.
 */
export const bedFadeMode: { value: BedFadeMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the Rich programs compile again. */
export function onBedFadeChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyBedFadeConfig(config: { bedFade?: 'on' | 'flat' } | undefined): void {
  setBedFade(config?.bedFade ?? 'off');
}

/** The switch's value. */
export function setBedFade(mode: BedFadeMode): void {
  if (bedFadeMode.value === mode) return;
  bedFadeMode.value = mode;
  for (const listener of listeners) listener();
}

/** The Rich program's cache-key part: empty with the switch off. */
export function bedFadeProgramKey(mode: BedFadeMode = bedFadeMode.value): string {
  return mode === 'off' ? '' : `-bed-fade-${mode}`;
}

/** The spot's depths (x, y), read by the programs with the switch on. */
export const bedFadeUniforms = { waterBedFade: { value: new Vector2(NEVER[0], NEVER[1]) } };

/** The spot's fade, by its optics' identity in `SPOT_OPTICS` (an unknown spot: none). */
export function applyBedFade(optics: WaterOptics): void {
  const spot = (Object.keys(SPOT_OPTICS) as SpotName[]).find((name) => SPOT_OPTICS[name] === optics);
  const depths = (spot && BED_FADE_DEPTHS[spot]) || NEVER;
  bedFadeUniforms.waterBedFade.value.set(depths[0], depths[1]);
}

/** The share faded at `depth`, m, over `depths` (a CPU mirror of `waterBedFaded`). */
export function bedFaded(depth: number, depths: readonly [number, number]): number {
  const t = Math.min(1, Math.max(0, (depth - depths[0]) / (depths[1] - depths[0])));
  return t * t * (3 - 2 * t);
}

const UNIFORM = 'uniform vec3 waterBedAlbedo;';
const REACH = 'exp( -waterDiffuseAttenuation * path )';
const LIT_SCALAR = '( float depth, float viewCosine, float sunCosine, float bedLight ) {';
const LIT_VECTOR = '( float depth, float viewCosine, float sunCosine, vec3 bedLight ) {';

/** `?bedDetail=on`'s guard, and the bed's light where the body's colour takes it: both read only where the bed is seen. */
const BED_DETAIL = 'if ( vWaterDepth > 0.0 && vWaterDepth < ';
const BED_LIGHT = /waterBody = (waterBodyReflectanceLit\( vWaterDepth, waterViewCos, max\( 0\.0, dot\( waterN, waterSunDirection \) \)), (caustic[^;]+) \);/;
const BED_SEEN = 'waterBedFaded( vWaterDepth ) < 1.0';

/**
 * The bed's detail and the caustics on it left out where the bed has faded away whole: the fade takes no share of them
 * there, so the colour is the same, and most of the Canyon is deeper than that (docs/research/picture-budget-2026-12-23).
 */
function withUnseenBedSkipped(fragment: string): string {
  return fragment
    .replace(BED_DETAIL, () => `if ( ${BED_SEEN} && ${BED_DETAIL.slice('if ( '.length)}`)
    .replace(BED_LIGHT, (_line, body: string, light: string) => {
      const type = light.startsWith('causticSunLightAt') ? 'vec3' : 'float';
      return `${type} waterBedLight = ${type}( 1.0 );\n    if ( ${BED_SEEN} ) waterBedLight = ${light};\n    waterBody = ${body}, waterBedLight );`;
    });
}

/**
 * The switch on a Rich program, after every rewrite of the bed's light (`?causticSun=on`'s per-channel copy included).
 * `on`: the light returned from the bed scaled by 1 − the faded share; `flat`: the bed's light mixed toward flat water's.
 */
export function withBedFade(fragment: string, mode: BedFadeMode): string {
  if (mode === 'off') return fragment;
  for (const marker of [UNIFORM, REACH, LIT_SCALAR]) {
    if (!fragment.includes(marker)) throw new Error(`bedFade: no ${marker} in the program`);
  }
  const pars = `${UNIFORM}\n// ?bedFade (round G8): the share of the bed faded at a depth.\nuniform vec2 waterBedFade;\nfloat waterBedFaded( float depth ) {\n  return smoothstep( waterBedFade.x, waterBedFade.y, depth );\n}`;
  const withPars = withUnseenBedSkipped(fragment).replace(UNIFORM, () => pars);
  if (mode === 'on') return withPars.split(REACH).join(`( ${REACH} * ( 1.0 - waterBedFaded( depth ) ) )`);
  return withPars
    .split(LIT_SCALAR)
    .join('( float depth, float viewCosine, float sunCosine, float bedLightSeen ) {\n  float bedLight = mix( bedLightSeen, 1.0, waterBedFaded( depth ) );')
    .split(LIT_VECTOR)
    .join('( float depth, float viewCosine, float sunCosine, vec3 bedLightSeen ) {\n  vec3 bedLight = mix( bedLightSeen, vec3( 1.0 ), waterBedFaded( depth ) );');
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineBedFade: setBedFade });
