import {
  BufferAttribute, BufferGeometry, Camera, GLSL3, HalfFloatType, LinearFilter, Matrix4, Mesh, NoBlending, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4,
  WebGLArrayRenderTarget, WebGLRenderTarget, type IUniform, type Texture, type WebGLRenderer,
} from 'three';
import { PATCH_SIZE, PATCH_SPACING, patchRect } from './richPatch';
import { CORNERS, waterMood, withoutCorners, type MoodShader } from './waterMood';

/**
 * `?lightThrift=map`: the light in the wave (`waterMood.ts`) from a small map in place of the mesh's corners. A corner hands 21 numbers on to every point of its
 * triangles, and on an M1 that handing on, not the sums, is most of the light's price (docs/research/medium-ocean-2026-12-26). So once a picture the corners' own words
 * work the same numbers out for the same places of the water, into a map of five sheets; the points read it, and the meshes hand none of it on.
 *
 * The places are the tank's nodes, a metre apart, and round the eye the dense patch's, half a metre apart: fixed on the world, so nothing swims with the camera.
 * A place is the water's own (`vWaterWorld`), which the steep face only draws elsewhere: there the map looks from the eye to where the wall has put the water, so one
 * map does for the wall too, with one height over each place.
 *
 * The edge band and the fine water round the board, a few points of a picture, keep their corners. So does everything where the browser cannot draw such a map.
 */
export const MOOD_MAP_SHEETS = 5;
/** Places of the fine part, a side. */
const FINE = Math.round(PATCH_SIZE / PATCH_SPACING) + 1;

export const moodMapUniforms = {
  moodMap: { value: null as Texture | null },
  /** The fine part's water: x and z from, x and z to. */
  moodMapFine: { value: new Vector4() },
  /** One over the map's width and height; the fine part's first column. */
  moodMapSize: { value: new Vector3(1, 1, 0) },
};

/** What a point reads: the corners' numbers under their own names, so all that follows finds them. The profile's first height is only the corners'. */
const readPars = /* glsl */ `
uniform highp sampler2DArray moodMap;
uniform vec4 moodMapFine;
uniform vec3 moodMapSize;
vec4 vMoodH;
vec2 vMoodDip;
vec3 vMoodSun;
vec3 vMoodSky;
vec3 vMoodBack;
vec3 vMoodSunTilt;
vec3 vMoodBackTilt;
// The numbers at the water's own place xz; the way down the slope, shoreward.
vec2 moodMapRead( vec2 xz ) {
  bool fine = all( greaterThanEqual( xz, moodMapFine.xy ) ) && all( lessThanEqual( xz, moodMapFine.zw ) );
  vec2 place = fine ? ( xz - moodMapFine.xy ) * ${(1 / PATCH_SPACING).toFixed(1)} + vec2( moodMapSize.z, 0.0 ) : clamp( ( xz - waterGrid.xy ) / waterGrid.z, vec2( 0.0 ), waterGridSize - 1.0 );
  place = ( place + 0.5 ) * moodMapSize.xy;
  vec4 a = textureLod( moodMap, vec3( place, 0.0 ), 0.0 ), b = textureLod( moodMap, vec3( place, 1.0 ), 0.0 ), c = textureLod( moodMap, vec3( place, 2.0 ), 0.0 );
  vec4 d = textureLod( moodMap, vec3( place, 3.0 ), 0.0 ), e = textureLod( moodMap, vec3( place, 4.0 ), 0.0 );
  vMoodSun = a.xyz;
  vMoodSunTilt = b.xyz;
  vMoodSky = c.xyz;
  vMoodBack = d.xyz;
  vMoodBackTilt = e.xyz;
  vMoodH = vec4( vWaterWorld.y, a.w, b.w, c.w );
  vec2 shoreward = vec2( e.w, sqrt( max( 0.0, 1.0 - e.w * e.w ) ) );
  vMoodDip = d.w * shoreward;
  return shoreward;
}
`;

const MAIN = 'void main() {';
/**
 * The see-through water by the beach reads the bed's own map for this one line, and so has all the sixteen maps a program may read. With the light's it would have
 * seventeen: there the corners, who know the bed, hand its height on. That is one number for the light's twenty-one.
 */
const WASH_BED = 'waterBedAt( vWaterWorld.xz )';
const SAMPLE = /vec3 waterCubicSample = [^;]+;/;

function once(source: string, target: string, replacement: string): string {
  const found = source.split(target).length - 1;
  if (found !== 1) throw new Error(`moodMap: the program needs ${target.trim().split('\n')[0]} once, found ${found}`);
  return source.replace(target, () => replacement);
}

/** The map's program from the sea's own (its vertex words, whatever switches wrote them): what the corner at a place works out, for the place of a texel. */
export function moodMapProgram(vertex: string): string {
  const pars = vertex.slice(0, vertex.indexOf(MAIN)).replace(/^[ \t]*#include <(?!common>)[^\n]*\n/gm, '\n').replace(/^([ \t]*)(?:(?:centroid|flat)[ \t]+)?(?:varying|attribute)[ \t]/gm, '$1');
  const sample = SAMPLE.exec(vertex)?.[0];
  if (!sample) throw new Error('moodMap: no height of the water');
  let light = once(CORNERS.light, 'projectionMatrix * viewMatrix * vec4( vWaterWorld, 1.0 )', 'moodMapSeen * vec4( moodStands, 1.0 )');
  light = once(light, 'projectionMatrix[ 0 ][ 0 ]', 'moodMapLens.x');
  light = once(light, 'projectionMatrix[ 1 ][ 1 ]', 'moodMapLens.y');
  light = once(light, 'cameraPosition - vWaterWorld', 'moodMapEye - moodStands');
  return `${pars}
uniform vec4 moodMapFine;
uniform mat4 moodMapSeen;
uniform vec2 moodMapLens;
uniform vec3 moodMapEye;
layout( location = 0 ) out highp vec4 moodSheet0;
layout( location = 1 ) out highp vec4 moodSheet1;
layout( location = 2 ) out highp vec4 moodSheet2;
layout( location = 3 ) out highp vec4 moodSheet3;
layout( location = 4 ) out highp vec4 moodSheet4;
${MAIN}
  vec2 moodCell = floor( gl_FragCoord.xy );
  vec2 waterXZ = moodCell.x < waterGridSize.x ? waterGrid.xy + waterGrid.z * moodCell : moodMapFine.xy + ${PATCH_SPACING.toFixed(1)} * ( moodCell - vec2( waterGridSize.x, 0.0 ) );
  ${sample}
  vWaterWorld = vec3( waterXZ.x, waterCubicSample.x, waterXZ.y );
  vec3 objectNormal = normalize( vec3( -waterCubicSample.y, 1.0, -waterCubicSample.z ) );
  // Where the water of this place is drawn: the steep face has moved it.
  vec3 moodStands = vWaterWorld;
${pars.includes('vec2 steepMove(') ? '  moodStands.zy += steepMove( waterXZ, vWaterWorld.y );\n' : ''}${light}
  float moodSide = vMoodDip.y < 0.0 ? -1.0 : 1.0;
  moodSheet0 = vec4( vMoodSun, vMoodH.y );
  moodSheet1 = vec4( vMoodSunTilt, vMoodH.z );
  moodSheet2 = vec4( vMoodSky, vMoodH.w );
  moodSheet3 = vec4( vMoodBack, moodSide );
  moodSheet4 = vec4( vMoodBackTilt, moodSide * vMoodDip.x );
}`;
}

/** The two parts side by side: the tank's nodes from the first column, the fine part's after them. */
const quads = /* glsl */ `
attribute float part;
uniform vec3 moodMapSize;
uniform vec2 waterGridSize;
void main() {
  vec2 from = vec2( part * moodMapSize.z, 0.0 ), size = part > 0.5 ? vec2( ${FINE.toFixed(1)} ) : waterGridSize;
  gl_Position = vec4( 2.0 * ( from + size * position.xy ) * moodMapSize.xy - 1.0, 0.0, 1.0 );
}`;

/** Whether this browser draws such a map (`moodMapCan`); until it is asked, no. */
let can = false;
export const moodMapDraws = (): boolean => can;

interface Drawn { readonly sheets: WebGLArrayRenderTarget; readonly into: WebGLRenderTarget }
let drawn: Drawn | undefined;

/** Asks the browser once, with a map of one place: half floats that can be drawn to, and five sheets at a time (WebGL 2 promises four). */
export function moodMapCan(renderer: WebGLRenderer): boolean {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  can = false;
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) return can;
  if (Math.min(gl.getParameter(gl.MAX_DRAW_BUFFERS), gl.getParameter(gl.MAX_COLOR_ATTACHMENTS)) < MOOD_MAP_SHEETS) return can;
  const one = sheets(renderer, 1, 1);
  can = one !== undefined;
  if (one) letGo(renderer, one);
  return can;
}

/** A map of five sheets, all drawn to at once. three.js draws to one sheet of such a map at a time, so the way to all of them is made here. */
function sheets(renderer: WebGLRenderer, width: number, height: number): Drawn | undefined {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const map = new WebGLArrayRenderTarget(width, height, MOOD_MAP_SHEETS, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, generateMipmaps: false });
  const into = new WebGLRenderTarget(width, height, { depthBuffer: false });
  renderer.initRenderTarget(map);
  const texture = (renderer.properties.get(map.texture) as { __webglTexture: WebGLTexture }).__webglTexture;
  const was = [gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)] as const;
  const frame = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  const all = Array.from({ length: MOOD_MAP_SHEETS }, (_, sheet) => gl.COLOR_ATTACHMENT0 + sheet);
  all.forEach((attachment, sheet) => gl.framebufferTextureLayer(gl.FRAMEBUFFER, attachment, texture, 0, sheet));
  gl.drawBuffers(all);
  const whole = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, was[0]);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was[1]);
  // (three.js has it for WebXR; its types do not.)
  (renderer as unknown as { setRenderTargetFramebuffer(target: WebGLRenderTarget, frame: WebGLFramebuffer): void }).setRenderTargetFramebuffer(into, frame);
  const made = { sheets: map, into };
  if (whole) return made;
  letGo(renderer, made);
  return undefined;
}

function letGo(renderer: WebGLRenderer, { sheets: map, into }: Drawn): void {
  const frame = (renderer.properties.get(into) as { __webglFramebuffer?: WebGLFramebuffer }).__webglFramebuffer;
  if (frame) (renderer.getContext() as WebGL2RenderingContext).deleteFramebuffer(frame);
  renderer.properties.remove(into);
  map.dispose();
}

/** The sea's words and values the map is worked out with: the last the sea was given. */
let sea: { program: string; uniforms: Record<string, IUniform>; fresh: boolean } | undefined;
let keepsCorners = 0;

/** What `make` builds keeps the light of its own corners (the edge band's water is not the tank's alone). */
export function withOwnCorners<T>(make: () => T): T {
  keepsCorners += 1;
  try {
    return make();
  } finally {
    keepsCorners -= 1;
  }
}

/** After all the rewrites of a sea's program: its points read the map. `corners`: this one keeps its own. Without the way, the program as it is. */
export function withMoodMap(shader: MoodShader, corners = false): void {
  if (!waterMood.on || !waterMood.thrift.includes('map') || corners || keepsCorners > 0 || !shader.vertexShader.includes(CORNERS.start)) return;
  const program = moodMapProgram(shader.vertexShader), { uniforms } = shader;
  if (sea?.program !== program || sea.uniforms.waterSurface !== uniforms.waterSurface) sea = { program, uniforms: uniforms as Record<string, IUniform>, fresh: true };
  Object.assign(uniforms, moodMapUniforms);
  let v = withoutCorners(shader.vertexShader);
  let f = once(shader.fragmentShader, CORNERS.varyings, readPars);
  f = once(f, CORNERS.dip, 'moodDip = moodMapRead( vWaterWorld.xz );');
  if (f.includes(WASH_BED)) {
    f = once(once(f, WASH_BED, 'vMoodBed'), MAIN, `varying float vMoodBed;\n${MAIN}`);
    v = once(once(v, CORNERS.world, `${CORNERS.world}\nvMoodBed = waterBedAt( waterXZ );`), MAIN, `varying float vMoodBed;\n${MAIN}`);
  }
  shader.vertexShader = v;
  shader.fragmentShader = f;
}

const scene = new Scene(), camera = new Camera(), way = new Vector3();
const own = { moodMapSeen: { value: new Matrix4() }, moodMapLens: { value: new Vector2() }, moodMapEye: { value: new Vector3() } };
let quad: Mesh<BufferGeometry, ShaderMaterial> | undefined;
/** The material before, until the next has its program: the same words then find it made. */
let worn: ShaderMaterial | undefined;

function dress({ program, uniforms }: NonNullable<typeof sea>): Mesh<BufferGeometry, ShaderMaterial> {
  if (!quad) {
    const geometry = new BufferGeometry(), corners = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
    const position = new Float32Array(36), part = new Float32Array(12);
    for (let k = 0; k < 12; k += 1) { position[3 * k] = corners[2 * (k % 6)]; position[3 * k + 1] = corners[2 * (k % 6) + 1]; part[k] = k < 6 ? 0 : 1; }
    geometry.setAttribute('position', new BufferAttribute(position, 3));
    geometry.setAttribute('part', new BufferAttribute(part, 1));
    quad = new Mesh(geometry);
    quad.frustumCulled = false;
    scene.add(quad);
  } else worn = quad.material;
  const { moodMapFine, moodMapSize } = moodMapUniforms;
  quad.material = new ShaderMaterial({
    name: 'mood-map', glslVersion: GLSL3, vertexShader: quads, fragmentShader: program, uniforms: { ...uniforms, ...own, moodMapFine, moodMapSize },
    depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false,
  });
  return quad;
}

/** The map for the picture `view` is about to draw; nothing where no program reads it. */
export function drawMoodMap(renderer: WebGLRenderer, view: Camera): void {
  if (!waterMood.on || !waterMood.thrift.includes('map') || !sea) {
    if (drawn) { letGo(renderer, drawn); drawn = undefined; moodMapUniforms.moodMap.value = null; }
    return;
  }
  const { x: xMin, y: zMin, z: spacing } = sea.uniforms.waterGrid.value as Vector4, { x: nx, y: nz } = sea.uniforms.waterGridSize.value as Vector2;
  const width = nx + FINE, height = Math.max(nz, FINE);
  // Another tank, or the card has lost all that was on it.
  if (drawn && (drawn.into.width !== width || drawn.into.height !== height || !(renderer.properties.get(drawn.into) as { __webglFramebuffer?: unknown }).__webglFramebuffer)) { letGo(renderer, drawn); drawn = undefined; }
  drawn ??= sheets(renderer, width, height);
  if (!drawn) return;
  if (sea.fresh || !quad) { dress(sea); sea.fresh = false; }
  view.updateWorldMatrix(true, false);
  view.matrixWorldInverse.copy(view.matrixWorld).invert();
  const eye = own.moodMapEye.value.setFromMatrixPosition(view.matrixWorld), projection = view.projectionMatrix.elements;
  own.moodMapSeen.value.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
  own.moodMapLens.value.set(projection[0], projection[5]);
  view.getWorldDirection(way);
  const rect = patchRect({ x: eye.x, z: eye.z, dirX: way.x, dirZ: way.z }, { nx, nz, xMin, zMin, spacing });
  moodMapUniforms.moodMapFine.value.set(rect.x0, rect.z0, rect.x1, rect.z1);
  moodMapUniforms.moodMapSize.value.set(1 / width, 1 / height, nx);
  const target = renderer.getRenderTarget();
  renderer.setRenderTarget(drawn.into);
  renderer.render(scene, camera);
  renderer.setRenderTarget(target);
  worn?.dispose();
  worn = undefined;
  moodMapUniforms.moodMap.value = drawn.sheets.texture;
}
