import { Vector3 } from 'three';
import { buildBoardShape } from '../../physics/boardShape';
import { deckHeight } from '../../physics/riderPosture';
import { PAD, deckTop } from '../board/deckTop';

/**
 * The board's deck and rails, as the drawn rider and the stance gauge read
 * them: the game's board shape, in its own frame about its centre of mass (a
 * board pose's position is there): x across, y up, z toward the nose.
 */
const BOARD = buildBoardShape();

/** The board's centre of mass in its own frame. */
export const BOARD_CENTRE = new Vector3(BOARD.centerOfMass.x, BOARD.centerOfMass.y, BOARD.centerOfMass.z);

/** The board's length, m. */
export const BOARD_LENGTH = BOARD.length;

/** Half the board's width `z` m along it from mid-length (the shape's frame). */
export function railHalfWidth(z: number): number {
  return BOARD.curves.width(Math.min(1, Math.max(0, z / BOARD.length + 0.5))) / 2;
}

/** The deck's height `z` m along the board (the shape's frame), on the line down its middle: what the physics stands on. */
export function deckAt(z: number): number {
  return deckHeight(BOARD, z);
}

/**
 * The top of the board as it is drawn, `x` m across it and `z` along (the shape's frame): domed, 1.5 cm lower half way to the rail and 6 at it, and
 * the pad over the tail on top. What is drawn lying on the board lies on this.
 */
export function drawnDeckAt(x: number, z: number): number {
  const s = Math.min(1, Math.max(0, z / BOARD.length + 0.5));
  const half = railHalfWidth(z);
  const pad = s > PAD.from && s < PAD.to && Math.abs(x) < half - PAD.inset ? PAD.thickness + PAD.groove : 0;
  return deckTop(BOARD, s, Math.max(-1, Math.min(1, x / half))) + pad;
}

/** The board's half width, bottom and thickness at `STATIONS` even steps along it, for `outOfBoard`, which is asked many times a picture. */
const STATIONS = 80;
const ALONG = Array.from({ length: STATIONS + 2 }, (_, k) => {
  const s = Math.min(1, k / STATIONS);
  return [BOARD.curves.width(s) / 2, BOARD.curves.rocker(s), BOARD.curves.thickness(s)] as const;
});

/** How a place stands to the drawn board (`outOfBoard`): `out`, its way out of the board's skin, m, under 0 inside it; `inward`, how far in from the outline it is, seen from above; `over`, how high over the middle of the board's thickness, `thick` there. */
export interface ByBoard {
  out: number;
  inward: number;
  over: number;
  thick: number;
}

/** Where `x`, `y`, `z` (the shape's frame) is to the board as it is drawn, but for the pad and its tail kick, into `by`. */
export function outOfBoard(x: number, y: number, z: number, by: ByBoard): ByBoard {
  const half = BOARD.length / 2, at = Math.max(0, Math.min(STATIONS, (z / BOARD.length + 0.5) * STATIONS)), k = Math.floor(at), t = at - k, a = ALONG[k], b = ALONG[k + 1];
  const wide = a[0] + (b[0] - a[0]) * t, keel = a[1] + (b[1] - a[1]) * t, slope = ((b[0] - a[0]) * STATIONS) / BOARD.length;
  const u = Math.min(1, Math.abs(x) / Math.max(1e-6, wide)), thick = (a[2] + (b[2] - a[2]) * t) * (1 - BOARD.taper * u * u);
  by.inward = Math.min((wide - Math.abs(x)) / Math.hypot(1, slope), half - Math.abs(z));
  by.over = y - keel - thick / 2;
  by.thick = thick;
  const up = Math.abs(by.over) - thick / 2, side = -by.inward;
  by.out = side < 0 && up < 0 ? Math.max(side, up) : Math.hypot(Math.max(0, side), Math.max(0, up));
  return by;
}
