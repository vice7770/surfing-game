/**
 * One wave from above, and the same wave as it sees its surfers, beside the whole ride of step 3 on the test wall. node picture.mjs <found.jsonl> <run.jsonl[.gz]> <wave> <out.svg>
 * Left: true to scale, the beach at the bottom, the wave breaks to the left. The wall is drawn at four moments wherever its share is over a half, darker where it is steeper (`faceAngle.mjs`).
 * Right: sideways metres ahead of the white, downward metres ahead of the wall's crest.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { readRun } from './count.mjs';
import { faceAngle } from './faceAngle.mjs';

const [foundFile, run, wave, out] = process.argv.slice(2), { surfers, walls, I } = readRun(run);
const mine = surfers.filter((q) => q.stood && q.side === 'on' && q.style === 'r2-along' && q.crest === Number(wave)).sort((a, b) => b.startX - a.startX), t0 = mine.reduce((a, q) => a + q.standAt, 0) / mine.length;
const F = readFileSync(foundFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), C = Object.fromEntries(F[0].cols.map((c, i) => [c, i])), found = F.filter((o) => o.kind === 'p').map((o) => o.p);
const INK = '#0b0b0b', SOFT = '#52514e', FAINT = '#c9c8c2', PAPER = '#fcfcfb', HUES = ['#257de0', '#f47230', '#00b894'], GREY = (deg) => (deg < 45 ? '#d9dadb' : deg < 55 ? '#b9bcc0' : deg < 65 ? '#8f949a' : '#5f656d');
const parts = [], add = (s) => parts.push(s), n1 = (v) => v.toFixed(1);
const text = (x, y, s, o = {}) => add(`<text x="${n1(x)}" y="${n1(y)}" font-size="${o.size ?? 15}" fill="${o.fill ?? INK}" text-anchor="${o.anchor ?? 'start'}" font-weight="${o.weight ?? 400}">${s}</text>`);
const line = (pts, o = {}) => add(`<polyline points="${pts.map((p) => p.map(n1).join(',')).join(' ')}" fill="none" stroke="${o.stroke ?? INK}" stroke-width="${o.width ?? 2}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
/** A board from above, 1.9 m long, its nose pointing `nose` degrees off the beach toward the way the wave breaks (here to the left). */
const board = (x, y, nose, scale, fill) => { const L = 0.95 * scale, B = 0.27 * scale; add(`<path d="M0,${n1(L)} C${n1(B)},${n1(0.45 * L)} ${n1(B)},${n1(-0.6 * L)} ${n1(0.5 * B)},${n1(-L)} L${n1(-0.5 * B)},${n1(-L)} C${n1(-B)},${n1(-0.6 * L)} ${n1(-B)},${n1(0.45 * L)} 0,${n1(L)} Z" fill="${fill}" stroke="${PAPER}" stroke-width="1.5" transform="translate(${n1(x)},${n1(y)}) rotate(${n1(nose)})"/>`); };
const ring = (x, y, hue) => add(`<circle cx="${n1(x)}" cy="${n1(y)}" r="17" fill="none" stroke="${hue}" stroke-width="2.5"/>`);
const cross = (x, y, hue) => add(`<path d="M${n1(x - 7)},${n1(y - 7)} L${n1(x + 7)},${n1(y + 7)} M${n1(x + 7)},${n1(y - 7)} L${n1(x - 7)},${n1(y + 7)}" stroke="${PAPER}" stroke-width="7" stroke-linecap="round"/><path d="M${n1(x - 7)},${n1(y - 7)} L${n1(x + 7)},${n1(y + 7)} M${n1(x + 7)},${n1(y - 7)} L${n1(x - 7)},${n1(y + 7)}" stroke="${hue}" stroke-width="3.5" stroke-linecap="round"/>`);
const W = 1560, H = 950;

// ---- left: from above
const S = 18.6, X = (x) => 60 + (x - 29.5) * S, Z = (z) => 150 + (z + 163) * S, end = X(70), floor = Z(-126.5), moments = [1.6, 2.4, 3.2, 4.0];
/** The wall of this wave at a moment, straight between two `W` rows: at 0, 4, 8, 12 m ahead of the white. */
const crestThen = (t) => { const q = mine.find((o) => o.standAt + o.live.at(-1)[I.tS] >= t) ?? mine[0], o = q.live.reduce((b, r) => (Math.abs(q.standAt + r[I.tS] - t) < Math.abs(q.standAt + b[I.tS] - t) ? r : b)); return o[I.z] - o[I.ahead] + (t - q.standAt - o[I.tS]) * o[I.crestSpeed]; };
const wallThen = (t) => { const i = walls.findIndex((r) => r.t > t), a = walls[i - 1], b = walls[i], s = (t - a.t) / (b.t - a.t), near = (r) => r.walls.reduce((m, w) => (Math.abs(w.at[0][2] - crestThen(r.t)) < Math.abs(m.at[0][2] - crestThen(r.t)) ? w : m)), wa = near(a), wb = near(b); return { front: wa.front + (wb.front - wa.front) * s, at: wa.at.map((p, k) => p.map((v, j) => v + (wb.at[k][j] - v) * s)) }; };
text(60, 40, `Medium sea ${mine[0].sea}, wave ${wave}: the wall finds all three surfers up, but slow and turned too far`, { size: 24, weight: 600 });
text(60, 70, 'Everyday riding: straight in after the stand, R2 held, the stick along the wave from 0.5 s on. Measured; the angle of the face is worked out from its shape.', { size: 15, fill: SOFT });
text(60, 112, 'From above, true to scale', { size: 18, weight: 600 }); text(end - 8, 142, 'open sea', { size: 13, fill: SOFT, anchor: 'end' }); text(end - 8, floor - 10, 'toward the beach', { size: 13, fill: SOFT, anchor: 'end' });
add(`<rect x="60" y="124" width="${n1(end - 60)}" height="${n1(floor - 124)}" fill="none" stroke="${FAINT}" stroke-width="1"/>`);
for (let x = 30; x <= 70; x += 5) { line([[X(x), floor], [X(x), floor + 6]], { stroke: FAINT, width: 1 }); text(X(x), floor + 23, String(x), { size: 13, fill: SOFT, anchor: 'middle' }); }
text((60 + end) / 2, floor + 44, 'x along the reef, m; the wave breaks to the left', { size: 13, fill: SOFT, anchor: 'middle' });
for (const s of moments) {
  const w = wallThen(t0 + s), xs = [0, 4, 8, 12].map((d) => w.front - d);
  // In pieces of a metre, so that the fill follows the share.
  for (let d = 0; d < 12; d += 1) { const at = (e) => { const k = Math.min(2, Math.floor(e / 4)), u = (e - 4 * k) / 4; return w.at[k].map((v, j) => v + (w.at[k + 1][j] - v) * u); }, a = at(d), b = at(d + 1), m = at(d + 0.5); if (m[0] <= 0.5) continue; add(`<polygon points="${[[X(w.front - d), Z(a[2])], [X(w.front - d - 1), Z(b[2])], [X(w.front - d - 1), Z(b[3])], [X(w.front - d), Z(a[3])]].map((p) => p.map(n1).join(',')).join(' ')}" fill="${GREY(faceAngle(m[0], m[1], m[3] - m[2]))}" stroke="${GREY(faceAngle(m[0], m[1], m[3] - m[2]))}" stroke-width="0.6"/>`); }
  // The white behind its front: a pale band with a rim; the crest ahead of it.
  const back = Math.min(69.5, w.front + 26), zc = w.at[0][2]; add(`<rect x="${n1(X(w.front))}" y="${n1(Z(zc) - 7)}" width="${n1(X(back) - X(w.front))}" height="14" rx="7" fill="#ffffff" stroke="${FAINT}" stroke-width="1.5"/>`);
  line(xs.map((x, k) => [X(x), Z(w.at[k][2])]), { stroke: SOFT, width: 1.5 }); text(X(xs[3]) - 8, Z(w.at[3][2]) + 5, s === moments[0] ? `${n1(s)} s after the stand` : `${n1(s)} s`, { size: 14, fill: SOFT, anchor: 'end' });
}
mine.forEach((q, k) => {
  const at = (s) => q.live.reduce((b, r) => (Math.abs(q.standAt + r[I.tS] - t0 - s) < Math.abs(q.standAt + b[I.tS] - t0 - s) ? r : b)), P = (o) => [X(o[I.x]), Z(o[I.z])];
  line(q.live.map(P), { stroke: HUES[k], width: 3 });
  for (const s of [0, 0.8, ...moments]) if (t0 + s <= q.standAt + q.end) { const o = at(s); board(...P(o), o[I.nose], S, HUES[k]); }
  const c = q.live.find((o) => o[I.tS] >= q.cameAt - 1e-6), e = q.live.at(-1); ring(...P(c), HUES[k]); cross(...P(e), HUES[k]);
  text(X(q.live[0][I.x]), Z(q.live[0][I.z]) - 26, `x ${q.startX}`, { size: 15, weight: 600, anchor: 'middle' });
});

// ---- right: as the wave sees it
const R = 35.5, RX = (d) => 1530 - (d + 7) * R, RY = (d) => 190 + d * R, left = RX(11), right = RX(-7), low = RY(9.6), shown = [];
text(left, 112, 'The same ride as the wave sees it, beside the whole ride', { size: 18, weight: 600 }); text(left, 134, 'The wall stands still here; a board is drawn every 0.4 s.', { size: 14, fill: SOFT });
add(`<rect x="${n1(left)}" y="150" width="${n1(right - left)}" height="${n1(low - 150)}" fill="none" stroke="${FAINT}" stroke-width="1"/>`);
add(`<rect x="${n1(RX(0))}" y="${n1(RY(0) - 8)}" width="${n1(right - RX(0))}" height="16" rx="8" fill="#ffffff" stroke="${FAINT}" stroke-width="1.5"/>`); line([[left, RY(0)], [RX(0), RY(0)]], { stroke: SOFT, width: 2 });
text(left + 8, RY(0) - 12, 'the wall\'s crest', { size: 13, fill: SOFT }); text(right - 8, RY(0) - 14, 'the white', { size: 13, fill: SOFT, anchor: 'end' });
for (let d = -6; d <= 10; d += 2) { line([[RX(d), low], [RX(d), low + 6]], { stroke: FAINT, width: 1 }); text(RX(d), low + 23, String(d), { size: 13, fill: SOFT, anchor: 'middle' }); }
for (let d = 0; d <= 8; d += 2) { line([[left - 6, RY(d)], [left, RY(d)]], { stroke: FAINT, width: 1 }); text(left - 10, RY(d) + 5, String(d), { size: 13, fill: SOFT, anchor: 'end' }); }
text((left + right) / 2, low + 44, 'metres ahead of the white', { size: 13, fill: SOFT, anchor: 'middle' }); add(`<text transform="translate(${n1(left - 34)},${n1((150 + low) / 2)}) rotate(-90)" font-size="13" fill="${SOFT}" text-anchor="middle">metres ahead of the crest</text>`);
const path = (rows, J, hue, name) => {
  const even = (o, i, c) => { const near = rows.slice(Math.max(0, i - 3), i + 4).map((r) => r[c]).filter((x) => x !== null); return near.reduce((a, x) => a + x, 0) / near.length; };
  // The rows hold these two to 10 and 1 cm: a mean over a fifth of a second takes the steps out.
  const v = rows.map((o, i) => (o[J.toCrest] === null || o[J.whiteTo] === null ? o : Object.assign([...o], { [J.toCrest]: even(o, i, J.toCrest), [J.whiteTo]: even(o, i, J.whiteTo) }))).filter((o) => o[J.toCrest] !== null && o[J.whiteTo] !== null && o[J.toCrest] < 9.4 && o[J.whiteTo] < 10.8 && o[J.whiteTo] > -6.8); line(v.map((o) => [RX(o[J.whiteTo]), RY(o[J.toCrest])]), { stroke: hue, width: 3 });
  for (let s = Math.ceil(v[0][J.tS] / 0.4) * 0.4; s <= v.at(-1)[J.tS]; s += 0.4) { const o = v.reduce((b, r) => (Math.abs(r[J.tS] - s) < Math.abs(b[J.tS] - s) ? r : b)); board(RX(o[J.whiteTo]), RY(o[J.toCrest]), o[J.nose], R * 0.62, hue); }
  if (name === 'found') text(RX(3.35), RY(5.55), 'the whole ride', { size: 14, weight: 600 }); else text(RX(v[0][J.whiteTo]) + 6, RY(v[0][J.toCrest]) - 8, name, { size: 14, weight: 600 });
  shown.push([name, v]); return v;
};
path(found.filter((o) => o[C.tS] <= 3.55), C, INK, 'found');
mine.forEach((q, k) => { const v = path(q.live, I, HUES[k], `x ${q.startX}`), e = v.at(-1); { const m = v.find((o) => o[I.tS] >= q.cameAt - 1e-6); ring(RX(m[I.whiteTo]), RY(m[I.toCrest]), HUES[k]); } cross(RX(e[I.whiteTo]), RY(e[I.toCrest]), HUES[k]); });

// ---- words under it
const y = floor + 74, key = (x, draw, words) => { draw(x, y - 5); text(x + 26, y, words, { size: 14, fill: SOFT }); };
key(60, (x, h) => add(`<circle cx="${x + 9}" cy="${h}" r="9" fill="none" stroke="${SOFT}" stroke-width="2.5"/>`), 'the wall comes to them (a share of the steep shape over a half)'); key(500, (x, h) => cross(x + 7, h, SOFT), 'their ride ends');
[['the face, darker where steeper:', null], ['under 45 degrees', 40], ['45 to 55', 50], ['55 to 65', 60], ['over 65', 70]].reduce((x, [words, deg]) => { if (deg) add(`<rect x="${n1(x)}" y="${n1(y + 14)}" width="18" height="14" fill="${GREY(deg)}"/>`); text(x + (deg ? 24 : 0), y + 26, words, { size: 14, fill: SOFT }); return x + (deg ? 46 : 14) + words.length * 6.7; }, 60);
const mark = (v, J, d) => v.find((o, i) => i > 0 && v[i - 1][J.toCrest] > d && o[J.toCrest] <= d), DEEP = 4.2, a = mark(shown[0][1], C, DEEP), b = mark(shown.find((o) => o[0] === 'x 54')[1], I, DEEP);
const at = low + 114, columns = [left, left + 250, left + 390, left + 545], put = (row, cells, o = {}) => cells.forEach((c, i) => text(columns[i], at + 26 * row, c, { size: 14.5, ...o }));
text(left, at - 30, `At the same place, ${DEEP} m ahead of the crest and 5 to 6 m ahead of the white:`, { size: 15, weight: 600 });
put(0, ['', 'through the water', 'nose off the beach', 'the wall'], { fill: SOFT, size: 13.5 });
const cells = (o, J) => [`${o[J.throughWater].toFixed(1)} m/s`, `${Math.round(o[J.nose])} degrees`, `${o[J.height].toFixed(1)} m high`];
put(1, ['the whole ride, test wall', ...cells(a, C)]); put(2, ['our surfer, start x 54', ...cells(b, I)]);
['The whole ride (found by a search, shown to its landing) keeps running for the beach until the', 'foot, then turns up the wall. Ours has turned past the wave\'s own line on the flat water ahead,', 'has slowed down there, and the wave runs into it.'].forEach((words, i) => text(left, at + 26 * 3 + 14 + 20 * i, words, { size: 14, fill: SOFT }));
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif"><rect width="${W}" height="${H}" fill="${PAPER}"/>${parts.join('\n')}</svg>\n`);
console.log('whole ride', a[C.tS], a[C.whiteTo].toFixed(1), cells(a, C).join(', '), '| start x 54', b[I.tS], b[I.whiteTo].toFixed(1), cells(b, I).join(', '), '| ends', low.toFixed(0), floor.toFixed(0));
