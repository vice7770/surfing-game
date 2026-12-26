/**
 * The arms' settling (`HumanoidRig.settleArms`) alone, played over what `armrec.ts` recorded: seconds instead of an hour, for trying it out. What the arms do, measured as `stages.ts`, `jerk.ts` and `snaps.ts` do.
 * Env: IN (the recording), ARM (new), AS (`drawn`: as it was drawn in the recording; `smoothed`: as the smoothing left it; else settled now), ONLY (a fall's name, or part of it), LIST (print the worst), PICTURES (a file for every picture's numbers).
 * In the drawn board and the head (`inboard.ts`), from the first hold to lying: the share of the pictures with a part of an arm over 3 cm in the board; BOARD=<file>: a line a fall and picture with the arms in the board's frame.
 */
import { appendFileSync, closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { ArmTwist } from '../../../../src/scene/rig/armTwist';
import { readGlbSkeleton } from '../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { createRiderVisualState } from '../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { BOARD_ROW, CHAIN, HAND_BONES } from './armchain';
import { armIn, foreInHead, handInHead, onBoard, PARTS } from './inboard';

type Any = any;
const E = process.env, ARM = E.ARM ?? 'new', AS = E.AS ?? 'settled', D = 180 / Math.PI, SIDES = ['left', 'right'] as const, PHASES = ['riding', 'falling', 'swimming', 'at the board', 'on it again', 'climbing on'], WIDE = 0.15, DEEP = 0.11;
const bytes = readFileSync(E.GLB ?? 'public/assets/surfers/surfer1.glb'), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human' });
if (ARM !== 'today') Object.assign(RIG_SWITCHES, { fallUp: 'on', fallBody: 'muscles' });
const WIDTH = 5 + CHAIN.length * 7 + 14 + HAND_BONES.length * 4 + BOARD_ROW, bin = openSync(`${E.IN!}.bin`, 'r');
const sums: Record<string, Any> = {}, of = (phase: string, rate: number) => (sums[`${phase} ${rate}`] ??= { n: 0, us: [], ut: [], fs: [], ft: [], hand: [], flick: [], snap: [], palm: [], jumps: [], over: 0, far: 0, neck: 0, fore: 0, fold: 0, deep: 0, holds: 0, off: [], elbow: [], wet: 0, all: 0, parts: [0, 0, 0, 0], skull: 0, brow: 0 });
const flicks: Record<string, Record<string, number>> = {}, worst: Any[] = []; let at = 0, ms = 0, pictures = 0;
for (const line of readFileSync(E.IN!, 'utf8').trim().split('\n')) {
  const r = JSON.parse(line), size = r.numbers * 4; if (r.arm !== ARM || (E.ONLY && !r.fall.includes(E.ONLY))) { at += size; continue; }
  const raw = Buffer.alloc(size); readSync(bin, raw, 0, size, at); at += size; const data = new Float32Array(raw.buffer, raw.byteOffset, r.numbers);
  const { bones } = readGlbSkeleton(buffer), body = new PosedBody(bones), rig = body.rig as Any, state = createRiderVisualState(), chain = CHAIN.map((n) => bones.get(n)!), arms = HAND_BONES.map((n) => bones.get(n)!), hips = chain[0], neck = bones.get(BONES.neck)!, head = bones.get(BONES.head)!, chestBone = bones.get(BONES.spine[2])!;
  rig.plantHands = () => {};
  const twists = SIDES.map((s) => { const make = (n: string, c: string) => new ArmTwist(bones.get(n)!, bones.get(c)!.position.clone().normalize(), new Vector3(0, 0, 1)); return [make(BONES.arm[s], BONES.foreArm[s]), make(BONES.foreArm[s], BONES.hand[s])]; });
  const p = (b: Any) => new Vector3().setFromMatrixPosition(b.matrixWorld), q = (b: Any) => b.getWorldQuaternion(new Quaternion());
  let was: Any, seen: Any[] = [];
  for (let i = 0; i < data.length; i += WIDTH) {
    const since = data[i], phase = PHASES[data[i + 1] === 4 && data[i + WIDTH - BOARD_ROW] ? 5 : data[i + 1]]; let k = i + 5;
    for (const b of chain) { b.position.fromArray(data, k); b.quaternion.fromArray(data, k + 3).normalize(); k += 7; }
    for (const s of SIDES) { rig.solvedArm[s].wrist.fromArray(data, k); rig.solvedArm[s].hand.fromArray(data, k + 3).normalize(); k += 7; }
    if (AS === 'drawn') for (const b of arms) { b.quaternion.fromArray(data, k).normalize(); k += 4; }
    k = i + WIDTH - BOARD_ROW; state.swim.climbing = data[k] > 0; Object.assign(rig.fall.weights, { pull: data[k + 1] }); rig.fall.nearRail = data[k + 2]; rig.gripNose = data[k + 3] ? 'left' : 'right'; state.boardPosition.fromArray(data, k + 4); state.boardQuaternion.fromArray(data, k + 7).normalize(); state.points[1].fromArray(data, k + 11); head.position.fromArray(data, k + 14); head.quaternion.fromArray(data, k + 17).normalize();
    hips.parent?.updateWorldMatrix(true, false); hips.updateMatrixWorld(true);
    state.clock = r.left + since; state.phase = data[i + 2] ? 'fallen' : 'prone';
    if (AS === 'settled' && ARM !== 'today') { Object.assign(rig.fall.weights, { climb: data[i + 3], reel: data[i + 4] }); const began = performance.now(); rig.settleArms(state); ms += performance.now() - began; pictures += 1; hips.updateMatrixWorld(true); }
    const chest = q(chestBone).invert(), h = p(hips), nk = p(neck), long = nk.distanceTo(h), line = nk.clone().sub(h).normalize(), across = p(bones.get(BONES.arm.left)!).sub(p(bones.get(BONES.arm.right)!)); across.addScaledVector(line, -across.dot(line)).normalize(); const front = new Vector3().crossVectors(line, across);
    const now = { t: since, phase, arms: SIDES.map((s, j) => { const b = [BONES.arm[s], BONES.foreArm[s], BONES.hand[s]].map((n) => bones.get(n)!), at = b.map(p); return { at, way: [at[1].clone().sub(at[0]).normalize(), at[2].clone().sub(at[1]).normalize()], turn: b.map(q), chest: chest.clone().multiply(q(b[0])), hand: at[2].clone().sub(h), pass: at[2].clone().sub(p(chestBone)).applyQuaternion(chest), hip: at[2].clone().sub(h), tw: [twists[j][0].now() * D, twists[j][0].swung() * D, twists[j][1].now() * D], fold: at[0].clone().sub(at[1]).angleTo(at[2].clone().sub(at[1])) * D,
      deep: Math.max(...[b[2], bones.get(BONES.fingers[s][2][0])!].map((x) => { const o = p(x).sub(h), up = o.dot(line); return up < 0 || up > long ? 0 : (1 - Math.min(1, Math.hypot(o.dot(across) / WIDE, o.dot(front) / DEEP))) * DEEP; })), off: at[2].distanceTo(new Vector3().copy(rig.solvedArm[s].wrist)) }; }) };
    if (phase !== 'riding') {
      const o = of(phase, r.rate), inverse = state.boardQuaternion.clone().invert(), skull = p(head), faces = q(head).invert(), arms = SIDES.map((s) => [BONES.arm[s], BONES.foreArm[s], BONES.hand[s], BONES.fingers[s][2][0]].map((n) => p(bones.get(n)!)));
      const local = arms.map((a) => a.map((x) => onBoard(x, state.boardPosition, inverse))), deep = local.map(armIn), inHead = arms.map((a) => handInHead(a[2], a[3], skull, faces));
      o.all += 1; if (deep.some((d) => d.some((x) => x > 0.03))) o.wet += 1; PARTS.forEach((_, j) => { if (deep.some((d) => d[j] > 0.03)) o.parts[j] += 1; }); if (inHead.some((x) => x > 0)) o.skull += 1; if (arms.some((a) => foreInHead(a[1], a[2], skull, faces) > 0.02)) o.brow += 1;
      if (E.BOARD && r.rate === 60) { const n = (v: Vector3) => v.toArray().map((x) => Math.round(100 * x)); appendFileSync(E.BOARD, `${JSON.stringify({ fall: r.fall, t: +since.toFixed(3), phase, climb: +data[i + 3].toFixed(2), pull: +data[i + WIDTH - BOARD_ROW + 1].toFixed(2), rail: data[i + WIDTH - BOARD_ROW + 2], hips: n(onBoard(h, state.boardPosition, inverse)), neck: n(onBoard(nk, state.boardPosition, inverse)), arms: local.map((a) => a.map(n)), solved: SIDES.map((s) => n(onBoard(rig.solvedArm[s].wrist, state.boardPosition, inverse))), deep: deep.map((d) => d.map((x) => Math.round(100 * x))), head: inHead.map((x) => Math.round(100 * x)) })}\n`); }
    }
    if (was && phase !== 'riding') { const o = of(phase, r.rate), row: number[][] = [];
      now.arms.forEach((b: Any, j: number) => { const a = was.arms[j], line: number[] = []; o.n += 1;
        for (const n of [0, 1]) { const back = new Quaternion().setFromUnitVectors(a.way[n], b.way[n]), left = b.turn[n].clone().multiply(a.turn[n].clone().invert()).multiply(back.invert()); line.push(a.way[n].angleTo(b.way[n]) * r.rate, 2 * Math.acos(Math.min(1, Math.abs(left.w))) * r.rate); }
        line.push(b.hand.distanceTo(a.hand) * r.rate, b.pass.distanceTo(a.pass) * r.rate, 2 * Math.acos(Math.min(1, Math.abs(b.turn[1].dot(a.turn[1])))) * r.rate, b.chest.angleTo(a.chest) * D, 2 * Math.acos(Math.min(1, Math.abs(b.turn[2].dot(a.turn[2])))) * r.rate); row.push(line);
        o.us.push(line[0]); o.ut.push(line[1]); o.fs.push(line[2]); o.ft.push(line[3]); o.hand.push(line[5]); o.elbow.push(line[6]); o.snap.push(line[7]); o.palm.push(line[8]);
        if (b.tw[1] > 145) o.neck += 1; else { if (Math.abs(b.tw[0]) > 90) o.over += 1; if (Math.abs(b.tw[0]) > 105) o.far += 1; } if (Math.abs(b.tw[2]) > 90) o.fore += 1; if (Math.abs(b.tw[2]) > 120) o.wrung = (o.wrung ?? 0) + 1; if (b.fold < 25) o.fold += 1; if (b.deep > 0.02) o.deep += 1;
        if (phase === 'at the board' && data[i + 3] > 0.95) { o.holds += 1; o.off.push(b.off); } });
      seen.push({ t: since, phase, row }); if (E.PICTURES && r.rate === 60) appendFileSync(E.PICTURES, `${JSON.stringify({ fall: r.fall, t: +since.toFixed(3), phase, row: row.map((x) => x.map((v) => +v.toFixed(2))), tw: now.arms.map((a: Any) => a.tw.map(Math.round)), on: E.INSIDE && SIDES.map((x) => { const o = rig.settled[x], v = (j: Any) => [j.end, Math.round(j.way.goal.x * D), Math.round(j.way.off.x * D)]; return { last: Math.round(o.last * D), upper: v(o.upper), fore: v(o.fore) }; }) })}\n`);
    }
    was = now;
  }
  // A flick: how much faster a forearm turns, or a hand goes, in one picture than in the ones before and after.
  if (r.rate === 60) for (let i = 1; i < seen.length - 1; i += 1) if (seen[i - 1].phase === seen[i].phase) [0, 1].forEach((j) => { for (const [name, n] of [['fore', 6], ['swing', 2], ['hand', 4], ['palm', 8]] as const) { const x = seen[i].row[j][n] - Math.max(seen[i - 1].row[j][n], seen[i + 1].row[j][n]), key = `${seen[i].phase} ${name}`; const f = (flicks[key] ??= {}); f[r.fall] = Math.max(f[r.fall] ?? 0, x); if (E.LIST && name === 'swing' && x > 5) worst.push([+x.toFixed(1), r.fall, +seen[i].t.toFixed(3), SIDES[j], seen[i].phase]); } });
  seen = [];
}
const pc = (a: number[], w: number) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(w * s.length))] : 0; }, share = (a: number[], m: number) => (100 * a.filter((x) => x > m).length) / Math.max(1, a.length), f1 = (x: number) => x.toFixed(1).padStart(5);
console.log(`${AS} ${ARM}: ${(ms / Math.max(1, pictures)).toFixed(3)} ms a picture`);
for (const phase of ['falling', 'swimming', 'at the board', 'climbing on', 'on it again']) { const o = sums[`${phase} 60`], h = sums[`${phase} 30`]; if (!o) continue; const fl = (n: string) => Object.values(flicks[`${phase} ${n}`] ?? { a: 0 });
  console.log(`${phase.padEnd(12)} over 10 rad/s, %: upper swing ${f1(share(o.us, 10))} twist ${f1(share(o.ut, 10))}, fore swing ${f1(share(o.fs, 10))} twist ${f1(share(o.ft, 10))}, forearm whole >15 ${f1(share(o.elbow, 15))} | flick mid/90%: fore ${f1(pc(fl('fore'), 0.5))}/${f1(pc(fl('fore'), 0.9))} its way ${f1(pc(fl('swing'), 0.5))}/${f1(pc(fl('swing'), 0.9))} hand m/s ${f1(pc(fl('hand'), 0.5))}/${f1(pc(fl('hand'), 0.9))} | hand past chest 99.9% ${f1(pc(o.hand, 0.999))} | snap most ${f1(Math.max(...o.snap))} (30/s ${f1(h ? Math.max(...h.snap) : 0)}, >60: ${h ? h.snap.filter((x: number) => x > 60).length : 0})`);
  console.log(`${''.padEnd(12)} the hand's own turn: over 20 rad/s ${f1(share(o.palm, 20))} %, flick mid/90% ${f1(pc(fl('palm'), 0.5))}/${f1(pc(fl('palm'), 0.9))}`);
  console.log(`${''.padEnd(12)} limits, %: upper>90 ${f1((100 * o.over) / o.n)} neck ${f1((100 * o.neck) / o.n)} fore>90 ${f1((100 * o.fore) / o.n)} fore>120 ${f1((100 * (o.wrung ?? 0)) / o.n)} fold ${f1((100 * o.fold) / o.n)} hand in trunk ${f1((100 * o.deep) / o.n)} upper>105 ${f1((100 * o.far) / o.n)}${o.holds ? ` | hands on the rail over 5 cm off ${f1(share(o.off, 0.05))} middle ${(100 * pc(o.off, 0.5)).toFixed(1)} cm` : ''}`);
  console.log(`${''.padEnd(12)} over 3 cm in the board, % of ${o.all} pictures: ${f1((100 * o.wet) / o.all)} (${PARTS.map((x, j) => `${x} ${f1((100 * o.parts[j]) / o.all)}`).join(', ')}) | a hand in the head ${f1((100 * o.skull) / o.all)}`); }
{ const all = ['at the board', 'climbing on'].map((x) => sums[`${x} 60`]).filter(Boolean), n = all.reduce((a, o) => a + o.all, 0), w = (k: (o: Any) => number) => ((100 * all.reduce((a, o) => a + k(o), 0)) / Math.max(1, n)).toFixed(1); console.log(`from the first hold to lying, ${n} pictures: over 3 cm in the board ${w((o) => o.wet)} % (${PARTS.map((x, j) => `${x} ${w((o) => o.parts[j])}`).join(', ')}), a hand in the head ${w((o) => o.skull)} %, a forearm over 2 cm in it ${w((o) => o.brow)} %`); }
if (E.LIST) console.log(worst.sort((a, b) => b[0] - a[0]).slice(0, 15).map((x) => x.join(' ')).join('\n'));
closeSync(bin);
