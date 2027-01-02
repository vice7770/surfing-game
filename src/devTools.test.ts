import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PIECES, devFlag, devParam, gameSearch } from './devTools';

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

  it('leaves single pieces of the test version out by a word, and the rest of the list stays', () => {
    const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const own = (/<meta\s+name="breakline-switches"\s+content="([^"]*)"/.exec(page)?.[1] ?? '').trim().split(/\s+/), all = own.join('&');
    const read = (search: string) => new URLSearchParams(gameSearch(search, all));
    expect(read('').get('poolRun')).toBe('off');
    expect(read('?without=oldpool').get('poolRun')).toBe('on');
    expect(read('?without=oldpool').get('poolSky')).toBe('all');
    expect(read('?without=oldpool').get('foamEngine')).toBe('on');
    for (const [piece, switches] of Object.entries(PIECES)) {
      const without = read(`?without=${piece}`);
      for (const pair of own) {
        const [name, value] = pair.split('=');
        expect(without.get(name), `${name} without ${piece}`).toBe(name in switches ? switches[name] ?? null : value);
      }
      for (const name of Object.keys(switches)) expect(read('').get(name), `${name} in the page's list`).not.toBe(switches[name] ?? null);
    }
    const words = Object.keys(PIECES).join(','), none = read(`?without=${words}&graphics=high`);
    for (const [name, before] of Object.entries(Object.assign({}, ...Object.values(PIECES)) as Record<string, string | undefined>)) expect(none.get(name)).toBe(before ?? null);
    // The calmer Snap beside no new Snap at all: none, in whatever order they are said.
    expect(['quick', 'quick,snap', 'snap,quick', 'turns quick'].map((said) => read(`?without=${said}`).get('snapMove'))).toEqual(['rhythm', null, null, null]);
    expect(none.get('graphics')).toBe('high');
    // Capitals and blanks are no other words.
    expect(new URLSearchParams(gameSearch('?without=Haze+foam', all)).get('air')).toBe(PIECES.haze.air ?? null);
    expect(new URLSearchParams(gameSearch('?without=HAZE,%20Foam', all)).get('foamLight')).toBe(PIECES.foam.foamLight ?? null);
    // An unknown word changes nothing.
    expect(gameSearch('?without=nothing', all)).toBe(`?${all}&without=nothing`);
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
