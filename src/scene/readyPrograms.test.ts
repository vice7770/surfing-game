import { BufferGeometry, DefaultLoadingManager, Float32BufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, Scene, type Material, type Object3D, type WebGLRenderer } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { filesComing, ReadyPrograms, waitFor, withEverything, type Making } from './readyPrograms';

const triangle = () => { const geometry = new BufferGeometry(); geometry.setAttribute('position', new Float32BufferAttribute(9, 3)); return geometry; };

/** As much of three's renderer as is asked: a program for each material and side, and a list of what was drawn with how many corners. */
function renderer() {
  const programs = new Map<string, object>(), current = new Map<object, { currentProgram?: object }>(), drawn: [string, number, number][] = [];
  /** Names of programs the browser is still at. */
  const making = new Set<string>(), broken = new Set<unknown>(), asked: unknown[] = [];
  const gl = { LINK_STATUS: 1, getError: () => 0, isContextLost: () => false, getProgramInfoLog: () => 'why', getProgramParameter: (program: unknown) => { asked.push(program); return !broken.has(program); } };
  let target: object | null = null;
  const get = (material: object) => { let own = current.get(material); if (!own) current.set(material, own = {}); return own; };
  const self = {
    drawn, programs, making, broken, asked, gl, debug: { checkShaderErrors: false },
    properties: { get }, getContext: () => gl, getRenderTarget: () => target, setRenderTarget: (next: object | null) => { target = next; },
    compile: (scene: Object3D) => scene.traverse((object) => {
      const material = (object as Mesh).material as Material, key = `${material.name} ${material.side}`;
      if (!programs.has(key)) programs.set(key, { isReady: () => !making.has(material.name), program: material.name, name: material.name, cacheKey: 'key of ' + material.name });
      get(material).currentProgram = programs.get(key);
    }),
    renderBufferDirect: (_camera: unknown, _scene: unknown, geometry: BufferGeometry, material: Material, object: Object3D, group: { count: number } | null) => {
      drawn.push([material.name, Math.min(geometry.drawRange.count, group?.count ?? Infinity), (object as InstancedMesh).count ?? 1]);
    },
    render(scene: Scene) {
      scene.traverseVisible((object) => {
        const { geometry, material } = object as Mesh;
        if (material) for (const one of [material].flat()) self.renderBufferDirect(undefined, scene, geometry, one, object, null);
      });
    },
  };
  return self;
}

const thing = (name: string) => new Mesh(triangle(), new MeshBasicMaterial({ name }));

describe('the programs made ready', () => {
  it('draws each program once for each kind of target, and leaves the renderer as it was', () => {
    const three = renderer(), scene = new Scene().add(thing('sea'), thing('sand'), thing('sea'));
    const ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene), draw = three.renderBufferDirect;
    const picture = () => three.render(scene);
    expect(ready.draw(picture, Infinity)).toBe(false);
    expect(three.drawn.map(([name]) => name)).toEqual(['sea', 'sand']);
    expect(ready.draw(picture, Infinity)).toBe(false);
    expect(ready.count).toBe(2);
    three.setRenderTarget({ samples: 4, depthBuffer: true, textures: [{ format: 1, type: 2, internalFormat: null, colorSpace: '' }] });
    ready.draw(picture, Infinity);
    expect(ready.count).toBe(4);
    expect(three.renderBufferDirect).toBe(draw);
    expect(() => ready.draw(() => { throw new Error('a broken picture'); })).toThrow('broken');
    expect(three.renderBufferDirect).toBe(draw);
  });

  it('asks for every program before anything is drawn, some in each picture, and draws a thing once its program is made', () => {
    const three = renderer(), scene = new Scene().add(thing('one'), thing('two'), thing('three')), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    expect(three.debug.checkShaderErrors).toBe(true);
    const picture = () => three.render(scene), after = () => three.drawn.map(([name]) => name);
    three.making.add('two');
    expect(ready.ask(picture, -1)).toBe(true);
    expect(three.programs.size).toBe(1);
    expect(ready.ask(picture, -1)).toBe(true);
    expect(ready.ask(picture, -1)).toBe(false);
    expect([three.programs.size, after(), ready.count]).toEqual([3, [], 0]);
    expect(ready.draw(picture, Infinity)).toBe(true);
    expect(after()).toEqual(['one', 'three']);
    three.making.clear();
    expect(ready.draw(picture, Infinity)).toBe(false);
    expect(after()).toEqual(['one', 'three', 'two']);
  });

  /** `make` over a scene, with a page that gives every picture at once. */
  const making = (three: ReturnType<typeof renderer>, scene: Scene, told: Partial<Making> = {}): Making =>
    ({ lay: () => undefined, picture: () => three.render(scene), whole: () => three.render(scene), next: async () => undefined, wanted: () => true, ...told });

  it('goes on until a round has nothing new, and stops as soon as another scene is asked for', async () => {
    const three = renderer(), scene = new Scene().add(thing('sea')), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    // Twice a round: asked for, then drawn.
    let pictures = 0;
    await ready.make(making(three, scene, { whole: () => { pictures += 1; if (pictures === 2) scene.add(thing('strip')); three.render(scene); } }));
    expect([pictures, ready.count]).toEqual([6, 2]);
    scene.add(thing('late'));
    await ready.make(making(three, scene, { wanted: () => false }));
    expect(ready.count).toBe(2);
  });

  it('does nothing more to the page once another scene is asked for, in whatever picture that comes', async () => {
    for (let last = 0; last < 9; last += 1) {
      const three = renderer(), scene = new Scene().add(thing('one'), thing('two')), told: string[] = [];
      let left = last, late = 0;
      const say = (what: string) => () => { told.push(what); if (left < 0) late += 1; three.render(scene); };
      await new ReadyPrograms(three as unknown as WebGLRenderer, scene).make({ lay: say('lay'), picture: say('picture'), whole: say('whole'), next: async () => { left -= 1; }, wanted: () => left >= 0 });
      expect([last, late]).toEqual([last, 0]);
    }
  });

  it('ends all the same when a drawing fails or a program never comes, with the error in the console', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined), clock = vi.spyOn(performance, 'now');
    try {
      const three = renderer(), scene = new Scene().add(thing('sea')), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene), draw = three.renderBufferDirect;
      three.setRenderTarget({});
      three.compile = () => { throw new Error('a broken program'); };
      await ready.make(making(three, scene));
      expect(told).toHaveBeenCalledTimes(1);
      expect(String(told.mock.calls[0][1])).toContain('a broken program');
      expect([three.renderBufferDirect === draw, three.getRenderTarget()]).toEqual([true, null]);

      const slow = renderer(), sea = new Scene().add(thing('sea'));
      let now = 0;
      clock.mockImplementation(() => now);
      slow.making.add('sea');
      await new ReadyPrograms(slow as unknown as WebGLRenderer, sea).make(making(slow, sea, { next: async () => { now += 1000; } }));
      expect(String(told.mock.calls[1][1])).toContain('never came');
    } finally {
      told.mockRestore();
      clock.mockRestore();
    }
  });

  it('tells a broken program once in a build, where three.js does not, and asks no other for its state', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const three = renderer(), scene = new Scene().add(thing('sea'), thing('sand')), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
      three.broken.add('sand');
      three.debug.checkShaderErrors = false;
      await ready.make(making(three, scene));
      await ready.make(making(three, scene));
      expect(three.asked).toEqual(['sea', 'sand']);
      expect(told.mock.calls).toEqual([['A picture program is broken: sand key of sand\nwhy']]);
    } finally { told.mockRestore(); }
  });

  it('does not ask about a program that was given back before it was asked, as when another scene cuts the first short', async () => {
    const three = renderer(), sand = thing('sand'), scene = new Scene().add(thing('sea'), sand), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    three.debug.checkShaderErrors = false;
    const { gl } = three, ask = gl.getProgramParameter;
    // As the browser does.
    gl.getProgramParameter = (program) => { if (!program) throw new TypeError('parameter 1 is not of type WebGLProgram'); return ask(program); };
    three.making.add('sand');
    let left = 4;
    await ready.make(making(three, scene, { next: async () => { left -= 1; }, wanted: () => left >= 0 }));
    for (const program of three.programs.values()) Object.assign(program, { program: undefined, isReady: () => false });
    three.programs.clear();
    three.making.clear();
    // One material is worn on the next beach too: it gets a new program, and nobody waits for the old one.
    scene.clear().add(thing('beach'), sand);
    let pictures = 0;
    await ready.make(making(three, scene, { next: async () => { pictures += 1; }, wanted: () => pictures < 20 }));
    expect(three.asked).toEqual(['beach', 'sand']);
  });

  it('gives a material the program of the first thing that wears it as the picture is, not as it is with all that shows later', async () => {
    const three = renderer(), both = new MeshBasicMaterial({ name: 'sea' }), near = new Mesh(triangle(), both), far = new Mesh(triangle(), both), scene = new Scene().add(near, far), first: Object3D[] = [];
    near.visible = false;
    const make = three.compile;
    three.compile = (alone) => { alone.traverse((object) => { first.push(Object.getPrototypeOf(object) as Object3D); }); make(alone); };
    await new ReadyPrograms(three as unknown as WebGLRenderer, scene).make(making(three, scene, { picture: () => withEverything(scene, [near], () => three.render(scene)) }));
    expect(first).toEqual([far]);
  });

  it('lets three.js draw by the way what a thing needs, the light of a sky for one', () => {
    const three = renderer(), scene = new Scene().add(thing('sea')), blur = thing('blur'), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    const make = three.compile;
    three.compile = (alone) => { three.renderBufferDirect(undefined, null, blur.geometry, blur.material, blur, null); make(alone); };
    ready.ask(() => three.render(scene), Infinity);
    expect(three.drawn.map(([name]) => name)).toEqual(['blur']);
  });

  it('leaves the rest to the next picture once the time is spent', () => {
    const three = renderer(), scene = new Scene().add(thing('one'), thing('two'), thing('three')), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    const picture = () => three.render(scene), after = () => three.drawn.map(([name]) => name);
    expect(ready.draw(picture, -1)).toBe(true);
    expect(after()).toEqual(['one']);
    expect(ready.draw(picture, -1)).toBe(true);
    expect(ready.draw(picture, -1)).toBe(false);
    expect(after()).toEqual(['one', 'two', 'three']);
  });

  it('draws a triangle of what has nothing in it yet, what is hidden and what stands outside the picture, and gives all of it back', () => {
    const three = renderer(), drops = thing('drops'), many = new InstancedMesh(triangle(), new MeshBasicMaterial({ name: 'many' }), 4), far = thing('far'), home = new Mesh();
    drops.geometry.setDrawRange(0, 0);
    many.count = 0;
    home.visible = false;
    home.material = [];
    home.add(drops);
    const scene = new Scene().add(home, many, far), ready = new ReadyPrograms(three as unknown as WebGLRenderer, scene);
    ready.draw(() => withEverything(scene, [drops], () => { expect(far.frustumCulled).toBe(false); three.render(scene); }), Infinity);
    expect(three.drawn).toEqual([['drops', 3, 1], ['many', Infinity, 1], ['far', Infinity, 1]]);
    expect([home.visible, drops.geometry.drawRange, many.count, far.frustumCulled]).toEqual([false, { start: 0, count: 0 }, 0, true]);
  });
});

describe('the wait for files', () => {
  const never = () => new Promise<void>(() => undefined);
  /** A page whose every picture takes 100 ms; `after` happens in one of them. */
  const page = (after: Record<number, () => void> = {}) => {
    let pictures = 0, wanted = true;
    vi.spyOn(performance, 'now').mockImplementation(() => pictures * 100);
    return { next: async () => { pictures += 1; after[pictures]?.(); }, wanted: () => wanted, leave: () => { wanted = false; }, get pictures() { return pictures; } };
  };
  afterEach(() => { vi.restoreAllMocks(); });

  it('ends as soon as all are in, and at once when none is on its way', async () => {
    const none = page();
    await waitFor([Promise.resolve(), Promise.resolve()], 1000, none);
    expect(none.pictures).toBe(0);
    let come = () => { /* set below */ };
    const file = new Promise<void>((done) => { come = done; }), some = page({ 3: () => come() });
    await waitFor([file, Promise.resolve()], 1000, some);
    expect(some.pictures).toBeLessThan(6);
  });

  it('waits its time once for a file that never comes, and not again at the next scene, but does for another one', async () => {
    const lost = never(), first = page();
    await waitFor([lost], 1000, first);
    expect(first.pictures).toBe(10);
    const second = page();
    await waitFor([lost], 1000, second);
    expect(second.pictures).toBe(0);
    const third = page();
    await waitFor([lost, never()], 1000, third);
    expect(third.pictures).toBe(10);
  });

  it('ends when another scene is asked for, which then waits for the same file itself', async () => {
    const file = never(), first = page({ 2: () => first.leave() });
    await waitFor([file], 1000, first);
    expect(first.pictures).toBe(2);
    const second = page();
    await waitFor([file], 1000, second);
    expect(second.pictures).toBe(10);
  });

  it('counts a file that is not there as come', async () => {
    let here = false;
    DefaultLoadingManager.itemStart('sky');
    DefaultLoadingManager.itemStart('surfer');
    const coming = filesComing();
    void coming.then(() => { here = true; });
    DefaultLoadingManager.itemEnd('sky');
    await Promise.resolve();
    expect([here, filesComing() === coming]).toEqual([false, true]);
    DefaultLoadingManager.itemError('surfer');
    DefaultLoadingManager.itemEnd('surfer');
    await coming;
    expect(here).toBe(true);
  });
});
