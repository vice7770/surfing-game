import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { FOAM_CELL, FOAM_FLOW_PERIOD, foamCover, foamPatternPars } from '../foamPattern';
import { freshFoamCover, waterFoamFreshPars } from './foamFreshness';
import { foamSlide, setFoamSlide, withFoamSlide } from './foamSlide';

/** The moment the second phase, the one that slides, is drawn alone: the first has just started again. */
const SECOND_ALONE = FOAM_FLOW_PERIOD * 40;
/** A film's place and current (3.9 s after a fall in white water): it turns round within a few metres, 0.36 m/s a metre. */
const TURN = { x: 113.1, z: -167, gradient: 0.36, across: 0.02 };

type Cover = (x: number, z: number, flowX: number, flowZ: number, mixed: boolean) => number;
const FOAM = 0.45;
const COVERS: Record<string, Cover> = {
  fresh: (x, z, u, w, mixed) => freshFoamCover(x, z, u, w, FOAM, 0.4, SECOND_ALONE, 0, true, true, mixed),
  'before the freshness': (x, z, u, w, mixed) => foamCover(x, z, u, w, FOAM, SECOND_ALONE, 0, mixed),
};

/** How much the foam goes from white to water and back over a metre, across the line where the current turns. */
function linesAMetre(cover: Cover, mixed: boolean): number {
  let change = 0;
  let metres = 0;
  for (let x = TURN.x; x < TURN.x + 30; x += 0.9) {
    let last: number | undefined;
    for (let away = -0.45; away <= 0.45; away += 0.002) {
      const now = cover(x, TURN.z + away, TURN.across, TURN.gradient * away, mixed);
      if (last !== undefined) change += Math.abs(now - last);
      last = now;
    }
    metres += 0.9;
  }
  return change / metres;
}

/** The same foam where no current runs: the pattern's own holes. */
function ownAMetre(cover: Cover): number {
  let change = 0;
  let metres = 0;
  for (let x = TURN.x; x < TURN.x + 30; x += 0.9) {
    let last = cover(x, TURN.z - 0.45, 0, 0, false);
    for (let away = -0.448; away <= 0.45; away += 0.002) {
      const now = cover(x, TURN.z + away, 0, 0, false);
      change += Math.abs(now - last);
      last = now;
    }
    metres += 0.9;
  }
  return change / metres;
}

function programOf(material: Material): string {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return `${shader.vertexShader}\n${shader.fragmentShader}`;
}

describe('the foam where the current turns round (`?foamSlide=mixed`)', () => {
  afterEach(() => setFoamSlide(false));

  it.each(Object.keys(COVERS))('draws no fine lines there: %s', (name) => {
    const own = ownAMetre(COVERS[name]);
    // Today: the second copy slides 12.8 m within half a metre of water, many times the pattern's own holes.
    expect(linesAMetre(COVERS[name], false)).toBeGreaterThan(4 * own);
    expect(linesAMetre(COVERS[name], true)).toBeLessThan(2 * own);
  });

  it('is the same foam to the bit on still water and wherever the current runs', () => {
    const full = (0.5 * FOAM_CELL) / FOAM_FLOW_PERIOD;
    for (const cover of Object.values(COVERS)) {
      for (let x = 0; x < 40; x += 0.37) {
        for (const speed of [0, full * 1.0001, 0.4, 1.7, 6]) expect(cover(x, 3.1 * x, 0.6 * speed, 0.8 * speed, true)).toBe(cover(x, 3.1 * x, 0.6 * speed, 0.8 * speed, false));
      }
    }
  });

  it('goes over from one copy to the other without a step', () => {
    for (const cover of Object.values(COVERS)) {
      for (let x = 0; x < 20; x += 0.37) {
        let last = cover(x, 5, 0, 0, true);
        for (let speed = 0; speed < 0.2; speed += 0.0005) {
          const now = cover(x, 5, speed, 0, true);
          expect(Math.abs(now - last)).toBeLessThan(0.05);
          last = now;
        }
      }
    }
  });

  it('changes the Rich water alone, by its key, and only when on', () => {
    expect(foamSlide.mixed).toBe(false);
    const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
    const source: SurfaceSource = { grid, time: 0, bedRevision: 0, cubic: true, write: () => {}, writeBed: () => {}, writeAeration: () => {}, writeFlow: () => {} };
    const water = new WaterSurface(source);
    const read = (look: 'classic' | 'rich', mixed: boolean) => {
      setFoamSlide(mixed);
      water.setLook(look);
      return { text: programOf(water.mesh.material), key: water.mesh.material.customProgramCacheKey() };
    };
    const off = read('rich', false);
    const on = read('rich', true);
    expect(read('classic', true)).toEqual(read('classic', false));
    expect(on.key).toBe(`${off.key}-foam-slide`);
    expect(read('rich', false)).toEqual(off);
    // Off: today's lines, each once. On: both changed, nothing else.
    for (const phase of ['foamPhaseCover( foam, ', 'waterFreshPhase( lace, edge, ']) {
      const line = `float coverB = ${phase}p - flow * b * FOAM_FLOW_PERIOD + vec2( 17.3, 5.9 ) * FOAM_CELL * offset );`;
      expect(off.text.split(line)).toHaveLength(2);
      expect(on.text).not.toContain(line);
      expect(on.text).toContain('if ( offset > 0.0 && offset < 1.0 )');
    }
    setFoamSlide(true);
    expect(withFoamSlide(off.text)).toBe(on.text);
    water.dispose();
  });

  it('asks for the lines it changes', () => {
    setFoamSlide(true);
    expect(() => withFoamSlide(foamPatternPars + waterFoamFreshPars())).not.toThrow();
    expect(() => withFoamSlide('void main() {}')).toThrow(/foamSlide/);
  });
});
