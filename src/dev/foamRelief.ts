import { FOAM_RADIUS_UNIT } from '../scene/foamLive/foamState';
import { FOAM_PACKED } from '../scene/foamLive/foamFill';

/** The foam's depth over a patch of water, from the pieces themselves: how uneven it is, over its mean, by the size of the unevenness, and a picture of it. For the film page and the sheet. */
export function foamRelief(place: Float32Array, move: Float32Array, [x0, x1]: [number, number], [z0, z1]: [number, number], cell = 0.05): Record<string, string> {
  const wide = Math.round((x1 - x0) / cell), long = Math.round((z1 - z0) / cell);
  const map = new Float64Array(wide * long);
  for (let n = 0; n < place.length; n += 4) {
    if (place[n + 3] < 0) continue;
    const i = Math.floor((place[n] - x0) / cell), j = Math.floor((place[n + 2] - z0) / cell);
    if (i < 0 || i >= wide || j < 0 || j >= long) continue;
    map[j * wide + i] += ((4.18879 / FOAM_PACKED) * ((move[n + 3] % 1) * FOAM_RADIUS_UNIT) ** 3) / cell ** 2;
  }
  // The mean over a square, by sums from the corner.
  const over = (from: Float64Array, side: number): Float64Array => {
    const sums = new Float64Array((wide + 1) * (long + 1)), half = Math.max(0, Math.round(side / cell / 2)), out = new Float64Array(from.length);
    for (let j = 0; j < long; j += 1) for (let i = 0; i < wide; i += 1) sums[(j + 1) * (wide + 1) + i + 1] = from[j * wide + i] + sums[j * (wide + 1) + i + 1] + sums[(j + 1) * (wide + 1) + i] - sums[j * (wide + 1) + i];
    for (let j = 0; j < long; j += 1) for (let i = 0; i < wide; i += 1) {
      const a = Math.max(0, i - half), b = Math.min(wide, i + half + 1), c = Math.max(0, j - half), d = Math.min(long, j + half + 1);
      out[j * wide + i] = (sums[d * (wide + 1) + b] - sums[c * (wide + 1) + b] - sums[d * (wide + 1) + a] + sums[c * (wide + 1) + a]) / ((b - a) * (d - c));
    }
    return out;
  };
  const [fine, some, large] = [0.2, 0.7, 2.5].map((side) => over(map, side));
  let mean = 0, count = 0, lumps = 0, humps = 0, bare = 0;
  for (let n = 0; n < map.length; n += 1) if (some[n] > 0.12) { count += 1; mean += some[n]; lumps += (fine[n] - some[n]) ** 2; humps += (some[n] - large[n]) ** 2; if (fine[n] < 0.05) bare += 1; }
  mean /= Math.max(1, count);
  const page = document.createElement('canvas');
  [page.width, page.height] = [wide, long];
  const pen = page.getContext('2d')!, dots = pen.createImageData(wide, long);
  for (let n = 0; n < map.length; n += 1) { const v = Math.min(255, 255 * Math.min(1, fine[n] / 1)); dots.data.set([v, v, v, 255], 4 * n); }
  pen.putImageData(dots, 0, 0);
  return { depth: mean.toFixed(3), lumps: (Math.sqrt(lumps / Math.max(1, count)) / mean).toFixed(2), humps: (Math.sqrt(humps / Math.max(1, count)) / mean).toFixed(2), bare: (bare / Math.max(1, count)).toFixed(3), covers: (count * cell ** 2 / (x1 - x0)).toFixed(2), picture: page.toDataURL('image/png') };
}
