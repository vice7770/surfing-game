import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * What may blur the sea behind it, each with the reason: nobody rides there. Everything else can stand over the running game, a new label too.
 */
const MAY_BLUR: Record<string, string> = {
  '.tile': 'the main menu',
  '.strip-button': 'the buttons of the menus (in a notice, which also stands over a ride, without)',
  '.panel': 'the menus’ panels and the pause',
  '.lab-toolbar': 'the Wave Lab',
  '.lab-panel': 'the Wave Lab',
  '.lab-info': 'the Wave Lab',
  '.sound-check': 'the Wave Lab, dev tools',
};
const WHY = 'A backdrop-filter over the canvas makes Chrome mix the page itself: at every picture its graphics process stands still until the card has finished the game’s picture (about 13 ms on an M1), and the sea waits with it. Give the label a more solid ground instead.';

/** Every rule of the game's style sheets that sets a backdrop-filter, those inside an @media too: a selector and the value. */
const blurs = (readdirSync('src', { recursive: true }) as string[]).filter((file) => file.endsWith('.css')).flatMap((file) =>
  [...readFileSync(`src/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{([^{}]*)\}/g)].flatMap(([, selectors, body]) => {
    const value = body.match(/(?:^|[;\s])(?:-webkit-)?backdrop-filter\s*:\s*([^;]+)/)?.[1].trim();
    return value === undefined ? [] : selectors.split(',').map((selector) => ({ selector: selector.trim(), value }));
  }));

describe('the labels over the running game', () => {
  it('stand on a plain ground: only menus and panels blur what lies behind them', () => {
    const blurred = blurs.filter(({ value }) => value !== 'none').map(({ selector }) => selector);
    expect(blurred.filter((selector) => !(selector in MAY_BLUR)), WHY).toEqual([]);
    // The list holds nothing that is gone, and the reading above finds the rules.
    expect(blurred.sort()).toEqual(Object.keys(MAY_BLUR).sort());
  });

  it('a menu button in a notice has no blur either: the notice stays on the screen during a ride', () => {
    expect(blurs, WHY).toContainEqual({ selector: '.notice .strip-button', value: 'none' });
  });
});
