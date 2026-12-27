/** One moment of a surfer, the body of the physics beside the drawn one, as `startTrace.ts` writes it and `startLines.ts` reads it; and the page's switches for the drawing. */
import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { FALL_START } from '../../../../src/scene/rig/bodyInertia';
import { backShapeSwitch, bodyMovesSwitch, duckDrawnSwitch, fallStartSwitch, RIG_SWITCHES, turnOverSwitch } from '../../../../src/scene/rig/stanceBlend';
import { DrawnSurfer } from './drawn';

type Any = any;
const v = new Vector3(), w = createWaterSample(), r = (a: number[]) => a.map((x) => Math.round(x * 1e5) / 1e5);
/** A surfer drawn as the page at `search` draws them, with `rig` on top. */
export function drawnAs(session: Any, opts: Any, search: string, { start, ...rig }: Any = {}): DrawnSurfer {
  for (const k of Object.keys(RIG_SWITCHES)) delete (RIG_SWITCHES as Any)[k];
  const who = new DrawnSurfer(session, opts);
  Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', fallUp: opts.fallUp, fallBody: opts.fallBody }, bodyMovesSwitch(search), backShapeSwitch(search), duckDrawnSwitch(search), turnOverSwitch(search), fallStartSwitch(search), rig); Object.assign(FALL_START, start);
  return who;
}
/** How deep the board's nose and tail are, the air in the water at its middle, and the water's own speed there. */
function lies({ board }: Any, water: Any): Any {
  const end = (k: number) => { v.set(0, 0, k * board.halfExtents.z).applyQuaternion(board.orientation).add(board.position); return water.surfaceAt(v.x, v.z) - v.y; }, nose = end(1), tail = end(-1), p = board.position;
  water.sampleAt(p.x, p.y, p.z, w); return { ends: r([nose, tail]), air: w.voidFraction ?? 0, flow: r([w.flowX, w.flowY, w.flowZ]), wet: w.wet };
}
/** Draws the session at `t` s (the clock has to go on from step to step: one that stands still draws the last picture again) and tells the step: `on` the board or off it, the board (place, turn, speed), the seven parts (places; speeds once off), the drawn joints, the water's height at each part and the board, the pushes, every bone's turn. */
export function moment(s: Any, water: Any, who: DrawnSurfer, t: number, input: Any): Any {
  const on = s.rider.attached, { surfer, board: b } = s, parts = Array.from({ length: 7 }, (_, i) => (on ? s.rider.partPosition(i, v) : v.copy(surfer.nodes[i].position)).toArray()), drawn = who.draw(t, input);
  return { t, on, ...lies(s, water), board: r([...b.position.toArray(), ...b.orientation.toArray()]), vb: r(b.velocity.toArray()), parts: parts.map(r), seen: Array.from({ length: 7 }, (_, i) => r(s.renderPoint(i, v).toArray())), v: on ? undefined : surfer.nodes.map((n: Any) => r(n.velocity.toArray())),
    drawn: Object.fromEntries(Object.entries(drawn).map(([k, p]) => [k, r(p)])), water: r([...parts, b.position.toArray()].map((p) => water.surfaceAt(p[0], p[2]))),
    J: on ? undefined : { board: r(surfer.lastContacts.board.toArray()), lip: r(surfer.lastContacts.lip.toArray()), forces: Object.fromEntries(Object.entries(surfer.lastForces).map(([k, p]: Any) => [k, r(p.toArray())])), wet: r(surfer.nodes.map((n: Any) => n.submersion)) },
    turns: r([...who.bones.values()].flatMap((bone) => bone.getWorldQuaternion(who.turn).toArray())) };
}
/** What `startLines.ts` needs of a fall besides its steps. */
export const about = (s: Any, who: DrawnSurfer): Any => ({ names: [...who.bones.keys()], half: s.board.halfExtents.toArray(), radii: s.surfer.nodes.map((n: Any) => n.radius), masses: s.surfer.nodes.map((n: Any) => n.mass) });
/** Takes one thing away in the bench alone, for 0.6 s from the fall on, to find a cause (`startTrace.ts`'s `take`). Before the fall. */
export function without(s: Any, take: string[]): void {
  const { surfer, rider, board } = s, has = (k: string) => take.includes(k), soon = () => surfer.since < 0.6; let left = 1;
  if (has('rates')) s.partsWere = undefined;
  if (has('muscles')) { const pull = s.muscles.step.bind(s.muscles); s.muscles.step = (dt: number, parts: Any, feels: Any) => { if (feels.since > 0.6) pull(dt, parts, feels); }; }
  if (has('deck')) { const meet = surfer.resolveBoardContact.bind(surfer); surfer.resolveBoardContact = (b: Any) => { if (!soon()) meet(b); }; }
  if (has('twice')) { const lets = rider.separate.bind(rider); rider.separate = (cause: Any) => { left = 1 - Math.min(1, (board.substepsTaken + 1) / Math.max(1, board.substeps, rider.standingSubsteps ?? 0)); lets(cause); }; }
  const step = surfer.step.bind(surfer), dry = { sampleAt: (_: Any, out: Any) => Object.assign(out, { wet: false, outsideDomain: false, surfaceY: -1e3, bedY: -1e3, voidFraction: 0, breaking: 0 }) };
  surfer.step = (dt: number, water: Any, input: Any) => {
    if (has('twice') && surfer.since === 0) for (const n of surfer.nodes) n.position.addScaledVector(n.velocity, -(1 - left) * dt);
    step(dt, has('water') && soon() ? dry : water, input);
  };
}
