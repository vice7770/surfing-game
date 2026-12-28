import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLessonPauseMenu, createPauseMenu, createScenePauseMenu } from '../PauseMenu';
import { createLessonPausePage, createPausePage, createScenePausePage } from './PausePage';
import { buttons, first, Part } from './testPart';

/** Every word of a pause, what each does, and what it says after. */
const words = (root: HTMLElement, did: string[]) => buttons(root).map((button) => {
  const said = button.textContent;
  did.length = 0;
  button.dispatchEvent(new Event('click'));
  return [said, did.join(), button.textContent];
}).sort(([a], [b]) => a.localeCompare(b));

describe('the pause on paper', () => {
  beforeEach(() => { vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) }); });
  afterEach(() => vi.unstubAllGlobals());

  const did: string[] = [], tell = (what: string) => () => { did.push(what); };
  const both = { resume: tell('resume'), settings: tell('settings'), quit: tell('quit'), sound: { muted: true, toggle: tell('sound') }, camera: () => { did.push('camera'); return 'Side'; } };
  const ride = { ...both, replay: tell('replay'), newWave: tell('new wave') };
  const lesson = { ...both, restart: tell('restart'), explain: tell('explain'), slowMotion: () => { did.push('slow'); return true; }, slowMotionOn: false, lessons: tell('lessons') };

  it('has the words of the old one in each kind, and each does the same', () => {
    expect(words(createPausePage(ride, 'Front'), did)).toEqual(words(createPauseMenu(ride, 'Front'), did));
    expect(words(createScenePausePage(both), did)).toEqual(words(createScenePauseMenu(both), did));
    for (const kind of [lesson, { ...lesson, howTo: tell('how to') }]) expect(words(createLessonPausePage(kind, 'Behind'), did)).toEqual(words(createLessonPauseMenu(kind, 'Behind'), did));
  });

  it('begins on Resume, and says the height of the surf only where there is one', () => {
    const page = createPausePage(ride, 'Front', '1.9 m');
    expect(first(page)).toEqual(['Resume']);
    expect((page as unknown as Part).textContent).toContain('Surf: 1.9 m');
    expect((createPausePage(ride, 'Front') as unknown as Part).textContent).not.toContain('Surf');
  });
});
