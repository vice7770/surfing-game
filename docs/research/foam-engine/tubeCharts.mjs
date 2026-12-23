// The charts of TUBE.md from tube.ts's numbers: `node tubeCharts.mjs <tube.json> <out.html>`; the picture is that page in a
// headless Chrome (--screenshot, 1280 wide, as high as it says).
import { readFileSync, writeFileSync } from 'node:fs';

const [from, to] = process.argv.slice(2);
const all = JSON.parse(readFileSync(from));
const INK = '#191919', SOFT = '#666666', GRID = '#e8e8e8';
const C = { blue: '#257de0', orange: '#f47230', aqua: '#00b894' };
// The advisor's table: seconds after the touchdown, and the white's height, m (the same as in columnSections.test.ts).
const AT = [0.1, 0.3, 0.5, 0.8, 1, 1.2, 1.6, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8];
const TABLE = {
  big: [0.58, 1.45, 1.93, 2.02, 1.9, 1.79, 1.69, 1.48, 1.17, 0.87, 0.68, 0.59, 0.4, 0.28, 0.19, 0.14],
  small: [0.53, 1.28, 1.65, 1.69, 1.67, 1.5, 1.43, 1.27, 1.02, 0.76, 0.58, 0.51, 0.35, 0.24, 0.17, 0.12],
};
const out = [];
const text = (x, y, s, o = {}) => out.push(`<text x="${x}" y="${y}" font-size="${o.size ?? 12}" fill="${o.fill ?? SOFT}" text-anchor="${o.anchor ?? 'start'}" font-weight="${o.bold ? 600 : 400}">${s}</text>`);

/** One plot: `lines` [{name, color, points, dash, dots, wash}], x and y ranges with their ticks. */
function plot(px, py, w, h, { title, xs, ys, xt, yt, xn, lines, notes = [] }) {
  const X = (v) => px + ((v - xs[0]) / (xs[1] - xs[0])) * w;
  const Y = (v) => py + h - ((v - ys[0]) / (ys[1] - ys[0])) * h;
  text(px, py - 14, title, { fill: INK, size: 13, bold: true });
  for (const v of yt) { out.push(`<line x1="${px}" x2="${px + w}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>`); text(px - 8, Y(v) + 4, v, { anchor: 'end' }); }
  for (const v of xt) text(X(v), py + h + 17, String(v).replace('-', '−'), { anchor: 'middle' });
  text(px + w, py + h + 33, xn, { anchor: 'end' });
  for (const { color, points, dash, dots, wash } of lines) {
    const seen = points.filter(([x]) => x >= xs[0] && x <= xs[1]);
    if (dots) { for (const [x, y] of seen) out.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>`); continue; }
    const d = seen.map(([x, y], n) => `${n ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(Math.min(ys[1], y)).toFixed(1)}`).join('');
    if (wash) out.push(`<path d="${d}L${X(seen.at(-1)[0])} ${Y(0)}L${X(seen[0][0])} ${Y(0)}Z" fill="${color}" opacity="0.1"/>`);
    out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="6 4"' : ''}/>`);
  }
  for (const [x, y, s, anchor] of notes) text(X(x), Y(y), s, { fill: INK, anchor });
}
function legend(x, y, items) {
  for (const [color, name, kind] of items) {
    out.push(kind === 'dot' ? `<circle cx="${x + 9}" cy="${y - 4}" r="4.5" fill="${color}"/>` : `<line x1="${x}" x2="${x + 18}" y1="${y - 4}" y2="${y - 4}" stroke="${color}" stroke-width="2"${kind ? ' stroke-dasharray="6 4"' : ''}/>`);
    text(x + 24, y, name, { fill: INK });
    x += 40 + name.length * 6.6;
  }
}
const W = 540, L = [60, 690];
const waves = [['1.8', 'big', 'Big wave, 1.8 m'], ['1.5', 'small', 'Small wave, 1.5 m']];
let y = 40;
const head = (s, sub) => { text(24, y, s, { fill: INK, size: 17, bold: true }); text(24, y + 20, sub, { size: 13 }); y += 46; };

head('The lip gives a short, hard burst; the broken wave behind it the long rest', 'One moment along the crest: the lip has just landed 70 m along the pool. The tube runs to the left; right of it, older foam.');
legend(24, y, [[C.blue, 'from the falling lip'], [C.orange, 'from the broken wave behind it']]); y += 44;
waves.forEach(([key, , name], n) => {
  const s = all[key].snapshot;
  plot(L[n], y, W, 130, { title: `${name}: power into the foam, kW a metre`, xs: [-75, -40], ys: [0, 60], xt: [-70, -60, -50, -40], yt: [0, 20, 40, 60], xn: 'm along the pool from the wave’s start', lines: [
    { color: C.blue, wash: true, points: s.map((r) => [r.x, r.lip / 1000]) }, { color: C.orange, wash: true, points: s.map((r) => [r.x, r.pulse / 1000]) }] });
});
y += 200;
waves.forEach(([key, , name], n) => {
  const s = all[key].snapshot;
  plot(L[n], y, W, 110, { title: `${name}: energy held in the foam, kJ a metre`, xs: [-75, -40], ys: [0, 30], xt: [-70, -60, -50, -40], yt: [0, 10, 20, 30], xn: 'm along the pool from the wave’s start', lines: [
    { color: C.aqua, wash: true, points: s.map((r) => [r.x, (r.fast + r.slow) / 1000]) }] });
});
y += 190;
head('Splash and roller: the splash is on top for the first second, then the roller takes over', 'One metre of crest, 70 m along, over its first two seconds after the lip lands. The white drawn is the taller of the two.');
legend(24, y, [[C.blue, 'splash: how high the lip’s fall throws it'], [C.orange, 'roller: how high the foam’s own energy holds it'], [INK, 'the white', 'dash']]); y += 44;
waves.forEach(([key, , name], n) => {
  const c = all[key].lives['-70'].curve;
  plot(L[n], y, W, 150, { title: `${name}: height over the trough, m`, xs: [0, 2], ys: [0, 2.2], xt: [0, 0.5, 1, 1.5, 2], yt: [0, 0.5, 1, 1.5, 2], xn: 's after the touchdown', lines: [
    { color: C.blue, points: c.map((r) => [r.since, r.splash]) }, { color: C.orange, points: c.map((r) => [r.since, r.roller]) }, { color: INK, dash: true, points: c.map((r) => [r.since, r.white]) }] });
});
y += 226;
head('The white’s height follows the advisor’s table within 10 %, or a centimetre', 'The same metre of crest over eight seconds, at the table’s sixteen times.');
legend(24, y, [[C.blue, 'the engine'], [C.orange, 'the advisor’s table', 'dot']]); y += 44;
waves.forEach(([key, table, name], n) => {
  plot(L[n], y, W, 130, { title: `${name}: height over the trough, m`, xs: [0, 8.5], ys: [0, 2.2], xt: [0, 2, 4, 6, 8], yt: [0, 1, 2], xn: 's after the touchdown', lines: [
    { color: C.blue, points: all[key].lives['-70'].curve.map((r) => [r.since, r.white]) }, { color: C.orange, dots: true, points: AT.map((a, i) => [a, TABLE[table][i]]) }] });
});
y += 206;
head('Where the lip is thin, there is little foam, by the rule alone', 'Every metre of the pool, over its whole life. From 40 to 10 m along, the machine lets the big wave’s crest down and hardly throws a lip.');
legend(24, y, [[C.blue, 'what the wave loses by breaking'], [C.orange, 'what the foam is given', 'dash'], [C.aqua, 'of that, by the lip']]); y += 44;
waves.forEach(([key, , name], n) => {
  const s = all[key].along;
  plot(L[n], y, W, 130, { title: `${name}: kJ a metre`, xs: [-123, 29], ys: [0, 120], xt: [-120, -80, -40, 0], yt: [0, 40, 80, 120], xn: 'm along the pool from the wave’s start', lines: [
    { color: C.blue, points: s.map((r) => [r.x, r.loses / 1000]) }, { color: C.aqua, points: s.map((r) => [r.x, r.lip / 1000]) }, { color: C.orange, dash: true, points: s.map((r) => [r.x, r.gave / 1000]) }] });
});
y += 206;
const weak = all['1.8'].lives['-30'].curve;
const law = (r) => Math.max(r.splash, r.since < 0.6 ? Math.min(r.roller, r.splash) : r.roller);
legend(24, y, [[C.blue, 'as built: a thin lip covers less'], [C.orange, 'without that rule'], [SOFT, 'the wave’s own height', 'dash']]); y += 44;
plot(L[0], y, W, 130, { title: 'Big wave, thin stretch, 30 m along: the white’s height, m', xs: [0, 6], ys: [0, 1.2], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 0.5, 1], xn: 's after the touchdown', lines: [
  { color: SOFT, dash: true, points: weak.map((r) => [r.since, r.wave]) }, { color: C.orange, points: weak.map((r) => [r.since, law(r)]) }, { color: C.blue, points: weak.map((r) => [r.since, r.white]) }] });
const life = all['1.8'].lives['-70'].curve;
plot(L[1], y, W, 130, { title: 'Big wave, 70 m along: the account of one metre, kJ', xs: [0, 6], ys: [0, 120], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 40, 80, 120], xn: 's after the touchdown', lines: [
  { color: C.blue, points: life.map((r) => [r.since, r.lost / 1000]) }, { color: C.orange, points: life.map((r) => [r.since, (r.fast + r.slow + r.spent) / 1000]) }, { color: C.aqua, wash: true, points: life.map((r) => [r.since, (r.fast + r.slow) / 1000]) }] });
legend(L[1], y - 44, [[C.blue, 'lost by the wave'], [C.orange, 'given to the foam'], [C.aqua, 'still in the foam']]);
y += 170;
writeFileSync(to, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" width="1280" height="${y}" font-family="-apple-system,Helvetica,Arial,sans-serif">${out.join('')}</svg>`);
console.log('height', y);
