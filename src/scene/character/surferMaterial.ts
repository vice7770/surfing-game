import { Color, Vector3, MeshPhysicalMaterial, RepeatWrapping, Texture, TextureLoader, type MeshStandardMaterial } from 'three';
import { strandStyles } from './hairStyles';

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
 * opaque with a clear coat of water. Keep the hair cut out for depth sorting,
 * but preserve fractional coverage on the fine brows and lashes.
 */
export function wetMaterial(source: MeshStandardMaterial, role: SurfaceRole, isKai = false): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    name: source.name, map: source.map, normalMap: source.normalMap,
    roughnessMap: source.roughnessMap, color: source.color.clone(),
  });
  if (role === 'skin') {
    if (isKai) material.color.multiply(new Color('#f6daca'));
    material.roughness = 0.58;
    // A thin water film catches the sky above the skin's broad, rough response.
    material.clearcoat = 0.24;
    material.clearcoatRoughness = 0.32;
    material.clearcoatNormalMap = source.normalMap;
    material.clearcoatNormalScale.setScalar(0.35);
  } else if (role === 'cards') {
    const style = strandStyles[source.name];
    if (style) {
      // UVs authored in Blender run across each lock and down to its tip.
      material.anisotropy = 0.43;
      material.roughness = 0.48;
      material.specularIntensity = style.specular;
      material.clearcoat = 0.12;
      material.clearcoatRoughness = 0.35;
      material.onBeforeCompile = shader => {
        shader.vertexShader = 'varying vec2 vStrand;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nvStrand = uv;');
        shader.fragmentShader = 'varying vec2 vStrand;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
          // Integer U selects the lock, fractional U spans its cross section.
          float shade = floor(vStrand.x) * 0.01;
          float u = fract(vStrand.x) + 0.012 * sin(vStrand.y * 11.0 + shade * 22.0);
          float tips = smoothstep(0.06, 0.84, 1.0 - vStrand.y);
          float px = fwidth(vStrand.x);
          float fibres = sin(55.0 * u + shade * 13.0) * (1.0 - smoothstep(0.018, 0.064, px))
                       + sin(153.0 * u) * (1.0 - smoothstep(0.007, 0.024, px));
          float tint = clamp(0.045 + 0.54 * shade + 0.425 * tips + 0.08 * sin(15.0 * u + shade * 31.0)
                           + 0.10 * fibres, 0.0, 1.0);
          diffuseColor.rgb = mix(vec3(${style.root}), vec3(${style.tip}), tint * tint);
        `).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          // Break up the reflection across individual fibres.
          #ifdef USE_ANISOTROPY
            normal = normalize(normal + tbn[0] * (0.115 * fibres));
          #endif
        `);
      };
      return hairFinish(material, true);
    }
    const facialHair = /eyebrow|eyelash/i.test(source.name);
    material.color.multiplyScalar(0.74);
    material.roughness = facialHair ? 0.85 : 0.63;
    material.specularIntensity = facialHair ? 0.08 : 0.48;
    if (!facialHair) {
      material.clearcoat = 0.14;
      material.clearcoatRoughness = 0.34;
    }
    material.alphaTest = facialHair ? 0.02 : 0.5;
    material.alphaToCoverage = !facialHair;
    material.transparent = facialHair;
    material.depthWrite = !facialHair;
    material.forceSinglePass = facialHair;
    material.side = source.side;
    if (source.name === 'Human.swept') {
      material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          float strand = sqrt(max(diffuseColor.r, 0.0));
          diffuseColor.rgb = vec3(0.040,0.019,0.008) + strand * vec3(0.31,0.18,0.085);
        `);
      };
    }
    if (source.name === 'Human.short01' || source.name === 'Human.short04') {
      // The short fitted cards sit in shadow between the locks and scalp.
      material.specularIntensity = 0.16;
      material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          diffuseColor.rgb = vec3(0.005,0.003,0.002) + sqrt(max(diffuseColor.r, 0.0)) * vec3(0.04,0.022,0.013);
        `);
      };
      return hairFinish(material, true);
    }
    if (!facialHair) return hairFinish(material, source.name === 'Human.swept');
    // The thin brow atlas loses most of its fractional coverage in the mip chain.
    if (source.map && /eyebrow006/i.test(source.name)) {
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          vec2 offsetUV = vec2(0.0, 0.015);
          float strands = texture2D(map, vMapUv + offsetUV).a + texture2D(map, vMapUv - offsetUV).a;
          diffuseColor.a = min(0.88, 1.25 * diffuseColor.a + 0.55 * strands);
        `);
      };
    }
  } else {
    material.roughness = 0.34;
    material.clearcoat = 0.65;
    material.clearcoatRoughness = 0.16;
    material.alphaTest = 0.5;
    if (source.map) {
      material.customProgramCacheKey = () => isKai ? 'eyes-hazel' : 'eyes-brown';
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          // Both irises on the MakeHuman brown_eye atlas, in glTF UV space.
          vec2 eye = (vMapUv - (vMapUv.x < 0.5 ? vec2(0.291, 0.713) : vec2(0.705, 0.298))) / 0.115;
          float radius = length(eye);
          float iris = 1.0 - smoothstep(0.89, 1.04, radius);
          vec3 pigment = ${isKai ? 'vec3(0.31, 0.41, 0.34)' : 'vec3(0.54, 0.32, 0.17)'};
          vec3 tint = pigment * diffuseColor.r;
          diffuseColor.rgb = mix(diffuseColor.rgb, tint, iris);
          // Shade the limbal ring and the part sheltered by the upper lid.
          diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.72, 0.96, radius) * iris;
          diffuseColor.rgb *= 0.48 + 0.44 * smoothstep(-0.75, 0.45, eye.y);
        `);
      };
    }
  }
  return material;
}

/** Dry hair scatters light, saturated locks darken and catch narrow highlights.
 * The uniform volume follows the actual cut, including the moving tips. */
function hairFinish(material: MeshPhysicalMaterial, layered: boolean) {
  const before = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'surfer-hair-' + material.name;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef OCEAN_CONTACT
          float soaked = smoothstep(0.0, 0.93, vMoisture);
          diffuseColor.rgb *= mix(vec3(1.09), vec3(0.43, 0.39, 0.36), soaked);
          roughnessFactor = mix(min(0.74, roughnessFactor + 0.09), ${layered ? 0.39 : 0.28}, soaked);
        #endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #if defined(OCEAN_CONTACT) && defined(USE_CLEARCOAT)
          material.clearcoat = mix(0.025, ${layered ? 0.11 : 0.32}, soaked * soaked);
          material.clearcoatRoughness = mix(0.48, ${layered ? 0.33 : 0.19}, soaked);
        #endif`);
  };
  return material;
}

/**
 * Dresses a body material in an outfit: the `outfitCoverage` attribute
 * (signed distances from `computeOutfitCoverage`) mixes suit, accent and
 * bottoms over the skin, crisp to ±4 mm, and the fabric's roughness over the skin's.
 */
export function dressMaterial(material: MeshPhysicalMaterial, colors: OutfitColors, eyeCentre = new Vector3(), isKai = false): MeshPhysicalMaterial {
  // Use Three's tangent frame on the body's UVs, keeping any authored skin normal.
  const weave = stretchFabric();
  material.normalMap ??= weave;
  const hasSkinNormal = material.normalMap !== weave;
  const uniforms = { uSuit: { value: colors.suit.clone() }, uAccent: { value: colors.accent.clone() }, uBottoms: { value: colors.bottoms.clone() } };
  material.userData.outfit = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.uniforms.uEyeCentre = { value: eyeCentre };
    shader.uniforms.uWeave = { value: weave };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 outfitCoverage;\nuniform vec3 uEyeCentre;\nvarying vec3 vFace;\nvarying vec4 vCoverage;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCoverage = outfitCoverage;\nvFace = (position - uEyeCentre) * 1000.0;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vCoverage;\nvarying vec3 vFace;\nuniform vec3 uSuit;\nuniform vec3 uAccent;\nuniform vec3 uBottoms;')
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D uWeave;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float garmentA = smoothstep(-0.004, 0.004, vCoverage.x);
        float garmentB = smoothstep(-0.004, 0.004, vCoverage.y) * (1.0 - garmentA);
        float accent = smoothstep(-0.004, 0.004, vCoverage.z) * garmentA;
        // Bring out the skin scan's fine colour differences at portrait distance.
        #ifdef USE_MAP
          vec3 localTone = texture2D(map, vMapUv, 1.5).rgb * diffuse;
          float closeDetail = 1.0 - smoothstep(0.001, 0.004, length(fwidth(vMapUv)));
          vec3 detail = clamp(diffuseColor.rgb - localTone, vec3(-0.04), vec3(0.04));
          diffuseColor.rgb = max(vec3(0.0), diffuseColor.rgb + detail * closeDetail * 0.55);
        #endif
        // Millimetres in the bind pose, relative to each avatar's eye line.
        // Fine skin breakup fades away once a pixel covers several millimetres.
        float skinDetail = 1.0 - smoothstep(0.6, 3.8, length(fwidth(vFace.xy)));
        if (vFace.y > -130.0 && vFace.z > -60.0 && skinDetail > 0.0) {
          vec2 face = vec2(abs(vFace.x), vFace.y);
          float grain = fract(52.982 * fract(dot(floor(vFace.xy * 1.65),vec2(0.06711,0.00584))));
          float cheek = 1.0 - smoothstep(3.0, 29.0, length((face - vec2(44.0,-25.0)) * vec2(0.82,1.14)));
          float socket = 1.0 - smoothstep(3.0, 17.0, length((face - vec2(31.0,0.0)) * vec2(0.72,1.12)));
          vec3 tone = vec3(1.0) + cheek * vec3(0.088,-0.062,-0.058) - 0.14 * socket;
          tone *= 1.0 + 0.066 * (grain - 0.5);
          ${isKai ? `
            float jaw = smoothstep(59.0, 86.0, -face.y + face.x * 0.5);
            float lip = 1.0 - smoothstep(0.60,1.25,length((face - vec2(0.0,-69.0))/vec2(34.0,14.0)));
            float stubble = jaw * (1.0 - lip) * smoothstep(-125.0,-106.0,face.y);
            tone *= 1.0 - stubble * (vec3(0.22,0.17,0.12) + 0.22 * grain);
            tone *= 1.0 - cheek * 0.30 * smoothstep(0.91,0.995,grain);
          ` : ''}
          diffuseColor.rgb *= mix(vec3(1.0), tone, skinDetail * smoothstep(-60.0,-28.0,vFace.z));
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSuit, uAccent, accent), garmentA);
        diffuseColor.rgb = mix(diffuseColor.rgb, uBottoms, garmentB);
        float fabric = garmentA + garmentB;
        vec4 weave = texture2D(uWeave, vNormalMapUv * 3.0);
        weave = weave.a > 0.0 ? weave - 128.0 / 255.0 : vec4(0.0);
        // Bonded edges follow the signed panel cuts and fade below pixel size.
        vec2 edge = max(fwidth(vCoverage.zw), vec2(0.0001));
        vec2 seams = (1.0 - smoothstep(vec2(0.002), 0.002 + edge, abs(vCoverage.zw)))
          * min(vec2(1.0), 0.006 / edge) * garmentA;
        float seam = max(seams.x, seams.y * (1.0 - accent));
        float side = smoothstep(-0.003, 0.003, vCoverage.w) * garmentA * (1.0 - accent);
        diffuseColor.rgb = mix(diffuseColor.rgb, uAccent, 0.075 * side);
        diffuseColor.rgb *= 1.0 + fabric * weave.a * 1.15 - 0.48 * seam;
        #ifdef OCEAN_CONTACT
          // The thin sheet of water drains first. Cloth stays dark after the
          // sheen breaks up, even as the arm or foot lifts clear of the sea.
          float wet = clamp(vMoisture + 0.45 * weave.a * vMoisture * (1.0 - vMoisture), 0.0, 1.0);
          float surfaceFilm = pow(wet, 5.0);
          diffuseColor.rgb *= mix(1.0 + 0.12 * fabric, mix(0.84, 0.57, fabric), wet);
          // Beads in bind space, so highlights move with the skin. Fade the
          // fine relief out below screen resolution.
          vec2 dropUv = (vFace.xy + vec2(0.41, 0.22) * vFace.z) / 8.5;
          vec2 cell = floor(dropUv);
          vec2 centre = 0.25 + 0.5 * fract(sin(vec2(dot(cell, vec2(41.1, 23.7)), dot(cell, vec2(13.5, 57.1)))) * 3187.7);
          vec2 radial = (fract(dropUv) - centre) * vec2(1.0, 0.79);
          float bead = (1.0 - smoothstep(0.055, 0.17, length(radial))) * skinDetail * wet;
        #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float clothRoughness = ${FABRIC_ROUGHNESS.toFixed(2)} + 0.55 * weave.b + 0.07 * garmentB + 0.08 * side - 0.10 * seam;
        roughnessFactor = mix(roughnessFactor, clothRoughness, fabric);
        #ifdef OCEAN_CONTACT
          roughnessFactor = clamp(roughnessFactor + 0.065 - wet * 0.16 - 0.08 * surfaceFilm - 0.13 * bead, 0.15, 0.88);
        #endif`)
      .replace('#include <normal_fragment_maps>', `${hasSkinNormal ? '#include <normal_fragment_maps>' : ''}
        normal = normalize(normal + tbn * vec3(weave.xy * fabric, 0.0));
        #ifdef OCEAN_CONTACT
          normal = normalize(normal + tbn * vec3(radial * bead * 1.7, 0.0));
        #endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          // A smoother film over the neoprene catches the sun, with the
          // coarser knit and the bonded panel edges breaking up its reflection.
          float film = clamp(0.37 - 0.42 * weave.b + 0.16 * seam - 0.09 * side, 0.12, 0.61);
          material.clearcoat = mix(material.clearcoat, film, garmentA);
          material.clearcoatRoughness = mix(material.clearcoatRoughness,
            clamp(0.26 + 0.38 * weave.b + 0.06 * side - 0.07 * seam, 0.16, 0.42), garmentA);
          material.clearcoat *= 1.0 - 0.65 * garmentB;
          material.clearcoatRoughness = mix(material.clearcoatRoughness, clothRoughness, garmentB);
          #ifdef OCEAN_CONTACT
            material.clearcoat = clamp(0.045 + material.clearcoat * wet + 0.28 * surfaceFilm + 0.24 * bead, 0.0, 0.89);
            material.clearcoatRoughness = mix(0.46, 0.74 * material.clearcoatRoughness, min(1.0, wet + bead));
          #endif
        #endif`);
  };
  material.customProgramCacheKey = () => `surfer-outfit-${hasSkinNormal}-${isKai}`;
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
