import { DataTexture, FloatType, PerspectiveCamera, RGBAFormat, Vector2, Vector3, Vector4 } from 'three';
import { describe, expect, it } from 'vitest';
import { FoamPile } from './foamFill';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FoamState } from './foamState';
import { FoamStand } from './foamStand';
import { PIECES_LOOK } from './FoamPieces';
import { SHELLS } from './foamNear';
import { foamCard } from './glslTestSupport';

const picture = (data: Float32Array, width: number, height: number) => { const made = new DataTexture(data, width, height, RGBAFormat, FloatType); made.needsUpdate = true; return made; };
/** A sea that rises by 1 cm a metre along x. */
const sea = () => {
  const data = new Float32Array(4 * 64 * 64);
  for (let n = 0; n < 64 * 64; n += 1) data[4 * n] = 0.01 * (n % 64);
  return { waterSurface: { value: picture(data, 64, 64) }, waterFlow: { value: null }, waterGrid: { value: new Vector4(-32, -32, 1, 0) }, waterGridSize: { value: new Vector2(64, 64) } };
};
/** A ring with a piece in some places: none in whole rows, all of others, one alone at the very end. */
const ring = () => {
  const place = new Float32Array(4 * FOAM_LIVE_PLACES), move = new Float32Array(place.length), alive: number[] = [];
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let n = 0; n < FOAM_LIVE_PLACES; n += 1) {
    const row = Math.floor(n / FOAM_LIVE_WIDTH), lives = n === FOAM_LIVE_PLACES - 1 || (row < 40 && row % 7 !== 3 && (row % 7 === 5 || chance() < (row < 20 ? 0.6 : 0.03)));
    place.set([40 * chance() - 20, 0.5 + chance(), 40 * chance() - 20, lives ? 0.5 : -1], 4 * n);
    move.set([1, 0, 2, Math.floor(5 * chance()) + 0.1 + 0.2 * chance()], 4 * n);
    if (lives) alive.push(n);
  }
  return { place, move, alive };
};

describe('the list of the pieces a picture draws', () => {
  const { place, move, alive } = ring(), card = foamCard(), water = sea(), front = { foamFront: { value: null }, foamFrontRows: { value: 0 } };
  const stand = new FoamStand(water, new FoamPile(new FoamState(), water, front).uniforms, PIECES_LOOK);
  const [placed, moves] = [place, move].map((data) => picture(data, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT));
  /** One that sees the whole sea. */
  const afar = new PerspectiveCamera(60, 1, 0.1, 4000);
  afar.position.set(0, 1, 80);
  const listed = (eye = afar) => {
    stand.draw(card.renderer, placed, moves, FOAM_LIVE_PLACES, eye);
    const [foam, runs] = stand.targets.stand.textures.map((texture) => card.read(texture)), slots: number[] = [];
    while (runs[4 * slots.length + 3] > 0) slots.push(runs[4 * slots.length + 3] - 1);
    // Nothing after the last.
    for (let n = slots.length; n < FOAM_LIVE_PLACES; n += 1) if (runs[4 * n + 3] !== 0) throw new Error(`something at ${n}`);
    return { slots, foam };
  };

  it('has every piece that is drawn once, in the ring\'s order, with the water\'s height where it is', () => {
    const { slots, foam } = listed();
    // Mist isn't drawn.
    expect(slots).toEqual(alive.filter((slot) => Math.floor(move[4 * slot + 3]) !== 4));
    let off = 0;
    slots.forEach((slot, n) => { off = Math.max(off, Math.abs(foam[4 * n + 3] - 0.01 * (place[4 * slot] + 32))); });
    expect(off).toBeLessThan(1e-5);
  });

  it('leaves out what one eye does not see, and nothing that it does', () => {
    const eye = new PerspectiveCamera(50, 16 / 9, 0.1, 4000);
    eye.position.set(3, 2, 14);
    eye.lookAt(new Vector3(-4, 0.5, -6));
    const { slots } = listed(eye), has = new Set(slots);
    expect(slots.length).toBeGreaterThan(0.1 * alive.length);
    expect(slots.length).toBeLessThan(0.7 * alive.length);
    expect(slots).toEqual(alive.filter((slot) => has.has(slot)));
    let missed = 0;
    for (const slot of alive) {
      const at = new Vector3().fromArray(place, 4 * slot).applyMatrix4(eye.matrixWorldInverse), away = -at.z, kind = Math.floor(move[4 * slot + 3]);
      const { x, y } = at.applyMatrix4(eye.projectionMatrix);
      if (away > PIECES_LOOK.near[0] + 0.01 && kind !== 4 && Math.abs(x) < 1 && Math.abs(y) < 1 && !has.has(slot)) missed += 1;
    }
    expect(missed).toBe(0);
  });

  it('is empty without any piece', () => {
    place.fill(-1);
    placed.needsUpdate = true;
    expect(listed().slots).toEqual([]);
  });
});

describe('the same list, the nearest first (`?foamNear=on`)', () => {
  const { place, move } = ring(), card = foamCard(), water = sea(), front = { foamFront: { value: null }, foamFrontRows: { value: 0 } }, pile = new FoamPile(new FoamState(), water, front).uniforms;
  const [today, near] = [new FoamStand(water, pile, PIECES_LOOK), new FoamStand(water, pile, PIECES_LOOK, true)];
  const [placed, moves] = [place, move].map((data) => picture(data, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT));
  const eye = new PerspectiveCamera(60, 16 / 9, 0.1, 4000);
  eye.position.set(3, 2, 14);
  eye.lookAt(new Vector3(-4, 0.5, -6));
  /** Each piece of the list: its place in the ring, and all that the list says of it. */
  const listed = (stand: FoamStand) => {
    stand.draw(card.renderer, placed, moves, FOAM_LIVE_PLACES, eye);
    const [foam, runs] = stand.targets.stand.textures.map((texture) => card.read(texture)), rows: { slot: number; told: number[] }[] = [];
    while (runs[4 * rows.length + 3] > 0) { const o = 4 * rows.length; rows.push({ slot: runs[o + 3] - 1, told: [...foam.slice(o, o + 4), ...runs.slice(o, o + 3)] }); }
    for (let n = rows.length; n < FOAM_LIVE_PLACES; n += 1) if (runs[4 * n + 3] !== 0) throw new Error(`something at ${n}`);
    return rows;
  };

  it('has the same pieces, each once and with the same told of it', () => {
    const was = listed(today), now = listed(near);
    expect(was.length).toBeGreaterThan(1000);
    expect([...now].sort((a, b) => a.slot - b.slot)).toEqual(was);
  });

  it('goes from the nearest shell to the farthest, in the ring\'s order in each', () => {
    const slots = listed(near).map(({ slot }) => slot), away = slots.map((slot) => Math.log(-new Vector3().fromArray(place, 4 * slot).applyMatrix4(eye.matrixWorldInverse).z));
    // Where the ring's order goes back, the next shell has begun.
    const shells: number[][] = [];
    slots.forEach((slot, n) => { if (n === 0 || slot < slots[n - 1]) shells.push([]); shells[shells.length - 1].push(away[n]); });
    expect(shells.length).toBeGreaterThan(40);
    expect(shells.length).toBeLessThanOrEqual(SHELLS);
    const [nearest, farthest] = [Math.min, Math.max].map((of) => shells.map((logs) => of(...logs)));
    for (let k = 1; k < shells.length; k += 1) expect(nearest[k], `shell ${k}`).toBeGreaterThan(farthest[k - 1] - 1e-5);
    // The first and the last hold what lies outside; between them no piece comes after one that is farther by more than a thin shell.
    let far = -Infinity, back = 0;
    for (const log of shells.slice(1, -1).flat()) { far = Math.max(far, log); back = Math.max(back, far - log); }
    expect(back).toBeGreaterThan(0);
    expect(back).toBeLessThan(0.08);
  });

  it('is empty without any piece', () => {
    place.fill(-1);
    placed.needsUpdate = true;
    expect(listed(near)).toEqual([]);
  });
});
