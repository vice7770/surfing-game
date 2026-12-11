import { Vector4 } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';

/**
 * Round G1's three look switches (docs/research/water-look-g1/README.md), each off by default:
 * - `?waterGlow=on`: light through the face and every lip under any sky (`waterGlow.ts`): the swept barrel's lengthened
 *   glow (k = 8) on the face's crest light and the Rich lip strips, and the sky behind each crest or lip, not only the sun;
 * - `?faceStreaks=on`: one stretched ripple layer on clean water, along the current up steep faces and along each
 *   profile on the swept barrel (`faceStreaks.ts`), its slopes in the specular and glitter variance;
 * - `?tubeShade=on`: the tube's dark throat and bright mouth (`tubeShade.ts`): per vertex, how much of the sky each point
 *   of the swept barrel and the water under it sees past the lip, dimming its sky light and its sky reflection;
 * - `?bedDetail=on` (round G3, docs/research/water-look-g3): the seabed seen through the tank's water with detail, sand
 *   ripples or rock's (and coral's) broken texture, procedural and fixed to the world (`bedDetail.ts`);
 * - `?causticSun=on` (round G4, docs/research/water-look-g4): caustics that follow the sun (`CausticMap.ts`): the map's
 *   rays weighed by their Fresnel transmission (none through a facet turned from the sun), and the Rich bed's light
 *   focused only in the direct sun's share of it;
 * - `?thinFoam=on` (round G5, docs/research/water-look-g5): aged foam drawn as a thin layer over the water, not as white
 *   paint (`thinFoam.ts`): the tank's lace no longer draws a white web over bright shallow water;
 * - `?seeThrough=on` (round G6, docs/research/water-look-g6): the rider's and the board's parts under the water drawn
 *   through it, faded with depth (`seeThrough.ts`); the one switch the Classic water reads too. `?seeThrough=smooth`
 *   (round G10, docs/research/water-look-g10) is the same switch on, its layer's outline drawn without the half-size
 *   layer's stair-step (`seeThroughSmooth`); `on` is drawn exactly as before.
 * Drawing only (the solver, the rider and the foam field read none of them) and Rich only (Classic compiles as before).
 * Off, every program is today's, byte for byte: the switches add a part to the programs' cache keys only when on.
 * Online rooms pin them all absent (`src/main.ts`). `window.breaklineLook('waterGlow', true)` toggles one in a dev
 * page, for A/B stills of one held frame.
 */
export type LookSwitchName = 'waterGlow' | 'faceStreaks' | 'tubeShade' | 'bedDetail' | 'causticSun' | 'thinFoam' | 'seeThrough';
export const LOOK_SWITCH_NAMES: readonly LookSwitchName[] = ['waterGlow', 'faceStreaks', 'tubeShade', 'bedDetail', 'causticSun', 'thinFoam', 'seeThrough'];

export interface LookSwitchConfig {
  waterGlow?: 'on';
  faceStreaks?: 'on';
  tubeShade?: 'on';
  bedDetail?: 'on';
  causticSun?: 'on';
  thinFoam?: 'on';
  seeThrough?: 'on' | 'smooth';
}

const read = (name: LookSwitchName, search?: string) => devParam(name, search)?.trim().toLowerCase() === 'on';

/** `?waterGlow=on` (`SurfZoneConfig.waterGlow`); anything else: absent. */
export function waterGlowSwitch(search?: string): { waterGlow?: 'on' } {
  return read('waterGlow', search) ? { waterGlow: 'on' } : {};
}

/** `?faceStreaks=on` (`SurfZoneConfig.faceStreaks`); anything else: absent. */
export function faceStreaksSwitch(search?: string): { faceStreaks?: 'on' } {
  return read('faceStreaks', search) ? { faceStreaks: 'on' } : {};
}

/** `?tubeShade=on` (`SurfZoneConfig.tubeShade`); anything else: absent. */
export function tubeShadeSwitch(search?: string): { tubeShade?: 'on' } {
  return read('tubeShade', search) ? { tubeShade: 'on' } : {};
}

/** `?bedDetail=on` (`SurfZoneConfig.bedDetail`); anything else: absent. */
export function bedDetailSwitch(search?: string): { bedDetail?: 'on' } {
  return read('bedDetail', search) ? { bedDetail: 'on' } : {};
}

/** `?causticSun=on` (`SurfZoneConfig.causticSun`); anything else: absent. */
export function causticSunSwitch(search?: string): { causticSun?: 'on' } {
  return read('causticSun', search) ? { causticSun: 'on' } : {};
}

/** `?thinFoam=on` (`SurfZoneConfig.thinFoam`); anything else: absent. */
export function thinFoamSwitch(search?: string): { thinFoam?: 'on' } {
  return read('thinFoam', search) ? { thinFoam: 'on' } : {};
}

/** `?seeThrough=on`, or `?seeThrough=smooth` (round G10) (`SurfZoneConfig.seeThrough`); anything else: absent. */
export function seeThroughSwitch(search?: string): { seeThrough?: 'on' | 'smooth' } {
  if (read('seeThrough', search)) return { seeThrough: 'on' };
  return devParam('seeThrough', search)?.trim().toLowerCase() === 'smooth' ? { seeThrough: 'smooth' } : {};
}

/** All of them, as a config spreads them. */
export function lookSwitches(search?: string): LookSwitchConfig {
  return { ...waterGlowSwitch(search), ...faceStreaksSwitch(search), ...tubeShadeSwitch(search), ...bedDetailSwitch(search), ...causticSunSwitch(search), ...thinFoamSwitch(search), ...seeThroughSwitch(search) };
}

/** What the programs compile with now. */
export const lookSwitchState: Record<LookSwitchName, boolean> = { waterGlow: false, faceStreaks: false, tubeShade: false, bedDetail: false, causticSun: false, thinFoam: false, seeThrough: false };
const listeners = new Set<() => void>();

/** Called whenever a switch changes: the Rich programs that read it compile again. */
export function onLookSwitchChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** One switch on or off. */
export function setLookSwitch(name: LookSwitchName, on: boolean): void {
  if (lookSwitchState[name] === on) return;
  lookSwitchState[name] = on;
  for (const listener of listeners) listener();
}

/**
 * Round G10: `?seeThrough=smooth`, the see-through layer's outline drawn smooth (`seeThrough.ts`, `SMOOTH_SAMPLES`).
 * It changes anything only while `seeThrough` is on; off by default, and off with `?seeThrough=on`.
 */
export const seeThroughSmooth: { value: boolean } = { value: false };

/** The smooth outline on or off (the programs that read the layer compile again). */
export function setSeeThroughSmooth(on: boolean): void {
  if (seeThroughSmooth.value === on) return;
  seeThroughSmooth.value = on;
  for (const listener of listeners) listener();
}

/** The see-through layer's cache-key part: `lookSwitchKey(['seeThrough'])`, and `-smooth` with round G10's outline. */
export function seeThroughKey(): string {
  return `${lookSwitchKey(['seeThrough'])}${lookSwitchState.seeThrough && seeThroughSmooth.value ? '-smooth' : ''}`;
}

/** The switches as a sea's config says (absent: off); `?seeThrough=smooth` turns `seeThrough` on with its outline smooth. */
export function applyLookSwitches(config: LookSwitchConfig | undefined): void {
  for (const name of LOOK_SWITCH_NAMES) setLookSwitch(name, config?.[name] === 'on' || (name === 'seeThrough' && config?.seeThrough === 'smooth'));
  setSeeThroughSmooth(config?.seeThrough === 'smooth');
}

/** The Rich programs' cache-key part: empty with every switch off, so today's programs are reused. */
export function lookSwitchKey(names: readonly LookSwitchName[] = LOOK_SWITCH_NAMES): string {
  return names.filter((name) => lookSwitchState[name]).map((name) => `-${name}`).join('');
}

/**
 * The look's gains, one uniform shared by every program that draws a switch (so a dev page can tune them live, without
 * compiling): x the face glow's gain (1 since round G2: its model has no tuned share), y the lip strips' glow, z the
 * streaks' slope gain (`FACE_STREAK_GAIN`), w the lofted lips' sky glow. Rendering constants [provisional, by eye].
 */
export const LOOK_GAINS = { face: 1, lip: 1, streaks: 1.5, sheetSky: 1 } as const;
/**
 * The steepness each look fades in over, as a second shared uniform: x–y G1's face-glow guard (rise over thickness;
 * unread since round G2, whose face glow has no tuned guard), z–w the face streaks' surface slope [provisional, by eye].
 */
export const LOOK_STEEPNESS = { glow: [0.12, 0.3], streaks: [0.1, 0.25] } as const;
export const lookTuneUniforms = {
  waterLookGains: { value: new Vector4(LOOK_GAINS.face, LOOK_GAINS.lip, LOOK_GAINS.streaks, LOOK_GAINS.sheetSky) },
  waterLookSteep: { value: new Vector4(LOOK_STEEPNESS.glow[0], LOOK_STEEPNESS.glow[1], LOOK_STEEPNESS.streaks[0], LOOK_STEEPNESS.streaks[1]) },
};
export const lookTunePars = 'uniform vec4 waterLookGains;\nuniform vec4 waterLookSteep;';

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineLook: setLookSwitch, breaklineSeeThroughSmooth: setSeeThroughSmooth, breaklineLookGains: lookTuneUniforms.waterLookGains.value, breaklineLookSteep: lookTuneUniforms.waterLookSteep.value });
