import { readFileSync } from 'node:fs';
import { ShaderLib } from 'three';
import { describe, expect, it } from 'vitest';
import { FOAM_HEAD, FOAM_TONE, HEAD_PIECE_STRIDE, SectionRows, headHeight, layHeadPieces, toneAt } from './headPieces';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE } from './foamSections';
import { readFoamHead, type FoamHeadInfo } from '../../scene/water/foamHeadAsset';
import { FOAM_HEAD_SAMPLERS, FoamHeadMesh } from '../../scene/FoamHeadMesh';

/** Rows as `FoamSections.write` puts them, one a column from x0, every track rolling unless said otherwise. */
function crest(columns: number, x0: number, make: (n: number) => Partial<Record<keyof typeof F, number>> | undefined): Float32Array {
  const rows: number[] = [];
  for (let n = 0; n < columns; n += 1) {
    const track = make(n);
    if (!track) continue;
    const row = new Array<number>(FOAM_SECTION_STRIDE).fill(0);
    const whole = { x: x0 + n, z: -80, stage: FOAM_STAGE.rolling, power: 3000, body: 6000, fast: 1500, since: 2, foot: 4.4, height: 1.3, variant: 7 + n, speed: 6, ...track };
    for (const [key, value] of Object.entries(whole)) row[F[key as keyof typeof F]] = value;
    rows.push(...row);
  }
  return new Float32Array(rows);
}
const lay = (rows: Float32Array) => {
  const out = new Float32Array(200 * HEAD_PIECE_STRIDE);
  const n = layHeadPieces(new SectionRows(rows, rows.length / FOAM_SECTION_STRIDE, 1), out);
  return Array.from({ length: n }, (_, k) => out.slice(k * HEAD_PIECE_STRIDE, (k + 1) * HEAD_PIECE_STRIDE));
};

describe('foam engine heads', () => {
  it('stand taller for more energy, and not at all before the landing', () => {
    expect(headHeight(0, 0, 1.3)).toBe(0);
    expect(headHeight(4000, 0, 1.3)).toBeCloseTo(headHeight(2000, 0, 1.3) * Math.SQRT2, 9);
    expect(headHeight(1e6, 0, 1.3)).toBeCloseTo(FOAM_HEAD.most * 1.3, 9);
    // The lip still falling: what it holds shows nowhere.
    expect(lay(crest(20, -150.5, () => ({ stage: FOAM_STAGE.formation, body: 0, fast: 0, since: -1 })))).toHaveLength(0);
    // Landed in this step: the head is there in this step.
    expect(lay(crest(20, -150.5, () => ({ stage: FOAM_STAGE.impact, body: 0, fast: 1100, since: 0 }))).length).toBeGreaterThanOrEqual(10);
    // It swells from there, and never by more than a third of its height in a step.
    const tall = (since: number) => Math.max(...lay(crest(20, -150.5, () => ({ since }))).map((p) => p[10]));
    for (let step = 1; step <= 20; step += 1) {
      expect(tall(step / 60)).toBeGreaterThanOrEqual(tall((step - 1) / 60));
      expect(tall(step / 60) - tall((step - 1) / 60)).toBeLessThan(tall(1) / 3);
    }
    expect(tall(0.25)).toBeCloseTo(tall(5), 5);
  });

  it('may stand over the wave in a landing\'s first second only', () => {
    expect(headHeight(1e6, 0, 1.3, 0)).toBeCloseTo(FOAM_HEAD.splash * 1.3, 9);
    for (let since = 0; since < 1.2; since += 0.05) expect(headHeight(1e6, 0, 1.3, since + 0.05)).toBeLessThanOrEqual(headHeight(1e6, 0, 1.3, since));
    expect(headHeight(1e6, 0, 1.3, 1)).toBeCloseTo(FOAM_HEAD.most * 1.3, 9);
    // One that has less energy is the same height as ever.
    expect(headHeight(1500, 0, 1.3, 0.3)).toBe(headHeight(1500, 0, 1.3));
  });

  it('leave the low waves near the sand to the water\'s own foam', () => {
    const tall = (height: number) => Math.max(0, ...lay(crest(20, -150.5, () => ({ height }))).map((p) => p[10]));
    expect(tall(FOAM_HEAD.shore[0])).toBe(0);
    expect(tall(0.5)).toBeLessThan(0.3);
    expect(tall(FOAM_HEAD.shore[1])).toBeCloseTo(FOAM_HEAD.shore[1], 5);
  });

  it('cover every metre of a crest once, meet on the same numbers, bend with it, and end where it ends', () => {
    for (const columns of [20, 21]) {
      const line = (n: number) => -80 + 0.4 * n + 0.6 * Math.sin(n);
      const pieces = lay(crest(columns, -150.5, (n) => ({ z: line(n), foot: 4 + 0.1 * n }))).sort((a, b) => a[20] - b[20]);
      pieces.forEach((p, k) => {
        expect(Math.abs(Math.floor(p[20]) % FOAM_HEAD.every)).toBe(0);
        if (k === 0) return;
        const last = pieces[k - 1];
        expect(p[20] - last[20]).toBe(FOAM_HEAD.width);
        // The right edge of one is the left edge of the next: crest, foot, height and burst.
        for (let q = 0; q < 4; q += 1) expect(p[4 + q]).toBe(last[12 + q]);
      });
      // The crest's own columns are all covered, and the head has come down to nothing at both ends.
      const x1 = -150.5 + columns - 1;
      expect(pieces[0][20] - 1).toBeLessThanOrEqual(-150.5);
      expect(pieces.at(-1)![20] + 1).toBeGreaterThanOrEqual(x1);
      expect(pieces[0][4 + 2]).toBe(0);
      expect(pieces.at(-1)![12 + 2]).toBe(0);
      expect(pieces[0][20] - 1).toBeGreaterThanOrEqual(-150.5 - 3);
      expect(pieces.at(-1)![20] + 1).toBeLessThanOrEqual(x1 + 3);
    }
  });

  it('lay no dense foam over a neighbour that has not landed, but for the last metre\'s taper', () => {
    const pieces = lay(crest(20, -150.5, (n) => (n < 10 ? { stage: FOAM_STAGE.formation, body: 0, fast: 0, since: -1 } : {})));
    const whole = Math.max(...pieces.map((p) => p[10]));
    for (const p of pieces) for (let c = 0; c < 5; c += 1) {
      const x = p[20] + c - 2;
      if (x <= -142.5) expect(p[4 * c + 2]).toBe(0);
      else if (x < -141) expect(p[4 * c + 2]).toBeLessThanOrEqual(0.26 * whole);
    }
  });

  it('keep two crests of one column apart', () => {
    const a = crest(12, -150.5, () => ({ z: -80 }));
    const b = crest(12, -150.5, () => ({ z: -72, variant: 99 }));
    const both: number[] = [];
    for (let n = 0; n < 12; n += 1) both.push(...a.subarray(n * FOAM_SECTION_STRIDE, (n + 1) * FOAM_SECTION_STRIDE), ...b.subarray(n * FOAM_SECTION_STRIDE, (n + 1) * FOAM_SECTION_STRIDE));
    const pieces = lay(new Float32Array(both));
    expect(pieces.length).toBe(2 * lay(a).length);
    for (const p of pieces) expect(new Set([p[0], p[4], p[8], p[12], p[16]]).size).toBe(1);
  });

  it('are the same for the same sea, however often they are laid', () => {
    const at = () => lay(crest(40, -150.5, (n) => ({ body: 3000 + 200 * n })));
    expect(at()).toEqual(at());
  });

  it('hold the water\'s own white back ahead of the crest only, and only as far as the head has grown', () => {
    expect(toneAt(-0.5, 4.4, 1)).toBe(1);
    expect(toneAt(4.4, 4.4, 0)).toBe(1);
    expect(toneAt(2.3, 4.4, 1)).toBe(1);
    for (const ahead of [FOAM_TONE.from * 4.4, 5.2, 4.4 + FOAM_TONE.clear]) expect(toneAt(ahead, 4.4, 1)).toBeCloseTo(1 - FOAM_TONE.front, 9);
    expect(toneAt(4.4 + FOAM_TONE.clear + FOAM_TONE.ahead, 4.4, 1)).toBe(1);
  });
});

describe('foam engine head asset', () => {
  const file = (name: string) => new URL(`../../../public/assets/foam-engine/${name}`, import.meta.url);
  it.each(['made-up', 'slice'])('%s: its files fit, its loop closes, and it fits the budget', (name) => {
    const info = JSON.parse(readFileSync(file(`${name}.json`), 'utf8')) as FoamHeadInfo;
    const bytes = readFileSync(file(`${name}.bin`));
    const asset = readFoamHead(info, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
    expect(info.columns * info.around).toBeLessThanOrEqual(4096);
    expect((FOAM_HEAD.width * info.columns) / info.wide % 1).toBe(0);
    // One form of the pilot: a fifteenth of the plan's 16 MiB sent and 96 MiB kept would be 1.1 and 6.4.
    expect(asset.bytes.card).toBeLessThan(6.4 * 2 ** 20);
    // From the last frame to the first the points step no further than between any two others.
    const place = asset.place.image.data as unknown as Uint16Array;
    const half = (h: number) => (h & 0x8000 ? -1 : 1) * ((h & 0x7c00) === 0 ? (h & 0x3ff) / 2 ** 24 : (1 + (h & 0x3ff) / 1024) * 2 ** (((h >> 10) & 31) - 15));
    const points = info.columns * info.around;
    const step = (a: number, b: number) => {
      let sum = 0;
      for (let p = 0; p < points; p += 1) sum += (half(place[4 * (a * points + p) + 2]) - half(place[4 * (b * points + p) + 2])) ** 2;
      return Math.sqrt(sum / points);
    };
    const steps = Array.from({ length: info.frames - 1 }, (_, t) => step(t, t + 1));
    expect(step(info.frames - 1, 0)).toBeLessThanOrEqual(1.5 * Math.max(...steps));
    // One place a column a frame where it comes up out of its wake, behind the head's middle more often than not.
    const wake = Array.from({ length: info.columns * info.frames }, (_, n) => half(place[4 * (Math.floor(n / info.columns) * points + (n % info.columns))]));
    for (const at of wake) expect(at > 0 && at < 1.2).toBe(true);
    expect(wake.filter((at) => at < 0.65).length).toBeGreaterThan(0.8 * wake.length);
    expect(() => readFoamHead({ ...info, frames: info.frames + 1 }, new ArrayBuffer(bytes.byteLength))).toThrow();
  });

  it('reads four textures of its own, and so does its coat of torn bits, far from the sixteen a program may have', () => {
    // What its two shaders are handed; three adds the sky's light (one, counted in the page: README, "Texture units").
    const mesh = new FoamHeadMesh(readFoamHead({ name: 't', source: '', columns: 8, around: 4, frames: 2, rate: 30, wide: 8, reach: 3, rise: 1, pace: 6, runPerFrame: 0.2 }, new ArrayBuffer(8 * 4 * 2 * 12)), {});
    for (const material of [mesh.mesh.material, ...mesh.coat.map((set) => set.mesh.material)]) {
      const shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      const named = [...`${shader.vertexShader}\n${shader.fragmentShader}`.matchAll(/^uniform (?:highp |lowp )?sampler\w* (\w+);/gm)].map((m) => m[1]);
      expect([...new Set(named)].sort()).toEqual([...FOAM_HEAD_SAMPLERS].sort());
    }
  });

  it('hold the grain at an even mean, a quarter of it dark specks', () => {
    const bytes = readFileSync('public/assets/foam-engine/grain.bin');
    expect(bytes.length).toBe(2 * 64 ** 3);
    let mean = 0, dark = 0;
    for (let n = 0; n < bytes.length; n += 2) { mean += bytes[n]; dark += bytes[n + 1] < 64 ? 1 : 0; }
    expect(mean / 64 ** 3 / 255).toBeCloseTo(0.5, 2);
    expect(dark / 64 ** 3).toBeGreaterThan(0.2);
    expect(dark / 64 ** 3).toBeLessThan(0.3);
  });
});
