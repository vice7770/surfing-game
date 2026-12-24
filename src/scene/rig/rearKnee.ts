import { Vector3 } from 'three';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };

/**
 * The rear shin off the deck, degrees, where the knee may not point down to it (`kneeLift`): eased to `least` from `band` over it, and no nearer than `top` to as high as that leg can have it
 * (clip 54's board has our surfer's at 28 to 52 while the hips hang over the drop). `turning`: the same in any other turn. In nine traced clips (35, 38 to 43 and 52, 255 pictures: folded as low as a knee
 * bent to 53, and in turns either way) it is 30 to 70, under that only round at the top; our hips are lower and nearer the middle of the feet, and as high as theirs our knees would stand 70 cm apart (39 to 54 there).
 * `leans`: a turn is one from the board's lean to either side, degrees, none of it to all; and it is remembered for `keeps`, s: the legs come up later than the board comes back.
 * `out`: and the thigh no further out to its own side of the pelvis for it, degrees (4 to 42 in clip 52's low turns, 65 the most in any clip), eased over `gives`, rad.
 */
export const KNEE = { least: 32, turning: 30, band: 6, top: 0.97, leans: [8, 20], keeps: 1, out: 52, gives: 0.15 } as const;

/** How far the surfer is in a turn, for the rear knee (`KNEE.leans`). */
export class KneeTurn {
  private most = 0;
  private last = Number.NaN;

  reset(clock: number): void {
    this.most = 0;
    this.last = clock;
  }

  /** `lean`: the board's, degrees, to either side. */
  update(now: number, lean: number): void {
    this.most = Math.max(Math.abs(lean), this.most * Math.exp(-Math.max(0, now - this.last) / KNEE.keeps));
    this.last = now;
  }

  get share(): number {
    const [from, to] = KNEE.leans;
    return smooth((this.most - from) / (to - from));
  }
}

const line = new Vector3();
const bend = new Vector3();
const high = new Vector3();
const aside = new Vector3();

/**
 * How far a leg's knee has to come round between its hip and its ankle, rad, till its shin is `least` degrees off the deck, `up` its normal; 0 for one that is. `pole`: which way it bends.
 * A stance's knee points across the deck; with the hips out over the toes and ahead that is nearly along the leg, and the knee hangs down beside it onto the tail.
 * `toes`: 1 where they point to the board's left (Goofy), -1 to its right. The knee comes up on their side, wherever the hips are: by the shorter way it would jump from side to side as they pass over its lowest place.
 */
export function kneeLift(hip: Vector3, ankle: Vector3, upper: number, lower: number, pole: Vector3, up: Vector3, toes: 1 | -1, least: number = KNEE.least): number {
  line.subVectors(hip, ankle);
  const reach = line.length();
  if (reach < 1e-6) return 0;
  line.divideScalar(reach);
  // The knee's circle: `middle` up the line from the ankle, `radius` round it.
  const middle = (lower * lower - upper * upper + reach * reach) / (2 * reach);
  const radius = Math.sqrt(Math.max(0, lower * lower - middle * middle));
  bend.copy(pole).addScaledVector(line, -pole.dot(line));
  high.copy(up).addScaledVector(line, -up.dot(line));
  // How much the way round it changes the height: nothing with the hip straight over the foot, or the leg straight.
  const tilt = high.length();
  if (bend.lengthSq() < 1e-12 || tilt < 1e-6 || radius < 1e-6) return 0;
  bend.normalize();
  high.divideScalar(tilt);
  aside.crossVectors(line, high).multiplyScalar(-toes);
  // From the highest place down the toes' side, and on past the lowest; the hips out over the heels, a little to the other side.
  let now = Math.atan2(bend.dot(aside), bend.dot(high));
  if (now < -Math.PI / 2) now += 2 * Math.PI;
  const rise = middle * up.dot(line);
  const from = Math.asin(Math.max(-1, Math.min(1, (rise + radius * tilt * Math.cos(now)) / lower))) / DEG;
  const { band } = KNEE;
  if (now <= 0 || from >= least + band) return 0;
  const wanted = from <= least - band ? least : from + (least + band - from) ** 2 / (4 * band);
  const to = Math.acos(Math.max(-1, Math.min(KNEE.top, (lower * Math.sin(wanted * DEG) - rise) / (radius * tilt))));
  // Where the hip is nearly over the foot the highest way round turns with a hair of its place: there it is let be.
  return Math.max(0, now - to) * smooth((tilt - 0.1) / 0.25);
}

const spoke = new Vector3();
const across = new Vector3();

/** How far the knee can come round that way, rad, till the thigh is `KNEE.out` degrees out to its own side of the pelvis, `side` (a unit vector); 0 for one that is out so far already. */
export function kneeRoom(hip: Vector3, ankle: Vector3, upper: number, lower: number, pole: Vector3, side: Vector3, toes: 1 | -1): number {
  line.subVectors(hip, ankle);
  const reach = line.length();
  if (reach < 1e-6) return 0;
  line.divideScalar(reach);
  const middle = (lower * lower - upper * upper + reach * reach) / (2 * reach);
  const radius = Math.sqrt(Math.max(0, lower * lower - middle * middle));
  spoke.copy(pole).addScaledVector(line, -pole.dot(line));
  if (spoke.lengthSq() < 1e-12 || radius < 1e-6) return 0;
  spoke.normalize();
  across.crossVectors(line, spoke).multiplyScalar(toes);
  // Out by `base` with the knee on the line, and by `swing` more or less round it, the most at `at`.
  const base = (middle - reach) * line.dot(side);
  const [a, b] = [radius * spoke.dot(side), radius * across.dot(side)];
  const swing = Math.hypot(a, b);
  const level = (upper * Math.sin(KNEE.out * DEG) - base) / Math.max(swing, 1e-9);
  if (level >= 1) return Math.PI;
  const at = Math.atan2(b, a);
  if (a >= level * swing) return 0;
  const room = at - Math.acos(Math.max(-1, level));
  return room < 0 ? room + 2 * Math.PI : room;
}

/** The lesser of what is wanted and what there is room for, eased where they are the same. */
export const within = (wanted: number, room: number) => {
  const near = Math.max(0, KNEE.gives - Math.abs(wanted - room));
  return Math.max(0, Math.min(wanted, room) - (near * near) / (4 * KNEE.gives));
};

/** `pole` turned by so much, rad, the knee going up on the toes' side; the hip and the ankle stay. In place. */
export function turnKnee(hip: Vector3, ankle: Vector3, pole: Vector3, toes: 1 | -1, by: number): Vector3 {
  if (by === 0) return pole;
  return pole.applyAxisAngle(line.subVectors(hip, ankle).normalize(), toes * by);
}
