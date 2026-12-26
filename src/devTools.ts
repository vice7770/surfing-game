/**
 * One switch for the developer tools (plan P8): the Wave Lab, telemetry, the
 * Profile and Below views, and every URL flag (`demo`, `physical`, `record`,
 * `inpage`). Set it to false to ship the game without them.
 */
export const DEV_TOOLS = true;

function currentSearch(): string {
  return globalThis.location?.search ?? '';
}

/** The address as last read: some flags are asked for with every drawing. */
let read = { search: '', flags: new URLSearchParams() };
function flagsOf(search: string): URLSearchParams {
  if (search !== read.search) read = { search, flags: new URLSearchParams(search) };
  return read.flags;
}

/** Whether a URL flag such as `?physical` is present, and the dev tools are on. */
export function devFlag(name: string, search = currentSearch(), enabled = DEV_TOOLS): boolean {
  return enabled && flagsOf(search).has(name);
}

/** A URL flag's value (`?demo=carve` → 'carve'), or null when absent or the dev tools are off. */
export function devParam(name: string, search = currentSearch(), enabled = DEV_TOOLS): string | null {
  return enabled ? flagsOf(search).get(name) : null;
}
