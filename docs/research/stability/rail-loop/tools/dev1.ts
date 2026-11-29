// 3.6v development (deciding nothing): the known plant's 20-tick responses, today's design on today's picture and on Q.
import { D, measF, todayF } from '../../rail-picture/design/m';
import { simSet } from './knownSim';
const CAP = 12 / D;
for (const [name, board] of [['today', todayF], ['Q', measF]] as const) for (const v of [6, 7, 8]) for (const ch of ['ankle', 'twist'] as const) {
  const s = simSet({ board, speed: v, depth: 0.3, rail: CAP, kickTick: 24 }, ch);
  const r = s.rows[0] as { d: Record<string, number[]>; mAf: number[]; mTf: number[]; delta: number };
  const k = -r.delta;
  const fmt = (a: number[]) => a.slice(2, 43).filter((_, i) => i % 2 === 0).map((x) => (x / k).toExponential(1)).join(' ');
  console.log(`${name} ${v} ${ch} mask ${Math.max(...r.mAf.slice(2, 23))}/${Math.max(...r.mTf.slice(2, 23))}\n  Om ${fmt(r.d.Om)}\n  y0 ${fmt(r.d.y0)}`);
}
