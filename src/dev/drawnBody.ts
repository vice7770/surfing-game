/**
 * Dev only (`movie.json`, `body`): what the DRAWN body does beside what the ride's body does, step by step: whether a throw of the shoulders or a push of the legs that is in the ride is in the picture too.
 * Angles in degrees. `shoulders`, `hips`: how far the line through the drawn shoulders (hip joints) is turned about the drawn board's upright, + wound up toward the way up the wave, - thrown over, measured from
 * where they are when the telling begins; `knees`: front and rear, 180 is straight; `folds`: hips, front and rear, trunk against thigh, 180 is straight; `over`: the hips' height over the deck, m.
 */
import { Matrix4, Vector3, type Object3D } from 'three';
import { BONES, type Side } from '../scene/rig/humanoidBones';

type Any = any;
const DEG = 180 / Math.PI, r = (v: number, to = 1): number => Math.round(v * 10 ** to) / 10 ** to;
export const TOLD = ['s', 'nose', 'shoulders', 'drawn shoulders', 'drawn hips', 'upper body to the side', 'body over the feet', 'drawn hips over the deck', 'drawn knee front', 'rear', 'drawn fold front', 'rear'] as const;

/** `around` moved by whole turns to be nearest to `to`. */
const near = (around: number, to: number): number => around - 360 * Math.round((around - to) / 360);

export class DrawnBody {
  readonly rows: number[][] = [];
  private readonly places = new Map<string, Vector3>();
  private last: [number, number] | undefined;
  private first: [number, number] = [0, 0];
  constructor(private readonly body: Object3D, private readonly board: Object3D, private readonly side: number) {}

  private at(name: string): Vector3 { return this.places.get(name)!; }

  tell(t: number, session: Any): void {
    const into = new Matrix4(), { places, side } = this; this.board.updateWorldMatrix(true, false); into.copy(this.board.matrixWorld).invert(); this.body.updateWorldMatrix(true, true);
    // The body's near and far forms share the bones' names; the first one is as good as the other, for both hang on one skeleton.
    places.clear(); this.body.traverse((o) => { if ((o as Any).isBone && !places.has(o.name)) places.set(o.name, new Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(into)); });
    const line = (of: Record<Side, string>): number => { const v = this.at(of.left).clone().sub(this.at(of.right)); return Math.atan2(v.x, v.z) * DEG; };
    const now: [number, number] = [line(BONES.arm), line(BONES.upLeg)], was = this.last ?? now; now[0] = near(now[0], was[0]); now[1] = near(now[1], was[1]); this.last = now;
    const { rider, board } = session, twist = side * rider.twistBody.angle * DEG; if (!this.rows.length) this.first = [now[0] - side * twist, now[1]];
    const angle = (a: string, b: string, c: string): number => this.at(a).clone().sub(this.at(b)).angleTo(this.at(c).clone().sub(this.at(b))) * DEG, left = rider.stance !== 'goofy', order: Side[] = left ? ['left', 'right'] : ['right', 'left'];
    const fold = (s: Side): number => this.at(BONES.neck).clone().sub(this.at(BONES.hips)).angleTo(this.at(BONES.leg[s]).clone().sub(this.at(BONES.upLeg[s]))) * DEG;
    const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation), p = rider.position, foot = rider.baseWorld;
    this.rows.push([r(t, 3), r(Math.atan2(nose.y, side * nose.x) * DEG), r(twist), r(side * (now[0] - this.first[0])), r(side * (now[1] - this.first[1])), r(side * rider.swing.angle * DEG), r(Math.hypot(p.x - foot.x, p.y - foot.y, p.z - foot.z), 2),
      r((this.at(BONES.upLeg.left).y + this.at(BONES.upLeg.right).y) / 2, 2), ...order.map((s) => r(angle(BONES.upLeg[s], BONES.leg[s], BONES.foot[s]))), ...order.map((s) => r(180 - fold(s)))]);
  }
}
