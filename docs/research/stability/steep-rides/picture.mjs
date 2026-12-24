/**
 * One wave from above, and the same wave as it sees its surfers, beside the whole ride of step 3 on the test wall. node picture.mjs <found.jsonl> <run.jsonl[.gz]> <wave> <out.svg>
 * The two views are `draw.mjs`'s.
 */
import { writeFileSync } from 'node:fs';
import { readRun } from './count.mjs';
import { GREY, INK, SOFT, asWaveSees, fromAbove, readFound, sheet } from './draw.mjs';

const [foundFile, run, wave, out] = process.argv.slice(2), { surfers, walls, I } = readRun(run), ride = readFound(foundFile), { C } = ride, W = 1560, H = 950;
const mine = surfers.filter((q) => q.stood && q.side === 'on' && q.style === 'r2-along' && q.crest === Number(wave)).sort((a, b) => b.startX - a.startX), S = sheet(), { add, text, line, cross } = S;
text(60, 40, `Medium sea ${mine[0].sea}, wave ${wave}: the wall finds all three surfers up, but slow and turned too far`, { size: 24, weight: 600 });
text(60, 70, 'Everyday riding: straight in after the stand, R2 held, the stick along the wave from 0.5 s on. Measured; the angle of the face is worked out from its shape.', { size: 15, fill: SOFT });
text(60, 112, 'From above, true to scale', { size: 18, weight: 600 });
const plan = fromAbove(S, { at: [60, 124], scale: 18.6, x: [29.5, 70], z: [-163, -126.5], moments: [1.6, 2.4, 3.2, 4.0] }, mine, walls, I);
text(891, 112, 'The same ride as the wave sees it, beside the whole ride', { size: 18, weight: 600 }); text(891, 134, 'The wall stands still here; a board is drawn every 0.4 s.', { size: 14, fill: SOFT });
const { low, left, shown } = asWaveSees(S, { at: [891, 150], scale: 35.5, ahead: [-7, 11], down: 9.6, label: [3.35, 5.55] }, ride, mine, I);

const y = plan.floor + 74, key = (x, draw, words) => { draw(x, y - 5); text(x + 26, y, words, { size: 14, fill: SOFT }); };
key(60, (x, h) => add(`<circle cx="${x + 9}" cy="${h}" r="9" fill="none" stroke="${SOFT}" stroke-width="2.5"/>`), 'the wall comes to them (a share of the steep shape over a half)'); key(500, (x, h) => cross(x + 7, h, SOFT), 'their ride ends');
[['the face, darker where steeper:', null], ['under 45 degrees', 40], ['45 to 55', 50], ['55 to 65', 60], ['over 65', 70]].reduce((x, [words, deg]) => { if (deg) add(`<rect x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" width="18" height="14" fill="${GREY(deg)}"/>`); text(x + (deg ? 24 : 0), y + 26, words, { size: 14, fill: SOFT }); return x + (deg ? 46 : 14) + words.length * 6.7; }, 60);
const mark = (v, J, d) => v.find((o, i) => i > 0 && v[i - 1][J.toCrest] > d && o[J.toCrest] <= d), DEEP = 4.2, a = mark(shown[0][1], C, DEEP), b = mark(shown.find((o) => o[0] === 'x 54')[1], I, DEEP);
const at = low + 114, columns = [left, left + 250, left + 390, left + 545], put = (row, cells, o = {}) => cells.forEach((c, i) => text(columns[i], at + 26 * row, c, { size: 14.5, ...o }));
text(left, at - 30, `At the same place, ${DEEP} m ahead of the crest and 5 to 6 m ahead of the white:`, { size: 15, weight: 600 });
put(0, ['', 'through the water', 'nose off the beach', 'the wall'], { fill: SOFT, size: 13.5 });
const cells = (o, J) => [`${o[J.throughWater].toFixed(1)} m/s`, `${Math.round(o[J.nose])} degrees`, `${o[J.height].toFixed(1)} m high`];
put(1, ['the whole ride, test wall', ...cells(a, C)]); put(2, ['our surfer, start x 54', ...cells(b, I)]);
['The whole ride (found by a search, shown to its landing) keeps running for the beach until the', 'foot, then turns up the wall. Ours has turned past the wave\'s own line on the flat water ahead,', 'has slowed down there, and the wave runs into it.'].forEach((words, i) => text(left, at + 26 * 3 + 14 + 20 * i, words, { size: 14, fill: SOFT }));
writeFileSync(out, S.svg(W, H));
console.log('whole ride', a[C.tS], a[C.whiteTo].toFixed(1), cells(a, C).join(', '), '| start x 54', b[I.tS], b[I.whiteTo].toFixed(1), cells(b, I).join(', '));
