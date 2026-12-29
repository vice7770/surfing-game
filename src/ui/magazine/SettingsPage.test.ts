import { afterEach, expect, it, vi } from 'vitest';
import { songs } from '../../../public/music/songs.json';
import { SettingsStore } from '../../game/Settings';
import { credits } from '../credits';
import { MenuInput } from '../MenuInput';
import { createSettingsScreen } from '../SettingsScreen';
import { createSettingsPage } from './SettingsPage';

class Part extends EventTarget {
  constructor(readonly tag: string) { super(); }
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  children: (Part | string)[] = [];
  className = '';
  textContent = '';
  content = { firstElementChild: null };
  style = { setProperty() {} };
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  append(...items: Part[]) { this.children.push(...items); }
  replaceChildren(...items: Part[]) { this.children = items; }
  click() { this.dispatchEvent(new Event('click')); }
  all(): Part[] { return [this, ...this.children.flatMap(child => typeof child === 'string' ? [] : child.all())]; }
  contains(item: Part) { return this.all().includes(item); }
  text(): string { return this.textContent + this.children.map(child => typeof child === 'string' ? child : child.text()).join(''); }
}

afterEach(() => vi.unstubAllGlobals());

/** The drawing of the keys listens while it is open. */
function withFrames() {
  const window = new EventTarget(), frames = new Set<number>();
  let next = 0;
  vi.stubGlobal('window', window);
  vi.stubGlobal('requestAnimationFrame', () => { frames.add(next += 1); return next; });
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
