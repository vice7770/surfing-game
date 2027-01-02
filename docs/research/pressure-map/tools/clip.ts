/**
 * Dev only: a fitted clip (`pose-fit.ts` of the human-movement tools, on `claude/human-moves`) as loads, picture by picture, by the clip method.
 *   node clip.mjs <fit.json> <out.json> [turn pulls "t:g,t:g,..."]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { PLACES, WORKS, type V } from '../../../../src/scene/rig/bodyLoad';
import { guess } from './clipPress';

const [file, out, pulls] = process.argv.slice(2), fit = JSON.parse(readFileSync(file, 'utf8'));
const NAMES = ['hips', 'spine0', 'spine1', 'spine2', 'neck', 'head', ...['left', 'right'].flatMap((s) => ['collar', 'shoulder', 'elbow', 'hand', 'knuckle', 'hip', 'knee', 'ankle', 'toe'].map((n) => `${n} ${s}`))];
const table = pulls?.split(',').map((x) => x.split(':').map(Number)), pull = (t: number) => { if (!table) return undefined; const k = table.findIndex((r) => r[0] >= t); if (k <= 0) return table[k < 0 ? table.length - 1 : 0][1]; const [a, b] = [table[k - 1], table[k]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); };
/** The hardest pull that sensors on real boards gave in a turn, g (1.2 to 1.4): a body seen leaning further is not standing still over its feet, and its lean says nothing more about the load. */
const MOST = 1.4;
const r = (x: number) => Math.round(x * 1e3) / 1e3;
const rows = fit.frames.map((f: any, i: number) => {
  const q = new Quaternion().fromArray(f.quaternion), turn = (v: V) => new Vector3(v[0], v[1], v[2]).applyQuaternion(q).toArray() as V, at = Object.fromEntries(NAMES.map((n, k) => [n, turn(f.place[k])]));
  const p = PLACES.flatMap((n) => [...at[n]]), deck = turn([0, 1, 0]), nose = turn([0, 0, 1]), g = guess(p, deck, nose), most = pull(fit.pics[i].t) ?? MOST, h = g.load > Math.hypot(1, most) ? guess(p, deck, nose, { turn: most }) : g;
  return { t: fit.pics[i].t, board: f.board, front: r(g.front), raw: r(g.raw), lean: r(g.lean), load: r(g.load), pull: pull(fit.pics[i].t), loadTurn: r(h.load), share: Object.fromEntries(WORKS.map((k) => [k, r(h.loads.share[k])])), moment: Object.fromEntries(WORKS.map((k) => [k, Math.round(h.loads.moment[k])])), way: h.loads.way, places: p.map(r), deck: deck.map(r), nose: nose.map(r), points: fit.pics[i].p, mirrored: fit.mirrored };
});
writeFileSync(out, JSON.stringify({ clip: fit.clip, works: WORKS, places: PLACES, rows }));
console.log(`   t  heading roll nose |  lean load (turn) | front % (raw) | ${WORKS.map((k) => k.replace('left', 'F').replace('right', 'R').replace('shoulder', 'shl')).join(' | ')}`);
for (const x of rows) console.log(`${x.t.toFixed(2)} ${x.board.heading.toFixed(0).padStart(6)} ${x.board.roll.toFixed(0).padStart(5)} ${x.board.pitch.toFixed(0).padStart(4)} | ${x.lean.toFixed(0).padStart(4)} ${x.load.toFixed(2)} ${x.loadTurn.toFixed(2)} | ${(x.front * 100).toFixed(0).padStart(4)} (${(x.raw * 100).toFixed(0)}) | ${WORKS.map((k) => `${(x.share[k] * 100).toFixed(0)}`.padStart(7)).join(' | ')}`);
