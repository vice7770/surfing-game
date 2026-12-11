import type { SurfZoneHost } from './SurfZoneHost';

/** Use the sea's own grid for foot height and keep the preview inside its surveyed beach. */
export function beachGround(host: Pick<SurfZoneHost, 'init' | 'bedAt' | 'heightAt'>, tide: number) {
  const { grid, focus } = host.init;
  const edgeMargin = 2;
  const xMin = grid.xMin + edgeMargin;
  const xMax = grid.xMin + (grid.nx - 1) * grid.spacing - edgeMargin;
  const zMax = grid.zMin + (grid.nz - 1) * grid.spacing - edgeMargin;
  const x = Math.max(xMin, Math.min(xMax, focus.x));
  const heightAt = (x: number, z: number) => host.bedAt(x, z);
  // Follow the moving swash, allowing a thin wash over the sand at the feet.
  const canWalk = (x: number, z: number, from?: { x: number; z: number }) => {
    if (x < xMin || x > xMax || z < grid.zMin || z > zMax) return false;
    const ground = heightAt(x, z);
    if (ground < tide) return false;
    if (host.heightAt(x, z) - ground <= 0.1) return true;
    // A passing wave can cover the walker in place. Keep the route back up the beach open.
    if (!from) return false;
    const previousGround = heightAt(from.x, from.z);
    return ground > previousGround && host.heightAt(from.x, from.z) - previousGround > 0.1;
  };

  // Start close enough to see the wet band, with dry sand and room behind the rider.
  let z = zMax;
  const spawnHeight = tide + 0.32;
  for (let candidate = zMax - 0.5; candidate >= grid.zMin; candidate -= 0.5) {
    if (heightAt(x, candidate) < spawnHeight || !canWalk(x, candidate)) break;
    z = candidate;
  }
  return { spawn: { x, z }, heightAt, canWalk };
}
