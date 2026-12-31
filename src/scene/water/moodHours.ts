import type { Vector3, Vector4 } from 'three';
import { devParam } from '../../devTools';
import type { TimeOfDay } from '../PhotoSky';
import { POOL_MOOD, poolLight } from './poolLight';
import { GROOVE_LOOK, grooveUniforms } from './boardGrooveGlsl';
import { hourFoamUniforms, hourLipSun, hourTintUniforms, hourUnderUniforms } from './hourTints';
import { WATER_MOOD, onWaterMoodChange, setLowSun, waterMood, waterMoodUniforms } from './waterMood';

/**
 * `?moodHours=on` (off by default): the big-wave light (`waterMood.ts`) at dawn and at sunset. Without it that light has one
 * hour, midday, whatever hour the player chose. The water, its foam, the surfer and the land are lit by the same sums at every
 * hour; an hour is a photo of the sky (`moodSky.ts`), where its sun stands, and the numbers below. Midday keeps the numbers it
 * has. Drawing only, and nothing more a picture: the numbers change once, when the hour's sky comes.
 */
export interface HourLight {
  /** Where the sun lights from: degrees up, and degrees from the open sea toward +x. */
  sunElevation: number; sunAzimuth: number;
  /** The display's exposure, the haze (1/m) and the sky's light on the surfer and the land over the photo's (`WATER_MOOD`). */
  exposure: number; haze: number; riderSky: number;
  /** The gain on the light that the water itself sends back (`WATER_MOOD`). */
  bodyGain: number;
  /** How dark the sun's shadows are, of 1: a low sun's lie long over water that the sky lights nearly as much. */
  shadow: number;
  /** The sky's light on the lip, the crest's spray and the drops, against midday's (red, green, blue), and how much of the sun they throw on (`hourTints.ts`). */
  shade: readonly [number, number, number]; thrown: number;
  /** The sun on the falling sheet, against the water's (`hourLipSun`). */
  lip: readonly [number, number, number];
  /** What foam takes of the sun and of the sky, against midday's sums (`hourFoamUniforms`). */
  foam: readonly [number, number];
  /** The flat foam's own colour, in linear light, where it is not the game's pale green (`foamAlbedoColour`). */
  white?: readonly [number, number, number];
  /** How much fresh foam glows against the sun, of midday's (`hourUnderUniforms`). */
  glow: number;
  /** The steepest the wall of the board's track is lit as (`GROOVE_LOOK.wall`): a low sun stood square on it, and its foam was a lit plank. */
  wall: number;
  /** The light on the Canyon's sand, of midday's: it is painted, no light reaches it (`SpotSeabed`), and stood at dawn as bright as at noon. */
  sand: readonly [number, number, number];
  /** The same on the practice pool's deck, hall and ground (`PoolScenery`), which stand in the scene's own light. */
  land: readonly [number, number, number];
  /** The hour's own values for the light's uniforms, by their names; the rest are midday's. `tube`: on the Peeling tube, over these. */
  water: MoodValues; tube: MoodValues;
}
type Values = typeof waterMoodUniforms;
export type MoodValues = Partial<Record<Exclude<keyof Values, 'moodRippleTile' | 'waterMoodWater'>, number | readonly number[]>>;

export const MOOD_HOURS: Record<TimeOfDay, HourLight> = {
  dawn: {
    sunElevation: 9, sunAzimuth: -30, exposure: 0.95, haze: 3.912 / 6000, riderSky: 1.8, bodyGain: 1, shadow: 0.55, land: [1, 1, 1],
    shade: [0.62, 0.68, 0.8], thrown: 0.75, lip: [1, 1, 1], foam: [0.6, 0.8], glow: 0.4, wall: 0.25, sand: [0.46, 0.46, 0.54],
    water: { waterMoodSea: [0.23, 0.32, 0.53], waterMoodLight: [3.5, 0.5, 5, 45], waterMoodGlint: [1.5, 50, 0.04, 8] }, tube: { waterMoodLight: [3.5, 0.5, 5, 10] },
  },
  midday: { ...WATER_MOOD, shadow: 1, shade: [1, 1, 1], thrown: 1, lip: [1, 1, 1], foam: [1, 1], glow: 1, wall: GROOVE_LOOK.wall, sand: [1, 1, 1], land: [1, 1, 1], water: {}, tube: {} },
  sunset: {
    sunElevation: 12, sunAzimuth: 50, exposure: 0.95, haze: 3.912 / 8000, riderSky: 1.4, bodyGain: 1, shadow: 0.55, land: [1, 1, 1],
    shade: [0.62, 0.62, 0.62], thrown: 0.55, lip: [0.22, 0.3, 0.42], foam: [0.5, 0.75], glow: 0.15, wall: 0.25, sand: [0.6, 0.53, 0.48],
    water: { waterMoodSea: [0.2, 0.29, 0.5], waterMoodLight: [3.5, 0.4, 5, 26], waterMoodGlint: [1.3, 60, 0.04, 10] }, tube: { waterMoodLight: [3.5, 0.4, 5, 10] },
  },
};

/** Foam as white as a thick mat of it (P): the eye reads it as white under a coloured light only if it is no colour itself. */
const POOL_WHITE = [0.66, 0.66, 0.66] as const;
/**
 * The same hours on the Wave Pool's practice waves (`?poolSky`, `poolSky.ts`), where the Canyon's numbers do not fit, by eye on 31 December:
 * - The camera looks some 20 degrees to the right of the open water and 37 to each side: dawn's sun, 30 to the left, stood outside. It has the photo turned.
 * - The water is clear over a pale floor and sends back far more light than the Canyon's: it shone turquoise under a dim sky. The gain takes that back, and
 *   the far water mirrors more of the warm horizon, or it was violet beside it.
 * - The foam is the older flat one, with no lumps that catch the sun: with the Canyon's shares it was olive mud. The surfer's light goes with it
 *   (`placeLight.ts`). And it is painted a pale green (`#d8f2e9`), which only a high white sun hides: under the evening's yellow one it was green sand.
 * - Deck, hall and ground take `riderSky` too, which is meant for the surfer: they were the brightest thing under the sky.
 */
export const POOL_HOURS: Record<TimeOfDay, HourLight> = {
  dawn: {
    ...MOOD_HOURS.dawn, sunAzimuth: 0, bodyGain: 0.55, foam: [1.6, 1.1], white: POOL_WHITE, land: [0.47, 0.42, 0.42],
    water: { ...MOOD_HOURS.dawn.water, waterMoodSea: [0.37, 0.35, 0.39] },
  },
  midday: MOOD_HOURS.midday,
  sunset: {
    ...MOOD_HOURS.sunset, bodyGain: 0.55, foam: [1.6, 1.1], white: POOL_WHITE, land: [0.62, 0.54, 0.48],
    water: { ...MOOD_HOURS.sunset.water, waterMoodSea: [0.37, 0.35, 0.39] },
  },
};

/** Whether the sea on show asks for the hours (its config, not the address: a room pins them absent), and the hour whose numbers stand. */
export const moodHours: { on: boolean; hour: TimeOfDay } = { on: false, hour: 'midday' };
/** Whether that sea is the pool's practice waves. */
let onPractice = false;

export function moodHoursSwitch(search?: string): boolean {
  return devParam('moodHours', search)?.trim().toLowerCase() === 'on';
}

/** The switch as a sea's config spreads it: only where the sea is drawn in the big-wave light. */
export function moodHoursConfig(sea: { waterMood?: 'bold' }, search?: string): { moodHours?: 'on' } {
  return sea.waterMood === 'bold' && moodHoursSwitch(search) ? { moodHours: 'on' } : {};
}

/** The hour of a sun as the game's settings give it (`TIMES`: its height over 60 degrees, its direction): a high one is midday's; of the low ones the morning's stand on one side and the evening's on the other. */
export function moodHourOf(sun: { height: number; direction: number }): TimeOfDay {
  return sun.height > 0.3 ? 'midday' : sun.direction < 0 ? 'dawn' : 'sunset';
}

/** The numbers of an hour on the sea on show, and of the hour that stands. */
export const hourLight = (hour: TimeOfDay): HourLight => (onPractice ? POOL_HOURS : MOOD_HOURS)[hour];
export const moodLight = (): HourLight => hourLight(moodHours.hour);

/** The switch as a sea's config says; after the pool's own numbers (`applyPoolLight`), which it writes again under the hour's. */
export function applyMoodHoursConfig(config: { moodHours?: 'on'; poolSky?: string } | undefined): void {
  moodHours.on = config?.moodHours === 'on';
  onPractice = moodHours.on && config?.poolSky !== undefined;
  write();
}

/** The hour whose sky came. */
export function setMoodHour(hour: TimeOfDay): void {
  if (moodHours.hour === hour) return;
  moodHours.hour = hour;
  setLowSun(hour !== 'midday');
  write();
}

/** What the sand is multiplied with, or the practice pool's floor, painted as it is: the hour's under the light, else 1, and 1 at the Peeling tube, which has a floor of its own. */
export const hourSand = (drawn: boolean): readonly [number, number, number] => (drawn && !poolLight.on ? moodLight() : MOOD_HOURS.midday).sand;

/** The light's numbers at midday, the Canyon's (`waterMoodUniforms` as they are written). */
const base = Object.fromEntries(Object.entries(waterMoodUniforms).filter(([name]) => name !== 'moodRippleTile').map(([name, { value }]) => [name, typeof value === 'number' ? value : (value as unknown as Vector4).toArray()])) as Record<string, number | number[]>;
/** The names the hour before wrote. */
let written: string[] = [];

/** The hour's numbers into the shared uniforms; what the hour before changed goes back to midday's. At midday, from midday: nothing. */
function write(): void {
  const { water, tube } = moodLight(), own = { ...water, ...(poolLight.on ? tube : {}) } as Record<string, number | readonly number[]>, names = Object.keys(own);
  const midday = { ...base, ...(poolLight.on ? POOL_MOOD : {}) } as Record<string, number | number[] | Vector3 | Vector4>;
  for (const name of new Set([...written, ...names])) {
    const at = (waterMoodUniforms as unknown as Record<string, { value: number | Vector4 }>)[name], value = own[name] ?? midday[name];
    if (typeof value === 'number') at.value = value;
    else (at.value as Vector4).fromArray('x' in value ? (value as unknown as Vector4).toArray() : [...value]);
  }
  written = names;
  // What the light's own programs don't draw has the hour's numbers only while that light is on.
  const { shade, thrown, lip, foam, glow, riderSky, wall } = waterMood.hours ? moodLight() : MOOD_HOURS.midday;
  hourTintUniforms.hourSky.value.fromArray(shade);
  hourTintUniforms.hourSun.value = thrown;
  hourLipSun.fromArray(lip);
  hourFoamUniforms.hourFoam.value.fromArray(foam);
  hourUnderUniforms.hourUnder.value.set(riderSky, glow);
  grooveUniforms.grooveLight.value.z = wall;
}
onWaterMoodChange(write);
