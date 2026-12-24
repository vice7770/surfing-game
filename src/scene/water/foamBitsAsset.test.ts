import { existsSync, readFileSync } from 'node:fs';
import { DataTexture, ShaderLib, Texture, type MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { BIT_ON_HEAD, FOAM_BITS_SAMPLERS, FoamBitsMesh } from '../FoamBitsMesh';
import { FoamHeadMesh } from '../FoamHeadMesh';
import { headSmooth, slabPlace } from './foamBitStrips';
import { readFoamBits, type FoamBitsInfo } from './foamBitsAsset';
import { FOAM_SHAPE, foamBitsSwitch } from './foamEngine';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_SECTIONS, FOAM_STAGE } from '../../wave/foamEngine/foamSections';
import { readFoamHead, type FoamHeadInfo } from './foamHeadAsset';

const file = (name: string) => `public/assets/foam-engine/${name}`;
const whole = (name: string) => { const b = readFileSync(file(name)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
const half = (h: number) => (h & 0x8000 ? -1 : 1) * ((h & 0x7c00) === 0 ? (h & 0x3ff) / 2 ** 24 : (1 + (h & 0x3ff) / 1024) * 2 ** (((h >> 10) & 31) - 15));

/** Every shape the engine may play that has particles. */
const shapes = [FOAM_SHAPE, 'medium', 'heavy', 'weak'].filter((name, n) => n === 0 || existsSync(file(`${name}-bits.json`)));

describe('the particles of a simulated roller', () => {
  it.each(shapes)('%s: play on their body\'s clock and place, a slot at a time, and never jump', (name) => {
    const body = JSON.parse(readFileSync(file(`${name}.json`), 'utf8')) as FoamHeadInfo;
    const info = JSON.parse(readFileSync(file(`${name}-bits.json`), 'utf8')) as FoamBitsInfo;
    for (const key of ['frames', 'rate', 'wide', 'reach', 'rise', 'pace', 'runPerFrame'] as const) expect(info[key]).toBe(body[key]);
    const data = whole(`${name}-bits.bin`);
    const asset = readFoamBits(info, data, new Texture());
    expect(asset.bytes.file).toBeLessThan(2 * 2 ** 20);
    expect(() => readFoamBits({ ...info, slots: info.slots + 1 }, data, new Texture())).toThrow();
    const v = Array.from(new Uint16Array(data), half);
    const { frames, bins, slots, wide } = info;
    let busy = 0;
    let swaps = 0;
    let wrong = 0;
    let born = 0;
    let astray = 0;
    const near = (off: number) => off - wide * Math.round(off / wide);
    const shares = [0, 0];
    for (let row = 0; row < bins * slots; row += 1) for (let t = 0; t < frames; t += 1) {
      const at = (f: number) => 4 * (row * frames + ((f + frames) % frames));
      const o = at(t);
      const next = at(t + 1);
      if (!(v[o] >= 0 && v[o] <= wide && v[o + 3] >= 0 && v[o + 3] < 3)) wrong += 1;
      const size = v[o + 3] % 1;
      const then = v[next + 3] % 1;
      if (size > 0) { busy += 1; shares[row % slots < slots / 2 ? 0 : 1] += 1; }
      // Two neighbours that both show are the same particle: same kind, a step no longer than a thrown drop's.
      if (size > 0 && then > 0) {
        const metres = Math.hypot(near(v[next] - v[o]), (v[next + 1] - v[o + 1]) * info.reach, (v[next + 2] - v[o + 2]) * info.rise);
        if (Math.floor(v[o + 3]) !== Math.floor(v[next + 3]) || metres > 1) swaps += 1;
      }
      // It is seen first in the strip it is kept in.
      if (size === 0 && then > 0) {
        born += 1;
        if (Math.abs(near(v[next] - ((Math.floor(row / slots) + 0.5) * wide) / bins)) > 0.5 * wide / bins + 0.01) astray += 1;
      }
    }
    expect(wrong).toBe(0);
    expect(swaps).toBeLessThan(1e-4 * busy);
    expect(astray).toBe(0);
    expect(born).toBeGreaterThan(bins * slots);
    expect(busy / (bins * slots * frames)).toBeGreaterThan(0.7);
    // Half the rows are a fair half.
    expect(Math.abs(shares[0] / shares[1] - 1)).toBeLessThan(0.05);
  });

  it('stand on the head by the head\'s own lines', () => {
    const info = { name: 't', source: '', columns: 72, around: 4, frames: 2, rate: 30, wide: 6, reach: 3, rise: 1, pace: 6, runPerFrame: 0.2 };
    const compiled = (material: MeshStandardMaterial) => {
      const shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      return shader;
    };
    const head = compiled(new FoamHeadMesh(readFoamHead(info, new ArrayBuffer(72 * 4 * 2 * 12)), {}).mesh.material).vertexShader;
    const bits = compiled(new FoamBitsMesh(readFoamBits({ ...info, bins: 12, slots: 8, power: 1, air: [0, 0, 0], leave: [0, 0, 0] }, new ArrayBuffer(96 * 2 * 8), new Texture()), 72, {}).mesh.material);
    // Both texts run here as they stand: the head's own lines, and the one function that places the particles.
    const run = (text: string, ...names: string[]) => new Function('fhSmooth', 'mix', 'smoothstep', 'exp', 'min', 'max', 'vec2', ...names, text
      .replace(/\/\/.*$/gm, '').replace(/\bfloat (\w+) =/g, 'let $1 =')) as (...a: unknown[]) => { x: number; y: number };
    const glsl = [
      (p: { x: number; y: number }) => headSmooth(p.x, p.y), (l: number, r: number, t: number) => l + t * (r - l),
      (l: number, r: number, v: number) => { const t = Math.min(1, Math.max(0, (v - l) / (r - l))); return t * t * (3 - 2 * t); }, Math.exp, Math.min, Math.max, (x: number, y: number) => ({ x, y }),
    ];
    const from = head.indexOf('float fhTall =');
    const end = head.indexOf('vec3 fhFlat', from);
    expect(from).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(from);
    const theirs = run(`${head.slice(from, end)}\nreturn vec2( fhZ, fhUp );`, 'fhX', 'fhHere', 'fhThen', 'fhAt');
    const body = BIT_ON_HEAD.slice(BIT_ON_HEAD.indexOf('{') + 1, BIT_ON_HEAD.lastIndexOf('}'));
    const ours = run(body, 'x', 'crest', 'ahead', 'up');
    for (const [x, z, foot, height] of [[-151.3, -80.2, 4.1, 1.2], [-139.8, -66, 3.2, 0.5], [12.7, -91.4, 5, 0.08], [0.4, -70, 2, 0]]) {
      const crest = { x: z, y: foot, z: height };
      for (let ahead = -0.28; ahead < 1.14; ahead += 0.07) for (let up = -0.9; up < 1.1; up += 0.1) {
        const skin = theirs(...glsl, x, crest, z, { y: ahead, z: up });
        const bit = ours(...glsl, x, crest, ahead, up);
        expect(bit.x).toBeCloseTo(skin.x, 9);
        expect(bit.y).toBeCloseTo(skin.y, 9);
      }
      // Off the body it goes on as fast as it flies.
      const at = (ahead: number, up: number) => ours(...glsl, x, crest, ahead, up);
      if (height > 0.4) {
        expect(at(0.5, 2).y - at(0.5, 1.5).y).toBeCloseTo(0.5 * (at(0.5, 0.6).y - at(0.5, 0.5).y) * 10, 6);
        expect(at(1.6, 0).x - at(1.3, 0).x).toBeGreaterThan(0.15 * foot);
      }
    }
    // The curves along the beach that both are stretched by, worked out once more plainly.
    expect(head).toContain('vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z );');
    const wrap = (v: number) => v - Math.floor(v);
    for (const [i, j] of [[3, 3], [-29, 3], [17, 11], [-41, 17], [-8, 41]]) {
      const [a, b, c] = [wrap(i * 0.1031), wrap(j * 0.103), wrap(i * 0.0973)];
      const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
      expect(Math.abs(headSmooth(i, j) - wrap((a + d + b + d) * (c + d)))).toBeLessThan(2e-3);
    }
    // The slab's column c was baked half a column past c, and the head shows it where its own count is c.
    expect(head).toContain('float fhU = mod( ( fhX + 1.7 * fhWarp.x + fhShift ) * fhColumns / fhSize.w, fhColumns );');
    expect(head).toContain('float fhShift = 0.23 * ( waterTime - fhHere.x / 6.35 );');
    expect(slabPlace(-151.3, -80.2, 33, info)).toBeCloseTo(-151.3 + 1.7 * headSmooth(-151.3 / 5.3, 3.5) + 0.23 * (33 + 80.2 / 6.35) + 3 / 72, 9);
    // Its own four textures and three's (sky, shadow, one table) stay far under the sixteen a program may have.
    const named = [...`${bits.vertexShader}\n${bits.fragmentShader}`.matchAll(/^uniform (?:highp |lowp )?sampler\w* (\w+);/gm)].map((m) => m[1]);
    expect([...new Set(named)].sort()).toEqual([...FOAM_BITS_SAMPLERS].sort());
  });

  it('are drawn in one draw, no more slots than show, and not at all without foam', () => {
    const info = { name: 't', source: '', frames: 2, rate: 30, wide: 6, bins: 12, slots: 160, reach: 3, rise: 1, pace: 6, runPerFrame: 0.2, power: 6000, air: [0, 0, 0], leave: [0, 0, 0] } satisfies FoamBitsInfo;
    const mesh = new FoamBitsMesh(readFoamBits(info, new ArrayBuffer(1920 * 2 * 8), new DataTexture()), 72, { waterTime: { value: 3 } });
    const crest = (kiloWatts: number) => {
      const rows = new Float32Array(40 * FOAM_SECTION_STRIDE);
      for (let n = 0; n < 40; n += 1) for (const [key, value] of Object.entries({ x: n - 19.5, z: -80, stage: FOAM_STAGE.rolling, body: 6000, fast: kiloWatts * 1000 * FOAM_SECTIONS.fast, since: 2, foot: 4.4, height: 1.3, speed: 6 })) rows[n * FOAM_SECTION_STRIDE + F[key as keyof typeof F]] = value;
      return { foamSections: rows, foamSectionCount: 40 };
    };
    mesh.update(crest(3), 1, { x: 0, z: -70 });
    const { strips, slots, shows } = { ...mesh.drawn };
    expect(strips).toBeGreaterThan(70);
    // Half the baked roller's power: about half its slots, and few drawn that do not show.
    expect(shows / strips / 160).toBeGreaterThan(0.44);
    expect(shows / strips / 160).toBeLessThanOrEqual(0.5);
    expect(slots).toBeLessThan(1.15 * shows);
    expect(mesh.mesh.visible).toBe(true);
    expect(mesh.mesh.geometry.instanceCount * 8).toBeLessThan(slots + 8 * strips);
    mesh.update(crest(1.5), 1, { x: 0, z: -70 });
    expect(mesh.drawn.shows).toBeCloseTo(shows / 2, 3);
    // From far away none, and none without foam.
    mesh.update(crest(3), 1, { x: 0, z: 0 });
    expect(mesh.mesh.geometry.instanceCount).toBe(0);
    mesh.update(crest(3), 1, { x: 0, z: -70 });
    mesh.update({}, 1, { x: 0, z: -70 });
    expect(mesh.mesh.visible).toBe(false);
    expect(mesh.mesh.geometry.instanceCount).toBe(0);
  });

  it('come only with the engine, and only when asked for', () => {
    expect(foamBitsSwitch('?foamEngine=on')).toBeUndefined();
    expect(foamBitsSwitch('?foamBits=blender')).toBeUndefined();
    expect(foamBitsSwitch('?foamEngine=on&foamBits=blender')).toBe('blender');
    expect(foamBitsSwitch('?foamEngine=on&foamBits=only')).toBe('only');
    expect(foamBitsSwitch('?foamEngine=on&foamBits=yes')).toBeUndefined();
  });
});
