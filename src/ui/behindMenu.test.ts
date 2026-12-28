import { describe, expect, it } from 'vitest';
import { gameSearch } from '../devTools';
import { MenuFilm, behindMenu } from './behindMenu';

describe('what stands behind the menus', () => {
  it('is what the page says, unless the address asks for the other', () => {
    expect(behindMenu('still', null)).toBe('still');
    expect(behindMenu('live', 'still')).toBe('still');
    expect(behindMenu('still', 'live')).toBe('live');
    for (const page of [undefined, '', 'film']) expect(behindMenu(page, 'other')).toBe('live');
  });

  it('is no switch of the game: the address that asks for it plays the game as it comes', () => {
    expect(gameSearch('?behind=still', 'rider=new')).toBe('?rider=new&behind=still');
  });
});

describe('the film over the still', () => {
  const video = (src?: string, plays = true) => {
    const done: string[] = [];
    return { done, src: '', paused: false, dataset: (src ? { src } : {}) as DOMStringMap, pause: () => { done.push('pause'); }, play: async () => { done.push('play'); if (!plays) throw new Error('no such film'); } };
  };
  const settled = () => new Promise((next) => setTimeout(next));

  it('is fetched when it is first shown, and rests while it is not', async () => {
    const own = video('/film.webm'), film = new MenuFilm(own);
    film.show(false);
    expect([own.src, own.done]).toEqual(['', []]);
    film.show(true);
    film.show(true);
    expect(film.running).toBe(false);
    await settled();
    expect(film.running).toBe(true);
    expect([own.src, own.done, own.dataset.plays]).toEqual(['/film.webm', ['play'], '']);
    film.show(false);
    expect(film.running).toBe(false);
    film.show(true);
    expect(own.done).toEqual(['play', 'pause', 'play']);
  });

  it('leaves the still where there is none, or it does not play', async () => {
    const none = video(), broken = video('/film.webm', false);
    new MenuFilm(none).show(true);
    new MenuFilm(null).show(true);
    new MenuFilm(broken).show(true);
    await settled();
    expect(none.done).toEqual([]);
    expect(broken.dataset.plays).toBeUndefined();
  });
});
