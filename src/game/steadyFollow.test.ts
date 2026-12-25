import { describe, expect, it } from 'vitest';
import { fallViewSwitch } from './PhysicalMode';
import { SteadyFollow } from './steadyFollow';

const fresh = () => ({ position: { x: 0, y: 0, z: 0 }, heading: 0, velocity: { x: 0, y: 0, z: 0 } });
type Point = [number, number, number];
/** The board runs shoreward at 9 m/s and is slowed to 3 from 1 s to 3 s; the surfer falls at 1 s, lies 1.2 m off it and is slowed by the water; on the board again from 4 s. */
const board = (t: number): Point => [2 * Math.min(t, 1.5), 0.3, 9 * t - (t > 1 ? 1.5 * Math.min(t - 1, 2) ** 2 + 6 * Math.max(0, t - 3) : 0)];
const hips = (t: number): Point => { const [x, y, z] = board(t); return [x + 0.9, y - 0.5, z - 0.6 - 0.4 * (t - 1)]; };
/** What the camera gets, a picture at a time; `late` leaves out pictures. */
function ride(view: SteadyFollow, rate: number, late: (t: number) => boolean = () => false): { t: number; at: Point; lead: Point; raw: Point }[] {
  const out: { t: number; at: Point; lead: Point; raw: Point }[] = [];
  for (let i = 0; i <= 8 * rate; i += 1) {
    const t = i / rate; if (late(t)) continue;
    const fallen = t >= 1 && t < 4, raw = fallen ? hips(t) : board(t), follow = fresh();
    [follow.position.x, follow.position.y, follow.position.z] = raw;
    view.update(follow, 20 + t, fallen);
    out.push({ t, raw, at: [follow.position.x, follow.position.y, follow.position.z], lead: [follow.velocity.x, follow.velocity.y, follow.velocity.z] });
  }
  return out;
}

describe('SteadyFollow (`?fallView=steady`)', () => {
  it('is on for its own values only', () => {
    expect(fallViewSwitch('?fallView=steady')).toEqual({ fallView: 'steady' });
    for (const view of ['follow', 'follow30']) expect(fallViewSwitch(`?fallView=${view}`)).toEqual({ fallView: view });
    for (const search of ['', '?fallView', '?fallView=', '?fallView=on', '?fallView=Steady', '?fallView=follow9']) expect(fallViewSwitch(search), search).toEqual({});
  });

  it('passes from the board to the surfer and back without a jump, at 60 and 30 pictures a second and with late ones', () => {
    const late = (t: number) => (t > 0.999 && t < 1.04) || (t > 3.999 && t < 4.04);
    for (const [rate, skip] of [[60, undefined], [30, undefined], [60, late]] as const) {
      const rows = ride(new SteadyFollow(), rate, skip);
      // The first picture knows no speed yet.
      for (let i = 2; i < rows.length; i += 1) {
        const a = rows[i - 1], b = rows[i], dt = b.t - a.t;
        // Between two pictures the followed point never covers more than its fastest ride does, and the lead never leaps.
        expect(Math.hypot(...b.at.map((v, k) => v - a.at[k])) / dt, `${rate}: place at ${b.t}`).toBeLessThan(10.5);
        expect(Math.hypot(...b.lead.map((v, k) => v - a.lead[k])), `${rate}: lead at ${b.t}`).toBeLessThan(20 * dt + 0.1);
      }
    }
  });

  it('arrives at the surfer, and hands the board through to the bit before the fall and once the way back has settled', () => {
    const rows = ride(new SteadyFollow(), 60);
    for (const row of rows) if (row.t < 1 || row.t > 7.8) expect(row.at, `at ${row.t}`).toEqual(row.raw);
    const down = rows.find((row) => row.t > 3.9)!;
    expect(Math.hypot(...down.at.map((v, k) => v - down.raw[k]))).toBeLessThan(0.01);
  });

  it('eases a blow on the board, which comes a picture before the fall, and leaves the riding before it to the bit', () => {
    const view = new SteadyFollow(), rows: { lead: number; raw: number }[] = []; let z = 0, was = 0;
    for (let i = 0; i <= 180; i += 1) {
      // 9 m/s and a turn's 12 m/s² on and off; at 2 s a blow takes 5 m/s at once.
      const v = 9 + 1.5 * Math.sin(8 * i / 60) - (i >= 120 ? 5 : 0), follow = fresh(); z += v / 60; follow.position.z = z;
      view.update(follow, i / 60, false); rows.push({ lead: follow.velocity.z, raw: i ? (z - was) / (i / 60 - (i - 1) / 60) : 0 }); was = z;
    }
    rows.forEach((row, i) => { if (i < 120) expect(row.lead, `picture ${i}`).toBeCloseTo(row.raw, 9); else expect(Math.abs(row.lead - rows[i - 1].lead), `picture ${i}`).toBeLessThan(0.45); });
    expect(Math.abs(rows[180].lead - rows[180].raw)).toBeLessThan(0.4);
  });

  it('holds still while the sea stands still, and cuts to a new place without a speed', () => {
    const fall = new SteadyFollow(); let shown = fresh();
    for (let i = 0; i <= 70; i += 1) { shown = fresh(); const t = i / 60, raw = t >= 1 ? hips(t) : board(t); [shown.position.x, shown.position.y, shown.position.z] = raw; fall.update(shown, t, t >= 1); }
    const again = fresh(); [again.position.x, again.position.y, again.position.z] = hips(70 / 60); fall.update(again, 70 / 60, true);
    expect(again.position).toEqual(shown.position);
    // R, a second and a sixth into the ride and after the fall: 60 m away on the board at once.
    const away = fresh(); away.position.x = 60; fall.update(away, 71 / 60, false);
    expect(away.position).toEqual({ x: 60, y: 0, z: 0 });
    expect(away.velocity).toEqual({ x: 0, y: 0, z: 0 });
  });
});
