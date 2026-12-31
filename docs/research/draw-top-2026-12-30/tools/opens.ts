/** Dev only: how quickly the clip's shape may come in at the top (`LIP.opens`, 1/s): the fastest joints against how far the shoulders and the head are where the physics and the clip have them. Args: states files; OPENS (35,28,22,18); EVERY. */
import '../../../../scripts/stability-location';
import { LIP } from '../../../../src/scene/rig/lipTurn';
import { lay, statesOf } from './lay';
const every = Number(process.env.EVERY ?? 1);
for (const file of process.argv.slice(2)) for (const opens of (process.env.OPENS ?? '35,28,22,18').split(',').map(Number)) {
  (LIP as any).opens = opens;
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, rows = lay(file, { every, switches: { topBody: 'on' } }).filter((p) => p.phase === 'standing' && p.t - t0 > 1), top = rows.reduce((a, b) => (b.nose > a.nose ? b : a));
  const near = rows.filter((p) => Math.abs(p.t - top.t) < 0.55), best = (k: string) => Math.max(...near.map((p) => Math.max(...Object.entries(p.fast).filter(([n]) => n.startsWith(k)).map(([, v]) => v)))).toFixed(1);
  const at = (dt: number) => near.reduce((a, b) => (Math.abs(b.t - top.t - dt) < Math.abs(a.t - top.t - dt) ? b : a));
  console.log(`${name.padEnd(12)} opens ${opens} | fastest: back ${best('back')} neck ${best('neck')} shoulder ${best('shoulder')} elbow ${best('elbow')} thigh ${best('thigh')} knee ${best('knee')} | shoulders ahead at -0.1 0 0.1 0.2 0.3 0.4: ${[-0.1, 0, 0.1, 0.2, 0.3, 0.4].map((d) => (at(d).as.pelvis - at(d).as.chest).toFixed(0)).join(' ')} | trunk ${[0, 0.1, 0.2, 0.3].map((d) => at(d).trunk.toFixed(0)).join(' ')}`);
}
