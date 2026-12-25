import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SURFER_BODIES } from '../../game/SurferChoice';
import { newSurfers, surferFile } from './surferFiles';

describe('the surfers\' files', () => {
  it('are today\'s without the switch', () => {
    for (const search of ['', '?surfers', '?surfers=old']) expect(newSurfers(search)).toBe(false);
    for (const { id } of SURFER_BODIES) expect(surferFile(id, newSurfers(''))).toBe(`assets/surfers/${id}.glb`);
  });

  it('are the rebuilt ones with it, all five', () => {
    expect(newSurfers('?spot=reef&surfers=new')).toBe(true);
    for (const { id } of SURFER_BODIES) expect(surferFile(id, true)).toBe(`assets/surfers/new/${id}.glb`);
    for (const { id } of SURFER_BODIES) expect(existsSync(`public/${surferFile(id, true)}`), id).toBe(true);
  });
});
