import { DEV_TOOLS, devParam, gameSearch } from '../devTools';

const word = (name: string, search: string) => devParam(name, search)?.trim();
const says = (name: string, search: string, ...values: string[]) => values.includes(word(name, search)?.toLowerCase() ?? '');

/**
 * The Settings rows that show only with their switch in the address, as the menus ask for them before the game has come. Each switch
 * has its own reader beside the thing it turns on, in the sea's and the picture's code; `rowSwitches.test.ts` holds these equal to them.
 */
export function rowSwitches(search = gameSearch()) {
  const quickHands = devParam('quickHands', search);
  return {
    frontPump: says('frontPump', search, 'on', 'legs'),
    backFoot: word('backFoot', search) === 'press',
    slowBoard: devParam('slowBoard', search) === 'square',
    /** The row "Quick moves" stands on what the address says until the player chooses. */
    quickHands: (quickHands === 'off' || quickHands === 'on' || quickHands === 'late' ? quickHands : undefined) as 'off' | 'on' | 'late' | undefined,
    bodyMoves: DEV_TOOLS && says('bodyMoves', search, 'clips'),
    /** The Canyon's big-wave light, and Medium's own way to it. */
    bigWaveLight: says('waterMood', search, 'bold'),
    mediumLight: says('mediumLight', search, 'on'),
    /** Dawn and sunset in that light: no row, but the notes that it has one sun are no longer true. */
    moodHours: says('moodHours', search, 'on'),
    /** The same light in the solo Peeling tube: its row is the Canyon's. */
    tubeLight: says('poolSea', search, 'light', 'new'),
    /** The new water round the board: the groove, the drops or both share one row. */
    boardWater: says('boardGroove', search, 'on') || says('boardDrops', search, 'on'),
    newFoam: says('foamEngine', search, 'on'),
    /** The board's splash of single pieces. */
    splash: says('boardSplash', search, 'engine'),
    /** Sitting down on the beach: no row, but the line at the pop-up that tells of it. Only the walk that also runs can do it. */
    beachSit: says('beachSit', search, 'on') && says('beachWalk', search, 'run'),
  };
}
