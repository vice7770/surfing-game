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
import { FoamLanes } from './foamLanes';
import { FoamLive } from './FoamLive';
import { FoamUnder } from './foamUnder';
import { PIECES_LOOK } from './FoamPieces';
import type { PiecesAsset } from './piecesAsset';

/**
 * The new tube's pieces, over closed white water and seen from beside it, a few metres away: near the eye each is smaller (`spans`) and shows
 * more of its own relief (`own`). At the Canyon's size they were flat flakes of half a metre, like cut paper (P).
 */
const TUBE_PIECES = { ...PIECES_LOOK, spans: 0.036, own: 0.22 };
/** Its broken wave carries its foam on a wider front: in pieces of the Canyon's sizes that was 58,100 beside a surfer where today's tube has 39,800 (Medium, seven moments each). So much larger it is 36,400. */
const TUBE_GRAIN = 1.3;
/** Its flecks of spray: so much more than the Canyon's fronts have, and up with at most this share of the pace, about 0.6 of the wave's height over the crest (P). The soft veil among them is the lip's own (`LIP_VEIL`). */
const TUBE_SPRAY = { spray: 5, sprayUp: [0.3, 1] as [number, number] };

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
      line: this.line, lanes: FoamLanes.forWave(this.line, wave),
      height: (x, z, time) => { const y = wave.drawnAt(x, z, time); return y > -depth(x, z) ? y : Number.NaN; },
      landed: TUBE_LINE.landed,
      rises: TUBE_LINE.rises,
      ...(wave.tube && { look: TUBE_PIECES }),
    }, foamOrderSwitches());
    if (wave.tube) { const { filling } = this.live.motion; filling.least *= TUBE_GRAIN; filling.leastFar *= TUBE_GRAIN; Object.assign(filling, TUBE_SPRAY); }
    scene.add(this.live.pieces.mesh);
    water.setPoolFoam(true);
    lip.setLiveFoam(true, !!wave.tube);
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
