import { BufferAttribute, BufferGeometry, Mesh, Vector2, Vector4, type Material } from 'three';
import { GROOVE_STRIDE } from '../../wave/boardGroove';
import { PATCH_SPACING } from './richPatch';

/**
 * The fine piece of the water's own surface around the board (`?boardGroove=on`), dense enough to carry the groove
 * (`boardGroove.ts`): a rectangle of points along the board's heading, laid anew each picture. It is drawn with the
 * water's own material; the coarser water leaves out its pixels under it, as it does under the 96 m patch (`richPatch.ts`).
 */
export const GROOVE_PATCH = {
  /** Cells across and along: some 14,000 points, one every 3 to 6 cm. */
  across: 100,
  along: 140,
  /** `onPatch` on its points: over the 96 m patch's 1, and the pool's. */
  flag: 3,
  /** The coarser water runs on this far under its rim, m. */
  overlap: 0.1,
  /** From the overlap to here, m from the rim, the groove goes from nothing to full. */
  blend: 0.4,
  /** Water kept beyond the groove on each side, and the most it reaches behind the tail, m. */
  margin: 0.5,
  behind: 6.6,
  /**
   * Its lines run along the groove, whose middle is given at `path` places from front to back, and lie closer there: `even`
   * is their distance at the middle over what it would be if all were alike. A straight grid cut the wall into a saw.
   */
  path: 17,
  even: 0.4,
  /** Its size follows the groove's over this time, s. */
  settle: 0.3,
} as const;

/** The groove patch's uniforms: its middle and heading (x, z, cos, sin), half its size (across, along), and whether it is drawn. */
export const groovePatchUniforms = {
  groovePatchFrame: { value: new Vector4(0, 0, 1, 0) },
  groovePatchHalf: { value: new Vector2(1, 1) },
  groovePatchActive: { value: 0 },
  /** The groove's middle across the patch, front to back, in half widths (−1 to 1). */
  groovePath: { value: new Float32Array(GROOVE_PATCH.path) },
};

export const groovePatchPars = /* glsl */ `
uniform vec4 groovePatchFrame;
uniform vec2 groovePatchHalf;
uniform float groovePatchActive;
/** How far inside the groove patch's rim (x, z) lies, m; negative outside. */
float groovePatchInside( vec2 xz ) {
  vec2 d = xz - groovePatchFrame.xy;
  vec2 l = groovePatchHalf - abs( vec2( d.x * groovePatchFrame.z - d.y * groovePatchFrame.w, d.x * groovePatchFrame.w + d.y * groovePatchFrame.z ) );
  return min( l.x, l.y );
}
`;

/**
 * Point program: the height the 96 m patch draws at (x, z), on its own flat triangles, a centimetre or two off the true
 * surface. The fine patch stands exactly there and only the groove is added: so no gap opens at its rim and no ripple moves.
 */
export const groovePatchVertexPars = /* glsl */ `
uniform vec4 waterPatchRect;
uniform float groovePath[ ${GROOVE_PATCH.path} ];
/** Where a point of the unit square goes across the patch: the lines gather at the groove's middle and end at the same rim. */
float groovePatchBend( vec2 at ) {
  float g = ( 0.5 - at.y ) * ${(GROOVE_PATCH.path - 1).toFixed(1)};
  int k = int( clamp( floor( g ), 0.0, ${(GROOVE_PATCH.path - 2).toFixed(1)} ) );
  float t = g - float( k );
  float a = groovePath[ max( k - 1, 0 ) ];
  float b = groovePath[ k ];
  float c = groovePath[ k + 1 ];
  float d = groovePath[ min( k + 2, ${GROOVE_PATCH.path - 1} ) ];
  float middle = b + 0.5 * t * ( c - a + t * ( 2.0 * a - 5.0 * b + 4.0 * c - d + t * ( 3.0 * ( b - c ) + d - a ) ) );
  float s = 2.0 * at.x;
  float reach = s * ( ${GROOVE_PATCH.even} + ${(1 - GROOVE_PATCH.even).toFixed(2)} * s * s );
  return 0.5 * ( middle + ( s > 0.0 ? 1.0 - middle : 1.0 + middle ) * reach );
}
float groovePatchCoarse( vec2 xz ) {
  vec2 cell = ( waterPatchRect.zw - waterPatchRect.xy ) / floor( ( waterPatchRect.zw - waterPatchRect.xy ) / ${PATCH_SPACING.toFixed(3)} + 0.5 );
  vec2 g = ( xz - waterPatchRect.xy ) / cell;
  vec2 c = floor( g );
  vec2 t = g - c;
  float b = waterCarvedCubic( waterPatchRect.xy + ( c + vec2( 1.0, 0.0 ) ) * cell ).x;
  float d = waterCarvedCubic( waterPatchRect.xy + ( c + vec2( 0.0, 1.0 ) ) * cell ).x;
  if ( t.x + t.y <= 1.0 ) {
    float a = waterCarvedCubic( waterPatchRect.xy + c * cell ).x;
    return a + t.x * ( b - a ) + t.y * ( d - a );
  }
  float e = waterCarvedCubic( waterPatchRect.xy + ( c + 1.0 ) * cell ).x;
  return e + ( 1.0 - t.x ) * ( d - e ) + ( 1.0 - t.y ) * ( b - e );
}
`;
export const groovePatchHeight = /* glsl */ `
float grooveInside = onPatch > 2.5 ? groovePatchInside( waterXZ ) : 0.0;
float grooveShare = smoothstep( ${GROOVE_PATCH.overlap.toFixed(3)}, ${GROOVE_PATCH.blend.toFixed(3)}, grooveInside );
if ( onPatch > 2.5 ) waterHeight = groovePatchCoarse( waterXZ );
`;

/** The bent place of each point, for the water read at it and for the point itself. */
export const groovePatchPlace = /* glsl */ `
float groovePlace = position.x;
if ( onPatch > 2.5 ) {
  groovePlace = groovePatchBend( position.xz );
  waterXZ = ( modelMatrix * vec4( groovePlace, position.yz, 1.0 ) ).xz;
}
`;
export const groovePatchMove = 'transformed.x = groovePlace;';

/** Pixel program: the coarser water gives way under the fine patch. */
export const groovePatchDiscard = /* glsl */ `
if ( vPatch < 2.5 && groovePatchActive > 0.5 && groovePatchInside( vWaterWorld.xz ) > ${GROOVE_PATCH.overlap.toFixed(3)} ) discard;
`;

/** The patch's points: a unit square in xz, scaled to its size, with a hanging rim as `createPatchGeometry`'s. */
export function createGroovePatchGeometry(across: number = GROOVE_PATCH.across, along: number = GROOVE_PATCH.along): BufferGeometry {
  const row = across + 1;
  const rim: number[] = [];
  for (let i = 0; i < across; i += 1) rim.push(i);
  for (let j = 0; j < along; j += 1) rim.push(j * row + across);
  for (let i = across; i > 0; i -= 1) rim.push(along * row + i);
  for (let j = along; j > 0; j -= 1) rim.push(j * row);
  const top = row * (along + 1);
  const count = top + rim.length;
  const positions = new Float32Array(count * 3);
  const skirt = new Float32Array(count);
  for (let j = 0; j <= along; j += 1) for (let i = 0; i <= across; i += 1) {
    positions[(j * row + i) * 3] = i / across - 0.5;
    positions[(j * row + i) * 3 + 2] = j / along - 0.5;
  }
  const indices: number[] = [];
  for (let j = 0; j < along; j += 1) for (let i = 0; i < across; i += 1) {
    const a = j * row + i;
    indices.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
  }
  rim.forEach((from, k) => {
    positions[(top + k) * 3] = positions[from * 3];
    positions[(top + k) * 3 + 2] = positions[from * 3 + 2];
    skirt[top + k] = 1;
    const next = (k + 1) % rim.length;
    indices.push(from, rim[next], top + k, rim[next], top + next, top + k);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('skirt', new BufferAttribute(skirt, 1));
  geometry.setAttribute('onPatch', new BufferAttribute(new Float32Array(count).fill(GROOVE_PATCH.flag), 1));
  geometry.setIndex(indices);
  return geometry;
}

/** The groove as the patch is laid round it: the board's place and heading, how far it reaches, and its slices (`GROOVE_STRIDE` numbers each, newest first). */
export interface GrooveLine { x: number; z: number; dirX: number; dirZ: number; reach: Readonly<GrooveReach>; time: number; slices: ArrayLike<number>; count: number }

/** How far the patch reaches from the board, m along its heading and to its sides (left +). */
export interface GrooveReach { ahead: number; behind: number; left: number; right: number }

/** The mesh and where it lies. */
export class GroovePatch {
  readonly mesh: Mesh<BufferGeometry, Material>;
  private readonly reach: GrooveReach = { ahead: 0, behind: 0, left: 0, right: 0 };
  private placed = false;
  private time = 0;
  /** Whether the ride has a board to draw it round. */
  wanted = false;

  /** `like`: the 96 m patch, whose material, shadows and place in the drawing it takes. */
  constructor(private readonly like: Mesh<BufferGeometry, Material>) {
    this.mesh = new Mesh(createGroovePatchGeometry(), like.material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** Lay it round a board at (x, z) whose nose points along (dirX, dirZ) (level, unit), over `reach`, at `time` s; its size follows within `settle` s. */
  lay({ x, z, dirX, dirZ, reach, time, slices, count }: GrooveLine): void {
    const share = this.placed ? 1 - Math.exp(-Math.max(0, time - this.time) / GROOVE_PATCH.settle) : 1;
    this.time = time;
    for (const side of ['ahead', 'behind', 'left', 'right'] as const) this.reach[side] += (reach[side] - this.reach[side]) * share;
    this.placed = true;
    this.wanted = true;
    this.mesh.visible = true;
    this.mesh.receiveShadow = this.like.receiveShadow;
    this.mesh.renderOrder = this.like.renderOrder;
    this.mesh.layers.mask = this.like.layers.mask;
    const { ahead, behind, left, right } = this.reach;
    const across = (left - right) / 2;
    const along = (ahead - behind) / 2;
    const cx = x + dirX * along + dirZ * across;
    const cz = z + dirZ * along - dirX * across;
    groovePatchUniforms.groovePatchFrame.value.set(cx, cz, dirZ, dirX);
    groovePatchUniforms.groovePatchHalf.value.set((left + right) / 2, (ahead + behind) / 2);
    this.follow(cx, cz, dirX, dirZ, slices, count);
  }

  /** The groove's middle at each place of `groovePath`: straight between slices, held before the first and behind the last. */
  private follow(cx: number, cz: number, dirX: number, dirZ: number, slices: ArrayLike<number>, count: number): void {
    const { groovePath, groovePatchHalf } = groovePatchUniforms;
    const { x: half, y: long } = groovePatchHalf.value;
    const path = groovePath.value;
    const along = (i: number) => (slices[i * GROOVE_STRIDE] - cx) * dirX + (slices[i * GROOVE_STRIDE + 1] - cz) * dirZ;
    const across = (i: number) => (slices[i * GROOVE_STRIDE] - cx) * dirZ - (slices[i * GROOVE_STRIDE + 1] - cz) * dirX;
    let i = 0;
    for (let k = 0; k < path.length; k += 1) {
      const at = long * (1 - (2 * k) / (path.length - 1));
      while (i < count - 1 && along(i + 1) >= at) i += 1;
      const here = along(i);
      const next = i < count - 1 ? along(i + 1) : here;
      const u = here - next > 1e-4 ? Math.min(1, Math.max(0, (here - at) / (here - next))) : 0;
      path[k] = Math.max(-0.6, Math.min(0.6, (across(i) + (u ? (across(i + 1) - across(i)) * u : 0)) / half));
    }
  }

  /** No board: not drawn. */
  clear(): void {
    this.placed = false;
    this.wanted = false;
    this.mesh.visible = false;
    groovePatchUniforms.groovePatchActive.value = 0;
  }

  /**
   * For the camera about to draw: shown only where all of it lies on the 96 m patch (`rect`: x0, z0, x1, z1), whose
   * triangles its rim stands on. `origin`: the water mesh's own place.
   */
  show(rect: Readonly<Vector4> | undefined, origin: { x: number; z: number }): boolean {
    const { x: cx, y: cz, z: cos, w: sin } = groovePatchUniforms.groovePatchFrame.value;
    const { x: across, y: along } = groovePatchUniforms.groovePatchHalf.value;
    const wide = Math.abs(cos) * across + Math.abs(sin) * along + 1;
    const deep = Math.abs(sin) * across + Math.abs(cos) * along + 1;
    const shown = this.wanted && !!rect && cx - wide > rect.x && cx + wide < rect.z && cz - deep > rect.y && cz + deep < rect.w;
    groovePatchUniforms.groovePatchActive.value = shown ? 1 : 0;
    this.mesh.position.set(cx - origin.x, 0, cz - origin.z);
    this.mesh.rotation.y = Math.atan2(sin, cos);
    // Not for this camera: no size, since its turn to be drawn has already come.
    this.mesh.scale.set(shown ? 2 * across : 0, 1, shown ? 2 * along : 0);
    this.mesh.updateMatrixWorld();
    return shown;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
  }
}
