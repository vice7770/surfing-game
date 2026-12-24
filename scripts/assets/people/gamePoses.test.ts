// Writes the game's own drawn poses for the Blender studio (compose.py), so that a new body is judged in the stances it will ride in.
// Run: POSES_OUT=<folder> npx vitest run scripts/assets/people/gamePoses.test.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Matrix4, Vector3 } from 'three';
import { describe, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe } from '../../../src/dev/ridingPoses';
import { readGlbSkeleton } from '../../../src/scene/rig/glbSkeleton';
import { PosedBody } from '../../../src/scene/rig/posedBody';
import { RIG_SWITCHES } from '../../../src/scene/rig/stanceBlend';

const out = process.env.POSES_OUT;
const wanted = ['trim', 'compress-frontside', 'compress-backside', 'drop', 'top-turn-frontside', 'cutback-frontside', 'hand-in-face', 'paddling', 'sit', 'pop-up'];
/** glTF's y-up to Blender's z-up. */
const toBlender = new Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);

describe.skipIf(!out)('the game\'s poses for the clay studio', () => {
  it.each(['surfer2', 'surfer5'])('%s', (id) => {
    mkdirSync(out!, { recursive: true });
    // As the surfer moves in the game now: the hands' own poses, half of the palm's turn taken by the forearm.
    RIG_SWITCHES.bodyMoves = 'clips';
    const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
    for (const name of wanted) {
      for (const stance of ['regular', 'goofy'] as const) {
        const { root, bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
        const rest = new Map([...bones].map(([key, bone]) => [key, bone.matrixWorld.clone()]));
        const body = new PosedBody(bones);
        const { state } = drawnRecipe(STANCE_RECIPES[name], stance, new Vector3(0, 0.03, 0), (world) => body.update(world));
        root.updateMatrixWorld(true);
        // How each bone moved from the rest pose, in Blender's axes, row by row.
        const moves: Record<string, number[][]> = {};
        for (const [key, bone] of bones) {
          const m = bone.matrixWorld.clone().multiply(rest.get(key)!.clone().invert());
          const e = toBlender.clone().multiply(m).multiply(toBlender.clone().invert()).transpose().elements;
          moves[key.replace('mixamorig', '')] = [0, 1, 2, 3].map((r) => [...e.slice(r * 4, r * 4 + 4)]);
        }
        const q = state.boardQuaternion, p = state.boardPosition;
        writeFileSync(`${out}/${id}-${name}-${stance}.json`, JSON.stringify({ moves, board: { position: [p.x, -p.z, p.y], turn: [q.w, q.x, -q.z, q.y] } }));
      }
    }
  }, 120000);
});
