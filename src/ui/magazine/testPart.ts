/** An element as far as the pages' tests need one: there is no browser in them. Give it to `document.createElement`. */
export class Part extends EventTarget {
  constructor(readonly tag: string) { super(); }
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  children: Part[] = [];
  own = '';
  className = '';
  innerHTML = '';
  hidden = false;
  disabled = false;
  content = { firstElementChild: null };
  classList = { add: (name: string) => { this.className += ` ${name}`; } };
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  getAttribute(name: string) { return this.attrs[name] ?? null; }
  querySelector() { return null; }
  append(...items: Part[]) { this.children.push(...items); }
  replaceChildren(...items: Part[]) { this.children = items; }
  contains() { return false; }
  click() { this.dispatchEvent(new Event('click')); }
  get firstElementChild() { return this.children[0]; }
  get textContent(): string { return this.own + this.children.map((child) => (child as Part | null)?.textContent ?? '').join(''); }
  set textContent(text: string) { this.own = text; this.children = []; }
  all(): Part[] { return [this, ...this.children.filter(Boolean).flatMap((child) => child.all())]; }
}

export const all = (root: HTMLElement) => (root as unknown as Part).all();
export const buttons = (root: HTMLElement) => all(root).filter(({ tag }) => tag === 'button');
export const press = (root: HTMLElement, text: string) => buttons(root).find((button) => button.textContent.includes(text))!.click();
/** What has the mark when the page comes. */
export const first = (root: HTMLElement) => all(root).filter(({ dataset }) => 'navDefault' in dataset).map(({ textContent }) => textContent);
