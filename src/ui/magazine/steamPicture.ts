import type { Bindings } from '../../game/Bindings';
import { t } from '../strings';
import { COLUMN, padded, padNames, partsOf, ROW, settle, type Moment, type PadGroup, type PictureContext, type Side, type Wish } from './padParts';

/*
 * The Steam Controller from the front and, below it, from the back, both at once: the drawing the owner knew from before (`steamDiagram.ts`, 18 December 2026),
 * in the ink lines of this page. It is our own drawing and has no maker's sign. The buttons on the shoulders and under the fingers are named at the back alone,
 * where all of each can be seen; there the right hand's lie on the left, as when one turns the controller round.
 */

/** Where the two bodies begin, from above, and how high all of it is. The front leaves room over it for the lines of View and Menu. */
const FRONT = 13, BACK = 176;
export const STEAM_HIGH = 335;
const BODY = 'M-54 2.5Q0 0 54 2.5C82.5 3 92.5 14 101 47C108.5 76 114.5 118 110 139.5C107 153 92.5 158.5 78.5 158C62.5 158 68.5 124.5 47 124.5H-47C-68.5 124.5-62.5 158-78.5 158C-92.5 158.5-107 153-110 139.5C-114.5 118-108.5 76-101 47C-92.5 14-82.5 3-54 2.5Z';
/** The edge of the plate round the trackpads, down into the grips; at the back, of the part between the hands. Both end at the edge of the body. */
const PLATE = 'M-78 158Q-91 156.5-85.5 111.5Q-80 63-64.5 58.5H64.5Q80 63 85.5 111.5Q91 156.5 78 158';
const PANEL = 'M-47.5 124.5Q-41 46-79.5 37Q0 20 79.5 37Q41 46 47.5 124.5';

const CROSS = { x: 71, y: FRONT + 33 }, FACE = 16.5, ROUND = 8.9, STICK = { x: 31.5, y: FRONT + 47.5, ring: 16, middle: 11.5 };
/** View and Menu, and the two between them. */
const FLAT = { x: 35.5, y: FRONT + 16, w: 30, h: 15.5 }, STEAM = { y: FRONT + 33, w: 32.5, h: 17.5 }, QUICK = { y: FRONT + 93, w: 23, h: 14 };
/** At the back, for one side; the other is its mirror. The numbers are those of the right hand's and the left hand's button. */
const REAR = [
  { right: 5, left: 4, x: 61.5, y: BACK + 14, w: 41.5, h: 17 }, { right: 7, left: 6, x: 68, y: BACK + 35.5, w: 47.5, h: 20 },
  { right: 18, left: 17, x: 63, y: BACK + 74.5, w: 28.5, h: 26 }, { right: 20, left: 19, x: 71.5, y: BACK + 109.5, w: 26, h: 26 },
];

/** The names beside the two pictures, and the way of their lines: over the top to View, Menu and Steam, between the cross or A and the trackpad to a stick, and from below to the three dots. */
export function steamGroups(bindings: Bindings, trimStick: Side, moment: Moment, context: PictureContext): PadGroup[] {
  const { buttons, cross, sticks } = padNames(bindings, trimStick, moment, { ...context, padKind: 'steam' });
  const over = 8.25, slope = FLAT.y - FLAT.h / 2 - over, round = STICK.ring * Math.SQRT1_2, under = STICK.y + round + 3.6;
  const flat = (out: number) => ({ via: [{ x: out * (FLAT.x + slope), y: over }], to: { x: out * FLAT.x, y: over + slope } });
  const thumb = (out: number) => ({ via: [{ x: out * (STICK.x + round + 3.6), y: under }], to: { x: out * (STICK.x + round), y: STICK.y + round } });
  const front: Record<Side, Wish[]> = {
    left: [
      { lines: buttons(16), via: [{ x: -10, y: 3 }], to: { x: -10, y: STEAM.y - STEAM.h / 2 } },
      { lines: buttons(8), ...flat(-1) }, { lines: cross, to: { x: -CROSS.x - 20, y: CROSS.y } }, { lines: sticks.left, ...thumb(-1) },
    ],
    right: [
      { lines: buttons(9), ...flat(1) }, { lines: buttons(3, 1, 2, 0), to: { x: CROSS.x + FACE + ROUND, y: CROSS.y } }, { lines: sticks.right, ...thumb(1) },
      { lines: buttons(21), via: [{ x: 18, y: BACK - 26 }, { x: 0, y: BACK - 44 }], to: { x: 0, y: QUICK.y + QUICK.h / 2 } },
    ],
  };
  return (['left', 'right'] as const).flatMap((side) => [
    ...settle(side, front[side], 0, BACK - 9),
    ...settle(side, REAR.map(({ x, y, w, ...hand }) => ({ lines: buttons(hand[side === 'left' ? 'right' : 'left']), to: { x: (side === 'left' ? -1 : 1) * (x + w / 2), y } })), BACK, STEAM_HIGH),
  ]);
}

/** From the names a slanting piece brings the line to the height of its part: out there it crosses nothing but the edge of the grip. */
function leadOf({ side, lines, top, to, via = [] }: PadGroup): string {
  const out = side === 'left' ? -1 : 1, x = out * COLUMN, high = lines.length * ROW, y = top + high / 2, [first, ...rest] = [...via, to];
  const slant = x - out * Math.min(Math.abs(first.y - y), Math.abs(first.x - x));
  return `${lines.length > 1 ? `M${x} ${top + 3}V${top + high - 3}` : ''}M${x} ${y}L${slant} ${first.y}${[first, ...rest].map((point) => `L${point.x} ${point.y}`).join('')}`;
}

export function steamPicture(groups: readonly PadGroup[]): HTMLElement {
  const { part, box, round, stick } = partsOf('steam', groups);
  const arm = (input: number, turn: number) => part(input, `<path transform="translate(${-CROSS.x} ${CROSS.y}) rotate(${turn})" d="M-7-7V-17.5Q-7-20-4.5-20H4.5Q7-20 7-17.5V-7L0 0Z"/>`);
  const trackpad = (out: number) => `<rect class="bl-trackpad" x="-23" y="-23" width="46" height="46" rx="7.5" transform="translate(${out * 47.5} ${FRONT + 93}) rotate(${-out * 10})"/>`;
  const body = (top: number, more: string) => `<g transform="translate(0 ${top})"><path class="bl-body-line" d="${BODY}"/>${more}</g>`;
  const which = (top: number, words: string) => `<text class="bl-which" x="0" y="${top + 148}">${words}</text>`;
  return padded(groups, STEAM_HIGH, `
    ${body(FRONT, `<path class="bl-edge" d="${PLATE}"/><circle cx="0" cy="14.5" r="1.5"/>`)}${body(BACK, `<path class="bl-edge" d="${PANEL}"/><rect x="-8.5" y="4.5" width="17" height="4" rx="2"/><rect x="-24.5" y="11.5" width="49" height="14" rx="7"/><path d="M-10 18.5H10" stroke-dasharray="2 3"/>`)}
    ${trackpad(-1)}${trackpad(1)}${which(FRONT, t('keys.front'))}${which(BACK, t('keys.back'))}
    <path class="bl-lead" d="${groups.map(leadOf).join('')}"/>
    ${arm(12, 0)}${arm(15, 90)}${arm(13, 180)}${arm(14, 270)}
    ${box(8, -FLAT.x, FLAT.y, FLAT.w, FLAT.h, FLAT.h / 2, true)}${box(9, FLAT.x, FLAT.y, FLAT.w, FLAT.h, FLAT.h / 2, true)}
    ${box(16, 0, STEAM.y, STEAM.w, STEAM.h, STEAM.h / 2, true)}${box(21, 0, QUICK.y, QUICK.w, QUICK.h, QUICK.h / 2, true)}
    ${round(3, CROSS.x, CROSS.y - FACE, ROUND)}${round(1, CROSS.x + FACE, CROSS.y, ROUND)}${round(0, CROSS.x, CROSS.y + FACE, ROUND)}${round(2, CROSS.x - FACE, CROSS.y, ROUND)}
    ${stick('left', -STICK.x, STICK.y, STICK.ring, STICK.middle)}${stick('right', STICK.x, STICK.y, STICK.ring, STICK.middle)}
    ${REAR.map(({ right, left, x, y, w, h }) => `${box(right, -x, y, w, h, Math.min(w, h) / 2, true)}${box(left, x, y, w, h, Math.min(w, h) / 2, true)}`).join('')}`);
}
