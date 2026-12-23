// A head's baked shape as a plain shaded solid, without the game: from the side and from the front at an angle.
//   node look.mjs <out.png> <asset, no extension> [frames=0,22,45,67] [with=<another asset> share=0.5] [views=side,front]
// `with`: the two laid over each other at the anchor and mixed point by point, in metres. The still water and the wave's own
// face are drawn blue; where the shape dips under them it is not seen, as in the game.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { read, metres } from './pits.mjs';
const [out, first, ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.map((a) => a.split('=')));
const A = read(first), B = opt.with ? read(opt.with) : null, share = Number(opt.share ?? 0.5), { info } = A, { columns: U, around: V, frames: T, wide } = info;
const frames = (opt.frames ?? [0, 1, 2, 3].map((q) => Math.round((q * T) / 4)).join(',')).split(',').map(Number), views = (opt.views ?? 'side,front').split(',');
const W = 640, H = 340, S = 2, GAP = 6, reach = B ? Math.max(info.reach, B.info.reach) : info.reach, tall = Number(opt.tall ?? Math.max(1, info.rise * 1.7));
const eyes = { side: { eye: [-9.5, 0.9 * tall + 0.3, 0.55 * reach], to: [0, 0.42 * tall, 0.42 * reach], lens: 2.1 }, front: { eye: [-4.6, 1.15 * tall + 0.5, reach + 5.2], to: [0.4, 0.3 * tall, 0.35 * reach], lens: 1.75 } };
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const sun = unit([-0.55, 0.75, 0.5]), sheet = new Uint8Array((W + GAP) * views.length * (H + GAP) * frames.length * 3).fill(255), across = (W + GAP) * views.length;
const face = (z) => { const xi = z / info.reach; return (xi < 0 ? 1 : xi > 1 ? 0 : 1 - xi * xi) * info.rise; };
frames.forEach((t, row) => views.forEach((view, col) => {
  const { eye, to, lens } = eyes[view], f = unit(sub(to, eye)), r = unit(cross(f, [0, 1, 0])), up = cross(r, f), w = W * S, h = H * S, pic = new Float32Array(w * h * 3), deep = new Float32Array(w * h).fill(1e9);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) pic.set([0.75 - 0.15 * (1 - y / h), 0.83 - 0.1 * (1 - y / h), 0.9], (y * w + x) * 3);
  const put = (p) => { const d = sub(p, eye), z = dot(d, f); return [w / 2 + (dot(d, r) / z) * lens * h / 2, h / 2 - (dot(d, up) / z) * lens * h / 2, z]; };
  const triangle = (p, c) => {
    const q = p.map(put); if (q.some((v) => v[2] < 0.3)) return; const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (Math.abs(area) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[0])))), x1 = Math.min(w - 1, Math.ceil(Math.max(...q.map((v) => v[0])))), y0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[1])))), y1 = Math.min(h - 1, Math.ceil(Math.max(...q.map((v) => v[1]))));
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const a = ((q[1][0] - x) * (q[2][1] - y) - (q[1][1] - y) * (q[2][0] - x)) / area, b = ((q[2][0] - x) * (q[0][1] - y) - (q[2][1] - y) * (q[0][0] - x)) / area, g = 1 - a - b; if (a < 0 || b < 0 || g < 0) continue;
      const z = 1 / (a / q[0][2] + b / q[1][2] + g / q[2][2]), i = y * w + x; if (z >= deep[i]) continue; deep[i] = z; for (let k = 0; k < 3; k += 1) pic[i * 3 + k] = a * c[0][k] + b * c[1][k] + g * c[2][k];
    }
  };
  const N = 60; for (let i = 0; i < N; i += 1) { const z0 = -1.5 * reach + (i / N) * 5 * reach, z1 = z0 + (5 * reach) / N, y0 = face(z0), y1 = face(z1), n = unit([0, z1 - z0, y0 - y1]), l = 0.55 + 0.45 * Math.max(0, dot(n, sun)), c = [0.13 * l, 0.42 * l, 0.55 * l]; for (let x = -3; x < 3; x += 1) { const p = [[x * wide / 2, y0, z0], [(x + 1) * wide / 2, y0, z0], [x * wide / 2, y1, z1], [(x + 1) * wide / 2, y1, z1]]; triangle([p[0], p[1], p[2]], [c, c, c]); triangle([p[1], p[3], p[2]], [c, c, c]); } }
  const grid = []; for (let u = 0; u <= U; u += 1) for (let v = 0; v < V; v += 1) {
    const mix = (asset) => { const k = asset === B ? Math.min(B.info.frames - 1, t % B.info.frames) : t, m = metres(asset.info, asset.at(k, u % U, v)), l = asset.light.subarray((k * asset.row + v * U + (u % U)) * 4); return [...m, l[3] / 255]; };
    const a = mix(A), p = B ? mix(B).map((q, i) => a[i] * (1 - share) + q * share) : a; grid.push([(u / U) * wide, p[1], p[0], p[2]]);
  }
  const normal = (u, v) => { const g = (a, b) => grid[(((a % U) + U) % U) * V + Math.min(V - 1, Math.max(0, b))]; const l = g(u - 1, v), q = g(u + 1, v), a = g(u, v - 1), b = g(u, v + 1); return unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [(2 * wide) / U, q[1] - l[1], q[2] - l[2]])); };
  const tint = grid.map((p, i) => { const n = normal(Math.floor(i / V), i % V), l = (0.5 + 0.5 * Math.max(0, dot(n, sun)) + 0.12 * n[1]) * (0.35 + 0.65 * Math.min(1, p[3] * 1.25)); return [0.97 * l, 0.98 * l, l]; });
  for (let copy = -1; copy < 1; copy += 1) for (let u = 0; u < U; u += 1) for (let v = 0; v + 1 < V; v += 1) { const i = [u * V + v, (u + 1) * V + v, u * V + v + 1, (u + 1) * V + v + 1], p = i.map((q) => [grid[q][0] + copy * wide, grid[q][1], grid[q][2]]), c = i.map((q) => tint[q]); triangle([p[0], p[1], p[2]], [c[0], c[1], c[2]]); triangle([p[1], p[3], p[2]], [c[1], c[3], c[2]]); }
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) for (let k = 0; k < 3; k += 1) { let s = 0; for (let a = 0; a < S; a += 1) for (let b = 0; b < S; b += 1) s += pic[((y * S + a) * w + x * S + b) * 3 + k]; sheet[((row * (H + GAP) + y) * across + col * (W + GAP) + x) * 3 + k] = Math.min(255, 255 * (s / S / S) ** 0.8); }
}));
const crcs = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]); let c = 0xffffffff; for (const v of b) c = crcs[(c ^ v) & 255] ^ (c >>> 8); const o = Buffer.alloc(b.length + 8); o.writeUInt32BE(data.length, 0); b.copy(o, 4); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4); return o; };
const high = sheet.length / 3 / across, head = Buffer.alloc(13); head.writeUInt32BE(across, 0); head.writeUInt32BE(high, 4); head[8] = 8; head[9] = 2;
const lines = Buffer.alloc((across * 3 + 1) * high); for (let y = 0; y < high; y += 1) Buffer.from(sheet.buffer, y * across * 3, across * 3).copy(lines, y * (across * 3 + 1) + 1);
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(lines)), chunk('IEND', Buffer.alloc(0))]));
