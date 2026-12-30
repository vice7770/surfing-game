/**
 * Dev only: the drawn body at the moments of a turn at the top beside a clip's traced pose at the same ones: the nose highest, level, 20 and 45 below (the clip's lowest where it doesn't go so far).
 * Args: states, from, to (s after the stand), the clip's poses (`folded-top-turn-clip53.json`, …); PLANS as `parts.ts`.
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { lay, statesOf, type Plan } from './lay';
const [, , file, from, to, traced] = process.argv, { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, clip = JSON.parse(readFileSync(traced, 'utf8'));
const KEYS: Record<string, string> = { roll: 'board roll to toes', nose: 'board nose up', 'hips up': 'hips height', 'hips out': '-hips to toes', 'trunk nose': 'trunk to nose', 'trunk toes': 'trunk to toes', trunk: 'trunk from upright', pelvis: 'pelvis from nose', chest: 'chest from nose', head: 'head from nose', 'head up': 'head up', 'front knee': 'front knee', 'rear knee': 'rear knee', 'front hand up': 'front hand height', 'front hand out': '-front hand to toes', 'front hand nose': 'front hand to nose', 'rear hand up': 'rear hand height', 'rear hand out': '-rear hand to toes', 'rear hand nose': 'rear hand to nose' };
type Row = { t: number; as: Record<string, number> };
const real: Row[] = clip.pictures.map((p: any) => ({ t: p.t, as: Object.fromEntries(Object.entries(KEYS).map(([k, m]) => { const v = p.measures[clip.measures.indexOf(m.replace(/^-/, ''))]; return [k, m[0] === '-' ? -v : v]; })) }));
function moments(rows: Row[]): (Row | undefined)[] {
  const top = rows.reduce((a, b) => (b.as.nose > a.as.nose ? b : a)), after = rows.slice(rows.indexOf(top)), low = after.reduce((a, b) => (b.as.nose < a.as.nose ? b : a));
  return [top, ...[0, -20, -45].map((n) => after.find((r) => r.as.nose <= n) ?? (n === -45 ? low : undefined))];
}
const say = (what: string, rows: Row[]) => {
  console.log(what); const at = moments(rows);
  ['nose highest', 'level', '20 below', '45 below'].forEach((m, i) => { const r = at[i]; if (r) console.log(`  ${m.padEnd(13)}${r.t.toFixed(2).padStart(6)} ${Object.keys(KEYS).map((k) => r.as[k].toFixed(/hand|hips/.test(k) ? 2 : 0).padStart(6)).join('')}`); });
};
console.log(`${name}\n${''.padEnd(22)}${Object.keys(KEYS).map((k) => k.replace('front', 'f').replace('rear', 'r').replace('hand', 'h').replace('trunk', 'trk').replace('knee', 'kn').slice(0, 5).padStart(6)).join('')}`);
say(`clip ${clip.clip} ${clip.window ?? ''}`, real);
for (const [what, plan] of Object.entries(JSON.parse(process.env.PLANS ?? '{"today":{},"topBody":{"switches":{"topBody":"on"}}}') as Record<string, Plan>)) {
  const p = lay(file, plan).filter((q) => q.phase === 'standing' && q.t - t0 >= +from && q.t - t0 <= +to);
  say(what, p.map((q) => ({ t: q.t - t0, as: q.as })));
  console.log(`  shape taken: ${p.filter((_, i) => i % 6 === 0).map((q) => `${(q.t - t0).toFixed(1)}:${q.lip.share.toFixed(2)}/${q.lip.stands.toFixed(1)}/${q.lip.laid.toFixed(1)}/${q.lip.round.toFixed(0)}`).join(' ')}`);
}
