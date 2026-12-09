import { describe, expect, it } from 'vitest';
import { buildBoardShape } from './boardShape';
import { DetachedSurfer } from './DetachedSurfer';
import { WOBBLE } from './wobbleKnobs';
import { RIDER_PARTS, deckHeight, postureCenter, riderPartMasses, riderPartVolumes, riderPose, stanceFeet, type PosePhase } from './riderPosture';

const shape = buildBoardShape();

describe('rider posture', () => {
  it('uses the detached surfer’s parts, masses and volumes, so a fall starts from the same body', () => {
    const surfer = new DetachedSurfer();
    expect(surfer.nodes.map((node) => node.part)).toEqual([...RIDER_PARTS]);
    expect(riderPartMasses()).toEqual(surfer.nodes.map((node) => node.mass));
    riderPartVolumes().forEach((volume, i) => expect(volume).toBeCloseTo(surfer.nodes[i].volume, 12));
  });

  it('stands with the rear foot over the fins and the front foot 0.63 m ahead', () => {
    const { rear, front } = stanceFeet(shape);
    expect(rear).toBeCloseTo(-shape.length / 2 + 0.3, 12);
    expect(front - rear).toBeCloseTo(0.63, 12);
  });

  it('holds each posture’s centre of mass over its support, at the height the phase needs', () => {
    const heights: Record<PosePhase, [number, number]> = { prone: [0.08, 0.16], push: [0.32, 0.44], landing: [0.5, 0.62], standing: [0.8, 0.88] };
    for (const phase of Object.keys(heights) as PosePhase[]) {
      const pose = riderPose(shape, phase, 'regular');
      const centre = postureCenter(pose.parts, riderPartMasses());
      const above = centre.y - deckHeight(shape, centre.z);
      expect(above, phase).toBeGreaterThan(heights[phase][0]);
      expect(above, phase).toBeLessThan(heights[phase][1]);
      expect(centre.x, phase).toBeGreaterThan(pose.support.xMin);
      expect(centre.x, phase).toBeLessThan(pose.support.xMax);
      expect(centre.z, phase).toBeGreaterThan(pose.support.zMin);
      expect(centre.z, phase).toBeLessThan(pose.support.zMax);
    }
  });

  it('mirrors goofy across the stringer, swapping left and right', () => {
    const swap = [0, 1, 2, 4, 3, 6, 5];
    for (const phase of ['prone', 'push', 'landing', 'standing'] as const) {
      const regular = riderPose(shape, phase, 'regular');
      const goofy = riderPose(shape, phase, 'goofy');
      for (let i = 0; i < RIDER_PARTS.length; i += 1) {
        const j = swap[i];
        expect(goofy.parts[i * 3]).toBeCloseTo(-regular.parts[j * 3], 12);
        expect(goofy.parts[i * 3 + 1]).toBeCloseTo(regular.parts[j * 3 + 1], 12);
        expect(goofy.parts[i * 3 + 2]).toBeCloseTo(regular.parts[j * 3 + 2], 12);
      }
      expect(goofy.support).toEqual({ ...regular.support, xMin: -regular.support.xMax, xMax: -regular.support.xMin });
    }
  });
});

describe('step 3.9m probe-only prone shift (WOBBLE.proneShift)', () => {
  it('moves the lying body and its support along the board, the heights over the deck kept, and nothing upright', () => {
    const prone = riderPose(shape, 'prone', 'regular');
    const standing = riderPose(shape, 'standing', 'regular');
    const push = riderPose(shape, 'push', 'regular');
    WOBBLE.proneShift = 0.04;
    try {
      const moved = riderPose(shape, 'prone', 'regular');
      for (let i = 0; i < prone.parts.length / 3; i += 1) {
        const z = prone.parts[i * 3 + 2];
        expect(moved.parts[i * 3 + 2]).toBeCloseTo(z + 0.04, 12);
        expect(moved.parts[i * 3]).toBe(prone.parts[i * 3]);
        const over = prone.parts[i * 3 + 1] - deckHeight(shape, z);
        expect(moved.parts[i * 3 + 1] - deckHeight(shape, z + 0.04)).toBeCloseTo(over, 12);
      }
      expect(moved.support.zMin).toBeCloseTo(prone.support.zMin + 0.04, 12);
      expect(moved.support.zMax).toBeCloseTo(prone.support.zMax + 0.04, 12);
      expect(moved.base).toEqual(prone.base);
      expect(riderPose(shape, 'standing', 'regular')).toEqual(standing);
      expect(riderPose(shape, 'push', 'regular')).toEqual(push);
    } finally {
      WOBBLE.proneShift = 0;
    }
    expect(riderPose(shape, 'prone', 'regular')).toEqual(prone);
  });
});
