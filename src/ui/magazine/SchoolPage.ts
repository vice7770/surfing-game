import type { LessonId } from '../../game/school/lessons';
import { el } from '../dom';
import { needsGame } from '../gameWay';
import { LESSON_DIAGRAMS } from '../lessonDiagrams';
import type { SchoolHandlers } from '../SchoolScreen';
import type { lessonCardModel, schoolListModel } from '../schoolModel';
import { t, type StringKey } from '../strings';
import { choices, redraw, sidePage, small, word } from './parts';

/** The Surf School in the look of the magazine, with the models and handlers of SchoolScreen.ts and LessonCard.ts: the list is a page over the menu, the rest are papers beside the game. */

type ListModel = ReturnType<typeof schoolListModel>;
type CardModel = ReturnType<typeof lessonCardModel>;

/** The lessons as a table, every row one button; the mark begins on the first one not passed yet. A lesson wave that would not load says so at the side. */
export function createSchoolPage({ rows, progress }: ListModel, handlers: SchoolHandlers, error?: string): HTMLElement {
  const next = rows.find((row) => !row.passed) ?? rows[0];
  const lesson = (row: ListModel['rows'][number]) => needsGame(el('button', {
    class: 'bl-lesson', attrs: { type: 'button' }, dataset: { nav: '', ...(row === next ? { navDefault: '' } : {}) }, on: { click: () => handlers.lesson(row.id) },
  }, el('span', { class: 'bl-figure', text: String(row.number) }), el('span', { class: 'bl-figure', text: row.title }), el('span', { text: row.blurb }), el('span', { class: 'bl-caption', text: row.passed ? t('school.done') : '' })));
  const start = (label: StringKey, which: 'pocket' | 'waiting') => needsGame(word(t(label), () => handlers.freePractice(which)));
  /** Free Practice is on the page twice, and seen once: under the introduction where there is room, else below the lessons (pages.css). */
  const practice = () => el('div', { class: 'bl-practice' },
    el('h3', { class: 'bl-heading', text: t('school.freePractice') }), el('p', { class: 'bl-caption', text: t('school.freePractice.blurb') }),
    el('div', { class: 'bl-starts' }, start('school.start.pocket', 'pocket'), start('school.start.waiting', 'waiting')));
  return sidePage(t('school.title'), small(t('surf.back'), handlers.back),
    el('div', { class: 'bl-body bl-school' }, el('div', { class: 'bl-lessons' }, ...rows.map(lesson)), practice()),
    el('p', { class: 'bl-caption', text: progress }), el('p', { class: 'bl-note', text: t('school.lead') }),
    ...(error ? [el('p', { class: 'bl-error', attrs: { role: 'alert' }, text: error })] : []), practice());
}

function drawing(id: LessonId): HTMLElement {
  const ink = el('div', { class: 'bl-drawing' });
  ink.innerHTML = LESSON_DIAGRAMS[id];
  return ink;
}

/** What every explanation has: the number, the title, the drawing in ink, the words and the player's keys. */
const explained = (model: CardModel): HTMLElement[] => [
  el('div', { class: 'bl-lesson-head' }, el('p', { class: 'bl-caption', text: t('school.lesson', { n: model.number }) }), el('h2', { class: 'bl-title', text: model.title })),
  drawing(model.diagram), el('p', { class: 'bl-explain', text: model.explain }),
  el('p', { class: 'bl-with' }, el('span', { class: 'bl-caption', text: t('school.keys') }), el('strong', { text: model.keys })),
];

const card = (label: string, body: HTMLElement, ...foot: HTMLElement[]) => el('section', { class: 'bl bl-sheet bl-card', attrs: { 'aria-label': label } }, body, el('div', { class: 'bl-foot' }, ...foot));

/** A lesson's explanation, beside the sea held still at the lesson's moment. `go`: Start, or Resume where it is read in the middle of an attempt. */
export function createLessonPage(model: CardModel, handlers: { go(): void; list(): void }, go: StringKey = 'school.go'): HTMLElement {
  return card(model.title, el('div', { class: 'bl-body' }, ...explained(model)), small(t('school.list'), handlers.list), word(t(go), handlers.go, { first: true }));
}

/** Free Practice's How to…: every lesson's explanation, one at a time. */
export function createHowToPage(models: readonly CardModel[], close: () => void): HTMLElement {
  const body = el('div', { class: 'bl-body' });
  const show = (model: CardModel) => redraw(body, choices('how', t('school.howTo'), models.map((one) => ({ value: one.diagram, label: one.title, selected: one === model })), (id) => show(models.find((one) => one.diagram === id)!)), ...explained(model));
  show(models[0]);
  return card(t('school.howTo'), body, word(t('school.close'), close, { first: true }));
}

/** Lesson passed: a low band of paper, and the wave waits above it. Under "Next lesson" stands which one that is, as the passed one stands under its words. */
export function createPassPage(title: string, handlers: { next?: { title: string; go(): void }; again(): void; list(): void }): HTMLElement {
  const { next } = handlers;
  return el('aside', { class: 'bl bl-sheet bl-band', attrs: { role: 'status' } },
    el('div', {}, el('h2', { class: 'bl-title', text: t('school.lessonPassed') }), el('p', { class: 'bl-caption', text: title })),
    ...(next ? [el('div', {}, word(t('school.next'), next.go, { first: true, attrs: { 'aria-label': `${t('school.next')}, ${next.title}` } }), el('p', { class: 'bl-caption', text: next.title }))] : []),
    word(t('school.again'), handlers.again, { first: !next }), small(t('school.list'), handlers.list));
}
