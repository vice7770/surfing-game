import { devParam } from '../devTools';

/**
 * `?beachSand=deep`: sand that gives way under the walker (ripples and footprints as real forms with a sunny and a shaded side, feet that sink in, sand
 * thrown at a run). Off by default: the flat beach and the drawn prints. Read like the walk's other switches (`beachWalkSwitch.ts`).
 */
export function beachSandDeep(search?: string, enabled?: boolean): boolean {
  return devParam('beachSand', search, enabled)?.trim().toLowerCase() === 'deep';
}
