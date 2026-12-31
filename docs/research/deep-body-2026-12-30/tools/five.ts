/**
 * Dev only: the five surfers in the deep turns that hold: of every ride given, the pictures with weight on the feet, the body `LEAN` (40) degrees over or more and the hips at least 0.2 m over the water, today and with SWITCH (deepBody=on):
 * how far the rear palm, its fingertips, the rear elbow and the rear knee are under the water, cm (middle and deepest; minus is over), and how far the drawn palm is from the depth of the ride's own hand where that one is at the water.
 * Args: states files; BODIES.
 */
import '../../../../scripts/stability-location';
import { Vector3 } from 'three';
import { lay, statesOf } from '../../draw-top-2026-12-30/tools/lay';
const [key, value] = (process.env.SWITCH ?? 'deepBody=on').split('='), least = Number(process.env.LEAN ?? 40), PARTS = ['palm', 'tip', 'elbow', 'knee'];
const mid = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : Number.NaN; }, f = (x: number) => (Number.isFinite(x) ? x.toFixed(0) : '-').padStart(4);
console.log('body | pictures of rides |        palm |         tip |       elbow |        knee | palm off the ride\'s own hand | hip or ankle moved, mm');
for (const n of (process.env.BODIES ?? '1,2,3,4,5').split(',')) {
  const all: Record<string, Record<string, number[]>> = { today: {}, new: {} }; let rides = 0, count = 0, moved = 0;
  for (const file of process.argv.slice(2)) {
    const kept = statesOf(file), touch = new Map<number, number[]>(kept.frames.map((f: any) => [f.t, f.touch])), rear = kept.stance === 'goofy' ? 'left' : 'right', body = `public/assets/surfers/new/surfer${n}.glb`, A = lay(file, { body }), B = lay(file, { body, switches: { [key]: value } });
    const use = A.map((_, i) => i).filter((i) => A[i].phase === 'standing' && A[i].load > 0.05 && A[i].legs >= least && A[i].under && Math.max(A[i].under!['hip left'], A[i].under!['hip right']) < -0.2);
    if (use.length) rides += 1; count += use.length;
    for (const [name, P] of [['today', A], ['new', B]] as const) for (const i of use) {
      for (const part of PARTS) (all[name][part] ??= []).push(P[i].under![`${part} ${rear}`] * 100);
      const own = P[i].ride2!.hands[rear === 'left' ? 0 : 1], reach = touch.get(P[i].t)?.[rear === 'left' ? 0 : 1] ?? 0;
      if (reach > 0.95) (all[name].own ??= []).push((P[i].under![`palm ${rear}`] - own) * 100);
    }
    if (process.env.WORSE) for (const i of use) if (B[i].under![`knee ${rear}`] - A[i].under![`knee ${rear}`] > 0.005) console.log('  worse', file.split('/').at(-1), (A[i].t - kept.frames[0].t - kept.stand).toFixed(2), 'lean', A[i].legs.toFixed(0), 'knee', (A[i].under![`knee ${rear}`] * 100).toFixed(1), '->', (B[i].under![`knee ${rear}`] * 100).toFixed(1));
    for (const i of use) for (const k of ['hip', 'ankle']) for (const s of ['left', 'right']) moved = Math.max(moved, new Vector3(...A[i].at[`${k} ${s}`]).distanceTo(new Vector3(...B[i].at[`${k} ${s}`])) * 1000);
  }
  for (const name of ['today', 'new']) console.log(`${n} ${name.padEnd(5)} | ${count} of ${rides} |${PARTS.map((p) => `${f(mid(all[name][p]))}, ${f(Math.max(...all[name][p]))}`).join(' |')} |${f(mid(all[name].own ?? []))}, most ${f(Math.max(...(all[name].own ?? []).map(Math.abs)))} | ${name === 'new' ? moved.toFixed(3) : ''}`);
}
