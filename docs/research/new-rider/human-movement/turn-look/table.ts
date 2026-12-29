/**
 * The table beside the readers': every stored ride drawn today's way (and with `NEW=1` with `?turnBody=clips`), measured where the ride's own body leans furthest into the low turn and into the turn back.
 * Env: IN (files of `ride.ts` without their ends, by commas), OUT (`.jsonl`: one line a ride, turn and drawing), BODY (surfer1), ONLY (a part of a plan's name), NEW, SERIES=1 (every third picture's numbers too).
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { rides, type Taped } from './frames';
import { Drawing, setSwitches, type Row } from './drawn';

const E = process.env, OUT = E.OUT!;
writeFileSync(OUT, '');
/** The turns of a plan: from the stick's going out to a third of a second after it is let go, and which way (+: the board's left). */
function turnsOf(ride: Taped): { kind: 'low' | 'back'; from: number; to: number; way: number }[] {
  const moves = ride.plan.stick as [number, number, number][], out: { kind: 'low' | 'back'; from: number; to: number; way: number }[] = [];
  moves.forEach(([from, place], i) => { if (place !== 0) out.push({ kind: out.length === 0 ? 'low' : 'back', from, to: (moves[i + 1]?.[0] ?? ride.plan.ends) + 0.3, way: -Math.sign(place) }); });
  return out;
}
let count = 0;
for (const ride of rides(E.IN!.split(','), (r) => !E.ONLY || r.name.includes(E.ONLY))) {
  count += 1;
  for (const drawing of E.NEW ? ['today', 'new'] : ['today']) {
    setSwitches(drawing === 'new' ? ({ turnShape: 'clips' } as never) : {});
    const d = new Drawing(ride, E.BODY ?? 'surfer1'), all: Row[] = [];
    for (let i = 0; i < ride.count; i += 1) { d.step(i); all.push(d.measure(i)); }
    for (const { kind, from, to, way } of turnsOf(ride)) {
      const within = all.map((r, i) => ({ r, i })).filter(({ r }) => r.phase === 'standing' && r.t >= from && r.t <= to && (ride.fell === null || r.t < ride.fell - 0.1));
      if (within.length < 12) continue;
      const { r, i } = within.reduce((a, b) => (way * b.r.ride > way * a.r.ride ? b : a));
      const inside = way > 0 ? 0 : 1, front = ride.stance === 'regular' ? 0 : 1, half = within.filter(({ r: q }) => Math.abs(q.t - r.t) <= 0.15);
      appendFileSync(OUT, `${JSON.stringify({ swell: ride.swell, seed: ride.seed, wave: ride.wave, stance: ride.stance, name: ride.name, turn: kind, side: (way > 0) === (ride.stance === 'regular') ? 'heels' : 'toes', drawing, fell: ride.fell, i, t: r.t, begun: r.t - from,
        ride: way * r.ride, roll: way * r.roll, hips: way * r.hips, head: way * r.head, trunk: way * r.trunk, trunkNose: r.trunkNose, trunkAll: r.trunkAll, water: way * r.water, handIn: r.hands[inside], handOut: r.hands[1 - inside], hip: r.hipWater, crown: r.crownWater, front: r.knees[front], rear: r.knees[1 - front],
        speed: r.speed, through: r.through, load: r.load, pull: Math.max(...half.map(({ r: q }) => way * q.pull)), reserve: r.reserve, seen: Object.fromEntries(Object.entries(r.seen).map(([k, v]) => [k, v.map((x) => way * x)])), headMost: Math.max(...within.map(({ r: q }) => way * q.head)), handLeast: Math.min(...within.map(({ r: q }) => q.hands[inside])),
        ...(E.SERIES ? { series: all.filter((_, k) => k % 3 === 0).map((q) => [q.t, q.steer, way * q.ride, way * q.roll, way * q.hips, way * q.head, way * q.trunk, q.trunkNose, q.hands[inside], q.hands[1 - inside], q.knees[front], q.knees[1 - front], q.pull * way, q.lift].map((x) => Number(x.toFixed(3)))) } : {}) })}\n`);
    }
  }
}
console.log(count, 'rides drawn');
