import { BufferGeometry, BufferAttribute, Color, Group, MathUtils, Matrix4, Mesh, Texture, Vector3, type Bone, type Material, type MeshPhysicalMaterial, type MeshStandardMaterial, type Object3D, type SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { hears } from '../filesHere';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { SprayPoints } from '../SprayPoints';
import { SurferWetness, type OceanLevel } from './SurferWetness';
import { HairMotion } from './HairMotion';
import { strandStyles } from './hairStyles';
import type { Lap } from '../rig/lap';
import { PosedBody } from '../rig/posedBody';
import type { RiderVisualState } from '../rig/riderVisualState';
import { ClothChange, clothMaterial, clothScale, type ClothPictures } from './clothMaterial';
import { lapOf } from './lap';
import { computeOutfitCoverage, type OutfitId } from './outfits';
import { jacketFile } from './surferFiles';
import { knitted, suited, SuitFolds } from './suitSurface';
import { DEFAULT_COLORS, dressMaterial, lashMaterial, setOutfitColors, wetMaterial, type OutfitColors } from './surferMaterial';

/** Beyond this camera distance the low-poly body (LOD1) is drawn, m, unless the graphics preset says otherwise. */
export const LOD_DISTANCE = 8;
const BODY = /^LOD[01]$/;
const EYES = /high-poly|low-poly/;

/**
 * A MakeHuman surfer (G7) drawn from a GLB built by `scripts/assets/build_surfers.py`:
 * wet materials, an outfit on the body, the skeleton posed each frame from
 * the physics rider by `HumanoidRig`, and a low-poly body at a distance.
 */
/** An image resized to width × height (the texture cap's default draws it on a canvas). */
export type ResizeImage = (image: CanvasImageSource, width: number, height: number) => unknown;

const canvasResize: ResizeImage = (image, width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
  return canvas;
};

/** Downsizes every texture under `root` larger than `cap` px on a side, keeping its proportions (the graphics preset's texture size). */
export function capTextures(root: Object3D, cap: number, resize: ResizeImage = canvasResize): void {
  const done = new Set<Texture>();
  root.traverse((object) => {
    const materials = ([] as Material[]).concat((object as Mesh).material ?? []);
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (!(value instanceof Texture) || done.has(value)) continue;
        done.add(value);
        const image = value.image as { width?: number; height?: number } | undefined;
        const largest = Math.max(image?.width ?? 0, image?.height ?? 0);
        if (!(largest > cap)) continue;
        const scale = cap / largest;
        value.image = resize(value.image as CanvasImageSource, Math.round(image!.width! * scale), Math.round(image!.height! * scale));
        value.needsUpdate = true;
      }
    }
  });
}

/** Baked hair brings its direction as a vertex colour; the hair's material reads it as the tangent. */
function alongTheHair(geometry: BufferGeometry): void {
  const colour = geometry.getAttribute('color');
  if (!colour || geometry.hasAttribute('tangent')) return;
  const along = new Float32Array(colour.count * 4);
  const direction = new Vector3();
  for (let i = 0; i < colour.count; i++) {
    direction.set(colour.getX(i), colour.getY(i), colour.getZ(i)).multiplyScalar(2).subScalar(1).normalize().toArray(along, 4 * i);
    along[4 * i + 3] = 1;
  }
  geometry.setAttribute('tangent', new BufferAttribute(along, 4));
}

export class SkinnedSurfer {
  readonly group = new Group();
  private readonly body: PosedBody;
  readonly hair?: HairMotion;
  private fineHair?: SkinnedMesh;
  private jacketCount = Infinity;
  private kit?: SkinnedMesh;
  /** The rebuilt surfers' own clothes and hair (`?surfers=new`), near and far form. */
  private readonly pieces: { mesh: SkinnedMesh; far: boolean; cloth?: Color }[] = [];
  private dressed = false;
  /** A rebuilt woman's rash guard, which is her zip jacket with other pictures. */
  private shirt?: ClothChange;
  private jacketWorn = false;
  /** Fetches the jacket's pictures: the first time it is worn, not before. */
  private fetchJacket?: () => Promise<ClothPictures>;
  /** Settles when what is worn has its pictures (a studio's still has no next frame). */
  clothesReady: Promise<void> = Promise.resolve();
  /** Which of the rebuilt body's shapes is which. */
  private shapes = { covered: 0, suit: -1 };
  private teeth?: SkinnedMesh;
  private distant = false;
  private smile?: 'Smile' | 'SunSmile';
  private readonly expression: SkinnedMesh[] = [];
  /** The rebuilt bodies that can smile, and the numbers of their shapes. */
  private readonly smiles = new Map<SkinnedMesh, Record<string, number>>();
  private readonly cuts: SkinnedMesh[] = [];
  private exposure?: SurferWetness;
  private readonly refreshPose = () => {
    this.group.updateWorldMatrix(true, false);
    this.group.updateMatrixWorld(true);
  };
  private readonly bodies: SkinnedMesh[] = [];
  /** The skin and the clothes, for the pressure map (`?pressure`). */
  get painted(): readonly SkinnedMesh[] { return [...this.bodies, ...this.pieces.flatMap(({ mesh, cloth }) => (cloth ? [mesh] : [])), ...(this.kit ? [this.kit] : [])]; }
  private outfit: OutfitId = 'fullsuit';
  /** Beyond this camera distance the low-poly body is drawn, m (the graphics preset's level of detail). */
  lodDistance = LOD_DISTANCE;
  private readonly colors: OutfitColors = {
    suit: DEFAULT_COLORS.suit.clone(), accent: DEFAULT_COLORS.accent.clone(), bottoms: DEFAULT_COLORS.bottoms.clone(),
  };

  /** Parsed GLBs by URL and texture cap: a room of surfers (spec N1) shares each body's geometry and textures. */
  private static readonly templates = new Map<string, Promise<Object3D>>();
  /** The zip jackets' pictures, by the same key. */
  private static readonly jackets = new Map<string, Promise<ClothPictures>>();

  /**
   * Loads a surfer GLB, its textures held to `textureCap` px on a side. Each
   * body is parsed once; every surfer gets its own clone, with its own skeleton
   * and materials.
   */
  static async load(url: string, textureCap = Infinity): Promise<SkinnedSurfer> {
    const key = `${url}@${textureCap}`;
    let template = SkinnedSurfer.templates.get(key);
    if (!template) {
      template = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url, hears(url)).then((gltf) => {
        capTextures(gltf.scene, textureCap);
        return gltf.scene;
      });
      SkinnedSurfer.templates.set(key, template);
      template.catch(() => SkinnedSurfer.templates.delete(key));
    }
    return SkinnedSurfer.fromScene(cloneSkinned(await template), () => SkinnedSurfer.loadJacket(url, textureCap));
  }

  private static loadJacket(url: string, textureCap: number): Promise<ClothPictures> {
    const key = `${url}@${textureCap}`;
    let jacket = SkinnedSurfer.jackets.get(key);
    if (!jacket) {
      // A file with one material and no mesh, read as the surfer's own file is.
      jacket = new GLTFLoader().loadAsync(jacketFile(url)).then(async ({ parser }) => {
        const material = await parser.getDependency('material', 0) as MeshStandardMaterial;
        capTextures(new Mesh(new BufferGeometry(), material), textureCap);
        return material;
      });
      SkinnedSurfer.jackets.set(key, jacket);
      jacket.catch(() => SkinnedSurfer.jackets.delete(key));
    }
    return jacket;
  }

  /** Forgets every parsed body (tests). */
  static clearCache(): void {
    SkinnedSurfer.templates.clear();
    SkinnedSurfer.jackets.clear();
  }

  /** Builds a surfer from a loaded GLB's scene, still in its bind pose; `fetchJacket` brings a rebuilt woman's jacket when she wears it. */
  static fromScene(scene: Object3D, fetchJacket?: () => Promise<ClothPictures>): SkinnedSurfer {
    const surfer = new SkinnedSurfer(scene);
    surfer.fetchJacket = fetchJacket;
    return surfer;
  }

  // Share each body cut across riders without overwriting another outfit.
  private static readonly cutsByBody = new WeakMap<BufferGeometry, Map<string, BufferGeometry>>();
  private readonly bodySources = new Map<SkinnedMesh, BufferGeometry>();
  /** Each rebuilt body's thighs, by its dressed geometry. */
  private static readonly laps = new WeakMap<BufferGeometry, Lap>();

  // Only the coverage attribute and jacket draw range need independent storage.
  private static clothingGeometry(source: BufferGeometry): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.attributes = { ...source.attributes };
    geometry.morphAttributes = source.morphAttributes;
    geometry.morphTargetsRelative = source.morphTargetsRelative;
    geometry.setIndex(source.index);
    return geometry;
  }

  /**
   * The rebuilt surfers' skin under their clothes. The shape `Covered` moves it in where it would come through the cloth;
   * the far form also leaves out what lies wholly under it. A painted wetsuit is drawn on the untouched body.
   */
  private static coveredGeometry(geometry: BufferGeometry, far: boolean, shape: number): void {
    const move = geometry.morphAttributes.position?.[shape];
    if (!move) return;
    const skin = geometry.getAttribute('position');
    const sunk = new Float32Array(skin.count * 3);
    for (let i = 0; i < skin.count; i++) {
      sunk[3 * i] = skin.getX(i) + move.getX(i);
      sunk[3 * i + 1] = skin.getY(i) + move.getY(i);
      sunk[3 * i + 2] = skin.getZ(i) + move.getZ(i);
    }
    geometry.setAttribute('position', new BufferAttribute(sunk, 3));
    if (!far || !geometry.index) return;
    const under = (i: number) => Math.abs(move.getX(i)) + Math.abs(move.getY(i)) + Math.abs(move.getZ(i)) > 1e-4;
    const seen: number[] = [];
    const { array } = geometry.index;
    for (let i = 0; i < array.length; i += 3) {
      if (!(under(array[i]) && under(array[i + 1]) && under(array[i + 2]))) seen.push(array[i], array[i + 1], array[i + 2]);
    }
    geometry.setIndex(seen);
  }

  /** The painted wetsuit is a skin of its own: thicker than the body, and stretched over its hollows (the shape `Suit`), only where it is worn. */
  private static suitGeometry(geometry: BufferGeometry, coverage: Float32Array, shape: number): void {
    const move = geometry.morphAttributes.position?.[shape], turn = geometry.morphAttributes.normal?.[shape];
    if (!move) return;
    const worn = (i: number) => MathUtils.smoothstep(Math.max(coverage[4 * i], coverage[4 * i + 1]), -0.003, 0.007);
    const laid = (name: 'position' | 'normal', by: typeof move) => {
      const from = geometry.getAttribute(name), to = new Float32Array(from.count * 3);
      const value = new Vector3(), change = new Vector3();
      for (let i = 0; i < from.count; i++) {
        value.fromBufferAttribute(from, i).addScaledVector(change.fromBufferAttribute(by, i), worn(i));
        (name === 'normal' ? value.normalize() : value).toArray(to, 3 * i);
      }
      geometry.setAttribute(name, new BufferAttribute(to, 3));
    };
    laid('position', move);
    if (turn) laid('normal', turn);
  }

  /** A rebuilt body with one of its smiles worked in: the face costs nothing in play, where it is neutral. */
  private static smilingGeometry(geometry: BufferGeometry, source: BufferGeometry, shape: number): BufferGeometry {
    const smiling = SkinnedSurfer.clothingGeometry(geometry);
    const move = source.morphAttributes.position![shape], turn = source.morphAttributes.normal?.[shape];
    const value = new Vector3(), change = new Vector3();
    for (const [name, by] of [['position', move], ['normal', turn]] as const) {
      if (!by) continue;
      const from = geometry.getAttribute(name), to = new Float32Array(from.count * 3);
      for (let i = 0; i < from.count; i++) {
        value.fromBufferAttribute(from, i);
        // Exported normals differ a little everywhere: only a point that moves turns.
        if (change.fromBufferAttribute(move, i).lengthSq() > 1e-10) value.add(change.fromBufferAttribute(by, i));
        (name === 'normal' ? value.normalize() : value).toArray(to, 3 * i);
      }
      smiling.setAttribute(name, new BufferAttribute(to, 3));
    }
    return smiling;
  }

  private constructor(scene: Object3D) {
    scene.updateMatrixWorld(true);
    const bones = new Map<string, Bone>();
    const looseHair: SkinnedMesh[] = [];
    const eyes = scene.getObjectByName('Humanhigh-poly') as Mesh | undefined;
    const eyeCentre = new Vector3();
    if (eyes) {
      eyes.geometry.computeBoundingBox();
      eyes.geometry.boundingBox!.getCenter(eyeCentre);
      eyeCentre.z = eyes.geometry.boundingBox!.max.z;
    }
    let rebuilt = false;
    scene.traverse((object) => { rebuilt ||= ((object as Mesh).material as Material | undefined)?.name?.startsWith('People.') ?? false; });
    const portrait = rebuilt ? 'new' : scene.getObjectByName('Humanlocks') ? 'kai'
      : scene.getObjectByName('Humantwists') ? 'surfer1'
      : scene.getObjectByName('Humansaltpony') ? 'surfer2' : 'default';
    if (rebuilt || portrait === 'surfer1' || portrait === 'surfer2') this.colors.bottoms.set('#23282e');
    // Where the wetsuit folds (`?suitSurface=wet`): one for both levels of detail, which share their bones.
    let folds: SuitFolds | undefined;
    // Who wears a top wears tight shorts under it, of its thin cloth (`suitSurface.ts`); the board shorts are loose.
    const tight = !!scene.getObjectByName('Shirt');
    scene.traverse((object) => {
      if ((object as Bone).isBone) bones.set(object.name, object as Bone);
      const mesh = object as SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      // The bones move the body hundreds of metres from its bind-pose bounds, which stay at the origin.
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const source = mesh.material as MeshStandardMaterial;
      if (mesh.morphTargetDictionary?.Smile !== undefined && !(rebuilt && BODY.test(mesh.name))) this.expression.push(mesh);
      if (source.name === 'Human.enamel') {
        this.teeth = mesh;
        // The GLTF clone shares the source material with the other instances.
        mesh.material = source.clone();
        mesh.visible = false;
        mesh.castShadow = false;
      } else if (source.name === 'Human.surfwear') {
        mesh.material = dressMaterial(wetMaterial(source, 'skin', portrait), this.colors, eyeCentre, portrait);
        // A draw range hides the shorts in both colour and shadow passes.
        // Cloned riders share the source geometry, but dress independently.
        const geometry = mesh.geometry = SkinnedSurfer.clothingGeometry(mesh.geometry);
        const cut = geometry.getAttribute('uv1');
        geometry.setAttribute('outfitCoverage', cut);
        if (geometry.index) {
          const top: number[] = [], shorts: number[] = [];
          const indices = geometry.index.array;
          for (let i = 0; i < indices.length; i += 3) {
            const target = cut.getX(indices[i]) > 0 ? top : shorts;
            target.push(indices[i], indices[i + 1], indices[i + 2]);
          }
          this.jacketCount = top.length;
          geometry.setIndex(top.concat(shorts));
        }
        this.kit = mesh;
      } else if (BODY.test(mesh.name)) {
        mesh.material = dressMaterial(wetMaterial(source, 'skin', portrait), this.colors, eyeCentre, portrait);
        this.bodySources.set(mesh, mesh.geometry);
        if (rebuilt) suited(mesh, folds ??= new SuitFolds(mesh, eyeCentre));
        // `Covered` is worked into the dressed body's own geometry (setOutfit): no shape is left to blend.
        if (rebuilt) {
          this.shapes = { covered: mesh.morphTargetDictionary?.Covered ?? 0, suit: mesh.morphTargetDictionary?.Suit ?? -1 };
          if (mesh.morphTargetDictionary?.Smile !== undefined) this.smiles.set(mesh, mesh.morphTargetDictionary);
          mesh.morphTargetInfluences = undefined;
        }
        this.bodies.push(mesh);
      } else if (source.name.startsWith('People.')) {
        const far = mesh.name.endsWith('Far');
        if (source.name === 'People.Lashes') {
          // Dark hairs too thin to mirror the sky.
          mesh.material = lashMaterial(source);
          mesh.castShadow = false;
          this.pieces.push({ mesh, far });
        } else if (strandStyles[source.name]?.baked) {
          alongTheHair(mesh.geometry);
          mesh.material = wetMaterial(source, 'cards', portrait);
          this.cuts.push(mesh);
          looseHair.push(mesh);
          this.pieces.push({ mesh, far });
        } else {
          const cloth = new Color();
          const material = mesh.material = clothMaterial(source, cloth, clothScale(mesh.geometry));
          if (source.name === 'People.Shirt') {
            Object.assign(material, (this.shirt ??= new ClothChange(source)).pictures);
            knitted(material, this.shirt.changed, eyeCentre, () => folds);
          } else if (tight) knitted(material, { value: 0 }, eyeCentre, () => folds);
          this.pieces.push({ mesh, far, cloth });
        }
      } else {
        const style = strandStyles[source.name];
        if (style?.fine) this.fineHair = mesh;
        // The solid underlayer casts the hair shadow. The depth pass
        // otherwise projects every thin cutout card as an opaque rectangle.
        if (style?.fine && style.tied) mesh.castShadow = false;
        if (style || /^Human\.(braid01|ponytail01|swept|short01|short04)$/.test(source.name)) {
          this.cuts.push(mesh);
          if (!source.name.includes('short')) looseHair.push(mesh);
        }
        mesh.material = wetMaterial(source, EYES.test(`${source.name} ${mesh.name}`) ? 'eyes' : 'cards', portrait);
      }
    });
    if (!this.bodies.length) throw new Error('The surfer model has no skinned body (LOD0/LOD1).');
    if (looseHair.length && eyes) this.hair = new HairMotion(looseHair, eyeCentre.y, rebuilt ? [this.bodies[0], ...this.pieces.filter(({ far, cloth }) => cloth && !far).map(({ mesh }) => mesh)] : []);
    this.body = new PosedBody(bones);
    this.group.add(scene);
    this.showExpression();
    this.setOutfit(this.outfit);
  }

  /** A posed smile for portraits. The riding face can relax independently. */
  setSmile(smiling: boolean, squint = false): void {
    this.smile = smiling ? (squint ? 'SunSmile' : 'Smile') : undefined;
    this.showExpression();
  }

  private showExpression(): void {
    const active = !!this.smile && !this.distant;
    for (const mesh of this.expression) {
      // These are complete expressions. Stacking them doubles the jaw opening.
      const { Smile, SunSmile } = mesh.morphTargetDictionary!;
      const sun = active && this.smile === 'SunSmile' && SunSmile !== undefined;
      mesh.morphTargetInfluences![Smile] = Number(active && !sun);
      if (SunSmile !== undefined) mesh.morphTargetInfluences![SunSmile] = Number(sun);
    }
    if (this.teeth) this.teeth.visible = active;
    for (const [body, shapes] of this.smiles) body.geometry = this.smilingBody(body, shapes) ?? body.geometry;
  }

  /** The dressed body with the face it wears now (rebuilt surfers), once it is dressed. */
  private smilingBody(body: SkinnedMesh, shapes: Record<string, number>): BufferGeometry | undefined {
    const source = this.bodySources.get(body)!, cuts = SkinnedSurfer.cutsByBody.get(source), dressed = cuts?.get(this.outfit);
    if (!this.smile || !cuts || !dressed) return dressed;
    const key = `${this.outfit} ${this.smile}`;
    let geometry = cuts.get(key);
    if (!geometry) cuts.set(key, geometry = SkinnedSurfer.smilingGeometry(dressed, source, shapes[this.smile]));
    return geometry;
  }

  get runoff() {
    return this.exposure?.runoff;
  }

  /** How wet the body is, 0 to 1. */
  get wetness(): number {
    return this.exposure?.body.moisture ?? 0;
  }

  /** Read the finished pose after the renderer has received this frame's sea. */
  updateOcean(time: number, level: OceanLevel, wind: number, spray?: readonly SprayPoints[], board?: Group): void {
    const exposure = this.exposure ??= new SurferWetness(this.bodies, this.cuts, this.kit, this.pieces.filter((piece) => piece.cloth).map((piece) => piece.mesh));
    exposure.update(time, level, this.refreshPose, spray, board);
    // Wet cloth lies closer to the skin (the shape `Soaked`).
    const soaked = MathUtils.smoothstep(exposure.clothes?.moisture ?? 0, 0.03, 0.93);
    for (const { mesh, cloth } of this.pieces) if (cloth && mesh.morphTargetInfluences?.length) mesh.morphTargetInfluences[0] = soaked;
    this.hair?.environment(wind, exposure.hair?.moisture ?? 0, exposure.hair?.immersed ?? 0, time);
  }

  /** Dry, as if never in the water. The wet body's programs stay: `resetOcean` gives them back too. */
  dry(): void {
    this.exposure?.clear();
    this.hair?.environment(0, 0, 0);
    this.hair?.reset();
  }

  resetOcean(): void {
    this.exposure?.dispose();
    this.exposure = undefined;
    this.hair?.environment(0, 0, 0);
    this.hair?.reset();
  }

  /** Forgets the drawn body's motion: the next update is drawn as the rig solves it (the surfer sheet's tiles). */
  resetMotion(): void {
    this.body.reset();
    this.hair?.reset();
  }

  /** Poses the skeleton at the rider (the rig and the smoothing layer), and picks the body's level of detail from the camera's distance. */
  update(state: RiderVisualState, cameraPosition?: Vector3): void {
    this.body.update(state);
    this.hair?.atTime(state.clock);
    if (!cameraPosition) return;
    const far = cameraPosition.distanceTo(state.boardPosition) > this.lodDistance;
    // Keep the cut’s silhouette and hide just the fine strands at a distance.
    if (this.fineHair) this.fineHair.visible = !far;
    if (this.distant !== far) {
      this.distant = far;
      this.showExpression();
    }
    if (this.kit) this.kit.visible = !far && (this.outfit === 'rashGuard' || this.outfit === 'zipJacket');
    for (const body of this.bodies) body.visible = body.name === 'LOD1' ? far : !far;
    this.showPieces();
  }

  private showPieces(distant = this.distant): void {
    for (const { mesh, far, cloth } of this.pieces) mesh.visible = far === distant && (!cloth || this.dressed);
  }

  /** Whether the rebuilt surfer wears its own clothes in this outfit: her rash guard or zip jacket and shorts, his board shorts. */
  private wears(outfit: OutfitId): boolean {
    if (!this.pieces.length) return false;
    return this.shirt ? outfit === 'rashGuard' || outfit === 'zipJacket' : outfit === 'boardShorts';
  }

  /** Her shirt becomes the zip jacket as soon as its pictures are there, and the rash guard again at once. */
  private wearJacket(worn: boolean): void {
    if (worn === this.jacketWorn) return;
    this.jacketWorn = worn;
    this.clothesReady = Promise.resolve();
    if (!worn) this.shirt?.wear();
    else if (this.fetchJacket) {
      this.clothesReady = this.fetchJacket().then((pictures) => { if (this.jacketWorn) this.shirt?.wear(pictures); })
        .catch((error: unknown) => {
          this.jacketWorn = false;
          console.warn('The zip jacket is unavailable; she wears the rash guard.', error);
        });
    }
  }

  /**
   * Runs `draw` with the surfer as `update` shows a far one, whatever the distance (the layer under the water, `seeThrough.ts`): the low-poly body with the
   * hair's cut, without the single hairs, the clothes' own mesh and the teeth; a rebuilt surfer in the far form of their clothes and hair. The picture's own
   * surfer is back afterwards, also when `draw` throws. A model without the low-poly body is drawn as it is.
   */
  drawFar(draw: () => void): void {
    if (!this.bodies.some(({ name }) => name === 'LOD1')) return draw();
    const parts = [this.fineHair, this.kit, this.teeth, ...this.bodies, ...this.pieces.map(({ mesh }) => mesh)].filter((part) => part !== undefined), shown = parts.map(({ visible }) => visible);
    for (const part of parts) part.visible = part.name === 'LOD1';
    this.showPieces(true);
    try {
      draw();
    } finally {
      parts.forEach((part, i) => { part.visible = shown[i]; });
    }
  }

  /** Dresses the body: coverage from the bind pose, and the outfit's colours (a vest takes the accent colour). */
  setOutfit(outfit: OutfitId, colors: Partial<OutfitColors> = {}): void {
    this.dressed = this.wears(outfit);
    if (this.shirt) this.wearJacket(outfit === 'zipJacket');
    // Under real clothes nothing is painted; a surfer without the board shorts wears the vest and shorts.
    outfit = this.dressed ? 'boardShorts' : outfit === 'boardShorts' ? 'vestShorts' : outfit;
    this.outfit = outfit;
    for (const key of ['suit', 'accent', 'bottoms'] as const) if (colors[key]) this.colors[key].copy(colors[key]);
    const zip = outfit === 'zipJacket';
    const vest = outfit === 'vestShorts' || outfit === 'rashGuard';
    const shown: OutfitColors = vest ? { suit: this.colors.accent, accent: this.colors.accent, bottoms: this.colors.bottoms } : this.colors;
    if (this.kit) {
      this.kit.visible = (outfit === 'rashGuard' || zip) && !this.distant;
      this.kit.geometry.setDrawRange(0, zip ? this.jacketCount : Infinity);
      setOutfitColors(this.kit.material as MeshPhysicalMaterial, shown, true, zip);
    }
    for (const { mesh, cloth } of this.pieces) cloth?.copy(mesh.name.startsWith('Shorts') && this.shirt ? this.colors.bottoms : this.colors.accent);
    this.showPieces();
    for (const body of this.bodies) {
      const source = this.bodySources.get(body)!;
      let cuts = SkinnedSurfer.cutsByBody.get(source);
      if (!cuts) SkinnedSurfer.cutsByBody.set(source, cuts = new Map());
      let geometry = cuts.get(outfit);
      if (!geometry) {
        const { skeleton } = body;
        geometry = SkinnedSurfer.clothingGeometry(source);
        // In attached mode Three updates bindMatrixInverse from the current
        // world transform. Garment cuts must stay in the original bind space.
        const bindSpace = body.bindMatrix.clone().invert();
        const rest = {
          names: skeleton.bones.map((bone) => bone.name),
          positions: skeleton.boneInverses.map((inverse) => new Vector3().setFromMatrixPosition(new Matrix4().copy(inverse).invert()).applyMatrix4(bindSpace)),
        };
        const cover = () => computeOutfitCoverage(
          geometry!.getAttribute('position').array, geometry!.getAttribute('skinIndex').array, geometry!.getAttribute('skinWeight').array, rest, outfit,
        );
        let coverage = cover();
        if (this.pieces.length) {
          if (this.dressed) {
            SkinnedSurfer.coveredGeometry(geometry, body.name === 'LOD1', this.shapes.covered);
            // No suit has a side panel here: from 1 to 2 this number says how deep the skin lies under the shorts, where it is as dark as they are.
            const under = geometry.getAttribute('uv1');
            for (let i = 0; i < coverage.length / 4; i++) coverage[4 * i + 3] = 1 + (under?.getX(i) ?? 0);
          } else {
            SkinnedSurfer.suitGeometry(geometry, coverage, this.shapes.suit);
            // Smoothing also slides points along the skin: the hems are cut on the suit as it lies, or they turn wavy.
            coverage = cover();
          }
          geometry.morphAttributes = {};
          delete geometry.attributes.uv1;
        }
        geometry.setAttribute('outfitCoverage', new BufferAttribute(coverage, 4));
        cuts.set(outfit, geometry);
      }
      const smiles = this.smiles.get(body);
      body.geometry = (smiles && this.smilingBody(body, smiles)) ?? geometry;
      setOutfitColors(body.material as never, shown, outfit === 'rashGuard' || zip, zip);
    }
    if (this.pieces.length) this.body.rig.lap = this.lap();
    this.exposure?.body.bindRunoff();
  }

  /** A rebuilt surfer's thighs as they are dressed now, for the hands that lie on them. */
  private lap(): Lap {
    const worn = this.bodies.filter(({ name }) => name !== 'LOD1');
    const key = worn[0]?.geometry;
    let lap = SkinnedSurfer.laps.get(key);
    if (!lap) {
      if (this.dressed) for (const { mesh, far, cloth } of this.pieces) if (cloth && !far) worn.push(mesh);
      SkinnedSurfer.laps.set(key, lap = lapOf(worn));
    }
    return lap;
  }
}
