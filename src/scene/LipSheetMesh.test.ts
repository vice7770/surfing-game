import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, type Points, ShaderChunk, ShaderLib } from 'three';
import { describe, expect, it } from 'vitest';
import { POOL_CURL_ROWS, POOL_CURL_SPEED, PoolCurtain } from '../wave/pool/PoolCurtain';
import { LIP_STRIDE } from '../wave/SurfZoneRunner';
import { LipSheetMesh, buildLipSheet, lipShadeSwitch } from './LipSheetMesh';
import { LIP_TILE_LENGTH } from './water/richLipEdge';
import { foamAlbedoColour, foamAlbedoMode, setFoamAlbedo } from './water/foamAlbedo';
import { rippleTexture } from './water/rippleTexture';
import { setHazeLand } from './water/hazeLand';
import { LIP_SUBDIVISIONS, buildRichLipSheet, lipSlabKept } from './water/richLip';
import { SPOT_OPTICS } from './waterOptics';

/** Parcels of strips in the snapshot's layout: x, y, z, column, index, launch time, age. */
function strips(...defs: { column: number; launchTime: number; indices?: number[]; kind?: number }[]): { parcels: Float32Array; count: number } {
  const rows: number[][] = [];
  for (const { column, launchTime, indices = [0, 1, 2, 3, 4, 5, 6, 7], kind = 0 } of defs) {
    for (const k of indices) rows.push([column + 0.5, 3 - 0.2 * k, 10 + 0.3 * k, column, k, launchTime, 0.1 * k, 0.05, kind]);
  }
  const parcels = new Float32Array(rows.length * LIP_STRIDE);
  rows.forEach((row, i) => parcels.set(row, i * LIP_STRIDE));
  return { parcels, count: rows.length };
}

describe('lip sheet mesh', () => {
  it('draws a splash-up in Rich only, as foam, never joined to a jet thrown beside it (G9)', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 1.1, kind: 1 });
    // Classic draws the lip as it always has: the jet's strip alone, a half-column ribbon on each side.
    const sheet = buildLipSheet(parcels, count, 1);
    expect(sheet.indices.length).toBe(3 * 2 * 7 * 2);
    for (let v = 0; v < sheet.positions.length / 3; v += 1) expect(sheet.positions[v * 3]).toBeLessThan(5.5);
    // Rich: two chains of one strip, each two ribbon cells across by seven along (a joined pair would be three across).
    const rich = buildRichLipSheet(parcels, count, 1);
    const perCell = 2 * (LIP_SUBDIVISIONS + 2) ** 2;
    expect(rich.positions.length / 3).toBe(2 * 2 * 7 * perCell);
  });

  // The Particles setting: the Rich sheet's spline points between parcels, fewer at its lower levels.
  it('draws the Rich sheet with the spline points it is set to, from its next build', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 1.2 });
    const lip = new LipSheetMesh();
    lip.setLook('rich');
    lip.update(parcels, count, 1);
    const vertices = () => lip.mesh.geometry.getAttribute('position').count;
    expect(vertices()).toBe(buildRichLipSheet(parcels, count, 1).positions.length / 3);
    for (const subdivisions of [2, 1]) {
      lip.setSubdivisions(subdivisions);
      lip.update(parcels, count, 1);
      // Each cell draws (subdivisions + 2)² points a face; the same cells as before.
      expect(vertices()).toBe((buildRichLipSheet(parcels, count, 1).positions.length / 3 / (LIP_SUBDIVISIONS + 2) ** 2) * (subdivisions + 2) ** 2);
    }
  });

  it('draws only the splash-ups at a swept spot, where the barrel draws the jet: in Rich as anywhere, and nothing in Classic (PR 5)', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 1.1, kind: 1 });
    const rich = new LipSheetMesh();
    rich.setLook('rich');
    rich.update(parcels, count, 1, true);
    const splash = strips({ column: 5, launchTime: 1.1, kind: 1 });
    const alone = buildRichLipSheet(splash.parcels, splash.count, 1);
    expect(Array.from(rich.mesh.geometry.getAttribute('position').array)).toEqual(Array.from(alone.positions));
    const classic = new LipSheetMesh();
    classic.update(parcels, count, 1, true);
    expect(classic.mesh.geometry.getIndex()!.count).toBe(0);
    // Everywhere else, the jet's sheet as before.
    classic.update(parcels, count, 1);
    expect(classic.mesh.geometry.getIndex()!.count).toBe(3 * 2 * 7 * 2);
  });

  it('rebuilds only when a new snapshot brings different parcels, in either look', () => {
    for (const look of ['classic', 'rich'] as const) {
      const lip = new LipSheetMesh();
      lip.setLook(look);
      const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 1.2 });
      lip.update(parcels, count, 1);
      const built = lip.mesh.geometry.getAttribute('position');
      lip.update(parcels, count, 1);
      expect(lip.mesh.geometry.getAttribute('position')).toBe(built);
      parcels[1] += 0.1;
      lip.update(parcels, count, 1);
      expect(lip.mesh.geometry.getAttribute('position')).not.toBe(built);
    }
  });

  it('joins two strips thrown close in time into one surface, a column wide at its ends', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 1.2 });
    const sheet = buildLipSheet(parcels, count, 1);
    // 7 quads between the strips, and a half-column ribbon of 7 quads on each outer side.
    expect(sheet.indices.length).toBe(3 * 2 * (7 + 7 + 7));
    // The parcels themselves are vertices, where they are.
    const vertices = new Set<string>();
    for (let v = 0; v < sheet.positions.length / 3; v += 1) vertices.add(`${sheet.positions[v * 3].toFixed(3)},${sheet.positions[v * 3 + 1].toFixed(3)},${sheet.positions[v * 3 + 2].toFixed(3)}`);
    for (let i = 0; i < count; i += 1) {
      expect(vertices.has(`${parcels[i * LIP_STRIDE].toFixed(3)},${parcels[i * LIP_STRIDE + 1].toFixed(3)},${parcels[i * LIP_STRIDE + 2].toFixed(3)}`)).toBe(true);
    }
  });

  it('keeps strips thrown far apart as separate ribbons', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 }, { column: 5, launchTime: 4 });
    const sheet = buildLipSheet(parcels, count, 1);
    expect(sheet.indices.length).toBe(3 * 2 * (4 * 7));
    for (let t = 0; t < sheet.indices.length; t += 3) {
      const xs = [0, 1, 2].map((j) => sheet.positions[sheet.indices[t + j] * 3]);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(0.5 + 1e-6);
    }
  });

  it('leaves a gap where a strip has lost parcels', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1, indices: [0, 1, 2, 5, 6, 7] });
    const sheet = buildLipSheet(parcels, count, 1);
    // Along the strip only 0-1, 1-2, 5-6 and 6-7 are joined: 4 quads on each side.
    expect(sheet.indices.length).toBe(3 * 2 * (2 * 4));
  });

  it('whitens the lip with age and at its tip', () => {
    const { parcels, count } = strips({ column: 4, launchTime: 1 });
    const sheet = buildLipSheet(parcels, count, 1);
    expect(Math.max(...sheet.foam)).toBeGreaterThan(Math.min(...sheet.foam));
  });
});

/** One thrown sheet: two triangles over four points, x, y, z and thickness each (`ThrownLip.writeSheet`'s layout). */
function thrownSheet(): { points: Float32Array; triangles: Uint32Array } {
  const points = new Float32Array([0, 2, 0, 0.6, 1, 2, 0, 0.6, 0, 1.5, 0.8, 0.5, 1, 1.5, 0.8, 0.5]);
  return { points, triangles: new Uint32Array([0, 2, 1, 1, 2, 3]) };
}

/** The Rich lip's fragment program as three would build it from `material`. */
function richProgram(lip: LipSheetMesh, slab: boolean): { fragmentShader: string; uniforms: Record<string, unknown> } {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  (slab ? lip.richSlabMaterial : lip.richMaterial).onBeforeCompile(shader as never, undefined as never);
  return shader;
}

describe('the thrown sheet as a slab (?lipShade=slab, the wedge round)', () => {
  it('reads the switch: slab, else off', () => {
    expect(lipShadeSwitch('?lipShade=slab')).toEqual({ lipShade: 'slab' });
    expect(lipShadeSwitch('?lipShade=SLAB ')).toEqual({ lipShade: 'slab' });
    expect(lipShadeSwitch('?lipShade=on')).toEqual({});
    expect(lipShadeSwitch('')).toEqual({});
  });

  it('draws the thrown sheet with the look\'s own material when off, and the slab only when on, in either look', () => {
    for (const look of ['classic', 'rich'] as const) {
      const lip = new LipSheetMesh();
      lip.setLook(look);
      const base = lip.mesh.material;
      const { points, triangles } = thrownSheet();
      lip.showTriangles(points, 4, 4, triangles, 2);
      expect(lip.mesh.material).toBe(base);
      lip.setShade(true);
      lip.showTriangles(points, 4, 4, triangles, 2);
      expect(lip.mesh.material).not.toBe(base);
      if (look === 'rich') expect(lip.mesh.material).toBe(lip.richSlabMaterial);
      const slab = lip.mesh.material;
      lip.setLook(look);
      expect(lip.mesh.material).toBe(slab);
      // The same triangles either way: the switch changes drawing only.
      expect(Array.from(lip.mesh.geometry.getIndex()!.array)).toEqual(Array.from(triangles));
      // A parcels lip afterwards draws as before.
      const { parcels, count } = strips({ column: 4, launchTime: 1 });
      lip.update(parcels, count, 1);
      expect(lip.mesh.material).toBe(base);
    }
  });

  it('blends the slab so the drawn background comes through: dst (1 - alpha) plus the sheet\'s own light', () => {
    const lip = new LipSheetMesh();
    expect(lip.richMaterial.blending).not.toBe(CustomBlending);
    const slab = lip.richSlabMaterial;
    expect([slab.blending, slab.blendSrc, slab.blendDst]).toEqual([CustomBlending, OneFactor, OneMinusSrcAlphaFactor]);
    expect([slab.transparent, slab.depthWrite]).toEqual([true, false]);
  });

  it('builds the slab program from the Rich lip\'s, with only its body, fog and haze changed', () => {
    for (const haze of ['off', 'pixel', 'vertex'] as const) {
      setHazeLand(haze);
      const lip = new LipSheetMesh();
      const off = richProgram(lip, false);
      const on = richProgram(lip, true);
      expect(off.fragmentShader).toContain('diffuseColor.a = mix( max( 0.55, 1.0 - exp( -4.0 * vLipThickness ) ), 0.97, vLipFoam );');
      expect(on.fragmentShader).not.toContain('-4.0 * vLipThickness');
      expect(on.fragmentShader).not.toContain('lipSkyward');
      expect(on.fragmentShader).toContain('diffuseColor.a = mix( 1.0 - lipKept, 0.97, vLipFoam );');
      expect(off.fragmentShader).toContain('#include <fog_fragment>');
      expect(on.fragmentShader).not.toContain('#include <fog_fragment>');
      expect(on.fragmentShader).toContain('fogColor * gl_FragColor.a');
      if (haze !== 'off') expect(on.fragmentShader).toMatch(/[hH]azeLand\.rgb \* gl_FragColor\.a/);
      expect(Object.keys(on.uniforms)).toEqual(Object.keys(off.uniforms));
    }
    setHazeLand({ on: true, route: undefined });
    // Three's fog chunk still has the line the slab's fog rewrites.
    expect(ShaderChunk.fog_fragment).toContain('mix( gl_FragColor.rgb, fogColor, fogFactor )');
  });

  it('lets a real lip\'s light through: the pool\'s 0.6 m slab is mostly glass, a grazing one a mirror', () => {
    const pool = SPOT_OPTICS.pool;
    // Face on: e^{-ct} over 0.6 m of the pool's water (c about 0.39, 0.11, 0.06 per m) through two faces.
    expect(lipSlabKept(pool, 0.6, 1)).toBeGreaterThan(0.85);
    expect(lipSlabKept(pool, 0.6, 1)).toBeLessThan(0.95);
    // Thicker keeps less; murkier water keeps less; grazing, Fresnel takes it.
    expect(lipSlabKept(pool, 1.4, 1)).toBeLessThan(lipSlabKept(pool, 0.6, 1));
    expect(lipSlabKept({ turbidity: 2, bedAlbedo: [0.42, 0.36, 0.24] }, 0.6, 1)).toBeLessThan(0.4);
    expect(lipSlabKept(pool, 0.6, 0.02)).toBeLessThan(0.2);
    // No water, no loss but the faces'.
    expect(lipSlabKept(pool, 0, 1)).toBeCloseTo((1 - 0.0204) ** 2, 3);
  });
});


describe('Wave Pool surf curl', () => {
  it('carries the rim around each curl without moving any of the triangles the rider meets', () => {
    const lip = new LipSheetMesh();
    const rows = POOL_CURL_ROWS;
    const points = new Float32Array(2 * rows * 4);
    const triangles = new Uint32Array(6 * (rows - 1));
    for (let i = 0; i < rows; i++) {
      const t = i * Math.PI / (rows - 1);
      for (let x = 0; x < 2; x++) points.set([x, Math.sin(t), Math.cos(t), 0.18], 4 * (x * rows + i));
      if (i + 1 < rows) triangles.set([i, rows + i, i + 1, rows + i, rows + i + 1, i + 1], 6 * i);
    }
    const show = (time = 0) => lip.showTriangles(points, 2 * rows, 4, triangles, triangles.length / 3, time);
    const geometry = lip.mesh.geometry;
    lip.setLook('rich');
    lip.setShade(true);
    show();
    const base = geometry.getAttribute('position').array;
    expect(geometry.hasAttribute('lipEdge')).toBe(false);
    lip.setShade(true, true);
    show();
    expect(geometry.getAttribute('position').array).toEqual(base);
    expect(geometry.getIndex()!.array).toEqual(triangles);
    const drops = lip.mesh.getObjectByName('lip-droplets') as Points;
    expect(drops.visible).toBe(true);
    const count = drops.geometry.drawRange.count;
    expect(count).toBeGreaterThan(0);
    const cloud = drops.geometry.getAttribute('position');
    const before = cloud.getZ(0);
    for (let i = 0; i < count; i++) {
      expect(Math.abs(cloud.getX(i) - 0.5)).toBeLessThan(0.8);
      expect(Math.abs(cloud.getY(i))).toBeLessThan(0.16);
      expect(Math.abs(cloud.getZ(i) - 1)).toBeLessThan(0.35);
    }
    const distance = geometry.getAttribute('lipEdge');
    for (const start of [0, rows]) {
      expect(distance.getX(start)).toBe(0);
      expect(distance.getX(start + rows - 1)).toBeCloseTo(Math.PI, 2);
      expect(distance.getZ(start)).toBeCloseTo(Math.PI, 2);
      expect(distance.getZ(start + rows - 1)).toBe(0);
    }
    // The same shape a quarter tile later: the free edge stays, the water moves.
    show(0.25 * LIP_TILE_LENGTH / POOL_CURL_SPEED);
    const moved = geometry.getAttribute('lipEdge');
    expect(cloud.getZ(0)).not.toBe(before);
    expect(moved.getX(0)).toBe(0);
    expect(moved.getY(0) - distance.getY(0)).toBeCloseTo(-0.25, 6);
    show();
    expect(cloud.getZ(0)).toBe(before);
    // A thinning, downward-turning root is still anchored. Only the tip sprays.
    for (const index of [rows - 1, 2 * rows - 1]) {
      points[index * 4 + 3] *= 0.16;
      points[index * 4 + 1] = 0.22;
    }
    show();
    expect(geometry.getAttribute('lipEdge').getZ(rows - 1)).toBe(0);
    expect(drops.geometry.drawRange.count).toBe(count);
    for (let i = 0; i < count; i++) expect(cloud.getZ(i)).toBeGreaterThan(0.65);
    const calls: number[][] = [];
    const wave = { closureAt(x: number, z: number, time: number) {
      calls.push([x, z, time]);
      return Math.min(1, time + x * 0.25);
    } };
    for (const look of ['classic', 'rich'] as const) {
      lip.setLook(look);
      calls.length = 0;
      lip.showTriangles(points, 2 * rows, 4, triangles, triangles.length / 3, 0.5, wave);
      expect(calls).toEqual([[0, -1, 0.5], [1, -1, 0.5]]);
      const foam = geometry.getAttribute('foam');
      for (let i = 0; i < rows; i++) {
        expect(foam.getX(i)).toBe(0.5);
        expect(foam.getX(i + rows)).toBe(0.75);
      }
    }
    expect(drops.geometry.drawRange.count).toBeGreaterThan(count);
    expect(geometry.getAttribute('position').getZ(rows - 1)).toBe(-1);
    lip.showTriangles(points, 2 * rows, 4, triangles, triangles.length / 3, 1, wave);
    expect(drops.visible).toBe(false);
    expect(drops.geometry.drawRange.count).toBe(0);
    lip.showTriangles(points, 0, 4, triangles, 0);
    expect(drops.visible).toBe(false);
    show();
    lip.setShade(true);
    show();
    expect(drops.visible).toBe(false);
    expect(geometry.hasAttribute('lipEdge')).toBe(false);
    lip.dispose();
  });

  it('spreads foam through the interior of each closing sheet when concurrent waves fill the pool', () => {
    const lip = new LipSheetMesh();
    lip.setLook('rich');
    lip.setShade(true, true);
    // Interleave three sheets with 40 spans each. The finite budget needs
    // to reach both the falling tip and the interior across all three waves.
    const curtain = new PoolCurtain();
    const sections = Array.from({ length: 41 * 3 }, (_, i) => ({
      id: i % 3, x: Math.floor(i / 3) * 0.24, y: 1.35, z: (i % 3) * 50,
      height: 1.8, age: 1.45, speed: 5,
    }));
    curtain.update(1.45, sections);
    const points = new Float32Array(4 * sections.length * POOL_CURL_ROWS);
    const triangles = new Uint32Array(6 * sections.length * (POOL_CURL_ROWS - 1));
    const sheet = curtain.writeSheet(points, triangles);
    lip.showTriangles(points, sheet.points, 4, triangles, sheet.triangles, 1.45, { closureAt: () => 0.58 });
    const drops = (lip.mesh.getObjectByName('lip-droplets') as Points).geometry;
    const cloud = drops.getAttribute('position');
    const drop = drops.getAttribute('drop');
    expect(drops.drawRange.count).toBeLessThanOrEqual(cloud.count);
    const seen = new Set<string>();
    for (let i = 0; i < drops.drawRange.count; i++) {
      if (drop.getX(i) < 0.05 || drop.getY(i) < 0.1) continue;
      const x = cloud.getX(i), y = cloud.getY(i);
      if (x > 0.6 && x < 9) continue;
      const wave = Math.round(cloud.getZ(i) / 50);
      const side = x < 1 ? 'left' : 'right';
      if (y < 0) seen.add(wave + side + 'tip');
      const distance = cloud.getZ(i) - wave * 50;
      if (distance > 0.55 && distance < 2.45) seen.add(wave + side + 'body');
    }
    for (const id of [0, 1, 2]) {
      for (const side of ['left', 'right']) {
        expect(seen).toContain(id + side + 'tip');
        expect(seen).toContain(id + side + 'body');
      }
    }
    lip.dispose();
  });

  it('shares the water’s foam level and filtered ripples only on the opt-in slab, including a cached switch back', () => {
    const lip = new LipSheetMesh();
    const before = foamAlbedoMode.value;
    const key = () => lip.richSlabMaterial.customProgramCacheKey();
    try {
      const base = richProgram(lip, true).fragmentShader;
      const baseKey = key();
      lip.setShade(true, true);
      const full = richProgram(lip, true);
      expect(full.fragmentShader).toContain('mix( lipScatter, lipWhite, lipFroth )');
      expect(full.fragmentShader).toContain('float lipDistance = vLipEdge.x;');
      expect(full.fragmentShader).toContain('lipFroth = mix( lipFroth, lipBubbles, max( lipClosure, 0.86 * lipImpact ) )');
      expect(full.fragmentShader).toContain('lipCoverage *= 1.0 - smoothstep( 0.48, 0.995, lipBlend )');
      expect(full.fragmentShader).toContain('lipLine.z');
      expect(full.fragmentShader).toContain('lipCoverage *= lipRoot;');
      expect(base).not.toContain('lipRoot');
      expect(full.fragmentShader).not.toContain('lipSlope.x +=');
      expect(full.fragmentShader).toContain('gl_FragColor *= lipCoverage;');
      expect(full.fragmentShader).toContain('waterGlitterCover = lipFroth;');
      expect(full.fragmentShader).toContain('lipGlow = ( 1.0 - lipFroth )');
      expect(full.fragmentShader).toContain('lipVariance');
      expect(full.uniforms.waterRippleMap).toEqual({ value: rippleTexture() });
      for (const enabled of [true, false]) {
        setFoamAlbedo(enabled);
        expect(full.uniforms.lipFreshFoam).toEqual({ value: foamAlbedoColour() });
      }
      const fullKey = key();
      expect(fullKey).not.toBe(baseKey);
      expect(richProgram(lip, false).fragmentShader).not.toContain('lipFroth');
      lip.setShade(true);
      const restored = richProgram(lip, true);
      expect(key()).toBe(baseKey);
      expect(restored.fragmentShader).toBe(base);
      expect(restored.uniforms.lipFreshFoam).toBe(full.uniforms.lipFreshFoam);
    } finally {
      setFoamAlbedo(before);
      lip.dispose();
    }
  });
});
