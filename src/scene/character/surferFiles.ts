import { devParam } from '../../devTools';

/** The surfers rebuilt by `scripts/assets/people/` so far; the others keep today's file. */
const REBUILT: readonly string[] = ['surfer2', 'surfer5'];

/** `?surfers=new`: the rebuilt surfers, where there is one, with real clothes and hair. */
export function newSurfers(search?: string): boolean {
  return devParam('surfers', search) === 'new';
}

/** Whether this surfer is drawn from its rebuilt file. */
export function isRebuilt(id: string, rebuilt = newSurfers()): boolean {
  return rebuilt && REBUILT.includes(id);
}

/** A surfer's model, relative to the page: the one place that names the files. */
export function surferFile(id: string, rebuilt = newSurfers()): string {
  return `assets/surfers/${isRebuilt(id, rebuilt) ? 'new/' : ''}${id}.glb`;
}
