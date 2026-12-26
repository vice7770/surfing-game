import type { ReadoutRow } from '../wave/SwellReadout';
import { el } from './dom';
import type { FrameRate } from './FrameRate';
import { PhysicsReadoutPanel } from './PhysicsReadoutPanel';
import { t } from './strings';

function write(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

/**
 * The full list: the game's own rows, then the two parts of the frame rate, so that one sees which is short. The sea guard takes the
 * left-out pictures off the sea's pace, so its number can go below zero; the row then says what that means.
 */
export function telemetryRows(readout: ReadoutRow[], { pictures, seaSpeed }: Pick<FrameRate, 'pictures' | 'seaSpeed'>): ReadoutRow[] {
  return [
    ...readout.map((row) => (row.label === 'SEA GUARD' ? { ...row, value: row.value.replace(/sea -[\d.]+×/, 'sea falling behind') } : row)),
    { label: 'PICTURES', value: pictures === undefined ? '—' : `${Math.round(pictures)} a second` },
    { label: 'SEA SPEED', value: seaSpeed === undefined ? '—' : `${Math.round(seaSpeed * 100)} %` },
  ];
}

/**
 * The telemetry over a ride (Settings, "Show telemetry"), in two sizes. Small, as it starts: the game's frames a second and the surfer's
 * speed. Where the full list is offered (the dev tools), the head is a button that opens it below the two; until then nobody asks for its rows.
 */
export class TelemetryPanel {
  readonly root = el('aside', { class: 'ride-telemetry physics-readout', attrs: { 'aria-label': t('hud.telemetry') } });
  private readonly fps = el('strong');
  private readonly speed = el('strong');
  private readonly speedLine = el('span', {}, el('small', { text: t('hud.speed') }), this.speed);
  private readonly head: HTMLButtonElement;
  private readonly list = el('dl');
  private readonly rows = new PhysicsReadoutPanel(this.list);
  private full = false;
  private open = false;

  /** `toggled`: the head has been pressed and still has the focus, which the game's keys need back. */
  constructor(private readonly readout: () => ReadoutRow[], toggled: () => void) {
    this.head = el('button', {
      class: 'telemetry-head', attrs: { type: 'button' },
      on: { click: () => { this.open = !this.open; this.lay(); toggled(); } },
    }, el('span', {}, el('small', { text: t('hud.fps') }), this.fps), this.speedLine);
    this.root.append(this.head, this.list);
  }

  /** The panel for a screen; `full` offers the whole list there. */
  on({ full }: { full: boolean }): HTMLElement {
    this.full = full;
    this.lay();
    return this.root;
  }

  /** The two lines' values: a dash for frames not counted yet, no line for no speed. The list, while it is open. */
  update(fps: number | undefined, speed: string | undefined): void {
    write(this.fps, fps === undefined ? '—' : String(Math.round(fps)));
    if (this.speedLine.hidden !== (speed === undefined)) this.speedLine.hidden = speed === undefined;
    if (speed !== undefined) write(this.speed, speed);
    if (this.full && this.open) this.rows.render(this.readout());
  }

  private lay(): void {
    this.head.disabled = !this.full;
    if (this.full) this.head.setAttribute('aria-expanded', String(this.open));
    else this.head.removeAttribute('aria-expanded');
    this.rows.render(this.full && this.open ? this.readout() : []);
  }
}
