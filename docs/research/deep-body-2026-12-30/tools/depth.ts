/**
 * Dev only: how far under the water, as the page draws it, the drawn surfer's hands, elbows, knees and feet are, by how far the body leans (the line from the feet to the hips from plumb).
 * Of the pictures standing with weight on the feet: the middle, the deepest, and how many of 100 are more than 2 cm under, cm square to the surface; + under. The inside hand is the one nearer the water.
 * Args: states files. PLANS: {name: Plan} as JSON; EACH=1 a line a ride; ROWS="from,to[,every]" (s after the stand) picture by picture; BODY (surfer1).
 */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Picture, type Plan } from '../../draw-top-2026-12-30/tools/lay';
const PLANS = Object.entries(JSON.parse(process.env.PLANS ?? '{"today":{}}') as Record<string, Plan>).map(([name, plan]): [string, Plan] => [name, process.env.BODY ? { body: `public/assets/surfers/new/${process.env.BODY}.glb`, ...plan } : plan]), BINS = [[0, 30], [30, 40], [40, 50], [50, 60], [60, 90]], PARTS = ['palm', 'tip', 'elbow', 'knee', 'ankle'];
type Row = { lean: number; [part: string]: number };
const rowsOf = (file: string, plan: Plan): (Row & { p: Picture })[] => {
  const { stance, frames } = statesOf(file), front = (stance ?? 'regular') === 'regular' ? 'left' : 'right', rear = front === 'left' ? 'right' : 'left';
  return lay(file, plan).filter((p) => p.under && p.phase === 'standing' && p.load > 0.05).map((p) => {
    const u = p.under!, inside = u['palm left'] > u['palm right'] ? 'left' : 'right';
    return {
      p, lean: p.legs, 'inside palm': u[`palm ${inside}`], 'inside tip': u[`tip ${inside}`], 'inside elbow': u[`elbow ${inside}`], 'inside shoulder': u[`shoulder ${inside}`], 'front knee': u[`knee ${front}`], 'rear knee': u[`knee ${rear}`], 'front ankle': u[`ankle ${front}`], 'rear ankle': u[`ankle ${rear}`], hips: u.hips,
      'ride hand': p.ride2!.hands[inside === 'left' ? 0 : 1], 'in water': p.ride2!.reach ?? Number.NaN, rearIn: inside === rear ? 1 : 0, touch: frames[p.n].touch?.[inside === 'left' ? 0 : 1] ?? 0,
    } as Row & { p: Picture };
  });
};
const cm = (x: number) => (Number.isFinite(x) ? (x * 100).toFixed(0) : '-').padStart(4), mid = (x: number[]) => x.filter(Number.isFinite).sort((a, b) => a - b)[Math.floor(x.filter(Number.isFinite).length / 2)] ?? Number.NaN;
const OF = ['inside palm', 'inside tip', 'inside elbow', 'front knee', 'rear knee', 'front ankle', 'rear ankle', 'hips', 'ride hand', 'in water'];
const files = process.argv.slice(2);
if (process.env.ROWS) {
  const [from, to, every = 3] = process.env.ROWS.split(',').map(Number);
  for (const file of files) for (const [name, plan] of PLANS) {
    const { stand, frames } = statesOf(file); console.log(`${file.split('/').at(-1)} ${name}: s, lean, deck, nose | ${OF.join(', ')} | rear hand inside, touch`);
    for (const r of rowsOf(file, plan).filter((r, i) => i % every === 0 && r.p.t - frames[0].t - stand >= from && r.p.t - frames[0].t - stand <= to)) console.log(`${(r.p.t - frames[0].t - stand).toFixed(2)} ${r.lean.toFixed(0).padStart(3)} ${r.p.deck.toFixed(0).padStart(3)} ${r.p.nose.toFixed(0).padStart(3)} | ${OF.map((k) => cm(r[k])).join('')} | ${r.rearIn} ${r.touch.toFixed(2)}`);
  }
} else for (const [name, plan] of PLANS) {
  const rides = files.map((f) => rowsOf(f, plan)), table = (title: string, rows: Row[]) => {
    console.log(`\n${name}, ${title}: ${rows.length} pictures\nlean      n | ${OF.map((k) => k.replace('inside', 'in').padStart(16)).join('')}`);
    for (const [a, b] of BINS) { const at = rows.filter((r) => r.lean >= a && r.lean < b); if (at.length) console.log(`${a}-${b}`.padEnd(6) + `${at.length}`.padStart(5) + ' | ' + OF.map((k) => { const v = at.map((r) => r[k]).filter(Number.isFinite); return (v.length ? `${cm(mid(v))}/${cm(Math.max(...v))}/${(100 * v.filter((x) => x > 0.02).length / v.length).toFixed(0).padStart(3)}` : '-').padStart(16); }).join('')); }
  };
  if (process.env.EACH) rides.forEach((r, i) => table(files[i].split('/').at(-1)!.replace('.states.json', ''), r));
  table('all', rides.flat());
}
