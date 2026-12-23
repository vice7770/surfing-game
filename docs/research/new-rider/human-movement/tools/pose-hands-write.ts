/**
 * The hands of a fitted clip as a table: `poses/hands-<movement>-clip<n>.json`; and the fit with those hands in it, for the sheets.
 *   env IN=<fit.json> OUT=<folder> FIT=<fit with hands.json> node dist/scripts/pose-hands-write.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { NAMES, REST_WORLD, qinv, qmul, type Q, type V } from './pose-body';
import { CLIPS } from './pose-clips';
import { fitHands, handRange } from './pose-hands';
import { measures } from './pose-measures';
import { PALMS } from './pose-palms';

const fit = JSON.parse(readFileSync(process.env.IN!, 'utf8')), clip = CLIPS[fit.clip];
const xs = fit.xs.map((x: number[]) => new Float64Array(x)) as Float64Array[], ts = fit.pics.map((p: any) => p.t) as number[];
const r = (v: number, d = 0) => Number(v.toFixed(d)) + 0;
const bent = (a: number[], b: number[], c: number[]) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]); return Math.abs((((v - u) * 180) / Math.PI + 540) % 360 - 180); };
const rows = fit.frames.map(measures) as Record<string, number>[];
const out: any = {
  about: 'Each hand against its forearm. Read with POSES.md, "Hands".', movement: clip.movement, clip: Number.parseInt(fit.clip, 10),
  units: {
    twist: 'the forearm about itself: 0 thumb up when the forearm is level in front, + palm down, - palm up', bend: '+ toward the palm, - toward the back of the hand', side: '+ toward the thumb, - toward the little finger',
    off: 'one usual error of twist, bend, side, the arm taken as right', sure: 'twist, bend, side: 2 seen, 1 less, 0 a guess', palmRead: 'the palm\'s way was read in this picture', fits: 'every bend that puts the finger tips as near to their mark, with a usual twist and side', seen: 'the angle between forearm and hand in the picture itself, from the marks',
    elbow: 'inside angle, 180 straight', height: '% of body height, the wrist over the feet', turns: 'the bones forearm and hand against their parents, x y z w: in place of the ones in the movement\'s own table',
  },
  pictures: ts.map((t, k) => ({ t: r(t, 3), ...(fit.video ? { video: fit.video[k] } : {}) })),
};
fit.hands = ts.map(() => ({}));
for (const [i, s, name] of [[0, 'F', 'front'], [1, 'R', 'rear']] as const) {
  const tips = fit.pics.map((p: any) => p.p[`fingers${s}`]);
  const palms = PALMS[fit.clip][s].map(([t, w, sd]) => [t, fit.mirrored ? ([-w[0], w[1], w[2]] as V) : w, sd]) as [number, V, number][];
  const hs = fitHands(xs, ts, tips, palms, fit.size, i);
  const k0 = NAMES.length === 24 ? 6 + 9 * i : 0; // shoulder, arm, forearm, hand, knuckle
  hs.forEach((h, t) => {
    const p = fit.pics[t].p, mark = tips[t], range = handRange(xs[t], mark, fit.size, i), read = palms.some((q) => Math.abs(q[0] - ts[t]) < 0.026), near = palms.some((q) => Math.abs(q[0] - ts[t]) < 0.11);
    const world = (n: number): Q => fit.frames[t].world[n];
    const fore = qmul(h.fore, REST_WORLD[k0 + 2]), hand = qmul(h.hand, REST_WORLD[k0 + 3]);
    const local = [qmul(qinv(world(k0 + 1)), fore), qmul(qinv(fore), hand)];
    fit.frames[t].local[k0 + 2] = local[0]; fit.frames[t].local[k0 + 3] = local[1];
    const known = (e: number, seen: boolean, a: number, b: number) => (!seen || e > b ? 0 : e <= a && mark?.[2] === 2 ? 2 : 1);
    const sure = [near && h.off[0] <= 35 ? 1 : 0, known(h.off[1], !!mark, 12, 20), known(h.off[2], !!mark, 0, 9)];
    fit.hands[t][s] = { tip: h.tip, palm: h.palmWay, sure };
    out.pictures[t][name] = {
      twist: r(h.twist), bend: r(h.bend), side: r(h.side), off: h.off.map((v) => r(v)), sure, ...(read ? { palmRead: true } : {}), ...(range ? { fits: range.usual.bend } : {}),
      ...(mark && p[`elbow${s}`] && p[`wrist${s}`] ? { seen: r(bent(p[`elbow${s}`], p[`wrist${s}`], mark)) } : {}),
      elbow: r(rows[t][`${name} elbow`]), height: r(rows[t][`${name} hand height`] * 100), turns: local.map((q) => q.map((v) => r(v, 4))),
    };
  });
  const c = (of: number, n: number) => out.pictures.filter((p: any) => p[name].sure[of] === n).length, all = tips.map((m: any, t: number) => handRange(xs[t], m, fit.size, i)).filter(Boolean) as NonNullable<ReturnType<typeof handRange>>[];
  console.log(`${clip.movement} ${fit.clip} ${name}: tips seen ${all.length} of ${ts.length}, palm read ${palms.length}; any twist -80 to 80 fits in ${all.filter((a) => a.free.twist[0] === -80 && a.free.twist[1] === 80).length}; bend sure 2/1/0 ${c(1, 2)}/${c(1, 1)}/${c(1, 0)}, twist 1/0 ${c(0, 1)}/${c(0, 0)}`);
  console.log('   ', out.pictures.filter((_: any, t: number) => t % 2 === 0).map((p: any) => `${p.t.toFixed(2)}:${p[name].twist}/${p[name].bend}/${p[name].side}(${p[name].off[0]},${p[name].off[1]})${p[name].palmRead ? '*' : ''}`).join(' '));
}
writeFileSync(`${process.env.OUT}/hands-${clip.movement}-clip${out.clip}.json`, JSON.stringify(out, null, 1).replace(/\[\s+([^\][{}]*?)\s+\]/g, (_, c) => `[${c.replace(/\s+/g, ' ')}]`));
writeFileSync(process.env.FIT!, JSON.stringify(fit));
