import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { StanceName } from '../physics/riderPosture';
import { BOARD_CENTRE, drawnDeckAt, railHalfWidth } from '../scene/rig/boardDeck';
import { BONES } from '../scene/rig/humanoidBones';
import { PosedBody } from '../scene/rig/posedBody';
import type { RiderVisualState } from '../scene/rig/riderVisualState';
import { RIG_SWITCHES, duckDrawnSwitch } from '../scene/rig/stanceBlend';
import { FILM_JOINT, FILM_SCENARIOS, filmBody, remoteDrawer, spikesWithin, trackDrawer, type FilmFrame, type FilmPose } from './bodyFilm';

// `?duckDrawn=trail` (`diveTrail.ts`): the player's duck-dive as a surfer does it. The film's dive: pressed from 1 to 2.5 s, on flat water.
const dive = FILM_SCENARIOS.find((scenario) => scenario.name === 'a duck-dive')!;
/** The page's own player: its stroke is known. */
const player = (stance: StanceName) => (bones: Parameters<FilmPose>[0]) => {
  const body = new PosedBody(bones);
  return (state: RiderVisualState) => {
    state.stance = stance;
    Object.assign(state.stroke, { strokes: false, left: 0.3, right: 0.8, cycle: 1.06, pull: 0.28, leftEffort: 0, rightEffort: 0 });
    body.update(state);
  };
};
const film = (stance: StanceName, rate = 60) => filmBody(dive, { rate, drawer: trackDrawer, pose: player(stance) });
/** Hip, knee, ankle. */
const LEG = { left: [0, 1, 2], right: [6, 7, 8] } as const;
const on = (frame: FilmFrame, joint: number) => frame.joints[joint].clone().add(BOARD_CENTRE);
/** How far the leg from the hip to the ankle points out to the side of the trunk's line, degrees. */
function aside(frame: FilmFrame, side: 'left' | 'right'): number {
  const across = on(frame, 0).sub(on(frame, 6));
  const spine = on(frame, FILM_JOINT.shoulder.left).add(on(frame, FILM_JOINT.shoulder.right)).sub(on(frame, 0)).sub(on(frame, 6)).normalize();
  across.addScaledVector(spine, -across.dot(spine)).normalize();
  const leg = on(frame, LEG[side][2]).sub(on(frame, LEG[side][0])).normalize();
  return Math.abs(Math.asin(leg.dot(across))) * (180 / Math.PI);
}

/**
 * The player's dive with the physics' trunk laid another way over the board: `spine` (hips to chest, on the board) from `from` s, come to in 0.4 s; it and its
 * head about the chest, as the water does it. `seen` is told each picture.
 */
const thrown = (from: number, spine: (time: number) => Vector3, seen: (time: number, bones: Parameters<FilmPose>[0], state: RiderVisualState, spine: Vector3) => void): FilmPose => (bones) => {
  const pose = player('regular')(bones);
  let zero = Number.NaN;
  return (state) => {
    if (Number.isNaN(zero)) zero = state.clock;
    const time = state.clock - zero;
    if (time > from && state.phase === 'prone' && state.swim.ducking) {
      const [pelvis, torso, head] = state.points;
      const share = Math.min(1, (time - from) / 0.4);
      const own = torso.clone().sub(pelvis);
      const wanted = spine(time).normalize().applyQuaternion(state.boardQuaternion);
      const turn = new Quaternion().slerp(new Quaternion().setFromUnitVectors(own.clone().normalize(), wanted), share * share * (3 - 2 * share));
      pelvis.copy(torso).sub(own.applyQuaternion(turn));
      head.sub(torso).applyQuaternion(turn).add(torso);
      pose(state);
      seen(time, bones, state, torso.clone().sub(pelvis).normalize());
    } else pose(state);
  };
};
const at = (bones: Parameters<FilmPose>[0], name: string) => bones.get(name)!.getWorldPosition(new Vector3());

describe('the duck-dive drawn as a surfer does it (`?duckDrawn=trail`)', () => {
  afterEach(() => { RIG_SWITCHES.duckDrawn = undefined; RIG_SWITCHES.bodyMoves = undefined; });

  it('is a dev switch, off by default', () => {
    expect(duckDrawnSwitch('?duckDrawn=trail')).toEqual({ duckDrawn: 'trail' });
    expect(duckDrawnSwitch('?duckDrawn=TRAIL')).toEqual({ duckDrawn: 'trail' });
    expect(duckDrawnSwitch('?duckDrawn=trail', false)).toEqual({});
    for (const search of ['', '?duckDrawn', '?duckDrawn=old', '?duckDrawn=on']) expect(duckDrawnSwitch(search), search).toEqual({});
  });

  it.each(['regular', 'goofy'] as const)('trails the free leg, kneels on the tail and holds the rails, %s', (stance) => {
    RIG_SWITCHES.bodyMoves = 'clips';
    RIG_SWITCHES.duckDrawn = 'trail';
    const [free, back] = stance === 'regular' ? (['left', 'right'] as const) : (['right', 'left'] as const);
    const frames = film(stance).frames.filter((frame) => frame.free);
    expect(frames.length).toBeGreaterThan(90);
    for (const frame of frames) {
      const at = `${frame.time.toFixed(2)} s`;
      expect(aside(frame, free), at).toBeLessThan(25);
      // Neither shin nor thigh of the free leg in the board: over the deck wherever it is over the board.
      for (const share of [0.5, 1]) {
        const point = on(frame, LEG[free][1]).lerp(on(frame, LEG[free][2]), share);
        if (Math.abs(point.z) < 0.88 && frame.time > 1.1) expect(point.y - drawnDeckAt(point.x, point.z), at).toBeGreaterThan(0.03);
      }
      if (frame.time < 1.65 || frame.time > 2.5) continue;
      const knee = on(frame, LEG[back][1]);
      expect(Math.abs(knee.y - drawnDeckAt(knee.x, knee.z) - 0.05), at).toBeLessThan(0.02);
      expect(knee.z, at).toBeLessThan(-0.45);
      // The wrists just over the rails, not far in or out: the palm lies on the rail.
      for (const side of ['left', 'right'] as const) {
        const wrist = on(frame, FILM_JOINT.hand[side]);
        const half = railHalfWidth(wrist.z);
        const rail = new Vector3((side === 'left' ? 1 : -1) * half, drawnDeckAt(half, wrist.z), wrist.z);
        expect(wrist.distanceTo(rail), at).toBeLessThan(0.08);
        expect(wrist.y, at).toBeGreaterThan(rail.y + 0.02);
      }
    }
  }, 240_000);

  it('comes in from the paddling and goes back onto the board without a jump, at 60 and 120 Hz', () => {
    RIG_SWITCHES.bodyMoves = 'clips';
    RIG_SWITCHES.duckDrawn = 'trail';
    for (const rate of [60, 120]) {
      const drawn = film('regular', rate);
      const back = drawn.frames.find((frame, i) => i > 0 && !frame.free && drawn.frames[i - 1].free)!.time;
      const within = spikesWithin(drawn, 0.95, back + 1.3);
      expect(within.jointSpeed, `${rate} Hz`).toBeLessThan(8);
      expect(within.jointSpike, `${rate} Hz`).toBeLessThan(6);
      expect(within.boneSpike, `${rate} Hz`).toBeLessThan(16);
    }
  }, 240_000);

  // Hips to chest, on the board: on its head over the board; lying across it; the wrong way round, head down.
  it.each([['on its head', [0.1, -0.9, 0.42]], ['across the board', [-0.8, -0.1, 0.55]], ['the wrong way round', [0.3, -0.5, -0.8]]] as const)('coming up with the trunk %s, folds the legs along the board', (_name, [x, y, z]) => {
    RIG_SWITCHES.bodyMoves = 'clips';
    RIG_SWITCHES.duckDrawn = 'trail';
    let pictures = 0;
    const pose = thrown(2.7, () => new Vector3(x, y, z), (time, bones, state, spine) => {
      if (time < 3.8) return;
      pictures += 1;
      for (const side of ['left', 'right'] as const) {
        const thigh = at(bones, BONES.leg[side]).sub(at(bones, BONES.upLeg[side])).normalize();
        const shin = at(bones, BONES.foot[side]).sub(at(bones, BONES.leg[side])).normalize();
        expect(thigh.angleTo(spine) * (180 / Math.PI), `${time.toFixed(2)} s`).toBeGreaterThan(80);
        expect(shin.angleTo(thigh) * (180 / Math.PI), `${time.toFixed(2)} s`).toBeLessThan(50);
        const own = thigh.applyQuaternion(state.boardQuaternion.clone().invert());
        expect(Math.acos(Math.abs(own.z)) * (180 / Math.PI), `${time.toFixed(2)} s`).toBeLessThan(45);
      }
    });
    filmBody(dive, { rate: 60, drawer: trackDrawer, pose });
    expect(pictures).toBeGreaterThan(20);
  }, 240_000);

  it('never spins a foot as the leg passes straight up from the deck', () => {
    RIG_SWITCHES.bodyMoves = 'clips';
    RIG_SWITCHES.duckDrawn = 'trail';
    const last = { left: new Quaternion(), right: new Quaternion() };
    let pictures = 0;
    let most = 0;
    let off = 180;
    // Pressing and coming up, the trunk goes over as a wave throws it: the straight leg points straight up from the deck on the way.
    const pose = thrown(1.6, (time) => new Vector3(0.3 - 1.4 * Math.max(0, time - 1.9), -0.85, -0.6), (time, bones, state) => {
      const seen = time > 1.9 && time < 4.5;
      if (seen) pictures += 1;
      for (const side of ['left', 'right'] as const) {
        const foot = bones.get(BONES.foot[side])!.quaternion;
        if (seen) most = Math.max(most, last[side].angleTo(foot));
        last[side].copy(foot);
        const shin = at(bones, BONES.foot[side]).sub(at(bones, BONES.leg[side])).normalize();
        if (seen) off = Math.min(off, shin.angleTo(new Vector3(0, 1, 0).applyQuaternion(state.boardQuaternion)) * (180 / Math.PI));
      }
    });
    filmBody(dive, { rate: 60, drawer: trackDrawer, pose });
    expect(pictures).toBeGreaterThan(60);
    expect(off).toBeLessThan(3);
    expect(most * (180 / Math.PI)).toBeLessThan(40);
  }, 240_000);

  it('leaves another player\'s surfer as it was, to the bit', () => {
    const shot = () => filmBody(dive, { rate: 30, drawer: remoteDrawer, pose: (bones) => { const body = new PosedBody(bones); return (state) => body.update(state); } }).frames.map((frame) => frame.joints.map((joint) => joint.toArray()));
    const today = shot();
    RIG_SWITCHES.duckDrawn = 'trail';
    expect(shot()).toEqual(today);
  }, 240_000);
});
