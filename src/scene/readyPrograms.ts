import { DefaultLoadingManager, NoBlending, NormalBlending, type BufferGeometry, type GeometryGroup, type InstancedBufferGeometry, type InstancedMesh, type Material, type Object3D, type Scene, type WebGLRenderer, type WebGLRenderTarget } from 'three';

type Drawing = Parameters<WebGLRenderer['renderBufferDirect']>;
/** How long the first drawings in one picture may take, ms: one that takes longer is the last in its picture. */
const A_PICTURE = 12;
/** Corners of a thing that has none yet. */
const TRIANGLE = 3;

/**
 * Picture programs made and drawn with before anybody plays. three.js makes a program when a thing is first drawn, and the graphics card builds its own form of
 * it with that drawing, one for every kind of target and of blending. The picture that needs a new one stands still until both are done: for one of the
 * water's one to four seconds on a machine that has never seen it. So behind the loading picture the scene's own picture is drawn with only what was never
 * drawn in it (`draw`), a few things at a time. Such a picture is nothing to look at: the caller draws a whole one after them.
 */
export class ReadyPrograms {
  /** The ways each program has been drawn in: the kind of target and the blending. */
  private readonly drawn = new WeakMap<object, Set<string>>();
  private readonly known = new WeakMap<Material, { needs: string; program: object }>();
  /** The scene as the shadows' programs know it: its lights, none of its air. */
  private readonly lights: Scene;

  /** How many first drawings there have been. */
  count = 0;

  constructor(private readonly renderer: WebGLRenderer, scene: Scene) {
    this.lights = { traverseVisible: (visit: (object: Object3D) => void) => scene.traverseVisible(visit) } as Scene;
  }

  /**
   * Draws of `picture` what was never drawn, until that has taken `ms`, and nothing else; whether something is left for another picture. A thing with nothing in it
   * yet (a spray without a drop) draws one triangle.
   */
  draw(picture: () => void, ms = A_PICTURE): boolean {
    const gl = this.renderer.getContext(), from = performance.now();
    let left = false, spent = false;
    this.instead(picture, (draw, drawing) => {
      const [, , geometry, material, object, group] = drawing, way = this.way(material), ways = this.waysOf(this.program(drawing));
      if (ways.has(way)) return;
      if (spent) { left = true; return; }
      ways.add(way);
      this.count += 1;
      withSomething(geometry, object, group, draw);
      // The card answers once it has drawn: only so is it known how long that took.
      gl.getError();
      spent = performance.now() - from > ms;
    });
    return left;
  }

  /**
   * Runs `picture` with every drawing three.js would do in it, the shadows' too, given to `each`: `draw` does it. What three.js draws by the way for one of them
   * (the sky's light, blurred for the materials) is drawn as ever.
   */
  private instead(picture: () => void, each: (draw: () => void, drawing: Drawing) => void): void {
    const { renderer } = this, own = renderer.renderBufferDirect;
    const given: typeof own = (...drawing) => {
      renderer.renderBufferDirect = own;
      try {
        each(() => own.apply(renderer, drawing), drawing);
      } finally {
        renderer.renderBufferDirect = given;
      }
    };
    renderer.renderBufferDirect = given;
    try {
      picture();
    } finally {
      renderer.renderBufferDirect = own;
    }
  }

  /**
   * The program of a drawing, made if there is none yet. three.js makes it for the side the material has now: a see-through thing seen from both is drawn twice.
   * And it keeps a material's program for all the things that wear it, unless one of them needs another (`needs`), whatever else their corners carry.
   */
  private program(drawing: Drawing): object {
    const { renderer } = this, [camera, scene, , material, object] = drawing, needs = this.needs(drawing), known = this.known.get(material);
    if (known?.needs === needs) return known.program;
    const thing = Object.create(object, { material: { value: material } }) as Object3D;
    const alone = { traverse: (visit: (object: Object3D) => void) => visit(thing), traverseVisible: () => { /* its lights are the scene's */ } } as unknown as Object3D;
    // The shadows are drawn without a scene.
    renderer.compile(alone, camera, (scene as Scene | null) ?? this.lights);
    const program = (renderer.properties.get(material) as { currentProgram: object }).currentProgram;
    this.known.set(material, { needs, program });
    return program;
  }

  /** What makes three.js ask for another program for the same material. */
  private needs([, scene, geometry, material, object]: Drawing): string {
    const { attributes } = geometry, { isInstancedMesh, instanceColor, isSkinnedMesh } = object as InstancedMesh & { isSkinnedMesh?: boolean }, around = scene as Scene | null;
    return [material.version, isInstancedMesh, !!instanceColor, isSkinnedMesh, attributes.color?.itemSize, !!attributes.tangent, !!around?.fog, around?.environment?.id, this.renderer.getRenderTarget() === null].join();
  }

  private waysOf(program: object): Set<string> {
    let ways = this.drawn.get(program);
    if (!ways) this.drawn.set(program, ways = new Set());
    return ways;
  }

  /** What the card's own form of a program goes by besides the program. */
  private way(material: Material): string {
    const target = this.renderer.getRenderTarget() as WebGLRenderTarget | null, { blending, transparent, premultipliedAlpha } = material;
    const onto = target ? [target.samples, target.depthBuffer, ...target.textures.map(({ format, type, internalFormat, colorSpace }) => `${format}/${type}/${internalFormat}/${colorSpace}`)].join() : 'screen';
    return `${onto} ${blending === NormalBlending && !transparent ? NoBlending : `${blending}${premultipliedAlpha}`}`;
  }
}

/** Runs `draw` with at least one triangle, once, in what it draws. */
function withSomething(geometry: BufferGeometry, object: Object3D, group: GeometryGroup | null, draw: () => void): void {
  const { drawRange } = geometry, kept = { ...drawRange }, part = group?.count, many = object as InstancedMesh, times = geometry as InstancedBufferGeometry;
  const { count } = many, { instanceCount } = times;
  if (!(drawRange.count > 0)) Object.assign(drawRange, { start: 0, count: TRIANGLE });
  if (group && !(group.count > 0)) group.count = TRIANGLE;
  if (many.isInstancedMesh && !(count > 0)) many.count = 1;
  if (times.isInstancedBufferGeometry && !(instanceCount > 0)) times.instanceCount = 1;
  try {
    draw();
  } finally {
    Object.assign(drawRange, kept);
    if (group) group.count = part!;
    if (many.isInstancedMesh) many.count = count;
    if (times.isInstancedBufferGeometry) times.instanceCount = instanceCount;
  }
}

/** Runs `draw` with everything of `scene` in the picture that is not hidden, wherever it stands, and all of `hidden` too, which the scene shows later. */
export function withEverything(scene: Object3D, hidden: readonly Object3D[], draw: () => void): void {
  const shown: Object3D[] = [], outside: Object3D[] = [];
  const show = (object: Object3D) => { if (!object.visible) { object.visible = true; shown.push(object); } };
  for (const one of hidden) {
    one.traverse(show);
    one.traverseAncestors(show);
  }
  scene.traverse((object) => { if (object.frustumCulled) { object.frustumCulled = false; outside.push(object); } });
  try {
    draw();
  } finally {
    for (const object of shown) object.visible = false;
    for (const object of outside) object.frustumCulled = true;
  }
}

let files = 0;
let quiet: (() => void)[] = [];

/** Whether pictures and models are on their way (three.js counts what its loaders fetch): what comes in late can ask for other programs. */
export function filesComing(): Promise<void> {
  return files === 0 ? Promise.resolve() : new Promise((done) => quiet.push(done));
}

DefaultLoadingManager.onStart = () => { files = 1; };
DefaultLoadingManager.onLoad = () => { files = 0; for (const done of quiet.splice(0)) done(); };
