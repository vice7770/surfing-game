/**
 * The drawn limbs of a fallen body: how often an upper arm is twisted about its own length past 90° (a shoulder's most), how far the forearm on from it at the elbow, the hand on from that at the wrist, and both together (a real forearm turns the hand 80 to 90° each way), how fast hands, elbows, feet and knees jump beyond the
 * body's own motion, and how far the drawn limbs are from the physics' parts. Env: DIRS, ONLY, FOR (s, 6), ARMS (JSON: name -> options, the drawing's too), KEYS=0 (no get-up key).
 */
import { Quaternion, Vector3 } from 'three';
import { ArmTwist } from '../../../../src/scene/rig/armTwist';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 6), D = 180 / Math.PI, only = E.ONLY?.split(','), a = new Vector3(), b = new Vector3();
const q = (v: number[], p: number) => { const s = v.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const SIDES = ['left', 'right'] as const;
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"muscles":{"fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) {
  const fresh = () => ({ twists: [] as number[], fore: [] as number[], wrist: [] as number[], whole: [] as number[], jumps: { hand: [], elbow: [], foot: [], knee: [] } as Record<string, number[]>, off: { hand: [] as number[], foot: [] as number[] } }), worst: Any[] = [];
  // Falling, swimming (the crawl drawn) and at the board (the climb's own hands and feet) apart: only the first two are the parts'.
  const cost = { step: [] as number[], draw: [] as number[] };
  const phases: Record<string, ReturnType<typeof fresh>> = { fall: fresh(), swim: fresh(), climb: fresh() };
  for (const dir of E.DIRS!.split(',')) { let who: DrawnSurfer | undefined, made: Any, rests: Any;
    forEachFall(dir, (f) => {
      const s = f.session, { surfer } = s, keys = backKeys(); let t = 0; const was: Record<string, Vector3[]> = {}, wasHips: Vector3[] = [];
      while (t < FOR && f.next([s.board.position, surfer.active ? surfer.nodes[0].position : s.board.position])) {
        const input: Any = { paddle: false, popUp: false, steer: 0, ...(E.KEYS === '0' ? {} : keys(t, s.rider.attached, s.recovery.state !== 'free')) };
        const at0 = performance.now(); s.step(STEP, f.own, input); const at1 = performance.now(); if (f.strikes) s.strike(f.lip); t += STEP;
        who!.draw(f.ride.fell + t, input); if (s.rider.attached) continue; cost.step.push((at1 - at0) * 1000); cost.draw.push((performance.now() - at1) * 1000);
        const phase = s.recovery.state !== 'free' ? 'climb' : who!.state.swim.stroking ? 'swim' : 'fall', { twists, fore, wrist, whole, jumps, off } = phases[phase];
        const at = (name: string, out: Vector3) => who!.bones.get(name)!.getWorldPosition(out), hips = at(BONES.hips, new Vector3());
        for (const side of SIDES) {
          const twist = rests[side].upper.now() * D; twists.push(Math.abs(twist)); const f1 = rests[side].fore.now() * D, h1 = rests[side].hand.now() * D; fore.push(Math.abs(f1)); wrist.push(Math.abs(h1)); whole.push(Math.abs(f1 + h1));
          for (const [k, name] of [['hand', BONES.hand[side]], ['elbow', BONES.foreArm[side]], ['foot', BONES.foot[side]], ['knee', BONES.leg[side]]] as const) {
            const now = at(name, new Vector3()).sub(hips), w = (was[k + side] ??= []);
            if (w.length === 2) { const jump = a.copy(now).addScaledVector(w[1], -2).add(w[0]).length(); jumps[k].push(jump); if (jump > 0.12) worst.push({ phase, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, t: +t.toFixed(2), k: `${side} ${k}`, jump: +jump.toFixed(2) }); }
            w.push(now); if (w.length > 2) w.shift();
          }
          const i = side === 'left' ? 0 : 1, P = (n: number) => surfer.nodes[n].position as Vector3;
          // A limb's part is the middle of its limb: how far the drawn limb's middle is from it, m.
          off.hand.push(at(BONES.hand[side], b).add(at(BONES.arm[side], new Vector3())).multiplyScalar(0.5).distanceTo(P(3 + i))); off.foot.push(at(BONES.foot[side], b).add(at(BONES.upLeg[side], new Vector3())).multiplyScalar(0.5).distanceTo(P(5 + i)));
        }
        // TRACE=<from>,<to>: the body and its drawing step by step.
        if (E.TRACE && t >= Number(E.TRACE.split(',')[0]) && t <= Number(E.TRACE.split(',')[1])) {
          const P = (n: number) => surfer.nodes[n].position as Vector3, v2 = (v: Vector3) => v.toArray().map((x) => x.toFixed(2)).join(','), chest = at(BONES.spine[2], new Vector3()).sub(hips).normalize();
          const across = at(BONES.arm.left, new Vector3()).sub(at(BONES.arm.right, new Vector3())).normalize(), rig = (who as Any).body.rig, fw = rig.fall.weights ?? {};
          console.log(`   ${arm} ${t.toFixed(3)} ${phase} spine ${v2(new Vector3().subVectors(P(1), P(0)).normalize())} limbs' left ${v2(new Vector3().subVectors(P(3), P(4)).add(P(5)).sub(P(6)))} | drawn chest ${v2(chest)} shoulders ${v2(across)} hand ${v2(at(BONES.hand.left, new Vector3()).sub(hips))} solved wrist ${v2(rig.joints.wrist.left.clone().sub(rig.joints.shoulder.left))} elbow ${v2(rig.joints.elbow.left.clone().sub(rig.joints.shoulder.left))} part ${v2(new Vector3().subVectors(who!.state.points[3], rig.joints.shoulder.left))} hips ${v2(new Vector3().subVectors(hips, P(0)))} ${Object.entries(fw).filter(([, x]) => typeof x === 'number' && x !== 0).map(([k, x]) => `${k} ${(x as number).toFixed(2)}`).join(' ')}`);
        }
        void wasHips;
      }
      who = undefined; made = undefined;
    }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
      before: (session, _w, t, f) => {
        if (made !== session) { made = session; who = new DrawnSurfer(session, { ...f.opts, ...extra });
          const rest = (name: string, child: string) => { const bone = who!.bones.get(name)!; bone.updateMatrixWorld(true); const way = who!.bones.get(child)!.position.clone().normalize(); return new ArmTwist(bone, way, new Vector3(0, 0, 1)); };
          rests = Object.fromEntries(SIDES.map((side) => [side, { upper: rest(BONES.arm[side], BONES.foreArm[side]), fore: rest(BONES.foreArm[side], BONES.hand[side]), hand: rest(BONES.hand[side], BONES.fingers[side][2][0]) }])); void Quaternion; }
        if (t > f.ride.fell - 0.6) who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]);
      } });
  }
  const f0 = (x: number, d = 0) => x.toFixed(d);
  for (const [phase, { twists, fore, wrist, whole, jumps, off }] of Object.entries(phases)) if (twists.length) {
    console.log(`${arm.padEnd(8)} ${phase.padEnd(5)} ${twists.length / 2} pictures | upper arm past 90°: ${f0((100 * twists.filter((x) => x > 90).length) / twists.length, 1)} %, middle ${f0(q(twists, 0.5))}° [${f0(q(twists, 0.9))}], most ${f0(q(twists, 1))}°${([['forearm at the elbow', fore], ['hand at the wrist', wrist], ['both together', whole]] as const).map(([name, v]) => ` | ${name} past 90°: ${f0((100 * v.filter((x) => x > 90).length) / v.length, 1)} %, middle ${f0(q(v, 0.5))}° [${f0(q(v, 0.9))}], most ${f0(q(v, 1))}°`).join('')}`);
    console.log(`   beyond its own motion in a picture, cm (999 in 1000, most): ${Object.entries(jumps).map(([k, v]) => `${k} ${f0(100 * q(v, 0.999), 1)} ${f0(100 * q(v, 1), 1)}`).join(' | ')} | drawn arm's middle off its part ${f0(100 * q(off.hand, 0.5))} [${f0(100 * q(off.hand, 0.9))}], leg's ${f0(100 * q(off.foot, 0.5))} [${f0(100 * q(off.foot, 0.9))}]`);
  }
  console.log(`   cost while fallen, millionths of a second, middle [worst tenth]: the session's step ${f0(q(cost.step, 0.5))} [${f0(q(cost.step, 0.9))}], the drawn body a picture ${f0(q(cost.draw, 0.5))} [${f0(q(cost.draw, 0.9))}]`);
  for (const w of worst.sort((x, y) => y.jump - x.jump).slice(0, 6)) console.log('   ', JSON.stringify(w));
}
