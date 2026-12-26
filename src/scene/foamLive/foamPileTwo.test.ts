import { afterEach, describe, expect, it, vi } from 'vitest';
import { Vector2, Vector4, type WebGLRenderer } from 'three';
import { foamPileSwitch } from '../water/foamEngine';
import { steepLook } from '../water/steepGlsl';
import { FoamMotion } from './foamMotion';
import { FOAM_STEP } from './foamState';

afterEach(() => vi.restoreAllMocks());

const sea = () => ({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } });
const NOTHING = new Float32Array(0);

/** A motion whose passes only say that they ran, and what the readers of the pile then have before them. */
function noted(two: boolean, foam = { is: true }) {
  const motion = new FoamMotion(sea(), { foamFront: { value: null }, foamFrontRows: { value: 0 } }, two);
  const said: string[] = [], reads: { corner: number; older: number; over: number }[] = [];
  const renderer = {} as WebGLRenderer;
  for (const key of ['getRenderTarget', 'setRenderTarget', 'getClearAlpha', 'getClearColor', 'setClearColor', 'clear', 'render']) (renderer as unknown as Record<string, unknown>)[key] = () => null;
  Object.assign(renderer, { getContext: () => ({ clearBufferfv: () => undefined }) });
  vi.spyOn(motion.state, 'bear').mockImplementation(() => undefined);
  vi.spyOn(motion.state, 'clear').mockImplementation(() => undefined);
  vi.spyOn(motion.pile, 'takeWater').mockImplementation(() => undefined);
  vi.spyOn(motion.rows, 'take').mockImplementation(() => undefined);
  Object.defineProperty(motion.rows, 'filled', { get: () => (foam.is ? 96 : 32), set: () => undefined });
  const { passes } = motion.parts;
  for (const [name, pass] of Object.entries(passes)) {
    vi.spyOn(pass, 'draw').mockImplementation(() => {
      said.push(name);
      if (name === 'motion') reads.push({ corner: (motion.pile.uniforms.foamPileFrom.value)[0].x, older: motion.pile.older.value, over: motion.pile.overAhead.value });
    });
  }
  let time = 0;
  const step = (x = 0) => { said.length = 0; time += FOAM_STEP; motion.step(renderer, time, NOTHING, 0, { x, y: 3, z: 0 }); return said.join(' '); };
  return { motion, step, reads, renderer, passes };
}

const TODAY = 'face map count pile smooth push motion';
/** The same work as today's, so that the measuring page compares with today's price. */
const WHOLE = 'face map count pile push smooth motion';
/** The eye stands: the count's map is the readers' own, drawn once. */
const COUNT = 'face map smooth count motion';
const SMOOTH = 'pile push face map smooth motion';
const sorted = (passes: string) => passes.split(' ').sort().join(' ');

describe('the pile over two steps, `?foamPile=two`', () => {
  it('is off unless the address says two', () => {
    for (const search of ['', '?foamPile', '?foamPile=on', '?foamPile=off', '?foampile=two']) expect(foamPileSwitch(search), search).toBe(false);
    expect(foamPileSwitch('?foamPile=two')).toBe(true);
  });

  it('leaves today\'s passes, their order and their programs alone without the switch', () => {
    const { motion, step, passes } = noted(false);
    for (let n = 0; n < 5; n += 1) expect(step(n)).toBe(TODAY);
    for (const [name, pass] of Object.entries(passes)) {
      expect(pass.material.vertexShader + pass.material.fragmentShader, name).not.toMatch(/foamPileOlder|foamCountAhead|foamOverAhead/);
      expect(Object.keys(pass.uniforms), name).not.toContain('foamPileOlder');
    }
    expect(motion.pile.canTwo).toBe(false);
  });

  it('starts with everything at once, then counts in one step and smooths in the next, with the fronts new in each', () => {
    const { step } = noted(true);
    expect([0, 1, 2, 3, 4].map(() => sorted(step()))).toEqual([WHOLE, COUNT, SMOOTH, COUNT, SMOOTH].map(sorted));
  });

  it('never counts twice in a row nor smooths what is not counted, however the steps fall into pictures', () => {
    // Steps a picture: one, two, none (left out), three, …: the pile only sees the steps.
    const { step } = noted(true);
    const did: string[] = [];
    for (const steps of [1, 2, 0, 1, 3, 0, 0, 2, 1]) for (let n = 0; n < steps; n += 1) did.push(/count.*pile/.test(step()) ? 'whole' : 'half');
    expect(did).toEqual(['whole', ...Array.from({ length: 9 }, () => 'half')]);
    const again = noted(true);
    const kinds = Array.from({ length: 11 }, () => { const said = again.step(); return [said.includes('count'), said.includes('pile')]; });
    kinds.slice(1).forEach(([counts, piles], n) => expect([counts, piles]).toEqual([n % 2 === 0, n % 2 === 1]));
  });

  it('works out everything at once after another sea, a jump of the eye and a while without foam, and empties the pictures once when the foam ends', () => {
    const foam = { is: true }, { motion, step, renderer } = noted(true, foam);
    step(); step();
    motion.clear(renderer);
    expect(sorted(step())).toBe(sorted(WHOLE));
    step();
    expect(sorted(step(30))).toBe(sorted(WHOLE));
    // A ride's own pace is no jump.
    for (let n = 1; n <= 20; n += 1) expect(sorted(step(30 + 0.3 * n))).not.toBe(sorted(WHOLE));
    foam.is = false;
    const last = step(36);
    expect(last === '' || (last.includes('count') && last.includes('pile'))).toBe(true);
    expect(step(36)).not.toContain('count');
    foam.is = true;
    expect(sorted(step(36))).toBe(sorted(WHOLE));
  });

  it('lets no reader see the cells of a count that is not summed yet', () => {
    const { step, reads } = noted(true);
    for (let n = 0; n < 40; n += 1) step(0.35 * n);
    // The corner moves only with a new sum: never in a step that counts.
    for (let n = 1; n < reads.length; n += 1) if (n % 2 === 1) expect(reads[n].corner).toBe(reads[n - 1].corner);
    expect(new Set(reads.map((read) => read.corner)).size).toBeGreaterThan(5);
  });

  it('is read half a step before and half a step after the moment it was counted for', () => {
    const { step, reads } = noted(true);
    for (let n = 0; n < 6; n += 1) step();
    reads.forEach(({ older }, n) => expect(older).toBeCloseTo((n % 2 === 0 ? -0.5 : 0.5) * FOAM_STEP, 9));
  });

  it('counts a piece for one moment, along the water and in height: what a step leaves is what the next count asks for', () => {
    const { step, reads, passes } = noted(true);
    const ahead = passes.count.uniforms.foamCountAhead;
    for (let n = 0; n < 9; n += 1) {
      const left = reads.at(-1)?.over;
      if (step().includes('count') && left !== undefined) expect(ahead.value).toBeCloseTo(left, 9);
    }
    // The height over the water after `seconds` more, by the program's own line.
    const said = /nextOver = (nextPlace\.y.*foamOverAhead.*);/.exec(passes.motion.material.fragmentShader)![1];
    const over = new Function('nextPlace', 'floats', 'step_', 'water', 'dot', 'slope', 'v', 'foamOverAhead', `return ${said};`) as (...of: unknown[]) => number;
    const at = (vy: number, seconds: number) => over({ y: 1.2 }, 1, 0, { y: 2 }, () => 0.5, 0, { y: vy }, seconds);
    expect(at(2.5, 0.025)).toBeCloseTo(0.2, 9);
    expect(at(-1.5, 0.025)).toBeCloseTo(0.1, 9);
    expect(at(-1.5, 0)).toBeCloseTo(0.2, 9);
  });

  it('moves the sum by as much as the foam ran, and loses none of it', () => {
    const { passes } = noted(true);
    const text = passes.smooth.material.fragmentShader;
    const said = /float w = (.*);/.exec(text)![1];
    const w = new Function('i', 'lean', 'j', `const abs = Math.abs, float = Number; return ${said};`) as (i: number, lean: { x: number; y: number }, j: number) => number;
    for (const [dx, dz] of [[0, 0], [0.27, -0.1], [-0.45, 0.45]]) {
      let sum = 0, x = 0, z = 0;
      for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) {
        const share = w(i, { x: i * dx, y: j * dz }, j);
        expect(share).toBeGreaterThan(0);
        sum += share; x += share * i; z += share * j;
      }
      expect(sum).toBeCloseTo(1, 9);
      expect([x, z].map((v) => Number(v.toFixed(9)) + 0)).toEqual([-dx + 0, -dz + 0]);
    }
  });

  it('works as today in every step while the measuring page has it off', () => {
    const { motion, step, reads } = noted(true);
    step(); step();
    motion.pile.two = false;
    for (let n = 0; n < 3; n += 1) expect(sorted(step())).toBe(sorted(WHOLE));
    expect(reads.slice(2).every(({ older, over }) => older === 0 && over === 0)).toBe(true);
  });

  it('goes with the Canyon\'s steep wall: the pieces ask for the drawn water, and count ahead on it', () => {
    const was = steepLook.on;
    steepLook.on = true;
    try {
      const steep = { steepHead: { value: new Float32Array(4) }, steepLane: { value: new Float32Array(4) }, steepShown: { value: 1 }, steepTop: { value: new Vector2() } };
      const of = (two: boolean) => new FoamMotion({ ...sea(), ...steep }, { foamFront: { value: null }, foamFrontRows: { value: 0 } }, two).parts.passes;
      const [today, two] = [of(false), of(true)];
      for (const name of ['motion', 'count'] as const) {
        const text = (passes: typeof two) => passes[name].material.vertexShader + passes[name].material.fragmentShader;
        expect(text(two), name).toContain('foamSeaAt');
        expect(text(two), name).toMatch(/foamOverAhead|foamCountAhead/);
        expect(text(today), name).toContain('foamSeaAt');
        expect(text(today), name).not.toMatch(/foamPileOlder|foamCountAhead|foamOverAhead/);
      }
    } finally { steepLook.on = was; }
  });
});
