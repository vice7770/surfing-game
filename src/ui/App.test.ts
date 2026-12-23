import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '../game/Settings';
import { App } from './App';

/** The performance log's note, as an App with these settings writes it at this address. */
function note(search: string, slowBoard: boolean): string {
  vi.stubGlobal('location', { search });
  vi.stubGlobal('window', { location: { search }, innerWidth: 1600, innerHeight: 900, devicePixelRatio: 2 });
  vi.stubGlobal('document', { querySelector: () => null });
  const value = defaultSettings();
  value.gameplay.slowBoard = slowBoard;
  return (App.prototype as unknown as { perfNote(): string }).perfNote.call({ settings: { value } });
}

describe("the performance log's note", () => {
  afterEach(() => vi.unstubAllGlobals());

  it('says what the slow-board row is set to, only with its switch in the address', () => {
    expect(note('?rider=new&slowBoard=square', true)).toContain(' · slow board on');
    expect(note('?rider=new&slowBoard=square', false)).toContain(' · slow board off');
    expect(note('?rider=new', true)).not.toContain('slow board');
  });
});
