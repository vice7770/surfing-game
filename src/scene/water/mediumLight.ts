import { devParam } from '../../devTools';
import { setFoamStreaksForGraphics } from './foamFreshness';
import { setGlitterForGraphics } from './glitter';
import type { WaterLook } from './waterLook';
import { moodMapDraws } from './moodMap';
import { lightThriftSwitch, type ThriftWay } from './moodThrift';
import { onWaterMoodAsked, setMoodThrift, waterMoodAsked } from './waterMood';

/**
 * `?mediumLight=on`, off by default: the Canyon's big-wave light (`waterMood.ts`) on Medium too, over Medium's own 24 waves
 * (docs/research/medium-ocean-2026-12-26). Drawn only: no height, speed or foam changes.
 *
 * The light is built on the sun's whole glitter, which came with the rich sea alone (Sea detail: Rich, so High and Ultra). It needs
 * nothing of that sea's 64 waves. With the switch, the glitter is whole wherever the light is asked for on Rich water, whatever the
 * sea's detail, and the aged foam goes without its streaks there, as on High. At every other beach, with the row "Big-wave light" off,
 * on Classic water and in a room, a level draws what it draws without the switch.
 */
export function mediumLightSwitch(search?: string): boolean {
  return devParam('mediumLight', search)?.trim().toLowerCase() === 'on';
}

/** What the graphics say: the rich sea, once they have, and the water's look. */
const level: { richSea?: boolean; look: WaterLook } = { look: 'rich' };

/** The cheaper ways a dev page asks for, over the address's (`?lightThrift`). */
let thrift: readonly ThriftWay[] | undefined;
export function setLightThrift(ways: string | undefined): void {
  thrift = ways === undefined ? undefined : lightThriftSwitch(`?lightThrift=${ways}`);
  tell();
}

function tell(): void {
  if (level.richSea === undefined) return;
  setMoodThrift(level.richSea || !mediumLightSwitch() ? [] : (thrift ?? lightThriftSwitch()).filter((way) => way !== 'map' || moodMapDraws()));
  const whole = level.richSea || (mediumLightSwitch() && level.look === 'rich' && waterMoodAsked());
  setGlitterForGraphics(whole);
  setFoamStreaksForGraphics(whole);
}

/** The graphics' choice: the whole glitter comes with the rich sea, the lite road and the foam's streaks without it. */
export function setWaterDetailForGraphics(richSea: boolean): void {
  level.richSea = richSea;
  tell();
}

/** The water's look as it is drawn from now on, the Wave Lab's own too. */
export function setMediumLightLook(look: WaterLook): void {
  if (level.look === look) return;
  level.look = look;
  if (mediumLightSwitch()) tell();
}

onWaterMoodAsked(() => { if (mediumLightSwitch()) tell(); });
