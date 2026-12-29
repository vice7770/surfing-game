// A small Chrome DevTools Protocol driver (dev only): launches Google Chrome
// on a throwaway profile, and clicks, types and evaluates in the game's page.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The address a tool opens, with the menus it knows how to press: the ones from before the magazine, unless it names a look itself (docs/magazine-menus/README.md).
 * A build that has no such word gets none: it would drop its own switches for it.
 */
async function withMenus(url) {
  if (!/^https?:/.test(url) || /[?&]menuLook=/.test(url)) return url;
  const [page, ...hash] = url.split('#');
  const knows = await fetch(page).then((answer) => answer.text()).then((text) => text.includes('menuLook='), () => false);
  return knows ? [`${page}${page.includes('?') ? '&' : '?'}menuLook=today`, ...hash].join('#') : url;
}

/** Launch Chrome as an app window on a fresh profile, with the page kept running when covered. */
export async function launch({ url, width = 1280, height = 720, port = 9333, args = [] }) {
  const profile = mkdtempSync(join(tmpdir(), 'breakline-chrome-'));
  const chrome = spawn(CHROME, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    // Keep rendering at full rate when another window covers this one.
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling',
    '--autoplay-policy=no-user-gesture-required',
    '--auto-accept-this-tab-capture',
    `--window-size=${width},${height + 40}`, '--window-position=60,60',
    `--app=${await withMenus(url)}`,
    ...args,
  ], { stdio: 'ignore' });
  let target;
  for (let tries = 0; tries < 100 && !target; tries += 1) {
    await sleep(150);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((entry) => entry.type === 'page' && entry.url.startsWith(url.split('?')[0]));
    } catch { /* not up yet */ }
  }
  if (!target) throw new Error('Chrome did not open the page');
  const page = await Page.connect(target.webSocketDebuggerUrl);
  page.close = async () => {
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  };
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  // The page thinks it has focus even when the window is in the background.
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.fitViewport(width, height);
  return page;
}

const KEYS = {
  Space: { key: ' ', keyCode: 32 }, Enter: { key: 'Enter', keyCode: 13, text: '\r' }, Escape: { key: 'Escape', keyCode: 27 },
  ArrowLeft: { key: 'ArrowLeft', keyCode: 37 }, ArrowUp: { key: 'ArrowUp', keyCode: 38 }, ArrowRight: { key: 'ArrowRight', keyCode: 39 },
  ArrowDown: { key: 'ArrowDown', keyCode: 40 }, KeyR: { key: 'r', keyCode: 82 }, KeyC: { key: 'c', keyCode: 67 }, KeyM: { key: 'm', keyCode: 77 }, KeyV: { key: 'v', keyCode: 86 },
  KeyA: { key: 'a', keyCode: 65 }, KeyD: { key: 'd', keyCode: 68 }, KeyW: { key: 'w', keyCode: 87 }, KeyS: { key: 's', keyCode: 83 },
};

export class Page {
  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    return new Page(socket);
  }

  constructor(socket) {
    this.socket = socket;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== undefined) {
        const waiter = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) waiter?.reject(new Error(`${message.error.message} (${waiter.method})`));
        else waiter?.resolve(message.result);
      } else {
        for (const listener of this.listeners.get(message.method) ?? []) listener(message.params);
      }
    });
  }

  async send(method, params = {}) {
    if (method === 'Page.navigate') params = { ...params, url: await withMenus(params.url) };
    const id = ++this.id;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject, method }));
  }

  on(method, listener) {
    const list = this.listeners.get(method) ?? [];
    list.push(listener);
    this.listeners.set(method, list);
  }

  /** Evaluate `expression` in the page (awaiting promises); `gesture` counts it as a user action. */
  async eval(expression, gesture = false) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true, userGesture: gesture,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  /** Size the window so the page's viewport is exactly width × height CSS pixels. */
  async fitViewport(width, height) {
    const { windowId } = await this.send('Browser.getWindowForTarget');
    for (let pass = 0; pass < 3; pass += 1) {
      const inner = await this.eval('({ w: innerWidth, h: innerHeight })');
      if (inner.w === width && inner.h === height) return;
      const { bounds } = await this.send('Browser.getWindowBounds', { windowId });
      await this.send('Browser.setWindowBounds', { windowId, bounds: { width: bounds.width + width - inner.w, height: bounds.height + height - inner.h } });
      await sleep(300);
    }
  }

  async waitFor(expression, timeoutMs = 30000, everyMs = 100) {
    const started = Date.now();
    for (;;) {
      const value = await this.eval(expression).catch(() => undefined);
      if (value) return value;
      if (Date.now() - started > timeoutMs) throw new Error(`timed out waiting for ${expression}`);
      await sleep(everyMs);
    }
  }

  /** Click the centre of the first element matching `selector` whose text includes `text`, as a real mouse click, once it can be pressed: the menus' buttons wait for the game. */
  async click(selector, text = '') {
    const find = `[...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.includes(${JSON.stringify(text)}) && node.getClientRects().length && !node.disabled)`;
    // On a page that slides in, the press would land where the button was: it waits until the button stands, as a person does. A busy page can draw nothing for a while,
    // and then two looks see the same old picture: so two pictures are drawn between them. And nothing else may lie over the button.
    const look = `(async () => {
      const place = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, el = ${find};
      if (!el) return { why: 'it is gone' };
      el.scrollIntoView({ block: 'nearest' });
      const before = place(el);
      await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); setTimeout(done, 1000); });
      const { x, y } = place(el), under = document.elementFromPoint(x, y);
      for (let node = el; node; node = node.parentElement) if (node.getAnimations().some((one) => one.playState === 'running' && Number.isFinite(one.effect?.getComputedTiming().endTime))) return { why: 'it is still on its way' };
      if (x !== before.x || y !== before.y) return { why: 'it moves' };
      if (!el.contains(under) && !(getComputedStyle(el).pointerEvents === 'none' && under?.contains(el))) return { why: 'there lies ' + (under ? under.tagName.toLowerCase() + ' ' + (under.id || under.className) : 'nothing') };
      window.pressLanded = false;
      window.addEventListener('pointerdown', (event) => { window.pressLanded = event.composedPath().includes(${find}); }, { capture: true, once: true });
      return { x, y };
    })()`, missed = (why) => new Error(`the press on ${text || selector} did not land: ${why}`);
    await this.waitFor(`!!${find}`, 60000);
    let box;
    for (const from = Date.now(); !box?.x; ) {
      if (box && Date.now() - from > 10000) throw missed(box.why);
      box = await this.eval(look);
    }
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
    await sleep(60);
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    const landed = await this.eval('window.pressLanded');
    await sleep(40);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    if (landed === false) throw missed(`something else took it at ${Math.round(box.x)}, ${Math.round(box.y)}`);
  }

  async keyDown(code) {
    const { key, keyCode, text } = KEYS[code];
    // Enter with its character presses the button in focus, as a real one does.
    await this.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...(text ? { text } : {}), code, key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }

  async keyUp(code) {
    const { key, keyCode } = KEYS[code];
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }

  async press(code, holdMs = 80) {
    await this.keyDown(code);
    await sleep(holdMs);
    await this.keyUp(code);
  }
}
