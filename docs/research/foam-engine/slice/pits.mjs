// Pits in a head's shape: round hollows about as high as they are long and more than 0.2 m deep, not the one under its leading
// edge. They show as dark ovals in the game. Read from the asset itself, in metres at its own size.
//   node pits.mjs <asset, no extension> ...
// In every frame and column the outline's outer hull is drawn from the wake to the toe; how far each point lies inside it is its
// depth. Points deeper than 0.1 m that touch each other are one hollow; its height and length are its mouth's, along the hull
// and along the crest.
import { readFileSync } from 'node:fs';
const half = (h) => { const e = (h >> 10) & 31, m = h & 1023, s = h & 32768 ? -1 : 1; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024)); };
export function read(path) {
  const info = JSON.parse(readFileSync(`${path}.json`, 'utf8')), data = readFileSync(`${path}.bin`), row = info.columns * info.around;
  const raw = new Uint16Array(data.buffer, data.byteOffset, row * info.frames * 4), light = new Uint8Array(data.buffer, data.byteOffset + row * info.frames * 8, row * info.frames * 4);
  return { info, row, light, at: (t, u, v) => { const q = (t * row + v * info.columns + u) * 4; return [half(raw[q]), half(raw[q + 1]), half(raw[q + 2]), half(raw[q + 3])]; } };
}
/** A point's place ahead of the crest and over the still water ahead, m: the face put back that the game's own water gives. */
export const metres = (info, p) => { const xi = p[1], face = xi < 0 ? 1 : xi > 1 ? 0 : 1 - xi * xi; return [xi * info.reach, (p[2] + face) * info.rise]; };
export function pits(asset) {
  const { info } = asset, { columns: U, around: V, frames: T } = info, across = info.wide / U;
  let count = 0, events = 0, deepest = 0, tucked = 0, slots = 0, open = [];
  for (let t = 0; t < T; t += 1) {
    const deep = new Float32Array(U * V), mouth = new Int16Array(U * V).fill(-1), lips = [];
    for (let u = 0; u < U; u += 1) {
      const p = []; for (let v = 0; v < V - 3; v += 1) p.push(metres(info, asset.at(t, u, v)));
      // The hull, walking from back to front over the top.
      const hull = []; for (let v = 0; v < p.length; v += 1) { while (hull.length > 1) { const a = p[hull.at(-2)], b = p[hull.at(-1)], c = p[v]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0) hull.pop(); else break; } hull.push(v); }
      let tip = 0; for (let v = 0; v < p.length; v += 1) if (p[v][0] > p[tip][0]) tip = v;
      for (let h = 0; h + 1 < hull.length; h += 1) {
        const a = p[hull[h]], b = p[hull[h + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; let any = false;
        for (let v = hull[h] + 1; v < hull[h + 1]; v += 1) { const d = Math.abs((b[0] - a[0]) * (p[v][1] - a[1]) - (b[1] - a[1]) * (p[v][0] - a[0])) / long; if (d > 0.1) { deep[u * V + v] = d; any = true; mouth[u * V + v] = lips.length; } }
        if (any) lips.push({ long, under: hull[h] >= tip - 2 });
      }
    }
    const seen = new Uint8Array(U * V), now = [];
    for (let s = 0; s < U * V; s += 1) {
      if (!deep[s] || seen[s]) continue;
      const stack = [s], part = []; seen[s] = 1;
      while (stack.length) { const c = stack.pop(), u = Math.floor(c / V), v = c % V; part.push(c); for (const n of [((u + 1) % U) * V + v, ((u + U - 1) % U) * V + v, v ? c - 1 : c, v + 1 < V ? c + 1 : c]) if (deep[n] && !seen[n]) { seen[n] = 1; stack.push(n); } }
      const most = part.reduce((m, c) => Math.max(m, deep[c]), 0); if (most < 0.2) continue;
      const wide = new Set(part.map((c) => Math.floor(c / V))).size * across, mouths = part.map((c) => lips[mouth[c]]), high = mouths.reduce((m, l) => m + l.long, 0) / mouths.length, under = mouths.filter((l) => l.under).length > part.length / 2;
      if (under) { tucked += 1; continue; }
      if (wide / high > 2 || high / wide > 2) { slots += 1; continue; }
      count += 1; deepest = Math.max(deepest, most); now.push(new Set(part));
    }
    for (const p of now) if (!open.some((q) => [...p].some((c) => q.has(c)))) events += 1;
    open = now;
  }
  return { name: info.name, 'pits a frame, over 6 m of crest': +(count / T).toFixed(2), 'different ones': events, 'deepest m': +deepest.toFixed(2), 'long ones a frame': +(slots / T).toFixed(2), 'under the leading edge a frame': +(tucked / T).toFixed(2) };
}
if (process.argv[1]?.endsWith('pits.mjs')) for (const path of process.argv.slice(2)) console.log(JSON.stringify(pits(read(path))));
