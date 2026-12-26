import { CURL_FIELD as C, CURL_STRIDE, SPILLING_CURL, impactTime } from '../wave/SpillingCurl';
import { smooth } from '../wave/steepMap';
import { STEEP_LIP, SteepWall } from './foamLive/foamSteep';

/**
 * With the live foam on, the wall throws its own lip and the sea's is let go: whole up to the first share of the wall's shape, gone from the second. Until
 * 25 December it was gone only from 0.3: on a wall of 0.1 to 0.2 it hung from the wall's face, up to 1.1 m under the crest it belongs to, a pale sheet of glass.
 */
export const LIP_GOES = { from: 0.02, gone: 0.1 } as const;

/**
 * The spilling lip on the Canyon's steep face (`?canyonFace=steep`), drawn only. The sea throws its lip off a face of 40 degrees: it lands
 * 1.5 m ahead after 0.6 of the root of the height, and lies there white for half a second. Off the wall a lip lands under its own crest
 * and sooner (`STEEP_LIP`); left as it was it hung in the air before the wall as a glassy lens, 6 m of it behind the breaking point.
 */
export class SteepLip {
  private readonly wall = new SteepWall();
  private slices = new Float32Array(0);
  private sea: (x: number, z: number) => number = () => 0;

  /**
   * The curls' slices with the wall's landing and its clock, and `heightAt` to draw them over; the sea's own list is not touched.
   * `pieces`: the live foam throws the lip off the wall itself (`SteepWall.crests`), so the sea's goes there (`LIP_GOES`).
   */
  over(slices: Float32Array, count: number, lanes: Float32Array, sea: (x: number, z: number) => number, pieces = false): Float32Array {
    const { wall } = this, length = count * CURL_STRIDE;
    this.sea = sea;
    wall.read(lanes);
    if (this.slices.length < length) this.slices = new Float32Array(length);
    this.slices.set(slices.subarray(0, length));
    for (let o = 0; o < length; o += CURL_STRIDE) {
      const s = this.slices, share = wall.crestMove(s[o + C.x], s[o + C.z]) === 0 ? 0 : wall.lane.g;
      if (!(share > 0)) continue;
      const long = s[o + C.length], lands = long + share * (Math.min(long, STEEP_LIP.ahead * s[o + C.height]) - long);
      s[o + C.age] *= 1 + share * (SPILLING_CURL.impactClock / STEEP_LIP.falls - 1);
      const white = s[o + C.white], whiter = Math.max(white, Math.min(1, Math.max(0, (s[o + C.age] - impactTime(s[o + C.height])) / SPILLING_CURL.fillSeconds)));
      s[o + C.white] = pieces ? Math.max(whiter, smooth((share - LIP_GOES.from) / (LIP_GOES.gone - LIP_GOES.from))) : whiter;
      if (long > 0) { s[o + C.length] = lands; s[o + C.width] *= (lands / long) * (white < 1 ? (1 - whiter) / (1 - white) : 0); }
    }
    return this.slices;
  }

  /** The drawn water under a point of the lip: the lip's program moves all of it with its crest (`steepCrestMove`), so the water is asked for there. */
  readonly heightAt = (x: number, z: number): number => this.wall.height(x, z + this.wall.crestMove(x, z), this.sea);
}
