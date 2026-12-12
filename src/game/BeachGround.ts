import type { SurfZoneHost } from './SurfZoneHost';
import { createSpot } from '../wave/Bathymetry';

// SpotSeabed draws the Canyon's dry slope for 30 m past the water grid.
// Reserve the last 11 m for the dunes, starting 8 m behind the bar.
export const BAR_SETBACK = 11;
export const DUNE_OFFSET = 8;
const canyon = createSpot('canyon', 0);

/** Walk on the live foreshore and the dry extension of the same seabed. */
export function beachGround(host: Pick<SurfZoneHost, 'init' | 'bedAt' | 'heightAt'>, tide: number) {
  const { grid, focus } = host.init;
  const edgeMargin = 2;
  const xMin = grid.xMin + edgeMargin;
  const xMax = grid.xMin + (grid.nx - 1) * grid.spacing - edgeMargin;
  const waterEnd = grid.zMin + (grid.nz - 1) * grid.spacing;
  const zMax = waterEnd + BAR_SETBACK + DUNE_OFFSET;
  const x = Math.max(xMin, Math.min(xMax, focus.x));
  // The last solver row samples the final cell centre. Use the actual drawn
  // slope from the previous node on so feet, posts and prints don't sink.
  const heightAt = (x: number, z: number) => z >= waterEnd - grid.spacing ? -canyon.depthAt(x, z) : host.bedAt(x, z);
  // Follow the moving swash, allowing a thin wash over the sand at the feet.
  const canWalk = (x: number, z: number, from?: { x: number; z: number }) => {
    if (x < xMin || x > xMax || z < grid.zMin || z > zMax) return false;
    if (z > waterEnd) return true;
    const ground = heightAt(x, z);
    if (ground < tide) return false;
    if (host.heightAt(x, z) - ground <= 0.1) return true;
    // A passing wave can cover the walker in place. Keep the route back up the beach open.
    if (!from) return false;
    const previousGround = heightAt(from.x, from.z);
    return ground > previousGround && host.heightAt(from.x, from.z) - previousGround > 0.1;
  };

  // Start close enough to see the wet band, with dry sand and room behind the rider.
  const start = waterEnd - edgeMargin;
  let z = canWalk(x, start) ? start : waterEnd + 0.5;
  const spawnHeight = tide + 0.32;
  for (let candidate = start - 0.5; candidate >= grid.zMin; candidate -= 0.5) {
    if (heightAt(x, candidate) < spawnHeight || !canWalk(x, candidate)) break;
    z = candidate;
  }
  return { spawn: { x, z }, waterEnd, heightAt, canWalk };
}
