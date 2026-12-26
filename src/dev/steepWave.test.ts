import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { emptyTouch } from '../physics/SteepPatch';
import { createWaterSample } from '../physics/SurfWater';
import { emptyLane } from '../wave/steepMap';
import { SteepWave } from './steepWave';

const load = (name: string): SteepWave => {
  const bytes = gunzipSync(readFileSync(new URL(`../../docs/research/canyon-steep-2026-12-23/waves/${name}.wave.gz`, import.meta.url)));
  return new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
};
const DEG = 180 / Math.PI;

describe.each([['big', 1.5, 77], ['medium', 1, 62]] as const)('the recorded %s wave', (name, high, steep) => {
  const wave = load(name), whole = { from: 0, length: 0 };

  it('has the whole wall beside its white for six seconds and more', () => {
    let run = 0;
    for (let t = wave.from; t < wave.to; t += 0.1) {
      wave.seek(t);
      run = wave.shareAt(wave.front) > 0.8 && wave.highAt(wave.front) > 0.8 ? run + 0.1 : 0;
      if (run > whole.length) { whole.length = run; whole.from = t - run + 0.1; }
    }
    expect(whole.length).toBeGreaterThan(6);
  });

  it('is as high and as steep as the drawn one, and its water is never faster than the wave by more than 1 m/s', () => {
    const touch = emptyTouch(), sample = createWaterSample();
    let highest = 0, steepest = 0, over = -Infinity, off = 0;
    for (let t = wave.from; t < wave.to; t += 0.25) {
      wave.seek(t);
      const x = wave.front + wave.way;
      if (!(wave.shareAt(x) > 0.9)) continue;
      highest = Math.max(highest, wave.highAt(x));
      for (let z = wave.crestAt(x) - 6; z < wave.footAt(x) + 8; z += 0.02) {
        const y = wave.surfaceAt(x, z);
        if (!wave.patch.touch(x, y, z, 0, touch)) continue;
        off = Math.max(off, Math.abs(touch.deep));
        steepest = Math.max(steepest, Math.acos(touch.normalY) * DEG);
        wave.sampleAt(x, y, z, sample);
        over = Math.max(over, Math.hypot(sample.flowX, sample.flowY, sample.flowZ) - touch.pace);
      }
    }
    expect(highest).toBeGreaterThan(high);
    expect(steepest).toBeGreaterThan(steep);
    expect(off).toBeLessThan(0.001);
    expect(over).toBeLessThan(1);
  });

  it('with a real face\'s pace lets less water up where the crest stands high over the still water, hardly less where it stands low, and shakes no more', () => {
    const [half, face] = [load(name), load(name)], touch = emptyTouch(), low: number[] = [], tall: number[] = [], jump = [0, 0], lane = emptyLane();
    half.patch.halfPace = face.patch.halfPace = face.patch.facePace = true;
    const at = (one: SteepWave, x: number, z: number) => { expect(one.patch.touch(x, one.surfaceAt(x, z), z, 0, touch)).toBe(true); return { runs: touch.runs, up: touch.up, square: touch.square, pace: touch.pace }; };
    for (const beside of [2, 6]) {
      let before: number[] | undefined;
      for (let time = wave.from; time < wave.to; time += 1 / 60) {
        half.seek(time); face.seek(time);
        const x = half.front + beside * half.way;
        if (!(half.shareAt(x) > 0.6)) { before = undefined; continue; }
        const crest = half.crestAt(x), z = crest + 0.35 * (half.footAt(x) - crest), was = at(half, x, z), is = at(face, x, z);
        expect([is.square, is.pace]).toEqual([was.square, was.pace]);
        expect(is.runs).toBeLessThanOrEqual(was.runs);
        const now = [was.runs, is.runs];
        if (before) now.forEach((pace, i) => { jump[i] = Math.max(jump[i], Math.abs(pace - before![i])); });
        before = now;
        half.patch.map.laneAt(0, x, lane);
        (lane.top < 0.8 * -half.bed(x, lane.zc) ? low : tall).push(was.up - is.up);
      }
    }
    const middle = (list: number[]): number => list.sort((p, q) => p - q)[list.length >> 1];
    expect(jump[1]).toBeLessThanOrEqual(jump[0]);
    expect(tall.length).toBeGreaterThan(600);
    expect(middle(tall)).toBeGreaterThan(name === 'big' ? 0.8 : 0.3);
    // Only Medium's wave has a low wall, some metres beside the white.
    if (name === 'medium') { expect(low.length).toBeGreaterThan(50); expect(middle(low)).toBeLessThan(0.3); }
  });

  it('shows the same wave a moment on', () => {
    const middle = 0.5 * (wave.from + wave.to), later = wave.later(0.3);
    wave.seek(middle);
    const x = wave.front + 2 * wave.way, z = wave.crestAt(x) + 1, then = later().surfaceAt(x, z);
    wave.advance(0.3);
    expect(wave.surfaceAt(x, z)).toBeCloseTo(then, 9);
  });

  it('lets a small mass without friction slide up the wall and down again, and gives it only what the wave gives by changing', () => {
    // The wave moves on 960 times a second: at 60 the surface is put right by a millimetre a step, which a mass on so hard a wall feels.
    const SUB = 8, dt = 1 / (960 * SUB), stiff = 4e5, touch = emptyTouch();
    let slid = 0;
    for (const part of [0.25, 0.5]) {
      wave.seek(whole.from + part * whole.length);
      const pace = wave.pace, front = wave.front, x = front + 2 * wave.way, p = [x, 0, wave.footAt(x) + 1];
      // The wall travels with the white: along the shore as that runs, toward the beach as its crest there does.
      const go = [(wave.frontAfter(1.2) - front) / 1.2, (wave.crestAfter(1.2) - wave.crestAt(front)) / 1.2], v = [go[0], 0, go[1] - 4.5];
      p[1] = wave.surfaceAt(p[0], p[2]);
      let first = Number.NaN, given = 0, off = 0, high = -Infinity, down = false;
      for (let n = 0; n * dt < 1.6 && !(down && p[2] > wave.footAt(p[0]) + 0.5); n += 1) {
        if (n % SUB === 0 && n > 0) wave.advance(1 / 960);
        const hit = wave.patch.touch(p[0], p[1], p[2], (n % SUB) * dt, touch), push = hit && touch.deep > 0 ? stiff * touch.deep : 0;
        const has = 0.5 * ((v[0] - go[0]) ** 2 + v[1] ** 2 + (v[2] - go[1]) ** 2) + 9.81 * p[1] + (push ? 0.5 * stiff * touch.deep ** 2 : 0);
        if (n === 0) first = has;
        off = Math.max(off, Math.abs(has - first - given));
        given += push * (touch.square - go[0] * touch.normalX - go[1] * touch.normalZ) * dt;
        high = Math.max(high, p[1]);
        if (p[1] < high - 0.4) down = true;
        v[0] += push * touch.normalX * dt; v[1] += (push * touch.normalY - 9.81) * dt; v[2] += push * touch.normalZ * dt;
        for (let i = 0; i < 3; i += 1) p[i] += v[i] * dt;
      }
      if (down) slid += 1;
      expect(off / (0.5 * pace * pace), `${part} of the way`).toBeLessThan(0.02);
    }
    expect(slid).toBe(2);
  });
});
