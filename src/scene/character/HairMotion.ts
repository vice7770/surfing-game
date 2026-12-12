import { Float32BufferAttribute, MathUtils, Quaternion, Vector3, type Bone, type SkinnedMesh } from 'three';
import { BONES } from '../rig/humanoidBones';

/** Relative bend targets are shared by every instance. Only three weights change
 * per frame. Three applies them before skinning, including depth and mirror passes. */
function bendTargets(mesh: SkinnedMesh, eyeHeight: number, length: number) {
  const geo = mesh.geometry;
  if (!geo.morphAttributes.position) {
    const p = geo.getAttribute('position');
    const side = new Float32Array(p.count * 3);
    const back = new Float32Array(p.count * 3);
    const lift = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const t = MathUtils.clamp((eyeHeight - p.getY(i)) / length, 0, 1);
      const loose = 1 - MathUtils.smoothstep(p.getZ(i), -0.02, 0.045);
      const bend = t * t * loose;
      side[3 * i] = bend;
      back[3 * i + 2] = bend;
      lift[3 * i + 1] = bend;
    }
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [side, back, lift].map(a => new Float32BufferAttribute(a, 3));
  }
  mesh.updateMorphTargets();
}

/** A damped spring at the nape, in world metres. Turns displace the nape
 * even if the head centre is fixed. Roots and short cuts stay on the rig. */
export class HairMotion {
  private readonly head: Bone;
  private readonly inverseBind = new Quaternion();
  private readonly rotation = new Quaternion();
  private readonly anchor = new Vector3();
  private readonly last = new Vector3();
  private readonly tip = new Vector3();
  private readonly velocity = new Vector3();
  private readonly delta = new Vector3();
  private readonly limit: number;
  private ready = false;
  private time?: number;

  constructor(private readonly meshes: SkinnedMesh[], eyeHeight: number) {
    const { skeleton } = meshes[0];
    const index = skeleton.bones.findIndex(b => b.name === BONES.head);
    this.head = skeleton.bones[index];
    this.inverseBind.setFromRotationMatrix(skeleton.boneInverses[index]);
    let length = 0.11;
    for (const mesh of meshes) {
      mesh.geometry.computeBoundingBox();
      length = Math.max(length, eyeHeight - mesh.geometry.boundingBox!.min.y);
    }
    // Both layers of a cut must have the same displacement at the same height.
    for (const mesh of meshes) bendTargets(mesh, eyeHeight, length);
    this.limit = MathUtils.clamp(length * 0.24, 0.034, 0.086);
  }

  reset() {
    this.ready = false;
    this.time = undefined;
    this.velocity.setScalar(0);
    for (const mesh of this.meshes) mesh.morphTargetInfluences!.fill(0);
  }

  atTime(seconds: number) {
    if (seconds === this.time) return;
    this.update(seconds - (this.time ?? seconds));
    this.time = seconds;
  }

  update(dt: number) {
    this.head.getWorldQuaternion(this.rotation).multiply(this.inverseBind);
    this.anchor.set(0, 0, -0.11).applyQuaternion(this.rotation);
    this.anchor.add(this.delta.setFromMatrixPosition(this.head.matrixWorld));
    // Do not drag a previous pose across a restart, teleport or pause.
    if (!this.ready || !(dt > 0 && dt <= 0.15) || this.anchor.distanceToSquared(this.last) > 1) {
      this.reset();
      this.tip.copy(this.anchor);
      this.last.copy(this.anchor);
      this.ready = true;
      return;
    }
    const steps = Math.ceil(dt * 120);
    const h = dt / steps;
    const omega = this.limit > 0.05 ? 17 : 24;
    for (let step = 1; step <= steps; step++) {
      this.delta.lerpVectors(this.last, this.anchor, step / steps).sub(this.tip);
      this.velocity.addScaledVector(this.delta, h * omega * omega);
      this.velocity.multiplyScalar(Math.exp(-1.48 * omega * h));
      this.tip.addScaledVector(this.velocity, h);
    }
    this.last.copy(this.anchor);
    const offset = this.delta.subVectors(this.tip, this.anchor).applyQuaternion(this.rotation.invert());
    offset.clampLength(0, this.limit);
    // Keep forward swing clear of the collar and lift the ends on a fast turn.
    const lift = Math.min(0.022, offset.lengthSq() * 0.34 / this.limit);
    for (const mesh of this.meshes) {
      const weights = mesh.morphTargetInfluences!;
      weights[0] = offset.x;
      weights[1] = Math.min(0.012, offset.z);
      weights[2] = lift + offset.y * 0.23;
    }
  }
}
