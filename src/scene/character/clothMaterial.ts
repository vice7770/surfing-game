import { type Color, DoubleSide, MeshPhysicalMaterial, type MeshStandardMaterial } from 'three';

/**
 * The rebuilt surfers' clothes (`People.Shirt`, `People.Shorts`): real cloth, lit as cloth, dark and a little shiny when wet
 * (`SurferWetness` sets OCEAN_CONTACT). The colour map's alpha says how much of the player's colour the cloth takes there:
 * 1 is a pale map times that colour, 0 is the map's own colour.
 */
export function clothMaterial(source: MeshStandardMaterial, colour: Color): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    name: source.name, map: source.map, normalMap: source.normalMap, roughness: 0.86, side: DoubleSide, specularIntensity: 0.6,
    clearcoat: 0.01, clearcoatRoughness: 0.45,
  });
  const uniform = { value: colour };
  material.customProgramCacheKey = () => 'surfer-cloth';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCloth = uniform;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uCloth;')
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec4 cloth = texture2D(map, vMapUv);
          diffuseColor.rgb = cloth.rgb * mix(vec3(1.0), uCloth, cloth.a);
        #else
          diffuseColor.rgb = uCloth;
        #endif
        #ifdef OCEAN_CONTACT
          float soaked = clamp(vMoisture, 0.0, 1.0);
          float film = pow(soaked, 5.0);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.52, 0.55), soaked);
        #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef OCEAN_CONTACT
          roughnessFactor = mix(roughnessFactor, 0.52, soaked);
        #endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #if defined(OCEAN_CONTACT) && defined(USE_CLEARCOAT)
          material.clearcoat = mix(0.0, 0.22, film);
          material.clearcoatRoughness = mix(0.5, 0.3, film);
        #endif`);
  };
  return material;
}
