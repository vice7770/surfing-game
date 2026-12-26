import { readFileSync } from 'node:fs';
import {
  BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, ShaderLib, type Material, type Object3D, type ShaderMaterial, type Texture, type Vector2, type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS } from '../../wave/steepMap';
import { SPOT_OPTICS, beamAttenuation, deepReflectance, diffuseAttenuation, refractedCosine, schlickFresnel, transmittance, type Point3 } from '../waterOptics';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { DEFAULT_COLORS, dressMaterial, wetMaterial } from '../character/surferMaterial';
import { applyLookSwitches, lookSwitchState, lookSwitches, seeThroughKey, seeThroughSmooth, seeThroughSwitch, setLookSwitch, setSeeThroughSmooth } from './lookSwitches';
import { PLUME_DENSITY } from './richWaterGlsl';
import { steepLook } from './steepGlsl';
import {
  RADIANCE_FACTOR, SEE_THROUGH_KNOBS, SLOW_ATTENUATION, SMOOTH_SAMPLES, SeeThroughLayer, apparentDepth, bendBehindFace, bendPoint, layerFragment, layerFragmentSmooth,
  layerVertex, layerVertexSmooth, seeThroughAttenuation, seeThroughComposite, seeThroughFragmentPars, seeThroughSmoothFragmentPars, skinInWater, submergedLight,
  submergedPath, wallUnder, withSeeThrough, type DrawnWater,
} from './seeThrough';

const canyon = SPOT_OPTICS.canyon;
/** The behind camera sees the rider about 22° below the horizontal; the side camera about 7° (the brief). */
const cosAt = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { fragment: shader.fragmentShader, vertex: shader.vertexShader, key: material.customProgramCacheKey(), uniforms: shader.uniforms };
}

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const cubic: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const roller: SurfaceSource = {
  ...cubic, rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1,
  writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
};

describe("round G6's see-through water (`?seeThrough=on`)", () => {
  afterEach(() => applyLookSwitches(undefined));

  it('fades with the advisor\'s numbers at 22° (the behind camera), with c on the way up', () => {
    const c = beamAttenuation(canyon);
    expect(c.map((v) => +v.toFixed(3))).toEqual([1.393, 1.109, 1.062]);
    const at = (depth: number) => transmittance(canyon, submergedPath(depth, cosAt(22))).map((v) => +v.toFixed(2));
    expect(at(0.3)).toEqual([0.56, 0.63, 0.64]);
    expect(at(0.6)).toEqual([0.31, 0.4, 0.41]);
    expect(at(1)).toEqual([0.14, 0.21, 0.23]);
    // s = d / cos θₜ, cos θₜ = √(1 − sin²θᵢ / n²).
    expect(submergedPath(0.3, cosAt(22))).toBeCloseTo(0.3 / refractedCosine(cosAt(22)), 12);
  });

  it('shows a point raised: apparent / true depth 0.14 / 0.28 / 0.39 / 0.49 / 0.63 at 7 / 15 / 22 / 30 / 45°, 0.75 straight down', () => {
    expect([7, 15, 22, 30, 45, 90].map((deg) => +apparentDepth(1, cosAt(deg)).toFixed(2))).toEqual([0.14, 0.28, 0.39, 0.49, 0.63, 0.75]);
    // At 22° a hand 0.5 m down looks 0.2 m down; at 7°, 7 cm.
    expect(apparentDepth(0.5, cosAt(22))).toBeCloseTo(0.2, 1);
    expect(apparentDepth(0.5, cosAt(7))).toBeCloseTo(0.07, 2);
    expect(apparentDepth(0, cosAt(22))).toBe(0);
  });

  it('bends with one recompute to within 5 mm of the exact refraction at the behind camera, d ≤ 1 m', () => {
    // Exact: the point P at depth d under a flat surface y = 0, the camera at height h and horizontal range r. The ray
    // enters at x (Snell), and the apparent point is where the air ray, continued, meets P's vertical... the image a
    // renderer draws is the bent point on the camera's ray through the entry, here taken at the vertical through P.
    const camera = { x: 0, y: 2.6, z: 0 };
    for (const range of [2.6, 6.5, 14]) {
      for (const depth of [0.1, 0.3, 0.6, 1]) {
        // Solve the entry point x along the range by bisection: sin θᵢ = n sin θₜ.
        let lo = 0;
        let hi = range;
        for (let k = 0; k < 80; k += 1) {
          const x = (lo + hi) / 2;
          const sinI = x / Math.hypot(x, camera.y);
          const sinT = (range - x) / Math.hypot(range - x, depth);
          if (sinI > 1.333 * sinT) hi = x; else lo = x;
        }
        const entry = (lo + hi) / 2;
        // The air ray continued past the entry, at P's horizontal position: its height is the apparent point's.
        const exact = (camera.y / entry) * (range - entry);
        const bent = bendPoint(camera, { x: range, y: -depth, z: 0 }, depth);
        expect(Math.abs(-bent.point.y - exact), `${range} m, ${depth} m`).toBeLessThanOrEqual(0.005);
      }
    }
  });

  it('composites T·k·L + (1 − T)·L∞, the 0.55 the default, and fades to the deep water', () => {
    expect(RADIANCE_FACTOR).toBeCloseTo(0.55, 2);
    expect(SEE_THROUGH_KNOBS).toEqual({ radiance: RADIANCE_FACTOR, slow: 0 });
    const deep = deepReflectance(canyon);
    const c = beamAttenuation(canyon);
    expect(seeThroughComposite([0.4, 0.3, 0.2], 0, c, deep, 4)).toEqual([0.4 * RADIANCE_FACTOR, 0.3 * RADIANCE_FACTOR, 0.2 * RADIANCE_FACTOR]);
    const gone = seeThroughComposite([0.4, 0.3, 0.2], 40, c, deep, 4);
    for (const i of [0, 1, 2]) expect(gone[i]).toBeCloseTo(deep[i] * 4, 9);
    // The slower attenuation, 1.5 K: about 6× slower than c in green.
    const slow = seeThroughAttenuation(c, diffuseAttenuation(canyon), 0, 1);
    expect(slow[1]).toBeCloseTo(SLOW_ATTENUATION * diffuseAttenuation(canyon)[1], 12);
    expect(c[1] / slow[1]).toBeGreaterThan(5.5);
    // Inside the break: c + 15·air.
    expect(seeThroughAttenuation(c, diffuseAttenuation(canyon), 0.1)[0]).toBeCloseTo(c[0] + PLUME_DENSITY * 0.1, 12);
    // (1 − F) multiplies T in the program's own Fresnel: Schlick at 22° is about 0.11.
    expect(schlickFresnel(cosAt(22))).toBeCloseTo(0.11, 2);
  });

  it('lights a submerged face with the refracted sun and the sky from above; an underside falls dark', () => {
    const K = diffuseAttenuation(canyon);
    const deep = deepReflectance(canyon);
    const sun = { x: 0, y: Math.sin(Math.PI / 4), z: -Math.cos(Math.PI / 4) };
    // Just under the surface, facing up: the surface's own light, less the Fresnel's 2 %.
    const top = submergedLight({ x: 0, y: 1, z: 0 }, sun, 0, K, deep, 0.6);
    for (const v of top) expect(v).toBeCloseTo(0.6 * 0.98 + 0.4, 2);
    const under = submergedLight({ x: 0, y: -1, z: 0 }, sun, 0.3, K, deep, 0.6);
    for (const [i, v] of under.entries()) expect(v).toBeCloseTo(0.4 * deep[i] * Math.exp(-K[i] * 0.3), 9);
    // Deeper: dimmer, red first.
    const down = submergedLight({ x: 0, y: 1, z: 0 }, sun, 1, K, deep, 0.6);
    expect(down[0]).toBeLessThan(down[1]);
    expect(down[1]).toBeLessThan(top[1]);
  });

  it('reads `?seeThrough=on` and `=smooth` only, and a room pins it absent', () => {
    expect(seeThroughSwitch('?seeThrough=on')).toEqual({ seeThrough: 'on' });
    expect(seeThroughSwitch('?seeThrough= Smooth ')).toEqual({ seeThrough: 'smooth' });
    for (const search of ['', '?seeThrough', '?seethrough=on', '?seeThrough=1', '?seeThrough=off', '?seethrough=smooth', '?seeThrough=smoothed']) expect(lookSwitches(search), search).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('seeThrough');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('seeThrough: undefined');
  });

  it('changes the tank\'s water (Rich and Classic) only when on and given a layer; off, the programs are today\'s', () => {
    for (const source of [cubic, roller]) {
      const water = new WaterSurface(source);
      for (const look of ['classic', 'rich'] as const) {
        water.setLook(look);
        const today = compiled(water.mesh.material);
        const layer = new SeeThroughLayer(water.causticSource as never);
        water.useSeeThrough(layer.uniforms);
        // Off, with the layer given: today's program and key.
        const off = compiled(water.mesh.material);
        expect(off.fragment).toBe(today.fragment);
        expect(off.key).toBe(today.key);
        setLookSwitch('seeThrough', true);
        const on = compiled(water.mesh.material);
        expect(on.key).not.toBe(today.key);
        expect(on.key).toContain('-seeThrough');
        expect(on.vertex).toBe(today.vertex);
        const air = look === 'rich' ? 'vWaterAir' : '0.0';
        expect(on.fragment).toContain(`mix( waterSeeThroughMix( waterBody * waterBodyGain, faceDirection, ${air} ),`);
        expect(on.fragment).not.toContain('mix( waterBody * waterBodyGain,');
        expect(on.fragment).toContain('vec3 waterSeeThroughMix( vec3 body, float face, float air )');
        expect(on.uniforms.waterSeeThrough).toBe(layer.uniforms.waterSeeThrough);
        // In Rich the mix sits before the plume and the foam: the plume's line reads the mixed body.
        if (look === 'rich') expect(on.fragment).toContain('vec3 waterUnder = mix( waterSeeThroughMix( waterBody * waterBodyGain, faceDirection, vWaterAir ), waterFoamColor');
        setLookSwitch('seeThrough', false);
        const back = compiled(water.mesh.material);
        expect(back.fragment).toBe(today.fragment);
        expect(back.key).toBe(today.key);
        layer.dispose();
        water.useSeeThrough(undefined as never);
      }
      water.dispose();
    }
  });
});

describe("round G10's smooth see-through layer (`?seeThrough=smooth`)", () => {
  afterEach(() => applyLookSwitches(undefined));

  it('is off by default, turns the layer on with its smooth reading, and a room pins both off', () => {
    expect(lookSwitchState.seeThrough).toBe(false);
    expect(seeThroughSmooth.value).toBe(false);
    applyLookSwitches({ seeThrough: 'smooth' });
    expect(lookSwitchState.seeThrough).toBe(true);
    expect(seeThroughSmooth.value).toBe(true);
    expect(seeThroughKey()).toBe('-seeThrough-smooth');
    applyLookSwitches({ seeThrough: 'on' });
    expect(seeThroughSmooth.value).toBe(false);
    expect(seeThroughKey()).toBe('-seeThrough');
    applyLookSwitches({ seeThrough: undefined });
    expect([lookSwitchState.seeThrough, seeThroughSmooth.value, seeThroughKey()]).toEqual([false, false, '']);
    // Smooth alone, without the layer, keys nothing.
    setSeeThroughSmooth(true);
    expect(seeThroughKey()).toBe('');
  });

  it('leaves `on` as it was: the same programs, the smooth ones its rewrites', () => {
    const water = new WaterSurface(cubic);
    water.setLook('classic');
    const fragment = compiled(water.mesh.material).fragment;
    water.dispose();
    expect(withSeeThrough(fragment, '0.0')).toBe(withSeeThrough(fragment, '0.0', false));
    expect(withSeeThrough(fragment, '0.0')).toContain(seeThroughFragmentPars);
    const smooth = withSeeThrough(fragment, '0.0', true);
    expect(smooth).toContain(seeThroughSmoothFragmentPars);
    expect(smooth).not.toContain(seeThroughFragmentPars);
    // The smooth water reads the second target and weighs each texel by its covered share; no depth texture.
    expect(seeThroughSmoothFragmentPars).toContain('uniform sampler2D waterSeeThroughPath;');
    expect(seeThroughSmoothFragmentPars).not.toContain('waterSeeThroughDepth');
    expect(layerVertex).not.toContain('vLayerEye');
    expect(layerFragment).not.toContain('seeColour');
    expect(layerVertexSmooth).toContain('vLayerEye = -eye.z;');
    expect(layerFragmentSmooth).toContain('layout( location = 1 ) out highp vec4 seePath;');
    expect(layerFragmentSmooth).not.toContain('gl_FragColor');
    expect(SMOOTH_SAMPLES).toBe(4);
  });

  it('draws a material whose colour lives in its shader in the colour it names for under the water', () => {
    const water = new WaterSurface(cubic);
    const layer = new SeeThroughLayer(water.causticSource as never);
    const drawn = (material: MeshStandardMaterial, smooth: boolean) =>
      (layer as unknown as { layerMaterial(source: Material, smooth: boolean): ShaderMaterial }).layerMaterial(material, smooth).uniforms.diffuse!.value as Color;
    const plain = new MeshStandardMaterial({ color: 0x336699 });
    const strands = new MeshStandardMaterial({ color: 0xffffff });
    strands.userData.underWater = new Color(0.03, 0.02, 0.01);
    for (const smooth of [false, true]) {
      expect(drawn(plain, smooth).equals(plain.color)).toBe(true);
      expect(drawn(strands, smooth).equals(new Color(0.03, 0.02, 0.01))).toBe(true);
    }
    layer.dispose();
    water.dispose();
  });

  it('takes dry skin\'s own surface away under the water, from the rebuilt surfers only', () => {
    // The darker the skin, the more it gains; black stays black and white stays white.
    expect(skinInWater([0.6, 0.3, 0.1])[0]).toBeCloseTo(0.6 / (0.5145 + 0.285), 6);
    expect(skinInWater([0.6, 0.3, 0.1]).map((r, i) => r / [0.6, 0.3, 0.1][i]).map((k) => Number(k.toFixed(2)))).toEqual([1.25, 1.52, 1.78]);
    expect(skinInWater([0, 0, 0])).toEqual([0, 0, 0]);
    expect(skinInWater([1, 1, 1])[0]).toBeCloseTo(1, 1);

    const water = new WaterSurface(cubic);
    const layer = new SeeThroughLayer(water.causticSource as never);
    for (const smooth of [false, true]) {
      const program = (portrait: 'surfer1' | 'surfer2' | 'kai' | 'default' | 'new') => (layer as unknown as { layerMaterial(source: Material, smooth: boolean): ShaderMaterial })
        .layerMaterial(dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', portrait), DEFAULT_COLORS, undefined, portrait), smooth);
      expect(program('new').defines).toEqual({ LAYER_OUTFIT: '', LAYER_SKIN: '' });
      for (const today of ['surfer1', 'surfer2', 'kai', 'default'] as const) expect(program(today).defines).toEqual({ LAYER_OUTFIT: '' });
      // Without the define nothing of it is left in the program, and the garments painted on the skin keep their colours.
      const [before, own] = program('new').fragmentShader.split('#ifdef LAYER_SKIN\n');
      expect(before).not.toContain('0.5145');
      expect(own.slice(0, own.indexOf('#endif'))).toContain('1.0 / ( vec3( 0.5145 ) + 0.475 * albedo.rgb ), ( 1.0 - garmentA ) * ( 1.0 - garmentB )');
    }
    layer.dispose();
    water.dispose();
  });

  it('knows the drawn wall on the steep face: what is under its water, and where a pixel of it looks; without the switch both programs are as they were', () => {
    const wall = { ...cubic, writeSteep: (into: Float32Array) => void into.fill(0) };
    const drawn = (on: boolean, smooth: boolean) => {
      steepLook.on = on;
      try {
        applyLookSwitches({ seeThrough: smooth ? 'smooth' : 'on' });
        const water = new WaterSurface(on ? wall : cubic), layer = new SeeThroughLayer(water.causticSource as never);
        water.useSeeThrough(layer.uniforms);
        water.setLook('rich');
        const programs = layer as unknown as { layerMaterial(source: Material, smooth: boolean): ShaderMaterial }, skin = new MeshStandardMaterial();
        const material = programs.layerMaterial(skin, smooth);
        // The steep face's own program (its strip's first material) beside the sea's.
        const face = (water.mesh.children.find(({ name }) => name === 'steep face') as Mesh | undefined)?.material as MeshStandardMaterial[] | undefined;
        const { fragment } = compiled(water.mesh.material), ofFace = face && compiled(face[0]).fragment, lanes = (water.causticSource as unknown as Record<string, unknown>).steepLane;
        // The same layer on another spot, without the wall.
        steepLook.on = false;
        const after = programs.layerMaterial(skin, smooth).vertexShader;
        layer.dispose();
        water.dispose();
        return { vertex: material.vertexShader, uniforms: material.uniforms, fragment, ofFace, lanes, after };
      } finally { steepLook.on = false; }
    };
    for (const smooth of [false, true]) {
      const off = drawn(false, smooth), on = drawn(true, smooth);
      expect(off.vertex).toBe(smooth ? layerVertexSmooth : layerVertex);
      expect(off.fragment).toContain('vec4 clip = waterSeeThroughView * vec4( vWaterWorld, 1.0 );');
      expect(on.vertex).toContain('vec3 surface = steepCubic( world.xz );');
      // The bend behind the face comes after the layer's own lift, and only where the wall has a share.
      const [lifted, says, put] = ['vLayerPath = depth / seeRefractedCosine( c );', 'float steepSay = depth > 0.0 ? steepSays( steepUnder.xz ) : 0.0;', 'gl_Position ='].map((line) => on.vertex.indexOf(line));
      expect(lifted).toBeGreaterThan(0);
      expect(says).toBeGreaterThan(lifted);
      expect(put).toBeGreaterThan(says);
      // Its own switch, off until the wall stands under the rider or the board.
      expect(on.uniforms.steepShown.value).toBe(0);
      expect(on.vertex.indexOf('vec3 waterCubic(')).toBeLessThan(on.vertex.indexOf('vec3 steepCubic('));
      expect(on.uniforms.steepLane).toBe(on.lanes);
      expect(on.after).toBe(off.vertex);
      // The sea never asks whether a pixel is the wall's: the wall's own program answers for it.
      for (const [program, wall] of [[on.fragment, 'false'], [on.ofFace!, '4.0 > 3.5']] as const) {
        expect(program).toContain(`vec4 clip = waterSeeThroughView * vec4( ( ${wall} ? vSteepAt : vWaterWorld ), 1.0 );`);
        expect(program.indexOf('varying vec3 vSteepAt;')).toBeLessThan(program.indexOf('vec4 clip = waterSeeThroughView'));
      }
    }
  });

  it('draws the rider in its simpler form in the layer alone: the box is taken, the materials swapped, and both are back, also when drawing throws', () => {
    // The sea stands a metre over the rider: all of it is under the water.
    const water = new WaterSurface({ ...cubic, write: (into) => void into.fill(1) }), layer = new SeeThroughLayer(water.causticSource as never), camera = new PerspectiveCamera();
    ((layer.lightUniforms.waterSurface.value as Texture).image as { data: Float32Array }).data.fill(1);
    const body = new Mesh(new BoxGeometry(0.4, 1, 0.4), new MeshStandardMaterial()), simple = new Mesh(new BoxGeometry(0.4, 1, 0.4), new MeshStandardMaterial()), rider = new Group(), board = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    rider.add(body, simple);
    rider.position.set(4, -0.5, 4);
    board.position.set(4, -0.5, 4);
    simple.visible = false;
    camera.position.set(4, 3, 9);
    camera.lookAt(4, 0, 4);
    const own = body.material, form = { drawing: false, times: 0 };
    const simply = (draw: () => void) => {
      form.drawing = true;
      form.times += 1;
      body.visible = false;
      simple.visible = true;
      try { draw(); } finally { form.drawing = false; body.visible = true; simple.visible = false; }
    };
    let fails = false;
    const drawn: string[] = [];
    const render = (root: Object3D) => {
      root.traverseVisible((object) => { if ((object as Mesh).isMesh) drawn.push(object === simple ? 'simple' : object === body ? 'body' : 'board'); });
      expect(form.drawing).toBe(true);
      expect((simple.material as Material).name).toBe('see-through-layer');
      if (fails) throw new Error('lost');
    };
    const renderer = {
      autoClear: true, render, getDrawingBufferSize: (size: Vector2) => size.set(800, 600), getRenderTarget: () => null, setRenderTarget() {}, getClearColor() {}, getClearAlpha: () => 1, setClearColor() {}, clear() {},
    } as unknown as WebGLRenderer;
    for (const smooth of [false, true]) for (fails of [false, true]) {
      setSeeThroughSmooth(smooth);
      drawn.length = 0;
      form.times = 0;
      const draw = () => layer.render(renderer, camera, [rider, board], simply);
      if (fails) expect(draw).toThrow('lost'); else draw();
      expect(form.times).toBe(1);
      expect(drawn).toEqual(fails && !smooth ? ['simple'] : ['simple', 'board']);
      expect([body.visible, simple.visible, body.material]).toEqual([true, false, own]);
    }
    setSeeThroughSmooth(false);
    layer.dispose();
    water.dispose();
  });

  it('compiles the water again when smooth turns on or off, Rich and Classic alike', () => {
    const water = new WaterSurface(cubic);
    const layer = new SeeThroughLayer(water.causticSource as never);
    water.useSeeThrough(layer.uniforms);
    for (const look of ['classic', 'rich'] as const) {
      water.setLook(look);
      applyLookSwitches({ seeThrough: 'on' });
      const on = compiled(water.mesh.material);
      const version = water.mesh.material.version;
      applyLookSwitches({ seeThrough: 'smooth' });
      expect(water.mesh.material.version).toBeGreaterThan(version);
      const smooth = compiled(water.mesh.material);
      expect(smooth.key).toBe(`${on.key}-smooth`);
      expect(smooth.fragment).toContain('waterSeeThroughPath');
      expect(on.fragment).not.toContain('waterSeeThroughPath');
      expect(smooth.uniforms.waterSeeThroughPath).toBe(layer.uniforms.waterSeeThroughPath);
      applyLookSwitches({ seeThrough: 'on' });
      expect(compiled(water.mesh.material).fragment).toBe(on.fragment);
    }
    layer.dispose();
    water.dispose();
  });
});

describe('the bend behind the Canyon\'s steep face (`withSteepLayer`)', () => {
  afterEach(() => { steepLook.on = false; });

  /** A wall 2.4 m high and 70 degrees at its steepest, level behind the crest and ahead of the foot, that runs along x. */
  const HIGH = 2.4, STEEP = Math.tan((70 * Math.PI) / 180), wall: DrawnWater = (_x, z) => {
    const s = 1 / (1 + Math.exp((4 * STEEP * z) / HIGH));
    return [HIGH * s, 0, -4 * STEEP * s * (1 - s)];
  };
  /** The eye in front of the wall: the game's camera high up, the low one near the water. */
  const eyes = [{ x: 3, y: 3.4, z: 8 }, { x: -4, y: 0.9, z: 9 }];
  /** A fin, a tail and a foot: this far behind the face, square to it, at three heights. */
  const points = [0.6, 1.2, 1.7].flatMap((height) => [0.1, 0.3, 0.5].map((depth) => {
    let z = 0;
    for (let lo = -5, hi = 5, k = 0; k < 60; k += 1) { z = (lo + hi) / 2; if (wall(0, z)[0] > height) lo = z; else hi = z; }
    const [y, , slope] = wall(0, z), length = Math.hypot(1, slope);
    return { x: 0, y: y - depth / length, z: z + (depth * slope) / length };
  }));
  /** The exact ray: the shortest optical way from the point over a place of the face to the eye. */
  const entry = (eye: Point3, point: Point3) => {
    const way = (x: number, z: number) => {
      const y = wall(x, z)[0];
      return Math.hypot(eye.x - x, eye.y - y, eye.z - z) + 1.333 * Math.hypot(point.x - x, point.y - y, point.z - z);
    };
    let x = point.x, z = point.z + 0.2, best = way(x, z);
    for (let r = 0.1; r > 1e-6; r /= 2) for (let moved = true; moved;) {
      moved = false;
      for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (way(x + a, z + b) < best - 1e-13) { x += a; z += b; best = way(x, z); moved = true; }
    }
    return { x, y: wall(x, z)[0], z };
  };
  /** How far apart two places look from the eye, degrees. */
  const apart = (eye: Point3, a: Point3, b: Point3) => {
    const [p, q] = [a, b].map((o) => { const v = [o.x - eye.x, o.y - eye.y, o.z - eye.z], l = Math.hypot(...v); return v.map((c) => c / l); });
    return (Math.asin(Math.min(1, Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]))) * 180) / Math.PI;
  };

  it('shows a point behind the face within a fiftieth of a degree of the bent ray; by the water straight above it, it was up to two degrees off', () => {
    let worst = 0, before = 0;
    for (const eye of eyes) for (const point of points) {
      const exact = entry(eye, point), bent = bendBehindFace(eye, point, wall)!;
      worst = Math.max(worst, apart(eye, bent.point, exact));
      expect(bent.path).toBeCloseTo(Math.hypot(exact.x - point.x, exact.y - point.y, exact.z - point.z), 1);
      const [high, dx, dz] = wall(point.x, point.z), length = Math.hypot(dx, 1, dz), normal = { x: -dx / length, y: 1 / length, z: -dz / length };
      before = Math.max(before, apart(eye, bendPoint(eye, point, (high - point.y) * normal.y, normal).point, exact));
    }
    expect(worst).toBeLessThan(0.02);
    expect(before).toBeGreaterThan(1.9);
  });

  it('is the layer\'s own lift under level water, and leaves a point above the water or one whose line never comes out', () => {
    const level: DrawnWater = () => [0, 0, 0];
    for (const eye of eyes) for (const depth of [0.1, 0.4, 1]) {
      const point = { x: 0.2, y: -depth, z: 0.3 }, own = bendPoint(eye, point, depth), bent = bendBehindFace(eye, point, level)!;
      for (const axis of ['x', 'y', 'z'] as const) expect(bent.point[axis]).toBeCloseTo(own.point[axis], 3);
      expect(bent.path).toBeCloseTo(own.path, 3);
    }
    expect(bendBehindFace(eyes[0], { x: 0, y: 0.1, z: 0 }, level)).toBeUndefined();
    expect(bendBehindFace({ x: 0, y: -1, z: 9 }, { x: 0, y: -1, z: 0 }, level)).toBeUndefined();
  });

  it('asks for the wall only where one stands under the rider or the board', () => {
    const head = new Float32Array(STEEP_SLOTS * STEEP_HEAD), lane = new Float32Array(STEEP_SLOTS * STEEP_LANES * STEEP_LANE_STRIDE), board = new Mesh(new BoxGeometry(0.5, 0.1, 2));
    const at = (x: number, z: number) => { board.position.set(x, 0, z); board.updateMatrixWorld(true); return wallUnder([board], head, lane); };
    expect(at(120, 50)).toBe(false);
    // The second wave's wall: its lanes from x = 100 on, its crest at z = 50, its face 6 m long; steep from the eighth lane to the twelfth.
    head.set([100, STEEP_LANES], STEEP_HEAD);
    for (let i = 0; i < STEEP_LANES; i += 1) lane.set([50, 6, 2, 3, 0, 1, i >= 8 && i <= 12 ? 0.4 : 0, 0], (STEEP_LANES + i) * STEEP_LANE_STRIDE);
    expect(at(100 + 10 * STEEP_LANE_SPACING, 53)).toBe(true);
    expect(at(100 + 2 * STEEP_LANE_SPACING, 53)).toBe(false);
    expect(at(100 + 19 * STEEP_LANE_SPACING, 53)).toBe(false);
    expect(at(100 + 10 * STEEP_LANE_SPACING, 53 + 40)).toBe(false);
    expect(at(100 + 10 * STEEP_LANE_SPACING, 53 - 40)).toBe(false);
  });
});
