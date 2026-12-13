import {
  DataTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
  Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3,
} from 'three';
import { SandGrains } from './SandGrains';
import type { BeachFootContact } from './BeachWalker';

interface Print {
  x: number;
  z: number;
  baseOpacity: number;
  water: number;
  relief: number;
  washTime: number;
  order: number;
}

const CAPACITY = 72;
const WASH_DEPTH = 0.012;
const WASH_FADE_SECONDS = 1.65;
const SOLE_DRY_SECONDS = 10;
const PRINT_DRY_SECONDS = 18;
const GROUND_LIFT = 0.003;
const UP = new Vector3(0, 1, 0);

/** A bounded batch of world-locked impressions drawn under the shallow wash. */
export class BeachFootprints {
  readonly object: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;
  readonly grains = new SandGrains();
  readonly sun = new Vector3(0, 1, 0);
  private readonly prints: Print[];
  private readonly opacity: InstancedBufferAttribute;
  private readonly carried = { left: 0, right: 0 };
  private readonly wet: InstancedBufferAttribute;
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
    this.prints = Array.from({ length: capacity }, () => ({ x: 0, z: 0, baseOpacity: 0, water: 0, relief: 0, washTime: -1, order: 0 }));
    const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.opacity = new InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(DynamicDrawUsage);
    this.mirror = new InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(DynamicDrawUsage);
    this.wet = new InstancedBufferAttribute(new Float32Array(capacity * 2), 2).setUsage(DynamicDrawUsage);
    geometry.setAttribute('printWet', this.wet);
    geometry.setAttribute('printOpacity', this.opacity);
    geometry.setAttribute('printMirror', this.mirror);
    const material = new MeshBasicMaterial({ color: 0x64503a, map: this.mask, transparent: true, depthWrite: false, alphaTest: 0.002 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.printSun = { value: this.sun };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float printOpacity, printMirror;
          attribute vec2 printWet;
          uniform vec3 printSun;
          varying vec4 vPrint;
          varying vec2 vPrintLight;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          vPrint = vec4(printOpacity, printMirror, printWet);
          vPrintLight = vec2(dot(printSun, normalize(instanceMatrix[0].xyz)) * (1.0 - 2.0 * printMirror),
                             dot(printSun, normalize(instanceMatrix[2].xyz)));`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec4 vPrint;
          varying vec2 vPrintLight;`)
        .replace('#include <map_fragment>', `
          vec2 soleUv = vec2( mix( vMapUv.x, 1.0 - vMapUv.x, vPrint.y ), vMapUv.y );
          // A damp edge spreads a little beyond the pressure mark, then draws in.
          vec4 impression = texture2D( map, soleUv );
          float pressure = impression.a;
          float stain = texture2D( map, vec2(0.5) + (soleUv - 0.5) * 0.92 ).a;
          diffuseColor.rgb *= mix( vec3(1.0), vec3(0.51, 0.61, 0.77), vPrint.z );
          float mark = vPrint.x * mix(pressure, max(pressure, stain * 0.64), vPrint.z);
          // The raised lip and the hollow face opposite directions. Light
          // them in the sole's frame, including the mirrored left foot.
          vec2 slope = (impression.rg * 255.0 - 128.0) / 127.0;
          float sun = dot(slope, vPrintLight);
          float glint = vPrint.w * (max(sun, 0.0) * 0.68 + impression.b * 0.13);
          float shadow = mark + vPrint.w * max(-sun, 0.0) * 0.58;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.34, 1.16, 0.79), glint / max(0.001, glint + shadow));
          diffuseColor.a *= min(0.92, glint + shadow);
        `);
    };
    material.customProgramCacheKey = () => 'beach-footprints';
    this.object = new InstancedMesh(geometry, material, capacity);
    this.object.instanceMatrix.setUsage(DynamicDrawUsage);
    this.object.name = 'beach-footprints';
    this.object.add(this.grains.mesh);
    this.object.renderOrder = -2;
    this.object.frustumCulled = false;
    this.object.visible = false;
  }

  clear(): void {
    this.grains.clear();
    this.order = 0;
    this.activeCount = 0;
    this.carried.left = this.carried.right = 0;
    this.wet.array.fill(0);
    this.wet.needsUpdate = true;
    this.opacity.array.fill(0);
    this.opacity.needsUpdate = true;
    this.object.visible = false;
  }

  stamp(contact: BeachFootContact, heightAt: (x: number, z: number) => number, wetness: number, depth = 0, pace = 1): void {
    const index = this.takeSlot();
    if (index < 0) return;
    const { x, z, heading } = contact;
    const length = Math.max(0.17, Math.min(0.37, contact.length));
    const step = 0.1;
    this.normal.set(heightAt(x - step, z) - heightAt(x + step, z), 2 * step,
      heightAt(x, z - step) - heightAt(x, z + step)).normalize();
    this.tilt.setFromUnitVectors(UP, this.normal).multiply(this.yaw.setFromAxisAngle(UP, heading));
    this.position.set(x, heightAt(x, z) + GROUND_LIFT, z);
    this.scale.set(length * 0.53 * PAD, 1, length * PAD);
    this.object.setMatrixAt(index, this.matrix.compose(this.position, this.tilt, this.scale));
    this.object.instanceMatrix.needsUpdate = true;
    this.mirror.setX(index, contact.side === 'left' ? 1 : 0);
    this.mirror.needsUpdate = true;
    const print = this.prints[index];
    print.x = x;
    print.z = z;
    print.washTime = -1;
    const damp = Math.max(0, Math.min(1, wetness));
    print.baseOpacity = 0.12 + damp * 0.19;
    print.relief = 1 - 0.72 * damp;
    if (depth <= 0.001) this.grains.emit(contact, this.position, this.normal, damp, pace);
    // Transfer only this sole's water. Saturated sand has less room to darken.
    const water = Math.max(this.carried[contact.side], Math.min(1, depth / WASH_DEPTH));
    this.carried[contact.side] = water * 0.64;
    print.water = water * (1 - 0.58 * damp);
    print.order = this.order++;
    this.setStrength(index, print, 1);
    this.wet.needsUpdate = true;
    this.opacity.needsUpdate = true;
    this.object.visible = true;
  }

  private setStrength(index: number, print: Print, wash: number): void {
    this.wet.setXY(index, print.water, print.relief * wash);
    this.opacity.setX(index, (print.baseOpacity + 0.47 * print.water) * wash);
  }

  /** A print keeps fading after its first wash, even if the wave has already retreated. */
  update(dt: number, waterDepthAt: (x: number, z: number) => number, soaking?: { left: number; right: number }): void {
    if (!(dt > 0)) return;
    this.grains.update(dt, waterDepthAt);
    // A passing wave can soak a stationary foot before the very first step.
    this.carried.left = Math.max(soaking?.left ?? 0, this.carried.left - dt / SOLE_DRY_SECONDS);
    this.carried.right = Math.max(soaking?.right ?? 0, this.carried.right - dt / SOLE_DRY_SECONDS);
    if (this.activeCount === 0) return;
    let changed = false;
    for (const [index, print] of this.prints.entries()) {
      if (this.opacity.getX(index) <= 0) continue;
      if (print.washTime < 0 && waterDepthAt(print.x, print.z) > WASH_DEPTH) print.washTime = 0;
      if (print.washTime < 0 && print.water <= 0) continue;
      print.water = Math.max(0, print.water - dt / PRINT_DRY_SECONDS);
      if (print.washTime >= 0) print.washTime += dt;
      const remaining = Math.max(0, 1 - Math.max(0, print.washTime) / WASH_FADE_SECONDS);
      this.setStrength(index, print, remaining * remaining);
      if (remaining === 0) this.activeCount -= 1;
      changed = true;
    }
    if (changed) {
      this.opacity.needsUpdate = true;
      this.wet.needsUpdate = true;
    }
    this.object.visible = this.activeCount > 0;
  }

  dispose(): void {
    this.grains.dispose();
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

// Leave room for the bank around the toes. The underlying print stays the same size.
const PAD = 1.16;
function footprintMask(): DataTexture {
  const width = 64;
  const length = 128;
  const heights = new Float32Array(width * length);
  const bytes = new Uint8Array(width * length * 4);
  // Heel, outer arch, ball and five separate toe impressions, from heel (-z) to toe (+z).
  const sole = [
    [-0.018, 0.185, 0.245, 0.165, 0.95], [-0.085, 0.31, 0.195, 0.16, 0.76],
    [-0.178, 0.435, 0.147, 0.22, 0.63], [-0.16, 0.57, 0.203, 0.173, 0.73],
    [-0.024, 0.625, 0.349, 0.148, 0.86], [0.149, 0.674, 0.215, 0.111, 0.94],
    [0.265, 0.892, 0.111, 0.094, 0.88], [0.069, 0.903, 0.074, 0.072, 0.78],
    [-0.082, 0.879, 0.067, 0.068, 0.74], [-0.218, 0.834, 0.057, 0.061, 0.68],
    [-0.333, 0.783, 0.05, 0.051, 0.57],
  ];
  for (let j = 0; j < length; j += 1) {
    for (let i = 0; i < width; i += 1) {
      const x = ((i + 0.5) / width - 0.5) * PAD;
      const z = 0.5 + (0.5 - (j + 0.5) / length) * PAD;
      let alpha = 0, lip = 0;
      for (const [cx, cz, rx, rz, pressure] of sole) {
        const distance = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const fade = Math.max(0, Math.min(1, (1.07 - distance) / 0.32));
        alpha = Math.max(alpha, pressure * fade * fade * (3 - 2 * fade));
        lip = Math.max(lip, pressure * Math.exp(-((distance - 1.04) ** 2) / 0.019));
      }
      const grain = 0.92 + 0.08 * Math.sin(i * 5.37 + j * 2.98);
      const cell = j * width + i;
      const rim = lip * (1 - alpha) ** 2 * grain;
      heights[cell] = (0.003 * rim - 0.008 * alpha) * grain;
      bytes[cell * 4 + 2] = Math.round(rim * 255);
      bytes[cell * 4 + 3] = Math.round(alpha * grain * 255);
    }
  }
  // Encode horizontal normal components beside pressure and rim coverage.
  // Texture rows run towards the heel, so +Z points to the preceding row.
  const span = 2 * 0.25 * PAD / length;
  for (let j = 0; j < length; j++) {
    for (let i = 0; i < width; i++) {
      const cell = j * width + i;
      const dx = (heights[cell - 1] ?? 0) - (heights[cell + 1] ?? 0);
      const dz = (heights[cell + width] ?? 0) - (heights[cell - width] ?? 0);
      const scale = 127 / Math.hypot(dx, span, dz);
      bytes[cell * 4] = Math.round(128 + dx * scale);
      bytes[cell * 4 + 1] = Math.round(128 + dz * scale);
    }
  }
  const mask = new DataTexture(bytes, width, length);
  mask.minFilter = LinearMipmapLinearFilter;
  mask.magFilter = LinearFilter;
  mask.generateMipmaps = true;
  mask.needsUpdate = true;
  return mask;
}
