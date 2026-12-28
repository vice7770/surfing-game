import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { devFlag, devParam, gameSearch } from './devTools';

describe('devTools', () => {
  it('reads URL flags only while the dev tools are on', () => {
    expect(devFlag('demo', '?demo=carve', true)).toBe(true);
    expect(devFlag('demo', '?demo=carve', false)).toBe(false);
    expect(devParam('demo', '?demo=carve', true)).toBe('carve');
    expect(devParam('demo', '?demo=carve', false)).toBeNull();
  });

  it('fills in the switches the page brings only where the address names none', () => {
    const own = 'rider=new&foamEngine=on';
    expect(gameSearch('', own)).toBe('?rider=new&foamEngine=on');
    expect(gameSearch('?', own)).toBe('?rider=new&foamEngine=on');
    expect(gameSearch('?room=ABCDEF&sound', own)).toBe('?rider=new&foamEngine=on&room=ABCDEF&sound=');
    expect(devParam('foamEngine', gameSearch('?graphics=high', own), true)).toBe('on');
    // The look of the menus is no part of the game: the address may name the other, and keeps the rest.
    expect(gameSearch('?menuLook=today', `${own}&menuLook=magazine`)).toBe('?rider=new&foamEngine=on&menuLook=today');
    // Any other word, and the address is played as written.
    expect(gameSearch('?plain', own)).toBe('?plain');
    expect(gameSearch('?rider=old&graphics=high', own)).toBe('?rider=old&graphics=high');
    // Without a page (a worker, a script, these tests) an empty address stays empty.
    expect(gameSearch('')).toBe('');
  });

  it('finds every switch in the page once, each with its value', () => {
    const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const content = /<meta\s+name="breakline-switches"\s+content="([^"]*)"/.exec(page)?.[1] ?? '';
    const pairs = content.trim().split(/\s+/);
    expect(pairs.length).toBeGreaterThan(0);
    for (const pair of pairs) expect(pair).toMatch(/^[a-z][A-Za-z]*=[a-z0-9-]+$/);
    const names = pairs.map((pair) => pair.split('=')[0]);
    expect(new Set(names).size).toBe(names.length);
  });
});
