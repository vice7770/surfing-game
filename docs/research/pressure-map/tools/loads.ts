/**
 * Dev only: a stored ride's states (`record.ts`) as loads, step by step: the drawn surfer's joints (`draw-top-2026-12-30/tools/lay.ts`), the engine's force
 * under the feet, and `bodyLoad.ts` over them, smoothed by a bell of 0.05 s.
 *   node loads.mjs <states.json> <out.json> [body.glb] [front share 'engine' | 'clip']
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { lay } from '../../draw-top-2026-12-30/tools/lay';
import { BODY_MASS, PLACES, WORKS, alongFoot, bodyCentre, bodyLoads, settledForce, smoothed, soleAt, type V } from '../../../../src/scene/rig/bodyLoad';

const [file, out, body = 'public/assets/surfers/new/surfer5.glb'] = process.argv.slice(2);
// The drawing's switches that `lay` does not read by itself: as this ride's own address says, or a film's joints lie beside its surfer.
const states = JSON.parse(readFileSync(file, 'utf8')), asked = new URLSearchParams(states.address), switches = Object.fromEntries(['topBody', 'deepBody', 'restPose', 'snapArms'].flatMap((k) => (asked.get(k) ? [[k, asked.get(k)]] : [])));
const pictures = lay(file, { switches, body, filmed: true }), dt = 1 / 60;
const NAME: Record<string, string> = Object.fromEntries(PLACES.map((p) => [p, p.replace('knuckle', 'palm')]));
const frames = states.frames as any[];
const places = smoothed(pictures.map((p) => PLACES.flatMap((k) => p.at[NAME[k]])), dt);
// A ride kept before the force was written down (`draw-top-2026-12-30/tools/record.ts`): its size and its place are there, its way comes from the drawn body's own movement.
for (const [i, f] of frames.entries()) if (!f.force && f.cop && f.load) {
  const a = smoothedCentre(i), way = new Vector3(a[0], a[1] + 9.81, a[2]), deck = new Vector3(0, 1, 0).applyQuaternion(new Quaternion().fromArray(f.board.slice(3, 7)));
  f.force = way.multiplyScalar((f.load * BODY_MASS * 9.81) / Math.max(0.5, way.dot(deck))).toArray(); f.share = Math.min(1, Math.max(0, (f.cop[2] + 0.589) / 0.63)); f.com = [0, 0, 0]; f.water = [0, 0, 0];
}
const up = frames.map((f) => f.phase === 'standing' && f.force);
const feet = smoothed(frames.map((f) => [...(f.force ?? [0, 0, 0]), f.share ?? 0.5, ...(f.cop ?? [0, 0, 0]), ...(f.com ?? [0, 0, 0]), ...(f.water ?? [0, 0, 0])]), dt);
const standing = frames.find((f) => f.phase === 'standing')?.t ?? 0;
const rows = pictures.map((pic, i) => {
  if (!up[i]) return null;
  const f = feet.at[i], board = new Quaternion().fromArray(frames[i].board.slice(3, 7)), deck = new Vector3(0, 1, 0).applyQuaternion(board).toArray() as V, across = new Vector3(1, 0, 0).applyQuaternion(board).toArray() as V, middle = frames[i].board.slice(0, 3) as V;
  const p = places.at[i], centre = bodyCentre(p), at = [0, 1].map((s) => alongFoot(p, s as 0 | 1, deck, across, f[4], middle));
  // What pushes on the body besides the feet: whatever its drawn movement needs and the feet don't give, water and all, spread over the mass.
  const press = { force: [f[0], f[1], f[2]] as V, front: Math.min(1, Math.max(0, f[3])), along: [at[0].along, at[1].along] as const }, settled = settledForce(p, places.bend[i], press, deck, 0), force = process.env.RAW ? press.force : settled.force;
  const pull = smoothedCentre(i), gravity: V = [pull[0] - force[0] / BODY_MASS, pull[1] - force[1] / BODY_MASS, pull[2] - force[2] / BODY_MASS];
  const l = bodyLoads(p, places.bend[i], { ...press, force }, deck, 0, gravity);
  const off = [f[7] - centre[0], f[8] - centre[1], f[9] - centre[2]];
  const r = (x: number) => Math.round(x * 1e4) / 1e4, soles = [0, 1].map((s) => soleAt(p, s as 0 | 1, deck, 0.5).place);
  return {
    n: i, t: r(pic.t - standing), heading: r((Math.atan2(...(new Vector3(0, 0, 1).applyQuaternion(board).toArray().filter((_, k) => k !== 1) as [number, number])) * 180) / Math.PI), share: Object.fromEntries(WORKS.map((k) => [k, r(l.share[k])])), moment: Object.fromEntries(WORKS.map((k) => [k, Math.round(l.moment[k])])), way: l.way, feet: l.feet.map(r), load: r(l.load), front: r(f[3]), along: at.map((a) => r(a.along)), beyond: at.map((a) => r(a.beyond)), cop: [r(f[4]), r(f[6])],
    squeeze: Math.round(l.squeeze), gap: Math.round(l.gap), turned: r((settled.turned * 180) / Math.PI), engine: press.force.map(r), gravity: gravity.map(r), force: force.map(r), centre: centre.map(r), off: off.map(r), offBoard: new Vector3(...(off as [number, number, number])).applyQuaternion(board.clone().invert()).toArray().map(r), soles: soles.map((v) => v.map(r)),
    places: [...p].map(r), board: frames[i].board, as: pic.as, reserve: frames[i].reserve, held: frames[i].held,
  };
});
/** The acceleration of the drawn body's middle. */
function smoothedCentre(i: number): V {
  const c = (k: number) => bodyCentre(places.at[Math.min(places.at.length - 1, Math.max(0, k))]), [a, b, d] = [c(i - 1), c(i), c(i + 1)];
  return [0, 1, 2].map((k) => (a[k] - 2 * b[k] + d[k]) / (dt * dt)) as unknown as V;
}
writeFileSync(out, JSON.stringify({ name: states.name, stand: states.stand, fell: states.fell, cause: states.cause, places: PLACES, works: WORKS, rows }));
const ok = rows.filter(Boolean) as any[], mid = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
console.log(`${states.name}: ${ok.length} standing; load mean ${(ok.reduce((s, x) => s + x.load, 0) / ok.length).toFixed(3)}; engine's middle against the drawn one on the board, middle: ${[0, 1, 2].map((k) => (mid(ok.map((x) => x.offBoard[k])) * 100).toFixed(1)).join(' ')} cm; gap ${mid(ok.map((x) => x.gap))} N m; push turned by ${mid(ok.map((x) => x.turned)).toFixed(1)} deg; the rest's pull ${[0, 1, 2].map((k) => mid(ok.map((x) => x.gravity[k])).toFixed(2)).join(' ')}`);
