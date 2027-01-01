/** What came of asking for a film. 'stopped': by us, and what had come is kept. 'broken': the line broke or went silent; what had come is kept too. */
export type Came = 'there' | 'stopped' | 'broken' | 'missing' | 'slow';

/** So long nothing may come before a line counts as broken, ms. */
const SILENT_MS = 15_000;
/** A line that brings less than this over its first seconds is no line for films: bytes a second. */
const SLOW = { after: 8000, rate: 1.5e6 / 8 };
const CACHE = 'breakline-films-';

interface Part { parts: Uint8Array<ArrayBuffer>[]; bytes: number; tag?: string }

/**
 * The films' files. One is fetched at a time, and a stop keeps what has come: the next time it goes on from there. A film that has come lies in the browser's own
 * store on the disk, under the number of this set of films (`version`), so it is fetched once and not at every visit. Where a browser has no such store it stays in memory.
 */
export class FilmStore {
  private readonly there = new Set<string>();
  private readonly kept = new Map<string, Blob>();
  private readonly begun = new Map<string, Part>();
  private readonly shelf: Promise<Cache | undefined>;
  private now?: { name: string; stop: AbortController };

  constructor(private readonly file: (name: string) => string, version: string) {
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

  /** The film's bytes. None: the browser has thrown them away, and it counts as not there. */
  async open(name: string): Promise<Blob | undefined> {
    const found = this.kept.get(name) ?? await this.shelf.then((shelf) => shelf?.match(this.file(name))).then((answer) => answer?.blob()).catch(() => undefined);
    if (!found) this.there.delete(name);
    return found;
  }

  /** It can't be shown: it is asked for anew, whole. */
  async drop(name: string): Promise<void> {
    this.there.delete(name);
    this.kept.delete(name);
    this.begun.delete(name);
    await this.shelf.then((shelf) => shelf?.delete(this.file(name))).catch(() => undefined);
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
