import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LONGEST, RideVideo, clock, filmName } from './RideVideo';
import type { Credit, Film } from './rideFilm';

const SONG: Credit = { title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' }, OTHER: Credit = { ...SONG, title: 'Bossa Antigua', maker: 'Kevin MacLeod' };

/** A ride with the recording: the time goes on by hand, and what the film was told stands in `did`. */
function ride({ size = 9, begins = true, end = (): Promise<void> => Promise.resolve(), picture = () => {} } = {}) {
  let ms = 1000, broke = () => {};
  const did: string[] = [], credits: (string | undefined)[] = [], saved: string[] = [], told: string[] = [];
  const now: { song?: Credit } = {};
  const film: Film = {
    picture: (credit) => { credits.push(credit?.title); picture(); },
    wait: (on) => { did.push(on ? 'waits' : 'goes on'); },
    end: () => { did.push('ends'); return end().then(() => ({ size, type: 'video/mp4' }) as Blob); },
  };
  const video = new RideVideo({
    begin: (gaveUp) => { if (!begins) throw new Error('no recorder'); broke = gaveUp; did.push('begins'); return film; },
    song: () => now.song, place: () => 'Canyon', save: (_, name) => saved.push(name), changed: () => {}, tell: (ending) => told.push(ending), now: () => ms,
  });
  /** So many seconds of the ride, four pictures in each unless said otherwise. */
  const surf = (seconds: number, pictures = 4) => { for (let i = 0; i < Math.round(seconds * pictures); i += 1) { ms += 1000 / pictures; video.picture(); } };
  return { video, did, credits, saved, told, now, surf, later: (seconds: number) => { ms += seconds * 1000; }, broke: () => broke() };
}
const settled = () => new Promise((done) => setTimeout(done));

const listeners = new Map<string, (event: Event) => void>();
beforeEach(() => {
  listeners.clear();
  vi.stubGlobal('window', { addEventListener: (name: string, heard: (event: Event) => void) => listeners.set(name, heard), removeEventListener: (name: string) => listeners.delete(name) });
});
afterEach(() => vi.unstubAllGlobals());

describe('the recording of a ride', () => {
  it('starts and stops with the same press and saves one file', async () => {
    const { video, did, saved, told, surf } = ride();
    video.toggle();
    expect(video.running).toBe(true);
    surf(8);
    video.toggle();
    expect(video.running).toBe(false);
    await settled();
    expect(did).toEqual(['begins', 'ends']);
    expect(saved).toEqual([expect.stringMatching(/^Breakline Canyon \d{4}-\d\d-\d\d \d\d\.\d\d\.\d\d\.mp4$/)]);
    expect(told).toEqual(['saved']);
  });

  it('counts the ride, not the pause: the film waits and goes on', () => {
    const { video, did, surf, later } = ride();
    video.toggle();
    surf(3);
    video.wait(true);
    video.wait(true);
    later(60);
    expect(video.seconds).toBe(3);
    video.wait(false);
    surf(2);
    expect(video.seconds).toBe(5);
    expect(did).toEqual(['begins', 'waits', 'goes on']);
  });

  it('takes no picture while it waits', () => {
    const { video, credits, surf } = ride();
    video.toggle();
    surf(1);
    video.wait(true);
    surf(1);
    expect(credits).toHaveLength(4);
  });

  it('takes thirty pictures a second, however many the game draws, and all of a slower game', () => {
    for (const [drawn, filmed] of [[60, 30], [120, 30], [40, 30], [30, 30], [29.9, 29.9], [20, 20]]) {
      const { video, credits, surf } = ride();
      video.toggle();
      surf(10, drawn);
      expect(Math.abs(credits.length / 10 - filmed), `${drawn} drawn, ${credits.length / 10} filmed`).toBeLessThanOrEqual(.2);
    }
  });

  it('can be recorded a second time in the same ride, from nought', async () => {
    const { video, saved, surf } = ride();
    video.toggle();
    surf(4);
    video.toggle();
    video.toggle();
    expect([video.running, video.seconds]).toEqual([true, 0]);
    await settled();
    // The first film is saved, and the page still asks before it is closed: the second runs.
    expect([saved.length, listeners.has('beforeunload')]).toEqual([1, true]);
    video.toggle();
    await settled();
    expect([saved.length, listeners.has('beforeunload')]).toEqual([2, false]);
  });

  it('asks before the page is closed, only while it runs', async () => {
    const { video } = ride(), preventDefault = vi.fn();
    expect(listeners.size).toBe(0);
    video.toggle();
    listeners.get('beforeunload')!({ preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce();
    video.toggle();
    await settled();
    expect(listeners.size).toBe(0);
  });

  it('ends by itself after ten minutes of film, saves it and says why', async () => {
    const { video, saved, told, surf } = ride();
    video.toggle();
    surf(LONGEST - 1);
    expect(video.running).toBe(true);
    surf(1);
    expect(video.running).toBe(false);
    await settled();
    expect([saved.length, told]).toEqual([1, ['full']]);
  });

  it('is saved when the ride is left, and leaving without a film does nothing', async () => {
    const { video, did, saved } = ride();
    video.stop();
    video.toggle();
    video.stop();
    video.stop();
    await settled();
    expect([did, saved.length]).toEqual([['begins', 'ends'], 1]);
  });

  it('names each song for five seconds of film, and the one that plays at the start too', () => {
    const { video, credits, now, surf, later } = ride();
    now.song = SONG;
    video.toggle();
    surf(6);
    expect(credits.filter((one) => one === SONG.title)).toHaveLength(20);
    expect(credits.at(-1)).toBeUndefined();
    // It changes during a pause: the five seconds are the film's own.
    video.wait(true);
    now.song = OTHER;
    later(30);
    video.wait(false);
    credits.length = 0;
    surf(6);
    expect(credits.filter((one) => one === OTHER.title)).toHaveLength(20);
    credits.length = 0;
    now.song = undefined;
    surf(1);
    expect(credits).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('says so when the browser won’t record, and nothing runs', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { video, told } = ride({ begins: false });
    video.toggle();
    expect([video.running, told, listeners.size]).toEqual([false, ['failed'], 0]);
  });

  it('saves what there is when the browser gives up in the middle, says that it ended early, and says so when there is nothing', async () => {
    for (const [size, words] of [[9, 'short'], [0, 'failed']] as const) {
      const { video, saved, told, surf, broke } = ride({ size });
      video.toggle();
      surf(2);
      broke();
      await settled();
      expect([video.running, saved.length, told]).toEqual([false, size ? 1 : 0, [words]]);
    }
  });

  it('says that it ended early, too, when its last pictures fail after the player’s own press', async () => {
    let come = () => {};
    const { video, told, broke } = ride({ end: () => new Promise((done) => { come = done; }) });
    video.toggle();
    video.toggle();
    broke();
    come();
    await settled();
    expect(told).toEqual(['short']);
  });

  it('never lets a failure into the game’s own picture: the film ends with what there is, and the ride goes on', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    let fails = false;
    const { video, saved, told, surf } = ride({ picture: () => { if (fails) throw new Error('no memory on the card'); } });
    video.toggle();
    surf(2);
    fails = true;
    expect(() => surf(1)).not.toThrow();
    expect(video.running).toBe(false);
    await settled();
    expect([saved.length, told, listeners.size]).toEqual([1, ['short'], 0]);
  });

  it('is over even when its end fails: the page asks no more, and says that there is no video', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { video, saved, told } = ride({ end: () => Promise.reject(new Error('the end')) });
    video.toggle();
    video.toggle();
    await settled();
    expect([saved.length, told, listeners.size]).toEqual([0, ['failed'], 0]);
  });

  it('asks before the page is closed until the last of two films is in the downloads', async () => {
    const come: (() => void)[] = [], { video, saved } = ride({ end: () => new Promise((done) => { come.push(done); }) });
    for (let press = 0; press < 4; press += 1) video.toggle();
    come[0]();
    await settled();
    expect([saved.length, video.running, listeners.has('beforeunload')]).toEqual([1, false, true]);
    come[1]();
    await settled();
    expect([saved.length, listeners.has('beforeunload')]).toEqual([2, false]);
  });
});

it('names the file by the place and the player’s own clock', () => {
  expect(filmName('Canyon', new Date(2026, 11, 29, 15, 48, 7), 'video/mp4')).toBe('Breakline Canyon 2026-12-29 15.48.07.mp4');
  expect(filmName('Wave Pool', new Date(2026, 0, 2, 3, 4, 50), 'video/webm')).toBe('Breakline Wave Pool 2026-01-02 03.04.50.webm');
});

it('tells the time as a player reads it', () => {
  expect([0, 12.9, 60, 599].map(clock)).toEqual(['0:00', '0:12', '1:00', '9:59']);
});
