import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsStore, defaultSettings, type Detection } from '../game/Settings';
import { App } from './App';
import { FrameRate } from './FrameRate';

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
  function told(screen: 'ride' | 'beach', { shown = true, covered = false, pace = 1 } = {}) {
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

  it('counts nothing while the panel is off the screen (a pause, a menu) or a scene is being loaded', () => {
    for (const { app, calls } of [told('ride', { shown: false }), told('ride', { covered: true })]) {
      expect(calls).toEqual([]);
      expect([app.frameRate.fps, app.frameRate.seaSpeed]).toEqual([undefined, undefined]);
    }
  });
});

describe("the menu's waves before a test (`?autoThirty=on`)", () => {
  const saved: Detection = { preset: 'low', water: 'accurate', lowPerformance: false, adapter: 'M1' };
  /** What the menu's waves start with: their spot, and the result the settings then hold. */
  const open = (autoThirty: boolean, detected: Detection | undefined) => {
    const settings = new SettingsStore(undefined, defaultSettings());
    settings.setDetected(detected);
    const starts: { spot: string; detected?: Detection }[] = [];
    const app = Object.create(App.prototype) as Record<string, unknown>;
    Object.assign(app, {
      autoThirty, settings, adapter: 'M1', root: { classList: { add() {}, remove() {}, contains: () => true } }, loading: { classList: { contains: () => true } }, stack: { base: 'menu' },
      game: { setCovered() {}, showBackdrop: (spot: string) => { starts.push({ spot, detected: settings.value.detected }); return new Promise(() => {}); } },
    });
    for (let i = 0; i < 12; i += 1) (app as unknown as { openBackdrop(): void }).openBackdrop();
    return { starts, app, settings };
  };

  it('shows the Canyon, running and not held still by the old result, and keeps that result for a menu left early', () => {
    const { starts, app, settings } = open(true, saved);
    expect(starts.every((start) => start.spot === 'canyon' && start.detected === undefined)).toBe(true);
    expect(app.earlier).toEqual(saved);
    (app as unknown as { take(result: Detection): void }).take(app.earlier as Detection);
    expect(settings.value.detected).toEqual(saved);
    expect(settings.value.graphics.waterLook).toBe('classic');
  });

  it('is as before without the switch, and with a result that has its mark', () => {
    for (const { starts } of [open(false, saved), open(true, { ...saved, triedThirty: true })]) {
      expect(starts.every((start) => start.detected?.preset === 'low')).toBe(true);
      expect(new Set(starts.map((start) => start.spot)).size).toBeGreaterThan(1);
    }
    expect(new Set(open(false, undefined).starts.map((start) => start.spot)).size).toBeGreaterThan(1);
  });
});
