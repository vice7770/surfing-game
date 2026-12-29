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
function browser({ types = VIDEO_TYPES, shutter = 'track' as 'track' | 'stream' | 'none', card = false, starts = true, generates = true } = {}) {
  /** `number`: which of the game's pictures it is (`game`). `write`: what becomes of a picture given to the film; `frame`: what a new one does. */
  const did: string[] = [], drawn: number[][] = [], words: string[] = [], frames: { format: string; codedWidth: number; codedHeight: number; timestamp: number; number: number }[] = [];
  const film = { write: (): Promise<void> => Promise.resolve(), frame: () => {}, closed: 0 };
  class Recorder extends EventTarget {
    static isTypeSupported = (type: string) => types.includes(type);
    static last: Recorder;
    state = 'inactive';
    constructor(readonly stream: { tracks: string[] }, readonly asked: { mimeType: string; videoBitsPerSecond: number }) { super(); Recorder.last = this; }
    get mimeType() { return this.asked.mimeType; }
    start() { if (!starts) throw new Error('no encoder'); this.state = 'recording'; }
    pause() { this.state = 'paused'; did.push('pause'); }
    resume() { this.state = 'recording'; did.push('resume'); }
    /** Its encoder fails: it is over by itself. */
    fail(...why: string[]) { this.state = 'inactive'; for (const one of [...why, 'dataavailable', 'stop']) this.dispatchEvent(Object.assign(new Event(one), one === 'dataavailable' ? { data: new Blob(['ab']) } : {})); }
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
    vi.stubGlobal('MediaStreamTrackGenerator', class {
      constructor() { if (!generates) throw new Error('no generator'); }
      stop = () => track.stop();
      writable = { getWriter: () => ({ write: (frame: typeof frames[number]) => { frames.push(frame); return film.write(); } }) };
    });
    vi.stubGlobal('VideoFrame', class { constructor(bytes: Uint8Array, init: object) { film.frame(); Object.assign(this, init, { length: bytes.length, number: bytes[0] }); } close() { film.closed += 1; } });
  }
  return { did, drawn, words, stream, frames, film, track, Recorder };
}

/**
 * The game's canvas and its graphics context, which keeps count of what is made and given back, and numbers the pictures turned into the film's colours. `slow`: the card
 * has nothing ready before this is set to false; `mute`: so many times it gives no sign for what it was asked.
 */
function game({ width = 1440, height = 810, error = 0 } = {}) {
  const living = new Map<string, number>(), card = { slow: false, lost: false, error, reads: 0, mute: 0, asked: 0, drawn: 0, strip: () => {}, read: () => {} };
  const bound: Record<string, { number?: number } | string | null> = { PIXEL_PACK_BUFFER_BINDING: null, ACTIVE_TEXTURE: 'TEXTURE0' }, packed = () => bound.PIXEL_PACK_BUFFER_BINDING as { number: number };
  const stored: Record<string, boolean> = { UNPACK_FLIP_Y_WEBGL: true, UNPACK_PREMULTIPLY_ALPHA_WEBGL: true };
  const count = (kind: string, by: number) => living.set(kind, (living.get(kind) ?? 0) + by);
  const named = {
    getError: () => { const { error } = card; card.error = 0; return error; }, isContextLost: () => card.lost, getContextAttributes: () => ({ alpha: true }), getProgramParameter: () => true, isEnabled: () => false,
    getParameter: (name: string) => (card.lost ? null : name === 'VIEWPORT' ? [0, 0, 1, 1] : name === 'COLOR_WRITEMASK' ? [true, true, true, true] : name in stored ? stored[name] : bound[name] ?? null), getUniformLocation: () => 1,
    getSyncParameter: () => { card.asked += 1; return card.slow ? 'waiting' : 'SIGNALED'; }, fenceSync: () => { if (card.mute > 0) { card.mute -= 1; return null; } count('Sync', 1); return {}; },
    bindBuffer: (to: string, buffer: object | null) => { bound[`${to}_BINDING`] = buffer; }, activeTexture: (unit: string) => { bound.ACTIVE_TEXTURE = unit; }, texImage2D: () => card.strip(),
    bindFramebuffer: (to: string, frame: object | null) => { bound[`${to}_BINDING`] = frame; }, pixelStorei: (what: string, on: boolean) => { stored[what] = on; },
    drawArrays: () => { card.drawn += 1; }, readPixels: () => { card.read(); card.reads += 1; packed().number = card.drawn; }, getBufferSubData: (_: string, __: number, bytes: Uint8Array) => { bytes[0] = packed().number; },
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
  return { canvas, card, living, bound, stored, game: { canvas, gl } as unknown as Game };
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

  it('gives every picture its own place in time, though the one before is asked for late', async () => {
    const { frames } = browser({ card: true }), { game: surf } = game();
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture();
    // The browser is busy: the second is drawn before the first has been asked for.
    film.picture();
    film.picture();
    await film.end();
    expect(frames.map(({ number }) => number)).toEqual([1, 2, 3]);
    expect(frames[0].timestamp <= frames[1].timestamp && frames[1].timestamp <= frames[2].timestamp).toBe(true);
  });

  it('leaves out a picture that the card gives no sign for, and one that never comes, and goes on with the next', async () => {
    const { frames } = browser({ card: true }), { game: surf, card, living } = game(), broke = vi.fn();
    const film = startFilm(surf, [1440, 810], undefined, broke);
    card.mute = 5;
    for (let i = 0; i < 7; i += 1) { film.picture(); await settled(); }
    expect(frames.map(({ number }) => number)).toEqual([6]);
    // The seventh, and three more: the card is asked for them and says nothing, until their time is over.
    card.slow = true;
    for (let i = 0; i < 3; i += 1) { film.picture(); await settled(); }
    await settled(420);
    film.picture();
    await settled();
    card.slow = false;
    film.picture();
    await film.end();
    expect(frames.map(({ number }) => number)).toEqual([6, 11, 12]);
    expect([broke.mock.calls.length, living.get('Buffer'), living.get('Sync')]).toEqual([0, 0, 0]);
  });

  it('ends when no picture has come for a second of the ride, and not before', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    browser({ card: true });
    const { game: surf, card } = game(), broke = vi.fn(), film = startFilm(surf, [1440, 810], undefined, broke);
    film.picture();
    await settled();
    card.mute = 99;
    film.picture();
    await settled();
    // The first has come meanwhile; none of the thirty after it does.
    for (let i = 0; i < 30; i += 1) film.picture();
    expect(broke).not.toHaveBeenCalled();
    film.picture();
    expect(broke).toHaveBeenCalledOnce();
  });

  it('ends when the browser takes a picture no more or can’t make one, with everything given back and a file of what there was', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const fault of ['write', 'frame'] as const) {
      const { did, film: way } = browser({ card: true }), { game: surf, living } = game(), broke = vi.fn(), film = startFilm(surf, [1440, 810], quiet(did), broke);
      film.picture();
      await settled();
      film.picture();
      await settled();
      // The first is in the film. The second fails while the last pictures are fetched.
      way[fault] = fault === 'write' ? () => Promise.reject(new Error('closed')) : () => { throw new Error('no NV12'); };
      const file = await film.end();
      expect([broke.mock.calls.length, way.closed, file.size], fault).toEqual([1, fault === 'write' ? 1 : 0, 3]);
      expect(did.slice(-3)).toEqual(['stop', 'track off', 'sound off']);
      expect(Object.values(Object.fromEntries(living)).every((left) => left === 0)).toBe(true);
    }
  });

  it('puts the game’s context back, whatever happens in the middle', async () => {
    const { frames } = browser({ card: true }), { game: surf, card, bound, stored, living } = game(), own = {}, frame = {};
    Object.assign(bound, { PIXEL_PACK_BUFFER_BINDING: own, READ_FRAMEBUFFER_BINDING: frame, ACTIVE_TEXTURE: 'TEXTURE5' });
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture();
    await settled();
    film.picture();
    await settled();
    expect([frames.length, bound.PIXEL_PACK_BUFFER_BINDING === own, bound.ACTIVE_TEXTURE]).toEqual([1, true, 'TEXTURE5']);
    card.strip = () => { throw new Error('no room'); };
    expect(() => film.picture({ title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' })).toThrow('no room');
    expect([bound.PIXEL_PACK_BUFFER_BINDING === own, bound.ACTIVE_TEXTURE, ...Object.values(stored)]).toEqual([true, 'TEXTURE5', true, true]);
    // The picture before is asked for first, and that fails.
    film.picture();
    card.read = () => { throw new Error('no read'); };
    expect(() => film.picture()).toThrow('no read');
    expect([bound.PIXEL_PACK_BUFFER_BINDING === own, bound.READ_FRAMEBUFFER_BINDING === frame]).toEqual([true, true]);
    await film.end();
    expect(living.get('Buffer')).toBe(0);
  });

  it('ends, and stops nothing else, when a read fails while nobody waits for it', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    browser({ card: true });
    const { game: surf, card } = game(), broke = vi.fn(), film = startFilm(surf, [1440, 810], undefined, broke);
    card.read = () => { throw new Error('no read'); };
    film.picture();
    await settled();
    expect(broke).toHaveBeenCalledOnce();
  });

  it('gives the card back though the track won’t stop', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { did, track } = browser({ card: true }), { game: surf, living } = game(), film = startFilm(surf, [1440, 810], quiet(did), () => {});
    track.stop = () => { throw new Error('no track'); };
    film.picture();
    await film.end();
    expect([did.at(-1), living.get('Buffer'), living.get('Program')]).toEqual(['sound off', 0, 0]);
  });

  it('is broken when it fails while it is being ended: by its encoder, by a stop nobody asked for, or by pictures that are never taken', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const why of ['error', 'stop', 'pictures'] as const) {
      const { film: way, Recorder } = browser({ card: true }), broke = vi.fn(), film = startFilm(game().game, [1440, 810], undefined, broke);
      if (why === 'pictures') way.write = () => new Promise(() => {});
      film.picture();
      await settled();
      film.picture();
      // While it stands still to give out what it still has.
      const pause = Recorder.last.pause.bind(Recorder.last);
      if (why !== 'pictures') Recorder.last.pause = () => { pause(); queueMicrotask(() => Recorder.last.fail(...(why === 'error' ? ['error'] : []))); };
      expect([(await film.end()).size, broke.mock.calls.length], why).toEqual([why === 'pictures' ? 3 : 2, 1]);
    }
  });

  it('is broken when it can’t be stopped, with what there is and everything given back', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { did, Recorder } = browser({ card: true }), { game: surf, living } = game(), broke = vi.fn(), film = startFilm(surf, [1440, 810], quiet(did), broke);
    film.picture();
    await settled();
    Recorder.last.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob(['ab']) }));
    Recorder.last.stop = () => { throw new Error('no stop'); };
    expect([(await film.end()).size, broke.mock.calls.length, did.slice(-2), living.get('Buffer')]).toEqual([2, 1, ['track off', 'sound off'], 0]);
  });

  it('is broken, too, when its encoder fails over the last of it, and not by a picture that comes after its end', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const fails of [true, false]) {
      const { film: way, Recorder } = browser({ card: true }), broke = vi.fn(), film = startFilm(game().game, [1440, 810], undefined, broke);
      film.picture();
      await settled();
      const own = Recorder.last.stop.bind(Recorder.last);
      Recorder.last.stop = () => { if (fails) Recorder.last.dispatchEvent(new Event('error')); way.write = () => Promise.reject(new Error('late')); own(); };
      await film.end();
      await settled();
      expect(broke.mock.calls.length).toBe(fails ? 1 : 0);
    }
  });

  it('waits at its end for the pictures the film is still taking', async () => {
    const { did, film: way } = browser({ card: true }), { game: surf } = game();
    let taken = () => {};
    way.write = () => new Promise((done) => { taken = done; });
    const film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture();
    const file = film.end();
    await settled(60);
    expect(did).toEqual(['pause', 'resume']);
    taken();
    await file;
    expect(did).toEqual(['pause', 'resume', 'pause', 'stop', 'track off']);
  });

  it('asks the card nothing more once the browser has ended the film', async () => {
    const { Recorder } = browser({ card: true }), { game: surf, card } = game(), film = startFilm(surf, [1440, 810], undefined, () => {});
    film.picture();
    await settled();
    card.slow = true;
    Recorder.last.stop();
    card.asked = 0;
    await film.end();
    expect(card.asked).toBe(0);
  });

  it('takes the plain way where the browser’s own way can’t be made', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { did } = browser({ card: true, generates: false });
    startFilm(game().game, [1440, 810], undefined, () => {}).picture();
    expect(did).toEqual(['pause', 'resume', 'fill', 'picture']);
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
  it('takes one picture for each of the game’s, clears the edges only when its shape or the song’s name changes, and writes the song when told', () => {
    const { did, drawn, words, stream } = browser(), { game: surf, canvas } = game();
    const film = startFilm(surf, [1440, 810], { stream: { getAudioTracks: () => ['sound'] } as unknown as MediaStream, end: () => {} }, () => {});
    expect(stream.tracks).toEqual(['sound']);
    film.picture();
    film.picture({ title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' });
    // The strip's paper is filled once, and the film cleared for it: it may stand on the black edge.
    expect([did, drawn.length, words]).toEqual([['pause', 'resume', 'fill', 'picture', 'fill', 'fill', 'picture'], 3, ['Beach Resort', 'Purrple Cat, CC BY 4.0']]);
    canvas.width = 405;
    film.picture({ title: 'Beach Resort', maker: 'Purrple Cat', licence: 'CC BY 4.0' });
    did.length = 0;
    // The name goes, and with it what stood of it beside the narrow picture; after that there is nothing to clear.
    film.picture();
    film.picture();
    expect([did, drawn.at(-1)![2] < 600]).toEqual([['fill', 'picture', 'picture'], true]);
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
      expect(did).toEqual(expect.arrayContaining(['sound off', 'track off']));
    }
  });
});
