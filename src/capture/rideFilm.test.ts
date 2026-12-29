import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filmBits, filmSize, fitted, startFilm, type Game, type Tap } from './rideFilm';
import { videoType, VIDEO_TYPES } from './videoType';

/** The waits at a film's end are short here. */
beforeEach(() => {
  const own = setTimeout;
  vi.stubGlobal('setTimeout', (done: () => void, ms = 0) => own(done, Math.min(ms, 10)));
});
afterEach(() => vi.unstubAllGlobals());

/** A browser that records, and what its parts were told. `card`: it takes the pictures out of the game's own graphics context, as Chrome does. */
function browser({ types = VIDEO_TYPES, shutter = 'track' as 'track' | 'stream' | 'none', card = false, starts = true } = {}) {
  const did: string[] = [], drawn: number[][] = [], words: string[] = [], frames: { format: string; codedWidth: number; codedHeight: number }[] = [];
  class Recorder extends EventTarget {
    static isTypeSupported = (type: string) => types.includes(type);
    static last: Recorder;
    state = 'inactive';
    constructor(readonly stream: { tracks: string[] }, readonly asked: { mimeType: string; videoBitsPerSecond: number }) { super(); Recorder.last = this; }
    get mimeType() { return this.asked.mimeType; }
    start() { if (!starts) throw new Error('no encoder'); this.state = 'recording'; }
    pause() { this.state = 'paused'; did.push('pause'); }
    resume() { this.state = 'recording'; did.push('resume'); }
    stop() { did.push('stop'); this.state = 'inactive'; this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob(['abc']) })); this.dispatchEvent(new Event('stop')); }
  }
  const requestFrame = () => { did.push('picture'); };
  const track = { stop: () => did.push('track off'), ...(shutter === 'track' ? { requestFrame } : {}) };
  const stream = { tracks: [] as string[], getVideoTracks: () => [track], addTrack(one: string) { this.tracks.push(one); }, ...(shutter === 'stream' ? { requestFrame } : {}) };
  const pen = { drawImage: (_: unknown, ...place: number[]) => drawn.push(place), fillRect: () => did.push('fill'), fillText: (text: string) => words.push(text), measureText: () => ({ width: 100 }) };
  vi.stubGlobal('MediaRecorder', Recorder);
  vi.stubGlobal('HTMLCanvasElement', class { captureStream() {} });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pen, captureStream: () => stream }) });
  if (card) {
    vi.stubGlobal('MediaStream', class { tracks: unknown[]; constructor(tracks: unknown[]) { this.tracks = tracks; } addTrack(one: unknown) { this.tracks.push(one); } });
    vi.stubGlobal('MediaStreamTrackGenerator', class { stop = track.stop; writable = { getWriter: () => ({ write: (frame: typeof frames[number]) => { frames.push(frame); return Promise.resolve(); } }) }; });
    vi.stubGlobal('VideoFrame', class { constructor(bytes: Uint8Array, init: object) { Object.assign(this, init, { length: bytes.length }); } close() {} });
  }
  return { did, drawn, words, stream, frames, Recorder };
}

/** The game's canvas and its graphics context, which keeps count of what is made and given back. `slow`: the card has nothing ready before this is set to false. */
function game({ width = 1440, height = 810, error = 0 } = {}) {
  const living = new Map<string, number>(), card = { slow: false, lost: false, error, reads: 0 };
  const count = (kind: string, by: number) => living.set(kind, (living.get(kind) ?? 0) + by);
  const named = {
    getError: () => { const { error } = card; card.error = 0; return error; }, isContextLost: () => card.lost, getContextAttributes: () => ({ alpha: true }), getProgramParameter: () => true, isEnabled: () => false,
    getParameter: (name: string) => (card.lost ? null : name === 'VIEWPORT' ? [0, 0, 1, 1] : name === 'COLOR_WRITEMASK' ? [true, true, true, true] : null), getUniformLocation: () => 1,
    getSyncParameter: () => (card.slow ? 'waiting' : 'SIGNALED'), readPixels: () => { card.reads += 1; }, fenceSync: () => { count('Sync', 1); return {}; },
  };
  const gl = new Proxy(named, {
    has: () => true,
    get(own, name: string) {
      if (name in own) return own[name as keyof typeof own];
      if (/^[A-Z0-9_]+$/.test(name)) return name;
      const kind = /^(create|delete)(\w+)$/.exec(name);
      return kind ? () => { count(kind[2], kind[1] === 'create' ? 1 : -1); return {}; } : name.startsWith('drawingBuffer') ? 100 : () => {};
    },
  });
  const canvas = Object.assign(new EventTarget(), { width, height });
  return { canvas, card, living, game: { canvas, gl } as unknown as Game };
}
const quiet = (did: string[] = []): Tap => ({ stream: { getAudioTracks: () => [] } as unknown as MediaStream, end: () => did.push('sound off') });
const wait = setTimeout, settled = (ms = 20) => new Promise((done) => wait(done, ms));

describe('the kind of file', () => {
  it('is the first this browser writes, mp4 before webm', () => {
    browser();
    expect(videoType()).toBe('video/mp4;codecs=avc1.64002A,mp4a.40.2');
    browser({ types: ['video/webm', 'video/webm;codecs=vp9,opus'] });
    expect(videoType()).toBe('video/webm;codecs=vp9,opus');
  });

  it('is none where the browser can’t record: no recorder, no canvas stream, no known type', () => {
    browser({ types: [] });
    expect(videoType()).toBeUndefined();
    vi.stubGlobal('HTMLCanvasElement', class {});
    expect(videoType()).toBeUndefined();
    vi.unstubAllGlobals();
    expect(videoType()).toBeUndefined();
  });
});

describe('the film', () => {
  it('gives moving water enough bits, and a small picture never too few', () => {
    expect([filmBits([1920, 1080]), filmBits([640, 360])]).toEqual([16e6, 6e6]);
  });

  it('is the game’s picture, at most 1080 lines, lying or standing', () => {
    expect([filmSize([1440, 810]), filmSize([2880, 1620]), filmSize([2560, 1080]), filmSize([844, 390]), filmSize([1080, 1920])]).toEqual([[1440, 810], [1920, 1080], [1920, 810], [844, 390], [1080, 1920]]);
  });

  it('has sides that the bytes can be packed in', () => {
    for (const size of [[1441, 811], [391, 845], [1, 1]] as const) {
      const [width, height] = filmSize(size);
      expect([width % 4, height % 2]).toEqual([0, 0]);
    }
  });

  it('keeps the whole picture in its own shape after the window has changed', () => {
    expect(fitted([1440, 810], [1440, 810])).toEqual([0, 0, 1440, 810]);
    // What the sea guard makes of it is the same shape but for a rounded dot.
    expect(fitted([751, 422], [1440, 810])).toEqual([0, 0, 1440, 810]);
    expect(fitted([800, 800], [1440, 810])).toEqual([315, 0, 810, 810]);
    expect(fitted([1600, 400], [1440, 810])).toEqual([0, 225, 1440, 360]);
  });
});

describe('out of the game’s own graphics context', () => {
  it('gives the recorder every picture, the first and the last one too, though they are read late', async () => {
    const { did, frames } = browser({ card: true }), { game: surf, card } = game();
    const film = startFilm(surf, [1440, 810], quiet(did), () => {});
    film.picture();
    // The sound begins with the first picture, not before it.
    expect(did).toEqual(['pause']);
    await settled();
    film.picture();
    // Nothing of the second has been read yet, and then the card takes its time over it.
    card.slow = true;
    const file = film.end();
    await settled(40);
    expect(did).toEqual(['pause']);
    card.slow = false;
    await file;
    expect(frames).toMatchObject([1, 2].map(() => ({ format: 'NV12', codedWidth: 1440, codedHeight: 810, length: 1440 * 810 * 1.5 })));
    // It stands still while the encoder gives out what it still has, and only then stops.
    expect(did).toEqual(['pause', 'resume', 'pause', 'stop', 'track off', 'sound off']);
  });

  it('makes nothing before it starts and gives everything back, after a changed size too', async () => {
    browser({ card: true });
    const { game: surf, canvas, living } = game();
    expect(living.size).toBe(0);
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture({ title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' });
    Object.assign(canvas, { width: 1224, height: 688 });
    film.picture();
    await settled();
    expect(living.get('Program')).toBe(1);
    film.picture();
    await film.end();
    expect(Object.fromEntries(living)).toEqual({ Program: 0, Shader: 0, VertexArray: 0, Texture: 0, Framebuffer: 0, Buffer: 0, Sync: 0 });
  });

  it('never waits for a card that is behind: it leaves pictures out', async () => {
    const { frames } = browser({ card: true }), { game: surf, card } = game();
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    card.slow = true;
    for (let i = 0; i < 6; i += 1) { film.picture(); await settled(); }
    expect([card.reads, frames.length]).toEqual([4, 0]);
    card.slow = false;
    await film.end();
    expect(frames).toHaveLength(4);
  });

  it('waits for no picture of a card that is lost', async () => {
    const { frames } = browser({ card: true }), { game: surf, card } = game();
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture();
    await settled();
    film.picture();
    await settled();
    card.slow = card.lost = true;
    // A lost context answers nothing at all, and the game may draw once more before it hears of it.
    expect(() => film.picture()).not.toThrow();
    const from = performance.now(), file = await film.end();
    expect([file.size, frames.length, performance.now() - from < 100]).toEqual([3, 1, true]);
  });

  it('takes the plain way when the card won’t have it, and leaves nothing behind there', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { did, stream } = browser({ card: true }), { game: surf, living, card } = game();
    let asked = 0;
    // The first question clears what was there before; the second is about the trial.
    Object.defineProperty(card, 'error', { get: () => ((asked += 1) === 2 ? 1282 : 0), set: () => {} });
    startFilm(surf, [1440, 810], { ...quiet(), stream: { getAudioTracks: () => ['sound'] } as unknown as MediaStream }, () => {}).picture();
    expect([did, stream.tracks]).toEqual([['track off', 'pause', 'resume', 'fill', 'picture'], ['sound']]);
    expect([...living.values()].every((left) => left === 0)).toBe(true);
  });
});

describe('the plain way', () => {
  it('takes one picture for each of the game’s, clears the edges only when its shape changes, and writes the song when told', () => {
    const { did, drawn, words, stream } = browser(), { game: surf, canvas } = game();
    const film = startFilm(surf, [1440, 810], { stream: { getAudioTracks: () => ['sound'] } as unknown as MediaStream, end: () => {} }, () => {});
    expect(stream.tracks).toEqual(['sound']);
    film.picture();
    film.picture({ title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' });
    // The strip's paper is filled once; the film's own edges were cleared once.
    expect([did, drawn.length, words]).toEqual([['pause', 'resume', 'fill', 'picture', 'fill', 'picture'], 3, ['Beach Resort', 'Purrple Cat, CC BY 4.0']]);
    canvas.width = 405;
    film.picture();
    expect([did.slice(6), drawn.at(-1)![2] < 600]).toEqual([['fill', 'picture'], true]);
  });

  it('takes nothing while it waits, and ends with a file and without a sound left open', async () => {
    const { did } = browser(), broke = vi.fn(), film = startFilm(game().game, [1440, 810], quiet(did), broke);
    film.picture();
    did.length = 0;
    film.wait(true);
    film.picture();
    film.wait(false);
    const file = await film.end();
    film.picture();
    expect([did, file.size, file.type]).toEqual([['pause', 'resume', 'pause', 'stop', 'track off', 'sound off'], 3, 'video/mp4']);
    expect(broke).not.toHaveBeenCalled();
  });

  it('begins with the ride when that still waits, and has no file without a single picture', async () => {
    const { did } = browser(), film = startFilm(game().game, [1440, 810], undefined, () => {});
    film.wait(true);
    film.wait(false);
    expect(did).toEqual(['pause']);
    expect((await film.end()).size).toBe(0);
  });

  it('tells when the browser ends it by itself', () => {
    const { Recorder } = browser(), broke = vi.fn();
    startFilm(game().game, [1440, 810], undefined, broke);
    Recorder.last.stop();
    expect(broke).toHaveBeenCalledOnce();
  });

  it('films with the older call too, and refuses where there is none or nothing records, with no sound left open', () => {
    const { did } = browser({ shutter: 'stream' });
    startFilm(game().game, [1440, 810], undefined, () => {}).picture();
    expect(did).toContain('picture');
    for (const can of [{ shutter: 'none' as const }, { starts: false }]) {
      const { did } = browser(can);
      expect(() => startFilm(game().game, [1440, 810], quiet(did), () => {})).toThrow();
      expect(did).toContain('sound off');
    }
  });
});
