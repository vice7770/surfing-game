import {
  Color, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, ShadowMaterial, Vector3, Vector4, WebGLRenderTarget,
  type Object3D, type Scene, type WebGLRenderer,
} from 'three';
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
  readonly uniforms = {
    beachMirror: { value: null as WebGLRenderTarget['texture'] | null },
    beachProjection: { value: new Matrix4() },
    beachFeet: { value: new Vector4() },
  };
  // The unlit seabed doesn't read the sun's shadow map. Catch the actual
  // animated silhouette just above the sand, under the wash and footprints.
  readonly shadow = new Mesh(new PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
    new ShadowMaterial({ opacity: 0.36, depthWrite: false }));

  constructor(size: number, private readonly lights: Object3D[]) {
    this.target = new WebGLRenderTarget(size, size);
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
uniform sampler2D beachMirror;
uniform mat4 beachProjection;
uniform vec4 beachFeet;
`;

// Runs in the sand shader, in linear light. The transparent target is already
// premultiplied by coverage after filtering. Let the moving water draw over it.
export const beachReflectionFragment = /* glsl */ `
  float footDistance = distance(sandWorld, beachFeet.xz);
  float moisture = smoothstep(0.10, 0.91, max(sandDamp, sandTideDamp));
  float pool = 1.0 - smoothstep(0.025, 0.145, sandWaterDepth);
  if (beachFeet.w > 0.0 && footDistance < 4.0 && moisture * pool > 0.001) {
    vec4 mirrorClip = beachProjection * vec4(vSeabedWorld, 1.0);
    vec2 uv = 0.5 + 0.5 * mirrorClip.xy / max(mirrorClip.w, 0.01);
    if (all(lessThan(abs(uv - 0.5), vec2(0.49)))) {
      float spread = smoothstep(0.02, 2.4, footDistance);
      // The reflection softens away from the contact and breaks up in the
      // same sand grain and flowing depths that darken the swash margin.
      vec2 ripple = vec2(sandGrain, sandMottled) * 0.004 + sandScan * 0.037
        + vec2(0.05, 0.22) * clamp(sandWaterDepth, 0.0, 0.12);
      uv += ripple * spread;
      vec2 blur = (0.0018 + spread * (0.011 - 0.005 * moisture)) * vec2(1.0, 1.65);
      vec4 figure = 0.32 * texture2D(beachMirror, uv) + 0.17 * (
        texture2D(beachMirror, uv + blur) + texture2D(beachMirror, uv - blur)
        + texture2D(beachMirror, uv + vec2(blur.x, -blur.y)) + texture2D(beachMirror, uv - vec2(blur.x, -blur.y)));
      float amount = moisture * pool * (0.28 + 0.56 * sandGrazing * sandGrazing)
        * (1.0 - smoothstep(2.1, 4.0, footDistance)) * clamp(vSeabedSand, 0.0, 1.0);
      diffuseColor.rgb += amount * (figure.rgb - figure.a * diffuseColor.rgb);
    }
  }
`;
