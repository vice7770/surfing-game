import {
  Box3, Data3DTexture, LinearFilter, Material, MathUtils, RedFormat, Vector3, type Group, type MeshPhysicalMaterial, type SkinnedMesh,
} from 'three';
import type { SprayPoints } from '../SprayPoints';
import { BONES } from '../rig/humanoidBones';
import { Runoff, runoffPart } from './Runoff';
import { SprayExposure } from './SprayExposure';

/** Returns the local water level in world metres, or -Infinity on exposed ground. */
export type OceanLevel = (x: number, z: number) => number;
const UPDATE_PERIOD = 1 / 20;
interface Probe { mesh: SkinnedMesh; vertex: number; cell: number; moisture: number; part?: ReturnType<typeof runoffPart> }

/**
 * A small volume in the avatar's bind pose. Only the texels touching a mesh
 * need probes. Follow a real skinned vertex at each one, so a wet cuff comes
 * up with the arm and both body LODs read the same history. Hair has its own
 * volume so the end of a braid doesn't wet the shoulder underneath.
 */
export class WetLayer {
  private readonly origin = new Vector3();
  private readonly scale = new Vector3();
  private readonly point = new Vector3();
  private readonly probes: Probe[] = [];
  private readonly restore: (() => void)[] = [];
  private readonly bytes: Uint8Array;
  readonly map: Data3DTexture;
  moisture = 0;
  immersed = 0;

  constructor(meshes: SkinnedMesh[], cellSize: number, private readonly dryingSeconds: number, cover?: SkinnedMesh) {
    const bounds = new Box3();
    for (const mesh of meshes) {
      const positions = mesh.geometry.getAttribute('position');
      for (let i = 0; i < positions.count; i++) bounds.expandByPoint(this.point.fromBufferAttribute(positions, i));
    }
    const size = bounds.getSize(new Vector3()).divideScalar(cellSize).ceil().addScalar(2);
    const { x: nx, y: ny, z: nz } = size;
    this.origin.copy(bounds.min).addScalar(-0.5 * cellSize);
    this.scale.setScalar(1 / cellSize).divide(size);
    this.bytes = new Uint8Array(nx * ny * nz);
    this.map = new Data3DTexture(this.bytes, nx, ny, nz);
    this.map.format = RedFormat;
    this.map.minFilter = this.map.magFilter = LinearFilter;
    this.map.needsUpdate = true;

    const nearest = new Float32Array(this.bytes.length).fill(Infinity);
    const cells: Probe[] = [];
    for (const mesh of meshes) {
      const positions = mesh.geometry.getAttribute('position');
      for (let vertex = 0; vertex < positions.count; vertex++) {
        const { x, y, z } = this.point.fromBufferAttribute(positions, vertex).sub(bounds.min).divideScalar(cellSize);
        for (let k = 0; k < 8; k++) {
          const ix = Math.floor(x) + (k & 1), iy = Math.floor(y) + ((k >> 1) & 1), iz = Math.floor(z) + (k >> 2);
          const cell = ix + nx * (iy + ny * iz);
          const distance = (x - ix) ** 2 + (y - iy) ** 2 + (z - iz) ** 2;
          if (distance >= nearest[cell]) continue;
          nearest[cell] = distance;
          const probe = cells[cell] ??= { mesh, vertex, cell, moisture: 0 };
          probe.mesh = mesh;
          probe.vertex = vertex;
        }
      }
      this.bind(mesh.material as MeshPhysicalMaterial);
    }
    // The fitted fabric samples the skin volume. Don't add duplicate
    // probes or spawn a second layer of runoff on a hidden outfit.
    if (cover) this.bind(cover.material as MeshPhysicalMaterial);
    this.probes = cells.filter(Boolean);
  }

  bindRunoff(hair = false) {
    for (const probe of this.probes) probe.part = hair ? 'hair' : runoffPart(probe.mesh, probe.vertex);
  }

  private bind(material: MeshPhysicalMaterial) {
    const before = material.onBeforeCompile;
    const key = material.customProgramCacheKey;
    this.restore.push(() => {
      material.onBeforeCompile = before;
      material.customProgramCacheKey = key;
      // Three can reuse a previously compiled program without calling the
      // hook again. Release its bindings before this avatar gets a new map.
      material.dispose();
      material.needsUpdate = true;
    });
    // The default cache key is the source of the hook we are wrapping.
    const original = key === Material.prototype.customProgramCacheKey ? before.toString() : undefined;
    material.customProgramCacheKey = () => 'ocean-' + (original ?? key.call(material));
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      shader.uniforms.contactMap = { value: this.map };
      shader.uniforms.contactOrigin = { value: this.origin };
      shader.uniforms.contactScale = { value: this.scale };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
        uniform highp sampler3D contactMap;
        uniform vec3 contactOrigin, contactScale;
        varying float vMoisture;`).replace('#include <begin_vertex>', `#include <begin_vertex>
        vMoisture = texture(contactMap, (position - contactOrigin) * contactScale).r;`);
      shader.fragmentShader = '#define OCEAN_CONTACT\nvarying float vMoisture;\n' + shader.fragmentShader;
    };
    material.needsUpdate = true;
  }

  dispose() {
    this.map.dispose();
    for (const restore of this.restore) restore();
  }

  sample(level: OceanLevel, dt: number, spray?: SprayExposure, runoff?: Runoff) {
    const drying = Math.exp(-dt / this.dryingSeconds);
    let changed = false, moisture = 0, immersed = 0;
    for (const probe of this.probes) {
      const { mesh, vertex, cell } = probe;
      const p = mesh.getVertexPosition(vertex, this.point).applyMatrix4(mesh.matrixWorld);
      const depth = level(p.x, p.z) - p.y;
      // A soft centimetre at contact avoids flashing at grazing incidence.
      const contact = MathUtils.smoothstep(depth, -0.012, 0.003);
      // Droplets fill the remaining dry fraction. Only the waterline can
      // submerge a lock and make it float, even in a dense burst of spray.
      const retained = Math.max(contact, probe.moisture * drying);
      probe.moisture = spray && retained < 1 ? retained + (1 - retained) * spray.at(p) : retained;
      const part = probe.part;
      if (runoff && part) {
        if (part === 'left' || part === 'right') {
          runoff.soaking[part] = Math.max(runoff.soaking[part], contact);
        } else if (depth < -0.012 && probe.moisture > 0.49) {
          // Free water drains much faster than the remaining dark, damp material.
          runoff.body[part].offer(p, probe.moisture ** 6);
        }
      }
      moisture += probe.moisture;
      immersed += contact;
      const next = Math.round(probe.moisture * 255);
      if (this.bytes[cell] !== next) {
        this.bytes[cell] = next;
        changed = true;
      }
    }
    if (changed) this.map.needsUpdate = true;
    this.moisture = moisture / this.probes.length;
    this.immersed = immersed / this.probes.length;
  }

  clear() {
    this.moisture = this.immersed = 0;
    for (const p of this.probes) p.moisture = 0;
    this.bytes.fill(0);
    this.map.needsUpdate = true;
  }
}

/** Per-instance history. Allocate only for the player in a live scene. */
export class SurferWetness {
  readonly runoff = new Runoff();
  readonly body: WetLayer;
  readonly hair?: WetLayer;
  /** The rebuilt surfers' loose clothes hang too far from the skin to read its water. */
  private readonly clothes?: WetLayer;
  private last?: number;
  private readonly spray: SprayExposure;
  constructor(bodies: SkinnedMesh[], cuts: SkinnedMesh[], cover?: SkinnedMesh, clothes: SkinnedMesh[] = []) {
    this.spray = new SprayExposure(bodies[0].skeleton.bones.find(b => b.name === BONES.hips)!);
    this.body = new WetLayer(bodies, 0.042, 24, cover);
    this.body.bindRunoff();
    if (cuts.length) {
      this.hair = new WetLayer(cuts, 0.032, 42);
      this.hair.bindRunoff(true);
    }
    if (clothes.length) this.clothes = new WetLayer(clothes, 0.05, 60);
  }

  update(time: number, level: OceanLevel, refreshPose: () => void, sources?: readonly SprayPoints[], board?: Group) {
    if (this.last !== undefined && time < this.last) this.clear();
    const dt = time - (this.last ?? time);
    if (this.last !== undefined && dt < UPDATE_PERIOD - 1e-6) return;
    this.last = time;
    refreshPose();
    const spray = sources && dt > 0 && this.spray.read(sources, level, dt) ? this.spray : undefined;
    this.runoff.begin(time);
    this.body.sample(level, dt, spray, this.runoff);
    this.hair?.sample(level, dt, spray, this.runoff);
    this.clothes?.sample(level, dt, spray);
    this.runoff.finish(dt, board, level, spray);
  }

  clear() {
    this.last = undefined;
    this.runoff.clear();
    this.body.clear();
    this.hair?.clear();
    this.clothes?.clear();
  }

  dispose() {
    this.body.dispose();
    this.hair?.dispose();
    this.clothes?.dispose();
  }
}
