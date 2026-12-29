import { PictureReader, type Note, type Place } from './pictureReader';
import { videoType } from './videoType';

/*
 * A ride as a video file. The browser writes it itself while the ride goes on: every picture of the game goes into it, always at the film's own size, and the sound
 * comes from the game's sound engine. Nothing leaves the player's machine. Fetched only once the player has the recording on (`App.fetchRecorder`).
 */

export type Size = readonly [width: number, height: number];

/** The film's size: the game's picture, but never larger than 1920 by 1080 (standing up, 1080 by 1920). Its sides go by four and by two, as the bytes are packed (`pictureReader.ts`). */
export function filmSize([width, height]: Size): Size {
  const scale = Math.min(1, 1920 / Math.max(width, height), 1080 / Math.min(width, height));
  const by = (step: number, side: number) => Math.max(step, step * Math.round(side * scale / step));
  return [by(4, width), by(2, height)];
}

/** Moving water needs many bits: 16 Mbit/s at 1080 lines, less for a smaller picture, and never under 6. */
export const filmBits = ([width, height]: Size) => Math.round(Math.max(6e6, 16e6 * (width * height) / (1920 * 1080)));

/** Where a picture stands in the film: whole, in its own shape, in the middle. The film keeps the shape the window had at the start. */
export function fitted([width, height]: Size, [wide, high]: Size): Place {
  const scale = Math.min(wide / width, high / height);
  // A hair of black at an edge is the game's picture rounded to whole dots, not a changed window.
  const side = (length: number, room: number) => (length > .99 * room ? room : Math.round(length));
  const w = side(width * scale, wide), h = side(height * scale, high);
  return [Math.round((wide - w) / 2), Math.round((high - h) / 2), w, h];
}

/** What a song's licence asks for: its name, its maker, and the licence. */
export interface Credit { title: string; maker: string; licence: string }

/** A film being made. */
export interface Film {
  /** The game has just drawn a picture, and it still stands in the game's canvas. With a `credit` it is written into the lower corner. */
  picture(credit?: Credit): void;
  /** While it waits, no picture and no sound comes in, and no time passes in the film. */
  wait(on: boolean): void;
  /** Ends it, and gives the file. */
  end(): Promise<Blob>;
}

/** What the game plays, and a way to let go of it. */
export interface Tap { stream: MediaStream; end(): void }
/** Where the game's pictures come from. */
export interface Game { canvas: HTMLCanvasElement; gl: WebGLRenderingContext | WebGL2RenderingContext }

/** How the game's pictures get into the film. */
interface Shutter {
  stream: MediaStream;
  /** The game has just drawn a picture; it stands in the film at `place`, under the `note`. */
  shoot(place: Place, note?: Note): void;
  /** Resolves once the pictures that are still on their way have come. */
  rest(): Promise<void>;
  /** Lets go of everything. */
  end(): void;
  /** Called when a picture is about to go in. */
  came(): void;
  /** Called when the browser takes no more pictures. */
  broke(why: unknown): void;
}
/** Whoever makes the film says what these two do (`record`). */
const unheard = { came() {}, broke() {} };
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Lets go of each for itself: what fails with one keeps none of the others. */
function letGo(...ends: (() => void)[]): void {
  for (const end of ends) try { end(); } catch (error) { console.warn('The video leaves something behind', error); }
}

/** Chrome's own way to give a recorder one picture after the other. */
interface Generator extends MediaStreamTrack { readonly writable: WritableStream<VideoFrame> }
declare const MediaStreamTrackGenerator: undefined | (new (init: { kind: 'video' }) => Generator);

/** The sparing way: the picture is made ready inside the game's own graphics context (`pictureReader.ts`). None where the browser or the card can't. */
function fromCard({ canvas, gl }: Game, size: Size): Shutter | undefined {
  if (typeof MediaStreamTrackGenerator === 'undefined' || typeof VideoFrame === 'undefined' || !('fenceSync' in gl)) return undefined;
  let waiting = 0, track: Generator | undefined, reader: PictureReader | undefined;
  const end = () => letGo(() => track?.stop(), () => reader?.end());
  try {
    const own = track = new MediaStreamTrackGenerator({ kind: 'video' }), way = own.writable.getWriter();
    const read = reader = new PictureReader(gl, size, (bytes, at) => {
      // The encoder is behind: this picture is left out, or they would pile up in memory.
      if (waiting >= 8) return;
      try {
        const frame = new VideoFrame(bytes, {
          format: 'NV12', codedWidth: size[0], codedHeight: size[1], timestamp: Math.round(at * 1000), colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
        });
        shutter.came();
        waiting += 1;
        way.write(frame).catch((why) => { frame.close(); shutter.broke(why); }).finally(() => { waiting -= 1; });
      } catch (why) {
        shutter.broke(why);
      }
    }, (why) => shutter.broke(why));
    const shutter: Shutter = {
      ...unheard,
      stream: new MediaStream([own]),
      shoot: (place, note) => read.picture(performance.now(), [canvas.width, canvas.height], place, note),
      async rest() {
        await read.rest();
        // Read, but not yet in the film.
        for (const until = performance.now() + BEHIND; waiting && performance.now() < until;) await later(4);
        if (waiting) shutter.broke(`the browser has not taken ${waiting} of its pictures`);
      },
      end,
    };
    return shutter;
  } catch (error) {
    console.warn('The video takes the plain way', error);
    end();
    return undefined;
  }
}

/** The plain way, for the other browsers: the picture is drawn onto a canvas of the film's own. On a weak graphics card the sea has to wait for it. */
function fromCanvas({ canvas: game }: Game, [width, height]: Size): Shutter {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width, height });
  const pen = canvas.getContext('2d', { alpha: false })!, stream = canvas.captureStream(0), [track] = stream.getVideoTracks();
  // One picture for each of the game's. The call stands on the track; in older browsers on the stream.
  const shutter = [track, stream].find((one): one is CanvasCaptureMediaStreamTrack => 'requestFrame' in one);
  if (!shutter) {
    track.stop();
    throw new Error('This browser can’t film a canvas picture by picture.');
  }
  let last = '', noted: Note | undefined;
  const own: Shutter = {
    ...unheard,
    stream,
    rest: () => Promise.resolve(),
    shoot(place, note) {
      own.came();
      // Beside the game's picture stands what was drawn there before: another shape of it, or a song's name.
      if (place.join() !== last || note !== noted) pen.fillRect(0, 0, width, height);
      last = place.join();
      noted = note;
      pen.drawImage(game, ...place);
      if (note) pen.drawImage(note.picture, note.x, note.y);
      shutter.requestFrame();
    },
    end: () => track.stop(),
  };
  return own;
}

/** Begins a film of what the `game` shows, `size` large, with this sound. `broke` is told when it ends early: the browser gives up, or no picture gets into it any more. */
export function startFilm(game: Game, size: Size, sound: Tap | undefined, broke: () => void): Film {
  let shutter: Shutter | undefined;
  const ends = [() => shutter?.end(), () => sound?.end()];
  /** Lets go of the card, the picture's track and the sound, once. */
  const release = () => letGo(...ends.splice(0));
  try {
    shutter = fromCard(game, size) ?? fromCanvas(game, size);
    for (const heard of sound?.stream.getAudioTracks() ?? []) shutter.stream.addTrack(heard);
    return record(game.canvas, size, shutter, release, broke);
  } catch (error) {
    release();
    throw error;
  }
}

/**
 * The encoder is a few pictures behind, and more while it starts beside a busy graphics card. What it has not given out when the recorder stops is lost (Chrome throws it
 * away), and nothing tells when it has caught up. So the recorder waits before it stops: this long, and a film's first seconds at least, ms.
 */
const BEHIND = 400, START = 3000;
/** So many pictures one after the other that never got into the film, a second of the ride: it would only go on with a standing picture. */
const LOST = 30;

function record(canvas: HTMLCanvasElement, size: Size, shutter: Shutter, release: () => void, broke: () => void): Film {
  const recorder = new MediaRecorder(shutter.stream, { mimeType: videoType(), videoBitsPerSecond: filmBits(size), audioBitsPerSecond: 160e3 }), parts: Blob[] = [];
  let ending: Promise<Blob> | undefined, begun = false, ran = false, asked = false, broken = false, waits = false, lost = 0, credited: Credit | undefined, note: Note | undefined;
  const file = () => new Blob(ran ? parts : [], { type: recorder.mimeType.split(';')[0] }), run = () => { recorder.resume(); ran = true; };
  /** The film has less in it than the player saw, whatever it is ended for afterwards. */
  const breaks = (why: unknown) => {
    if (broken) return;
    broken = true;
    console.warn('The video ends early', why);
    broke();
  };
  recorder.addEventListener('dataavailable', ({ data }) => { parts.push(data); });
  recorder.addEventListener('error', (event) => breaks((event as Event & { error?: unknown }).error ?? event));
  const over = () => recorder.state === 'inactive', ended = new Promise<void>((done) => {
    recorder.addEventListener('stop', () => {
      release();
      if (!asked) breaks('the browser has stopped it');
      done();
    }, { once: true });
  });
  // A piece every second: what has been written so far is safe if the browser gives up.
  recorder.start(1000);
  // The file lays the beginning of the sound on that of the picture. The first picture comes a moment after the press, so the sound waits for it.
  recorder.pause();
  shutter.came = () => {
    lost = 0;
    if (begun) return;
    begun = true;
    if (!waits && recorder.state === 'paused') run();
  };
  // Once it is asked to stop, a picture that comes too late is nobody's loss.
  shutter.broke = (why) => { if (!asked) breaks(why); };
  const began = performance.now();
  return {
    picture(credit) {
      if (waits || ending) return;
      if ((lost += 1) > LOST) return shutter.broke('no picture has come for a second');
      if (credit && credit !== credited) note = creditNote(credited = credit, size);
      shutter.shoot(fitted([canvas.width, canvas.height], size), credit && note);
    },
    wait(on) {
      waits = on;
      if (on && recorder.state === 'recording') recorder.pause();
      else if (!on && begun && recorder.state === 'paused') run();
    },
    end() {
      return ending ??= (async () => {
        try {
          if (!over()) {
            await shutter.rest().catch(shutter.broke);
            if (recorder.state === 'recording') recorder.pause();
            await later(Math.max(BEHIND, START - (performance.now() - began)));
            if (!over()) {
              asked = true;
              recorder.stop();
            }
          }
          await ended;
        } catch (error) {
          shutter.broke(error);
        } finally {
          release();
        }
        return file();
      })();
    },
  };
}

const BIG = "'Barlow Condensed', 'DIN Condensed', 'Arial Narrow', sans-serif", SERIF = "'Source Serif 4', Charter, Georgia, serif";

/** The song on a strip of paper for the lower left corner, in the letters of the player beside Pause. */
function creditNote({ title, maker, licence }: Credit, [width, height]: Size): Note {
  const size = 10 + .022 * Math.min(width, height), small = Math.max(12, .72 * size), pad = .6 * size, edge = Math.round(1.4 * size);
  const lines = [{ text: title, font: `700 ${size}px ${BIG}`, down: size }, { text: `${maker}, ${licence}`, font: `400 ${small}px ${SERIF}`, down: 1.25 * small }];
  const picture = document.createElement('canvas'), pen = picture.getContext('2d', { alpha: false })!;
  const wide = lines.map(({ text, font }) => { pen.font = font; return pen.measureText(text).width; });
  Object.assign(picture, { width: Math.ceil(Math.max(...wide) + 2 * pad), height: Math.ceil(lines[0].down + lines[1].down + 1.5 * pad) });
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, picture.width, picture.height);
  pen.fillStyle = '#101820';
  let y = .6 * pad;
  for (const { text, font, down } of lines) {
    pen.font = font;
    y += down;
    pen.fillText(text, pad, y - .12 * down);
  }
  return { picture, x: edge, y: height - edge - picture.height };
}
