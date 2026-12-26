import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { ShaderLib, ShaderMaterial, type Material, type Mesh, type WebGLProgramParametersWithUniforms } from 'three';
import { describe, expect, it } from 'vitest';
import { EdgeBand } from './EdgeBand';
import { FarFieldOcean } from './FarFieldOcean';
import { RollerFrontMesh } from './RollerFrontMesh';
import { SpillingCurlMesh } from './SpillingCurlMesh';
import { WaterSurface, type SurfaceSource } from './WaterSurface';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import { TUBE_CAPACITY, TUBE_STRIDE } from '../wave/tubeTable';
import { pocketLook } from './water/pocketGlsl';
import { setFaceLight } from './water/faceLight';
import { setFoamSlide, withFoamSlide } from './water/foamSlide';
import { glitterMode, setGlitter } from './water/glitter';
import { ON_STRIP, steepLook } from './water/steepGlsl';
import { applyWaterMoodConfig } from './water/waterMood';
import type { WaterLook } from './water/waterLook';
import { SPOT_OPTICS } from './waterOptics';

/**
 * The Canyon's steep pocket in the programs (`?canyonPocket=on`): built without it, every program is what it was (no line
 * of it, the same key), and with it the water, its roller's front and its curl are drawn through the map with no texture
 * more. `PRINT_PROGRAMS=<file>` writes each off program's hash there, to compare with another revision's (run this file there).
 */
function compiled(material: Material): { vertex: string; fragment: string; key: string } {
  const whole = material instanceof ShaderMaterial ? material : ShaderLib.physical;
  const shader = { uniforms: {}, vertexShader: whole.vertexShader, fragmentShader: whole.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

/**
 * The names starting as `ours` that a program uses where they are not declared: outside the block that declares them, or
 * not at all. Vitest has no GPU, and a program that fails to compile leaves its mesh undrawn with only a console line.
 */
function undeclared(program: string, ours: RegExp): string[] {
  const code = program.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' ');
  const scopes = [new Set([...code.matchAll(/#define\s+(\w+)/g)].map((match) => match[1]))];
  const missing = new Set<string>();
  // What the parentheses before a block declare (a function's parameters, a loop's counter) belongs to that block.
  let pending: string[] = [];
  let depth = 0, declaring = -1, before = '';
  for (const [token] of code.matchAll(/[A-Za-z_]\w*|\S/g)) {
    const declares = /^(void|float|int|uint|bool|[iub]?vec[234]|mat[234]|[iu]?sampler\w+)$/.test(before) || (before === ',' && declaring === depth);
    if (token === '{') { scopes.push(new Set(pending)); pending = []; declaring = -1; }
    else if (token === '}') { scopes.pop(); declaring = -1; }
    else if (token === '(') depth += 1;
    else if (token === ')') depth -= 1;
    else if (token === ';') { declaring = -1; if (depth === 0) pending = []; }
    else if (/^[A-Za-z_]/.test(token) && before !== '.') {
      if (declares) { if (depth > 0) pending.push(token); else scopes[scopes.length - 1].add(token); declaring = depth; }
      else if (ours.test(token) && !pending.includes(token) && !scopes.some((scope) => scope.has(token))) missing.add(token);
    }
    before = token;
  }
  return [...missing];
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
    // Over a sea with a steep face: its first picture has the wall's part in the programs, and the strip has one of its own.
    water.update();
    out[`water ${look}`] = compiled(water.mesh.material);
    const strip = water.mesh.children.find((child) => child.name === 'steep face') as Mesh | undefined;
    if (strip && look === 'rich') out['the wall'] = compiled((strip.material as Material[])[0]);
    out[`edge band ${look}`] = compiled(new EdgeBand(water, far).mesh.material);
    if (look === 'rich') {
      const front = new RollerFrontMesh(water.materialUniforms);
      out['roller front'] = compiled(front.mesh.material as Material);
      out['foam clumps'] = compiled((front.mesh.children[0] as Mesh).material as Material);
      const curl = new SpillingCurlMesh(water.materialUniforms);
      curl.setLook?.(look);
      out['curl'] = compiled(curl.mesh.material as Material);
      out['lip mist'] = compiled((curl.mesh.children[0] as Mesh).material as Material);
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
      expect(`${program.vertex}${program.fragment}${program.key}`, name).not.toMatch(/steep[A-Z]|vSteep|-steep/);
      if (process.env.PRINT_PROGRAMS) appendFileSync(process.env.PRINT_PROGRAMS, `program ${name} ${createHash('sha256').update(`${program.key}\n${program.vertex}\n${program.fragment}`).digest('hex').slice(0, 16)}\n`);
    }
  });

  it('draws the water, the roller\'s front and the curl through the map with it, and takes no texture more', () => {
    const off = programs(canyon);
    pocketLook.on = true;
    try {
      const on = programs({ ...canyon, writePocket: (into) => into.fill(0) });
      expect(Object.keys(on).sort()).toEqual(['curl', 'edge band classic', 'edge band rich', 'foam clumps', 'lip mist', 'roller front', 'water classic', 'water rich']);
      for (const name of Object.keys(on)) {
        expect(on[name].vertex, name).toContain('pocketShift(');
        expect(on[name].key, name).toContain('-pocket');
        expect(samplers(on[name]), name).toBe(samplers(off[name]));
      }
      // The Rich water: its vertex lifted to the smoothed height and moved, its pixel's normal carried through the map once.
      const rich = on['water rich'];
      expect(rich.vertex).toContain('transformed.z += vPocketShift;');
      expect(rich.vertex.split('vec4 pocketAt = pocketShift( waterXZ );').length).toBe(2);
      expect(rich.fragment.split('waterSurfaceSample.yz = pocketSlope( pocketAt, waterSurfaceSample.yz );').length).toBe(2);
      expect(on['roller front'].vertex).toContain('rfPocketShift = pocketShift( vec2( rfX, rfZ0 ) ).x;');
      expect(on['roller front'].vertex).toContain('transformed.z += rfPocketShift;');
      expect(on['curl'].vertex).toContain('transformed.z += pocketShift( vWaterWorld.xz ).x;');
    } finally {
      pocketLook.on = false;
    }
  });

  it('declares what it uses where it uses it, with the map and without', () => {
    // As it was at the steep pocket's first checkpoint: the front's place, known only inside the block that builds a patch.
    expect(undeclared('void main() { if ( on ) { float rfX = 1.0; } z += pocketShift( vec2( rfX ) ); }', /^(rf|pocket)/)).toEqual(['pocketShift', 'rfX']);
    expect(undeclared('float rfAt( float rfX ) { for ( int rfN = 0; rfN < 4; rfN ++ ) { float rfA = 1.0, rfB = rfA; } return rfX; }', /^rf/)).toEqual([]);
    const ours = /^(rf[A-Z]|vRf|pocket|vPocket)/;
    for (const on of [false, true]) {
      pocketLook.on = on;
      try {
        for (const [name, program] of Object.entries(programs(on ? { ...canyon, writePocket: (into) => into.fill(0) } : canyon))) {
          expect(undeclared(program.vertex, ours), `${name} vertex, pocket ${on ? 'on' : 'off'}`).toEqual([]);
          expect(undeclared(program.fragment, ours), `${name} fragment, pocket ${on ? 'on' : 'off'}`).toEqual([]);
        }
      } finally {
        pocketLook.on = false;
      }
    }
  });
});

describe('the steep face in the water\'s programs', () => {
  const steep: SurfaceSource = { ...canyon, writeSteep: (into) => into.fill(0) };
  const withSteep = () => {
    steepLook.on = true;
    try { return programs(steep); } finally { steepLook.on = false; }
  };

  it('is in the Rich water and in what lies on it, and takes no texture more', () => {
    const off = programs(canyon), on = withSteep();
    for (const name of Object.keys(on)) expect(samplers(on[name]), name).toBe(samplers(off[name === 'the wall' ? 'water rich' : name]));
    for (const name of ['water rich', 'roller front', 'foam clumps', 'curl', 'lip mist']) {
      expect(on[name].key, name).toBe(`${off[name].key}-steep`);
      expect(on[name].vertex, name).toContain('uniform vec4 steepLane[');
    }
    // The sea's meshes leave the strip its place, and are never it.
    const sea = on['water rich'], wall = on['the wall'];
    expect(sea.vertex).toContain('const bool onSteep = false;');
    // The savings for the rest of the sea find their place by these two lines.
    expect(sea.fragment).toContain('if ( steepShown > 0.5 && true && steepHole( vSteepOwn ) ) discard;');
    expect(sea.fragment).toContain('if ( false && steepOther( ');
    expect(sea.fragment).not.toMatch(new RegExp(`vPatch [<>] ${ON_STRIP}`));
    // The wall: the strip's own vertices, and its pixels' slope from the strip. Of two strips over the same water one draws it.
    expect(wall.key).toBe(`${off['water rich'].key}-steep-wall`);
    expect(wall.vertex).toContain('const bool onSteep = true;');
    expect(wall.vertex).toContain('transformed = steepDrawn ? steepAt :');
    // Before that: an eye over the water sees none of the strip's underside. The sea's program knows nothing of it.
    expect(wall.fragment).toContain('uniform float steepOver;');
    expect(wall.fragment).toContain(`if ( steepOver > 0.5 && ! gl_FrontFacing ) discard;\nif ( 4.0 > ${ON_STRIP} && steepOther( int( steepWhose - ${ON_STRIP} ), vSteepOwn ) ) discard;`);
    expect(sea.vertex + sea.fragment).not.toContain('steepOver');
    expect(wall.fragment.split('vSteepNormal.xz').length).toBe(2);
    expect(wall.fragment.match(/\bvPatch\b/g)).toHaveLength(2);
    expect(on['roller front'].vertex).toContain('rfSteepBy = steepMove( vec2( rfX, rfZ0 ), rfWater.x );');
    // The Classic water has no strip: its program is as it was.
    expect(on['water classic'].vertex).toBe(off['water classic'].vertex);
    expect(on['water classic'].fragment).toBe(off['water classic'].fragment);
  });

  it('takes the big-wave light (`?waterMood=bold`) by the angle its ripples lean, and keeps it where one leans over', () => {
    const glitter = { ...glitterMode };
    setFaceLight('midday');
    setGlitter({ on: true });
    applyWaterMoodConfig({ waterMood: 'bold' });
    try {
      const off = programs(canyon)['water rich'], both = withSteep(), sea = both['water rich'], on = both['the wall'];
      expect(off.fragment).toContain('float moodBend = ');
      expect(off.fragment).not.toMatch(/steep[A-Z]|vSteep/);
      expect(on.fragment).toContain(`( 4.0 > ${ON_STRIP} && faceDirection > 0.0 ? 0.0 : -1.0 );`);
      expect(sea.fragment).toContain('( false && faceDirection > 0.0 ? 0.0 : -1.0 );');
      expect(on.fragment.split('float moodTurn = ').length).toBe(2);
      // The eye's way to a point of the strip is the way to where it stands.
      expect(on.vertex).toContain('vec3 moodV = normalize( cameraPosition - ( onSteep ? steepAt : vWaterWorld ) );');
      expect(off.vertex).toContain('vec3 moodV = normalize( cameraPosition - vWaterWorld );');
      // The strip mirrors no wall that the sea has elsewhere; toward its edges and off it (weight 0) the mirror is as it was.
      expect(off.fragment.split('moodHidden( moodAway,')).toHaveLength(2);
      expect(on.fragment.split('( 1.0 - vSteepWeight ) * moodHidden( moodAway,')).toHaveLength(2);
      const ours = /^(steep|vSteep|onSteep|moodBend|moodTurn)/;
      for (const program of [on, sea]) {
        expect(undeclared(program.vertex, ours)).toEqual([]);
        expect(undeclared(program.fragment, ours)).toEqual([]);
      }
    } finally {
      applyWaterMoodConfig(undefined);
      setGlitter(glitter);
      setFaceLight('off');
    }
  });

  it('and `?foamSlide=mixed` both find their lines, in the owner\'s foam too', () => {
    const second = (phase: string) => `float coverB = ${phase}p - flow * b * FOAM_FLOW_PERIOD`, phases = ['foamPhaseCover( foam, ', 'waterFreshPhase( lace, edge, '];
    const water = (source: SurfaceSource, mixed: boolean, live: boolean) => {
      setFoamSlide(mixed);
      const surface = new WaterSurface(source);
      surface.setLook('rich');
      if (live) { surface.setOptics(SPOT_OPTICS.canyon); surface.setFoamLace(true); }
      surface.update();
      const program = compiled(surface.mesh.material);
      surface.dispose();
      return program;
    };
    try {
      for (const live of [false, true]) {
        const plain = water(canyon, true, live);
        steepLook.on = true;
        const off = water(steep, false, live), on = water(steep, true, live);
        steepLook.on = false;
        for (const phase of phases) {
          expect(off.fragment.split(second(phase))).toHaveLength(2);
          expect(on.fragment).not.toContain(second(phase));
          expect(on.fragment.split(`float coverB = ${phase}carried`)).toHaveLength(2);
        }
        // Neither takes a line from the other: the mixed foam put into the strip's finished program is the program with both.
        expect(withFoamSlide(off.fragment)).toBe(on.fragment);
        expect(on.vertex).toBe(off.vertex);
        expect(on.fragment).toContain('steepHole( vSteepOwn ) ) discard;');
        expect(on.fragment.split('vSteepNormal.xz')).toHaveLength(2);
        expect(plain.fragment).not.toMatch(/steep[A-Z]|vSteep/);
        expect(off.key.includes('-lace')).toBe(live);
        expect(off.key).not.toContain('-foam-slide');
        expect(on.key).toBe(`${plain.key}-steep`);
        expect(plain.key).toContain('-foam-slide');
      }
    } finally {
      steepLook.on = false;
      setFoamSlide(false);
    }
  });

  it('declares what it uses where it uses it', () => {
    const ours = /^(rfSteep|steep|vSteep|onSteep|vPatch|vWaterSkirt)/;
    for (const [name, program] of Object.entries(withSteep())) {
      expect(undeclared(program.vertex, ours), `${name} vertex`).toEqual([]);
      expect(undeclared(program.fragment, ours), `${name} fragment`).toEqual([]);
    }
  });
});
