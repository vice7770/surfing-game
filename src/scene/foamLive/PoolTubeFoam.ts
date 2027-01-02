import type { Object3D } from 'three';
import { TUBE_LINE, TubeLine } from '../../wave/foamEngine/tubeLine';
import { tubeWaveOf } from '../../wave/foamEngine/tubePower';
import { FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import type { PoolWave } from '../../wave/pool/PoolWave';
import type { SurfaceGrid, WaterSurface } from '../WaterSurface';
import type { LipSheetMesh } from '../LipSheetMesh';
import { foamPaceSwitch } from '../../game/snapshotPace';
import { foamOrderSwitches, foamPileSwitch } from '../water/foamEngine';
import { clearPoolWhite, softenClosing, whitenPile, whitenRidge } from '../water/poolFoam';
import { FoamLive } from './FoamLive';
import { FoamUnder } from './foamUnder';
import type { PiecesAsset } from './piecesAsset';

/**
 * The live foam on the Wave Pool's Peeling tube (`?poolSea=foam|new`): the Canyon's engine behind another door. The tube's own
 * rows come from the written wave (`TubeLine`), the pieces lie on that wave and not on the metre-wide map of it, and the water
 * under them is white where they lie, in place of the machine's painted white. Drawing only: it reads the page's copy of the wave.
 */
export class PoolTubeFoam {
  readonly live: FoamLive;
  readonly line: TubeLine;
  private readonly under = new FoamUnder();
  private carried = new Float32Array(0);

  /** `depth(x, z)`: the pool's floor under still water there, m. */
  constructor(asset: PiecesAsset, private readonly water: WaterSurface, private readonly lip: LipSheetMesh, private readonly scene: Object3D, readonly wave: PoolWave, depth: (x: number, z: number) => number) {
    this.line = new TubeLine(tubeWaveOf(wave), depth);
    // One long step a picture counts its pieces at once: there is no second step to share the count with.
    this.live = new FoamLive(asset, water, 0, 0, foamPileSwitch() && !foamPaceSwitch(), {
      line: this.line,
      height: (x, z, time) => { const y = wave.surfaceAt(x, z, time); return y > -depth(x, z) ? y : Number.NaN; },
      landed: TUBE_LINE.landed,
      rises: TUBE_LINE.rises,
    }, foamOrderSwitches());
    scene.add(this.live.pieces.mesh);
    water.setPoolFoam(true);
    lip.setLiveFoam(true);
  }

  /** The white of the water about to be drawn, at sea time `time`: the pieces' own, and none in the open tube. */
  tone(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, time: number): void {
    clearPoolWhite(this.wave, surface, air, grid, time);
    const { live } = this;
    const lag = time - live.time;
    if (!(lag >= 0 && lag < 0.5)) return;
    const { front, fronts } = live.births;
    if (this.carried.length < fronts) this.carried = new Float32Array(2 * fronts);
    const run = this.wave.tube;
    if (run) {
      // The rows whiten what lies under their pieces; before, behind and under them the pile's own law says where the water is white.
      this.carried.fill(0);
      this.under.write(surface, air, grid, front, fronts, this.carried, lag);
      whitenPile(surface, air, grid, (x) => this.line.pileAt(x, time), run);
      return;
    }
    // Behind a landing the tube is clean until it has closed: from then on the front has carried foam there.
    for (let n = 0; n < fronts; n += 1) this.carried[n] = this.line.closedFor(front[n * FOAM_FRONT_STRIDE], live.time);
    this.under.write(surface, air, grid, front, fronts, this.carried, lag);
    const landing = (x: number) => this.line.landingAt(x, time);
    softenClosing(surface, air, grid, landing);
    whitenRidge(surface, air, grid, landing);
  }

  dispose(): void {
    this.scene.remove(this.live.pieces.mesh);
    this.live.dispose();
    this.water.setPoolFoam(false);
    this.lip.setLiveFoam(false);
  }
}
