import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { songs } from '../../../public/music/songs.json';
import type { PadState } from '../../game/Bindings';
import { SettingsStore } from '../../game/Settings';
import { credits } from '../credits';
import { MenuInput } from '../MenuInput';
import { createSettingsScreen } from '../SettingsScreen';
import { fetchExtras } from './extras';
import { createSettingsPage } from './SettingsPage';

class Part extends EventTarget {
  constructor(readonly tag: string) { super(); }
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  children: (Part | string)[] = [];
  className = '';
  textContent = '';
  isConnected = true;
  classList = {
    add: (name: string) => { this.className += ' ' + name; },
    remove: (name: string) => { this.className = this.className.replace(' ' + name, ''); },
    toggle: (name: string, on: boolean) => { this.classList.remove(name); if (on) this.classList.add(name); },
  };
  getAttribute(name: string) { return this.attrs[name]; }
  focus() { Object.assign(document, { activeElement: this }); }
  querySelector(selector: string) { return this.all().find(item => selector === `[data-focus-key="${item.dataset.focusKey}"]`); }
  querySelectorAll(selector: string) { return this.all().filter(item => selector === '[data-input]' ? 'input' in item.dataset : 'stick' in item.dataset); }
  set innerHTML(svg: string) {
    if (svg.includes('data-stick="left"')) this.dataset.stick = 'left';
  }
  content = { firstElementChild: this };
  style = { setProperty() {} };
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  append(...items: Part[]) { this.children.push(...items); }
  replaceChildren(...items: Part[]) {
    if (this.contains(document.activeElement as unknown as Part)) Object.assign(document, { activeElement: null });
    this.children = items;
  }
  click() { this.dispatchEvent(new Event('click')); }
  all(): Part[] { return [this, ...this.children.flatMap(child => typeof child === 'string' ? [] : child.all())]; }
  contains(item: Part) { return this.all().includes(item); }
  text(): string { return this.textContent + this.children.map(child => typeof child === 'string' ? child : child.text()).join(''); }
}

beforeEach(fetchExtras);
afterEach(() => vi.unstubAllGlobals());

/** The drawing of the keys listens while it is open. */
function withFrames() {
  const window = new EventTarget(), frames = new Map<number, FrameRequestCallback>();
  let next = 0;
  vi.stubGlobal('window', window);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(next += 1, callback); return next; });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => { frames.delete(frame); });
  return frames;
}

it('adds Credits only to the magazine, with links for every song, then returns to working settings', () => {
  const doc = { createElement: (tag: string) => new Part(tag), activeElement: null as Part | null };
  vi.stubGlobal('document', doc);
  const store = new SettingsStore(), changed = vi.fn();
  store.subscribe(changed);
  const options = { store, context: () => ({ devTools: false, detecting: false }), onBack: vi.fn(), onCapture: vi.fn(), onRedetect: vi.fn() };
  const old = createSettingsScreen(options), page = createSettingsPage(options);
  const root = page.root as unknown as Part;
  const tabs = (part: Part) => part.all().filter(item => item.attrs.role === 'tab');
  const before = tabs(old.root as unknown as Part).map(tab => tab.text());
  expect(before).not.toContain('Credits');
  expect(tabs(root).map(tab => tab.text())).toEqual([...before, 'Credits']);
  tabs(root).at(-1)!.click();
  expect(root.all().filter(item => item.tag === 'h3').map(item => item.text())).toEqual(['Music', 'Type', 'Skies', 'Surfers', 'Beach', 'Sounds', 'Code']);
  expect(root.text()).toMatch(/Everything else was made for Breakline\.$/);
  expect(root.text()).not.toContain('Reset');
  expect(changed).not.toHaveBeenCalled();
  const rows = root.all().filter(item => item.className.split(' ').includes('bl-row'));
  for (const song of songs) {
    const row = rows.find(item => item.text().includes(song.title))!;
    expect(row.text()).toContain(song.maker);
    expect(row.all().filter(item => item.tag === 'a')).toMatchObject([
      { textContent: song.licence, attrs: { href: 'https://creativecommons.org/licenses/by/4.0/' } },
      { textContent: 'Source', attrs: { href: song.page } },
    ]);
  }
  const entries = credits.flatMap(group => group.entries);
  expect(rows).toHaveLength(entries.length);
  rows.forEach((row, i) => {
    const { title, maker, licenceUrl, page } = entries[i];
    expect(row.text()).toContain(maker);
    const links = row.all().filter(item => item.tag === 'a');
    expect(links.map(link => link.attrs.href)).toEqual([licenceUrl, page]);
    for (const link of links) {
      expect(link).toMatchObject({ attrs: { target: '_blank', rel: 'noopener' }, dataset: { nav: '' } });
      expect(link.attrs['aria-label']).toContain(link.text());
      expect(link.attrs['aria-label']).toMatch(/new window/i);
      expect(link.attrs['aria-label']).toContain(title);
    }
  });
  doc.activeElement = root.all().find(item => item.tag === 'a')!;
  const click = vi.fn();
  doc.activeElement.addEventListener('click', click);
  new MenuInput({ root: () => page.root, target: new EventTarget(), onBack: vi.fn(), pads: () => [{ buttons: [true], axes: [] }] }).poll();
  expect(click).toHaveBeenCalledOnce();
  doc.activeElement = null;
  tabs(root).find(item => item.text() === 'Gameplay')!.click();
  expect(root.all().some(item => item.tag === 'a')).toBe(false);
  const initial = store.value.gameplay.scoreRides;
  root.all().find(item => item.dataset.focusKey === 'scoreRides')!.click();
  expect(store.value.gameplay.scoreRides).toBe(!initial);
  root.all().find(item => item.tag === 'button' && item.text() === 'Reset')!.click();
  expect(store.value.gameplay.scoreRides).toBe(initial);
  old.dispose();
  page.dispose();
});

it('has the same tabs and rows on the paper beside a pause', () => {
  vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag), activeElement: null });
  withFrames();
  const onBack = vi.fn(), options = { store: new SettingsStore(), context: () => ({ devTools: false, detecting: false }), onBack, onCapture: vi.fn(), onRedetect: vi.fn() };
  const [page, paper] = [false, true].map(beside => createSettingsPage(options, beside).root as unknown as Part);
  const pressed = (part: Part) => part.all().filter(item => item.tag === 'button');
  const back = (part: Part) => pressed(part).filter(item => item.text() === 'Back');
  const names = (part: Part) => part.all().filter(item => item.attrs.role === 'tab').map(item => item.text());
  expect(paper.className).toBe('bl bl-sheet bl-set');
  expect(names(paper)).toEqual(names(page));
  names(page).forEach((_, tab) => {
    for (const part of [page, paper]) part.all().filter(item => item.attrs.role === 'tab')[tab].click();
    expect(pressed(paper).map(item => item.text()).sort()).toEqual(pressed(page).map(item => item.text()).sort());
  });
  back(paper)[0].click();
  expect(onBack).toHaveBeenCalledOnce();
});

it('lists the keys first, in two sides, and looks at the pad only while they show', () => {
  vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag), activeElement: null });
  const frames = withFrames(), options = { store: new SettingsStore(), context: () => ({ devTools: false, detecting: false }), onBack: vi.fn(), onCapture: vi.fn(), onRedetect: vi.fn() };
  const page = createSettingsPage(options), root = page.root as unknown as Part;
  const open = (name: string) => root.all().find(item => item.attrs.role === 'tab' && item.text() === name)!.click();
  expect(frames.size).toBe(0);
  open('Controls');
  expect(frames.size).toBe(1);
  expect(root.all().filter(item => /^h[34]$/.test(item.tag)).map(item => item.text())).toEqual(['Buttons', 'Keyboard', 'Pad', 'Steam Controller', 'Sticks']);
  const keys = root.all().filter(item => item.className.split(' ').includes('bl-key'));
  expect(keys.slice(0, 4).map(item => [item.attrs['aria-label'], (item.children[0] as Part).dataset.shape])).toEqual([
    ['Paddle, Keyboard: Space', 'key'], ['Paddle, Keyboard: ↑', 'key'], ['Paddle, Gamepad: RT', 'trigger'], ['Paddle, Gamepad: —', 'none'],
  ]);
  // Drawn anew by a change, it does not begin a second time.
  options.store.resetTab('controls');
  expect(frames.size).toBe(1);
  open('Audio');
  expect(frames.size).toBe(0);
  open('Controls');
  page.dispose();
  expect(frames.size).toBe(0);
});

function controls() {
  const doc = { createElement: (tag: string) => new Part(tag), activeElement: null as Part | null };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('CSS', { escape: (text: string) => text });
  const frames = withFrames(), store = new SettingsStore(), pads: PadState[] = [], read = vi.fn(() => pads);
  let time = 0;
  const tick = () => {
    time += 16;
    for (const [id, callback] of [...frames]) if (frames.delete(id)) callback(time);
  };
  let resize = (_width: number) => {};
  vi.stubGlobal('ResizeObserver', class {
    constructor(private callback: ResizeObserverCallback) {}
    observe() { resize = width => this.callback([{ contentRect: { width, height: width ? 400 : 0 } }] as ResizeObserverEntry[], this); resize(800); }
    disconnect() { resize = () => {}; }
    unobserve() {}
  });
  const page = createSettingsPage({ store, pads: read, context: () => ({ devTools: false, detecting: false }), onBack: vi.fn(), onCapture: vi.fn(), onRedetect: vi.fn() });
  const root = page.root as unknown as Part;
  const key = (name: string) => root.all().find(item => item.dataset.focusKey === name)!;
  const stick = () => root.all().find(item => item.dataset.stick === 'left')!;
  key('tab:controls').click();
  return { doc, key, root, stick, store, pads, read, tick, frames, resize: (width: number) => resize(width) };
}

it('takes the press on the new pad before changing the picture, with that pad’s available buttons', () => {
  const { key, pads, tick, read, store } = controls();
  const buttons = [false, false, false, false, true];
  pads.push({ id: 'one', kind: 'standard', buttons, axes: [] });
  key('bind:gamepad:retry:1').click();
  pads[0] = { ...pads[0], buttons: [] };
  pads.push({ id: 'two', kind: 'dualsense', buttons, axes: [] });
  read.mockClear();
  tick();
  expect(store.value.controls.bindings.gamepad).toMatchObject({ retry: [3, 4], hand: [17] });
  expect(read).toHaveBeenCalledOnce();
  tick();
  expect(key('bind:gamepad:retry:1').attrs['aria-label']).toContain('L1');
});

it('shows only the driving pad, then the remaining pad and finally the standard layout', () => {
  const { root, key, pads, tick, stick } = controls();
  const legend = () => key('bind:gamepad:popUp:0').attrs['aria-label'];
  pads.push({ id: 'one', kind: 'steam', buttons: [], axes: [.2] }, { id: 'two', kind: 'dualsense', buttons: [true], axes: [-1] });
  tick();
  pads[0] = { ...pads[0], buttons: [false, false, false, true] };
  tick();
  expect(legend()).toContain('✕');
  expect(stick().attrs.transform).toBe('translate(-6.0 0.0)');
  const held = () => root.all().filter(item => item.className.includes('is-held')).map(item => item.dataset.input);
  expect(held()).toContain('0');
  expect(held()).not.toContain('3');
  pads.pop();
  pads[0] = { ...pads[0], buttons: [] };
  tick();
  expect(key('bind:gamepad:mute:0').attrs['aria-label']).toContain('View');
  pads.pop();
  tick();
  expect(key('bind:gamepad:mute:0').attrs['aria-label']).toContain('Back');
});

it.each(['moment:lying', 'moment:standing', 'change', 'bind:keyboard:retry:0'])('keeps focus on %s when the pad changes', name => {
  const { doc, key, pads, tick } = controls();
  key(name).focus();
  pads.push({ kind: 'dualsense', buttons: [true], axes: [] });
  tick();
  expect(doc.activeElement === key(name)).toBe(true);
});

it('names both Shifts, the pending choice and the fixed Pause controls aloud', () => {
  const { key, root } = controls();
  const left = key('bind:keyboard:crouch:0'), right = key('bind:keyboard:crouch:1');
  expect(left.attrs['aria-label']).toContain('Left Shift');
  expect(right.attrs['aria-label']).toContain('Right Shift');
  left.click();
  expect(left.attrs['aria-label']).toContain('Press a key');
  window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'Escape' }));
  expect(left.attrs['aria-label']).toContain('Left Shift');
  const told = root.all().find(item => item.className === 'bl-drawn')!.attrs['aria-label'];
  for (const word of ['Pause', 'Esc', 'Start']) expect(told).toContain(word);
});

it('reads once a frame and ignores drift without writing to a still stick', () => {
  const { pads, read, tick, stick } = controls();
  pads.push({ buttons: [], axes: [0] });
  tick();
  expect(read).toHaveBeenCalledOnce();
  const write = vi.spyOn(stick(), 'setAttribute');
  pads[0] = { buttons: [], axes: [-.03] };
  tick();
  expect(write).not.toHaveBeenCalled();
  pads[0] = { buttons: [], axes: [.8] };
  tick();
  tick();
  expect(write).toHaveBeenCalledExactlyOnceWith('transform', 'translate(4.8 0.0)');
});

it('stops when the drawing is hidden and starts again only on Controls', () => {
  const { frames, resize, key, read, tick } = controls();
  resize(0);
  tick();
  expect(frames.size).toBe(0);
  expect(read).not.toHaveBeenCalled();
  resize(800);
  expect(frames.size).toBe(1);
  key('tab:audio').click();
  resize(800);
  expect(frames.size).toBe(0);
});

/** A page that is opened before its drawing and the credits have come, or that never gets them. */
async function early(comes: boolean) {
  vi.resetModules();
  if (!comes) vi.doMock('./settingsExtras', () => { throw new Error('gone'); });
  const own = { extras: await import('./extras'), page: await import('./SettingsPage') };
  let tops = 100;
  Object.assign(Part.prototype, {
    getBoundingClientRect() { return { top: tops }; },
    prepend(this: Part, item: Part) { this.children.unshift(item); tops += 400; },
  });
  const doc = { createElement: (tag: string) => new Part(tag), activeElement: null as Part | null };
  vi.stubGlobal('document', doc);
  withFrames();
  const page = own.page.createSettingsPage({ store: new SettingsStore(), pads: () => [], context: () => ({ devTools: false, detecting: false }), onBack: vi.fn(), onCapture: vi.fn(), onRedetect: vi.fn() }), root = page.root as unknown as Part;
  const body = Object.assign(root.all().find(item => item.className === 'bl-body')!, { scrollTop: 0 }), key = (name: string) => root.all().find(item => item.dataset.focusKey === name)!;
  return { page, root, body, key, doc, come: async () => { await own.extras.fetchExtras(); await Promise.resolve(); }, drawn: () => root.all().some(item => item.className === 'bl-picture') };
}

it('shows the list of keys at once, and the drawing comes above it without moving the marked row', async () => {
  const { body, key, doc, come, drawn, root, page } = await early(true);
  key('tab:controls').click();
  const marked = key('bind:keyboard:retry:0');
  marked.focus();
  expect(drawn()).toBe(false);
  await come();
  expect([drawn(), doc.activeElement === marked, root.contains(marked), body.scrollTop]).toEqual([true, true, true, 400]);
  page.dispose();
});

it('leaves the list alone where the drawing can’t be fetched, and leads to the music’s own file for the credits', async () => {
  const { key, come, drawn, root } = await early(false);
  key('tab:controls').click();
  await come();
  expect([drawn(), !!key('bind:keyboard:retry:0')]).toEqual([false, true]);
  key('tab:credits').click();
  expect(root.all().find(item => item.tag === 'a')).toMatchObject({ textContent: 'music/CREDITS.txt', attrs: { href: 'music/CREDITS.txt' } });
  vi.doUnmock('./settingsExtras');
});
