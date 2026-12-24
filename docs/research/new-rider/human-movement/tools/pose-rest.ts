/**
 * The resting shape: a fitted clip (`pose-fit.ts`) and our own drawn straight rides (`draw-rides.ts`) through the same measures, in cm on our
 * own figure. First table: levelled, hips = the middle of the hip joints. Second: square to the board, hips = the pelvis' bone. Hands: the wrists.
 *   env [FITS=<fit.json,...>] [DRAWN=<drawn.json>] node dist/scripts/pose-rest.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { REST, HEIGHT, CENTRE, deck } from './pose-body';
import { MEASURES, frameOf, isPlace, measures, spread } from './pose-measures';
const sole = (REST.side[0] as any).ball[1];
const K = ['hips', 'front hand high', 'rear hand high', 'front hand ahead', 'front hand to toes', 'rear hand ahead', 'rear hand to toes', 'trunk', 'trunk to nose', 'trunk to toes', 'chest', 'head turn', 'head up', 'front knee', 'rear knee', 'front elbow', 'rear elbow', 'roll', 'nose up', 'heading'];
const row = (m: Record<string, number>) => { const c = 100 * HEIGHT, s = sole * 100; return [m['hips height'] * c + s, m['front hand height'] * c + s, m['rear hand height'] * c + s, (m['front hand to nose'] - m['hips to nose']) * c, (m['front hand to toes'] - m['hips to toes']) * c, (m['rear hand to nose'] - m['hips to nose']) * c, (m['rear hand to toes'] - m['hips to toes']) * c, m['trunk from upright'], m['trunk to nose'], m['trunk to toes'], m['chest from nose'], m['head from nose'], m['head up'], m['front knee'], m['rear knee'], m['front elbow'], m['rear elbow'], m['board roll to toes'], m['board nose up'], m['board heading']]; };
// As the one who measured ours did: pelvis' bone and wrist bones, square to the board, from the deck under the feet's middle; along the board.
const square = (place: number[][]) => { const z = (place[14][2] + place[23][2]) / 2, d = deck(z + CENTRE[2]) - CENTRE[1]; const h = place[0], a = place[9], b = place[18]; return [h[1] - d, a[1] - d, b[1] - d, a[2] - h[2], h[0] - a[0], b[2] - h[2], h[0] - b[0], -d].map((v) => v * 100); };
const SQ = ['hips bone', 'front hand', 'rear hand', 'front ahead', 'front to toes', 'rear ahead', 'rear to toes', 'mass under deck'];
const mid = (a: number[]) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const show = (t: string, r: number[]) => console.log(t.padEnd(9), r.map((v, i) => v.toFixed(0).padStart(Math.max(5, K[i].length + 1))).join(''));
console.log('cm on our own figure (', HEIGHT, 'm ), ball joint over the sole', sole);
console.log(' '.repeat(9), K.map((k) => k.padStart(Math.max(5, k.length + 1))).join(''));
for (const f of (process.env.FITS ?? '').split(',').filter(Boolean)) {
  const d = JSON.parse(readFileSync(f, 'utf8')); const rows = d.xs.map((x: number[]) => row(measures(frameOf(new Float64Array(x)))));
  console.log(f.split('/').pop()); rows.forEach((r: number[], i: number) => show(String(d.video?.[i] ?? d.pics[i].t), r));
  show('middle', K.map((_, k) => mid(rows.map((r: number[]) => r[k])))); show('least', K.map((_, k) => Math.min(...rows.map((r: number[]) => r[k])))); show('most', K.map((_, k) => Math.max(...rows.map((r: number[]) => r[k]))));
}
if (process.env.DRAWN) for (const r of JSON.parse(readFileSync(process.env.DRAWN, 'utf8')).rides) if (/^(normal|crouch|compress)$/.test(r.script)) {
  const fs = r.frames.filter((f: any) => f.phase === 'standing' && f.t > 2 && f.t < 6 && Math.abs(f.board.roll) < 6); if (!fs.length) continue;
  const rows = fs.map((f: any) => row(measures(f))); show(`${r.script.slice(0, 6)}/${r.wave}`, K.map((_, k) => mid(rows.map((q: number[]) => q[k]))));
}

console.log('\nsquare to the board, cm on our figure:', SQ.join(' | '));
const two = (t: string, rows: number[][]) => console.log(t.padEnd(14), SQ.map((_, k) => `${mid(rows.map((q) => q[k])).toFixed(0)} (${Math.min(...rows.map((q) => q[k])).toFixed(0)}..${Math.max(...rows.map((q) => q[k])).toFixed(0)})`).join(' | '));
for (const f of (process.env.FITS ?? '').split(',').filter(Boolean)) { const d = JSON.parse(readFileSync(f, 'utf8')); const rows = d.xs.map((x: number[]) => square(frameOf(new Float64Array(x)).place)); two(f.split('/').pop()!, rows); two('  last 4', rows.slice(-4)); }
if (process.env.DRAWN) for (const r of JSON.parse(readFileSync(process.env.DRAWN, 'utf8')).rides) { const fs = r.frames.filter((f: any) => f.phase === 'standing' && f.t > 2 && f.t < 6 && Math.abs(f.board.roll) < 6); if (fs.length) two(`${r.script}/${r.wave}`, fs.map((f: any) => square(f.place))); }
