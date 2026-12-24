/**
 * The design's rows 1 to 4 and 8 for every recorded fall, today beside new. Each arm rides the whole recorded ride with its own options, so a ride that isn't the same up to the fall shows (`off`).
 * Env: DIRS, ARMS (JSON: name -> options), KEYS=get-up (default: as in the films, from 1 s) | rest (no key) | early (held from the fall on), FOR (s after the fall, 12), ONLY, LIST=1 (every fall's line), OUT (jsonl).
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { backKeys, STEP } from './common';
import { forEachFall } from './falls';
import { lean, turned, waterTurn } from './waterTurn';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), ARMS = Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"up":{"fallUp":"on"}}')) as [string, Any][], only = E.ONLY?.split(','), KEYS = E.KEYS ?? 'get-up';
if (E.OUT) writeFileSync(E.OUT, '');
const D = 180 / Math.PI, a = new Vector3(), b = new Vector3(), c = new Vector3();
interface Row { fall: string; arm: string; off: number; jump: number; hips: number; bent: number; turn: number; spin: number; over: boolean; out1?: number; out?: number; share: number; speed1: number; deep: number; hold?: number; lie?: number; climbs: number; rolled: number; breath: number; snapped: boolean; loose: number; dip: number; most: number; under: number; first3: number; good?: number; ready?: number; wave: string; water: number; rolled1: number; white: number; hit?: number }
const all: Row[] = [];
for (const [arm, extra] of ARMS) for (const dir of E.DIRS!.split(',')) {
  let was: number[] | undefined, now: number[] | undefined;
  const places = (s: Any): number[] => Array.from({ length: 7 }, (_, i) => (s.rider.attached ? s.rider.partPosition(i, a) : a.copy(s.surfer.nodes[i].position)).toArray()).flat();
  forEachFall(dir, (f) => {
    const s = f.session, { surfer } = s, keys = backKeys(), P = (i: number) => surfer.nodes[i].position as Vector3;
    const r: Row = { fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, arm, off: f.off, jump: 0, hips: 180, bent: 0, turn: 0, spin: 0, over: false, share: 0, speed1: 0, deep: 0, climbs: 0, rolled: 0, breath: 1, snapped: false, loose: 0, dip: 0, most: 0, under: 0, first3: 0, wave: `${dir.split('/').pop()} ${f.n}`, water: 0, rolled1: 0, white: 0 };
    const v = new Vector3(), old = new Vector3(), first = new Vector3(), trunk = new Vector3(), last = places(s);
    // Beyond its own motion: a part's step across the fall, less the step before it (the speed it had), m.
    if (was && now) for (let i = 0; i < 21; i += 3) r.jump = Math.max(r.jump, Math.hypot(...[0, 1, 2].map((k) => last[i + k] - 2 * now![i + k] + was![i + k])));
    let leant = 0, t = 0, n = 0, outs = 0, climb: Any, dipped = 0, goodFrom: number | undefined; const recent: Vector3[] = [];
    while (t < FOR && f.next([s.board.position, surfer.active ? P(0) : s.board.position])) {
      const on0 = s.rider.attached, input: Any = { paddle: false, popUp: false, steer: 0, ...(KEYS === 'rest' ? {} : KEYS === 'early' ? keys(t + 1, on0, s.recovery.state !== 'free') : keys(t, on0, s.recovery.state !== 'free')) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; n += 1;
      const on = s.rider.attached;
      if (!on) {
        // The trunk's way over a twentieth of a second.
        recent.push(trunk.subVectors(P(1), P(0)).normalize().clone()); if (recent.length > 3) recent.shift();
        const mean = recent.reduce((m, x) => m.add(x), v.set(0, 0, 0)).normalize();
        // How far the water about the body turns in the first two seconds, and the trunk the same way: degrees from 0.5 to 2 s; how long and since when the surfer is in white water.
        const now1 = lean(P(0), P(1)), mid = surfer.centerOfMass(c), w1 = t < 2 ? waterTurn(f.water, mid.x, mid.y, mid.z) : undefined;
        if (t >= 0.5 && t < 2) { r.rolled1 += turned(leant, now1) * D; r.water += (w1 ?? 0) * STEP * D; } leant = now1;
        if (w1 !== undefined && w1 > 1) { r.hit ??= t; r.white += STEP; }
        const legs = a.copy(P(5)).add(P(6)).multiplyScalar(0.5).sub(P(0)), angle = legs.angleTo(b.subVectors(P(1), P(0))) * D;
        if (t <= 0.4) r.hips = Math.min(r.hips, angle); if (t > 0.4 && t < 2) r.bent += angle / 96;
        if (t >= 0.5 && t < 2) { if (old.lengthSq() > 0) r.turn += old.angleTo(mean) * D; else first.copy(mean); r.spin += surfer.spin(c).length() * STEP * D; r.over ||= mean.y < -0.5; r.most = Math.max(r.most, first.angleTo(mean) * D); old.copy(mean); }
        if (Math.abs(t - 1) < STEP / 2) { surfer.linearMomentum(c); r.speed1 = Math.hypot(c.x, c.z) / surfer.mass; }
        const deep = f.water.surfaceAt(P(2).x, P(2).z) - P(2).y; if (t > 0.5) r.deep = Math.max(r.deep, deep);
        const out = !surfer.underwater; if (out) { outs += 1; if (r.out1 === undefined && t > 0.5) r.out1 = t; r.out ??= t; } else r.out = undefined;
        if (r.hold === undefined && s.recovery.state !== 'free') r.hold = t;
        if (s.recovery.state === 'free') r.loose = t;
      } else {
        outs += 1;
        if (!on0) { climb = { up: 1, at: t }; r.climbs += 1; }
        const up = a.set(0, 1, 0).applyQuaternion(s.board.orientation).y;
        if (climb && t - climb.at < 3) { climb.up = Math.min(climb.up, up); if (climb.up < 0.5 && !climb.rolled) { climb.rolled = true; r.rolled += 1; } }
        if (r.lie === undefined && !s.rider.climbingOn) r.lie = t;
        // Lying: the head's depth, once up.
        const h = s.renderPoint(2, a); if (!s.rider.climbingOn) { dipped += 1; if (f.water.surfaceAt(h.x, h.z) > h.y) r.dip += 1; }
      }
      // The head's own centre under the surface, on the board or off it; and up for good as the count of climbs has it: on the board, out for a whole second.
      const skull = on ? s.renderPoint(2, a) : a.copy(P(2)), under = f.water.surfaceAt(skull.x, skull.z) > skull.y;
      if (under) { r.under += STEP; if (t <= 3) r.first3 += STEP; }
      if (r.good === undefined && r.climbs) { if (on && !under) { goodFrom ??= t; if (t >= goodFrom + 1) r.good = goodFrom; } else goodFrom = undefined; }
      if (r.ready === undefined && r.good !== undefined && r.lie !== undefined) r.ready = Math.max(r.good, r.lie);
      r.breath = Math.min(r.breath, s.breath.level); r.snapped ||= s.leash.snapped;
    }
    r.share = outs / Math.max(1, n); r.dip = dipped ? r.dip / dipped : 0; all.push(r); if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ ...r, for: t })}\n`);
    was = now = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(style) || only.includes(`${name} ${style}`)), before: (s) => { was = now; now = places(s); } });
}
const pairs = (k: keyof Row, by: number) => { const [first] = ARMS[0]; return ARMS.slice(1).map(([arm]) => { let less = 0, more = 0, n = 0; for (const x of all.filter((r) => r.arm === arm)) { const y = all.find((r) => r.arm === first && r.fall === x.fall)!, d = Number(x[k] ?? FOR) - Number(y[k] ?? FOR); n += 1; if (d < -by) less += 1; if (d > by) more += 1; } return `${arm}: less in ${less}, more in ${more} of ${n}`; }).join('; '); };
const q = (xs: number[], p: number) => { const s = xs.filter((x) => Number.isFinite(x)).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, f1 = (x: number | undefined, d = 2) => (x === undefined || !Number.isFinite(x) ? '-' : x.toFixed(d)).padStart(6);
if (E.LIST) for (const fall of [...new Set(all.map((r) => r.fall))].sort()) { console.log(fall); for (const r of all.filter((x) => x.fall === fall)) console.log(`   ${r.arm.padEnd(12)} jump ${f1(r.jump * 100, 1)} cm | hips by 0.4 s ${f1(r.hips, 0)}, mean 0.4-2 s ${f1(r.bent, 0)} | trunk turned ${f1(r.turn, 0)}, furthest ${f1(r.most, 0)}, body ${f1(r.spin, 0)}${r.over ? ' head down' : ''} | at 1 s ${f1(r.speed1, 1)} m/s | deepest ${f1(r.deep)} m | head out ${f1(r.out1)} for good ${f1(r.out)}, ${f1(100 * r.share, 0)} % | board ${f1(r.hold)} lies ${f1(r.lie)}, climbs ${r.climbs}, rolled over ${r.rolled}${r.snapped ? ', leash snapped' : ''}${r.off ? `, RIDE OFF ${r.off.toExponential(1)}` : ''}`); }
console.log(`\n${new Set(all.map((r) => r.fall)).size} falls, keys: ${KEYS}. Middle [worst tenth]`);
for (const [arm] of ARMS) {
  const rs = all.filter((r) => r.arm === arm), w = (k: keyof Row) => rs.map((r) => (r[k] === undefined ? FOR : Number(r[k])));
  console.log(`${arm.padEnd(12)} rides off ${rs.filter((r) => r.off > 0).length} | jump ${f1(q(w('jump'), 0.5) * 100, 1)} [${f1(q(w('jump'), 0.9) * 100, 1)}] cm | hips by 0.4 s ${f1(q(w('hips'), 0.5), 0)} [${f1(q(w('hips'), 0.9), 0)}] | trunk turned 0.5-2 s ${f1(q(w('turn'), 0.5), 0)} [${f1(q(w('turn'), 0.1), 0)}], furthest ${f1(q(w('most'), 0.5), 0)}, body ${f1(q(w('spin'), 0.5), 0)}, >=180: ${rs.filter((r) => r.turn >= 180).length}, head down ${rs.filter((r) => r.over).length} | head out ${f1(q(w('out1'), 0.5))} [${f1(q(w('out1'), 0.9))}] by 3 s: ${rs.filter((r) => (r.out1 ?? 99) <= 3).length}, for good ${f1(q(w('out'), 0.5))} [${f1(q(w('out'), 0.9))}], share ${f1(100 * q(w('share'), 0.5), 0)} % | deepest ${f1(q(w('deep'), 0.5))} [${f1(q(w('deep'), 0.9))}] m | lies ${f1(q(w('lie'), 0.5))} [${f1(q(w('lie'), 0.9))}], never ${rs.filter((r) => r.lie === undefined).length}, climbs ${rs.reduce((n, r) => n + r.climbs, 0)}, rolled over ${rs.reduce((n, r) => n + r.rolled, 0)} | breath ${f1(q(w('breath'), 0.5))} [${f1(q(w('breath'), 0.1))}]`);
}
console.log('\nhead under water, s after the fall (middle [worst tenth]); head up for good; lying ready; least breath');
for (const [arm] of ARMS) { const rs = all.filter((r) => r.arm === arm), w = (k: keyof Row) => rs.map((r) => (r[k] === undefined ? FOR : Number(r[k])));
  console.log(`${arm.padEnd(12)} under ${f1(q(w('under'), 0.5))} [${f1(q(w('under'), 0.9))}], in the first 3 s ${f1(q(w('first3'), 0.5))} | up for good ${f1(q(w('good'), 0.5))} [${f1(q(w('good'), 0.9))}] never ${rs.filter((r) => r.good === undefined).length} | ready ${f1(q(w('ready'), 0.5))} [${f1(q(w('ready'), 0.9))}] | least breath ${f1(q(w('breath'), 0.5))} [${f1(q(w('breath'), 0.1))}] | rolled over ${rs.reduce((n, r) => n + r.rolled, 0)} of ${rs.reduce((n, r) => n + r.climbs, 0)} climbs, in ${rs.filter((r) => r.rolled).length} falls`); }
for (const [k, by] of [['under', 0.05], ['good', 0.05], ['ready', 0.05], ['breath', 0.005]] as [keyof Row, number][]) console.log(`${k}: ${pairs(k, by)}`);
console.log(`${new Set(all.map((r) => r.wave)).size} placements`);
