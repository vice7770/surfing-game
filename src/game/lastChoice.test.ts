import { describe, expect, it } from 'vitest';
import { CHOICE_KEY, keepChoice, lastChoice } from './lastChoice';
import { menuChoice } from '../ui/SurfScreen';
import { DEFAULT_CONDITIONS, DEFAULT_SPOT } from './SurfConditions';

describe('the break chosen last', () => {
  const storage = () => { const kept = new Map<string, string>(); return { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => { kept.set(key, value); } }; };

  it('comes back as it was', () => {
    const kept = storage();
    const choice = { spot: 'canyon', conditions: { swell: 'big', tide: 'low', wind: 'offshore', time: 'sunset', waves: 'peeling' } } as const;
    keepChoice(choice, kept);
    expect(lastChoice(kept)).toEqual(choice);
  });

  it.each(['training', 'barrel', 'thrown', 'peeling', 'nonsense'])('keeps the size and time but offers the tube for %s', waves => {
    const kept = storage();
    const conditions = { ...DEFAULT_CONDITIONS, swell: 'big', time: 'sunset' };
    kept.setItem(CHOICE_KEY, JSON.stringify({ spot: 'pool', conditions: { ...conditions, waves } }));
    expect(lastChoice(kept)).toEqual({ spot: 'pool', conditions: { ...conditions, waves: 'peeling' } });
  });

  it("keeps the Canyon's swell while the pool, which has none to choose, is the break", () => {
    const kept = storage(), canyon = { spot: 'canyon', conditions: { ...DEFAULT_CONDITIONS, swell: 'small', waves: 'peeling' } } as const;
    for (const online of [false, true]) expect(menuChoice({ ...canyon, spot: 'pool' }, { online }).conditions.swell).toBe('small');
    keepChoice({ ...canyon, spot: 'pool' }, kept);
    expect(lastChoice(kept).conditions.swell).toBe('small');
  });

  it('is the default where nothing, or nothing known, was kept', () => {
    const fresh = { spot: DEFAULT_SPOT, conditions: { ...DEFAULT_CONDITIONS, waves: 'peeling' } } as const;
    expect(lastChoice()).toEqual(fresh);
    for (const raw of ['{broken', '7', 'null', '{"spot":"reef","conditions":{"swell":"huge","tide":1,"waves":"thrown"}}']) {
      const kept = storage();
      kept.setItem(CHOICE_KEY, raw);
      expect(lastChoice(kept), raw).toEqual(fresh);
    }
    expect(() => keepChoice(fresh, { setItem: () => { throw new Error('full'); } })).not.toThrow();
  });
});
