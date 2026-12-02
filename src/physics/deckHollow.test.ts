import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { HOLLOW, TRANSOM, hollowWetShare, railDepth, transomDry } from './deckHollow';
import { PlaneWater } from './PlaneWater';
import { createWaterSample } from './SurfWater';

const G = 9.81;

describe('the hollow over a banked planing deck (deck-hollow, 2026-11-10)', () => {
  it('is open (dry) behind the entry and sealed (wet) a seal time later, whatever the speed', () => {
    const depth = 0.2;
    const seal = HOLLOW.seal * Math.sqrt(depth / G);
    expect(seal).toBeCloseTo(0.33, 2);
    for (const speed of [4, 7, 10]) {
      expect(hollowWetShare(0, speed, depth), `${speed}`).toBe(0);
      expect(hollowWetShare(HOLLOW.closing * seal * speed, speed, depth), `${speed}`).toBeCloseTo(0, 12);
      expect(hollowWetShare(0.8 * seal * speed, speed, depth), `${speed}`).toBeCloseTo(0.5, 12);
      expect(hollowWetShare(seal * speed, speed, depth), `${speed}`).toBeCloseTo(1, 12);
      expect(hollowWetShare(3 * seal * speed, speed, depth), `${speed}`).toBe(1);
    }
  });

  it('closes sooner over a shallower deck, and from the tail first as the board slows', () => {
    // 1 m behind the entry at 7 m/s: 0.14 s old. A deck 0.3 m under seals at 0.40 s, one 0.02 m under at 0.10 s.
    expect(hollowWetShare(1, 7, 0.3)).toBe(0);
    expect(hollowWetShare(1, 7, 0.02)).toBe(1);
    // The advisor's figure: at 0.2 m it starts closing on the tail (1.2 m back) below about 4 m/s... 6 m/s by the ramp's start.
    expect(hollowWetShare(1.2, 7, 0.2)).toBe(0);
    expect(hollowWetShare(1.2, 4.5, 0.2)).toBeGreaterThan(0.3);
    expect(hollowWetShare(1.2, 3.5, 0.2)).toBe(1);
  });

  it('never stands off the plane, over a deck above the surface or at rest, and fades out in broken water', () => {
    const depth = 0.2;
    const stalled = HOLLOW.planing * Math.sqrt(G * depth);
    expect(hollowWetShare(0.1, stalled * 0.99, depth)).toBe(1);
    expect(hollowWetShare(0.1, stalled * 1.01, depth)).toBe(0);
    expect(hollowWetShare(0.1, 7, 0)).toBe(1);
    expect(hollowWetShare(0.1, 7, -0.05)).toBe(1);
    expect(hollowWetShare(0.1, 0, depth)).toBe(1);
    expect(hollowWetShare(0.1, 7, depth, 0.25)).toBeCloseTo(0.25, 12);
    expect(hollowWetShare(0.1, 7, depth, 1)).toBe(1);
    expect(hollowWetShare(0.1, 7, depth, 3)).toBe(1);
  });

  it("places a rail's deck edge half a patch spacing past its outer patch", () => {
    expect(railDepth(0.1, 0)).toBeCloseTo(0.15, 12);
    expect(railDepth(-0.1, 0)).toBeCloseTo(-0.15, 12);
    expect(railDepth(-Infinity, 0.1)).toBe(-Infinity);
    expect(railDepth(0.1, -Infinity)).toBe(0.1);
  });
});

/** A standing rider on flat water at `speed`, in Compress with the stick held from 0.2 s, for `seconds`. */
function arc(deckHollow: 'on' | undefined, speed: number, steer: number, seconds: number, compress = 1): { board: BoardBody; rider: AttachedRider; water: number } {
  const water = new PlaneWater({ depth: 3 });
  const board = new BoardBody(deckHollow ? { deckHollow } : {});
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing' });
  board.attach(rider);
  for (let n = 0; n < Math.round(seconds * 60); n += 1) {
    rider.steer = n >= 12 ? steer : 0;
    rider.compress = compress;
    rider.crouch = compress ? 0.6 : 0;
    board.step(1 / 60, water);
  }
  return { board, rider, water: rider.work.water };
}

describe('a Compress turn on flat water with the hollow (`deckHollow: "on"`)', () => {
  it('keeps the legs out of the water the banked deck runs under: the water takes far less from the rider, and the turn keeps more speed', () => {
    const off = arc(undefined, 6, 1, 1.4);
    const on = arc('on', 6, 1, 1.4);
    // Off, the crouched legs over the buried inside rail are counted wet; on, only where the tail has both rails under.
    expect(off.water).toBeLessThan(-300);
    expect(on.water).toBeGreaterThan(off.water * 0.6);
    expect(on.board.work.friction).toBeGreaterThan(off.board.work.friction);
    expect(on.board.velocity.length()).toBeGreaterThan(off.board.velocity.length() + 0.5);
    expect(on.rider.attached).toBe(true);
  });

  it('changes nothing in level trim: both rails ride at one height, so no station has an air path', () => {
    const off = arc(undefined, 7.5, 0, 1.5);
    const on = arc('on', 7.5, 0, 1.5);
    expect(on.board.velocity.z).toBeCloseTo(off.board.velocity.z, 6);
    expect(on.board.centerOfMass.y).toBeCloseTo(off.board.centerOfMass.y, 6);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 3.8j: `deckHollow: 'dry'`, the hollow plus the tail's air path (`TRANSOM`; Vicente's rule 12, the water advisor's rule).
// ---------------------------------------------------------------------------------------------------------------------

const STEP = 1 / 60;
/** His address's rider with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&flows=three&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
type Hollow = 'on' | 'dry' | undefined;
const vents = (board: BoardBody): string => Array.from((board as unknown as { hollowVent: Uint8Array }).hollowVent).join('');

/**
 * His rider standing on flat water from `v0` m/s, the stance held from 0.2 s and the stick at `side` from 1.0 s to 2.0 s
 * (the bench's drive), to the fall or `seconds`. Each frame: the board's pose and motion, the rider's centre and velocity,
 * the water's work on the rider and the board's friction work, the hollow's state, attached.
 */
function trace(deckHollow: Hollow, stance: 'compress' | 'crouch', v0: number, side: number, seconds: number) {
  const board = new BoardBody(deckHollow ? { deckHollow } : {});
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, v0));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
  board.attach(rider);
  const water = new PlaneWater();
  const frames: number[][] = [];
  let tailOpen = 0;
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, [stance]: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    tailOpen += board.hollowTailOpen ? 1 : 0;
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.work.water, board.work.friction, board.hollowOpen ? 1 : 0, rider.attached ? 1 : 0]);
  }
  const digest = `${frames.length} ${createHash('sha256').update(JSON.stringify(frames)).digest('hex').slice(0, 24)}`;
  return { board, rider, frames, digest, tailOpen };
}

/**
 * A board placed nose-up by `pitch` degrees and level across, its tail's bottom end `tailDepth` m under flat water, moving
 * at `speed` m/s straight ahead, with his rider standing on it, after one step: the hollow as `placeHollow` found it.
 */
function placed(deckHollow: Hollow, pitch: number, tailDepth: number, speed: number) {
  const board = new BoardBody(deckHollow ? { deckHollow } : {});
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-pitch * Math.PI) / 180);
  const tail = new Vector3(0, board.shape.curves.rocker(0), -board.shape.length / 2).sub(board.shape.centerOfMass as Vector3).applyQuaternion(q);
  // `place` takes the board's centre of mass, so the tail's bottom end lands `tailDepth` under the level.
  const at = new Vector3(0, -tailDepth, 0).sub(tail);
  board.place(at.add(new Vector3().copy(board.shape.centerOfMass as Vector3)).sub(board.shape.centerOfMass as Vector3), q, new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
  board.attach(rider);
  board.step(STEP, new PlaneWater());
  return board;
}

describe("the tail's air path (3.8j, `deckHollow: 'dry'`)", () => {
  it('is open while the tail is under at V/√(g·d_T) of at least 2.5, the advisor\'s bar, and shut below it or with the tail out', () => {
    expect(TRANSOM.froude).toBe(2.5);
    const bar = TRANSOM.froude * Math.sqrt(G * 0.1);
    expect(bar).toBeCloseTo(2.48, 2);
    expect(transomDry(bar, 0.1)).toBe(true);
    expect(transomDry(bar * 0.999, 0.1)).toBe(false);
    // The advisor's figure: the tail 0.1-0.13 m under at 5.5-6 m/s is far above the bar (about 5).
    expect(5.5 / Math.sqrt(G * 0.12)).toBeGreaterThan(5);
    expect(transomDry(5.5, 0.12)).toBe(true);
    for (const depth of [0, -0.05, -Infinity, Number.NaN]) expect(transomDry(7, depth), `${depth}`).toBe(false);
    expect(transomDry(0, 0.1)).toBe(false);
    expect(transomDry(-7, 0.1)).toBe(false);
  });

  it("leaves the switch off and `'on'` frame for frame as they were before 3.8j (digests recorded at e7e31df7)", () => {
    // Recorded on the base (`claude/dry-legs` e7e31df7, Node 22.14.0) before any line of this round's code: the deep
    // stances' 1 s turn from 8.5 m/s and their straight ride from 6 m/s, every frame of the board and the rider.
    const recorded: Record<string, string> = {
      'off crouch-turn': '137 3dfdd45445bb01b508b70642', 'off compress-turn': '154 79b2af0b034d565a95ea97bc',
      'off crouch-straight': '150 f339255d31b16f3089499c17', 'off compress-straight': '150 e2a0d1961b1c9da8db3ce8a2',
      'on crouch-turn': '137 b629dadd122f6c11b711ccfd', 'on compress-turn': '154 d19af3c13c411f964a51c5ef',
      'on crouch-straight': '150 6e0f8cdd831751a6c808c135', 'on compress-straight': '150 bb686bf496fae6778bcb6522',
    };
    for (const hollow of [undefined, 'on'] as const) {
      const name = hollow ?? 'off';
      expect(trace(hollow, 'crouch', 8.5, 1, 3).digest, `${name} crouch-turn`).toBe(recorded[`${name} crouch-turn`]);
      expect(trace(hollow, 'compress', 8.5, -1, 3).digest, `${name} compress-turn`).toBe(recorded[`${name} compress-turn`]);
      expect(trace(hollow, 'crouch', 6, 0, 2.5).digest, `${name} crouch-straight`).toBe(recorded[`${name} crouch-straight`]);
      expect(trace(hollow, 'compress', 6, 0, 2.5).digest, `${name} compress-straight`).toBe(recorded[`${name} compress-straight`]);
    }
  });

  it('vents the rear stations of a nose-high, nearly level planing board above the bar, where `on` vents none', () => {
    // 12° nose up, level across, the tail's bottom end 0.15 m under, at 6 m/s: V/√(g·d_T) about 5. Both rails are under
    // at the rear stations, so `on` has no air path there; `dry` vents every station with a rail under, tail to entry.
    const on = placed('on', 12, 0.15, 6);
    const dry = placed('dry', 12, 0.15, 6);
    expect(on.hollowOpen).toBe(true);
    expect(dry.hollowOpen).toBe(true);
    expect(vents(on)).toBe('000000000000');
    expect(on.hollowTailOpen).toBe(false);
    expect(dry.hollowTailOpen).toBe(true);
    expect(dry.hollowTailDepth).toBeGreaterThan(0.12);
    expect(dry.hollowTailDepth).toBeLessThan(0.18);
    const mask = vents(dry);
    expect(mask.slice(0, 4)).toBe('1111');
    expect(mask.slice(-3)).toBe('000');
    // The rear foot's station (0.30 m from the tail) is vented and open there: the leg over it is dry.
    const sample = createWaterSample();
    new PlaneWater().sampleAt(0, 0, -0.5, sample);
    const z = -dry.shape.length / 2 + 0.38;
    expect(dry.hollowWetAt(z, 0.1, sample)).toBeLessThan(0.05);
    expect(on.hollowWetAt(z, 0.1, sample)).toBe(1);
    // The Froude cut still holds at a vented station: a depth the water's speed cannot clear stays wet.
    expect(dry.hollowWetAt(z, 2, sample)).toBe(1);
  });

  it('does not vent them below the bar: the slow board with the tail deep keeps them wet, as `on` does', () => {
    // The same pose at 2.4 m/s: V/√(g·d_T) about 2, under the bar; the station's own Froude cut (1.5) would still pass.
    const on = placed('on', 12, 0.15, 2.4);
    const dry = placed('dry', 12, 0.15, 2.4);
    expect(dry.hollowTailOpen).toBe(false);
    expect(dry.hollowTailDepth).toBeGreaterThan(0.12);
    expect(vents(dry)).toBe(vents(on));
    expect(vents(dry)).toBe('000000000000');
    // A tail clear of the water has no transom to vent: the deck there is out anyway.
    const out = placed('dry', 0, -0.05, 6);
    expect(out.hollowTailOpen).toBe(false);
  });

  it('keeps the tuck\'s legs out of the water the slow, nose-high board runs under, and the board keeps more speed', () => {
    // His rider in the tuck, straight from 7 m/s on flat water: the board slows and runs nose-high, both rails under.
    const on = trace('on', 'crouch', 7, 0, 1.2);
    const dry = trace('dry', 'crouch', 7, 0, 1.2);
    expect(dry.tailOpen).toBeGreaterThan(30);
    expect(on.tailOpen).toBe(0);
    expect(on.rider.work.water).toBeLessThan(-200);
    expect(dry.rider.work.water).toBeGreaterThan(on.rider.work.water * 0.6);
    expect(dry.board.velocity.length()).toBeGreaterThan(on.board.velocity.length() + 0.3);
    expect(dry.rider.attached).toBe(true);
  });
});
