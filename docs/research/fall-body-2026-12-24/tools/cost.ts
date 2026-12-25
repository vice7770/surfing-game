/**
 * What a fallen body costs: the same recorded falls gone through ROUNDS times, the arms one after the other in each round, and of every step the fastest time (the work is the same each round, so what is
 * more is the machine's). Per arm, millionths of a second: the session's step while the surfer is off the board, the surfer's own part of it, and the drawn body a picture; the mean and the worst tenth.
 * Env: DIRS, ONLY, FOR (s, 4), ROUNDS (5), ARMS (JSON: name -> options).
 */
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 4), ROUNDS = Number(E.ROUNDS ?? 5), only = E.ONLY?.split(','), arms = Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"muscles":{"fallUp":"on","fallBody":"muscles"}}')) as [string, Any][];
const best = new Map<string, { step: number; surfer: number; draw: number; on: boolean }>();
for (let round = 0; round < ROUNDS; round += 1) for (const [arm, extra] of arms) for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any;
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(); let t = 0, n = 0;
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
      let surfer = 0; const own = s.surfer.step;
      s.surfer.step = function (...a: Any[]) { const at = performance.now(), out = own.apply(this, a); surfer += performance.now() - at; return out; };
      const at0 = performance.now(); s.step(STEP, f.own, input); const step = performance.now() - at0; delete s.surfer.step;
      if (f.strikes) s.strike(f.lip); t += STEP; n += 1;
      const at1 = performance.now(); who!.draw(f.ride.fell + t, input); const draw = performance.now() - at1;
      const key = `${arm}|${f.name} ${f.style}|${n}`, was = best.get(key);
      best.set(key, { step: Math.min(step, was?.step ?? Infinity), surfer: Math.min(surfer, was?.surfer ?? Infinity), draw: Math.min(draw, was?.draw ?? Infinity), on: s.rider.attached });
    }
  }, { only: (name) => !only || only.includes(name), extra, before: (session, _water, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = extra.fallUp; who = new DrawnSurfer(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 1) who!.draw(t, { paddle: false, popUp: false, steer: 0 }); } });
}
for (const [arm] of arms) {
  const all = [...best].filter(([k, v]) => k.startsWith(`${arm}|`) && !v.on).map(([, v]) => v), line = (k: 'step' | 'surfer' | 'draw') => { const v = all.map((x) => x[k] * 1000).sort((a, b) => a - b); return `${k} ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} [${v[Math.floor(0.9 * v.length)].toFixed(1)}]`; };
  console.log(arm.padEnd(9), all.length, 'steps |', line('step'), '|', line('surfer'), '|', line('draw'));
}
