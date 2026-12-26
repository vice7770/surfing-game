import { Group, Vector3, type Bone, type SkinnedMesh } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe } from '../../dev/ridingPoses';
import { outfitFor, outfitsFor, DEFAULT_SURFER, type SurferBody } from '../../game/SurferChoice';
import { BONES, MIDDLE_FINGER, type Side } from '../rig/humanoidBones';
import { RIG_SWITCHES } from '../rig/stanceBlend';
import type { OutfitId } from './outfits';
import { SkinnedSurfer } from './SkinnedSurfer';
import { surferFile } from './surferFiles';
import { readSurfer } from './surferTestSupport';

const BODIES: readonly SurferBody[] = ['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'];
const SIDES = ['left', 'right'] as const;
/** The surfer sits up from 2 s to 2.8 s; paddling from 7 s on they lie down again within 0.4 s. */
const PADDLES = 7;
/** Sitting still, looking all the way over the right shoulder, and over the left (`SIT.scan`, from 2 s on). */
const LOOKS = [2.9, 4.2, 6.1];
const CELL = 0.01;

const rig = (surfer: SkinnedSurfer) => (surfer as unknown as { body: { rig: { lap?: unknown; waterWeights: { sit: number } } } }).body.rig;
function bonesOf(surfer: SkinnedSurfer): Map<string, Bone> {
  const bones = new Map<string, Bone>();
  surfer.group.traverse((object) => { if ((object as Bone).isBone) bones.set(object.name, object as Bone); });
  return bones;
}

/** How near the drawn skin of a hand comes to the drawn skin or cloth of the thigh under it, m (inside it below 0): read straight down on the thigh, over 1 cm squares. */
function overThigh(surfer: SkinnedSurfer, bones: Map<string, Bone>, side: Side): number {
  const hip = bones.get(BONES.upLeg[side])!.getWorldPosition(new Vector3());
  const along = bones.get(BONES.leg[side])!.getWorldPosition(new Vector3()).sub(hip).normalize();
  const up = new Vector3(0, 1, 0).addScaledVector(along, -along.y).normalize(), across = new Vector3().crossVectors(along, up);
  const thigh = new Set<string>([BONES.upLeg[side], BONES.leg[side], BONES.hips]), hand: Vector3[] = [], top = new Map<string, number>();
  surfer.group.traverse((object) => {
    const mesh = object as SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.visible || !['LOD0', 'Shorts', 'Shirt'].includes(mesh.name)) return;
    const { index } = mesh.geometry, joints = mesh.geometry.getAttribute('skinIndex'), weights = mesh.geometry.getAttribute('skinWeight');
    const names = mesh.skeleton.bones.map(({ name }) => name), points: (Vector3 | undefined)[] = [];
    for (let i = 0; i < joints.count; i += 1) {
      let holds = 0, carries = 0;
      for (let k = 0; k < 4; k += 1) {
        const name = names[joints.getComponent(i, k)], weight = weights.getComponent(i, k);
        if (name.startsWith(BONES.hand[side])) holds += weight;
        if (thigh.has(name)) carries += weight;
      }
      if (holds <= 0.5 && carries <= 0.5) continue;
      const at = mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld).sub(hip);
      const point = new Vector3(at.dot(along), at.dot(up), at.dot(across));
      if (holds > 0.5) hand.push(point); else points[i] = point;
    }
    for (let i = 0; i < index!.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => points[index!.getX(i + k)]);
      if (!a || !b || !c) continue;
      const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
      if (Math.abs(area) < 1e-12) continue;
      for (let m = Math.ceil(Math.min(a.x, b.x, c.x) / CELL); m <= Math.max(a.x, b.x, c.x) / CELL; m += 1) {
        for (let n = Math.ceil(Math.min(a.z, b.z, c.z) / CELL); n <= Math.max(a.z, b.z, c.z) / CELL; n += 1) {
          const s = ((m * CELL - a.x) * (c.z - a.z) - (c.x - a.x) * (n * CELL - a.z)) / area;
          const t = ((b.x - a.x) * (n * CELL - a.z) - (m * CELL - a.x) * (b.z - a.z)) / area;
          if (s < 0 || t < 0 || s + t > 1) continue;
          top.set(`${m},${n}`, Math.max(top.get(`${m},${n}`) ?? -Infinity, a.y + s * (b.y - a.y) + t * (c.y - a.y)));
        }
      }
    }
  });
  return Math.min(...hand.map((point) => point.y - (top.get(`${Math.round(point.x / CELL)},${Math.round(point.z / CELL)}`) ?? -Infinity)));
}

/** Draws these surfers through one sitting, all from the same states; `read` sees them at each 60th of a second. */
function sitting(surfers: readonly SkinnedSurfer[], seconds: number, read: (time: number) => void): void {
  let last = -1;
  drawnRecipe({ ...STANCE_RECIPES.sit, seconds, controls: [{ at: PADDLES, paddle: true }] }, 'regular', new Vector3(), (state) => {
    const points = state.points.map((point) => point.clone()), leash = { ...state.leash, grip: state.leash.grip.clone() };
    for (const surfer of surfers) {
      // Each rig moves the points it draws from.
      state.points.forEach((point, i) => point.copy(points[i]));
      Object.assign(state.leash, leash);
      surfer.update(state);
    }
    if (state.clock - last < 1 / 60 - 1e-6) return;
    last = state.clock;
    for (const surfer of surfers) surfer.group.updateMatrixWorld(true);
    read(state.clock);
  });
}

describe('the hands of a surfer who sits and waits', () => {
  const files = new Map<string, Group>();
  const dressed = (body: SurferBody, outfit: OutfitId, rebuilt: boolean) => {
    const surfer = SkinnedSurfer.fromScene(clone(files.get(surferFile(body, rebuilt))!));
    surfer.setOutfit(outfit);
    return surfer;
  };
  const switches = { ...RIG_SWITCHES };
  beforeAll(async () => {
    Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human', restPose: 'tall' });
    for (const body of BODIES) for (const rebuilt of [false, true]) files.set(surferFile(body, rebuilt), await readSurfer(`public/${surferFile(body, rebuilt)}`));
    return () => {
      for (const key of Object.keys(RIG_SWITCHES)) delete RIG_SWITCHES[key as keyof typeof RIG_SWITCHES];
      Object.assign(RIG_SWITCHES, switches);
    };
  });

  it('lie on the thighs of all five rebuilt surfers in every outfit, sitting still and looking round, and move no faster than today', () => {
    const worn = BODIES.flatMap((body) => outfitsFor(body, true).map((choice) => ({ body, outfit: choice === 'boardShorts' ? choice : outfitFor({ ...DEFAULT_SURFER, body, outfit: choice }) })));
    expect(worn).toHaveLength(20);
    const cases = worn.map(({ body, outfit }) => {
      const surfer = dressed(body, outfit, true), today = dressed(body, outfit, true);
      // The same body with its thighs unknown is drawn as today's surfers are.
      rig(today).lap = undefined;
      return { name: `${body} ${outfit}`, surfer, today, bones: bonesOf(surfer), todayBones: bonesOf(today) };
    });
    const was = new Map<string, Vector3>(), fastest = new Map<string, number>();
    const looks = [...LOOKS];
    sitting(cases.flatMap(({ surfer, today }) => [surfer, today]), PADDLES + 0.6, (time) => {
      const part = time < 3 ? 'sitting up' : time < PADDLES ? 'sitting' : 'lying down';
      for (const { name, bones, todayBones } of cases) {
        for (const [who, own] of [['new', bones], ['today', todayBones]] as const) {
          for (const side of SIDES) {
            for (const [point, bone] of [['wrist', BONES.hand[side]], ['fingers', BONES.fingers[side][MIDDLE_FINGER][2]]] as const) {
              const at = own.get(bone)!.getWorldPosition(new Vector3()), key = `${name} ${side} ${point} ${who}`, before = was.get(key);
              if (before) fastest.set(`${name} ${point} ${part} ${who}`, Math.max(fastest.get(`${name} ${point} ${part} ${who}`) ?? 0, before.distanceTo(at)));
              was.set(key, at);
            }
          }
        }
      }
      if (!(time >= looks[0])) return;
      looks.shift();
      for (const { name, surfer, bones } of cases) {
        expect(rig(surfer).waterWeights.sit).toBe(1);
        for (const side of SIDES) {
          const gap = overThigh(surfer, bones, side);
          expect(gap, `${name}, ${side} hand at ${time.toFixed(1)} s`).toBeGreaterThan(-0.01);
          expect(gap, `${name}, ${side} hand at ${time.toFixed(1)} s`).toBeLessThan(0.02);
        }
      }
    });
    expect(looks).toEqual([]);
    for (const [key, step] of fastest) if (key.endsWith('new')) expect(step, key).toBeLessThanOrEqual(fastest.get(key.replace(/new$/, 'today'))! + 1e-4);
  }, 120000);

  it('are drawn as before on today\'s five surfers, to the last digit', () => {
    const surfers = BODIES.map((body) => dressed(body, outfitFor({ ...DEFAULT_SURFER, body, outfit: 'vest' }), false));
    for (const surfer of surfers) expect(rig(surfer).lap).toBeUndefined();
    const wrists: number[][] = [];
    const looks = [...LOOKS];
    sitting(surfers, LOOKS[2] + 0.1, (time) => {
      if (!(time >= looks[0])) return;
      looks.shift();
      for (const surfer of surfers) wrists.push(SIDES.flatMap((side) => bonesOf(surfer).get(BONES.hand[side])!.matrixWorld.elements.slice(12, 15)).map((value) => Number(value.toFixed(12))));
    });
    expect(wrists).toEqual(TODAY);
  }, 60000);
});

/** Both wrists of each of today's surfers at `LOOKS`, m, as drawn before the rebuilt surfers' hands were laid on their thighs. */
const TODAY: readonly number[][] = [
  [0.187117513449, 0.13671740425, 0.020124621927, -0.194856479357, 0.137699637715, 0.020391949204],
  [0.190355355747, 0.132151228174, 0.031516144166, -0.19862442851, 0.133346880748, 0.031769295067],
  [0.216174233851, 0.108287414235, 0.02860678878, -0.213396021909, 0.108475836341, 0.028417479364],
  [0.221034997455, 0.113370125728, 0.041113780117, -0.21785388367, 0.113649157749, 0.040860475813],
  [0.223362881341, 0.119686950471, 0.039678698992, -0.220582495506, 0.119993599452, 0.039418984072],
  [0.186574106992, 0.10661308142, 0.007054438367, -0.190687475518, 0.16520925023, -0.027636491572],
  [0.19006049359, 0.102291041339, 0.018569820141, -0.194161456213, 0.160568734381, -0.016436681793],
  [0.213943098904, 0.084797511509, 0.007749092132, -0.214311230678, 0.141955662957, -0.016472099151],
  [0.218420550671, 0.084970547998, 0.02306502055, -0.218224328983, 0.152112836395, -0.009631662608],
  [0.220550068776, 0.089909231854, 0.022652491391, -0.220573251629, 0.158495134639, -0.011618037735],
  [0.184812780407, 0.158663524445, -0.05809841822, -0.194840659723, 0.111116545917, -0.028955424253],
  [0.18785032666, 0.153835281139, -0.046910552042, -0.198801240158, 0.106938489406, -0.017531519081],
  [0.217258483883, 0.133797649994, -0.04601114177, -0.211433243394, 0.086819833032, -0.027415121386],
  [0.221757831485, 0.143868402737, -0.038332148196, -0.215540906808, 0.087512130449, -0.012387253558],
  [0.223835622698, 0.150410922101, -0.040327553353, -0.218144353952, 0.092641496562, -0.012928130658],
];
