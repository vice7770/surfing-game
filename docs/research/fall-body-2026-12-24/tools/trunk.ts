import { Vector3 } from 'three';

type Any = any;
/** A trunk as an oval about its line, m to each side and to the front and back: `DEEP` under its skin is its middle. */
export const WIDE = 0.15, DEEP = 0.11;
const local = new Vector3(), p = new Vector3();
/** How deep under a trunk's skin the board's stuff reaches, m (0: not in it), about the line `from`-`to` with the chest facing `ahead`; the share of the trunk's volume it fills, and how far up from the hips the deepest of it is. */
export function inTrunk(board: Any, from: Vector3, to: Vector3, ahead: Vector3): { deep: number; share: number; at: number } {
  const { shape } = board, out = { deep: 0, share: 0, at: 0 }, line = to.clone().sub(from).normalize(), front = ahead.clone().addScaledVector(line, -ahead.dot(line)).normalize(), side = new Vector3().crossVectors(line, front);
  let within = 0, all = 0;
  for (let k = 0; k <= 40; k += 1) for (let r = 0; r <= 8; r += 1) for (let n = 0; n < 16; n += 1) {
    const turn = (n / 16) * 2 * Math.PI, share = r / 8, x = WIDE * Math.cos(turn), z = DEEP * Math.sin(turn);
    board.toLocal(p.lerpVectors(from, to, k / 40).addScaledVector(side, share * x).addScaledVector(front, share * z), local);
    const at = local.z / shape.length + 0.5, w = share; all += w; if (at < 0 || at > 1) continue;
    const keel = shape.curves.rocker(at); if (Math.abs(local.x) > shape.curves.width(at) / 2 || local.y < keel || local.y > keel + shape.curves.thickness(at)) continue;
    within += w; const deep = (1 - share) * Math.hypot(x, z) * (Math.hypot(x, z) > DEEP ? DEEP / Math.hypot(x, z) : 1); if (deep > out.deep) Object.assign(out, { deep, at: k / 40 });
  }
  out.share = within / all; return out;
}
