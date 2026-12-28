import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoggedRide } from '../../game/Logbook';
import { Logbook } from '../../game/Logbook';
import { DEFAULT_CONDITIONS } from '../../game/SurfConditions';
import { endingLine, logbookModel } from '../LogbookScreen';
import { createLogbookPage, rideSentence } from './LogbookPage';
import { all, first, Part, press } from './testPart';

const fall = (steer: number): LoggedRide['fall'] => ({ limit: 'posture', across: true, speed: 9, steer });
const ride = (more: Partial<LoggedRide> = {}): LoggedRide => ({
  spot: 'canyon', conditions: DEFAULT_CONDITIONS, seed: 1, at: 0, distance: 20, topSpeed: 8, seconds: 5, outcome: 'wipeout', reason: 'ride.reason.balance', fall: fall(-1), ...more,
} as LoggedRide);

/** The page of a book with these rides, the last one surfed on top, and what was pressed. */
const page = (...rides: LoggedRide[]) => {
  const book = new Logbook(), did: string[] = [];
  for (const one of rides) book.add(one);
  const root = createLogbookPage(book, logbookModel(book, 'metric', 1000), () => { did.push('back'); }, () => { did.push('surf'); });
  return { root, did, book, rows: all(root).filter(({ tag }) => tag === 'li') };
};
const has = (row: Part, className: string) => row.all().find((part) => part.className === className);

describe('the Logbook in plain words', () => {
  beforeEach(() => { vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) }); });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [1, 'Lost balance turning left.'], [.15, 'Lost balance turning left.'], [.149, 'Lost balance going straight.'], [0, 'Lost balance going straight.'],
    [-.149, 'Lost balance going straight.'], [-.15, 'Lost balance turning right.'], [-1, 'Lost balance turning right.'],
  ])('with %d of full stick: %s', (steer, said) => {
    expect(rideSentence(ride({ fall: fall(steer) }))).toBe(said);
  });

  it('says no turn where none was recorded, nor with any other end', () => {
    expect(rideSentence(ride({ fall: undefined }))).toBe('Lost balance.');
    expect(rideSentence(ride({ reason: 'ride.reason.footSlip' }))).toBe('Feet slipped.');
    expect(rideSentence(ride({ reason: 'ride.reason.kickedOut', outcome: 'complete', fall: undefined }))).toBe('Kicked out.');
  });

  it('opens the whole line under its ride with a press, and closes it with the next; each ride for itself', () => {
    const { rows, book } = page(ride(), ride({ fall: fall(1) })), [one, other] = rows.map((row) => row.children);
    expect(rows.map((row) => row.textContent.includes(rideSentence(book.recent[rows.indexOf(row)])))).toEqual([true, true]);
    const state = () => [one, other].map(([button, line]) => [button.attrs['aria-expanded'], line.hidden]);
    expect(state()).toEqual([['false', true], ['false', true]]);
    one[0].click();
    expect(state()).toEqual([['true', false], ['false', true]]);
    expect(one[1].textContent).toBe(endingLine(book.recent[0]));
    other[0].click();
    expect(state()).toEqual([['true', false], ['true', false]]);
    one[0].click();
    expect(state()).toEqual([['false', true], ['true', false]]);
    expect(one[0].textContent.endsWith('Details')).toBe(true);
  });

  it('has nothing to open where the whole line says no more, and the arrows still stop there', () => {
    const { rows: [row] } = page(ride({ outcome: 'complete', reason: 'ride.reason.kickedOut', fall: undefined }));
    expect(row.textContent).not.toContain('Details');
    expect(row.all().map(({ tag }) => tag)).not.toContain('button');
    expect(row.children).toHaveLength(1);
    expect([row.children[0].dataset, row.children[0].attrs.tabindex]).toEqual([{ nav: '' }, '0']);
  });

  it("marks each ride that holds one of its break's bests, once", () => {
    const { rows } = page(
      ride({ distance: 90 }), ride({ topSpeed: 11, seconds: 9 }), ride(), ride({ spot: 'pool', distance: 3, topSpeed: 2, seconds: 1 }));
    expect(rows.map((row) => row.all().filter(({ textContent, children }) => textContent === 'Personal best' && !children.length).length)).toEqual([1, 0, 1, 1]);
    expect(has(rows[0], 'bl-caption')?.textContent).toBe('Personal best');
  });

  it('invites to surf while it is empty, and has its table from the first ride on', () => {
    const { root, did } = page(), tags = (of: HTMLElement) => all(of).map(({ tag }) => tag);
    expect(first(root)).toEqual(['Surf']);
    expect(tags(root)).not.toContain('table');
    expect(tags(root)).not.toContain('h3');
    press(root, 'Surf');
    expect(did).toEqual(['surf']);
    const { root: filled } = page(ride());
    expect(first(filled)).toEqual(['Back']);
    expect(tags(filled)).toEqual(expect.arrayContaining(['table', 'h3']));
  });
});
