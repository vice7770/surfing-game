/**
 * Dev only (order 19, step 1): what a hand in the wave WOULD give, worked out on rides that don't have one. The hand stands beside the board as in clip 55 (one and a half board widths out from its middle line, from beside the front foot
 * to behind the rear foot), in the water to the wrist or to half the forearm, and the water pushes on it by the ride's own law (`STANDING_HAND_DRAG`, `HAND_LIFT`, `HAND_FORCE_LIMIT` of `AttachedRider.ts`). Nothing of it goes back into the ride.
 */
import { Vector3 } from 'three';
import type { BoardBody } from '../physics/BoardBody';
import { createWaterSample, type SurfWater } from '../physics/SurfWater';

/** Where along the board, m from its middle, + toward the nose; how far beside its middle line, m; how deep the middle of what is under lies, m, and how much of it, m2; how fast the hand goes back along the board, m/s (clip 55: about a metre in 0.6 s); and how far from the hips it gets, m: the game's own upper body and arm, and with the shoulder's breadth. */
export const HAND = { along: [0.4, 0.15, -0.1, -0.35, -0.6], out: 0.75, wrist: [0.1, 0.013], forearm: [0.16, 0.024], back: 1.7, drag: 1.1, lift: 1, plate: 0.013, most: 0.4 * 73 * 9.81, density: 1025, reach: [1.25, 1.45] } as const;
const w = createWaterSample(), p = new Vector3(), n = new Vector3(), v = new Vector3(), f = new Vector3(), axis = [new Vector3(), new Vector3(), new Vector3()], q = new Vector3(), foot = new Vector3(), ahead = new Vector3(), beside = new Vector3();
const r = (x: number, d: number): number => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : 0);

/**
 * One line for each arm (`HAND.reach`), side (+1 and -1 of the board), `along`, wrist or forearm, going back along the board or not: how far out it stands and how far that is from the hips, m; the push on it in the board's own frame, drag and lift
 * apart, N; its place from `centre` in that frame, m; the water's pace against it, m/s; and how deep it really is, square to the surface, m. The hand is laid out in the water's own plane, as far out as `HAND.out` or as the arm allows; no line where the arm doesn't reach beside the board.
 */
export function handPaper(board: BoardBody, water: SurfWater, hips: Vector3, centre: Vector3): number[][] {
  const out: number[][] = []; axis.forEach((a, i) => a.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(board.orientation));
  // The steep walls give the depth square to the surface times the normal's own rise (`SteepStripWater.sampleAt`).
  const top = (): void => { for (let i = 0; i < 4; i += 1) { water.sampleAt(p.x, p.y, p.z, w); n.set(w.normalX, w.normalY, w.normalZ); p.addScaledVector(n, (w.surfaceY - p.y) / Math.max(0.05, w.normalY)); } };
  p.copy(board.position); top(); foot.copy(p); ahead.copy(axis[2]).addScaledVector(n, -axis[2].dot(n)).normalize(); beside.copy(axis[0]).addScaledVector(n, -axis[0].dot(n)).normalize();
  for (const [arm, reach] of HAND.reach.entries()) for (const side of [1, -1]) for (const z of HAND.along) for (const [k, [deep, area]] of [HAND.wrist, HAND.forearm].entries()) {
    let wide: number = HAND.out, far = 9;
    for (; wide > 0.34; wide -= 0.05) { p.copy(foot).addScaledVector(beside, side * wide).addScaledVector(ahead, z); top(); p.addScaledVector(n, -deep); far = p.distanceTo(hips); if (far <= reach) break; }
    if (far > reach) continue;
    water.sampleAt(p.x, p.y, p.z, w);
    for (const back of [0, HAND.back]) {
      board.velocityAt(p, v).addScaledVector(ahead, -back); f.set(w.flowX, w.flowY, w.flowZ).sub(v); const pace = f.length(), lift = w.wet ? 0.5 * HAND.density * HAND.lift * HAND.plate * pace * pace : 0;
      f.multiplyScalar(w.wet ? 0.5 * HAND.density * HAND.drag * area * pace : 0); const whole = q.copy(f).addScaledVector(n, lift).length(), share = Math.min(1, HAND.most / Math.max(1e-9, whole));
      out.push([side, z, k, back, r(far, 3), ...axis.map((a) => r(f.dot(a) * share, 1)), ...axis.map((a) => r(n.dot(a) * lift * share, 1)), ...axis.map((a) => r(q.copy(p).sub(centre).dot(a), 3)), r(pace, 2), share < 1 ? 1 : 0, arm, r(wide, 2), r((w.surfaceY - p.y) / Math.max(0.05, w.normalY), 3)]);
    }
  }
  return out;
}

/** How deep a place of the body is in the wave, m, square to the surface at that place (− over it). */
export const deepAt = (water: SurfWater, at: Vector3): number => { water.sampleAt(at.x, at.y, at.z, w); return r((w.surfaceY - at.y) / Math.max(0.05, w.normalY), 3); };
