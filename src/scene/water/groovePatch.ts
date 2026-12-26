import { BufferAttribute, BufferGeometry, Mesh, Vector2, Vector4, type Camera, type MeshPhysicalMaterial } from 'three';
import { GROOVE, GROOVE_STRIDE } from '../../wave/boardGroove';
import type { GrooveOnWall } from './grooveOnWall';
import { grooveWallSeen } from './grooveWall';
import { PATCH_SPACING } from './richPatch';

/**
 * The fine piece of the water's own surface around the board (`?boardGroove=on`), dense enough to carry the groove
 * (`boardGroove.ts`): a rectangle of points along the board's heading, laid anew each picture. It is drawn with the
 * water's own material; the coarser water leaves out its pixels under it, as it does under the 96 m patch (`richPatch.ts`).
 */
export const GROOVE_PATCH = {
  /** Cells across and along: some 14,000 points, one every 3 to 6 cm, for a camera close by. */
  across: 100,
  along: 140,
  /**
   * Only every fourth line of them, or every second, as long as a cell stays under `cell` of the picture's height: every
   * fourth for the ride's camera and one 5 m behind the board. Triangles as small as a pixel cost far more than their
   * points: each shades the whole water again. The groove's look is in the pixels, so it does not hang on this.
   */
  steps: [4, 2, 1],
  cell: 0.13,
  /** `onPatch` on its points: over the 96 m patch's 1, and the pool's. */
  flag: 3,
  /** The coarser water runs on this far under its rim, m. */
  overlap: 0.1,
  /** From the overlap to here, m from the rim, the groove goes from nothing to full. */
  blend: 0.4,
  /** At the far end it goes over this distance instead: nobody should see where it ends. */
  end: 1.5,
  /** Water kept beyond the groove on each side, and the most it reaches behind the board and to a side of it, m. */
  margin: 0.5,
  behind: 6.6,
  aside: 4.5,
  /**
   * Its lines run along the groove, whose middle and half width are given at `path` places from front to back: the share
   * `inner` of them lies between its edges, so one line runs along each edge. A straight grid cut the wall into a saw, and
   * lines that followed the middle alone crossed the edges at a slant and left a row of small dashes there.
   */
  path: 17,
  inner: 0.4,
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
  /** Its half width there, in half widths of the patch. */
  grooveEdge: { value: new Float32Array(GROOVE_PATCH.path).fill(0.2) },
  /** How much of the Canyon's steep face lies under it, 0 to 1: there its lines stand evenly to the rim (`GroovePatch.lay`). */
  groovePatchWall: { value: 0 },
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
uniform float grooveEdge[ ${GROOVE_PATCH.path} ];
/** Where a point of the unit square goes across the patch: even between the groove's edges, wider and wider from there to the same rim. */
float groovePatchBend( vec2 at ) {
  float g = ( 0.5 - at.y ) * ${(GROOVE_PATCH.path - 1).toFixed(1)};
  int k = int( clamp( floor( g ), 0.0, ${(GROOVE_PATCH.path - 2).toFixed(1)} ) );
  float t = g - float( k );
  float a = groovePath[ max( k - 1, 0 ) ];
  float b = groovePath[ k ];
  float c = groovePath[ k + 1 ];
  float d = groovePath[ min( k + 2, ${GROOVE_PATCH.path - 1} ) ];
  float middle = b + 0.5 * t * ( c - a + t * ( 2.0 * a - 5.0 * b + 4.0 * c - d + t * ( 3.0 * ( b - c ) + d - a ) ) );
  float side = at.x > 0.0 ? 1.0 : -1.0;
  float s = abs( 2.0 * at.x );
  float edge = mix( grooveEdge[ k ], grooveEdge[ k + 1 ], t );
  float reach = edge * s / ${GROOVE_PATCH.inner};
  if ( s > ${GROOVE_PATCH.inner} ) {
    float rest = 1.0 - side * middle - edge;
    float u = ( s - ${GROOVE_PATCH.inner} ) / ${(1 - GROOVE_PATCH.inner).toFixed(2)};
    float even = min( 1.0, edge * ${((1 - GROOVE_PATCH.inner) / GROOVE_PATCH.inner).toFixed(3)} / rest );
    reach = edge + rest * u * ( even + ( 1.0 - even ) * u * u );
  }
  return 0.5 * ( middle + side * reach );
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
float grooveShare = smoothstep( ${GROOVE_PATCH.overlap.toFixed(3)}, ${GROOVE_PATCH.blend.toFixed(3)}, grooveInside )
  * smoothstep( ${GROOVE_PATCH.overlap.toFixed(3)}, ${GROOVE_PATCH.end.toFixed(3)}, groovePatchHalf.y + dot( waterXZ - groovePatchFrame.xy, groovePatchFrame.wz ) );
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

/** Pixel program of all the other water, and the only lines the switch adds to it: it gives way under the fine patch. */
export const groovePatchDiscard = /* glsl */ `
if ( groovePatchActive > 0.5 && groovePatchInside( vWaterWorld.xz ) > ${GROOVE_PATCH.overlap.toFixed(3)} ) discard;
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
  rim.forEach((from, k) => {
    positions[(top + k) * 3] = positions[from * 3];
    positions[(top + k) * 3 + 2] = positions[from * 3 + 2];
    skirt[top + k] = 1;
  });
  // One list of triangles after the other, a group each: which one is drawn is a range, so nothing is sent again.
  const indices: number[] = [];
  const geometry = new BufferGeometry();
  const ranges: GrooveRange[] = [];
  for (const step of GROOVE_PATCH.steps) {
    const start = indices.length;
    for (let j = 0; j < along; j += step) for (let i = 0; i < across; i += step) {
      const a = j * row + i;
      const down = a + step * row;
      indices.push(a, down, a + step, a + step, down, down + step);
    }
    for (let k = 0; k < rim.length; k += step) {
      const next = (k + step) % rim.length;
      indices.push(rim[k], rim[next], top + k, rim[next], top + next, top + k);
    }
    ranges.push({ step, start, count: indices.length - start });
  }
  geometry.userData.ranges = ranges;
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('skirt', new BufferAttribute(skirt, 1));
  geometry.setAttribute('onPatch', new BufferAttribute(new Float32Array(count).fill(GROOVE_PATCH.flag), 1));
  geometry.setIndex(indices);
  return geometry;
}

/** The triangles of the grid at every `step`-th line. */
export interface GrooveRange { step: number; start: number; count: number }

/** The groove as the patch is laid round it: the board's place, the patch's heading, how far it reaches, and its slices (`GROOVE_STRIDE` numbers each, newest first). */
export interface GrooveLine { x: number; z: number; level: number; dirX: number; dirZ: number; reach: Readonly<GrooveReach>; time: number; slices: ArrayLike<number>; count: number; wall?: GrooveOnWall }

/** How far the patch reaches from the board, m along its heading and to its sides (left +). */
export interface GrooveReach { ahead: number; behind: number; left: number; right: number }

/** The mesh and where it lies. */
export class GroovePatch {
  readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private readonly reach: GrooveReach = { ahead: 0, behind: 0, left: 0, right: 0 };
  private placed = false;
  private time = 0;
  /** Whether the ride has a board to draw it round. */
  wanted = false;
  /** The versions of the water's material it follows, and of its own that has been drawn. */
  private followed = -1;
  private built = -1;
  /** The board's height, m: how far off a camera is. */
  private level = 0;
  /** The steep face under it. */
  private wall?: GrooveOnWall;

  /**
   * `like`: the 96 m patch, whose shadows and place in the drawing it takes. `material`: the water's with the groove
   * (`grooveMaterial`), its own, so that no other water works out the groove.
   */
  constructor(private readonly like: Mesh<BufferGeometry, MeshPhysicalMaterial>, material: MeshPhysicalMaterial) {
    this.mesh = new Mesh(createGroovePatchGeometry(), material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** Lay it round a board at (x, z), its front along (dirX, dirZ) (level, unit), over `reach`, at `time` s; its size follows within `settle` s. */
  lay({ x, z, level, dirX, dirZ, reach, time, slices, count, wall }: GrooveLine): void {
    const share = this.placed ? 1 - Math.exp(-Math.max(0, time - this.time) / GROOVE_PATCH.settle) : 1;
    this.time = time;
    this.level = level;
    for (const side of ['ahead', 'behind', 'left', 'right'] as const) this.reach[side] += (reach[side] - this.reach[side]) * share;
    this.placed = true;
    this.wanted = true;
    this.mesh.visible = true;
    this.mesh.receiveShadow = this.like.receiveShadow;
    this.mesh.renderOrder = this.like.renderOrder;
    this.mesh.layers.mask = this.like.layers.mask;
    this.sync();
    const { ahead, behind, left, right } = this.reach;
    const across = (left - right) / 2;
    const along = (ahead - behind) / 2;
    const cx = x + dirX * along + dirZ * across;
    // On the steep face the patch lies on the sea's own places.
    const cz = (wall ? wall.own : z) + dirZ * along - dirX * across;
    groovePatchUniforms.groovePatchFrame.value.set(cx, cz, dirZ, dirX);
    groovePatchUniforms.groovePatchHalf.value.set((left + right) / 2, (ahead + behind) / 2);
    this.wall = wall;
    // Flat triangles of a metre stand up to a decimetre over the wall's foot, and the patch's rim showed there as a row of stripes.
    let under = 0;
    if (wall) for (const a of [-1, 0, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) {
      const on = a * (left + right) / 2, far = b * (ahead + behind) / 2;
      under = Math.max(under, wall.wallAt(cx + dirX * far + dirZ * on, cz + dirZ * far - dirX * on));
    }
    groovePatchUniforms.groovePatchWall.value = under;
    this.follow(cx, cz, dirX, dirZ, wall?.slices ?? slices, count);
  }

  /** The groove's middle and half width at each place of `groovePath`: straight between slices, held before the first and behind the last. */
  private follow(cx: number, cz: number, dirX: number, dirZ: number, slices: ArrayLike<number>, count: number): void {
    const { groovePath, grooveEdge, groovePatchHalf } = groovePatchUniforms;
    const { x: half, y: long } = groovePatchHalf.value;
    const path = groovePath.value;
    const along = (i: number) => (slices[i * GROOVE_STRIDE] - cx) * dirX + (slices[i * GROOVE_STRIDE + 1] - cz) * dirZ;
    const across = (i: number) => (slices[i * GROOVE_STRIDE] - cx) * dirZ - (slices[i * GROOVE_STRIDE + 1] - cz) * dirX;
    // Across the patch, not across the path: wider where the groove runs at a slant.
    const wide = (i: number) => {
      const o = i * GROOVE_STRIDE;
      const half = Math.max(0.05, Math.abs(slices[o + 6])) / 2 + GROOVE.widen * Math.max(0, slices[o + 11]), ways = this.wall?.ways;
      return ways ? half * ways[i * 4 + 2] / Math.max(0.5, ways[i * 4] * dirX + ways[i * 4 + 1] * dirZ) : half / Math.max(0.5, slices[o + 2] * dirX + slices[o + 3] * dirZ);
    };
    let i = 0;
    for (let k = 0; k < path.length; k += 1) {
      const at = long * (1 - (2 * k) / (path.length - 1));
      while (i < count - 1 && along(i + 1) >= at) i += 1;
      const here = along(i);
      const next = i < count - 1 ? along(i + 1) : here;
      const u = here - next > 1e-4 ? Math.min(1, Math.max(0, (here - at) / (here - next))) : 0;
      path[k] = Math.max(-0.6, Math.min(0.6, (across(i) + (u ? (across(i + 1) - across(i)) * u : 0)) / half));
      grooveEdge.value[k] = Math.max(0.03, Math.min(0.95 - Math.abs(path[k]), (wide(i) + (u ? (wide(i + 1) - wide(i)) * u : 0)) / half));
    }
  }

  /** The water's material as it now stands, before each draw (as `EdgeBand` follows it). */
  sync(): void {
    const { material } = this.mesh;
    const water = this.like.material;
    if (this.followed !== water.version || material.envMap !== water.envMap) {
      this.followed = water.version;
      material.envMap = water.envMap;
      material.needsUpdate = true;
    }
    material.roughness = water.roughness;
    material.envMapIntensity = water.envMapIntensity;
    material.envMapRotation.copy(water.envMapRotation);
    material.transparent = water.transparent;
    material.forceSinglePass = water.forceSinglePass;
  }

  /** It is being drawn for `camera`: its program is built, and its triangles are as fine as that picture needs. */
  drawn(camera: Camera): void {
    this.sync();
    this.built = this.mesh.material.version;
    const { x: cx, y: cz, z: cos, w: sin } = groovePatchUniforms.groovePatchFrame.value;
    const { x: across, y: along } = groovePatchUniforms.groovePatchHalf.value;
    const { elements: at } = camera.matrixWorld;
    const [dx, dz] = [at[12] - cx, at[14] - cz];
    const away = Math.hypot(Math.max(0, Math.abs(dx * cos - dz * sin) - across), Math.max(0, Math.abs(dx * sin + dz * cos) - along), at[13] - this.level);
    const cell = (2 * along / GROOVE_PATCH.along) * (camera.projectionMatrix.elements[5] / 2) / Math.max(0.3, away);
    const ranges = this.mesh.geometry.userData.ranges as GrooveRange[];
    const { start, count } = ranges.find(({ step }) => step * cell <= GROOVE_PATCH.cell && (step <= 2 || !groovePatchUniforms.groovePatchWall.value)) ?? ranges[ranges.length - 1];
    this.mesh.geometry.setDrawRange(start, count);
    grooveWallSeen(at[13] - this.level, Math.hypot(dx, dz));
  }

  /** No board: not drawn. With the switch on, drawn once at no size, so its program is built before the first groove and not in the ride. */
  clear(on: boolean): void {
    this.placed = false;
    this.wanted = false;
    if (on) this.sync();
    this.mesh.visible = on && this.built !== this.mesh.material.version;
    this.mesh.scale.set(0, 1, 0);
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
    this.mesh.material.dispose();
  }
}
