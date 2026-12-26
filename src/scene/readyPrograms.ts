import { DefaultLoadingManager, NoBlending, NormalBlending, type BufferGeometry, type GeometryGroup, type InstancedBufferGeometry, type InstancedMesh, type Material, type Object3D, type Scene, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { BUILD_ID } from '../net/buildId';

/** Of three.js's program: whether the browser has it made (`KHR_parallel_shader_compile`; without that it says yes, and the drawing waits). */
interface Program { isReady(): boolean; program?: WebGLProgram; name: string; cacheKey: string }
/** What `make` goes through. */
export interface Making {
  /** Brings the scene up to date, before each round. */
  lay(): void;
  /** Its picture with everything that can show later in it, for the programs. */
  picture(): void;
  /** Its picture as it is. */
  whole(): void;
  /** The page's next picture. */
  next(): Promise<void>;
  /** False once another scene was asked for. */
  wanted(): boolean;
}
type Drawing = Parameters<WebGLRenderer['renderBufferDirect']>;
/** How long the first drawings in one picture may take, ms: one that takes longer is the last in its picture. */
const A_PICTURE = 12;
/** How long nothing may come before it is given up, ms. */
const PATIENCE = 60000;
/** Corners of a thing that has none yet. */
const TRIANGLE = 3;

/**
 * Picture programs made and drawn with before anybody plays. three.js makes a program when a thing is first drawn, and the graphics card builds its own form of
 * it with that drawing, one for every kind of target and of blending. The picture that needs a new one stands still until both are done: for one of the
 * water's one to four seconds on a machine that has never seen it. So behind the loading picture the scene's own picture is gone through twice. First only its
 * programs are asked for, all of them (`ask`): the browser makes them side by side, away from the page. Then what was never drawn is drawn (`draw`), each thing
 * once its program is there, a few at a time. Such a picture is nothing to look at: the caller draws a whole one after them.
 */
export class ReadyPrograms {
  /** The ways each program has been drawn in: the kind of target and the blending. */
  private readonly drawn = new WeakMap<object, Set<string>>();
  /** Programs nobody has asked yet whether they are good. */
  private readonly untried = new Set<Program>();
  private readonly known = new WeakMap<Material, { needs: string; program: Program }>();
  /** The scene as the shadows' programs know it: its lights, none of its air. */
  private readonly lights: Scene;

  /** How many first drawings there have been. */
  count = 0;

  constructor(private readonly renderer: WebGLRenderer, scene: Scene) {
    // In a build nobody asks whether a program is good: the answer waits for the browser to have made it. In development and in tests a broken one is told.
    renderer.debug.checkShaderErrors = BUILD_ID === 'dev';
    this.lights = { traverseVisible: (visit: (object: Object3D) => void) => scene.traverseVisible(visit) } as Scene;
  }

  /**
   * All that `scene` can show, over as many of the page's pictures as it takes. What one picture makes can ask for more in the next (the steep face's strip comes
   * after the sea itself), so it ends with the first round that has nothing new. A drawing that fails is told in the console and ends it: the game then makes
   * what is missing as it plays.
   */
  async make({ lay, picture, whole, next, wanted }: Making): Promise<void> {
    try {
      for (let before = -1; before !== this.count;) {
        if (!wanted()) return;
        before = this.count;
        lay();
        // First as it is: three.js gives a material that several things wear the program of the first one it draws, and that must be the one it would be in play.
        for (const one of [whole, picture]) while (wanted() && this.ask(one)) await next();
        let last = this.count, since = performance.now();
        while (wanted() && this.draw(picture)) {
          if (this.count !== last) { last = this.count; since = performance.now(); }
          else if (performance.now() - since > PATIENCE) throw new Error('A picture program never came.');
          await next();
        }
        if (!wanted()) return;
        whole();
        await next();
      }
    } catch (error) {
      console.error('Not every picture program could be made ready:', error);
      this.renderer.setRenderTarget(null);
    }
    this.tellBroken();
  }

  /** Tells the console which of the programs asked for are broken; a build does not hear it from three.js. Only once they are made: it would wait for them. */
  tellBroken(): void {
    const { renderer } = this, gl = renderer.getContext();
    for (const made of this.untried) {
      // Given back by three.js meanwhile: a scene that another one cut short leaves such.
      if (!made.program) this.untried.delete(made);
      if (!made.program || !made.isReady()) continue;
      this.untried.delete(made);
      if (renderer.debug.checkShaderErrors || gl.isContextLost() || gl.getProgramParameter(made.program, gl.LINK_STATUS)) continue;
      console.error(`A picture program is broken: ${made.name} ${made.cacheKey.slice(-200)}\n${gl.getProgramInfoLog(made.program)}`);
    }
  }

  /** Asks for the programs `picture` draws with, until that has taken `ms`, and draws nothing; whether some were left for another picture. */
  ask(picture: () => void, ms = A_PICTURE): boolean {
    const from = performance.now();
    let left = false, spent = false;
    this.instead(picture, (_draw, drawing) => {
      if (spent) { left = true; return; }
      const program = this.program(drawing);
      if (this.drawn.has(program)) return;
      this.waysOf(program);
      spent = performance.now() - from > ms;
    });
    return left;
  }

  /**
   * Draws of `picture` what was never drawn and has its program, until that has taken `ms`, and nothing else; whether something is left for another picture. A
   * thing with nothing in it yet (a spray without a drop) draws one triangle.
   */
  draw(picture: () => void, ms = A_PICTURE): boolean {
    const gl = this.renderer.getContext(), from = performance.now();
    let left = false, spent = false;
    this.instead(picture, (draw, drawing) => {
      const [, , geometry, material, object, group] = drawing, program = this.program(drawing), way = this.way(material), ways = this.waysOf(program);
      if (ways.has(way)) return;
      if (spent || !program.isReady()) { left = true; return; }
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
  private program(drawing: Drawing): Program {
    const { renderer } = this, [camera, scene, , material, object] = drawing, needs = this.needs(drawing), known = this.known.get(material);
    // Not one that three.js has given back since: it would never be ready.
    if (known?.needs === needs && known.program.program) return known.program;
    const thing = Object.create(object, { material: { value: material } }) as Object3D;
    const alone = { traverse: (visit: (object: Object3D) => void) => visit(thing), traverseVisible: () => { /* its lights are the scene's */ } } as unknown as Object3D;
    // The shadows are drawn without a scene.
    renderer.compile(alone, camera, (scene as Scene | null) ?? this.lights);
    const program = (renderer.properties.get(material) as { currentProgram: Program }).currentProgram;
    this.known.set(material, { needs, program });
    return program;
  }

  /** What makes three.js ask for another program for the same material. */
  private needs([, scene, geometry, material, object]: Drawing): string {
    const { attributes } = geometry, { isInstancedMesh, instanceColor, isSkinnedMesh } = object as InstancedMesh & { isSkinnedMesh?: boolean }, around = scene as Scene | null;
    return [material.version, isInstancedMesh, !!instanceColor, isSkinnedMesh, attributes.color?.itemSize, !!attributes.tangent, !!around?.fog, around?.environment?.id, this.renderer.getRenderTarget() === null].join();
  }

  private waysOf(program: Program): Set<string> {
    let ways = this.drawn.get(program);
    if (!ways) {
      this.drawn.set(program, ways = new Set());
      this.untried.add(program);
    }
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

let files = Promise.resolve();
let filesHere = () => { /* nothing is on its way */ };

/**
 * Settled once the pictures and models on their way are in or have failed (three.js counts what its loaders fetch): what comes in late can ask for other
 * programs. The same promise until then.
 */
export function filesComing(): Promise<void> {
  return files;
}

DefaultLoadingManager.onStart = () => { files = new Promise((done) => { filesHere = done; }); };
DefaultLoadingManager.onLoad = () => filesHere();

const givenUp = new WeakSet<Promise<void>>();

/**
 * Waits until all of `coming` are there, `ms` at the most, or until another scene is asked for. What did not come in that time is not waited for again: a file
 * that never comes costs a player this once, not at every beach.
 */
export async function waitFor(coming: readonly Promise<void>[], ms: number, { next, wanted }: Pick<Making, 'next' | 'wanted'>): Promise<void> {
  const left = new Set(coming.filter((one) => !givenUp.has(one))), since = performance.now();
  for (const one of left) void one.then(() => left.delete(one));
  // Those that are there already have said so after this.
  await Promise.resolve();
  while (left.size > 0 && wanted()) {
    if (performance.now() - since >= ms) {
      for (const one of left) givenUp.add(one);
      return;
    }
    await next();
  }
}
