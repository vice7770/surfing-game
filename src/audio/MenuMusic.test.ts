import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MenuMusic, parseSongs } from './MenuMusic';

const song = (file: string, when = 'both') => ({ file, title: file, maker: 'M', when, licence: 'test' });

class Media extends EventTarget {
  src = '';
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
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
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
    if (i % 2) music.next();
    else audio.finish();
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
  expect(music.nowPlaying).toEqual({ title: 'a', maker: 'M' });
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
