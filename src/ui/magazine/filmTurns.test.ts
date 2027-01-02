import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LATER_FILMS, MENU_FILMS } from '../../../menuFilms';
import type { SurfChoice } from '../SurfScreen';
import { FilmFrame, filmAfter } from './FilmFrame';
import { FilmRound, orderFrom, type Scene } from './filmRound';
// It comes late in the page; here it lies ready, because the clock is not the real one.
import './filmStore';

/** What comes in place of the piece that fetches the films. */
let piece: (() => Promise<never>) | undefined;
vi.mock('./filmStore', async (real) => {
  const store = await real<typeof import('./filmStore')>();
  return { ...store, openStore: (...how: Parameters<typeof store.openStore>) => piece ? piece() : store.openStore(...how) };
});

const films = ['canyon-dawn', 'canyon-dawn-2', 'canyon-midday', 'pool-dawn', 'pool-dawn-3', 'pool-dawn-2'];
const ALL = [...MENU_FILMS, ...LATER_FILMS];
/** The frame's own tests count scenes and seconds: they keep to a round of nine. */
const NINE = ALL.filter((name) => !/-[3-9]$/.test(name));

describe('the films of one hour take turns', () => {
  it('goes on to the next and back to the first', () => {
    expect(filmAfter('canyon-dawn', 'canyon-dawn', films)).toBe('canyon-dawn-2');
    expect(filmAfter('canyon-dawn-2', 'canyon-dawn', films)).toBe('canyon-dawn');
    expect(['pool-dawn', 'pool-dawn-2', 'pool-dawn-3'].map((one) => filmAfter(one, 'pool-dawn', films))).toEqual(['pool-dawn-2', 'pool-dawn-3', 'pool-dawn']);
  });

  it('stays with the only film, which then runs as a loop', () => {
    expect(filmAfter('canyon-midday', 'canyon-midday', films)).toBe('canyon-midday');
  });

  it('never leaves the sea, and names it where it has no film', () => {
    expect(filmAfter('canyon-dawn-2', 'pool-dawn', films)).toBe('pool-dawn');
    expect(filmAfter('pool-sunset', 'pool-sunset', films)).toBe('pool-sunset');
  });
});

describe('the round of the main menu', () => {
  const sea = (name: string) => name.replace(/-\d$/, '');

  it('has every scene once, from any first, and never the same break at the same hour twice in a row', () => {
    for (const first of ALL) {
      const order = orderFrom(first, ALL);
      expect([order[0], [...order].sort()]).toEqual([first, [...ALL].sort()]);
      order.forEach((name, i) => expect(sea(name)).not.toBe(sea(order[(i + 1) % order.length])));
    }
    const far = Math.abs(orderFrom(ALL[0], ALL).indexOf('canyon-sunset-4') - orderFrom(ALL[0], ALL).indexOf('canyon-sunset-5'));
    // Two rides on one wave.
    expect(Math.min(far, ALL.length - far)).toBeGreaterThanOrEqual(3);
    expect(orderFrom('pool-dawn', ['canyon-dawn', 'pool-dawn'])).toEqual(['pool-dawn', 'canyon-dawn']);
  });

  /** So many scenes, with the pictures and films that are there when each begins. */
  function walk(count: number, pictures: string[], there: (at: number) => string[], from: Scene = { name: 'a', film: false }) {
    const round = new FilmRound(['a', 'b', 'c', 'd']), shown = [from];
    round.saw(from);
    for (let i = 1; i < count; i += 1) {
      const next = round.next(shown.at(-1)!, (name) => pictures.includes(name), (name) => there(i).includes(name));
      if (!next) break;
      round.saw(next);
      shown.push(next);
    }
    return shown.map(({ name, film }) => film ? name.toUpperCase() : name).join(' ');
  }

  it('goes round the pictures while no film is there', () => {
    expect(walk(7, ['a', 'b', 'c', 'd'], () => [])).toBe('a b c d a b c');
    expect(walk(5, ['a'], () => [])).toBe('a');
  });

  it('shows a film as soon as one is there, the one of the picture on the screen first, each once a round and instead of its picture', () => {
    expect(walk(9, ['a', 'b', 'c', 'd'], () => ['a'])).toBe('a A b c d A b c d');
    expect(walk(7, ['a', 'b', 'c', 'd'], (at) => at < 3 ? [] : ['a', 'c'])).toBe('a b c C A d A');
  });

  it('only films once all are there', () => {
    expect(walk(10, ['a', 'b', 'c', 'd'], (at) => at < 2 ? [] : ['a', 'b', 'c', 'd'])).toBe('a b B A C D A B C D');
  });
});

/** A line that brings every film at its own pace, bytes a millisecond; 0: it never answers. `breaks`: after so many bytes, once. */
interface Line { pace?: Record<string, number>; breaks?: Record<string, number>; missing?: string[] }
const SIZE = 3_000_000, STEP = SIZE / 10;

describe('the frame changes over', () => {
  class Layer {
    dataset: Record<string, string> = {};
    classes = new Set<string>();
    src = ''; offsetWidth = 1; complete = false; naturalWidth = 0; parent?: Layer; children: Layer[] = [];
    classList = {
      add: (...names: string[]) => { names.forEach((name) => this.classes.add(name)); }, remove: (name: string) => this.classes.delete(name), contains: (name: string) => this.classes.has(name),
      toggle: (name: string, on: boolean) => on ? this.classes.add(name) : this.classes.delete(name),
    };
    decode = async () => { if (!this.src || this.src.includes('gone')) throw new Error('no picture'); };
    append(one: Layer) { one.remove(); one.parent = this; this.children.push(one); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter((one) => one !== this); this.parent = undefined; }
    get on() { return this.classes.has('is-on'); }
  }
  const SECONDS = 12;
  class Film extends Layer {
    paused = true; ended = false; loop = false; error: unknown = null; onended?: (() => void) | null; onerror?: (() => void) | null; at = 0; timer?: ReturnType<typeof setTimeout>; loads = 0;
    get currentTime() { return this.at; } set currentTime(at: number) { this.at = at; this.ended = false; }
    play = async () => {
      if (!this.src || this.error) throw new Error('no film');
      if (!this.paused) return;
      this.paused = false;
      this.timer = setTimeout(() => { if (this.loop) { this.paused = true; void this.play(); return; } this.paused = this.ended = true; this.onended?.(); }, SECONDS * 1000);
    };
    pause = () => { this.paused = true; clearTimeout(this.timer); };
    removeAttribute() { this.src = ''; }
    load() { this.loads += 1; }
  }

  beforeEach(() => { vi.useFakeTimers(); });
  const made: FilmFrame[] = [];
  afterEach(() => { piece = undefined; for (const player of made.splice(0)) player.dispose(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  /** As index.html leaves it: the first still is there, and the frame says which files there are. `log`: what came on, and when (s). `hangs`: the browser never says that this picture is drawn; `loaded`: though it has come. */
  function frame(first: string, { line = {}, calm = false, names = NINE, save = false, can, hangs, loaded = false }: { line?: Line; calm?: boolean; names?: readonly string[]; save?: boolean; can?: object; hangs?: string; loaded?: boolean } = {}) {
    const asked: string[] = [], log: string[] = [], images: Layer[] = [], held: { hidden: boolean } = { hidden: false }, start = Date.now();
    const seconds = () => Math.round((Date.now() - start) / 1000), heard: (() => void)[] = [];
    vi.stubGlobal('performance', { now: () => Date.now() });
    vi.stubGlobal('innerHeight', 800); vi.stubGlobal('innerWidth', 1280); vi.stubGlobal('devicePixelRatio', can ? 2 : 1);
    vi.stubGlobal('navigator', { connection: { saveData: save }, mediaCapabilities: { decodingInfo: async () => can } });
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:film', revokeObjectURL() {} });
    vi.stubGlobal('document', { get hidden() { return held.hidden; }, addEventListener: (_: string, hear: () => void) => { heard.push(hear); }, createElement: (tag: string) => { const made = tag === 'video' ? new Film() : new Layer(); if (tag === 'img') { images.push(made); const { decode } = made; made.decode = () => { if (!hangs || !made.src.includes(hangs)) return decode(); if (loaded) Object.assign(made, { complete: true, naturalWidth: 1920 }); return new Promise(() => undefined); }; } return made; } });
    const breaks = { ...line.breaks };
    vi.stubGlobal('fetch', async (path: string, { signal, headers }: { signal: AbortSignal; headers: Record<string, string> }) => {
      const name = path.slice('films/'.length, -'.mp4'.length), from = Number(/\d+/.exec(headers.range ?? '')?.[0] ?? 0), pace = line.pace?.[name] ?? 3000;
      asked.push(from ? `${name} from ${from}` : name);
      const gone = new Promise<never>((_, no) => signal.addEventListener('abort', () => no(new Error('stopped')), { once: true }));
      gone.catch(() => undefined);
      if (line.missing?.includes(name)) return { status: 404, ok: false, headers: new Headers() };
      if (!pace) return gone;
      let at = from;
      const read = async () => {
        if (at >= SIZE) return { done: true };
        const step = Math.min(STEP, SIZE - at);
        let comes: ReturnType<typeof setTimeout> | undefined;
        await Promise.race([new Promise((done) => { comes = setTimeout(done, step / pace); }), gone]).finally(() => clearTimeout(comes));
        if (breaks[name] !== undefined && at + step > breaks[name]) { delete breaks[name]; throw new Error('the line broke'); }
        at += step;
        return { done: false, value: new Uint8Array(step) };
      };
      return { status: from ? 206 : 200, ok: true, headers: new Headers({ 'content-length': String(SIZE - from), etag: '"1"' }), body: { getReader: () => ({ read }) } };
    });
    const root = Object.assign(new Layer(), {
      querySelector: () => root.children[0], querySelectorAll: () => root.children,
      dataset: { shows: first, films: names.join(' '), stills: names.join(' '), sharp: can ? names.join(' ') : '' } as Record<string, string>,
    });
    const still = Object.assign(new Layer(), { dataset: { film: first }, src: `films/${first}.webp` });
    still.classes.add('is-on');
    root.append(still);
    const player = new FilmFrame(root as unknown as HTMLElement, () => calm);
    made.push(player);
    const shown = () => root.children.filter((one) => one.on).map((one) => `${one instanceof Film ? 'film' : 'picture'} ${one.dataset.film}`);
    player.onSea = () => { log.push(`${seconds()} ${shown().join(' and ')}`); };
    const wait = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);
    const [spot, time] = first.split('-');
    player.sea({ spot, conditions: { time } } as SurfChoice);
    return { player, root, asked, log, shown, wait, pictures: () => images.map(({ src }) => src), film: () => root.children.find((one) => one.on && one instanceof Film) as Film | undefined, hide: (hidden: boolean) => { held.hidden = hidden; heard.forEach((hear) => hear()); } };
  }

  /** Each film takes ten seconds. */
  const at = (pace: number) => ({ pace: Object.fromEntries(NINE.map((name) => [name, pace])) }), SLOW = at(300);

  it('shows four pictures, five seconds each, and round again, while the game needs the line: no film is asked for', async () => {
    const { player, asked, log, wait } = frame('canyon-dawn');
    player.show(false, false, true);
    await wait(21);
    expect(log).toEqual(['5 picture canyon-midday-2', '10 picture pool-dawn', '15 picture canyon-sunset', '20 picture canyon-dawn']);
    expect(asked).toEqual([]);
  });

  it.each([
    ['sharp where the graphics chip plays them, whatever the browser remembers of earlier ones', { supported: true, smooth: false, powerEfficient: true }, 'sharp/canyon-dawn'],
    ['small where the chip does not', { supported: true, smooth: true, powerEfficient: false }, 'canyon-dawn'],
    ['small where the browser can not play them', { supported: false, smooth: false, powerEfficient: false }, 'canyon-dawn'],
  ])('brings the films %s', async (_, can, first) => {
    const { player, asked, pictures, wait } = frame('canyon-dawn', { can });
    player.show(true, false, true);
    await wait(2);
    expect([asked[0], pictures()[1]]).toEqual([first, 'films/sharp/canyon-dawn.avif']);
  });

  it('asks for one picture ahead while the game needs the line, and for no more than four', async () => {
    const { player, pictures, wait } = frame('canyon-dawn');
    player.show(false, false, true);
    await wait(1);
    expect(pictures()).toEqual(['films/canyon-midday-2.webp']);
    await wait(5);
    expect(pictures()).toEqual(['films/canyon-midday-2.webp', 'films/pool-dawn.webp']);
    await wait(30);
    expect(pictures()).toEqual(['films/canyon-midday-2.webp', 'films/pool-dawn.webp', 'films/canyon-sunset.webp']);
  });

  it('brings slow films one after the other while the pictures go on, and each comes in after a picture', async () => {
    const { player, asked, log, wait } = frame('canyon-dawn', { line: SLOW });
    player.show(true, false, true);
    await wait(9);
    expect([log, asked]).toEqual([['5 picture canyon-midday-2'], ['canyon-dawn']]);
    await wait(7);
    // The first film has come just after 10 s, and the third picture stands until 15.
    expect(log.slice(1)).toEqual(['10 picture pool-dawn', '15 film canyon-dawn']);
    await wait(40);
    expect(log.slice(3).map((line) => line.split(' ').slice(0, 2).join(' '))).toEqual(['27 film', '39 film', '51 film']);
  });

  it('a picture whose own film is there starts to move at the end of its five seconds, without a fade', async () => {
    const { player, root, log, wait, film } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(5.1);
    expect(log).toEqual(['5 film canyon-dawn']);
    expect(film()!.classes.has('is-same')).toBe(true);
    await wait(12);
    expect(log.at(-1)).toBe('17 film canyon-midday-2');
    expect(film()!.classes.has('is-same')).toBe(false);
    await wait(1.5);
    // What has ended is out of the page, and its memory given back.
    expect(root.children.length).toBe(1);
  });

  it('never has more than two films ready that nobody has seen', async () => {
    const { player, asked, wait } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(4.9);
    expect(asked).toEqual(['canyon-dawn', 'canyon-midday-2']);
    await wait(1);
    expect(asked.length).toBe(3);
    await wait(150);
    expect(new Set(asked).size).toBe(9);
    expect(asked.length).toBe(9);
  });

  it('only films run once all are there, and the round begins anew', async () => {
    const { player, log, wait } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(5 + 12 * 10 + 1);
    expect(log.map((line) => line.split(' ')[1])).toEqual(Array(11).fill('film'));
    expect(log[9].split(' ')[2]).toBe('canyon-dawn');
  });

  it('goes on round the pictures past a film that never comes, and brings the others', async () => {
    const { player, asked, log, wait } = frame('canyon-dawn', { line: { pace: { 'canyon-dawn': 0 } } });
    player.show(true, false, true);
    await wait(16);
    expect(log.slice(0, 3)).toEqual(['5 picture canyon-midday-2', '10 picture pool-dawn', '15 picture canyon-sunset']);
    // After 15 s without a word the line is given to the next one.
    expect(asked.slice(0, 2)).toEqual(['canyon-dawn', 'pool-dawn']);
    await wait(300);
    expect(new Set(log.filter((line) => line.includes('film')).map((line) => line.split(' ')[2])).size).toBe(8);
    expect(asked.filter((name) => name === 'canyon-dawn').length).toBe(3);
  });

  it('goes on where a film broke off', async () => {
    const { player, asked, log, wait } = frame('canyon-dawn', { line: { breaks: { 'canyon-dawn': 1_650_000 } } });
    player.show(true, false, true);
    await wait(4);
    expect(asked.slice(0, 2)).toEqual(['canyon-dawn', 'canyon-midday-2']);
    await wait(40);
    expect(asked).toContain('canyon-dawn from 1500000');
    expect(log.some((line) => line.endsWith('film canyon-dawn'))).toBe(true);
  });

  it.each([
    ['never comes', () => new Promise<never>(() => undefined)],
    ['can not be had', () => Promise.reject(new Error('gone'))],
  ])('goes on round the pictures, sharp ones too, where the piece that fetches the films %s', async (_, instead) => {
    piece = instead;
    const { player, asked, log, pictures, wait } = frame('canyon-dawn', { can: { supported: true, powerEfficient: true } });
    player.show(true, false, true);
    await wait(61);
    expect([asked, log.length, log.every((line, i) => line.startsWith(`${5 * (i + 1)} picture`))]).toEqual([[], 12, true]);
    expect(pictures().filter((src) => src.startsWith('films/sharp/')).length).toBe(9);
  });

  it('shows films once that piece comes at the second try', async () => {
    piece = () => Promise.reject(new Error('gone'));
    const { player, asked, log, wait } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(6);
    expect([asked, log]).toEqual([[], ['5 picture canyon-midday-2']]);
    piece = undefined;
    await wait(12);
    expect(asked[0]).toBe('canyon-midday-2');
    expect(log.at(-1)).toContain('film');
  });

  it('asks once for a film that is not there', async () => {
    const { player, asked, wait } = frame('canyon-dawn', { line: { missing: ['canyon-dawn'] } });
    player.show(true, false, true);
    await wait(60);
    expect(asked.filter((name) => name === 'canyon-dawn').length).toBe(1);
  });

  it('a page with a break stands at that sea, and its film comes before all others; back on the main menu the round goes on', async () => {
    const { player, asked, log, wait, film } = frame('canyon-dawn', { line: SLOW });
    player.show(true, false, true);
    await wait(3);
    player.hold(true);
    player.sea({ spot: 'pool', conditions: { time: 'sunset' } } as SurfChoice);
    await wait(.1);
    expect(log).toEqual(['3 picture pool-sunset']);
    await wait(11);
    // The film of the page before has stopped in the middle.
    expect(asked.slice(0, 2)).toEqual(['canyon-dawn', 'pool-sunset']);
    expect([log.at(-1), film()!.loop]).toEqual(['13 film pool-sunset', true]);
    await wait(50);
    expect(log.length).toBe(2);
    player.hold(false);
    await wait(30);
    expect(film()?.loop ?? false).toBe(false);
    expect(log.length).toBeGreaterThan(2);
    expect(asked).toContain('canyon-dawn from 900000');
  });

  it('the films of one hour take turns on its page', async () => {
    const { player, log, wait } = frame('canyon-dawn');
    player.hold(true);
    player.show(true, false, true);
    await wait(40);
    expect(log.map((line) => line.split(' ').slice(1).join(' '))).toEqual(['film canyon-dawn', 'film canyon-dawn-2', 'film canyon-dawn', 'film canyon-dawn-2']);
  });

  it('stops the line while a ride is on its way or nobody looks, and goes on where it was', async () => {
    const { player, asked, wait, hide, log } = frame('canyon-dawn', { line: SLOW });
    player.show(true, false, true);
    await wait(3.5);
    player.wait(true);
    await wait(30);
    expect(asked).toEqual(['canyon-dawn']);
    player.wait(false);
    await wait(2);
    hide(true);
    const scenes = log.length;
    await wait(30);
    expect([asked, log.length]).toEqual([['canyon-dawn', 'canyon-dawn from 900000'], scenes]);
    hide(false);
    await wait(1);
    expect(asked.length).toBe(3);
  });

  it('behind a ride no film moves, and none keeps its memory; after it the menu goes on', async () => {
    const { player, root, wait, film, log } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(8);
    const was = film()!;
    player.show(false, false, false);
    expect(was.paused).toBe(true);
    await wait(3);
    expect([root.children.length, film(), was.src]).toEqual([1, undefined, '']);
    const scenes = log.length;
    await wait(60);
    expect(log.length).toBe(scenes);
    player.show(true, false, true);
    await wait(6);
    expect(film()).toBeDefined();
  });

  it('less motion: one picture. Data saved: pictures alone. A line too slow: no more films', async () => {
    const calm = frame('canyon-dawn', { calm: true });
    calm.player.show(true, false, true);
    await calm.wait(60);
    expect([calm.log, calm.asked, calm.root.children.length]).toEqual([[], [], 1]);
    const saving = frame('canyon-dawn', { save: true });
    saving.player.show(true, false, true);
    await saving.wait(60);
    expect([saving.log.length, saving.asked]).toEqual([12, []]);
    const slow = frame('canyon-dawn', { line: at(100) });
    slow.player.show(true, false, true);
    await slow.wait(60);
    expect([slow.log.filter((line) => line.includes('film')), slow.asked]).toEqual([[], ['canyon-dawn']]);
  });

  it('counts only a film that moves: not one the browser has paused, refused or can no longer read', async () => {
    const { player, shown, wait, film, log } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(8);
    film()!.pause();
    expect([player.running, player.alive]).toEqual([false, false]);
    player.show(true, false, true);
    await wait(.1);
    expect(player.running).toBe(true);
    film()!.error = new Error('decode');
    film()!.onerror!();
    expect(player.running).toBe(false);
    await wait(1);
    expect(shown()).toEqual(['picture canyon-dawn']);
    // The round goes on, and the film is fetched anew.
    await wait(60);
    expect(log.at(-1)).toContain('film');
  });

  it('a film that runs gives way to the picture where the still is asked for', async () => {
    const { player, shown, wait } = frame('canyon-dawn');
    player.show(true, false, true);
    await wait(8);
    expect([shown(), player.running, player.alive]).toEqual([['film canyon-dawn'], true, true]);
    player.show(false, true, true);
    await wait(.1);
    expect([shown(), player.running, player.alive]).toEqual([['picture canyon-dawn'], false, false]);
  });

  it('goes on past a picture that has loaded and that the browser never draws, and asks for the films', async () => {
    const { player, asked, log, pictures, wait } = frame('canyon-dawn', { line: SLOW, hangs: 'canyon-midday-2', loaded: true });
    player.show(false, false, true);
    await wait(4);
    player.show(true, false, true);
    await wait(3);
    // It is shown all the same, and nothing is asked for twice.
    expect([log, asked]).toEqual([['7 picture canyon-midday-2'], ['canyon-dawn']]);
    await wait(60);
    expect(log.some((line) => line.includes('film'))).toBe(true);
    expect(new Set(pictures()).size).toBe(pictures().length);
  });

  it('goes on with the others past a picture that never loads, and asks for it again later', async () => {
    const { player, asked, log, pictures, wait } = frame('canyon-dawn', { line: SLOW, hangs: 'canyon-midday-2' });
    player.show(true, false, true);
    await wait(25);
    expect(log[0]).toContain('picture pool-dawn');
    expect(asked[0]).toBe('canyon-dawn');
    // The line is given free, and the picture comes up for its second try.
    expect(pictures()[0]).toBe('');
    await wait(60);
    expect(pictures().filter((src) => !src).length).toBeGreaterThan(1);
    expect(log.some((line) => line.includes('film'))).toBe(true);
  });

  it.each([['that hangs', 1], ['that was given up', 12]])('leaves no wait running for a picture %s once it is taken away', async (_, after) => {
    const { player, pictures, wait } = frame('canyon-dawn', { hangs: 'canyon' });
    player.show(true, false, true);
    await wait(after);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    const asked = pictures().length;
    player.dispose();
    await wait(0);
    expect(vi.getTimerCount()).toBe(0);
    await wait(60);
    expect(pictures().length).toBe(asked);
  });

  it.each([
    ['in a fade, with a film on its way', 5.5, SLOW], ['while a film comes in', 5, {}], ['while a film runs', 9, {}],
    ['while a broken film waits for its second try', 1.5, { breaks: { 'canyon-dawn': 1_650_000 } }],
  ])('does nothing more once it is taken away: %s', async (_, after, line) => {
    const { player, root, asked, log, wait, film } = frame('canyon-dawn', { line });
    player.show(true, false, true);
    await wait(after);
    const was = film(), before = [asked.length, log.length];
    player.dispose();
    await wait(0);
    // No wait of its own is left, and the page may be gone too.
    expect(vi.getTimerCount()).toBe(0);
    expect(root.children.filter((one) => one instanceof Film)).toEqual([]);
    if (was) expect([was.paused, was.src]).toEqual([true, '']);
    vi.unstubAllGlobals();
    player.show(true, false, true);
    player.sea({ spot: 'pool', conditions: { time: 'dawn' } } as SurfChoice);
    await wait(60);
    expect([asked.length, log.length]).toEqual(before);
  });
});
