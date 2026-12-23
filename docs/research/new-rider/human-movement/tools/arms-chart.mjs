// Where the two hands are over one ride: the drawn hand, the hand the ride asks for, and the hips, over the deck; and how much of the
// rig's own relaxed arm is let in. Writes an HTML page holding one SVG; `shot.mjs` turns it into a picture.
//   IN=<drawn.json> SCRIPT=turn-left WAVE=6 OUT=<arms.html> node docs/research/new-rider/human-movement/tools/arms-chart.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { parts } from './analyse-parts.mjs';

const { names, rides } = JSON.parse(readFileSync(process.env.IN, 'utf8'));
const ride = rides.find((r) => r.script === process.env.SCRIPT && r.wave === Number(process.env.WAVE));
const rows = ride.frames.filter((f) => f.phase === 'standing').map((f) => ({ t: f.t, f, p: parts(f, names) }));
const [W, X0, X1] = [1200, 90, 1120];
const t1 = rows.at(-1).t;
const x = (t) => X0 + ((X1 - X0) * t) / t1;
const path = (get, y) => rows.map((r, i) => `${i ? 'L' : 'M'}${x(r.t).toFixed(1)} ${y(get(r)).toFixed(1)}`).join('');
let svg = '';
const text = (px, py, s, size = 15, fill = '#333', anchor = 'start') => { svg += `<text x="${px}" y="${py}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`; };
[['front', 0], ['rear', 1]].forEach(([who, i]) => {
  const top = 70 + i * 390;
  const y = (cm) => top + 250 - (250 * cm) / 170;
  text(X0, top - 14, `${who === 'front' ? 'Front' : 'Rear'} hand: height over the board, cm`, 18);
  for (const cm of [0, 40, 80, 120, 160]) { svg += `<path d="M${X0} ${y(cm)}H${X1}" stroke="#ddd"/>`; text(X0 - 8, y(cm) + 5, cm, 13, '#666', 'end'); }
  svg += `<path d="${path((r) => r.p['pelvis height'][0], y)}" fill="none" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>`;
  svg += `<path d="${path((r) => r.f.physics.points[3 + i][1] * 100, y)}" fill="none" stroke="#d9822b" stroke-width="2.5"/>`;
  svg += `<path d="${path((r) => r.p[`${who} hand against the board`][1], y)}" fill="none" stroke="#1f6fb2" stroke-width="3"/>`;
  const z = (v) => top + 318 - 40 * v;
  svg += `<path d="M${X0} ${z(0)}${rows.map((r) => `L${x(r.t).toFixed(1)} ${z(1 - r.f.cause.reaching[i]).toFixed(1)}`).join('')}L${X1} ${z(0)}Z" fill="#7bb661" opacity="0.7"/><path d="M${X0} ${z(0)}H${X1}M${X0} ${z(1)}H${X1}" stroke="#ccc"/>`;
  text(X0 - 8, z(0.5) + 5, 'let in', 13, '#4c8a34', 'end');
});
const inputs = [['compress', 'R2 held', '#b5545c'], ['crouch', 'L2 held', '#7a5ab5'], ['steer', 'stick out', '#444']];
inputs.forEach(([key, label, colour], k) => {
  let from;
  rows.forEach((r, i) => {
    const on = Math.abs(r.f.input[key] ?? 0) > 0;
    if (on && from === undefined) from = r.t;
    if (from !== undefined && (!on || i === rows.length - 1)) { svg += `<rect x="${x(from)}" y="${832 + k * 20}" width="${x(r.t) - x(from)}" height="14" fill="${colour}"/>`; text(x(from) - 6, 844 + k * 20, label, 13, colour, 'end'); from = undefined; }
  });
});
for (let s = 0; s <= t1; s += 1) text(x(s), 915, `${s} s`, 13, '#666', 'middle');
text(700, 30, 'blue: the hand as drawn · orange: the hand the ride asks for', 14, '#333', 'middle');
text(700, 48, 'grey dashes: the hips · green: how much of the relaxed, swinging arm is let in (none to all)', 14, '#333', 'middle');
writeFileSync(process.env.OUT, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="930" font-family="Helvetica, Arial, sans-serif">${svg}</svg>`);
