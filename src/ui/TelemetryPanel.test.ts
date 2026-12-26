import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TelemetryPanel, telemetryRows } from './TelemetryPanel';

/** As much of an element as the panel uses, counting what is written to the page. */
let writes = 0;
class Fake {
  className = '';
  dataset = {};
  hidden = false;
  disabled = false;
  children: Fake[] = [];
  attributes = new Map<string, string>();
  private words = '';
  private clicked?: () => void;
  constructor(readonly tag: string) {}
  get textContent(): string { return [this.words, ...this.children.map((child) => (child.hidden ? '' : child.textContent))].filter(Boolean).join('|'); }
  set textContent(text: string) { writes += 1; this.words = text; }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  removeAttribute(name: string) { this.attributes.delete(name); }
  append(...children: Fake[]) { this.children.push(...children); }
  replaceChildren(...children: Fake[]) { this.children = children; }
  addEventListener(_: string, handler: () => void) { this.clicked = handler; }
  click() { if (!this.disabled) this.clicked?.(); }
}

describe("the full list's rows", () => {
  it('end with the two parts of the frame rate, a dash until they are measured', () => {
    const spot = { label: 'SPOT', value: 'Canyon' };
    expect(telemetryRows([spot], { pictures: 29.6, seaSpeed: 0.79 })).toEqual([spot, { label: 'PICTURES', value: '30 a second' }, { label: 'SEA SPEED', value: '79 %' }]);
    expect(telemetryRows([], {})).toEqual([{ label: 'PICTURES', value: '—' }, { label: 'SEA SPEED', value: '—' }]);
  });

  it("say that the sea falls behind where the guard's number goes below zero, and leave its other numbers", () => {
    const guard = (value: string) => telemetryRows([{ label: 'SEA GUARD', value }], {})[0].value;
    expect(guard('60 fps · scale 0.50 · sea -0.14× · held')).toBe('60 fps · scale 0.50 · sea falling behind · held');
    expect(guard('60 fps · scale 0.50 · sea 0.79×')).toBe('60 fps · scale 0.50 · sea 0.79×');
  });
});

describe('TelemetryPanel', () => {
  beforeEach(() => { writes = 0; vi.stubGlobal('document', { createElement: (tag: string) => new Fake(tag) }); });
  afterEach(() => vi.unstubAllGlobals());

  const make = () => {
    const asked = vi.fn(() => [{ label: 'SPOT', value: 'Canyon' }]), toggled = vi.fn(), panel = new TelemetryPanel(asked, toggled);
    const root = panel.on({ full: true }) as unknown as Fake, [head, list] = root.children;
    return { asked, toggled, panel, root, head, list };
  };

  it('starts small, with the pictures and the speed alone, and never asks for the full list', () => {
    const { asked, panel, root, head } = make();
    for (let i = 0; i < 20; i += 1) panel.update(29.6 + i / 100, '32 km/h');
    expect(root.textContent).toBe('FPS|30|Speed|32 km/h');
    expect(head.tag).toBe('button');
    expect(head.attributes.get('aria-expanded')).toBe('false');
    expect(asked).not.toHaveBeenCalled();
  });

  it('opens under the same two lines at once, stays current, and closes again', () => {
    const { asked, toggled, panel, root, head, list } = make();
    panel.update(30, '32 km/h');
    head.click();
    expect(head.attributes.get('aria-expanded')).toBe('true');
    expect(root.textContent).toBe('FPS|30|Speed|32 km/h|SPOT|Canyon');
    panel.update(30, '32 km/h');
    expect(asked).toHaveBeenCalledTimes(2);
    head.click();
    expect(root.textContent).toBe('FPS|30|Speed|32 km/h');
    expect(list.children).toEqual([]);
    panel.update(30, '32 km/h');
    expect(asked).toHaveBeenCalledTimes(2);
    expect(toggled).toHaveBeenCalledTimes(2);
  });

  it('cannot be opened without the full list, also where it was open before', () => {
    const { asked, panel, root, head } = make();
    head.click();
    asked.mockClear();
    panel.on({ full: false });
    head.click();
    panel.update(30, '32 km/h');
    expect(head.disabled).toBe(true);
    expect(head.attributes.has('aria-expanded')).toBe(false);
    expect(root.textContent).toBe('FPS|30|Speed|32 km/h');
    expect(asked).not.toHaveBeenCalled();
  });

  it('shows the pictures alone where nobody rides, and a dash until they are counted', () => {
    const { panel, root } = make();
    panel.update(undefined, undefined);
    expect(root.textContent).toBe('FPS|—');
    panel.update(30, undefined);
    expect(root.textContent).toBe('FPS|30');
  });

  it('writes to the page only when a text changes', () => {
    const { panel } = make();
    panel.update(30, '32 km/h');
    writes = 0;
    panel.update(30.2, '32 km/h');
    expect(writes).toBe(0);
    panel.update(30.2, '33 km/h');
    expect(writes).toBe(1);
  });
});
