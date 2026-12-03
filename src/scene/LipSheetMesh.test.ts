import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderChunk, ShaderLib } from 'three';
import { describe, expect, it } from 'vitest';
import { LIP_STRIDE } from '../wave/SurfZoneRunner';
import { LipSheetMesh, buildLipSheet, lipShadeSwitch } from './LipSheetMesh';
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
    expect(lipSlabKept(SPOT_OPTICS.beach, 0.6, 1)).toBeLessThan(0.4);
    expect(lipSlabKept(pool, 0.6, 0.02)).toBeLessThan(0.2);
    // No water, no loss but the faces'.
    expect(lipSlabKept(pool, 0, 1)).toBeCloseTo((1 - 0.0204) ** 2, 3);
  });
});

