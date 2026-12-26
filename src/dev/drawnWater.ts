/**
 * Dev only (`movie.json`, `gauge`): how high the water is DRAWN over the board beside the height the ride's board feels there. The water alone is drawn from above into a picture of depths, with the game's own meshes and programs, so
 * whatever moves its points (the grid, the patch, the steep wall's strip, the groove) is in it. For the deck's nose, middle and tail it tells the drawn deck against the drawn water, the ride's deck against the ride's water,
 * and, over one and the same place, how much higher the drawn water stands than the ride's; and how fast the board goes through the water, and at what angle to its own nose.
 */
import { DepthTexture, FloatType, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Quaternion, RGBAFormat, ShaderMaterial, Vector3, WebGLRenderTarget, type Object3D, type WebGLRenderer } from 'three';
import { createWaterSample, type SurfWater } from '../physics/SurfWater';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt } from '../scene/rig/boardDeck';
import type { WaterSurface } from '../scene/WaterSurface';

const SIZE = 1024, UP = 9, PLACES: [string, number][] = [['nose', 0.45], ['middle', 0], ['tail', -0.45]], DEG = 180 / Math.PI;

export class DrawnWater {
  private readonly camera = new PerspectiveCamera(30, 1, 1, 40);
  private readonly depths = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: new DepthTexture(SIZE, SIZE, FloatType), stencilBuffer: false });
  private readonly told = new WebGLRenderTarget(SIZE, SIZE, { format: RGBAFormat, type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false });
  private readonly copy = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { depths: { value: this.depths.depthTexture } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: 'uniform sampler2D depths; varying vec2 at; void main() { gl_FragColor = vec4( texture2D( depths, at ).r ); }',
  }));
  private readonly flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly pixels = new Float32Array(SIZE * SIZE * 4);
  private readonly v = new Vector3();
  constructor(private readonly renderer: WebGLRenderer, private readonly water: WaterSurface) {}

  /** Draws the water around a place, seen from above it. */
  look(x: number, y: number, z: number): void {
    const { camera, renderer } = this; let scene: Object3D = this.water.mesh; while (scene.parent) scene = scene.parent;
    camera.position.set(x, y + UP, z + 0.02); camera.up.set(0, 0, -1); camera.lookAt(x, y, z); camera.updateMatrixWorld();
    const mine = new Set<Object3D>(); this.water.mesh.traverse((o) => { mine.add(o); }); for (let o: Object3D | null = this.water.mesh; o; o = o.parent) mine.add(o);
    const hidden: Object3D[] = []; scene.traverseVisible((o) => { if (!mine.has(o) && ((o as Mesh).isMesh || (o as any).isPoints || (o as any).isLine || (o as any).isSprite)) hidden.push(o); }); // eslint-disable-line @typescript-eslint/no-explicit-any
    for (const o of hidden) o.visible = false;
    const was = renderer.getRenderTarget(), { autoUpdate } = renderer.shadowMap; renderer.shadowMap.autoUpdate = false;
    try {
      renderer.setRenderTarget(this.depths); renderer.clear(); renderer.render(scene, camera);
      renderer.setRenderTarget(this.told); renderer.render(this.copy, this.flat); renderer.readRenderTargetPixels(this.told, 0, 0, SIZE, SIZE, this.pixels);
    } finally { renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = autoUpdate; for (const o of hidden) o.visible = true; }
  }

  /** The drawn height at a place the last `look` saw: the pixel whose water lies there; NaN: none. */
  heightAt(x: number, z: number, y: number): number {
    const { camera, v, pixels } = this; let h = y;
    // From above, the pixel moves little with the height: a few rounds find the one that shows the water over the place.
    for (let n = 0; n < 12; n += 1) {
      v.set(x, h, z).project(camera); const i = Math.floor((v.x * 0.5 + 0.5) * SIZE), j = Math.floor((v.y * 0.5 + 0.5) * SIZE); if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) return NaN;
      const d = pixels[(j * SIZE + i) * 4]; if (!(d < 1)) return NaN;
      v.set(((i + 0.5) / SIZE) * 2 - 1, ((j + 0.5) / SIZE) * 2 - 1, d * 2 - 1).unproject(camera); if (Math.abs(v.y - h) < 1e-4) break; h = v.y;
    }
    return h;
  }

  /** One line for the log. `drawn` and `ride`: a board's place and lie, as the snapshots keep them. */
  tell(t: number, drawn: ArrayLike<number>, ride: ArrayLike<number>, sea: SurfWater, board: { velocity: Vector3; centerOfMass: Vector3; orientation: Quaternion }): Record<string, unknown> {
    const at = (pose: ArrayLike<number>, share: number): Vector3 => { const z = share * BOARD_LENGTH; return new Vector3(0, deckAt(z), z).sub(BOARD_CENTRE).applyQuaternion(new Quaternion(pose[3], pose[4], pose[5], pose[6])).add(new Vector3(pose[0], pose[1], pose[2])); };
    const s = createWaterSample(), cm = (x: number) => +(x * 100).toFixed(1); sea.setSampleTime?.(0); this.look(ride[0], ride[1], ride[2]);
    const places = Object.fromEntries(PLACES.map(([name, share]) => {
      const a = at(drawn, share), b = at(ride, share), felt = sea.sampleAt(b.x, b.y, b.z, s).surfaceY;
      return [name, { drawnOver: cm(this.heightAt(a.x, a.z, a.y) - a.y), rideOver: cm(felt - b.y), sameplace: cm(this.heightAt(b.x, b.z, b.y) - felt), boardLate: cm(a.distanceTo(b)) }];
    }));
    const c = board.centerOfMass, w = sea.sampleAt(c.x, c.y, c.z, s), way = new Vector3(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ), speed = way.length(); way.applyQuaternion(board.orientation.clone().conjugate());
    return { gauge: +t.toFixed(2), ...places, throughWater: +speed.toFixed(1), overGround: +board.velocity.length().toFixed(1), offItsNose: Math.round(Math.atan2(way.x, way.z) * DEG), ontoItsBottom: Math.round(Math.atan2(-way.y, Math.hypot(way.x, way.z)) * DEG) };
  }
}
