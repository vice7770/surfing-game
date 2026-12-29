/**
 * The player's actions and the keys and gamepad buttons bound to them (plan P8).
 * Keys are `KeyboardEvent.code` values; buttons are indices in the Gamepad API's
 * standard mapping. Escape and Start always pause and cannot be rebound.
 */
export const ACTIONS = [
  'paddle', 'popUp', 'steerLeft', 'steerRight', 'trimForward', 'trimBack', 'crouch', 'compress', 'snap', 'hand', 'duckDive', 'frontPump', 'backFoot', 'retry', 'camera', 'mute', 'record',
  'callLeft', 'callRight', 'callParty', 'callNice', 'pause',
] as const;
export type Action = (typeof ACTIONS)[number];

/**
 * When an action does anything (spec P9): paddling and the duck-dive lying down
 * (and in the water), trim, crouch, Compress, Snap and the hand standing, the rest
 * always. A key may serve one action per context, so ArrowUp paddles lying down
 * and trims forward standing, Space paddles lying down and compresses standing,
 * and S duck-dives lying down and trims back standing.
 */
export type ActionContext = 'prone' | 'standing' | 'always';
export const ACTION_CONTEXT: Record<Action, ActionContext> = {
  paddle: 'prone', popUp: 'always', steerLeft: 'always', steerRight: 'always',
  trimForward: 'standing', trimBack: 'standing', crouch: 'standing', compress: 'standing', snap: 'standing', hand: 'standing', duckDive: 'prone', frontPump: 'standing', backFoot: 'standing',
  retry: 'always', camera: 'always', mute: 'always', record: 'always', pause: 'always',
  callLeft: 'always', callRight: 'always', callParty: 'always', callNice: 'always',
};

/**
 * The press of the back foot (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`) shares inputs with these two: while it is live and the surfer stands, an input of
 * its own does nothing else (`heldActions`' `taken`). X calls "Party wave!" lying down and waiting; Q is Snap's whenever the press isn't live, so no save changes with the switch.
 */
const sharesWithBackFoot = (a: Action, b: Action): boolean => {
  const other = a === 'backFoot' ? b : b === 'backFoot' ? a : undefined;
  return other === 'callParty' || other === 'snap';
};

/** Whether two actions can be live at once, and so must not share an input. */
export function overlap(a: Action, b: Action): boolean {
  if (sharesWithBackFoot(a, b)) return false;
  const first = ACTION_CONTEXT[a];
  const second = ACTION_CONTEXT[b];
  return first === 'always' || second === 'always' || first === second;
}

/** The one input Snap and the back foot share; any other that Snap has is the player's own choice for it, and stays Snap's alone. */
const SHARED_WITH_SNAP = 'KeyQ';

/** Whether `input` can't be bound to both actions. */
function clash(a: Action, b: Action, input: string | number): boolean {
  if (overlap(a, b)) return true;
  return input !== SHARED_WITH_SNAP && ((a === 'backFoot' && b === 'snap') || (a === 'snap' && b === 'backFoot'));
}

/** Actions the player may rebind: all but pause. */
export const REBINDABLE: readonly Action[] = ACTIONS.filter((action) => action !== 'pause');

export interface Bindings {
  keyboard: Record<Action, string[]>;
  gamepad: Record<Action, number[]>;
}

export const DEFAULT_BINDINGS: Bindings = {
  keyboard: {
    paddle: ['Space', 'ArrowUp'],
    popUp: ['Enter'],
    steerLeft: ['ArrowLeft', 'KeyA'],
    steerRight: ['ArrowRight', 'KeyD'],
    trimForward: ['KeyW', 'ArrowUp'],
    trimBack: ['KeyS', 'ArrowDown'],
    crouch: ['ShiftLeft', 'ShiftRight'],
    // The stances spec: the bottom turn's stance, on the paddle's key standing.
    compress: ['Space'],
    // The snap stance (2026-11-03): the sharp turn off the top, weight on the tail; Q was free.
    snap: ['KeyQ'],
    hand: ['KeyE'],
    // The wipeout spec: S and ↓ duck-dive lying down (they trim back standing).
    duckDive: ['KeyS', 'ArrowDown'],
    // The front pump (step 3.9o, `?frontPump=on`): F was free. It does nothing without the switch.
    frontPump: ['KeyF'],
    // The press of the back foot (`?backFoot=press`), held, on Snap's Q: Snap's without the switch, the press's alone with it (`overlap`).
    backFoot: ['KeyQ'],
    retry: ['KeyR'],
    camera: ['KeyC'],
    mute: ['KeyM'],
    // A video of the ride (the owner, 2026-12-29): V was free. Nothing while the setting is off.
    record: ['KeyV'],
    // Online (N1): the surf calls.
    callLeft: ['Digit1'],
    callRight: ['Digit2'],
    callParty: ['Digit3'],
    callNice: ['Digit4'],
    pause: ['Escape'],
  },
  // C1: the hand on LB (the right thumb trims), so the party call takes X; on the Steam Controller L4 also reaches and R4 also pops up.
  // Layout 4 (the snap stance, 2026-11-03): Snap on RB, the camera from RB to R3 (the right-stick click).
  // An action may have no default button (the left and right calls), and is bound on the Controls screen.
  gamepad: {
    paddle: [7],
    popUp: [0, 18],
    steerLeft: [14],
    steerRight: [15],
    trimForward: [12],
    trimBack: [13],
    crouch: [6],
    compress: [7],
    snap: [5],
    hand: [4, 17],
    // L3 and the D-pad's down (duck-dive-l3, 2026-10-31: LT crouches only, as before the wipeout spec).
    duckDive: [10, 13],
    // The front pump (step 3.9o, `?frontPump=on`; his "Yes, L3", 2026-12-09): L3 standing, as it duck-dives lying down. Nothing without the switch.
    frontPump: [10],
    // The press of the back foot (`?backFoot=press`; the owner, 2026-12-17): X, the party call's whenever he isn't standing, and R5. Nothing without the switch.
    backFoot: [2, 20],
    retry: [3],
    camera: [11],
    mute: [8],
    // Every button has its move already; the player can give one away on the Controls screen.
    record: [],
    // Online, the left and right calls are on 1 and 2 only (duck-dive-l3: L3 is the duck-dive's); rebindable to any button.
    callLeft: [],
    callRight: [],
    callParty: [2],
    callNice: [1],
    pause: [9],
  },
};

const RESERVED_KEY = 'Escape';
const RESERVED_BUTTON = 9;

/** Button names for controllers that share the standard Gamepad API layout. */
export type PadKind = 'standard' | 'steam' | 'dualsense';

// Chromium can expose only Sony's vendor and product IDs. Firefox often
// includes both IDs before the name. The Edge uses a separate product ID.
const DUALSENSE = /DualSense|054c(?:[-:]|\s+Product:\s*)(?:0ce6|0df2)\b/i;

/** One gamepad's state, as plain values (tests build these directly): pressed buttons, how far each is pressed (0–1, for triggers), and the axes. */
export interface PadState {
  /** Which pad this is, stable while it stays connected (`gamepad:<index>`, `steam:<n>`). */
  id?: string;
  kind?: PadKind;
  buttons: readonly boolean[];
  values?: readonly number[];
  axes: readonly number[];
}

/** The highest button index bound: the standard 0–16 and the Steam Controller's extras, 17–21 (spec C1). */
export const MAX_BUTTON = 21;

const padSources = new Set<() => PadState[]>();

/** Add pads the Gamepad API cannot see (the Steam Controller over WebHID, spec C1); returns the undo. */
export function addPadSource(source: () => PadState[]): () => void {
  padSources.add(source);
  return () => { padSources.delete(source); };
}

/** The connected gamepads, read as the standard layout (an unusual one can be rebound), then any added sources' pads. */
export function readPads(source: () => ArrayLike<Gamepad | null> = () => globalThis.navigator?.getGamepads?.() ?? []): PadState[] {
  const pads: PadState[] = [];
  for (const pad of Array.from(source())) {
    if (!pad || !pad.connected) continue;
    const kind = DUALSENSE.test(pad.id) ? 'dualsense' : 'standard';
    pads.push({ id: `gamepad:${pad.index}`, kind, buttons: pad.buttons.map((button) => button.pressed), values: pad.buttons.map((button) => button.value), axes: [...pad.axes] });
  }
  for (const extra of padSources) pads.push(...extra());
  return pads;
}

/** The actions held down on the keyboard and on any gamepad. An input in `taken` is the back foot's alone and holds no other action (`Controls`). */
export function heldActions(keys: ReadonlySet<string>, pads: readonly PadState[], bindings: Bindings, taken?: ReadonlySet<string | number>): Set<Action> {
  const held = new Set<Action>();
  for (const action of ACTIONS) {
    const free = (input: string | number) => !taken?.has(input) || action === 'backFoot';
    if (bindings.keyboard[action].some((code) => keys.has(code) && free(code))
      || pads.some((pad) => bindings.gamepad[action].some((button) => pad.buttons[button] && free(button)))) {
      held.add(action);
    }
  }
  return held;
}

/** How far any pad presses `button`, 0–1: a trigger's travel, or 1 for a pressed button without one. */
export function padValue(pads: readonly PadState[], button: number | undefined): number {
  if (button === undefined) return 0;
  let value = 0;
  for (const pad of pads) value = Math.max(value, pad.values?.[button] ?? (pad.buttons[button] ? 1 : 0));
  return Math.min(1, Math.max(0, value));
}

/** `action`'s inputs on `device` less those another action live in the same context holds (an action new to a saved table). */
export function freeInputs(bindings: Bindings, device: 'keyboard' | 'gamepad', action: Action, candidates?: (string | number)[]): (string | number)[] {
  const table = bindings[device] as Record<Action, (string | number)[]>;
  return (candidates ?? table[action]).filter((input) => !ACTIONS.some((other) => other !== action && clash(action, other, input) && table[other].includes(input)));
}

/** `action`'s inputs as the player sees them. With the press of the back foot on (`backFoot`), a key that Snap shares with it shows as the press's alone; its slot stays empty. */
export function shownInputs(bindings: Bindings, device: 'keyboard' | 'gamepad', action: Action, backFoot: boolean): (string | number | undefined)[] {
  const table = bindings[device] as Record<Action, (string | number)[]>;
  if (!backFoot || action !== 'snap') return table[action];
  return table.snap.map((input) => (table.backFoot.includes(input) ? undefined : input));
}

/** The moves one can ride without: the calls to the others, and the ride's video, which has its button on the screen. Every other move keeps an input that the pad in hand has. */
const SPARE: ReadonlySet<Action> = new Set<Action>(['callLeft', 'callRight', 'callParty', 'callNice', 'record']);

/**
 * Bind `input` to `action`'s `slot`. An input another action live in the same
 * context holds is swapped: that action gets this slot's previous input in its
 * place, so no input does two things at once. Refused (the same object returned)
 * for pause, Escape and Start, and when the swap would leave the other action with
 * nothing bound. `backFoot`: the press of the back foot is on, so the player sees its inputs; without it, what the back foot
 * holds gives way to any other action and stops none.
 */
export function rebind(bindings: Bindings, device: 'keyboard' | 'gamepad', action: Action, slot: 0 | 1, input: string | number, backFoot = false, padKind: PadKind = 'standard'): Bindings {
  if (action === 'pause' || input === (device === 'keyboard' ? RESERVED_KEY : RESERVED_BUTTON)) return bindings;
  const table = bindings[device] as Record<Action, (string | number)[]>;
  // With the press on, an input of Snap's that the back foot has too shows as the back foot's alone: Snap can take it from there, and has none to give in its place.
  const takesBack = backFoot && action === 'snap' && table.backFoot.includes(input);
  const previous = table[action][slot];
  if (previous === input && !takesBack) return bindings;
  const given = backFoot && action === 'snap' && table.backFoot.includes(previous) ? undefined : previous;
  const next: Record<Action, (string | number)[]> = { ...table };
  const own = [...table[action]];
  const ownIndex = own.indexOf(input);
  if (ownIndex >= 0) own[ownIndex] = previous as string | number;
  own[slot] = input;
  next[action] = own.filter((value) => value !== undefined);
  const lastButton = padKind === 'steam' ? MAX_BUTTON : padKind === 'dualsense' ? 17 : 16;
  const usable = (values: (string | number)[]) => values.some((value) => typeof value === 'string' || (value >= 0 && value <= lastButton));
  if (!usable(next[action])) return bindings;
  const others = ACTIONS.filter((other) => other !== action && other !== 'backFoot');
  for (const holder of others) {
    if (!table[holder].includes(input) || !clash(action, holder, input)) continue;
    // Even the old input may still do something in the other context. Check each swap against the ones already made.
    const free = given !== undefined && !table[holder].includes(given) && !others.some((other) => next[other].includes(given) && clash(holder, other, given));
    next[holder] = table[holder].flatMap((value) => value !== input ? [value] : free ? [given] : []);
    if (!SPARE.has(holder) && !usable(next[holder])) return bindings;
  }
  if (action !== 'backFoot') {
    const feet = footFollows(table, next, action, input, previous, given, takesBack);
    if (feet !== table.backFoot) {
      if (backFoot && !usable(feet)) return bindings;
      next.backFoot = feet;
    }
  }
  return { ...bindings, [device]: next };
}

/** The back foot's inputs after another action took `input` and gave `given` away (`previous` is what its slot held): it gives way, and goes along where the call or Snap, which shared the input with it, went. */
function footFollows(table: Record<Action, (string | number)[]>, next: Record<Action, (string | number)[]>, action: Action, input: string | number, previous: string | number | undefined, given: string | number | undefined, takesBack: boolean): (string | number)[] {
  const feet = table.backFoot;
  const shared = feet.includes(input) && table.snap.includes(input);
  const taken = (value: string | number) => ACTIONS.some((other) => other !== 'backFoot' && next[other].includes(value) && clash('backFoot', other, value) && !(other === 'snap' && shared && action !== 'snap'));
  if (feet.includes(input) && (takesBack || clash(action, 'backFoot', input))) {
    const instead = given === undefined || given === input || feet.includes(given) || taken(given) ? [] : [given];
    return feet.flatMap((own) => (own === input ? instead : [own]));
  }
  // What the action gave away went to an action that can't share it with the back foot.
  return previous !== undefined && feet.includes(previous) && taken(previous) ? feet.filter((own) => own !== previous) : feet;
}

const ARROWS: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
const MODIFIERS: Record<string, string> = { Shift: 'Shift', Control: 'Ctrl', Alt: 'Alt', Meta: 'Cmd' };

/** A key code as the player knows it: `R` for KeyR, `↑` for ArrowUp, `Shift` for either Shift. */
export function keyLabel(code: string | undefined): string {
  if (code === undefined) return '—';
  if (ARROWS[code]) return ARROWS[code];
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return letter[1];
  const digit = /^Digit(\d)$/.exec(code);
  if (digit) return digit[1];
  const modifier = /^(Shift|Control|Alt|Meta)(Left|Right)$/.exec(code);
  if (modifier) return MODIFIERS[modifier[1]];
  return code;
}

const BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', 'D-pad↑', 'D-pad↓', 'D-pad←', 'D-pad→', 'Home', 'L4', 'R4', 'L5', 'R5', '···'];
/** The Steam Controller's own names for the standard buttons it labels differently (spec C1). */
const STEAM_NAMES: Record<number, string> = { 8: 'View', 9: 'Menu', 16: 'Steam' };

const PS5_BUTTONS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad↑', 'D-pad↓', 'D-pad←', 'D-pad→', 'PS', 'Touchpad'];

/** Use the pad's own legends and a dash for absent buttons, including Steam-only rear paddles. */
export function buttonLabel(index: number | undefined, kind: PadKind = 'standard'): string {
  if (index === undefined) return '—';
  if (kind === 'dualsense') return PS5_BUTTONS[index] ?? '—';
  return (kind === 'steam' ? STEAM_NAMES[index] : undefined) ?? BUTTONS[index] ?? `Button ${index}`;
}
