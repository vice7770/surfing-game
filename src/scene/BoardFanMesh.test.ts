import type { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { createBoardSpraySheet, packBoardSheets, SHEET_AT } from '../physics/boardSpray';
import { FAN, FAN_STRIDE } from '../wave/boardFan';
import { applyBoardDropsConfig, boardDropsConfig, DROPS, dropsVertex } from './boardDrops';
import { BoardFanMesh, CARVE_LINE } from './BoardFanMesh';
import { moodFanLight } from './water/moodSpray';

const flat = () => 0.1;

/** A board running along +z at `speed` m/s, its side's sheet throwing `flux` kg/s, `t` s in. */
function sheetAt(t: number, flux: number, speed = 8, x = 0) {
  return packBoardSheets([{
    ...createBoardSpraySheet(), x, y: 0.1, z: speed * t, alongX: 0, alongZ: 1, length: 0.5, vx: 3, vy: 4, vz: speed * 0.5, flux, spread: 0.4,
    boardX: 0, boardY: 0, boardZ: speed,
  }]);
}

describe('the boards\' spray fan drawn (spray-rework)', () => {
  it('throws drops as the sea\'s time runs, none while it stands still, and fewer at a lower Particles setting', () => {
    const fan = new BoardFanMesh();
    fan.update(0, sheetAt(0, 60), 1, undefined, flat);
    fan.update(0, sheetAt(0, 60), 1, undefined, flat);
    expect(fan.thrown).toBe(0);
    for (let n = 1; n <= 30; n += 1) fan.update(n / 60, sheetAt(n / 60, 60), 1, undefined, flat);
    const high = fan.thrown;
    expect(high).toBeGreaterThan(0.8 * 60 * 0.5 * FAN.perKg * (1 - FAN.mistShare));
    const low = new BoardFanMesh();
    low.setLevel('low');
    for (let n = 0; n <= 30; n += 1) low.update(n / 60, sheetAt(n / 60, 60), 1, undefined, flat);
    expect(low.thrown).toBeLessThan(0.35 * high);
    expect(low.live(30 / 60).streaks).toBeLessThanOrEqual(Math.floor(FAN.pool * 0.25));
  });

  it('follows a steep pool face at both edges of the wake', () => {
    const fan = new BoardFanMesh();
    fan.setPeelingPool(true);
    const surface = (x: number, z: number) => 1.5 * x + 0.5 * z;
    for (let n = 0; n <= 24; n++) fan.update(n / 60, sheetAt(n / 60, 60), 1, undefined, surface);
    const geometry = (fan as unknown as { lineMesh: { geometry: { drawRange: { count: number }; getAttribute(name: string): BufferAttribute } } }).lineMesh.geometry;
    const pos = geometry.getAttribute('position');
    const line = geometry.getAttribute('line');
    expect(geometry.drawRange.count).toBeGreaterThan(0);
    for (let i = 0; i < geometry.drawRange.count / 3 + 2; i++) {
      expect(pos.getY(i)).toBeCloseTo(surface(pos.getX(i), pos.getZ(i)) + CARVE_LINE.lift, 5);
      // A face running across the path washes the old line out too.
      expect(line.getZ(i)).toBe(0);
    }
    fan.update(24 / 60, sheetAt(24 / 60, 60), 1, undefined, flat);
    expect(line.getZ(0)).toBeGreaterThan(0);
  });

  it('resolves a hard carve into finer drops without amplifying trim or a vertical splash', () => {
    const throwRail = (lateral: number, level: 'low' | 'high' = 'high') => {
      const fan = new BoardFanMesh();
      fan.setPeelingPool(true);
      fan.setLevel(level);
      const packed = sheetAt(0, 60);
      packed[SHEET_AT.vx] = lateral;
      for (let i = 0; i <= 30; i++) fan.update(i / 60, packed, 1, undefined, flat);
      const mass = fan.streaks.data[9] * fan.thrown;
      fan.dispose();
      return { mass, count: fan.thrown };
    };
    const trim = throwRail(1);
    const vertical = throwRail(0);
    const turn = throwRail(5);
    expect(trim.count).toBe(vertical.count);
    expect(turn.count).toBeGreaterThan(trim.count * 3);
    expect(turn.mass / trim.mass).toBeCloseTo(1, 1);
    expect(throwRail(5, 'low').count).toBeLessThan(turn.count / 3);
  });

  it('restores normal spray after leaving the peeling pool', () => {
    const fan = new BoardFanMesh();
    const { uniforms } = fan as unknown as { uniforms: { fanShutter: { value: number }; sprayColor: { value: { toArray(): number[] } } } };
    const shaders = fan.group.children.map(mesh => (mesh as Mesh).material as ShaderMaterial);
    const settings = () => [uniforms.fanShutter.value, ...uniforms.sprayColor.value.toArray(), ...shaders.map(shader => shader.vertexShader)];
    const original = settings();
    fan.setPeelingPool(true);
    expect(settings()).not.toEqual(original);
    const altered = shaders.filter(shader => !original.includes(shader.vertexShader)).map(shader => shader.vertexShader);
    expect(altered).toHaveLength(2);
    expect(altered.some(shader => shader.includes('clamp( px, 1.25, 2.5 )'))).toBe(true);
    expect(altered.some(shader => shader.includes('smoothstep( 0.10, 0.55, age )'))).toBe(true);
    const versions = shaders.map(shader => shader.version);
    fan.setPeelingPool(true);
    expect(shaders.map(shader => shader.version)).toEqual(versions);
    fan.setPeelingPool(false);
    expect(settings()).toEqual(original);
  });

  it('lays a carve line on the water behind a rail that throws enough, and starts a new one when the board jumps', () => {
    const fan = new BoardFanMesh();
    for (let n = 0; n <= 60; n += 1) fan.update(n / 60, sheetAt(n / 60, 60), 1, undefined, flat);
    const geometry = (fan as unknown as { lineMesh: { geometry: { drawRange: { count: number }; getAttribute(name: string): BufferAttribute } } }).lineMesh.geometry;
    const drawn = geometry.drawRange.count;
    expect(drawn).toBeGreaterThan(6 * 20);
    // On the water (its height read where it lies), a little over it.
    expect(geometry.getAttribute('position').getY(0)).toBeCloseTo(0.1 + CARVE_LINE.lift, 5);
    // The board put 30 m away: the old line stays to fade, and no segment joins them visibly.
    for (let n = 61; n <= 90; n += 1) fan.update(n / 60, sheetAt(n / 60, 60, 8, 30), 1, undefined, flat);
    const lines = (fan as unknown as { lines: Map<string, unknown> }).lines;
    expect(lines.size).toBe(2);
    const data = geometry.getAttribute('line');
    const position = geometry.getAttribute('position');
    for (let v = 2; v < geometry.drawRange.count / 3; v += 2) {
      const jump = Math.abs(position.getX(v) - position.getX(v - 2));
      if (jump > 10) expect(data.getZ(v) * data.getZ(v - 2)).toBe(0);
    }
  });

  it("throws a falling body's water as drops, and lays no line for it: a body has no rail", () => {
    const fan = new BoardFanMesh();
    for (let n = 0; n <= 30; n += 1) {
      const packed = sheetAt(n / 60, 60);
      packed[SHEET_AT.side] = 0;
      fan.update(n / 60, packed, 1, undefined, flat);
    }
    expect(fan.thrown).toBeGreaterThan(1000);
    expect((fan as unknown as { lineMesh: { geometry: { drawRange: { count: number } } } }).lineMesh.geometry.drawRange.count).toBe(0);
    fan.dispose();
  });

  it('lays no line for a light trim, and lets the line fade out after its life', () => {
    const fan = new BoardFanMesh();
    for (let n = 0; n <= 60; n += 1) fan.update(n / 60, sheetAt(n / 60, CARVE_LINE.least / 2), 1, undefined, flat);
    const lines = (fan as unknown as { lines: Map<string, unknown> }).lines;
    expect(lines.size).toBe(0);
    for (let n = 0; n <= 60; n += 1) fan.update(1 + n / 60, sheetAt(1 + n / 60, 60), 1, undefined, flat);
    expect(lines.size).toBe(1);
    fan.update(2 + CARVE_LINE.life + 0.5, sheetAt(0, 0), 1, undefined, flat);
    fan.update(2 + CARVE_LINE.life + 0.6, sheetAt(0, 0), 1, undefined, flat);
    expect(lines.size).toBe(0);
  });

  it('`?boardDrops=on` draws each record as separate drops, and off again is the program of before to the letter', () => {
    const fan = new BoardFanMesh();
    const streaks = fan.group.children[1] as Mesh<BufferGeometry, ShaderMaterial>;
    const drawn = () => ({ vertex: streaks.material.vertexShader, fragment: streaks.material.fragmentShader, corners: [...streaks.geometry.getAttribute('corner').array], index: [...streaks.geometry.index!.array] });
    try {
      const before = drawn();
      applyBoardDropsConfig({ boardDrops: 'on' });
      const on = drawn();
      expect(on.vertex).toContain('gl_VertexID / 4');
      expect(on.fragment).not.toBe(before.fragment);
      expect(on.index).toHaveLength(6 * DROPS);
      expect(Math.max(...on.index)).toBe(4 * DROPS - 1);
      // The mood's light goes in beside it, in either order.
      const plain = before.vertex, lit = moodFanLight(plain, 'streaks', true);
      expect(dropsVertex(lit, true)).toContain('moodThin');
      expect(dropsVertex(lit, true)).toBe(moodFanLight(dropsVertex(plain, true), 'streaks', true));
      // The Wave Pool's fine streaks stay as they are.
      fan.setPeelingPool(true);
      expect(drawn().vertex).not.toContain('gl_VertexID');
      expect(drawn().index).toEqual(before.index);
      fan.setPeelingPool(false);
      expect(drawn()).toEqual(on);
      applyBoardDropsConfig(undefined);
      expect(drawn()).toEqual(before);
    } finally {
      applyBoardDropsConfig(undefined);
    }
  });

  it('`?boardDrops=on` lays no white line from a board that bobs almost still or a throw that hops along the rail; a riding board\'s stays', () => {
    // `at`: where the sheet leaves, m ahead of the board's own run, at each step.
    const lineOf = (on: boolean, speed: number, at: (n: number) => number, pool = false, ridden: (n: number) => boolean = () => true) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      try {
        const fan = new BoardFanMesh();
        fan.setPeelingPool(pool);
        for (let n = 0; n <= 60; n += 1) {
          const sheet = sheetAt(n / 60, 30, speed);
          sheet[SHEET_AT.z] += at(n);
          fan.ridden = ridden(n);
          fan.update(n / 60, sheet, 1, undefined, flat);
        }
        const geometry = (fan as unknown as { lineMesh: Mesh<BufferGeometry> }).lineMesh.geometry;
        const points = [...(fan as unknown as { lines: Map<string, { points: { z: number }[] }> }).lines.values()].map((line) => line.points);
        return { drawn: geometry.drawRange.count, position: [...geometry.getAttribute('position').array], line: [...geometry.getAttribute('line').array], points };
      } finally {
        applyBoardDropsConfig(undefined);
      }
    };
    const still = () => 0;
    expect(lineOf(true, CARVE_LINE.slow, still)).toEqual(lineOf(false, CARVE_LINE.slow, still));
    expect(lineOf(true, 8, (n) => (n > 30 ? 0.5 : 0))).toEqual(lineOf(false, 8, (n) => (n > 30 ? 0.5 : 0)));
    expect(lineOf(false, 1, still).points[0].length).toBeGreaterThan(3);
    expect(lineOf(true, 1, still).points).toEqual([]);
    expect(lineOf(true, 1, still, true)).toEqual(lineOf(false, 1, still, true));
    // The place that throws jumps 1.5 m along the rail: one line across the jump today, two with the switch.
    const hop = (n: number) => (n > 30 ? 1.5 : 0);
    expect(lineOf(false, 4, hop).points).toHaveLength(1);
    expect(lineOf(true, 4, hop).points).toHaveLength(2);
    // The surfer falls at 0.5 s: no point is laid after it, and what is there fades as ever. Without the switch the loose board lays on.
    const falls = (n: number) => n < 30;
    const loose = lineOf(true, 8, still, false, falls).points;
    const ridden = lineOf(true, 8, still).points;
    expect(loose).toHaveLength(1);
    expect(loose[0].length).toBeGreaterThan(3);
    expect(loose[0].length).toBeLessThan(ridden[0].length);
    expect(loose[0]).toEqual(ridden[0].slice(0, loose[0].length));
    expect(lineOf(false, 8, still, false, falls)).toEqual(lineOf(false, 8, still));
  });

  it('`?boardDrops=on` shows no white line from a board while its surfer lies on it, not after they stand either; from there on it is the same line to the digit', () => {
    // Lying for the first half second of one; `other`: the same board is another player's.
    const lineOf = (on: boolean, lies: boolean, pool = false, other = false) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      try {
        const fan = new BoardFanMesh();
        fan.setPeelingPool(pool);
        for (let n = 0; n <= 60; n += 1) {
          const sheet = sheetAt(n / 60, 30);
          fan.lying = lies && n < 30;
          if (other) fan.update(n / 60, [], 0, sheet, flat); else fan.update(n / 60, sheet, 1, undefined, flat);
        }
        const geometry = (fan as unknown as { lineMesh: Mesh<BufferGeometry> }).lineMesh.geometry;
        const points = [...(fan as unknown as { lines: Map<string, { points: { t: number; strength: number }[] }> }).lines.values()].flatMap((line) => line.points);
        return { points, drawn: geometry.drawRange.count, position: [...geometry.getAttribute('position').array], line: [...geometry.getAttribute('line').array] };
      } finally {
        applyBoardDropsConfig(undefined);
      }
    };
    const stood = lineOf(true, false), lay = lineOf(true, true);
    expect(stood.points.every((p) => p.strength > 0)).toBe(true);
    expect(stood.points.filter((p) => p.t < 0.5).length).toBeGreaterThan(3);
    expect(lay.points).toEqual(stood.points.map((p) => (p.t < 0.5 ? { ...p, strength: 0 } : p)));
    // As drawn: the same strip in the same place, clear where they lay.
    expect(lay.drawn).toBe(stood.drawn);
    expect(lay.position).toEqual(stood.position);
    expect(lay.line).toEqual(stood.line.map((value, k) => (k % 3 === 2 && 1 - stood.line[k - 1] < 0.5 - 1e-6 ? 0 : value)));
    expect(lineOf(false, true)).toEqual(lineOf(false, false));
    expect(lineOf(true, true, true)).toEqual(lineOf(true, false, true));
    expect(lineOf(true, true, false, true)).toEqual(lineOf(true, false, false, true));
  });

  it('`?boardDrops=on` leaves the mist out where the water leaves slowly past the hull; a turn\'s, the row off and the Wave Pool\'s stay', () => {
    const mist = (on: boolean, slow: boolean, pool = false) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      const fan = new BoardFanMesh();
      fan.setPeelingPool(pool);
      for (let n = 0; n <= 20; n += 1) {
        const sheet = sheetAt(n / 60, 60);
        // A lying board a wave passes under: carried along at 3 m/s, its water leaving at 1.4 m/s past it.
        if (slow) [sheet[SHEET_AT.vx], sheet[SHEET_AT.vy], sheet[SHEET_AT.vz], sheet[SHEET_AT.boardZ]] = [1, 1, 3, 3];
        fan.update(n / 60, sheet, 1, undefined, flat);
      }
      applyBoardDropsConfig(undefined);
      return { puffs: fan.mistRing.head, data: [...fan.mistRing.data] };
    };
    expect(mist(false, true).puffs).toBeGreaterThan(50);
    expect(mist(true, true).puffs).toBe(0);
    expect(mist(false, false).puffs).toBeGreaterThan(50);
    expect(mist(true, false)).toEqual(mist(false, false));
    expect(mist(true, true, true)).toEqual(mist(false, true, true));
  });

  it('`?boardDrops=on` leaves the mist of a loose board out and lets the puffs in the air hang; a ridden board\'s, another player\'s, the row off and the Wave Pool\'s stay', () => {
    const mist = (on: boolean, fallsAt: number, pool = false, other = false) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      const fan = new BoardFanMesh();
      fan.setPeelingPool(pool);
      let atFall = 0;
      for (let n = 0; n <= 40; n += 1) {
        if (n === fallsAt) { fan.ridden = false; atFall = fan.mistRing.head; }
        const sheet = sheetAt(n / 60, 60);
        fan.update(n / 60, sheet, other ? 0 : 1, other ? sheet : undefined, flat);
      }
      applyBoardDropsConfig(undefined);
      return { puffs: fan.mistRing.head, atFall, thrown: fan.thrown, mist: [...fan.mistRing.data], drops: [...fan.streaks.data] };
    };
    const ridden = mist(true, 99), falls = mist(true, 20);
    expect(falls.atFall).toBeGreaterThan(50);
    expect(falls.puffs).toBe(falls.atFall);
    expect(falls.mist.slice(0, falls.puffs * 12)).toEqual(ridden.mist.slice(0, falls.puffs * 12));
    expect(ridden.puffs).toBeGreaterThan(falls.puffs + 50);
    expect(falls.drops).toEqual(ridden.drops);
    expect(ridden.mist).toEqual(mist(false, 99).mist);
    expect({ ...mist(false, 20), atFall: 0 }).toEqual({ ...mist(false, 99), atFall: 0 });
    expect({ ...mist(true, 20, true), atFall: 0 }).toEqual({ ...mist(true, 99, true), atFall: 0 });
    expect(mist(true, 20, false, true).mist).toEqual(mist(true, 99, false, true).mist);
  });

  it('`?boardDrops=on` ends a puff the crest covers after the fall: it does not come out again behind it; every other puff, and all of them on a ridden board, stay', () => {
    // Over a sea 2 m down, which no puff sinks to, a crest 3 m high stands over the puffs beyond `from` m along the run between 0.7 and 0.8 s; the surfer falls at 0.35 s (the last
    // puff has formed 0.3 s later).
    const after = (on: boolean, fallen: boolean, from = -Infinity, pool = false) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      const fan = new BoardFanMesh();
      fan.setPeelingPool(pool);
      let sent = false;
      for (let n = 0; n <= 55; n += 1) {
        if (n === 21) fan.ridden = !fallen;
        if (n === 42) fan.mistRing.dirtyCount = 0;
        fan.update(n / 60, sheetAt(n / 60, 60), n < 21 ? 1 : 0, undefined, (_x, z) => (n >= 42 && n <= 48 && z > from ? 3 : -2));
        if (n === 42) sent = fan.mistRing.dirtyCount > 0;
      }
      applyBoardDropsConfig(undefined);
      return { live: fan.live().mist, sent, mist: [...fan.mistRing.data], drops: [...fan.streaks.data] };
    };
    const untouched = after(true, true, Infinity);
    expect(untouched.live).toBeGreaterThan(50);
    const covered = after(true, true);
    expect(covered.live).toBe(0);
    expect(covered.sent).toBe(true);
    expect(covered.drops).toEqual(untouched.drops);
    // Half of them covered: the others' records stay to the bit.
    const half = after(true, true, 2);
    expect(half.live).toBeGreaterThan(10);
    expect(half.live).toBeLessThan(untouched.live - 10);
    for (let o = 0; o < half.mist.length; o += FAN_STRIDE) {
      if (half.mist[o + 3] !== Infinity) expect(half.mist.slice(o, o + FAN_STRIDE)).toEqual(untouched.mist.slice(o, o + FAN_STRIDE));
    }
    // A ridden board's puffs, the row off and the Wave Pool's: as ever.
    for (const same of [after(true, false), after(false, true), after(false, false)]) expect(same).toEqual({ ...untouched, sent: false });
    expect(after(true, true, -Infinity, true)).toEqual(after(true, true, Infinity, true));
  });

  it('throws the very same records with `?boardDrops` on and off, and asks for it by its name only', () => {
    const records = (on: boolean) => {
      applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined);
      const fan = new BoardFanMesh();
      for (let n = 0; n <= 20; n += 1) fan.update(n / 60, sheetAt(n / 60, 60), 1, undefined, flat);
      applyBoardDropsConfig(undefined);
      return [fan.thrown, ...fan.streaks.data];
    };
    expect(records(true)).toEqual(records(false));
    expect(boardDropsConfig('?boardDrops=on')).toEqual({ boardDrops: 'on' });
    expect(boardDropsConfig('?boardDrops=off')).toEqual({});
  });
});
