import { clock, type RideVideo } from '../capture/RideVideo';
import { el } from './dom';
import { t } from './strings';

/** The button that records the ride: a ring at rest, a red stop sign and the time while the film runs. It never takes the mark, as the player beside it. */
export function recordButton(video: Pick<RideVideo, 'running' | 'seconds'>, allowed: () => boolean, press: () => void) {
  const time = el('span');
  const root = el('button', {
    class: 'ride-record', attrs: { type: 'button', tabindex: '-1' }, on: { pointerdown: (event) => event.preventDefault(), click: press },
  }, el('i'), time);
  const update = () => {
    root.hidden = !allowed();
    root.dataset.running = String(video.running);
    root.title = t(video.running ? 'video.stop' : 'video.start');
    root.setAttribute('aria-label', root.title);
    time.textContent = video.running ? clock(video.seconds) : '';
  };
  update();
  return { root, update };
}
