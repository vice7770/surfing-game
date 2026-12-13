import { MathUtils, Mesh, Vector3, type Group, type SkinnedMesh } from 'three';
import { RAIL_ROWS, readRail } from '../BoardMesh';
import { BONES, type Side } from '../rig/humanoidBones';
import { chainOf } from './outfits';
import type { SprayExposure } from './SprayExposure';
import type { OceanLevel } from './SurferWetness';

/** One candidate drip point, chosen from the currently exposed wet vertices. */
export class Outlet {
  readonly point = new Vector3();
  readonly velocity = new Vector3();
  private readonly previous = new Vector3();
  private active = false;
  flow = 0;

  constructor(readonly rate: number) {}

  begin() {
    this.active = this.flow > 0;
    this.previous.copy(this.point);
    this.flow = 0;
  }

  offer(point: Vector3, flow: number) {
    if (flow < 0.015 || (this.flow > 0 && point.y >= this.point.y)) return;
    this.point.copy(point);
    this.flow = flow;
  }

  finish(dt: number) {
    this.velocity.setScalar(0);
    if (!this.active || !this.flow || dt <= 0 || dt > 0.2) return;
    // Ignore discontinuities when the lowest lock or rail changes.
    this.velocity.subVectors(this.point, this.previous).divideScalar(dt);
    if (this.velocity.lengthSq() > 100) this.velocity.setScalar(0);
  }
}

/** Bind once per outfit. No additional skinning or bone lookups in the sample loop. */
export function runoffPart(mesh: SkinnedMesh, vertex: number): Side | keyof Runoff['body'] | undefined {
  const { skinIndex, skinWeight, outfitCoverage } = mesh.geometry.attributes;
  let joint = 0;
  for (let k = 1; k < skinWeight.itemSize; k++) {
    if (skinWeight.getComponent(vertex, k) > skinWeight.getComponent(vertex, joint)) joint = k;
  }
  const bone = mesh.skeleton.bones[skinIndex.getComponent(vertex, joint)]?.name;
  if (!bone) return;
  for (const side of ['left', 'right'] as const) {
    if (bone === BONES.foot[side] || bone === BONES.toe[side]) return side;
    if (bone.startsWith(BONES.hand[side])) return side === 'left' ? 'leftHand' : 'rightHand';
  }
  // The first two channels are signed distances to the actual garment edges, in metres.
  if (!outfitCoverage || Math.min(Math.abs(outfitCoverage.getX(vertex)), Math.abs(outfitCoverage.getY(vertex))) > 0.024) return;
  const chain = chainOf(bone);
  if (chain !== 'head' && chain !== 'torso') return chain;
}

export class Runoff {
  sampledAt = 0;
  readonly soaking = { left: 0, right: 0 };
  readonly body = {
    hair: new Outlet(6), leftHand: new Outlet(3.8), rightHand: new Outlet(3.8),
    leftArm: new Outlet(2.5), rightArm: new Outlet(2.5), leftLeg: new Outlet(3), rightLeg: new Outlet(3),
  };
  private readonly rails = RAIL_ROWS.map(() => new Outlet(2.6));
  readonly outlets = [...Object.values(this.body), ...this.rails];
  private readonly film = new Float32Array(RAIL_ROWS.length * 2);
  private readonly edge = new Vector3();
  private hull?: Mesh;

  begin(time = 0) {
    this.sampledAt = time;
    this.soaking.left = this.soaking.right = 0;
    for (const outlet of this.outlets) outlet.begin();
  }

  /** A board can be dry when the rider is soaked, or wet on only one rail. */
  finish(dt: number, board: Group | undefined, level: OceanLevel, spray?: SprayExposure) {
    const hull = board?.visible ? board.children[0] : undefined;
    if (hull !== this.hull) {
      this.film.fill(0);
      this.hull = hull instanceof Mesh ? hull : undefined;
    }
    if (this.hull) {
      this.hull.updateWorldMatrix(true, false);
      const drain = Math.exp(-dt / 2.4);
      for (let i = 0; i < this.film.length; i++) {
        const row = i >> 1;
        const p = readRail(this.hull, RAIL_ROWS[row], i % 2, this.edge);
        const depth = level(p.x, p.z) - p.y;
        const retained = Math.max(this.film[i] * drain, MathUtils.smoothstep(depth, -0.006, 0.003));
        this.film[i] = retained + (1 - retained) * (spray?.at(p) ?? 0);
        // No runoff from the upper edge of a board tucked under the arm.
        const tilt = this.hull.matrixWorld.elements[1] * (i % 2 ? 1 : -1);
        if (depth < -0.01 && tilt < 0.12) this.rails[row].offer(p, this.film[i]);
      }
    }
    for (const outlet of this.outlets) outlet.finish(dt);
  }

  clear() {
    this.begin();
    this.hull = undefined;
    this.film.fill(0);
  }
}
