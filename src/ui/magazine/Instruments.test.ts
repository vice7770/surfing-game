import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BEHIND, closed, Instruments, LOW_STAYS, RISES, settled, stanceWords, whatIsLeft, type InstrumentWay } from './Instruments';

type Ride = NonNullable<Parameters<typeof whatIsLeft>[0]>;
const ride = (more: object): Ride => ({ phase: 'standing', speed: 7, balance: 0.68, breath: 1, sprint: { reserve: 1, spent: false, paddling: false, sprinting: false }, ...more }) as unknown as Ride;
const WAYS: InstrumentWay[] = ['line', 'board', 'edge'];

class Part {
  constructor(readonly tag: string) {}
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  attrs: Record<string, string> = {};
  children: Part[] = [];
  className = '';
  textContent = '';
  setAttribute(key: string, value: string) { this.attrs[key] = value; }
  append(...items: Part[]) { this.children.push(...items); }
  /** All that is written on it and in it. */
  get all(): string { return [this.tag, this.className, this.attrs.class, this.textContent, JSON.stringify([this.dataset, this.style, { ...this.attrs, id: '', 'clip-path': '' }]), ...this.children.map((child) => child.all)].join(' '); }
}
const shown = (instruments: Instruments) => instruments.root as unknown as Part;
const meter = (instruments: Instruments) => shown(instruments).children.at(-1)!.attrs;

beforeEach(() => { vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag), createElementNS: (_: string, tag: string) => new Part(tag) }); });
afterEach(() => vi.unstubAllGlobals());

/** The balance in thousandths, three seconds of a real ride, thirty pictures a second; nobody turns. */
const QUIET = [669, 667, 660, 655, 659, 668, 664, 654, 655, 661, 663, 660, 661, 677, 666, 657, 656, 656, 649, 635, 629, 638, 655, 664, 661, 655, 658, 669, 678, 678, 669, 668, 677, 689, 690, 680, 665, 654, 652, 652, 648, 637, 631, 635, 647, 655, 655, 650, 651, 657, 662, 658, 646, 641, 646, 658, 674, 695, 715, 726, 729, 707, 692, 691, 677, 659, 641, 625, 609, 595, 587, 586, 594, 605, 619, 634, 648, 663, 679, 693, 706, 713, 719, 722, 724, 723, 713, 702, 690, 678, 664];

describe('what is left', () => {
  it('is the balance while standing, the breath under water and the sprint while paddling below full, each as the settings have it', () => {
    expect(whatIsLeft(ride({}), true, true)).toEqual({ of: 'balance', share: 0.68, low: false });
    expect(whatIsLeft(ride({ balance: 0.29 }), true, true)).toEqual({ of: 'balance', share: 0.29, low: true });
    expect(whatIsLeft(ride({}), false, true)).toBeUndefined();
    expect(whatIsLeft(ride({ phase: 'fallen', breath: 0.2 }), true, true)).toEqual({ of: 'breath', share: 0.2, low: true });
    expect(whatIsLeft(ride({ phase: 'fallen', breath: 0.2 }), true, false)).toBeUndefined();
    expect(whatIsLeft(ride({ phase: 'prone', sprint: { reserve: 0.1, spent: false, paddling: true, sprinting: true } }), true, true)).toEqual({ of: 'sprint', share: 0.1, low: false });
    expect(whatIsLeft(ride({ phase: 'prone', sprint: { reserve: 0.4, spent: true, paddling: true, sprinting: false } }), true, true)).toEqual({ of: 'sprint', share: 0.4, low: true });
    expect(whatIsLeft(ride({ phase: 'prone' }), true, true)).toBeUndefined();
    expect(whatIsLeft(undefined, true, true)).toBeUndefined();
  });

  it('is shown at once when it falls, and rises slowly, never far behind', () => {
    expect(settled(undefined, 0.7, 0)).toBe(0.7);
    expect(settled(0.7, 0, 0.016)).toBe(0);
    expect(settled(0.6, 0.65, 0.1)).toBeCloseTo(0.6 + RISES * 0.1);
    expect(settled(0.2, 0.7, 0.016)).toBeCloseTo(0.7 - BEHIND);
    expect(settled(0.6, 0.601, 1)).toBe(0.601);
  });

  it('does not tremble under a surfer who stands quietly', () => {
    const turns = (row: number[]) => {
      const ways = row.slice(1).map((x, i) => x - row[i]).filter((step) => Math.abs(step) > 0.004).map(Math.sign);
      return ways.filter((way, i) => i > 0 && way !== ways[i - 1]).length;
    };
    let shown: number | undefined;
    const line = QUIET.map((x) => { shown = settled(shown, x / 1000, 1 / 30); return shown; });
    expect(turns(QUIET.map((x) => x / 1000))).toBe(18);
    expect(turns(line)).toBeLessThanOrEqual(1);
    expect(line.every((x, i) => x <= QUIET[i] / 1000 + 1e-9 && x >= QUIET[i] / 1000 - BEHIND - 1e-9)).toBe(true);
  });

  it('closes the margins for the balance alone, and not while the surfer stands quietly', () => {
    expect([0.68, 0.58, 0.275, 0].map((shown) => closed('balance', shown))).toEqual([0, 0, 0.5, 1]);
    expect([closed('breath', 0), closed(undefined, 0)]).toEqual([0, 0]);
  });
});

it('says the stance as a caption, and the weight and the turned body only when they are far from the middle', () => {
  expect(stanceWords({ level: 'normal', weight: 0.2 })).toEqual({ level: 'Mid stance', more: '' });
  expect(stanceWords({ level: 'crouch', weight: -0.8 })).toEqual({ level: 'Crouch', more: 'weight back' });
  expect(stanceWords({ level: 'compress', weight: 1, rotate: -0.5 })).toEqual({ level: 'Low stance', more: 'weight forward, turned left' });
});

describe.each(WAYS)('the instruments as %s', (way) => {
  it('show the same whichever edge the surfer tips to', () => {
    const looks = (['left', 'right', 'nose', 'tail'] as const).map((toward) => {
      const one = new Instruments(way);
      one.update(ride({ balance: 0.2, balanceLimit: { limit: 'margin', margin: 0.2, toward } }), 'metric', true, true, 0);
      return shown(one).all;
    });
    expect(new Set(looks).size).toBe(1);
    expect(looks[0]).not.toMatch(/tipping|left rail|right rail/i);
  });

  it('are low for half a second after the last low moment, and then no longer', () => {
    const one = new Instruments(way), low = (balance: number, at: number) => { one.update(ride({ balance }), 'metric', true, true, at); return shown(one).dataset.low; };
    expect([low(0.4, 0), low(0.29, 100), low(0.31, 120), low(0.29, 200), low(0.5, 199 + LOW_STAYS), low(0.5, 200 + LOW_STAYS)]).toEqual(['', 'yes', 'yes', 'yes', 'yes', '']);
    // What runs out next begins for itself.
    low(0.1, 2000);
    one.update(ride({ phase: 'fallen', breath: 0.9 }), 'metric', true, true, 2016);
    expect(shown(one).dataset).toMatchObject({ left: 'breath', low: '' });
  });

  it('tell a screen reader what is left and how much, and nothing when nothing counts', () => {
    const one = new Instruments(way);
    one.update(ride({ balance: 0.283 }), 'metric', true, true, 0);
    expect(meter(one)).toMatchObject({ role: 'meter', 'aria-hidden': 'false', 'aria-label': 'Balance', 'aria-valuenow': '28', 'aria-valuetext': 'Little balance, 28 %' });
    one.update(ride({ balance: 0.283 }), 'metric', false, true, 0);
    expect(meter(one)['aria-hidden']).toBe('true');
  });
});
