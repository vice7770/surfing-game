import { expect, it } from 'vitest';
import { BodyMoves, channelsOf, type ArmPose, type BodyPose, type HeldInput } from './bodyMoves';
import type { BoardNow } from './lipTurn';
import { inBothRests as describe } from './testRestPoses';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const wrap = (a: number) => Math.atan2(Math.sin(a * DEG), Math.cos(a * DEG)) / DEG;
type Frame = { t: number; pose: BodyPose; heading: number; at: number; knee: number; rounding: number };
/**
 * A ride straight up the wave with the back to it and round toward the toes (clip 54's, `at` 2 s): the nose up to `nose` at 2.4 s and down again by 2.7, the hips out over the drop by `hang` degrees from 2.3 to
 * 2.95 s, the board round by `round` from `from` after 2.4 s, the stick toward the heels before and toward the toes from 2.2 s on (`stick`).
 */
interface Ride { climb?: number; nose?: number; hang?: number; round?: number; from?: number; stick?: number; compress?: number; stance?: 'regular' | 'goofy'; rate?: number; /** The hips in again so much later, s. */ late?: number }
function play({ climb = 3.5, nose = 67, hang = 75, round = 135, from = 95, stick = 1, compress = 1, stance = 'regular', rate = 120, late = 0 }: Ride = {}): Frame[] {
  const body = new BodyMoves();
  const way = stance === 'regular' ? 1 : -1;
  const frames: Frame[] = [];
  for (let n = 0; n <= 4.5 * rate; n += 1) {
    const t = n / rate;
    const heading = from - round * smooth((t - 2.35) / 0.65);
    const up = nose * (smooth((t - 1.95) / 0.45) - 1.6 * smooth((t - 2.42) / 0.36) + 0.6 * smooth((t - 2.8) / 0.5));
    const board: BoardNow = {
      climb: climb * (smooth((t - 1.9) / 0.3) - smooth((t - 2.4) / 0.3)), heading: way * heading * DEG, points: way * heading * DEG, nose: up, lean: -20 * smooth((t - 2) / 0.3) + 20 * smooth((t - 2.8) / 0.3), out: 0, legs: 0.65,
      hang: -20 + (hang + 20) * smooth((t - 2.25) / 0.3) - (hang + 10) * smooth((t - 2.72 - late) / 0.3),
    };
    const held: HeldInput = {
      stick: way * (t > 1 && t < 1.95 ? 0.8 : t > 2.2 && t < 3 ? -stick : 0), crouch: 0, compress: t < 3 ? compress : 0, slope: 0, snap: 0, steep: smooth((up - 30) / 25), board,
    };
    frames.push({ t, pose: structuredClone(body.update(t, held, stance)), heading, at: body.atLip, knee: body.drop.kneeUp, rounding: body.drop.rounding });
  }
  return frames;
}
const when = (ride: Frame[], t: number) => ride.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
const over = ({ nose, toes }: { nose: number; toes: number }) => Math.hypot(nose, toes);
/** Where in the world it goes over to, degrees from the beach. */
const goes = (heading: number, { nose, toes }: { nose: number; toes: number }) => wrap(heading - Math.atan2(toes, nose) / DEG);
const direction = ({ nose, toes }: { nose: number; toes: number }) => { const a = over({ nose, toes }) * DEG, l = over({ nose, toes }) || 1; return [(Math.sin(a) * nose) / l, -Math.cos(a), (Math.sin(a) * toes) / l]; };
const gap = (a: number[], b: number[]) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / DEG;

describe('round at the top toward the toes, the back to the wave (clip 54)', () => {
  it('is nothing on a board that goes along the wave or up it a little, however far out the hips hang', () => {
    for (const ride of [{ nose: 0 }, { climb: 0, nose: 12 }, { nose: 12 }]) for (const { at, t } of play(ride)) if (t < 2.2) expect(at).toBeLessThan(0.01);
    for (const { at } of play({ nose: 0 })) expect(at).toBeLessThan(0.01);
  });
  it('is nothing with the face to the wave: that turn is `LipTurn`\'s, and the low turn has its own', () => {
    const plain = play({ from: -110, round: -80 });
    for (const { pose } of plain) expect(pose.look?.down).toBeUndefined();
    for (const { pose } of play({ from: 20, round: 40 })) expect(pose.look?.down).toBeUndefined();
  });
  it('on the climb throws the front arm up into the wave over the heel side, opens the shoulders and begins to fold toward the beach', () => {
    const { pose, heading } = when(play(), 2.27);
    expect(over(pose.front)).toBeGreaterThan(95);
    expect(pose.front.toes).toBeLessThan(-60);
    expect(Math.abs(wrap(goes(heading, pose.front) - 172))).toBeLessThan(35);
    expect(over(pose.trunk)).toBeGreaterThan(38);
    expect(Math.abs(goes(heading, pose.trunk))).toBeLessThan(40);
    expect(pose.chest).toBeLessThan(45);
  });
  it('folds right over the drop as the hips hang out, the head hanging; the rear arm behind, into the wave, the front one down beside the face', () => {
    const { pose, heading } = when(play(), 2.66);
    expect(over(pose.trunk)).toBeGreaterThan(112);
    expect(over(pose.trunk)).toBeLessThan(130);
    expect(Math.abs(goes(heading, pose.trunk))).toBeLessThan(35);
    expect(pose.look!.down).toBeGreaterThan(110);
    expect(Math.abs(wrap(goes(heading, pose.rear) - 200))).toBeLessThan(40);
    expect(over(pose.rear)).toBeGreaterThan(60);
    expect(over(pose.front)).toBeLessThan(80);
  });
  it('goes round by half of what the board does', () => {
    const ride = play();
    const [a, b] = [when(ride, 2.55), when(ride, 2.9)];
    const board = a.heading - b.heading;
    const trunk = wrap(goes(a.heading, a.pose.trunk) - goes(b.heading, b.pose.trunk));
    expect(board).toBeGreaterThan(70);
    expect(trunk / board).toBeGreaterThan(0.3);
    expect(trunk / board).toBeLessThan(0.7);
  });
  it('stays small where the hips hardly hang out and the board hardly turns', () => {
    const most = (ride: Frame[]) => Math.max(...ride.filter(({ t }) => t > 1.95 && t < 2.9).map(({ pose }) => over(pose.trunk)));
    expect(most(play({ hang: 15, round: 10 }))).toBeLessThan(80);
    expect(most(play({ hang: 40, round: 60 }))).toBeLessThan(most(play()) + 1);
    // The board turned under a stick held, the hips over it: down to the level and no further.
    expect(most(play({ hang: 0, round: 120 }))).toBeLessThan(104);
  });
  it('comes up again as the body does, and is over soon after', () => {
    const ride = play();
    expect(when(ride, 3.6).at).toBeLessThan(0.05);
    const plain = play({ nose: 0, hang: -20 });
    channelsOf(when(ride, 4.4).pose).slice(0, 5).forEach((v, i) => expect(Math.abs(v - channelsOf(when(plain, 4.4).pose)[i])).toBeLessThan(3));
  });
  it('doesn\'t hang head down longer than that, however long the hips hang out', () => {
    const hung = (ride: Frame[]) => { const down = ride.filter(({ pose }) => over(pose.trunk) > 95); return down.at(-1)!.t - down[0].t; };
    const usual = hung(play());
    expect(usual).toBeGreaterThan(0.35);
    for (const late of [0.3, 0.6, 0.9]) {
      const ride = play({ late });
      expect(hung(ride), `${late}`).toBeLessThan(usual + 0.12);
      // Up for good, without going down again.
      for (const { t, pose } of ride) if (t > 3.3) expect(over(pose.trunk), `${late} at ${t}`).toBeLessThan(80);
      for (let i = 1; i < ride.length; i += 1) if (ride[i].t > 3) expect(over(ride[i].pose.trunk), `${late} at ${ride[i].t}`).toBeLessThan(over(ride[i - 1].pose.trunk) + 0.05);
    }
  });
  it('lets go of the body as the board lies down again, though the turn on the toes goes on with the hips inside it', () => {
    const body = new BodyMoves();
    let pose: BodyPose | undefined;
    for (let n = 0; n <= 540; n += 1) {
      const t = n / 120;
      const heading = (95 - 130 * smooth((t - 2.35) / 0.65)) * DEG;
      const up = 67 * (smooth((t - 1.95) / 0.45) - 1.2 * smooth((t - 2.42) / 0.36) + 0.2 * smooth((t - 2.8) / 0.5));
      const board = { climb: 3.5 * (smooth((t - 1.9) / 0.3) - smooth((t - 2.4) / 0.3)), heading, points: heading, nose: up, lean: -20, out: 0, legs: 0.65, hang: 70 * smooth((t - 2.25) / 0.3) - 42 * smooth((t - 2.72) / 0.3) };
      pose = body.update(t, { stick: t > 2.2 ? -1 : 0, crouch: 0, compress: 0, slope: 0, steep: smooth((up - 30) / 25), board }, 'regular');
    }
    expect(body.atLip).toBeLessThan(0.15);
    expect(over(pose!.trunk)).toBeLessThan(70);
  });
  it('keeps the rear knee off the tail from the top until the hips are over the feet again, and in no other turn', () => {
    const ride = play();
    for (const { t, knee } of ride) if (t > 2.35 && t < 2.8) expect(knee, `at ${t}`).toBeGreaterThan(0.9);
    expect(when(ride, 1.9).knee).toBe(0);
    // Let down slowly: the leg goes on into the riding's own.
    expect(when(ride, 3.2).knee).toBeGreaterThan(0.4);
    expect(when(ride, 4.4).knee).toBeLessThan(0.25);
    for (let i = 1; i < ride.length; i += 1) expect(Math.abs(ride[i].knee - ride[i - 1].knee)).toBeLessThan(0.1);
    for (const plain of [play({ nose: 0 }), play({ climb: 0, nose: 12, hang: 30 }), play({ from: -110, round: -80 })]) for (const { knee } of plain) expect(knee).toBe(0);
  });
  it('leads the front hand round its knee on the way down, coming in over more than 0.1 s, and in no other turn', () => {
    const ride = play();
    const [from, to] = [0.1, 0.9].map((x) => ride.find(({ rounding }) => rounding > x)?.t ?? Number.NaN);
    expect(from).toBeGreaterThan(2.05);
    // The nose is highest at 2.4 s, the hand at the knee just after.
    expect(to).toBeLessThan(2.45);
    expect(to - from).toBeGreaterThan(0.1);
    expect(when(ride, 4).rounding).toBeLessThan(0.02);
    for (const plain of [play({ nose: 0 }), play({ climb: 0, nose: 12, hang: 30 }), play({ from: -110, round: -80 })]) for (const { rounding } of plain) expect(rounding).toBe(0);
  });
  it('has no jump in it, in either button, at 120 pictures a second', () => {
    for (const compress of [0, 1]) for (const nose of [40, 67, 74]) for (const hang of [20, 75, 100]) {
      const ride = play({ compress, nose, hang });
      let was: { v: number[]; f: Frame }[] = [];
      for (const f of ride) {
        const now = (['trunk', 'front', 'rear'] as const).map((part) => {
          const k = part === 'trunk' ? { nose: -f.pose.trunk.nose, toes: -f.pose.trunk.toes } : (f.pose[part] as ArmPose);
          return { v: direction(k), f };
        });
        // A thousand degrees a second: 8.3 in a picture.
        if (was.length) now.forEach(({ v }, i) => expect(gap(v, was[i].v), `${['trunk', 'front', 'rear'][i]} at ${f.t}, R2 ${compress}, nose ${nose}, hips ${hang}`).toBeLessThan(8.4));
        was = now;
      }
    }
  });
  it('is the same for a goofy surfer going the other way', () => {
    const [a, b] = [play(), play({ stance: 'goofy' })];
    a.forEach((f, i) => channelsOf(f.pose).forEach((v, k) => expect(Math.abs(v - channelsOf(b[i].pose)[k])).toBeLessThan(1e-6)));
  });
});
