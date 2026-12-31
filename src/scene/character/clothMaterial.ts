import { type BufferGeometry, Color, DoubleSide, MeshPhysicalMaterial, type MeshStandardMaterial, type Texture, Vector3 } from 'three';
import { stretchFabric } from './surferMaterial';

/** One repeat of the weave's picture on the cloth, m. */
const WEAVE = 0.11;

/** How long the side of a piece's texture is on the cloth, m: its panels lie in it at true scale (`sewing.py`). */
export function clothScale(geometry: BufferGeometry): number {
  const place = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
  if (!uv || !geometry.index) return 1;
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  let cloth = 0, picture = 0;
  for (let i = 0; i < geometry.index.count; i += 3) {
    const [p, q, r] = [0, 1, 2].map((k) => geometry.index!.getX(i + k));
    a.fromBufferAttribute(place, p);
    const area = b.fromBufferAttribute(place, q).sub(a).cross(c.fromBufferAttribute(place, r).sub(a)).length();
    const share = Math.abs((uv.getX(q) - uv.getX(p)) * (uv.getY(r) - uv.getY(p)) - (uv.getY(q) - uv.getY(p)) * (uv.getX(r) - uv.getX(p)));
    if (share < 1e-9) continue;
    cloth += area;
    picture += share;
  }
  return picture ? Math.sqrt(cloth / picture) : 1;
}

/** What a piece of cloth is drawn from: colour and normals. Pieces with one layout can change theirs. */
export interface ClothPictures { map: Texture | null; normalMap: Texture | null }

/**
 * A garment that is worn with one set of pictures or another on the same mesh (rash guard and zip jacket). Its textures stay the same
 * objects, so whatever draws the material (the wet cloth, the haze, the layer under the water) follows; only what is worn is on the card.
 */
export class ClothChange {
  readonly pictures: ClothPictures;
  /** 1 while it is worn as another garment than its own (the zip jacket: neoprene). */
  readonly changed = { value: 0 };
  private readonly own: ClothPictures;

  constructor({ map, normalMap }: ClothPictures) {
    this.own = { map, normalMap };
    this.pictures = { map: map?.clone() ?? null, normalMap: normalMap?.clone() ?? null };
  }

  /** Wears these pictures, or its own again. */
  wear(pictures: ClothPictures = this.own): void {
    this.changed.value = pictures === this.own ? 0 : 1;
    for (const key of ['map', 'normalMap'] as const) {
      const worn = this.pictures[key], next = pictures[key];
      if (!worn || !next || worn.source === next.source) continue;
      worn.dispose();
      worn.source = next.source;
    }
  }
}

/**
 * The rebuilt surfers' clothes (`People.Shirt`, `People.Shorts`): real cloth, lit as cloth, dark and a little shiny when wet
 * (`SurferWetness` sets OCEAN_CONTACT). The colour map's alpha says how much of the player's colour the cloth takes there:
 * 1 is a pale map times that colour, 0 is the map's own colour. Seams, stitches and hems are in the normal map, the weave is the
 * wetsuits' own picture at true scale (`scale`: metres along the texture's side).
 */
export function clothMaterial(source: MeshStandardMaterial, colour: Color, scale = 1): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    name: source.name, map: source.map, normalMap: source.normalMap, roughness: 0.86, side: DoubleSide, specularIntensity: 0.6,
    clearcoat: 0.01, clearcoatRoughness: 0.45,
  });
  const uniform = { value: colour };
  // Under the water the see-through layer draws it (`water/seeThrough.ts`), wet.
  material.userData.cloth = uniform;
  material.userData.underWater = new Color(0.50, 0.52, 0.55);
  material.customProgramCacheKey = () => 'surfer-cloth';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCloth = uniform;
    shader.uniforms.uWeave = { value: stretchFabric() };
    shader.uniforms.uWeaves = { value: scale / WEAVE };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uCloth;\nuniform sampler2D uWeave;\nuniform float uWeaves;')
      .replace('#include <map_fragment>', `
        vec4 weave = vec4(0.0);
        #ifdef USE_MAP
          weave = texture2D(uWeave, vMapUv * uWeaves);
          weave = weave.a > 0.0 ? weave - 128.0 / 255.0 : vec4(0.0);
          vec4 cloth = texture2D(map, vMapUv);
          diffuseColor.rgb = cloth.rgb * mix(vec3(1.0), uCloth, cloth.a) * (1.0 + 1.1 * weave.a);
        #else
          diffuseColor.rgb = uCloth;
        #endif
        #ifdef OCEAN_CONTACT
          float soaked = clamp(vMoisture, 0.0, 1.0);
          float film = pow(soaked, 5.0);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.52, 0.55), soaked);
        #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + 0.35 * weave.b, 0.3, 1.0);
        #ifdef OCEAN_CONTACT
          roughnessFactor = mix(roughnessFactor, 0.62, soaked);
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifdef USE_NORMALMAP_TANGENTSPACE
          normal = normalize(normal + tbn * vec3(weave.xy * 0.8, 0.0));
        #endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #if defined(OCEAN_CONTACT) && defined(USE_CLEARCOAT)
          material.clearcoat = mix(0.0, 0.07, film);
          material.clearcoatRoughness = mix(0.5, 0.42, film);
        #endif`);
  };
  return material;
}
