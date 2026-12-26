/**
 * What a fallen body costs: the same recorded falls gone through ROUNDS times, the arms one after the other in each round, and of every step the fastest time (the work is the same each round, so what is
 * more is the machine's). Per arm, millionths of a second: the session's step while the surfer is off the board, the board's part of it (its own business: how much of it is wet), the surfer's, the rest (leash,
 * contact, holding on), the thrown water, and the drawn body a picture; the mean and the worst tenth. Falling and swimming apart from at the board.
 * TWIN=1: at every step a copy of the same surfer and board, in the same water, is also stepped with the first arm's options, before or after by turns: `twin`, its board's part, beside `board`.
 * Env: DIRS, ONLY, FOR (s, 4), ROUNDS (5), ARMS (JSON: name -> options), TWIN.
 */
import { BODY_SHEETS, bodySplashes } from '../../../../src/physics/bodySplash';
import { createBoardSpraySheet } from '../../../../src/physics/boardSpray';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { RideSession } from '../../../../src/physics/RideSession';
import { backKeys, copyFall, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 4), ROUNDS = Number(E.ROUNDS ?? 5), only = E.ONLY?.split(','), arms = Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"muscles":{"fallUp":"on","fallBody":"muscles"}}')) as [string, Any][];
type Row = Record<'step' | 'board' | 'surfer' | 'contact' | 'carry' | 'other' | 'splash' | 'draw' | 'twin', number>;
const best = new Map<string, Row & { on: boolean; held: boolean }>(), sheets = Array.from({ length: BODY_SHEETS }, createBoardSpraySheet);
for (let round = 0; round < ROUNDS; round += 1) for (const [arm, extra] of arms) for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any;
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(), twin: Any = E.TWIN ? new RideSession({ ...f.opts, ...arms[0][1] }) : undefined; let t = 0, n = 0;
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
      const now: Any = { board: 0, surfer: 0, contact: 0, carry: 0 }, held = s.recovery.state !== 'free';
      const timed = (owner: Any, name: string, as: string) => { if (!owner) return () => undefined; const own = owner[name]; owner[name] = function (...a: Any[]) { const at = performance.now(), out = own.apply(this, a); now[as] += performance.now() - at; return out; }; return () => delete owner[name]; };
      const undo = [timed(s.surfer, 'step', 'surfer'), timed(s.board, 'step', 'board'), timed(s.surfer, 'resolveBoardContact', 'contact'), timed((s as Any).field, 'carry', 'carry')];
      // The hold isn't copied: only the board's own step is timed.
      const other = () => { if (!twin || s.rider.attached) return; const undoTwin = timed(twin.board, 'step', 'twin'); twin.step(STEP, f.own, input); undoTwin(); };
      now.twin = 0; if (twin && !s.rider.attached) copyFall(s, twin, f.own); if (round % 2) other();
      const at0 = performance.now(); s.step(STEP, f.own, input); const step = performance.now() - at0; for (const u of undo) u(); if (!(round % 2)) other();
      const at2 = performance.now(); bodySplashes(s.surfer, sheets); const splash = performance.now() - at2; now.other = step - now.board - now.surfer - now.contact - now.carry;
      if (f.strikes) s.strike(f.lip); t += STEP; n += 1;
      const at1 = performance.now(); who!.draw(f.ride.fell + t, input); const draw = performance.now() - at1;
      const key = `${arm}|${f.name} ${f.style}|${n}`, was: Any = best.get(key), row: Any = { ...now, step, splash, draw };
      if (was) for (const k of Object.keys(row)) row[k] = Math.min(row[k], was[k]);
      best.set(key, { ...row, on: s.rider.attached, held });
    }
  }, { only: (name, style) => !only || only.includes(name) || only.includes(`${name} ${style}`), extra, before: (session, _water, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = extra.fallUp; who = new DrawnSurfer(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 1) who!.draw(t, { paddle: false, popUp: false, steer: 0 }); } });
}
for (const held of [false, true]) for (const [arm] of arms) {
  const all = [...best].filter(([k, v]) => k.startsWith(`${arm}|`) && !v.on && v.held === held).map(([, v]) => v), line = (k: keyof Row) => { const v = all.map((x) => x[k] * 1000).sort((a, b) => a - b); return `${k} ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} [${v[Math.floor(0.9 * v.length)].toFixed(1)}]`; };
  if (all.length) console.log((held ? 'at the board' : 'falling').padEnd(12), arm.padEnd(9), all.length, 'steps |', (['step', 'board', ...(E.TWIN ? ['twin'] : []), 'surfer', 'contact', 'carry', 'other', 'splash', 'draw'] as (keyof Row)[]).map(line).join(' | '));
}
