import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CURL_CAPACITY, CURL_FIELD, CURL_STRIDE, impactTime } from '../wave/SpillingCurl';
import { LIP_THROW, evenShares, faceAngle, lipThrowSwitch, throwShare } from './lipThrow';
import { CURL_POINTS, buildCurlRibbon, createCurlRibbon, type CurlRibbon } from './SpillingCurlMesh';

const DEGREE = Math.PI / 180;
/** A straight face falling at `degrees` from a crest at z = 0, 1 m over the datum, down to the datum 2 m under it. */
const plane = (degrees: number) => (_x: number, z: number) => 1 - Math.min(2, Math.tan(degrees * DEGREE) * Math.max(0, z)) - 0.05 * Math.max(0, -z);
const H = 2;
/** One wave's slices along x, a metre apart, breaking first at the high end: x = 0 is its front, each metre 0.14 s older. */
function peel(count: number): Float32Array {
  const out = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
  for (let s = 0; s < count; s += 1) {
    const o = s * CURL_STRIDE, age = 0.14 * s, front = s === 0;
    out[o + CURL_FIELD.x] = s; out[o + CURL_FIELD.y] = 1; out[o + CURL_FIELD.normalZ] = 1;
    out[o + CURL_FIELD.length] = front ? 0 : 1.4; out[o + CURL_FIELD.width] = front ? 0 : 0.6; out[o + CURL_FIELD.thickness] = front ? 0 : 0.12;
    out[o + CURL_FIELD.white] = Math.min(1, Math.max(0, (age - impactTime(H)) / 0.5));
    out[o + CURL_FIELD.wave] = 1; out[o + CURL_FIELD.height] = H; out[o + CURL_FIELD.age] = age;
  }
  return out;
}
const drawn = (heightAt: (x: number, z: number) => number, steep: boolean) => buildCurlRibbon(peel(14), 14, heightAt, createCurlRibbon(), steep);
/** How far the lip's surface stands over the crest while it flies (`up`) and once it lies on the face as white (`lain`), and ahead of it, m, where it is seen; and how much of it is seen at all. */
function lip(ribbon: CurlRibbon): { up: number; lain: number; ahead: number; seen: number } {
  let up = -9, lain = -9, ahead = 0, seen = 0;
  for (let v = 0; v < ribbon.vertexCount; v += 1) {
    if (ribbon.lod[2 * v] === 0 || ribbon.alpha[v] === 0) continue;
    if (ribbon.foam[v] === 0) up = Math.max(up, ribbon.positions[3 * v + 1] - 1);
    else lain = Math.max(lain, ribbon.positions[3 * v + 1] - 1);
    ahead = Math.max(ahead, ribbon.positions[3 * v + 2] * ribbon.alpha[v]);
    seen += ribbon.alpha[v];
  }
  return { up, lain, ahead, seen };
}

describe('`?lipThrow=steep`: a lip only where the face throws one', () => {
  it('is asked for by its word alone, and a room never has it', () => {
    expect(lipThrowSwitch('?lipThrow=steep')).toEqual({ lipThrow: 'steep' });
    expect(lipThrowSwitch('?lipThrow= Steep')).toEqual({ lipThrow: 'steep' });
    for (const search of ['', '?lipThrow', '?lipThrow=on', '?lipThrow=0', '?lipthrow=steep']) expect(lipThrowSwitch(search), search).toEqual({});
    const main = readFileSync('src/main.ts', 'utf8');
    expect(main.slice(main.indexOf('const overrides: Partial<SurfZoneConfig> = {')).split('};')[0]).toContain('lipThrow: undefined');
  });

  it('reads the steepest stretch of the face, whatever lies before it', () => {
    for (const degrees of [0, 12, 30, 45, 60]) expect(faceAngle((a) => plane(degrees)(0, a), H), `${degrees}`).toBeCloseTo(degrees, 6);
    // A flat top, a steep middle, a flat foot; and a small wave running before the big one.
    const middle = (a: number) => -Math.min(1.2, Math.max(0, a - 0.8));
    expect(faceAngle(middle, H)).toBeCloseTo(45, 6);
    expect(faceAngle((a) => middle(a) + (a > 2.2 ? 0.3 * (a - 2.2) : 0), H)).toBeCloseTo(45, 6);
    for (const height of [0, -1, Number.NaN]) expect(faceAngle(middle, height)).toBe(0);
  });

  it('throws nothing under 30 degrees, all of it from 42, and never jumps between', () => {
    for (const degrees of [-5, 0, 20, LIP_THROW.from]) expect(throwShare(degrees)).toBe(0);
    for (const degrees of [LIP_THROW.whole, 60, 89]) expect(throwShare(degrees)).toBe(1);
    for (let d = 25; d < 50; d += 0.25) {
      const step = throwShare(d + 0.25) - throwShare(d);
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThan(0.04);
    }
  });

  it('evens the shares out along the wave: no more than half a lip between two neighbours a metre apart', () => {
    const xs = Float64Array.from({ length: 12 }, (_, k) => k), out = new Float64Array(12);
    evenShares(xs.map((x) => (x < 6 ? 0 : 1)), xs, 0, 11, out);
    expect(out[0]).toBe(0);
    expect(out[11]).toBe(1);
    for (let k = 1; k < 12; k += 1) expect(out[k] - out[k - 1]).toBeLessThan(0.5);
    evenShares(xs.map(() => 0.7), xs, 0, 11, out);
    for (const share of out) expect(share).toBeCloseTo(0.7, 12);
  });

  it('draws no lip on a gentle face, where today one stands over the crest and ahead of it', () => {
    const today = lip(drawn(plane(22), false)), steep = drawn(plane(22), true);
    expect(today.up).toBeGreaterThan(0.2);
    expect(today.ahead).toBeGreaterThan(0.8);
    expect(steep.indexCount).toBe(0);
    expect(steep.vertexCount).toBe(0);
    expect(lip(steep).seen).toBe(0);
  });

  it('draws the whole lip on a steep face, its upper edge no higher than the crest until it lands', () => {
    const today = lip(drawn(plane(50), false)), ribbon = drawn(plane(50), true), steep = lip(ribbon);
    expect(today.up).toBeGreaterThan(0.2);
    expect(steep.up).toBeLessThan(0.001);
    expect(steep.lain).toBeLessThan(today.lain);
    expect(steep.ahead).toBeCloseTo(today.ahead, 1);
    expect(ribbon.vertexCount).toBe(drawn(plane(50), false).vertexCount);
    expect(ribbon.vertexCount % CURL_POINTS).toBe(0);
    for (const values of [ribbon.positions, ribbon.normals, ribbon.alpha]) expect(values.subarray(0, ribbon.vertexCount).every(Number.isFinite)).toBe(true);
  });

  it('leaves out what throws nothing beside a stretch that does, and joins the rest as it stood', () => {
    // Steep from x = 6 on, gentle before it: the lip fades out over the evened stretch, and nothing is drawn further off.
    const both = (x: number, z: number) => plane(x < 6 ? 20 : 50)(x, z), ribbon = drawn(both, true), whole = drawn(plane(50), true);
    expect(ribbon.vertexCount).toBeGreaterThan(0);
    expect(ribbon.vertexCount).toBeLessThan(whole.vertexCount);
    const seen = new Map<number, number>();
    for (let v = 0; v < ribbon.vertexCount; v += 1) { const x = Math.round(ribbon.positions[3 * v]); seen.set(x, (seen.get(x) ?? 0) + ribbon.alpha[v] * ribbon.lod[2 * v]); }
    expect(Math.min(...seen.keys())).toBe(3);
    expect([seen.get(3), (seen.get(4) ?? 0) > 0, (seen.get(5) ?? 0) > (seen.get(4) ?? 0)]).toEqual([0, true, true]);
    // Only neighbours a metre apart are joined.
    for (let i = 0; i < ribbon.indexCount; i += 3) {
      const xs = [0, 1, 2].map((k) => ribbon.positions[3 * ribbon.indices[i + k]]);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(1.001);
      expect(Math.max(ribbon.indices[i], ribbon.indices[i + 1], ribbon.indices[i + 2])).toBeLessThan(ribbon.vertexCount);
    }
  });

  it('grows with the face without a jump: a face that steepens by a degree changes the lip by a tenth of it at most', () => {
    const whole = lip(drawn(plane(42), true));
    let last = lip(drawn(plane(29), true));
    expect(last.seen).toBe(0);
    for (let degrees = 29.5; degrees <= 43; degrees += 0.5) {
      const now = lip(drawn(plane(degrees), true));
      expect(now.seen - last.seen, `${degrees}`).toBeGreaterThan(-1e-6 - 0.01 * whole.seen);
      expect(now.seen - last.seen, `${degrees}`).toBeLessThan(0.1 * whole.seen);
      expect(now.ahead - last.ahead, `${degrees}`).toBeLessThan(0.12 * whole.ahead);
      last = now;
    }
    expect(last.seen).toBeGreaterThan(0.95 * whole.seen);
  });
});
