import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Points, PointsMaterial } from 'three';
import { DRY_SAND_COLOR } from '../water/sandTexture';
import type { SoleInSand } from './SandBed';

const GRAVITY = 9.81;
/** The most in the air at once, by the picture's level. */
export const THROWN = { full: 420, some: 180, none: 0 } as const;
type Side = 'left' | 'right';

const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v;

/**
 * Sand the feet throw and drop (`?beachSand=deep`): grains and small clods that fly as thrown stones do and are gone where they fall. Three moments: the
 * foot comes down (a few go sideways), the toes push off (back and low, more the faster the walk) and the foot swings out (what lay on it falls off).
 * How much and how fast are choices, held under what the toes can give: they leave the sand at about the body's own speed or less.
 */
export class SandThrow {
  readonly mesh: Points<BufferGeometry, PointsMaterial>;
  private readonly most = THROWN.full;
  private readonly at = new Float32BufferAttribute(new Float32Array(THROWN.full * 3), 3).setUsage(DynamicDrawUsage);
  private readonly tint = new Float32BufferAttribute(new Float32Array(THROWN.full * 3), 3).setUsage(DynamicDrawUsage);
  private readonly size = new Float32BufferAttribute(new Float32Array(THROWN.full), 1).setUsage(DynamicDrawUsage);
  /** x, y, z, their speeds, size, light: eight numbers a grain; `live` of them are in the air, always the first ones. */
  private readonly grains = new Float32Array(THROWN.full * 8);
  private live = 0;
  private limit: number = THROWN.full;
  private seed = 1;
  private readonly sand = new Color(DRY_SAND_COLOR);
  private readonly foot: Record<Side, { down: boolean; x: number; z: number; y: number }> = {
    left: { down: false, x: NaN, z: NaN, y: 0 }, right: { down: false, x: NaN, z: NaN, y: 0 },
  };

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.at);
    geometry.setAttribute('color', this.tint);
    geometry.setAttribute('grain', this.size);
    const material = new PointsMaterial({ size: 1, vertexColors: true, transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      // A grain's true size on the picture (three leaves the lens out of its points' size), never under a dot; what is smaller is drawn thinner.
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float grain;\nvarying float vThin;')
        .replace('gl_PointSize = size;', 'gl_PointSize = grain * projectionMatrix[ 1 ][ 1 ];')
        .replace('#include <logdepthbuf_vertex>', '#include <logdepthbuf_vertex>\nvThin = min( 1.0, gl_PointSize * gl_PointSize / 2.56 );\ngl_PointSize = max( 1.6, gl_PointSize );');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vThin;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 grainAt = gl_PointCoord * 2.0 - 1.0;
// Round, and darker on its under side.
diffuseColor.rgb *= 1.0 - 0.35 * smoothstep( -0.2, 0.9, grainAt.y );
diffuseColor.a *= vThin * ( 1.0 - smoothstep( 0.65, 1.0, dot( grainAt, grainAt ) ) );`);
    };
    material.customProgramCacheKey = () => 'beach-sand-throw';
    this.mesh = new Points(geometry, material);
    this.mesh.name = 'beach-sand-throw';
    this.mesh.frustumCulled = false;
    this.clear();
  }

  setLimit(most: number): void {
    this.limit = Math.min(this.most, most);
    if (this.live > this.limit) this.live = this.limit;
  }

  clear(): void {
    this.live = 0;
    this.foot.left.down = this.foot.right.down = false;
    this.foot.left.x = this.foot.right.x = NaN;
    this.mesh.visible = false;
    this.mesh.geometry.setDrawRange(0, 0);
  }

  private random(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  /** One foot as it stands this picture; `ground` the untouched beach's height under it, `dt` the picture's time. */
  foots(sole: SoleInSand, ground: number, dt: number): void {
    const f = this.foot[sole.side];
    const fx = Math.sin(sole.heading), fz = Math.cos(sole.heading);
    // The toes' middle, and how high they are over the untouched beach.
    const x = sole.x + fx * sole.length * 0.85, z = sole.z + fz * sole.length * 0.85, y = ground - sole.toes;
    const dry = (1 - sole.damp) ** 2 * (1 - sole.soaked);
    const known = Number.isFinite(f.x) && dt > 0;
    const vx = known ? (x - f.x) / dt : 0, vy = known ? (y - f.y) / dt : 0, vz = known ? (z - f.z) / dt : 0;
    const share = this.limit / THROWN.full;
    if (dry > 0.02 && share > 0) {
      const pace = clamp(((sole.speed ?? 0) - 0.6) / 3.2);
      if (!f.down && !sole.leaving) {
        // The foot comes down.
        this.burst(Math.round((5 + 34 * pace) * dry * share), (i) => {
          const side = i % 2 ? 1 : -1, l = sole.length * (0.15 + 0.7 * this.random()), out = 0.045 + 0.012 * this.random();
          const v = (0.15 + 0.55 * this.random()) * (0.45 + 0.8 * pace), up = (0.25 + 0.7 * this.random() ** 2) * (0.5 + 0.8 * pace);
          this.add(sole.x + fx * l + fz * side * out, ground + 0.004, sole.z + fz * l - fx * side * out, fz * side * v + fx * 0.25 * pace, up, -fx * side * v + fz * 0.25 * pace);
        });
      } else if (f.down && sole.leaving) {
        // The toes push off: back and low, a fan some twenty degrees to either side.
        this.burst(Math.round((8 + 100 * pace) * dry * share), () => {
          const turn = (this.random() + this.random() - 1) * 0.6, c = Math.cos(turn), s = Math.sin(turn);
          const v = (0.25 + 1.25 * pace) * (0.35 + 0.85 * this.random()), up = (0.25 + 1.15 * pace) * (0.2 + 0.9 * this.random() ** 1.6);
          const a = (this.random() - 0.5) * 0.08, b = -0.03 + 0.05 * this.random();
          this.add(x + fz * a + fx * b, ground + 0.002, z - fx * a + fz * b, -(fx * c + fz * s) * v, up, -(fz * c - fx * s) * v);
        });
      } else if (sole.leaving && known) {
        // What lay on the foot falls off as it swings out: it starts with a part of the foot's own speed.
        const count = (90 + 330 * pace) * dry * share * dt;
        this.burst(Math.floor(count + this.random()), () => {
          const keep = 0.25 + 0.5 * this.random(), a = (this.random() - 0.5) * 0.08, b = -0.09 * this.random();
          this.add(x + fz * a + fx * b, y + 0.006, z - fx * a + fz * b, vx * keep + 0.12 * (this.random() - 0.5), Math.min(0.9, vy * keep), vz * keep + 0.12 * (this.random() - 0.5));
        });
      }
    }
    f.down = !sole.leaving;
    f.x = x; f.y = y; f.z = z;
  }

  private burst(count: number, one: (i: number) => void): void {
    for (let i = 0; i < count && this.live < this.limit; i += 1) one(i);
  }

  private add(x: number, y: number, z: number, vx: number, vy: number, vz: number): void {
    const g = this.grains, k = this.live * 8;
    // Mostly pinches of a few grains, 2 to 4 mm; one in eight a clod of up to 9 mm.
    const clod = this.random() < 0.125;
    g[k] = x; g[k + 1] = y; g[k + 2] = z; g[k + 3] = vx; g[k + 4] = vy; g[k + 5] = vz;
    g[k + 6] = clod ? 0.005 + 0.004 * this.random() : 0.002 + 0.002 * this.random();
    g[k + 7] = 0.72 + 0.38 * this.random();
    this.live += 1;
  }

  update(dt: number, heightAt: (x: number, z: number) => number): void {
    const g = this.grains;
    for (let n = 0; n < this.live;) {
      const k = n * 8;
      g[k] += g[k + 3] * dt;
      g[k + 1] += (g[k + 4] - 0.5 * GRAVITY * dt) * dt;
      g[k + 2] += g[k + 5] * dt;
      g[k + 4] -= GRAVITY * dt;
      if (g[k + 4] < 0 && g[k + 1] <= heightAt(g[k], g[k + 2])) {
        this.live -= 1;
        g.copyWithin(k, this.live * 8, this.live * 8 + 8);
        continue;
      }
      this.at.setXYZ(n, g[k], g[k + 1], g[k + 2]);
      this.tint.setXYZ(n, this.sand.r * g[k + 7], this.sand.g * g[k + 7], this.sand.b * g[k + 7]);
      this.size.setX(n, g[k + 6]);
      n += 1;
    }
    this.mesh.visible = this.live > 0;
    this.mesh.geometry.setDrawRange(0, this.live);
    if (this.live) this.at.needsUpdate = this.tint.needsUpdate = this.size.needsUpdate = true;
  }

  /** How many are in the air (for the tests). */
  get flying(): number {
    return this.live;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
