import { MathUtils, Vector4 } from 'three';
import type { BeachFootContact } from '../BeachWalker';

// Allow overlapping impacts. Five slots cover a run.
const CAPACITY = 5;
const LIFETIME = 1.15;

/** Local, visual disturbances shared by the transparent wash and the reflected
 * image below it. All distances are in world metres. No writes to the sea. */
export class BeachRipples {
  readonly uniforms = {
    beachStepCount: { value: 0 },
    // Centre xz, elapsed seconds, strength. Newest first.
    beachSteps: { value: Array.from({ length: CAPACITY }, () => new Vector4()) },
    // Forward xz, propagation speed (m/s), half the length of the initial wake.
    beachSoles: { value: Array.from({ length: CAPACITY }, () => new Vector4()) },
  };
  // Keep the take-off depth fixed for the ballistic drops as the wave drains.
  readonly impactDepth = new Float32Array(CAPACITY);
  private lastX = 0;
  private lastZ = 0;
  private speed = 0;
  private tracking = false;

  clear() {
    this.uniforms.beachStepCount.value = 0;
    this.speed = 0;
    this.tracking = false;
  }

  advance(dt: number, position: { x: number; z: number }) {
    if (!(dt > 0)) return;
    const dx = position.x - this.lastX, dz = position.z - this.lastZ;
    if (this.tracking) {
      // Smooth over the landing itself, including the last step when braking.
      const speed = Math.hypot(dx, dz) / dt;
      this.speed += (Math.min(speed, 4) - this.speed) * (1 - Math.exp(-dt / 0.12));
    }
    this.tracking = true;
    this.lastX = position.x;
    this.lastZ = position.z;
    const { beachSteps, beachStepCount } = this.uniforms;
    for (let i = 0; i < beachStepCount.value; i++) {
      beachSteps.value[i].z += dt;
      if (beachSteps.value[i].z >= LIFETIME) beachStepCount.value = i;
    }
  }

  stamp({ x, z, heading, length }: BeachFootContact, depth: number) {
    // Damp sand without standing water still takes a print, never a wave.
    if (!(depth > 0.001)) return;
    const { beachSteps, beachSoles, beachStepCount } = this.uniforms;
    const count = beachStepCount.value = Math.min(CAPACITY, beachStepCount.value + 1);
    for (let i = count - 1; i > 0; i--) {
      beachSteps.value[i].copy(beachSteps.value[i - 1]);
      beachSoles.value[i].copy(beachSoles.value[i - 1]);
      this.impactDepth[i] = this.impactDepth[i - 1];
    }
    this.impactDepth[0] = depth;
    const film = MathUtils.smoothstep(depth, 0.001, 0.008);
    const shallow = MathUtils.clamp(depth, 0.003, 0.10);
    const pace = 0.52 + 0.48 * this.speed / 3.6;
    beachSteps.value[0].set(x, z, 0, film * pace * (0.66 + 0.34 * Math.sqrt(shallow / 0.10)));
    beachSoles.value[0].set(Math.sin(heading), Math.cos(heading), Math.max(0.32, Math.sqrt(9.81 * shallow)), length * 0.30);
  }
}

// Start at the outline of the sole, then relax into a rippling arc. The
// slope bends light in both passes. The third channel is short-lived froth.
export const beachRipplePars = /* glsl */ `
uniform int beachStepCount;
uniform vec4 beachSteps[${CAPACITY}];
uniform vec4 beachSoles[${CAPACITY}];
vec3 beachWaveAt(vec2 p, float depth) {
  vec3 wave = vec3(0.0);
  if (beachStepCount == 0 || depth <= 0.0 || depth > 0.25) return wave;
  for (int i = 0; i < ${CAPACITY}; ++i) {
    if (i >= beachStepCount) break;
    vec4 hit = beachSteps[i];
    vec4 sole = beachSoles[i];
    vec2 d = p - hit.xy;
    float t = hit.z;
    float radius = 0.048 + sole.z * t;
    if (dot(d,d) > (radius + 0.22) * (radius + 0.22)) continue;
    float reach = sole.w * (1.0 - smoothstep(0.04, 0.85, t));
    float fore = dot(d, sole.xy);
    d -= sole.xy * (clamp(fore, -reach, reach) + 0.035 * t);
    float r = length(d);
    float edge = r - radius;
    if (edge < -0.21 || edge > 0.09) continue;
    // Small asymmetry keeps the waves from reading as perfect concentric rings.
    float broken = sin(33.0 * d.x + 17.0 * d.y) * sin(21.0 * d.y - 7.0 * t);
    edge += 0.014 * broken;
    float strength = hit.w * (1.0 - smoothstep(0.04, ${LIFETIME}, t)) / (1.0 + 0.82 * t);
    float front = exp(-680.0 * edge * edge);
    float back = exp(-310.0 * (edge + 0.088) * (edge + 0.088));
    float slope = (front + 0.42 * back) * sin(edge * 61.0);
    wave.xy += strength * slope * d / max(0.018, r);
    // Water piles up at the toes and parts along the sides. Leave gaps
    // behind the heel, with fragmentary foam on the outward-moving crest.
    float split = smoothstep(-0.74, 0.28, broken + 0.37 * sin(94.0 * d.y - 51.0 * d.x));
    float crest = (0.32 + 0.68 * split) * (0.58 + 0.42 * smoothstep(-0.12, 0.04, fore));
    wave.z += strength * front * crest * (1.0 - smoothstep(0.025, 0.39, t));
  }
  return wave * smoothstep(0.0, 0.005, depth) * (1.0 - smoothstep(0.13, 0.25, depth));
}
`;
