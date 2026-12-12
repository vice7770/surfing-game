import { readFileSync, writeFileSync } from 'node:fs';
import { Group, Mesh, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { BeachWalkFullRig } from './BeachWalkFullRig';
import { BeachWalkRig, type BeachFootPlacement } from './BeachWalkRig';
import { barLayout } from './CanyonBar';
import { CARRY_TWIST, GAIT_EVENTS, LEFT_LEG_SHIFT, createWalkMapSample, sampleWalkMap, walkGait } from './beachWalkMap';
import { beachWalkMode } from './beachWalkSwitch';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { BONES } from './rig/humanoidBones';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Walk-map round 1 (`?beachWalk=full`): the mapped walk's evidence, as numbers (no GPU). Set PRINT_WALK_MAP=1 to log
 * the tables the doc quotes.
 */
const DEG = 180 / Math.PI;
const print = (...args: unknown[]) => { if (process.env.PRINT_WALK_MAP) console.log(...args); };
const skeleton = (id: SurferBody) => readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
const bonesOf = (root: Object3D) => {
  const map = new Map<string, Bone>();
  root.traverse((o) => { if ((o as Bone).isBone) map.set(o.name, o as Bone); });
  return (name: string) => map.get(name)!;
};
const pitchDown = (d: Vector3) => Math.atan2(d.z, -d.y) * DEG;
const rollDown = (d: Vector3) => Math.atan2(d.x, -d.y) * DEG;
const pitchUp = (d: Vector3) => Math.atan2(d.z, d.y) * DEG;
const rollUp = (d: Vector3) => Math.atan2(d.x, d.y) * DEG;
const rollLine = (d: Vector3) => Math.atan2(d.y, d.x) * DEG;
const yawLine = (d: Vector3) => Math.atan2(d.z, d.x) * DEG;

/** The game's angles, measured back from the posed skeleton in the walker's frame, with the videos' definitions. */
function measure(root: Object3D, avatar: Object3D, rest: { chest: Quaternion; hips: Quaternion }) {
  const bone = bonesOf(root);
  avatar.updateMatrixWorld(true);
  const at = (name: string) => avatar.worldToLocal(bone(name).getWorldPosition(new Vector3()));
  const seg = (a: string, b: string) => at(b).sub(at(a)).normalize();
  const toAvatar = avatar.getWorldQuaternion(new Quaternion()).invert();
  const turn = (name: string, restRel: Quaternion) => toAvatar.clone().multiply(bone(name).getWorldQuaternion(new Quaternion())).multiply(restRel.clone().invert());
  const chest = turn(BONES.spine[2], rest.chest);
  const pelvis = turn(BONES.hips, rest.hips);
  const trunk = new Vector3(0, 1, 0).applyQuaternion(chest);
  const hipLine = new Vector3(1, 0, 0).applyQuaternion(pelvis);
  const chestLine = new Vector3(1, 0, 0).applyQuaternion(chest);
  const thighL = seg(BONES.upLeg.left, BONES.leg.left), shinL = seg(BONES.leg.left, BONES.foot.left);
  const thighR = seg(BONES.upLeg.right, BONES.leg.right), shinR = seg(BONES.leg.right, BONES.foot.right);
  const upper = seg(BONES.arm.left, BONES.foreArm.left), fore = seg(BONES.foreArm.left, BONES.hand.left);
  return {
    thighPitchL: pitchDown(thighL), thighPitchR: pitchDown(thighR), shinPitchL: pitchDown(shinL), shinPitchR: pitchDown(shinR),
    kneeL: pitchDown(thighL) - pitchDown(shinL), kneeR: pitchDown(thighR) - pitchDown(shinR),
    thighRollL: rollDown(thighL), thighRollR: rollDown(thighR), shinRollL: rollDown(shinL), shinRollR: rollDown(shinR),
    trunkPitch: pitchUp(trunk), trunkRoll: rollUp(trunk), pelvisRoll: rollLine(hipLine), pelvisYaw: yawLine(hipLine),
    chestYaw: yawLine(chestLine),
    upperArmPitch: pitchDown(upper), upperArmRoll: rollDown(upper), forearmPitch: pitchDown(fore), forearmRoll: rollDown(fore),
  };
}

function restTurns(root: Object3D, avatar: Object3D) {
  const bone = bonesOf(root);
  avatar.updateMatrixWorld(true);
  const toAvatar = avatar.getWorldQuaternion(new Quaternion()).invert();
  const rel = (name: string) => toAvatar.clone().multiply(bone(name).getWorldQuaternion(new Quaternion()));
  return { chest: rel(BONES.spine[2]), hips: rel(BONES.hips) };
}

/** The videos' angles (the fitted cycle) in degrees, at a phase, with the left leg half a cycle on. */
function video(phase: number) {
  const s = sampleWalkMap(phase, createWalkMapSample());
  const l = sampleWalkMap((phase + LEFT_LEG_SHIFT) % 1, createWalkMapSample());
  return {
    thighPitchR: s.thighPitch * DEG, shinPitchR: s.shinPitch * DEG, kneeR: (s.thighPitch - s.shinPitch) * DEG,
    thighPitchL: l.thighPitch * DEG, shinPitchL: l.shinPitch * DEG, kneeL: (l.thighPitch - l.shinPitch) * DEG,
    thighRollL: s.thighRollL * DEG, thighRollR: s.thighRollR * DEG, shinRollL: s.shinRollL * DEG, shinRollR: s.shinRollR * DEG,
    trunkPitch: s.trunkPitch * DEG, trunkRoll: s.trunkRoll * DEG, pelvisRoll: s.pelvisRoll * DEG, pelvisYaw: s.pelvisYaw * DEG,
    chestYaw: (s.chestYaw + CARRY_TWIST) * DEG,
    upperArmPitch: s.upperArmPitch * DEG, upperArmRoll: s.upperArmRoll * DEG, forearmPitch: s.forearmPitch * DEG, forearmRoll: s.forearmRoll * DEG,
  };
}

afterEach(() => vi.restoreAllMocks());

describe('the switch', () => {
  it('reads ?beachWalk=full like the other switches, and is off by default', () => {
    expect(beachWalkMode('', true)).toBe('codex');
    expect(beachWalkMode('?beachWalk=full', true)).toBe('full');
    expect(beachWalkMode('?beachWalk=FULL', true)).toBe('full');
    expect(beachWalkMode('?beachWalk=codex', true)).toBe('codex');
    expect(beachWalkMode('?beachWalk=full', false)).toBe('codex');
    expect(new BeachWalker().mode).toBe(beachWalkMode());
  });
});

describe('round trip: the mapped angles put on the skeleton and measured back (contact layer off)', () => {
  it.each(SURFER_BODIES.map(({ id }) => id))('%s matches the videos within 3 deg at every phase', (id) => {
    const { root } = skeleton(id);
    const avatar = new Group().add(root);
    avatar.updateMatrixWorld(true);
    const rest = restTurns(root, avatar);
    const rig = new BeachWalkFullRig(avatar);
    const feet: Record<'left' | 'right', BeachFootPlacement> = {
      left: { x: 0.09, z: 0, heading: 0, lift: 0.05, pitch: 0 }, right: { x: -0.09, z: 0, heading: 0, lift: 0.05, pitch: 0 },
    };
    const worst: Record<string, number> = {};
    for (let i = 0; i < 100; i += 1) {
      const phase = i / 100;
      rig.update({ phase, amplitude: 1, blend: 1, headYaw: 0, gripDirection: new Vector3(1, 0, 0), contact: false }, feet,
        () => new Vector3(-0.25, 0.85, 0.15));
      const game = measure(root, avatar, rest);
      const want = video(phase);
      for (const key of Object.keys(want) as (keyof typeof want)[]) {
        worst[key] = Math.max(worst[key] ?? 0, Math.abs(game[key] - want[key]));
      }
    }
    print(id, 'round trip, worst |game - video| (deg):', Object.entries(worst).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '));
    for (const value of Object.values(worst)) expect(value).toBeLessThan(3);
  });
});

async function fullWalker(id: SurferBody) {
  const { root } = skeleton(id);
  const group = new Group().add(root);
  const rest = restTurns(root, group);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker('full');
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  return { walker, root, group, rest };
}

const flat = { heightAt: () => 0, canWalk: () => true };

/** Body parts as capsules (bone to bone, radius m) for the board's clearance. */
const CAPSULES: [string, string, string, number][] = [
  ['torso', BONES.hips, BONES.spine[2], 0.11], ['chest', BONES.spine[2], BONES.neck, 0.12],
  ['left thigh', BONES.upLeg.left, BONES.leg.left, 0.07], ['right thigh', BONES.upLeg.right, BONES.leg.right, 0.07],
  ['left shin', BONES.leg.left, BONES.foot.left, 0.05], ['right shin', BONES.leg.right, BONES.foot.right, 0.05],
  ['right upper arm', BONES.arm.right, BONES.foreArm.right, 0.045], ['left upper arm', BONES.arm.left, BONES.foreArm.left, 0.045],
  ['left forearm', BONES.foreArm.left, BONES.hand.left, 0.04],
];

const segmentDistance = (p: Vector3, a: Vector3, b: Vector3) => {
  const ab = b.clone().sub(a);
  const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()));
  return p.distanceTo(a.clone().addScaledVector(ab, t));
};

/** The smallest gap between the board's surface and each body capsule, m (negative: through it). */
function boardClearance(board: Object3D, root: Object3D): Record<string, number> {
  const bone = bonesOf(root);
  const points: Vector3[] = [];
  board.updateMatrixWorld(true);
  board.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const position = object.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i += 3) points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld));
  });
  const out: Record<string, number> = {};
  for (const [name, from, to, radius] of CAPSULES) {
    const a = bone(from).getWorldPosition(new Vector3()), b = bone(to).getWorldPosition(new Vector3());
    out[name] = Math.min(...points.map((p) => segmentDistance(p, a, b))) - radius;
  }
  return out;
}

describe('in the game: the full walk at the videos’ pace', () => {
  it.each(SURFER_BODIES.map(({ id }) => id))('%s matches the videos at the four moments of each step, keeps planted feet planted and the hand on the rail', async (body) => {
    const { walker, root, group, rest } = await fullWalker(body);
    walker.reset(new Vector3(0, 0, 0));
    const bone = bonesOf(root);
    const forward = new Vector3(0, 0, -1);
    const rows: { phase: number; game: ReturnType<typeof measure>; feet: Record<'left' | 'right', Vector3>; toes: Record<'left' | 'right', Vector3>; hand: number; correction: number[]; lift: number; clearance: Record<string, number>;
      gap: Record<'left' | 'right', { forward: number; up: number }> }[] = [];
    const ankle = { left: new Vector3(), right: new Vector3() };
    const grip = new Vector3();
    // Where the videos' angles alone would put each ankle, from the game's hip joint, against where the contact layer
    // put it: forward along the walking line and up, m.
    const mappedGap = (side: 'left' | 'right') => {
      const rig = walker.mappedRig!;
      const turn = group.getWorldQuaternion(new Quaternion());
      const key = side === 'left' ? 'L' : 'R';
      const reach = rig.report.mapped[`thigh${key}`].clone().multiplyScalar(rig.leg.upper)
        .addScaledVector(rig.report.mapped[`shin${key}`], rig.leg.lower).applyQuaternion(turn);
      const mappedAnkle = bone(BONES.upLeg[side]).getWorldPosition(new Vector3()).add(reach);
      const diff = mappedAnkle.sub(bone(BONES.foot[side]).getWorldPosition(new Vector3()));
      const ahead = new Vector3(0, 0, 1).applyQuaternion(turn);
      return { forward: diff.dot(ahead), up: diff.y };
    };
    for (let frame = 0; frame < 60 * 8; frame += 1) {
      walker.update(1 / 60, forward, flat);
      walker.group.updateMatrixWorld(true);
      if (frame < 60 * 3) continue;
      const rig = walker.mappedRig!;
      for (const side of ['left', 'right'] as const) bone(BONES.foot[side]).getWorldPosition(ankle[side]);
      const board = walker.group.children.find((c) => c !== group)!;
      const report = rig.report;
      // The wrist's distance to its target on the rail.
      grip.copy(bonesOf(root)(BONES.hand.right).getWorldPosition(new Vector3()));
      const target = (walker as unknown as { grip: Vector3 }).grip;
      rows.push({
        phase: (walker as unknown as { phase: number }).phase, game: measure(root, group, rest),
        feet: { left: ankle.left.clone(), right: ankle.right.clone() },
        toes: { left: bone(BONES.toe.left).getWorldPosition(new Vector3()), right: bone(BONES.toe.right).getWorldPosition(new Vector3()) }, hand: grip.distanceTo(target),
        correction: [report.correction.thighL, report.correction.shinL, report.correction.thighR, report.correction.shinR].map((x) => x * DEG),
        gap: { left: mappedGap('left'), right: mappedGap('right') },
        lift: report.hipsLift, clearance: frame % 4 === 0 ? boardClearance(board, root) : {},
      });
    }
    // Foot slide: through each stance (heel strike to the other foot's heel strike, when the walker lifts it), how
    // far the ankle moves over the ground from where it landed.
    const slide = { left: 0, right: 0 };
    const landed: Record<'left' | 'right', Vector3 | undefined> = { left: undefined, right: undefined };
    for (const row of rows) {
      for (const side of ['left', 'right'] as const) {
        const p = row.phase;
        const swinging = side === 'right' ? p < GAIT_EVENTS.rightDown || p >= GAIT_EVENTS.leftDown : p >= GAIT_EVENTS.rightDown && p < GAIT_EVENTS.leftDown;
        if (swinging) { landed[side] = undefined; continue; }
        landed[side] ??= row.feet[side].clone();
        slide[side] = Math.max(slide[side], Math.hypot(row.feet[side].x - landed[side]!.x, row.feet[side].z - landed[side]!.z));
      }
    }
    // Toe slide: from the other foot's heel strike to toe-off the heel lifts and the ankle rolls over the ball; how
    // far the ball moves over the ground meanwhile.
    const toeSlide = { left: 0, right: 0 };
    const toeStart: Record<'left' | 'right', Vector3 | undefined> = { left: undefined, right: undefined };
    for (const row of rows) {
      for (const side of ['left', 'right'] as const) {
        const p = row.phase;
        const rolling = side === 'right' ? p >= GAIT_EVENTS.leftDown || p <= GAIT_EVENTS.rightOff : p >= GAIT_EVENTS.rightDown && p <= GAIT_EVENTS.leftOff;
        if (!rolling) { toeStart[side] = undefined; continue; }
        toeStart[side] ??= row.toes[side].clone();
        toeSlide[side] = Math.max(toeSlide[side], Math.hypot(row.toes[side].x - toeStart[side]!.x, row.toes[side].z - toeStart[side]!.z));
      }
    }
    // Moments: for each leg, foot down, mid-stance, push-off, mid-swing.
    const E = GAIT_EVENTS;
    const midLeftSwing = (E.leftOff + E.leftDown) / 2;
    const midRightSwing = (E.rightOff + E.rightDown) / 2;
    const moments = {
      'left down': E.leftDown, 'left mid-stance': midRightSwing, 'left push-off': E.leftOff, 'left mid-swing': midLeftSwing,
      'right down': E.rightDown, 'right mid-stance': midLeftSwing, 'right push-off': E.rightOff, 'right mid-swing': midRightSwing,
    };
    const keys = ['thighPitchL', 'kneeL', 'thighPitchR', 'kneeR', 'trunkPitch', 'trunkRoll', 'pelvisRoll', 'pelvisYaw', 'chestYaw', 'upperArmPitch', 'forearmPitch'] as const;
    const legs = new Set<string>(['thighPitchL', 'kneeL', 'thighPitchR', 'kneeR']);
    let worst = 0;
    let worstUpper = 0;
    let checks = 0;
    const beyond: string[] = [];
    const table: string[] = [];
    for (const [name, phase] of Object.entries(moments)) {
      const near = rows.reduce((best, row) => Math.abs(row.phase - phase) < Math.abs(best.phase - phase) ? row : best);
      const want = video(phase);
      const cells = keys.map((k) => {
        const d = near.game[k] - want[k];
        worst = Math.max(worst, Math.abs(d));
        if (!legs.has(k)) worstUpper = Math.max(worstUpper, Math.abs(d));
        checks += 1;
        if (Math.abs(d) > 8) beyond.push(`${name} ${k} ${d.toFixed(1)}`);
        return `${k} ${near.game[k].toFixed(1)}/${want[k].toFixed(1)}`;
      });
      const g = (side: 'left' | 'right') => `${side} ankle gap ${(near.gap[side].forward * 100).toFixed(1)} cm ahead, ${(near.gap[side].up * 100).toFixed(1)} cm up`;
      table.push(`${name} (phase ${near.phase.toFixed(3)} vs ${phase.toFixed(3)}): ${cells.join(', ')}; ${g('left')}, ${g('right')}`);
    }
    if (process.env.WALK_MAP_DUMP && body === 'surfer1') {
      writeFileSync(process.env.WALK_MAP_DUMP, JSON.stringify(rows.map((r) => ({ phase: r.phase, ...r.game, gap: r.gap }))));
    }
    const correction = [0, 1, 2, 3].map((j) => Math.max(...rows.map((r) => r.correction[j])));
    const meanCorrection = [0, 1, 2, 3].map((j) => rows.reduce((s, r) => s + r.correction[j], 0) / rows.length);
    const hand = Math.max(...rows.map((r) => r.hand));
    const gait = walkGait(1, walker.mappedRig!.leg, { speed: 0, stepLength: 0, stepTime: 0, amplitude: 0, lead: 0 });
    print(body, 'gait at full stick:', gait);
    print('game/video (deg):\n' + table.join('\n'));
    print('worst moment difference', worst.toFixed(2), 'deg, upper body', worstUpper.toFixed(2), `; beyond 8 deg: ${beyond.length} of ${checks}:`, beyond.join('; '));
    print('foot slide (m)', slide, '; ball slide while rolling onto the toes (m)', toeSlide, '; wrist to its grip on the rail (m)', hand.toFixed(4));
    const clearance: Record<string, number> = {};
    for (const row of rows) for (const [k, v] of Object.entries(row.clearance)) clearance[k] = Math.min(clearance[k] ?? Infinity, v);
    print('board clearance, smallest over the walk (m):', Object.entries(clearance).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(', '));
    print('IK correction, max (deg) thighL shinL thighR shinR:', correction.map((x) => x.toFixed(1)).join(' '),
      ' mean:', meanCorrection.map((x) => x.toFixed(1)).join(' '), ' hips lift (m) min/max',
      Math.min(...rows.map((r) => r.lift)).toFixed(3), Math.max(...rows.map((r) => r.lift)).toFixed(3));
    // The upper body matches; a few leg angles miss by up to 9.4 deg at the heel strikes and push-offs, where the
    // contact layer keeps the planted feet still (see the doc).
    expect(worstUpper).toBeLessThan(8);
    expect(beyond.length).toBeLessThanOrEqual(4);
    expect(worst).toBeLessThan(10);
    expect(toeSlide.left).toBeLessThan(0.02);
    expect(toeSlide.right).toBeLessThan(0.02);
    for (const v of Object.values(clearance)) expect(v).toBeGreaterThan(-0.01);
    expect(slide.left).toBeLessThan(0.02);
    expect(slide.right).toBeLessThan(0.02);
    expect(hand).toBeLessThan(0.005);
  });
});

describe('the walk around the beach', () => {
  it.each(SURFER_BODIES.map(({ id }) => id))('%s turns, stops, leaves footprints and keeps its feet out of the sand on a slope', async (body) => {
    const { walker, root } = await fullWalker(body);
    const bone = bonesOf(root);
    const heightAt = (x: number, z: number) => z * 0.06 + Math.sin(x * 2) * 0.02;
    let blocked = false;
    const terrain = { heightAt, canWalk: (x: number) => !blocked || x < 15.4 };
    walker.reset(new Vector3(15, heightAt(15, 15), 15));
    const inputs = [new Vector3(0, 0, 1), new Vector3(0.4, 0, 0.3), new Vector3(1, 0, 0), new Vector3(), new Vector3(0, 0, -1),
      new Vector3(-0.7, 0, 0.7), new Vector3(1, 0, 0), new Vector3()];
    let prints = 0;
    let deepest = Infinity;
    const start = walker.position.clone();
    const point = new Vector3();
    for (const [leg, input] of inputs.entries()) {
      blocked = leg === 6;
      for (let frame = 0; frame < 90; frame += 1) {
        prints += walker.update(1 / 60, input, terrain).length;
        walker.group.updateMatrixWorld(true);
        for (const side of ['left', 'right'] as const) {
          for (const name of [BONES.foot[side], BONES.toe[side]]) {
            bone(name).getWorldPosition(point);
            expect(Number.isFinite(point.y)).toBe(true);
            deepest = Math.min(deepest, point.y - heightAt(point.x, point.z));
          }
        }
      }
    }
    print(body, 'around the beach: footprints', prints, 'lowest ankle or ball above the sand (m)', deepest.toFixed(3), 'moved', walker.position.distanceTo(start).toFixed(2));
    expect(prints).toBeGreaterThan(10);
    expect(deepest).toBeGreaterThan(0);
    expect(walker.position.distanceTo(start)).toBeGreaterThan(0.5);
  });

  // Found in the port: round 1's walk stuck after a turn from standing (at full stick, 4-6 of 16 directions by avatar):
  // the leading foot lands far enough ahead that it was lifted again and swung in place, while the trailing foot held
  // the hips at its reach.
  it.each(SURFER_BODIES.map(({ id }) => id))('%s walks off from standing in every direction', async (body) => {
    const stuck: string[] = [];
    for (let k = 0; k < 16; k += 1) {
      for (const stick of [1, 0.5]) {
        const { walker } = await fullWalker(body);
        vi.restoreAllMocks();
        walker.reset(new Vector3(0, 0, 0));
        const a = k / 16 * 2 * Math.PI;
        const input = new Vector3(Math.sin(a) * stick, 0, Math.cos(a) * stick);
        for (let frame = 0; frame < 300; frame += 1) walker.update(1 / 60, input, flat);
        // In 5 s at the videos' pace (0.71-0.77 m/s at full stick, about half that at half stick).
        if (walker.position.length() < 1) stuck.push(`${(a * 180 / Math.PI).toFixed(0)} deg at ${stick}: ${walker.position.length().toFixed(2)} m`);
      }
    }
    expect(stuck).toEqual([]);
  });

  // Ported onto main: the bar's kiosk and canopies stop the walk (main's `blocked` test, wired into `canWalk` as
  // `startBeach` does), with the switch on as with it off. The walker checks the root and each foot's ankle target;
  // a footprint is drawn a sole's offset ahead of its ankle and the toes reach past it, so those are reported.
  it.each(SURFER_BODIES.map(({ id }) => id))('%s stops at the bar’s kiosk and a canopy', async (body) => {
    const ground = { spawn: { x: 75, z: 15.5 }, waterEnd: 30, heightAt: (_x: number, z: number) => 0.06 * z, canWalk: () => true };
    const bar = barLayout(ground);
    const terrain = { heightAt: ground.heightAt, canWalk: (x: number, z: number) => !bar.blocked(x, z) };
    const east = new Vector3(1, 0, 0);
    // How far a point is inside the bar along the walking line (+x), m: negative when it is short of it.
    const inside = (x: number, z: number) => {
      if (bar.blocked(x, z)) { let d = 0; while (d < 2 && bar.blocked(x - d, z)) d += 0.001; return d; }
      let d = 0; while (d < 2 && !bar.blocked(x + d, z)) d += 0.001; return -d;
    };
    // Into the kiosk along z = bar.z, and into the first canopy (radius 1.7 m round bar.x - 3.9, bar.z - 4.9).
    const approaches = [{ name: 'kiosk', z: bar.z }, { name: 'canopy', z: bar.z - 4.9 }];
    const lines: string[] = [];
    const results: { root: number; ankle: number; moved: number }[] = [];
    for (const mode of ['full', 'codex'] as const) {
      const { root } = skeleton(body);
      const group = new Group().add(root);
      vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
      const walker = new BeachWalker(mode);
      await walker.setSurfer({ ...DEFAULT_SURFER, body });
      vi.restoreAllMocks();
      const bone = bonesOf(root);
      const point = new Vector3();
      for (const { name, z } of approaches) {
        walker.reset(new Vector3(bar.x - 8, ground.heightAt(0, z), z));
        let rootIn = -Infinity, ankleIn = -Infinity, toeIn = -Infinity, printIn = -Infinity;
        let settled = walker.position.clone();
        for (let frame = 0; frame < 60 * 14; frame += 1) {
          for (const contact of walker.update(1 / 60, east, terrain)) printIn = Math.max(printIn, inside(contact.x, contact.z));
          rootIn = Math.max(rootIn, inside(walker.position.x, walker.position.z));
          walker.group.updateMatrixWorld(true);
          for (const side of ['left', 'right'] as const) {
            bone(BONES.foot[side]).getWorldPosition(point);
            ankleIn = Math.max(ankleIn, inside(point.x, point.z));
            bone(BONES.toe[side]).getWorldPosition(point);
            toeIn = Math.max(toeIn, inside(point.x, point.z));
          }
          if (frame === 60 * 12) settled = walker.position.clone();
        }
        const moved = walker.position.distanceTo(settled);
        const cm = (v: number) => `${(v * 100).toFixed(1)} cm`;
        lines.push(`${mode} ${name}: root at most ${cm(rootIn)} in, stops ${cm(-inside(walker.position.x, walker.position.z))} short; ankles at most ${cm(ankleIn)} in, balls of the feet ${cm(toeIn)}, footprint centres ${cm(printIn)}; moved ${cm(moved)} in the last 2 s`);
        results.push({ root: rootIn, ankle: ankleIn, moved });
        // It reached the bar: the root stops within 2 cm of its edge.
        expect(-inside(walker.position.x, walker.position.z)).toBeLessThan(0.02);
      }
    }
    print(body, 'at the bar (+ in, - short):\n  ' + lines.join('\n  '));
    for (const { root, ankle, moved } of results) {
      expect(root).toBeLessThanOrEqual(0);
      expect(ankle).toBeLessThanOrEqual(0);
      expect(moved).toBeLessThan(0.01);
    }
  });

  it('takes its speed, step, cadence and swing from the stick', () => {
    const leg = { upper: 0.39, lower: 0.405 };
    const rows = [0, 0.1, 0.25, 0.5, 0.75, 1].map((stick) => ({ stick, ...walkGait(stick, leg, { speed: 0, stepLength: 0, stepTime: 0, amplitude: 0, lead: 0 }) }));
    print('gait by stick:', rows.map((r) => `stick ${r.stick}: ${r.speed.toFixed(2)} m/s, step ${r.stepLength.toFixed(2)} m, ${(1 / r.stepTime).toFixed(2)} steps/s, swing ${r.amplitude.toFixed(2)}`).join('; '));
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i].speed).toBeGreaterThan(rows[i - 1].speed);
      expect(rows[i].stepLength).toBeGreaterThan(rows[i - 1].stepLength);
      expect(rows[i].amplitude).toBeGreaterThan(rows[i - 1].amplitude);
      expect(Math.abs(rows[i].speed / rows[i].stick - rows[rows.length - 1].speed) / rows[rows.length - 1].speed).toBeLessThan(0.25);
    }
    expect(rows[0].speed).toBe(0);
    expect(rows[rows.length - 1].amplitude).toBe(1);
  });
});

describe('cost', () => {
  it('times the rig update headless, off and on', async () => {
    const { root } = skeleton('surfer1');
    const avatar = new Group().add(root);
    avatar.updateMatrixWorld(true);
    const codex = new BeachWalkRig(avatar);
    const feet: Record<'left' | 'right', BeachFootPlacement> = {
      left: { x: 0.09, z: 0.2, heading: 0, lift: 0, pitch: 0 }, right: { x: -0.09, z: -0.1, heading: 0, lift: 0.03, pitch: 0.2 },
    };
    const grip = new Vector3(-0.25, 0.85, 0.15);
    const time = (run: (i: number) => void) => {
      for (let i = 0; i < 300; i += 1) run(i);
      const start = performance.now();
      for (let i = 0; i < 3000; i += 1) run(i);
      return (performance.now() - start) / 3000 * 1000;
    };
    const off = time((i) => codex.update((i % 60) / 60, 1, grip, undefined, undefined, feet));
    const { root: root2 } = skeleton('surfer1');
    const avatar2 = new Group().add(root2);
    avatar2.updateMatrixWorld(true);
    const full = new BeachWalkFullRig(avatar2);
    const on = time((i) => full.update({ phase: (i % 60) / 60, amplitude: 1, blend: 1, headYaw: 0, gripDirection: new Vector3(1, 0, 0) }, feet, () => grip));
    print(`rig update per frame: switch off ${off.toFixed(1)} us, on ${on.toFixed(1)} us`);
    expect(on).toBeLessThan(1000);
  });
});

