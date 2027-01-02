/**
 * One switch for the developer tools (plan P8): the Wave Lab, the telemetry's full list, the
 * Profile and Below views, and every URL flag (`demo`, `physical`, `record`,
 * `inpage`). Set it to false to ship the game without them, and without the
 * page's own switches (`gameSearch`), which are read the same way.
 */
export const DEV_TOOLS = true;

/** What an address may hold and still be the game as it comes: these name no part of the game itself. The page's first script knows them too (index.html). */
export const BESIDE: ReadonlySet<string> = new Set(['room', 'sound', 'muted', 'graphics', 'glow', 'shadows', 'diagnostics', 'perfLog', 'behind', 'menuLook', 'instruments', 'without', 'pressure']);

/**
 * The pieces of the test versions of 2026-12-30 and 31, each by a short word: `?without=turns,haze` plays the page's own list without
 * them. Beside each of its switches stands what the list says instead; undefined: the switch goes. Of two words for the same switch the one further down counts.
 */
export const PIECES: Readonly<Record<string, Readonly<Record<string, string | undefined>>>> = {
  // The Wave Pool's one wave, the new 2 m tube on its own floor; without it the old tube at 1.5 or 1.8 m.
  newtube: { tubeRun: undefined },
  // The light feet of the new Snap alone: the same Snap, calmer and slower round.
  quick: { snapMove: 'rhythm' },
  // The new Snap leans on the new turns: with the older ones under it, it throws the surfer, so it goes with them.
  turns: { turnForce: undefined, turnHold: undefined, turnBack: undefined, snapMove: undefined },
  snap: { snapMove: undefined },
  // The Snap that answers on a straight line at any speed and from any stance; without it only from about 26 km/h, with the legs as deep as Crouch.
  always: { snapLine: 'throw' },
  // The Snap pressed on a straight line; without it the button waits for a turn. (Its trial word, `straight`, is gone: a link with it gives the list as it is, so the Snap too.)
  line: { snapLine: undefined },
  glide: { wallGlide: undefined },
  // The Canyon's waves in sets with rests between them; without it the same waves come in the order the sea happens to give them.
  sets: { seaSets: undefined },
  // Dawn and sunset on the Wave Pool's practice waves, with the sun in view, the water in its light and white foam; without it the older plain evening.
  poolsky: { poolSky: undefined },
  green: { grooveAir: undefined, grooveRim: undefined, foamGlow: undefined, grooveDark: undefined },
  // The smooth water behind a hard turn melts into the water beside it; without it, it ends in two dark bars.
  streaks: { grooveTrail: undefined },
  haze: { air: undefined },
  foam: { foamLight: undefined },
  veil: { splashVeil: undefined },
  // The sand that gives way, with the prints of feet, board and seat; and laying the board down to sit beside it. Each goes without the other.
  sand: { beachSand: undefined },
  sit: { beachSit: undefined },
  // The drawn surfer in steep turns: chest, arms and head go round with the board at the top, hand and knee come out of the water in the deep low turn.
  body: { topBody: undefined, deepBody: undefined },
  // The balance reads the board's sideways tilt on the board itself, with the nose up too.
  balance: { deckRead: undefined },
  // The surfer and the board in the light of the wave, the white water and the sand beside them, which they mirror too; and the rough cloth of suits and tops.
  light: { riderLight: undefined, suitSurface: undefined },
  // The other way round, a trial the list has off: water climbs the tilted board, so it rolls more easily with the body.
  stiff: { railWet: 'on' },
  // The waves of the Canyon's sets: each comes in with the shape that arrives whole, without a small one behind it.
  newwaves: { swellForm: undefined },
  // The surfer's body in the long turn back, drawn stretched, both arms long.
  stretch: { turnStretch: undefined },
  // A trial the list has off: the long turn back to the white water: the legs fold by themselves as the stick goes over, then lengthen.
  longturn: { turnBack: 'long' },
  // And another trial, on a Medium wave: the surfer waits 15 m further along it, where the long steep wall runs, and the Snap makes its turn for steep walls there.
  along: { canyonStart: 'along', snapMove: 'wall', snapLine: undefined },
};

/** The switches the page brings along (`<meta name="breakline-switches">`, index.html); a worker, a script or a test has none. */
let brought: string | undefined;
function broughtSwitches(): string {
  brought ??= globalThis.document?.querySelector?.<HTMLMetaElement>('meta[name="breakline-switches"]')?.content?.trim().split(/\s+/).join('&') ?? '';
  return brought;
}

/**
 * The address as the game reads it: one that names no switch gets the page's own, so the game plays them without a long
 * address. An address with any other word is played as written, so `?plain` is the game without a single switch.
 */
export function gameSearch(search = globalThis.location?.search ?? '', switches = broughtSwitches()): string {
  if (!switches) return search;
  const given = new URLSearchParams(search);
  for (const name of given.keys()) if (!BESIDE.has(name)) return search;
  const beside = given.toString();
  // What the address says itself, it says instead of the page.
  const words = (given.get('without') ?? '').toLowerCase().split(/[\s,]+/);
  const left = Object.assign({}, ...Object.keys(PIECES).filter((word) => words.includes(word)).map((word) => PIECES[word])) as Record<string, string | undefined>;
  const own = switches.split('&').filter((pair) => !given.has(pair.split('=')[0])).flatMap((pair) => {
    const name = pair.split('=')[0];
    return !(name in left) ? [pair] : left[name] === undefined ? [] : [`${name}=${left[name]}`];
  }).join('&');
  // A trial can also add a switch absent from the shipped list.
  const extra = Object.entries(left).filter(([name, value]) => value !== undefined && !given.has(name) && !new URLSearchParams(switches).has(name));
  return `?${own}${extra.map(([name, value]) => `&${name}=${value}`).join('')}${beside && `&${beside}`}`;
}

/** The address as last filled in: some flags are asked for with every drawing. */
let filled = { search: '', as: '' };
function currentSearch(): string {
  const search = globalThis.location?.search ?? '';
  if (search !== filled.search || !filled.as) filled = { search, as: gameSearch(search) };
  return filled.as;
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
