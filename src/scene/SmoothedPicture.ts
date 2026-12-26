import {
  GLSL3, type Camera, NearestFilter, NoBlending, type Object3D, RawShaderMaterial, SRGBColorSpace, Vector2, type WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

/**
 * The picture drawn into a target of its own with so many samples a point, then laid on the canvas (`?steadyMedium=on`, `steadyMedium.ts`).
 *
 * The canvas smooths its edges with 4 samples or with none, and it is told once, before the first picture. A card shades a point once for
 * every triangle that touches it, so with 4 samples the far sea's small triangles are paid for several times over: on an M1 a Medium picture
 * of the ride costs 11.5 ms with 4 samples, 9.8 with 2 and 8.0 with none; at the water's edge 13.6, 12.0 and 9.8. Between 4 and 2 one has to
 * look for the difference; without any the foam falls apart into squares and the board's edge into steps.
 *
 * Everything is drawn as on the canvas, with the same programs: the target is marked the way three marks a headset's, so the light is
 * brought to the screen's colours in the drawing itself, and what is laid on the canvas is a plain copy.
 */
export class SmoothedPicture {
  private target?: WebGLRenderTarget;
  private readonly size = new Vector2();
  private readonly copy = new RawShaderMaterial({
    glslVersion: GLSL3, uniforms: { picture: { value: null } }, blending: NoBlending, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'in vec3 position; void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'precision highp float; uniform sampler2D picture; layout( location = 0 ) out vec4 color; void main() { color = texelFetch( picture, ivec2( gl_FragCoord.xy ), 0 ); }',
  });
  private readonly quad = new FullScreenQuad(this.copy);

  /** What the last picture was drawn into; for checks. */
  get drawn(): WebGLRenderTarget | undefined { return this.target; }

  render(renderer: WebGLRenderer, scene: Object3D, camera: Camera, samples: number): void {
    const { x: width, y: height } = renderer.getDrawingBufferSize(this.size);
    const wanted = Math.min(samples, renderer.capabilities.maxSamples);
    if (this.target?.samples !== wanted) {
      this.target?.dispose();
      this.target = new WebGLRenderTarget(width, height, {
        samples: wanted, colorSpace: SRGBColorSpace, internalFormat: 'RGBA8', depthBuffer: true, stencilBuffer: true, resolveDepthBuffer: false, resolveStencilBuffer: false,
        generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter,
      });
      (this.target as WebGLRenderTarget & { isXRRenderTarget?: boolean }).isXRRenderTarget = true;
    }
    if (this.target.width !== width || this.target.height !== height) this.target.setSize(width, height);
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    this.copy.uniforms.picture.value = this.target.texture;
    this.quad.render(renderer);
  }

  dispose(): void {
    this.target?.dispose();
    this.target = undefined;
    this.copy.dispose();
    this.quad.dispose();
  }
}
