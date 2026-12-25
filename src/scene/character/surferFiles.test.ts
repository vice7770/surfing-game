import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SURFER_BODIES } from '../../game/SurferChoice';
import { newSurfers, surferFile } from './surferFiles';

describe('the surfers\' files', () => {
  it('are today\'s without the switch', () => {
    for (const search of ['', '?surfers', '?surfers=old']) expect(newSurfers(search)).toBe(false);
    for (const { id } of SURFER_BODIES) expect(surferFile(id, newSurfers(''))).toBe(`assets/surfers/${id}.glb`);
  });

  it('are the rebuilt ones with it, and today\'s for a surfer that has none yet', () => {
    expect(newSurfers('?spot=reef&surfers=new')).toBe(true);
    expect(surferFile('surfer5', true)).toBe('assets/surfers/new/surfer5.glb');
    expect(surferFile('surfer2', true)).toBe('assets/surfers/new/surfer2.glb');
    expect(surferFile('surfer1', true)).toBe('assets/surfers/surfer1.glb');
    for (const { id } of SURFER_BODIES) expect(existsSync(`public/${surferFile(id, true)}`), id).toBe(true);
  });
});
