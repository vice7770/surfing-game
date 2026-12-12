import {
  Color, MeshStandardMaterial, PointLight, RepeatWrapping, SRGBColorSpace, TextureLoader,
  type Group, type Texture,
} from 'three';
import type { ConcretePreset } from '../game/Settings';

export const BEACH_DETAIL = {
  low:    { size: 0, normals: false, filtering: 1, lamps: 0 },
  medium: { size: 1, normals: false, filtering: 2, lamps: 0 },
  high:   { size: 1, normals: true, filtering: 4, lamps: 1 },
  ultra:  { size: 2, normals: true, filtering: 8, lamps: 3 },
} as const;

/** Keep scanned materials local to a beach visit. The procedural finish also
 * covers slow or failed loads. A preset switch retires pending requests. */
export function beachMaterials(root: Group, grain: Texture, sunHeight: number) {
  const wood = new MeshStandardMaterial({ roughness: 0.81, map: grain });
  const sand = new MeshStandardMaterial({ roughness: 0.98, color: '#e1c79d' });
  wood.normalScale.setScalar(0.7);
  sand.normalScale.setScalar(0.26);
  sand.emissive.setRGB(0.085, 0.056, 0.023);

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
    wood.map = grain;
    sand.map = wood.normalMap = sand.normalMap = null;
    wood.color.set(0xffffff);
    sand.color.set('#e1c79d');
    wood.needsUpdate = sand.needsUpdate = true;
  }
  function setDetail(detail: ConcretePreset) {
    if (active === detail) return;
    clear();
    active = detail;
    const { size, normals, filtering, lamps } = BEACH_DETAIL[detail];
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
        material.needsUpdate = true;
      });
      maps.push(map);
    }
    // Balance the dark scans against the sun-bleached timber and local sand.
    for (const normal of normals ? [false, true] : [false]) {
      load('wood', wood, new Color(3.35, 3.8, 4.3), normal);
      load('sand', sand, new Color(3.05, 2.64, 1.84), normal);
    }
  }
  return {
    wood, sand, bulb, setDetail,
    dispose() {
      clear();
      wood.dispose();
      sand.dispose();
      bulb.dispose();
    },
  };
}
