/**
 * Is the picture the same as another version's, to the last bit? Every recorded ride and fall drawn step by step until a second after the surfer lies on the board again: one number (FNV-1a over the doubles' bytes) a fall for the
 * board's and the surfer's places and speeds, one for every bone's place and turn, a line a fall, and the two as they stand before the step of the fall. Bundled from both versions, the two lists are compared. Env: DIRS, ONLY, FOR (s, 10), EXTRA (JSON: options), PICTURES (1: every step; 2: every second one).
 */
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 10), EVERY = Number(E.PICTURES ?? 1), only = E.ONLY?.split(','), extra: Any = JSON.parse(E.EXTRA ?? '{"climbWater":"board"}'), one = new Float64Array(1), bytes = new Uint8Array(one.buffer);
class Sum { at = 0x811c9dc5; n = 0; add(...v: number[]): void { for (const x of v) { one[0] = x; for (let i = 0; i < 8; i += 1) this.at = Math.imul(this.at ^ bytes[i], 0x01000193) >>> 0; this.n += 1; } } }
for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any, ride = new Sum(), drawn = new Sum(), k = 0;
  const see = (s: Any, t: number, input: Any): void => {
    ride.add(...s.board.position.toArray(), ...s.board.orientation.toArray(), ...s.board.velocity.toArray()); for (const n of s.surfer.nodes) ride.add(...n.position.toArray(), ...n.velocity.toArray());
    if (k++ % EVERY) return; who!.draw(t, input); for (const b of who!.bones.values()) drawn.add(...b.position.toArray(), ...b.quaternion.toArray());
  };
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(), until = `${ride.at.toString(16)} ${drawn.at.toString(16)}`; let t = 0, on = -1;
    while (t < FOR && (on < 0 || t < on + 1) && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; if (s.rider.attached && !s.rider.climbingOn && on < 0) on = t; see(s, f.at * STEP, input);
    }
    console.log(`${dir.split('/').pop()} ${f.name} ${f.style} steps ${k} ride ${ride.at.toString(16)} (${ride.n}) drawn ${drawn.at.toString(16)} (${drawn.n}) | until the fall ${until}`); made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; who = new DrawnSurfer(session, { ...f.opts, ...extra }); ride = new Sum(); drawn = new Sum(); k = 0; } see(session, t, f.ride.inputs[Math.round(t / STEP) - 1]); } });
}
