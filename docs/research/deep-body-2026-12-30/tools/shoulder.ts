/**
 * Dev only: the arms on the chest picture by picture (`Picture.arm`): how far the upper arm points behind the chest, the collar bone, the wrist behind the back; and which joint goes fastest.
 * Args: states, from, to (s after the stand), every n-th; SIDE (left, right); BODY (a surfer's file); PLANS {name: Plan}; MOST=1: only the most of each, one line a plan and body.
 */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Plan } from '../../draw-top-2026-12-30/tools/lay';
const [, , file, from, to, every = '2'] = process.argv, { stand, frames } = statesOf(file), t0 = frames[0].t + stand, i = process.env.SIDE === 'left' ? 0 : 1, side = i ? 'right' : 'left';
const PLANS = Object.entries(JSON.parse(process.env.PLANS ?? '{"today":{},"top":{"switches":{"topBody":"on"}}}') as Record<string, Plan>), bodies = (process.env.BODY ?? 'surfer1').split(',');
const f = (x: number, d = 0) => x.toFixed(d).padStart(6), KEYS = ['from', 'behind', 'wrist', 'rise', 'back', 'turn', 'bend'] as const;
console.log(`${file.split('/').at(-1)}, ${side} arm\n   s    ${KEYS.map((k) => k.padStart(6)).join('')} | shoulder, elbow rad/s`);
for (const body of bodies) for (const [name, plan] of PLANS) {
  const p = lay(file, { ...plan, body: `public/assets/surfers/new/${body}.glb` }).filter((q) => q.t - t0 >= +from && q.t - t0 <= +to), cell = (q: (typeof p)[number]) => KEYS.map((k) => (k === 'wrist' ? f(q.arm[i][k] * 100) : f(q.arm[i][k]))).join('');
  if (process.env.MOST) { console.log(`${body} ${name.padEnd(8)} most: ${KEYS.map((k) => { const v = p.map((q) => q.arm[i][k] * (k === 'wrist' ? 100 : 1)); return `${k} ${Math.min(...v).toFixed(0)}..${Math.max(...v).toFixed(0)}`; }).join(', ')} | shoulder ${Math.max(...p.map((q) => q.fast[`shoulder ${side}`])).toFixed(0)} rad/s, elbow ${Math.max(...p.map((q) => q.fast[`elbow ${side}`])).toFixed(0)}`); continue; }
  console.log(`${body} ${name}`); p.filter((_, n) => n % +every === 0).forEach((q) => console.log(`${f(q.t - t0, 2)}  ${cell(q)} | ${f(q.fast[`shoulder ${side}`], 1)}${f(q.fast[`elbow ${side}`], 1)}`));
}
