/**
 * Every screen of the game. A scene can have panels stacked over it.
 */
export type ScreenId = 'menu' | 'surf' | 'surfer' | 'multiplayer' | 'logbook' | 'settings' | 'ride' | 'beach' | 'pause' | 'wavelab' | 'stage' | 'school' | 'lesson' | 'room';

/** `surfer` is the magazine's page of the player's surfer; the old look has that card on `surf`. `lesson` (spec L2) is a Surf School lesson's scene; `school` is its list, a panel over the menu. */
const SCENES: ReadonlySet<ScreenId> = new Set(['menu', 'ride', 'beach', 'wavelab', 'stage', 'lesson']);

/** Where the player is, and the way back: Esc or B pops one screen. */
export class ScreenStack {
  private screens: ScreenId[];

  constructor(root: ScreenId) {
    this.screens = [root];
  }

  get current(): ScreenId {
    return this.screens[this.screens.length - 1];
  }

  get stack(): readonly ScreenId[] {
    return this.screens;
  }

  /** The top-most scene under any panels. */
  get base(): ScreenId {
    for (let i = this.screens.length - 1; i >= 0; i -= 1) if (SCENES.has(this.screens[i])) return this.screens[i];
    return this.screens[0];
  }

  push(id: ScreenId): void {
    this.screens.push(id);
  }

  /** Close the current screen; undefined when already at the root. */
  back(): ScreenId | undefined {
    if (this.screens.length <= 1) return undefined;
    this.screens.pop();
    return this.current;
  }

  reset(id: ScreenId): void {
    this.screens = [id];
  }
}
