import { describe, expect, it } from 'vitest';
import { backFootSwitch, quickHandsSwitch, slowBoardSwitch } from '../game/PhysicalMode';
import { beachSitOn } from '../scene/beachSit/beachSitSwitch';
import { beachWalkMode } from '../scene/beachWalkSwitch';
import { boardDropsConfig } from '../scene/boardDrops';
import { bodyMovesSwitch } from '../scene/rig/stanceBlend';
import { foamEngineSwitch } from '../scene/water/foamEngine';
import { mediumLightSwitch } from '../scene/water/mediumLight';
import { moodHoursSwitch } from '../scene/water/moodHours';
import { poolSeaConfig } from '../scene/water/poolSea';
import { waterMoodSwitch } from '../scene/water/waterMood';
import { boardGrooveConfig } from '../wave/boardGroove';
import { boardSplashConfig } from '../wave/boardSplash';
import { rowSwitches } from './rowSwitches';

/** The rows as the sea's and the picture's own readers say them. */
const byTheGame = (search: string): Omit<ReturnType<typeof rowSwitches>, 'frontPump'> => ({
  backFoot: backFootSwitch(search).backFoot !== undefined,
  slowBoard: slowBoardSwitch(search).slowBoard !== undefined,
  quickHands: quickHandsSwitch(search).quickHands,
  bodyMoves: bodyMovesSwitch(search).bodyMoves !== undefined,
  bigWaveLight: waterMoodSwitch(search) === 'bold',
  mediumLight: mediumLightSwitch(search),
  moodHours: moodHoursSwitch(search),
  tubeLight: poolSeaConfig(search).waterMood !== undefined,
  boardWater: Boolean(boardGrooveConfig('canyon', search).boardGroove ?? boardDropsConfig(search).boardDrops),
  newFoam: foamEngineSwitch(search),
  splash: boardSplashConfig('canyon', search).boardSplash !== undefined,
  beachSit: beachSitOn(search) && beachWalkMode(search) === 'run',
});

describe('rowSwitches', () => {
  const values = { backFoot: 'press', slowBoard: 'square', quickHands: 'late', bodyMoves: 'clips', waterMood: 'bold', mediumLight: 'on', moodHours: 'on', poolSea: 'new', boardGroove: 'on', boardDrops: 'on', foamEngine: 'on', boardSplash: 'engine' };

  it('shows the rows the game itself has a switch for, however the switch is written', () => {
    for (const [name, value] of Object.entries(values)) {
      for (const written of [value, value.toUpperCase(), `%20${value}`, 'off', '', 'other']) {
        const search = `?${name}=${written}`;
        const { frontPump, ...rows } = rowSwitches(search);
        expect(rows, search).toEqual(byTheGame(search));
        expect(frontPump).toBe(false);
      }
    }
    expect(byTheGame('?waterMood=bold').bigWaveLight).toBe(true);
  });

  it('has the big-wave light in the Peeling tube with its light or all of it, not with its foam alone', () => {
    for (const mode of ['light', 'new', 'foam']) expect([rowSwitches(`?poolSea=${mode}`).tubeLight, poolSeaConfig(`?poolSea=${mode}`).waterMood === 'bold']).toEqual([mode !== 'foam', mode !== 'foam']);
  });

  it('tells of sitting down on the beach only with the walk that can do it', () => {
    for (const walk of ['run', 'RUN', 'full', 'off', '']) for (const sit of ['on', 'On', 'off', '']) {
      const search = `?beachWalk=${walk}&beachSit=${sit}`;
      expect(rowSwitches(search).beachSit, search).toBe(byTheGame(search).beachSit);
    }
    expect([rowSwitches('?beachWalk=run&beachSit=on'), rowSwitches('?beachSit=on'), rowSwitches('?beachWalk=run')].map((rows) => rows.beachSit)).toEqual([true, false, false]);
  });

  it('shows the front pump with either of its ways', () => {
    expect([rowSwitches('?frontPump=on'), rowSwitches('?frontPump=legs'), rowSwitches('?frontPump=off')].map((rows) => rows.frontPump)).toEqual([true, true, false]);
  });
});
