import type { GameSound } from '../audio/GameSound';
import type { MenuMusic } from '../audio/MenuMusic';
import type { AudioSettings } from '../game/Settings';
import { el, icon } from './dom';
import { ICONS } from './icons';
import { t } from './strings';

export type SongName = NonNullable<MenuMusic['nowPlaying']>;
type Music = Pick<MenuMusic, 'nowPlaying' | 'stopped' | 'play' | 'stop' | 'previous' | 'next' | 'subscribe'>;

/** The title, and who made it. */
export const nameOf = (song: SongName) => [`${song.title}, `, el('em', { text: song.maker })] as const;

function buttons(music: Music, unmute?: () => void, giveKeysBack?: () => void) {
  const button = (label: string, press: () => void) => el('button', {
    class: 'song-key', attrs: { type: 'button', 'aria-label': label, ...(giveKeysBack ? { tabindex: '-1' } : {}) },
    dataset: giveKeysBack ? {} : { nav: '' },
    on: {
      pointerdown: event => { if (giveKeysBack) event.preventDefault(); },
      click: () => { giveKeysBack?.(); unmute?.(); press(); },
    },
  });
  const previous = button(t('music.previous'), () => music.previous());
  const next = button(t('music.next'), () => music.next());
  previous.append(icon(ICONS.previousSong));
  next.append(icon(ICONS.nextSong));
  let play: boolean | undefined;
  const toggle = button('', () => play ? music.play() : music.stop());
  const update = () => {
    const stopped = music.stopped || !music.nowPlaying;
    if (play === stopped) return;
    play = stopped;
    toggle.setAttribute('aria-label', t(play ? 'music.play' : 'music.stop'));
    toggle.replaceChildren(icon(play ? ICONS.playMusic : ICONS.stopMusic));
  };
  return { keys: [previous, toggle, next], update };
}

export function songLine(music: Music, begins?: (song?: SongName) => void) {
  let last: SongName | undefined;
  const words = el('span'), controls = buttons(music);
  const root = el('span', { class: 'bl-song' }, el('i', { class: 'bl-disc' }), words, ...controls.keys);
  const update = () => {
    const song = music.nowPlaying;
    root.hidden = !song;
    root.dataset.stopped = String(music.stopped);
    controls.update();
    if (song === last) return;
    if (song) words.replaceChildren(...nameOf(song));
    begins?.(song);
    last = song;
  };
  update();
  return { root, dispose: music.subscribe(update) };
}

/** The same controls on the wave and on the pause paper. Only the paper takes the mark. */
export function gamePlayer(sound: GameSound, settings: () => AudioSettings, toggleMute: () => void, giveKeysBack: () => void) {
  const unmute = () => { if (sound.muted) toggleMute(); };
  const make = (keysBack?: () => void) => {
    const controls = buttons(sound.music, unmute, keysBack);
    const title = el('strong'), maker = el('small');
    const root = el('div', { class: 'music-player', attrs: { role: 'group', 'aria-label': t('settings.music') } },
      el('i', { class: 'bl-disc' }), ...controls.keys, el('span', {}, title, maker));
    const update = () => {
      const { master, music, musicWhileSurfing } = settings();
      const song = sound.music.nowPlaying;
      root.hidden = !musicWhileSurfing || !master || !music;
      root.dataset.stopped = String(sound.music.stopped || !song);
      root.dataset.muted = String(sound.muted);
      title.textContent = sound.muted ? t('menu.muted') : song?.title ?? '';
      maker.textContent = song?.maker ?? '';
      root.title = song ? `${song.title}, ${song.maker}` : title.textContent;
      controls.update();
    };
    return { root, update };
  };
  const ride = make(giveKeysBack), pause = make();
  const update = () => { ride.update(); pause.update(); };
  sound.music.subscribe(update);
  update();
  return { ride: ride.root, pause: pause.root, update };
}
