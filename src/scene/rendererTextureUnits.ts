import { REVISION, type WebGLRenderer } from 'three';

/**
 * Three r186 compares its shared vertex and fragment texture slot index with
 * the fragment stage's limit. The limit on slot indices comes from the context's
 * combined limit. The driver still enforces each stage's sampler count at link time.
 */
export function useCombinedTextureUnitLimit(renderer: WebGLRenderer): void {
  if (REVISION !== '186') return;

  const apply = () => {
    const gl = renderer.getContext();
    const combined = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
    // In r186, only WebGLTextures' allocator warning reads this property.
    if (combined > renderer.capabilities.maxTextures) renderer.capabilities.maxTextures = combined;
  };

  apply();
  // Three recreates capabilities when its context-restored listener runs.
  renderer.domElement.addEventListener('webglcontextrestored', apply);
}
