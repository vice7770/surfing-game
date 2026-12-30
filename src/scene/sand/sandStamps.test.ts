import { Matrix4, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DeepSand } from './DeepSand';
import { CELL } from './SandBed';
import { boardAtRest, givesUnder, pushBack, BOARD_WEIGHT, type LaidInSand, type LaidKind } from './sandStamps';

const dry = { firm: 0, water: 0 }, damp = { firm: 1, water: 0 };
const height = (sand: DeepSand, x: number, z: number) => sand.bed.heightOf(Math.floor(x / CELL), Math.floor(z / CELL));
/** Goes down over ten pictures, stays a few, and lets go. */
function put(sand: DeepSand, body: LaidInSand, under = dry, stay = 6, after = 0) {
  for (let k = 1; k <= 10 + stay; k += 1) { sand.lay({ ...body, depth: body.depth * Math.min(1, k / 10) }, under); sand.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 }); }
  for (let k = 0; k < after; k += 1) sand.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 });
}
const steepest = (sand: DeepSand) => {
  let most = 0;
  for (const p of sand.bed.pieces.values()) for (let j = 0; j < 63; j += 1) for (let i = 0; i < 63; i += 1) most = Math.max(most, Math.abs(p.height[j * 64 + i] - p.height[j * 64 + i + 1]) / CELL, Math.abs(p.height[j * 64 + i] - p.height[(j + 1) * 64 + i]) / CELL);
  return most;
};

describe('bodies in the giving sand', () => {
  it('each kind presses its own place, as deep as it stands, with a rim round it', () => {
    for (const kind of ['seat', 'heel', 'hand', 'fins'] as LaidKind[]) for (const heading of [0, 1, -2.4]) {
      const sand = new DeepSand();
      put(sand, { kind, x: 0.7, z: -0.4, heading, depth: 0.03 });
      let low = 0, high = 0, sx = 0, sz = 0, n = 0;
      for (const p of sand.bed.pieces.values()) p.height.forEach((h, k) => {
        low = Math.min(low, h); high = Math.max(high, h);
        if (h < -0.012) { sx += (p.i * 64 + k % 64 + 0.5) * CELL; sz += (p.j * 64 + Math.floor(k / 64) + 0.5) * CELL; n += 1; }
      });
      expect(-low).toBeGreaterThan(0.022);
      expect(-low).toBeLessThan(0.031);
      expect(high).toBeGreaterThan(0.001);
      expect(high).toBeLessThan(kind === 'seat' ? 0.015 : 0.025);
      if (kind === 'heel' || kind === 'seat') expect(Math.hypot(sx / n - 0.7, sz / n + 0.4)).toBeLessThan(0.06);
    }
  });

  it('sinks the more the harder it is pushed, less in damp sand; the free board hardly at all', () => {
    for (const kind of ['board', 'fins', 'seat', 'heel', 'hand'] as LaidKind[]) {
      expect(givesUnder(kind, 200, 0)).toBeGreaterThan(givesUnder(kind, 60, 0));
      expect(givesUnder(kind, 200, 1)).toBeLessThan(givesUnder(kind, 200, 0) * 0.6);
      expect(pushBack(kind, givesUnder(kind, 60, 0), 0)).toBeCloseTo(60, 0);
    }
    expect(givesUnder('board', BOARD_WEIGHT, 0)).toBeLessThan(0.004);
  });

  it('the board lies free on its fins and its belly, or on its nose and deck, and keeps its balance', () => {
    const up = boardAtRest(false, 0), over = boardAtRest(true, 0), pushed = boardAtRest(false, 0, { force: 150, along: -0.6 });
    // On its bottom the fins hold the tail up, the nose lies lower than its own rocker has it.
    expect(up.pitch).toBeLessThan(-0.02);
    expect(up.fins).toBeGreaterThan(0.001);
    expect(pushed.fins).toBeGreaterThan(up.fins + 0.02);
    expect(over.height).toBeGreaterThan(0.02);
    expect(Math.abs(over.pitch)).toBeLessThan(0.2);
  });

  it('the drawn board leaves the same print as the board by its place, and smooths the ripples under it', () => {
    const sand = new DeepSand(), at = boardAtRest(false, 0);
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.8).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -at.pitch));
    const m = new Matrix4().compose(new Vector3(2, 5 + at.height - 0.001, 1), turn, new Vector3(1, 1, 1));
    for (let k = 0; k < 4; k += 1) { sand.layBoard(m, () => dry, () => 5); sand.advance(1 / 60, () => 0, () => 5, { x: 0.6, y: 0.74, z: -0.3 }); }
    let smooth = 0, low = 0;
    for (const p of sand.bed.pieces.values()) { p.ripples.forEach((r) => { smooth += r === 0 ? 1 : 0; }); low = Math.min(low, ...p.height); }
    expect(smooth * CELL * CELL).toBeGreaterThan(0.05);
    expect(low).toBeLessThan(-0.002);
  });

  it('a print left in dry sand trickles down to its rest and stays; in damp sand it keeps its walls', () => {
    const loose = new DeepSand(), firm = new DeepSand(), seat: LaidInSand = { kind: 'seat', x: 0, z: 0, heading: 0.4, depth: 0.045 };
    put(loose, seat);
    const was = height(loose, 0.068, 0);
    put(loose, seat, dry, 0, 100);
    expect(steepest(loose)).toBeLessThan(0.68);
    expect(height(loose, 0.068, 0)).toBeLessThan(was + 0.02);
    const kept = [...loose.bed.pieces.values()].map((p) => p.height.slice());
    loose.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 });
    expect([...loose.bed.pieces.values()].map((p) => p.height)).toEqual(kept);
    put(firm, { ...seat, depth: 0.02 }, damp);
    const before = height(firm, 0.06, -0.06);
    expect(before).toBeLessThan(-0.012);
    for (let k = 0; k < 100; k += 1) firm.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 });
    expect(height(firm, 0.06, -0.06)).toBeCloseTo(before, 4);
  });

  it('where somebody sat the ripples are gone, wider than deep, with the sand pushed up low behind', () => {
    const sand = new DeepSand(), depth = sand.giving(() => dry, () => 0).gives('seat', 550, 0, 0);
    put(sand, { kind: 'seat', x: 0, z: 0, heading: 0, depth });
    let wide = 0, long = 0, behind = 0, ahead = 0;
    for (let k = -40; k < 40; k += 1) {
      const bare = (x: number, z: number) => (sand.bed.piece(Math.floor(x / 64), Math.floor(z / 64))?.ripples[(z & 63) * 64 + (x & 63)] ?? 1) < 0.2;
      if (bare(k, -2)) wide += CELL;
      if (bare(11, k)) long += CELL;
      for (let x = -12; x <= 12; x += 1) { if (k < 0) behind = Math.max(behind, sand.bed.heightOf(x, k)); else ahead = Math.max(ahead, sand.bed.heightOf(x, k)); }
    }
    expect(depth).toBeLessThan(0.03);
    expect(wide).toBeGreaterThan(0.34);
    expect(long).toBeGreaterThan(0.24);
    expect(behind).toBeGreaterThan(0.002);
    expect(behind).toBeLessThan(0.01);
    expect(ahead).toBeLessThan(behind * 0.6);
  });

  it('fingers are seen in damp sand and run together in dry sand', () => {
    // How far the sand between two fingers stands over the fingers beside it, m, seven centimetres ahead of the palm's middle.
    const between = (under: { firm: number; water: number }, depth: number) => {
      const sand = new DeepSand();
      for (let k = 1; k <= 20; k += 1) { sand.lay({ kind: 'hand', side: 'right', x: 0, z: 0, heading: 0, depth: depth * Math.min(1, k / 10) }, under); sand.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 }); }
      const row: number[] = [];
      for (let i = -5; i <= 4; i += 1) row.push(sand.bed.heightOf(i, 9));
      let most = 0;
      for (let k = 1; k < row.length - 1; k += 1) most = Math.max(most, row[k] - Math.max(Math.min(...row.slice(0, k)), Math.min(...row.slice(k + 1))));
      return most;
    };
    expect(between({ firm: 1, water: 0 }, 0.01)).toBeGreaterThan(0.002);
    expect(between({ firm: 0, water: 0 }, 0.013)).toBeLessThan(0.0004);
  });
});
