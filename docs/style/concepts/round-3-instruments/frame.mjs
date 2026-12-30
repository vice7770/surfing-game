// One window of the game for the page: the game's own display and instruments (src/ui) over a still. docs/style/tools/instruments-page.mjs packs it into instruments.js.
import '../../../../src/style.css';
import '../../../../src/ui/page/page.css';
import '../../../../src/ui/magazine/home.css';
import '../../../../src/ui/ui.css';
import '../../../../src/ui/magazine/pages.css';
import { RideHud } from '../../../../src/ui/RideHud.ts';
import { Instruments } from '../../../../src/ui/magazine/Instruments.ts';

const app = document.getElementById('app'), hud = new RideHud(() => {}), way = app.dataset.way;
document.getElementById('ui').append(hud.root);
if (way !== 'today') {
  hud.tryInstruments(new Instruments(way));
  app.dataset.instruments = way;
}
/** One moment: the values as the game gives them to the display. */
window.put = ({ ride, input, prompt = '' }, { balance = true, breath = true, stance = true, units = 'metric' } = {}) => {
  const standing = ride.phase === 'standing' || ride.phase === 'recover';
  hud.update(ride, units, { steer: '', pause: '', paddle: '', popUp: '' }, false, balance && standing, '', prompt, breath, true);
  hud.updateStance(input, standing, stance);
};
window.ready = true;
