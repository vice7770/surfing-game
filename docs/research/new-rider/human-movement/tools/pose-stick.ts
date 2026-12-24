/**
 * The clip's surfer as a clean stick figure on a board, for the film and the sheets: `stickFigure(ink, x, view)` draws one fitted picture
 * (`pose-fit.ts`' `xs`) on a canvas from the clip's own side. The parts nearer to the lens are drawn last.
 */
import { BOARD_LENGTH, CENTRE, body, deck, railHalfWidth, seen, toCamera, turn, type V } from './pose-body';

/** Where a point of the clip's picture lands on the canvas: `k` canvas pixels a source pixel, `ox`, `oy` the source corner; `width` for a mirrored one. */
export interface View { k: number; ox: number; oy: number; mirror?: number }
export const COLOURS = { front: '#d2452d', rear: '#2f66c4', trunk: '#30363d', board: '#e9e4d6', edge: '#8b8778' };

/** The hands of `pose-hands-write.ts`: the finger tips' place (body) and the way the palm faces (camera). Drawn thicker, with a mark on the palm's side. */
export type Hands = Partial<Record<'F' | 'R', { tip: V; palm: V; sure: number[] }>>;
const PALE = { F: '#f0a79a', R: '#a3bfec' };

export function stickFigure(ink: CanvasRenderingContext2D, x: Float64Array, view: View, bold = 1, hands?: Hands) {
  const b = body(x), cam = toCamera(x), p = b.p;
  const unitPx = Math.exp(x[0]) * view.k;
  const at = (v: V): [number, number] => { const s = seen(x, cam, v); const sx = view.mirror === undefined ? s[0] : view.mirror - s[0]; return [(sx - view.ox) * view.k, (s[1] - view.oy) * view.k]; };
  const depth = (v: V) => turn(cam, v)[2];
  ink.lineCap = ink.lineJoin = 'round';
  // The board's outline.
  const edge: V[] = [];
  for (let i = 0; i <= 24; i += 1) { const z = (i / 24 - 0.5) * BOARD_LENGTH; edge.push([railHalfWidth(z), deck(z), z]); }
  for (let i = 24; i >= 0; i -= 1) { const z = (i / 24 - 0.5) * BOARD_LENGTH; edge.push([-railHalfWidth(z), deck(z), z]); }
  ink.beginPath();
  edge.forEach((v, i) => { const s = at(turn(b.board, [v[0] - CENTRE[0], v[1] - CENTRE[1], v[2] - CENTRE[2]])); if (i) ink.lineTo(...s); else ink.moveTo(...s); });
  ink.closePath(); ink.fillStyle = COLOURS.board; ink.fill(); ink.strokeStyle = COLOURS.edge; ink.lineWidth = Math.max(1, 0.012 * unitPx); ink.stroke();
  const mid = (a: V, c: V): V => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
  const limbs: { z: number; draw: () => void }[] = [];
  const limb = (places: V[], colour: string, w: number) => limbs.push({ z: depth(places[Math.floor(places.length / 2)]), draw: () => {
    for (const [c, extra] of [['#ffffff', 0.018], [colour, 0]] as const) { ink.beginPath(); places.forEach((v, i) => (i ? ink.lineTo(...at(v)) : ink.moveTo(...at(v)))); ink.strokeStyle = c; ink.lineWidth = (w + extra) * unitPx * bold; ink.stroke(); }
  } });
  limb([p.pelvis, p.spine0, p.spine1, p.spine2, p.neck, p.head], COLOURS.trunk, 0.05);
  limb([p.shoulderF, p.spine2, p.shoulderR], COLOURS.trunk, 0.04); limb([p.hipF, p.pelvis, p.hipR], COLOURS.trunk, 0.04);
  for (const [s, c] of [['F', COLOURS.front], ['R', COLOURS.rear]] as const) {
    limb([p[`shoulder${s}`], p[`elbow${s}`]], c, 0.034); limb([p[`elbow${s}`], p[`wrist${s}`], ...(hands ? [] : [p[`fingers${s}`]])], c, 0.03);
    const h = hands?.[s];
    if (h) limbs.push({ z: depth(h.tip) + 0.02, draw: () => {
      const a = at(p[`wrist${s}`]), t = at(h.tip), m = [(a[0] + t[0]) / 2, (a[1] + t[1]) / 2], side = view.mirror === undefined ? 1 : -1;
      // Pale: the bend of the wrist is a guess in this picture. The black mark: the way the palm faces, drawn only where it was seen or near it.
      if (h.sure[0] > 0) { ink.beginPath(); ink.moveTo(m[0], m[1]); ink.lineTo(m[0] + side * h.palm[0] * 0.13 * unitPx, m[1] - h.palm[1] * 0.13 * unitPx); ink.strokeStyle = '#111'; ink.lineWidth = 0.022 * unitPx; ink.stroke(); }
      for (const [w, colour] of [[0.105, '#ffffff'], [0.08, h.sure[1] > 0 ? c : PALE[s]]] as const) { ink.beginPath(); ink.moveTo(...a); ink.lineTo(...t); ink.strokeStyle = colour; ink.lineWidth = w * unitPx; ink.stroke(); }
    } });
    limb([p[`hip${s}`], p[`knee${s}`]], c, 0.048); limb([p[`knee${s}`], p[`ankle${s}`]], c, 0.042); limb([p[`ankle${s}`], p[`ball${s}`], p[`toes${s}`]], c, 0.036);
  }
  limbs.push({ z: depth(p.crown), draw: () => {
    const m = at(mid(p.crown, p.chin)), n = at(p.nose);
    const r = 0.1 * unitPx;
    ink.beginPath(); ink.arc(m[0], m[1], r, 0, 7); ink.fillStyle = COLOURS.trunk; ink.fill(); ink.strokeStyle = '#ffffff'; ink.lineWidth = 0.012 * unitPx; ink.stroke();
    // Which way the face looks.
    ink.beginPath(); ink.moveTo(...m); ink.lineTo(m[0] + (n[0] - m[0]) * 1.35, m[1] + (n[1] - m[1]) * 1.35); ink.strokeStyle = '#f2c14e'; ink.lineWidth = 0.03 * unitPx; ink.stroke();
  } });
  limbs.sort((a, c) => a.z - c.z).forEach((l) => l.draw());
}
