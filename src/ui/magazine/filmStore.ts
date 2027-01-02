/** What came of asking for a film. 'stopped': by us, and what had come is kept. 'broken': the line broke or went silent; what had come is kept too. */
export type Came = 'there' | 'stopped' | 'broken' | 'missing' | 'slow';

/** So long nothing may come before a line counts as broken, ms. */
const SILENT_MS = 15_000;
/** A line that brings less than this over its first seconds is no line for films: bytes a second. */
const SLOW = { after: 8000, rate: 1.5e6 / 8 };
/** A film that is there has this long to show its first picture, ms. */
const START_MS = 4000;
const CACHE = 'breakline-films-';
/** What the sharp films are: `docs/style/films/README.md`. */
const SHARP = { contentType: 'video/mp4; codecs="hvc1.1.6.L150.B0"', width: 3840, height: 2160, bitrate: 10_000_000, framerate: 30 };

interface Part { parts: Uint8Array<ArrayBuffer>[]; bytes: number; tag?: string }

/** The store for these films, with what came at earlier visits. `sharps`: those the screen is worth the sharp file of; it comes where the graphics chip plays it. */
export async function openStore(films: readonly string[], sharps: readonly string[], version: string): Promise<FilmStore> {
  // Not `smooth`: Chrome takes that from what it has played before, so a few pictures left out at one visit would give the next one the small films.
  const can = sharps.length ? await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: SHARP }).catch(() => undefined) : undefined;
  const store = new FilmStore(can?.supported && can.powerEfficient ? sharps : [], version);
  await store.look(films);
  return store;
}

/**
 * The films' files. One is fetched at a time, and a stop keeps what has come: the next time it goes on from there. A film that has come lies in the browser's own
 * store on the disk, under the number of this set of films (`version`), so it is fetched once and not at every visit. Where a browser has no such store it stays in memory.
 */
export class FilmStore {
  private readonly there = new Set<string>();
  private readonly kept = new Map<string, Blob>();
  private readonly begun = new Map<string, Part>();
  private readonly shelf: Promise<Cache | undefined>;
  /** The films it has handed out. */
  private readonly out = new Set<HTMLElement>();
  private gone = false;
  private now?: { name: string; stop: AbortController };

  private readonly sharps: Set<string>;

  constructor(sharps: readonly string[], version: string) {
    this.sharps = new Set(sharps);
    this.shelf = this.openShelf(CACHE + version);
  }

  private async openShelf(mine: string): Promise<Cache | undefined> {
    try {
      if (typeof caches === 'undefined') return undefined;
      // The films of an older version go.
      for (const name of await caches.keys()) if (name.startsWith(CACHE) && name !== mine) await caches.delete(name);
      return await caches.open(mine);
    } catch {
      return undefined;
    }
  }

  private file(name: string): string { return `films/${this.sharps.has(name) ? 'sharp/' : ''}${name}.mp4`; }

  has(name: string): boolean { return this.there.has(name); }

  /** A part of it has come. */
  half(name: string): boolean { return (this.begun.get(name)?.bytes ?? 0) > 0; }

  /** The film that is on its way. */
  get loading(): string | undefined { return this.now?.name; }

  /** Which of these came at an earlier visit. */
  async look(names: readonly string[]): Promise<void> {
    const shelf = await this.shelf;
    if (!shelf) return;
    await Promise.all(names.map(async (name) => { if (await shelf.match(this.file(name)).catch(() => undefined)) this.there.add(name); }));
  }

  /** The film, not yet in the page. None: the browser has thrown its bytes away, and it counts as not there. */
  async film(name: string): Promise<HTMLVideoElement | undefined> {
    const bytes = this.kept.get(name) ?? await this.shelf.then((shelf) => shelf?.match(this.file(name))).then((answer) => answer?.blob()).catch(() => undefined);
    if (!bytes) this.there.delete(name);
    if (!bytes || this.gone) return undefined;
    const film = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: URL.createObjectURL(bytes) });
    this.out.add(film);
    return film;
  }

  /** Starts a film that stands in the page. Whether its first picture is there in time. */
  start(film: HTMLVideoElement, sleep: (ms: number) => Promise<void>): Promise<boolean> {
    const drawn = new Promise<void>((done) => { if (film.requestVideoFrameCallback) film.requestVideoFrameCallback(() => done()); else done(); });
    return Promise.race([film.play().then(() => Promise.race([drawn, sleep(250)])).then(() => true, () => false), sleep(START_MS).then(() => false)]);
  }

  /** Gives a film's memory back. Anything else it leaves as it is. */
  close(layer: HTMLElement): void {
    if (!this.out.delete(layer)) return;
    const film = layer as HTMLVideoElement;
    film.pause();
    film.onended = film.onerror = null;
    URL.revokeObjectURL(film.src);
    film.removeAttribute('src');
    film.load();
  }

  /** Nothing is fetched or handed out any more, and the films leave the page. */
  dispose(): void {
    this.gone = true;
    this.stop();
    for (const film of [...this.out]) { this.close(film); film.remove(); }
  }

  /** It can't be shown: it is asked for anew, whole. `small`: as the small file from now on. */
  async drop(name: string, small = false): Promise<void> {
    const file = this.file(name);
    this.there.delete(name);
    this.kept.delete(name);
    this.begun.delete(name);
    if (small) this.sharps.delete(name);
    await this.shelf.then((shelf) => shelf?.delete(file)).catch(() => undefined);
  }

  /** Every load stops here and now. */
  stop(): void {
    this.now?.stop.abort();
    this.now = undefined;
  }

  async load(name: string): Promise<Came> {
    this.stop();
    const stop = new AbortController(), mine = this.now = { name, stop }, part: Part = this.begun.get(name) ?? { parts: [], bytes: 0 };
    this.begun.set(name, part);
    let silent: ReturnType<typeof setTimeout> | undefined, broke = false;
    const heard = () => { clearTimeout(silent); silent = setTimeout(() => { broke = true; stop.abort(); }, SILENT_MS); };
    try {
      heard();
      const headers: Record<string, string> = part.bytes ? { range: `bytes=${part.bytes}-`, ...(part.tag ? { 'if-range': part.tag } : {}) } : {};
      const answer = await fetch(this.file(name), { signal: stop.signal, cache: 'no-store', priority: 'low', headers });
      if (answer.status === 404 || answer.status === 410) return 'missing';
      if (!answer.ok || !answer.body) throw new Error(String(answer.status));
      // A host that knows no parts, or has another file by now, begins at the beginning.
      if (answer.status !== 206) Object.assign(part, { parts: [], bytes: 0 });
      part.tag = answer.headers.get('etag') ?? undefined;
      const whole = part.bytes + Number(answer.headers.get('content-length') ?? NaN), from = performance.now(), had = part.bytes, reader = answer.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        heard();
        part.parts.push(value as Uint8Array<ArrayBuffer>);
        part.bytes += value.byteLength;
        const ms = performance.now() - from;
        if (ms > SLOW.after && part.bytes - had < SLOW.rate * ms / 1000) {
          stop.abort();
          this.begun.delete(name);
          return 'slow';
        }
      }
      if (part.bytes < whole) throw new Error('it ended early');
      const film = new Blob(part.parts, { type: 'video/mp4' });
      this.begun.delete(name);
      await this.keep(name, film);
      this.there.add(name);
      return 'there';
    } catch {
      return stop.signal.aborted && !broke ? 'stopped' : 'broken';
    } finally {
      clearTimeout(silent);
      if (this.now === mine) this.now = undefined;
    }
  }

  private async keep(name: string, film: Blob): Promise<void> {
    try {
      const shelf = await this.shelf;
      if (!shelf) throw new Error('no shelf');
      await shelf.put(this.file(name), new Response(film, { headers: { 'content-type': film.type, 'content-length': String(film.size) } }));
    } catch {
      this.kept.set(name, film);
    }
  }
}
