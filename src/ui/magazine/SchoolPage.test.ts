import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LESSONS, type LessonId } from '../../game/school/lessons';
import { lessonCardModel, schoolListModel } from '../schoolModel';
import { createHowToPage, createLessonPage, createPassPage, createSchoolPage } from './SchoolPage';

class Part extends EventTarget {
  constructor(readonly tag: string) { super(); }
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  children: Part[] = [];
  own = '';
  className = '';
  innerHTML = '';
  disabled = false;
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  append(...items: Part[]) { this.children.push(...items); }
  replaceChildren(...items: Part[]) { this.children = items; }
  contains() { return false; }
  get textContent(): string { return this.own + this.children.map((child) => (child as Part | null)?.textContent ?? '').join(''); }
  set textContent(text: string) { this.own = text; this.children = []; }
  all(): Part[] { return [this, ...this.children.filter(Boolean).flatMap((child) => child.all())]; }
}

const all = (root: HTMLElement) => (root as unknown as Part).all(), buttons = (root: HTMLElement) => all(root).filter(({ tag }) => tag === 'button');
const press = (root: HTMLElement, text: string) => buttons(root).find((button) => button.textContent.includes(text))!.dispatchEvent(new Event('click'));
const first = (root: HTMLElement) => all(root).filter(({ dataset }) => 'navDefault' in dataset).map(({ textContent }) => textContent);
const cards = LESSONS.map((lesson) => lessonCardModel(lesson, () => 'K'));

describe('the Surf School on paper', () => {
  beforeEach(() => { vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) }); });
  afterEach(() => vi.unstubAllGlobals());

  const did: string[] = [], tell = (what: string) => () => { did.push(what); };
  const list = (passed: LessonId[], error?: string) => createSchoolPage(schoolListModel({ passed: (id) => passed.includes(id), count: passed.length }, LESSONS), {
    lesson: (id) => { did.push(id); }, freePractice: (start) => { did.push(start); }, back: tell('back'),
  }, error);
  beforeEach(() => { did.length = 0; });

  it('begins on the first lesson that is not passed yet, or on the first of all', () => {
    expect(first(list(['lean', 'trim', 'hand']))[0]).toContain('Crouch and extend');
    expect(first(list(LESSONS.map(({ id }) => id)))[0]).toContain('Lean');
    expect(first(list(['lean']))).toHaveLength(1);
  });

  it('says "passed" on the rows that are, how many there are, and why a wave did not come', () => {
    const page = list(['lean', 'hand'], 'No wave');
    expect(buttons(page).filter(({ textContent }) => textContent.endsWith('passed')).map(({ textContent }) => textContent.slice(1, 5))).toEqual(['Lean', 'Hand']);
    expect((page as unknown as Part).textContent).toContain(`2 of ${LESSONS.length} passed`);
    expect(all(page).find(({ attrs }) => attrs.role === 'alert')?.textContent).toBe('No wave');
  });

  it('opens each lesson and both starts of Free Practice', () => {
    const page = list([]);
    buttons(page).forEach((button) => button.dispatchEvent(new Event('click')));
    expect(did).toEqual(['back', ...LESSONS.map(({ id }) => id), 'pocket', 'waiting']);
  });

  it("a lesson's card leads with Start; read in an attempt, with Resume", () => {
    const go = { go: tell('go'), list: tell('list') };
    expect(first(createLessonPage(cards[0], go))).toEqual(['Start']);
    const page = createLessonPage(cards[0], go, 'pause.resume');
    expect(first(page)).toEqual(['Resume']);
    press(page, 'Resume');
    press(page, 'Lessons');
    expect(did).toEqual(['go', 'list']);
    for (const words of ['Lesson 1', cards[0].title, cards[0].explain, 'K']) expect((page as unknown as Part).textContent).toContain(words);
  });

  it('How to… shows one explanation at a time', () => {
    const page = createHowToPage(cards, tell('close')), says = (text: string) => (page as unknown as Part).textContent.includes(text);
    expect([says(cards[0].explain), says(cards[3].explain)]).toEqual([true, false]);
    press(page, cards[3].title);
    expect([says(cards[0].explain), says(cards[3].explain)]).toEqual([false, true]);
    expect(first(page)).toEqual(['Close']);
  });

  it('"Lesson passed" leads to the next lesson; after the last one to the same again', () => {
    const page = createPassPage('Lean', { next: tell('next'), again: tell('again'), list: tell('list') });
    expect(first(page)).toEqual(['Next lesson']);
    for (const word of ['Next lesson', 'Again', 'Lessons']) press(page, word);
    expect(did).toEqual(['next', 'again', 'list']);
    expect(first(createPassPage('Duck-dive', { again: tell('again'), list: tell('list') }))).toEqual(['Again']);
  });
});
