import type { Quaternion } from 'three';
import type { BoardBody } from './BoardBody';
import { createWaterSample, type SurfWater } from './SurfWater';
import { WaveFrameGauge, type WaveFrame } from './waveFrame';

/**
 * **The Snap in the rhythm of the surfers in the clips** (`AttachedRiderOptions.snapMove: 'rhythm'`, the `?snapMove=rhythm` dev switch; `docs/research/stability/top-turn/README.md`, "The Snap in the rhythm of the turn"):
 * bent in the low turn, long and upright on the climb, bent again as the board comes round at the top. The button only says when; the balance the surfer rides with otherwise rides the Snap too, where the older one took over
 * for as long as Snap was held (`WaterBalance.snapping`).
 *
 * **Pressed on the climb** the lean comes out of the turn (`climb`) and the legs come up. **With the stick over to the other side the turn is thrown:** the body is taken over the quick way (`AttachedRider.acrossStep`), the legs fold
 * to the depth of Low, and the lean over the new side is deep whatever the stick says (`lean`). All of it lasts as long as the button and the stick are held; the moment of both is the player's.
 *
 * **A stick that still holds the low turn throws nothing** (`turned`): it has to be in the middle or on the other side first. Until then the surfer stays long and nearly upright, however far the lean has come out under it.
 * The low turn is the one that takes the nose up the wave (`up`), whatever came before it: that side never throws, the turn just begun or long under way. Until the water has told that side, it is the side of the first turn the surfer
 * leaned into (`low`), and before that of the turn the stick asks for now. A stick over to the other side throws at once however late the button comes, the surfer still over the old side, upright or in the turn back already.
 *
 * **From the button on the hips go back** toward the rear foot (`place`), as the surfers in the clips stand when the wall meets the board: it slows the board, and a surfer in the middle of it has to press the nose down in front of themselves,
 * which holds the board in the wave. At the throw the legs say how much of the way it stays (`weigh`): all of it on long legs, `bent` of it on legs as deep as Low, for a low surfer so far back falls over the tail. That share stays, whatever
 * the legs do then, and the hips come home when the Snap is let go.
 *
 * **`light`** (`'light'`): while the body goes over the new side the legs fold just so fast that the feet carry only a share of the weight (`carries`), as the surfers in the clips do, whose feet are nearly empty while the board comes
 * round. A loaded board that turns pushes the feet back under the body and holds it up. The turn is quicker with it, and more of the surfers are down within the second after.
 *
 * **From a straight line** (`line`; `?snapLine=free|throw`, `docs/research/stability/top-turn/README.md`): pressed by a surfer who runs straight to the beach now (`beach`) and leans less than LOW_TURN, whatever turns came before, no side is
 * up the wave until the button is let go. It takes no lean away from the stick (`climb`). `throw`: and the stick throws to its own side, whichever that is, if the surfer was `fit` for it when the stick last lay at rest: the
 * bar out of the red, the legs bent as in Crouch or deeper, and fast enough to come up again from the throw's lean (`AttachedRider.fitToThrow`). For any other the button does nothing (`idle`) and the turn is the stick's own: a
 * slow surfer or one on long legs falls into the throw, and a slow one also with the hips back alone. The bar falls as the stick goes over, so a button that comes a moment later finds it red on a healthy surfer too. The stick rests
 * under half, once it has gone no further out for STICK_RESTS. **A throw once begun is one whole move** (THROW_LASTS), however short the press: let go in its light moment, a surfer on a fast board came down hard on a board that was
 * still flat, and that threw them off (Big, a tap of 0.25 s and the stick held on: 7 of 20 up a second later, 18 of 20 so). The stick still ends it at once.
 * Along the wave, on the climb and in a low turn the Snap is as without it, to the last digit.
 */
const DEG = 180 / Math.PI;
/** `climb`: the lean asked at most from the button on, the stick not over yet, rad; `lean`: the lean asked over the new side at least, rad; `back`: how far the hips go toward the tail on long legs, m (the rear foot stands 0.315 behind the feet's middle), and `bent`: the share of it with the legs as deep as Low. */
export const SNAP_MOVE = { climb: 12 / DEG, lean: 50 / DEG, back: 0.18, bent: 1 / 3 };
/** `light`: the share of the weight on the feet from upright on, the lean over the new side it lasts to, rad, and how deep the legs fold for it at most, m from the riding stance. */
export const SNAP_LIGHT = { share: 0.35, until: 30 / DEG, depth: 0.38 };
/** The hips follow as a spring without a swing, there and home, 1/s, as with the press of the back foot. */
const FOLLOWS = 9;
/** The stick is over from here; and the turn is on until it is nearer the middle than STICK_HOME. */
const STICK_OVER = 0.5;
const STICK_HOME = 0.05;
/** A stick that has gone no further out for so long, s, lies at rest. On its way out it stands still for up to three steps, for a picture holds as many. */
const STICK_RESTS = 0.1 - 1e-9;
/** A throw from a straight line lasts at least so long with the stick out, s: a turn at the top in the owner's clips from its highest nose to 45 degrees below, in the middle (0.27 to 0.65 s; `stability/top-turn/README.md`). */
const THROW_LASTS = 0.4;
/** Leaned further than this, rad, to the stick's side and up the wave, the surfer is in the low turn. */
const LOW_TURN = 10 / DEG;

export class SnapMove {
  /** The button, 0–1. */
  held = 0;
  /** The turn is thrown and still on: the side the stick is over to, −1 or 1; 0 before it. */
  side = 0;
  /** The side of the stick that holds the low turn, and throws no Snap until it has left it. 0: none. */
  private turned = 0;
  /** The side of the first turn the surfer leaned into, −1 or 1; 0 before it. */
  protected low = 0;
  /** `line`: pressed on a straight line, until the button is let go. A throw from it leans no deeper than the surfer comes up from (`TurnForce.comesUp`). */
  straight = false;
  /** The stick on the step before, for how long it has gone no further out, s, and whether it lay at rest; and the surfer was fit for a throw when it last did, or went over the middle. */
  protected was = 0;
  private stays = 0;
  private rests = true;
  private ready = true;
  /** How far down the button has been since it was pressed, 0–1, and for how long the throw is on, s. */
  private most = 0;
  private lasts = 0;
  /** Where the hips are asked, m from where they stand without the Snap (− toward the tail), and how fast they go there, m/s. */
  place = 0;
  pace = 0;
  /** The share of `back` this Snap goes: all of it until the throw, then what the legs were at it; and whether it has been thrown since it was pressed. */
  private share = 1;
  private thrown = false;
  /** How deep the legs are asked to fold, 0–1 of Low's depth, beside the stance the player holds: the deeper of the two counts. */
  fold = 0;
  /** The lean asked over the new side at least, rad. */
  lean = 0;
  /** The lean asked at most on the climb, rad; Infinity: the stick's own. */
  climb = Infinity;
  /** SNAP_MOVE, for the bench to set. */
  its = SNAP_MOVE;

  constructor(private readonly light = false, readonly line?: 'free' | 'throw' | 'always') {}

  /** `line: 'throw'`: pressed on a straight line by a surfer who isn't fit for the throw: the button does nothing, and the turn is the stick's own. A press that has thrown is none, to its end. */
  get idle(): boolean { return this.straight && !this.ready && this.side === 0 && !this.thrown; }

  /** Whether there is a throw that asks for a surfer fit for it: the one straight to the beach. */
  get asksFit(): boolean { return this.line === 'throw'; }

  /**
   * One step, `dt` s long: the button at `held`, 0–1, the stick, −1 to 1, and the surfer's lean, rad, + to the side a + stick leans to; `able`: they stand on the board and have come up from the pop-up; `up`: the side of the stick, −1 or 1, on which a
   * turn takes the nose up the wave, 0 as long as that isn't known, and then the first turn counts as the low one; `beach`: the nose points straight to the beach; `fit`: the surfer as the step before left them can take a throw from a straight line; `own`: how deep a stance the player asks for, m.
   */
  step(dt: number, held: number, steer: number, lean: number, able: boolean, up = 0, beach = false, fit = true, _own = 0, _fast = false, _speed = 0): void {
    const before = this.held, far = Math.abs(steer);
    this.held = able ? Math.max(0, Math.min(1, held)) : 0;
    this.lasts = this.straight && this.side !== 0 && able && steer * this.side > STICK_HOME ? this.lasts + dt : 0;
    if (this.lasts > 0 && this.lasts < THROW_LASTS) this.held = Math.max(this.held, this.most);
    this.most = this.held <= 0 ? 0 : Math.max(this.most, this.held);
    const out = Math.abs(steer) >= STICK_OVER ? Math.sign(steer) : 0, leans = able && Math.abs(steer) > STICK_HOME && Math.sign(steer) * lean >= LOW_TURN;
    if (this.low === 0 && leans) this.low = Math.sign(steer);
    const rises = up || this.low || out;
    if (this.held <= 0) this.straight = false;
    else if (before <= 0) this.straight = this.line !== undefined && beach && Math.abs(lean) < LOW_TURN;
    if (steer * this.turned <= STICK_HOME) this.turned = 0;
    if (this.held <= 0 || steer * this.side < 0 || (this.side !== 0 && Math.abs(steer) <= STICK_HOME)) this.side = 0;
    if (this.side === 0 && leans && Math.sign(steer) !== -rises) this.turned = Math.sign(steer);
    if (this.rests || steer * this.was < 0) this.ready = fit;
    if (this.straight) { if (this.asksFit && this.ready && this.side === 0) this.side = out; }
    else if (this.held > 0 && this.side === 0 && out !== 0 && out !== rises && out !== this.turned) this.side = out;
    this.fold = this.side === 0 ? 0 : this.held;
    this.lean = this.fold * this.its.lean;
    this.climb = this.held > 0 && this.side === 0 && !this.straight ? this.its.climb : Infinity;
    const reached = steer * this.was < 0 ? 0 : Math.abs(this.was);
    this.stays = far > reached ? 0 : this.stays + dt;
    this.rests = far <= STICK_HOME || (far < STICK_OVER && this.stays >= STICK_RESTS);
    this.was = steer;
  }

  /** The Snap as the drawing is told of it, 0–1: once the turn is thrown, for on the climb the surfer comes up long. */
  get shown(): number { return this.side === 0 ? 0 : this.held; }

  /** `light`: the share of the body's weight the feet are to carry now, the surfer leaning by `lean`, rad; 0: nothing asked. */
  carries(lean: number): number { return this.light && this.side !== 0 && this.side * lean >= 0 && this.side * lean <= SNAP_LIGHT.until ? SNAP_LIGHT.share : 0; }

  /** `light`: how deep the legs fold for that at most, m, the stance the player holds being `own` deep. */
  deepest(_own: number): number { return SNAP_LIGHT.depth; }

  /** How much of the throw's pace the body gives, 0–1: here all of it. */
  get given(): number { return 1; }

  /** What the balance asks of the hips' twist, N m, the shoulders turned by `turn` against them: here as it is. */
  winds(asks: number, _turn: { angle: number; rate: number }): number { return asks; }

  /** The stick as the surfer hears it on this step, the player's at `steer`: here as it is. */
  hears(steer: number): number { return steer; }

  /** The hips' way toward the tail and home, over `dt` s; `long`: how long the legs are, 1 as they stand, 0 as deep as Low. */
  weigh(dt: number, long = 1): void {
    if (this.held <= 0) this.thrown = false;
    else if (!this.thrown) { this.thrown = this.side !== 0; this.share = this.thrown ? this.its.bent + (1 - this.its.bent) * Math.max(0, Math.min(1, long)) : 1; }
    const goal = this.idle ? 0 : -this.held * this.its.back * this.share;
    if (goal === 0 && Math.abs(this.place) < 0.001 && Math.abs(this.pace) < 0.01) { this.place = 0; this.pace = 0; return; }
    this.pace += (FOLLOWS * FOLLOWS * (goal - this.place) - 2 * FOLLOWS * this.pace) * dt;
    this.place += this.pace * dt;
  }

  clear(): void { this.held = 0; this.side = 0; this.turned = 0; this.low = 0; this.straight = false; this.was = 0; this.stays = 0; this.rests = true; this.most = 0; this.lasts = 0; this.fold = 0; this.lean = 0; this.climb = Infinity; this.place = 0; this.pace = 0; this.share = 1; this.thrown = false; }
}

/** `LineSnap`: how long a throw lasts, s; how long before the stick goes out the bar and the stance are read, s; for how long a press is still heard with the button up again, s (what follows sooner than a hand answers what it sees was meant as one movement, `docs/research/timing/README.md`);
 * by how much of the furthest it was the stick comes back to be let go: a key does that in its first two steps home, a thumb that trembles or eases a turn doesn't; and by how much, 0–1, a stick comes back within how long, s, that is on its way home: a key by 0.083 in each step of 1/60 s, a thumb that eases into the change of sides by that much in three, and one picture holds up to three steps;
 * how deep a stance is bent enough for the plain throw on a fast board, m: `throw`'s own line, Crouch's depth less ACROSS_BENT (`AttachedRider.fitToThrow`); for a taller surfer there: how far the hips wind the shoulders up at most, rad (from Low and Crouch they
 * go to 29 degrees by themselves, from Mid to 47 of the 50 there are, and then nothing is left to steer with), and up to what speed through the water they are thrown whole and from which not at all, m/s: on the recorded sea right after the stand Medium runs at 8.7 to 10.5,
 * where it holds, Big at 11.7 to 13.2, where it throws the surfer off. A tall body leans at its own pace, and the lean the turn asks for grows with the square of the speed;
 * how much deeper than the stance they hold the surfer's legs fold for the light moment, m: what is left of SNAP_LIGHT.depth from Low, 0.30 deep, for the further the body drops the harder it lands;
 * how far the button goes down and up again, of its way, for a new press: a key let go for 0.04 s does that on its ramp, a finger that lies on a trigger doesn't;
 * in what time the stick goes all its way out at most where the surfer hears more of it than the player holds, s: a key's (`RAMP_TIME` of `src/game/InputAxes.ts`);
 * and how long a body leans to one side to be in a turn, s: on the recorded sea a change of side under that turns further with the line's throw, a longer one with the Snap above (`stability/top-turn/README.md`). */
export const LINE_SNAP = { lasts: THROW_LASTS, before: 0.15, heard: 0.2, back: 0.2, comes: 0.05, within: 0.05, bent: 0.135, wound: 30 / DEG, whole: 10.5, none: 11.7, sinks: 0.08, again: 0.2, out: 0.2, turn: 0.4 };

/**
 * **The Snap that always answers on a straight line** (`snapLine: 'always'`; `docs/research/stability/top-turn/README.md`, "The Snap that always answers"). The line is a nose within 30 degrees of the way the wave travels (`beach`), whatever the body leans.
 * There the button never takes a lean away and does nothing by itself; with the stick out the turn is thrown to the stick's side, whichever of the two comes first and however late the button comes.
 * **One throw for one push of the stick.** A push begins past a half and ends once the stick has come back by `back` of the furthest it was in it (`over`, `far`); the next one begins from under a half, or on the other side. A second press in the same push does nothing.
 * A stick on its way out throws at once. One that stands first shows for `within` s after the press that it isn't about to be let go: whoever changes sides presses the button with that.
 * The throw begins as soon as the body leans less than LOW_TURN to the other side; until then the press waits, as long as button and stick are held. A balance bar in the red forbids it, as it stood `before` s before the push, for the stick itself takes the bar down:
 * then that push has no throw at all. The throw is one whole move, tapped, held or pressed half down; the stick back in the middle ends it.
 * On a board fast enough for `throw` (about 26 km/h) a surfer who stands less bent than Crouch (`tall`) is thrown with the shoulders held to `wound`; from `whole` to `none` less and less of the throw is given (`part`: of the lean, its pace, the drop and the hips), and from there on the turn is the stick's alone:
 * a tall body thrown at 40 km/h stands on the sole's edge after 0.6 s, and the board rolls back under it. Each is told once, as the throw begins.
 * **Snap held with the stick means the whole turn** (`hears`): from the throw on, and after it as long as the button is down and that push lasts, the furthest the player has it out counts as all the way. A steering key asks for three
 * quarters of the stick (`KEY_TURN`), and the turn after the throw would be weaker than without the button. A stick pushed all the way is heard as it is, to the last digit.
 * **A body that has leaned LOW_TURN or more for `turn` s to the side up the wave is in the turn the Snap above throws out of, and that is no straight line** (`bends`). With the stick in the middle or out to the other side the Snap above hears the button at once there, one that was down from before too, without a wait and without the bar, and keeps it until it is let go (`theirs`). Not one that has thrown from the line (`gave`): that is the line's until it is let go, also in the turn it made itself. With the stick still out to that side, or out to the side up the wave again, where the Snap above never throws, it is the line's, and off the line spent like every other of those: the button never makes the stick's own turn a weaker one.
 * Off the line a press that was down on it is spent but for one thing: the stick out to the other side than the turn that left the line (`turn`). From then on the Snap above hears the button; one that has thrown from the line only with a surfer bent as in Crouch on a board fast enough for `throw`, as `throw` asks it, else it is no button until it is let go. And the Snap above hears every press made off the line, to the last digit.
 * `held`, `side`, `fold`, `lean` and `climb` are what the surfer does: with a button that does nothing they are those of no button.
 */
export class LineSnap extends SnapMove {
  /** LINE_SNAP, for the bench to set. */
  itsLine = LINE_SNAP;
  /** The side thrown to from the line, −1 or 1, and for how long yet, s; 0: no such throw. */
  private throws = 0;
  private left = 0;
  /** The side last thrown to, as long as the button and that stick are held: the drawn surfer stays in the Snap for the turn it began. */
  private shows = 0;
  /** This one is a tall surfer's on a fast board; and how much of the throw it is, 0–1. */
  private tall = false;
  private part = 1;
  /** The press is the line's: made on it, or held onto it; until the button has been up for `heard`. And the side of the turn that left the line with it (the lean’s as long as the push still waits for its throw), until the push is over and the water has told the same side: up the wave, for from straight to the beach every turn goes up it. */
  private own = false;
  private turn = 0;
  /** For how long the body has leaned LOW_TURN or more to the same side, s, with the lean's sign, as a push to the other side finds it: that push itself adds none; and whether the press was made, or held on, in the turn up the wave: then it is the Snap above's until it is over, or the stick is out to that side again. */
  private leant = 0;
  private theirs = false;
  /** This press has thrown from the line. */
  private gave = false;
  /** The furthest the button has been down in this press, 0 once it is up, and the least since then; and for how long it has been down, or up, s. */
  private high = 0;
  private least = 0;
  private since = 0;
  /** The push: its side, 0 once it is let go; the furthest the stick has been out in it, 0–1; whether it still has a throw to give; and how deep a stance the surfer came from, m: a stance asked for only with the stick is none. */
  private over = 0;
  private far = 0;
  private due = false;
  private from = 0;
  /** How far out the surfer hears the stick, 0–1; 0: as the player holds it. */
  private told = 0;
  /** The bar out of the red, or not, the stance and the stick, so many s ago: the newest that is old enough first. */
  private past: [ago: number, good: boolean, own: number, stick: number][] = [];

  constructor(light = false) { super(light, 'always'); }

  override get asksFit(): boolean { return true; }
  override get idle(): boolean { return false; }
  override get shown(): number { return this.shows === 0 ? super.shown : Math.max(super.shown, this.part); }
  override get given(): number { return this.throws === 0 ? 1 : this.part; }

  override hears(steer: number): number { return this.told === 0 ? steer : Math.sign(steer) * this.told; }

  /** A tall surfer's shoulders, as long as this turn is shown: near `wound` the hips hold them, by the law of `WallTurn.hold`. */
  override winds(asks: number, turn: { angle: number; rate: number }): number {
    const side = Math.sign(turn.angle), over = side * asks - 150 * (this.itsLine.wound - side * turn.angle) + 20 * side * turn.rate;
    return this.tall && this.shows !== 0 && side !== 0 && over > 0 ? asks - side * over * this.part : asks;
  }

  /** From the line the body drops as far from every stance. */
  override deepest(own: number): number { return this.throws === 0 ? super.deepest(own) : Math.min(super.deepest(own), Math.min(this.from, own) + this.itsLine.sinks * this.part); }

  /** Whether the button, held or pressed now, does nothing by itself; `beach`: the nose as the next step will find it. */
  waits(beach: boolean, up: number): boolean { return this.side === 0 && !this.theirs && !this.bends(this.was, up) && (beach || (this.own && this.high > 0)); }

  /** Whether the surfer is in the turn the Snap above throws out of, the one up the wave as it reads it (`up`, or the first), and the stick, at `steer`, doesn't hold them in it: no straight line, wherever the nose points. */
  private bends(steer: number, up: number): boolean { return !this.gave && Math.abs(this.leant) >= this.itsLine.turn - 1e-9 && Math.sign(this.leant) === (up || this.low) && steer * Math.sign(this.leant) <= STICK_HOME; }

  override step(dt: number, button: number, steer: number, lean: number, able: boolean, up = 0, beach = false, fit = true, stance = 0, fast = false, speed = 0): void {
    const { itsLine: line } = this, down = able ? Math.max(0, Math.min(1, button)) : 0, out = Math.abs(steer), on = able && beach, half = (stick: number): number => (Math.abs(stick) >= STICK_OVER ? Math.sign(stick) : 0);
    // What is left in `side` is a throw of the Snap above; `free`: there is none, or the stick ends it now.
    if (this.straight) { this.straight = false; this.side = 0; }
    const free = steer * this.side <= STICK_HOME;
    for (const step of this.past) step[0] += dt;
    this.past.push([0, fit, stance, steer]);
    while (this.past.length > 1 && this.past[1][0] >= line.before - 1e-9) this.past.shift();
    const leans = Math.abs(lean) >= LOW_TURN ? Math.sign(lean) : 0;
    this.leant = leans * (Math.max(0, leans * this.leant) + (this.over === -leans ? 0 : dt));
    // The push of the stick.
    if (steer * this.over <= this.far * (1 - line.back)) this.over = 0;
    if (half(steer) !== this.over && half(steer) !== 0 && half(steer) !== half(this.was)) {
      const [, good, from] = this.past[0];
      this.over = half(steer);
      this.far = 0;
      // Against a lean the bar isn't asked: it is red of that turn, a full stick holds it there on a fast board, and the throw takes the surfer out of it.
      this.due = good || lean * this.over <= -LOW_TURN;
      this.from = from;
    }
    if (this.over !== 0) this.far = Math.max(this.far, out);
    if (this.side !== 0 && this.side === this.over) this.due = false;
    // The press. A new one: from nothing, or up again after it had begun to fall.
    this.since += dt;
    if (down <= 0) {
      if (this.high > 0) this.since = dt;
      this.high = this.least = 0;
      this.theirs = this.gave = false;
      if (this.since > line.heard + 1e-9) this.own = false;
    } else {
      if (this.high <= 0 || Math.min(this.high, down) - this.least >= line.again) { this.high = this.least = down; this.since = 0; this.own = this.theirs = this.gave = false; this.turn = 0; }
      if (down > this.high) this.high = this.least = down;
      this.least = Math.min(this.least, down);
      if (on && this.bends(steer, up) && down > this.high - line.again) { this.theirs = true; this.own = false; }
      if (this.theirs && this.over !== 0 && this.over === (up || this.low)) { this.theirs = false; this.own = true; }
      if (on && free && !this.theirs) this.own = true;
    }
    if (on) this.turn = (this.due ? 0 : this.over) || (Math.abs(lean) >= LOW_TURN ? Math.sign(lean) : out > STICK_HOME ? Math.sign(steer) : 0);
    if (down <= 0 || !this.own || (up === this.turn && up !== this.over)) this.turn = 0;
    // The throw.
    this.left -= dt;
    if (!able || steer * this.throws <= STICK_HOME || this.left <= 1e-9) this.throws = 0;
    const goes = out > this.was * this.over, comes = this.past.some(([ago, , , stick]) => ago < line.within + 1e-9 && stick * this.over > out + line.comes);
    if (this.throws === 0 && on && this.own && this.over !== 0 && this.due && lean * this.over > -LOW_TURN && !comes && (goes || this.since > line.within - 1e-9)) {
      this.throws = this.over;
      this.left = line.lasts;
      this.due = false;
      this.gave = true;
      this.tall = fast && this.from < line.bent;
      this.part = this.tall ? Math.max(0, Math.min(1, (line.none - speed) / (line.none - line.whole))) : 1;
    }
    if (this.throws !== 0) this.shows = this.throws;
    else if (down <= 0 || steer * this.shows <= STICK_HOME) this.shows = 0;
    if (this.throws === 0 && (this.shows === 0 || this.over !== this.shows)) this.told = 0;
    else this.told = this.told === 0 ? out : Math.max(out, Math.min(1, out / this.far, this.told + dt / line.out));
    // The Snap for everywhere else: it hears no press of the line on the line, and off it throws one with the stick out to the other side than that turn; until then such a press is no button at all, nor is one that has thrown, without the legs or the speed for another.
    super.step(dt, free && (on ? !this.theirs : this.gave && !(fast && this.from >= line.bent)) ? 0 : down, steer, lean, able, on ? up : this.turn || up);
    if (this.own && this.side === 0) { this.held = 0; this.climb = Infinity; }
    if (this.throws === 0 || this.part === 0) return;
    this.held = this.part;
    this.fold = 0;
    this.side = this.throws;
    this.lean = this.its.lean * this.part;
    this.climb = Infinity;
    this.straight = true;
  }

  override clear(): void { super.clear(); this.throws = this.left = this.shows = this.told = this.turn = this.high = this.least = this.since = this.over = this.far = this.from = this.leant = 0; this.own = this.theirs = this.gave = this.due = this.tall = false; this.part = 1; this.past = []; }
}

/**
 * **The turn at the top of a steep wall** (`snapMove: 'wall'`; `docs/research/stability/top-turn/README.md`, "The rule from a press and a throw"): what the surfer's body does between the button and the turned board where a wall of
 * WALL_TURN.stands or steeper stands in front of the crest beside the surfer. Anywhere else this does nothing, and the Snap is the one above to the last digit.
 *
 * Angles are toward the beach, + the way the water of the wall falls away (`WallTurn.beach`); lengths in m, the legs as a share of Low's depth.
 */
export const WALL_TURN = {
  /**
   * Where the turn is this one: the water in front of the crest beside the surfer stands at `stands` or steeper across the wave, looked at every `apart` m down to `reach` m from the crest. The wall alone decides, and the button: a look at what the board is about to meet, 20 degrees or more, opened it by chance, for 2 degrees more or less came and went with the crest's pace as it is felt (running sea, 30 December: 11 of 12 hands never got the turn).
   * At the reef that water stands at 39 to 66 degrees 0.6 to 0.3 s before the board has 10 under it (twenty presses, four starts), on the four usual waves of the count at 16 to 30, all the way through (`sight.py`).
   */
  stands: 35 / DEG, apart: 0.4, reach: 4.8,
  /** A surfer who still leans more than this into the wave, rad, comes out of the low turn, wound up already: there the turn begins with the throw, else with the button. */
  wound: 20 / DEG,
  /** What the board is about to meet, seen `sight` s ahead at most: the water as it stands, carried on at the crest's own pace, along the board's way. */
  sight: 0.9, every: 0.075,
  /** The lean told is the mean tilt of the water to come, the nearer the more it counts, exp(-nearer t), 1/s: a body stays over its feet when it leans now as the pushes to come will point (the fall's own pace, the root of g over the leg). Read `lead` s on, by `share`. */
  nearer: 3.5, lead: 0, share: 1.07,
  /** On top of it: `first` before the throw, `over` after it, and once thrown at least `deep` of the Snap's own lean; at most `most`; rad. */
  first: -2.2 / DEG, over: 7.4 / DEG, deep: 0, most: 80 / DEG,
  /** How fast the lean told may go, rad/s: the sum above moves no faster than the water; this only keeps a jump out. */
  pace: 500 / DEG,
  /** The shoulders against the hips, rad: wound up the wave with the button, thrown over with the stick, and back once the nose has turned. The hips' own stop stands at 52 degrees, their strength ends at 100 N m. */
  shoulders: [-1.29, 1.6, -0.48],
  /** The upper body bent over the hips toward the beach (- toward the wave: +), rad. */
  trunk: [-0.28, -0.29, 0.26],
  /** Where the feet press across the board, m from its middle; undefined: as the balance wants. And how much they go after a body that slides off that place. */
  feet: [undefined, 0.1, -0.045] as (number | undefined)[], after: 2.4,
  /** Where the weight goes along the board, rad of the ankles' rest, - toward the tail. */
  along: [0.04, -0.11, -0.11],
  /** The legs, 0 long, 1 as deep as Low. */
  legs: [0.77, 0.52, 0.39],
  /** The throw lasts until the nose has come down by this from its highest, rad, or so long, s; what comes after it, so long, s. */
  drops: 3 / DEG, longest: 0.44, last: 0.4,
};

const limit = (x: number, most: number): number => Math.max(-most, Math.min(most, x));
/** Half the width of the soles across the board, m. */
const SOLE = 0.13;

/** The turn on such a wall: `step` says when, the rest what is asked of the body then. Undefined: nothing, the rider's own. */
export class WallTurn {
  /** 0: nothing, the Snap above; 1 wound up; 2 thrown; 3 the nose has turned; 4 over, the lean alone goes on. */
  phase = 0;
  /** The side the wall's water falls away to, -1 or 1 in the sign of the lean; and the way along the crest the surfer rides. */
  private beach = 0;
  private rides = 0;
  /** WALL_TURN, for the bench to set. */
  its = WALL_TURN;
  /** The steepest tilt across the board it saw on this step, rad. */
  steepest = 0;
  private readonly gauge = new WaveFrameGauge();
  private readonly at = createWaterSample();
  private since = 0;
  private best = 0;
  /** The mean tilt of the water to come, rad, + as the lean. */
  private soon = 0;

  /** The turn is on: the body is read on the board, and the numbers above count. */
  get on(): boolean { return this.phase > 0; }

  private pick(of: readonly (number | undefined)[]): number | undefined { return this.phase >= 1 && this.phase <= 3 ? of[this.phase - 1] : undefined; }

  /** One step of `h` s: the Snap's button `held`, 0-1, and `thrown`, whether its turn is; the rider's `heading` and the board. */
  step(h: number, held: number, thrown: boolean, heading: Quaternion, board: BoardBody, water: SurfWater): void {
    const { centerOfMass: c, velocity: v, orientation: q } = board, frame = this.gauge.update(water, c, v, h, 55);
    if (held <= 0.05) { this.clear(); return; }
    const { its } = this, x = 1 - 2 * (heading.y * heading.y + heading.z * heading.z), z = 2 * (heading.x * heading.z - heading.w * heading.y), pace = frame.valid ? frame.crestSpeed : 0;
    let sum = 0, weight = 0, most = 0;
    for (let s = 0; s <= its.sight + 1e-9; s += its.every) {
      const t = s + its.lead, a = c.x + (v.x - frame.directionX * pace) * t, b = c.z + (v.z - frame.directionZ * pace) * t, n = water.sampleAt(a, water.surfaceAt(a, b), b, this.at), tilt = Math.atan2(n.normalX * x + n.normalZ * z, n.normalY);
      // The steepest it meets stays: the board turns there.
      if (Math.abs(tilt) > Math.abs(most)) most = tilt;
      const w = Math.exp(-its.nearer * s) * (s === 0 ? 0.5 : 1);
      sum += w * most; weight += w;
    }
    this.soon = its.share * (sum / weight);
    this.steepest = Math.abs(most);
    // How far the nose points up as the beach sees it, and which way along the crest.
    const along = 2 * (q.x * q.z + q.w * q.y) * frame.directionZ - (1 - 2 * (q.x * q.x + q.y * q.y)) * frame.directionX;
    if (this.phase === 0) {
      const beach = Math.sign(frame.directionX * x + frame.directionZ * z) || Math.sign(most);
      if (this.stands(frame, c, water) < its.stands) return;
      if (!thrown && -beach * this.body > its.wound) return;
      this.phase = 1; this.since = 0; this.beach = beach; this.rides = Math.sign(along) || 1;
    } else this.since += h;
    const nose = Math.atan2(2 * (q.y * q.z - q.x * q.w), this.rides * along);
    if (this.phase === 1 && thrown) { this.phase = 2; this.since = 0; this.best = nose; }
    if (this.phase === 2) {
      this.best = Math.max(this.best, nose);
      if (this.since > its.longest || (this.since > 0.08 && nose < this.best - its.drops)) { this.phase = 3; this.since = 0; }
    } else if (this.phase === 3 && this.since > its.last) this.phase = 4;
  }

  /** How steep the water stands at the most between the crest beside the surfer and `reach` m in front of it, across the wave, rad. */
  private stands(frame: WaveFrame, at: { x: number; z: number }, water: SurfWater): number {
    if (!frame.valid) return 0;
    let most = 0;
    for (let k = 0; k * this.its.apart <= this.its.reach + 1e-9; k += 1) {
      const m = k * this.its.apart - frame.aheadOfCrest, x = at.x + frame.directionX * m, z = at.z + frame.directionZ * m, n = water.sampleAt(x, water.surfaceAt(x, z), z, this.at);
      most = Math.max(most, Math.atan2(n.normalX * frame.directionX + n.normalZ * frame.directionZ, n.normalY));
    }
    return most;
  }

  /** The lean told, rad: with the water to come, and once thrown (`side`) no less than a share of the Snap's own (`deep`). */
  lean(deep: number, side: number): number | undefined {
    if (!this.on) return undefined;
    const { its, beach, soon } = this;
    return side === 0 ? Math.max(-its.most, Math.min(its.most, soon + beach * its.first)) : side * Math.min(its.most, Math.max(its.deep * deep, side * soon + its.over));
  }

  /** The weight along the board, rad of the ankles' rest. */
  get along(): number { return this.pick(this.its.along) ?? 0; }

  /** The legs, 0 long to 1 as deep as Low. */
  get legs(): number | undefined { return this.pick(this.its.legs); }

  /** The hips' torque that bends the upper body where it is asked, N m. */
  bends(swing: { angle: number; rate: number }): number | undefined {
    const to = this.pick(this.its.trunk);
    return to === undefined ? undefined : limit(90 * swing.rate - 600 * (-this.beach * to - swing.angle), 200);
  }

  /** The balance's two commands, while the turn has them: the feet's place across (`held[0]`; the ankle's `angle` and `rate`, how far the body is off its feet `across`, m, and what they carry, N) and the hips' twist (`held[1]`). */
  hold(held: number[], angle: number, rate: number, across: number | undefined, load: number, twist: { angle: number; rate: number }, lean: number): void {
    this.body = lean;
    if (!this.on) { if (this.held) { held[0] = Number.NaN; held[1] = Number.NaN; this.held = false; } return; }
    this.held = true;
    const { its } = this, away = -this.beach, foot = this.pick(its.feet), to = this.pick(its.shoulders);
    held[0] = foot === undefined ? Number.NaN : -limit(-angle - (away * (across === undefined ? foot : limit(foot + its.after * away * across, SOLE)) * Math.max(70, load) + 80 * rate) / 800, 0.25);
    held[1] = to === undefined ? Number.NaN : -away * limit(150 * (to + away * twist.angle) + 20 * away * twist.rate, 100);
  }
  private held = false;
  /** The body's lean, rad, on every step. */
  private body = 0;

  clear(): void { this.phase = 0; this.since = 0; this.beach = 0; this.soon = 0; }
}
