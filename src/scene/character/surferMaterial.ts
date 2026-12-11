import { Color, MeshPhysicalMaterial, RepeatWrapping, Texture, TextureLoader, type MeshStandardMaterial } from 'three';

export interface OutfitColors {
  suit: Color;
  accent: Color;
  bottoms: Color;
}

/** Black neoprene with a teal yoke; coral swimwear. */
export const DEFAULT_COLORS: OutfitColors = { suit: new Color('#121417'), accent: new Color('#1f6f78'), bottoms: new Color('#c8553d') };

/** The woven outer layer scatters highlights more broadly than wet skin. */
const FABRIC_ROUGHNESS = 0.53;

// Poly Haven Bi Stretch (CC0), https://polyhaven.com/a/bi_stretch
// RG: tangent slopes, B: roughness, A: luminance and occlusion, centred at 128.
let fabricMap: Texture | undefined;
function stretchFabric(): Texture {
  if (fabricMap) return fabricMap;
  const url = new URL('./stretch-fabric.webp', import.meta.url).href;
  fabricMap = typeof document === 'undefined' ? new Texture() : new TextureLoader().load(url);
  fabricMap.wrapS = fabricMap.wrapT = RepeatWrapping;
  fabricMap.flipY = false;
  fabricMap.anisotropy = 4;
  return fabricMap;
}

export type SurfaceRole = 'skin' | 'cards' | 'eyes';

/**
 * The exported MakeHuman material rebuilt as a wet physical surface. Skin is
 * opaque with a clear coat of water. Hair, brow and lash cards are cut out by
 * alpha and darkened, as wet hair is, rather than blended, which sorts badly.
 */
export function wetMaterial(source: MeshStandardMaterial, role: SurfaceRole): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    name: source.name, map: source.map, normalMap: source.normalMap,
    roughnessMap: source.roughnessMap, color: source.color.clone(),
  });
  if (role === 'skin') {
    material.roughness = 0.54;
    material.clearcoat = 0.18;
    material.clearcoatRoughness = 0.4;
  } else if (role === 'cards') {
    material.color.multiplyScalar(0.74);
    material.roughness = 0.55;
    material.specularIntensity = 0.65;
    material.alphaTest = 0.5;
    material.alphaToCoverage = true;
    material.side = source.side;
  } else {
    material.roughness = 0.08;
    material.clearcoat = 1;
    material.clearcoatRoughness = 0.02;
    material.alphaTest = 0.5;
  }
  return material;
}

/**
 * Dresses a body material in an outfit: the `outfitCoverage` attribute
 * (signed distances from `computeOutfitCoverage`) mixes suit, accent and
 * bottoms over the skin, crisp to ±4 mm, and the fabric's roughness over the skin's.
 */
export function dressMaterial(material: MeshPhysicalMaterial, colors: OutfitColors): MeshPhysicalMaterial {
  // Use Three's tangent frame on the body's UVs, keeping any authored skin normal.
  const weave = stretchFabric();
  material.normalMap ??= weave;
  const hasSkinNormal = material.normalMap !== weave;
  const uniforms = { uSuit: { value: colors.suit.clone() }, uAccent: { value: colors.accent.clone() }, uBottoms: { value: colors.bottoms.clone() } };
  material.userData.outfit = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.uniforms.uWeave = { value: weave };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 outfitCoverage;\nvarying vec4 vCoverage;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCoverage = outfitCoverage;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vCoverage;\nuniform vec3 uSuit;\nuniform vec3 uAccent;\nuniform vec3 uBottoms;')
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D uWeave;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float garmentA = smoothstep(-0.004, 0.004, vCoverage.x);
        float garmentB = smoothstep(-0.004, 0.004, vCoverage.y) * (1.0 - garmentA);
        float accent = smoothstep(-0.004, 0.004, vCoverage.z) * garmentA;
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSuit, uAccent, accent), garmentA);
        diffuseColor.rgb = mix(diffuseColor.rgb, uBottoms, garmentB);
        float fabric = garmentA + garmentB;
        vec4 weave = texture2D(uWeave, vNormalMapUv * 3.0);
        weave = weave.a > 0.0 ? weave - 128.0 / 255.0 : vec4(0.0);
        // A narrow bonded seam follows the yoke cut and fades below pixel size.
        float edge = max(fwidth(vCoverage.z), 0.0001);
        float seam = (1.0 - smoothstep(0.002, 0.002 + edge, abs(vCoverage.z)))
          * min(1.0, 0.006 / edge) * garmentA;
        diffuseColor.rgb *= 1.0 + fabric * weave.a * 1.15 - 0.32 * seam;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float clothRoughness = ${FABRIC_ROUGHNESS.toFixed(2)} + 0.55 * weave.b + 0.07 * garmentB;
        roughnessFactor = mix(roughnessFactor, clothRoughness, fabric);`)
      .replace('#include <normal_fragment_maps>', `${hasSkinNormal ? '#include <normal_fragment_maps>' : ''}
        normal = normalize(normal + tbn * vec3(weave.xy * fabric, 0.0));`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat *= 1.0 - 0.75 * fabric;
          material.clearcoatRoughness = mix(material.clearcoatRoughness, clothRoughness, fabric);
        #endif`);
  };
  material.customProgramCacheKey = () => hasSkinNormal ? 'surfer-outfit-skin-normal' : 'surfer-outfit';
  material.needsUpdate = true;
  return material;
}

/** New outfit colours for a dressed material: uniforms only, no recompile. */
export function setOutfitColors(material: MeshPhysicalMaterial, colors: OutfitColors): void {
  const uniforms = material.userData.outfit as { uSuit: { value: Color }; uAccent: { value: Color }; uBottoms: { value: Color } } | undefined;
  if (!uniforms) return;
  uniforms.uSuit.value.copy(colors.suit);
  uniforms.uAccent.value.copy(colors.accent);
  uniforms.uBottoms.value.copy(colors.bottoms);
}
