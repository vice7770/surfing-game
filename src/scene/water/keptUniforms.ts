import type { Material, WebGLProgramParametersWithUniforms, WebGLRenderer } from 'three';

/**
 * Round uniform-keep (docs/research/uniform-keep): every uniform a material's programs have ever been handed, handed to
 * each compile after.
 *
 * three.js keeps one uniforms object per material: in `WebGLRenderer.getProgram` (three/src/renderers/WebGLRenderer.js),
 * `materialProperties.uniforms = parameters.uniforms` runs only in the branch that compiles a new program (after
 * `material.onBeforeCompile( parameters, _this )`). When a cache key whose program the material already has comes back,
 * that program takes `materialProperties.uniforms`, the object of the material's LAST compile. So a program whose compile
 * added a uniform only while a switch was on (the glow's, the bed detail's, the far water's, the haze's, …), brought back
 * after a compile with the switch off, finds that uniform missing: three skips it, and the program draws with whatever
 * value it last held, or a texture sampler pointing at whichever texture now sits on its unit.
 *
 * The wrapper runs the material's compile, then adds every uniform an earlier compile handed it that this one did not.
 * The last compile's object then holds every uniform any of the material's programs needs, whichever comes back. A
 * program ignores the uniforms it does not declare, and nothing changes in any shader's text or cache key. Where two
 * compiles hand the same name, the newer object is kept (the materials hand each name one shared object).
 *
 * Call it after the material's own `onBeforeCompile` is set, and after anything else that wraps it (`hazeMaterial`).
 */
export function keepCompiledUniforms<T extends Material>(material: T): T {
  const kept: Record<string, { value: unknown }> = {};
  const compile = material.onBeforeCompile;
  material.onBeforeCompile = function keptCompile(this: Material, shader: WebGLProgramParametersWithUniforms, renderer: WebGLRenderer) {
    compile.call(this, shader, renderer);
    const uniforms = shader.uniforms as Record<string, { value: unknown }>;
    for (const name of Object.keys(uniforms)) kept[name] = uniforms[name];
    for (const name of Object.keys(kept)) if (!(name in uniforms)) uniforms[name] = kept[name];
  };
  return material;
}
