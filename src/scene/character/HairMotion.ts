import { Float32BufferAttribute, MathUtils, Quaternion, Vector3, type Bone, type SkinnedMesh } from 'three';
import { BONES } from '../rig/humanoidBones';

/** Relative bend targets are shared by every instance. Only six weights change
 * per frame. Three applies them before skinning, including depth and mirror passes. */
function bendTargets(mesh: SkinnedMesh, eyeHeight: number, length: number) {
  const geo = mesh.geometry;
  if (!geo.morphAttributes.position) {
    const p = geo.getAttribute('position');
    const side = new Float32Array(p.count * 3);
    const back = new Float32Array(p.count * 3);
    const lift = new Float32Array(p.count * 3);
    const middle = [side.slice(), back.slice(), lift.slice()];
    for (let i = 0; i < p.count; i++) {
      const t = MathUtils.clamp((eyeHeight - p.getY(i)) / length, 0, 1);
      const loose = 1 - MathUtils.smoothstep(p.getZ(i), -0.02, 0.045);
      const bend = t * t * loose;
      side[3 * i] = bend;
      back[3 * i + 2] = bend;
      lift[3 * i + 1] = bend;
      // A quadratic curve with its root pinned and a separate moving
      // control point. The middle can settle while the ends still swing.
      for (let axis = 0; axis < 3; axis++) middle[axis][3 * i + axis] = 2 * t * (1 - t) * loose;
    }
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [side, back, lift, ...middle].map(a => new Float32BufferAttribute(a, 3));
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
  private readonly middle = new Vector3();
  private readonly middleVelocity = new Vector3();
  private readonly travel = new Vector3();
  private readonly air = new Vector3();
  private readonly delta = new Vector3();
  private phase = 0;
  private wind = 0;
  private soaked = 0;
  private under = 0;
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

  /** Wind in world +Z (onshore), retained moisture and the fraction still immersed. */
  environment(wind: number, moisture: number, submerged: number) {
    this.wind = MathUtils.clamp(wind, -12, 12);
    this.soaked = moisture;
    this.under = submerged;
  }

  reset() {
    this.ready = false;
    this.time = undefined;
    this.velocity.setScalar(0);
    this.middleVelocity.setScalar(0);
    this.phase = 0;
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
      this.middle.copy(this.anchor);
      this.last.copy(this.anchor);
      this.ready = true;
      return;
    }
    const steps = Math.ceil(dt * 120);
    const h = dt / steps;
    const wet = this.soaked, under = this.under;
    const omega = (this.limit > 0.05 ? 17 : 24) * (1 + 0.22 * wet);
    this.travel.subVectors(this.anchor, this.last).divideScalar(dt);
    // Air drag is relative to the head. Damping toward the moving anchor
    // avoids a perpetual maximum bend when the board is travelling fast.
    for (let step = 1; step <= steps; step++) {
      this.phase += h;
      const gust = this.wind * (1 - under) * (1 - 0.68 * wet);
      this.air.set(gust * 0.20 * Math.sin(4.7 * this.phase), 0,
        gust * (0.86 + 0.14 * Math.sin(3.1 * this.phase)));
      this.air.sub(this.travel).clampLength(0, 9).multiplyScalar(this.limit * 0.081);
      // Loose ends hang lower once soaked, and float up during immersion.
      this.air.y = this.limit * (0.62 * under - 0.21 * wet);
      // Evaluate both springs at the start of the substep. Targeting a
      // future anchor would push the tips forward by two steps at speed.
      this.delta.lerpVectors(this.last, this.anchor, (step - 1) / steps);
      this.middleVelocity.sub(this.travel);
      this.middleVelocity.addScaledVector(this.delta.addScaledVector(this.air, 0.22).sub(this.middle), h * (1.65 * omega) ** 2);
      this.middleVelocity.multiplyScalar(Math.exp(-(2.5 + wet) * omega * h)).add(this.travel);

      this.delta.copy(this.middle).addScaledVector(this.air, 0.78).sub(this.tip);
      this.velocity.sub(this.travel).addScaledVector(this.delta, h * omega * omega);
      this.velocity.multiplyScalar(Math.exp(-(1.38 + 0.60 * wet + 0.46 * under) * omega * h)).add(this.travel);
      this.middle.addScaledVector(this.middleVelocity, h);
      this.tip.addScaledVector(this.velocity, h);
    }
    this.last.copy(this.anchor);
    this.rotation.invert();
    this.bend(this.tip, 0, this.limit * (1 - 0.36 * wet));
    this.bend(this.middle, 3, 0.38 * this.limit * (1 - 0.44 * wet));
  }

  private bend(point: Vector3, index: number, limit: number) {
    const offset = this.delta.subVectors(point, this.anchor).applyQuaternion(this.rotation);
    offset.clampLength(0, limit);
    const lift = Math.min(0.022, (offset.x ** 2 + offset.z ** 2) * 0.31 / limit);
    for (const mesh of this.meshes) {
      const weights = mesh.morphTargetInfluences!;
      weights[index] = offset.x;
      weights[index + 1] = Math.min(index === 0 ? 0.012 : 0.005, offset.z);
      weights[index + 2] = lift + offset.y * (0.34 + 0.42 * this.under);
    }
  }
}
