import { DoubleSide, Group, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { ConcretePreset } from '../game/Settings';
import { hazeMaterial } from './water/hazeLand';

function release(model: Group, timber: MeshStandardMaterial) {
  model.removeFromParent();
  model.traverse(child => {
    if (!(child instanceof Mesh)) return;
    child.geometry.dispose();
    if (child.material !== timber) child.material.dispose();
  });
}

/** Leave the small kiosk in place on low, while streaming, or if the asset is unavailable.
 * The two versions have identical anchors, seating positions and walkable clearances. */
export function medaoPavilion(root: Group, basic: Group, menu: Object3D, timber: MeshStandardMaterial,
  evening: boolean, onLoad: (model: Group) => void) {
  let model: Group | undefined;
  let detailed = false, disposed = false, loading = false;
  function show() {
    const visible = detailed && !!model;
    basic.visible = !visible;
    if (model) model.visible = visible;
    menu.position.set(2.85, 1.857, visible ? 1.913 : 1.66);
  }
  async function load() {
    loading = true;
    try {
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const { scene } = await loader.loadAsync('/assets/medao/pavilion.glb');
      if (disposed) return release(scene, timber);
      scene.traverse(child => {
        if (!(child instanceof Mesh)) return;
        const material: MeshStandardMaterial = child.material;
        if (material.name === 'Timber') {
          material.dispose();
          child.material = timber;
          return;
        }
        if (['Canvas', 'Leaves', 'Cane'].includes(material.name)) material.side = DoubleSide;
        if (material.name === 'Light' || material.name === 'Strip') {
          material.emissive.set('#ffb15e');
          material.emissiveIntensity = (material.name === 'Strip' ? 0.6 : 1) * (evening ? 4.5 : 0.68);
        }
        if (material.name === 'Letters') material.emissive.set('#55422a');
        hazeMaterial(material);
      });
      model = scene;
      root.add(scene);
      show();
      onLoad(scene);
    } catch (error) {
      if (!disposed) console.warn('Using the lightweight Medão kiosk.', error);
    } finally {
      loading = false;
    }
  }
  return {
    setDetail(preset: ConcretePreset) {
      detailed = preset !== 'low';
      show();
      if (detailed && !model && !loading && !disposed) void load();
    },
    dispose() {
      disposed = true;
      if (model) release(model, timber);
    },
  };
}
