import {
  Color, EquirectangularReflectionMapping, LinearMipmapLinearFilter, Matrix3, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, ShadowMaterial, Vector3, Vector4, WebGLRenderTarget,
  type Object3D, type Scene, type Texture, type WebGLRenderer,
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
  private readonly skyRotation = new Matrix4();
  private readonly mirrorUniforms = {
    beachSky: { value: null as Texture | null },
    beachSkyTurn: { value: new Matrix3() },
    beachSkyGain: { value: 0 },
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
    // Use the same photographed sky, rotation and gain as PhotoBackground.
    // Even when the walker is inland, the visible strip of wet sand catches it.
    const sky = scene.background as Texture | null;
    this.uniforms.beachSky.value = sky?.mapping === EquirectangularReflectionMapping ? sky : null;
    this.uniforms.beachSkyGain.value = this.uniforms.beachSky.value ? scene.backgroundIntensity : 0;
    this.uniforms.beachSkyTurn.value.setFromMatrix4(this.skyRotation.makeRotationFromEuler(scene.backgroundRotation)).transpose();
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
uniform sampler2D beachSky;
uniform mat3 beachSkyTurn;
uniform float beachSkyGain;
uniform sampler2D beachMirror;
uniform mat4 beachProjection;
uniform vec4 beachFeet;
`;

// Runs in the sand shader, in linear light. The transparent target is already
// premultiplied by coverage after filtering. Let the moving water draw over it.
export const beachReflectionFragment = /* glsl */ `
  float moisture = smoothstep(0.13, 0.95, max(sandDamp, sandTideDamp));
  float pool = 1.0 - smoothstep(0.035, 0.16, sandWaterDepth);
  float coating = moisture * pool * clamp(vSeabedSand, 0.0, 1.0);
  vec3 plane = normalize(cross(dFdx(vSeabedWorld), dFdy(vSeabedWorld)));
  if (coating > 0.001) {
    // Smooth where there's standing water. As it drains the scan breaks
    // through in streaks, and the sky fades in the same patches as the body.
    vec3 wave = beachWaveAt(sandWorld, sandWaterDepth);
    float still = 1.0 - smoothstep(0.0, 0.035, sandWaterDepth);
    float polish = clamp(moisture + still * (0.95 * sandPatch.y + 0.22 * sandMottled), 0.0, 1.0);
    vec2 grain = vec2(sandGrain * sandGrainFade, sandMottled) * 0.006 + sandScan * 0.046;
    vec2 slope = grain * (1.3 - 0.8 * polish) - wave.xy * 0.34;
    vec3 filmNormal = normalize(plane + vec3(slope.x, 0.0, slope.y));
    float edge = 1.0 - clamp(dot(filmNormal, sandView), 0.0, 1.0);
    float sheen = coating * (0.55 + 0.45 * polish);
    vec3 reflected = reflect(-sandView, filmNormal);
    if (beachSkyGain > 0.0) {
      vec3 ray = beachSkyTurn * reflected;
      vec2 skyUv = equirectUv(normalize(vec3(ray.x, max(0.025, ray.y), ray.z)));
      vec3 sky = textureLod(beachSky, skyUv, 5.2 - 2.4 * polish).rgb * beachSkyGain;
      // The visible photograph is tone mapped and has no HDR sun disc.
      float alignment = clamp(dot(reflected, waterSunDirection), 0.0, 1.0);
      float sun = 0.45 * pow(alignment, 85.0) + 2.5 * pow(alignment, 750.0);
      sky += sun * mix(vec3(1.0, 0.53, 0.21), vec3(1.0, 0.95, 0.85), smoothstep(0.05, 0.7, waterSunDirection.y));
      diffuseColor.rgb = mix(diffuseColor.rgb, sky, sheen * (0.09 + 0.54 * edge * edge));
    }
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
  }
`;
