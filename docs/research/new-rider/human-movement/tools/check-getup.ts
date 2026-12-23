/**
 * Draws recorded get-ups (`record-rides.ts`, `LEAD=2`) at many picture rates and measures them against the same get-up drawn at the ride's own
 * 60 steps a second: how far a foot, a knee, a hand is from where that drawing has it at the same moment; and, in the 60-a-second drawing, whether
 * the feet and the front knee come the way the clips' do.
 *
 *   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/check-getup.ts -o dist/scripts/check-getup.mjs --format esm --platform node
 *   env IN=<rides.json> [BODY=clips] [ONLY=<script,...>] [RATES=240,120,30,20,uneven,short,50,100] [EVERY=3] [LIST=1] node dist/scripts/check-getup.mjs
 * `uneven`: pictures 4 to 40 ms apart, drawn from a fixed seed; `short`, `50`, `100`: one picture of 0.03, 50 or 100 ms, at every `EVERY`th step
 * of the push and the landing. `FROM`, `TO`: the moments compared, s from the stand (−1.25 to 1); `LIST=1`: every ride's own numbers.
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { BOARD_CENTRE, deckAt, railHalfWidth } from '../../../../../src/scene/rig/boardDeck';
import { GET_UP } from '../../../../../src/scene/rig/getUp';
import { readGlbSkeleton } from '../../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../../src/scene/rig/posedBody';
import { LANDING_TIME } from '../../../../../src/physics/AttachedRider';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { between, play, setRise, setSwitches } from './play';

const data = JSON.parse(readFileSync(process.env.IN!, 'utf8'));
setSwitches(process.env.BODY);
// Other numbers tried without building anew: `SET=hips.high=0.4,feet.lift.front=0.1`.
for (const [path, value] of (process.env.SET ?? '').split(',').filter(Boolean).map((x) => x.split('='))) {
  const keys = path.split('.');
  const of = keys.slice(0, -1).reduce((o: any, k) => o[k], GET_UP);
  if (!(keys.at(-1)! in of)) throw new Error(path);
  of[keys.at(-1)!] = Number(value);
}
const only = process.env.ONLY?.split(',');
const rates = (process.env.RATES ?? '240,120,30,20,uneven,short,50,100').split(',');
const every = Number(process.env.EVERY ?? 3);
const FROM = Number(process.env.FROM ?? -1.25);
const TO = Number(process.env.TO ?? 1);
const bytes = readFileSync(process.env.GLB ?? 'public/assets/surfers/surfer1.glb');
const STEP = 1 / 60;
/** The push and the landing, s before the stand. */
const UP = 1.2;
const PARTS = { ankle: BONES.foot, toe: BONES.toe, knee: BONES.leg, hand: BONES.hand, elbow: BONES.foreArm } as const;
const SIDES = ['left', 'right'] as const;
const NAMES = [...Object.values(PARTS).flatMap((p) => SIDES.map((s) => p[s])), BONES.head, ...SIDES.map((s) => BONES.upLeg[s]), BONES.hips, ...SIDES.map((s) => BONES.arm[s])];
const at = (part: keyof typeof PARTS, side: 'left' | 'right') => NAMES.indexOf(PARTS[part][side]);
const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
/** How the skeleton rests: each drawing starts from it, as the rig is measured on it. */
const rest = [...bones.values()].map((bone) => ({ bone, turn: bone.quaternion.clone(), place: bone.position.clone() }));

/** How far the back is rounded, degrees: the pelvis's line over the deck less the upper spine's, each its own up at rest. */
const ups = [BONES.hips, BONES.spine[2]].map((name) => new Vector3(0, 1, 0).applyQuaternion(bones.get(name)!.getWorldQuaternion(new Quaternion()).invert()));
const turned = new Quaternion();
const upLine = new Vector3();
function rounded(toBoard: Quaternion): number {
  const [pelvis, chest] = [BONES.hips, BONES.spine[2]].map((name, i) => {
    upLine.copy(ups[i]).applyQuaternion(bones.get(name)!.getWorldQuaternion(turned)).applyQuaternion(toBoard);
    return Math.atan2(upLine.y, upLine.z);
  });
  return ((pelvis - chest) * 180) / Math.PI;
}

/** A finger's or a palm's half thickness, m. */
const FLESH = 0.01;
/** A hand's joints and fingertips: how far inside the rail its outermost is, less the flesh round it, and how high its lowest is over the deck's, m. */
const HANDS = SIDES.map((s) => [bones.get(BONES.hand[s])!, ...[...bones.values()].filter((b) => b.name.startsWith(BONES.hand[s]) && b.name !== BONES.hand[s])]);
function palms(board: Vector3, inverse: Quaternion): { inside: number; over: number; who: string }[] {
  return HANDS.map((joints, i) => {
    const out = { inside: 9, over: 9, who: '' };
    for (const joint of joints) {
      const q = joint.getWorldPosition(new Vector3()).sub(board).applyQuaternion(inverse).add(BOARD_CENTRE);
      const inside = railHalfWidth(q.z) - q.x * (i ? -1 : 1) - FLESH;
      if (inside < out.inside) { out.inside = inside; out.who = joint.name.replace(BONES.hand[SIDES[i]], ''); }
      out.over = Math.min(out.over, q.y - deckAt(q.z));
    }
    return out;
  });
}

type Picture = { t: number; phase: string; place: number[][]; pitch: number; round: number; palms: ReturnType<typeof palms> };
/** The ride drawn at these moments (s from the stand): each part's place on the board. */
function draw(ride: any, moments: number[]): Picture[] {
  for (const { bone, turn, place } of rest) { bone.quaternion.copy(turn); bone.position.copy(place); }
  bones.get(BONES.hips)!.updateMatrixWorld(true);
  const body = new PosedBody(bones);
  const motion = new RiderMotion();
  const state = createRiderVisualState();
  setRise(state, data.search);
  const inverse = new Quaternion();
  const v = new Vector3();
  return moments.map((t) => {
    play(state, motion, between(ride.frames, t + ride.stand), ride.frames);
    body.update(state);
    inverse.copy(state.boardQuaternion).invert();
    return { t, phase: state.phase, pitch: Math.asin(v.set(0, 0, 1).applyQuaternion(state.boardQuaternion).y), round: rounded(inverse), palms: palms(state.boardPosition, inverse), place: NAMES.map((n) => bones.get(n)!.getWorldPosition(v).sub(state.boardPosition).applyQuaternion(inverse).toArray()) };
  });
}

let seed = 7;
const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
/** The moments drawn at a rate: the ride's own steps until the push, the rate's from there. */
function moments(steps: number[], rate: string, slow?: number): number[] {
  const own = steps.filter((t) => t < -UP - 0.1);
  let t = own.at(-1)!;
  const out = [...own];
  const last = Math.min(TO, steps.at(-1)!);
  if (slow !== undefined) {
    const long = rate === 'short' ? 0.00003 : Number(rate) / 1000;
    for (const step of steps.filter((s) => s >= -UP - 0.1 && s <= last)) if (step <= slow + 1e-6) out.push(step); else if (step > slow + long + (rate === 'short' ? 0 : 1e-6)) { if (out.at(-1)! <= slow + 1e-6) out.push(slow + long); out.push(step); }
    return out;
  }
  while (t < last - 1e-6) {
    t = Math.min(last, t + (rate === 'uneven' ? 0.004 + 0.036 * random() : 1 / Number(rate)));
    out.push(t);
  }
  return out;
}

const apart = (a: number[], b: number[], c: number[], s: number) => Math.hypot(...a.map((x, i) => x - (b[i] + (c[i] - b[i]) * s)));
const cm = (x: number) => (100 * x).toFixed(1).padStart(5);
const worst = new Map<string, Map<string, { off: number; t: number; ride: string }>>();
/** The way's own times (`GET_UP`), s from the stand: the hips up, the last hand off, each foot down. */
const UPON = { hips: GET_UP.hips.by - UP, leave: GET_UP.hands.leave - UP, rear: LANDING_TIME * (GET_UP.feet.rear - 1), front: LANDING_TIME * (GET_UP.feet.front - 1) };
const DEG = 180 / Math.PI;
/** What the clips' surfers do over the planted hands and after them (clips 33 and 52), the widest of all rides. */
const crouch = { trunk: [90, -90], round: [180, 0], bent: 0, knees: [180, 0], after: [180, 0], tall: [90, -90], arms: 1, palm: { front: 9, rear: 9 }, palmBy: '', ahead: -1, dip: 0, slack: 1, rise: [9, 0] };
const wider = (range: number[], x: number) => { range[0] = Math.min(range[0], x); range[1] = Math.max(range[1], x); };
const way = { out: 0, low: 1, step: 0, cross: 0, back: 0, under: 1, toes: 1 };
let count = 0;
const quick = new Map<string, { go: number; at: string; kick: number; kickAt: string }>();
const span = (range: number[], digits = 0) => range.map((x) => x.toFixed(digits)).join(' to ');
function crouchWords(c: typeof crouch): string {
  return `trunk ${span(c.trunk)} up, back rounded ${span(c.round)}, a leg over its foot no straighter than ${c.bent.toFixed(0)}, knees on the deck ${span(c.knees)}, inside the arms by ${cm(c.arms)}, front foot ahead of the hands ${cm(c.ahead)}, the front palm inside the rail by ${cm(c.palm.front)}, the rear one ${cm(c.palm.rear)} (${c.palmBy}); 0.15 s after the hands: knees ${span(c.after)}, trunk ${span(c.tall)}; the rise ${span(c.rise, 2)} s, dips ${cm(c.dip)}, slowest ${c.slack.toFixed(2)} of its mean`;
}
for (const ride of data.rides) {
  const short = Math.min(ride.fell ?? Infinity, ride.frames.at(-1).t) - ride.stand;
  if ((only && !only.includes(ride.script)) || short < Math.min(1, TO) - 0.02) continue;
  count += 1;
  const name = `${ride.script} ${ride.wave}`;
  const steps: number[] = ride.frames.map((f: any) => f.t - ride.stand).filter((t: number) => t >= -UP - 0.7 && t <= TO + 0.03);
  const base = draw(ride, steps);
  const near = (t: number) => { let i = Math.min(base.length - 2, Math.max(0, Math.floor((t - base[0].t) / STEP) - 1)); while (i < base.length - 2 && base[i + 1].t <= t) i += 1; return i; };
  const ends = base.at(-1)!.place;
  /** How low each part gets standing: a heel lifts in a turn. */
  const stands = NAMES.map((_, k) => Math.min(...base.filter((p) => p.t > 0.05).map((p) => p.place[k][1])));
  const front = ends[at('ankle', 'left')][2] > ends[at('ankle', 'right')][2] ? 'left' : 'right';
  const rear = front === 'left' ? 'right' : 'left';
  const label = NAMES.map((n) => { for (const [part, sides] of Object.entries(PARTS)) for (const s of SIDES) if ((sides as any)[s] === n) return `${s === front ? 'front' : 'rear'} ${part}`; return n.replace('mixamorig', ''); });
  // The furthest each part goes in one picture, and the hardest it starts or stops (how much further than in the picture before), at 60.
  base.forEach((p, i) => { if (i > 1 && p.t > -UP - 0.1 && p.t < TO) p.place.forEach((q, k) => {
    const [a, b] = [base[i - 1].place[k], base[i - 2].place[k]];
    const go = Math.hypot(...q.map((x, n) => x - a[n]));
    const kick = Math.hypot(...q.map((x, n) => x - 2 * a[n] + b[n]));
    const of = quick.get(label[k]) ?? { go: 0, at: '', kick: 0, kickAt: '' };
    if (go > of.go) { of.go = go; of.at = `${p.t.toFixed(2)} ${name}`; }
    if (kick > of.kick) { of.kick = kick; of.kickAt = `${p.t.toFixed(2)} ${name}`; }
    quick.set(label[k], of);
  }); });
  // The way itself, at 60.
  const toe = front === 'left' ? -1 : 1;
  const own = { out: 0, outAt: 0, low: 1, lowAt: 0, step: 0, stepAt: 0, cross: 0, back: 0, backAt: 0, under: 1, underAt: 0, toes: 1, toesAt: 0 };
  let side = 0;
  let furthest = -Infinity;
  base.forEach((p, i) => {
    if (p.t < -UP || p.t > 0.7) return;
    const [ankle, knee, hip] = [at('ankle', front), at('knee', front), NAMES.indexOf(BONES.upLeg[front])].map((k) => p.place[k]);
    if (Math.abs(knee[0]) > own.out && p.t < 0 && p.t >= -0.6) { own.out = Math.abs(knee[0]); own.outAt = p.t; }
    // Never lower than the foot it carries, once the foot is over the board.
    if (p.t > -0.5 && p.t < 0.3 && ankle[2] > -0.9 && knee[1] - ankle[1] < own.low) { own.low = knee[1] - ankle[1]; own.lowAt = p.t; }
    const line = ankle.map((x, k) => x - hip[k]);
    const s = line.reduce((sum, x, k) => sum + x * (knee[k] - hip[k]), 0) / line.reduce((sum, x) => sum + x * x, 0);
    const off = toe * (knee[0] - hip[0] - s * line[0]);
    if (Math.abs(off) > 0.03 && Math.sign(off) !== side) { if (side) own.cross += 1; side = Math.sign(off); }
    if (i > 0) for (const part of ['ankle', 'toe', 'knee'] as const) {
      const d = Math.hypot(...p.place[at(part, front)].map((x, k) => x - base[i - 1].place[at(part, front)][k]));
      if (part === 'knee' && d > own.step) { own.step = d; own.stepAt = p.t; }
    }
    if (p.t > -0.48) { furthest = Math.max(furthest, ankle[2]); if (furthest - ankle[2] > own.back) { own.back = furthest - ankle[2]; own.backAt = p.t; } }
    for (const s2 of SIDES) for (const part of ['ankle', 'toe'] as const) {
      const q = p.place[at(part, s2)];
      // Over the board: ahead of the tail; its height standing is the measure.
      if (q[2] < -0.85 || p.t < -0.48) continue;
      const down = q[1] - stands[at(part, s2)];
      if (part === 'ankle' && down < own.under) { own.under = down; own.underAt = p.t; }
      if (part === 'toe' && down < own.toes) { own.toes = down; own.toesAt = p.t; }
    }
  });
  // The crouch over the hands and after them.
  const mid = (p: Picture, names: { left: string; right: string }) => SIDES.map((s2) => p.place[NAMES.indexOf(names[s2])]).reduce((a, b) => a.map((x, k) => (x + b[k]) / 2));
  const bend = (p: Picture, s2: 'left' | 'right') => {
    const [a, k, b] = [p.place[NAMES.indexOf(BONES.upLeg[s2])], p.place[at('knee', s2)], p.place[at('ankle', s2)]];
    const [u, w] = [a, b].map((x) => x.map((c, i) => c - k[i]));
    return Math.acos(u.reduce((sum, c, i) => sum + c * w[i], 0) / Math.hypot(...u) / Math.hypot(...w)) * DEG;
  };
  const mine = { trunk: [90, -90], round: [180, 0], bent: 0, bentAt: 0, knees: [180, 0], after: [180, 0], tall: [90, -90], arms: 1, palm: { front: 9, rear: 9 }, palmBy: '', armsAt: 0, armsBy: '', ahead: -1, dip: 0, slack: 1, slackAt: 0, rise: [9, 0] };
  const heights: { t: number; y: number }[] = [];
  const trunks: string[] = [];
  for (const p of base) {
    const hip = mid(p, BONES.upLeg);
    const shoulder = mid(p, BONES.arm);
    // Up from the horizon, whatever the board does.
    const level = (Math.atan2(shoulder[1] - hip[1], shoulder[2] - hip[2]) + p.pitch) * DEG;
    if (p.t >= UPON.hips && p.t <= UPON.leave) {
      wider(mine.trunk, level); wider(mine.round, p.round);
      for (const s2 of SIDES) for (const s3 of SIDES) {
        // Seen from the nose, how far inside its line from shoulder to hand each knee is.
        const [knee, arm, hand] = [p.place[at('knee', s2)], p.place[NAMES.indexOf(BONES.arm[s3])], p.place[at('hand', s3)]];
        const down = Math.max(0, Math.min(1, (arm[1] - knee[1]) / (arm[1] - hand[1])));
        const inside = (s3 === 'left' ? 1 : -1) * (arm[0] + (hand[0] - arm[0]) * down - knee[0]);
        if (inside < mine.arms) { mine.arms = inside; mine.armsAt = p.t; mine.armsBy = `${s2 === front ? 'front' : 'rear'} knee, ${s3 === front ? 'front' : 'rear'} arm`; }
      }
      const [ankle, ball] = [p.place[at('ankle', front)], p.place[at('toe', front)]];
      if (p.t >= UPON.front) mine.ahead = Math.max(mine.ahead, (ankle[2] + ball[2]) / 2 - Math.min(...SIDES.map((s2) => p.place[at('hand', s2)][2])));
      // A foot under the hips on a leg this straight stands on it: the seat is too high.
      for (const s2 of SIDES) if (p.place[at('ankle', s2)][2] > p.place[NAMES.indexOf(BONES.upLeg[s2])][2] - 0.15 && bend(p, s2) > mine.bent) { mine.bent = bend(p, s2); mine.bentAt = p.t; }
    }
    for (const [who, s2] of [['front', front], ['rear', rear]] as const) {
      // Planted: the whole hand over the deck.
      const palm = p.palms[SIDES.indexOf(s2)];
      if (p.t >= GET_UP.hands.by - UP && p.t <= UPON.leave && palm.inside < mine.palm[who]) { mine.palm[who] = palm.inside; mine.palmBy = `${mine.palmBy.replace(new RegExp(`${who} [^;]*; `), '')}${who} ${palm.who} ${p.t.toFixed(2)}, ${cm(palm.over)} over; `; }
      if (p.t >= UPON[who] && p.t <= UPON.leave) wider(mine.knees, bend(p, s2));
      if (p.t > UPON.leave && p.t <= UPON.leave + 0.15) wider(mine.after, bend(p, s2));
    }
    if (p.t > UPON.leave && p.t <= UPON.leave + 0.15) wider(mine.tall, level);
    if (p.t >= UPON.leave) heights.push({ t: p.t, y: hip[1] });
    if (Math.abs(p.t * 10 - Math.round(p.t * 10)) < 0.08 && p.t > -0.45) trunks.push(`${p.t.toFixed(1)}: ${level.toFixed(0)}/${p.round.toFixed(0)}/${bend(p, front).toFixed(0)}/${bend(p, rear).toFixed(0)}/${(100 * hip[1]).toFixed(0)}/${(100 * shoulder[1]).toFixed(0)}`);
  }
  let top = -1;
  for (const { y } of heights) { top = Math.max(top, y); mine.dip = Math.max(mine.dip, top - y); }
  // The rise: how long from a tenth to nine tenths of its way, and its slowest moment between, a share of its mean speed (a second rise shows as a stop).
  const [low, high] = [heights[0].y, Math.max(...heights.map((h) => h.y))];
  const inside = heights.filter((h, i) => h.y > low + 0.1 * (high - low) && heights.slice(0, i + 1).every((k) => k.y < low + 0.9 * (high - low)));
  // A button held keeps the surfer low, as the ride has them: nothing to rise to.
  const rises = ride.script.startsWith('normal');
  if (!rises) mine.dip = 0;
  if (rises && inside.length > 6 && high - low > 0.05) {
    wider(mine.rise, inside.at(-1)!.t - inside[0].t);
    const mean = (inside.at(-1)!.y - inside[0].y) / (inside.at(-1)!.t - inside[0].t);
    for (let i = 3; i < inside.length; i += 1) { const v = (inside[i].y - inside[i - 3].y) / (inside[i].t - inside[i - 3].t) / mean; if (v < mine.slack) { mine.slack = v; mine.slackAt = inside[i].t; } }
  }
  for (const key of ['trunk', 'round', 'knees', 'after', 'tall', 'rise'] as const) if (key !== 'rise' || mine.rise[1] > 0) mine[key].forEach((x) => wider(crouch[key], x));
  for (const key of ['bent', 'ahead', 'dip'] as const) crouch[key] = Math.max(crouch[key], mine[key]);
  for (const key of ['front', 'rear'] as const) if (mine.palm[key] < crouch.palm[key]) { crouch.palm[key] = mine.palm[key]; crouch.palmBy = mine.palmBy; }
  for (const key of ['arms', 'slack'] as const) crouch[key] = Math.min(crouch[key], mine[key]);
  if (process.env.LIST) {
    console.log(`${''.padEnd(24)} ${crouchWords(mine)}; least inside at ${mine.armsAt.toFixed(2)} (${mine.armsBy}), straightest at ${mine.bentAt.toFixed(2)}, slowest at ${mine.slackAt.toFixed(2)}`);
    if (process.env.LIST === '2') console.log(`${''.padEnd(24)} trunk/round/front knee/rear knee/hips/shoulders ${trunks.join('  ')}`);
  }
  way.out = Math.max(way.out, own.out); way.low = Math.min(way.low, own.low); way.step = Math.max(way.step, own.step); way.cross = Math.max(way.cross, own.cross); way.back = Math.max(way.back, own.back); way.under = Math.min(way.under, own.under); way.toes = Math.min(way.toes, own.toes);
  if (process.env.LIST) console.log(`${name.padEnd(24)} knee out ${cm(own.out)} (${own.outAt.toFixed(2)}), over its ankle ${cm(own.low)} (${own.lowAt.toFixed(2)}), step ${cm(own.step)} (${own.stepAt.toFixed(2)}), crosses ${own.cross}; front foot back ${cm(own.back)} (${own.backAt.toFixed(2)}); against standing: ankle ${cm(own.under)} (${own.underAt.toFixed(2)}), toe ${cm(own.toes)} (${own.toesAt.toFixed(2)})`);
  for (const rate of rates) {
    const single = ['short', '50', '100'].includes(rate);
    const slows = single ? steps.filter((t, i) => t >= -UP - STEP && t <= STEP && i % every === 0) : [undefined];
    for (const slow of slows) for (const p of draw(ride, moments(steps, rate, slow))) {
      if (p.t < FROM || p.t > TO) continue;
      const i = near(p.t);
      const s = (p.t - base[i].t) / (base[i + 1].t - base[i].t);
      p.place.forEach((place, k) => {
        const off = apart(place, base[i].place[k], base[i + 1].place[k], s);
        for (const key of p.t > 0.1 ? [label[k], `${label[k]} later`] : [label[k]]) {
          const of = worst.get(key) ?? new Map();
          worst.set(key, of);
          const id = single ? `one ${rate}` : rate;
          if (off > (of.get(id)?.off ?? -1)) of.set(id, { off, t: p.t, ride: `${name}${slow === undefined ? '' : ` at ${slow.toFixed(2)}`}` });
        }
      });
    }
  }
}
console.log(`${count} get-ups; furthest from the 60-a-second drawing, cm (its moment, s from the stand; its ride); "later": from 0.1 s after the stand`);
for (const [key, of] of [...worst].sort(([a], [b]) => a.localeCompare(b))) console.log(key.padEnd(20), [...of].map(([rate, w]) => `${rate}: ${cm(w.off)} (${w.t.toFixed(2)} ${w.ride})`).join(' | '));
console.log(`the way at 60: front knee at most ${cm(way.out)} cm from the stringer, at least ${cm(way.low)} over its ankle, at most ${cm(way.step)} a picture, crosses ${way.cross}; front foot back ${cm(way.back)}; a foot over the board against its height standing: ankle ${cm(way.under)}, toe ${cm(way.toes)}`);
console.log(`over the planted hands and after: ${crouchWords(crouch)}`);
console.log('the furthest in one picture at 60, cm, and the hardest start or stop:');
for (const [key, w] of [...quick].sort(([a], [b]) => a.localeCompare(b))) console.log(`  ${key.padEnd(12)} ${cm(w.go)} (${w.at}); ${cm(w.kick)} (${w.kickAt})`);
