/**
 * Today's hands beside another way of holding stick and R2 on the same wave, from above and as the wave sees it, with the whole ride of step 3 in both. node pictureHands.mjs <found.jsonl> <run.jsonl[.gz]> <way> <wave> <out.svg> [<title>]
 * The two views are `draw.mjs`'s; what stands at the foot is `hands.mjs`'s.
 */
import { writeFileSync } from 'node:fs';
import { readRun } from './count.mjs';
import { FAINT, GREY, HUES, SOFT, asWaveSees, fromAbove, readFound, sheet } from './draw.mjs';
import { WANT, readHands } from './hands.mjs';

const [foundFile, run, way, wave, out, title] = process.argv.slice(2), { control, surfers, walls, I } = readRun(run), ride = readFound(foundFile), at = readHands(run), S = sheet(), { add, text, line, cross } = S;
const of = (style) => surfers.filter((q) => q.stood && q.side === 'on' && q.style === style && q.crest === Number(wave)).sort((a, b) => b.startX - a.startX), both = [of('r2-along'), of(way)];
const said = (style) => { const m = style.match(/^s([\d.]+)-n(\d+)-(held|let)/); return m ? `stick at ${m[1]} s, let go at ${m[2]} degrees, R2 ${m[3] === 'held' ? 'held' : 'let go with it'}` : 'stick at 0.5 s, let go at 47 degrees, pushed back past 67, R2 held'; };
const live = both.flat().flatMap((q) => q.live), near = (v, step, up) => (up ? Math.ceil : Math.floor)(v / step) * step, z = [near(Math.min(...live.map((o) => o[I.z])) - 3.5, 0.5, false), near(Math.max(...live.map((o) => o[I.z])) + 2, 0.5, true)], x = [near(Math.min(...live.map((o) => o[I.x])) - 8, 0.5, false), 70];
const COLUMN = [66, 846], WIDE = 670, scale = Math.min(18, WIDE / (x[1] - x[0])), R = WIDE / 18, name = control.swell === 'big' ? 'Big' : 'Medium', moments = [1.6, 2.4, 3.2, 4.0];
text(66, 40, title ?? `${name} sea ${control.seed}, wave ${wave}: today's hands and ${way}`, { size: 24, weight: 600 });
text(66, 70, 'The same surfer on the same wave, copied at the stand; only the hands differ. Measured; the angle of the face is worked out from its shape.', { size: 15, fill: SOFT });
let floor = 0, low = 0;
both.forEach((mine, c) => {
  const ox = COLUMN[c]; text(ox, 108, c === 0 ? 'Today' : 'The other way', { size: 18, weight: 600 }); text(ox, 130, said(c === 0 ? 'r2-along' : way), { size: 14, fill: SOFT });
  floor = fromAbove(S, { at: [ox, 144], scale, x, z, moments }, mine, walls, I).floor;
});
both.forEach((mine, c) => {
  const ox = COLUMN[c], oy = floor + 84; if (c === 0) text(ox, oy - 14, 'As the wave sees it, beside the whole ride of step 3 on the test wall. The wall stands still; a board every 0.4 s.', { size: 15, weight: 600 });
  low = asWaveSees(S, { at: [ox, oy], scale: R, ahead: [-7, 11], down: 9.6, label: [3.35, 5.55], want: { white: WANT.white, foot: [2, 3.6], words: 'wanted at the foot' } }, ride, mine, I).low;
});
const y = low + 80, right = (v, s, at, o) => text(v, s, at, { anchor: 'end', ...o });
both.forEach((mine, c) => {
  const ox = COLUMN[c], cols = [ox + 190, ox + 335, ox + 480, ox + 640]; text(ox, y, 'At the foot of the wall', { size: 15, weight: 600 });
  ['through the water', 'nose off the beach', 'ahead of the white', 'then still up'].forEach((words, i) => right(cols[i], y + 24, words, { size: 13, fill: SOFT }));
  mine.forEach((q, k) => { const o = at.find((r) => r.x === q.startX && r.out === q.startOut && r.put === q.wave && r.stance === 'regular' && r.way === (c === 0 ? 'r2-along' : way)), h = y + 48 + 24 * k; line([[ox, h - 5], [ox + 18, h - 5]], { stroke: HUES[k], width: 3 }); text(ox + 26, h, `x ${q.startX}`, { size: 14.5 });
    (o.foot ? [`${o.foot.speed.toFixed(1)} m/s`, `${Math.round(o.foot.nose)} degrees`, `${o.foot.white.toFixed(1)} m`, `${o.left.toFixed(1)} s`] : [o.before ? 'down before the wall' : 'not at the foot', '', '', '']).forEach((words, i) => right(cols[i], h, words, { size: 14.5 })); });
  const h = y + 48 + 24 * mine.length; text(ox + 26, h, 'wanted', { size: 14.5, fill: SOFT }); ['6.5 or more', '50 to 70', '3 to 7'].forEach((words, i) => right(cols[i], h, words, { size: 14.5, fill: SOFT }));
});
const k = y + 48 + 24 * both[0].length + 40; add(`<circle cx="75" cy="${(k - 5).toFixed(1)}" r="9" fill="none" stroke="${SOFT}" stroke-width="2.5"/>`); text(92, k, 'the wall comes to them', { size: 14, fill: SOFT }); cross(273, k - 5, SOFT); text(290, k, 'their ride ends', { size: 14, fill: SOFT });
[['the face, darker where steeper:', null], ['under 45 degrees', 40], ['45 to 55', 50], ['55 to 65', 60], ['over 65', 70]].reduce((v, [words, deg]) => { if (deg) add(`<rect x="${v.toFixed(1)}" y="${(k - 12).toFixed(1)}" width="18" height="14" fill="${GREY(deg)}"/>`); text(v + (deg ? 24 : 0), k, words, { size: 14, fill: SOFT }); return v + (deg ? 46 : 14) + words.length * 6.7; }, 846);
writeFileSync(out, S.svg(1560, Math.round(k + 30)));
console.log(both.map((v) => v.map((q) => `${q.style} x ${q.startX}: ends ${q.end}`).join('; ')).join(' | '), 'scale', scale.toFixed(1), 'x', x, 'z', z);
