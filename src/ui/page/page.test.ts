import { readFileSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { LATER_FILMS, MENU_FILMS, menuFilms } from '../../../menuFilms';
import { BESIDE, DEV_TOOLS, devParam, gameSearch } from '../../devTools';
import { CHOICE_KEY, lastChoice } from '../../game/lastChoice';
import { SETTINGS_KEY, SettingsStore } from '../../game/Settings';
import { SURF_SPOTS } from '../../game/SurfConditions';
import { LESSONS } from '../../game/school/lessons';
import { SCHOOL_KEY, SchoolProgress } from '../../game/school/schoolProgress';
import { SteamControllerDriver } from '../../game/steam/SteamControllerDriver';
import { roomCodeFromSearch } from '../../net/roomCode';
import { RIDE_FLAGS, STAGE_TOOLS, pageStart } from '../../pageStart';
import { MENU_TILES, steamStrip } from '../MainMenu';
import { ICONS } from '../icons';
import { filmFor } from '../magazine/FilmFrame';
import { EN } from '../strings';

/*
 * The main menu stands in the page (index.html), once in each of its two looks, and the one that stays is brought to life by the app (MainMenu.ts). These hold
 * page and app together: what the app looks for is there, and what the page's own small scripts say is what the app says a moment later.
 */

const page = readFileSync('index.html', 'utf8');
const section = (kind: string) => page.slice(page.indexOf(`<section class="${kind}`), page.indexOf('</section>', page.indexOf(`<section class="${kind}`)));
const menu = section('screen screen-menu'), magazine = section('screen-menu bl-view');
const [lookScript, menuScript] = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, script]) => script);

describe('the main menu in the page', () => {
  it('holds every tile the app opens, in its order, each waiting until the app is there', () => {
    const tiles = [...menu.matchAll(/<button class="tile[^>]*data-tile="(\w+)"[^>]*>/g)];
    expect(tiles.map(([, id]) => id)).toEqual([...MENU_TILES]);
    for (const [tile] of tiles) expect(tile).toContain(' disabled>');
    expect(tiles.filter(([tile]) => tile.includes('data-nav-default')).map(([, id]) => id)).toEqual(['surf']);
  });

  it('holds the strip the app wakes, with the words the app changes them to', () => {
    expect(menu).toMatch(new RegExp(`data-fullscreen[^>]* disabled>\\s*<svg.*</svg><span>${EN['menu.fullscreen']}</span>`));
    const [, pressed, icon, label] = menu.match(/data-sound-toggle[^>]*aria-pressed="(\w+)">\s*(<svg.*<\/svg>)<span class="sound-label">([^<]*)</)!;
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
    // The magazine's own stills, one of which it brings instead; that one waits in a template, where no browser fetches it.
    expect(page).toMatch(/<template>\s*<img id="still" src="\/src\/ui\/page\/waves\.webp"/);
    for (const still of menuFilms().stills) expect(statSync(`public/films/${still}.webp`).size, still).toBeLessThan(80_000);
    // The sharp ones come later, one at a time.
    for (const still of menuFilms().sharp) expect(statSync(`public/films/sharp/${still}.avif`).size, still).toBeLessThan(350_001);
  });

  it('holds the same in the look of the magazine, awake but for the Wave Lab: a press is kept until the app is there', () => {
    const words = [...magazine.matchAll(/<button [^>]*data-tile="(\w+)"[^>]*>(?:<span>)?([^<]*)/g)], old = [...menu.matchAll(/data-tile="(\w+)"[\s\S]*?<\/svg><span>([^<]*)</g)];
    const named = (found: RegExpMatchArray[]) => Object.fromEntries(found.map(([, id, name]) => [id, name]));
    expect(named(words)).toEqual(named(old));
    expect(Object.keys(named(words)).sort()).toEqual([...MENU_TILES].sort());
    expect(words.filter(([word]) => / disabled>/.test(word)).map(([, id]) => id)).toEqual(['waveLab']);
    for (const kind of ['class="bl-word bl-word--lead is-focus"', 'data-nav-default']) expect(words.filter(([word]) => word.includes(kind)).map(([, id]) => id)).toEqual(['surf']);
    for (const kind of ['data-fullscreen', 'data-start-here', 'class="sound-label"', 'data-line', 'data-caption', 'data-strip']) expect(magazine.split(kind).length, kind).toBe(2);
    const steam = (from: string) => [...from.matchAll(/data-steam="(\w+)"[^>]*>([^<]*)</g)].map(([, state, says]) => [state, says]);
    expect(steam(magazine)).toEqual(steam(menu));
  });
});

/** The films as they were on 28 December 2026, and all six. The page must do with both, and with what is there now. */
const FIRST = ['canyon-dawn.webp', ...['canyon-midday', 'canyon-sunset', 'pool-midday'].flatMap((name) => [`${name}.webp`, `${name}.mp4`])];
const [now, first, all] = [menuFilms(), menuFilms((file) => FIRST.includes(file)), menuFilms(() => true)];

/** The page's first script, run on a page of names only: the look it gives the menus, and what stands behind them. */
function look(search: string, kept: Record<string, string> = {}, stills: readonly string[] = now.stills) {
  const gone: string[] = [], data: Record<string, string> = {}, classes: string[] = [], pictures: { src?: string }[] = [];
  const frame = { dataset: { stills: stills.join(' ') } as Record<string, string>, remove: () => { gone.push('frame'); }, append: (picture: object) => { pictures.push(picture); } };
  const today = { remove: () => { gone.push('today'); }, replaceWith: () => {} };
  runInNewContext(lookScript, {
    URLSearchParams, JSON, Object, location: { search }, localStorage: { getItem: (key: string) => kept[key] ?? null }, Image: class { dataset = {}; },
    document: {
      getElementById: (id: string) => (id === 'frame' ? frame : { dataset: data, classList: { add: (...names: string[]) => { classes.push(...names); } }, querySelector: () => today }),
      querySelector: () => ({ content: page.match(/name="breakline-switches"\s+content="([^"]*)"/)![1] }),
    },
  });
  return { ...data, gone, classes, picture: pictures[0]?.src, shows: frame.dataset.shows };
}

describe('the look of the menus', () => {
  const switches = page.match(/name="breakline-switches"\s+content="([^"]*)"/)![1].trim().split(/\s+/).join('&');

  it("is the one the game's switches say, before any script file has come", () => {
    expect(page).toContain(`'${[...BESIDE].join(' ')}'.split(' ')`);
    const seen = new Set<boolean>();
    for (const search of ['', '?', '?sound', '?room=KQW7ABCD', '?behind=live&glow', '?plain', '?rider=new', '?menuLook=magazine', '?menuLook=today', '?menuLook=today&sound', '?plain&menuLook=magazine', '?physical']) {
      const own = devParam('menuLook', gameSearch(search, switches), true) === 'magazine';
      seen.add(own);
      expect(look(search), search).toMatchObject(own ? { look: 'magazine', behind: 'still', gone: ['today'], classes: ['bl', 'bl-app'] } : { gone: ['frame'], classes: [], picture: undefined });
    }
    expect(seen.size).toBe(2);
  });

  it('opens on the sea of the break and the hour chosen last, as the app does', () => {
    const kepts = ['null', '{broken', '7', ...['canyon', 'pool', 'reef'].flatMap((spot) => ['dawn', 'midday', 'sunset', 'night'].map((time) => JSON.stringify({ spot, conditions: { time } })))];
    for (const { stills } of [now, first, all]) for (const kept of kepts) {
      const choice = lastChoice({ getItem: () => kept }), film = filmFor(choice, stills);
      expect(stills).toContain(film);
      expect(look('?menuLook=magazine', { [CHOICE_KEY]: kept }, stills), kept).toMatchObject({ blLight: choice.conditions.time, shows: film, picture: `films/${film}.webp` });
    }
  });

  it('names a film for each break and hour, and only those that are there', () => {
    expect(page).toContain('data-stills="%STILLS%" data-films="%FILMS%" data-sharp="%SHARP%" data-version="%FILMS_VERSION%"');
    expect([...MENU_FILMS].sort()).toEqual(SURF_SPOTS.flatMap((spot) => ['dawn', 'midday', 'sunset'].map((hour) => `${spot}-${hour}`)).sort());
    expect(first).toEqual({ stills: ['canyon-dawn', 'canyon-midday', 'canyon-sunset', 'pool-midday'], films: ['canyon-midday', 'canyon-sunset', 'pool-midday'], sharp: [] });
    const nine = [...MENU_FILMS, ...LATER_FILMS];
    expect(all).toEqual({ stills: nine, films: nine, sharp: nine });
    // A later film goes with the first of its hour, never alone.
    expect(menuFilms((file) => file !== 'canyon-dawn.mp4').films).toEqual([...MENU_FILMS, ...LATER_FILMS].filter((name) => !name.startsWith('canyon-dawn')));
    const css = readFileSync('src/ui/magazine/pages.css', 'utf8');
    for (const film of LATER_FILMS) {
      expect(MENU_FILMS).toContain(film.replace(/-\d$/, ''));
      expect(css, `${film}: which third of it is empty, behind "Your surfer"?`).toContain(`.bl-film > [data-film$='${film.slice(-2)}']`);
    }
    // A film without its still is not named: the still comes first, always.
    expect(menuFilms((file) => file.endsWith('.mp4'))).toEqual({ stills: [], films: [], sharp: [] });
    // Nor is a sharp film without its sharp picture, or the other way round.
    for (const one of ['sharp/pool-dawn.mp4', 'sharp/pool-dawn.avif']) expect(menuFilms((file) => file !== one)).toEqual({ ...all, sharp: nine.filter((name) => name !== 'pool-dawn') });
    for (const film of now.films) expect(statSync(`public/films/${film}.mp4`).size, film).toBeLessThan(7_000_000);
    for (const film of now.sharp) expect(statSync(`public/films/sharp/${film}.mp4`).size, film).toBeLessThan(15_000_001);
    for (const spot of SURF_SPOTS) expect(now.stills).toContain(`${spot}-midday`);
    // The tool that makes them knows the same names.
    const tool = readFileSync('docs/style/tools/menu-films.mjs', 'utf8');
    for (const film of MENU_FILMS) expect(tool).toContain(`'${film}': `);
  });
});

/** The page's second script, run on a page of names only. */
function firstLook(search: string, kept: Record<string, string>, browser: { hid: boolean; fullscreen: boolean }, own = false) {
  const parts: Record<string, { hidden: boolean }> = {};
  const part = (what: string) => (parts[what] ??= { hidden: false });
  let scale = 1, card = false;
  const steam = ['disconnected', 'unsupported'].map((state) => Object.assign(part(state), { dataset: { steam: state } }));
  type Click = (event: { target: { closest(selector: string): { dataset: DOMStringMap } | null } }) => void;
  const section = Object.assign(part('menu'), {
    dataset: {} as DOMStringMap, onclick: undefined as Click | undefined,
    addEventListener(_type: string, press: Click) { this.onclick = press; },
    querySelector: (what: string) => Object.assign(part(what), { prepend() {}, focus() {} }), querySelectorAll: () => steam,
  });
  const app = { dataset: { look: own ? 'magazine' : 'today' }, querySelector: (what: string) => (what === (own ? '.bl-home' : '.screen') ? section : { remove: () => {} }), style: { setProperty: (_: string, value: number) => { scale = value; } } };
  runInNewContext(menuScript, {
    URLSearchParams, JSON, addEventListener: () => {}, location: { search }, localStorage: { getItem: (key: string) => kept[key] ?? null },
    navigator: browser.hid ? { hid: {} } : {},
    document: {
      fullscreenEnabled: browser.fullscreen,
      getElementById: (id: string) => (id === 'app' ? app : { children: [{}, {}], classList: { toggle: (_: string, hidden: boolean) => { card = !hidden; } } }),
    },
  });
  return {
    press: (selector: string, dataset: DOMStringMap) => {
      section.onclick?.({ target: { closest: what => what === selector ? { dataset } : null } });
      return section.dataset;
    },
    card, scale, menu: !parts.menu.hidden, badge: !parts['[data-start-here]'].hidden, fullscreen: !parts['[data-fullscreen]'].hidden,
    steam: steam.find((words) => !words.hidden)?.dataset.steam,
  };
}

describe('what the page knows of this player before the app is there', () => {
  const browser = { hid: true, fullscreen: true };

  it.each([true, false])('keeps early Sound separately and disables controls needing a live press (magazine %s)', own => {
    const { press } = firstLook('', {}, browser, own);
    expect(own ? magazine : menu).toMatch(/data-sound-toggle data-nav aria-pressed="false">/);
    if (own) press('[data-tile]', { tile: 'surf' });
    const kept = press('[data-sound-toggle]', { soundToggle: '' });
    expect(kept.soundPressed).toBeDefined();
    for (const attr of ['data-fullscreen', 'data-steam="disconnected"']) {
      expect(own ? magazine : menu).toMatch(new RegExp(attr + '[^>]* disabled>'));
      press('[' + attr + ']', {});
    }
    if (own) expect(kept.pressed).toBe('surf');
    expect(kept.soundPressed).toBeDefined();
  });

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
