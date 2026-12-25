/**
 * Does the board pass through the trunk while the surfer is off it? Of every step: how deep the board (its own outline and thickness, not the contact's box) is in the drawn trunk and in the physics' trunk,
 * a trunk being an oval 0.15 m to each side and 0.11 m front and back about its line, so 11 cm is its middle (hips to neck; pelvis to torso), and how deep the contact leaves each part's ball in its box. The times it is in, a line each.
 * TRACE=<from>,<to> (s): where the drawn hips and chest are off their parts, step by step. Env: DIRS, ONLY, FOR (s, 8), ARMS (JSON: name -> options), OVER (m, 0.02: shallower is a touch).
 * ON=1: the climb onto the board in its place (1.2 s), which the count off the board leaves out.
 */
import { Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 8), OVER = Number(E.OVER ?? 0.02), only = E.ONLY?.split(','), WIDE = 0.15, DEEP = 0.11, ON = E.ON === '1';
const local = new Vector3(), p = new Vector3();
/** How deep under a trunk's skin the board's stuff reaches, m (0: not in it), about the line `from`-`to` with the chest facing `ahead`; the share of the trunk's volume it fills, and how far up from the hips the deepest of it is. */
function inTrunk(board: Any, from: Vector3, to: Vector3, ahead: Vector3): { deep: number; share: number; at: number } {
  const { shape } = board, out = { deep: 0, share: 0, at: 0 }, line = to.clone().sub(from).normalize(), front = ahead.clone().addScaledVector(line, -ahead.dot(line)).normalize(), side = new Vector3().crossVectors(line, front);
  let within = 0, all = 0;
  for (let k = 0; k <= 40; k += 1) for (let r = 0; r <= 8; r += 1) for (let n = 0; n < 16; n += 1) {
    const turn = (n / 16) * 2 * Math.PI, share = r / 8, x = WIDE * Math.cos(turn), z = DEEP * Math.sin(turn);
    board.toLocal(p.lerpVectors(from, to, k / 40).addScaledVector(side, share * x).addScaledVector(front, share * z), local);
    const at = local.z / shape.length + 0.5, w = share; all += w; if (at < 0 || at > 1) continue;
    const keel = shape.curves.rocker(at); if (Math.abs(local.x) > shape.curves.width(at) / 2 || local.y < keel || local.y > keel + shape.curves.thickness(at)) continue;
    within += w; const deep = (1 - share) * Math.hypot(x, z) * (Math.hypot(x, z) > DEEP ? DEEP / Math.hypot(x, z) : 1); if (deep > out.deep) Object.assign(out, { deep, at: k / 40 });
  }
  out.share = within / all; return out;
}
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"new":{"fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) {
  for (const dir of E.DIRS!.split(',')) { let who: DrawnSurfer | undefined, made: Any;
    forEachFall(dir, (f) => {
      const s = f.session, { surfer, board } = s, keys = backKeys(); let t = 0, open: Any; const spans: Any[] = []; let steps = 0, inside = 0, bodyIn = 0; const left = f.at * STEP;
      // The step in which the feet leave is drawn too, as the page draws it.
      if (E.SKIP !== '1') who!.draw(left, f.ride.inputs[f.at - 1]);
      if (E.TRACE) console.log(`   ${arm} ${f.name} left at step ${f.at}, ${left.toFixed(4)} s; recorded ${f.ride.fell.toFixed(4)} s; hips off ${who!.bones.get(BONES.hips)!.getWorldPosition(new Vector3()).sub(surfer.nodes[0].position).toArray().map((x: number) => (100 * x).toFixed(0)).join(' ')} cm`);
      while (t < FOR && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
        const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
        s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; who!.draw(left + t, input); if (s.rider.attached !== ON || (ON && !s.rider.climbingOn)) { open = undefined; if (ON && steps) break; continue; }
        const at = (name: string) => who!.bones.get(name)!.getWorldPosition(new Vector3()), P = (n: number) => surfer.nodes[n].position as Vector3, chest = at(BONES.spine[2]);
        const ahead = new Vector3().crossVectors(at(BONES.arm.left).sub(at(BONES.arm.right)), at(BONES.neck).sub(at(BONES.hips))), drawn = inTrunk(board, at(BONES.hips), at(BONES.neck), ahead), body = inTrunk(board, P(0), P(1), ahead);
        const box = Math.max(...[0, 1].map((i) => { const p = P(i).clone().sub(board.position).applyQuaternion(board.orientation.clone().invert()), h = board.halfExtents; return surfer.nodes[i].radius - Math.hypot(...(['x', 'y', 'z'] as const).map((k) => Math.max(0, Math.abs(p[k]) - h[k]))); }));
        if (E.TRACE && t >= Number(E.TRACE.split(',')[0]) && t <= Number(E.TRACE.split(',')[1])) { const v3 = (v: Vector3) => v.toArray().map((x) => (100 * x).toFixed(0)).join(' '); console.log(`   ${arm} ${f.name} ${t.toFixed(3)} hips off ${v3(at(BONES.hips).sub(P(0)))} cm, chest off ${v3(chest.clone().sub(P(1)))}, state's pelvis off ${v3((who!.state.points[0] as Vector3).clone().sub(P(0)))}, going ${v3(surfer.nodes[0].velocity)} cm/s, board drawn ${(100 * drawn.deep).toFixed(0)} body ${(100 * body.deep).toFixed(0)} ${s.recovery.state}`); }
        steps += 1; if (body.deep > OVER) bodyIn += 1;
        if (drawn.deep <= OVER) { open = undefined; continue; }
        inside += 1; const phase = ON ? 'climbing on' : s.recovery.state === 'free' ? (who!.state.swim.stroking ? 'swimming' : 'falling') : s.recovery.state;
        if (!open) spans.push(open = { from: t, deep: -1, cut: 0, phases: new Set<string>() }); open.to = t; open.phases.add(phase); if (drawn.deep > 0.08) open.cut += 1;
        if (drawn.deep > open.deep) Object.assign(open, { deep: drawn.deep, when: t, share: drawn.share, up: drawn.at, body: body.deep, box, hips: at(BONES.hips).distanceTo(P(0)), chest: chest.distanceTo(P(1)) });
      }
      const cm = (x: number) => (100 * x).toFixed(0);
      console.log(`${arm.padEnd(6)} ${dir.split('/').pop()} ${f.name} ${f.style}: the board more than ${cm(OVER)} cm in the drawn trunk ${(inside * STEP).toFixed(2)} s of ${(steps * STEP).toFixed(2)} ${ON ? 'climbing on' : 'off the board'}, in the physics' ${(bodyIn * STEP).toFixed(2)} s`);
      for (const o of spans) if (o.to - o.from > 0.03) console.log(`       ${o.from.toFixed(2)}-${o.to.toFixed(2)} s (${[...o.phases].join(', ')}): deepest at ${o.when.toFixed(2)} s, ${cm(o.deep)} cm in the drawn trunk of ${cm(DEEP)}, ${(100 * o.share).toFixed(0)} % of its volume, ${(100 * o.up).toFixed(0)} % up from the hips; the physics' trunk then ${cm(o.body)} cm, its balls ${cm(o.box)} cm in the contact's box; the drawn hips ${cm(o.hips)} cm off their part, the chest ${cm(o.chest)}; ${(o.cut * STEP).toFixed(2)} s deeper than 8 cm`);
      who = undefined; made = undefined;
    }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
      before: (session, _w, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 0.6) { who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); if (E.TRACE && t > f.ride.fell - 0.1) { const h = who!.bones.get(BONES.hips)!.getWorldPosition(new Vector3()), b = session.board; console.log(`   ${arm} ${f.name} on the board ${t.toFixed(3)} hips ${h.toArray().map((x) => x.toFixed(2)).join(' ')}, board going ${b.velocity.toArray().map((x: number) => x.toFixed(1)).join(' ')} m/s, the state's pelvis off the drawn ${(who!.state.points[0] as Vector3).clone().sub(h).toArray().map((x) => (100 * x).toFixed(0)).join(' ')} cm`); } } } });
  }
}
