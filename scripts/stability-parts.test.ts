import { describe, expect, it } from 'vitest';
import { compareSides, lowestOf, partsReport, readSide, reserveChange, type RideFile } from './stability-parts';

/** A ride's rows, 60 a second: `mg` is the feet's margin (or what it is at a given second), the other parts stay full. `fell`: the second of the first row off the board. */
interface Asked { mg?: number | ((t: number) => number); gr?: number; res?: number; fell?: number; until?: number; extra?: Record<string, unknown> }
const rows = ({ mg = 0.9, gr = 1, res, fell, until = 5, extra = {} }: Asked = {}): string[] => {
  const out: string[] = [];
  for (let i = 1; i <= Math.round((fell ?? until) * 60); i += 1) {
    const tS = Number((i / 60).toFixed(4)), margin = typeof mg === 'number' ? mg : mg(tS), parts = { mg: margin, gr, kn: 1, ps: 1, fl: 1 };
    out.push(JSON.stringify(fell !== undefined && tS >= fell - 1e-6 ? { kind: 'f', ...extra, t: tS, tS, at: 0 } : { kind: 'f', ...extra, t: tS, tS, at: 1, res: res ?? Math.min(margin, gr), ...parts }));
  }
  return out;
};
const DONE = '{"kind":"done","seconds":1}';
const wave = (asked: Asked, finished = true): RideFile[] => [{ name: 'tw-ride_compress_left.jsonl', text: [...rows(asked), ...(finished ? [DONE] : [])].join('\n') }];
const between = (old: Asked, now: Asked) => compareSides(readSide(wave(old)), readSide(wave(now)));

describe('reading a run', () => {
  it('takes the least of the parts, when it was and which one; the bar beside it', () => {
    const { rides } = readSide(wave({ mg: (t) => (Math.abs(t - 1.5) < 1e-3 ? 0.4 : 0.9), res: 0.16 }));
    expect([...rides.values()]).toEqual([expect.objectContaining({ id: 'tw-ride:compress:left', group: 'tw-ride', hand: 'compress left', fell: null, low: 0.4, part: 'margin', at: 1.5, bar: 0.16 })]);
  });

  it('follows a ride for five seconds and no row longer, and to its fall', () => {
    const late = readSide(wave({ mg: (t) => (t > 5.001 ? 0.1 : 0.9), until: 5.02 })).rides.get('tw-ride:compress:left')!;
    expect(late).toMatchObject({ low: 0.9, fell: null, whole: true });
    expect(readSide(wave({ fell: 2.5 })).rides.get('tw-ride:compress:left')).toMatchObject({ fell: 2.5, whole: true });
  });

  it('knows a sea\'s rides by size, seed, wave and hands; the twin and the report\'s own files are no rides', () => {
    const files: RideFile[] = [
      { name: 'big_s2.jsonl', text: [...rows({ extra: { wave: 4, script: 'snap:right' } }), ...rows({ extra: { wave: 5, script: 'hisway' } }), DONE].join('\n') },
      { name: 'tw-catch_twin.jsonl', text: rows().join('\n') }, { name: 'rides.jsonl', text: '{"id":"big:s2:w4:snap:right"}' }, { name: 'big_s2.log', text: 'x' },
    ];
    const side = readSide(files);
    expect([...side.rides.values()].map((r) => [r.id, r.group, r.hand])).toEqual([['big:s2:w4:snap:right', 'big s2', 'snap right'], ['big:s2:w5:hisway', 'big s2', 'hisway']]);
    expect(side.finished).toEqual(new Set(['big_s2']));
  });

  it('reads a run that is still being written', () => {
    const text = `${rows({ fell: 1 }).join('\n')}\n{"kind":"f","t":1.0`;
    expect(readSide([{ name: 'tw-ride_hisway.jsonl', text }]).rides.get('tw-ride:hisway')).toMatchObject({ fell: 1, whole: true });
  });

  it('does without the two parts that only `flows=three` has', () => {
    const text = [JSON.stringify({ kind: 'f', tS: 0.5, at: 1, res: 0.3, mg: 0.7, gr: 0.3, kn: 0.8 }), JSON.stringify({ kind: 'f', tS: 5, at: 1, res: 0.5, mg: 0.5, gr: 0.6, kn: 0.8 })].join('\n');
    expect(readSide([{ name: 'tw-ride_hisway.jsonl', text }]).rides.get('tw-ride:hisway')).toMatchObject({ low: 0.3, part: 'grip', at: 0.5 });
  });
});

describe('two runs side by side', () => {
  it('a bar in the red is no regression while the parts are as good as before', () => {
    const { worse, better, both } = between({ mg: 0.55 }, { mg: 0.5, res: 0.16 });
    expect([both.length, worse.length, better.length]).toEqual([1, 0, 0]);
  });

  it('worse: lasted and falls now, falls a quarter of a second sooner, or a part lower by more than 0.10', () => {
    const verdict = (old: Asked, now: Asked): [number, number] => { const { worse, better } = between(old, now); return [worse.length, better.length]; };
    expect(verdict({}, { fell: 4.9 })).toEqual([1, 0]);
    expect(verdict({ fell: 3 }, { fell: 2.75 })).toEqual([1, 0]);
    expect(verdict({ fell: 3 }, { fell: 2.8 })).toEqual([0, 0]);
    expect(verdict({ mg: 0.5 }, { mg: 0.39 })).toEqual([1, 0]);
    expect(verdict({ mg: 0.5 }, { mg: 0.41 })).toEqual([0, 0]);
    // The same the other way.
    expect(verdict({ fell: 4.9 }, {})).toEqual([0, 1]);
    expect(verdict({ fell: 2.75 }, { fell: 3 })).toEqual([0, 1]);
    expect(verdict({ mg: 0.39 }, { mg: 0.5 })).toEqual([0, 1]);
  });

  it('a ride that stays up longer is better, however low its parts get on the way down', () => {
    const { worse, better } = between({ mg: 0.4, fell: 1.2 }, { mg: 0.05, fell: 2 });
    expect([worse.length, better[0].why]).toEqual([0, ['0.80 s later']]);
  });

  it('names a ride that stood on one side only once both have ridden that sea to its end', () => {
    const sea = (scripts: string[], finished: boolean): RideFile[] => [{ name: 'med_s1.jsonl', text: [...scripts.flatMap((script) => rows({ extra: { wave: 2, script } })), ...(finished ? [DONE] : [])].join('\n') }];
    const all = ['none:left', 'none:right'];
    expect(compareSides(readSide(sea(all, true)), readSide(sea(all.slice(1), true)))).toMatchObject({ onlyOld: ['med:s1:w2:none:left'], onlyNew: [] });
    expect(compareSides(readSide(sea(all, true)), readSide(sea(all.slice(1), false)))).toMatchObject({ onlyOld: [], onlyNew: [] });
  });

  it('leaves a ride out that was cut short, and says so', () => {
    const { both, cut } = between({}, { until: 3 });
    expect([both.length, cut]).toEqual([0, ['tw-ride:compress:left']]);
  });

  it('writes it down: the counts, each worse ride with its reason, and that the bar is another number on one side', () => {
    const text = partsReport(readSide(wave({ mg: 0.55 })), readSide(wave({ mg: 0.4, res: 0.16 })));
    expect(text).toContain('| tw-ride | 1 | 1 | 1 | 1 | 0 |');
    expect(text).toContain('| tw-ride:compress:left | lasts | lasts | least part 0.55 to 0.40 (margin, at 0.02 s) |');
    expect(text).toMatch(/new side 0\.2400/);
    expect(text).toMatch(/On the new side the bar is not the least part/);
    // Two runs with the turning rule have the same kind of bar.
    expect(partsReport(readSide(wave({ res: 0.16 })), readSide(wave({ res: 0.16 })))).not.toMatch(/the bar is not the least part/);
  });
});

describe("the report's own rule, read by the least part", () => {
  const row = (res: number, mg: number, kn = 1): Parameters<typeof lowestOf>[0][number] => ({ res, mg, gr: 1, kn, ps: 1, fl: 1 });

  it('without the turning rule the two numbers of a ride are one, to the digit', () => {
    // The bar is written to 0.00001, its parts to 0.0001.
    expect(lowestOf([row(0.72, 0.72), row(0.40446, 0.4045), row(0.55, 0.55)])).toEqual({ lowest: 0.4045, least: 0.4045 });
    expect(lowestOf([row(0.40444, 0.4045)])).toEqual({ lowest: 0.4044, least: 0.4044 });
    // A run from before the parts were written.
    expect(lowestOf([{ res: 0.31 }, { res: 0.2 }])).toEqual({ lowest: 0.2, least: 0.2 });
    expect(lowestOf([])).toEqual({ lowest: null, least: null });
  });

  it("with it the bar's lowest and the least part's lowest stand side by side, though they come at different moments", () => {
    expect(lowestOf([row(0.16, 0.5, 0.4), row(0.9, 0.3, 0.6), row(0.95, 0.9, 0.66)])).toEqual({ lowest: 0.16, least: 0.3 });
  });

  it('a full turn is no regression against a baseline that knows only the bar', () => {
    expect(reserveChange({ lowest: 0.16, least: 0.38 }, { lowest: 0.4 })).toBeUndefined();
    expect(reserveChange({ lowest: 0.16, least: 0.287 }, { lowest: 0.404 })).toEqual({ lower: true, text: 'least part 0.287, baseline 0.404 (−0.117)' });
    expect(reserveChange({ lowest: 0.16, least: 0.56 }, { lowest: 0.4 })).toEqual({ lower: false, text: 'least part 0.560, baseline 0.400' });
    // Both with the turning rule.
    expect(reserveChange({ lowest: 0.16, least: 0.2 }, { lowest: 0.16, least: 0.38 })).toEqual({ lower: true, text: 'least part 0.200, baseline 0.380 (−0.180)' });
  });

  it('a run without the turning rule is judged as ever, in the same words', () => {
    expect(reserveChange({ lowest: 0.2, least: 0.2 }, { lowest: 0.31 })).toEqual({ lower: true, text: 'lowest reserve 0.200, baseline 0.310 (−0.110)' });
    expect(reserveChange({ lowest: 0.45, least: 0.45 }, { lowest: 0.31 })).toEqual({ lower: false, text: 'lowest reserve 0.450, baseline 0.310' });
    expect(reserveChange({ lowest: 0.25, least: 0.25 }, { lowest: 0.31 })).toBeUndefined();
    expect(reserveChange({ lowest: 0.4, least: 0.4 }, { lowest: 0.31 })).toBeUndefined();
    expect(reserveChange({ lowest: null, least: null }, { lowest: 0.31 })).toBeUndefined();
    expect(reserveChange({ lowest: 0.2, least: 0.2 }, { lowest: null })).toBeUndefined();
  });
});
