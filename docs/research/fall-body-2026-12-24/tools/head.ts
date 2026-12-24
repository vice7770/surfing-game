/**
 * Is the drawn head where the physics' head is, once the surfer is back on the board (and in the water)? Every recorded fall with the get-up key, the drawn skull's middle (half way from its joint to the crown) beside the
 * physics' head: how much higher it is drawn, and how often one is out of the water and the other isn't. The drawing's own switch goes with EXTRA's fallUp, or by DRAW=on|off. Env: DIRS, EXTRA (JSON: options), ONLY, FOR (12).
 */
import { Vector3 } from 'three';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), only = E.ONLY?.split(','), a = new Vector3();
interface Bin { over: number[]; along: number[]; n: number; outUnder: number; underOut: number; bothOut: number; crownUnder: number }
const bin = (): Bin => ({ over: [], along: [], n: 0, outUnder: 0, underOut: 0, bothOut: 0, crownUnder: 0 }), bins: Record<string, Bin> = { 'in the water': bin(), climbing: bin(), 'lying, first 1.5 s': bin(), 'lying after': bin() };
const extra: Any = JSON.parse(E.EXTRA ?? '{"climbWater":"board","fallUp":"on"}'); RIG_SWITCHES.fallUp = (E.DRAW ?? extra.fallUp) === 'on' ? 'on' : undefined;
for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any;
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(); let t = 0, lay: number | undefined; const worst = { d: 0, t: 0, up: 1 };
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP;
      const drawn = who!.draw(f.ride.fell + t, input), on = s.rider.attached, climbing = on && s.rider.climbingOn;
      if (on && !climbing) lay ??= t; else lay = undefined;
      const head = on ? s.renderPoint(2, a) : a.copy(s.surfer.nodes[2].position), skull = drawn.head.map((x, k) => (x + drawn.top[k]) / 2), top = f.water.surfaceAt(head.x, head.z), topDrawn = f.water.surfaceAt(skull[0], skull[2]);
      const b = bins[!on ? 'in the water' : climbing ? 'climbing' : t - lay! < 1.5 ? 'lying, first 1.5 s' : 'lying after'], out = head.y > top, seen = skull[1] > topDrawn;
      b.n += 1; b.over.push(skull[1] - head.y); b.along.push(Math.hypot(skull[0] - head.x, skull[2] - head.z)); if (out && !seen) b.outUnder += 1; if (!out && seen) b.underOut += 1; if (out && seen) b.bothOut += 1; if (out && drawn.top[1] < topDrawn) b.crownUnder += 1;
      if (on && out && !seen && head.y - skull[1] > worst.d) Object.assign(worst, { d: head.y - skull[1], t, up: a.set(0, 1, 0).applyQuaternion(s.board.orientation).y });
    }
    if (worst.d) console.log(`${dir.split('/').pop()} ${f.name} ${f.style}: on the board, head out and drawn head under, at worst ${worst.d.toFixed(2)} m lower, ${worst.t.toFixed(2)} s after the fall (board's deck ${(Math.acos(worst.up) * 180 / Math.PI).toFixed(0)}° from level)`);
    who = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; who = new DrawnSurfer(session, f.opts); } who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); } });
}
const q = (v: number[], p: number) => { const s = v.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2) : '-'; };
for (const [k, b] of Object.entries(bins)) console.log(`${k.padEnd(20)} ${(b.n * STEP).toFixed(0).padStart(5)} s | drawn skull over the physics' head, m: middle ${q(b.over, 0.5)}, tenths ${q(b.over, 0.1)} to ${q(b.over, 0.9)}; beside it ${q(b.along, 0.5)} [${q(b.along, 0.9)}] | both out ${(100 * b.bothOut / b.n).toFixed(0)} %, only the physics' out ${(100 * b.outUnder / b.n).toFixed(1)} % (even the crown under ${(100 * b.crownUnder / b.n).toFixed(1)} %), only the drawn out ${(100 * b.underOut / b.n).toFixed(1)} %`);
