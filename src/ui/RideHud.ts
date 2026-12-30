import type { Maneuver } from '../game/rideAnalysis';
import type { RideInput } from '../physics/RideSession';
import type { GameplaySettings } from '../game/Settings';
import type { SurfConditions } from '../game/SurfConditions';
import type { SurfZoneStatus } from '../wave/SurfZoneRunner';
import { el, icon } from './dom';
import { ICONS } from './icons';
import type { Instruments } from './magazine/Instruments';
import { MANEUVER_LABELS } from './RideEndCard';
import { ridePrompt, type PromptKeys } from './ridePrompt';
import { t } from './strings';
import { speedParts, type Units } from './units';

/** Whether the balance meter shows (spec P9): by default on the Practice swell only, where the mechanics are learned. */
export function showsBalanceMeter(setting: GameplaySettings['balanceMeter'], swell: SurfConditions['swell'], newRider = false, standing = false): boolean {
  // `rider=new`, standing: the bar is the player's cue and shows on every swell unless the setting is 'never'.
  // A tournament hides the bar (tournaments do not exist yet; nothing is built for them).
  if (newRider && standing) return setting !== 'never';
  return setting === 'always' || (setting === 'practice' && swell === 'practice');
}

/** The capture point's margin below which the bar's tick shows (the owner's choice of 2026-11-25). */
export const TICK_MARGIN = 0.6;

/** An edge of the board the rider can tip over, as seen from above and behind: the board's left is its +x rail. */
export type TipEdge = 'left' | 'right' | 'nose' | 'tail';

/**
 * The bar's direction tick (2026-11-25): while standing and the capture point's margin is under `TICK_MARGIN`, the edge
 * the rider is nearest to tipping over (`CaptureState.toward`), else undefined. It reads the capture point the margin
 * comes from, never the stick or the board's roll. Readout only.
 */
export function balanceTick(ride: { phase: string; balanceLimit?: { margin: number; toward?: TipEdge } } | undefined): TipEdge | undefined {
  const standing = ride?.phase === 'standing' || ride?.phase === 'recover';
  if (!standing || !ride?.balanceLimit) return undefined;
  const { margin, toward } = ride.balanceLimit;
  return margin < TICK_MARGIN ? toward : undefined;
}

/**
 * **Which of the balance's three limits to name under the meter** (step 3.2v). `ride.balance` has always been the
 * minimum of the capture point's margin, the feet's grip left and the knees' strength left, so the meter could say how
 * close the rider was to going down and nothing at all about why. This names it: while standing, the limit that is
 * nearest; off the board, the one that let go and the speed it let go at, held until the rider is back up.
 *
 * It is worth naming rather than only metering because the three are three different falls, and the owner's own fall
 * taxonomy turns on telling them apart: the weight going off the side is a washout, the feet losing grip is a slide,
 * the knees giving is a landing. Measured over 30 runs on the Canyon-matched face, `margin` bound in every one and the
 * weight left the feet **across** the board in every one, with the feet still holding 86–91 % of their grip
 * (`docs/research/new-rider/3.2/README.md` Part 20) — so these are not the same fall, and the HUD could not say so.
 *
 * Returns the empty string when there is nothing to say, which hides the line.
 */
export function balanceLimitLabel(
  ride: { phase: string; balanceLimit?: { limit: BalanceLimitName }; broke?: { limit: BalanceLimitName; across: boolean; speed: number } } | undefined,
  units: Units,
): string {
  const standing = ride?.phase === 'standing' || ride?.phase === 'recover';
  if (!standing && ride?.broke) {
    const { value, unit } = speedParts(ride.broke.speed, units);
    return t(ride.broke.across ? 'hud.balance.brokeAcross' : 'hud.balance.broke', {
      limit: t(`hud.balance.${ride.broke.limit}`),
      speed: `${value}${unit}`,
    });
  }
  if (standing && ride?.balanceLimit) return t(`hud.balance.${ride.balanceLimit.limit}`);
  return '';
}

/** The line under the bar: the limit's name, except with `rider=new`, where it moves to the dev tools' readout. */
export function underBarLabel(ride: Parameters<typeof balanceLimitLabel>[0], units: Units, showBalance: boolean, newRider: boolean): string {
  return showBalance && !newRider ? balanceLimitLabel(ride, units) : '';
}

/** The three limits `balanceReserve` takes the least of, plus the single number the old rider and a prone one have. */
export type BalanceLimitName = 'margin' | 'grip' | 'knee' | 'posture' | 'flight';

/** Whether the breath meter shows after a wipeout (the wipeout spec, Part B): by the balance meter's rule. */
export function showsBreathMeter(setting: GameplaySettings['breathMeter'], swell: SurfConditions['swell']): boolean {
  return setting === 'always' || (setting === 'practice' && swell === 'practice');
}

/**
 * Whether the sprint paddle's bar shows (the owner's choices of 2026-10-22): while the rider paddles lying down and
 * the reserve is below full; it fades out once full, and whenever the paddling stops.
 */
export function showsSprintBar(sprint: NonNullable<SurfZoneStatus['ride']>['sprint'] | undefined): boolean {
  return !!sprint && sprint.paddling && sprint.reserve < SPRINT_FULL;
}

/** The sprint reserve reads full at this. */
const SPRINT_FULL = 0.999;

/** The screen's edges darken as the breath falls below half, to MAX_VIGNETTE at none (Part B). */
const MAX_VIGNETTE = 0.85;
export function breathVignette(breath: number): number {
  return breath >= 0.5 ? 0 : MAX_VIGNETTE * Math.min(1, (0.5 - breath) / 0.5);
}

/** "Held down too long", once for each rescue (`seen` counts the rescues already told). */
export function heldDownNotice(rescues: number, seen: number): { seen: number; text?: string } {
  return rescues > seen ? { seen: rescues, text: t('hud.heldDown').toUpperCase() } : { seen: rescues };
}

/** "Edge of the break", once each time the rider is held at the window's bounds (`seen` counts the holds already told). */
export function edgeNotice(holds: number, seen: number): { seen: number; text?: string } {
  return holds > seen ? { seen: holds, text: t('hud.edge').toUpperCase() } : { seen: holds };
}

/**
 * The callout for the ride's latest manoeuvre (P9): its name, the first time it is
 * seen (`key` names the one shown last); nothing between rides, which forgets it.
 *
 * An `'unjudged'` run is **not** called out (2026-11-19): the analyzer measured a turn and refused to name it, so
 * there is nothing to shout at the player mid-ride. It is still taken as the latest run, so the key moves on and the
 * manoeuvre after it is called out as its own. The end card and the readout still list it.
 */
export function maneuverCallout(live: Maneuver | undefined, shown: string): { key: string; text?: string } {
  if (!live) return { key: '' };
  const key = `${live.kind}@${live.start.toFixed(2)}`;
  if (live.kind === 'unjudged') return { key };
  return key === shown ? { key } : { key, text: t(MANEUVER_LABELS[live.kind]).toUpperCase() };
}

/** The stance readout's height: Snap past half its travel (it wins), Compress past half, the crouch past CROUCH_SHOWN, else normal. */
const CROUCH_SHOWN = 0.3;
export type StanceLevel = 'normal' | 'crouch' | 'compress' | 'snap';

/**
 * What the stance readout shows (the movement-flow spec): the height asked for, the weight (−1 back to 1 forward)
 * and the rotation (−1 left to 1 right, as the stick is pushed; undefined when the body turns by itself). Inputs
 * only: it names no manoeuvre.
 */
export function stanceReadout(input: Pick<RideInput, 'crouch' | 'compress' | 'snap' | 'trim' | 'rotate'>): { level: StanceLevel; weight: number; rotate?: number } {
  const snapping = (input.snap ?? 0) >= 0.5;
  const level = snapping ? 'snap' : (input.compress ?? 0) >= 0.5 ? 'compress' : (input.crouch ?? 0) >= CROUCH_SHOWN ? 'crouch' : 'normal';
  const clamp = (x: number) => Math.max(-1, Math.min(1, x));
  // Snap's weight is on the tail, whatever the trim says.
  return { level, weight: snapping ? -1 : clamp(input.trim ?? 0), ...(input.rotate === undefined ? {} : { rotate: clamp(input.rotate) }) };
}

/** The balance meter turns to the accent colour below this reserve. */
export const LOW_BALANCE = 0.3;
/** How long the balance bar takes to rise, in ms. */
const BAR_RISES = 100;

/**
 * What the balance bar shows: less at once, more within a tenth of a second. Eased both ways it said a third while the
 * balance was already gone, and was empty 0.12 s later, when the fall is 0.12 to 0.28 s away.
 */
export class BalanceBar {
  private from = 0;
  private to = 0;
  private since = 0;

  /** The length at `now`, in ms; `atOnce` when the bar has just come, or nothing on the screen should ease. */
  shows(balance: number, now: number, atOnce = false): number {
    const shown = this.from + (this.to - this.from) * Math.min(1, (now - this.since) / BAR_RISES);
    if (atOnce || balance <= shown) return (this.from = this.to = balance);
    if (balance !== this.to) {
      this.from = shown;
      this.to = balance;
      this.since = now;
    }
    return shown;
  }
}

/**
 * The clean ride HUD (plan P8): one prompt line, the speed, a balance meter while
 * standing, and a pause button (touch has no Esc).
 * Built once and updated in place every frame.
 */
export class RideHud {
  readonly root: HTMLElement;
  private readonly prompt = el('p', { class: 'hud-prompt', attrs: { 'aria-live': 'polite' } });
  private readonly speedValue = el('strong');
  private readonly speedUnit = el('small');
  private readonly balance = el('div', { class: 'hud-balance', attrs: { role: 'meter', 'aria-label': t('hud.balance'), 'aria-valuemin': '0', 'aria-valuemax': '100' } });
  private readonly balanceFill = el('div', { class: 'hud-balance-fill' });
  private readonly bar = new BalanceBar();
  /**
   * Step 3.2v: **which** of the balance's three limits is nearest, under the meter, and on a fall the one that let go
   * with the speed it let go at. The meter has always drawn only the minimum of the three, so it could say how close
   * the rider was and nothing about why; this makes every wave the owner rides a labelled data point. Behind the same
   * `balanceMeter` setting as the meter — no new switch.
   */
  private readonly balanceLimit = el('small', { class: 'hud-balance-limit' });
  private balanceLimitText = '';
  /** The tick (`balanceTick`): a top-down board, nose up, the edge nearest to tipping lit. `rider=new` only. */
  private readonly tick = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private tickEdge = '';
  /** A brief callout of each manoeuvre (P9), and the one shown last. */
  private readonly callout = el('p', { class: 'hud-callout', attrs: { 'aria-live': 'polite' } });
  private calloutKey = '';
  private showingManeuver = false;
  /** A one-time hint for a riding mechanic (P9). */
  private readonly coach = el('p', { class: 'hud-coach', attrs: { 'aria-live': 'polite' } });
  /**
   * The texts at the top of a ride, one column in this order: the prompt (what to do now), the one-time hint, a room's
   * notice, the button that asks for a turned phone. Each takes the place under the one before, however many lines that has.
   */
  private readonly notes = el('div', { class: 'hud-notes' }, this.coach);
  private readonly top = el('div', { class: 'hud-top' }, this.prompt, this.notes);
  /** The breath after a wipeout, the screen's darkening edges, and the rescues told (the wipeout spec, Part B). */
  private readonly breath = el('div', { class: 'hud-balance hud-breath', attrs: { role: 'meter', 'aria-label': t('hud.breath'), 'aria-valuemin': '0', 'aria-valuemax': '100' } });
  private readonly breathFill = el('div', { class: 'hud-balance-fill' });
  private readonly vignette = el('div', { class: 'hud-vignette', attrs: { 'aria-hidden': 'true' } });
  /** The sprint paddle's reserve (the owner's choices of 2026-10-22): a small bar at the bottom centre, fading out when full. */
  private readonly sprint = el('div', { class: 'hud-sprint', attrs: { role: 'meter', 'aria-label': t('hud.sprint'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-hidden': 'true' } });
  private readonly sprintFill = el('div', { class: 'hud-sprint-fill' });
  private rescuesSeen = -1;
  private edgeHoldsSeen = -1;
  /** The stance readout (the movement-flow spec): the height, and the weight and rotation as a dot on a track. */
  private readonly stance = el('div', { class: 'hud-stance', attrs: { role: 'group', 'aria-label': t('hud.stance') } });
  private readonly stanceLevel = el('span', { class: 'hud-stance-level' });
  private readonly weightDot = el('i');
  private readonly rotateDot = el('i');
  private readonly rotateRow = el('div', { class: 'hud-stance-row' });
  private stanceText = '';
  /** The instruments on trial (`instruments=…`), when the address asks for them. */
  private trial?: Instruments;

  constructor(onPause: () => void) {
    this.balance.append(this.balanceFill);
    this.tick.setAttribute('viewBox', '0 0 10 20');
    this.tick.setAttribute('class', 'hud-balance-tick');
    this.tick.setAttribute('role', 'img');
    this.tick.setAttribute('hidden', '');
    this.tick.innerHTML = '<path class="tick-board" d="M5 1 C8 5 8.500 12 8 19 H2 C1.500 12 2 5 5 1 Z"/>'
      + '<path class="tick-edge tick-left" d="M2 18 C2.500 12 3 6 5 2.500"/>'
      + '<path class="tick-edge tick-right" d="M8 18 C7.500 12 7 6 5 2.500"/>'
      + '<path class="tick-edge tick-nose" d="M3.500 4 L5 1.500 L6.500 4"/>'
      + '<path class="tick-edge tick-tail" d="M2.500 19 H7.500"/>';
    this.breath.append(this.breathFill);
    this.sprint.append(this.sprintFill);
    this.rotateRow.append(el('small', { text: t('hud.stance.rotation') }), el('span', { class: 'hud-track' }, this.rotateDot));
    this.stance.append(this.stanceLevel,
      el('div', { class: 'hud-stance-row' }, el('small', { text: t('hud.stance.weight') }), el('span', { class: 'hud-track' }, this.weightDot)),
      this.rotateRow);
    this.root = el('section', { class: 'ride-hud', attrs: { 'aria-label': t('hud.speed') } },
      this.vignette,
      this.top,
      this.callout,
      el('div', { class: 'hud-readout' },
        el('div', { class: 'hud-balance-group' }, el('div', { class: 'hud-balance-row' }, this.balance, this.tick), this.balanceLimit),
        this.breath,
        el('div', { class: 'hud-speed' }, this.speedValue, this.speedUnit),
        this.stance),
      this.sprint,
      el('button', { class: 'hud-pause', attrs: { type: 'button', 'aria-label': t('hud.pause') }, on: { click: onPause } }, icon(ICONS.pause)));
  }

  /** What else stands in the top column on this screen; left out, it is gone. */
  showInColumn(notice?: HTMLElement, button?: HTMLElement): void {
    this.notes.replaceChildren(this.coach, ...(notice ? [notice] : []));
    this.top.replaceChildren(this.prompt, this.notes, ...(button ? [button] : []));
  }

  /** Other instruments in place of the readout and the sprint's bar (`instruments=…`; instruments.css says where they stand): told all that this display is told, and under its words and Pause. */
  tryInstruments(trial: Instruments): void {
    this.trial?.root.remove();
    this.trial = trial;
    this.vignette.after(trial.root);
  }

  /** The sprint paddle's bar: shown while paddling below full (`showsSprintBar`), its fill the reserve; spent, in the accent colour. */
  private updateSprint(sprint: NonNullable<SurfZoneStatus['ride']>['sprint'] | undefined): void {
    const shown = showsSprintBar(sprint);
    this.sprint.classList.toggle('is-shown', shown);
    this.sprint.setAttribute('aria-hidden', shown ? 'false' : 'true');
    if (!sprint) return;
    const reserve = Math.max(0, Math.min(1, sprint.reserve));
    this.sprintFill.style.transform = `scaleX(${reserve.toFixed(3)})`;
    this.sprint.classList.toggle('is-spent', sprint.spent);
    this.sprint.classList.toggle('is-sprinting', sprint.sprinting);
    this.sprint.setAttribute('aria-valuenow', Math.round(reserve * 100).toString());
  }

  /** The stance readout, while standing and shown: the height asked for, the weight, and the pad's rotation. */
  updateStance(input: RideInput | undefined, standing: boolean, show: boolean): void {
    this.stance.hidden = !show || !standing || !input;
    this.trial?.stance(this.stance.hidden ? undefined : input);
    if (this.stance.hidden || !input) return;
    const { level, weight, rotate } = stanceReadout(input);
    const text = t(`hud.stance.${level}`);
    if (text !== this.stanceText) {
      this.stanceText = text;
      this.stanceLevel.textContent = text;
      this.stance.dataset.level = level;
    }
    // The dots sit on their tracks from 0 (back, left) to 100 % (forward, right).
    this.weightDot.style.left = `${(50 + 50 * weight).toFixed(1)}%`;
    this.rotateRow.hidden = rotate === undefined;
    if (rotate !== undefined) this.rotateDot.style.left = `${(50 + 50 * rotate).toFixed(1)}%`;
  }

  /** `promptOverride`: the Surf School's own line in place of the ride's prompt (spec L2). */
  update(ride: SurfZoneStatus['ride'] | undefined, units: Units, keys: PromptKeys, showBalance = true, coachHint = '', promptOverride?: string, showBreath = false, newRider = false): void {
    this.trial?.update(ride, units, showBalance, showBreath);
    if (this.coach.textContent !== coachHint) this.coach.textContent = coachHint;
    this.coach.hidden = coachHint === '';
    const prompt = promptOverride ?? ridePrompt(ride, keys);
    if (this.prompt.textContent !== prompt) this.prompt.textContent = prompt;
    this.prompt.hidden = prompt === '';
    const standing = ride?.phase === 'standing' || ride?.phase === 'recover';
    const callout = maneuverCallout(standing ? ride.live : undefined, this.calloutKey);
    this.calloutKey = callout.key;
    // A rescue from a hold-down says so where the manoeuvres are called (the first status only counts them).
    const rescues = ride?.rescues ?? 0;
    const notice = this.rescuesSeen < 0 ? { seen: rescues } : heldDownNotice(rescues, this.rescuesSeen);
    this.rescuesSeen = notice.seen;
    if (notice.text) callout.text = notice.text;
    // Held at the window's bounds (the rider's bounds): the hint to head back in, where the manoeuvres are called.
    const holds = ride?.edgeHolds ?? 0;
    const edge = this.edgeHoldsSeen < 0 ? { seen: holds } : edgeNotice(holds, this.edgeHoldsSeen);
    this.edgeHoldsSeen = edge.seen;
    if (edge.text) callout.text = edge.text;
    if (callout.text) {
      // Restart the fade for each new manoeuvre.
      this.showingManeuver = !notice.text && !edge.text;
      this.callout.textContent = callout.text;
      this.callout.classList.remove('is-shown');
      void this.callout.offsetWidth;
      this.callout.classList.add('is-shown');
    } else if (!standing && this.showingManeuver) {
      // Cancel the fade on a wipeout without dismissing rescue or edge notices.
      this.callout.classList.remove('is-shown');
      this.callout.textContent = '';
      this.showingManeuver = false;
    }
    // Written only when they change: the HUD updates every frame.
    const { value, unit } = speedParts(ride?.speed ?? 0, units);
    if (this.speedValue.textContent !== value) this.speedValue.textContent = value;
    if (this.speedUnit.textContent !== unit) this.speedUnit.textContent = unit;
    const came = this.balance.hidden;
    this.balance.hidden = !standing || !showBalance;
    if (standing) {
      const reserve = ride.balance;
      const shown = this.bar.shows(reserve, performance.now(), came || this.root.closest('.is-reduced-motion') !== null);
      this.balanceFill.style.transform = `scaleY(${shown.toFixed(3)})`;
      this.balance.classList.toggle('is-low', reserve < LOW_BALANCE);
      this.balance.setAttribute('aria-valuenow', Math.round(reserve * 100).toString());
    }
    // Step 3.2v: the limit's name under the meter while standing, and the one that let go for as long as the rider is
    // off the board. Written only when it changes, as the rest of the HUD is.
    // `rider=new`: the limit's name moves to the dev tools' readout (`formatPhysicalReadout`), so nothing is drawn here.
    const limitText = underBarLabel(ride, units, showBalance, newRider);
    this.balanceLimit.hidden = limitText === '';
    if (limitText !== this.balanceLimitText) {
      this.balanceLimitText = limitText;
      this.balanceLimit.textContent = limitText;
    }
    this.balanceLimit.classList.toggle('is-broken', !standing && !!ride?.broke);
    const tipEdge = newRider && !this.balance.hidden ? balanceTick(ride) : undefined;
    this.tick.toggleAttribute('hidden', tipEdge === undefined);
    if ((tipEdge ?? '') !== this.tickEdge) {
      this.tickEdge = tipEdge ?? '';
      this.tick.dataset.edge = this.tickEdge;
      this.tick.setAttribute('aria-label', tipEdge ? t('hud.balance.tick', { edge: t(`hud.balance.tick.${tipEdge}`) }) : '');
    }
    const breath = ride?.breath ?? 1;
    this.breath.hidden = !showBreath || ride?.phase !== 'fallen' || breath >= 0.999;
    if (!this.breath.hidden) {
      this.breathFill.style.transform = `scaleY(${Math.max(0, breath).toFixed(3)})`;
      this.breath.classList.toggle('is-low', breath < LOW_BALANCE);
      this.breath.setAttribute('aria-valuenow', Math.round(Math.max(0, breath) * 100).toString());
    }
    this.updateSprint(ride?.sprint);
    const dark = breathVignette(breath).toFixed(2);
    if (this.vignette.style.opacity !== dark) this.vignette.style.opacity = dark;
  }
}
