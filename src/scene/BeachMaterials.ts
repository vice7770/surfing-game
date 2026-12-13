import {
  Color, MeshPhysicalMaterial, MeshStandardMaterial, Vector3, PointLight, RepeatWrapping, SRGBColorSpace, TextureLoader,
  type Group, type Texture,
} from 'three';
import type { ConcretePreset } from '../game/Settings';

import { canyonSandDetailMap, DRY_SAND_COLOR, sandTextureFragment, sandTexturePars } from './water/sandTexture';
import { hazeMaterial } from './water/hazeLand';

export const BEACH_DETAIL = {
  low:    { size: 0, normals: false, filtering: 1, lamps: 0, blades: 8, shade: 0 },
  medium: { size: 1, normals: false, filtering: 2, lamps: 0, blades: 14, shade: 0 },
  high:   { size: 1, normals: true, filtering: 4, lamps: 1, blades: 22, shade: 512 },
  ultra:  { size: 2, normals: true, filtering: 8, lamps: 3, blades: 32, shade: 1024 },
} as const;

/** Keep scanned materials local to a beach visit. The procedural finish also
 * covers slow or failed loads. A preset switch retires pending requests. */
export function beachMaterials(root: Group, grain: Texture, sunHeight: number, roots?: Texture) {
  const wood = new MeshStandardMaterial({ roughness: 0.6, map: grain });
  // The GLB has grain-aligned UVs and vertex visibility baked in Blender.
  const timber = hazeMaterial(new MeshStandardMaterial({ roughness: 0.62, map: grain, vertexColors: true }));
  timber.normalScale.setScalar(0.68);
  const glass = new MeshPhysicalMaterial({ roughness: 0.16, ior: 1.52, clearcoat: 0.45, clearcoatRoughness: 0.1 });
  const metal = new MeshStandardMaterial({ metalness: 0.88, roughness: 0.24 });
  const resin = new MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.86, clearcoatRoughness: 0.18 });
  const sand = new MeshStandardMaterial({ roughness: 0.98, color: DRY_SAND_COLOR });
  wood.normalScale.setScalar(0.7);
  sand.normalScale.setScalar(0.26);

  // The flat beach uses unlit sand. Match it exactly at the toe and let the
  // slope pick up directional light and extra scan relief above the join.
  const sun = new Vector3(0, 1, 0);
  sand.onBeforeCompile = shader => {
    shader.uniforms.waterSunDirection = { value: sun };
    shader.uniforms.canyonSandDetail = canyonSandDetailMap();
    shader.uniforms.sandTide = { value: 0 };
    shader.uniforms.duneRoots = { value: roots ?? null };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vSeabedWorld;
        varying float vSeabedSand;
        varying float vSlope;
        varying vec2 vRootUv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSeabedWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSeabedSand = 1.0;
        vRootUv = vec2(uv.x * (4.0 / 6.0), 0.5 + uv.y / 60.0);
        vSlope = smoothstep(0.18, 0.68, uv.x);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vSeabedWorld;
        varying float vSlope;
        varying vec2 vRootUv;
        uniform sampler2D duneRoots;
        uniform vec3 waterSunDirection;
        ${sandTexturePars}`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          float grain = dot(texture2D(map, vMapUv).rgb, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb *= 1.0 + vSlope * clamp((grain - 0.24) * 0.48, -0.07, 0.07);
        #endif
        ${sandTextureFragment(false)}
        // Use the same sun as the beach. The tufts cast a short soft shade
        // down-sun and the denser contact stays directly below their roots.
        vec2 towardSun = vec2(waterSunDirection.z, -waterSunDirection.x) * vec2(1.0 / 6.0, 1.0 / 240.0);
        towardSun *= 0.18 / max(0.35, waterSunDirection.y);
        float contact = texture2D(duneRoots, vRootUv).r;
        float shade = texture2D(duneRoots, vRootUv + towardSun).r;
        diffuseColor.rgb *= 1.0 - 0.36 * contact - 0.18 * shade;`)
      .replace('#include <opaque_fragment>', `
        outgoingLight = mix(diffuseColor.rgb, outgoingLight, 0.32 * vSlope);
        #include <opaque_fragment>`);
  };
  sand.customProgramCacheKey = () => 'canyon-dune';
  hazeMaterial(sand);

  // The scan's boards run along U. Project each instanced beam in metres,
  // with grain along its longest visible axis and a different offset per cut.
  wood.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      #ifdef USE_MAP
        vec3 span = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec2 face = abs(normal.y) > 0.5 ? span.xz : (abs(normal.x) > 0.5 ? span.zy : span.xy);
        vec2 cut = (uv - 0.5) * face;
        vMapUv = (face.x > face.y ? cut : cut.yx) / 2.45 + instanceMatrix[3].xz * vec2(0.37, 0.61);
        #ifdef USE_NORMALMAP
          vNormalMapUv = vMapUv;
        #endif
      #endif
    `);
  };

  const evening = sunHeight < 0.25;
  const bulb = new MeshStandardMaterial({
    color: '#fff0bd', emissive: '#ffac50', emissiveIntensity: evening ? 4.5 : 0.55,
  });
  const lights: PointLight[] = [];
  const maps: Texture[] = [];
  let active: ConcretePreset | undefined;
  let generation = 0;
  function clear() {
    generation++;
    for (const light of lights.splice(0)) light.removeFromParent();
    for (const map of maps.splice(0)) map.dispose();
    timber.map = grain;
    timber.normalMap = null;
    timber.color.set(0xffffff);
    timber.needsUpdate = true;
    wood.map = grain;
    sand.map = wood.normalMap = sand.normalMap = null;
    wood.color.set(0xffffff);
    wood.needsUpdate = sand.needsUpdate = true;
  }
  function setDetail(detail: ConcretePreset) {
    if (active === detail) return;
    clear();
    active = detail;
    const { size, normals, filtering, lamps } = BEACH_DETAIL[detail];
    glass.clearcoat = normals ? 0.45 : 0;
    resin.clearcoat = normals ? 0.86 : 0;
    glass.needsUpdate = resin.needsUpdate = true;
    if (!size) return;
    if (evening && lamps) {
      for (const x of lamps === 3 ? [-2.5, -0.5, 1.5] : [-0.5]) {
        const light = new PointLight(0xffb468, lamps === 3 ? 5 : 9, lamps === 3 ? 3.7 : 5, 2);
        light.position.set(x, 2.09, 1);
        root.add(light);
        lights.push(light);
      }
    }
    const version = generation;
    const loader = new TextureLoader();
    function load(name: string, material: MeshStandardMaterial, tint: Color, normal: boolean) {
      const url = '/assets/medao/' + name + '-' + size + 'k' + (normal ? '-normal' : '') + '.jpg';
      const map = loader.load(url, texture => {
        if (version !== generation) return;
        texture.wrapS = texture.wrapT = RepeatWrapping;
        texture.anisotropy = filtering;
        if (normal) material.normalMap = texture;
        else {
          texture.colorSpace = SRGBColorSpace;
          material.map = texture;
          material.color.copy(tint);
        }
        if (material === wood) {
          timber.map = wood.map;
          timber.normalMap = wood.normalMap;
          timber.color.copy(wood.color);
          timber.needsUpdate = true;
        }
        material.needsUpdate = true;
      });
      maps.push(map);
    }
    // Balance the dark scans against the sun-bleached timber and local sand.
    for (const normal of normals ? [false, true] : [false]) {
      load('wood', wood, new Color(3.35, 3.8, 4.3), normal);
      load('sand', sand, new Color(DRY_SAND_COLOR), normal);
    }
  }
  return {
    wood, timber, sand, bulb, glass, metal, resin, sun, setDetail,
    dispose() {
      clear();
      timber.dispose();
      wood.dispose();
      sand.dispose();
      bulb.dispose();
      glass.dispose();
      metal.dispose();
      resin.dispose();
    },
  };
}
