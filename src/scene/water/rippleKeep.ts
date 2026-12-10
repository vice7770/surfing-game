import { DEV_TOOLS, devParam } from '../../devTools';

/**
 * Round G9 (docs/research/ripple-keep): the base water's ripples summed at constant contrast (`?rippleKeep=on`, off
 * by default). Round G8 found that `?faceStreaks=on` mixed its two flow-map phases linearly, so its lines faded to 0.71
 * of their contrast and back every second, and the sun's glint on a breaking face pulsed between solid and striped (the
 * owner, 2026-12-10: "the wave foam is now bugged disappears and appears while surfing"). G8 fixed the streaks
 * (`faceStreakPhaseKeep`) and left the ripples, which mix their phases the same way in `waterRippleSlopeAt`
 * (`rippleTexture.ts`), as they were, since changing them would change the game with every switch off.
 *
 * With the switch on, `waterRippleSlopeAt`'s summed slope, w·A + (1 − w)·B, is multiplied by `ripplePhaseKeep(w)`,
 * 1/√(w² + (1 − w)²): 1 when a phase is alone, √2 at mid-cycle; and phase B is read at an offset where the map is
 * unrelated to phase A (`RIPPLE_KEEP_OFFSET`), which the factor assumes. The ripples' unresolved variance
 * (`waterRippleVariance`, the specular's anti-aliasing and the sky's blur) and its per-axis copy (`waterRippleCov`, the
 * sun's glitter) are left as they are: they already blend the phases' variances linearly, w·Va + (1 − w)·Vb, which is
 * the variance of the kept sum (keep²·(w²·Va + (1 − w)²·Vb) is the same for equal Va and Vb), so they never pulsed and
 * now agree with the slopes they stand for. The CPU mirror `rippleVariance` is unchanged with them.
 *
 * Every program that draws the ripples takes it, as one look: the tank (`WaterSurface`), the far ocean
 * (`FarFieldOcean`), the curl (`SpillingCurlMesh`) and the swept barrel (`SweptBarrelMesh`). Rich only (Classic has no
 * ripples); drawing only. With the switch off the programs are today's, byte for byte, and so are their cache keys.
 */
export type RippleKeepMode = 'off' | 'on';

/** `?rippleKeep=on`; anything else: off. */
export function rippleKeepSwitch(search?: string): RippleKeepMode {
  return devParam('rippleKeep', search)?.trim().toLowerCase() === 'on' ? 'on' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.rippleKeep`): absent when off. */
export function rippleKeepConfig(search?: string): { rippleKeep?: 'on' } {
  return rippleKeepSwitch(search) === 'on' ? { rippleKeep: 'on' } : {};
}

/**
 * What the programs compile with now: off until a sea's config says otherwise (`applyRippleKeepConfig` at the sea's
 * build, as the look switches and `?bedFade`), so an online room, which pins `rippleKeep` absent, draws it off.
 */
export const rippleKeepMode: { value: RippleKeepMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the Rich programs compile again. */
export function onRippleKeepChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyRippleKeepConfig(config: { rippleKeep?: 'on' } | undefined): void {
  setRippleKeep(config?.rippleKeep ?? 'off');
}

/** The switch's value. */
export function setRippleKeep(mode: RippleKeepMode): void {
  if (rippleKeepMode.value === mode) return;
  rippleKeepMode.value = mode;
  for (const listener of listeners) listener();
}

/** A Rich program's cache-key part: empty with the switch off. */
export function rippleKeepProgramKey(mode: RippleKeepMode = rippleKeepMode.value): string {
  return mode === 'off' ? '' : '-ripple-keep';
}

/**
 * The factor on the two phases' summed slopes that keeps their contrast constant through the cycle (the CPU mirror of
 * the program's `keep`): A and B are the same ripple map at two unrelated offsets, so w·A + (1 − w)·B has an rms of
 * √(w² + (1 − w)²) of one phase's, 0.71 at mid-cycle (w = ½). 1 at w = 0 and 1, so a phase alone is drawn as before.
 * The same factor as round G8's `faceStreakPhaseKeep`.
 */
export function ripplePhaseKeep(w: number): number {
  return 1 / Math.sqrt(w * w + (1 - w) * (1 - w));
}

/**
 * Phase B's offset from phase A in `waterRippleSlopeAt`, m: today's, and the switch's. The factor assumes the two phases
 * unrelated. Where the current is slack (and always on the far ocean, the curl and the swept barrel, which pass no
 * current) B is A moved by this offset alone, and the ripple map at today's offset is not unrelated to itself: the two
 * phases' summed slopes correlate at 0.22 (the 4 m tile 0.22, the 1.3 m tile 0.20), so the factor alone overshoots
 * there, +11 % at mid-cycle instead of −22 %. The switch's offset is one where both tiles' correlation is within ±0.011,
 * found by a search of the map's own spectrum that also kept the mean correlation low over currents of 0.05–4 m/s
 * (docs/research/ripple-keep). In a running current B moves on by the current times half the period, and the
 * correlation wanders (typically ±0.1) whichever offset is used.
 */
export const RIPPLE_PHASE_OFFSET = [7.13, 3.31] as const;
export const RIPPLE_KEEP_OFFSET = [6.94, 6.36] as const;

/** `waterRippleSlopeAt`'s phase B and its summed slope, as `waterRipplePars` writes them. */
export const RIPPLE_PHASE_B_LINE = `vec2 pb = p - flow * b * RIPPLE_PERIOD + vec2( ${RIPPLE_PHASE_OFFSET[0].toFixed(2)}, ${RIPPLE_PHASE_OFFSET[1].toFixed(2)} );`;
export const RIPPLE_SLOPE_LINE = 'vec2 slope = w * ( a0.xy + 0.6 * a1.xy ) + ( 1.0 - w ) * ( b0.xy + 0.6 * b1.xy );';
const KEPT_PHASE_B_LINE = /* glsl */ `// ?rippleKeep=on (round G9): phase B where the map is unrelated to phase A, so the factor below holds in slack water.
  vec2 pb = p - flow * b * RIPPLE_PERIOD + vec2( ${RIPPLE_KEEP_OFFSET[0].toFixed(2)}, ${RIPPLE_KEEP_OFFSET[1].toFixed(2)} );`;
const KEPT_SLOPE_LINE = /* glsl */ `// ?rippleKeep=on (round G9): the two phases' slopes summed at constant contrast (ripplePhaseKeep), so the ripples do
  // not wash out at mid-cycle and sharpen at its ends; their variance is left as it is (it never pulsed).
  vec2 slope = inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ) * ( w * ( a0.xy + 0.6 * a1.xy ) + ( 1.0 - w ) * ( b0.xy + 0.6 * b1.xy ) );`;

/** The switch on a Rich program that includes `waterRipplePars` once; off, the program is returned as it is. */
export function withRippleKeep(fragment: string, mode: RippleKeepMode = rippleKeepMode.value): string {
  if (mode === 'off') return fragment;
  for (const marker of [RIPPLE_PHASE_B_LINE, RIPPLE_SLOPE_LINE]) {
    if (fragment.split(marker).length !== 2) throw new Error(`rippleKeep: the program needs ${marker} once`);
  }
  return fragment.replace(RIPPLE_PHASE_B_LINE, () => KEPT_PHASE_B_LINE).replace(RIPPLE_SLOPE_LINE, () => KEPT_SLOPE_LINE);
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineRippleKeep: setRippleKeep });
