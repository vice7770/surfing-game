import '../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession } from './RideSession';
import { BANK_SOURCES, bankLedger } from './bankLedger';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

/**
 * **Step 3.8l: the pitch ledger** (`BoardBody.pitch`, `BoardBody.pitchCentres`, and the bank ledger's pitch view,
 * `bankLedger.pitch…`; `docs/research/stability/pitch-ledger/README.md`). What is asserted is the instrument, not the
 * finding: with it on the ride is the same to the bit; the pair view's attribution sums to the solve's own answer; the
 * board-alone view's measured feet and hip close the rider's residual to within the couples it names; and the centres
 * read where the geometry says they must.
 *
 * The cell: his address with the braced legs (`legTwist=braced`; `deckHollow` as the case says), standing on flat water
 * (`PlaneWater`), placed at 8 m/s, Compress from 0.2 s, and a steer of +0.6 from 1.2 s to 1.8 s so the turn's frames are
 * read too. Unpushed, the board slows from 8 to about 5 m/s over the 2 s.
 */
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow'];
type Any = any;

function options(extra = ''): Record<string, unknown> {
  (globalThis as Any).location = { search: ADDRESS + extra };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, true) as Any;
  const out: Record<string, unknown> = {};
  for (const key of KEYS) if (config[key] !== undefined) out[key] = config[key];
  (globalThis as Any).location = { search: '' };
  return out;
}

function ride(ledger: boolean, frames: number, extra = '') {
  BoardBody.pitchLedger = ledger;
  bankLedger.on = ledger;
  bankLedger.pitch = ledger;
  try {
    const water = new PlaneWater({ depth: 3 });
    const session = new RideSession(options(extra) as Any);
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    const board = session.board;
    const rider = session.rider as Any;
    const hash = createHash('sha256');
    const reads: {
      t: number; total: number; rider: number; feet: number; hip: number; couples: number; water: number;
      pairClosure: number; pairSplit: number; split: number; accelTotal: number; accelSum: number; momentTotal: number; momentSum: number;
      liftAt: number; buoyAt: number; feetAt: number; body: number; base: number; lift: number; feetN: number; wetAft: number; wetFore: number;
      wetLength: number; attack: number; apart: number; steps: number;
    }[] = [];
    for (let n = 0; n < frames; n += 1) {
      const t = n / 60;
      session.step(1 / 60, water, { paddle: false, popUp: false, steer: t >= 1.2 && t < 1.8 ? 0.6 : 0, compress: t >= 0.2 ? 1 : 0 });
      if (!rider.attached) break;
      for (const v of [board.position, board.velocity, board.angularVelocity, rider.position, rider.velocity]) hash.update(`${v.x},${v.y},${v.z};`);
      const q = board.orientation;
      hash.update(`${q.x},${q.y},${q.z},${q.w};`);
      if (!ledger) continue;
      const p = board.pitch;
      const c = board.pitchCentres;
      const wet = p.buoyancy + p.pressure + p.addedMass + p.radiation + p.friction + p.bed + p.fins + p.rails + p.froth + p.suction + p.gyro;
      let accelSum = 0;
      let momentSum = 0;
      for (const key of BANK_SOURCES) {
        accelSum += bankLedger.pitchAccel[key];
        momentSum += bankLedger.pitchMoment[key];
      }
      reads.push({
        t, total: p.total, rider: p.rider, feet: p.feet, hip: p.hip, couples: p.couples, water: wet,
        pairClosure: bankLedger.pitchClosure, pairSplit: bankLedger.pitchSplit, split: bankLedger.split,
        accelTotal: bankLedger.pitchAccelTotal, accelSum, momentTotal: bankLedger.pitchMomentTotal, momentSum,
        liftAt: c.liftAt, buoyAt: c.buoyAt, feetAt: c.feetAt, body: c.body, base: c.base, lift: c.lift, feetN: c.feet,
        wetAft: c.wetAft, wetFore: c.wetFore, wetLength: c.wetLength, attack: c.attack, apart: c.apart, steps: bankLedger.steps,
      });
    }
    return { digest: hash.digest('hex'), reads, attached: rider.attached as boolean };
  } finally {
    BoardBody.pitchLedger = false;
    bankLedger.on = false;
    bankLedger.pitch = false;
  }
}

describe('the pitch ledger (step 3.8l)', () => {
  const FRAMES = 120;
  const off = ride(false, FRAMES);
  const on = ride(true, FRAMES);

  it('leaves the ride the same to the bit', () => {
    expect(off.attached).toBe(true);
    expect(on.digest).toBe(off.digest);
    const dryOff = ride(false, FRAMES, '&deckHollow=dry');
    const dryOn = ride(true, FRAMES, '&deckHollow=dry');
    expect(dryOn.digest).toBe(dryOff.digest);
  });

  it('books nothing while off', () => {
    ride(false, 10);
    expect(Object.values(new BoardBody().pitch).every((v) => v === 0)).toBe(true);
  });

  it("closes the pair view: the parts of b sum to b, and the per-source pitch accelerations to the solve's own", () => {
    expect(on.reads.length).toBe(FRAMES);
    for (const r of on.reads) {
      expect(r.steps).toBeGreaterThan(0);
      expect(r.split).toBeLessThan(1e-9);
      expect(r.pairSplit).toBeLessThan(1e-9);
      expect(r.pairClosure).toBeLessThan(1e-9);
      expect(Math.abs(r.accelSum - r.accelTotal)).toBeLessThan(1e-6 * Math.max(1, Math.abs(r.accelTotal)));
      expect(Math.abs(r.momentSum - r.momentTotal)).toBeLessThan(1e-6 * Math.max(1, Math.abs(r.momentTotal)));
    }
  });

  it("closes the board-alone view: the measured feet and hip are the rider's residual, less couples about other axes", () => {
    // `couples` holds the swing's, the twist's, the hand's and the yaw coupling's moments on this axis: none of them is
    // a pitch moment by construction, so on a straight glide it is small beside the feet's; the steer's frames carry
    // the twist and the swing.
    const straight = on.reads.filter((r) => r.t > 0.5 && r.t < 1.2 && r.apart === 0);
    expect(straight.length).toBeGreaterThan(30);
    // The pair view's rider rows close the board-alone view's: `feet + hip + couples = rider` by construction.
    for (const r of on.reads) expect(Math.abs(r.feet + r.hip + r.couples - r.rider)).toBeLessThan(1e-9 * Math.max(1, Math.abs(r.rider)) + 1e-9);
    for (const r of straight) expect(Math.abs(r.couples)).toBeLessThan(0.05 * Math.abs(r.feet) + 2);
  });

  it('reads the centres where the geometry puts them', () => {
    for (const r of on.reads.filter((x) => x.t > 0.6)) {
      // Along the 1.778 m board from its tail; the stance point is the feet's middle (0.3 and 0.93 m from the tail).
      expect(r.base).toBeGreaterThan(0.45);
      expect(r.base).toBeLessThan(0.8);
      expect(r.wetAft).toBeGreaterThanOrEqual(0);
      expect(r.wetFore).toBeGreaterThan(r.wetAft);
      expect(r.wetFore).toBeLessThanOrEqual(1.778 + 1e-9);
      expect(r.liftAt).toBeGreaterThan(r.wetAft);
      expect(r.liftAt).toBeLessThan(r.wetFore);
      expect(r.feetN).toBeGreaterThan(0);
    }
  });

  it('prints the cell (exploration)', () => {
    const at = (t: number) => on.reads.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
    for (const t of [0.3, 0.6, 0.9, 1.15, 1.4, 1.7, 1.95]) {
      const r = at(t);
      const f = (x: number, d = 1) => x.toFixed(d);
      console.log(`t ${f(r.t, 2)} total ${f(r.total)} water ${f(r.water)} rider ${f(r.rider)} feet ${f(r.feet)} hip ${f(r.hip)} couples ${f(r.couples)} | pair M ${f(r.momentTotal)} a ${f(r.accelTotal, 2)} | lift ${f(r.lift, 0)} @ ${f(r.liftAt, 3)} buoyAt ${f(r.buoyAt, 3)} feet ${f(r.feetN, 0)} @ ${f(r.feetAt, 3)} body ${f(r.body, 3)} base ${f(r.base, 3)} wet ${f(r.wetAft, 2)}-${f(r.wetFore, 2)} L ${f(r.wetLength, 2)} attack ${f(r.attack, 1)} apart ${r.apart}`);
    }
  });

  it("3.8l's what-if knobs are off by default and act only when set", () => {
    expect(wobbleOff()).toBe(true);
    for (const [key, value] of [['buoyColumn', 0.55], ['rollWet', 1 - 2 / Math.PI]] as const) {
      (WOBBLE as Record<string, number>)[key] = value;
      try {
        expect(ride(false, FRAMES).digest).not.toBe(off.digest);
      } finally {
        (WOBBLE as Record<string, number>)[key] = key === 'buoyColumn' ? -1 : 0;
      }
    }
    expect(wobbleOff()).toBe(true);
    expect(ride(false, FRAMES).digest).toBe(off.digest);
  });
});
