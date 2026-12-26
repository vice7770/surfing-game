import { BufferGeometry, BufferAttribute, Group, Matrix4, Texture, Vector3, type Bone, type Material, type Mesh, type MeshPhysicalMaterial, type MeshStandardMaterial, type Object3D, type SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { SprayPoints } from '../SprayPoints';
import { SurferWetness, type OceanLevel } from './SurferWetness';
import { HairMotion } from './HairMotion';
import { strandStyles } from './hairStyles';
import { PosedBody } from '../rig/posedBody';
import type { RiderVisualState } from '../rig/riderVisualState';
import { computeOutfitCoverage, type OutfitId } from './outfits';
import { DEFAULT_COLORS, dressMaterial, setOutfitColors, wetMaterial, type OutfitColors } from './surferMaterial';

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

export class SkinnedSurfer {
  readonly group = new Group();
  private readonly body: PosedBody;
  readonly hair?: HairMotion;
  private fineHair?: SkinnedMesh;
  private jacketCount = Infinity;
  private kit?: SkinnedMesh;
  private teeth?: SkinnedMesh;
  private distant = false;
  private smile?: 'Smile' | 'SunSmile';
  private readonly expression: SkinnedMesh[] = [];
  private readonly cuts: SkinnedMesh[] = [];
  private exposure?: SurferWetness;
  private readonly refreshPose = () => {
    this.group.updateWorldMatrix(true, false);
    this.group.updateMatrixWorld(true);
  };
  private readonly bodies: SkinnedMesh[] = [];
  private outfit: OutfitId = 'fullsuit';
  /** Beyond this camera distance the low-poly body is drawn, m (the graphics preset's level of detail). */
  lodDistance = LOD_DISTANCE;
  private readonly colors: OutfitColors = {
    suit: DEFAULT_COLORS.suit.clone(), accent: DEFAULT_COLORS.accent.clone(), bottoms: DEFAULT_COLORS.bottoms.clone(),
  };

  /** Parsed GLBs by URL and texture cap: a room of surfers (spec N1) shares each body's geometry and textures. */
  private static readonly templates = new Map<string, Promise<Object3D>>();

  /**
   * Loads a surfer GLB, its textures held to `textureCap` px on a side. Each
   * body is parsed once; every surfer gets its own clone, with its own skeleton
   * and materials.
   */
  static async load(url: string, textureCap = Infinity): Promise<SkinnedSurfer> {
    const key = `${url}@${textureCap}`;
    let template = SkinnedSurfer.templates.get(key);
    if (!template) {
      template = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then((gltf) => {
        capTextures(gltf.scene, textureCap);
        return gltf.scene;
      });
      SkinnedSurfer.templates.set(key, template);
      template.catch(() => SkinnedSurfer.templates.delete(key));
    }
    return SkinnedSurfer.fromScene(cloneSkinned(await template));
  }

  /** Forgets every parsed body (tests). */
  static clearCache(): void {
    SkinnedSurfer.templates.clear();
  }

  /** Builds a surfer from a loaded GLB's scene, still in its bind pose. */
  static fromScene(scene: Object3D): SkinnedSurfer {
    return new SkinnedSurfer(scene);
  }

  // Share each body cut across riders without overwriting another outfit.
  private static readonly cutsByBody = new WeakMap<BufferGeometry, Map<OutfitId, BufferGeometry>>();
  private readonly bodySources = new Map<SkinnedMesh, BufferGeometry>();

  // Only the coverage attribute and jacket draw range need independent storage.
  private static clothingGeometry(source: BufferGeometry): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.attributes = { ...source.attributes };
    geometry.morphAttributes = source.morphAttributes;
    geometry.morphTargetsRelative = source.morphTargetsRelative;
    geometry.setIndex(source.index);
    return geometry;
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
    const portrait = scene.getObjectByName('Humanlocks') ? 'kai'
      : scene.getObjectByName('Humantwists') ? 'surfer1'
      : scene.getObjectByName('Humansaltpony') ? 'surfer2' : 'default';
    if (portrait === 'surfer1' || portrait === 'surfer2') this.colors.bottoms.set('#23282e');
    scene.traverse((object) => {
      if ((object as Bone).isBone) bones.set(object.name, object as Bone);
      const mesh = object as SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      // The bones move the body hundreds of metres from its bind-pose bounds, which stay at the origin.
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const source = mesh.material as MeshStandardMaterial;
      if (mesh.morphTargetDictionary?.Smile !== undefined) this.expression.push(mesh);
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
        this.bodies.push(mesh);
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
    if (looseHair.length && eyes) this.hair = new HairMotion(looseHair, eyeCentre.y);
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
  }

  get runoff() {
    return this.exposure?.runoff;
  }

  /** Read the finished pose after the renderer has received this frame's sea. */
  updateOcean(time: number, level: OceanLevel, wind: number, spray?: readonly SprayPoints[], board?: Group): void {
    const exposure = this.exposure ??= new SurferWetness(this.bodies, this.cuts, this.kit);
    exposure.update(time, level, this.refreshPose, spray, board);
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
  }

  /**
   * Runs `draw` with the surfer as `update` shows a far one, whatever the distance (the layer under the water, `seeThrough.ts`): the low-poly body with the
   * hair's cut, without the single hairs, the clothes' own mesh and the teeth. The picture's own surfer is back afterwards, also when `draw` throws. A model
   * without the low-poly body is drawn as it is.
   */
  drawFar(draw: () => void): void {
    if (!this.bodies.some(({ name }) => name === 'LOD1')) return draw();
    const parts = [this.fineHair, this.kit, this.teeth, ...this.bodies].filter((part) => part !== undefined), shown = parts.map(({ visible }) => visible);
    for (const part of parts) part.visible = part.name === 'LOD1';
    try {
      draw();
    } finally {
      parts.forEach((part, i) => { part.visible = shown[i]; });
    }
  }

  /** Dresses the body: coverage from the bind pose, and the outfit's colours (a vest takes the accent colour). */
  setOutfit(outfit: OutfitId, colors: Partial<OutfitColors> = {}): void {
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
        const coverage = computeOutfitCoverage(
          geometry.getAttribute('position').array, geometry.getAttribute('skinIndex').array, geometry.getAttribute('skinWeight').array, rest, outfit,
        );
        geometry.setAttribute('outfitCoverage', new BufferAttribute(coverage, 4));
        cuts.set(outfit, geometry);
      }
      body.geometry = geometry;
      setOutfitColors(body.material as never, shown, outfit === 'rashGuard' || zip, zip);
    }
    this.exposure?.body.bindRunoff();
  }
}
