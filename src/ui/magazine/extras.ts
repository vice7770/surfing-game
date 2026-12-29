/**
 * What Settings has beyond its lists: the drawing of the keys, and the credits. It comes once the menu stands, or when Settings is opened before that, so that the page's
 * first script stays small (`menuBundle.test.ts`).
 */
let here: typeof import('./settingsExtras') | undefined, coming: Promise<void> | undefined;

/** Undefined until it has come. */
export const extras = () => here;

/** Resolves when it is here, or can't be had; the next call tries again then. */
export function fetchExtras(): Promise<void> {
  return coming ??= import('./settingsExtras').then((came) => { here = came; }, () => { coming = undefined; });
}
