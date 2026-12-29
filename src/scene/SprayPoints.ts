import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, NormalBlending, PerspectiveCamera, Points, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { BOARD_SPRAY_CAPACITY, SPRAY_CAPACITY, SPRAY_STRIDE, WHITEWATER_CAPACITY } from '../wave/SprayCloud';
import { hasCanyonChurn } from './water/canyonFoam';
import { churnTexture } from './water/churnTexture';
import { hazeLandRoute, onHazeLandChange, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { hourDropSun, hourWhite } from './water/hourTints';
import { richSprayShaders } from './water/richSpray';
import type { WaterLook } from './water/waterLook';

/** What the renderer needs from a spray cloud: packed x, y, z, size, opacity and kind per particle (`SPRAY_STRIDE`), and how many are live. */
export interface RenderableSpray {
  readonly particles: Float32Array;
  readonly count: number;
}

const vertexShader = /* glsl */ `
attribute vec2 look;
uniform float pixelsPerMetre;
varying float vOpacity;

void main() {
  vec4 view = modelViewMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * view;
  gl_PointSize = max( 1.0, look.x * pixelsPerMetre / max( 0.1, -view.z ) );
  vOpacity = look.y;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 sprayColor;
varying float vOpacity;

void main() {
  // A soft round drop cluster: opaque in the middle, fading to its rim.
  float r = length( gl_PointCoord - 0.5 ) * 2.0;
  if ( r > 1.0 ) discard;
  gl_FragColor = vec4( sprayColor, vOpacity * ( 1.0 - r * r ) );
}
`;

/**
 * Draws a `SprayCloud` (or a snapshot of one) as soft points sized in metres,
 * fading with age. A closing tube's whitewater (kinds 2–4, G9: the foam ball,
 * the spit's and eruption's spray and mist) is Rich only: Classic draws the
 * spray and mist as it always has.
 */
export class SprayPoints {
  readonly mesh: Points<BufferGeometry, ShaderMaterial>;
  private readonly positions: BufferAttribute;
  private readonly looks: BufferAttribute;
  private readonly kinds: BufferAttribute;
  private readonly buffer = new Vector2();
  private currentLook: WaterLook = 'classic';
  private canyonDrops = false;
  private clearLens = false;
  private loose = false;

  constructor(readonly capacity = SPRAY_CAPACITY + WHITEWATER_CAPACITY + BOARD_SPRAY_CAPACITY) {
    const geometry = new BufferGeometry();
    this.positions = new BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(DynamicDrawUsage);
    this.looks = new BufferAttribute(new Float32Array(capacity * 2), 2).setUsage(DynamicDrawUsage);
    this.kinds = new BufferAttribute(new Float32Array(capacity), 1).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('look', this.looks);
    geometry.setAttribute('kind', this.kinds);
    geometry.setDrawRange(0, 0);
    const material = new ShaderMaterial({
      uniforms: {
        pixelsPerMetre: { value: 500 },
        sprayColor: { value: [0.94, 0.97, 1] },
        // Rich only: the sun for the mist, and the water's height (shared with the water by `useWater`).
        spraySunDirection: { value: new Vector3(0, 1, 0) },
        spraySunRadiance: { value: new Color(1, 1, 1) },
        waterSurface: { value: null },
        waterGrid: { value: new Vector4() },
        waterGridSize: { value: new Vector2() },
        // G9: the water's flying tubes, so the spray fades at the carved surface.
        waterTubeMap: { value: null },
        waterTubeColumns: { value: null },
        waterTubeColumn0: { value: 0 },
        waterTubeColumnWidth: { value: 1 },
        waterTubeCount: { value: 0 },
        // G9: the Rich foam ball is a ball of the churned whitewater.
        waterChurnMap: { value: churnTexture() },
        // Rich: the horizon haze, the water's own uniform objects (the haze-land follow-up).
        ...horizonHazeUniforms,
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    });
    this.mesh = new Points(geometry, material);
    this.mesh.frustumCulled = false;
    onHazeLandChange(() => this.refreshShaders());
    // Points are sized in metres: the screen's pixels per metre at unit distance come from the camera and viewport.
    this.mesh.onBeforeRender = (renderer, _scene, camera) => {
      // Follow the same spot and foam setting as the water and raised front.
      const drops = hasCanyonChurn(material.uniforms.waterChurnMap.value);
      if (this.canyonDrops !== drops) {
        this.canyonDrops = drops;
        this.refreshShaders();
      }
      const height = renderer.getDrawingBufferSize(this.buffer).y;
      const fov = camera instanceof PerspectiveCamera ? camera.fov : 50;
      material.uniforms.pixelsPerMetre.value = height / (2 * Math.tan((fov * Math.PI) / 360));
    };
  }

  /** Only the experimental pool has the dense, continuously impacting sheet. */
  setPoolImpact(enabled: boolean): void {
    const material = this.mesh.material;
    if (!!material.defines.POOL_IMPACT === enabled) return;
    if (enabled) material.defines.POOL_IMPACT = 1;
    else delete material.defines.POOL_IMPACT;
    this.refreshShaders();
    material.needsUpdate = true;
  }

  /** `?sprayMist=thin`: a cluster of drops goes as it comes right before the lens (`CLEAR_LENS`); `?sprayMist=loose`: and farther off it is no star of dots (`LOOSE_DROPS`). */
  setClearLens(on: boolean, loose = false): void {
    if (on === this.clearLens && loose === this.loose) return;
    this.clearLens = on;
    this.loose = loose;
    this.refreshShaders();
  }

  /** Graphics setting (G8): the Classic spray, or the Rich look. */
  setLook(look: WaterLook): void {
    if (look === this.currentLook) return;
    this.currentLook = look;
    this.refreshShaders();
  }

  /**
   * The look's shaders. The Rich spray, mist and foam balls take the horizon haze per sprite (`hazeLand.ts`), as the
   * water behind them does: one vertex is one sprite, so per vertex is per sprite.
   */
  private refreshShaders(): void {
    const { material } = this.mesh;
    const rich = this.currentLook === 'rich';
    const shader = rich ? richSprayShaders(!!material.defines.POOL_IMPACT, this.canyonDrops, this.clearLens, this.loose) : { vertexShader, fragmentShader };
    const haze = hazeLandRoute('spray', this.currentLook, false);
    if (haze) withHazeLand(shader, { route: haze, vertexAnchor: 'vSprayWorld = world;', vertexToward: 'world - cameraPosition' });
    if (shader.vertexShader === material.vertexShader && shader.fragmentShader === material.fragmentShader) return;
    material.vertexShader = shader.vertexShader;
    material.fragmentShader = shader.fragmentShader;
    material.needsUpdate = true;
  }

  /** The Rich spray fades into the water: read its height from the water's own uniforms. */
  useWater(uniforms: { waterSurface: { value: unknown }; waterGrid: { value: unknown }; waterGridSize: { value: unknown } }): void {
    const target = this.mesh.material.uniforms;
    const source = uniforms as unknown as Record<string, { value: unknown } | undefined>;
    for (const name of ['waterSurface', 'waterGrid', 'waterGridSize', 'waterTubeMap', 'waterTubeColumns', 'waterTubeColumn0', 'waterTubeColumnWidth', 'waterTubeCount', 'waterChurnMap']) {
      const shared = source[name];
      if (shared) target[name] = shared;
    }
  }

  /** The Rich mist glows toward the sun. */
  setSun(direction: Vector3, radiance: Color): void {
    const { uniforms } = this.mesh.material;
    (uniforms.spraySunDirection.value as Vector3).copy(direction).normalize();
    hourDropSun((uniforms.spraySunRadiance.value as Color).copy(radiance));
    uniforms.sprayColor.value = hourWhite([0.94, 0.97, 1]);
  }

  get look(): WaterLook {
    return this.currentLook;
  }

  /** Visit only airborne sprites in the current draw, in world metres. The
   * packed drop positions already include wind. Kind 2 is a foam ball. */
  forEachAirborne(visit: (x: number, y: number, z: number, width: number, opacity: number, mist: boolean) => void): void {
    if (!this.mesh.visible) return;
    const count = this.mesh.geometry.drawRange.count;
    const p = this.positions.array, look = this.looks.array, kind = this.kinds.array;
    for (let i = 0; i < count; i++) {
      if (kind[i] === 2 || !(look[2 * i + 1] > 0) || !(look[2 * i] > 0)) continue;
      const mist = kind[i] === 1 || kind[i] === 4;
      const width = look[2 * i] * (mist && this.currentLook === 'rich' ? 1.6 : 1);
      visit(p[3 * i], p[3 * i + 1], p[3 * i + 2], width, look[2 * i + 1], mist);
    }
  }

  /** Swept waves can use their surface foam without the opaque roller sprites; spray and tube bursts still draw. */
  update(spray: RenderableSpray, foamBalls = true): void {
    const positions = this.positions.array as Float32Array;
    const looks = this.looks.array as Float32Array;
    const kinds = this.kinds.array as Float32Array;
    const rich = this.currentLook === 'rich';
    let drawn = 0;
    for (let k = 0; k < spray.count && drawn < this.capacity; k += 1) {
      const o = k * SPRAY_STRIDE;
      const kind = spray.particles[o + 5];
      if ((kind >= 2 && !rich) || (kind === 2 && !foamBalls)) continue;
      positions[drawn * 3] = spray.particles[o];
      positions[drawn * 3 + 1] = spray.particles[o + 1];
      positions[drawn * 3 + 2] = spray.particles[o + 2];
      looks[drawn * 2] = spray.particles[o + 3];
      looks[drawn * 2 + 1] = spray.particles[o + 4];
      kinds[drawn] = kind;
      drawn += 1;
    }
    for (const attribute of [this.positions, this.looks, this.kinds]) {
      attribute.clearUpdateRanges();
      if (drawn > 0) {
        attribute.addUpdateRange(0, drawn * attribute.itemSize);
        attribute.needsUpdate = true;
      }
    }
    this.mesh.geometry.setDrawRange(0, drawn);
  }
}
