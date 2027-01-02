import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAP_CHOICES } from './MultiplayerScreen';
import { endingLine } from './LogbookScreen';
import { t } from './strings';
import { SettingsStore, defaultSettings, type Detection } from '../game/Settings';
import { AutoBenchmark, PRESETS } from '../game/Graphics';
import { LessonFlow } from '../game/school/lessonFlow';
import { LESSONS } from '../game/school/lessons';
import { Controls } from '../game/Controls';
import { AudioEngine } from '../audio/AudioEngine';
import { Magazine } from './magazine/Magazine';
import { MenuFilm } from './behindMenu';
import { App, type GameHost } from './App';
import { FrameRate } from './FrameRate';
import { ScreenStack, type ScreenId } from './ScreenStack';

/** The performance log's note, as an App with these settings writes it at this address. */
function note(search: string, slowBoard: boolean, bodyMoves = true, bigWaveLight = true, boardWater = true, newFoam = true): string {
  vi.stubGlobal('location', { search });
  vi.stubGlobal('window', { location: { search }, innerWidth: 1600, innerHeight: 900, devicePixelRatio: 2 });
  vi.stubGlobal('document', { querySelector: () => null });
  const value = defaultSettings();
  value.gameplay.slowBoard = slowBoard;
  value.gameplay.bodyMoves = bodyMoves;
  value.graphics.bigWaveLight = bigWaveLight;
  value.graphics.boardWater = boardWater;
  value.graphics.newFoam = newFoam;
  return (App.prototype as unknown as { perfNote(): string }).perfNote.call({ settings: { value } });
}

describe('whether the menus say that the big-wave light has one sun', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('no longer, once dawn and sunset have a light of their own', () => {
    const says = (search: string, on = true) => {
      vi.stubGlobal('location', { search });
      const value = defaultSettings();
      value.graphics.bigWaveLight = on;
      return (App.prototype as unknown as { bigWaveLight(): boolean }).bigWaveLight.call({ settings: { value } });
    };
    expect([says('?waterMood=bold&mediumLight=on'), says('?waterMood=bold&mediumLight=on', false), says('?waterMood=bold&mediumLight=on&moodHours=on')]).toEqual([true, false, false]);
  });
});

describe("the performance log's note", () => {
  afterEach(() => vi.unstubAllGlobals());

  it('says what the slow-board row is set to, only with its switch in the address', () => {
    expect(note('?rider=new&slowBoard=square', true)).toContain(' · slow board on');
    expect(note('?rider=new&slowBoard=square', false)).toContain(' · slow board off');
    expect(note('?rider=new', true)).not.toContain('slow board');
  });

  it("says what the row of the surfer's new movements is set to, only with its switch in the address", () => {
    expect(note('?rider=new&bodyMoves=clips', true, true)).toContain(' · body moves on');
    expect(note('?rider=new&bodyMoves=clips', true, false)).toContain(' · body moves off');
    expect(note('?rider=new', true, true)).not.toContain('body moves');
  });

  it("says what the row of the Canyon's big-wave light is set to, only with its switch in the address", () => {
    expect(note('?waterMood=bold', true)).toContain(' · big-wave light on');
    expect(note('?waterMood=bold', true, true, false)).toContain(' · big-wave light off');
    expect(note('?rider=new', true)).not.toContain('big-wave light');
  });

  it('says what the row of the water round the board is set to, with either of its switches in the address', () => {
    expect(note('?boardGroove=on&boardDrops=on', true)).toContain(' · water round the board on');
    expect(note('?boardDrops=on', true, true, true, false)).toContain(' · water round the board off');
    expect(note('?boardGroove=on', true, true, true, false)).toContain(' · water round the board off');
    expect(note('?boardGroove=off', true)).not.toContain('water round the board');
  });

  it('says what the row of the new foam is set to, only with its switch in the address', () => {
    expect(note('?foamEngine=on', true)).toContain(' · new foam on');
    expect(note('?foamEngine=on', true, true, true, true, false)).toContain(' · new foam off');
    expect(note('?rider=new', true)).not.toContain('new foam');
  });

  it('says how much the board splashes, only with its switch in the address', () => {
    expect(note('?boardSplash=engine', true)).toContain(' · splash less');
    expect(note('?rider=new', true)).not.toContain(' · splash ');
  });
});

describe("the telemetry's frames", () => {
  /** One frame after the other, 40 ms apart, of an App on this screen; what the panel was told, in turn. */
  function told(screen: 'ride' | 'beach' | 'pause' | 'settings', { shown = true, covered = false, pace = 1 } = {}) {
    const update = vi.fn(), game = { picturesDrawn: 0, rideStatus: { speed: 9 } };
    const app = { telemetry: { root: { isConnected: shown }, update }, covered, game, frameRate: new FrameRate(), stack: { current: screen }, settings: { value: defaultSettings() } };
    for (let i = 0; i < 60; i += 1) {
      (App.prototype as unknown as { telemetryFrame(intervalMs: number, seaTime?: number): void }).telemetryFrame.call(app, 40, i * 0.04 * pace);
      game.picturesDrawn += 1;
    }
    return { app, calls: update.mock.calls };
  }

  it("tells the pictures drawn and the surfer's speed as the ride display does, four times a second at most", () => {
    const { calls } = told('ride');
    expect(calls.at(-1)).toEqual([expect.closeTo(25, 5), '32 km/h']);
    expect(calls.length).toBeLessThanOrEqual(10);
  });

  it('counts a sea that falls behind, in a ride and on the walk: 25 pictures a second at 80 % are 20', () => {
    expect(told('ride', { pace: 0.8 }).calls.at(-1)).toEqual([expect.closeTo(20, 5), '32 km/h']);
    expect(told('beach', { pace: 0.8 }).calls.at(-1)).toEqual([expect.closeTo(20, 5), undefined]);
  });

  it('tells no speed on the beach walk', () => {
    expect(told('beach').calls.at(-1)).toEqual([expect.closeTo(25, 5), undefined]);
  });

  it('leaves the last figures over a sea that stands still', () => {
    expect(told('pause').calls).toEqual([]);
    expect(told('settings').calls).toEqual([]);
  });

  it('counts nothing while the panel is off the screen (a pause, a menu) or a scene is being loaded', () => {
    for (const { app, calls } of [told('ride', { shown: false }), told('ride', { covered: true })]) {
      expect(calls).toEqual([]);
      expect([app.frameRate.fps, app.frameRate.seaSpeed]).toEqual([undefined, undefined]);
    }
  });
});

describe('out of the pause', () => {
  /** An App in the pause over a ride, and what it did, in turn. `home()`: the magazine's picture has come back to its place. */
  const paused = (magazine: boolean, lessonOverlay?: 'card') => {
    const did: string[] = [], stack = new ScreenStack('ride');
    let home = () => {};
    stack.push('pause');
    const menuInput = { active: true }, app = Object.create(App.prototype) as App;
    Object.assign(app, {
      stack, lessonOverlay, menuInput, show: () => { did.push(stack.current); }, magazine: magazine ? { leave: (then: () => void) => { did.push('the picture glides'); home = then; } } : undefined,
    });
    return { app, did, stack, menuInput, home: () => home() };
  };

  it('goes on at once in the old look', () => {
    const { app, did } = paused(false);
    app.back();
    expect(did).toEqual(['ride']);
  });

  it('in the magazine only once the picture is back, and no key counts until then', () => {
    const { app, did, menuInput, home } = paused(true);
    app.back();
    expect(did).toEqual(['the picture glides']);
    expect(menuInput.active).toBe(false);
    home();
    expect(did).toEqual(['the picture glides', 'ride']);
  });

  it('stays where the game went meanwhile, as when a room closes', () => {
    const { app, did, stack, home } = paused(true);
    app.back();
    stack.reset('menu');
    home();
    expect([did, stack.current]).toEqual([['the picture glides'], 'menu']);
  });

  it("goes straight to a lesson's explanation, where the picture stays put", () => {
    const { app, did } = paused(true, 'card');
    app.back();
    expect(did).toEqual(['ride']);
  });
});

describe("one step back from a lesson's paper", () => {
  /** An App in a lesson with something of it over the wave. */
  const reading = (lessonOverlay: 'card' | 'pass' | 'howto', state: 'card' | 'attempt' | 'passed', magazine = true) => {
    const did: string[] = [], stack = new ScreenStack('lesson'), app = Object.create(App.prototype) as App;
    Object.assign(app, {
      stack, lessonOverlay, lessonFlow: { state }, menuInput: { active: true }, show: () => { did.push(`${stack.current}, ${(app as unknown as { lessonOverlay?: string }).lessonOverlay ?? 'riding'}`); },
      toSchool: () => { did.push('lessons'); }, magazine: magazine ? { leave: (then: () => void) => { did.push('the picture glides'); then(); } } : undefined,
    });
    app.back();
    return did;
  };

  it('leads to the list of lessons before an attempt and after a pass', () => {
    expect(reading('card', 'card')).toEqual(['lessons']);
    expect(reading('pass', 'passed')).toEqual(['lessons']);
  });

  it('leads to the wave that is being ridden', () => {
    expect(reading('card', 'attempt')).toEqual(['the picture glides', 'lesson, riding']);
    expect(reading('howto', 'attempt')).toEqual(['the picture glides', 'lesson, riding']);
  });

  it('does nothing in the old look', () => {
    expect(reading('card', 'card', false)).toEqual([]);
  });
});

describe("the camera at a lesson's start", () => {
  /** What the game is asked for when this happens in a lesson. */
  const asked = async (what: (app: App) => Promise<void>, more = {}) => {
    const did: unknown[] = [], app = Object.create(App.prototype) as App;
    Object.assign(app, {
      lessonStart: 'pocket', lessonFlow: { state: 'passed', start() {}, retry: () => true }, show() {},
      host: { school: { restart: async (...how: unknown[]) => { did.push(how); } } }, ...more,
    });
    await what(app);
    return did;
  };
  const popUp = LESSONS.find(({ id }) => id === 'popUp')!;

  it('is the next lesson\'s own, "Again" keeps the one there is, and a miss lets the camera travel', async () => {
    expect(await asked((app) => app['switchLesson'](popUp))).toEqual([['caught', 'front']]);
    expect(await asked((app) => app['againLesson']())).toEqual([['pocket', 'kept']]);
    expect(await asked((app) => app['beginAttempt'](), { lessonFresh: false })).toEqual([['pocket', 'kept']]);
    expect(await asked((app) => app['restartAttempt']())).toEqual([['pocket', undefined]]);
  });

  it('is not touched where the wave still stands as it was placed', async () => {
    expect(await asked((app) => app['beginAttempt'](), { lessonFresh: true })).toEqual([]);
  });
});

describe('Settings opened from a pause', () => {
  /** One step back from them: what is shown then, and the word the mark was put on. */
  const back = ({ magazine = true, online = false, over = 'ride' as ScreenId } = {}) => {
    const did: string[] = [], stack = new ScreenStack(over), app = Object.create(App.prototype) as App;
    stack.push('pause'); stack.push('settings');
    Object.assign(app, {
      stack, online: online ? {} : undefined, show: () => { did.push(stack.current); },
      magazine: magazine ? Object.create(Magazine.prototype) as Magazine : undefined,
      ui: { querySelector: (name: string) => ({ focus: () => { did.push(name); } }) },
    });
    app.back();
    return did;
  };

  it('leads back to the pause, with the mark on the word that led away', () => {
    for (const over of ['ride', 'beach', 'lesson', 'wavelab'] as const) expect(back({ over })).toEqual(['pause', '[data-focus-key="settings"]']);
  });

  it('keeps the old way in a room and in the old look', () => {
    expect(back({ online: true })).toEqual(['pause']);
    expect(back({ magazine: false })).toEqual(['pause']);
  });
});

describe("the menu's waves before a test (`?autoThirty=on`)", () => {
  const saved: Detection = { preset: 'low', water: 'accurate', lowPerformance: false, adapter: 'M1' };
  /** What the menu's waves start with: their spot, and the result the settings then hold. */
  const open = async (autoThirty: boolean, detected: Detection | undefined) => {
    const settings = new SettingsStore(undefined, defaultSettings());
    settings.setDetected(detected);
    const starts: { spot: string; detected?: Detection }[] = [];
    const app = Object.create(App.prototype) as Record<string, unknown>;
    Object.assign(app, {
      autoThirty, settings, adapter: 'M1', root: { classList: { add() {}, remove() {}, contains: () => true } }, loading: { classList: { contains: () => true } }, stack: { base: 'menu' }, surfChoice: { spot: 'pool', conditions: { time: 'midday' } }, prepareSoon() {}, way: { state: 'coming' }, behind: 'live', film: { show() {} },
      host: { setCovered() {}, prepareRide: async () => true, showBackdrop: async (spot: string) => { starts.push({ spot, detected: settings.value.detected }); return true; } },
    });
    app.backdropSpot = 'canyon';
    for (let i = 0; i < 12; i += 1) await (app as unknown as { openBackdrop(): Promise<void> }).openBackdrop();
    return { starts, app, settings };
  };

  it('shows the Canyon, running and not held still by the old result, and keeps that result for a menu left early', async () => {
    const { starts, app, settings } = await open(true, saved);
    expect(starts.every((start) => start.spot === 'canyon' && start.detected === undefined)).toBe(true);
    expect(app.earlier).toEqual(saved);
    (app as unknown as { take(result: Detection): void }).take(app.earlier as Detection);
    expect(settings.value.detected).toEqual(saved);
    expect(settings.value.graphics.waterLook).toBe('classic');
  });

  it('tests on the Canyon even with the pool chosen, and shows the chosen break when no test is due', async () => {
    for (const { starts } of [await open(false, saved), await open(true, { ...saved, triedThirty: true })]) {
      expect(starts.every((start) => start.detected?.preset === 'low' && start.spot === 'pool')).toBe(true);
    }
    expect(new Set((await open(false, undefined)).starts.map((start) => start.spot))).toEqual(new Set(['canyon']));
  });
});

describe('behind the menus', () => {
  const conditions = { swell: 'big', time: 'sunset' };
  const RIDE = `ride ${JSON.stringify(['canyon', conditions, 7, undefined])}`, WHOLE = `ride ${JSON.stringify(['canyon', conditions, 7, defaultSettings().gameplay.defaultCamera])}`, WAVES = 'waves "sunset"';
  afterEach(() => { vi.useRealTimers(); });
  const settled = () => vi.advanceTimersByTimeAsync(0);
  const rest = () => vi.advanceTimersByTimeAsync(600);
  const page = (behind: 'live' | 'still', tested: boolean | 'old' = true, autoThirty = false, spot = 'canyon') => {
    vi.useFakeTimers();
    const done: string[] = [], waves: string[] = [], classes = new Set<string>(), rides: ((ready: boolean) => void)[] = [];
    let card = false, covered = false, sounds = 0;
    const settings = new SettingsStore(undefined, defaultSettings());
    if (tested === 'old') {
      settings.setDetected({ preset: 'low', water: 'fast', lowPerformance: false, adapter: 'old' });
      settings.update('graphics', PRESETS.low);
    } else if (tested) settings.setDetected({ triedThirty: autoThirty || undefined, preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'M1' });
    const film = { src: '', paused: false, dataset: { src: '/film.webm' } as DOMStringMap, play: async () => { done.push('film'); }, pause: () => { done.push('film rests'); } };
    const app = Object.create(App.prototype) as Record<string, unknown> & {
      openBackdrop(): Promise<void>; prepareRide(whole: boolean): Promise<void>; setScene(): void; take(result: Detection): void;
      choose(choice: { spot: string; conditions: typeof conditions }): void; prepareSoon(): void; redetect(): void; frame(ms: number, status: unknown): void;
    };
    Object.assign(app, {
      autoThirty, showLowPerformanceNotice: vi.fn(), tellSlowSea() {}, menuInput: { poll() {} }, controls: {}, controllerStatus: {}, telemetryFrame() {},
      behind, film: new MenuFilm(film), rested: false, mendFrom: 0, haltShown: false, settings, adapter: 'M1', stack: { base: 'menu', current: 'menu', stack: [] },
      root: { classList: { add: (name: string) => classes.add(name), remove: (name: string) => classes.delete(name), contains: (name: string) => classes.has(name) } },
      loading: { classList: { contains: () => !card } }, surfChoice: { spot, conditions }, seed: 7, way: { state: 'ready' }, sound: { frame() {}, music: { menu() {} }, fetchRecordings: () => { sounds += 1; } },
      host: {
        soundFrame() {}, backdropRunning: true, lab: { input: {} }, setPaused() {}, setCovered: (is: boolean) => { covered = is; },
        prepareRide: (...ride: unknown[]) => { done.push(`ride ${JSON.stringify(ride)}`); return new Promise<boolean>((resolve) => rides.push(resolve)); },
        showBackdrop: async (spot: string, time: string) => { waves.push(spot); done.push(`waves ${JSON.stringify(time)}`); return true; },
      },
    });
    settings.subscribe((_, change) => {
      if (change === 'graphics' || change === 'gameplay' || (autoThirty && change === 'detected')) app.prepareSoon();
    });
    let time = 0;
    void app.openBackdrop();
    return {
      app, settings, done, waves, film,
      choose: (spot: string, light = conditions.time) => app.choose({ spot, conditions: { ...conditions, time: light } }),
      // At 20 ms a frame, each trial takes 30 warm-up frames and 300 measured frames.
      frames: (count: number, rate = 1, ms = 20, compute = 'gpu') => {
        for (let i = 0; i < count; i++) app.frame(ms, { compute, stepMs: 8, seaTime: time += rate * ms / 1000 });
      },
      card: (shown: boolean) => { card = shown; }, get covered() { return covered; }, get sounds() { return sounds; }, get picture() { return classes.has('is-scene-pending'); },
      ready: async (ok = true) => { rides.shift()!(ok); await settled(); },
    };
  };

  it("the next ride is made ready first, all of it, and then the menu's waves come, at that break and in its light", async () => {
    const menu = page('live');
    expect([menu.done, menu.covered, menu.picture, menu.sounds]).toEqual([[WHOLE], true, true, 0]);
    await menu.ready();
    expect([menu.done, menu.covered, menu.picture, menu.sounds]).toEqual([[WHOLE, WAVES], false, false, 1]);
    // Over the waves only its sea: the picture is theirs.
    void menu.app.prepareRide(false);
    expect(menu.done.at(-1)).toBe(RIDE);
  });

  it('no waves are made while a ride is on its way, and they come if that ride does not', async () => {
    for (const kind of ['live', 'still'] as const) {
      const menu = page(kind);
      menu.card(true);
      await menu.ready();
      expect(menu.done).toEqual([WHOLE]);
      expect(menu.app.scene).toBeUndefined();
      // The line is still the ride's: the sounds wait until it has begun.
      expect(menu.sounds).toBe(0);
    }
  });

  it('a still stays, the game rests behind it once the ride is ready, and only then the film is fetched', async () => {
    const menu = page('still');
    await menu.ready();
    expect([menu.done, menu.covered, menu.picture]).toEqual([[WHOLE, 'film'], true, true]);
    // The ride begins: its own picture, and the film rests.
    (menu.app.stack as { base: string }).base = 'ride';
    menu.app.setScene();
    expect([menu.done.at(-1), menu.covered, menu.picture]).toEqual(['film rests', false, false]);
    // Back in the menu: the picture and the film at once, and the next ride behind them.
    (menu.app.stack as { base: string }).base = 'menu';
    void menu.app.openBackdrop();
    expect([menu.done.slice(-2), menu.covered, menu.picture]).toEqual([['film', WHOLE], true, true]);
  });

  it('clears an old card’s Low verdict before the first ride and waves', async () => {
    const menu = page('live', 'old');
    expect(menu.done).toEqual([WHOLE]);
    expect(menu.settings.value.detected).toBeUndefined();
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.medium);
    await rest();
    expect(menu.done).toEqual([WHOLE]);
    await menu.ready();
    expect(menu.app.detecting).toBe(true);
  });

  it.each(['still', 'live'] as const)('prepares again before testing on return to a %s menu', async (kind) => {
    const menu = page(kind, false);
    await menu.ready();
    menu.frames(100);
    const previous = menu.app.benchmark;
    const stack = menu.app.stack as { base: string };
    stack.base = menu.app.scene = 'ride';
    menu.app.setScene();
    stack.base = 'menu';
    menu.app.setScene();
    const steps = kind === 'still' ? [WHOLE, 'film', WAVES, 'film rests', 'film', WHOLE] : [WHOLE, WAVES, WHOLE];
    expect([menu.done, menu.app.detecting]).toEqual([steps, false]);
    await menu.ready();
    expect(menu.app.detecting).toBe(true);
    expect(menu.app.benchmark).not.toBe(previous);
  });

  it('ignores a superseded ride even during the next choice’s delay', async () => {
    const menu = page('live', false);
    menu.choose('pool');
    await menu.ready();
    expect(menu.done).toEqual([WHOLE]);
    await rest();
    menu.choose('canyon', 'dawn');
    await rest();
    await menu.ready();
    expect(menu.done).toEqual([WHOLE, WHOLE.replace('canyon', 'pool'), WHOLE.replace('sunset', 'dawn')]);
    expect(menu.app.detecting).toBe(false);
    await menu.ready();
    expect([menu.done.at(-1), menu.app.detecting]).toEqual(['waves "dawn"', true]);
  });

  it('keeps late waves covered until the newest ride and its waves are ready', async () => {
    const menu = page('live', false);
    let finish!: (shown: boolean) => void;
    const game = menu.app.host as GameHost;
    const show = game.showBackdrop;
    game.showBackdrop = () => new Promise((resolve) => { finish = resolve; });
    await menu.ready();
    menu.choose('pool', 'dawn');
    await rest();
    finish(true);
    await settled();
    expect([menu.covered, menu.app.detecting]).toEqual([true, false]);
    game.showBackdrop = show;
    await menu.ready();
    expect([menu.done.at(-1), menu.covered, menu.app.detecting]).toEqual(['waves "dawn"', false, true]);
  });

  it.each(['still', 'live'] as const)('drops High and prepares on Medium over a %s menu', async (kind) => {
    const menu = page(kind, false);
    await menu.ready();
    menu.frames(330);
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.high);
    menu.choose('pool');
    expect(menu.app.detecting).toBe(false);
    expect(menu.settings.value.detected).toBeUndefined();
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.medium);
    menu.settings.update('gameplay', { stance: 'goofy' });
    await rest();
    const still = kind === 'still';
    expect(menu.covered).toBe(still);
    expect(menu.done.at(-1)).toBe((still ? WHOLE : RIDE).replace('canyon', 'pool'));
    menu.frames(700);
    expect(menu.settings.value.detected).toBeUndefined();
    await menu.ready();
    expect(menu.done.filter((step) => step === WAVES)).toHaveLength(still ? 2 : 1);
    expect(menu.covered).toBe(false);
    menu.frames(329);
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.medium);
    menu.frames(1);
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.high);
  });

  it('keeps the trial through its own settings changes and a repeated choice', async () => {
    const menu = page('live', false);
    await menu.ready();
    menu.frames(330);
    menu.choose('canyon');
    await rest();
    expect(menu.done).toEqual([WHOLE, WAVES]);
    menu.frames(329);
    expect(menu.settings.value.detected).toBeUndefined();
    menu.frames(1);
    expect(menu.settings.value.detected?.preset).toBe('high');
    await rest();
    expect(menu.done).toEqual([WHOLE, WAVES, RIDE]);
  });

  it('tests once even if the new ride fails to prepare', async () => {
    const menu = page('still', false);
    await menu.ready();
    menu.frames(120);
    menu.choose('pool');
    expect(menu.app.detecting).toBe(false);
    await rest();
    await menu.ready(false);
    await rest();
    expect(menu.app.detecting).toBe(true);
    menu.frames(329);
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.medium);
    menu.frames(331);
    await rest();
    await menu.ready(false);
    await rest();
    expect(menu.app.detecting).toBe(false);
    expect(menu.done.filter((step) => step === WAVES)).toHaveLength(2);
    expect(menu.done.filter((step) => step.startsWith('ride'))).toHaveLength(3);
  });

  it('waits for a new choice on Re-detect, then tests live waves at once on a ready ride', async () => {
    const menu = page('live');
    await menu.ready();
    menu.choose('pool');
    menu.app.redetect();
    expect(menu.app.detecting).toBe(false);
    await rest();
    await menu.ready();
    expect(menu.app.detecting).toBe(true);
    menu.app.take({ preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'M1' });
    await rest();
    await menu.ready();
    menu.app.redetect();
    expect(menu.app.detecting).toBe(true);
  });

  describe('when the waves there break down', () => {
    const breaks = (menu: ReturnType<typeof page>, broke = true) => { (menu.app.host as { seaBroke: boolean }).seaBroke = broke; };
    /** The menu, its waves up; and what a fresh sea does: it comes whole. */
    const waves = async (kind: 'live' | 'still', tested = true) => {
      const menu = page(kind, tested), say = vi.fn(), game = menu.app.host as GameHost, show = game.showBackdrop;
      Object.assign(menu.app, { showNotice: say });
      await menu.ready();
      menu.done.length = 0;
      game.showBackdrop = async (...how) => { breaks(menu, false); return show(...how); };
      return { menu, say, game };
    };

    it('the picture stands there at once, and new ones come without a word', async () => {
      const { menu, say } = await waves('live');
      breaks(menu);
      menu.frames(1);
      expect([menu.picture, menu.covered]).toEqual([true, true]);
      await settled();
      expect([menu.done, menu.picture, menu.covered, say.mock.calls]).toEqual([[WAVES], false, false, []]);
    });

    it('once a minute at most; until then the picture stays', async () => {
      const { menu } = await waves('live');
      for (let i = 0; i < 2; i += 1) {
        breaks(menu);
        menu.frames(3);
        await settled();
      }
      expect([menu.done, menu.picture]).toEqual([[WAVES], true]);
      await vi.advanceTimersByTimeAsync(59_000);
      menu.frames(1);
      expect(menu.done).toEqual([WAVES]);
      await vi.advanceTimersByTimeAsync(1_100);
      menu.frames(1);
      await settled();
      expect([menu.done, menu.picture]).toEqual([[WAVES, WAVES], false]);
    });

    it('and none come: the menu goes on over its picture', async () => {
      const { menu, say, game } = await waves('live');
      game.showBackdrop = async () => { throw new Error('the worker failed'); };
      breaks(menu);
      for (let i = 0; i < 5; i += 1) {
        menu.frames(1);
        await settled();
      }
      expect([menu.picture, menu.covered, say.mock.calls]).toEqual([true, true, []]);
      // Another break is made ready as ever, and with it come its waves.
      game.showBackdrop = async (spot) => { menu.done.push(spot); breaks(menu, false); return true; };
      menu.choose('pool');
      await rest();
      await menu.ready();
      expect([menu.done.at(-1), menu.picture]).toEqual(['pool', false]);
    });

    it('in the middle of the test of the graphics, behind a film: the ride is made ready again, the test begins anew and the film goes on', async () => {
      const { menu, say } = await waves('still', false);
      menu.frames(100);
      const test = menu.app.benchmark;
      expect(test).toBeDefined();
      breaks(menu);
      menu.frames(1);
      await menu.ready();
      expect([menu.done, menu.app.detecting, menu.app.benchmark === test, menu.film.paused, say.mock.calls]).toEqual([[WHOLE, WAVES], true, false, false, []]);
    });
  });

  it('restarts frozen Low waves for Re-detect without preparing again', async () => {
    const menu = page('live');
    await menu.ready();
    Object.assign(menu.app.host as GameHost, { backdropRunning: false });
    menu.app.redetect();
    await settled();
    expect(menu.done).toEqual([WHOLE, WAVES, WAVES]);
    expect(menu.app.detecting).toBe(true);
  });

  it('keeps settings changes while the ride is being prepared', async () => {
    const menu = page('still');
    menu.settings.update('gameplay', { defaultCamera: 'side' });
    await rest();
    expect(menu.done).toEqual([WHOLE, WHOLE.replace('front', 'side')]);
    await menu.ready();
    expect(menu.sounds).toBe(0);
    await menu.ready();
    expect(menu.sounds).toBe(1);
  });

  it('keeps the loading card ahead of the test during a live change', async () => {
    const menu = page('live', false);
    await menu.ready();
    menu.choose('pool');
    await rest();
    menu.card(true);
    await menu.ready(false);
    expect(menu.app.detecting).toBe(false);
    expect(menu.done).toEqual([WHOLE, WAVES, RIDE.replace('canyon', 'pool')]);
  });

  it('resumes a pending choice if Paddle out fails during the delay', async () => {
    const menu = page('live', false);
    await menu.ready();
    menu.choose('pool');
    menu.card(true);
    await rest();
    expect(menu.done).toEqual([WHOLE, WAVES]);
    menu.card(false);
    menu.app.setScene();
    await rest();
    expect(menu.done.at(-1)).toContain('"pool"');
    await menu.ready();
    expect(menu.app.detecting).toBe(true);
  });

  it('leaves the Canyon test first with autoThirty', async () => {
    const menu = page('still', false, true);
    await settled();
    const test = menu.app.benchmark;
    menu.choose('pool');
    await rest();
    expect(menu.done).toEqual([WAVES]);
    expect(menu.app.detecting).toBe(true);
    expect(menu.app.benchmark).toBe(test);
  });

  it('rebuilds waves for Re-detect', async () => {
    const menu = page('still', false);
    await menu.ready();
    const result = { preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'M1' } as const;
    menu.app.take(result);
    await rest();
    await menu.ready();
    menu.app.redetect();
    await settled();
    expect(menu.done.filter((step) => step === WAVES)).toHaveLength(2);
    expect([menu.app.detecting, menu.covered]).toEqual([true, false]);
    menu.app.take(result);
    expect(menu.covered).toBe(true);
  });

  it('plays the film as soon as the ride is ready while the test runs out of sight', async () => {
    const menu = page('still', false);
    expect(menu.done).toEqual([WHOLE]);
    await menu.ready();
    expect([menu.done, menu.covered, menu.picture]).toEqual([[WHOLE, 'film', WAVES], false, true]);
    menu.frames(330);
    menu.frames(330, 0.8);
    expect(menu.settings.value.detected?.preset).toBe('medium');
    expect([menu.covered, menu.picture]).toEqual([true, true]);
    await rest();
    await menu.ready();
    expect(menu.done).toEqual([WHOLE, 'film', WAVES, WHOLE]);
  });

  it('repeats a Low beside the film from warm-up, and Medium is then the most it can say', async () => {
    const menu = page('still', false);
    await menu.ready();
    menu.frames(200, 0.89);
    menu.film.paused = true;
    menu.frames(130, 0.89);
    expect(menu.settings.value.detected).toBeUndefined();
    expect(menu.done.at(-1)).toBe('film rests');
    expect(menu.film.dataset.plays).toBeUndefined();
    expect(menu.covered).toBe(false);
    menu.frames(329);
    expect([menu.settings.value.detected, menu.done.at(-1)]).toEqual([undefined, 'film rests']);
    menu.frames(1);
    expect(menu.settings.value.detected?.preset).toBe('medium');
    expect(menu.settings.value.graphics).toMatchObject(PRESETS.medium);
    expect(menu.done).toEqual([WHOLE, 'film', WAVES, 'film rests', 'film']);
    expect(menu.covered).toBe(true);
  });

  it('accepts a second Low and only then tells the player about late frames', async () => {
    const menu = page('still', false);
    await menu.ready();
    const late = () => { menu.frames(130); menu.frames(100, 1, 40); };
    late();
    expect(menu.app.showLowPerformanceNotice).not.toHaveBeenCalled();
    expect(menu.settings.value.detected).toBeUndefined();
    late();
    expect(menu.settings.value.detected).toMatchObject({ preset: 'low', lowPerformance: true });
    expect(menu.app.showLowPerformanceNotice).toHaveBeenCalledOnce();
    expect(menu.done.slice(-2)).toEqual(['film rests', 'film']);
  });

  it.each(['missing', 'blocked', 'live'] as const)('takes the first Low when the film never played (%s)', async (kind) => {
    const menu = page(kind === 'live' ? 'live' : 'still', false);
    if (kind === 'missing') delete menu.film.dataset.src;
    if (kind === 'blocked') menu.film.play = async () => { throw new Error('blocked'); };
    await menu.ready();
    menu.frames(330, 0.8);
    expect(menu.settings.value.detected?.preset).toBe('low');
    expect(menu.done).toEqual([WHOLE, WAVES]);
  });

  it.each(['playing', 'paused', 'reduced motion'])('repeats only for a playing magazine film (%s)', async (state) => {
    const menu = page('still', false);
    const playing = state === 'playing', film = { running: playing, show: vi.fn() };
    if (state === 'reduced motion') menu.settings.update('accessibility', { reducedMotion: true });
    menu.app.film = film;
    await menu.ready();
    expect(film.show).toHaveBeenLastCalledWith(state !== 'reduced motion', state === 'reduced motion', true);
    menu.frames(330, 0.8);
    expect(menu.app.detecting).toBe(playing);
    if (playing) {
      // The still alone, for the second measurement.
      expect(film.show).toHaveBeenLastCalledWith(false, true, true);
      film.running = false;
      menu.frames(330, 0.8);
      await settled();
      expect(film.show).toHaveBeenLastCalledWith(true, false, true);
    }
    expect(menu.settings.value.detected?.preset).toBe('low');
  });

  it('with autoThirty the film still waits for Re-detect and a Low is final', async () => {
    const menu = page('still', true, true);
    await menu.ready();
    menu.app.redetect();
    await settled();
    expect(menu.done).toEqual([WHOLE, 'film', WAVES, 'film rests']);
    menu.frames(330, 0.8, 20, 'cpu');
    expect(menu.settings.value.detected).toMatchObject({ preset: 'low', triedThirty: true });
    expect(menu.done.at(-1)).toBe('film');
  });

  it.each(['choice', 'ride', 'open'] as const)('drops the repeat and lets the film play again after a new %s', async (change) => {
    const menu = page('still', false);
    await menu.ready();
    menu.frames(330, 0.8);
    expect(menu.done.at(-1)).toBe('film rests');
    if (change === 'choice') {
      menu.choose('pool');
      expect(menu.done.at(-1)).toBe('film');
      await rest();
    } else if (change === 'ride') {
      const stack = menu.app.stack as { base: string };
      stack.base = menu.app.scene = 'ride';
      menu.app.setScene();
      stack.base = 'menu';
      menu.app.setScene();
    } else void menu.app.openBackdrop();
    expect(menu.app.detecting).toBe(false);
    expect(menu.done.at(-2)).toBe('film');
    expect(menu.settings.value.detected).toBeUndefined();
    await menu.ready();
    menu.frames(330, 0.8);
    expect(menu.done.at(-1)).toBe('film rests');
    expect(menu.settings.value.detected).toBeUndefined();
  });

  it.each(['ready', 'preparing'] as const)('rebuilds live pool waves for Re-detect with the ride %s', async (state) => {
    const menu = page('live', true, false, 'pool');
    await menu.ready();
    expect(menu.waves).toEqual(['pool']);
    if (state === 'preparing') {
      menu.choose('canyon');
      await rest();
    }
    menu.app.redetect();
    expect(menu.app.detecting).toBe(false);
    if (state === 'preparing') await menu.ready();
    await settled();
    expect(menu.waves).toEqual(['pool', 'canyon']);
    expect(menu.app.detecting).toBe(true);
  });
});

describe('the menu and loading card', () => {
  const opened: App[] = [];
  afterEach(() => {
    // What a page still fetches must not arrive in a later test.
    for (const app of opened.splice(0)) {
      app['disposeScreen']?.();
      app['magazine']?.frame.dispose();
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** The page's buttons, card and line. No scene or screen needs drawing. */
  function page(magazine = false, earlySound = false) {
    class Part extends EventTarget {
      constructor(readonly tag = '') { super(); }
      value = '';
      all(): Part[] { return [this, ...this.children.flatMap(child => child instanceof Part ? child.all() : [])]; }
      content = { firstElementChild: this };
      dataset: DOMStringMap = {};
      children: Part[] = [];
      style = { setProperty() {} };
      classes = new Set<string>();
      classList = {
        add: (name: string) => this.classes.add(name), remove: (name: string) => this.classes.delete(name),
        toggle: (name: string, on: boolean) => on ? this.classes.add(name) : this.classes.delete(name),
        contains: (name: string) => this.classes.has(name),
      };
      inert = false;
      disabled = false;
      hidden = false;
      textContent = '';
      focus = vi.fn();
      isConnected = true;
      className = '';
      attrs = new Map<string, string>();
      setAttribute(key: string, value: string) { this.attrs.set(key, value); }
      getAttribute(key: string) { return this.attrs.get(key); }
      click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
      getBoundingClientRect() { return {}; }
      decode() { return Promise.resolve(); }
      prepend(part: Part) { this.children.unshift(part); }
      find(test: (part: Part) => boolean): Part | undefined {
        if (test(this)) return this;
        for (const child of this.children) {
          const found = child instanceof Part && child.find(test);
          if (found) return found;
        }
      }
      remove() {}
      append(...parts: Part[]) { this.children.push(...parts); }
      replaceChildren(...parts: Part[]) { this.children = parts; }
      contains(item: Part) { return this.children.includes(item); }
      matches() { return false; }
      closest() { return null; }
      querySelector(selector: string) {
        if (selector === '.sound-label') return this.find(p => p.className === 'sound-label');
        if (selector === 'svg') return null;
        if (selector === 'video.is-on') return film.classes.has('is-on') ? film : null;
        return (selector.startsWith('[data-nav-default]') && this.find(p => p.dataset.navDefault !== undefined)) || button;
      }
      querySelectorAll(selector: string): Part[] {
        if (selector === 'video') return [film];
        if (selector === '[data-sound-toggle]') {
          const toggle = this.find(p => p.dataset.soundToggle !== undefined);
          return toggle ? [toggle] : [];
        }
        return selector === '[data-needs-game]' ? [lab, ...this.all().filter(p => p.dataset.needsGame !== undefined)] : [];
      }
    }
    const button = new Part(), lab = new Part(), ui = new Part(), loading = new Part(), root = new Part(), line = new Part();
    const frame = new Part();
    const film = Object.assign(new Part(), {
      paused: true, error: null as Error | null, load: vi.fn(() => { film.error = null; }),
      play: vi.fn(async () => { film.paused = false; }), pause: () => { film.paused = true; },
    });
    frame.dataset = { stills: 'canyon-sunset pool-midday', films: 'pool-midday', shows: 'canyon-sunset' };
    film.dataset.film = 'pool-midday';
    frame.append(film);
    if (magazine) Object.assign(root.dataset, { look: 'magazine', blLight: 'sunset' });
    if (earlySound) button.dataset.soundPressed = '';
    root.append(ui, loading);
    line.append(new Part(), new Part());
    const parts: Record<string, Part> = { app: root, frame, ui, loading, 'game-line': line };
    vi.stubGlobal('document', Object.assign(new EventTarget(), {
      getElementById: (id: string) => parts[id], querySelector: () => null, createElement: (tag: string) => new Part(tag), createElementNS: () => new Part(),
    }));
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('KeyboardEvent', class extends Event {});
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('location', { search: '' });
    const app = new App({} as never, new SettingsStore(undefined, defaultSettings()), { start: 'menu' });
    opened.push(app);
    const canvas = new Part(), stop = vi.fn(), close = vi.fn();
    const fail = async () => { throw new Error('worker failed'); };
    const game = {
      canvas, gl: { getExtension: () => null, getParameter: () => 'M1' }, setCovered() {}, setPaused() {}, setReducedMotion() {},
      lab: { input: {}, enter: fail }, school: { enter: fail }, startSurf: fail, startBeach: fail, startOnline: fail, leaveOnline() {},
      screens: { OnlineController: class { room = { code: 'ABCD2345' }; close = close; } }, stop,
    };
    Object.assign(app, { openBackdrop() {}, render: () => [button], welcomed: async () => 'welcomed' });
    app.attach(game as unknown as GameHost);
    app['way'].hear({ done: 1, total: 1, lost: false });
    if (!magazine) app['surfChoice'].spot = 'canyon';
    return { app, ui, root, frame, film, button, lab, canvas, stop, close, line, hidden: () => loading.classes.has('is-hidden') };
  }

  function magazinePages() {
    const { app, ui, button, root, frame } = page(true);
    app['render'] = id => id === 'menu' ? [button as unknown as Node] : App.prototype['render'].call(app, id);
    Object.assign(app['game'].screens, { SurferPreview: { create: () => undefined } });
    app['webGpuAsked'] = true;
    app['multiplayer'].webGpu = true;
    const keyed = (key: string) => ui.find(p => p.dataset.focusKey === key)!;
    const press = (label: string) => ui.find(p => p.tag === 'button' && (p.textContent === label || p.children[0]?.textContent === label))!;
    const write = (key: string, value: string) => {
      keyed(key).value = value;
      keyed(key).dispatchEvent(new Event('input'));
    };
    // Supply the positions a browser would measure. Both input devices use the magazine's step.
    vi.stubGlobal('HTMLInputElement', class {});
    const step = (items: typeof button[], from: number, direction: 'up' | 'down' | 'left' | 'right', across = false) => {
      items.forEach((item, i) => { item.getBoundingClientRect = () => ({ x: across ? i * 70 : 0, y: across ? 0 : i * 80, width: 60, height: 65 }); });
      return app['magazine']!.step(items as unknown as HTMLElement[], from, direction, false);
    };
    return { app, ui, root, frame, keyed, press, write, step };
  }

  it('takes a surfer from the Canyon page into the solo pool tube', async () => {
    const { app, keyed, press, ui } = magazinePages();
    app['surfChoice'].spot = 'canyon';
    const startSurf = vi.fn(async () => true);
    Object.assign(app['game'], { startSurf });
    app.go('surf');
    keyed('next').click();
    expect(ui.find(p => p.dataset.focusKey?.startsWith('waves:') === true)).toBeUndefined();
    press('Paddle out').click();
    await vi.waitFor(() => expect(startSurf).toHaveBeenCalledWith('pool', expect.objectContaining({ waves: 'peeling' }), expect.anything(), expect.anything()));
  });

  it('opens the selected break from an empty magazine Logbook and backs up one step', () => {
    const { app, ui, root, press } = magazinePages();
    app.go('logbook');
    expect(ui.find(p => p.textContent === t('log.empty'))).toBeDefined();
    expect(ui.find(p => p.tag === 'table')).toBeUndefined();
    expect(press('Surf').dataset.navDefault).toBeDefined();
    press('Surf').click();
    expect(root.dataset.blPage).toBe('surf');
    press('Back').click();
    expect(root.dataset.blPage).toBe('logbook');
    press('Back').click();
    expect(root.dataset.blPage).toBe('menu');
  });

  it('reads the bests and every ride in order, opens each whole ending with a press, and forgets what was open', () => {
    const { app, ui, step } = magazinePages();
    for (let seed = 1; seed <= 12; seed++) app['logbook'].add({
      spot: 'canyon', conditions: app['surfChoice'].conditions, seed, at: Date.now(), distance: seed, topSpeed: 10, seconds: seed,
      reason: 'ride.reason.balance', outcome: 'wipeout', fall: { limit: 'posture', across: true, speed: 9, steer: -1 },
    });
    app.go('logbook');
    const table = ui.find(p => p.tag === 'table')!;
    expect(table.all().filter(p => p.tag === 'th').map(p => p.textContent)).toEqual(['Wave Pool', 'Canyon', 'Distance', 'Top speed', 'Ride time']);
    expect(table.all().filter(p => p.className === 'bl-figure').map(p => p.textContent)).toEqual(['—', '12 m', '—', '36 km/h', '—', '12.0 s']);
    const rows = () => ui.find(p => p.tag === 'ol')!.children, rides = rows().map(row => row.children[0]);
    expect(rides).toHaveLength(12);
    const items = [table, ...rides], open = () => rows().map(row => !row.children[1].hidden);
    rides.forEach((ride, i) => {
      expect(ride).toMatchObject({ tag: 'button', dataset: { nav: '' } });
      expect(rows()[i].children[1].textContent).toBe(endingLine(app['logbook'].recent[i]));
      expect(step(items, i, 'down')).toBe(ride);
      ride.click();
      expect(step(items, i + 1, 'up')).toBe(items[i]);
      // What was opened before stays open.
      expect(open()).toEqual(rides.map((_, n) => n <= i));
    });
    expect(app['stack'].current).toBe('logbook');
    app.back();
    app.go('logbook');
    expect(open()).toEqual(rides.map(() => false));
  });

  it('holds Join for the files and code, opens Make a room with a name, and joins on Enter', () => {
    const { app, ui, write, keyed, press, step } = magazinePages();
    const online = vi.fn();
    Object.assign(app, { goOnline: online });
    app['way'].come();
    app.go('multiplayer');
    const make = press('Make a room'), join = press('Join'), hint = ui.find(p => p.textContent === t('online.nameFirst'))!;
    write('name', '  ');
    expect([make.disabled, join.disabled, hint.hidden]).toEqual([true, true, false]);
    write('name', '  Ana  ');
    keyed('name').dispatchEvent(new Event('change'));
    expect(app.settings.value.online.name).toBe('Ana');
    write('code', 'k7px-3mqa');
    expect([make.disabled, join.disabled, hint.hidden]).toEqual([false, true, true]);
    const enter = () => keyed('code').dispatchEvent(Object.assign(new Event('keydown'), { key: 'Enter' }));
    enter();
    expect(online).not.toHaveBeenCalled();
    app['way'].hear({ done: 1, total: 1, lost: false });
    expect(join.disabled).toBe(false);
    write('code', 'ABC');
    expect(join.disabled).toBe(true);
    write('code', 'k7px-3mqa');
    const parts = [keyed('name'), press('Your surfer'), keyed('code'), make];
    parts.slice(1).forEach((part, i) => expect(step(parts, i, 'down')).toBe(part));
    expect(step([keyed('code'), join], 0, 'right', true)).toBe(join);
    enter();
    expect(online).toHaveBeenCalledExactlyOnceWith({ join: 'K7PX3MQA' }, 'Ana');
  });

  it.each([undefined, false])('puts the browser status under the title and holds both words (WebGPU %s)', webGpu => {
    const { app, ui, press } = magazinePages();
    Object.assign(app['multiplayer'], { webGpu, name: 'Ana', code: 'K7PX3MQA' });
    app.go('multiplayer');
    const side = ui.find(p => p.className === 'bl-side')!;
    expect(side.find(p => p.getAttribute('role') === 'status')!.textContent).toBe(t(webGpu === false ? 'online.noWebGpu' : 'online.checkingGpu'));
    expect([press('Join').disabled, press('Make a room').disabled]).toEqual([true, true]);
  });

  it('keeps both fields across Your surfer, Settings and Make a room, restoring the solo film and light', () => {
    const { app, root, frame, ui, press, keyed, write, step } = magazinePages();
    const own = structuredClone(app['surfChoice']), prepare = vi.fn();
    Object.assign(app, { prepareSoon: prepare });
    app.go('multiplayer');
    write('name', 'Ana');
    write('code', 'k7px-3mqa');
    press('Your surfer').click();
    expect(root.dataset.blPage).toBe('surfer');
    press('Back').click();
    expect(root.dataset.blPage).toBe('multiplayer');
    press('Back').click();
    app.go('settings');
    app.back();
    app.go('multiplayer');
    press('Make a room').click();
    expect(root.dataset.blPage).toBe('room');
    expect(ui.find(p => p.dataset.focusKey?.startsWith('waves:') === true)).toBeUndefined();
    expect([press('Walk the beach'), press('Your surfer'), press('Paddle out')]).toEqual([undefined, undefined, undefined]);
    const caps = ui.all().filter(p => p.dataset.focusKey?.startsWith('cap:'));
    expect(caps.map(p => p.dataset.focusKey)).toEqual(CAP_CHOICES.map(n => 'cap:' + n));
    caps.slice(1).forEach((part, i) => expect(step(caps, i, 'right', true)).toBe(part));
    const create = press('Create room');
    expect(step([caps[0], create], 1, 'left', true)).toBe(create);
    expect(app['multiplayer'].settings.spot).toBe('canyon');
    expect(step([create, keyed('cap:2')], 0, 'right', true)).toBe(create);
    expect(app['multiplayer'].settings.spot).toBe('pool');
    keyed('cap:10').click();
    expect(keyed('cap:10').getAttribute('aria-pressed')).toBe('true');
    keyed('next').click();
    keyed('time:sunset').click();
    expect([frame.dataset.shows, root.dataset.blLight]).toEqual(['canyon-sunset', 'sunset']);
    expect(app['multiplayer'].settings).toMatchObject({ cap: 10, spot: 'canyon', conditions: { time: 'sunset' } });
    press('Back').click();
    expect(root.dataset.blPage).toBe('multiplayer');
    expect([keyed('name').value, keyed('code').value]).toEqual(['Ana', 'k7px-3mqa']);
    expect([frame.dataset.shows, root.dataset.blLight]).toEqual(['pool-midday', 'midday']);
    expect(app['surfChoice']).toEqual(own);
    expect(prepare).not.toHaveBeenCalled();
    expect(app['magazine']!.turnWave).toBeUndefined();
  });

  it('keeps Create room asleep while a request is busy even with all files present', () => {
    const { app, press } = magazinePages();
    Object.assign(app['multiplayer'], { name: 'Ana', busy: true });
    app.go('room');
    expect(press('Create room').disabled).toBe(true);
  });

  it('keeps the menu\'s page while a room answers, and gives the ride in a room its old pause', async () => {
    const { app, root } = magazinePages();
    let answer!: (outcome: string) => void;
    Object.assign(app, { welcomed: () => new Promise((resolve) => { answer = resolve; }) });
    app.go('multiplayer');
    const joined = app['joinOnce']({ join: 'ABCD2345' }, 'Ana');
    await vi.waitFor(() => expect(app['online']).toBeDefined());
    app['show']();
    expect([root.classList.contains('bl-app'), root.dataset.blPage]).toEqual([true, 'multiplayer']);
    app['stack'].reset('ride');
    Object.assign(app, { render: () => [] });
    app.go('pause');
    expect([root.classList.contains('bl-app'), root.classList.contains('is-beside')]).toEqual([false, false]);
    answer('full');
    await joined;
  });

  it('waits for the game before creating and returns a refusal beside the code', async () => {
    const { app, ui, root, press, keyed, write } = magazinePages();
    const welcomed = vi.fn(async () => 'full');
    Object.assign(app, { welcomed });
    app['way'].come();
    app.go('multiplayer');
    write('name', ' Ana ');
    press('Make a room').click();
    const create = press('Create room');
    expect(create.disabled).toBe(true);
    app['way'].hear({ done: 1, total: 1, lost: false });
    expect(create.disabled).toBe(false);
    const start = vi.spyOn(app as unknown as { goOnline: App['goOnline'] }, 'goOnline');
    keyed('next').click();
    keyed('time:sunset').click();
    keyed('cap:5').click();
    create.click();
    expect(start).toHaveBeenCalledExactlyOnceWith({ create: app['multiplayer'].settings }, 'Ana');
    await start.mock.results[0].value;
    expect(root.dataset.blPage).toBe('multiplayer');
    expect(root.dataset.blLight).toBe('midday');
    const refusal = ui.find(p => p.className === 'bl-refusal')!;
    expect(refusal.getAttribute('role')).toBe('status');
    expect(refusal.textContent).toBe(t('online.refused.full'));
    write('code', 'K7PX3MQA');
    expect(refusal.textContent).toBe('');
  });

  function bindings(magazine: boolean) {
    const { app, button } = page(magazine);
    let next: FrameRequestCallback | undefined;
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { next = fn; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => { next = undefined; });
    const b = { pressed: false };
    vi.stubGlobal('navigator', { getGamepads: () => [{ connected: true, axes: [], buttons: [{}, b] }] });
    const root = App.prototype['render'].call(app, 'settings')[0] as unknown as typeof button;
    const key = (prefix: string) => root.find(p => !!p.dataset.focusKey?.startsWith(prefix))!;
    key('tab:controls').click();
    key('bind:keyboard:').click();
    expect(app['menuInput'].active).toBe(false);
    return { app, key, b, poll: () => next?.(0) };
  }

  it.each([true, false])('drops a key capture on redraw, tab, replacement and exit (magazine %s)', magazine => {
    const { app, key } = bindings(magazine);
    const before = app.settings.value.controls.bindings;
    app.settings.update('audio', { music: 0.3 });
    expect(app['menuInput'].active).toBe(true);
    key('bind:keyboard:').click();
    key('tab:audio').click();
    expect(app['menuInput'].active).toBe(true);
    key('tab:controls').click();
    key('bind:keyboard:').click();
    key('bind:gamepad:').click();
    const press = () => window.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { code: 'KeyJ' }));
    press();
    expect(app.settings.value.controls.bindings).toEqual(before);
    key('bind:keyboard:').click();
    app['disposeScreen']!();
    expect(press()).toBe(true);
    expect(app['menuInput'].active).toBe(true);
    expect(app.settings.value.controls.bindings).toEqual(before);
  });

  it.each(['keyboard', 'gamepad'])('B cancels %s capture without going back until a new press', device => {
    const { app, key, b, poll } = bindings(true);
    if (device === 'gamepad') key('bind:gamepad:').click();
    const back = vi.spyOn(app, 'back').mockImplementation(() => {});
    b.pressed = true;
    poll();
    const input = app['menuInput'];
    expect(input.active).toBe(true);
    for (let ms = 0; ms < 3000; ms += 100) input.poll(ms);
    expect(back).not.toHaveBeenCalled();
    b.pressed = false;
    input.poll();
    b.pressed = true;
    input.poll();
    expect(back).toHaveBeenCalledOnce();
  });

  function engine(state: string) {
    const context = Object.assign(new EventTarget(), { state });
    const resume = vi.fn();
    vi.spyOn(AudioEngine, 'create').mockReturnValue({ context, resume, setVolumes() {}, setMono() {}, setMuted() {} } as unknown as AudioEngine);
    return { context, resume };
  }

  it('opens a break with sound on and relabels it when muted', () => {
    engine('running');
    const { app, ui } = page(true);
    window.dispatchEvent(new Event('pointerdown'));
    app.toggleMute();
    const wave = app['wavePage'](app['magazine']!) as unknown as typeof ui;
    ui.replaceChildren(wave);
    const toggle = wave.find(p => p.dataset.soundToggle !== undefined)!;
    const label = () => [toggle.getAttribute('aria-pressed'), toggle.find(p => p.className === 'sound-label')!.textContent];
    expect(label()).toEqual(['true', 'Sound on']);
    toggle.click();
    expect(label()).toEqual(['false', 'Sound off']);
  });

  it.each(['pointerdown', 'keydown'])('tries unmute without a gesture and retries on %s', event => {
    const { context, resume } = engine('suspended');
    const { app, ui, button } = page();
    button.dataset.soundToggle = '';
    const words = Object.assign(document.createElement('span'), { className: 'sound-label' });
    button.append(words as unknown as typeof button);
    ui.replaceChildren(button);
    expect(resume).not.toHaveBeenCalled();
    app.toggleMute();
    expect(resume).toHaveBeenCalledOnce();
    expect([words.textContent, button.getAttribute('aria-pressed')]).toEqual(['Sound: press a key', 'false']);
    window.dispatchEvent(new Event(event));
    expect(resume).toHaveBeenCalledTimes(2);
    context.state = 'running';
    context.dispatchEvent(new Event('statechange'));
    expect([words.textContent, button.getAttribute('aria-pressed')]).toEqual(['Sound on', 'true']);
    app.toggleMute();
    expect(words.textContent).toBe('Sound off');
  });

  it('retries when the browser refuses to create the audio context', () => {
    const { resume } = engine('running');
    vi.mocked(AudioEngine.create).mockImplementationOnce(() => { throw new DOMException('blocked', 'NotAllowedError'); });
    const { app } = page(true);
    app.toggleMute();
    expect(app['sound'].needsGesture).toBe(true);
    window.dispatchEvent(new Event('keydown'));
    expect(resume).toHaveBeenCalledOnce();
    expect(app['sound'].needsGesture).toBe(false);
  });

  it('applies reduced motion to the film and lets it go on, on the same page', () => {
    const { app } = page(true), show = vi.spyOn(app['magazine']!.frame, 'show');
    Object.assign(app, { rested: true });
    app['cover']();
    expect(show).toHaveBeenLastCalledWith(true, false, true);
    app.settings.update('accessibility', { reducedMotion: true });
    expect(show).toHaveBeenLastCalledWith(false, true, true);
    app.settings.update('accessibility', { reducedMotion: false });
    expect(show).toHaveBeenLastCalledWith(true, false, true);
  });

  it('the scenes take turns on the main menu alone, and a page with a break stands at the choice', () => {
    const { app, press } = magazinePages(), { frame } = app['magazine']!, hold = vi.spyOn(frame, 'hold'), sea = vi.spyOn(frame, 'sea'), wait = vi.spyOn(frame, 'wait');
    app.go('settings');
    expect([hold.mock.lastCall, sea.mock.calls.length]).toEqual([[true], 0]);
    press('Back').click();
    expect(hold).toHaveBeenLastCalledWith(false);
    app.go('surf');
    expect([hold.mock.lastCall, sea.mock.lastCall]).toEqual([[true], [app['surfChoice']]]);
    // A ride on its way needs the line.
    app['showLoading'](true);
    expect(wait).toHaveBeenLastCalledWith(true);
    app['showLoading'](false);
    expect(wait).toHaveBeenLastCalledWith(false);
  });

  it.each([true, false])('honours early Sound once (magazine %s)', magazine => {
    const { resume } = engine('running');
    const { app } = page(magazine, true);
    expect(app['sound'].muted).toBe(false);
    expect(resume).toHaveBeenCalledOnce();
  });

  it('a wheel wakes the page without taking the next pad click', () => {
    const { root } = page(true);
    const wake = (type: string) => {
      root.classes.add('is-resting');
      window.dispatchEvent(new Event(type));
      expect(root.classes.has('is-resting')).toBe(false);
    };
    const click = (detail: number) => window.dispatchEvent(Object.assign(new Event('click', { cancelable: true }), { detail }));
    wake('wheel');
    expect(click(0)).toBe(true);
    wake('pointerdown');
    expect(click(1)).toBe(false);
    expect(click(0)).toBe(true);
  });

  it('replaces an earlier window’s Canyon sunset with the choice read by App', () => {
    const { root, frame, app } = page(true);
    expect(app['surfChoice']).toMatchObject({ spot: 'pool', conditions: { time: 'midday' } });
    expect([root.dataset.blLight, frame.dataset.shows]).toEqual(['midday', 'pool-midday']);
  });

  it('gives the mark to Sound as soon as the focused song line disappears', () => {
    const { app, ui, button } = page(true);
    const song = app['magazine']!['song']! as unknown as typeof button;
    const next = song.children.at(-1)!;
    const sound = button;
    song.contains = part => part === next;
    ui.contains = part => part === next || part === sound;
    Object.assign(document, { activeElement: next });
    sound.focus.mockImplementation(() => { Object.assign(document, { activeElement: sound }); });
    app['magazine']!['mark']();
    expect(next.classes.has('is-focus')).toBe(true);
    app['magazine']!['begins']();
    expect([next.classes.has('is-focus'), sound.classes.has('is-focus')]).toEqual([false, true]);
  });

  it('starts the muted game and the song with one press and leaves Space and Enter to the ride', async () => {
    const { app, ui, canvas } = page(true);
    const audio = Object.assign(new EventTarget(), { play: vi.fn(async () => {}), pause() {}, paused: false, src: '' });
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    vi.spyOn(AudioEngine, 'create').mockReturnValue({
      context: Object.assign(new EventTarget(), { state: 'running' }), resume() {}, setVolumes() {}, setMono() {}, setMuted() {},
      connectMusic: () => ({ audio, fade() {} }),
    } as unknown as AudioEngine);
    const controls = new Controls(() => app.settings.value.controls.bindings, { pause: vi.fn(), retry: vi.fn(), camera: vi.fn() });
    Object.assign(app, { controls });
    app['render'] = App.prototype['render'];
    app['stack'].reset('ride');
    app['show']();
    const player = ui.find(p => p.className === 'music-player')!;
    expect(player.hidden).toBe(false);
    expect(player.find(p => p.textContent === 'Sound off')).toBeDefined();
    const buttons = player.all().filter(p => p.tag === 'button');
    expect(buttons.map(p => [p.getAttribute('tabindex'), p.dataset.nav])).toEqual(Array(3).fill(['-1', undefined]));
    const toggle = vi.spyOn(app, 'toggleMute');
    const play = buttons[1];
    let focus = 'BUTTON';
    canvas.focus.mockImplementation(() => { focus = 'CANVAS'; });
    const down = new Event('pointerdown', { cancelable: true });
    play.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    play.click();
    await Promise.resolve();
    expect(toggle).toHaveBeenCalledOnce();
    expect(audio.play).toHaveBeenCalledOnce();
    expect(play.getAttribute('aria-label')).toBe('Stop music');
    expect(focus).toBe('CANVAS');
    for (const code of ['Space', 'Enter']) {
      const key = Object.assign(new Event('keydown', { cancelable: true }), { code });
      Object.defineProperty(key, 'target', { value: { tagName: focus } });
      window.dispatchEvent(key);
    }
    expect(controls.input).toMatchObject({ paddle: true, getUp: true });
    for (const bus of ['master', 'music'] as const) {
      app.settings.update('audio', { [bus]: 0 });
      expect(player.hidden).toBe(true);
      app.settings.update('audio', { [bus]: 1 });
      await Promise.resolve();
      expect(player.hidden).toBe(false);
    }
  });

  /** The magazine in a browser that records, with a film that only says what it is told. */
  function recording(can = true) {
    if (can) vi.stubGlobal('MediaRecorder', { isTypeSupported: () => true });
    vi.stubGlobal('HTMLCanvasElement', class { captureStream() {} });
    const { app, ui, canvas, hidden } = page(true), did: string[] = [], saved: string[] = [];
    if (can) Object.assign(app['video']!['parts'], {
      begin: () => ({ picture() {}, wait: (on: boolean) => did.push(on ? 'waits' : 'goes on'), end: async () => { did.push('ends'); return { size: 1, type: 'video/mp4' }; } }),
      save: (_: Blob, name: string) => saved.push(name),
    });
    // Fetched since the switch went on.
    Object.assign(app, { recorder: {} });
    app['stack'].reset('ride');
    app['showLoading'](false);
    app['show']();
    return { app, ui, canvas, hidden, did, saved, key: () => ui.find(p => p.className === 'ride-record'), settle: () => new Promise(done => setTimeout(done)) };
  }

  it('has nothing of the recording while it is switched off, in the old look, or where the browser can’t', () => {
    const { app, key } = recording();
    expect(key()!.hidden).toBe(true);
    app.toggleVideo();
    expect(app['video']!.running).toBe(false);
    vi.unstubAllGlobals();
    const none = recording(false);
    none.app.settings.update('gameplay', { recordRides: true });
    none.app.toggleVideo();
    expect([none.app['video'], none.key()]).toEqual([undefined, undefined]);
    vi.stubGlobal('MediaRecorder', { isTypeSupported: () => true });
    expect(page().app['video']).toBeUndefined();
  });

  it('records with one press and saves with the next, waits with the pause, and leaves the keys to the ride', async () => {
    const { app, ui, canvas, did, saved, key, settle } = recording();
    app.settings.update('gameplay', { recordRides: true });
    expect([key()!.hidden, key()!.getAttribute('tabindex'), key()!.dataset.running]).toEqual([false, '-1', 'false']);
    key()!.click();
    expect([app['video']!.running, key()!.dataset.running, key()!.getAttribute('aria-label')]).toEqual([true, 'true', t('video.stop')]);
    expect(canvas.focus).toHaveBeenCalled();
    app.go('pause');
    expect(did).toEqual(['waits']);
    app.back();
    // The paper slides away first.
    await vi.waitFor(() => expect(did).toEqual(['waits', 'goes on']));
    app.toggleVideo();
    await settle();
    expect(did.at(-1)).toBe('ends');
    expect(saved).toEqual([expect.stringMatching(/^Breakline (Canyon|Wave Pool) .*\.mp4$/)]);
    expect(ui.find(p => p.className === 'video-note')?.textContent).toBe(t('video.saved'));
  });

  it('fetches the recorder only once the switch is on, waits for it at a press, and says so when it can’t be had', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { app, did, settle } = recording(), fetched = vi.fn(async () => {});
    Object.assign(app, { recorder: undefined, fetchRecorder: fetched });
    app['show']();
    expect(fetched).not.toHaveBeenCalled();
    app.settings.update('gameplay', { recordRides: true });
    expect(fetched).toHaveBeenCalledOnce();
    fetched.mockImplementation(async () => { Object.assign(app, { recorder: {} }); });
    app.toggleVideo();
    expect(app['video']!.running).toBe(false);
    await settle();
    expect(app['video']!.running).toBe(true);
    app.toggleVideo();
    await settle();
    expect(did).toEqual(['ends']);
    Object.assign(app, { recorder: undefined });
    fetched.mockImplementation(async () => {});
    Object.assign(app['video']!['parts'], { begin: () => { throw new Error('not fetched'); } });
    app.toggleVideo();
    await settle();
    expect(app['videoNote']!.textContent).toBe(t('video.failed'));
  });

  it.each(['the switch goes off', 'the ride is left for another', 'a second press comes'] as const)('forgets a press that still waits for the recorder when %s', async (why) => {
    const { app, did, settle } = recording();
    let come = () => {};
    const comes = new Promise<void>((done) => { come = () => { Object.assign(app, { recorder: {} }); done(); }; });
    Object.assign(app, { recorder: undefined, fetchRecorder: () => comes });
    app.settings.update('gameplay', { recordRides: true });
    app.toggleVideo();
    if (why === 'the switch goes off') app.settings.update('gameplay', { recordRides: false });
    else if (why === 'a second press comes') app.toggleVideo();
    else {
      app['quitToMenu']();
      await settle();
      expect(app['stack'].base).toBe('menu');
      app['stack'].reset('ride');
      app['show']();
    }
    come();
    await settle();
    expect([app['video']!.running, did]).toEqual([false, []]);
  });

  it('takes the line about the last video away when the next one begins', async () => {
    const { app, settle } = recording();
    app.settings.update('gameplay', { recordRides: true });
    await settle();
    app.toggleVideo();
    app.toggleVideo();
    await settle();
    expect(app['videoNote']!.textContent).toBe(t('video.saved'));
    app.toggleVideo();
    expect(app['videoNote']).toBeUndefined();
  });

  it.each(['the ride is left', 'the switch goes off', 'the graphics are lost'] as const)('saves the video when %s', async (why) => {
    const { app, canvas, did, saved, settle } = recording();
    app.settings.update('gameplay', { recordRides: true });
    app.toggleVideo();
    if (why === 'the ride is left') app['quitToMenu']();
    else if (why === 'the switch goes off') app.settings.update('gameplay', { recordRides: false });
    else canvas.dispatchEvent(new Event('webglcontextlost'));
    await settle();
    expect([did.at(-1), saved.length, app['video']!.running]).toEqual(['ends', 1, false]);
    // In the menu there is nothing to record.
    if (why === 'the ride is left') app.toggleVideo();
    expect(app['video']!.running).toBe(false);
  });

  it('teaches the hand in the face where the crest breaks beside the surfer, but not on a wave where the hand throws them (`handThrows`)', () => {
    const { app } = recording(), hud = { update: vi.fn(), updateStance() {}, showInColumn() {} };
    const ride = { phase: 'standing', wave: { valid: true, crestBreaking: 0.9 }, leash: { snapped: false }, boardInReach: false };
    Object.assign(app, { telemetryFrame() {}, trackRide() {}, rideHud: hud });
    Object.assign(app['controls'], { lastRequest: { steer: 0 } });
    const said = (handThrows?: boolean) => {
      Object.assign(app['game'], { rideStatus: ride, handThrows, soundFrame() {}, listenerPose: {} });
      app.frame(1000 / 60);
      return hud.update.mock.lastCall![4] as string;
    };
    expect(said()).toContain('to drag a hand in the face');
    expect(said(true)).toBe('');
    expect(said(false)).toContain('to drag a hand in the face');
  });

  describe('when the sea breaks down', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });
    type Scene = 'ride' | 'beach' | 'lesson' | 'practice' | 'wavelab';
    const LINE = ['The sea stopped.', 'Start again'];

    /** The magazine in this scene, its sea well; the player looks from the side. */
    function playing(scene: Scene) {
      const own = recording(), { app, ui } = own, started: unknown[][] = [], base = scene === 'practice' ? 'lesson' : scene;
      const start = (what: string) => async (...how: unknown[]) => {
        started.push([what, ...how, own.app['ui'].inert ? 'behind the card' : 'in the open']);
        await new Promise((done) => setTimeout(done, 5000));
        if (sea.none) throw new Error('worker failed');
        sea.seaBroke = false;
        return true;
      };
      const frame = { phase: 'standing', speed: 8, resets: 0, seaTime: 10, x: 0, z: 0 }, heard = vi.fn(), tried = vi.fn();
      const sea = Object.assign(app['game'] as unknown as { seaBroke: boolean; none: boolean; paused: boolean }, {
        seaBroke: false, none: false, paused: false, viewName: 'side', rideFrame: frame, listenerPose: {}, setPaused: (on: boolean) => { sea.paused = on; },
        soundFrame: (_: number, paused: boolean) => { heard(paused); },
        startSurf: start('ride'), startBeach: start('beach'), school: { enter: start('lesson'), frame: tried, leave() {} },
      });
      Object.assign(app['game'].lab, { enter: start('lab'), apply: start('lab'), leave() {}, setLight() {}, setWaterLook() {} });
      const hud = { update: vi.fn(), updateStance() {}, showInColumn() {} };
      Object.assign(app, {
        telemetryFrame() {}, rideHud: hud, lessonStart: 'pocket',
        lessonFlow: base === 'lesson' ? new LessonFlow(scene === 'lesson' ? LESSONS[0] : undefined, { start: 'pocket' }) : undefined,
      });
      app['lessonFlow']?.start();
      if (scene === 'beach') app['surfChoice'].spot = 'canyon';
      app['stack'].reset(base);
      app['scene'] = base;
      app['show']();
      const kept = vi.spyOn(app['logbook'], 'add');
      /** Pictures of the game, a sixtieth of a second apart, for this long; the sea goes on with them while it is well. */
      const plays = async (seconds: number) => {
        for (let i = 0; i < seconds * 60; i += 1) {
          if (!sea.seaBroke && !sea.paused) frame.seaTime += 1 / 60;
          app.frame(1000 / 60);
          await vi.advanceTimersByTimeAsync(1000 / 60);
        }
      };
      const breaks = async () => { sea.seaBroke = true; await plays(.1); };
      const button = () => ui.find((part) => part.textContent === LINE[1]);
      return {
        ...own, sea, started, hud, heard, tried, kept, plays, breaks, button, again: () => button()!.click(),
        /** Every word that stands over the picture, whatever part it is in. */
        words: () => ui.children.flatMap((part) => part.all()).map((part) => part.textContent).filter(Boolean),
        line: () => ui.children.length === 1 && ui.children[0].className.split(' ').includes('notice'),
      };
    }

    it.each(['ride', 'beach', 'lesson', 'practice', 'wavelab'] as const)('one line stands over it, alone, with the one thing to do: %s', async (scene) => {
      const { app, sea, started, plays, breaks, words, line, button, hidden } = playing(scene);
      await plays(2);
      expect([line(), button()]).toEqual([false, undefined]);
      await breaks();
      expect([line(), words()]).toEqual([true, LINE]);
      // It holds the focus, and the keys and the pad are the menus' now: Enter and A press it.
      expect(button()!.focus).toHaveBeenCalled();
      expect([button()!.dataset.navDefault, app['menuInput'].active, app['controls'].enabled]).toEqual(['', true, false]);
      // Nothing begins by itself.
      await plays(60);
      expect([started, line(), button()!.focus.mock.calls.length, sea.paused, hidden()]).toEqual([[], true, 1, true, true]);
    });

    it('nothing of the ride goes on under it: no bar, no prompt, no attempt, no board to be heard', async () => {
      for (const scene of ['ride', 'lesson'] as const) {
        const { hud, heard, tried, plays, breaks } = playing(scene);
        await plays(1);
        expect([hud.update.mock.calls.length > 0, tried.mock.calls.length > 0, heard.mock.lastCall]).toEqual([true, scene === 'lesson', [false]]);
        await breaks();
        hud.update.mockClear();
        tried.mockClear();
        await plays(5);
        expect([hud.update.mock.calls.length, tried.mock.calls.length, heard.mock.lastCall]).toEqual([0, 0, [true]]);
      }
    });

    it('"Start again" begins the ride again: the same break, conditions and waves, the camera as it was; the one that broke is kept as ended', async () => {
      const { app, canvas, sea, started, plays, breaks, again, line, kept, hidden } = playing('ride');
      await plays(4);
      await breaks();
      canvas.focus.mockClear();
      again();
      again();
      await plays(1);
      const { spot, conditions } = app['surfChoice'];
      expect([started, hidden()]).toEqual([[['ride', spot, conditions, app['seed'], 'side', 'behind the card']], false]);
      await plays(5);
      expect([hidden(), app['stack'].current, line(), sea.paused, started.length]).toEqual([true, 'ride', false, false, 1]);
      expect([app['controls'].enabled, app['menuInput'].active]).toEqual([true, false]);
      expect(canvas.focus).toHaveBeenCalled();
      expect(kept).toHaveBeenCalledOnce();
      expect(kept.mock.calls[0][0]).toMatchObject({ outcome: 'ended', reason: 'ride.reason.retry', spot, seed: app['seed'] });
      expect(kept.mock.calls[0][0].seconds).toBeCloseTo(4, 0);
    });

    it('the walk, a lesson, the practice wave and the Wave Lab begin again too, each through its own start', async () => {
      const again = async (scene: Exclude<Scene, 'ride'>) => {
        const one = playing(scene);
        await one.breaks();
        one.again();
        await one.plays(6);
        expect([one.app['stack'].current, one.line(), one.sea.paused]).toEqual([scene === 'practice' ? 'lesson' : scene, false, false]);
        return one;
      };
      const { app, started } = await again('beach');
      expect(started).toEqual([['beach', app['surfChoice'].conditions, app['seed'], 'behind the card']]);
      // As "Restart" does it: ridden at once, seen as before.
      const lesson = await again('lesson'), practice = await again('practice');
      expect(lesson.started).toEqual([['lesson', LESSONS[0].start, 'side', false, 'behind the card']]);
      expect(practice.started).toEqual([['lesson', 'pocket', 'side', true, 'behind the card']]);
      expect([lesson, practice].map((one) => [one.app['lessonFlow']!.lesson, one.app['lessonFlow']!.state, one.app['lessonOverlay']])).toEqual([[LESSONS[0], 'attempt', undefined], [undefined, 'attempt', undefined]]);
      expect((await again('wavelab')).started).toEqual([['lab', expect.objectContaining({ waterLook: expect.any(String) }), false, 'behind the card']]);
    });

    it.each(['ride', 'wavelab'] as const)('a second break shows the line again, and so does a start that comes to nothing: %s', async (scene) => {
      const { app, sea, started, plays, breaks, again, line, words, button } = playing(scene);
      // A notice of before, never dismissed, stands back too, and is there again after it.
      app['showNotice']('notice.lowPerformance.title', 'notice.lowPerformance.body');
      await breaks();
      expect(line()).toBe(true);
      again();
      await plays(6);
      expect(line()).toBe(false);
      await breaks();
      expect([line(), words(), started.length]).toEqual([true, LINE, 1]);
      sea.none = true;
      again();
      await plays(6);
      expect([line(), words(), started.length]).toEqual([true, LINE, 2]);
      expect(button()!.focus).toHaveBeenCalledTimes(2);
      sea.none = false;
      again();
      await plays(6);
      expect([line(), started.length]).toEqual([false, 3]);
      expect(words()).toContain(t('notice.lowPerformance.title'));
    });

    it.each(['ride', 'beach', 'lesson', 'practice', 'wavelab'] as const)('one step back opens the pause, from there to the menu or back to the line: %s', async (scene) => {
      const { app, plays, breaks, line } = playing(scene), pad: { buttons: boolean[] }[] = [];
      Object.assign(app['menuInput']['options'], { pads: () => pad });
      await breaks();
      app.back();
      await plays(1);
      expect([app['stack'].current, line()]).toEqual(['pause', false]);
      app.back();
      await plays(1);
      expect([app['stack'].current, line()]).toEqual([scene === 'practice' ? 'lesson' : scene, true]);
      // Start on a pad, as in a ride.
      pad.push(Object.assign({ axes: [] }, { buttons: Array.from({ length: 17 }, (_, i) => i === 9) }));
      await plays(1);
      expect(app['stack'].current).toBe('pause');
      app['quitToMenu']();
      await plays(1);
      expect([app['stack'].current, line()]).toEqual(['menu', false]);
    });

    it('"Restart" in the pause of a lesson makes a fresh sea of a broken one', async () => {
      const { app, started, plays, breaks, line, ui } = playing('lesson');
      await breaks();
      app['render'] = (id) => App.prototype['render'].call(app, id);
      app.back();
      ui.find((part) => part.tag === 'button' && part.children[0]?.textContent === t('school.restart'))!.click();
      await plays(7);
      expect([started.length, app['stack'].current, line()]).toEqual([1, 'lesson', false]);
    });

    it('comes after a pause, and after a paper of the lesson', async () => {
      const ride = playing('ride');
      ride.app.go('pause');
      await ride.breaks();
      expect([ride.app['stack'].current, ride.line()]).toEqual(['pause', false]);
      ride.app.back();
      await ride.plays(1);
      expect(ride.line()).toBe(true);
      const lesson = playing('lesson');
      lesson.app['lessonOverlay'] = 'howto';
      lesson.app['show']();
      await lesson.breaks();
      expect(lesson.line()).toBe(false);
      lesson.app.back();
      await lesson.plays(1);
      expect(lesson.line()).toBe(true);
    });

    it('comes too when the sea breaks behind the loading card, before the player has seen it', async () => {
      const { app, sea, plays, line, words, button } = playing('ride');
      app['game'].startSurf = async () => {
        sea.seaBroke = true;
        await new Promise((done) => setTimeout(done, 500));
        return true;
      };
      void app['paddleOut']();
      await plays(1);
      expect([line(), words(), app['menuInput'].active]).toEqual([true, LINE, true]);
      expect(button()!.focus).toHaveBeenCalled();
    });

    it('leaves a room to itself: its sea is made anew there', async () => {
      const { app, plays, breaks, line, button } = playing('ride');
      Object.assign(app, { online: { status: 'open', feed: [], close() {} }, onlineHud: { update() {} } });
      await breaks();
      await plays(3);
      expect([app['stack'].current, line(), button()]).toEqual(['ride', false, undefined]);
    });

    it('a video waits with it and goes on in the fresh sea, in the same file; the way to the menu saves it', async () => {
      const film = async () => {
        const one = playing('ride');
        one.app.settings.update('gameplay', { recordRides: true });
        one.app.toggleVideo();
        await one.plays(3);
        await one.breaks();
        expect([one.did, one.saved, one.app['video']!.running]).toEqual([['waits'], [], true]);
        return one;
      };
      const on = await film();
      on.again();
      await on.plays(6);
      expect([on.did, on.saved, on.app['video']!.running]).toEqual([['waits', 'goes on'], [], true]);
      on.app.toggleVideo();
      await on.plays(1);
      expect([on.did.at(-1), on.saved.length]).toEqual(['ends', 1]);
      const out = await film();
      out.app.back();
      out.app['quitToMenu']();
      await out.plays(1);
      expect([out.did.at(-1), out.saved.length]).toEqual(['ends', 1]);
    });
  });

  it.each(['ride', 'lesson', 'beach', 'wavelab'] as const)('keeps music in %s, its pause and settings until switched off', base => {
    const { app, ui } = page(true);
    const menu = vi.spyOn(app['sound'].music, 'menu');
    app['showLoading'](true);
    expect(menu).toHaveBeenLastCalledWith(false, expect.any(String), true);
    app['stack'].reset(base);
    app['showLoading'](false);
    app['show']();
    expect(!!ui.find(p => p.className === 'music-player')).toBe(base !== 'wavelab');
    app['render'] = App.prototype['render'];
    app.go('pause');
    const player = ui.find(p => p.className === 'music-player')!;
    expect(player.all().filter(p => p.dataset.nav !== undefined)).toHaveLength(3);
    app.go('settings');
    expect(menu).toHaveBeenLastCalledWith(false, expect.any(String), true);
    app.settings.update('audio', { musicWhileSurfing: false });
    expect(menu).toHaveBeenLastCalledWith(false, expect.any(String), false);
    app.back();
    expect(ui.find(p => p.className === 'music-player' && !p.hidden)).toBeUndefined();
  });

  it('restores music after a failed start and keeps the ride pause page quiet', async () => {
    const { app } = page();
    const menu = vi.spyOn(app['sound'].music, 'menu');
    app['surfChoice'].conditions.time = 'sunset';
    await app['startSession']('ride');
    expect(menu.mock.calls).toEqual([[false, 'sunset', false], [true, 'sunset', false]]);
    app['stack'].reset('ride');
    app['stack'].push('pause');
    app['show']();
    expect(menu).toHaveBeenLastCalledWith(false, 'sunset', false);
  });

  it('ends a High trial before Paddle out asks for the prepared sea', async () => {
    const { app } = page();
    const test = new AutoBenchmark();
    for (let i = 0; i < 300; i++) test.add(20, 8, true, { seaTime: i * 0.02 });
    expect(test.trying).toBe(true);
    app['benchmark'] = test;
    app.settings.update('graphics', PRESETS.high);
    let asked;
    app['game'].startSurf = async () => {
      asked = app.settings.value;
      return true;
    };
    await app['paddleOut']();
    expect(asked).toMatchObject({ detected: { preset: 'medium' }, graphics: PRESETS.medium });
  });

  it('locks input and restores focus', () => {
    const { app, ui, button } = page();
    const back = vi.spyOn(app, 'back');
    vi.stubGlobal('navigator', { getGamepads: () => [{ connected: true, axes: [], buttons: [{}, { pressed: true }] }] });
    button.focus.mockClear();
    app['showLoading'](true);
    window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Escape' }));
    app['menuInput'].poll();
    expect([ui.inert, app['menuInput'].active, back.mock.calls.length]).toEqual([true, false, 0]);
    app['showLoading'](false);
    expect([ui.inert, app['menuInput'].active]).toEqual([false, true]);
    expect(button.focus).toHaveBeenCalled();
  });

  it('uncovers retry when a direct start stalls', () => {
    const { app, hidden, ui, line } = page();
    app['way'].come();
    app['show']();
    app['starting'] = true;
    app['showLoading'](true);
    app['way'].fail('stalled');
    expect([hidden(), ui.inert, ui.contains(line), line.children[1].hidden]).toEqual([true, false, true, false]);
  });

  it('leaves a load error behind on retry', async () => {
    const { app, canvas } = page();
    await app['startSession']('ride');
    app['game'].startSurf = async () => true;
    await app['startSession']('ride');
    expect(app['notice']).toBeUndefined();
    expect(canvas.focus).toHaveBeenCalled();
  });

  it('keeps a late start from covering the lost graphics line', async () => {
    const { app, canvas, ui, line, hidden } = page();
    let finish!: (started: boolean) => void;
    const pending = new Promise<boolean>((resolve) => { finish = resolve; });
    app['game'].startSurf = () => pending;
    const start = app['startSession']('ride');
    await new Promise((next) => setTimeout(next));
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect([hidden(), ui.inert]).toEqual([true, false]);
    finish(true);
    await start;
    expect([app['stack'].current, ui.contains(line)]).toEqual(['menu', true]);
  });

  it('returns to the menu on context loss', async () => {
    const { app, canvas, stop, lab, ui, line, hidden } = page();
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    vi.stubGlobal('fetch', async () => ({ ok: true }));
    app['stack'].reset('ride');
    app['show']();
    expect([ui.contains(line), lab.disabled]).toEqual([false, false]);
    const loss = new Event('webglcontextlost', { cancelable: true });
    canvas.dispatchEvent(loss);
    expect(loss.defaultPrevented).toBe(false);
    expect(stop).toHaveBeenCalledOnce();
    expect([app['stack'].current, hidden(), ui.contains(line), lab.disabled]).toEqual(['menu', true, true, true]);
    expect(line.children[0].textContent).toMatch(/graphics/i);
    expect(line.children[1].hidden).toBe(false);
    await app['way'].again();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('keeps the light set in the Wave Lab when the graphics are lost', () => {
    const { app, canvas } = page();
    app['scene'] = 'wavelab';
    app['labDraft'] = { ...app['labStore'].value, sunHeight: 0.35 };
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect([app['labStore'].value.sunHeight, app['labDraft']]).toEqual([0.35, undefined]);
  });

  it.each(['ride', 'beach', 'lesson', 'lab', 'room'])('clears a failed %s start', async (scene) => {
    const { app, hidden, close } = page();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    if (scene === 'room') {
      await app['joinOnce']({ join: 'ABCD2345' }, 'Ana');
      expect(close).toHaveBeenCalledOnce();
      expect(app['multiplayer'].refusal).toBe('load');
    } else if (scene === 'lesson') {
      app['stack'].push('school');
      await app['openLesson'](undefined);
      expect(app['schoolError']).toMatch(/try again/i);
    } else {
      if (scene === 'lab') await app['enterWaveLab']();
      else await app['startSession'](scene === 'ride' ? 'ride' : 'beach');
      expect([...app['notice']!.children].some((item) => /try again/i.test(item.textContent ?? ''))).toBe(true);
    }
    expect(hidden()).toBe(true);
  });
});
