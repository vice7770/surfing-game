import { dropDiameter, dropSpectrum, fallSpeed, landingTime, type FanRing } from '../../wave/boardFan';
import type { PaddleMoment, PaddleWater } from '../../wave/paddleWater';
import { seededRandom } from '../../wave/random';

/**
 * The water a paddler's hand throws up as it goes in, in the board's own drops (`BoardFanMesh`): `kilos` at 1 m/s, growing
 * with the hand's energy, `most` at most, in `records` of them. They leave at these shares of the hand's speed: up, ahead and
 * away from the board. (The ride's own spray makes four to seven points a pull, too few to be seen from the ride's camera.)
 */
export const HAND_DROPS = { kilos: 0.02, most: 0.3, records: 16, up: [0.35, 0.95], ahead: [0, 0.35], out: [-0.1, 0.4], around: 0.1 } as const;

/** Where they go: the ring the board's streaks are read from. */
export interface HandDrops { readonly streaks: FanRing }

const GRAVITY = 9.81;
const random = seededRandom(1, 0x9add);
const between = ([from, to]: readonly [number, number]) => from + (to - from) * random();

/** One hand's, `side` 0 the left, in at `speed` m/s at `now` s of the sea's time. */
export function throwHandDrops({ streaks }: HandDrops, now: number, speed: number, hands: ArrayLike<number>, side: number, { dirX, dirZ }: PaddleWater, moment: PaddleMoment): void {
  const { kilos, most, records, up, ahead, out, around } = HAND_DROPS;
  const mass = Math.min(most, kilos * speed * speed) / records, away = side ? -1 : 1;
  const { knee, largest } = dropSpectrum(speed);
  for (let n = 0; n < records; n += 1) {
    const x = hands[side * 3] + (2 * random() - 1) * around, z = hands[side * 3 + 2] + (2 * random() - 1) * around, y = moment.heightAt(x, z);
    const on = between(ahead) * speed, off = between(out) * speed * away, vy = between(up) * speed;
    const diameter = dropDiameter(random(), knee, largest), tau = fallSpeed(diameter) / GRAVITY;
    // (Left is x where the board's front is z.)
    streaks.data.set([x, y, z, now, dirX * on + dirZ * off, vy, dirZ * on - dirX * off, tau, diameter, mass, landingTime(y, vy, tau, y), side + random()], streaks.claim());
  }
}
