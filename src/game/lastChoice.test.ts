import { describe, expect, it } from 'vitest';
import { CHOICE_KEY, keepChoice, lastChoice } from './lastChoice';
import { DEFAULT_CONDITIONS, DEFAULT_SPOT } from './SurfConditions';

describe('the break chosen last', () => {
  const storage = () => { const kept = new Map<string, string>(); return { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => { kept.set(key, value); } }; };

  it('comes back as it was', () => {
    const kept = storage();
    const choice = { spot: 'canyon', conditions: { swell: 'big', tide: 'low', wind: 'offshore', time: 'sunset', waves: 'peeling' } } as const;
    keepChoice(choice, kept);
    expect(lastChoice(kept)).toEqual(choice);
  });

  it('is the default where nothing, or nothing known, was kept', () => {
    const fresh = { spot: DEFAULT_SPOT, conditions: DEFAULT_CONDITIONS };
    expect(lastChoice()).toEqual(fresh);
    for (const raw of ['{broken', '7', 'null', '{"spot":"reef","conditions":{"swell":"huge","tide":1,"waves":"thrown"}}']) {
      const kept = storage();
      kept.setItem(CHOICE_KEY, raw);
      expect(lastChoice(kept), raw).toEqual(fresh);
    }
    expect(() => keepChoice(fresh, { setItem: () => { throw new Error('full'); } })).not.toThrow();
  });
});
