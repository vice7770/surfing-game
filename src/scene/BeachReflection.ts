import {
  Color, LinearMipmapLinearFilter, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, ShadowMaterial, Vector3, Vector4, WebGLRenderTarget,
  type Object3D, type Scene, type WebGLRenderer,
} from 'three';
import { BeachRipples, beachRipplePars } from './water/beachRipples';
import type { WaterSurface } from './WaterSurface';

// Reserved for the walker, carried board and sky lights during the offscreen pass.
const WALKER_LAYER = 29;
const UP = new Vector3(0, 1, 0);

/** Reflect the eye in the local beach tangent plane. A tight, square frustum
 * centred on the walker uses the whole target even at phone aspect ratios. */
export function reflectBeachEye(camera: PerspectiveCamera, eye: Vector3, feet: Vector3, normal: Vector3) {
  camera.position.subVectors(eye, feet).reflect(normal).add(feet);
  camera.lookAt(feet.x, feet.y + 0.9, feet.z);
  camera.updateMatrixWorld();
}

export class BeachReflection {
  private readonly camera = new PerspectiveCamera(26, 1, 0.1, 16);
  private readonly target: WebGLRenderTarget;
  private readonly clear = new Color();
  private readonly enabled: Object3D[] = [];
  private readonly mirrorUniforms = {
    beachMirror: { value: null as WebGLRenderTarget['texture'] | null },
    beachProjection: { value: new Matrix4() },
    beachFeet: { value: new Vector4() },
  };
  readonly uniforms: typeof this.mirrorUniforms & BeachRipples['uniforms'];
  // The unlit seabed doesn't read the sun's shadow map. Catch the actual
  // animated silhouette just above the sand, under the wash and footprints.
  readonly shadow = new Mesh(new PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
    new ShadowMaterial({ opacity: 0.36, depthWrite: false }));

  constructor(size: number, private readonly lights: Object3D[], ripples = new BeachRipples()) {
    this.uniforms = { ...this.mirrorUniforms, ...ripples.uniforms };
    this.target = new WebGLRenderTarget(size, size, { minFilter: LinearMipmapLinearFilter, generateMipmaps: true });
    this.camera.layers.set(WALKER_LAYER);
    this.shadow.renderOrder = -3;
    this.shadow.receiveShadow = true;
    // At low sun the cast shadow can extend beyond the tangent patch.
    this.shadow.material.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec2 patchOffset;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\npatchOffset = position.xz;');
      shader.fragmentShader = 'varying vec2 patchOffset;\n' + shader.fragmentShader.replace(
        '#include <premultiplied_alpha_fragment>', `
          gl_FragColor.a *= 1.0 - smoothstep(3.4, 6.95, length(patchOffset));
          #include <premultiplied_alpha_fragment>`);
    };
  }

  setSize(size: number) {
    this.target.setSize(size, size);
  }

  private readonly enable = (object: Object3D) => {
    if (object.layers.isEnabled(WALKER_LAYER)) return;
    object.layers.enable(WALKER_LAYER);
    this.enabled.push(object);
  };

  render(renderer: WebGLRenderer, scene: Scene, eye: Vector3, actor: Object3D, normal: Vector3,
    water: Pick<WaterSurface, 'beachWetnessAt' | 'beachDepthAt'>, tide: number, sunHeight: number) {
    const feet = actor.position;
    this.shadow.position.copy(feet).addScaledVector(normal, 0.005);
    this.shadow.quaternion.setFromUnitVectors(UP, normal);
    this.shadow.visible = renderer.shadowMap.enabled;
    this.shadow.material.opacity = 0.16 + 0.27 * Math.max(0, sunHeight);
    // The projected figure reaches a few metres towards the eye. Skip the
    // extra draw on dry sand, including the entire terrace.
    const { x, y, z } = feet;
    this.uniforms.beachFeet.value.set(x, y, z, 0);
    const nearX = x + (eye.x - x) * 0.4, nearZ = z + (eye.z - z) * 0.4;
    if (y > tide + 0.45 && water.beachWetnessAt(x, z) < 0.1 && water.beachWetnessAt(nearX, nearZ) < 0.1
      && water.beachDepthAt(nearX, nearZ) < 0.002) {
      this.uniforms.beachMirror.value = null;
      return;
    }
    reflectBeachEye(this.camera, eye, feet, normal);
    this.uniforms.beachProjection.value.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    const background = scene.background;
    const target = renderer.getRenderTarget();
    const shadows = renderer.shadowMap.enabled;
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(this.clear);
    try {
      // Draw the live skinned meshes with the same environment and pose. No
      // second sea, sky, terrain, shadow map, or copy of the character rig.
      actor.traverseVisible(this.enable);
      this.lights.forEach(this.enable);
      scene.background = null;
      renderer.shadowMap.enabled = false;
      renderer.setRenderTarget(this.target);
      renderer.setClearColor(0, 0);
      if (!renderer.autoClear) renderer.clear();
      renderer.render(scene, this.camera);
      this.uniforms.beachMirror.value = this.target.texture;
      this.uniforms.beachFeet.value.w = 1;
    } finally {
      renderer.setRenderTarget(target);
      renderer.setClearColor(this.clear, alpha);
      renderer.shadowMap.enabled = shadows;
      scene.background = background;
      for (const object of this.enabled) object.layers.disable(WALKER_LAYER);
      this.enabled.length = 0;
    }
  }

  dispose() {
    this.shadow.removeFromParent();
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
    this.target.dispose();
  }
}

export const beachReflectionPars = /* glsl */ `
${beachRipplePars}
uniform sampler2D beachMirror;
uniform mat4 beachProjection;
uniform vec4 beachFeet;
`;

// Runs in the sand shader, in linear light. The transparent target is already
// premultiplied by coverage after filtering. Let the moving water draw over it.
export const beachReflectionFragment = /* glsl */ `
    float footDistance = distance(sandWorld, beachFeet.xz);
    if (beachFeet.w > 0.0 && footDistance < 4.5) {
      vec4 clip = beachProjection * vec4(vSeabedWorld, 1.0);
      vec2 uv = 0.5 + 0.5 * clip.xy / max(clip.w, 0.01);
      float spread = smoothstep(0.0, 2.7, footDistance);
      // A low wave bends even the ankle reflection. The sand texture has
      // less leverage there, so reflections stay joined to their planted feet.
      uv += grain * spread * (1.55 - polish) - wave.xy * (0.026 + 0.11 * spread);
      float border = max(abs(uv.x - 0.5), abs(uv.y - 0.5));
      if (border < 0.5) {
        // Filter premultiplied colour and coverage together, using the
        // projected blur width so High and Ultra have the same penumbra.
        float width = 0.0015 + (0.010 + 0.016 * (1.0 - polish)) * spread + 0.018 * length(wave.xy);
        float lod = max(0.0, log2(width * float(textureSize(beachMirror, 0).x)));
        vec4 figure = textureLod(beachMirror, uv, lod);
        float amount = sheen * (0.37 + 0.56 * edge * edge)
          * (1.0 - smoothstep(2.4, 4.5, footDistance)) * (1.0 - smoothstep(0.46, 0.5, border));
        diffuseColor.rgb += amount * (figure.rgb - figure.a * diffuseColor.rgb);
      }
    }
`;
