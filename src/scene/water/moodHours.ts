import type { Vector3, Vector4 } from 'three';
import { devParam } from '../../devTools';
import type { TimeOfDay } from '../PhotoSky';
import { POOL_MOOD, poolLight } from './poolLight';
import { WATER_MOOD, waterMoodUniforms } from './waterMood';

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
  /** How dark the sun's shadows are, of 1: a low sun's lie long over water that the sky lights nearly as much. */
  shadow: number;
  /** The hour's own values for the light's uniforms, by their names; the rest are midday's. `tube`: on the Peeling tube, over these. */
  water: MoodValues; tube: MoodValues;
}
type Values = typeof waterMoodUniforms;
export type MoodValues = Partial<Record<Exclude<keyof Values, 'moodRippleTile' | 'waterMoodWater'>, number | readonly number[]>>;

export const MOOD_HOURS: Record<TimeOfDay, HourLight> = {
  dawn: {
    sunElevation: 9, sunAzimuth: -30, exposure: 1.1, haze: 3.912 / 6000, riderSky: 3, shadow: 0.55,
    water: { waterMoodSea: [0.26, 0.31, 0.38], waterMoodLight: [3.5, 0.5, 5, 45], waterMoodGlint: [2.4, 20, 0.04, 0.9] }, tube: {},
  },
  midday: { ...WATER_MOOD, shadow: 1, water: {}, tube: {} },
  sunset: {
    sunElevation: 12, sunAzimuth: 50, exposure: 1.1, haze: 3.912 / 8000, riderSky: 3, shadow: 0.55,
    water: { waterMoodSea: [0.25, 0.3, 0.37], waterMoodLight: [3.5, 0.4, 5, 26], waterMoodGlint: [2.4, 20, 0.04, 0.9] }, tube: {},
  },
};

/** Whether the sea on show asks for the hours (its config, not the address: a room pins them absent), and the hour whose numbers stand. */
export const moodHours: { on: boolean; hour: TimeOfDay } = { on: false, hour: 'midday' };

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

/** The numbers of the hour that stands. */
export const moodLight = (): HourLight => MOOD_HOURS[moodHours.hour];

/** The switch as a sea's config says; after the pool's own numbers (`applyPoolLight`), which it writes again under the hour's. */
export function applyMoodHoursConfig(config: { moodHours?: 'on' } | undefined): void {
  moodHours.on = config?.moodHours === 'on';
  write();
}

/** The hour whose sky came. */
export function setMoodHour(hour: TimeOfDay): void {
  if (moodHours.hour === hour) return;
  moodHours.hour = hour;
  write();
}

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
}
