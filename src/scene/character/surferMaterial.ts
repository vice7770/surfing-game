import { Color, CustomBlending, OneFactor, Vector3, MeshPhysicalMaterial, RepeatWrapping, Texture, TextureLoader, ZeroFactor, type MeshStandardMaterial } from 'three';
import { devParam } from '../../devTools';
import { applyHairCards } from './hairStrands';
import { skinDetail } from './skinDetail';
import { surfPrint } from './surfPrint';
import { strandStyles } from './hairStyles';

export interface OutfitColors {
  suit: Color;
  accent: Color;
  bottoms: Color;
}

/** Black neoprene with a teal yoke; coral swimwear. */
export const DEFAULT_COLORS: OutfitColors = { suit: new Color('#121417'), accent: new Color('#1f6f78'), bottoms: new Color('#c8553d') };

/**
 * `?wetLook=once`: a wet surfer mirrors the sky once, in the film of water. Without it the skin and the cloth under the film mirror it
 * as well, as if they stood in air: a black suit comes out of the sea silver, and wet skin has a pale veil. Off, the programs are as
 * they were, byte for byte.
 */
export function wetLookOnce(search?: string): boolean {
  return devParam('wetLook', search) === 'once';
}

/**
 * What the surface under a film of water keeps of its own mirror. Between water and skin or neoprene (n 1.33 and 1.5) there is hardly
 * one: 0.0036 of the light at right angles, 0.09 of what the same surface throws back in air. Dry (`wet` 0) it is a factor of 1.
 * `film` is how much of the surface has the film: where the water breaks up, the surface keeps its mirror.
 */
const underFilm = (film: string) => `
              float underWater = mix(1.0, 0.09, ${film});
              material.specularColor *= underWater;
              material.specularColorBlended *= underWater;
              material.specularF90 *= underWater;`;
/** After these lines the film of water is on: over all of a surfer, and in runs over the rebuilt surfers' skin. */
const FILM_ON = 'material.clearcoatRoughness = mix(0.46, 0.74 * material.clearcoatRoughness, min(1.0, wet + bead));';
const RUNS_ON = 'material.clearcoatRoughness += bareWet * (0.18 - 0.12 * runs);';

/** The woven outer layer scatters highlights more broadly than wet skin. */
const FABRIC_ROUGHNESS = 0.53;

// Coordinates in mm on the undeformed body. The torso cloth gathers at
// the waist and the sleeves bunch at the elbows. Fade before subpixel folds.
const foldProfile = `
  float tuck(vec2 p, vec2 origin, float slope, float span, float width) {
    p -= origin;
    float along = p.x / span;
    float offset = (p.y - slope * p.x) / width + 0.64 * along * along;
    offset += 0.10 * sin(7.0 * along + 0.037 * origin.y);
    float ridge = 1.0 - smoothstep(0.0, 1.25, abs(offset));
    float dip = 1.0 - smoothstep(0.0, 0.86, abs(offset + 0.94));
    return (ridge - 0.72 * dip) * (1.0 - smoothstep(0.12, 1.0, abs(along)));
  }
`;

const garmentRelief = (shell: boolean) => `
  float across = abs(vFace.x);
  float down = -vFace.y;
  float clothDetail = 1.0 - smoothstep(4.0, 15.0, length(fwidth(vFace)));
  float foldHeight = 0.0;
  if (fabric > 0.0) {
    float folds = 0.0;
    float piping = 0.0;
    if (clothDetail > 0.0 && down > 350.0 && down < 670.0 && across < 160.0) {
      vec2 p = vec2(vFace.x, down + 0.10 * vFace.z + 0.001 * across * across);
      folds = 0.46 * tuck(p, vec2(48.0, 395.0), -0.22, 107.0, 9.0)
            + 0.41 * tuck(p, vec2(68.0, 408.0), -0.27, 74.0, 7.0)
            + 0.72 * tuck(p, vec2(-73.0, 452.0), -0.36, 116.0, 12.0)
            + 0.51 * tuck(p, vec2(92.0, 469.0), 0.24, 72.0, 10.0)
            + 0.85 * tuck(p, vec2(55.0, 512.0), -0.34, 128.0, 14.0)
            + 0.50 * tuck(p, vec2(-89.0, 541.0), 0.16, 85.0, 11.0)
            + tuck(p, vec2(7.0, 561.0), -0.23, 154.0, 11.0)
            + 0.73 * tuck(p, vec2(82.0, 580.0), -0.47, 98.0, 9.0)
            + 0.45 * tuck(p, vec2(-28.0, 605.0), -0.08, 158.0, 8.0);
    } else if (uRashGuard && !uZipJacket && clothDetail > 0.0 && across < 195.0 && down > 660.0 && down < 856.0) {
      // Gather the fabric under the waistband and pull it toward the vent.
      vec2 p = vec2(across, down - 0.07 * vFace.z);
      folds = 0.60 * tuck(p, vec2(54.0, 713.0), -0.62, 74.0, 7.5)
            + 0.76 * tuck(p, vec2(33.0, 739.0), -0.39, 68.0, 8.0)
            + 0.66 * tuck(p, vec2(104.0, 765.0), -0.26, 104.0, 10.0)
            + 0.52 * tuck(p, vec2(155.0, 771.0), 0.61, 58.0, 7.5);
    } else if (clothDetail > 0.0 && across > 220.0) {
      vec2 arm = vec2(vFace.z + 97.0, across + down);
      folds = 0.58 * tuck(arm, vec2(0.0, 732.0), 0.2, 75.0, 14.0)
            + 0.64 * tuck(arm, vec2(9.0, 757.0), -0.7, 86.0, 11.0)
            + 0.33 * tuck(arm, vec2(26.0, 781.0), -0.4, 68.0, 12.0);
    }
    float edgeDistance = ${shell ? 'abs(vCoverage.x)' : 'abs(mix(vCoverage.x, vCoverage.y, step(garmentA, garmentB)))'};
    float binding = 1.0 - smoothstep(0.003, 0.009, edgeDistance);
    float hem = 1.0 - smoothstep(0.0007, 0.0025, abs(binding - 0.4) * 0.008);
    if (uZipJacket) {
      // Millimetres in the rest pose. The arched gusset sweeps from the
      // waist to the underside of the sleeve and around to the back.
      float waist = 88.0 + 0.00052 * (down - 456.0) * (down - 456.0);
      float arch = 226.0 + 0.012 * (across - 152.0) * (across - 152.0);
      float sleeve = smoothstep(152.0, 237.0, across);
      float under = mix(arch, 377.0 + 1.21 * (across - 237.0), sleeve);
      float overlap = max(0.0, 38.0 - abs(waist - across - (under - down)));
      float cut = max(waist - across, under - down) + overlap * overlap / 152.0;
      float panel = 1.0 - smoothstep(-1.5, 1.5, cut);
      float seamLine = 1.0 - smoothstep(0.5, 2.0, abs(cut));
      vec3 sage = vec3(0.124, 0.168, 0.119);
      vec3 jacket = mix(vec3(0.012, 0.017, 0.032), sage, panel);
      jacket *= 1.0 - 0.42 * seamLine;

      float front = smoothstep(-76.0, -48.0, vFace.z);
      float tape = front * (1.0 - smoothstep(6.0, 8.0, across));
      float zip = front * (1.0 - smoothstep(1.6, 3.5, across));
      float teeth = 0.74 + 0.21 * cos(2.8 * down) * clothDetail;
      vec2 tab = vec2(vFace.x + 0.13 * (down - 160.0), down - 170.0);
      float pull = front * (1.0 - smoothstep(0.8, 1.1, length(tab / vec2(4.5, 12.0))));
      pull *= smoothstep(0.5, 1.0, length((tab + vec2(0.0, 4.0)) / vec2(2.2, 4.0)));
      jacket = mix(jacket * (1.0 - 0.53 * tape), vec3(0.53, 0.55, 0.46), max(zip * teeth, pull));
      vec3 kit = (garmentA * jacket + garmentB * sage) * (1.0 - 0.31 * binding);
      diffuseColor.rgb = diffuseColor.rgb * (1.0 - fabric) + kit * (1.0 + weave.a);
      piping = 0.00048 * hem + garmentA * (0.0012 * zip + 0.002 * pull - 0.00044 * seamLine);
      folds *= 0.56;
    } else if (uRashGuard) {
      // The torso and sleeves meet on a curved raglan seam below the collar.
      float yoke = clamp((down - 150.0) / 140.0, 0.0, 1.0);
      float line = mix(52.0, 122.0, yoke) + 13.0 * sin(yoke * 3.14159);
      float sidePanel = smoothstep(252.0, 354.0, down);
      float inset = 96.0 + 0.00072 * (down - 486.0) * (down - 486.0);
      float cut = across - mix(line, inset, sidePanel);
      float sleeve = smoothstep(-1.5, 1.5, cut);
      float raglan = 1.0 - smoothstep(0.35, 1.4, abs(abs(cut) - 1.25));
      // Twin flatlock threads and a fine darker groove down the centre.
      float stitch = 0.78 + 0.22 * sin(1.97 * down) * (1.0 - smoothstep(0.5, 1.5, fwidth(down)));
      float border = 1000.0 * edgeDistance;
      float bindingLine = 1.0 - smoothstep(0.35, 1.30, abs(abs(border - 7.5) - 1.35));
      float placket = 1.0 - smoothstep(1.0, 3.7, abs(cut));
      float band = 1.0 - smoothstep(7.0, 10.0, border);
      float panelSeam = raglan * (1.0 - 0.68 * sidePanel);
      piping = 0.00052 * (raglan * garmentA + bindingLine) + 0.00061 * band;
      vec3 jersey = mix(vec3(0.037, 0.045, 0.070), uSuit, mix(0.097, 0.052, sleeve));
      jersey *= 1.0 - 0.27 * band - 0.20 * placket;
      jersey += vec3(0.18, 0.18, 0.16) * (panelSeam * stitch + 0.70 * bindingLine) * clothDetail;
      vec2 emblem = (vFace.xy - vec2(52.0, -235.0)) / 16.0;
      float wave = abs(emblem.y + 0.22 * sin(3.2 * emblem.x));
      float mark = 1.0 - smoothstep(0.035, 0.09, min(wave, abs(wave - 0.25)));
      jersey += vec3(0.33) * mark * (1.0 - smoothstep(0.66, 1.0, abs(emblem.x))) * smoothstep(-72.0, -48.0, vFace.z);
      // Break up the print with a second layer of smaller leaves.
      vec2 uv = vec2(atan(vFace.x, vFace.z + 99.0) / 3.141593, down / 316.0);
      float dye = texture2D(uPrint, vec2(1.0, 1.22) * uv + vec2(0.06, 0.28)).r;
      float leaf = texture2D(uPrint, 2.5 * uv.yx + vec2(0.11, 0.83)).r;
      dye = clamp(0.13 + 0.83 * dye + 0.26 * (leaf - 0.5) + 0.37 * weave.a, 0.0, 1.0);
      float outside = abs(vFace.z + 92.0 + 0.23 * (down - 680.0));
      float welt = 1.0 - smoothstep(1.8, 4.8, outside);
      float tape = max(band, welt);
      vec3 shorts = mix(0.51 * uBottoms, 1.50 * uSuit + vec3(0.195, 0.198, 0.173), dye * dye);
      float thread = max(bindingLine, 1.0 - smoothstep(0.4, 1.0, abs(outside - 5.0)));
      shorts = mix(shorts, 0.53 * uBottoms, tape) + 0.058 * thread * clothDetail;
      shorts *= mix(0.60, 1.0, smoothstep(621.0, 670.0, down));
      vec3 kit = garmentA * jersey + garmentB * shorts;
      diffuseColor.rgb = diffuseColor.rgb * (1.0 - fabric) + kit * (1.0 + 1.65 * weave.a);
      // Fine radial pulls at the collar and tension toward the underarm.
      vec2 collar = vec2(vFace.x, down);
      folds += garmentA * (0.50 * tuck(collar, vec2(40.0, 194.0), -1.03, 38.0, 9.0)
                         + 0.46 * tuck(collar, vec2(-64.0, 209.0), 0.69, 61.0, 11.0)
                         + 0.29 * tuck(collar, vec2(73.0, 208.0), 0.86, 46.0, 10.0));
      float underarm = smoothstep(95.0, 149.0, across) * (1.0 - smoothstep(169.0, 224.0, across));
      folds += underarm * (tuck(vec2(across, down), vec2(133.0, 284.0), 0.25, 68.0, 8.0)
                      + 0.63 * tuck(vec2(across, down), vec2(151.0, 268.0), 0.75, 58.0, 6.0));
    }
    float scale = uRashGuard ? 1.0 : 0.4;
    foldHeight = clothDetail * fabric * (0.0038 * scale * folds + piping + 0.00086 * binding - 0.00055 * seam);
    diffuseColor.rgb *= 1.0 - clothDetail * fabric * (0.22 * hem + 0.15 * binding
                      + 0.29 * scale * max(0.0, -folds));
  }
`;

// Poly Haven Bi Stretch (CC0), https://polyhaven.com/a/bi_stretch
// RG: tangent slopes, B: roughness, A: luminance and occlusion, centred at 128.
let fabricMap: Texture | undefined;
let fabricReady: Promise<void> | undefined;
export function stretchFabric(): Texture {
  if (fabricMap) return fabricMap;
  const url = new URL('./stretch-fabric.webp', import.meta.url).href;
  if (typeof document === 'undefined') return fabricMap = new Texture();
  let settle!: () => void;
  fabricReady = new Promise<void>(resolve => { settle = resolve; });
  fabricMap = new TextureLoader().load(url, settle, undefined, settle);
  fabricMap.wrapS = fabricMap.wrapT = RepeatWrapping;
  fabricMap.flipY = false;
  fabricMap.anisotropy = 4;
  return fabricMap;
}

/** Static studio shots have no next frame to pick up a late texture. */
export async function waitForFabric(): Promise<void> {
  stretchFabric();
  await fabricReady;
}

export type SurfaceRole = 'skin' | 'cards' | 'eyes';
/** `new`: the rebuilt surfers, whose skin, face and eyes are in their own pictures: nothing is painted here at places of a face. */
type Portrait = 'surfer1' | 'surfer2' | 'kai' | 'default' | 'new';
const irisColors = {
  default: 'vec3(0.54, 0.32, 0.17)', kai: 'vec3(0.31, 0.41, 0.34)',
  surfer1: 'vec3(0.84, 0.40, 0.19)', surfer2: 'vec3(0.52, 0.68, 0.51)', new: '',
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
    if (source.userData.skinMask) material.userData.skinMask = true;
    if (portrait === 'kai') material.color.multiply(new Color('#f6daca'));
    if (portrait === 'surfer1') material.color.multiply(new Color(1.54, 1.72, 1.58));
    if (portrait === 'surfer2') material.color.multiply(new Color(0.82, 0.611, 0.426));
    if (portrait === 'new' && !source.map) material.color.set('#bf8a68');
    material.roughness = 0.58;
    // A thin water film catches the sky above the skin's broad, rough response.
    material.clearcoat = tied ? 0.14 : 0.24;
    material.clearcoatRoughness = tied ? 0.42 : 0.32;
    material.clearcoatNormalMap = source.normalMap;
    material.clearcoatNormalScale.setScalar(0.35);
  } else if (role === 'cards') {
    const style = strandStyles[source.name];
    if (style?.baked) {
      // The mesh's tangent runs along the hair, so the strands of the normal
      // map and the band of light across the locks follow every wave of it.
      material.roughness = 0.50;
      material.anisotropy = 0.62;
      material.anisotropyRotation = Math.PI / 2;
      material.specularIntensity = style.specular;
      material.clearcoat = 0.05;
      material.clearcoatRoughness = 0.4;
      // Solid but for the tiles of fine loose hairs at the foot of its texture.
      material.alphaTest = 0.35;
      material.alphaToCoverage = true;
      // A hair's alpha says how many samples it covers. Left in the canvas it made the picture itself see-through there: the page's
      // or the viewer's white shone through as golden dots. The colour replaces, the alpha only adds up to a full one.
      material.blending = CustomBlending;
      material.blendSrc = OneFactor;
      material.blendDst = ZeroFactor;
      material.blendSrcAlpha = OneFactor;
      material.blendDstAlpha = OneFactor;
      // Single hairs beside the head are seen aslant: from the smaller copies of the picture only dots of them would be left.
      if (style.singles && material.map) material.map.anisotropy = 8;
      material.userData.underWater = new Color(0.43, 0.39, 0.36);
      return hairFinish(material, true);
    }
    if (style) {
      // Its colour is in its shader only: the see-through layer (`water/seeThrough.ts`) draws it wet, between root and tip.
      material.userData.underWater = new Color(...style.root).lerp(new Color(...style.tip), 0.28).multiply(new Color(0.43, 0.39, 0.36));
      // UVs authored in Blender run across each lock and down to its tip.
      // The pinned cap has very little V range. Anisotropy here and on
      // the subpixel wisps would flash white as the head moves.
      material.anisotropy = style.tied ? 0 : 0.43;
      material.specularIntensity = style.specular;
      if (style.tied && style.fine) {
        // The solid layer supplies the water film. Thin strands only need
        // one specular reflection, even when the hair is saturated.
        material.roughness = 0.63;
        applyHairCards(material, style);
        return hairFinish(material, true);
      }
      material.roughness = 0.48;
      material.clearcoat = 0.12;
      material.clearcoatRoughness = 0.35;
      if (style.tied) {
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
              float edge = (1.0 - vStrand.y) * 690.0 + 0.48 * locks;
              diffuseColor.a = smoothstep(-0.20, 1.07, edge);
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
    if (tied && facialHair) {
      const brow = /eyebrow/.test(source.name);
      material.opacity = brow ? (portrait === 'surfer1' ? 0.78 : 0.55) : 0.55;
      if (brow && portrait === 'surfer2') material.color.setRGB(1.0, 0.69, 0.43);
    }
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
  } else if (portrait === 'new') {
    // The eye's own picture, seen from the front: a wet ball in the shade of its lids.
    material.roughness = 0.3;
    material.clearcoat = 0.8;
    material.clearcoatRoughness = 0.06;
    material.customProgramCacheKey = () => 'eyes-new';
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        #ifdef USE_MAP
          vec2 eye = vec2(2.0, -2.0) * vMapUv + vec2(-1.0, 1.0);
          // A brown iris keeps its colour, or the sky in the wet eye turns it grey.
          float brown = smoothstep(1.4, 2.0, diffuseColor.r / max(diffuseColor.g, 0.0001));
          diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, mix(0.62, 1.0, brown));
          float ring = length(eye);
          // The whites are warm, not paper; a dark iris still shows its brown in the light.
          diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.93, 0.85), smoothstep(0.49, 0.56, ring));
          float iris = smoothstep(0.17, 0.24, ring) * (1.0 - smoothstep(0.44, 0.50, ring));
          diffuseColor.rgb *= 1.0 + iris * 1.3 * (1.0 - smoothstep(0.03, 0.12, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))));
          diffuseColor.rgb *= 1.0 - 0.62 * smoothstep(0.36, 0.47, ring) * (1.0 - smoothstep(0.50, 0.55, ring));
          diffuseColor.rgb *= 0.86 * mix(1.0, 0.36, smoothstep(0.02, 0.52, eye.y)) * (1.0 - 0.42 * smoothstep(0.42, 0.86, length(eye)));
        #endif
      `);
    };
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
            diffuseColor.rgb *= mix(vec3(0.75, 0.70, 0.65), vec3(1.0), iris);
            float ring = smoothstep(0.28, 0.48, radius) * (1.0 - smoothstep(0.70, 0.95, radius));
            diffuseColor.rgb += pigment * ring * (0.020 + 0.013 * eye.y);
            // A small sky reflection on the convex cornea in view space.
            float glint = length(normalize(vNormal).xy - vec2(0.13, 0.15));
            diffuseColor.rgb += vec3(0.86) * (1.0 - smoothstep(0.04, 0.14, glint)) * iris;
          ` : ''}
        `);
      };
    }
  }
  return material;
}

/** The rebuilt surfers' lashes: hairs of a third of a millimetre. Thinner than a pixel they fade, and the line painted on the lid is left. */
export function lashMaterial(source: MeshStandardMaterial): MeshStandardMaterial {
  // Dark hairs too thin to mirror the sky.
  const material = Object.assign(source.clone(), { envMapIntensity: 0.25, roughness: 1, transparent: true, depthWrite: false });
  material.customProgramCacheKey = () => 'lashes-new';
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      float pixel = max(abs(dFdx(vViewPosition.x)), 1e-7);
      diffuseColor.a *= smoothstep(0.8, 2.2, 0.00034 / pixel);
      if (diffuseColor.a < 0.02) discard;`);
  };
  return material;
}

/** Dry hair scatters light, saturated locks darken and catch narrow highlights.
 * The uniform volume follows the actual cut, including the moving tips. */
export function hairFinish(material: MeshPhysicalMaterial, layered: boolean) {
  const before = material.onBeforeCompile;
  const { tied, baked } = strandStyles[material.name] ?? {};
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
    // The single hairs at the hairline read the foot of the baked texture (`FOOT` in hairpaint.py). Thinner than a pixel they fade
    // instead of breaking up into dots, and they do not shine: single bright pixels glitter.
    if (baked) shader.fragmentShader = shader.fragmentShader
      .replace('#include <alphatest_fragment>', `float single = 0.0;
        #ifdef USE_MAP
          single = step(0.9302, vMapUv.y);
        #endif
        if (single > 0.5) {
          diffuseColor.a = smoothstep(0.24, 0.85, diffuseColor.a);
          // So does a card of them seen from its edge: a line of dots hung beside the ear and the neck.
          diffuseColor.a *= smoothstep(0.15, 0.4, abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition))));
          if (diffuseColor.a < 0.02) discard;
        } else {
          #include <alphatest_fragment>
        }`)
      .replace('#include <lights_fragment_begin>', `if (single > 0.5) {
          material.specularColor = material.specularColorBlended = vec3(0.0);
          material.specularF90 = 0.0;
          #ifdef USE_CLEARCOAT
            material.clearcoat = 0.0;
          #endif
        }
        #include <lights_fragment_begin>`);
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
  const rebuilt = portrait === 'new';
  // Dark skin is darker than fair brows: there the picture itself says where hair lies on the skin.
  const masked = rebuilt && material.userData.skinMask === true;
  // Use Three's tangent frame on the body's UVs, keeping any authored skin normal.
  const shell = material.name === 'Human.surfwear';
  const weave = stretchFabric();
  material.normalMap ??= weave;
  const hasSkinNormal = material.normalMap !== weave;
  const uniforms = { uSuit: { value: colors.suit.clone() }, uAccent: { value: colors.accent.clone() }, uBottoms: { value: colors.bottoms.clone() }, uRashGuard: { value: false }, uZipJacket: { value: false } };
  material.userData.outfit = uniforms;
  // Its picture is of dry skin: the layer under the water shows it as the water does (`skinInWater`, `seeThrough.ts`).
  if (rebuilt) material.userData.drySkin = true;
  const once = wetLookOnce();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.uniforms.uEyeCentre = { value: eyeCentre };
    shader.uniforms.uWeave = { value: weave };
    if (rebuilt || tied && !shell) shader.uniforms.uSkin = { value: skinDetail() };
    if (tied) shader.uniforms.uPrint = { value: surfPrint() };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 outfitCoverage;\nuniform vec3 uEyeCentre;\nvarying vec3 vFace;\nvarying vec4 vCoverage;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCoverage = ${shell ? 'vec4(outfitCoverage.xy, -1.0, -1.0)' : 'outfitCoverage'};
        vFace = (position - uEyeCentre) * 1000.0;`);
    if (tied && !shell) {
      // Only LOD0 carries the two portrait shapes, in the order checked
      // in surferAssets.test. Keep the shading on the original skin UVs.
      shader.vertexShader = 'varying float vSunSmile;\nvarying float vSmile;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>
          #if defined(USE_MORPHTARGETS) && MORPHTARGETS_COUNT > 1
            vSunSmile = morphTargetInfluences[1];
            vSmile = morphTargetInfluences[0] + vSunSmile;
          #else
            vSunSmile = 0.0;
            vSmile = 0.0;
          #endif`);
      shader.fragmentShader = 'varying float vSunSmile;\nvarying float vSmile;\n' + shader.fragmentShader;
    }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vCoverage;\nvarying vec3 vFace;\nuniform vec3 uSuit;\nuniform vec3 uAccent;\nuniform vec3 uBottoms;')
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D uWeave;\nuniform bool uRashGuard;\nuniform bool uZipJacket;\nuniform sampler2D uSkin;\nuniform sampler2D uPrint;' + (tied ? foldProfile : ''))
      .replace('#include <map_fragment>', `#include <map_fragment>
        float garmentA = smoothstep(-0.004, 0.004, vCoverage.x);
        float garmentB = smoothstep(-0.004, 0.004, vCoverage.y) * (1.0 - garmentA);
        ${shell ? `
          garmentA = step(0.0, vCoverage.x);
          garmentB = 1.0 - garmentA;
        ` : ''}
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
        ${portrait === 'new' ? '' : `if (vFace.y > -130.0 && vFace.z > -60.0 && skinDetail > 0.0) {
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
            float temple = smoothstep(42.0, 78.0, face.x) * smoothstep(-34.0, 17.0, face.y);
            float hairline = smoothstep(40.0, 74.0, face.y + 0.004 * face.x * face.x);
            tone *= 1.0 - 0.18 * max(temple, hairline);
            tone += vec3(0.075, -0.045, -0.03) * bridge * (1.0 - smoothstep(7.0, 21.0, face.x));
            float spots = max(cheek, bridge * (1.0 - smoothstep(18.0, 56.0, face.x)));
            float radius = length(fract(spot) - 0.25 - 0.5 * jitter.xy);
            float pigment = smoothstep(0.53, 0.99, jitter.z) * (1.0 - smoothstep(0.06, 0.29, radius));
            tone *= 1.0 - spots * pigment * vec3(0.30, 0.45, 0.54);
            tone += vec3(0.22, 0.19, 0.16) * socket + vec3(0.04, -0.02, -0.035) * bridge;
            float brow = 1.0 - smoothstep(4.0, 20.0, length((face - vec2(19.0, 13.0)) * vec2(0.7, 1.2)));
            tone += vec3(0.23, 0.19, 0.17) * brow;
            ${!shell ? `
              // A smile compresses the cheek beside the nose and deepens
              // the crease toward the lip. Fade both ends into the skin.
              float arc = clamp((-face.y - 33.0) / 30.0, 0.0, 1.0);
              float groove = face.x - (15.5 + 21.0*arc - 6.0*arc*arc);
              float gather = sin(3.141593*arc) * (0.25 + 0.75*vSmile);
              tone *= 1.0 - 0.21*gather*(1.0 - smoothstep(0.0, 2.8, abs(groove)));
              tone += 0.061*gather*(1.0 - smoothstep(0.0, 4.5, abs(groove - 3.8)));
              // Stretching the upper lid exposes dark lash pigment from the
              // resting texture. Blend in the surrounding skin as it closes.
              float lid = socket * smoothstep(-1.0, 3.0, face.y);
              vec3 lidSkin = ${portrait === 'surfer1' ? 'vec3(.178,.072,.036)' : 'vec3(.59,.30,.15)'};
              float close = ${portrait === 'surfer1' ? '0.32' : '0.48'} * vSunSmile;
              diffuseColor.rgb = mix(diffuseColor.rgb, lidSkin, lid * (0.18 + close));
              // Soft creases fan out from the outer corner when the cheek lifts.
              vec2 c = face - vec2(45.0, -1.0);
              float edge = smoothstep(0.0, 5.0, c.x) * (1.0 - smoothstep(6.0, 15.0, c.x));
              float fold = min(abs(c.y - 0.16*c.x), abs(c.y + 0.35*c.x + 0.9));
              tone *= 1.0 - 0.19 * edge * vSunSmile * (1.0 - smoothstep(0.0, 0.86, fold));
            ` : ''}
            float crease = abs(face.y + 6.5 + 0.012 * (face.x - 31.0) * (face.x - 31.0));
            tone *= 1.0 - 0.14 * (1.0 - smoothstep(0.0, 1.0, crease)) * socket;
            float lip = 1.0 - smoothstep(0.42, 1.0, length((face - vec2(0.0, -62.0)) / vec2(31.0, 11.0)));
            float lipLine = face.y + 62.0 - 0.0035*face.x*face.x;
            float lowerLip = 1.0 - smoothstep(0.0, 4.0, abs(lipLine + 4.0));
            tone += (vec3(-0.02, 0.055, 0.078) + lowerLip * vec3(0.079, 0.085, 0.082)) * lip;
            tone *= 1.0 - 0.15 * lip * (1.0 - smoothstep(0.0, 2.1, abs(lipLine)));
            tone += vec3(0.044, 0.015, 0.0) * cheek;
            float corner = 1.0 - smoothstep(0.0, 6.0, length(face - vec2(25.0, -60.0)));
            tone *= 1.0 - 0.15 * corner;
            float waterline = 1.0 - smoothstep(0.0, 1.4, abs(face.y + 3.2 - .014*(face.x-31.0)*(face.x-31.0)));
            tone += vec3(0.17, 0.11, 0.08) * socket * waterline;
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
        }`}
        float fabric = garmentA + garmentB;
        ${rebuilt ? `
          // Skin deep under the shorts is as dark as their inside while they are worn (SkinnedSurfer, setOutfit).
          float under = clamp(vCoverage.w - 1.0, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.013, 0.015), under);
          ${masked ? 'diffuseColor.a = mix(diffuseColor.a, 0.2, under);' : ''}
          // The skin's own picture holds everything that sits at a place of the body; here only its finest grain, near.
          vec2 skinUV = vFace.xy + vFace.z * vec2(0.47, 0.33);
          float detailFade = (1.0 - fabric) * (1.0 - smoothstep(1.0, 4.5, length(fwidth(vFace))));
          vec4 micro = texture2D(uSkin, skinUV / 92.0);
          vec2 pores = (micro.rg - 0.5) * detailFade * 2.0;
          diffuseColor.rgb *= 1.0 + 0.05 * pores.x;
          // Brows, beard and lashes, ${masked ? "by the picture's fourth channel (`skin.py`)" : 'by how dark the picture is there'}.
          float bristle = (1.0 - ${masked ? 'smoothstep(0.62, 0.97, diffuseColor.a)' : 'smoothstep(0.035, 0.12, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)))'}) * (1.0 - fabric);
          float hairy = (1.0 - ${masked ? 'smoothstep(0.55, 0.85, diffuseColor.a)' : 'smoothstep(0.07, 0.20, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)))'}) * (1.0 - fabric);
          // Inside the nostrils and between the lips: no sky and no wet shine.
          float hole = (1.0 - ${masked ? 'smoothstep(0.22, 0.42, diffuseColor.a)' : 'smoothstep(0.019, 0.030, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)))'}) * (1.0 - fabric);
          #ifdef OCEAN_CONTACT
            diffuseColor.rgb *= 1.0 - 0.45 * bristle * vMoisture;
          #endif
        ` : ''}
        ${tied ? `
          // Skin grain in millimetres. Fade the tiny specular highlights
          // before the pores fall below a pixel, including in profile.
          vec2 pores = vec2(0.0);
          ${!shell ? `
          vec2 skinUV = vFace.xy + vFace.z * vec2(0.47, 0.33);
          float detailFade = (1.0 - fabric) * (1.0 - smoothstep(1.2, 5.0, length(fwidth(vFace))));
          if (detailFade > 0.0) {
            vec4 micro = texture2D(uSkin, skinUV / 92.0);
            vec4 sun = texture2D(uSkin, (skinUV.yx + vFace.z * vec2(-0.49, 0.17)) / 167.0);
            pores = (micro.rg - 0.5) * detailFade * 2.3;
            float flush = micro.b + 0.65 * sun.b - 0.825;
            vec3 tint = flush * vec3(0.115, -0.135, -0.16) + 0.048 * pores.x;
            tint -= (micro.a + sun.a * 0.7) * vec3(0.31, 0.42, 0.51);
            diffuseColor.rgb *= 1.0 + detailFade * tint;
          }
          ` : ''}
          float knee = 0.0;
          float lowerLeg = 0.0;
          if (vFace.y < -770.0 && fabric < 1.0) {
            // Recover colour in the scanned shadows at the knee, so the
            // light on the sculpted joint can turn with the rest of the leg.
            float h = vFace.y + ${portrait === 'surfer1' ? '1073.0' : '1082.0'};
            float sun = smoothstep(14.0, 166.0, abs(vFace.x));
            float front = smoothstep(-130.0, -55.0, vFace.z);
            knee = (1.0 - smoothstep(8.0, 83.0, abs(h))) * front;
            lowerLeg = (1.0 - smoothstep(28.0, 171.0, abs(h+153.0))) * front;
            vec3 tint = mix(vec3(1.08, 1.055, 1.015), vec3(1.04, 0.97, 0.94), sun);
            vec3 undertone = ${portrait === 'surfer1' ? 'vec3(0.028,0.0105,0.0045)' : 'vec3(0.061,0.029,0.014)'};
            diffuseColor.rgb = diffuseColor.rgb * tint + knee * undertone;
            diffuseColor.rgb *= 1.0 + vec3(0.16, 0.29, 0.21) * knee;
            // Keep the tops of the feet in the same range as the shins.
            diffuseColor.rgb *= 1.0 - 0.15 * smoothstep(1435.0, 1530.0, -vFace.y);
          }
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
        ${tied ? garmentRelief(shell) : ''}
        ${shell ? 'diffuseColor.rgb *= clamp(vCoverage.y, 0.25, 1.0);' : ''}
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
        ${tied ? `
          float tZone = 1.0 - smoothstep(7.0, 31.0, abs(vFace.x));
          float faceSheen = (0.046 + 0.057 * tZone) * smoothstep(-118.0, -76.0, vFace.y);
          roughnessFactor += 0.052 * pores.y - 0.058 * lowerLeg - 0.038 * knee - faceSheen;
        ` : ''}
        ${rebuilt ? 'roughnessFactor += 0.07 * pores.y + 0.16 * bristle - 0.05 * (1.0 - smoothstep(9.0, 34.0, abs(vFace.x))) * smoothstep(-95.0, -60.0, vFace.y) * (1.0 - bristle);' : ''}
        if (uRashGuard) clothRoughness += 0.095;
        roughnessFactor = mix(roughnessFactor, clothRoughness, fabric);
        #ifdef OCEAN_CONTACT
          roughnessFactor = clamp(roughnessFactor + 0.065 - wet * 0.16 - 0.08 * surfaceFilm - 0.13 * bead, 0.15, 0.88);
          ${tied ? 'roughnessFactor += 0.085 * wet;' : ''}
        #endif`)
      .replace('#include <normal_fragment_maps>', `${hasSkinNormal ? '#include <normal_fragment_maps>' : ''}
        normal = normalize(normal + tbn * vec3(weave.xy * fabric, 0.0));
        ${tied ? `
          normal = normalize(normal + tbn * vec3(0.076 * pores, 0.0));
          // Screen-space surface gradient of the fabric relief, in metres.
          vec3 dx = -dFdx(vViewPosition), dy = -dFdy(vViewPosition);
          vec3 rx = cross(dy, normal), ry = cross(normal, dx);
          float det = dot(dx, rx);
          vec3 relief = dFdx(foldHeight) * rx + dFdy(foldHeight) * ry;
          normal = normalize(normal - sign(det) * relief / max(abs(det), 1e-10));
        ` : ''}
        ${rebuilt ? `
          // The wetsuit lies over the skin's small forms.
          normal = normalize(mix(normal, normalize(nonPerturbedNormal + tbn * vec3(weave.xy, 0.0)), 0.85 * fabric));
        ` : ''}
        #ifdef OCEAN_CONTACT
          normal = normalize(normal + tbn * vec3(radial * bead * ${rebuilt ? '(0.35 + 1.35 * fabric)' : '1.7'}, 0.0));
        #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        ${tied && !shell ? `
          // A warm, shallow scattering approximation using the light probes.
          // Preserve the main light's shadows and avoid an emissive skin tint.
          float rim = 1.0 - max(0.0, dot(normal, normalize(vViewPosition)));
          float wrap = (1.0 - fabric) * (0.14 + 0.33 * rim * rim);
          reflectedLight.indirectDiffuse *= 1.0 + wrap * vec3(1.0, 0.58, 0.31);
        ` : ''}
        ${rebuilt ? `
          // Light goes a little way through living skin: the edge of the sun's shadow is warm, and the dark side less grey.
          float bare = (1.0 - fabric) * (1.0 - bristle);
          float sunlit = dot(reflectedLight.directDiffuse, vec3(0.33)) / max(dot(material.diffuseColor, vec3(0.33)), 0.01);
          reflectedLight.directDiffuse *= mix(vec3(1.0), mix(vec3(1.32, 0.94, 0.84), vec3(1.0), smoothstep(0.05, 0.55, sunlit)), bare);
          float rim = 1.0 - max(0.0, dot(normal, normalize(vViewPosition)));
          reflectedLight.indirectDiffuse *= 1.0 + bare * (0.10 + 0.22 * rim * rim) * vec3(1.0, 0.55, 0.36);
        ` : ''}`)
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
          ${rebuilt ? 'clearcoatNormal = normalize(mix(clearcoatNormal, nonPerturbedNormal, 0.9 * fabric));' : ''}
          #ifdef OCEAN_CONTACT
            material.clearcoat = clamp(0.045 + material.clearcoat * wet + 0.28 * surfaceFilm + 0.24 * bead, 0.0, 0.89);
            material.clearcoatRoughness = mix(0.46, 0.74 * material.clearcoatRoughness, min(1.0, wet + bead));
            ${tied ? `
              material.clearcoat *= 1.0 - 0.37 * wet;
              material.clearcoatRoughness += 0.09 * wet;
            ` : ''}
            ${rebuilt ? `
              // Water runs off skin in sheets and breaks up: no closed varnish.
              vec2 sheet = skinUV * vec2(1.0, 0.45) / 13.0;
              vec2 low = floor(sheet), part = smoothstep(0.0, 1.0, fract(sheet));
              vec4 corner = fract(sin(vec4(dot(low, vec2(12.99, 78.23)), dot(low + vec2(1.0, 0.0), vec2(12.99, 78.23)), dot(low + vec2(0.0, 1.0), vec2(12.99, 78.23)), dot(low + 1.0, vec2(12.99, 78.23)))) * 4371.5);
              float runs = mix(mix(corner.x, corner.y, part.x), mix(corner.z, corner.w, part.x), part.y);
              float bareWet = wet * (1.0 - fabric);
              material.clearcoat *= 1.0 - bareWet * (0.80 - 0.36 * smoothstep(0.45, 0.85, runs));
              material.clearcoatRoughness += bareWet * (0.18 - 0.12 * runs);
            ` : ''}
          #endif
          if (uRashGuard) {
            material.clearcoat *= 1.0 - 0.59 * fabric;
            material.clearcoatRoughness = max(material.clearcoatRoughness, 0.46 * fabric);
          }
        #endif
        ${rebuilt ? `
          material.specularColor *= 1.0 - hole;
          material.specularColorBlended *= 1.0 - hole;
          material.specularF90 *= 1.0 - hole;
          #ifdef USE_CLEARCOAT
            material.clearcoat *= 1.0 - hole;
            // Hair breaks the film of water up: brows and beard don't take the wet skin's shine.
            material.clearcoat *= 1.0 - hairy;
          #endif
          material.specularColorBlended *= 1.0 - 0.94 * hairy;
          material.specularF90 *= 1.0 - 0.94 * hairy;
          // Skin that looks down mirrors the sea, the board and the body itself, which the sky's picture doesn't know: the fold of the
          // armpit and the neck under the chin shone white, seen flat. Its light and its colour stay.
          float looksDown = 0.95 * (1.0 - fabric) * smoothstep(-0.15, 0.4, -inverseTransformDirection(nonPerturbedNormal, viewMatrix).y);
          material.specularColor *= 1.0 - looksDown;
          material.specularColorBlended *= 1.0 - looksDown;
          material.specularF90 *= 1.0 - looksDown;
          #ifdef USE_CLEARCOAT
            material.clearcoat *= 1.0 - looksDown;
          #endif
        ` : ''}`);
    if (once) {
      const [on, film] = rebuilt ? [RUNS_ON, 'wet - bareWet * (0.80 - 0.36 * smoothstep(0.45, 0.85, runs))'] : [FILM_ON, 'wet'];
      shader.fragmentShader = shader.fragmentShader.replace(on, () => on + underFilm(film));
    }
  };
  material.customProgramCacheKey = () => `surfer-outfit-${hasSkinNormal}-${portrait}${masked ? '-masked' : ""}-${shell}${once ? '-once' : ''}`;
  material.needsUpdate = true;
  return material;
}

/** New outfit colours for a dressed material: uniforms only, no recompile. */
export function setOutfitColors(material: MeshPhysicalMaterial, colors: OutfitColors, rashGuard = false, zip = false): void {
  const uniforms = material.userData.outfit as { uSuit: { value: Color }; uAccent: { value: Color }; uBottoms: { value: Color }; uRashGuard: { value: boolean }; uZipJacket: { value: boolean } } | undefined;
  if (!uniforms) return;
  uniforms.uSuit.value.copy(colors.suit);
  uniforms.uAccent.value.copy(colors.accent);
  uniforms.uBottoms.value.copy(colors.bottoms);
  uniforms.uRashGuard.value = rashGuard;
  uniforms.uZipJacket.value = zip;
}
