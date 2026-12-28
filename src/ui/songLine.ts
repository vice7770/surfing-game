import type { MenuMusic } from '../audio/MenuMusic';
import { el } from './dom';
import { t } from './strings';

export type SongName = NonNullable<MenuMusic['nowPlaying']>;

/** The title, and who made it. */
export const nameOf = (song: SongName) => [`${song.title}, `, el('em', { text: song.maker })] as const;

/** `begins`: told of every new song, and of nothing (undefined) when the music stops. */
export function songLine(music: Pick<MenuMusic, 'nowPlaying' | 'next' | 'subscribe'>, begins?: (song?: SongName) => void) {
  let last: string | undefined;
  const words = el('span');
  const root = el('span', { class: 'bl-song' }, el('i', { class: 'bl-disc' }), words,
    el('button', { class: 'bl-small', text: t('music.next'), attrs: { type: 'button' }, dataset: { nav: '' }, on: { click: () => music.next() } }));
  const update = () => {
    const song = music.nowPlaying;
    root.hidden = !song;
    if (song) words.replaceChildren(...nameOf(song));
    if (song?.title !== last) begins?.(song);
    last = song?.title;
  };
  update();
  return { root, dispose: music.subscribe(update) };
}
