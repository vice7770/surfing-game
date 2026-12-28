import type { LessonId } from '../game/school/lessons';

/** A 120×80 line drawing in the text colour, like the menus' icons (plan P8). */
const svg = (body: string) =>
  `<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

/** A wave's face seen from the side, breaking to the right: the crest and the curl. */
const face = '<path d="M4 70 C 34 70 56 64 72 44 C 82 30 94 20 106 22 C 114 24 116 32 110 36" opacity=".45"/>';
/** An arrowhead at (x, y) pointing along angle a, degrees. */
const head = (x: number, y: number, a: number) => {
  const r = (a * Math.PI) / 180;
  const p = (d: number, s: number) => `${(x - 7 * Math.cos(r + s * d)).toFixed(1)} ${(y - 7 * Math.sin(r + s * d)).toFixed(1)}`;
  return `<path d="M${p(0.5, 1)} L${x} ${y} L${p(0.5, -1)}"/>`;
};
/** A surfer standing at (x, y), knees bent by `bend` (0 tall to 1 low). `reach`: how the right arm goes on from the shoulder, where it does not hang out to the side. */
const rider = (x: number, y: number, bend = 0, reach?: string) => {
  const hip = y - 14 + 5 * bend;
  const shoulder = hip - 12;
  return `<path d="M${x - 6} ${y - 1} L${x - 3 - 3 * bend} ${hip + 6} L${x} ${hip} L${x + 3 + 3 * bend} ${hip + 6} L${x + 6} ${y - 1}"/>`
    + `<path d="M${x} ${hip} L${x} ${shoulder}"/><circle cx="${x}" cy="${shoulder - 4}" r="3.5"/>`
    + `<path d="M${x - 11} ${shoulder + 4} L${x} ${shoulder + 1} ${reach ?? `L${x + 11} ${shoulder + 4}`}"/>`;
};
/** The surfer on a board seen from its end. */
const surfer = (x: number, y: number, bend = 0, reach?: string) => `<path d="M${x - 14} ${y} L${x + 14} ${y}"/>${rider(x, y, bend, reach)}`;
/** The same, leaning with the board by `angle`, degrees: to the left below 0. */
const leaning = (x: number, y: number, angle: number, bend = 0.4, reach?: string) => `<g transform="rotate(${angle} ${x} ${y})">${surfer(x, y, bend, reach)}</g>`;
/** A surfer lying on a board at (x, y), head to the right. */
const prone = (x: number, y: number) =>
  `<path d="M${x - 16} ${y} L${x + 16} ${y}"/><path d="M${x - 12} ${y - 4} L${x + 6} ${y - 4}"/><circle cx="${x + 10}" cy="${y - 6}" r="3.5"/>`;

/** Each lesson's diagram (spec L2), beside its explanation. */
export const LESSON_DIAGRAMS: Record<LessonId, string> = {
  // From behind: rider and board lean as one, the low rail in the water, and the board turns to that side; then the other way.
  lean: svg('<path d="M4 58 L116 58" opacity=".45"/>' + leaning(42, 57, -24) + leaning(78, 57, 24)
    + `<path d="M20 48 C 12 44 8 36 8 26"/>${head(8, 26, -90)}<path d="M100 48 C 108 44 112 36 112 26"/>${head(112, 26, -90)}`),
  // From the side, the nose to the right: weight forward runs, weight back slows.
  trim: svg(`<path d="M14 57 C 40 61 80 61 106 53"/>${rider(60, 59, 0.3)}`
    + `<path d="M80 44 L102 44"/>${head(102, 44, 0)}<path d="M40 44 L18 44"/>${head(18, 44, 180)}`
    + '<path d="M88 67 L100 67" opacity=".6"/><path d="M20 67 L26 67" opacity=".6"/>'),
  // Low through the turn, tall out of it.
  crouch: svg(`${surfer(34, 64, 1)}${surfer(86, 64, 0)}<path d="M50 30 C 58 22 64 22 70 30"/>${head(70, 30, 50)}`),
  // Down the face, round at the bottom, back up.
  bottomTurn: svg(`${face}<path d="M76 34 C 64 52 50 66 36 64 C 26 62 30 50 40 42"/>${head(40, 42, -40)}`),
  // Up to the lip, round at the top, back down.
  topTurn: svg(`${face}<path d="M40 64 C 56 56 72 40 84 26 C 92 18 98 26 90 36 C 84 44 72 52 60 58"/>${head(60, 58, 150)}`),
  // On the face, the hand on the wave's side trailing in it, and the curl catching up.
  hand: svg(`${face}${leaning(62, 53, -26, 0.6, 'L72 39 L82 46')}<path d="M83 40 C 89 42 95 41 100 37" opacity=".6"/>`
    + `<path d="M104 13 C 96 7 84 8 76 16"/>${head(76, 16, 135)}`),
  // The pocket: high on the face, just ahead of the curl.
  pocket: svg(`${face}<path d="M92 20 C 100 12 112 16 112 26" opacity=".45"/>${leaning(71, 45, -28)}`
    + '<rect x="46" y="10" width="43" height="46" rx="4" stroke-dasharray="3 4"/>'),
  // Lying down, then up on the feet in one move.
  popUp: svg(`${prone(28, 58)}<path d="M50 50 L66 50"/>${head(66, 50, 0)}${surfer(90, 62, 0.4)}`),
  // Paddling ahead of the wave as it comes.
  catch: svg(`<path d="M4 64 C 20 64 30 58 38 46 C 44 38 50 34 56 36" opacity=".45"/>${prone(80, 60)}`
    + '<path d="M72 64 C 70 70 64 72 60 70"/><path d="M84 64 C 82 70 76 72 72 70"/>' + `<path d="M98 50 L112 50"/>${head(112, 50, 0)}`),
  // The wipeout spec: the board pressed nose-first under the surface as the whitewater rolls over it.
  duckDive: svg('<path d="M4 38 L116 38" opacity=".45"/>'
    + '<path d="M6 38 C 10 26 22 22 30 30 C 34 34 36 38 40 38"/><circle cx="18" cy="31" r="2"/><circle cx="26" cy="27" r="1.5"/>'
    + '<path d="M52 60 L84 52"/><path d="M58 54 L66 44 M66 44 L72 50 L84 48"/><circle cx="62" cy="41" r="3.5"/>'
    + `<path d="M34 24 C 56 16 78 16 100 24"/>${head(100, 24, 20)}`),
};
