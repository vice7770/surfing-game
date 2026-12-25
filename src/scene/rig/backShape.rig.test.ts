import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { STANCE_RECIPES, TURN_FILMS, drawnRecipe } from '../../dev/ridingPoses';
import { AttachedRider } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import { HIP } from './backShape';
import { BOARD_CENTRE, drawnDeckAt } from './boardDeck';
import { GET_UP } from './getUp';
import { HumanoidRig } from './HumanoidRig';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';

// `?backShape=human` on the game's five surfers (`backShape.ts`).
const DEG = 180 / Math.PI;
const SURFERS = ['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'];
const BACKS = [BONES.hips, ...BONES.spine, BONES.neck, BONES.head];
const place = (bone: Bone) => bone.getWorldPosition(new Vector3());

function surfer(id: string) {
  const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
  const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const rest = new Map(BACKS.map((name) => [name, bones.get(name)!.getWorldQuaternion(new Quaternion())]));
  const left = place(bones.get(BONES.upLeg.left)!).sub(place(bones.get(BONES.upLeg.right)!)).normalize();
  const thigh = (side: 'left' | 'right') => place(bones.get(BONES.leg[side])!).sub(place(bones.get(BONES.upLeg[side])!)).normalize();
  const hung = { left: thigh('left'), right: thigh('right') };
  /** The upper of two joints against the lower, from how they stand in the file: forward +, degrees; and the whole turn between them. */
  const bent = (lower: string, upper: string) => {
    const moved = (name: string) => bones.get(name)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(name)!.clone().invert());
    const turn = moved(lower).invert().multiply(moved(upper));
    if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
    const angle = 2 * Math.acos(Math.min(1, turn.w));
    return { forward: angle < 1e-6 ? 0 : (new Vector3(turn.x, turn.y, turn.z).dot(left) / Math.sin(angle / 2)) * angle * DEG, whole: angle * DEG };
  };
  /** How far the thigh bent the more is on the pelvis from how it hangs in the file, degrees. */
  const hip = () => {
    const pelvis = bones.get(BONES.hips)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(BONES.hips)!.clone().invert());
    return Math.max(...(['left', 'right'] as const).map((side) => thigh(side).angleTo(hung[side].clone().applyQuaternion(pelvis)))) * DEG;
  };
  return { bones, bent, hip };
}

/** The named pose drawn: the back's joints, the trunk's line, and where the neck and the balls of the feet are. */
function drawn(id: string, name: string, stance: StanceName, shape: 'human' | undefined) {
  const { bones, bent, hip } = surfer(id);
  Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: shape });
  const body = new PosedBody(bones);
  drawnRecipe(STANCE_RECIPES[name], stance, new Vector3(0, 0.03, 0), (world) => {
    const turn = Number.isFinite(world.steer) ? world.steer : 0;
    Object.assign(world.held, { stick: Math.abs(turn) > 0.05 ? Math.sign(turn) : 0, crouch: 0, compress: /compress|hand/.test(name) ? 1 : 0 });
    body.update(world);
  });
  const base = place(bones.get(BONES.spine[0])!), neck = place(bones.get(BONES.neck)!);
  return { joints: [0, 1, 2].map((i) => bent(BACKS[i], BACKS[i + 1])), back: bent(BONES.hips, BONES.spine[2]), looks: [bent(BONES.spine[2], BONES.neck).whole, bent(BONES.neck, BONES.head).whole], hip: hip(), line: neck.clone().sub(base).normalize(), neck, feet: [place(bones.get(BONES.toe.left)!), place(bones.get(BONES.toe.right)!)] };
}

/** A surfer who gets up on flat water, 60 pictures a second from half a second before the push to 0.9 s after it: the body in the board's frame. */
function getsUp(id: string, stance: StanceName, shape: 'human' | undefined) {
  const { bones, bent, hip } = surfer(id);
  Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: shape });
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 6));
  const rider = new AttachedRider(board.shape, { phase: 'prone', stance });
  board.attach(rider);
  const water = new PlaneWater(), state = createRiderVisualState(), motion = new RiderMotion(), body = new PosedBody(bones), inverse = new Quaternion();
  const at = (name: string) => place(bones.get(name)!).sub(state.boardPosition).applyQuaternion(inverse);
  // The hand over the deck: the index finger's knuckle over the little one's, and the lowest of the skin under its heel and its fingers' ends, m.
  const palm = (side: 'left' | 'right') => {
    const [index, middle, , little] = BONES.fingers[side].slice(1).map(([knuckle]) => at(knuckle));
    const wrist = at(BONES.hand[side]), long = middle.distanceTo(wrist);
    const over = ({ x, y, z }: Vector3, thick: number) => y + BOARD_CENTRE.y - drawnDeckAt(x + BOARD_CENTRE.x, z + BOARD_CENTRE.z) - thick * long;
    const ends = BONES.fingers[side].slice(1).map(([, before, last]) => over(at(last).add(at(last).sub(at(before)).setLength(0.22 * long)), 0.09));
    // Across the hand's own line, over the deck as it falls off there: on the fingertips the little finger's knuckle is higher only for being nearer the wrist.
    const across = index.clone().sub(little).projectOnPlane(middle.clone().sub(wrist).normalize());
    const { x, z } = middle.clone().add(BOARD_CENTRE);
    const falls = (drawnDeckAt(x + 0.03, z) - drawnDeckAt(x - 0.03, z)) / 0.06;
    return { tilt: across.dot(new Vector3(-falls, 1, 0).normalize()), lowest: Math.min(over(wrist.clone().lerp(middle, 0.36), 0.255), ...ends) };
  };
  const frames = [];
  for (let n = 1, began = Number.NaN; n <= 240 * 2.9; n += 1) {
    if (n === 240) rider.popUp();
    board.step(1 / 240, water);
    if (rider.phase === 'push' && !Number.isFinite(began)) began = n / 240 - rider.inPhase;
    if (n % 4) continue;
    for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
    Object.assign(state, { phase: rider.phase, clock: n / 240, stroke: { ...rider.paddleStroke }, stance, phaseBegan: n / 240 - rider.inPhase });
    Object.assign(state.held, { stick: 0, crouch: 0, compress: 0 });
    state.boardPosition.copy(board.position);
    state.boardQuaternion.copy(board.orientation);
    motion.update(state, state.clock);
    body.update(state);
    inverse.copy(state.boardQuaternion).invert();
    const neck = at(BONES.neck);
    frames.push({ t: n / 240 - began, phase: rider.phase, neck, line: neck.clone().sub(at(BONES.spine[0])).normalize(), back: bent(BONES.hips, BONES.spine[2]).forward, hip: hip(), hands: [at(BONES.hand.left), at(BONES.hand.right)], feet: [at(BONES.toe.left), at(BONES.toe.right)], palms: (['left', 'right'] as const).map(palm) });
  }
  return frames;
}

describe('the drawn back (`?backShape=human`)', () => {
  afterEach(() => Object.assign(RIG_SWITCHES, { bodyMoves: undefined, backShape: undefined }));

  it.each(SURFERS)('%s: along one upright line it stands as in the file', (id) => {
    const { bones, bent } = surfer(id);
    const rig = new HumanoidRig(bones) as unknown as { rest: Map<string, unknown>; backRests: { name: string; straight: unknown; own: unknown }[]; orient(name: string, direction: Vector3, hint: Vector3): void };
    const up = new Vector3().subVectors(place(bones.get(BONES.neck)!), place(bones.get(BONES.spine[0])!)).normalize();
    const lay = (curve: 'straight' | 'own') => {
      for (const rest of rig.backRests) rig.rest.set(rest.name, rest[curve]);
      for (const { name } of rig.backRests) rig.orient(name, up, new Vector3(0, 0, 1));
      return Math.max(...[0, 1, 2].map((i) => bent(BACKS[i], BACKS[i + 1]).whole));
    };
    expect(lay('own')).toBeLessThan(1);
    // On one straight line, as every pose lays them first, they don't: the women's by 4 degrees, the men's by far more.
    expect(lay('straight')).toBeGreaterThan(3);
  });

  const named = ['trim', 'compress-frontside', 'compress-backside', 'drop', 'top-turn-frontside', 'cutback-frontside'];
  describe.each(['regular', 'goofy'] as const)('%s', (stance) => {
    it.each(SURFERS)('%s: round forward low down, no joint past what it can, the trunk and the feet where they were', (id) => {
      for (const name of named) {
        const today = drawn(id, name, stance, undefined);
        const now = drawn(id, name, stance, 'human');
        for (const joint of now.joints) expect(joint.whole, name).toBeLessThan(45);
        expect(now.joints[2].forward, name).toBeGreaterThan(-10);
        expect(now.back.forward, name).toBeGreaterThan(-5);
        expect(now.back.forward, name).toBeLessThan(90);
        expect(now.line.angleTo(today.line) * DEG, name).toBeLessThan(2);
        expect(now.neck.distanceTo(today.neck), name).toBeLessThan(0.03);
        now.feet.forEach((foot, i) => expect(foot.distanceTo(today.feet[i]), name).toBeLessThan(0.01));
        // The neck and the head share the look; a thigh no further up on the pelvis than a hip goes.
        for (const look of now.looks) expect(look, name).toBeLessThan(45);
        expect(now.hip, name).toBeLessThan(HIP.most + 4);
      }
    });

    it.each(SURFERS)('%s: getting up, the hands, the feet and the trunk are where they were, the back flatter than riding', (id) => {
      const today = getsUp(id, stance, undefined), now = getsUp(id, stance, 'human');
      let seen = 0;
      today.forEach((was, i) => {
        const is = now[i], when = `${is.phase} ${is.t.toFixed(2)}`;
        if (!(is.t > 0 && is.t < GET_UP.hands.leave + 0.5)) return;
        seen += 1;
        expect(is.line.angleTo(was.line) * DEG, when).toBeLessThan(5);
        expect(is.neck.distanceTo(was.neck), when).toBeLessThan(0.05);
        is.feet.forEach((foot, side) => expect(foot.distanceTo(was.feet[side]), when).toBeLessThan(0.02));
        // The legs swinging under with a flatter back than riding: 4 degrees (3.9 at most, on one of the women) past what a hip does, or past today's where that is more.
        expect(is.hip, when).toBeLessThan(Math.max(HIP.never, was.hip) + 4);
        if (is.t > GET_UP.hands.by + 0.1 && is.t < GET_UP.hands.leave) is.hands.forEach((hand, side) => {
          // Where the straight back's shoulders lift a straight arm's hand off the deck (1.7 cm on one woman), the round one's let it lie: lower than that, never higher.
          const off = hand.clone().sub(was.hands[side]);
          expect(Math.hypot(off.x, off.z), when).toBeLessThan(0.01);
          expect(off.y, when).toBeLessThan(0.01);
          expect(off.y, when).toBeGreaterThan(-0.02);
        });
      });
      expect(seen).toBeGreaterThan(60);
    });
  });

  it.each(SURFERS)('%s: getting up, the hands lie flat on the deck, on the heel and then on the fingertips, not in it and not over it', (id) => {
    for (const shape of [undefined, 'human'] as const) {
      const held = getsUp(id, 'regular', shape).filter(({ t }) => t > GET_UP.hands.by + 0.1 && t < GET_UP.hands.leave);
      expect(held.length).toBeGreaterThan(40);
      for (const { t, palms } of held) for (const { tilt, lowest } of palms) {
        expect(tilt, `${t.toFixed(2)} on the thumb`).toBeGreaterThan(-0.006);
        expect(tilt, `${t.toFixed(2)} on the little finger`).toBeLessThan(0.015);
        expect(lowest, `${t.toFixed(2)} in the deck`).toBeGreaterThan(-0.005);
        expect(lowest, `${t.toFixed(2)} over the deck`).toBeLessThan(0.01);
      }
    }
  });

  /** How the head is turned in the world, 60 pictures a second through a turn toward the heels; `clips`: the clips' movements, told the time. */
  function looks(shape: 'human' | undefined, clips: (t: number) => boolean) {
    const { bones } = surfer('surfer5');
    Object.assign(RIG_SWITCHES, { bodyMoves: undefined, backShape: shape });
    const body = new PosedBody(bones), out: { t: number; head: Quaternion }[] = [];
    let next = 0;
    drawnRecipe({ ...TURN_FILMS['turn-heel'], seconds: 3.05 }, 'regular', new Vector3(0, 0.03, 0), (world) => {
      if (world.clock < next) return;
      next = world.clock + 1 / 60 - 1e-6;
      const turn = Number.isFinite(world.steer) ? world.steer : 0;
      Object.assign(world.held, { stick: Math.abs(turn) > 0.05 ? Math.sign(turn) : 0, crouch: 0, compress: 0 });
      RIG_SWITCHES.bodyMoves = clips(world.clock) ? 'clips' : undefined;
      body.update(world);
      out.push({ t: world.clock, head: bones.get(BONES.head)!.getWorldQuaternion(new Quaternion()) });
    });
    return out;
  }

  it('without the clips\' movements the head looks where it looked: the older ones ask for more than a neck can', () => {
    const [was, is] = [looks(undefined, () => false), looks('human', () => false)];
    expect(is.length).toBeGreaterThan(60);
    is.forEach(({ t, head }, i) => expect(head.angleTo(was[i].head) * DEG, `${t.toFixed(2)} s`).toBeLessThan(3));
  });

  it('their row turned in a turn, the neck\'s limits come and go without a jump', () => {
    const at = 1.6;
    for (const on of [true, false]) {
      const [whole, over] = [looks('human', () => on), looks('human', (t) => t >= at === on)];
      const fastest = Math.max(...over.map(({ t, head }, i) => (t > at - 0.02 ? head.angleTo(over[i - 1].head) * DEG : 0)));
      // 6 degrees a picture turned on, as with today's back; 7 turned off, where the head has further to go than today (3.5).
      expect(fastest, `turned ${on ? 'on' : 'off'}`).toBeLessThan(10);
      // The clips' movements begun in the middle of a turn catch up with those begun with it in 1.4 s, the head behind a chest that is still coming round.
      expect(over.at(-1)!.head.angleTo(whole.at(-1)!.head) * DEG, `turned ${on ? 'on' : 'off'}`).toBeLessThan(5);
    }
  });

  it.each(['regular', 'goofy'] as const)('%s: without the clips\' movements the next picture finds the collarbones as the straight back left them', (stance) => {
    // From the shoulders the older movements choose which hand the trunk bends to.
    const collars = (shape: 'human' | undefined) => {
      const { bones } = surfer('surfer5');
      Object.assign(RIG_SWITCHES, { bodyMoves: undefined, backShape: shape });
      const rig = new HumanoidRig(bones), out: Quaternion[][] = [];
      drawnRecipe(TURN_FILMS['turn-heel'], stance, new Vector3(0, 0.03, 0), (world) => {
        rig.solve(world);
        const { collarBack } = rig as unknown as { collarBack: Record<'left' | 'right', Quaternion> };
        out.push((['left', 'right'] as const).map((side) => bones.get(BONES.shoulder[side])!.quaternion.clone().multiply(collarBack[side])));
      });
      return out;
    };
    const [was, is] = [collars(undefined), collars('human')];
    // 22 degrees off as the round chest leaves them; what stays, 1.4, is the breath, which turns the chest after the back is laid.
    expect(Math.max(...is.flatMap((sides, n) => sides.map((turn, i) => turn.angleTo(was[n][i]) * DEG)))).toBeLessThan(3);
  });
});
