/**
 * The drawn body at a fall's two switches, thrown off and lying on the board again: how much further each bone turns in one picture than in the pictures round it, degrees, and each joint goes about the hips, cm.
 * A smooth switch shows nothing. Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON: name -> options, the drawing's too), AFTER (s watched after a switch, 0.6).
 */
import { Quaternion, Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), AFTER = Number(E.AFTER ?? 0.6), only = E.ONLY?.split(','), D = 180 / Math.PI;
const NAMES = { hips: BONES.hips, chest: BONES.spine[2], head: BONES.head, ...Object.fromEntries((['left', 'right'] as const).flatMap((s) => [[`${s} upper arm`, BONES.arm[s]], [`${s} forearm`, BONES.foreArm[s]], [`${s} hand`, BONES.hand[s]], [`${s} thigh`, BONES.upLeg[s]], [`${s} shin`, BONES.leg[s]]])) } as Record<string, string>;
const middle = (v: number[]) => v.slice().sort((a, b) => a - b)[Math.floor(v.length / 2)];
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"new":{"fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) {
  const all: Record<string, { turn: number; go: number }[]> = { off: [], on: [] };
  for (const dir of E.DIRS!.split(',')) { let who: DrawnSurfer | undefined, made: Any, log: { t: number; on: boolean; q: Quaternion[]; p: Vector3[] }[] = [];
    const see = (t: number, on: boolean) => { const hips = who!.bones.get(BONES.hips)!.getWorldPosition(new Vector3()); log.push({ t, on, q: Object.values(NAMES).map((n) => who!.bones.get(n)!.getWorldQuaternion(new Quaternion())), p: Object.values(NAMES).map((n) => who!.bones.get(n)!.getWorldPosition(new Vector3()).sub(hips)) }); };
    forEachFall(dir, (f) => {
      const s = f.session, { surfer, board } = s, keys = backKeys(), left = f.at * STEP; let t = 0, on = -1;
      who!.draw(left, f.ride.inputs[f.at - 1]); see(left, false);
      while (t < FOR && (on < 0 || t < on + AFTER + 0.1) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
        const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
        s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; if (s.rider.attached && on < 0) on = t; who!.draw(left + t, input); see(left + t, s.rider.attached);
      }
      const turn = (k: number, i: number) => 2 * Math.acos(Math.min(1, Math.abs(log[k].q[i].dot(log[k - 1].q[i])))) * D, go = (k: number, i: number) => 100 * log[k].p[i].distanceTo(log[k - 1].p[i]);
      for (const [what, at] of [['off', left], ['on', left + on]] as const) { if (what === 'on' && on < 0) continue; const worst = { turn: 0, go: 0 }, who = { turn: '', go: '' }, when = { turn: 0, go: 0 };
        for (let k = 4; k < log.length - 3; k += 1) if (log[k].t > at - 0.05 && log[k].t < at + AFTER) Object.keys(NAMES).forEach((name, i) => { for (const [key, of] of [['turn', turn], ['go', go]] as const) { const more = of(k, i) - middle([-3, -2, -1, 1, 2, 3].map((d) => of(k + d, i))); if (more > worst[key]) { worst[key] = more; who[key] = name; when[key] = log[k].t - at; } } });
        all[what].push(worst); console.log(`${arm.padEnd(8)} ${dir.split('/').pop()} ${f.name} ${f.style} ${what === 'off' ? 'thrown off' : `on again at ${on.toFixed(2)} s`}: ${worst.turn.toFixed(0)}° (${who.turn}, ${when.turn.toFixed(2)} s after), ${worst.go.toFixed(0)} cm (${who.go}, ${when.go.toFixed(2)} s after)`); }
      who = undefined; made = undefined; log = [];
    }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
      before: (session, _w, t, f) => { if (made !== session) { made = session; log = []; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 0.6) { who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); see(t, true); } } });
  }
  for (const [what, v] of Object.entries(all)) if (v.length) console.log(`== ${arm} ${what === 'off' ? 'thrown off' : 'on again'}, ${v.length} falls: turned more in one picture, degrees: middle ${middle(v.map((x) => x.turn)).toFixed(0)}, most ${Math.max(...v.map((x) => x.turn)).toFixed(0)}; went more, cm: middle ${middle(v.map((x) => x.go)).toFixed(0)}, most ${Math.max(...v.map((x) => x.go)).toFixed(0)}`);
}
