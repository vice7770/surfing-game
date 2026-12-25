import { devParam } from '../../devTools';

/** The surfers rebuilt by `scripts/assets/people/`. */
const REBUILT: readonly string[] = ['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'];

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
