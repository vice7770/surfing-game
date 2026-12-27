/**
 * The five surfers' skin and clothes against the drawn board, and how far a joint moves in a picture, on rides recorded by `scripts/assets/people/moves/record.ts` and drawn by the game's own rig.
 *   env IN=a.json,b.json [WHO=surfer1,surfer2] [RATE=60] [EXTRA=1] node skin.mjs > rows.jsonl     then: node skin.mjs read today.jsonl living.jsonl
 * One line a ride and surfer. `deep`: by phase and part the deepest point under the drawn deck, cm (hull and pad at each point's own place across it; below 0: over it); `clothes`: shorts and shirt. `step`: by phase the joint that
 * goes furthest in one picture on the board, cm; `jerk`: by phase the largest change of a joint's way in the world from one picture to the next, cm, and which joint, when.
 */
import { readFileSync } from 'node:fs';
import { Matrix4, Vector3, type Bone } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { standRiseGentle, standRiseTime } from '../../../../../src/physics/AttachedRider';
import { BOARD_CENTRE, BOARD_LENGTH, drawnDeckAt, railHalfWidth } from '../../../../../src/scene/rig/boardDeck';
import { readGlbSkeleton } from '../../../../../src/scene/rig/glbSkeleton';
import { PosedBody } from '../../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, createRiderVisualState, readRiderSnapshot } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../../src/scene/rig/stanceBlend';

type Any = any;
const E = process.env, RATE = Number(E.RATE ?? 60), clean = (n: string): string => n.replace(/[:\s[\].\/]/g, '');
const PART = (n: string): string => (/Hand|Thumb|Index|Middle|Ring|Pinky/.test(n) ? 'hands' : /ForeArm|(Left|Right)Arm/.test(n) ? 'arms' : /UpLeg/.test(n) ? 'thighs' : /Leg/.test(n) ? 'shins' : /Foot|Toe/.test(n) ? 'feet' : /Spine1|Spine2|Shoulder/.test(n) ? 'chest' : /Hips|Spine/.test(n) ? 'belly' : 'head');
const JOINTS = ['Hips', 'Spine2', 'Head', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
interface Skin { v: Float64Array; j: Uint16Array; w: Float64Array; part: string[]; names: string[]; inverse: Matrix4[] }

/** The near body and the clothes of a surfer's file, every second point. */
function skinOf(bytes: Buffer): Skin {
  const length = bytes.readUInt32LE(12), g = JSON.parse(bytes.toString('utf8', 20, 20 + length)), bin = bytes.subarray(20 + length + 8), views = new Map<number, Uint8Array>();
  const view = (i: number): { data: Uint8Array; stride: number } => {
    const bv = g.bufferViews[i], packed = bv.extensions?.EXT_meshopt_compression;
    if (!views.has(i)) {
      if (!packed) views.set(i, bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength));
      else { const out = new Uint8Array(packed.count * packed.byteStride); (MeshoptDecoder as Any).decodeGltfBuffer(out, packed.count, packed.byteStride, bin.subarray(packed.byteOffset ?? 0, (packed.byteOffset ?? 0) + packed.byteLength), packed.mode, packed.filter); views.set(i, out); }
    }
    return { data: views.get(i)!, stride: (packed ?? bv).byteStride ?? 0 };
  };
  const read = (a: number): Float64Array => {
    const c = g.accessors[a], wide = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 } as Any)[c.type], size = ({ 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 } as Any)[c.componentType], { data, stride } = view(c.bufferView);
    const from = new DataView(data.buffer, data.byteOffset, data.byteLength), step = stride || size * wide, most = c.normalized ? ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 } as Any)[c.componentType] : 1, out = new Float64Array(c.count * wide);
    const get = ({ 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' } as Any)[c.componentType];
    for (let i = 0; i < c.count; i += 1) for (let k = 0; k < wide; k += 1) out[i * wide + k] = c.componentType === 5126 ? (from as Any)[get]((c.byteOffset ?? 0) + i * step + k * size, true) : Math.max(-1, (from as Any)[get]((c.byteOffset ?? 0) + i * step + k * size, true) / most);
    return out;
  };
  const skin = g.skins[0], names = skin.joints.map((k: number) => clean(g.nodes[k].name)) as string[], bind = read(skin.inverseBindMatrices), inverse = names.map((_, i) => new Matrix4().fromArray(Array.from(bind.subarray(i * 16, i * 16 + 16))));
  const V: number[] = [], J: number[] = [], W: number[] = [], part: string[] = [];
  for (const node of g.nodes) {
    if (node.mesh === undefined || !/^(LOD0|Shirt|Shorts)$|surfwear/.test(node.name)) continue;
    for (const { attributes: a } of g.meshes[node.mesh].primitives) {
      const p = read(a.POSITION), j = read(a.JOINTS_0), w = read(a.WEIGHTS_0);
      for (let i = 0; i < p.length / 3; i += 2) {
        V.push(p[3 * i], p[3 * i + 1], p[3 * i + 2]);
        let best = 0; const sum = w[4 * i] + w[4 * i + 1] + w[4 * i + 2] + w[4 * i + 3];
        for (let k = 0; k < 4; k += 1) { J.push(j[4 * i + k]); W.push(w[4 * i + k] / sum); if (w[4 * i + k] > w[4 * i + best]) best = k; }
        part.push(node.name === 'LOD0' ? PART(names[j[4 * i + best]]) : 'clothes');
      }
    }
  }
  return { v: Float64Array.from(V), j: Uint16Array.from(J), w: Float64Array.from(W), part, names, inverse };
}

/** The page's own drawing switches at the owner's address (`src/dev/peopleRides.ts`). */
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: E.BACK === 'old' ? undefined : 'human', turnOver: 'together', duckDrawn: 'trail', fallStart: 'slow', fallUp: 'on', fallBody: 'muscles' });

/** What a moment counts as: lying (`still`, `strokes`, `dives`, `climbs`), getting up (the first 0.1 s apart: the surfer lies as before in it), the first 1.5 s of the stand, the fall. */
const phaseOf = (state: Any, f: Any, sincePop: number, sinceStand: number): string | undefined =>
  state.phase === 'prone' ? (state.swim.climbing ? 'climbs' : state.swim.ducking || state.duck > 0.05 ? 'dives' : f.paddle ? 'strokes' : 'still')
    : state.phase === 'push' || state.phase === 'landing' ? (sincePop < 0.1 ? 'pop' : 'up') : state.phase === 'standing' ? (sinceStand < 1.5 ? 'stand' : undefined) : state.phase === 'fallen' ? 'fallen' : state.phase === 'recover' ? 'down' : undefined;

async function measure(): Promise<void> {
  await (MeshoptDecoder as Any).ready;
  for (const who of (E.WHO ?? 'surfer1,surfer2,surfer3,surfer4,surfer5').split(',')) {
    const bytes = readFileSync(`${E.FILES ?? 'public/assets/surfers/new'}/${who}.glb`), skin = skinOf(bytes), { v, j, w, part } = skin, parts = [...new Set(part)], index = part.map((p) => parts.indexOf(p));
    for (const file of E.IN!.split(',')) {
      const ride = JSON.parse(readFileSync(file, 'utf8')), { root, bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
      const posed = new PosedBody(bones), motion = new RiderMotion(), state = createRiderVisualState() as Any, joints = JOINTS.map((n) => [...bones].find(([name]) => name.endsWith(n))![1] as Bone), own = skin.names.map((n) => bones.get(n)!);
      state.rise = standRiseTime(ride.rise); state.riseGentle = standRiseGentle(ride.rise);
      const deep: Record<string, Record<string, number>> = {}, when: Record<string, Record<string, number>> = {}, step: Record<string, [number, string, number]> = {}, jerk: Record<string, [number, string, number]> = {}, palms: number[] = [];
      let was: Vector3[] | undefined, way: Vector3[] | undefined, laid: Vector3[] | undefined, popAt = Number.NaN, standAt = Number.NaN, before = '';
      const matrix = own.map(() => new Matrix4()), toBoard = new Matrix4(), one = new Vector3(1, 1, 1), point = new Vector3(), low = new Float64Array(parts.length), every = Math.max(1, Math.round(60 / RATE));
      for (const [n, f] of ride.frames.entries()) {
        if (n % every) continue;
        readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
        state.stance = ride.stance; state.separation = f.cause; state.look = state.steer = f.look ?? 0;
        Object.assign(state.held, { stick: f.held[0], crouch: f.held[1], compress: f.held[2] });
        state.touch[0] = f.touch[0] ?? 0; state.touch[1] = f.touch[1] ?? 0; state.pumpSwing = f.swing ?? 0; state.phaseBegan = f.began ?? Number.NaN;
        state.ownRise = f.own && { ...f.own, left: f.own.left ?? Number.NaN };
        Object.assign(state.stroke, NO_STROKE, f.stroke); Object.assign(state.white, NO_WHITE, f.white?.from ? f.white : {}); state.swim.holding = Boolean(f.holding);
        motion.update(state, f.t); state.stroking = f.paddle && state.phase === 'prone' ? 1 : 0; state.clock = f.t;
        posed.update(state); root.updateMatrixWorld(true);
        if (state.phase === 'push' && before !== 'push') popAt = f.t; if (state.phase === 'standing' && before !== 'standing') standAt = f.t; before = state.phase;
        const kind = phaseOf(state, f, f.t - popAt, f.t - standAt), now = joints.map((b) => b.getWorldPosition(new Vector3()));
        toBoard.compose(state.boardPosition, state.boardQuaternion, one).invert();
        const on = now.map((p) => p.clone().applyMatrix4(toBoard)), moved = was && now.map((p, i) => p.clone().sub(was![i]));
        if (kind) {
          if (laid && kind !== 'fallen') on.forEach((p, i) => { const d = 100 * p.distanceTo(laid![i]); if (!(d <= (step[kind]?.[0] ?? -1))) step[kind] = [d, JOINTS[i], f.t]; });
          if (moved && way) moved.forEach((p, i) => { const d = 100 * p.distanceTo(way![i]); if (!(d <= (jerk[kind]?.[0] ?? -1))) jerk[kind] = [d, JOINTS[i], f.t]; });
        }
        was = now; way = moved || undefined; laid = on;
        if (!kind || kind === 'fallen') continue;
        for (const [k, b] of own.entries()) matrix[k].copy(toBoard).multiply(b.matrixWorld).multiply(skin.inverse[k]);
        low.fill(-Infinity);
        for (let i = 0; i < index.length; i += 1) {
          let x = 0, y = 0, z = 0; const a = v[3 * i], b = v[3 * i + 1], c = v[3 * i + 2];
          for (let k = 4 * i; k < 4 * i + 4; k += 1) { const s = w[k]; if (s === 0) continue; const e = matrix[j[k]].elements; x += s * (e[0] * a + e[4] * b + e[8] * c + e[12]); y += s * (e[1] * a + e[5] * b + e[9] * c + e[13]); z += s * (e[2] * a + e[6] * b + e[10] * c + e[14]); }
          x += BOARD_CENTRE.x; y += BOARD_CENTRE.y; z += BOARD_CENTRE.z;
          // Over the board, an inch in from its edge, and not under it: a hand round the rail is not in the deck.
          if (Math.abs(z) > BOARD_LENGTH / 2 - 0.05 || Math.abs(x) > railHalfWidth(z) - 0.025) continue;
          const d = drawnDeckAt(x, z) - y; if (d < 0.1 && d > low[index[i]]) low[index[i]] = d;
        }
        const to = (deep[kind] ??= {}), at = (when[kind] ??= {});
        for (const [k, name] of parts.entries()) if (low[k] > -0.3 && !(100 * low[k] <= (to[name] ?? -Infinity))) { to[name] = 100 * low[k]; at[name] = f.t; }
        if (kind === 'up' && f.t - popAt >= 0.35 && f.t - popAt <= 0.8) palms.push(-100 * low[parts.indexOf('hands')]);
      }
      const r = (x: number): number => Number(x.toFixed(2)), all = <T,>(o: Record<string, T>, g: (x: T) => unknown): unknown => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, g(x)]));
      point.set(0, 0, 0); palms.sort((a, b) => a - b);
      console.log(JSON.stringify({ file: file.split('/').at(-1), who, zero: ride.zero, deep: all(deep, (o) => all(o, r)), at: all(when, (o) => all(o, (t) => r(t - ride.zero))), step: all(step, ([d, n, t]) => [r(d), n, r(t - ride.zero)]), jerk: all(jerk, ([d, n, t]) => [r(d), n, r(t - ride.zero)]), palms: palms.length ? [r(palms[palms.length >> 1]), r(palms.at(-1)!)] : null }));
    }
  }
}

/** The rows of two bodies beside each other: the middle and the worst of all rides and surfers. */
function read(files: string[]): void {
  const sets = files.map((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l))), names = files.map((f) => f.split('/').at(-1)!.replace(/\..*$/, ''));
  const tell = (of: (r: Any) => number | undefined): string => sets.map((rows) => { const x = rows.map(of).filter((y): y is number => Number.isFinite(y)).sort((a, b) => a - b); return x.length ? `${x[x.length >> 1].toFixed(1)} / ${x.at(-1)!.toFixed(1)} (${x.length})` : '-'; }).join(' | ');
  const kinds = [...new Set(sets.flat().flatMap((r) => Object.keys(r.jerk)))];
  console.log(`middle / worst (rides x surfers): ${names.join(' | ')}`);
  for (const kind of kinds) {
    for (const part of ['belly', 'thighs', 'clothes', 'chest', 'shins', 'feet', 'hands', 'arms', 'head']) if (sets.some((s) => s.some((r) => r.deep[kind]?.[part] !== undefined))) console.log(`${kind} ${part} under the deck, cm: ${tell((r) => r.deep[kind]?.[part])}`);
    console.log(`${kind} step, cm: ${tell((r) => r.step[kind]?.[0])}`); console.log(`${kind} jerk, cm: ${tell((r) => r.jerk[kind]?.[0])}`);
    for (const [i, rows] of sets.entries()) { const top = rows.filter((r) => r.jerk[kind]).sort((a, b) => b.jerk[kind][0] - a.jerk[kind][0]).slice(0, 3); console.log(`    ${names[i]} worst: ${top.map((r) => `${r.jerk[kind][0]} ${r.jerk[kind][1]} at ${r.jerk[kind][2]} ${r.file} ${r.who}`).join('; ')}`); }
  }
  console.log(`palms over the deck while they carry, cm: ${tell((r) => r.palms?.[0])}, most ${tell((r) => r.palms?.[1])}`);
}
if (process.argv[2] === 'read') read(process.argv.slice(3)); else await measure();
