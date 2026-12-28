import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsStore, defaultSettings } from '../game/Settings';
import { AudioEngine } from './AudioEngine';
import { GameSound } from './GameSound';

describe("the sound's recordings", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("are fetched once, after the first click and once the first ride's files are there, whichever comes last", () => {
    for (const clickFirst of [true, false]) {
      const heard = new Map<string, () => void>(), fetched: string[] = [];
      const target = { addEventListener: (name: string, listener: () => void) => { heard.set(name, listener); }, removeEventListener() {} };
      vi.stubGlobal('window', target);
      vi.stubGlobal('document', { ...target, hidden: false });
      vi.stubGlobal('fetch', (url: string) => { fetched.push(url); return new Promise(() => {}); });
      vi.spyOn(AudioEngine, 'create').mockReturnValue({ context: Object.assign(new EventTarget(), { state: 'running' }), setVolumes() {}, setMono() {}, setMuted() {}, resume() {}, suspend() {} } as unknown as AudioEngine);
      const sound = new GameSound(new SettingsStore(undefined, defaultSettings()));
      const steps = [() => heard.get('pointerdown')!(), () => sound.fetchRecordings()];
      if (!clickFirst) steps.reverse();
      steps[0]();
      expect(fetched).toEqual([]);
      steps[1]();
      sound.fetchRecordings();
      expect(fetched).toEqual(['assets/audio/sounds.json']);
    }
  });
});

const read = vi.hoisted(() => vi.fn(() => [{ file: 'a', title: 'A', maker: 'M', licence: 'test', when: 'day' }]));
vi.mock('../../public/music/songs.json', () => ({ default: { get songs() { return read(); } } }));

describe('menu music', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); read.mockClear(); });

  function page() {
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }));
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const audio = Object.assign(new EventTarget(), {
      paused: true, src: '',
      play: vi.fn(async () => { audio.paused = false; }),
      pause: vi.fn(() => { audio.paused = true; }),
    });
    const connectMusic = vi.fn(() => ({ audio, fade() {} }));
    vi.spyOn(AudioEngine, 'create').mockReturnValue({
      context: Object.assign(new EventTarget(), { state: 'running' }), setVolumes() {}, setMono() {}, setMuted() {}, resume() {}, suspend() {}, connectMusic,
    } as unknown as AudioEngine);
    const settings = new SettingsStore();
    const sound = new GameSound(settings);
    sound.music.menu(true, 'midday');
    return { sound, audio, settings, connectMusic };
  }

  it.each([true, false])('waits for gesture, ride and audible menu (gesture first %s)', async first => {
    const { audio, sound, settings, connectMusic } = page();
    const steps = [() => window.dispatchEvent(new Event('keydown')), () => sound.fetchRecordings()];
    if (!first) steps.reverse();
    steps[0]();
    expect(read).not.toHaveBeenCalled();
    sound.toggleMute();
    steps[1]();
    expect(read).not.toHaveBeenCalled();
    sound.music.menu(false, 'midday');
    sound.toggleMute();
    expect(read).not.toHaveBeenCalled();
    settings.update('audio', { music: 0 });
    sound.music.menu(true, 'midday');
    expect(connectMusic).not.toHaveBeenCalled();
    settings.update('audio', { music: 0.6 });
    await Promise.resolve();
    expect(audio.play).toHaveBeenCalledTimes(1);
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(audio.paused).toBe(true);
    settings.update('audio', { muteInBackground: false });
    expect(audio.play).toHaveBeenCalledTimes(2);
    expect(connectMusic).toHaveBeenCalledTimes(1);
  });

  it.each(['click', 'keydown'])('retries refused playback on the next %s', async event => {
    const { audio, sound } = page();
    audio.play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    sound.fetchRecordings();
    window.dispatchEvent(new Event('pointerdown'));
    await Promise.resolve();
    expect(sound.music.nowPlaying).toBeUndefined();
    sound.music.menu(true, 'dawn');
    expect(audio.play).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event(event));
    await Promise.resolve();
    expect(sound.music.nowPlaying?.title).toBe('A');
    expect(audio.play).toHaveBeenCalledTimes(2);
  });
});
