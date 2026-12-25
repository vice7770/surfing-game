/**
 * A shader that writes its own depth is normally run for every layer, hidden or not: the card can't know the depth before.
 * With `EXT_conservative_depth` it is promised that the depth only ever moves away from the eye from where the surface
 * stands, and what lies behind the picture already there is thrown away unworked. The foam's pieces lie dozens deep.
 */
export const EARLY_DEPTH = 'layout( depth_greater ) out highp float gl_FragDepth;';

const VERSION = '#version 300 es\n';
const LINE = '#extension GL_EXT_conservative_depth : require\n';

/**
 * Whether the card can do it. If so, the next program whose text has the line `EARLY_DEPTH` gets the extension switched on:
 * that has to stand before everything else, where three has no place for it.
 */
export function earlyDepth(gl: WebGL2RenderingContext | WebGLRenderingContext | undefined): boolean {
  if (!gl?.getExtension('EXT_conservative_depth')) return false;
  const was = Object.getOwnPropertyDescriptor(gl, 'shaderSource');
  const source = gl.shaderSource;
  gl.shaderSource = (shader, text) => {
    if (!text.includes(EARLY_DEPTH)) { source.call(gl, shader, text); return; }
    if (was) Object.defineProperty(gl, 'shaderSource', was); else delete (gl as Partial<WebGL2RenderingContext>).shaderSource;
    source.call(gl, shader, text.replace(VERSION, VERSION + LINE));
  };
  return true;
}
