import type { Vector3 } from 'three';

/** A travelling gust shared by the rendered coast and surfer. World metres,
 * sea seconds, wind in m/s towards +Z (onshore). No gust in calm conditions. */
export function coastalWind(out: Vector3, speed: number, time: number, x: number, z: number) {
  const phase = time - 0.13 * Math.sign(speed) * z + 0.034 * x;
  const pulse = 0.92 + 0.19 * Math.sin(phase * 1.83) + 0.1 * Math.sin(phase * 4.07 + 0.11 * x);
  const cross = 0.18 * Math.sin(phase * 2.19 + 0.07 * x) + 0.07 * Math.sin(phase * 5.3);
  return out.set(speed * cross, 0, speed * pulse);
}
