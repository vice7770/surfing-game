import { afterEach, expect, it, vi } from 'vitest';
import { songLine } from './songLine';

afterEach(() => vi.unstubAllGlobals());

it('shows the song, wires Next for menu navigation and stops listening on disposal', () => {
  class Part extends EventTarget {
    constructor(readonly tag: string) { super(); }
    dataset = {};
    children: (Part | string)[] = [];
    setAttribute() {}
    append(...items: Part[]) { this.children.push(...items); }
    replaceChildren(...items: Part[]) { this.children = items; }
  }
  vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) });
  const dispose = vi.fn();
  let update!: () => void;
  const player = {
    nowPlaying: undefined as { title: string; maker: string } | undefined, next: vi.fn(),
    subscribe(listener: () => void) { update = listener; return dispose; },
  };
  const begins = vi.fn(), line = songLine(player, begins);
  expect(line.root.hidden).toBe(true);
  player.nowPlaying = { title: '<title>', maker: 'M' };
  update();
  // Told once of every new song, however often the player says so.
  update();
  expect(begins.mock.calls).toEqual([[{ title: '<title>', maker: 'M' }]]);
  expect(line.root).toMatchObject({ hidden: false, className: 'bl-song', children: [
    { tag: 'i', className: 'bl-disc' },
    { tag: 'span', children: ['<title>, ', { tag: 'em', textContent: 'M' }] },
    { tag: 'button', textContent: 'Next song', className: 'bl-small', dataset: { nav: '' } },
  ] });
  line.root.children[2].dispatchEvent(new Event('click'));
  expect(player.next).toHaveBeenCalledOnce();
  player.nowPlaying = undefined;
  update();
  expect(line.root.hidden).toBe(true);
  expect(begins.mock.calls.at(-1)).toEqual([undefined]);
  line.dispose();
  expect(dispose).toHaveBeenCalledOnce();
});
