/** Dev only: the keys a filmed ride sends after its fall (`surferFilm.ts`, `"back": true`), as the screen's prompts tell the player. */

/** How long after the fall the player takes before reaching for the key, s. */
export const BACK_AFTER = 1;
/** With the board in the hands, the key let go this long before it is pressed again, s. */
export const BACK_LET_GO = 0.2;

/** What the keys read of the ride: since the fall (s), back on the board, and the swimmer holding the board. */
export interface BackReading { since: number; attached: boolean; holding: boolean }
export interface BackKeys { popUp: boolean; reel: boolean }

/**
 * One fall's keys, a step at a time: from `BACK_AFTER` the get-up key held (its press, then the reel) until the board is in
 * the hands (the grab takes it the step it comes in reach), then let go and pressed once more to climb. Nothing once back on
 * the board (a press there would stand the surfer up). A board lost again is reached for again.
 */
export function backKeys(): (reading: BackReading) => BackKeys {
  let down = false, heldAt: number | undefined, again = false;
  return ({ since, attached, holding }) => {
    if (attached || since < BACK_AFTER) return { popUp: false, reel: false };
    if (!holding) {
      const press = !down;
      down = true; heldAt = undefined; again = false;
      return { popUp: press, reel: true };
    }
    down = false;
    heldAt ??= since;
    if (again || since - heldAt < BACK_LET_GO) return { popUp: false, reel: false };
    again = true;
    return { popUp: true, reel: false };
  };
}
