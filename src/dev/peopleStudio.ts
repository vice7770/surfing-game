/**
 * The rebuilt surfers beside today's (`character-sheet.html?studio&surfers=new`), drawn by the game's own loader, materials,
 * water and poses. One row a surfer file, one column a view, composed into one picture (`window.peopleSheet`, a PNG data URL).
 *
 * `&who=surfer5|surfer2` · `&views=front,wet,behind,face,play` (see VIEWS) · `&files=today,new` · `&suit=fullsuit|…` paints that
 * suit on both · `&colour=teal` · `&tile=480x640` · `&stance=goofy` · `&noon=dawn|midday|sunset` through the page's `sky`.
 */
import {
  Color, DirectionalLight, Mesh, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, type Group, type SkinnedMesh, type WebGLRenderer,
} from 'three';
import { SUIT_COLORS, type SuitColor } from '../game/SurferChoice';
import { buildBoardShape } from '../physics/boardShape';
import { createBoardMesh } from '../scene/BoardMesh';
import { BOARD_DESIGNS } from '../scene/board/boardDesigns';
import type { OutfitId } from '../scene/character/outfits';
import { SkinnedSurfer } from '../scene/character/SkinnedSurfer';
import { surferFile } from '../scene/character/surferFiles';
import { waitForFabric } from '../scene/character/surferMaterial';
import { BONES } from '../scene/rig/humanoidBones';
import type { PhotoSky } from '../scene/PhotoSky';
import { STANCE_RECIPES, drawnRecipe, heldControls } from './ridingPoses';
import { standAtEase } from './surferStudio';

interface View {
  title: string;
  /** Standing at ease in the studio, or a stance of the game's own (`ridingPoses.ts`) on a board on the water. */
  pose: string;
  wet?: boolean;
  /** Where the camera stands: degrees round the surfer (0 in front of the chest at ease, behind the board's tail in a stance), its height and distance, m. */
  round: number;
  height: number;
  distance: number;
  /** What it looks at, and how much of it fits the tile's height, m. */
  at: 'body' | 'head' | 'eye' | 'nose' | 'trunk' | 'hips' | 'hands' | 'feet' | 'hem';
  tall: number;
  /** Under the game's sky, on water, at this many pixels tall for `tall` metres. */
  sky?: boolean;
  far?: boolean;
  sunBehind?: boolean;
  /** The menu's face. */
  smile?: 'yes' | 'sun';
}
export const VIEWS: Record<string, View> = {
  front: { title: 'standing, dry', pose: 'ease', round: -18, height: 1.15, distance: 4.6, at: 'body', tall: 2.0 },
  wet: { title: 'standing, wet', pose: 'ease', wet: true, round: -18, height: 1.15, distance: 4.6, at: 'body', tall: 2.0 },
  back: { title: 'the back', pose: 'ease', round: 160, height: 1.2, distance: 4.6, at: 'body', tall: 2.0 },
  face: { title: 'the face', pose: 'ease', round: 20, height: 0.02, distance: 1.6, at: 'head', tall: 0.36 },
  profile: { title: 'the face from the side', pose: 'ease', round: 88, height: 0.02, distance: 1.6, at: 'head', tall: 0.36 },
  wetface: { title: 'the face, wet', pose: 'ease', wet: true, round: 20, height: 0.02, distance: 1.6, at: 'head', tall: 0.36 },
  eye: { title: 'an eye', pose: 'ease', round: 20, height: 0.0, distance: 1.2, at: 'eye', tall: 0.09 },
  nose: { title: 'nose and mouth', pose: 'ease', round: 0, height: 0.0, distance: 1.2, at: 'nose', tall: 0.11 },
  under: { title: 'from 20° below', pose: 'ease', round: 0, height: -0.44, distance: 1.2, at: 'nose', tall: 0.11 },
  backnose: { title: 'nose, sun behind', pose: 'ease', round: 0, height: 0.0, distance: 1.2, at: 'nose', tall: 0.11, sunBehind: true },
  wetnose: { title: 'nose and mouth, wet', pose: 'ease', wet: true, round: 20, height: 0.0, distance: 1.2, at: 'nose', tall: 0.11 },
  trunk: { title: 'belly and chest', pose: 'ease', round: 0, height: 0.1, distance: 2, at: 'trunk', tall: 0.66 },
  wettrunk: { title: 'belly and chest, wet', pose: 'ease', wet: true, round: 0, height: 0.1, distance: 2, at: 'trunk', tall: 0.66 },
  spine: { title: 'the middle of the back', pose: 'ease', round: 180, height: 0.1, distance: 2, at: 'trunk', tall: 0.66 },
  hem: { title: 'the hem', pose: 'ease', round: -18, height: 0.05, distance: 1.6, at: 'hem', tall: 0.3 },
  hands: { title: 'a hand', pose: 'ease', round: 30, height: 0.05, distance: 1.6, at: 'hands', tall: 0.34 },
  feet: { title: 'the feet', pose: 'ease', round: 10, height: 0.5, distance: 1.7, at: 'feet', tall: 0.42 },
  smile: { title: 'the smile in the menu', pose: 'ease', round: 20, height: 0.02, distance: 1.6, at: 'head', tall: 0.36, smile: 'yes' },
  smilefront: { title: 'the smile, from the front', pose: 'ease', round: 0, height: 0.02, distance: 1.6, at: 'head', tall: 0.36, smile: 'yes' },
  sunsmile: { title: 'against the sun', pose: 'ease', round: 20, height: 0.02, distance: 1.6, at: 'head', tall: 0.36, smile: 'sun' },
  waist: { title: 'the waist', pose: 'ease', round: -18, height: 0.1, distance: 2, at: 'hips', tall: 0.72 },
  behind: { title: 'low, from behind', pose: 'compress-frontside', round: 25, height: 1.1, distance: 3.4, at: 'hips', tall: 1.8, sky: true, wet: true },
  backside: { title: 'low, the other side', pose: 'compress-backside', round: -20, height: 1.1, distance: 3.4, at: 'hips', tall: 1.9, sky: true, wet: true },
  rail: { title: 'a hand on the rail', pose: 'tube-backside', round: 110, height: 1.0, distance: 3.6, at: 'hips', tall: 2, sky: true, wet: true },
  railside: { title: 'a hand on the rail, the other side', pose: 'tube-backside', round: -70, height: 1.0, distance: 3.6, at: 'hips', tall: 2, sky: true, wet: true },
  railbehind: { title: 'a hand on the rail, from behind', pose: 'tube-backside', round: 0, height: 1.0, distance: 3.6, at: 'hips', tall: 2, sky: true, wet: true },
  play: { title: 'as seen in play', pose: 'trim', round: 28, height: 2.3, distance: 10, at: 'hips', tall: 4.4, sky: true, wet: true },
  far: { title: 'the far form', pose: 'trim', round: 28, height: 2.3, distance: 10, at: 'hips', tall: 4.4, sky: true, wet: true, far: true },
  farbig: { title: 'the far form, near', pose: 'trim', round: 28, height: 1.2, distance: 3.4, at: 'hips', tall: 2, sky: true, far: true },
};

/** The left eye's front, in the world, posed. */
function eyeOf(group: Group): Vector3 {
  const eyes = group.getObjectByName('Humanhigh-poly') as SkinnedMesh;
  const place = eyes.geometry.getAttribute('position');
  let best = 0;
  for (let i = 1; i < place.count; i++) if (place.getX(i) > 0 && place.getZ(i) > (place.getX(best) > 0 ? place.getZ(best) : -Infinity)) best = i;
  return eyes.getVertexPosition(best, new Vector3()).applyMatrix4(eyes.matrixWorld);
}

export async function drawPeople(renderer: WebGLRenderer, sky: PhotoSky, canvas: HTMLCanvasElement, status: HTMLElement, params: URLSearchParams): Promise<void> {
  const who = params.get('who') ?? 'surfer5';
  const [width, height] = (params.get('tile') ?? '480x640').split('x').map(Number);
  const views = (params.get('views') ?? 'front,wet,behind,face,play').split(',').filter((name) => VIEWS[name]);
  const files = (params.get('files') ?? 'today,new').split(',');
  const side = params.get('stance') === 'goofy' ? 'goofy' : 'regular';
  const suit = params.get('suit') as OutfitId | null;
  const accent = new Color(SUIT_COLORS[(params.get('colour') as SuitColor) ?? 'teal'] ?? SUIT_COLORS.teal);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const studio = new Scene();
  sky.applyTo(studio, []);
  studio.background = new Color('#d8d6d2');
  studio.environmentIntensity = 0.8;
  const floor = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#cfccc6', roughness: 0.95 }));
  floor.receiveShadow = true;
  const sun = new DirectionalLight();
  const outside = new Scene();
  const water = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#1d5d6b', roughness: 0.06, ior: 1.333 }));
  water.receiveShadow = true;
  sky.applyTo(outside, [water.material]);
  outside.background = sky.background!;
  studio.add(floor);
  outside.add(water);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.004;
  Object.assign(sun.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 1, far: 40 });

  const boardAt = new Vector3(0, 0.03, 0);
  const board = createBoardMesh(buildBoardShape(), BOARD_DESIGNS[1]);
  const [surfers] = await Promise.all([Promise.all(files.map((file) => SkinnedSurfer.load(surferFile(who, file === 'new')))), waitForFabric()]);
  const rest = surfers.map(({ group }) => {
    const joints: [Quaternion, Quaternion, Vector3, Vector3][] = [];
    group.traverse((object) => { joints.push([object.quaternion, object.quaternion.clone(), object.position, object.position.clone()]); });
    return joints;
  });

  const sheet = document.createElement('canvas');
  sheet.id = 'people';
  sheet.width = width * views.length;
  sheet.height = height * files.length;
  sheet.style.cssText = `width:${sheet.width}px;max-width:none;height:auto`;
  const pen = sheet.getContext('2d')!;
  renderer.setSize(width, height, false);
  const camera = new PerspectiveCamera(20, width / height, 0.05, 500);

  for (const [row, surfer] of surfers.entries()) {
    const { group } = surfer;
    const man = who === 'surfer5' || who === 'surfer3' || who === 'surfer4';
    const outfit: OutfitId = suit ?? (man ? (files[row] === 'new' ? 'boardShorts' : 'vestShorts') : 'rashGuard');
    for (const [column, name] of views.entries()) {
      const view = VIEWS[name];
      const scene = view.sky ? outside : studio;
      for (const [now, was, at, home] of rest[row]) { now.copy(was); at.copy(home); }
      group.position.set(0, 0, 0);
      group.quaternion.identity();
      group.updateMatrixWorld(true);
      surfer.resetMotion();
      surfer.resetOcean();
      surfer.setOutfit(outfit, { accent });
      await surfer.clothesReady;
      surfer.lodDistance = view.far ? 0 : Infinity;
      surfer.setSmile(!!view.smile, view.smile === 'sun');
      const target = new Vector3();
      if (view.pose === 'ease') {
        // The level of detail is picked by an update; the fitting pose then replaces its pose.
        drawnRecipe(STANCE_RECIPES.trim, side, boardAt, (state) => surfer.update(state, new Vector3()));
        for (const [now, was, at, home] of rest[row]) { now.copy(was); at.copy(home); }
        group.updateMatrixWorld(true);
        standAtEase(group);
        scene.remove(board);
      } else {
        const { state } = drawnRecipe(STANCE_RECIPES[view.pose], side, boardAt, (drawn) => {
          // The clips' own movements and the resting shape need to know what is held.
          Object.assign(drawn.held, heldControls(STANCE_RECIPES[view.pose], side, drawn.clock));
          surfer.update(drawn, new Vector3(0, 0, 100));
        });
        board.position.copy(state.boardPosition);
        board.quaternion.copy(state.boardQuaternion);
        scene.add(board);
      }
      scene.add(group, sun, sun.target);
      group.updateMatrixWorld(true);
      surfer.updateOcean(0, () => (view.wet ? 5 : -5), 0);
      const joint = (bone: string) => group.getObjectByName(bone)!.getWorldPosition(new Vector3());
      const hips = joint(BONES.hips);
      if (view.at === 'body') target.set(hips.x, 0.9, hips.z);
      else if (view.at === 'head') target.copy(joint(BONES.head)).add(new Vector3(0, 0.06, 0));
      else if (view.at === 'eye') group.getObjectByName('Humanhigh-poly') ? target.copy(eyeOf(group)) : target.copy(joint(BONES.head));
      else if (view.at === 'nose') target.copy(eyeOf(group)).setX(joint(BONES.head).x).add(new Vector3(0, -0.055, 0));
      else if (view.at === 'trunk') target.copy(hips).add(new Vector3(0, 0.2, 0));
      else if (view.at === 'hem') target.copy(joint(BONES.upLeg.left)).lerp(joint(BONES.leg.left), 0.42);
      else if (view.at === 'hands') target.copy(joint(BONES.hand.right)).add(new Vector3(0, -0.06, 0));
      else if (view.at === 'feet') target.copy(joint(BONES.foot.left)).lerp(joint(BONES.foot.right), 0.5);
      else target.copy(hips);
      const turn = (view.round * Math.PI) / 180;
      const ahead = view.pose === 'ease' ? 1 : -1;
      camera.position.set(target.x + Math.sin(turn) * view.distance, target.y + view.height, target.z + ahead * Math.cos(turn) * view.distance);
      camera.fov = (2 * Math.atan(view.tall / 2 / view.distance) * 180) / Math.PI;
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      if (view.sky) {
        sun.color.copy(sky.sunColor);
        sun.intensity = sky.sunIntensity;
        sun.position.copy(target).addScaledVector(sky.sunDirection, 20);
      } else {
        sun.color.set('#fff2de');
        sun.intensity = 2.4;
        sun.position.copy(target).add(new Vector3(-6, 13, view.sunBehind ? -13 : 13).applyAxisAngle(new Vector3(0, 1, 0), turn));
      }
      sun.target.position.copy(target);
      renderer.info.reset();
      renderer.render(scene, camera);
      pen.drawImage(canvas, column * width, row * height);
      pen.fillStyle = 'rgba(13,17,23,0.6)';
      pen.fillRect(column * width, row * height, width, 26);
      pen.fillStyle = '#ffffff';
      pen.font = '15px Helvetica, sans-serif';
      pen.fillText(`${files[row] === 'new' ? 'New' : 'Today'}: ${view.title}`, column * width + 9, row * height + 18);
      scene.remove(group as Group);
    }
  }
  canvas.replaceWith(sheet);
  status.textContent = `${who} · ${views.join(', ')} · ${files.join(' over ')}`;
  Object.assign(window, { sheetReady: true, peopleSheet: () => sheet.toDataURL('image/png') });
}
