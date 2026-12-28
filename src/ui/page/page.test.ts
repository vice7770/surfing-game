import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { DEV_TOOLS } from '../../devTools';
import { SETTINGS_KEY, SettingsStore } from '../../game/Settings';
import { LESSONS } from '../../game/school/lessons';
import { SCHOOL_KEY, SchoolProgress } from '../../game/school/schoolProgress';
import { SteamControllerDriver } from '../../game/steam/SteamControllerDriver';
import { roomCodeFromSearch } from '../../net/roomCode';
import { RIDE_FLAGS, STAGE_TOOLS, pageStart } from '../../pageStart';
import { MENU_TILES, steamStrip } from '../MainMenu';
import { ICONS } from '../icons';
import { EN } from '../strings';

/*
 * The main menu stands in the page (index.html) and is brought to life by the app (MainMenu.ts). These hold the two together:
 * what the app looks for is there, and what the page's own small script says is what the app says a moment later.
 */

const page = readFileSync('index.html', 'utf8');
const menu = page.slice(page.indexOf('<section class="screen screen-menu"'), page.indexOf('</section>'));

describe('the main menu in the page', () => {
  it('holds every tile the app opens, in its order, each waiting until the app is there', () => {
    const tiles = [...menu.matchAll(/<button class="tile[^>]*data-tile="(\w+)"[^>]*>/g)];
    expect(tiles.map(([, id]) => id)).toEqual([...MENU_TILES]);
    for (const [tile] of tiles) expect(tile).toContain(' disabled>');
    expect(tiles.filter(([tile]) => tile.includes('data-nav-default')).map(([, id]) => id)).toEqual(['surf']);
  });

  it('holds the strip the app wakes, with the words the app changes them to', () => {
    expect(menu).toMatch(new RegExp(`data-fullscreen[^>]* disabled>\\s*<svg.*</svg><span>${EN['menu.fullscreen']}</span>`));
    const [, pressed, icon, label] = menu.match(/data-sound-toggle[^>]*aria-pressed="(\w+)" disabled>\s*(<svg.*<\/svg>)<span class="sound-label">([^<]*)</)!;
    // While the dev tools are on the game starts without its sound (App.ts).
    expect({ pressed, label }).toEqual({ pressed: String(!DEV_TOOLS), label: EN[DEV_TOOLS ? 'menu.muted' : 'menu.sound'] });
    expect(icon).toBe(ICONS[DEV_TOOLS ? 'muted' : 'sound']);
    expect([...menu.matchAll(/data-steam="(\w+)"/g)].map(([, state]) => state)).toEqual(['disconnected', 'unsupported']);
  });

  it('holds the line of the game on its way, with the words the app begins with', () => {
    const [, words, again, offers] = page.match(/<p id="game-line"[^>]*><span role="status">([^<]*)<\/span><button ([^>]*)>([^<]*)<\/button>/)!;
    expect({ words, offers }).toEqual({ words: EN['way.game'], offers: EN['way.again'] });
    expect(again).toMatch(/ data-nav hidden$/);
    // Said by the page itself when the menus' code does not come.
    for (const key of ['way.line', 'way.still'] as const) expect(page).toContain(`words.textContent = '${EN[key]}'`);
    // The Wave Lab is the game itself; every other tile opens a menu.
    expect([...menu.matchAll(/data-tile="(\w+)"[^>]* data-needs-game="asleep" disabled>/g)].map(([, id]) => id)).toEqual(['waveLab']);
  });

  it('needs no script, sheet or picture of its own but the still: the page is seen as it comes', () => {
    expect([...page.matchAll(/\b(?:src|href)="([^"]*)"/g)].map(([, file]) => file)).toEqual(['/src/ui/page/waves.webp', '/src/start.ts']);
    expect(readFileSync('src/ui/page/waves.webp').length).toBeLessThan(80_000);
  });
});

/** The page's own script, run on a page of names only. */
function firstLook(search: string, kept: Record<string, string>, browser: { hid: boolean; fullscreen: boolean }) {
  const script = page.match(/<script>([\s\S]*?)<\/script>/)![1];
  const parts: Record<string, { hidden: boolean }> = {};
  const part = (what: string) => (parts[what] ??= { hidden: false });
  let scale = 1, card = false;
  const steam = ['disconnected', 'unsupported'].map((state) => Object.assign(part(state), { dataset: { steam: state } }));
  const section = Object.assign(part('menu'), { querySelector: part, querySelectorAll: () => steam });
  const app = { querySelector: () => section, style: { setProperty: (_: string, value: number) => { scale = value; } } };
  runInNewContext(script, {
    URLSearchParams, JSON, addEventListener: () => {}, location: { search }, localStorage: { getItem: (key: string) => kept[key] ?? null },
    navigator: browser.hid ? { hid: {} } : {},
    document: {
      fullscreenEnabled: browser.fullscreen,
      getElementById: (id: string) => (id === 'app' ? app : { classList: { toggle: (_: string, hidden: boolean) => { card = !hidden; } } }),
    },
  });
  return {
    card, scale, menu: !parts.menu.hidden, badge: !parts['.badge'].hidden, fullscreen: !parts['[data-fullscreen]'].hidden,
    steam: steam.find((words) => !words.hidden)?.dataset.steam,
  };
}

describe('what the page knows of this player before the app is there', () => {
  const browser = { hid: true, fullscreen: true };

  it('is what the app says: the place an address opens at', () => {
    const plain = ['', '?sound', '?plain', '?perfLog=on', '?canyonWaves=true&rider=new'];
    for (const search of [...plain, ...[...STAGE_TOOLS, ...RIDE_FLAGS].flatMap((flag) => [`?${flag}`, `?inpage&${flag}=1`])]) {
      const start = pageStart(search);
      expect(firstLook(search, {}, browser), search).toMatchObject({ card: start !== 'menu', menu: start === 'menu' });
    }
    // A room's link opens on Multiplayer, not on the main menu.
    expect(roomCodeFromSearch('?room=KQW7ABCD')).toBe('KQW7ABCD');
    expect(firstLook('?room=KQW7ABCD', {}, browser)).toMatchObject({ card: false, menu: false });
    // The page's own list of switches (its meta tag) starts nothing.
    const switches = page.match(/name="breakline-switches"\s+content="([^"]*)"/)![1].trim().split(/\s+/).map((word) => word.split('=')[0]);
    expect(switches.filter((name) => ([...STAGE_TOOLS, ...RIDE_FLAGS, 'room'] as string[]).includes(name))).toEqual([]);
  });

  it('is what the app says: the size of the words, Start here, and the Steam Controller', () => {
    const kepts: Record<string, string>[] = [
      {},
      { [SETTINGS_KEY]: '{broken', [SCHOOL_KEY]: '7' },
      ...[0.5, 0.9, 1.25, 1.5, 9, '1.2'].map((uiScale) => ({ [SETTINGS_KEY]: JSON.stringify({ accessibility: { uiScale } }) })),
      ...LESSONS.map(({ id }) => ({ [SCHOOL_KEY]: JSON.stringify([id]) })),
      { [SETTINGS_KEY]: JSON.stringify({ seen: { steamController: true } }), [SCHOOL_KEY]: JSON.stringify(LESSONS.map(({ id }) => id)) },
      { [SETTINGS_KEY]: JSON.stringify({ seen: { steamController: 'yes' } }) },
    ];
    for (const kept of kepts) {
      for (const hid of [true, false]) {
        const storage = { getItem: (key: string) => kept[key] ?? null, setItem: () => {} };
        const settings = new SettingsStore(storage).value;
        const driver = new SteamControllerDriver({ hid: hid ? ({ addEventListener() {}, getDevices: async () => [] } as never) : undefined, page: undefined, every: () => {} });
        expect(firstLook('', kept, { hid, fullscreen: true }), JSON.stringify(kept)).toMatchObject({
          scale: settings.accessibility.uiScale,
          badge: !new SchoolProgress(storage).started,
          steam: steamStrip(driver.status, settings.seen.steamController),
        });
      }
    }
  });

  it('shows no Fullscreen where a browser has none', () => {
    expect(firstLook('', {}, { hid: true, fullscreen: false }).fullscreen).toBe(false);
    expect(firstLook('', {}, browser).fullscreen).toBe(true);
  });
});
