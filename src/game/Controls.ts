import type { RideInput } from '../physics/RideSession';
import { heldActions, padValue, readPads, type Action, type Bindings, type PadKind, type PadState } from './Bindings';
import { AxisRamp, keyTurn, SprintPress } from './InputAxes';
import { DEFAULT_STICK, drivingPad, padKey, padSticks, shapeAxis, touched, type StickSettings } from './Sticks';
import type { CallId } from '../net/protocol';
import { devParam } from '../devTools';

/** One frame's paddle, steer and pop-up press, as `input` reads them. */
export interface BoardInput {
  paddle: boolean;
  steer: number;
  getUp: boolean;
}

type BeachDirection = 'left' | 'right' | 'forward' | 'back';

/** What a press of retry, camera and pause does; paddle, pop-up and steer are read through `input`. */
export interface ControlHandlers {
  retry(): void;
  camera(): void;
  pause(): void;
  /** Sound on and off (S1). */
  mute?(): void;
  /** Starts or stops a video of the ride. */
  record?(): void;
  /** A surf call online (N1). */
  call?(call: CallId): void;
}

/** Each call action's call. */
const CALL_OF: Partial<Record<Action, CallId>> = { callLeft: 'left', callRight: 'right', callParty: 'party', callNice: 'nice' };

/** Where the controls listen: the window and the connected pads by default; tests pass stand-ins. */
export interface ControlEnvironment {
  target?: EventTarget;
  pads?: () => PadState[];
  document?: Document;
  /** The stick settings (spec C1): which stick trims, the response and the dead zones; the defaults without. */
  stick?: () => StickSettings;
  /** 'old': the stance keys' ramps cross-fade when one takes over from another, as before stance-handover (`stanceHandoverSwitch`). */
  stanceHandover?: 'old';
  /** Whether the press of the back foot is live on this ride (`?backFoot=press`, `backFootLive`); never without. */
  backFoot?: () => boolean;
  /** Whether rides are recorded: without it the recording's key and button are nobody's, and do nothing. */
  records?: () => boolean;
}

/**
 * The `?stanceHandover=old` dev switch (stance-handover, 2026-11-05): the keyboard's and touch's stance ramps cross-fade
 * when Snap takes over from Compress or the crouch held with it (or hands back to them), as before, the legs rising
 * about 6 cm for 0.3 s in between. Only the local player's keys: the pad's buttons, and the sea, are the same either way.
 */
export function stanceHandoverSwitch(search?: string): { stanceHandover?: 'old' } {
  return devParam('stanceHandover', search)?.trim().toLowerCase() === 'old' ? { stanceHandover: 'old' } : {};
}

const EDITABLE = new Set(['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA']);
/** A trigger's travel below this is at rest, not a press. */
const TRIGGER_REST = 0.05;

const IDLE_RIDE: RideInput = { paddle: false, popUp: false, steer: 0, trim: 0, crouch: 0, compress: 0, snap: 0, hand: false, duckDive: 0, reel: false };
const NO_INPUT: BoardInput = { paddle: false, steer: 0, getUp: false };

/**
 * Keyboard, gamepad and touch input for the ride, through the player's bindings
 * (plan P8). Presses (pop-up, retry, camera, pause) fire once per press; held
 * actions are read each frame. Disabled while a menu is open, holding nothing.
 */
export class Controls {
  private readonly held = new Set<string>();
  /** The keys pressed in the ride and not let go since: a restart at the pool finds them after the loading card has let go of `held`. */
  private readonly down = new Set<string>();
  private readonly lineupKeys = new Set<string>();
  private readonly lineupHeld = new Map<string, { buttons: boolean[]; axes: number[] }>();
  private padHeld = new Set<Action>();
  private padPrevious = new Set<Action>();
  private padSteerValue = 0;
  private padTrimValue = 0;
  private padWalkForward = 0;
  /** The driving pad's left stick, raw (for the run switch's round dead zone). */
  private padStick: { x: number; y: number; kind?: PadKind } = { x: 0, y: 0 };
  private padSwingValue = 0;
  private padLiftValue = 0;
  private padCrouchValue = 0;
  private padCompressValue = 0;
  private padSnapValue = 0;
  private padDuckValue = 0;
  private touchPaddle = false;
  private touchLeft = false;
  private touchRight = false;
  private touchCrouch = false;
  private touchCompress = false;
  private touchSnap = false;
  private readonly beachTouch = new Set<BeachDirection>();
  /** Compress carried over from paddling on Space or RT. Waits for a new press standing. */
  private compressStale = false;
  /** The paddle double-pressed and held, on any device: the sprint paddle (`SprintPress`). */
  private readonly sprintPress = new SprintPress();
  /** Keys held → the ride's axes, ramped (spec P9). */
  private readonly ramps = { steer: new AxisRamp(), trim: new AxisRamp(), crouch: new AxisRamp(), compress: new AxisRamp(), snap: new AxisRamp(), duckDive: new AxisRamp() };
  /** `turnForce`: which way the steering keys ask, and for how long they have, s. */
  private steerHeldWay = 0;
  private steerHeldFor = 0;
  /** The latest ride request, for the hints to see what the player holds. */
  lastRequest: RideInput = { ...IDLE_RIDE };
  private getUpRequested = false;
  /** Step 3.9o: the front pump pressed since the last ride request (taken standing only, `rideRequest`). */
  private frontPumpRequested = false;
  /** `?backFoot=press`: the surfer stands, as the latest ride request said, so the back foot's inputs do nothing else (`takeFootInputs`). */
  private footStands = false;
  /** Its inputs pressed while they were its own. Each stays its own until it is let go, so one held through a fall isn't a call. */
  private readonly footInputs = new Set<string | number>();
  /** Pressed since the last ride request (a tap between two frames still counts); and held over from lying down, where X called: waits for a new press, as `compressStale`. */
  private footTapped = false;
  private footStale = false;
  private readonly footLive: () => boolean;
  private readonly records: () => boolean;
  private active = true;
  /** The device the player last pressed something on, so hints can name its keys or buttons. */
  lastDevice: 'keyboard' | 'gamepad' = 'keyboard';
  /** Which pad was used last, so hints name its buttons as printed on it (spec C1). */
  lastPadKind: PadKind = 'standard';
  /** Updated even in the menus, including when a controller disconnects. */
  connectedPadKind?: PadKind;
  /** The pad whose sticks steer and trim: the one touched last (spec C1). */
  private driving?: string;
  private readonly stick: () => StickSettings;
  /** The deepest stance held wins at once from the keys (stance-handover); false with `stanceHandover: 'old'`. */
  private readonly handover: boolean;
  private readonly pads: () => PadState[];

  constructor(private readonly bindings: () => Bindings, private readonly handlers: ControlHandlers, environment: ControlEnvironment = {}) {
    const target = environment.target ?? globalThis.window;
    this.pads = environment.pads ?? (() => readPads());
    this.stick = environment.stick ?? (() => DEFAULT_STICK);
    this.handover = environment.stanceHandover !== 'old';
    this.footLive = environment.backFoot ?? (() => false);
    this.records = environment.records ?? (() => false);
    target.addEventListener('keydown', (event) => this.keyDown(event as KeyboardEvent));
    target.addEventListener('keyup', (event) => {
      const { code } = event as KeyboardEvent;
      this.down.delete(code);
      this.held.delete(code);
      this.footInputs.delete(code);
      this.lineupKeys.delete(code);
    });
    target.addEventListener('blur', () => {
      this.down.clear();
      this.release();
    });
    const page = environment.document ?? globalThis.document;
    if (page) {
      this.bindTouchButton(page, 'touch-paddle', (held) => { this.touchPaddle = held; });
      this.bindTouchButton(page, 'touch-left', (held) => { this.touchLeft = held; });
      this.bindTouchButton(page, 'touch-right', (held) => { this.touchRight = held; });
      this.bindTouchButton(page, 'touch-crouch', (held) => { this.touchCrouch = held; });
      this.bindTouchButton(page, 'touch-compress', (held) => { this.touchCompress = held; });
      this.bindTouchButton(page, 'touch-snap', (held) => { this.touchSnap = held; });
    }
  }

  get enabled(): boolean {
    return this.active;
  }

  /** Off while a menu is open: everything held is let go, so nothing sticks on return. */
  set enabled(enabled: boolean) {
    this.active = enabled;
    if (!enabled) this.release();
  }

  get input(): BoardInput {
    if (!this.active) return NO_INPUT;
    const keys = heldActions(this.held, [], this.bindings());
    const has = (action: Action) => keys.has(action) || this.padHeld.has(action);
    const digital = Number(has('steerRight') || this.touchRight) - Number(has('steerLeft') || this.touchLeft);
    return {
      paddle: has('paddle') || this.touchPaddle,
      steer: this.padSteerValue !== 0 ? this.padSteerValue : digital,
      getUp: this.getUpRequested,
    };
  }

  setBeachTouch(direction: BeachDirection, held: boolean): void {
    if (held && this.active) this.beachTouch.add(direction);
    else this.beachTouch.delete(direction);
  }

  /** Reuse the player's four directional bindings on land, with touch and pad input. */
  beachAxes(): { right: number; forward: number } {
    if (!this.active) return { right: 0, forward: 0 };
    const keys = heldActions(this.held, [], this.bindings());
    const has = (action: Action, direction: BeachDirection) => keys.has(action) || this.padHeld.has(action) || this.beachTouch.has(direction);
    return {
      right: Number(has('steerRight', 'right')) - Number(has('steerLeft', 'left')) || this.padSteerValue,
      forward: Number(has('trimForward', 'forward')) - Number(has('trimBack', 'back')) || this.padWalkForward,
    };
  }

  /**
   * The ride's request for this frame (spec P9): paddling, the duck-dive and the
   * pop-up key's hold (the reel, in the water) lying down; trim, crouch, Compress,
   * Snap (held, like Compress: the snap stance) and the hand standing; steering always. Keys and touch ramp in and out over
   * RAMP_TIME, so a digital input feels analog; a pad's stick, trigger and buttons pass
   * straight through, in and out (analog-stance, 2026-11-19: a trigger's own travel
   * is what the stance asks for, never a ramp run up behind it). Disabled, every axis ramps back to rest. No device asks for
   * the upper body's rotation: the pad's right stick across swings the camera
   * (`cameraSwing`, the owner, 2026-10-22), so `rotate` stays undefined and the
   * body turns with the ride by itself. `turnForce` (`?turnForce=on`, never in a room, and not from the moment the stick has gone over to the other side until the surfer rides straight): a steering key held standing asks for `keyTurn` and not for the full stick; pad and touch as ever.
   */
  rideRequest(dt: number, standing: boolean, turnForce = false): RideInput {
    const footLive = this.footLive();
    this.footStands = standing && footLive;
    this.takeFootInputs(this.held);
    const keys = this.active ? heldActions(this.held, [], this.bindings(), this.footInputs) : new Set<Action>();
    const has = (action: Action) => this.active && (keys.has(action) || this.padHeld.has(action));
    const touch = (held: boolean) => this.active && held;
    const steerKeys = Number(has('steerRight') || touch(this.touchRight)) - Number(has('steerLeft') || touch(this.touchLeft));
    const trimKeys = standing ? Number(has('trimForward')) - Number(has('trimBack')) : 0;
    /**
     * A stance's key, without the pad's button folded in (analog-stance, 2026-11-19). The pad asks by its own travel
     * below (`padTravel`), so its buttons must not drive these ramps as well: a trigger past TRIGGER_PRESS reads as a
     * plain press too (`tritonProtocol`), and that press ran the ramp up to a full stance behind a quarter-pulled
     * trigger, then held the stance on for RAMP_TIME after it was let go. Keys and touch still ramp (spec P9).
     */
    const onKeys = (action: Action) => this.active && keys.has(action);
    const crouchKeys = standing && (onKeys('crouch') || touch(this.touchCrouch)) ? 1 : 0;
    // Compress takes a press made standing: the paddle's Space or RT held through the pop-up does not compress. The
    // pad's own press counts here (`has`), so a button bound to Compress goes stale through the pop-up like the trigger.
    const compressHeld = has('compress') || touch(this.touchCompress) || (this.active && this.padCompressValue > 0);
    if (!standing) this.compressStale = compressHeld;
    else if (!compressHeld) this.compressStale = false;
    const compressing = standing && !this.compressStale;
    const compressKeys = compressing && (onKeys('compress') || touch(this.touchCompress)) ? 1 : 0;
    // Snap (the snap stance): held standing; Q and RB do nothing lying down, so a press held through the pop-up counts.
    const snapKeys = standing && (onKeys('snap') || touch(this.touchSnap)) ? 1 : 0;
    // The keyboard's duck-dive ramps; a pad's buttons (L3 and the D-pad, at full; an analog trigger if rebound to one) pass straight through.
    const duckKeys = !standing && this.active && keys.has('duckDive') ? 1 : 0;
    const steerTouch = Number(touch(this.touchRight)) - Number(touch(this.touchLeft));
    // Held standing, the same way as in the frame before: for how long.
    this.steerHeldFor = standing && steerKeys !== 0 && steerKeys === this.steerHeldWay ? this.steerHeldFor + Math.max(0, dt) : 0;
    this.steerHeldWay = steerKeys;
    const steer = this.ramps.steer.update(turnForce && standing && steerTouch === 0 ? steerKeys * keyTurn(this.steerHeldFor) : steerKeys, dt);
    const trim = this.ramps.trim.update(trimKeys, dt);
    // Switching from crouch starts Compress at the current input ramp, avoiding a delayed turn request.
    if (compressKeys) this.ramps.compress.raise(this.ramps.crouch.value);
    // The deepest stance held wins (the owner, 2026-11-05: hold Compress, press Snap on top, let Compress go). Snap, which
    // wins over Compress and the crouch held with it, starts at their ramp; let go with either still held, it hands back
    // to them at once. Cross-faded, the 0.2 s ramps asked half the depth at their crossing: the legs rose about 6 cm for
    // 0.3 s and the weight came forward between the two stances. The pad's buttons pass straight through already.
    if (this.handover) {
      const compressHeld = compressing && (compressKeys > 0 || (this.active && this.padCompressValue > 0));
      const crouchHeld = crouchKeys > 0 || (standing && this.active && this.padCrouchValue > 0);
      if (snapKeys) {
        const held = Math.max(this.ramps.compress.value, this.ramps.crouch.value, compressHeld ? this.padCompressValue : 0, crouchHeld ? this.padCrouchValue : 0);
        this.ramps.snap.raise(held);
      } else if (compressHeld || crouchHeld) {
        if (compressHeld) this.ramps.compress.raise(this.ramps.snap.value);
        if (crouchHeld) this.ramps.crouch.raise(this.ramps.snap.value);
        this.ramps.snap.reset();
      }
    }
    const crouch = this.ramps.crouch.update(crouchKeys, dt);
    const compress = this.ramps.compress.update(compressKeys, dt);
    const snap = this.ramps.snap.update(snapKeys, dt);
    const duck = this.ramps.duckDive.update(duckKeys, dt);
    const pad = this.active;
    const paddle = !standing && (has('paddle') || touch(this.touchPaddle));
    // Step 3.9o: the front pump's press, once, standing only (L3 duck-dives lying down); the field only on a press.
    const frontPump = standing && this.active && this.frontPumpRequested;
    this.frontPumpRequested = false;
    // `?backFoot=press`: held, from a press made standing; the field only with it.
    const footHeld = has('backFoot');
    if (!standing) this.footStale = footHeld;
    else if (!footHeld) this.footStale = false;
    const backFoot = this.footStands && this.active && !this.footStale && (footHeld || this.footTapped);
    this.footTapped = false;
    this.lastRequest = {
      paddle,
      sprint: this.sprintPress.update(paddle, dt),
      popUp: this.active && this.getUpRequested,
      steer: pad && this.padSteerValue !== 0 ? this.padSteerValue : steer,
      trim: standing && pad && this.padTrimValue !== 0 ? this.padTrimValue : trim,
      // The pad asks by its travel, as the sticks above do: holding a quarter-pulled trigger asks for a quarter of the
      // stance, and letting it go asks for none at once. Nothing on the pad falls through to the key's ramp.
      crouch: standing && pad && this.padCrouchValue > 0 ? this.padCrouchValue : crouch,
      compress: compressing && pad && this.padCompressValue > 0 ? this.padCompressValue : compress,
      snap: standing && pad && this.padSnapValue > 0 ? this.padSnapValue : snap,
      hand: standing && has('hand'),
      duckDive: standing ? 0 : pad && this.padDuckValue > 0 ? this.padDuckValue : duck,
      reel: !standing && has('popUp'),
      ...(frontPump ? { frontPump: true } : {}),
      ...(backFoot ? { backFoot: true } : {}),
    };
    return this.lastRequest;
  }

  /**
   * The camera's swing asked for this frame (the owner, 2026-10-22): the driving pad's right stick across, −1 to 1
   * after its dead zone and response, positive right; in every stage, lying down, standing or in the water. Nothing
   * while a menu is open; the keyboard and touch have none.
   */
  get cameraSwing(): number {
    return this.active ? this.padSwingValue : 0;
  }

  /**
   * The camera's lift asked for this frame (the owner, 2026-12-14): the driving pad's right stick up and down with trim
   * on the left stick, −1 to 1 after its dead zone and response, positive up; in every stage. Nothing with trim on the
   * right stick (its up and down trim), while a menu is open, or on the keyboard and touch.
   */
  get cameraLift(): number {
    return this.active ? this.padLiftValue : 0;
  }

  /**
   * `?beachWalk=run` (beach run round 2): the walk's direction and pace on land, as one vector whose length is the
   * pace (0-1). A pad's left stick gives it continuously, from its tilt past a round dead zone (the player's dead zone
   * and response, measured on the stick's whole tilt, so a diagonal is as fast as straight ahead): a slow walk, a walk,
   * a jog, a run at full tilt. The keys, the D-pad and touch walk at `walkPace`; holding the crouch binding (Shift, or
   * LT) runs, since crouching does nothing on the beach.
   */
  beachMove(walkPace: number): { right: number; forward: number; run: boolean } {
    if (!this.active) return { right: 0, forward: 0, run: false };
    const keys = heldActions(this.held, [], this.bindings());
    const has = (action: Action) => keys.has(action) || this.padHeld.has(action);
    const run = has('crouch');
    const digitalRight = Number(has('steerRight') || this.beachTouch.has('right')) - Number(has('steerLeft') || this.beachTouch.has('left'));
    const digitalForward = Number(has('trimForward') || this.beachTouch.has('forward')) - Number(has('trimBack') || this.beachTouch.has('back'));
    if (digitalRight !== 0 || digitalForward !== 0) {
      const pace = (run ? 1 : walkPace) / Math.hypot(digitalRight, digitalForward);
      return { right: digitalRight * pace, forward: digitalForward * pace, run };
    }
    const x = this.padStick.x;
    const y = this.padStick.y;
    const tilt = Math.hypot(x, y);
    const settings = this.stick();
    const deadzone = this.padStick.kind === 'steam' ? settings.deadzoneSteam : settings.deadzoneGamepad;
    if (tilt <= deadzone) return { right: 0, forward: 0, run };
    const pace = shapeAxis(Math.min(1, tilt), deadzone, settings.stickResponse);
    return { right: x / tilt * pace, forward: -y / tilt * pace, run };
  }

  requestGetUp(): void { this.getUpRequested = true; }
  consumeGetUp(): void { this.getUpRequested = false; }

  /** A solo pool restart discards the previous ride's inputs, even while the player is still holding them. */
  resetPoolLineup(): void {
    for (const code of this.down) this.lineupKeys.add(code);
    this.release();
    this.compressStale = false;
    for (const ramp of Object.values(this.ramps)) ramp.reset();
    this.lastRequest = { ...IDLE_RIDE };
    this.lineupHeld.clear();
    const settings = this.stick();
    this.pads().forEach((pad, index) => {
      const deadzone = pad.kind === 'steam' ? settings.deadzoneSteam : settings.deadzoneGamepad;
      const axes = pad.axes.map(value => Math.abs(value) > deadzone ? Math.sign(value) : 0);
      const buttons = pad.buttons.map((pressed, i) => pressed || (pad.values?.[i] ?? 0) >= TRIGGER_REST);
      if (buttons.some(Boolean) || axes.some(Boolean)) this.lineupHeld.set(padKey(pad, index), { buttons, axes });
    });
  }

  /** Accept other buttons immediately, and each old stick axis once it centres or reverses. */
  private freshPads(pads: PadState[]): PadState[] {
    if (!this.lineupHeld.size) return pads;
    const settings = this.stick();
    for (const key of this.lineupHeld.keys()) {
      if (!pads.some((pad, index) => padKey(pad, index) === key)) this.lineupHeld.delete(key);
    }
    return pads.map((pad, index) => {
      const key = padKey(pad, index);
      const held = this.lineupHeld.get(key);
      if (!held) return pad;
      const deadzone = pad.kind === 'steam' ? settings.deadzoneSteam : settings.deadzoneGamepad;
      const axes = pad.axes.map((value, i) => {
        if (value * held.axes[i] > deadzone) return 0;
        held.axes[i] = 0;
        return value;
      });
      const buttons = pad.buttons.map((pressed, i) => {
        if (!pressed && (pad.values?.[i] ?? 0) < TRIGGER_REST) held.buttons[i] = false;
        return pressed && !held.buttons[i];
      });
      const values = pad.values?.map((value, i) => held.buttons[i] ? 0 : value);
      if (!held.buttons.some(Boolean) && !held.axes.some(Boolean)) this.lineupHeld.delete(key);
      return { ...pad, axes, buttons, values };
    });
  }

  /** Read the gamepads once a frame: new presses fire, held buttons are kept, and the pad touched last drives the sticks. */
  poll(): void {
    const pads = this.freshPads(this.pads());
    for (const input of this.footInputs) if (typeof input === 'number' && !pads.some((pad) => pad.buttons[input])) this.footInputs.delete(input);
    this.takeFootInputs(undefined, pads);
    const now = this.asked(new Set(), pads);
    this.driving = drivingPad(pads, this.driving);
    const pad = pads.find((pad, index) => padKey(pad, index) === this.driving);
    this.connectedPadKind = pad?.kind;
    if (pad && touched(pad)) {
      this.lastDevice = 'gamepad';
      this.lastPadKind = pad.kind ?? 'standard';
    }
    if (this.active) {
      for (const action of now) if (!this.padPrevious.has(action)) this.press(action);
      // Whoever just called with the back foot's button, and stands by the time the ride asks, hasn't pressed the back foot.
      if (now.has('callParty') && !this.padPrevious.has('callParty') && now.has('backFoot')) this.footStale = true;
      this.padHeld = now;
      const settings = this.stick();
      const sticks = padSticks(pad, settings);
      this.padSteerValue = sticks.steer;
      this.padTrimValue = sticks.trim;
      const deadzone = pad?.kind === 'steam' ? settings.deadzoneSteam : settings.deadzoneGamepad;
      this.padWalkForward = shapeAxis(-(pad?.axes[1] ?? 0), deadzone, settings.stickResponse);
      this.padStick = { x: pad?.axes[0] ?? 0, y: pad?.axes[1] ?? 0, kind: pad?.kind };
      this.padSwingValue = sticks.swing;
      this.padLiftValue = sticks.lift;
      // LT by default: a trigger, so its travel is the depth asked for.
      this.padCrouchValue = this.padTravel(pads, 'crouch');
      this.padCompressValue = this.padTravel(pads, 'compress');
      // RB by default (a button: 1 pressed); a trigger rebound to it presses by its travel.
      this.padSnapValue = this.padTravel(pads, 'snap');
      // L3 and the D-pad's down by default (duck-dive-l3), both plain buttons; a trigger rebound to either by its travel.
      this.padDuckValue = this.padTravel(pads, 'duckDive');
    }
    this.padPrevious = now;
  }

  /**
   * How far the pad asks for `action`, 0–1: the furthest of every button bound to it, so a second slot asks as well as
   * the first. A plain button reads 1 held and 0 let go; a trigger reads its travel, and one resting just off its stop
   * counts as nothing (the Steam Controller reports raw travel, and a few hundredths once compressed a little).
   */
  private padTravel(pads: readonly PadState[], action: Action): number {
    const value = Math.max(0, ...this.bindings().gamepad[action].map((button) => (action !== 'backFoot' && this.footInputs.has(button) ? 0 : padValue(pads, button))));
    return value < TRIGGER_REST ? 0 : value;
  }

  private keyDown(event: KeyboardEvent): void {
    const tag = (event.target as Element | null)?.tagName;
    // A form control keeps its own keys, except the pause key, so Esc always pauses the Wave Lab.
    if (tag && EDITABLE.has(tag) && !this.bindings().keyboard.pause.includes(event.code)) return;
    this.lastDevice = 'keyboard';
    if (!this.active) return;
    this.down.add(event.code);
    this.takeFootInputs(new Set([event.code]));
    const actions = this.asked(new Set([event.code]), []);
    if (actions.size > 0 || event.code === 'Space') event.preventDefault();
    // A held key can keep auto-repeating after its original press was cleared by a restart.
    if (event.repeat && this.lineupKeys.has(event.code)) return;
    this.lineupKeys.delete(event.code);
    if (!event.repeat && !this.held.has(event.code)) for (const action of actions) this.press(action);
    this.held.add(event.code);
  }

  /** `?backFoot=press`: while the surfer stands, an input of the back foot's that is down is the back foot's alone until it is let go. Without the press live, nothing. */
  private takeFootInputs(codes?: ReadonlySet<string>, pads: readonly PadState[] = []): void {
    if (!this.footStands) return;
    const { keyboard, gamepad } = this.bindings();
    for (const code of keyboard.backFoot) if (codes?.has(code)) this.footInputs.add(code);
    for (const button of gamepad.backFoot) if (pads.some((pad) => pad.buttons[button])) this.footInputs.add(button);
  }

  /** The moves these inputs ask for. */
  private asked(keys: ReadonlySet<string>, pads: readonly PadState[]): Set<Action> {
    const actions = heldActions(keys, pads, this.bindings(), this.footInputs);
    if (!this.records()) actions.delete('record');
    return actions;
  }

  private press(action: Action): void {
    if (action === 'popUp') this.getUpRequested = true;
    else if (action === 'frontPump') this.frontPumpRequested = true;
    else if (action === 'backFoot') {
      this.footTapped = this.footStands;
      if (this.footStands) this.footStale = false;
    }
    else if (action === 'retry') this.handlers.retry();
    else if (action === 'camera') this.handlers.camera();
    else if (action === 'pause') this.handlers.pause();
    else if (action === 'mute') this.handlers.mute?.();
    else if (action === 'record') this.handlers.record?.();
    else if (CALL_OF[action]) this.handlers.call?.(CALL_OF[action]);
  }

  private release(): void {
    this.held.clear();
    this.sprintPress.reset();
    this.padHeld = new Set();
    this.padSteerValue = 0;
    this.padTrimValue = 0;
    this.padWalkForward = 0;
    this.padStick = { x: 0, y: 0 };
    this.padSwingValue = 0;
    this.padLiftValue = 0;
    this.padCrouchValue = 0;
    this.padCompressValue = 0;
    this.padSnapValue = 0;
    this.padDuckValue = 0;
    this.touchPaddle = false;
    this.touchLeft = false;
    this.touchRight = false;
    this.touchCrouch = false;
    this.touchCompress = false;
    this.touchSnap = false;
    this.beachTouch.clear();
    this.getUpRequested = false;
    this.frontPumpRequested = false;
    this.footTapped = false;
    // Keys come back with a new press; a pad's buttons are read every frame (`poll`).
    for (const input of this.footInputs) if (typeof input === 'string') this.footInputs.delete(input);
  }

  private bindTouchButton(page: Document, id: string, setHeld: (held: boolean) => void): void {
    const button = page.getElementById(id);
    if (!button) return;
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      setHeld(true);
      button.classList.add('is-held');
    });
    const release = () => {
      setHeld(false);
      button.classList.remove('is-held');
    };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  }
}
