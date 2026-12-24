/** What `picture.mjs` and `pictureHands.mjs` share: a sheet to draw on, one wave from above, and the same wave as it sees its surfers. */
import { readFileSync } from 'node:fs';
import { faceAngle } from './faceAngle.mjs';

export const INK = '#0b0b0b', SOFT = '#52514e', FAINT = '#c9c8c2', PAPER = '#fcfcfb', HUES = ['#257de0', '#f47230', '#00b894'], GREY = (deg) => (deg < 45 ? '#d9dadb' : deg < 55 ? '#b9bcc0' : deg < 65 ? '#8f949a' : '#5f656d');
const n1 = (v) => v.toFixed(1);
export function sheet() {
  const parts = [], add = (s) => parts.push(s);
  const text = (x, y, s, o = {}) => add(`<text x="${n1(x)}" y="${n1(y)}" font-size="${o.size ?? 15}" fill="${o.fill ?? INK}" text-anchor="${o.anchor ?? 'start'}" font-weight="${o.weight ?? 400}">${s}</text>`);
  const line = (pts, o = {}) => add(`<polyline points="${pts.map((p) => p.map(n1).join(',')).join(' ')}" fill="none" stroke="${o.stroke ?? INK}" stroke-width="${o.width ?? 2}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
  /** A board from above, 1.9 m long, its nose pointing `nose` degrees off the beach toward the way the wave breaks (here to the left). */
  const board = (x, y, nose, scale, fill) => { const L = 0.95 * scale, B = 0.27 * scale; add(`<path d="M0,${n1(L)} C${n1(B)},${n1(0.45 * L)} ${n1(B)},${n1(-0.6 * L)} ${n1(0.5 * B)},${n1(-L)} L${n1(-0.5 * B)},${n1(-L)} C${n1(-B)},${n1(-0.6 * L)} ${n1(-B)},${n1(0.45 * L)} 0,${n1(L)} Z" fill="${fill}" stroke="${PAPER}" stroke-width="1.5" transform="translate(${n1(x)},${n1(y)}) rotate(${n1(nose)})"/>`); };
  const ring = (x, y, hue) => add(`<circle cx="${n1(x)}" cy="${n1(y)}" r="17" fill="none" stroke="${hue}" stroke-width="2.5"/>`);
  const cross = (x, y, hue) => add(`<path d="M${n1(x - 7)},${n1(y - 7)} L${n1(x + 7)},${n1(y + 7)} M${n1(x + 7)},${n1(y - 7)} L${n1(x - 7)},${n1(y + 7)}" stroke="${PAPER}" stroke-width="7" stroke-linecap="round"/><path d="M${n1(x - 7)},${n1(y - 7)} L${n1(x + 7)},${n1(y + 7)} M${n1(x + 7)},${n1(y - 7)} L${n1(x - 7)},${n1(y + 7)}" stroke="${hue}" stroke-width="3.5" stroke-linecap="round"/>`);
  const svg = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif"><rect width="${W}" height="${H}" fill="${PAPER}"/>${parts.join('\n')}</svg>\n`;
  return { parts, add, text, line, board, ring, cross, svg };
}
export function readFound(file) { const F = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l)); return { found: F.filter((o) => o.kind === 'p').map((o) => o.p), C: Object.fromEntries(F[0].cols.map((c, i) => [c, i])) }; }

/**
 * True to scale, the beach at the bottom, the wave breaks to the left: `mine` ride it, `walls` are the run's `W` rows. The wall is drawn at `moments` (s after the middle stand) wherever its share is over a half, darker where it is steeper.
 * `at`: the left upper corner of the frame; `scale`: px a metre; `x`, `z`: what is shown, m. Returns the frame's right side and floor.
 */
export function fromAbove(S, { at: [ox, oy], scale, x: [x0, x1], z: [z0, z1], top = 26, moments }, mine, walls, I) {
  const { add, text, line, board, ring, cross } = S, t0 = mine.reduce((a, q) => a + q.standAt, 0) / mine.length, X = (x) => ox + (x - x0) * scale, Z = (z) => oy + top + (z - z0) * scale, end = X(x1), floor = Z(z1);
  const crestThen = (t) => { const q = mine.find((o) => o.standAt + o.live.at(-1)[I.tS] >= t) ?? mine[0], o = q.live.reduce((b, r) => (Math.abs(q.standAt + r[I.tS] - t) < Math.abs(q.standAt + b[I.tS] - t) ? r : b)); return o[I.z] - o[I.ahead] + (t - q.standAt - o[I.tS]) * o[I.crestSpeed]; };
  // The wall of this wave at a moment, straight between two `W` rows: at 0, 4, 8, 12 m ahead of the white.
  const wallThen = (t) => { const i = walls.findIndex((r) => r.t > t), a = walls[i - 1], b = walls[i], s = (t - a.t) / (b.t - a.t), near = (r) => r.walls.reduce((m, w) => (Math.abs(w.at[0][2] - crestThen(r.t)) < Math.abs(m.at[0][2] - crestThen(r.t)) ? w : m)), wa = near(a), wb = near(b); return { front: wa.front + (wb.front - wa.front) * s, at: wa.at.map((p, k) => p.map((v, j) => v + (wb.at[k][j] - v) * s)) }; };
  text(end - 8, oy + 18, 'open sea', { size: 13, fill: SOFT, anchor: 'end' }); text(end - 8, floor - 10, 'toward the beach', { size: 13, fill: SOFT, anchor: 'end' });
  add(`<rect x="${ox}" y="${oy}" width="${n1(end - ox)}" height="${n1(floor - oy)}" fill="none" stroke="${FAINT}" stroke-width="1"/>`);
  for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) { line([[X(x), floor], [X(x), floor + 6]], { stroke: FAINT, width: 1 }); text(X(x), floor + 23, String(x), { size: 13, fill: SOFT, anchor: 'middle' }); }
  text((ox + end) / 2, floor + 44, 'x along the reef, m; the wave breaks to the left', { size: 13, fill: SOFT, anchor: 'middle' });
  for (const s of moments) {
    const w = wallThen(t0 + s), xs = [0, 4, 8, 12].map((d) => w.front - d);
    // In pieces of a metre, so that the fill follows the share.
    for (let d = 0; d < 12; d += 1) { const at = (e) => { const k = Math.min(2, Math.floor(e / 4)), u = (e - 4 * k) / 4; return w.at[k].map((v, j) => v + (w.at[k + 1][j] - v) * u); }, a = at(d), b = at(d + 1), m = at(d + 0.5); if (m[0] <= 0.5) continue; add(`<polygon points="${[[X(w.front - d), Z(a[2])], [X(w.front - d - 1), Z(b[2])], [X(w.front - d - 1), Z(b[3])], [X(w.front - d), Z(a[3])]].map((p) => p.map(n1).join(',')).join(' ')}" fill="${GREY(faceAngle(m[0], m[1], m[3] - m[2]))}" stroke="${GREY(faceAngle(m[0], m[1], m[3] - m[2]))}" stroke-width="0.6"/>`); }
    // The white behind its front: a pale band with a rim; the crest ahead of it.
    const back = Math.min(x1 - 0.5, w.front + 26), zc = w.at[0][2]; add(`<rect x="${n1(X(w.front))}" y="${n1(Z(zc) - 7)}" width="${n1(X(back) - X(w.front))}" height="14" rx="7" fill="#ffffff" stroke="${FAINT}" stroke-width="1.5"/>`);
    // The crest's line stops at the frame; where its moment has no room beside it there, it stands above the line.
    let crest = xs.map((x, k) => [X(x), Z(w.at[k][2])]); const past = crest.findIndex((p) => p[0] < ox + 2); if (past > 0) { const [a, b] = [crest[past - 1], crest[past]], u = (a[0] - ox - 2) / (a[0] - b[0]); crest = [...crest.slice(0, past), [ox + 2, a[1] + (b[1] - a[1]) * u]]; }
    const words = s === moments[0] ? `${n1(s)} s after the stand` : `${n1(s)} s`, [lx, ly] = crest.at(-1), room = lx - 8 - words.length * 7 > ox; line(crest, { stroke: SOFT, width: 1.5 }); if (room) text(lx - 8, ly + 5, words, { size: 14, fill: SOFT, anchor: 'end' }); else text(lx + 6, ly - 8, words, { size: 14, fill: SOFT });
  }
  mine.forEach((q, k) => {
    const at = (s) => q.live.reduce((b, r) => (Math.abs(q.standAt + r[I.tS] - t0 - s) < Math.abs(q.standAt + b[I.tS] - t0 - s) ? r : b)), P = (o) => [X(o[I.x]), Z(o[I.z])];
    line(q.live.map(P), { stroke: HUES[k], width: 3 });
    for (const s of [0, 0.8, ...moments]) if (t0 + s <= q.standAt + q.end) { const o = at(s); board(...P(o), o[I.nose], scale, HUES[k]); }
    const c = q.live.find((o) => q.came && o[I.tS] >= q.cameAt - 1e-6), e = q.live.at(-1); if (c) ring(...P(c), HUES[k]); if (Number.isFinite(q.end)) cross(...P(e), HUES[k]);
    text(X(q.live[0][I.x]), Z(q.live[0][I.z]) - 26, `x ${q.startX}`, { size: 15, weight: 600, anchor: 'middle' });
  });
  return { end, floor, t0 };
}

/**
 * Sideways metres ahead of the white (ahead to the left), downward metres ahead of the wall's crest; the wall stands still. `at`: the left upper corner of the frame; `ahead`, `down`: what is shown, m. `want`: the window at the foot,
 * drawn as a pale box. Returns the smoothed rows of every path, and the frame's floor.
 */
export function asWaveSees(S, { at: [ox, oy], scale: R, ahead: [a0, a1], down, want, label }, { found, C }, mine, I) {
  const { add, text, line, board, ring, cross } = S, right = ox + (a1 - a0) * R, RX = (d) => right - (d - a0) * R, RY = (d) => oy + 40 + d * R, left = ox, low = RY(down), shown = [];
  add(`<rect x="${n1(left)}" y="${n1(oy)}" width="${n1(right - left)}" height="${n1(low - oy)}" fill="none" stroke="${FAINT}" stroke-width="1"/>`);
  if (want) { add(`<rect x="${n1(RX(want.white[1]))}" y="${n1(RY(want.foot[0]))}" width="${n1((want.white[1] - want.white[0]) * R)}" height="${n1((want.foot[1] - want.foot[0]) * R)}" rx="4" fill="#f3edda" stroke="#d9c998" stroke-width="1"/>`); text(RX(want.white[1]) - 6, RY(want.foot[1]) - 5, want.words, { size: 13, fill: SOFT, anchor: 'end' }); }
  add(`<rect x="${n1(RX(0))}" y="${n1(RY(0) - 8)}" width="${n1(right - RX(0))}" height="16" rx="8" fill="#ffffff" stroke="${FAINT}" stroke-width="1.5"/>`); line([[left, RY(0)], [RX(0), RY(0)]], { stroke: SOFT, width: 2 });
  text(left + 8, RY(0) - 12, 'the wall\'s crest', { size: 13, fill: SOFT }); text(right - 8, RY(0) - 14, 'the white', { size: 13, fill: SOFT, anchor: 'end' });
  for (let d = Math.ceil(a0 / 2) * 2; d < a1; d += 2) { line([[RX(d), low], [RX(d), low + 6]], { stroke: FAINT, width: 1 }); text(RX(d), low + 23, String(d), { size: 13, fill: SOFT, anchor: 'middle' }); }
  for (let d = 0; d <= down - 1; d += 2) { line([[left - 6, RY(d)], [left, RY(d)]], { stroke: FAINT, width: 1 }); text(left - 10, RY(d) + 5, String(d), { size: 13, fill: SOFT, anchor: 'end' }); }
  text((left + right) / 2, low + 44, 'metres ahead of the white', { size: 13, fill: SOFT, anchor: 'middle' }); add(`<text transform="translate(${n1(left - 34)},${n1((oy + low) / 2)}) rotate(-90)" font-size="13" fill="${SOFT}" text-anchor="middle">metres ahead of the crest</text>`);
  const path = (rows, J, hue, name) => {
    const even = (o, i, c) => { const near = rows.slice(Math.max(0, i - 3), i + 4).map((r) => r[c]).filter((x) => x !== null); return near.reduce((a, x) => a + x, 0) / near.length; };
    // The rows hold these two to 10 and 1 cm: a mean over a fifth of a second takes the steps out.
    const v = rows.map((o, i) => (o[J.toCrest] === null || o[J.whiteTo] === null ? o : Object.assign([...o], { [J.toCrest]: even(o, i, J.toCrest), [J.whiteTo]: even(o, i, J.whiteTo) }))).filter((o) => o[J.toCrest] !== null && o[J.whiteTo] !== null && o[J.toCrest] < down - 0.2 && o[J.whiteTo] < a1 - 0.2 && o[J.whiteTo] > a0 + 0.2); if (!v.length) return v;
    line(v.map((o) => [RX(o[J.whiteTo]), RY(o[J.toCrest])]), { stroke: hue, width: 3 });
    for (let s = Math.ceil(v[0][J.tS] / 0.4) * 0.4; s <= v.at(-1)[J.tS]; s += 0.4) { const o = v.reduce((b, r) => (Math.abs(r[J.tS] - s) < Math.abs(b[J.tS] - s) ? r : b)); board(RX(o[J.whiteTo]), RY(o[J.toCrest]), o[J.nose], R * 0.62, hue); }
    if (name === 'found') text(RX(label[0]), RY(label[1]), 'the whole ride', { size: 14, weight: 600 }); else text(RX(v[0][J.whiteTo]) + 6, RY(v[0][J.toCrest]) - 8, name, { size: 14, weight: 600 });
    shown.push([name, v]); return v;
  };
  path(found.filter((o) => o[C.tS] <= 3.55), C, INK, 'found');
  mine.forEach((q, k) => { const v = path(q.live, I, HUES[k], `x ${q.startX}`); if (!v.length) return; const e = v.at(-1), m = q.came ? v.find((o) => o[I.tS] >= q.cameAt - 1e-6) : undefined; if (m) ring(RX(m[I.whiteTo]), RY(m[I.toCrest]), HUES[k]); if (Number.isFinite(q.end) && e[I.tS] >= q.end - 0.1) cross(RX(e[I.whiteTo]), RY(e[I.toCrest]), HUES[k]); });
  return { low, left, right, shown, RX, RY };
}
