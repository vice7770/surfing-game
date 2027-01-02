import { Matrix4, Quaternion, Vector3 } from 'three';
import { AttachedRider, type RiderPhase, type RiderSeparation } from './AttachedRider';
import { BoardBody } from './BoardBody';
import type { BoardShape } from './boardShape';
import { BoardRecovery } from './BoardRecovery';
import { DetachedSurfer, type LipParcelSource } from './DetachedSurfer';
import { DuckingBody } from './duckingBody';
import { BREATH, Breath } from './Breath';
import { FallMuscles } from './fallMuscles';
import { Leash } from './Leash';
import { PaddleReserve } from './PaddleReserve';
import { boundsPush, type RiderBounds } from './riderBounds';
import { RIDER_PARTS, deckHeight, type StanceName } from './riderPosture';
import { settleNumbers } from './settleNumbers';
import { createWaterSample, type SurfWater } from './SurfWater';
import { SurfWaterBodyField } from './SurfWaterBodyField';

/** What the player asks for in one step. */
/**
 * A separation within this long of the board striking reef is "Hit the reef", s (the Teahupo'o Reef, Part C; provisional):
 * a strike that knocks a standing rider off balance ends in a fall 0.4–0.55 s later, after the rider tries to recover.
 */
export const REEF_STRIKE_WINDOW = 0.6;

export interface RideInput {
  paddle: boolean;
  /**
   * Lying down, the sprint paddle: the paddle double-pressed and held (`SprintPress`, the owner's choice of
   * 2026-10-22). It sprints while the reserve allows (`PaddleReserve`); otherwise, and without it, the paddle cruises.
   */
  sprint?: boolean;
  popUp: boolean;
  /** −1 (right) to 1 (left). Lying down it turns the swimmer; standing it shifts weight onto a rail. */
  steer: number;
  /** Standing, weight along the board: −1 back to 1 forward (spec P9). */
  trim?: number;
  /** Standing: 0 riding stance to 1, the pumping crouch; under a tube's curl, past 0.6 a deeper tuck toward 1. */
  crouch?: number;
  /** Standing, Compress selects the sharp-turn stance, easing out a deeper tube tuck; weight stays the trim's. */
  compress?: number;
  /**
   * Standing, Snap (the snap stance, 2026-11-03): 0 to 1, held. The weight on the tail, the back knee deep, the shoulders
   * turning toward the steer: with a full steer, the snap off the top. It wins over the crouch, Compress and the trim.
   */
  snap?: number;
  /** Standing, the wave-side hand in the water. */
  hand?: boolean;
  /**
   * Standing, the upper body's rotation asked for (the movement-flow spec): −1 (right) to 1 (left), as `steer`,
   * the way the rider looks. Undefined, the body turns with the ride by itself: every device since the pad's right
   * stick across went to the camera (the owner, 2026-10-22); kept for the twist's next input.
   */
  rotate?: number;
  /** Lying down or swimming, the Duck-dive action: 0 to 1 (analog). */
  duckDive?: number;
  /** In the water, the pop-up key held: reel the leash in, and grab the board once it is in reach. */
  reel?: boolean;
  /**
   * Standing, a press of the front pump (step 3.9o, `?frontPump=on`): true on the request a press is made on, once. A rider
   * without the switch, or not standing on the board on the water, ignores it (`AttachedRider.pressFrontPump`).
   */
  frontPump?: boolean;
  /**
   * Standing, the button of the back foot is down (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`): held, not once as the front pump's. A rider without
   * the switch, or who can't make the move, ignores it (`AttachedRider.backFootStep`).
   */
  backFoot?: boolean;
}

/**
 * The leash's ends (the wipeout spec): the plug sits PLUG_FROM_TAIL, m, ahead of
 * the tail on the deck; the fallen surfer's ankle is ANKLE_REACH of the way from
 * the pelvis through the back leg's node, which is the leg's centre, 0.48 m below
 * the hip of a leg about 0.9 m long (`DetachedSurfer`'s body).
 */
const PLUG_FROM_TAIL = 0.05;
const ANKLE_REACH = 1.85;

/**
 * Where a lesson puts the rider (Surf School, spec L2): a point on the water, a
 * heading (radians from +z toward +x), a speed along it on top of the water's own
 * flow, m/s, and whether the rider stands or lies. With `followSurface` the board
 * starts moving along the surface: its vertical speed is the surface's rise under
 * its own motion, the water's rise at the point (the vertical flow at the surface,
 * which `PhysicalSurfWater` reconstructs as ∂η/∂t) plus the slope along its
 * horizontal velocity. Without it the board starts with the water's vertical flow
 * alone, so on a sloped face, moving across it, it leaves the surface or digs in.
 */
export interface RiderPlacement {
  x: number;
  z: number;
  heading: number;
  speed: number;
  phase: 'standing' | 'prone';
  followSurface?: boolean;
  /**
   * Standing: 'plumb' starts the new surfer's body along gravity, as a pop-up's landing leaves it, in place of square to
   * the deck (`AttachedRider.mountPosture`; the test wave's ride start). An initial condition only; absent, as before.
   */
  posture?: 'plumb';
}

export interface RideSessionOptions {
  /** Check for a swamped board on the continuous peeling face. */
  washOff?: boolean;
  stance?: StanceName;
  /** How the paddler's hands meet water outrunning them (`AttachedRiderOptions.stroke`; 'old': the `?stroke=old` dev switch). */
  stroke?: 'feather' | 'old';
  /**
   * Back to the board after a wipeout (swim-back, 2026-10-29): by default the reel brings the board's tail to the hand
   * and the swimmer climbs on from where the body is (`BoardRecovery`, `AttachedRider.climbFrom`); 'old' (the
   * `?swim=old` dev switch): the reel to the ankle and the springs' pull, as before.
   */
  swim?: 'old';
  /**
   * Letting Compress go (compress-exit, 2026-10-29): by default the legs extend no faster than the stance's spring can
   * catch the body (`AttachedRiderOptions.extension`); 'old' (the `?extension=old` dev switch): at their full pace.
   */
  extension?: 'old';
  /**
   * The duck-dive's two bodies (duck-two-body, 2026-10-31; `docs/research/duck-dive-2026-10-31/two-body-plan.md`): by
   * default the board meets the water as a submerged plate under water (`BoardBodyOptions.submerged`), and the ducking
   * rider is the swimmer's own body held to the rails; 'old' (the `?duckBody=old` dev switch): as before.
   */
  duckBody?: 'old';
  /**
   * The snap stance (2026-11-03): 'off' (the `?snap=off` dev switch, for A/Bs) ignores Snap's input, so the rider rides as
   * before it.
   */
  snap?: 'off';
  /**
   * Snap at full effort (snap-quick, 2026-11-05; `AttachedRiderOptions.snapQuick`): by default the shoulders and the weight
   * go onto the tail as fast as the body can take them while Snap is held; 'old' (the `?snapQuick=old` dev switch) at the
   * balance's calm pace, as before.
   */
  snapQuick?: 'old';
  /**
   * Snap leaning for its own turn (snap-lean, 2026-11-05; `AttachedRiderOptions.snapPivot`), opt-in: 'lean' (the
   * `?snapPivot=lean` dev switch) lets a full steer under Snap lean up to 70°; by default the steer's 50°, as before.
   */
  snapPivot?: 'lean';
  /**
   * After Snap (snap-recentre, 2026-11-06; `AttachedRiderOptions.snapRecentre`): by default the weight is centred again
   * when Snap is let go; 'old' (the `?snapRecentre=old` dev switch) leaves it over the tail, as before.
   */
  snapRecentre?: 'old';
  /**
   * Snap turning up the face (snap-upturn, 2026-11-08; `AttachedRiderOptions.snapUpturn`): with `snapPivot: 'lean'`, by
   * default it asks for the steer's rail; 'old' (the `?snapUpturn=old` dev switch) leans as far as a top turn, as before.
   */
  snapUpturn?: 'old';
  /**
   * Snap's deeper load (snap-carve, 2026-11-08; `AttachedRiderOptions.snapDepth`): 'deep' (the `?snapDepth=deep` dev
   * switch) loads Snap's legs to the tube tuck's 0.45 m; by default as deep as Compress, as before.
   */
  snapDepth?: 'deep';
  /**
   * Snap's stamp (snap-stamp, 2026-11-08; `AttachedRiderOptions.snapStamp`): 'on' (the `?snapStamp=on` dev switch) makes
   * a full steer under Snap stamp the weight past the tail for a moment, then back over the fins; by default as before.
   */
  snapStamp?: 'on';
  /** The agile legs (rider-agile, 2026-11-09; `AttachedRiderOptions.agile`): 'on' (the `?agile=on` dev switch); by default as before. */
  agile?: 'on';
  /** The leg drive (leg-drive, 2026-11-10; `AttachedRiderOptions.legDrive`): 'on' (the `?legDrive=on` dev switch), or 'turn', which adds the compressed turn's lead-in (step 3.2t, `?legDrive=turn`); by default as before. */
  legDrive?: 'on' | 'turn';
  /** The hull's cross-section (step 3.2u; `BoardBodyOptions.hull`): 'rail' gives the board a real rail band and its suction (the `?hull=rail` dev switch). */
  hull?: 'rail';
  /** The band's suction alone, off (step 3.2u; `BoardBodyOptions.railSuction`): the section's geometry without the grip (`?railSuction=off`). */
  railSuction?: 'off';
  /** COMPRESS_PULL deleted (step 3.2u; `AttachedRiderOptions.compressPull`): the compressed turn's unpaired pull, gone, with nothing in its place (`?compressPull=off`). */
  compressPull?: 'off';
  /** The carve's flexing legs (carve-flex, 2026-11-10; `AttachedRiderOptions.carveFlex`): 'on' (the `?carveFlex=on` dev switch); by default as before. */
  carveFlex?: 'on';
  /** Snap's driving legs (snap-legs, 2026-11-10; `AttachedRiderOptions.snapLegs`): 'drive' (the `?snapLegs=drive` dev switch); by default as before. */
  snapLegs?: 'drive';
  /** Snap's rail change (snap-cross, 2026-11-10; `AttachedRiderOptions.snapCross`): 'on' (the `?snapCross=on` dev switch); by default as before. */
  snapCross?: 'on';
  /** The legs' power limit (ruling 27's A-lite, 2026-11-12; `AttachedRiderOptions.legPower`): 'cap' (the `?legPower=cap` dev switch); by default as before. */
  legPower?: 'cap';
  /** The new surfer (docs/research/new-rider; `AttachedRiderOptions.rider`): 'new' (the `?rider=new` dev switch); by default the old rider. */
  rider?: 'new';
  /** The felt vertical's low-pass frame (step 3.3c; `AttachedRiderOptions.feltFrame`): 'deck' (the `?feltFrame=deck` dev switch); by default the world. */
  feltFrame?: 'deck';
  /** Which depth the knees' travel is read at (step 3.3f; `AttachedRiderOptions.kneeRoom`): 'achieved' (the `?kneeRoom=achieved` dev switch); by default the depth commanded. */
  kneeRoom?: 'achieved';
  /** A deep crouch keeps the riding stance's hip range and free arms (step 3.3h; `AttachedRiderOptions.stanceReach`): 'keep' (the `?stanceReach=keep` dev switch); by default the stance's own. */
  stanceReach?: 'keep';
  /** The ankle's torque bounded by the moment the soles can transmit (step 3.3i; `AttachedRiderOptions.ankleLimit`): 'feet' (the `?ankleLimit=feet` dev switch); by default unbounded, as it always was. */
  ankleLimit?: 'feet';
  /** The bound on the rest the balance may command at the ankle (step 3.3k; `AttachedRiderOptions.ankleRange`): 'load' off the live sole or 'wide' doubled (the `?ankleRange=load|wide` dev switch); by default ANKLE_REST_RANGE's own 14.32°. */
  ankleRange?: 'load' | 'wide';
  /** Step 3.4i: the 70 degree clamp on the MEASURED bank lifted at `AttachedRider.frame`'s three sites (`AttachedRiderOptions.bankClamp`): 'off' (the `?bankClamp=off` dev switch); by default MAX_BANK, as it always was. */
  bankClamp?: 'off';
  /** Step 3.5i: THE BODY BANKS WITH THE DECK (`AttachedRiderOptions.bodyBank`) — the hips throw the trunk on the capture point's own trigger and the contact's bound gains the rotor's angular momentum rate: 'hip' (the `?bodyBank=hip` dev switch); by default the contact's bound as it ships. */
  bodyBank?: 'hip';
  /** The steep wall's four readings, the bench's only and off by default (`AttachedRiderOptions`): the deck's roll and the water's tilt about the board's long axis, the ankle's angle on the board itself, the side swing's couple about the long axis, and the body's frame measured on the board. */
  rollRead?: 'board';
  ankleRead?: 'board';
  swingAxis?: 'board';
  bodyRead?: 'board';
  /** 'board': the balance reads the deck as the ankles feel it, with the nose up too: `rollRead` and `ankleRead` together, and nothing else (`docs/research/stability/right-reading/README.md`): the `?deckRead=board` dev switch. */
  deckRead?: 'board';
  /** Step 3.5b, shipped by default since 3.5c (the owner's ruling D, "keep the row"): the stance ladder's fourth rung, the tube tuck's 0.45 m, read by the balance's plant and its gain schedule (`AttachedRiderOptions.stanceDeep`). 'off' (the `?stanceDeep=off` dev switch) is the old three-row ladder and `stanceAt`'s 0.30 m clamp. */
  stanceDeep?: 'on' | 'off';
  /** Step 3.5b: the deepen button — full manual crouch reaches the tuck's 0.45 m anywhere and Compress does not fade it (`AttachedRiderOptions.deepen`): 'on' (the `?deepen=on` dev switch); by default the tuck under a tube's curl only, as it always was. */
  deepen?: 'on';
  /** Step 3.5g: the arm carriage channel — the drawn standing hands get a height, a spread and a left/right of their own, answering the stick and never leg depth (`AttachedRiderOptions.armCarry`): 'on' the whole channel, 'rest' the rest carriage only (the `?armCarry=on|rest` dev switch). Drawing only; by default the shipped one-scalar spread. */
  armCarry?: 'on' | 'rest';
  /** Step 3.6z: Vicente's three-flow surfer, part 1 (`AttachedRiderOptions.flows`): 'three' (the `?flows=three` dev switch). The reactions drawn only, and the plan's way in with the shipped library, which is empty; by default today's surfer. */
  flows?: 'three';
  /** Step 3.8a (`AttachedRiderOptions.legTwist`): 'chain', the planted legs resist the hips' twist (the `?legTwist=chain` dev switch); by default today's body. */
  legTwist?: 'chain' | 'braced';
  /** Step 3.8b (`AttachedRiderOptions.twistPicture`): 'on', the balance designed for the legs' twist (with `legTwist`; the `?twistPicture=on` dev switch). */
  twistPicture?: 'on' | 'estimate' | 'gains';
  /** Step 3.8b (`AttachedRiderOptions.legTwistDamp`): the legs' damping moved toward CF8's (with `legTwist: 'braced'`; `?legTwistDamp=0.5|1`). */
  legTwistDamp?: '0.5' | '1';
  /** Step 3.8c (`AttachedRiderOptions.ankleLever`): the ankle's spring against the weight's lever (`?ankleLever=body|on`); by default today's body. */
  ankleLever?: 'body' | 'on';
  /** Step 3.8d (`AttachedRiderOptions.leanMetres`): the deep stances asked for tall's moment (`?leanMetres=…`); by default today's ask. */
  leanMetres?: 'moment' | 'height' | 'moment-stick' | 'height-stick' | 'moment-body' | 'height-body';
  /** Step 3.8d (`AttachedRiderOptions.turnDip`): the dip built into Compress at the turn's entry, a diagnostic (`?turnDip=on`). */
  turnDip?: 'on';
  /** Step 3.8e (`AttachedRiderOptions.rollEdge`): the board stopped before the edge while the stick is held (`?rollEdge=on|low|tall|keep`, 3.8g's `ahead`); by default today's ask. */
  rollEdge?: 'on' | 'low' | 'tall' | 'keep' | 'ahead';
  /** Step 3.8p (`AttachedRiderOptions.boardFirst`): at the stick's reversal the hips (and the feet) act the new way for a window (`?boardFirst=hips|feet|pace`); by default today's rider. */
  boardFirst?: 'hips' | 'feet' | 'pace';
  /** Step 3.8r (`AttachedRiderOptions.reverseDip`): at the stick's reversal the reverse turn through the body (`?reverseDip=sink|sink-pace|up-pace`); by default today's rider. */
  reverseDip?: 'sink' | 'sink-pace' | 'up-pace' | 'sink-pace-compress';
  /** Step 3.8u (`AttachedRiderOptions.entryPace`): at the stick's onset from centre the turn's entry through the body (`?entryPace=sink-pace|compress|pace|pace-compress`); by default today's rider. */
  entryPace?: 'sink-pace' | 'compress' | 'pace' | 'pace-compress';
  /** Step 3.9b (`AttachedRiderOptions.stanceFwd`): the stance 5, 10 or 15 cm further forward (`?stanceFwd=5|10|15`); by default today's stance. */
  stanceFwd?: '5' | '10' | '15';
  /** Step 3.9d (`AttachedRiderOptions.carveRelease`): the exit, carve forward and release back (`?carveRelease=r1|r2|r3`); by default today's rider. */
  carveRelease?: 'r1' | 'r2' | 'r3';
  /** Step 3.9e (`AttachedRiderOptions.exitEarly`): the exit starts as the stick eases back (`?exitEarly=x1|x2`); by default today's rider. */
  exitEarly?: 'x1' | 'x2';
  /** Step 3.9l (`AttachedRiderOptions.hipLead`): at the stick's onset from centre, with Compress held, the hips throw the upper body away from the steer for a short window (`?hipLead=compress`); by default today's rider. */
  hipLead?: 'compress';
  /**
   * Step 3.9k part 7 (`BoardRecovery`'s `climbUnder`; `docs/research/stability/climb-under/`): after a fall, once the
   * hands have the board deck-up and turned, they bring it under the chest before the climb (`?climbUnder=on`); by
   * default the chest is held by the board and the climb starts from beside it.
   */
  climbUnder?: 'on';
  /** Step 3.9o (`AttachedRiderOptions.frontPump`): the front pump on a button (`?frontPump=on`); step 3.9p's leg-driven press (`?frontPump=legs`); by default no such move. */
  frontPump?: 'on' | 'legs';
  /** Step 3.5h: the hip rotor folds the mass model's trunk and the rig draws that one trunk (`AttachedRiderOptions.trunk`): 'mass' (the `?trunk=mass` dev switch, with `?rider=new`); by default the mass model never folds. */
  trunk?: 'mass';
  /**
   * Step 3.5a: the minimum carved radius the COMMANDED lean is bounded by, m (`AttachedRiderOptions.askCap`): '1.5',
   * '2', '4', '4.5' or '9' — the `?askCap` dev switch — so the bound on both reference lines is `atan(v²/(g R_min))` at
   * every speed. By default `TURN_RADIUS = 4.5 m` and **0 off the plane**, the cap the game has shipped since 2026-10.
   */
  askCap?: '1.5' | '2' | '4' | '4.5' | '9';
  /**
   * The water's own heel datum for the balance's internal model (step 3.3p; `AttachedRiderOptions.waterHeel`):
   * 'tilt' reads the twelve captive derivatives' three heel coefficients at the board's heel against the **water**
   * and hands the face's own tilt to the predictor as a measured input (the `?waterHeel=tilt` dev switch); by default
   * they are read at the board's roll from the world's level, which is the angle the lab never measured.
   */
  waterHeel?: 'tilt' | 'predict' | 'ref';
  /**
   * The mount made to agree with its own argument (step 3.4e; `AttachedRiderOptions.mountAgree`): 'deck' places the
   * standing body square to the deck at any entry speed instead of plumb to the world below `PLANING_SPEED`, 'felt'
   * seeds the felt vertical's low pass at the face's own normal instead of the world's vertical, 'both' does both
   * (the `?mountAgree` dev switch); by default the mount is the one that ships.
   */
  mountAgree?: 'deck' | 'felt' | 'both';
  /**
   * The two-body rider (step 3.4a; `AttachedRiderOptions.riderBody`): 'two' gives the rider's body an inertia of its
   * own in the balance's internal plant, so the lateral accelerations are solved together and the force at the feet is
   * an outcome rather than a substitution (the `?riderBody=two` dev switch); 'control' is the same assembly with that
   * inertia at zero, which reproduces the shipped plant. By default the body is a point mass on a massless leg.
   */
  riderBody?: 'two' | 'control' | 'symmetric';
  /**
   * The cost function on the plant it is designed on (step 3.4b; `AttachedRiderOptions.riderCost`): it turns on the
   * balance's two optional costs — the bank's cost as each stance's own limit and the capture point's rank-one cost,
   * neither of which the shipped design has — with ω₀ the point mass's ('point', the control), the body's own with its
   * feet held ('fixed') or the plant's own ('plant'); the `?riderCost` dev switch. By default neither cost exists.
   */
  riderCost?: 'point' | 'fixed' | 'plant';
  /**
   * The lowest row of the balance's plant table the design may be built on, m/s (step 3.4m;
   * `AttachedRiderOptions.plantFloor`): '4.5', '5' or '6', each a row the lab measured — the `?plantFloor` dev switch.
   * By default the table's own first speed, 4, so every design at or below 4 m/s reads row '4', the table's own
   * sign-turnover row.
   */
  plantFloor?: '4.5' | '5' | '6';
  /**
   * The balance's water tables read at the equivalent speed min(12, 1.68 v) (step 3.5w; `AttachedRiderOptions.plantSpeed`):
   * 'face' — the `?plantSpeed` dev switch. 'taper' (§9): max(v, min(1.68 v, 7.8)). By default the speed through the water itself.
   */
  plantSpeed?: 'face' | 'taper';
  /**
   * The face in the balance's own model (step 3.5r; `AttachedRiderOptions.faceTrim`): 'on' or 'model' — the
   * `?faceTrim` dev switch. By default the model has no face.
   */
  faceTrim?: 'on' | 'model';
  /**
   * The line held with the stick centred (step 3.5s; `AttachedRiderOptions.holdLine`): 'ref' — the `?holdLine` dev
   * switch. By default the new surfer's balance holds no line.
   */
  holdLine?: 'ref';
  /** The lean asked's pace at the stance's height (step 3.6b; `AttachedRiderOptions.leanPace`): 'stance' — the `?leanPace` dev switch. */
  leanPace?: 'stance';
  /** Firmer balance gains while a lean is asked (step 3.6b; `AttachedRiderOptions.turnGains`): 'firm' — the `?turnGains` dev switch. */
  turnGains?: 'firm';
  /** The ankle row's feedback scaled in the deep stances (step 3.6h, C1; `AttachedRiderOptions.pushAnkle`) — the `?pushAnkle` dev switch. */
  pushAnkle?: '0.75' | '0.5' | '0.35' | '0.25';
  /** The twist row's likewise (step 3.6h, C1; `AttachedRiderOptions.pushTwist`) — the `?pushTwist` dev switch. */
  pushTwist?: '0.75' | '0.5' | '0.35' | '0.25';
  /** The balance's feedback notched at the deep swing (step 3.6h, C2; `AttachedRiderOptions.wobbleNotch`) — the `?wobbleNotch` dev switch. */
  wobbleNotch?: '2' | '1';
  /** The steady turn's aim from the board's own (step 3.6i, E1; `AttachedRiderOptions.turnAim`) — the `?turnAim` dev switch. */
  turnAim?: 'board';
  /** A planned lean (step 3.6i, E2; `AttachedRiderOptions.turnPlan`) — the `?turnPlan` dev switch. */
  turnPlan?: '0.5' | '0.25' | '0.15';
  /** The wobble filter's variants (step 3.6i, N1 / N2; `AttachedRiderOptions.notchScope`) — the `?notchScope` dev switch. */
  notchScope?: 'state' | 'stance';
  /** Turn first (step 3.6j; `AttachedRiderOptions.turnFirst`) — the `?turnFirst` dev switch. */
  turnFirst?: 'aim' | 'on';
  /** The validated picture in the deep stances (step 3.6t; `AttachedRiderOptions.deepPicture`) — the `?deepPicture` dev switch. */
  deepPicture?: 'on';
  /** The slip the board makes (step 3.6s; `AttachedRiderOptions.slipAim`) — the `?slipAim` dev switch. */
  slipAim?: 'loose' | 'game' | 'both';
  /** The turn on a calm entry (step 3.6u; `AttachedRiderOptions.deepScope`, `slipShare`) — the `?deepScope` and `?slipShare` dev switches. */
  deepScope?: 'stance';
  slipShare?: 'third';
  /** The share ends at the release (step 3.6w; `AttachedRiderOptions.slipEnd`) — the `?slipEnd` dev switch. */
  slipEnd?: 'release';
  /** The fast-turn hold (step 3.9v phase 2; `AttachedRiderOptions.fastRail`) — the `?fastRail` dev switch. */
  fastRail?: 'on' | 'early';
  /** Both stances held, the deeper one counts (`AttachedRiderOptions.bothHeld`) — the `?bothHeld` dev switch. */
  bothHeld?: 'deeper';
  /** The balance that knows the water (`AttachedRiderOptions.waterPicture`) — the `?waterPicture` dev switch. */
  waterPicture?: 'on' | 'quick' | 'tall' | 'plan' | 'face';
  /** The slower rise after the pop-up (`AttachedRiderOptions.standRise`) — the `?standRise` dev switch. */
  standRise?: 'slow' | 'gentle' | 'path';
  /** The knees let go with Compress (`AttachedRiderOptions.kneeEnd`) — the `?kneeEnd` dev switch. */
  kneeEnd?: 'release';
  /** The balance bends no knees by itself, but in Snap (`AttachedRiderOptions.balanceKnees`) — the `?balanceKnees` dev switch. */
  balanceKnees?: 'off';
  /** The legs fold and rise only as fast as the feet can bear (`AttachedRiderOptions.legPace`) — the `?legPace` dev switch. */
  legPace?: 'feet';
  /** Letting go of the stick and the stance in a lean stands the surfer up (`AttachedRiderOptions.comeUp`) — the `?comeUp` dev switch. */
  comeUp?: 'quick' | 'across';
  /** The quicker lean into a turn (`AttachedRiderOptions.leanIn`), with a planned balance. */
  leanIn?: 'quick';
  /** A quick hand gets a quick turn (`AttachedRiderOptions.quickHands`): the `?quickHands=off|on|late` dev switch. Only with a planned balance. */
  quickHands?: 'off' | 'on' | 'late';
  /** The turn follows the force (`AttachedRiderOptions.turnForce`): the `?turnForce=on` dev switch. Only with a planned balance. */
  turnForce?: 'on';
  /** 'free': in the turn back, with the full stick, the balance's plan isn't slowed by the capture point's margin (`TurnForce.free`): the `?turnHold=free` dev switch. Nothing without `turnForce`. */
  turnHold?: 'free';
  /** 'long': in the turn back the legs fold by themselves as the stick goes over, then lengthen (`TurnForce.long`): the `?turnBack=long` dev switch. Nothing without `turnForce`. */
  turnBack?: 'long';
  /** The Snap in the rhythm of the turn (`AttachedRiderOptions.snapMove`): the `?snapMove=rhythm|light|wall` dev switch. Only with a planned balance. */
  snapMove?: 'rhythm' | 'light' | 'wall';
  /** The Snap pressed straight to the beach (`AttachedRiderOptions.snapLine`): the `?snapLine=free|throw|always` dev switch. Nothing without `snapMove`. */
  snapLine?: 'free' | 'throw' | 'always';
  /** On a slow board the surfer stands square to the water (`AttachedRiderOptions.slowBoard`): the `?slowBoard=square` dev switch. Only with `waterPicture: 'face'`. */
  slowBoard?: 'square';
  /** The surfer's own body while they lie, get up and lie down again (`AttachedRiderOptions.lying`): the `?lying=body` dev switch. */
  lying?: 'body';
  /** The press of the back foot on a button (`AttachedRiderOptions.backFoot`): the `?backFoot` dev switch. Only with `comeUp` and a planned balance. */
  backFoot?: 'press';
  /** Where the hydrostatic support points (step 3.3d; `BoardBodyOptions.buoyFrame`): 'hull' (the `?buoyFrame=hull` dev switch); by default the water-surface normal. */
  buoyFrame?: 'hull';
  /**
   * The hollow over a banked planing deck (deck-hollow, 2026-11-10; `BoardBodyOptions.deckHollow`): 'on' (the
   * `?deckHollow=on` dev switch); 'dry' (3.8j, `?deckHollow=dry`), 'on' plus the tail's air path; by default as before.
   */
  deckHollow?: 'on' | 'dry';
  /** While a surfer stands on it, the water climbs the tilted bottom of the board (`BoardBodyOptions.railWet`): the `?railWet=on` dev switch. The balance's picture stays as it is. */
  railWet?: 'on';
  /** While a surfer stands on it, the board's bottom carries at steep angles what towed plates carry (`BoardBodyOptions.wallGlide`): the `?wallGlide=on` dev switch. The balance's picture stays as it is. */
  wallGlide?: string;
  /** Climbing back on after a fall, a part of the body is dry only where the board really is (`AttachedRiderOptions.climbWater`): the `?climbWater=board` dev switch. */
  climbWater?: 'board';
  /** After a fall the get-up button swims up too while the head is under, not only for the board (`SwimInput.up`): the `?fallUp=on` dev switch. */
  fallUp?: 'on';
  /** The fallen body has muscles (`fallMuscles.ts`): the `?fallBody=muscles` dev switch. */
  fallBody?: 'muscles';
  /** The board's shape (the reference board by default; tests dive bigger boards). */
  shape?: BoardShape;
}

/** With `fallBody`: the most a part's own speed may differ from the body's as the feet leave, m/s (a posture that jumps in a step is no speed). */
const OWN_SPEED = 4;
/**
 * After a two-body duck-dive, the rider lies back on the board (`climbFrom`, from where the body is) once the deck is
 * within DUCK_BACK_DEPTH m of the surface (the body on it holds the pair deeper than the rigid prone rider's 13 cm), its
 * normal within about 35° of up (DUCK_BACK_UP), turning slowly, and the chest over it, within DUCK_BACK_CHEST
 * m above the deck; not so within DUCK_SURFACE_WAIT s of letting go, the swimmer holds the board as after a fall
 * (provisional).
 */
const DUCK_BACK_DEPTH = 0.45;
const DUCK_BACK_CHEST = 0.45;
const DUCK_BACK_UP = 0.82;
/** ...and turning slower than this, rad/s: lain on rolling fast, the pair kept rolling. */
const DUCK_BACK_RATE = 1.5;
const DUCK_SURFACE_WAIT = 6;

/** Three numbers that are numbers: a place, a speed, a turning. */
const isPlace = ({ x, y, z }: { x: number; y: number; z: number }): boolean => Number.isFinite(x + y + z);
const isLie = ({ x, y, z, w }: { x: number; y: number; z: number; w: number }): boolean => Number.isFinite(x + y + z + w);

/**
 * One board and its rider through a ride and its aftermath (board plan B2, surfer
 * plan S1): the board carries the attached rider; when the rider lets go, the
 * detached surfer starts from the rider's own body (its parts where they were: the
 * phase 5 physics plan, item 2.10), centre of mass, velocity and spin and moves on
 * the same water, striking the board through its contact seam.
 * Order in a step: the board and attached rider (sample, solve, react), then the
 * detached surfer (sample, integrate, board contact).
 */
export class RideSession {
  readonly board: BoardBody;
  readonly rider: AttachedRider;
  readonly surfer = new DetachedSurfer();
  /** The fallen surfer's grab on the board, pulling them back onto it (surfer plan S3). */
  readonly recovery: BoardRecovery;
  /** 'old': back on the board as before swim-back (`RideSessionOptions.swim`). */
  private readonly swimOld: boolean;
  /** The get-up button swims up too (`RideSessionOptions.fallUp`). */
  private readonly swimsUp: boolean;
  /** With `fallBody`: where the rider's parts were a step ago (NaN: not on the board then), so that each goes on at its own speed in a fall. */
  private readonly partsWere?: Float64Array;
  private readonly muscles?: FallMuscles;
  /** The latest climb back on: the swimmer's and board's linear momentum just before, the mounted pair's after (N·s), and how many so far. */
  readonly remount = { before: new Vector3(), after: new Vector3(), count: 0 };
  /** The leash, from the back-foot ankle to the tail plug; a new one at each placement. */
  readonly leash = new Leash();
  /** The breath the surfer holds under water (the wipeout spec, Part B); a new one at each placement. */
  readonly breath = new Breath();
  /** The sprint paddle's reserve (`PaddleReserve`): the surfer's own, kept through falls; a full one at each placement (a new session, a retry). */
  readonly reserve = new PaddleReserve();
  private readonly plugLocal = new Vector3();
  private readonly ankle = new Vector3();
  private readonly plug = new Vector3();
  private readonly pelvis = new Vector3();
  private readonly spinPart = new Vector3();
  private readonly held = { x: 0, z: 0 };
  private readonly heldCenter = new Vector3();
  private readonly heldMomentum = new Vector3();
  private readonly climbParts = new Float64Array(RIDER_PARTS.length * 3);
  private readonly climbRates = new Float64Array(RIDER_PARTS.length * 3);
  private readonly sample = createWaterSample();
  /** The state the fall body started from, at the latest separation: the rider's centre of mass, frame, motion and parts. */
  readonly handoff = {
    center: new Vector3(), orientation: new Quaternion(), velocity: new Vector3(), angularVelocity: new Vector3(),
    parts: new Float64Array(RIDER_PARTS.length * 3), ownRates: false,
  };
  /**
   * In the two-body duck-dive (duck-two-body, `DuckingBody`): the rider is the swimmer's own body held to the board's
   * rails (`surfer`), the rigid rider set aside, still counted on the board (`rider.attached`, prone).
   */
  ducking = false;
  readonly duckBody = new DuckingBody();
  /** 'old' (`?duckBody=old`): the duck-dive is the rigid rider's posture, as before. */
  private readonly duckOld: boolean;
  /** 'off' (`?snap=off`): Snap's input is ignored. */
  private readonly snapOff: boolean;
  private readonly washOff: boolean;
  private swampedTime = 0;
  /** The fall body's linear momentum and centre of mass as it started, for continuity checks. */
  readonly started = { momentum: new Vector3(), center: new Vector3() };
  private field?: SurfWaterBodyField;
  /** The session's own clock, s: the eddies' time. */
  private time = 0;
  private fieldWater?: SurfWater;

  constructor(options: RideSessionOptions = {}) {
    this.board = new BoardBody({
      ...(options.shape ? { shape: options.shape } : {}), ...(options.duckBody === 'old' ? { submerged: 'old' as const } : {}),
      ...(options.deckHollow ? { deckHollow: options.deckHollow } : {}), ...(options.railWet ? { railWet: options.railWet } : {}), ...(options.wallGlide ? { wallGlide: options.wallGlide } : {}),
      ...(options.hull ? { hull: options.hull } : {}), ...(options.railSuction ? { railSuction: options.railSuction } : {}),
      ...(options.buoyFrame ? { buoyFrame: options.buoyFrame } : {}),
    });
    this.duckOld = options.duckBody === 'old';
    this.snapOff = options.snap === 'off';
    this.washOff = options.washOff === true;
    this.rider = new AttachedRider(this.board.shape, {
      stance: options.stance, ...(options.stroke ? { stroke: options.stroke } : {}), ...(options.extension ? { extension: options.extension } : {}),
      ...(options.snapQuick ? { snapQuick: options.snapQuick } : {}), ...(options.snapPivot ? { snapPivot: options.snapPivot } : {}),
      ...(options.snapRecentre ? { snapRecentre: options.snapRecentre } : {}), ...(options.snapDepth ? { snapDepth: options.snapDepth } : {}),
      ...(options.snapStamp ? { snapStamp: options.snapStamp } : {}),
      ...(options.agile ? { agile: options.agile } : {}),
      ...(options.legDrive ? { legDrive: options.legDrive } : {}),
      ...(options.compressPull ? { compressPull: options.compressPull } : {}),
      ...(options.carveFlex ? { carveFlex: options.carveFlex } : {}),
      ...(options.snapLegs ? { snapLegs: options.snapLegs } : {}),
      ...(options.snapCross ? { snapCross: options.snapCross } : {}),
      ...(options.legPower ? { legPower: options.legPower } : {}),
      ...(options.rider ? { rider: options.rider } : {}),
      ...(options.feltFrame ? { feltFrame: options.feltFrame } : {}),
      ...(options.kneeRoom ? { kneeRoom: options.kneeRoom } : {}),
      ...(options.stanceReach ? { stanceReach: options.stanceReach } : {}),
      ...(options.ankleLimit ? { ankleLimit: options.ankleLimit } : {}),
      ...(options.ankleRange ? { ankleRange: options.ankleRange } : {}),
      ...(options.bankClamp ? { bankClamp: options.bankClamp } : {}),
      ...(options.bodyBank ? { bodyBank: options.bodyBank } : {}),
      ...(options.rollRead ?? options.deckRead ? { rollRead: options.rollRead ?? options.deckRead } : {}),
      ...(options.ankleRead ?? options.deckRead ? { ankleRead: options.ankleRead ?? options.deckRead } : {}),
      ...(options.swingAxis ? { swingAxis: options.swingAxis } : {}),
      ...(options.bodyRead ? { bodyRead: options.bodyRead } : {}),
      ...(options.askCap ? { askCap: options.askCap } : {}),
      ...(options.stanceDeep ? { stanceDeep: options.stanceDeep } : {}),
      ...(options.deepen ? { deepen: options.deepen } : {}),
      ...(options.armCarry ? { armCarry: options.armCarry } : {}),
      ...(options.flows ? { flows: options.flows } : {}),
      ...(options.legTwist ? { legTwist: options.legTwist } : {}),
      ...(options.twistPicture ? { twistPicture: options.twistPicture } : {}),
      ...(options.legTwistDamp ? { legTwistDamp: options.legTwistDamp } : {}),
      ...(options.ankleLever ? { ankleLever: options.ankleLever } : {}),
      ...(options.leanMetres ? { leanMetres: options.leanMetres } : {}),
      ...(options.turnDip ? { turnDip: options.turnDip } : {}),
      ...(options.rollEdge ? { rollEdge: options.rollEdge } : {}),
      ...(options.boardFirst ? { boardFirst: options.boardFirst } : {}),
      ...(options.reverseDip ? { reverseDip: options.reverseDip } : {}),
      ...(options.entryPace ? { entryPace: options.entryPace } : {}),
      ...(options.stanceFwd ? { stanceFwd: options.stanceFwd } : {}),
      ...(options.carveRelease ? { carveRelease: options.carveRelease } : {}),
      ...(options.exitEarly ? { exitEarly: options.exitEarly } : {}),
      ...(options.hipLead ? { hipLead: options.hipLead } : {}),
      ...(options.frontPump ? { frontPump: options.frontPump } : {}),
      ...(options.trunk ? { trunk: options.trunk } : {}),
      ...(options.waterHeel ? { waterHeel: options.waterHeel } : {}),
      ...(options.mountAgree ? { mountAgree: options.mountAgree } : {}),
      ...(options.riderBody ? { riderBody: options.riderBody } : {}),
      ...(options.riderCost ? { riderCost: options.riderCost } : {}),
      ...(options.plantFloor ? { plantFloor: options.plantFloor } : {}),
      ...(options.plantSpeed ? { plantSpeed: options.plantSpeed } : {}),
      ...(options.faceTrim ? { faceTrim: options.faceTrim } : {}),
      ...(options.holdLine ? { holdLine: options.holdLine } : {}),
      ...(options.leanPace ? { leanPace: options.leanPace } : {}),
      ...(options.turnGains ? { turnGains: options.turnGains } : {}),
      ...(options.pushAnkle ? { pushAnkle: options.pushAnkle } : {}),
      ...(options.pushTwist ? { pushTwist: options.pushTwist } : {}),
      ...(options.wobbleNotch ? { wobbleNotch: options.wobbleNotch } : {}),
      ...(options.turnAim ? { turnAim: options.turnAim } : {}),
      ...(options.turnPlan ? { turnPlan: options.turnPlan } : {}),
      ...(options.notchScope ? { notchScope: options.notchScope } : {}),
      ...(options.turnFirst ? { turnFirst: options.turnFirst } : {}),
      ...(options.deepPicture ? { deepPicture: options.deepPicture } : {}),
      ...(options.slipAim ? { slipAim: options.slipAim } : {}),
      ...(options.deepScope ? { deepScope: options.deepScope } : {}),
      ...(options.slipShare ? { slipShare: options.slipShare } : {}),
      ...(options.slipEnd ? { slipEnd: options.slipEnd } : {}),
      ...(options.fastRail ? { fastRail: options.fastRail } : {}),
      ...(options.bothHeld ? { bothHeld: options.bothHeld } : {}),
      ...(options.waterPicture ? { waterPicture: options.waterPicture } : {}),
      ...(options.standRise ? { standRise: options.standRise } : {}),
      ...(options.kneeEnd ? { kneeEnd: options.kneeEnd } : {}),
      ...(options.balanceKnees ? { balanceKnees: options.balanceKnees } : {}),
      ...(options.legPace ? { legPace: options.legPace } : {}),
      ...(options.comeUp ? { comeUp: options.comeUp } : {}),
      ...(options.leanIn ? { leanIn: options.leanIn } : {}),
      ...(options.quickHands ? { quickHands: options.quickHands } : {}),
      ...(options.turnForce ? { turnForce: options.turnForce } : {}),
      ...(options.turnHold === 'free' ? { turnFree: true } : {}),
      ...(options.turnBack === 'long' ? { turnLong: true } : {}),
      ...(options.snapMove ? { snapMove: options.snapMove } : {}),
      ...(options.snapLine ? { snapLine: options.snapLine } : {}),
      ...(options.slowBoard ? { slowBoard: options.slowBoard } : {}),
      ...(options.lying ? { lying: options.lying } : {}),
      ...(options.climbWater ? { climbWater: options.climbWater } : {}),
      ...(options.backFoot ? { backFoot: options.backFoot } : {}),
      ...(options.snapUpturn ? { snapUpturn: options.snapUpturn } : {}),
    });
    this.swimOld = options.swim === 'old';
    this.swimsUp = options.fallUp === 'on';
    if (options.fallBody === 'muscles') {
      this.muscles = new FallMuscles();
      this.partsWere = new Float64Array(RIDER_PARTS.length * 3);
    }
    // Step 3.9k part 7 (`climbUnder`): off, the recovery's options are as they ship.
    this.recovery = new BoardRecovery(this.surfer, this.swimOld ? { swim: 'old' } : options.climbUnder === 'on' ? { climbUnder: true } : {});
    this.surfer.crawlAtSurface = !this.swimOld;
    const tail = -this.board.shape.length / 2 + PLUG_FROM_TAIL;
    this.plugLocal.set(0, deckHeight(this.board.shape, tail), tail);
    settleNumbers(this);
  }

  /** The leash's plug on the tail, in the world. */
  leashPlug(out: Vector3): Vector3 {
    return this.board.toWorld(this.plugLocal, out);
  }

  /** The leash's ankle in the world: the attached rider's back foot, or the fallen surfer's. */
  leashAnkle(out: Vector3): Vector3 {
    const regular = this.rider.stance === 'regular';
    if (this.rider.attached || !this.surfer.active) return this.rider.renderPoint(regular ? 6 : 5, this.board, out);
    const pelvis = this.surfer.getPartPosition('pelvis', this.pelvis);
    return this.surfer.getPartPosition(regular ? 'rightLeg' : 'leftLeg', out).sub(pelvis).multiplyScalar(ANKLE_REACH).add(pelvis);
  }

  get phase(): RiderPhase | 'fallen' {
    return this.rider.attached ? this.rider.phase : 'fallen';
  }

  /**
   * Whether every number of the ride is still one: the place, the lie and the motion of the board and of the body, on it or in the water, and what is drawn of it. Once one is lost it spreads:
   * into the balance's memory, from the board to the arms that hold it and on to the lip's drops, and into the picture, whose camera would not come back. The runner then begins a new ride with
   * a new session.
   */
  get sound(): boolean {
    const { board, rider, surfer } = this;
    if (!isPlace(board.position) || !isPlace(board.velocity) || !isPlace(board.angularVelocity) || !isLie(board.orientation)) return false;
    if (surfer.active) return surfer.nodes.every(({ position, velocity }) => isPlace(position) && isPlace(velocity));
    if (!isPlace(rider.velocity) || !isPlace(rider.angularVelocity) || !Number.isFinite(rider.drawnTwist + rider.trunk.angle + rider.hip.angle)) return false;
    for (let part = 0; part < RIDER_PARTS.length; part += 1) if (!isPlace(rider.renderPoint(part, board, this.drawnAt))) return false;
    return true;
  }

  private readonly drawnAt = new Vector3();

  /** The duck-dive's press, 0–1: the two-body dive's arms, or the rigid rider's posture (`?duckBody=old`); 0 off the board. */
  get duckPress(): number {
    if (this.ducking) return this.duckBody.press.value;
    return this.rider.attached ? this.rider.duck.press : 0;
  }

  get separation(): RiderSeparation | undefined {
    return this.rider.attached ? undefined : this.rider.separation;
  }

  /** Lie prone on a level board floating at the surface over (x, z), nose along `heading` (radians from +z toward +x). */
  reset(at: Vector3, heading: number, water: SurfWater): void {
    this.place({ x: at.x, z: at.z, heading, speed: 0, phase: 'prone' }, water);
  }

  /**
   * Put the board on the surface over a point, along a heading and moving with
   * the surface water plus `speed` along the heading, with the rider standing or
   * lying on it (spec L2). The rider mounts moving with the board.
   */
  place(placement: RiderPlacement, water: SurfWater): void {
    this.swampedTime = 0;
    const at = new Vector3(placement.x, 0, placement.z);
    const { heading } = placement;
    // Put in moving water, a body drifts with it: the board starts with the surface water's velocity,
    // lying along the surface, heading `heading`. Started at rest mid-wave, the flow jolts it.
    const surface = water.surfaceAt(at.x, at.z);
    const sample = water.sampleAt(at.x, surface - 0.05, at.z, this.sample);
    const moving = sample.wet && !sample.outsideDomain;
    const up = new Vector3(0, 1, 0);
    if (moving && sample.normalY > 0.5) up.set(sample.normalX, sample.normalY, sample.normalZ).normalize();
    // Forward keeps the heading's horizontal direction and lies in the surface; the board's +x is its left.
    const forward = new Vector3(Math.sin(heading), -(up.x * Math.sin(heading) + up.z * Math.cos(heading)) / up.y, Math.cos(heading)).normalize();
    const left = new Vector3().crossVectors(up, forward);
    const orientation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(left, up, forward));
    const velocity = moving ? new Vector3(sample.flowX, sample.flowY, sample.flowZ) : new Vector3();
    // The placed speed runs along the heading, level: the water carries the rest.
    velocity.x += Math.sin(heading) * placement.speed;
    velocity.z += Math.cos(heading) * placement.speed;
    if (placement.followSurface && moving) {
      const top = water.sampleAt(at.x, surface, at.z, this.sample);
      velocity.y = top.flowY + velocity.x * top.slopeX + velocity.z * top.slopeZ;
    }
    this.board.place(new Vector3(at.x, surface + this.board.shape.centerOfMass.y - 0.05, at.z), orientation, velocity);
    this.rider.phase = placement.phase;
    this.ducking = false;
    this.rider.mountPosture = placement.posture;
    this.board.attach(this.rider);
    this.surfer.active = false;
    this.recovery.release();
    this.leash.reset();
    this.breath.reset();
    this.reserve.reset();
  }

  /** The drawn body's seven points (pelvis, torso, head, hands, feet), riding or fallen. */
  renderPoint(index: number, out: Vector3): Vector3 {
    return this.rider.attached && !this.ducking ? this.rider.renderPoint(index, this.board, out) : this.surfer.getPartPosition(RIDER_PARTS[index], out);
  }

  /** Which way the body faces, radians from +z toward +x. */
  get heading(): number {
    if (!this.rider.attached) return this.surfer.heading;
    const forward = new Vector3(0, 0, 1).applyQuaternion(this.board.orientation);
    return Math.atan2(forward.x, forward.z);
  }

  /** Let the rider go now, into the water. */
  separate(cause: RiderSeparation = 'balance'): void {
    this.rider.release(cause);
    this.reefCause();
  }

  /** A separation that comes as the board strikes the reef is the reef's (Part C). */
  private reefCause(): void {
    if (this.board.reefStrikeAge <= REEF_STRIKE_WINDOW) this.rider.relabelSeparation('reef');
  }

  /** Use the bulk water surface under the barrel. A buried rail, crouch or
   * spray over the rider does not mean the board has gone under. */
  private swamped(water: SurfWater): boolean {
    if (this.phase !== 'standing') return false;
    // A rider can go head first over a rail with the deck still dry. Include
    // the upper body's lean and twist, which the rigid mass centres omit.
    const chest = this.renderPoint(1, this.pelvis);
    if (chest.y < water.surfaceAt(chest.x, chest.z)) {
      const head = this.renderPoint(2, this.pelvis);
      if (head.y < water.surfaceAt(head.x, head.z)) return true;
    }
    if (!this.rider.stalledAndAfloat) return false;
    const hip = this.renderPoint(0, this.pelvis);
    if (hip.y >= water.surfaceAt(hip.x, hip.z)) return false;
    const deck = this.board.toWorld({ x: 0, y: deckHeight(this.board.shape, 0), z: 0 }, this.pelvis);
    return deck.y < water.surfaceAt(deck.x, deck.z);
  }

  step(dt: number, water: SurfWater, input: RideInput): void {
    const { rider, board, surfer } = this;
    this.time += dt;
    const wasAttached = rider.attached;
    if (this.partsWere) for (let i = 0; i < RIDER_PARTS.length; i += 1) (wasAttached ? rider.partPosition(i, this.spinPart) : this.spinPart.setScalar(Number.NaN)).toArray(this.partsWere, i * 3);
    if (rider.attached) {
      rider.paddle = input.paddle;
      rider.paddleSprint = (input.sprint ?? false) && this.reserve.available;
      rider.steer = input.steer;
      rider.trim = input.trim ?? 0;
      rider.crouch = input.crouch ?? 0;
      rider.compress = input.compress ?? 0;
      rider.pressSnap(this.snapOff ? 0 : input.snap ?? 0, dt);
      rider.rotate = input.rotate ?? Number.NaN;
      rider.hand = input.hand ?? false;
      rider.duckDive = input.duckDive ?? 0;
      // The pop-up key stands the rider up, or lies it back down (the playtest: only the player lies it down).
      if (input.popUp && !(rider.phase === 'standing' && rider.lieDown(board))) rider.popUp();
      // Step 3.9o: the front pump's press (the rider ignores it without the switch, and unless standing on the water).
      if (input.frontPump) rider.pressFrontPump();
      rider.footDown = input.backFoot ?? false;
    }
    // The two-body duck-dive begins lying on the board (not mid-climb): the body becomes its own, held to the rails.
    if (!this.duckOld && !this.ducking && rider.attached && rider.phase === 'prone' && !rider.climbingOn && (input.duckDive ?? 0) > 0.3) {
      this.beginDucking();
    }
    const sprinting = rider.sprintPaddling;
    // The board meets the water as a submerged plate only in the two-body duck-dive (`BoardBody.plateAllowed`): a free board
    // after a fall, one the swimmer holds and one with the rigid rider on it keep the hull law their falls, holds and
    // climbs were calibrated on.
    board.plateAllowed = this.ducking;
    // Nor does a held board take the free board's rule for its own twist (`BoardBody.held`).
    board.held = this.ducking || this.recovery.state !== 'free';
    rider.ridden = 0;
    board.step(dt, water);
    if (this.washOff) {
      // Allow transient contact through chop. Release before the normal
      // handoff so the swimmer and leash take over in this very step.
      this.swampedTime = this.swamped(water) ? this.swampedTime + dt : 0;
      if (this.swampedTime >= 0.05) this.separate('lost board');
    }
    // The reserve drains while the rider sprint-paddles, and refills at anything else, on the board or off it.
    this.reserve.step(dt, sprinting);
    if (this.ducking) {
      this.stepDucking(dt, water, input);
    } else if (rider.attached) {
      // On the board the breath comes back, and the cord hangs slack.
      this.breath.step(dt, false, BREATH.relaxed);
      this.leash.tension = 0;
      this.leash.reeling = false;
    }
    let left = dt;
    if (!rider.attached && !surfer.active) {
      surfer.muscles = this.muscles;
      surfer.start(this.ownSpeeds(dt, rider.handoffState(this.handoff)));
      this.field?.still();
      surfer.linearMomentum(this.started.momentum);
      surfer.centerOfMass(this.started.center);
      // `lying: 'body'`: the body has moved with the board for a part of this step already; the water has it for the rest, so it moves once.
      if (this.handoff.ownRates) left = Math.max(0, dt - rider.ridden);
    }
    if (surfer.active && !this.ducking) {
      // Diving lets go of a held board (the leash keeps it).
      if ((input.duckDive ?? 0) > 0.3 && this.recovery.state !== 'free') this.recovery.release();
      if (this.partsWere) this.bodyField(water).carry(dt, surfer.waterAround);
      if (left > 1e-6) surfer.step(left, this.bodyField(water), { stroke: input.paddle, steer: input.steer, dive: input.duckDive ?? 0, up: this.risesBy(input) });
      // Held under, the breath drains, faster swimming, diving or swimming up than letting the water have you. The get-up
      // button costs no more than resting until the body can swim (`rising`): in the white water it does nothing yet.
      const working = input.paddle || (input.duckDive ?? 0) > 0.05 || surfer.rising;
      this.breath.step(dt, surfer.underwater, working ? BREATH.working : BREATH.relaxed);
      surfer.resolveBoardContact(board);
      const back = surfer.nodes[this.rider.stance === 'regular' ? 6 : 5];
      this.leashPlug(this.plug);
      if (!this.swimOld && (input.reel ?? false) && this.recovery.state === 'free') {
        // Hand over hand, the cord comes in through the hand nearer the board: its tail comes to the hand.
        const hand = this.reelingHand(this.plug);
        this.leash.step(dt, hand.position, hand, this.plug, board, true, 'hand');
      } else {
        this.leash.step(dt, this.leashAnkle(this.ankle), back, this.plug, board, this.swimOld ? (input.reel ?? false) : false);
      }
      // In the water, the pop-up input reaches for the board, and holding it reels the leash in; within reach
      // the grab pulls the body onto it.
      if ((input.popUp || input.reel) && this.recovery.state === 'free') this.recovery.tryGrab(board);
      const recovered = this.recovery.state !== 'free' ? this.recovery.step(dt, board) : 'free';
      if (recovered === 'prone-ready') this.climbOn();
      else if (recovered === 'climb-ready') this.climbOn(true);
    }
    if (wasAttached && !rider.attached) this.reefCause();
  }

  /** With `fallUp`, how the surfer swims up this step: with the hands on the board straight up beside it, until the climb; else ahead, while the get-up button is held. */
  private risesBy(input: RideInput): 'ahead' | 'here' | undefined {
    if (!this.swimsUp) return undefined;
    return this.recovery.state !== 'free' ? 'here' : input.reel || input.popUp ? 'ahead' : undefined;
  }

  /**
   * With `fallBody`: what a fall starts from, with how each part moved over the last step on the board, no more than `OWN_SPEED` m/s off the body's. A body of its own that lay or was getting up
   * (`lying: 'body'`) knows its parts' speeds and has said them already (`handoffState`).
   */
  private ownSpeeds<T extends { center: Vector3; velocity: Vector3; angularVelocity: Vector3; parts?: ArrayLike<number>; rates?: ArrayLike<number>; ownRates?: boolean }>(dt: number, state: T): T {
    if (state.ownRates) return state;
    const { partsWere } = this, { parts } = state;
    state.rates = undefined;
    if (!partsWere || !parts || !Number.isFinite(partsWere[0])) return state;
    const rates = new Float64Array(parts.length), own = this.heldCenter, whole = this.heldMomentum;
    for (let i = 0; i < parts.length; i += 3) {
      whole.fromArray(parts, i).sub(state.center);
      whole.crossVectors(state.angularVelocity, own.copy(whole)).add(state.velocity);
      own.set(parts[i] - partsWere[i], parts[i + 1] - partsWere[i + 1], parts[i + 2] - partsWere[i + 2]).divideScalar(dt).sub(whole);
      if (own.length() > OWN_SPEED) own.setLength(OWN_SPEED);
      own.add(whole).toArray(rates, i);
    }
    state.rates = rates;
    return state;
  }

  /**
   * Into the two-body duck-dive: the swimmer's body starts from the rigid rider's, its parts where they are, moving as
   * they were (the fall's own hand-over, `handoffState`), the board left to the water and the hands.
   */
  private beginDucking(): void {
    const { rider, board, surfer } = this;
    surfer.muscles = undefined;
    this.field?.still();
    surfer.start(rider.handoffState(this.handoff));
    surfer.linearMomentum(this.started.momentum);
    surfer.centerOfMass(this.started.center);
    board.rider = undefined;
    this.recovery.release();
    this.duckBody.start();
    this.ducking = true;
  }

  /**
   * A step of the two-body duck-dive, after the board's: the body steps in the water and against the board, then the
   * hands, arms and knee act between them (`DuckingBody`). It ends three ways: the hands lose the board (a fall, the body
   * swimming on the leash); let go and come back up with the body over the deck and the board near the surface, the
   * rider climbs back on from where the body is (`AttachedRider.climbFrom`, as after a swim); or let go and not up in
   * `DUCK_SURFACE_WAIT` s, the swimmer holds the board as after a fall (`BoardRecovery`), to climb on when it can.
   */
  private stepDucking(dt: number, water: SurfWater, input: RideInput): void {
    const { surfer, board, rider } = this;
    surfer.step(dt, this.bodyField(water), { stroke: false, steer: 0, dive: 0 });
    this.breath.step(dt, surfer.underwater, BREATH.working);
    surfer.resolveBoardContact(board);
    this.leash.tension = 0;
    this.leash.reeling = false;
    const back = rider.stance === 'regular' ? 6 : 5;
    const lost = this.duckBody.step(dt, input.duckDive ?? 0, surfer, board, back);
    if (lost) {
      this.endDucking();
      rider.release('balance');
      return;
    }
    const { duckBody } = this;
    if (duckBody.released <= 0 || duckBody.press.value > 0.05 || duckBody.knee.value > 0.05) return;
    if (this.backOver(water)) {
      this.endDucking();
      this.climbOn(true);
      return;
    }
    if (duckBody.released > DUCK_SURFACE_WAIT) {
      this.endDucking();
      rider.release('balance');
      this.recovery.tryGrab(board);
    }
  }

  private endDucking(): void {
    this.ducking = false;
    this.board.rider = this.rider;
  }

  /**
   * Back over the board after a dive: its deck near the surface (within `DUCK_BACK_DEPTH` m at its middle), deck up,
   * and the chest over it (above the deck, within its rails).
   */
  private backOver(water: SurfWater): boolean {
    const { board, surfer } = this;
    const deck = board.toWorld({ x: 0, y: deckHeight(board.shape, 0), z: 0 }, this.pelvis);
    if (water.surfaceAt(deck.x, deck.z) - deck.y > DUCK_BACK_DEPTH) return false;
    if (new Vector3(0, 1, 0).applyQuaternion(board.orientation).y < DUCK_BACK_UP || board.angularVelocity.length() > DUCK_BACK_RATE) return false;
    const chest = board.toLocal(surfer.getPartPosition('torso', this.spinPart), this.heldCenter);
    const above = chest.y - deckHeight(board.shape, chest.z);
    return above > -0.05 && above < DUCK_BACK_CHEST && Math.abs(chest.x) < board.shape.maxWidth / 2 + 0.1
      && Math.abs(chest.z) < board.shape.length / 2;
  }

  /** The swimmer's arm nearer the board's plug: the hand the cord comes in through. */
  private reelingHand(plug: Vector3): (typeof this.surfer.nodes)[number] {
    const [, , , left, right] = this.surfer.nodes;
    return left.position.distanceToSquared(plug) <= right.position.distanceToSquared(plug) ? left : right;
  }

  /**
   * Hold the board, the rider on it and the fallen surfer inside `bounds` after a step of `dt` (the rider's bounds, the
   * owner's 2026-10-09 playtest): each body past them is slowed and drawn back as a whole (`boundsPush`), the board and
   * its rider by one velocity change, the surfer's nodes by another, so none is moved and none pulls on another. Returns
   * how far past the bounds the rider is, m (the board while it is ridden, the surfer once fallen; 0 inside).
   */
  holdInside(bounds: RiderBounds, dt: number): number {
    const { board, rider, surfer, held } = this;
    const boardDepth = boundsPush(board.position.x, board.position.z, board.velocity.x, board.velocity.z, bounds, dt, held);
    board.velocity.x += held.x;
    board.velocity.z += held.z;
    if (rider.attached) {
      rider.velocity.x += held.x;
      rider.velocity.z += held.z;
      return boardDepth;
    }
    if (!surfer.active) return boardDepth;
    const center = surfer.centerOfMass(this.heldCenter);
    const momentum = surfer.linearMomentum(this.heldMomentum);
    const depth = boundsPush(center.x, center.z, momentum.x / surfer.mass, momentum.z / surfer.mass, bounds, dt, held);
    for (const node of surfer.nodes) {
      node.velocity.x += held.x;
      node.velocity.z += held.z;
    }
    return depth;
  }

  /**
   * Lying back down on the board after a grab: the rider remounts prone, and
   * the pair moves on with the linear momentum the swimmer and board had
   * together (an inelastic join, like the fall's handoff in reverse).
   */
  private climbOn(fromWater = false): void {
    const { board, rider, surfer, remount } = this;
    surfer.linearMomentum(remount.before).addScaledVector(board.velocity, board.mass);
    if (fromWater) {
      // Climbing on from where the body is (swim-back): the parts in `RIDER_PARTS` order, the fall body's own. Joined
      // rigidly, the pair turns as the swimmer did: the light board's spin is a few hundredths of the pair's angular
      // momentum (its own kept, it swung the heavy body round with it at the join).
      for (let i = 0; i < RIDER_PARTS.length; i += 1) surfer.getPartPosition(RIDER_PARTS[i], this.pelvis).toArray(this.climbParts, i * 3);
      if (rider.hasOwnBody) {
        // `lying: 'body'`: the body keeps its own speed and the board its own; the hands bring the two together.
        for (let i = 0; i < RIDER_PARTS.length; i += 1) surfer.nodes[i].velocity.toArray(this.climbRates, i * 3);
        rider.climbFrom(this.climbParts, board, this.climbRates);
        board.attach(rider);
        remount.after.copy(rider.velocity).multiplyScalar(rider.mass).addScaledVector(board.velocity, board.mass);
        surfer.active = false;
        this.recovery.release();
        remount.count += 1;
        return;
      }
      rider.climbFrom(this.climbParts, board);
      surfer.spin(board.angularVelocity);
    } else {
      rider.phase = 'prone';
    }
    board.attach(rider);
    // Mounted, the body moves with the deck under it, spin included: share the momentum around that.
    const spin = this.spinPart.subVectors(rider.velocity, board.velocity);
    board.velocity.copy(remount.before).addScaledVector(spin, -rider.mass).divideScalar(board.mass + rider.mass);
    rider.velocity.copy(board.velocity).add(spin);
    remount.after.copy(rider.velocity).multiplyScalar(rider.mass).addScaledVector(board.velocity, board.mass);
    surfer.active = false;
    this.recovery.release();
    remount.count += 1;
  }

  /**
   * The airborne lip strikes whoever is in its path after the step: the rider on
   * the board, or the fallen surfer. Each parcel keeps the momentum it has left.
   */
  strike(lip: LipParcelSource): void {
    const { rider, board, surfer } = this;
    if (rider.attached) rider.strikeBy(lip, board);
    else if (surfer.active) surfer.strikeBy(lip);
  }

  private bodyField(water: SurfWater): SurfWaterBodyField {
    if (!this.field || this.fieldWater !== water) {
      this.field = new SurfWaterBodyField(water, () => this.time);
      this.fieldWater = water;
    }
    return this.field;
  }
}
