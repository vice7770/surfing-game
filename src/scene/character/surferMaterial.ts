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

// Coordinates in mm on the undeformed body. The torso cloth gathers at
// the waist and the sleeves bunch at the elbows. Fade before subpixel folds.
const foldProfile = `
  float tuck(vec2 p, vec2 origin, float slope, float span, float width) {
    p -= origin;
    float along = p.x / span;
    float offset = (p.y - slope * p.x) / width + 0.6 * along * along;
    float ridge = 1.0 - smoothstep(0.0, 1.25, abs(offset));
    float dip = 1.0 - smoothstep(0.0, 0.86, abs(offset + 0.94));
    return (ridge - 0.72 * dip) * (1.0 - smoothstep(0.12, 1.0, abs(along)));
  }
`;

const garmentRelief = `
  float across = abs(vFace.x);
  float down = -vFace.y;
  float clothDetail = 1.0 - smoothstep(4.0, 15.0, length(fwidth(vFace)));
  float foldHeight = 0.0;
  if (fabric > 0.0) {
    float folds = 0.0;
    if (clothDetail > 0.0 && down > 350.0 && down < 670.0 && across < 160.0) {
      vec2 p = vec2(vFace.x, down + 0.10 * vFace.z + 0.001 * across * across);
      folds = 0.72 * tuck(p, vec2(-73.0, 452.0), -0.36, 116.0, 12.0)
            + 0.51 * tuck(p, vec2(92.0, 469.0), 0.24, 72.0, 10.0)
            + 0.85 * tuck(p, vec2(55.0, 512.0), -0.34, 128.0, 14.0)
            + 0.50 * tuck(p, vec2(-89.0, 541.0), 0.16, 85.0, 11.0)
            + tuck(p, vec2(7.0, 561.0), -0.23, 154.0, 11.0)
            + 0.73 * tuck(p, vec2(82.0, 580.0), -0.47, 98.0, 9.0)
            + 0.45 * tuck(p, vec2(-28.0, 605.0), -0.08, 158.0, 8.0);
    } else if (clothDetail > 0.0 && across > 220.0) {
      vec2 arm = vec2(vFace.z + 97.0, across + down);
      folds = 0.58 * tuck(arm, vec2(0.0, 732.0), 0.2, 75.0, 14.0)
            + 0.64 * tuck(arm, vec2(9.0, 757.0), -0.7, 86.0, 11.0)
            + 0.33 * tuck(arm, vec2(26.0, 781.0), -0.4, 68.0, 12.0);
    }
    float binding = 1.0 - smoothstep(0.003, 0.009, abs(garmentA > 0.5 ? vCoverage.x : vCoverage.y));
    float hem = 1.0 - smoothstep(0.0007, 0.0025, abs(binding - 0.4) * 0.008);
    if (uRashGuard && garmentA > 0.0) {
      // Raglan panels with a broken, curving print that follows the arm.
      float panel = smoothstep(0.0, 4.0, across - 56.0 - 0.38 * (down - 154.0));
      float sleeve = across + 0.45 * down + vFace.z * 0.22;
      vec2 uv = vec2(sleeve + 0.4 * vFace.z, vFace.z - 0.16 * down);
      uv += 8.0 * sin(0.065 * uv.yx + 0.02 * down);
      float stem = uv.y + 120.0 + 51.0 * sin(0.029 * uv.x + 0.017 * down);
      float vein = 0.37 * uv.x + 0.21 * abs(stem) - 0.0014 * stem * stem;
      float ink = smoothstep(-0.2, 0.5, sin(vein) - 0.011 * abs(stem) + 0.36);
      ink *= (1.0 - smoothstep(22.0, 94.0, abs(sleeve - 308.0))) * clothDetail;
      ink += 1.0 - smoothstep(1.5, 4.0, abs(sleeve - 584.0));
      vec3 sleeveColor = mix(0.54 * uSuit, vec3(0.93, 0.63, 0.39), clamp(ink, 0.0, 1.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, sleeveColor, panel * garmentA);
    }
    float scale = uRashGuard ? 1.0 : 0.4;
    foldHeight = clothDetail * fabric * (0.0031 * scale * folds + 0.0013 * binding - 0.00055 * seam);
    diffuseColor.rgb *= 1.0 - clothDetail * fabric * (0.22 * hem + 0.15 * binding
                      + 0.20 * scale * max(0.0, -folds));
  }
`;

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
type Portrait = 'surfer1' | 'surfer2' | 'kai' | 'default';
const irisColors = {
  default: 'vec3(0.54, 0.32, 0.17)', kai: 'vec3(0.31, 0.41, 0.34)',
  surfer1: 'vec3(0.84, 0.40, 0.19)', surfer2: 'vec3(0.52, 0.68, 0.51)',
};

/**
 * The exported MakeHuman material rebuilt as a wet physical surface. Skin is
 * opaque with a clear coat of water. Keep the hair cut out for depth sorting,
 * but preserve fractional coverage on the fine brows and lashes.
 */
export function wetMaterial(source: MeshStandardMaterial, role: SurfaceRole, portrait: Portrait = 'default'): MeshPhysicalMaterial {
  const tied = portrait === 'surfer1' || portrait === 'surfer2';
  const material = new MeshPhysicalMaterial({
    name: source.name, map: source.map, normalMap: source.normalMap,
    roughnessMap: source.roughnessMap, color: source.color.clone(),
  });
  if (role === 'skin') {
    if (portrait === 'kai') material.color.multiply(new Color('#f6daca'));
    if (portrait === 'surfer1') material.color.multiply(new Color(1.27, 1.44, 1.37));
    if (portrait === 'surfer2') material.color.multiply(new Color(0.92, 0.65, 0.49));
    material.roughness = 0.58;
    // A thin water film catches the sky above the skin's broad, rough response.
    material.clearcoat = tied ? 0.14 : 0.24;
    material.clearcoatRoughness = tied ? 0.42 : 0.32;
    material.clearcoatNormalMap = source.normalMap;
    material.clearcoatNormalScale.setScalar(0.35);
  } else if (role === 'cards') {
    const style = strandStyles[source.name];
    if (style) {
      // UVs authored in Blender run across each lock and down to its tip.
      // The pinned cap has very little V range. Anisotropy here and on
      // the subpixel wisps would flash white as the head moves.
      material.anisotropy = style.tied ? 0 : 0.43;
      material.roughness = 0.48;
      material.specularIntensity = style.specular;
      material.clearcoat = 0.12;
      material.clearcoatRoughness = 0.35;
      if (style.tied && !style.fine) {
        material.alphaTest = 0.35;
        material.alphaToCoverage = true;
      }
      material.onBeforeCompile = shader => {
        const strand = (style.tied ? 'centroid ' : '') + 'varying vec2 vStrand;\n';
        shader.vertexShader = strand + shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\nvStrand = uv;');
        shader.fragmentShader = strand + shader.fragmentShader.replace('#include <map_fragment>', `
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
          ${style.tied ? `
            // Wider groups of fibres are still visible after the finest
            // lines disappear. Keep the shading fixed to the wet shape.
            float locks = sin(32.0 * u + 16.0 * shade + sin(18.0 * vStrand.y));
            locks += sin(71.0 * u + 32.0 * shade) * (1.0 - smoothstep(0.03, 0.08, px));
            locks *= 1.0 - smoothstep(0.06, 0.16, px);
            fibres += 0.85 * locks;
            diffuseColor.rgb *= 1.0 + 0.18 * locks;
            // Shade zero is the pinned scalp. Feather its leading edge
            // between the individual roots, retaining an opaque depth pass.
            if (shade == 0.0) {
              float edge = (1.0 - vStrand.y) * 1970.0 + 0.13 * locks;
              diffuseColor.a = smoothstep(-0.15, 0.89, edge);
            }
          ` : ''}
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
    if (tied && facialHair) material.opacity = portrait === 'surfer1' ? 0.86 : 0.61;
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
    material.clearcoat = tied ? 0.22 : 0.65;
    if (tied) material.specularIntensity = 0.42;
    material.clearcoatRoughness = 0.16;
    material.alphaTest = 0.5;
    if (source.map) {
      material.customProgramCacheKey = () => 'eyes-' + portrait;
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          // Both irises on the MakeHuman brown_eye atlas, in glTF UV space.
          vec2 eye = (vMapUv - (vMapUv.x < 0.5 ? vec2(0.291, 0.713) : vec2(0.705, 0.298))) / 0.115;
          float radius = length(eye);
          float iris = 1.0 - smoothstep(0.89, 1.04, radius);
          vec3 pigment = ${irisColors[portrait]};
          vec3 tint = pigment * diffuseColor.r;
          diffuseColor.rgb = mix(diffuseColor.rgb, tint, iris);
          // Shade the limbal ring and the part sheltered by the upper lid.
          diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.72, 0.96, radius) * iris;
          diffuseColor.rgb *= 0.48 + 0.44 * smoothstep(-0.75, 0.45, eye.y);
          ${tied ? `
            // Warm the whites under the lids and preserve the darker pupil.
            diffuseColor.rgb *= mix(vec3(0.66, 0.59, 0.55), vec3(1.0), iris);
            float ring = smoothstep(0.28, 0.48, radius) * (1.0 - smoothstep(0.70, 0.95, radius));
            diffuseColor.rgb += pigment * ring * (0.020 + 0.013 * eye.y);
            // A small sky reflection on the convex cornea in view space.
            float glint = length(normalize(vNormal).xy - vec2(0.15, 0.18));
            diffuseColor.rgb += vec3(0.29) * (1.0 - smoothstep(0.018, 0.067, glint)) * iris;
          ` : ''}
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
  const tied = strandStyles[material.name]?.tied;
  material.customProgramCacheKey = () => 'surfer-hair-' + material.name;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef OCEAN_CONTACT
          float soaked = smoothstep(0.0, 0.93, vMoisture);
          diffuseColor.rgb *= mix(vec3(1.09), vec3(0.43, 0.39, 0.36), soaked);
          roughnessFactor = mix(min(0.74, roughnessFactor + 0.09), ${tied ? 0.47 : layered ? 0.39 : 0.28}, soaked);
        #endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #if defined(OCEAN_CONTACT) && defined(USE_CLEARCOAT)
            material.clearcoat = mix(0.025, ${tied ? 0.052 : layered ? 0.11 : 0.32}, soaked * soaked);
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
export function dressMaterial(material: MeshPhysicalMaterial, colors: OutfitColors, eyeCentre = new Vector3(), portrait: Portrait = 'default'): MeshPhysicalMaterial {
  const tied = portrait === 'surfer1' || portrait === 'surfer2';
  // Use Three's tangent frame on the body's UVs, keeping any authored skin normal.
  const weave = stretchFabric();
  material.normalMap ??= weave;
  const hasSkinNormal = material.normalMap !== weave;
  const uniforms = { uSuit: { value: colors.suit.clone() }, uAccent: { value: colors.accent.clone() }, uBottoms: { value: colors.bottoms.clone() }, uRashGuard: { value: false } };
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
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D uWeave;\nuniform bool uRashGuard;' + (tied ? foldProfile : ''))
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
          ${tied ? `
            // Irregular sun spots across the bridge and cheeks. Attach the
            // pattern to the skin, including through head turns and LODs.
            vec2 spot = (vFace.xy + vFace.z * vec2(0.18, 0.08)) / 3.5;
            vec2 cell = floor(spot);
            vec3 seed = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
            seed += dot(seed, seed.yzx + 33.33);
            vec3 jitter = fract((seed.xxy + seed.yzz) * seed.zyx);
            float bridge = 1.0 - smoothstep(3.0, 16.0, abs(face.y + 19.0));
            float spots = max(cheek, bridge * (1.0 - smoothstep(18.0, 56.0, face.x)));
            float radius = length(fract(spot) - 0.25 - 0.5 * jitter.xy);
            float pigment = smoothstep(0.53, 0.99, jitter.z) * (1.0 - smoothstep(0.06, 0.29, radius));
            tone *= 1.0 - spots * pigment * vec3(0.29, 0.39, 0.43);
            tone += vec3(0.18, 0.14, 0.10) * socket + vec3(0.04, -0.02, -0.035) * bridge;
            tone *= 1.0 - 0.22 * smoothstep(39.0, 63.0, face.y + 0.22 * face.x);
          ` : ''}
          ${portrait === 'kai' ? `
            float jaw = smoothstep(59.0, 86.0, -face.y + face.x * 0.5);
            float lip = 1.0 - smoothstep(0.60,1.25,length((face - vec2(0.0,-69.0))/vec2(34.0,14.0)));
            float stubble = jaw * (1.0 - lip) * smoothstep(-125.0,-106.0,face.y);
            tone *= 1.0 - stubble * (vec3(0.22,0.17,0.12) + 0.22 * grain);
            tone *= 1.0 - cheek * 0.30 * smoothstep(0.91,0.995,grain);
          ` : ''}
          diffuseColor.rgb *= mix(vec3(1.0), tone, skinDetail * smoothstep(-60.0,-28.0,vFace.z));
        }
        float fabric = garmentA + garmentB;
        ${tied ? `
          // Both coverage weights already account for the overlapping hems.
          diffuseColor.rgb = (1.0 - fabric) * diffuseColor.rgb
                           + garmentA * mix(uSuit, uAccent, accent) + garmentB * uBottoms;
        ` : `
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSuit, uAccent, accent), garmentA);
          diffuseColor.rgb = mix(diffuseColor.rgb, uBottoms, garmentB);
        `}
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
        ${tied ? garmentRelief : ''}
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
          ${tied ? 'roughnessFactor += 0.085 * wet;' : ''}
        #endif`)
      .replace('#include <normal_fragment_maps>', `${hasSkinNormal ? '#include <normal_fragment_maps>' : ''}
        normal = normalize(normal + tbn * vec3(weave.xy * fabric, 0.0));
        ${tied ? `
          // Screen-space surface gradient of the fabric relief, in metres.
          vec3 dx = -dFdx(vViewPosition), dy = -dFdy(vViewPosition);
          vec3 rx = cross(dy, normal), ry = cross(normal, dx);
          float det = dot(dx, rx);
          vec3 relief = dFdx(foldHeight) * rx + dFdy(foldHeight) * ry;
          normal = normalize(normal - sign(det) * relief / max(abs(det), 1e-10));
        ` : ''}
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
            ${tied ? `
              material.clearcoat *= 1.0 - 0.37 * wet;
              material.clearcoatRoughness += 0.09 * wet;
            ` : ''}
          #endif
        #endif`);
  };
  material.customProgramCacheKey = () => `surfer-outfit-${hasSkinNormal}-${portrait}`;
  material.needsUpdate = true;
  return material;
}

/** New outfit colours for a dressed material: uniforms only, no recompile. */
export function setOutfitColors(material: MeshPhysicalMaterial, colors: OutfitColors, rashGuard = false): void {
  const uniforms = material.userData.outfit as { uSuit: { value: Color }; uAccent: { value: Color }; uBottoms: { value: Color }; uRashGuard: { value: boolean } } | undefined;
  if (!uniforms) return;
  uniforms.uSuit.value.copy(colors.suit);
  uniforms.uAccent.value.copy(colors.accent);
  uniforms.uBottoms.value.copy(colors.bottoms);
  uniforms.uRashGuard.value = rashGuard;
}
