/**
 * A clip's points (`pose-clips.ts` names the file) to poses of the game's surfer.
 *   env CLIP=43 POINTS=<folder> OUT=<fit.json> [FROM= TO=] node dist/scripts/pose-fit.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { DEG, I } from './pose-body';
import { CLIPS } from './pose-clips';
import { fitClip, type Picture } from './pose-solve';
import { MEASURES, frameOf, isPlace, measures } from './pose-measures';

const clip = CLIPS[process.env.CLIP!];
const data = JSON.parse(readFileSync(`${process.env.POINTS}/${clip.file}`, 'utf8'));
if (clip.every) data.frames.forEach((f: any, i: number) => { f.video = f.t; f.t = Number((i * clip.every!).toFixed(4)); });
if (clip.ride) data.frames.forEach((f: any) => { f.video = f.t; f.t = f.ride; });
for (const f of data.frames) {
  for (const w of clip.swap ?? []) if (f.t >= (w.from ?? 0) && f.t <= (w.to ?? 1e9)) for (const k of w.of) [f.p[`${k}F`], f.p[`${k}R`]] = [f.p[`${k}R`], f.p[`${k}F`]];
  for (const k of clip.drop ?? []) f.p[k] = null;
}
const from = Number(process.env.FROM ?? clip.from ?? 0), to = Number(process.env.TO ?? clip.to ?? 1e9);
const flip = (p: Picture['p']) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v && clip.mirrored ? [data.source[0] - v[0], v[1], v[2]] : v])) as Picture['p'];
const pics: Picture[] = data.frames.filter((f: any) => f.t >= from && f.t <= to).sort((a: any, b: any) => a.t - b.t).map((f: any) => ({ t: f.t, p: flip(f.p) }));
const fit = fitClip(pics, clip, console.log);
const frames = fit.xs.map(frameOf);
const rows = frames.map(measures);
// Other answers that explain the points nearly as well, and where they differ.
const others = fit.others.filter((o) => o.more < 12).map((o) => {
  const far = MEASURES.map((m) => [m, Math.max(...o.xs.map((x, t) => { const d = measures(frameOf(x))[m] - rows[t][m]; return Math.abs(isPlace(m) ? d * 100 : ((d + 540) % 360) - 180); }))] as [string, number]).filter(([, d]) => d > 12).map(([m, d]) => `${m} ${d.toFixed(0)}`);
  return { what: o.what, more: Number(o.more.toFixed(1)), far };
}).filter((o) => o.far.length);
writeFileSync(process.env.OUT!, JSON.stringify({ clip: process.env.CLIP, source: data.source, mirrored: clip.mirrored, set: clip, size: fit.size, video: clip.every || clip.ride ? data.frames.map((f: any) => f.video) : undefined, yaw: fit.yaw, cost: fit.cost, pics, xs: fit.xs.map((x) => [...x]), cover: fit.cover!.map((c) => [...c].map((v) => Number(v.toPrecision(5)))), frames, others }));
console.log(`px of height ${fit.xs.map((x) => (Math.exp(x[I.scale]) * 1.654).toFixed(0)).filter((_, i) => i % 7 === 0).join(' ')}`);
console.log(`cost ${fit.cost.toFixed(0)}, points ${fit.points.toFixed(0)}; build: trunk ${fit.xs[0][I.trunkLong].toFixed(3)}, arms ${fit.xs[0][I.armLong].toFixed(3)}, legs ${fit.xs[0][I.legLong].toFixed(3)}, board ${(fit.xs[0][I.boardScale]).toFixed(3)}, lens down ${(fit.xs[0][I.tilt] / DEG).toFixed(0)}`);
const show = ['board roll to toes', 'board nose up', 'board heading', 'hips height', 'trunk to nose', 'trunk to toes', 'pelvis from nose', 'chest from nose', 'head from nose', 'front knee', 'rear knee', 'front elbow', 'rear elbow', 'front hand height', 'rear hand height'];
console.log('t     ', show.map((m) => m.replace('board ', 'b.').replace('from nose', 'fn').slice(0, 11).padStart(12)).join(''));
rows.forEach((r, t) => console.log(pics[t].t.toFixed(2), show.map((m) => (r[m] * (isPlace(m) ? 100 : 1)).toFixed(0).padStart(12)).join('')));
for (const o of others) console.log(`also possible (+${o.more}): ${o.what}: ${o.far.join(', ')}`);
