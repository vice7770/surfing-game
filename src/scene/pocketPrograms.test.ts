import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { describe, expect, it } from 'vitest';
import { EdgeBand } from './EdgeBand';
import { FarFieldOcean } from './FarFieldOcean';
import { RollerFrontMesh } from './RollerFrontMesh';
import { SpillingCurlMesh } from './SpillingCurlMesh';
import { WaterSurface, type SurfaceSource } from './WaterSurface';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import { TUBE_CAPACITY, TUBE_STRIDE } from '../wave/tubeTable';
import { pocketLook } from './water/pocketGlsl';
import type { WaterLook } from './water/waterLook';

/**
 * The Canyon's steep pocket in the programs (`?canyonPocket=on`): built without it, every program is what it was (no line
 * of it, the same key), and with it the water, its roller's front and its curl are drawn through the map with no texture
 * more. `PRINT_PROGRAMS=<file>` writes each off program's hash there, to compare with another revision's (run this file there).
 */
function compiled(material: Material): { vertex: string; fragment: string; key: string } {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const samplers = (program: { vertex: string; fragment: string }) =>
  new Set([...`${program.vertex}\n${program.fragment}`.matchAll(/\buniform\s+(?:highp\s+)?[iu]?sampler\w+\s+(\w+)/g)].map((match) => match[1])).size;

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
/** The Canyon's source: cubic, its tubes, its roller and its rock floor's cover. */
const canyon: SurfaceSource = {
  grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {},
  tubeColumnWidth: 1, writeTubes: (into) => (into.fill(0, 0, TUBE_CAPACITY * TUBE_STRIDE), 0),
  rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1, writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
  writeBedCover: (into) => into.fill(0),
};

function programs(source: SurfaceSource): Record<string, { vertex: string; fragment: string; key: string }> {
  const out: Record<string, { vertex: string; fragment: string; key: string }> = {};
  for (const look of ['classic', 'rich'] as WaterLook[]) {
    const water = new WaterSurface(source);
    water.setLook(look);
    const far = new FarFieldOcean();
    far.setLook(look);
    out[`water ${look}`] = compiled(water.mesh.material);
    out[`edge band ${look}`] = compiled(new EdgeBand(water, far).mesh.material);
    if (look === 'rich') {
      out['roller front'] = compiled(new RollerFrontMesh(water.materialUniforms).mesh.material as Material);
      const curl = new SpillingCurlMesh(water.materialUniforms);
      curl.setLook?.(look);
      out['curl'] = compiled(curl.mesh.material as Material);
    }
  }
  return out;
}

describe('the steep pocket in the water\'s programs', () => {
  it('leaves every program without it as it was: no line of it, the same key', () => {
    const off = programs(canyon);
    for (const [name, program] of Object.entries(off)) {
      expect(`${program.vertex}${program.fragment}`.toLowerCase(), name).not.toContain('pocket');
      expect(program.key, name).not.toContain('pocket');
      if (process.env.PRINT_PROGRAMS) appendFileSync(process.env.PRINT_PROGRAMS, `program ${name} ${createHash('sha256').update(`${program.key}\n${program.vertex}\n${program.fragment}`).digest('hex').slice(0, 16)}\n`);
    }
  });

  it('draws the water, the roller\'s front and the curl through the map with it, and takes no texture more', () => {
    const off = programs(canyon);
    pocketLook.on = true;
    try {
      const on = programs({ ...canyon, writePocket: (into) => into.fill(0) });
      for (const name of ['water classic', 'water rich', 'edge band classic', 'edge band rich', 'roller front', 'curl']) {
        expect(on[name].vertex, name).toContain('pocketShift(');
        expect(on[name].key, name).toContain('-pocket');
        expect(samplers(on[name]), name).toBe(samplers(off[name]));
      }
      // The Rich water: its vertex lifted to the smoothed height and moved, its pixel's normal carried through the map once.
      const rich = on['water rich'];
      expect(rich.vertex).toContain('transformed.z += vPocketShift;');
      expect(rich.vertex.split('vec4 pocketAt = pocketShift( waterXZ );').length).toBe(2);
      expect(rich.fragment.split('waterSurfaceSample.yz = pocketSlope( pocketAt, waterSurfaceSample.yz );').length).toBe(2);
      expect(on['roller front'].vertex).toContain('transformed.z += pocketShift( vec2( rfX, rfZ0 ) ).x;');
      expect(on['curl'].vertex).toContain('transformed.z += pocketShift( vWaterWorld.xz ).x;');
    } finally {
      pocketLook.on = false;
    }
  });
});
