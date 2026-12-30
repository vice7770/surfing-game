import { describe, expect, it, vi } from 'vitest';
import { MenuInput } from './MenuInput';

const escape = () => Object.assign(new Event('keydown', { cancelable: true }), { code: 'Escape' });

describe('MenuInput', () => {
  it('goes back on Esc', () => {
    const target = new EventTarget();
    const onBack = vi.fn();
    new MenuInput({ root: () => null, onBack, target, pads: () => [] });
    target.dispatchEvent(escape());
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('ignores the Esc the ride controls already took to pause, so the pause menu stays open', () => {
    const target = new EventTarget();
    target.addEventListener('keydown', (event) => event.preventDefault());
    const onBack = vi.fn();
    new MenuInput({ root: () => null, onBack, target, pads: () => [] });
    target.dispatchEvent(escape());
    expect(onBack).not.toHaveBeenCalled();
  });

  it('a pad button that woke a resting page does nothing else, however long it is held; the next press does', () => {
    vi.stubGlobal('document', { activeElement: null });
    const held = new Set<number>(), onBack = vi.fn(), wakes = vi.fn(() => true), querySelectorAll = vi.fn(() => []);
    const input = new MenuInput({
      root: () => ({ querySelector: () => null, querySelectorAll }) as unknown as HTMLElement, onBack, wakes, target: new EventTarget(),
      pads: () => [{ axes: [0, 0], buttons: Array.from({ length: 16 }, (_, n) => held.has(n)) } as never],
    });
    held.add(1).add(13);
    for (let now = 0; now < 5000; now += 100) input.poll(now);
    expect([wakes.mock.calls.length, onBack.mock.calls.length, querySelectorAll.mock.calls.length]).toEqual([1, 0, 0]);
    held.clear();
    input.poll(5000);
    wakes.mockReturnValue(false);
    held.add(1).add(13);
    input.poll(5100);
    expect([onBack.mock.calls.length, querySelectorAll.mock.calls.length > 0]).toEqual([1, true]);
    vi.unstubAllGlobals();
  });

  it('hears Start on a pad once a press, for a page that stands over a ride', () => {
    const held = new Set([9]), onStart = vi.fn(), onBack = vi.fn();
    const input = new MenuInput({ root: () => null, onBack, onStart, target: new EventTarget(), pads: () => [{ axes: [0, 0], buttons: Array.from({ length: 16 }, (_, n) => held.has(n)) } as never] });
    // Held since the ride: no press.
    input.active = false;
    input.poll(0);
    input.active = true;
    input.poll(100);
    expect(onStart).not.toHaveBeenCalled();
    held.clear();
    input.poll(200);
    held.add(9);
    input.poll(300);
    input.poll(400);
    expect([onStart.mock.calls.length, onBack.mock.calls.length]).toEqual([1, 0]);
  });
});
