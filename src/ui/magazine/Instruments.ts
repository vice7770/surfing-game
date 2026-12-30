import type { SurfZoneStatus } from '../../wave/SurfZoneRunner';
import type { RideInput } from '../../physics/RideSession';
import { el } from '../dom';
import { balanceTick, LOW_BALANCE, showsSprintBar, stanceReadout, TICK_MARGIN, type TipEdge } from '../RideHud';
import { t } from '../strings';
import { speedParts, type Units } from '../units';
import './instruments.css';

/**
 * A trial (the word `instruments` in the address): the instruments over a ride in the magazine's look, in three ways the owner rides and compares
 * (docs/style/concepts/round-3-instruments). Without the word this file is never fetched and today's instruments stand (`RideHud`); in a room they stand
 * with it too. All three say what today's say, by the same settings and from the same values: the speed, what is left (of the sprint while paddling, of the
 * balance while standing, of the breath under water), the side the surfer is about to tip over, and the stance asked for.
 */
export type InstrumentWay = 'line' | 'board' | 'edge';
export const INSTRUMENT_WAYS: readonly InstrumentWay[] = ['line', 'board', 'edge'];

type Ride = SurfZoneStatus['ride'];
export type StanceInput = Pick<RideInput, 'crouch' | 'compress' | 'snap' | 'trim' | 'rotate'>;

const share = (n: number) => Math.max(0, Math.min(1, n));

/** What the instruments say of a ride, whichever way they are drawn. */
export interface Reading {
  /** What is left, 0 to 1, of the one thing that counts now; `low`: it is about to run out, or (the sprint) spent and filling again. */
  left?: { of: 'sprint' | 'balance' | 'breath'; share: number; low: boolean };
  /** The edge of the board the surfer tips over, and how near: 0 where today's small board comes (`TICK_MARGIN`), 1 at the fall. */
  tip?: { edge: TipEdge; by: number };
  /** Balance running out with no side to it (the knees, the feet's grip): 0 at `LOW_BALANCE`, 1 at the fall. */
  weak: number;
  /** How far the weight is off the middle of the feet, 0 to 1, and to which edge: at every margin, also while there is no danger. */
  off?: { edge: TipEdge; by: number };
}

export function reading(ride: Ride | undefined, balance: boolean, breath: boolean): Reading {
  if (!ride) return { weak: 0 };
  if (ride.phase === 'standing' || ride.phase === 'recover') {
    if (!balance) return { weak: 0 };
    const edge = balanceTick(ride), { margin = 1, toward } = ride.balanceLimit ?? {};
    const alone = ride.balance < margin - 0.001;
    return {
      left: { of: 'balance', share: share(ride.balance), low: ride.balance < LOW_BALANCE },
      ...(edge ? { tip: { edge, by: share(1 - margin / TICK_MARGIN) } } : {}),
      weak: alone ? share(1 - ride.balance / LOW_BALANCE) : 0,
      ...(toward ? { off: { edge: toward, by: share(1 - margin) } } : {}),
    };
  }
  if (ride.phase === 'fallen' && breath && ride.breath < 0.999) return { left: { of: 'breath', share: share(ride.breath), low: ride.breath < LOW_BALANCE }, weak: 0 };
  if (showsSprintBar(ride.sprint)) return { left: { of: 'sprint', share: share(ride.sprint!.reserve), low: ride.sprint!.spent }, weak: 0 };
  return { weak: 0 };
}

/** A place on the board seen from above, nose up: x from −1 (left rail) to 1 (right rail), y from −1 (nose) to 1 (tail). */
export interface Spot { x: number; y: number }

/**
 * Where the balance stands on the board. The ride names the nearest edge and the margin to it. The other way it says only that there is more margin than
 * that, so there the place stays what it was, as far as this allows: it never jumps when the nearest edge changes from a rail to the nose.
 */
export function balanceSpot(was: Spot, off: Reading['off']): Spot {
  if (!off) return { x: 0, y: 0 };
  const within = (n: number) => Math.max(-off.by, Math.min(off.by, n));
  if (off.edge === 'left' || off.edge === 'right') return { x: off.edge === 'left' ? -off.by : off.by, y: within(was.y) };
  return { x: within(was.x), y: off.edge === 'nose' ? -off.by : off.by };
}

/** The weight on the board: where the player asks for it along the board, and from there toward the edge as the balance goes. */
export function weightSpot(balance: Spot, trim: number): Spot {
  const asked = -trim * 0.5;
  return { x: balance.x, y: asked * (1 - Math.abs(balance.y)) + balance.y };
}

/** The stance in words, as a caption has them: "Crouch, weight back". The weight is named past a quarter of its way, the turn of the body (a pad's stick) too. */
const NAMED = 0.25;
export function stanceWords({ level, weight, rotate = 0 }: ReturnType<typeof stanceReadout>): { level: string; more: string } {
  const more = [
    Math.abs(weight) > NAMED && t(weight > 0 ? 'hud.weight.forward' : 'hud.weight.back'),
    Math.abs(rotate) > NAMED && t(rotate > 0 ? 'hud.turned.right' : 'hud.turned.left'),
  ].filter(Boolean).join(', ');
  return { level: t(level === 'normal' ? 'hud.standing' : `hud.stance.${level}`), more };
}

/** A word that has come stays until the danger is clearly over: a margin that trembles on its line doesn't make it flicker. */
export const TIP_OVER = 0.7;
export function tipWord(was: TipEdge | undefined, { off, tip }: Reading): TipEdge | undefined {
  if (tip) return tip.edge;
  return was && off && off.by > 1 - TIP_OVER ? was : undefined;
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
/** Half its width at a place along it. */
const halfWidth = (y: number) => (y < 0 ? 25 * Math.sqrt(1 - (y / 78) ** 2) : 25 - 12 * (y / 71) ** 2);
/** So far the edge that goes under turns dark at the fall. */
const UNDER = 18;
const AWAY: Record<TipEdge, [number, number]> = { left: [1, 0], right: [-1, 0], nose: [0, 1], tail: [0, -1] };
/** How low the surfer stands is how large the dot is. */
const LOW: Record<ReturnType<typeof stanceReadout>['level'], number> = { normal: 1, crouch: 1.22, compress: 1.45, snap: 1.45 };
let boards = 0;

export class Instruments {
  readonly root: HTMLElement;
  private readonly value = el('strong');
  private readonly unit = el('small');
  private readonly how = el('span', { class: 'in-how' });
  private readonly level = el('b');
  private readonly more = el('span');
  private readonly tip = el('b', { class: 'in-tip' });
  /** What is left, for the eye a line, and for a screen reader a meter in all three ways. */
  private readonly meter: HTMLElement;
  private readonly fill = el('i');
  private readonly parts: Record<string, SVGElement | HTMLElement> = {};
  private now: Reading = { weak: 0 };
  private stood?: ReturnType<typeof stanceReadout>;
  private standing = false;
  private spot: Spot = { x: 0, y: 0 };
  private named?: TipEdge;
  /** What was last written on each part: the display is told sixty times a second. */
  private readonly written = new Map<string, string>();

  constructor(readonly way: InstrumentWay) {
    this.how.append(this.level, this.more);
    const speed = el('p', { class: 'in-speed' }, this.value, this.unit);
    const words = el('p', { class: 'in-words' }, this.how, this.tip);
    const meter = { role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100' };
    if (way === 'board') {
      this.meter = el('div', { class: 'in-board', attrs: meter }, this.board());
      this.root = el('div', { class: 'instruments', dataset: { way } }, this.meter, el('div', { class: 'in-slip' }, speed, words));
    } else if (way === 'line') {
      this.meter = el('div', { class: 'in-line', attrs: meter }, this.fill);
      this.root = el('div', { class: 'instruments', dataset: { way } }, el('div', { class: 'in-slip' }, this.meter, speed, words));
    } else {
      this.meter = el('div', { class: 'in-line', attrs: meter }, this.fill);
      const sides = (['left', 'right', 'nose', 'tail'] as const).map((side) => (this.parts[side] = el('i', { class: 'in-side', dataset: { side } })));
      this.root = el('div', { class: 'instruments', dataset: { way } }, ...sides, el('div', { class: 'in-slip' }, speed, words, this.meter));
    }
  }

  private board(): SVGElement {
    boards += 1;
    const inside = `in-board-${boards}`, clip = { 'clip-path': `url(#${inside})` };
    const deck = (this.parts.deck = draw('g', { class: 'deck' }, draw('path', { d: OUTLINE }), draw('path', { class: 'stringer', d: 'M0 -72 V71' })));
    this.parts.used = draw('rect', { class: 'used', x: '-30', y: '-80', width: '60', height: '160' });
    this.parts.dot = draw('g', { class: 'dot' }, draw('path', { class: 'turn', d: 'M0 -6 V-19' }), draw('circle', { r: '8' }));
    return draw('svg', { viewBox: '-31 -82 62 163', 'aria-hidden': 'true' },
      draw('clipPath', { id: inside }, draw('path', { d: OUTLINE })),
      draw('path', { class: 'rim', d: OUTLINE }), draw('g', clip, deck, this.parts.used), draw('path', { class: 'line', d: OUTLINE }), this.parts.dot);
  }

  /** The ride as the display is told it (`RideHud.update`), and what the settings show of it. */
  update(ride: Ride | undefined, units: Units, showBalance: boolean, showBreath: boolean): void {
    const { value, unit } = speedParts(ride?.speed ?? 0, units);
    this.text('value', this.value, value);
    this.text('unit', this.unit, unit);
    this.now = reading(ride, showBalance, showBreath);
    this.standing = ride?.phase === 'standing' || ride?.phase === 'recover';
    this.spot = balanceSpot(this.spot, this.now.off);
    this.named = tipWord(this.named, this.now);
    this.show();
  }

  /** The stance asked for (`RideHud.updateStance`): nothing while the surfer isn't standing, or the player has switched it off. */
  stance(input: StanceInput | undefined): void {
    this.stood = input && stanceReadout(input);
    this.show();
  }

  private show(): void {
    const { left, tip, weak } = this.now, { stood, way, named } = this;
    // The words: how the surfer stands, or what the line and the board show while nobody stands on it.
    const words = stood ? stanceWords(stood) : { level: left && left.of !== 'balance' ? t(left.of === 'sprint' && left.low ? 'hud.sprint.spent' : `hud.${left.of}.short`) : '', more: '' };
    const quiet = way !== 'line' && stood?.level === 'normal';
    this.text('level', this.level, quiet ? '' : words.level);
    this.text('more', this.more, way === 'board' || !words.more ? '' : quiet ? words.more : `, ${words.more}`);
    this.text('tip', this.tip, way === 'line' && named ? t(`hud.tipping.${named}`) : '');
    // What is left.
    this.data('left', this.root, 'left', left?.of ?? '');
    this.data('low', this.root, 'low', left?.low ? 'yes' : '');
    this.attr('hidden', this.meter, 'aria-hidden', left ? 'false' : 'true');
    if (left) {
      this.attr('label', this.meter, 'aria-label', t(`hud.${left.of}`));
      this.attr('now', this.meter, 'aria-valuenow', Math.round(left.share * 100).toString());
      this.attr('text', this.meter, 'aria-valuetext', `${Math.round(left.share * 100)} %${tip ? `. ${t('hud.balance.tick', { edge: t(`hud.balance.tick.${tip.edge}`) })}` : ''}`);
    }
    if (way === 'board') return this.showBoard();
    // The line is as long as what is left, and lies on the side the surfer tips to.
    const to = way === 'line' && tip ? (tip.edge === 'left' ? -1 : tip.edge === 'right' ? 1 : 0) * tip.by : 0;
    const length = left?.share ?? 0;
    this.move('fill', this.fill, `translateX(${(to * (1 - length) * 50).toFixed(1)}%) scaleX(${length.toFixed(3)})`);
    if (way !== 'edge') return;
    // Dark comes in from the side the surfer tips to; from both when the knees or the grip give, and as the breath runs out.
    const both = left?.of === 'breath' ? 1 - left.share : weak;
    for (const side of ['left', 'right', 'nose', 'tail'] as const) {
      const by = Math.max(tip?.edge === side ? tip.by : 0, side === 'left' || side === 'right' ? both : 0);
      this.move(side, this.parts[side], `scale${side === 'left' || side === 'right' ? 'Y' : 'X'}(${by.toFixed(3)})`);
    }
  }

  private showBoard(): void {
    const { left, tip, weak } = this.now, { stood, standing } = this;
    // Nothing to show of somebody who stands, by the player's settings: no board.
    this.data('empty', this.root, 'empty', standing && !left && !stood ? 'yes' : '');
    const [x, y] = tip ? AWAY[tip.edge] : [0, 0], under = (tip?.by ?? 0) * UNDER;
    this.move('deck', this.parts.deck, `translate(${(x * under).toFixed(1)}px, ${(y * under).toFixed(1)}px) scale(${(1 - 0.4 * weak).toFixed(3)})`);
    this.move('used', this.parts.used, `scaleY(${(left && left.of !== 'balance' ? 1 - left.share : 0).toFixed(3)})`);
    this.data('stands', this.root, 'stands', standing ? 'yes' : '');
    const at = weightSpot(this.spot, stood?.weight ?? 0), down = at.y * (at.y < 0 ? 64 : 60), turn = (stood?.rotate ?? 0) * 70;
    this.move('dot', this.parts.dot, `translate(${(at.x * (halfWidth(down) - 4)).toFixed(1)}px, ${down.toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(${LOW[stood?.level ?? 'normal']})`);
    this.data('turns', this.root, 'turns', stood?.rotate === undefined ? '' : 'yes');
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
