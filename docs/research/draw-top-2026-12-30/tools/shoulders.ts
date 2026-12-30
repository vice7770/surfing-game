/**
 * Dev only: how far the shoulders are ahead of the hips toward the side the board turns to, round the highest nose: by the ride's physics (its twist), as drawn, and in the clips' traced poses; and the hips' height off the deck.
 * Args: states, from, to (s after the stand), traced poses…; PLANS as `parts.ts`.
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { RIDER_SNAPSHOT } from '../../../../src/wave/SurfZoneRunner';
import { DEG, lay, statesOf, type Plan } from './lay';
const [, , file, from, to, ...traced] = process.argv, { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, AT = [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
type Row = { t: number; nose: number; lead: number; high: number; head: number };
const line = (what: string, rows: Row[], of: 'lead' | 'high' | 'head') => {
  const top = rows.reduce((a, b) => (b.nose > a.nose ? b : a)).t, near = (x: number) => { const r = rows.reduce((a, b) => (Math.abs(b.t - top - x) < Math.abs(a.t - top - x) ? b : a)); return Math.abs(r.t - top - x) < 0.035 ? r[of] : Number.NaN; };
  console.log(`  ${what.padEnd(26)}${AT.map((x) => (Number.isFinite(near(x)) ? near(x).toFixed(of === 'high' ? 2 : 0) : '-').padStart(6)).join('')}`);
};
const clips = traced.map((path) => { const c = JSON.parse(readFileSync(path, 'utf8')), at = (p: any, m: string) => p.measures[c.measures.indexOf(m)]; return [`clip ${c.clip}`, c.pictures.map((p: any) => ({ t: p.t, nose: at(p, 'board nose up'), lead: at(p, 'pelvis from nose') - at(p, 'chest from nose'), high: p.high ?? Number.NaN, head: -at(p, 'head from nose') }))] as [string, Row[]]; });
const inside = (t: number) => t - t0 >= +from && t - t0 <= +to;
const plans = Object.entries(JSON.parse(process.env.PLANS ?? '{"today":{},"topBody":{"switches":{"topBody":"on"}}}') as Record<string, Plan>).map(([what, plan]) => [what, lay(file, plan).filter((q) => q.phase === 'standing' && inside(q.t)).map((q) => ({ t: q.t, nose: q.as.nose, lead: q.as.pelvis - q.as.chest, high: q.high[2], head: -q.as.head }))] as [string, Row[]]);
const nose = new Map(plans[0][1].map((r) => [r.t.toFixed(4), r]));
const own = frames.filter((f: any) => nose.has(f.t.toFixed(4))).map((f: any) => ({ t: f.t, nose: nose.get(f.t.toFixed(4))!.nose, lead: f.rider[RIDER_SNAPSHOT.twist] * DEG, high: lay(file, {}).find((q) => q.t === f.t)?.high[0] ?? Number.NaN, head: Number.NaN }));
console.log(`${name}, seconds from the highest nose${AT.map((x) => x.toFixed(1).padStart(6)).join('')}`);
console.log(' shoulders ahead of the hips toward the turn, degrees'); for (const [what, rows] of [...clips, ['the physics (twist)', own], ...plans] as [string, Row[]][]) line(what, rows, 'lead');
console.log(' the head ahead of the nose toward the turn, degrees'); for (const [what, rows] of [...clips, ...plans]) line(what, rows, 'head');
console.log(' hips over the deck along its normal, m'); for (const [what, rows] of [['the physics', own], ...plans] as [string, Row[]][]) line(what, rows, 'high');
