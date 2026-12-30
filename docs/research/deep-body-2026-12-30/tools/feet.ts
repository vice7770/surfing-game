/** Dev only: how both drawn feet stand on the deck in the turn at the top, picture by picture: `feet.mjs <states…>`, with `SWITCHES`, `BODIES`, `FROM`, `TO` (s after the stand). */
import '../../../../scripts/stability-location';
import { lay, statesOf } from '../../draw-top-2026-12-30/tools/lay';

const from = +(process.env.FROM ?? 10.9), to = +(process.env.TO ?? 11.25), every = +(process.env.EVERY ?? 4), f = (x: number, d = 0) => x.toFixed(d).padStart(5);
console.log('s | foot | sole on the deck: toes up, big toe up | toes on the deck | ankle: shin over the toes, shin to the outside | heel, ball over their place cm | load');
for (const file of process.argv.slice(2)) for (const b of (process.env.BODIES ?? '1').split(',')) {
  const { stand, frames, stance } = statesOf(file), t0 = frames[0].t + stand;
  console.log(`${file.split('/').at(-1)!.split('.')[0]} surfer${b}`);
  lay(file, { body: `public/assets/surfers/new/surfer${b}.glb`, switches: JSON.parse(process.env.SWITCHES ?? '{}') } as any).filter((p) => p.t - t0 >= from - 1e-6 && p.t - t0 <= to + 1e-6).forEach((p, n) => {
    if (n % every) return;
    for (const i of stance === 'goofy' ? [1, 0] : [0, 1]) { const k = p.foot[i]; console.log(`${f(p.t - t0, 2)} | ${i === (stance === 'goofy' ? 1 : 0) ? 'front' : 'rear '} | ${f(k.tip)} ${f(k.roll)} | ${f(k.toes)} | ${f(k.over)} ${f(k.out)} | ${f(k.heel * 100, 1)} ${f(k.ball * 100, 1)} | ${f(p.load, 1)}`); }
  });
}
