import { afterEach, expect, it, vi } from 'vitest';
import { songLine } from './songLine';

afterEach(() => vi.unstubAllGlobals());

it('keeps the song and all three menu buttons when stopped and unsubscribes on disposal', () => {
  class Part extends EventTarget {
    constructor(readonly tag: string) { super(); }
    dataset = {};
    children: (Part | string)[] = [];
    attrs: Record<string, string> = {};
    content = { firstElementChild: this };
    setAttribute(key: string, value: string) { this.attrs[key] = value; }
    append(...items: Part[]) { this.children.push(...items); }
    replaceChildren(...items: Part[]) { this.children = items; }
  }
  vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) });
  const dispose = vi.fn();
  let update!: () => void;
  const player = {
    nowPlaying: undefined as { title: string; maker: string; licence: string } | undefined, next: vi.fn(), previous: vi.fn(), stopped: false, stop: vi.fn(), play: vi.fn(),
    subscribe(listener: () => void) { update = listener; return dispose; },
  };
  const begins = vi.fn(), line = songLine(player, begins);
  expect(line.root.hidden).toBe(true);
  player.nowPlaying = { title: '<title>', maker: 'M', licence: 'CC BY 4.0' };
  update();
  // Told once of every new song, however often the player says so.
  update();
  expect(begins.mock.calls).toEqual([[{ title: '<title>', maker: 'M', licence: 'CC BY 4.0' }]]);
  expect(line.root).toMatchObject({ hidden: false, className: 'bl-song', children: [
    { tag: 'i', className: 'bl-disc' },
    { tag: 'span', children: ['<title>, ', { tag: 'em', textContent: 'M' }] },
    { tag: 'button', attrs: { 'aria-label': 'Previous song' }, dataset: { nav: '' } },
    { tag: 'button', attrs: { 'aria-label': 'Stop music' }, dataset: { nav: '' } },
    { tag: 'button', attrs: { 'aria-label': 'Next song' }, dataset: { nav: '' } },
  ] });
  const [, , previous, toggle, next] = line.root.children;
  previous.dispatchEvent(new Event('click'));
  expect(player.previous).toHaveBeenCalledOnce();
  toggle.dispatchEvent(new Event('click'));
  expect(player.stop).toHaveBeenCalledOnce();
  player.stopped = true;
  update();
  expect(line.root.hidden).toBe(false);
  expect(line.root.children[3]).toBe(toggle);
  expect(toggle).toMatchObject({ attrs: { 'aria-label': 'Play music' } });
  toggle.dispatchEvent(new Event('click'));
  expect(player.play).toHaveBeenCalledOnce();
  expect(begins).toHaveBeenCalledOnce();
  next.dispatchEvent(new Event('click'));
  expect(player.next).toHaveBeenCalledOnce();
  player.nowPlaying = undefined;
  update();
  expect(line.root.hidden).toBe(true);
  expect(begins.mock.calls.at(-1)).toEqual([undefined]);
  line.dispose();
  expect(dispose).toHaveBeenCalledOnce();
});
