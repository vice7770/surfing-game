import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyBoardDropsConfig, boardDrops, onBoardDropsChange, setBoardDropsWanted } from './boardDrops';
import { applyBoardGrooveConfig, boardGroove, boardGrooveProgramKey, onBoardGrooveChange, setBoardGrooveWanted } from './water/boardGrooveGlsl';

const switches = [
  { name: 'the drops', state: boardDrops, apply: (on: boolean) => applyBoardDropsConfig(on ? { boardDrops: 'on' } : undefined), want: setBoardDropsWanted, heard: onBoardDropsChange },
  { name: 'the groove', state: boardGroove, apply: (on: boolean) => applyBoardGrooveConfig(on ? { boardGroove: 'on' } : undefined), want: setBoardGrooveWanted, heard: onBoardGrooveChange },
];

describe('the row "Water round the board"', () => {
  afterEach(() => {
    for (const { apply, want } of switches) {
      apply(false);
      want(true);
    }
  });

  it.each(switches)('turns $name off and on again during a ride, and does nothing without its switch', ({ state, apply, want, heard }) => {
    const changes = vi.fn();
    const stop = heard(changes);
    want(false);
    want(true);
    expect([state.on, changes.mock.calls.length]).toEqual([false, 0]);
    apply(true);
    expect([state.on, changes.mock.calls.length]).toEqual([true, 1]);
    want(false);
    want(false);
    expect([state.on, changes.mock.calls.length]).toEqual([false, 2]);
    // The next wave asks again: the row still says off.
    apply(true);
    expect([state.on, changes.mock.calls.length]).toEqual([false, 2]);
    want(true);
    expect([state.on, changes.mock.calls.length]).toEqual([true, 3]);
    stop();
  });

  it("leaves the water's program as it is while off", () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    expect(boardGrooveProgramKey()).toBe('-groove');
    setBoardGrooveWanted(false);
    expect(boardGrooveProgramKey()).toBe('');
  });

  it('is handed over by the page with every other graphics setting', () => {
    const main = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    expect(main).toContain('\n    setBoardGrooveWanted(resolved.boardWater);\n    setBoardDropsWanted(resolved.boardWater);');
  });
});
