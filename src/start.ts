import { addPadSource } from './game/Bindings';
import { Controls, stanceHandoverSwitch } from './game/Controls';
import { SettingsStore, defaultSettings } from './game/Settings';
import { SteamControllerDriver } from './game/steam/SteamControllerDriver';
import { pageStart } from './pageStart';
import { App } from './ui/App';
import { localStore } from './ui/localStore';
import './style.css';
import './ui/ui.css';
import './ui/magazine/pages.css';
import './ui/magazine/controls.css';

/*
 * The page's first script: the menus, and nothing of the sea or of three.js (`menuBundle.test.ts`). The game (`main.ts`) is fetched once
 * they can be used, and comes to life behind them (docs/app-shell).
 */

const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = new SettingsStore(localStore(), defaultSettings(reducedMotion));
// C1: the 2026 Steam Controller over WebHID, offered to every pad reader as one more standard pad.
const steam = new SteamControllerDriver();
addPadSource(() => steam.pads());
void steam.start();
const controls: Controls = new Controls(() => settings.value.controls.bindings, {
  retry: () => app.retry(),
  camera: () => app.cycleView(),
  pause: () => app.pause(),
  mute: () => app.toggleMute(),
  record: () => app.toggleVideo(),
  call: (call) => app.call(call),
}, { stick: () => settings.value.controls, backFoot: () => app.backFootLive, records: () => app.recordsRides, ...stanceHandoverSwitch() });
const app: App = new App(controls, settings, { start: pageStart(), steam });

// The game calls the menus once a picture. Until it is there they read the pads by the page's own clock.
let last = performance.now();
const tick = (now: number) => {
  if (app.hasGame) return;
  app.frame(now - last);
  last = now;
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

/** Whether this browser can draw the game at all. */
const canDraw = () => document.createElement('canvas').getContext('webgl2') !== null;

async function bringGame(): Promise<void> {
  let game: typeof import('./main');
  try {
    game = await import('./main');
  } catch (error) {
    console.error('The game could not be fetched:', error);
    // Its place answers, and a piece is missing: this page is older than what stands there now.
    app.noGame(await fetch(location.href, { cache: 'no-store' }).then(({ ok }) => ok, () => false) ? 'gone' : 'line');
    return;
  }
  try {
    app.attach(game.startGame(controls, settings));
  } catch (error) {
    console.error('The game could not start:', error);
    app.noGame(canDraw() ? 'broken' : 'graphics');
  }
}
void bringGame();
