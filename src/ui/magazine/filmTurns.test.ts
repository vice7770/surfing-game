import { afterEach, describe, expect, it, vi } from 'vitest';
import { FilmFrame, filmAfter } from './FilmFrame';

const films = ['canyon-dawn', 'canyon-dawn-2', 'canyon-midday', 'pool-dawn', 'pool-dawn-3', 'pool-dawn-2'];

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

describe('the frame changes over', () => {
  class Layer {
    dataset: Record<string, string> = {};
    classes = new Set<string>();
    classList = {
      add: (name: string) => this.classes.add(name), remove: (name: string) => this.classes.delete(name), contains: (name: string) => this.classes.has(name),
      toggle: (name: string, on: boolean) => on ? this.classes.add(name) : this.classes.delete(name),
    };
    decode = async () => {};
    get on() { return this.classes.has('is-on'); }
  }
  class Film extends Layer {
    paused = true; loop = true; preload = ''; duration = 20; currentTime = 0; error = null; onended?: () => void; ontimeupdate?: () => void;
    play = async () => { this.paused = false; };
    pause = () => { this.paused = true; };
  }
  afterEach(() => vi.unstubAllGlobals());

  /** As index.html leaves it: the first still is there, and the frame says which. */
  function frame(first: string) {
    vi.stubGlobal('HTMLVideoElement', Film);
    vi.stubGlobal('document', { createElement: (tag: string) => tag === 'video' ? new Film() : new Layer() });
    const still = Object.assign(new Layer(), { dataset: { film: first } }), children: Layer[] = [still];
    still.classes.add('is-on');
    const all = (tag: string) => children.filter((one) => one instanceof Film === (tag === 'video'));
    const root = { dataset: { shows: first, films: films.join(' '), stills: 'canyon-dawn canyon-midday pool-dawn' }, children, append: (one: Layer) => { children.push(one); }, querySelectorAll: all, querySelector: () => all('video').find((one) => one.on) ?? null };
    const player = new FilmFrame(root as unknown as HTMLElement, () => false), settle = () => new Promise((done) => { setTimeout(done); });
    return { player, settle, film: (name: string) => all('video').find((one) => one.dataset.film === name) as Film | undefined, shown: () => children.filter((one) => one.on).map((one) => `${one instanceof Film ? 'film' : 'still'} ${one.dataset.film}`) };
  }

  it('runs the film the page has named, then the next of its hour, and the first again', async () => {
    const { player, settle, film, shown } = frame('canyon-dawn');
    player.show(true); await settle();
    expect([shown(), film('canyon-dawn')!.loop, player.running]).toEqual([['still canyon-dawn', 'film canyon-dawn'], false, true]);
    film('canyon-dawn')!.ontimeupdate!();
    expect(film('canyon-dawn-2')).toBeUndefined();
    film('canyon-dawn')!.currentTime = 16; film('canyon-dawn')!.ontimeupdate!();
    expect(film('canyon-dawn-2')).toMatchObject({ preload: 'auto', paused: true });
    film('canyon-dawn')!.onended!(); await settle();
    expect([shown(), film('canyon-dawn')!.paused, player.running]).toEqual([['film canyon-dawn-2'], true, true]);
    film('canyon-dawn-2')!.onended!(); await settle();
    expect([shown(), player.running]).toEqual([['film canyon-dawn'], true]);
  });

  it('leaves the still of the hour where a later film goes off, and lets a film without a second one run on', async () => {
    const { player, settle, film, shown } = frame('canyon-dawn');
    player.show(true); await settle(); film('canyon-dawn')!.onended!(); await settle();
    player.show(false, true);
    expect(shown()).toEqual(['still canyon-dawn']);
    const alone = frame('canyon-midday');
    alone.player.show(true); await alone.settle();
    expect([alone.film('canyon-midday')!.loop, alone.film('canyon-midday')!.ontimeupdate]).toEqual([true, undefined]);
  });
});
