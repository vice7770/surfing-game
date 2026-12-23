/**
 * **What a step costs** with today's body and with the own one (`?lying=body`): one surfer on plane water through paddling, a pop-up, five seconds of standing and lying down again, over and over, the two
 * bodies in turn. Bundle with rolldown, run with node; prints the middle and the slowest twentieth of the steps by phase, ms.
 */
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideSessionOptions } from '../../../../../src/physics/RideSession';

const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const STEP = 1 / 60;
const spent: Record<string, Record<string, number[]>> = { today: {}, own: {} };
for (let round = 0; round < 24; round += 1) {
  for (const [name, options] of [['today', HIS], ['own', { ...HIS, lying: 'body' }]] as [string, RideSessionOptions][]) {
    const water = new PlaneWater({ slopeZ: -0.25 });
    const session = new RideSession(options);
    session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'prone' }, water);
    for (let n = 0; n < 720; n += 1) {
      const t = n * STEP;
      if (n === 540) session.rider.lieDown(session.board);
      const phase = session.rider.attached ? session.phase : 'off';
      const from = performance.now();
      session.step(STEP, water, { paddle: t < 3, popUp: n === 180, steer: 0 });
      if (round >= 4) (spent[name][phase] ??= []).push(performance.now() - from);
    }
  }
}
for (const phase of ['prone', 'push', 'landing', 'standing', 'recover']) {
  const row = Object.entries(spent).map(([name, by]) => {
    const all = (by[phase] ?? []).sort((a, b) => a - b);
    return `${name} ${all.length ? `${all[all.length >> 1].toFixed(3)} (${all[Math.floor(all.length * 0.95)].toFixed(3)})` : '-'}`;
  });
  console.log(phase.padEnd(9), row.join('   '));
}
