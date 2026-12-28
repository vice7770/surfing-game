import { devFlag } from './devTools';

/** The dev tools that take the bare stage: each films, times or shoots the game itself, without the menus and mostly without the page's clock. */
export const STAGE_TOOLS = ['record', 'waterSheet', 'particleBench', 'boardSprayStrip', 'duckDiveStrip', 'lookStills'] as const;
/** `?physical` (and `?demo`) start a Surf ride straight away (spec L1). */
export const RIDE_FLAGS = ['physical', 'demo'] as const;

/** Where an address opens the page: the main menu, a Surf ride, or a dev tool's bare stage. */
export function pageStart(search?: string): 'menu' | 'ride' | 'stage' {
  const asks = (names: readonly string[]) => names.some((name) => devFlag(name, search));
  return asks(STAGE_TOOLS) ? 'stage' : asks(RIDE_FLAGS) ? 'ride' : 'menu';
}
