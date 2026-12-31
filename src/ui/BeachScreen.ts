import type { Controls } from '../game/Controls';
import { el, icon } from './dom';
import { ICONS } from './icons';
import { t } from './strings';
import { beachSitOn } from '../scene/beachSit/beachSitSwitch';
import { beachWalkMode } from '../scene/beachWalkSwitch';

export interface BeachScreenHandlers {
  pause(): void;
  controls: Pick<Controls, 'setBeachTouch'>;
}

/** Minimal land HUD: the beach remains a game scene; this supplies the movement hint and touch fallback. */
export function createBeachScreen(handlers: BeachScreenHandlers): HTMLElement {
  const directions = [
    ['left', '←'], ['forward', '↑'], ['back', '↓'], ['right', '→'],
  ] as const;
  type Direction = typeof directions[number][0];
  const buttons = new Map(directions.map(([direction, glyph]) => [direction,
    el('button', { class: `beach-touch-${direction}`, attrs: { type: 'button', 'aria-label': t(`beach.${direction}`) }, text: glyph }),
  ]));
  const touch = el('div', { class: 'beach-touch', attrs: { 'aria-label': t('beach.controls') } }, ...buttons.values());
  const fingers = new Map<number, Direction | undefined>();
  const readDirection = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return undefined;
    for (const [direction, button] of buttons) if (button.contains(target)) return direction;
    return undefined;
  };
  const apply = () => {
    const held = new Set(fingers.values());
    for (const [direction, button] of buttons) {
      handlers.controls.setBeachTouch(direction, held.has(direction));
      button.classList.toggle('is-held', held.has(direction));
    }
  };
  touch.addEventListener('pointerdown', (event) => {
    const direction = readDirection(event.target);
    if (!direction || event.button !== 0) return;
    event.preventDefault();
    touch.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, direction);
    apply();
  });
  touch.addEventListener('pointermove', (event) => {
    if (!fingers.has(event.pointerId)) return;
    const direction = readDirection(touch.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (fingers.get(event.pointerId) === direction) return;
    fingers.set(event.pointerId, direction);
    apply();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    touch.addEventListener(event, (pointer) => { if (fingers.delete(pointer.pointerId)) apply(); });
  }
  return el('section', { class: 'beach-hud', attrs: { 'aria-label': t('beach.title') } },
    el('p', { class: 'beach-hint', text: t(beachWalkMode() !== 'run' ? 'beach.hint' : beachSitOn() ? 'beach.hintSit' : 'beach.hintRun') }),
    el('button', { class: 'hud-pause', attrs: { type: 'button', 'aria-label': t('hud.pause') }, on: { click: handlers.pause } }, icon(ICONS.pause)),
    touch);
}
