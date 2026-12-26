/** Where the time with the head under water goes after a fall, by what the surfer can do then. Env: DIRS, ARMS (JSON), FOR (12), KEYS as in rows.ts. */
import { Vector3 } from 'three';
import { backKeys, STEP } from './common';
import { forEachFall } from './falls';
type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), ARMS = Object.entries(JSON.parse(E.ARMS ?? '{"today":{}}')) as [string, Any][], a = new Vector3();
for (const [arm, extra] of ARMS) {
  const by: Record<string, number> = {}, falls: number[] = [], from: number[] = [], held: number[] = [], gains: number[] = []; let n = 0;
  for (const dir of E.DIRS!.split(',')) forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(); let t = 0, under = 0, control: number | undefined, hold: number | undefined; n += 1;
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const on0 = s.rider.attached, input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, on0, s.recovery.state !== 'free') };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP;
      const on = s.rider.attached, h = on ? s.renderPoint(2, a) : a.copy(s.surfer.nodes[2].position), g = s.surfer.controlGain;
      if (!on && s.recovery.state !== 'free') hold ??= t;
      if (!on && g > 0.1 && t > 0.2) control ??= t;
      if (f.water.surfaceAt(h.x, h.z) <= h.y) continue;
      under += STEP; if (!on) gains.push(g);
      const k = on ? (s.rider.climbingOn ? '5 climbing on' : '6 lying') : s.recovery.state !== 'free' ? '4 holding the board' : g > 0.5 ? '3 free, over half control' : g > 0.1 ? '2 free, some control' : t < 1 ? '0 free, no control, before the key' : '1 free, no control, key held';
      by[k] = (by[k] ?? 0) + STEP;
    }
    falls.push(under); from.push(control ?? FOR); held.push(hold ?? FOR);
  }, { extra });
  const q = (v: number[], p: number) => v.slice().sort((x, y) => x - y)[Math.min(v.length - 1, Math.floor(p * v.length))].toFixed(2);
  console.log(`${arm}: ${n} falls, head under ${(falls.reduce((x, y) => x + y, 0) / n).toFixed(2)} s in the mean; first control at ${q(from, 0.5)} [${q(from, 0.9)}] s, hand on the board at ${q(held, 0.5)} [${q(held, 0.9)}] s`);
  for (const k of Object.keys(by).sort()) console.log(`   ${k.slice(2).padEnd(38)} ${(by[k] / n).toFixed(2)} s a fall`);
}
