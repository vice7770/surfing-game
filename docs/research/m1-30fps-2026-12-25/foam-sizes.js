// For moments.mjs --script=... --rounds=0: the live foam's pieces in one held picture. How many places hold one, how many are drawn (the list of `foamStand.ts`), how large they are in
// the picture, and about how many of them one can see at all. The last is a sum in plain numbers: every piece a round disc that covers as much as its sheet does (0.27 of its square),
// nearer ones in front; so it is an estimate, and the sea and the surfer in front of the foam are not in it.
const gl = R.getContext(), pieces = D.mode.liveFoam?.pieces; if (!pieces?.pile.stand) return { none: true };
D.renderView(H.camera);
const read = (texture, w, h) => {
  const own = R.properties.get(texture).__webglTexture, was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), f = gl.createFramebuffer(), out = new Float32Array(4 * w * h);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, own, 0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, out);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); gl.deleteFramebuffer(f); return out;
};
const place = pieces.inputs.foamPlace.value, { width: W, height: HT } = place.image, stand = pieces.pile.stand.targets.stand;
const at = read(place, W, HT), move = read(pieces.inputs.foamMove.value, W, HT), foam = read(stand.textures[0], W, HT), runs = read(stand.textures[1], W, HT);
const camera = H.camera; camera.updateMatrixWorld(); const V = camera.matrixWorldInverse.elements, P = camera.projectionMatrix.elements, wide = gl.drawingBufferWidth, high = gl.drawingBufferHeight;
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
let living = 0; for (let k = 0; k < W * HT; k += 1) if (at[4 * k + 3] >= 0) living += 1;
const list = [];
for (let n = 0; n < W * HT; n += 1) {
  const slot = Math.round(runs[4 * n + 3]) - 1; if (slot < 0) break;
  const x = at[4 * slot], y = at[4 * slot + 1], z = at[4 * slot + 2], age = at[4 * slot + 3], w = move[4 * slot + 3], kind = Math.floor(w), metres = (w - kind) * 0.5;
  const ex = V[0] * x + V[4] * y + V[8] * z + V[12], ey = V[1] * x + V[5] * y + V[9] * z + V[13], away = -(V[2] * x + V[6] * y + V[10] * z + V[14]);
  const thick = foam[4 * n + 1], alone = 1 - step(0.03, 0.16, foam[4 * n + 2]);
  let radius = metres * (kind < 2.5 ? 2.4 : 1) * mix(0.25, 1, step(0, 0.12, age));
  radius = Math.min(radius, mix(0.8 * thick + 0.014, 0.02, alone), 0.065 * away);
  list.push({ px: radius * P[5] / away * 0.5 * high, away, over: y - foam[4 * n + 3], deep: foam[4 * n], sx: (P[0] * ex / away * 0.5 + 0.5) * wide, sy: (P[5] * ey / away * 0.5 + 0.5) * high, n });
}
// who is seen: nearest first in a buffer of points
const depth = new Float32Array(wide * high).fill(Infinity), whose = new Int32Array(wide * high).fill(-1);
list.forEach((p, i) => {
  const r = Math.max(0.3, 0.586 * p.px), x0 = Math.max(0, Math.ceil(p.sx - r - 0.5)), x1 = Math.min(wide - 1, Math.floor(p.sx + r - 0.5)), y0 = Math.max(0, Math.ceil(p.sy - r - 0.5)), y1 = Math.min(high - 1, Math.floor(p.sy + r - 0.5));
  for (let yy = y0; yy <= y1; yy += 1) for (let xx = x0; xx <= x1; xx += 1) if ((xx + 0.5 - p.sx) ** 2 + (yy + 0.5 - p.sy) ** 2 <= r * r) { const k = yy * wide + xx; if (p.away < depth[k]) { depth[k] = p.away; whose[k] = i; } }
});
const points = new Map(); let covered = 0; for (const i of whose) if (i >= 0) { points.set(i, (points.get(i) ?? 0) + 1); covered += 1; }
const share = (v) => `${(100 * v / Math.max(1, list.length)).toFixed(0)} %`, bands = [0.5, 1, 1.5, 2, 3, 5, 10, Infinity], out = {};
out.pieces = `${living} of ${W * HT} places hold one, ${list.length} drawn, ${points.size} seen (${share(points.size)}), on ${covered} of ${wide * high} points`;
let from = 0; for (const to of bands) { const own = list.map((p, i) => [p, i]).filter(([p]) => p.px >= from && p.px < to); out[`radius ${from} to ${to} points`] = `${own.length} (${share(own.length)}), seen ${own.filter(([, i]) => points.has(i)).length}`; from = to; }
const far = [0, 10, 20, 40, 80, 160, 1e9]; for (let k = 0; k + 1 < far.length; k += 1) { const own = list.map((p, i) => [p, i]).filter(([p]) => p.away >= far[k] && p.away < far[k + 1]); if (own.length) out[`${far[k]} to ${far[k + 1]} m away`] = `${own.length} (${share(own.length)}), seen ${own.filter(([, i]) => points.has(i)).length}, middle radius ${own.map(([p]) => p.px).sort((a, b) => a - b)[own.length >> 1].toFixed(2)} points`; }
const under = list.map((p, i) => [p, i]).filter(([p]) => p.over < 0.5 * p.deep), sunk = list.map((p, i) => [p, i]).filter(([p]) => p.over < -0.05);
out['in the lower half of the foam'] = `${under.length} (${share(under.length)}), seen ${under.filter(([, i]) => points.has(i)).length}`; out['more than 5 cm under the water'] = `${sunk.length} (${share(sunk.length)}), seen ${sunk.filter(([, i]) => points.has(i)).length}`;
return out;
