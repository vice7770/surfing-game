import { Color, CustomBlending, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, ShaderLib, Texture, ZeroFactor, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hairStrands } from './hairStrands';
import { strandStyles } from './hairStyles';
import { DEFAULT_COLORS, dressMaterial, setOutfitColors, wetLookOnce, wetMaterial } from './surferMaterial';

function compile(material: MeshPhysicalMaterial) {
  const shader = {
    uniforms: {},
    vertexShader: ShaderLib.physical.vertexShader,
    fragmentShader: ShaderLib.physical.fragmentShader,
  } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);
  return shader;
}

describe('surfer materials', () => {
  it('makes skin wet: glossier, with a clear coat, keeping its texture', () => {
    const map = new Texture();
    const skin = wetMaterial(new MeshStandardMaterial({ map, roughness: 1, transparent: true }), 'skin');
    expect(skin.map).toBe(map);
    expect(skin.roughness).toBeLessThan(0.6);
    expect(skin.clearcoat).toBeGreaterThan(0);
    expect(skin.transparent).toBe(false);
  });

  it('preserves the skin normals under the film and gives neoprene its own reflected highlight', () => {
    const normalMap = new Texture();
    const source = new MeshStandardMaterial({ normalMap });
    const body = dressMaterial(wetMaterial(source, 'skin'), DEFAULT_COLORS);
    expect(body.clearcoatNormalMap).toBe(normalMap);
    expect(body.clearcoatNormalScale.x).toBeLessThan(body.normalScale.x);
    const shader = compile(body).fragmentShader;
    expect(shader).toContain('material.clearcoat = mix(material.clearcoat, film, garmentA)');
    expect(shader).toContain('material.clearcoatRoughness, clothRoughness, garmentB');
    const lashes = wetMaterial(new MeshStandardMaterial({ name: 'eyelash' }), 'cards');
    expect(lashes.clearcoat).toBe(0);
  });

  it('takes the sky’s mirror from the rebuilt surfers’ skin where it looks down, before the lights, and from nobody else', () => {
    const source = (portrait: 'surfer1' | 'kai' | 'default' | 'new') => compile(dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', portrait), DEFAULT_COLORS, undefined, portrait)).fragmentShader;
    const rebuilt = source('new'), from = rebuilt.indexOf('float looksDown ='), upTo = rebuilt.indexOf('#include <lights_fragment_begin>');
    expect(from).toBeGreaterThan(rebuilt.indexOf('PhysicalMaterial material;'));
    expect(from).toBeLessThan(upTo);
    // Skin only: cloth keeps its own.
    expect(rebuilt.slice(from, upTo)).toContain('(1.0 - fabric)');
    for (const taken of ['specularColor', 'specularColorBlended', 'specularF90', 'clearcoat']) expect(rebuilt.slice(from, upTo)).toContain(`material.${taken} *= 1.0 - looksDown;`);
    for (const other of ['surfer1', 'kai', 'default'] as const) expect(source(other)).not.toContain('looksDown');
  });

  describe('?wetLook=once', () => {
    afterEach(() => { vi.unstubAllGlobals(); });
    const dressed = (search: string, portrait: 'surfer1' | 'kai' | 'default' | 'new', name = '') => {
      vi.stubGlobal('location', { search });
      const material = dressMaterial(wetMaterial(new MeshStandardMaterial({ name }), 'skin', portrait), DEFAULT_COLORS, undefined, portrait);
      return { key: material.customProgramCacheKey(), ...compile(material) };
    };

    it('is off unless it is asked for by its one name', () => {
      expect([wetLookOnce(''), wetLookOnce('?wetLook=on'), wetLookOnce('?wetLook=once')]).toEqual([false, false, true]);
    });

    it.each([['surfer1', ''], ['kai', ''], ['default', ''], ['new', ''], ['surfer1', 'Human.surfwear']] as const)('takes the mirror under the film from %s%s, and nothing else', (portrait, name) => {
      const off = dressed('', portrait, name), on = dressed('?wetLook=once', portrait, name);
      expect(off.fragmentShader).not.toContain('underWater');
      expect(on.key).toBe(`${off.key}-once`);
      expect(on.vertexShader).toBe(off.vertexShader);
      // The rebuilt surfers' skin keeps its mirror where the water on it breaks up; everybody else is under one closed film.
      const cure = `
              float underWater = mix(1.0, 0.09, ${portrait === 'new' ? 'wet - bareWet * (0.80 - 0.36 * smoothstep(0.45, 0.85, runs))' : 'wet'});
              material.specularColor *= underWater;
              material.specularColorBlended *= underWater;
              material.specularF90 *= underWater;`;
      const from = on.fragmentShader.indexOf(cure);
      expect(from).toBeGreaterThan(on.fragmentShader.indexOf('material.clearcoat = clamp('));
      expect(from).toBeLessThan(on.fragmentShader.indexOf('#include <lights_fragment_begin>'));
      if (portrait === 'new') expect(from).toBeGreaterThan(on.fragmentShader.indexOf('float bareWet ='));
      // Without the cure's lines it is the program of the game without the switch, byte for byte.
      expect(on.fragmentShader.replace(cure, '')).toBe(off.fragmentShader);
    });
  });

  it.each(Object.keys(strandStyles))('shades %s along the strand and retains ocean contact', name => {
    const source = new MeshStandardMaterial();
    source.name = name;
    const hair = wetMaterial(source, 'cards');
    const style = strandStyles[name]!;
    if (style.tied) expect(hair.anisotropy).toBe(0);
    else expect(hair.anisotropy).toBeGreaterThan(0);
    expect(hair.transparent).toBe(false);
    // Under the water another program draws it: never white.
    const under = hair.userData.underWater as Color;
    expect(Math.max(under.r, under.g, under.b)).toBeLessThan(0.45);
    const shader = compile(hair);
    if (style.baked) {
      // Its strands are in its own pictures, its highlight across the direction the mesh brings.
      expect(hair.anisotropyRotation).toBeCloseTo(Math.PI / 2);
      expect(shader.vertexShader).not.toContain('vStrand');
      // Its hairs cover part of a pixel's samples, and never leave the picture itself see-through there (golden dots on a white page).
      expect([hair.blending, hair.blendSrc, hair.blendDst, hair.blendSrcAlpha, hair.blendDstAlpha])
        .toEqual([CustomBlending, OneFactor, ZeroFactor, OneFactor, OneFactor]);
      // Only its single hairs fade where their card is seen from its edge; the solid locks keep the plain cut.
      const [singles, locks] = shader.fragmentShader.slice(shader.fragmentShader.indexOf('if (single > 0.5) {')).split('} else {');
      expect(singles).toContain('diffuseColor.a *= smoothstep(0.15, 0.4, abs(dot(');
      expect(locks.trimStart().startsWith('#include <alphatest_fragment>')).toBe(true);
    } else {
      expect(shader.vertexShader).toContain('vStrand = uv');
      expect(shader.fragmentShader).toContain('fract(vStrand.x)');
    }
    expect(shader.fragmentShader).toContain('vMoisture');
  });

  it('shares a filtered coverage atlas between both fine hair layers', () => {
    const atlas = hairStrands();
    expect(atlas.generateMipmaps).toBe(true);
    const pixels = atlas.image.data;
    if (!pixels) throw new Error('Missing strand coverage');
    let transparent = 0, solid = 0, overshoot = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++;
      if (pixels[i] === 255) solid++;
      // Colour and slope are premultiplied by the coverage in red.
      overshoot = Math.max(overshoot, pixels[i + 1] - pixels[i], pixels[i + 2] - pixels[i]);
    }
    expect(transparent).toBeGreaterThan(0);
    expect(solid).toBeGreaterThan(0);
    expect(overshoot).toBe(0);
    for (const name of ['Human.twistsFine', 'Human.saltponyFine']) {
      const hair = wetMaterial(new MeshStandardMaterial({ name }), 'cards');
      expect(hair.side).toBe(DoubleSide);
      expect(hair.alphaToCoverage).toBe(true);
      expect(hair.alphaTest).toBeGreaterThan(0);
      expect(compile(hair).uniforms.uStrands.value).toBe(atlas);
    }
  });

  it('cuts hair cards out by alpha instead of blending them', () => {
    const hair = wetMaterial(new MeshStandardMaterial({ color: '#806040', transparent: true }), 'cards');
    expect(hair.transparent).toBe(false);
    expect(hair.alphaTest).toBeGreaterThan(0);
    expect(hair.color.r).toBeLessThan(new Color('#806040').r); // wet hair is darker
  });

  it('keeps the facial sculpt shading scoped to the two women', () => {
    for (const portrait of ['surfer1', 'surfer2', 'kai'] as const) {
      const material = dressMaterial(new MeshPhysicalMaterial(), DEFAULT_COLORS, undefined, portrait);
      const { fragmentShader } = compile(material);
      expect(fragmentShader.includes('float hairline =')).toBe(portrait !== 'kai');
      expect(fragmentShader.includes(' * bridge *')).toBe(portrait !== 'kai');
      expect(fragmentShader.includes('float stubble =')).toBe(portrait === 'kai');
    }
  });

  it('injects the outfit into three’s own physical shaders at chunks that exist', () => {
    const shader = compile(dressMaterial(new MeshPhysicalMaterial(), DEFAULT_COLORS));
    expect(shader.vertexShader).toContain('attribute vec4 outfitCoverage;');
    expect(shader.vertexShader).toContain('vCoverage = outfitCoverage;');
    expect(shader.fragmentShader).toContain('float garmentA');
    expect(shader.fragmentShader).toContain('roughnessFactor = mix(roughnessFactor');
    expect(shader.uniforms).toHaveProperty('uSuit');
  });

  it('recolours a dressed material without recompiling it', () => {
    const material = dressMaterial(new MeshPhysicalMaterial(), DEFAULT_COLORS);
    const version = material.version;
    setOutfitColors(material, { suit: new Color('#ff0000'), accent: new Color('#00ff00'), bottoms: new Color('#0000ff') });
    const shader = compile(material);
    expect((shader.uniforms.uSuit.value as Color).getHexString()).toBe('ff0000');
    expect(material.version).toBe(version);
  });

  it('switches the rash guard print without rebuilding the skin shader', () => {
    const body = dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', 'surfer1'),
      DEFAULT_COLORS, undefined, 'surfer1');
    const shader = compile(body);
    const key = body.customProgramCacheKey();
    expect(shader.fragmentShader).toContain('float foldHeight');
    setOutfitColors(body, DEFAULT_COLORS, true);
    expect(shader.uniforms.uRashGuard.value).toBe(true);
    setOutfitColors(body, DEFAULT_COLORS);
    expect(shader.uniforms.uRashGuard.value).toBe(false);
    expect(body.customProgramCacheKey()).toBe(key);
    expect(compile(dressMaterial(new MeshPhysicalMaterial(), DEFAULT_COLORS)).fragmentShader).not.toContain('float foldHeight');
  });

  it('keeps the eye shaders separate when changing looks', () => {
    const source = new MeshStandardMaterial({ map: new Texture() });
    const keys = (['surfer1', 'surfer2', 'kai', 'default'] as const)
      .map(look => wetMaterial(source, 'eyes', look).customProgramCacheKey());
    expect(new Set(keys).size).toBe(4);
  });

  it.each(['surfer1', 'surfer2'] as const)('uses the %s sun smile for eyelid shading only on the body', portrait => {
    const make = (name: string) => compile(dressMaterial(
      wetMaterial(new MeshStandardMaterial({ name }), 'skin', portrait), DEFAULT_COLORS, undefined, portrait));
    const body = make('Human.body');
    expect(body.vertexShader).toContain('vSunSmile = morphTargetInfluences[1]');
    expect(body.vertexShader).toContain('vSunSmile = 0.0');
    expect(body.vertexShader).toContain('vSmile = morphTargetInfluences[0] + vSunSmile');
    expect(body.vertexShader).toContain('vSmile = 0.0');
    expect(body.fragmentShader).toContain('varying float vSunSmile;');
    const shirt = make('Human.surfwear');
    expect(shirt.fragmentShader).not.toContain('vSunSmile');
  });
});
