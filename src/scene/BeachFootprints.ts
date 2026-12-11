import {
  DataTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
  Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3,
} from 'three';
import type { BeachFootContact } from './BeachWalker';

interface Print {
  x: number;
  z: number;
  baseOpacity: number;
  washTime: number;
  order: number;
}

const CAPACITY = 72;
const WASH_DEPTH = 0.012;
const WASH_FADE_SECONDS = 1.65;
const GROUND_LIFT = 0.003;
const UP = new Vector3(0, 1, 0);

/** A bounded batch of world-locked impressions drawn under the shallow wash. */
export class BeachFootprints {
  readonly object: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly prints: Print[];
  private readonly opacity: InstancedBufferAttribute;
  private readonly mirror: InstancedBufferAttribute;
  private readonly mask = footprintMask();
  private readonly position = new Vector3();
  private readonly normal = new Vector3();
  private readonly scale = new Vector3();
  private readonly yaw = new Quaternion();
  private readonly tilt = new Quaternion();
  private readonly matrix = new Matrix4();
  private order = 0;
  activeCount = 0;

  constructor(capacity = CAPACITY) {
    this.prints = Array.from({ length: capacity }, () => ({ x: 0, z: 0, baseOpacity: 0, washTime: -1, order: 0 }));
    const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.opacity = new InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(DynamicDrawUsage);
    this.mirror = new InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(DynamicDrawUsage);
    geometry.setAttribute('printOpacity', this.opacity);
    geometry.setAttribute('printMirror', this.mirror);
    const material = new MeshBasicMaterial({ color: 0x64503a, map: this.mask, transparent: true, depthWrite: false, alphaTest: 0.002 });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float printOpacity;\nattribute float printMirror;\nvarying vec2 vPrint;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvPrint = vec2( printOpacity, printMirror );');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vPrint;')
        .replace('#include <map_fragment>', `
          vec2 soleUv = vec2( mix( vMapUv.x, 1.0 - vMapUv.x, vPrint.y ), vMapUv.y );
          diffuseColor.a *= vPrint.x * texture2D( map, soleUv ).a;
        `);
    };
    material.customProgramCacheKey = () => 'beach-footprints';
    this.object = new InstancedMesh(geometry, material, capacity);
    this.object.instanceMatrix.setUsage(DynamicDrawUsage);
    this.object.name = 'beach-footprints';
    this.object.renderOrder = -2;
    this.object.frustumCulled = false;
    this.object.visible = false;
  }

  clear(): void {
    this.order = 0;
    this.activeCount = 0;
    this.opacity.array.fill(0);
    this.opacity.needsUpdate = true;
    this.object.visible = false;
  }

  stamp(contact: BeachFootContact, heightAt: (x: number, z: number) => number, wetness: number): void {
    const index = this.takeSlot();
    if (index < 0) return;
    const { x, z, heading } = contact;
    const length = Math.max(0.17, Math.min(0.37, contact.length));
    const step = 0.1;
    this.normal.set(heightAt(x - step, z) - heightAt(x + step, z), 2 * step,
      heightAt(x, z - step) - heightAt(x, z + step)).normalize();
    this.tilt.setFromUnitVectors(UP, this.normal).multiply(this.yaw.setFromAxisAngle(UP, heading));
    this.position.set(x, heightAt(x, z) + GROUND_LIFT, z);
    this.scale.set(length * 0.53, 1, length);
    this.object.setMatrixAt(index, this.matrix.compose(this.position, this.tilt, this.scale));
    this.object.instanceMatrix.needsUpdate = true;
    this.mirror.setX(index, contact.side === 'left' ? 1 : 0);
    this.mirror.needsUpdate = true;
    const print = this.prints[index];
    print.x = x;
    print.z = z;
    print.washTime = -1;
    print.baseOpacity = 0.12 + Math.max(0, Math.min(1, wetness)) * 0.19;
    print.order = this.order++;
    this.opacity.setX(index, print.baseOpacity);
    this.opacity.needsUpdate = true;
    this.object.visible = true;
  }

  /** A print keeps fading after its first wash, even if the wave has already retreated. */
  update(dt: number, waterDepthAt: (x: number, z: number) => number): void {
    if (!(dt > 0) || this.activeCount === 0) return;
    let changed = false;
    for (const [index, print] of this.prints.entries()) {
      if (this.opacity.getX(index) <= 0) continue;
      if (print.washTime < 0 && waterDepthAt(print.x, print.z) > WASH_DEPTH) print.washTime = 0;
      if (print.washTime < 0) continue;
      print.washTime += dt;
      const remaining = Math.max(0, 1 - print.washTime / WASH_FADE_SECONDS);
      this.opacity.setX(index, print.baseOpacity * remaining * remaining);
      if (remaining === 0) this.activeCount -= 1;
      changed = true;
    }
    if (changed) this.opacity.needsUpdate = true;
    this.object.visible = this.activeCount > 0;
  }

  dispose(): void {
    this.object.dispose();
    this.object.geometry.dispose();
    this.object.material.dispose();
    this.mask.dispose();
  }

  private takeSlot(): number {
    let oldest = -1;
    for (const [index, print] of this.prints.entries()) {
      if (this.opacity.getX(index) <= 0) {
        this.activeCount += 1;
        return index;
      }
      if (oldest < 0 || this.prints[oldest].order > print.order) oldest = index;
    }
    return oldest;
  }
}

function footprintMask(): DataTexture {
  const width = 32;
  const length = 64;
  const bytes = new Uint8Array(width * length * 4);
  // Heel, outer arch, ball and five separate toe impressions, from heel (-z) to toe (+z).
  const sole = [
    [-0.015, 0.24, 0.27, 0.18, 0.94], [-0.13, 0.43, 0.18, 0.22, 0.50],
    [0.01, 0.64, 0.35, 0.17, 0.94], [0.28, 0.86, 0.12, 0.12, 0.87],
    [0.08, 0.90, 0.075, 0.078, 0.78], [-0.07, 0.89, 0.065, 0.072, 0.74],
    [-0.20, 0.85, 0.059, 0.067, 0.70], [-0.31, 0.80, 0.055, 0.055, 0.63],
  ];
  for (let j = 0; j < length; j += 1) {
    for (let i = 0; i < width; i += 1) {
      const x = (i + 0.5) / width - 0.5;
      const z = 1 - (j + 0.5) / length;
      let alpha = 0;
      for (const [cx, cz, rx, rz, pressure] of sole) {
        const distance = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const fade = Math.max(0, Math.min(1, (1.07 - distance) / 0.32));
        alpha = Math.max(alpha, pressure * fade * fade * (3 - 2 * fade));
      }
      const grain = 0.92 + 0.08 * Math.sin(i * 5.37 + j * 2.98);
      bytes[(j * width + i) * 4 + 3] = Math.round(alpha * grain * 255);
    }
  }
  const mask = new DataTexture(bytes, width, length);
  mask.minFilter = LinearMipmapLinearFilter;
  mask.magFilter = LinearFilter;
  mask.generateMipmaps = true;
  mask.needsUpdate = true;
  return mask;
}
