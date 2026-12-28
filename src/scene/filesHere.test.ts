import { existsSync, statSync } from 'node:fs';
import { DefaultLoadingManager } from 'three';
import { describe, expect, it } from 'vitest';
import { SURFER_BODIES } from '../game/SurferChoice';
import { surferFile } from './character/surferFiles';
import { FILE_BYTES, filesHere, hears } from './filesHere';

describe('the files of the first ride', () => {
  const sizes = { 'assets/a.glb': 3000, 'assets/b.jpg': 500 }, files = Object.keys(sizes);

  it('count what has come, and are all here only when each has ended', () => {
    expect(filesHere(files, sizes)).toEqual({ done: 0, total: 3500, lost: false });
    hears('assets/a.glb')({ loaded: 1200 });
    expect(filesHere(files, sizes).done).toBe(1200);
    // The last byte is not the end: the file is still to be handed over.
    hears('assets/a.glb')({ loaded: 3000 });
    DefaultLoadingManager.itemStart('assets/b.jpg');
    DefaultLoadingManager.itemEnd('assets/b.jpg');
    expect(filesHere(files, sizes)).toEqual({ done: 3499, total: 3500, lost: false });
    DefaultLoadingManager.itemStart('assets/a.glb');
    DefaultLoadingManager.itemEnd('assets/a.glb');
    expect(filesHere(files, sizes)).toEqual({ done: 3500, total: 3500, lost: false });
  });

  it('say when one could not be fetched', () => {
    DefaultLoadingManager.itemStart('assets/c.hdr');
    DefaultLoadingManager.itemError('assets/c.hdr');
    DefaultLoadingManager.itemEnd('assets/c.hdr');
    expect(filesHere(['assets/c.hdr'], sizes)).toEqual({ done: 1, total: 1, lost: true });
  });

  it('have the sizes of the files themselves', () => {
    for (const { id } of SURFER_BODIES) for (const rebuilt of [true, false]) expect(FILE_BYTES[surferFile(id, rebuilt)], id).toBe(statSync(`public/${surferFile(id, rebuilt)}`).size);
    for (const [file, size] of Object.entries(FILE_BYTES)) expect(existsSync(`public/${file}`) && size > 0, file).toBe(true);
  });
});
