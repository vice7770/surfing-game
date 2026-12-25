/** Is the muscles' front the chest's? At the last picture before each fall: the angle between the drawn chest's facing and the front the muscles start with, and between the two spines. Env: DIRS, ONLY. */
import { Vector3 } from 'three';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';
import { STEP } from './common';
import { StanceGauge } from '../../../../src/scene/rig/stanceGauge';
type Any = any;
const E = process.env, only = E.ONLY?.split(',');
for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any, chest = new Vector3();
  forEachFall(dir, (f) => {
    const s = f.session, m = s.surfer.muscles;
    const front = new Vector3(0, 0, 1).applyQuaternion(m.turn), up = new Vector3(0, 1, 0).applyQuaternion(m.turn);
    console.log(`${dir.split('/').pop()} ${f.name} ${f.style}: front off the drawn chest's ${(front.angleTo(chest) * 57.3).toFixed(0)}°, spine ${up.toArray().map((x) => x.toFixed(2))}, chest ${chest.toArray().map((x) => x.toFixed(2))}, parts left-right along the drawn left ${s.surfer.nodes[3].position.clone().sub(s.surfer.nodes[4].position).dot(new Vector3().crossVectors(up, chest)).toFixed(2)} m arms, ${s.surfer.nodes[5].position.clone().sub(s.surfer.nodes[6].position).dot(new Vector3().crossVectors(up, chest)).toFixed(2)} m legs`);
  }, { extra: { climbWater: 'board', fallUp: 'on', fallBody: 'muscles' }, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; who = new DrawnSurfer(session, f.opts); } who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); if (session.rider.attached) chest = new StanceGauge(who!.bones).joints().chestFacing.clone(); } });
}
