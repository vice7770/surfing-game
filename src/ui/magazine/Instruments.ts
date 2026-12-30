import type { SurfZoneStatus } from '../../wave/SurfZoneRunner';
import type { RideInput } from '../../physics/RideSession';
import { el } from '../dom';
import { LOW_BALANCE, showsSprintBar, stanceReadout } from '../RideHud';
import { t } from '../strings';
import { speedParts, type Units } from '../units';
import './instruments.css';

/**
 * A trial (the word `instruments` in the address): the instruments over a ride in the magazine's look, in three ways the owner rides and compares
 * (docs/style/concepts/round-3-instruments). Without the word this file is never fetched and today's instruments stand (`RideHud`); in a room they stand
 * with it too. All three say, by the same settings and from the same values as today's: the speed, how much is left (of the sprint while paddling, of the
 * balance while standing, of the breath under water) and the stance asked for. None names a side to steer away from: what helps is less stick, whichever
 * side the surfer tips to.
 */
export type InstrumentWay = 'line' | 'board' | 'edge';

type Ride = SurfZoneStatus['ride'];
export type StanceInput = Pick<RideInput, 'crouch' | 'compress' | 'snap' | 'trim' | 'rotate'>;

/** What is left, 0 to 1, of the one thing that counts now; `low`: about to run out, or (the sprint) spent and filling again. */
export interface Left { of: 'sprint' | 'balance' | 'breath'; share: number; low: boolean }

const within = (n: number) => Math.max(0, Math.min(1, n));

export function whatIsLeft(ride: Ride | undefined, balance: boolean, breath: boolean): Left | undefined {
  if (!ride) return undefined;
  if (ride.phase === 'standing' || ride.phase === 'recover') return balance ? { of: 'balance', share: within(ride.balance), low: ride.balance < LOW_BALANCE } : undefined;
  if (ride.phase === 'fallen' && breath && ride.breath < 0.999) return { of: 'breath', share: within(ride.breath), low: ride.breath < LOW_BALANCE };
  if (showsSprintBar(ride.sprint)) return { of: 'sprint', share: within(ride.sprint!.reserve), low: ride.sprint!.spent };
  return undefined;
}

/**
 * What the picture shows of it: less at once, more slowly, and never more than `BEHIND` too little. A surfer who stands quietly has a balance that goes up and
 * down by a twentieth about three times a second; shown as it is, the line trembles (5.6 turns a second in the calm part of a ride, this way 0.3).
 */
export const RISES = 0.1, BEHIND = 0.08;
export function settled(was: number | undefined, share: number, seconds: number): number {
  return was === undefined || share <= was ? share : Math.min(share, Math.max(was + RISES * seconds, share - BEHIND));
}

/** The slip that has turned dark stays so this long after the last low moment, ms: a balance that trembles on its line doesn't make it blink. */
export const LOW_STAYS = 500;

/** Where the picture's margins begin to close (`edge`), as a share of the balance: a surfer who stands quietly has about two thirds, and never less than this. */
export const CLOSES = 0.55;
export const closed = (left: Left['of'] | undefined, shown: number) => (left === 'balance' ? within(1 - shown / CLOSES) : 0);

/** The stance in words, as a caption has them: "Low stance, weight back". Never "Low" alone beside a speed. The weight is named past a quarter of its way, the turn of the body (a pad's stick) too. */
const NAMED = 0.25;
export function stanceWords({ level, weight, rotate = 0 }: ReturnType<typeof stanceReadout>): { level: string; more: string } {
  const more = [
    Math.abs(weight) > NAMED && t(weight > 0 ? 'hud.weight.forward' : 'hud.weight.back'),
    Math.abs(rotate) > NAMED && t(rotate > 0 ? 'hud.turned.right' : 'hud.turned.left'),
  ].filter(Boolean).join(', ');
  return { level: t(level === 'normal' ? 'hud.midStance' : level === 'compress' ? 'hud.lowStance' : `hud.stance.${level}`), more };
}

const NS = 'http://www.w3.org/2000/svg';
function draw(tag: string, attrs: Record<string, string>, ...children: Element[]): SVGElement {
  const element = document.createElementNS(NS, tag) as SVGElement;
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

/** The board from above, nose up, its middle at 0, 0: 50 wide and 149 long. */
const OUTLINE = 'M0 -76 C11 -62 25 -34 25 0 C25 30 20 56 13 71 Q0 75 -13 71 C-20 56 -25 30 -25 0 C-25 -34 -11 -62 0 -76 Z';
/** How far the dot goes from the middle to the nose and to the tail, and how much larger it is the lower the surfer stands. */
const REACH = 40;
const LOW: Record<ReturnType<typeof stanceReadout>['level'], number> = { normal: 1, crouch: 1.22, compress: 1.45, snap: 1.45 };
let boards = 0;

export class Instruments {
  readonly root: HTMLElement;
  private readonly value = el('strong');
  private readonly unit = el('small');
  private readonly name = el('span', { class: 'in-name' });
  private readonly level = el('b');
  private readonly more = el('span');
  /** What is left, for a screen reader: the same in all three ways, whatever the eye gets. */
  private readonly meter = el('div', { class: 'in-meter', attrs: { role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-hidden': 'true' } });
  private readonly fill = el('i');
  private readonly parts: Record<string, SVGElement | HTMLElement> = {};
  private left?: Left;
  private shown = 0;
  private told = 0;
  private lastLow = -Infinity;
  private stood?: ReturnType<typeof stanceReadout>;
  private standing = false;
  /** What was last written on each part: the display is told sixty times a second. */
  private readonly written = new Map<string, string>();

  constructor(readonly way: InstrumentWay) {
    const speed = el('p', { class: 'in-speed' }, this.value, this.unit), how = el('span', { class: 'in-how' }, this.level, this.more);
    const words = el('p', { class: 'in-words' }, ...(way === 'line' ? [this.name, how] : [how]));
    const line = el('div', { class: 'in-line', attrs: { 'aria-hidden': 'true' } }, this.fill), slip = el('div', { class: 'in-slip' }, speed, words);
    if (way !== 'board') slip.append(line);
    const sides = way === 'edge' ? (['left', 'right'] as const).map((side) => (this.parts[side] = el('i', { class: 'in-side', dataset: { side } }))) : [];
    this.root = el('div', { class: 'instruments', dataset: { way } }, ...sides, ...(way === 'board' ? [this.board()] : []), slip, this.meter);
  }

  private board(): HTMLElement {
    boards += 1;
    const inside = `in-board-${boards}`;
    this.parts.deck = draw('rect', { class: 'deck', x: '-25', y: '-80', width: '50', height: '160' });
    this.parts.dot = draw('g', { class: 'dot' }, draw('path', { class: 'turn', d: 'M0 0 V-20' }), draw('circle', { r: '8' }));
    const picture = draw('svg', { viewBox: '-31 -82 62 163' },
      draw('clipPath', { id: inside }, draw('path', { d: OUTLINE })),
      draw('path', { class: 'rim', d: OUTLINE }),
      draw('g', { 'clip-path': `url(#${inside})` }, this.parts.deck, draw('path', { class: 'stringer', d: 'M0 -72 V71' })),
      draw('path', { class: 'line', d: OUTLINE }), this.parts.dot);
    return el('div', { class: 'in-board', attrs: { 'aria-hidden': 'true' } }, picture);
  }

  /** The ride as the display is told it (`RideHud.update`), and what the settings show of it. */
  update(ride: Ride | undefined, units: Units, showBalance: boolean, showBreath: boolean, now = performance.now()): void {
    const { value, unit } = speedParts(ride?.speed ?? 0, units), left = whatIsLeft(ride, showBalance, showBreath);
    this.text('value', this.value, value);
    this.text('unit', this.unit, unit);
    const other = left?.of !== this.left?.of;
    if (other) this.lastLow = -Infinity;
    this.shown = left ? settled(other ? undefined : this.shown, left.share, Math.max(0, now - this.told) / 1000) : 0;
    this.told = now;
    if (left?.low) this.lastLow = now;
    this.left = left && { ...left, low: now - this.lastLow < LOW_STAYS };
    this.standing = ride?.phase === 'standing' || ride?.phase === 'recover';
    this.show();
  }

  /** The stance asked for (`RideHud.updateStance`): nothing while the surfer isn't standing, or the player has switched it off. */
  stance(input: StanceInput | undefined): void {
    this.stood = input && stanceReadout(input);
    this.show();
  }

  private show(): void {
    const { left, stood, way } = this;
    const what = left ? t(left.low ? `hud.low.${left.of}` : left.of === 'sprint' ? 'hud.sprint.short' : `hud.${left.of}`) : '';
    // The line says beside the stance what its line is. The two others name only what isn't the balance, and no stance while the surfer just stands.
    const words = stood ? stanceWords(stood) : { level: way !== 'line' && left && left.of !== 'balance' ? what : '', more: '' };
    const quiet = way !== 'line' && stood?.level === 'normal';
    this.text('name', this.name, what);
    this.text('level', this.level, quiet ? '' : words.level);
    this.text('more', this.more, way === 'board' || !words.more ? '' : quiet ? words.more : `, ${words.more}`);
    this.data('left', this.root, 'left', left?.of ?? '');
    this.data('low', this.root, 'low', left?.low ? 'yes' : '');
    this.attr('hidden', this.meter, 'aria-hidden', left ? 'false' : 'true');
    if (left) {
      this.attr('label', this.meter, 'aria-label', t(`hud.${left.of}`));
      const percent = Math.round(left.share * 100);
      this.attr('now', this.meter, 'aria-valuenow', percent.toString());
      this.attr('text', this.meter, 'aria-valuetext', `${left.low ? `${what}, ` : ''}${percent} %`);
    }
    if (way === 'board') return this.showBoard();
    this.move('fill', this.fill, `scaleX(${this.shown.toFixed(3)})`);
    if (way !== 'edge') return;
    const open = (1 - closed(left?.of, this.shown)) * 100;
    this.move('left', this.parts.left, `translateX(${(-open).toFixed(1)}%)`);
    this.move('right', this.parts.right, `translateX(${open.toFixed(1)}%)`);
  }

  /** What is left is the light strip along the middle: the dark comes from both rails alike, and reaches the dot where the balance is low. */
  private showBoard(): void {
    const { left, stood, standing } = this;
    // Nothing to show of somebody who stands, by the player's settings: no board.
    this.data('empty', this.root, 'empty', standing && !left && !stood ? 'yes' : '');
    this.move('deck', this.parts.deck, `scaleX(${(left ? this.shown : 1).toFixed(3)})`);
    this.data('stands', this.root, 'stands', stood ? 'yes' : '');
    this.data('turns', this.root, 'turns', stood?.rotate === undefined ? '' : 'yes');
    this.move('dot', this.parts.dot, `translate(0px, ${(-(stood?.weight ?? 0) * REACH).toFixed(1)}px) rotate(${((stood?.rotate ?? 0) * 70).toFixed(0)}deg) scale(${LOW[stood?.level ?? 'normal']})`);
  }

  private once(name: string, value: string): boolean {
    if (this.written.get(name) === value) return false;
    this.written.set(name, value);
    return true;
  }

  private text(name: string, element: HTMLElement, text: string): void { if (this.once(name, text)) element.textContent = text; }
  private data(name: string, element: HTMLElement, key: string, value: string): void { if (this.once(name, value)) element.dataset[key] = value; }
  private attr(name: string, element: HTMLElement, key: string, value: string): void { if (this.once(name, value)) element.setAttribute(key, value); }
  private move(name: string, element: HTMLElement | SVGElement, to: string): void { if (this.once(name, to)) element.style.transform = to; }
}
