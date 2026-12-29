import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mediaKeys, MenuMusic, parseSongs } from './MenuMusic';

const song = (file: string, when = 'both') => ({ file, title: file, maker: 'M', when, licence: 'test' });

class Media extends EventTarget {
  files: string[] = [];
  set src(file: string) { this.files.push(file); this.currentTime = 0; }
  get src() { return this.files.at(-1) ?? ''; }
  paused = true;
  ended = false;
  currentTime = 0;
  error: MediaError | null = null;
  play = vi.fn(async () => { this.paused = this.ended = false; });
  pause() {
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }
  finish() {
    this.ended = true;
    this.pause();
    this.dispatchEvent(new Event('ended'));
  }
}

function setup(songs: unknown[] = [song('a'), song('b')]) {
  const audio = new Media(), fade = vi.fn();
  const read = vi.fn(() => ({ songs })), connect = vi.fn(() => ({ audio, fade }));
  const music = new MenuMusic(read, connect, (ms, task) => {
    const timer = setTimeout(task, ms);
    return () => clearTimeout(timer);
  }, () => 0);
  music.menu(true, 'dawn');
  music.enable(true);
  return { audio, fade, read, connect, music };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

it('skips each incomplete song with one warning and keeps credits', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const good = { ...song('a'), page: 'source', level: -3 };
  const bad = Object.keys(song('a')).map(key => ({ ...good, [key]: '' }));
  expect(parseSongs({ songs: [good, ...bad, song('b', 'night'), song('c')] })).toEqual([good, song('c')]);
  expect(warn).toHaveBeenCalledTimes(6);
  expect(parseSongs(null)).toEqual([]);
});

it('leaves an empty list alone without creating an element', () => {
  const { read, music, connect } = setup([]);
  music.menu(true, 'sunset');
  music.enable(false);
  music.enable(true);
  expect(read).toHaveBeenCalledTimes(1);
  expect(connect).not.toHaveBeenCalled();
});

it('fades from the saved place, with the song level in dB', async () => {
  const { music, audio, fade } = setup([{ ...song('a'), level: -6 }]);
  await tick();
  expect(fade).toHaveBeenLastCalledWith(expect.closeTo(0.5012), 1.5);
  music.menu(false, 'dawn');
  expect(fade).toHaveBeenLastCalledWith(0, 1.2);
  await tick(1199);
  expect(audio.paused).toBe(false);
  audio.currentTime = 12;
  await tick(1);
  expect(audio.paused).toBe(true);
  expect(music.nowPlaying).toBeUndefined();
  music.menu(true, 'midday');
  await tick();
  expect(audio.currentTime).toBe(12);
  expect(audio.paused).toBe(false);
  expect(fade).toHaveBeenLastCalledWith(expect.closeTo(0.5012), 1.5);
});

it('ride, back, ride within one fade ends silent and paused on the last deadline', async () => {
  const { audio, music, fade } = setup();
  await tick();
  music.menu(false, 'dawn');
  await tick(200);
  music.menu(true, 'dawn');
  expect(fade).toHaveBeenLastCalledWith(1, 1.5);
  await tick(200);
  music.menu(false, 'dawn');
  await tick(1199);
  expect(audio.paused).toBe(false);
  await tick(1);
  expect(audio.paused).toBe(true);
  expect(fade.mock.lastCall?.[0]).toBe(0);
});

it('mute cuts a fade at once and cancels its pending pause', async () => {
  const { audio, music } = setup();
  await tick();
  music.menu(false, 'dawn');
  await tick(200);
  music.enable(false);
  expect(audio.paused).toBe(true);
  music.enable(true);
  expect(audio.paused).toBe(true);
  music.menu(true, 'dawn');
  await tick(2000);
  expect(audio.paused).toBe(false);
});

it('waits between songs, draws each once per round and avoids repeats across rounds', async () => {
  const { music, audio, connect } = setup([song('a', 'day'), song('b'), song('c'), song('d', 'evening')]);
  await tick();
  const titles: string[] = [];
  for (let i = 0; i < 9; i++) {
    titles.push(music.nowPlaying!.title);
    audio.finish();
    expect(music.nowPlaying).toBeUndefined();
    await tick(1499);
    expect(audio.play).toHaveBeenCalledTimes(i + 1);
    await tick(1);
  }
  for (let i = 0; i < 9; i += 3) expect(titles.slice(i, i + 3).sort()).toEqual(['a', 'b', 'c']);
  expect(titles.every((v, i) => v !== titles[i - 1])).toBe(true);
  expect(connect).toHaveBeenCalledTimes(1);
});

it('takes the new hour only on the next song and starts no song over a ride', async () => {
  const { music, audio } = setup([song('a', 'day'), song('b', 'evening')]);
  const change = vi.fn();
  const off = music.subscribe(change);
  await tick();
  music.menu(true, 'sunset');
  expect(music.nowPlaying).toEqual({ title: 'a', maker: 'M', licence: 'test' });
  audio.finish();
  await tick(1500);
  expect(audio.src).toBe('music/b');
  expect(change).toHaveBeenCalledTimes(3);
  off();
  music.menu(false, 'sunset');
  audio.finish();
  await tick(3000);
  expect(audio.play).toHaveBeenCalledTimes(2);
  expect(change).toHaveBeenCalledTimes(3);
  music.menu(true, 'midday');
  await tick();
  expect(audio.src).toBe('music/a');
});

it('lets a system pause stand until menu return or sound on', async () => {
  const { music, audio } = setup();
  await tick();
  audio.pause();
  music.retry();
  music.menu(true, 'sunset');
  music.enable(true);
  expect(music.nowPlaying).toBeUndefined();
  expect(audio.paused).toBe(true);
  music.menu(false, 'dawn');
  music.menu(true, 'dawn');
  await tick();
  expect(audio.paused).toBe(false);
  audio.pause();
  music.enable(false);
  music.enable(true);
  await tick();
  expect(audio.paused).toBe(false);
});

it('leaves failed songs out, including the last one', async () => {
  const { music, audio } = setup();
  await tick();
  audio.play.mockRejectedValue(new DOMException('bad', 'NotSupportedError'));
  audio.error = {} as MediaError;
  audio.dispatchEvent(new Event('error'));
  await tick(5000);
  music.menu(false, 'dawn');
  music.menu(true, 'midday');
  music.next();
  await tick(5000);
  expect(audio.play).toHaveBeenCalledTimes(2);
  expect(music.nowPlaying).toBeUndefined();
});

it('ignores a stale play promise when muted while starting', async () => {
  const { music, audio } = setup();
  music.enable(false);
  await tick();
  expect(music.nowPlaying).toBeUndefined();
  music.enable(true);
  await tick();
  expect(audio.paused).toBe(false);
  expect(audio.play).toHaveBeenCalledTimes(2);
});

it('keeps the day round when a short evening list wraps', async () => {
  const { music, audio } = setup([song('a', 'day'), song('b', 'day'), song('c', 'day'), song('d', 'evening')]);
  await tick();
  const heard = [audio.src];
  for (const time of ['sunset', 'midday', 'sunset', 'dawn'] as const) {
    music.menu(true, time);
    audio.finish();
    await tick(1500);
    heard.push(audio.src);
  }
  expect(heard).toEqual(['music/a', 'music/d', 'music/b', 'music/d', 'music/c']);
});

it('does not let a media key restart the song in a ride', async () => {
  const { music, audio } = setup();
  await tick();
  music.menu(false, 'dawn');
  await tick(1200);
  audio.paused = false;
  audio.dispatchEvent(new Event('play'));
  expect(audio.paused).toBe(true);
});

it('does not drop the next song on a late rejection for the failed one', async () => {
  const { music, audio } = setup([song('a'), song('b'), song('c')]);
  await tick();
  let reject!: (error: Error) => void;
  audio.play.mockImplementationOnce(() => new Promise<void>((_, fail) => { reject = fail; }));
  audio.finish();
  await tick(1500);
  audio.error = {} as MediaError;
  audio.dispatchEvent(new Event('error'));
  audio.error = null;
  reject(new Error('same failure'));
  await tick();
  expect(music.nowPlaying?.title).toBe('c');
  expect(audio.play).toHaveBeenCalledTimes(3);
});

it('plays through loading, the ride, a pause and the menu on one file, 4 dB down over the sea', async () => {
  const { audio, music, fade } = setup([{ ...song('a'), level: -6 }]);
  await tick();
  audio.currentTime = 34;
  music.menu(false, 'dawn', true);
  expect(fade).toHaveBeenLastCalledWith(expect.closeTo(10 ** (-10 / 20), 6), 1);
  music.menu(false, 'sunset', true);
  await tick(2000);
  expect(fade).toHaveBeenCalledTimes(2);
  music.menu(true, 'sunset', true);
  expect(fade).toHaveBeenLastCalledWith(expect.closeTo(10 ** (-6 / 20), 6), 1);
  expect(audio.files).toEqual(['music/a']);
  expect(audio.currentTime).toBe(34);
  expect(audio.play).toHaveBeenCalledOnce();
  expect(audio.paused).toBe(false);
});

it('can start a ride before play settles, switch off and on during it and keep the place', async () => {
  const { audio, music, fade } = setup();
  music.menu(false, 'dawn', true);
  await tick();
  expect(audio.play).toHaveBeenCalledOnce();
  expect(fade.mock.lastCall?.[0]).toBeCloseTo(0.631);
  audio.currentTime = 17;
  music.menu(false, 'dawn', false);
  expect(fade).toHaveBeenLastCalledWith(0, 1.2);
  await tick(1200);
  music.play();
  music.next();
  expect(audio.paused).toBe(true);
  music.menu(false, 'dawn', true);
  await tick();
  expect([audio.paused, audio.currentTime, audio.src]).toEqual([false, 17, 'music/a']);
  expect(fade.mock.lastCall?.[0]).toBeCloseTo(0.631);
});

it('stays stopped with the name through a menu, mute and another ride, then resumes in place', async () => {
  const { audio, music } = setup();
  await tick();
  audio.currentTime = 13;
  music.stop();
  expect(music.stopped).toBe(true);
  expect(music.nowPlaying?.title).toBe('a');
  music.menu(false, 'dawn', true);
  music.menu(true, 'sunset');
  music.enable(false);
  music.enable(true);
  music.menu(false, 'sunset', true);
  await tick(3000);
  expect(music.nowPlaying?.title).toBe('a');
  expect(audio.paused).toBe(true);
  expect(audio.play).toHaveBeenCalledOnce();
  music.play();
  await tick();
  expect([music.stopped, audio.paused, audio.currentTime]).toEqual([false, false, 13]);
  expect(audio.files).toEqual(['music/a']);
});

it('skips straight away, restarts at three seconds, retraces history, then draws from the right round', async () => {
  const { audio, music, fade } = setup([song('a', 'day'), song('b', 'day'), song('c', 'day'), song('d', 'evening')]);
  await tick();
  audio.currentTime = 1;
  music.previous();
  expect(audio.currentTime).toBe(0);
  music.stop();
  music.next();
  await tick();
  expect([music.stopped, audio.src, audio.paused]).toEqual([false, 'music/b', false]);
  expect(fade.mock.lastCall?.[1]).toBeLessThanOrEqual(0.2);
  audio.currentTime = 3;
  music.previous();
  expect([audio.src, audio.currentTime]).toEqual(['music/b', 0]);
  audio.currentTime = 2.99;
  music.stop();
  music.previous();
  await tick();
  expect([music.stopped, audio.src, audio.paused]).toEqual([false, 'music/a', false]);
  music.next();
  await tick();
  expect(audio.src).toBe('music/b');
  music.next();
  await tick();
  expect(audio.src).toBe('music/c');
  music.menu(false, 'sunset', true);
  music.previous();
  await tick();
  expect(audio.src).toBe('music/b');
  audio.finish();
  await tick(1499);
  expect(audio.paused).toBe(true);
  await tick(1);
  expect(audio.src).toBe('music/c');
  music.next();
  await tick();
  expect(audio.src).toBe('music/d');
  expect(fade.mock.lastCall?.[0]).toBeCloseTo(0.631);
});

it('can leave the gap early without skipping a song in history or starting twice', async () => {
  const { audio, music } = setup([song('a'), song('b'), song('c')]);
  await tick();
  music.next();
  await tick();
  music.previous();
  await tick();
  audio.finish();
  music.next();
  await tick();
  expect(audio.src).toBe('music/b');
  await tick(1500);
  expect(audio.play).toHaveBeenCalledTimes(4);
});

it('takes media keys with title and artist, even if an action is unsupported', async () => {
  const { audio, music } = setup();
  const keys = new Map<string, () => void>();
  const session = {
    metadata: null, playbackState: 'none',
    setActionHandler(action: string, press: () => void) {
      if (action === 'stop') throw new TypeError();
      keys.set(action, press);
    },
  };
  vi.stubGlobal('navigator', { mediaSession: session });
  vi.stubGlobal('MediaMetadata', class { constructor(data: object) { Object.assign(this, data); } });
  mediaKeys(music);
  await tick();
  expect(session.metadata).toMatchObject({ title: 'a', artist: 'M' });
  keys.get('pause')!();
  expect([session.playbackState, audio.paused]).toEqual(['paused', true]);
  keys.get('play')!();
  await tick();
  expect([session.playbackState, audio.paused]).toEqual(['playing', false]);
  keys.get('nexttrack')!();
  await tick();
  expect(session.metadata).toMatchObject({ title: 'b' });
  keys.get('previoustrack')!();
  await tick();
  expect(audio.src).toBe('music/a');
  music.enable(false);
  keys.get('play')!();
  expect(audio.paused).toBe(true);
  expect(session.metadata).toBeNull();
});

it('still plays without a media session', async () => {
  const { audio, music } = setup();
  vi.stubGlobal('navigator', {});
  mediaKeys(music);
  await tick();
  expect(audio.paused).toBe(false);
});
