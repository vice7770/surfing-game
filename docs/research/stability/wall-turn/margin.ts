/**
 * Whether a fall that the game calls in the turn at the top is a real one (LINE.md, 27 December): the fall test (`HumanBalance.capture`) asked again, step by step, with other readings of the force that the board and the body feel together: as the game reads it (a low pass of 0.1 s on the deck's axes), as it is
 * in that tick, through a low pass of 0.02 s, and its true mean over the 0.15 s that follow, in the world's axes (what the test means by a force that stays as it is) and on the deck's own turning axes. What the hips can still catch goes with the force, as in the game. And what the soles do meanwhile.
 *   env ADDRESS=<file> SEA=… WHO=… KEEPWAVE=… SWELL=… SEED=… RIDE=<jsonl>:<line> [FROM=-0.05 TILL=0.35 (s from the highest nose) AHEAD=0.15 SOON=0.02] node margin.mjs
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { answered, bench } from './answers';
import { exactSea } from './exactSea';
import { SNAP, snapOf } from './snap';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

type V = [number, number, number];
interface Step { k: number; h: number; o: V; v: V; f: V; edge: [number, number, number]; reach: [number, number]; load: number; m: V; q: [number, number, number, number]; a: V; cop: number; copZ: number; grip: number; knee: number; limit: string; lean: number }
const E = process.env, len = (a: V): number => Math.hypot(...a);
/** The test itself, signed: how much is left of the way to the last place that can be caught, across and along, and by how much the point is past it, m; `falls`: as the game calls it. */
export function read(s: Step, f: V): { margin: number; way: 'across' | 'along'; past: number; falls: boolean } {
  const g = len(f), n: V = g > 1e-6 ? [f[0] / g, f[1] / g, f[2] / g] : [0, 1, 0], { o, v, edge: [half, front, back] } = s, height = Math.max(0.2, o[0] * n[0] + o[1] * n[1] + o[2] * n[2]), omega = Math.sqrt(Math.max(0.5, g) / height), up = v[0] * n[0] + v[1] * n[1] + v[2] * n[2], share = Math.sqrt(Math.max(0.5, len(s.f)) / Math.max(0.5, g)), rx = s.reach[0] * share, rz = s.reach[1] * share;
  const px = o[0] - height * n[0], pz = o[2] - height * n[2], x = px + (v[0] - up * n[0]) / omega, z = pz + (v[2] - up * n[2]) / omega, mx = 1 - Math.abs(x) / (half + rx), mz = z >= 0 ? 1 - z / (front + rz) : 1 + z / (back + rz);
  return { margin: Math.min(mx, mz), way: mx <= mz ? 'across' : 'along', past: mx <= mz ? Math.abs(x) - half - rx : z >= 0 ? z - front - rz : -z - back - rz, falls: (Math.abs(x) > half + rx || (z >= 0 ? z > front + rz : -z > back + rz)) && (Math.abs(px) > half || pz > front || -pz > back) };
}
function run(): void {
  exactSea(); const [file, line] = E.RIDE!.split(':'), one = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[Number(line)], o = rideOf(one.spec), w = wallOf(one), top = snapOf(answered(o, w, undefined, { soft: true, stay: 0.6 }).rows, undefined, { ...SNAP, bySeen: true })!.t, FROM = Number(E.FROM ?? -0.05), TILL = Number(E.TILL ?? 0.35), AHEAD = Number(E.AHEAD ?? 0.15), SOON = Number(E.SOON ?? 0.02);
  const b = bench(o, w), rider = b.run.session.rider as Any, { board } = b.run.session, { human } = rider, test = human.capture, list: Step[] = [], total = board.mass + rider.mass; let k = 0, was: V | undefined;
  human.capture = (offset: Any, velocity: Any, felt: Any, half: number, front: number, back: number, reachX: number, reachZ: number, load: number, h: number): Any => {
    const p = rider.pairMomentum, m: V = [p.x, p.y, p.z], q = board.orientation, a: V = was ? [(m[0] - was[0]) / (h * total), (m[1] - was[1]) / (h * total) + 9.81, (m[2] - was[2]) / (h * total)] : [0, 9.81, 0]; was = m; const at = rider.position, c = rider.baseWorld;
    list.push({ k, h, o: [offset.x, offset.y, offset.z], v: [velocity.x, velocity.y, velocity.z], f: [felt.x, felt.y, felt.z], edge: [half, front, back], reach: [reachX, reachZ], load, m, q: [q.x, q.y, q.z, q.w], a, cop: rider.contact.centreOfPressure.x, copZ: rider.contact.centreOfPressure.z, grip: rider.frictionUsed, knee: rider.kneeUsed, limit: rider.limit, lean: (Math.acos(Math.max(-1, Math.min(1, (at.y - c.y) / Math.hypot(at.x - c.x, at.y - c.y, at.z - c.z)))) * 180) / Math.PI });
    return test(offset, velocity, felt, half, front, back, reachX, reachZ, load, h);
  };
  const last = Math.round((top + TILL + AHEAD + 0.05) / STEP); for (k = 1; k <= last; k += 1) b.step();
  // Every force on the deck's axes as it stands at a step.
  const turn = new Quaternion(), vec = new Vector3(), onto = (s: Step, f: V): V => { vec.set(...f).applyQuaternion(turn.set(...s.q).invert()); return [vec.x, vec.y, vec.z]; }, own = list.map((s) => onto(s, s.a)), soon: V[] = []; own.forEach((f, i) => { const y = 1 - Math.exp(-list[i].h / SOON), a = soon[i - 1] ?? f; soon.push([0, 1, 2].map((c) => a[c] + (f[c] - a[c]) * y) as V); });
  const mean = (from: number, till: number, f: (i: number) => V): V => { const s: V = [0, 0, 0]; let t = 0; for (let i = from; i < till; i += 1) { const x = f(i), h = list[i].h; t += h; for (let c = 0; c < 3; c += 1) s[c] += x[c] * h; } return s.map((x) => x / Math.max(1e-9, t)) as V; };
  const clock: number[] = []; list.reduce((t, s, i) => (clock[i] = t + s.h), 0); const later = list.map((_, i) => { let j = i; while (j < list.length && clock[j] < clock[i] + AHEAD) j += 1; return j; }), first = new Map<number, number>(), end = new Map<number, number>(); list.forEach((s, i) => { if (!first.has(s.k)) first.set(s.k, i); end.set(s.k, i + 1); });
  console.log(`${E.RIDE}: s from the highest nose | on the feet, body weights | as the game reads it: margin, past by cm | as it is in the tick | low pass ${SOON} s | true mean of the next ${AHEAD} s, world's axes | the same, deck's axes | felt by the game, true mean, m/s2 | centre of pressure across (edge), along, cm | grip used | knees used | sole at its edge, of steps | cut for grip, knees`); const all: number[] = [], bad: string[] = [];
  for (let n = Math.round((top + FROM) / STEP); n <= Math.round((top + TILL) / STEP); n += 1) {
    const ids = list.map((s, i) => (s.k === n ? i : -1)).filter((i) => i >= 0); if (!ids.length) continue; const loaded = ids.filter((i) => list[i].load >= 0.2), t = (n * STEP - top).toFixed(2), loads = ids.map((i) => list[i].load); if (!loaded.length) { console.log(`  ${t} | ${Math.min(...loads).toFixed(2)}-${Math.max(...loads).toFixed(2)} | the test sleeps`); continue; }
    const worst = (f: (i: number) => V): ReturnType<typeof read> => loaded.map((i) => read(list[i], f(i))).reduce((a, x) => (x.margin < a.margin ? x : a)), tell = (x: ReturnType<typeof read>): string => `${x.margin.toFixed(2)} ${x.way}${x.past > 0 ? ` +${(x.past * 100).toFixed(0)} cm${x.falls ? ' FALLS' : ''}` : ''}`, tick = mean(first.get(n)!, end.get(n)!, (i) => own[i]);
    const world = (i: number): V => onto(list[i], mean(i, later[i], (j) => list[j].a)), deck = (i: number): V => mean(i, later[i], (j) => own[j]), g = worst((i) => list[i].f), m = worst(world), i0 = loaded[loaded.length >> 1], s = list[i0], most = (f: (x: Step) => number): number => Math.max(...loaded.map((i) => f(list[i]))), slip = loaded.filter((i) => list[i].limit === 'slip').length, hard = loaded.filter((i) => list[i].limit === 'impact').length;
    all.push(m.margin); if (slip || hard) bad.push(t);
    console.log(`  ${t} | ${Math.min(...loads).toFixed(2)}-${Math.max(...loads).toFixed(2)} | ${tell(g)} | ${tell(worst(() => tick))} | ${tell(worst((i) => soon[i]))} | ${tell(m)} | ${tell(worst(deck))} | ${len(s.f).toFixed(1)}, ${len(world(i0)).toFixed(1)} | ${(s.cop * 100).toFixed(0)} (${(s.edge[0] * 100).toFixed(0)}), ${(s.copZ * 100).toFixed(0)} | ${most((x) => x.grip).toFixed(2)} | ${most((x) => x.knee).toFixed(2)} | ${loaded.filter((i) => list[i].limit === 'tip').length}/${ids.length} | ${slip}, ${hard}`);
  }
  console.log(`with the true mean force the margin is ${Math.min(...all).toFixed(2)} at the least; ticks with a force cut for grip or knees: ${bad.length ? bad.join(' ') : 'none'}`);
}
if (/margin\w*\.mjs$/.test(process.argv[1] ?? '')) run();
