import {
  BufferAttribute, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, NoColorSpace, OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene,
  ShaderMaterial, type Texture, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { kindCells, PIECE_KIND, type PiecesAsset } from './foamLive/piecesAsset';

/**
 * The skin of a turn's wall of water (`SnapSheetMesh`): the wave's own foam laid out flat. The owner asked for "the foam textures of the wave" on it, so it is made
 * once from the pieces the foam is drawn with (`piecesAsset.ts`): lumps of two sizes, the nearer ones cutting into the others, on a tile that repeats.
 */
export const SKIN = {
  /** A tile's side, m, and in pixels. */
  side: 0.8, pixels: 512,
  /** Lumps: how many on a tile, half their side, m, least and most, and how far their middles stand out, m. */
  lumps: [{ many: 90, half: [0.09, 0.15] as const, out: [0, 0.05] as const }, { many: 420, half: [0.03, 0.05] as const, out: [0.02, 0.13] as const }],
  /** The relief goes from the first to the second, m, over the tile's floor. */
  relief: [-0.06, 0.2] as const,
  /** The net's tile, m along the wall and along the flight, and its holes there: the large ones and the small. */
  net: [0.72, 1.44] as const, large: [15, 10] as const, small: [30, 26] as const,
} as const;

export interface SnapSkin {
  /** The light the foam sends out when lit from the right, from above, from the eye's side (`a`) and from the left, from below, from behind (`b`); in `a.a` its relief, 0 to 1. */
  a: Texture; b: Texture;
  /** How far from the threads and the hole's own number: the large holes', then the small ones'. */
  net: Texture;
  dispose(): void;
}

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/** A row of the same numbers every time, 0 to 1. */
export function row(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** Where the lumps of a tile lie: x, y (tiles), half the side (tiles), how it is turned; its cell in the sheet, how far out, m, mirrored or not. Those over the tile's edge are there again on its other side. */
export function skinLumps(asset: Pick<PiecesAsset, 'info'>): { places: number[]; cells: number[] } {
  const random = row(20261228), places: number[] = [], cells: number[] = [], clump = kindCells(asset.info, PIECE_KIND.clump);
  for (const { many, half, out } of SKIN.lumps) for (let n = 0; n < many; n += 1) {
    const x = random(), y = random(), h = (half[0] + (half[1] - half[0]) * random()) / SKIN.side, turn = 2 * Math.PI * random(), far = out[0] + (out[1] - out[0]) * random();
    const cell = clump.from + Math.floor(random() * clump.count) + Math.floor(random() * Math.min(2, clump.ages)) * asset.info.cells[0], mirrored = random() < 0.5 ? -1 : 1, r = 1.45 * h;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (x + i + r > 0 && x + i - r < 1 && y + j + r > 0 && y + j - r < 1) { places.push(x + i, y + j, h, turn); cells.push(cell, far, mirrored); }
  }
  return { places, cells };
}

/** Make the skin. It leaves the renderer as it was. */
export function bakeSnapSkin(renderer: WebGLRenderer, asset: PiecesAsset): SnapSkin {
  const { side, pixels, relief, large, small } = SKIN, tiles = (count: number) => {
    const target = new WebGLRenderTarget(pixels, pixels, { count, depthBuffer: count > 1, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, wrapS: RepeatWrapping, wrapT: RepeatWrapping, colorSpace: NoColorSpace });
    for (const texture of target.textures) texture.anisotropy = 4;
    return target;
  };
  const foam = tiles(2), holes = tiles(1), camera = new OrthographicCamera(0, 1, 1, 0, -1, 1), scene = new Scene();
  const { places, cells } = skinLumps(asset), quads = new InstancedBufferGeometry();
  quads.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  quads.setIndex([0, 1, 2, 0, 2, 3]);
  quads.setAttribute('lump', new InstancedBufferAttribute(new Float32Array(places), 4));
  quads.setAttribute('piece', new InstancedBufferAttribute(new Float32Array(cells), 3));
  quads.instanceCount = places.length / 4;
  const [columns, rows] = asset.info.cells;
  const lumps = new Mesh(quads, new ShaderMaterial({
    glslVersion: GLSL3, blending: NoBlending, uniforms: { a: { value: asset.a }, b: { value: asset.b } },
    vertexShader: /* glsl */ `
in vec4 lump;
in vec3 piece;
out vec2 own;
flat out vec4 of;
flat out vec2 turned;
void main() {
  own = position.xy;
  of = vec4( mod( piece.x, ${f(columns)} ), floor( piece.x / ${f(columns)} ), piece.y, lump.z * ${f(side)} );
  turned = vec2( cos( lump.w ), sin( lump.w ) );
  vec2 q = vec2( own.x * piece.z, own.y );
  of.x += piece.z < 0.0 ? 100.0 : 0.0;
  gl_Position = vec4( 2.0 * ( lump.xy + lump.z * vec2( turned.x * q.x - turned.y * q.y, turned.y * q.x + turned.x * q.y ) ) - 1.0, 0.0, 1.0 );
}`,
    fragmentShader: /* glsl */ `
uniform sampler2D a;
uniform sampler2D b;
in vec2 own;
flat in vec4 of;
flat in vec2 turned;
layout( location = 0 ) out vec4 toA;
layout( location = 1 ) out vec4 toB;
void main() {
  bool other = of.x > 50.0;
  vec2 at = ( vec2( mod( of.x, 100.0 ), of.y ) + 0.5 + vec2( 0.5, -0.5 ) * 0.96 * own ) / vec2( ${f(columns)}, ${f(rows)} );
  vec4 one = texture( a, at ), two = texture( b, at );
  if ( one.a < 0.5 ) discard;
  float stands = of.z + ( 2.0 * two.a - 1.0 ) * of.w;
  stands = clamp( ( stands - ${f(relief[0])} ) / ${f(relief[1] - relief[0])}, 0.0, 1.0 );
  gl_FragDepth = 1.0 - stands;
  // The tile's right and up as the piece sees them: its light from there.
  float m = other ? -1.0 : 1.0;
  vec2 right = vec2( m * turned.x, - turned.y ), up = vec2( m * turned.y, turned.x );
  vec4 four = vec4( one.rg, two.rg );
  vec4 r = pow( max( vec4( right, - right ), 0.0 ), vec4( 1.5 ) ), u = pow( max( vec4( up, - up ), 0.0 ), vec4( 1.5 ) );
  toA = vec4( dot( four, r ), dot( four, u ), one.b, stands );
  toB = vec4( dot( four, r.zwxy ), dot( four, u.zwxy ), two.b, 1.0 );
}`,
  }));
  lumps.frustumCulled = false;
  const threads = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    glslVersion: GLSL3, blending: NoBlending, depthTest: false, depthWrite: false,
    vertexShader: 'out vec2 at;\nvoid main() { at = 0.5 * position.xy + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: /* glsl */ `
in vec2 at;
out vec4 to;
vec2 dice( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }
// How far from the threads between the holes (0 on one, about half a hole at most), and the hole's own number; the same again after \`many\`.
vec2 netOf( vec2 p, vec2 many ) {
  vec2 i = floor( p ), t = fract( p ), near = vec2( 0.0 ), own = vec2( 0.0 );
  float least = 9.0, edge = 9.0;
  for ( int y = -2; y <= 2; y ++ ) for ( int x = -2; x <= 2; x ++ ) {
    vec2 g = vec2( float( x ), float( y ) ), c = mod( i + g, many ), r = g + 0.06 + 0.88 * dice( c + 3.0 * many ) - t;
    float d = dot( r, r );
    if ( d < least ) { least = d; near = r; own = c; }
  }
  for ( int y = -3; y <= 3; y ++ ) for ( int x = -3; x <= 3; x ++ ) {
    vec2 g = vec2( float( x ), float( y ) ), r = g + 0.06 + 0.88 * dice( mod( i + g, many ) + 3.0 * many ) - t, far = r - near;
    if ( dot( far, far ) > 1e-4 ) edge = min( edge, dot( 0.5 * ( near + r ), normalize( far ) ) );
  }
  return vec2( edge, dice( own + 7.0 ).x );
}
void main() { to = vec4( netOf( at * vec2( ${large.map(f).join(', ')} ), vec2( ${large.map(f).join(', ')} ) ), netOf( at * vec2( ${small.map(f).join(', ')} ), vec2( ${small.map(f).join(', ')} ) ) ); }`,
  }));
  threads.frustumCulled = false;
  // Between the lumps lies foam of an even tone, deep down.
  const floor = new Mesh(threads.geometry, new ShaderMaterial({
    glslVersion: GLSL3, blending: NoBlending, depthTest: false, depthWrite: false, vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'layout( location = 0 ) out vec4 toA;\nlayout( location = 1 ) out vec4 toB;\nvoid main() { toA = vec4( 0.1, 0.1, 0.2, 0.05 ); toB = vec4( 0.1, 0.1, 0.0, 1.0 ); }',
  }));
  floor.frustumCulled = false; floor.renderOrder = -1;
  const was = { target: renderer.getRenderTarget(), clear: renderer.autoClear, xr: renderer.xr.enabled };
  renderer.xr.enabled = false; renderer.autoClear = true;
  try {
    scene.add(floor, lumps); renderer.setRenderTarget(foam); renderer.render(scene, camera);
    scene.remove(floor, lumps); scene.add(threads); renderer.setRenderTarget(holes); renderer.render(scene, camera);
  } finally {
    renderer.setRenderTarget(was.target); renderer.autoClear = was.clear; renderer.xr.enabled = was.xr;
    quads.dispose(); (lumps.material as ShaderMaterial).dispose(); (floor.material as ShaderMaterial).dispose(); threads.geometry.dispose(); (threads.material as ShaderMaterial).dispose();
  }
  return { a: foam.textures[0], b: foam.textures[1], net: holes.texture, dispose: () => { foam.dispose(); holes.dispose(); } };
}
