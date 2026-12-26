/**
 * Line 9 of ../REGISTRATION.md: the drawn body (`bodyMoves=clips`) on the test skeleton while the surfer rises, today's rise beside the path. Flat water, 10 m/s, 60 pictures a second.
 *
 *   npx rolldown docs/research/stability/one-rise/tools/drawn.ts -o <out>/drawn.mjs --format esm --platform node
 *   ADDRESS=<a file with the game's address> node <out>/drawn.mjs [names, comma separated] [<strip.svg>]
 *
 * From the stand to 1.5 s: each joint's greatest speed over the board, the sharpest knee, and how far the hips go down again from the highest they have been.
 * `POP`: the step of 1/60 s on which the surfer pops up, 20 if it isn't given. `HIPS=1` prints the hips and the body every tenth of a second. The strip as a picture: `sips -s format png strip.svg --out strip.png`.
 * With a second argument it draws the strip: every tenth of a second a figure from the side and one from behind, today's row over the path's, with the push under the feet.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideSessionOptions } from '../../../../../src/physics/RideSession';
import { PosedBody } from '../../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { POINT, createRiderVisualState, readRiderSnapshot } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../../src/scene/rig/stanceBlend';
import { StanceGauge, type StanceJoints } from '../../../../../src/scene/rig/stanceGauge';
import { createTestHumanoid } from '../../../../../src/scene/rig/testHumanoid';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../../src/wave/SurfZoneRunner';
import { hands, options } from './bench';

const STEP = 1 / 60;
const DEG = 180 / Math.PI;
/** The step on which the surfer pops up. */
const POP = Number(process.env.POP ?? 20);
const SIDES = ['left', 'right'] as const;
const LIMBS = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'] as const;
interface Frame {
  t: number; joints: Record<string, Vector3>; knee: [number, number]; push: number;
  /** The pelvis as the physics has it, over the board, and how much of the landing's pose is still drawn beside how much of the pose's way the surfer has still to go, 0 to 1. */
  pelvis: Vector3; landing: number; left: number;
  /** The board's speed, m/s, and the body's height over the feet, m. */
  speed: number; body: number;
}

/** The riding stance's height over the feet, m. */
const tall = 0.8489;
function ride(o: RideSessionOptions, name: string, seconds = 1.5): Frame[] {
  Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole', bodyMoves: 'clips' });
  const water = new PlaneWater();
  const session = new RideSession(o);
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
  const { board } = session;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rider = session.rider as any;
  const { bones } = createTestHumanoid();
  const posed = new PosedBody(bones);
  const gauge = new StanceGauge(bones);
  const state = createRiderVisualState();
  // As the page sets them (`PhysicalMode`).
  state.rise = rider.riseTime;
  state.riseGentle = rider.riseGentle;
  state.stance = 'regular';
  const motion = new RiderMotion();
  const [snapshot, pose] = [new Float64Array(RIDER_SNAPSHOT.length), new Float64Array(8)];
  const holds = hands(name);
  const frames: Frame[] = [];
  let [time, stood] = [0, Number.NaN];
  for (let n = 0; n < 400; n += 1) {
    if (Number.isNaN(stood) && rider.phase === 'standing') stood = time;
    const since = Number.isNaN(stood) ? -1 : time - stood;
    if (since > seconds) break;
    const keys = since >= 0 ? holds(since) : {};
    session.step(STEP, water, { paddle: false, steer: 0, popUp: n === POP, ...keys });
    time += STEP;
    writeRiderSnapshot(session, rider.attached && rider.popUpCue, snapshot, new Vector3());
    board.position.toArray(pose, 0);
    board.orientation.toArray(pose, 3);
    readRiderSnapshot(snapshot, pose, state);
    state.look = state.steer = rider.reactions.look;
    Object.assign(state.held, { stick: 0, crouch: keys.crouch ?? 0, compress: keys.compress ?? 0 });
    state.touch[0] = rider.handTouch(0);
    state.touch[1] = rider.handTouch(1);
    state.phaseBegan = time - rider.inPhase;
    Object.assign(state.stroke, rider.paddleStroke);
    motion.update(state, time);
    state.clock = time;
    posed.update(state);
    if (Number.isNaN(stood)) continue;
    const inverse = new Quaternion().copy(state.boardQuaternion).invert();
    const at = (p: Vector3): Vector3 => p.clone().sub(state.boardPosition).applyQuaternion(inverse);
    const j: StanceJoints = gauge.joints();
    const joints: Record<string, Vector3> = { hips: at(j.hips), spine: at(j.spine), neck: at(j.neck), head: at(j.head), 'left toe': at(j.toe.left), 'right toe': at(j.toe.right) };
    for (const limb of LIMBS) for (const side of SIDES) joints[`${side} ${limb}`] = at(j[limb][side]);
    const bend = (side: 'left' | 'right'): number => j.hip[side].clone().sub(j.knee[side]).angleTo(j.ankle[side].clone().sub(j.knee[side])) * DEG;
    const f = rider.contact.force;
    frames.push({ t: time - stood, joints, knee: [bend('left'), bend('right')], push: Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81), pelvis: at(state.points[POINT.pelvis]), landing: posed.rig.stageWeights.landing, left: Math.max(0, (tall - rider.leg.height) / 0.282), speed: board.velocity.length(), body: rider.leg.height + rider.leg.extension });
  }
  return frames;
}

/** The fastest any joint goes over the board, m/s, which and when; the sharpest knee, degrees; the hips' way down from the highest they have been, m, and how high they are at the end. */
function figures(frames: Frame[]): { fast: number; which: string; at: number; each: Record<string, number>; knee: number; dip: number; low: number; apart: number; pose: number } {
  const each: Record<string, number> = {};
  let [fast, which, at] = [0, '', 0];
  for (let n = 1; n < frames.length; n += 1) for (const [name, p] of Object.entries(frames[n].joints)) {
    const v = p.distanceTo(frames[n - 1].joints[name]) / STEP;
    each[name] = Math.max(each[name] ?? 0, v);
    if (v > fast) [fast, which, at] = [v, name, frames[n].t];
  }
  let [high, dip] = [-Infinity, 0];
  for (const { joints } of frames) { high = Math.max(high, joints.hips.y); dip = Math.max(dip, high - joints.hips.y); }
  return { fast, which, at, each, knee: Math.min(...frames.flatMap((f) => f.knee)), dip, low: high, apart: Math.max(...frames.map((f) => Math.abs(f.joints.hips.y - f.pelvis.y))), pose: Math.max(...frames.map((f) => f.landing - f.left)) };
}

/** The strip: solid limbs, m thick, nearest last. `side`: from the surfer's front, the nose to the right. `behind`: from the tail, the surfer's front to the right. */
const VIEWS = { side: { across: (p: Vector3) => p.z, far: (p: Vector3) => p.x }, behind: { across: (p: Vector3) => -p.x, far: (p: Vector3) => p.z } } as const;
const COLOURS = { left: '#2f6fb7', right: '#c9622f', trunk: '#4a4a4a' };
const [SCALE, CELL, ROW, LEFT, TOP] = [74, 106, 176, 104, 58];
function figure(f: Frame, view: keyof typeof VIEWS, x: number, y: number): string {
  const { across, far } = VIEWS[view];
  const at = (key: string): string => `${(x + across(f.joints[key]) * SCALE).toFixed(1)},${(y - f.joints[key].y * SCALE).toFixed(1)}`;
  const parts: { far: number; svg: string }[] = [];
  const limb = (keys: string[], thick: number, colour: string, closed = false): void => {
    const points = keys.map(at).join(' ');
    const shape = (width: number, fill: string): string => `<${closed ? 'polygon' : 'polyline'} points="${points}" fill="${closed ? fill : 'none'}" stroke="${fill}" stroke-width="${width.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    parts.push({ far: keys.reduce((sum, key) => sum + far(f.joints[key]), 0) / keys.length, svg: shape(thick * SCALE + 2.4, '#ffffff') + shape(thick * SCALE, colour) });
  };
  for (const side of SIDES) {
    limb([`${side} hip`, `${side} knee`], 0.15, COLOURS[side]);
    limb([`${side} knee`, `${side} ankle`], 0.11, COLOURS[side]);
    limb([`${side} ankle`, `${side} toe`], 0.07, COLOURS[side]);
    limb([`${side} shoulder`, `${side} elbow`], 0.09, COLOURS[side]);
    limb([`${side} elbow`, `${side} wrist`], 0.075, COLOURS[side]);
  }
  limb(['left shoulder', 'right shoulder', 'right hip', 'left hip'], 0.13, COLOURS.trunk, true);
  limb(['neck', 'head'], 0.1, COLOURS.trunk);
  // The head over its own neck.
  parts.push({ far: Math.min(far(f.joints.head), parts[parts.length - 1].far - 1e-6), svg: `<circle cx="${at('head').split(',')[0]}" cy="${at('head').split(',')[1]}" r="${(0.115 * SCALE).toFixed(1)}" fill="${COLOURS.trunk}" stroke="#ffffff" stroke-width="1.2"/>` });
  return parts.sort((a, b) => b.far - a.far).map((part) => part.svg).join('');
}
/** One kind of hands: from the side and from behind, today's rows over the path's, every tenth of a second. */
function strip(title: string, both: Frame[][], top: number): string {
  const svg = [`<text x="14" y="${top + 30}" font-size="22" font-weight="700">${title}</text>`];
  let y = top + TOP;
  for (const view of ['side', 'behind'] as const) for (const arm of [0, 1]) {
    const floor = y + ROW - 40;
    svg.push(`<text x="14" y="${floor - 70}" font-size="17" font-weight="700" fill="${arm ? '#1d7a46' : '#222'}">${arm ? 'new' : 'today'}</text><text x="14" y="${floor - 50}" font-size="13" fill="#555">${view === 'side' ? 'from the side' : 'from behind'}</text>`);
    for (let k = 0; k <= 15; k += 1) {
      const [f, today] = [both[arm], both[0]].map((frames) => frames[Math.min(frames.length - 1, Math.round(k * 0.1 / STEP))]);
      const x = LEFT + CELL * (k + 0.5);
      const hips = floor - today.joints.hips.y * SCALE;
      const out = k >= 2 && (f.push < 0.8 || f.push > 1.25);
      svg.push(`<rect x="${x - CELL / 2 + 6}" y="${floor}" width="${CELL - 12}" height="5" rx="2.5" fill="#b9c4cc"/>`, figure(f, view, x, floor), `<line x1="${x - 48}" x2="${x + 48}" y1="${hips.toFixed(1)}" y2="${hips.toFixed(1)}" stroke="#d0021b" stroke-width="1.4" stroke-dasharray="4 3"/>`,
        `<text x="${x}" y="${floor + 24}" font-size="14" text-anchor="middle" ${out ? 'font-weight="700" fill="#d0021b"' : 'fill="#333"'}>${f.push.toFixed(2)}</text>`);
      if (view === 'side' && !arm) svg.push(`<text x="${x}" y="${top + 50}" font-size="14" text-anchor="middle" fill="#555">${(k / 10).toFixed(1)} s</text>`);
    }
    y += ROW;
  }
  return svg.join('\n');
}

const [names = 'none,L2,L2+own@0.3', out] = process.argv.slice(2);
const address = readFileSync(process.env.ADDRESS!, 'utf8').trim();
const drawn: string[] = [];
const HIGH = TOP + 4 * ROW + 16;
for (const name of names.split(',')) {
  const both = [options(address), options(address, { standRise: 'path' })].map((o) => ride(o, name));
  const [today, now] = both.map(figures);
  const worst = Object.keys(today.each).map((key) => ({ key, ratio: now.each[key] / today.each[key] })).sort((a, b) => b.ratio - a.ratio)[0];
  console.log(`${name.padEnd(12)}| fastest joint ${today.fast.toFixed(2)} (${today.which}, ${today.at.toFixed(2)} s) | ${now.fast.toFixed(2)} (${now.which}, ${now.at.toFixed(2)} s) | ${(now.fast / today.fast).toFixed(2)} times; most for one joint ${worst.ratio.toFixed(2)} (${worst.key}, ${today.each[worst.key].toFixed(2)} to ${now.each[worst.key].toFixed(2)})`
    + ` | sharpest knee ${today.knee.toFixed(0)} | ${now.knee.toFixed(0)} degrees | hips down again ${(today.dip * 100).toFixed(1)} | ${(now.dip * 100).toFixed(1)} cm | drawn hips over or under the real ones by at most ${(today.apart * 100).toFixed(1)} | ${(now.apart * 100).toFixed(1)} cm | the landing's pose drawn too long by at most ${today.pose.toFixed(2)} | ${now.pose.toFixed(2)} of it`);
  if (process.env.HIPS) both.forEach((frames, arm) => console.log(`  ${arm ? 'path ' : 'today'} hips drawn, real, cm: ${frames.filter((_, n) => n % 6 === 0).map((f) => `${(f.joints.hips.y * 100).toFixed(1)}/${(f.pelvis.y * 100).toFixed(1)}`).join(' ')}\n        body from the riding stance ${frames.filter((_, n) => n % 6 === 0).map((f) => ((f.body - tall) * 100).toFixed(0)).join(' ')}, speed ${frames.filter((_, n) => n % 6 === 0).map((f) => f.speed.toFixed(1)).join(' ')}`));
  if (name !== 'none') drawn.push(strip(({ L2: 'Crouch (L2) held from the stand', 'L2+own@0.3': 'The pump: Crouch (L2) held from the stand, Compress (R2) from 0.3 to 1.2 s, and again from 1.5 s on' } as Record<string, string>)[name] ?? name, both, drawn.length * HIGH + 44));
}
if (out) {
  const [wide, high] = [LEFT + CELL * 16 + 14, drawn.length * HIGH + 50];
  writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}" width="${wide}" height="${high}" font-family="Helvetica, Arial, sans-serif"><rect width="${wide}" height="${high}" fill="#fff"/>
<text x="14" y="28" font-size="15" fill="#444">The numbers under the feet: the push, in body weights; red outside 0.80 to 1.25 from 0.2 s on. The dashed line: how high today's hips are, in both rows. Blue: the front leg and arm, orange: the rear ones.</text>
${drawn.join('\n')}\n</svg>\n`);
}
