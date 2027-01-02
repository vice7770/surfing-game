/**
 * The address the stability benchmark rides (`docs/research/stability/README.md` §2): one committed line of text, with
 * `--extra` on top. Both the report and its ride process read it here, so they can't disagree.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Vicente's whole address of today. */
export const ADDRESS_FILE = join('docs', 'research', 'stability', 'address.txt');
/** What every ride rode before 2026-12-15, with the run's `--extra` behind it: for a baseline that stores no address. */
export const ADDRESS_BEFORE = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';

/**
 * The switches only the page reads, each with the file that reads it. No ride is built with them, so they don't refuse
 * one. Any other switch that the config does not carry refuses the ride, until somebody has looked at it.
 */
export const PAGE_ONLY: Record<string, string> = {
  seaGuard: 'src/game/seaGuard.ts',
  pictureGuard: 'src/game/pictureGuard.ts',
  foamAlbedo: 'src/scene/water/foamAlbedo.ts',
  frameCap: 'src/game/frameLimit.ts',
  beachWalk: 'src/scene/beachWalkSwitch.ts',
  walkGait: 'src/scene/walkGaitRef.ts',
  beachSand: 'src/scene/beachSandSwitch.ts',
  beachSit: 'src/scene/beachSit/beachSitSwitch.ts',
  bodyMoves: 'src/scene/rig/stanceBlend.ts',
  topBody: 'src/scene/rig/stanceBlend.ts',
  deepBody: 'src/scene/rig/stanceBlend.ts',
  turnStretch: 'src/scene/rig/stanceBlend.ts',
  waterMood: 'src/scene/water/waterMood.ts',
  backShape: 'src/scene/rig/stanceBlend.ts',
  foamSlide: 'src/scene/water/foamSlide.ts',
  fallView: 'src/game/steadyFollow.ts',
  fallStart: 'src/scene/rig/stanceBlend.ts',
  duckDrawn: 'src/scene/rig/stanceBlend.ts',
  surfers: 'src/scene/character/surferFiles.ts',
  mediumLight: 'src/scene/water/mediumLight.ts',
  lightThrift: 'src/scene/water/moodThrift.ts',
  steadyMedium: 'src/scene/water/steadyMedium.ts',
  poolSea: 'src/scene/water/poolSea.ts',
  poolSky: 'src/scene/water/poolSky.ts',
  snapshotPace: 'src/game/snapshotPace.ts',
  foamPace: 'src/game/snapshotPace.ts',
  foamFirst: 'src/scene/water/foamEngine.ts',
  foamNear: 'src/scene/water/foamEngine.ts',
  menuLook: 'index.html',
  instruments: 'src/ui/App.ts',
};

/**
 * A switch the config builds as another value than the address says: asked, then built. `canyonHold=on` is `CANYON_HOLD.pace`, m/s. `null`: the page's list names the switch
 * with a word that means "as if it weren't there" (`index.html`, so that `src/devTools.ts` can turn its piece on by a word), and the config holds nothing. So it is with the
 * Wave Pool's tube (`tubeRun`): these rides are the Canyon's, which has none.
 */
export const BUILT_AS: Record<string, Record<string, string | null>> = { canyonHold: { on: '5' }, railWet: { off: null }, turnBack: { own: null }, canyonStart: { here: null }, swellForm: { sum: null }, snapLine: { off: null }, tubeRun: { on: null } };

/**
 * What the game takes out of the config on the Canyon's straight map (`canyonLine=reef`), whatever the address asks: it all belongs to the sandbars of the other map
 * (`canyonReefConfig`, `src/game/PhysicalMode.ts`; `stability-address.test.ts` holds this list against it). On any other map one of them that isn't built refuses the ride.
 */
export const OFF_ON_REEF: readonly string[] = ['canyonMiddle', 'barBreak', 'canyonHold', 'canyonHoldLimit', 'canyonPocket'];

/** The switches of a ride that aren't built as its address means them, but for those that only the page reads. `switches`: each one as asked and as the config built it (the ride's `built` row). */
export function misbuilt(switches: Record<string, { asked: string; built: string | null }>): [string, { asked: string; built: string | null }][] {
  const reef = switches.canyonLine?.asked === 'reef';
  return Object.entries(switches).filter(([key, { asked, built }]) => {
    if (key in PAGE_ONLY) return false;
    const as = BUILT_AS[key];
    return built !== (reef && OFF_ON_REEF.includes(key) ? null : as && asked in as ? as[asked] : asked);
  });
}

/** The switches of an address in their order. A switch named twice is refused: the game reads the first one only. */
export function switchesOf(address: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of address.trim().replace(/^[?&]/, '').split('&').filter(Boolean)) {
    const at = part.indexOf('=');
    if (at < 1) throw new Error(`"${part}" is not a switch=value pair`);
    const key = part.slice(0, at);
    if (out.has(key)) throw new Error(`${key} is in the address twice`);
    out.set(key, part.slice(at + 1));
  }
  return out;
}

/** `--extra` on an address: a switch already there is replaced in place, a new one goes last, an empty value takes one out. */
export function withExtra(address: string, extra: string): string {
  const out = switchesOf(address);
  for (const [key, value] of switchesOf(extra)) {
    if (value !== '') out.set(key, value);
    else if (!out.delete(key)) throw new Error(`--extra takes ${key} out, but the address does not have it`);
  }
  return `?${[...out].map(([key, value]) => `${key}=${value}`).join('&')}`;
}

/**
 * The list without the sets (`seaSets`). They only say which waves come and when, not how one is: with them the quick time map met 5 waves in place of 11, and one
 * climb to the highest nose in place of 18. A count of moves is compared with older ones on the same waves, so it rides its seas as they were before the sets.
 */
export const withoutSets = (address: string): string => (switchesOf(address).has('seaSets') ? withExtra(address, '&seaSets=') : address);

/** The address in `file`, with `extra` on top. */
export const readAddress = (file: string, extra: string): string => withExtra(readFileSync(file, 'utf8'), extra);

/** Every switch that differs between two addresses (null: not in it), whatever their order. */
export function differences(now: string, before: string): { key: string; now: string | null; before: string | null }[] {
  const a = switchesOf(now);
  const b = switchesOf(before);
  return [...new Set([...a.keys(), ...b.keys()])]
    .map((key) => ({ key, now: a.get(key) ?? null, before: b.get(key) ?? null }))
    .filter((d) => d.now !== d.before);
}
