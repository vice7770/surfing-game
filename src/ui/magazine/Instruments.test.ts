import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closed, Instruments, LOW_STAYS, stanceWords, whatIsLeft, type InstrumentWay } from './Instruments';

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

  it('closes the margins for the balance alone, and not while the surfer stands quietly', () => {
    const at = (balance: number) => closed(whatIsLeft(ride({ balance }), true, true));
    expect([at(0.68), at(0.6), at(0.3), at(0)]).toEqual([0, 0, 0.5, 1]);
    expect(closed({ of: 'breath', share: 0, low: true })).toBe(0);
    expect(closed(undefined)).toBe(0);
  });
});

it('says the stance as a caption, and the weight and the turned body only when they are far from the middle', () => {
  expect(stanceWords({ level: 'normal', weight: 0.2 })).toEqual({ level: 'Standing', more: '' });
  expect(stanceWords({ level: 'crouch', weight: -0.8 })).toEqual({ level: 'Crouch', more: 'weight back' });
  expect(stanceWords({ level: 'compress', weight: 1, rotate: -0.5 })).toEqual({ level: 'Compress', more: 'weight forward, turned left' });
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
    expect(meter(one)).toMatchObject({ role: 'meter', 'aria-hidden': 'false', 'aria-label': 'Balance', 'aria-valuenow': '28', 'aria-valuetext': 'Balance low, 28 %' });
    one.update(ride({ balance: 0.283 }), 'metric', false, true, 0);
    expect(meter(one)['aria-hidden']).toBe('true');
  });
});
