import type { MenuMusic } from '../audio/MenuMusic';
import { el } from './dom';
import { t } from './strings';

export function songLine(music: Pick<MenuMusic, 'nowPlaying' | 'next' | 'subscribe'>) {
  const words = el('span');
  const root = el('span', { class: 'bl-song' }, el('i', { class: 'bl-disc' }), words,
    el('button', { class: 'bl-small', text: t('music.next'), attrs: { type: 'button' }, dataset: { nav: '' }, on: { click: () => music.next() } }));
  const update = () => {
    const song = music.nowPlaying;
    root.hidden = !song;
    if (song) words.replaceChildren(`${song.title}, `, el('em', { text: song.maker }));
  };
  update();
  return { root, dispose: music.subscribe(update) };
}
