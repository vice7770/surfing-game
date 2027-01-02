import {
  BAR_BREAK, CANYON_TERRACE, canyonArmAt, canyonBankEdge, canyonBankJoin, canyonBankOn, canyonBarAt, canyonBars, canyonEnd, canyonJoin, canyonOnset, canyonPeelAt, canyonReefSpan, canyonRunFray, canyonRunLineZ, canyonTerraceStart, canyonShape, canyonTerraceOn, createSpot, onDay, smoothstep, type BarBreakRule, type CanyonBed, type CanyonJoinRule, type CanyonLine, type CanyonMiddle, type CanyonShape, type SpotName, type SurfSpot,
} from './Bathymetry';
import { SeaFields } from './kernels/SeaFields';
import { BoussinesqSolver, KENNEDY_END, madsenSorensenWaveNumber } from './BoussinesqSolver';
import { BreakingModel, PeelTracker, aFrameEstimate, breakerDepthFor, type PeelEstimate } from './Breaking';
import { GRAVITY, shallowWaterWaveNumber, shoalingCoefficient } from './dispersion';
import { AERATION, AerationField } from './AerationField';
import { AdvectionStencil } from './AdvectionStencil';
import { FoamField, type FoamDecay } from './FoamField';
import { PlungingLip, lipThrow } from './PlungingLip';
import { TUBE_CAPACITY, carveGrid } from './tubeTable';
import { focusX } from './Refraction';
import { breakerForm, crestMotion, submergedCrest, waveHeightAt, type CrestMotion } from './CrestKinematics';
import { jetFlightTime, orthogonalGradient, reefOverturn, tubeGeometry, type TubeGeometry } from './Overturn';
import { planFirstSet, seaInSets } from './seaSets';
import { SeaState, type SpectrumParams } from './SeaState';
import { STAGE_2_ONLY, solverStage } from './solverStage';
import { testWaveSea, type TestWaveMode } from './testWave';
import {
  POOL, POOL_BARREL, POOL_REF, POOL_STRAIGHT, poolBarrelBreakDepth, poolBarrelRiddenAt, poolBreakDepth, poolFloorOf, poolPeriodOf, poolRefLine, poolRefOn, poolRiddenAt, poolSea, poolStraightBreakDepth,
  poolStraightAt, poolStraightDirection, poolStraightFrame, poolStraightPlatformZ, poolStraightRiddenAt, poolStraightStartOut, poolTankLayout, type PoolBarrelLayout, type PoolFloor, type PoolFloorFace, type PoolReefSwitch, type PoolSizeSwitch, type PoolWaves,
} from './pool';
import { SurfMeter, TAKE_OFF_BAND, type BreakingWave } from './SurfMeter';
import { SeaStateBoundary } from './SeaStateBoundary';
import { SideFeed } from './SideFeed';
import type { SurfZoneState } from './surfZoneState';
import type { LipImpact, RollerToes } from './SprayCloud';
import { OPEN_EDGE_RAMP, OPEN_EDGE_REACH, ShallowWaterSolver, stretchedEdges } from './ShallowWaterSolver';
import { riderBounds, sideMargin, type RiderBounds } from '../physics/riderBounds';
import { BREAKER_INDEX, describeSwell, type BreakerType } from './SwellReadout';
import { planSetRun, warmStart, type SetRunPlan } from './warmStart';
import { wholeSeaOf, type WholeSea } from './wholeSea';
import { BreakingFront, type FrontOptions } from './barrel/BreakingFront';
import { BARREL_SPOTS, barrelSpotOf, tubeFootMax, type PoolReachSwitch } from './barrel/barrelSpots';
import { tubeFaceOf, type TubeFace } from './barrel/faceAnchor';
import { POOL_RUN, poolRunHeld, poolRunLineZ, poolRunOn, poolRunPlan, poolRunShape, poolRunTakeOff, poolRunTank, type PoolRunConfig, type PoolRunShape } from './poolRun';
import { PoolRunHold, poolRunBreaking } from './PoolRunHold';
import { PoolWave } from './pool/PoolWave';
import { poolTubeCaseOf, type PoolTubeCase, type TubeShape } from './barrel/barrelLibrary';
import type { HeldRule } from './barrel/heldJetStep';
import { columnCrests, type CrestSample } from './barrel/crestOnset';
import { LANDMARK, type ProfileLibrary } from './barrel/ProfileLibrary';
import { advanceClocks, onsetTiming, throwContourDistance, type OnsetTiming } from './barrel/sliceClock';
import { SweptCrash } from './barrel/SweptCrash';
import { ThrownLip } from './thrownLip/ThrownLip';
import { AFTER_TUBE, TouchdownSeeds } from './barrel/touchdownSeeds';
import { CarrierSupport } from './barrel/carrierSupport';
import { latchTubeSpans, writeFrontRecords } from './barrel/frontRecords';
import { BARREL_SLOPE } from './barrel/sweptLoft';
import { SpillingFront, type SpillingFrontOptions } from './SpillingFront';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE, SpillingRoller, createLensView } from './SpillingRoller';
import { DRAWN_WANDER, frayBand, lobeToes, wanderRow, wanderScratch, wanderShare, type LobeFields, type WanderScratch } from './drawnEdges';
import { DRAWN_BAND, DrawnBandBuilder, applyClock, clipToWater, type DrawnBandCounts } from './drawnBand';
import { PocketBand } from './pocketBand';
import { CanyonHold, CanyonRun } from './CanyonHold';
import { CanyonPocket } from './CanyonPocket';
import { SteepFaceTracker, solverSteepSea, type SteepSea } from './SteepFaceTracker';
import { setSteepTop } from './steepMap';
import { BAND_LOOK_STRIDE, SPILLING_CURL, SpillingCurl } from './SpillingCurl';
import { BreakingPower } from './foamEngine/breakingPower';
import { FOAM_SECTIONS, FoamSections } from './foamEngine/foamSections';
import { FOAM_START, onSteepStrip, type FoamStart } from './foamEngine/foamStart';
import { WaveZone } from './library/WaveZone';
import type { WaveLibrary } from './library/WaveLibrary';

/** No drawn splashes (`drawnImpacts` without a spilling lip). */
const NO_IMPACTS: readonly LipImpact[] = [];
/** Where the drawn band's table keeps what `lobeToes` reads. */
const BAND_LOBE_FIELDS: LobeFields = { stride: ROLLER_STRIDE, crest: ROLLER_FIELD.crest, length: ROLLER_FIELD.length, scale: ROLLER_FIELD.scale };

/** Sea water, kg/m³ (the lip's impact energy for the aeration, G9). */
const WATER_DENSITY = 1025;

/** One lip throw (the tube report's measure, Part B). */
export interface LipThrowEvent {
  /** The jet's water the overturn asked for, and what the crest gave, m³. */
  asked: number;
  thrown: number;
  /** The breaking wave's height, m. */
  height: number;
  /** Where along shore the crest threw, m. */
  x: number;
  /** Where across shore the crest stood, m, the still depth there, m, and the breaker-point Iribarren number the throw read. */
  z?: number;
  depth?: number;
  iribarren?: number;
  tube: TubeGeometry;
  /** A reef break's vortex ratio (Mead & Black 2001), within the range they measured, and the gradient it climbs. */
  vortexRatio?: number;
  orthogonalGradient?: number;
  /** The jet's speed over its crest's. */
  speedOverCrest: number;
}

export interface SurfZoneConfig {
  spot: SpotName;
  seed: number;
  /** `?seaKernels=off`: the sea's widest loops in JavaScript, as where there is no WebAssembly SIMD (`SeaFields`; the same bits, slower). */
  seaKernels?: 'off';
  /** Significant wave height Hs, m: the buoy's, in deep water, unless `heightAt` is 'edge'. */
  significantHeight: number;
  /**
   * Where Hs is given (the wave-sizes spec): in deep water, shoaled to the tank's edge by linear theory
   * (the default), or at the edge (Practice's groundswell). The Canyon always takes it at the edge.
   */
  heightAt?: 'deep' | 'edge';
  peakPeriod: number;
  /** Mean direction from shore-normal, degrees (positive toward +x). */
  directionDegrees: number;
  /** cos-2s spreading exponent s. */
  spreading: number;
  /** Relative width of the frequencies arriving together from a distant storm; omitted for the full band. */
  bandwidth?: number;
  /** Still-water level above datum, m. */
  tide: number;
  componentCount?: number;
  /** Along-shore window width, m. */
  alongShore?: number;
  dx?: number;
  fineSpacing?: number;
  coarseSpacing?: number;
  spinUpPeriods?: number;
  /** Seconds between hand-over and the next set peak at the zone. */
  lead?: number;
  /** Local wind, m/s: positive onshore, negative offshore. */
  windSpeed?: number;
  /** Kennedy onset threshold as a fraction of √(gh); defaults per spot. */
  breakingOnset?: number;
  /**
   * How the paddler's hands meet water outrunning the stroke (`AttachedRiderOptions.stroke`, canyon-catch 2026-10-29):
   * 'feather', the default, edge-on; 'old', broadside as before (the `?stroke=old` dev switch, for A/Bs). Every spot's
   * rider; online rooms run the default.
   */
  stroke?: 'feather' | 'old';
  /**
   * 'old': the sea's surface held still through the bodies' step, as before popup-moving-face (2026-10-29); by default
   * the bodies sample it moving at its rise rate to each substep's time (`PhysicalSurfWaterOptions.surfaceMotion`). The
   * `?surfaceMotion=old` dev switch, for A/Bs. Every spot's bodies; online rooms run the default.
   */
  surfaceMotion?: 'old';
  /**
   * 'kinematic': the water's upward flow from both kinematic conditions, ∂η/∂t + u·∇η at the surface and −u·∇h at the bed
   * (3.9g; `PhysicalSurfWaterOptions.flowW`); by default ∂η/∂t alone. The `?flowW=kinematic` dev switch, opt-in, for
   * A/Bs. Every spot's bodies; online rooms run the default.
   */
  flowW?: 'kinematic';
  /**
   * 'old': the plain surface's heights read as before pool-barrel-perf (2026-11-06; `PhysicalSurfWaterOptions.plainHeight`):
   * every sample gathers its 16 render nodes again and weighs them through arrays. By default a sample in a cache scope
   * (the swept contact's build, the bodies' step) that needs the last sample's nodes keeps them: the same bits, faster.
   * The `?plainHeight=old` dev switch, for A/Bs. Every spot's water; online rooms run the default.
   */
  plainHeight?: 'old';
  /**
   * 'old': the worker's swept contact under the face ruling (the Wave Pool's straight Barrel) builds every row's heights
   * and normals at each update, as before pool-barrel-perf (2026-11-06); by default it finds them as its queries need
   * them (`SweptContact.forFaceWorker`): the same answers. The `?contactRows=old` dev switch, for A/Bs; online rooms run
   * the default.
   */
  contactRows?: 'old';
  /**
   * 'old': the device gets the water the CPU changed between its steps as one span, from the first changed cell to the
   * last, as before barrel-gpu (2026-11-06; `GpuBoussinesq.configure`); by default each run of changed cells. The
   * same water on the device either way. The `?deviceWater=old` dev switch, for A/Bs. Every spot on the device; online
   * rooms run the default.
   */
  deviceWater?: 'old';
  /**
   * 'old': a lip's launch marks the whole water changed, so the device gets all of it, as before barrel-gpu
   * (`PlungingLip.launchMarks`); by default the cells the launch takes water and momentum from. The same water either way.
   * The `?launchWater=old` dev switch, for A/Bs. Every spot with a lip; online rooms run the default.
   */
  launchWater?: 'old';
  /**
   * 'old': the device gets the whole plunge zone whenever a cell enters or leaves it, as before barrel-gpu; by
   * default those cells alone. The device reads only whether a cell's hold runs, which is the same either way. The
   * `?devicePlunge=old` dev switch, for A/Bs. Every spot on the device; online rooms run the default.
   */
  devicePlunge?: 'old';
  /**
   * 'off': a sea periodic along shore (the Wave Pool's straight Barrel) steps on the CPU, as before barrel-gpu (2026-11-06),
   * where by default the GPU steps it as every other spot (its rows' cyclic solves on the device). The `?barrelGpu=off` dev
   * switch, for A/Bs; online rooms run the default.
   */
  barrelGpu?: 'off';
  /**
   * 'old': back on the board after a wipeout as before swim-back (2026-10-29): the reel to the ankle, and the hands' and
   * chest's springs pulling the body onto the deck (`RideSessionOptions.swim`); by default the reel brings the tail to
   * the hand and the swimmer climbs on from where the body is. The `?swim=old` dev switch, for A/Bs; online rooms run
   * the default.
   */
  swim?: 'old';
  /**
   * 'old': a roller's froth drags a board's whole wetted hull anywhere in the lens's footprint, past its g-blended flow
   * and uncapped, as before bottom-stop (2026-10-29); by default only where the lens reaches (ξ ≤ g), past the roller's
   * own water (c·n̂), at most its grip on the face (Duncan's shear) and on the share of the hull's depth it covers
   * (`PhysicalSurfWaterOptions.froth`). Only the Canyon has roller lenses. The `?froth=old` dev switch, for A/Bs; online
   * rooms run the default.
   */
  froth?: 'old';
  /**
   * The Canyon's foam layer held steady (`?foamLayer=steady`, dev, off by default; docs/research/foam-steps-2026-12-16):
   * its roller lenses count by how thick they are (`PhysicalSurfWaterOptions.foamLayer`), and the table they are drawn and
   * felt from changes between two steps no faster than foam is made and rises out (`RollerOptions.steady`). The water never
   * feels it. Absent: as before. Online rooms pin it absent: the riders must meet the same foam on every client.
   */
  foamLayer?: 'steady';
  /**
   * With `foamLayer: 'steady'`, 'stage' (`?rollerToe=stage`, dev, off by default): the Canyon's roller lenses drawn and felt no
   * longer than a roller of their height, H / tan θ (`RollerOptions.toe`), in place of all the way to the foot of the water's
   * face. The water never feels it. Absent, or without the steady layer (so in an online room, which pins that absent): as before.
   */
  rollerToe?: 'stage';
  /**
   * 'old': letting Compress go, the rider's legs extend at their full pace, as before compress-exit (2026-10-29); by
   * default no faster than the stance's spring can catch the body (`AttachedRiderOptions.extension`). Every spot. The
   * `?extension=old` dev switch, for A/Bs; online rooms run the default.
   */
  extension?: 'old';
  /**
   * 'off': the riders' Snap input is ignored, as before the snap stance (2026-11-03; `RideSessionOptions.snap`). Every
   * spot. The `?snap=off` dev switch, for A/Bs; online rooms run the default.
   */
  snap?: 'off';
  /**
   * 'old': the riders' Snap set up at the balance's calm pace, as before snap-quick (2026-11-05); by default the shoulders
   * and the weight go onto the tail as fast as the body can take them (`RideSessionOptions.snapQuick`). Every spot. The
   * `?snapQuick=old` dev switch, for A/Bs; online rooms run the default.
   */
  snapQuick?: 'old';
  /**
   * 'lean': the riders' Snap leans for its own turn, up to 70° (snap-lean, 2026-11-05; `RideSessionOptions.snapPivot`),
   * opt-in; by default the steer's 50°, as before. Every spot. The `?snapPivot=lean` dev switch, to ride; online rooms run
   * the default.
   */
  snapPivot?: 'lean';
  /**
   * 'old': Snap let go, the riders' weight stays over the tail until the balance's band is crossed, as before
   * snap-recentre (2026-11-06; `RideSessionOptions.snapRecentre`); by default it is centred again. Every spot. The
   * `?snapRecentre=old` dev switch, for A/Bs; online rooms run the default.
   */
  snapRecentre?: 'old';
  /**
   * 'old': with `snapPivot: 'lean'`, a Snap turning up the face leans as far as a top turn, as before snap-upturn
   * (2026-11-08; `RideSessionOptions.snapUpturn`); by default it asks for the steer's rail. The `?snapUpturn=old` dev
   * switch, for A/Bs.
   */
  snapUpturn?: 'old';
  /**
   * 'deep': Snap's legs load to the tube tuck's 0.45 m (snap-carve, 2026-11-08; `RideSessionOptions.snapDepth`); by
   * default as deep as Compress. Every spot. The `?snapDepth=deep` dev switch, opt-in, to ride; online rooms run the default.
   */
  snapDepth?: 'deep';
  /**
   * 'on': a full steer under Snap stamps the weight past the tail for a moment, then back over the fins (snap-stamp,
   * 2026-11-08; `RideSessionOptions.snapStamp`); by default Snap as before. Every spot. The `?snapStamp=on` dev switch,
   * opt-in, to ride; online rooms run the default.
   */
  snapStamp?: 'on';
  /**
   * 'on': the riders' two legs act apart (rider-agile, 2026-11-09; `RideSessionOptions.agile`): a full steer under Snap
   * launches the tail with the feet's couple in place of the stamp. Every spot. The `?agile=on` dev switch, opt-in, to
   * ride; online rooms run the default.
   */
  agile?: 'on';
  /**
   * 'on': at a rail change the riders' legs push the body toward the new rail against the board at the back foot, in
   * the lean-out pull's place (leg-drive, 2026-11-10; `RideSessionOptions.legDrive`). **'turn'** is that and the
   * compressed turn's lean led in by the same pair, in COMPRESS_PULL's place (step 3.2t; `AttachedRider`'s `legTurn` note).
   * Every spot. The `?legDrive=on` and `?legDrive=turn` dev switches, opt-in, to ride; online rooms run the default.
   */
  legDrive?: 'on' | 'turn';
  /**
   * The hull's cross-section (step 3.2u; `RideSessionOptions.hull`): **'rail'** gives the board a real rail band — its
   * own normals, with the buried rail's suction and its ventilation latch — in place of the single flat-bottom normal
   * every patch has carried until now. `railSuction: 'off'` builds the section and makes no suction, which tells the
   * geometry's effect from the grip's. `compressPull: 'off'` deletes the old rider's unpaired compressed-turn pull.
   * Every spot. The `?hull=rail`, `?railSuction=off` and `?compressPull=off` dev switches, opt-in; online rooms run the
   * default.
   */
  hull?: 'rail';
  railSuction?: 'off';
  compressPull?: 'off';
  /**
   * 'on': on a standing, stick-only carve the riders' legs flex with the turn's load, to a moderate crouch at most
   * (carve-flex, 2026-11-10; `RideSessionOptions.carveFlex`). Every spot. The `?carveFlex=on` dev switch, opt-in, to
   * ride; online rooms run the default.
   */
  carveFlex?: 'on';
  /**
   * 'drive': under Snap with the stick pushed, the riders' legs load as the Snap begins and extend as the board comes
   * round, in place of holding Snap's full depth (snap-legs, 2026-11-10; `RideSessionOptions.snapLegs`). Every spot.
   * The `?snapLegs=drive` dev switch, opt-in, to ride; online rooms run the default.
   */
  snapLegs?: 'drive';
  /**
   * 'on': a Snap taken on the other rail keeps the riders' weight where it is until the body has come over the board,
   * the back foot pushing it across, and only then weights the tail (snap-cross, 2026-11-10;
   * `RideSessionOptions.snapCross`). Every spot. The `?snapCross=on` dev switch, opt-in, to ride; online rooms run the default.
   */
  snapCross?: 'on';
  /**
   * 'cap': the riders' standing contact makes no energy on steep water: when the feet cannot give the push the coupled
   * solve needs, the board takes only what the legs give, and the contact's net power stays within a human's (ruling 27's
   * A-lite, 2026-11-12; `RideSessionOptions.legPower`). Every spot. The `?legPower=cap` dev switch, opt-in, to ride;
   * online rooms run the default.
   */
  legPower?: 'cap';
  /**
   * 'new': the riders are the new surfer (docs/research/new-rider/design.md, ruling 29; `RideSessionOptions.rider`). Step
   * 3.1: standing, the body free along the board too, leaning with the face; softer knees with a strength cap; the
   * contact's power within A-lite's window. Every spot. The `?rider=new` dev switch, opt-in, to ride; online rooms run
   * the default.
   */
  rider?: 'new';
  /**
   * 'deck': the standing riders' felt vertical is low-passed on the **deck's own axes** rather than in the world (step
   * 3.3c, the wave-shape advisor's second ruling of 2026-11-15; `RideSessionOptions.feltFrame`) — what a body-fixed
   * sensor does, so the same 0.1 s costs `T · d(tilt)/dt` instead of `Ω · T` against a rolling deck. No force, no hull
   * law and no spot's drive changes. Every spot. The `?feltFrame=deck` dev switch, opt-in, to ride; online rooms run the
   * default.
   */
  feltFrame?: 'deck';
  /**
   * 'achieved': the new surfer's balance reads the **knees' travel left** at the depth its leg has actually reached
   * rather than at the depth the player commands, so its own knee drop spends the travel it is using instead of
   * reaching `CROUCH_DEPTH` on a standing stance and leaving Compress nothing to add (step 3.3f;
   * `RideSessionOptions.kneeRoom`, `humanBalance`'s `stanceRoom`). The new surfer (`?rider=new`) only; nothing on the
   * default rider, no force and no hull law is touched. Every spot. The `?kneeRoom=achieved` dev switch, opt-in, to
   * ride; online rooms run the default.
   */
  kneeRoom?: 'achieved';
  /**
   * 'keep': **a deep crouch keeps its catching reach.** The stance room's hip range and arms are read at the riding
   * stance (±1.2 rad, arms free) whatever the leg's depth is, while the knees' travel stays the stance's own, so
   * Compress no longer trades its moment bar away for a reach of 0.16–0.18 m against the standing stance's 0.25–0.35
   * (step 3.3g §2b; `RideSessionOptions.stanceReach`, `humanBalance`'s `stanceRoom`). **The owner's ruling of
   * 2026-11-16**, in their words: *"Keep the reach in Compress — a deep crouch keeps its arms and hip swing."* It
   * moves the hip's stop as well as the fall test's credit, and the arms really go out. The new surfer (`?rider=new`)
   * only; nothing on the default rider, no force and no hull law is touched. Every spot. The `?stanceReach=keep` dev
   * switch, opt-in, to ride; online rooms run the default.
   */
  stanceReach?: 'keep';
  /**
   * 'feet': **the ankle's torque is bounded by the moment the soles can transmit** — `legLoad` times the feet's own
   * half-width across, the bound `AttachedRider`'s LEAN_IN_RATE note already derives at 93 N·m and nothing enforced
   * (step 3.3i; `RideSessionOptions.ankleLimit`). Step 3.3i measured the shipped ankle demanding **up to 717 N·m,
   * past that bound in 2.3–10.1 % of substeps and by up to 4.9×**, on twelve full-stick runs. It is the joint's own
   * limit and not a cap on a number: the board's share of the ankle's couple is carried where it always was, by the
   * contact reaction applied at the rider's centre of mass, and the two were measured to pair to 4.24 N·m at the
   * median. Past the clamp the sole is on its edge and the body is not held — which is a topple. The new surfer
   * (`?rider=new`) only; no force and no hull law is touched. Every spot. The `?ankleLimit=feet` dev switch, opt-in,
   * to ride; online rooms run the default.
   */
  ankleLimit?: 'feet';
  /**
   * 'load' or 'wide': **the bound on the rest the balance may command at the ankle** (step 3.3k;
   * `RideSessionOptions.ankleRange`). Step 3.3j measured that bound — ANKLE_REST_RANGE, ±14.32° — **at its stop when
   * the rider goes, in 62 of 72 runs**, while the hip had room left in 69 of 72, and named widening it as the one A/B
   * worth running. 'load' is the bound's own derivation (`rollModel.bankAuthority`'s `restRange`) with the live load
   * and the live sole instead of one body weight and 0.13 m, so it is identically the shipped bound at one body
   * weight, wider under load and narrower when the feet go light; 'wide' is twice the shipped bound and is paid for by
   * no geometry. Only the bound on the commanded rest moves: the hip's share and the old rider are untouched. The new
   * surfer (`?rider=new`) only; no force and no hull law is touched. Every spot. The `?ankleRange=load|wide` dev
   * switch, opt-in, to ride; online rooms run the default.
   */
  ankleRange?: 'load' | 'wide';
  /**
   * Step 3.4i: **the 70 degree clamp on the MEASURED bank lifted.** `AttachedRider.frame` measures the body's bank as
   * how far its centre of mass leans over the feet and clamps that **reading** to plus or minus MAX_BANK at three
   * sites; the reading is then the datum for the ankle's own spring and for the body's frame, so past 70 degrees the
   * spring pulls against a lean the body is not at. Step 3.4h measured `bankFall` at 70.00 exactly in 21 of 24 runs
   * of the shipped arm, so the published fall classifier's 45 degree threshold sits on a truncated column. `'off'`
   * removes those three clamps and nothing else: every other MAX_BANK bounds a force or a command, not a reading.
   * The new surfer (`?rider=new`) only; no force and no hull law is touched. Every spot. The `?bankClamp=off` dev
   * switch, opt-in, to ride, and pinned off in the online rooms.
   */
  bankClamp?: 'off';
  /**
   * 'hip': **THE BODY BANKS WITH THE DECK** (step 3.5i, the spec's step 3.1; `RideSessionOptions.bodyBank`,
   * `AttachedRiderOptions.bodyBank`). Turning, `3.5/board-slips-away.md` measured the deck banking past 20 degrees at
   * 0.683 s while the body does not bank with it, on a foot support 0.260 m across in every stance — so the two may
   * differ by only 10.9 degrees before the centre of pressure pins at the support's edge (`limit = 'tip'`, 90 of 90
   * riders). ONE term and no drive: `project`'s bound gains the rotor's own angular momentum rate, which the
   * centre-of-pressure identity has and the code left out, so a body whose trunk is being thrown stops paying for its
   * own hip strategy at the sole. `tip` goes from 90 of 90 to 66 of 90 on his spot and the pinned share from 52.0 to
   * 32.3 per cent; the friction cone binds in 28 of 90 riders against 6. The new surfer (`?rider=new`) only; no force
   * is invented, no hull law is touched. Every spot. The `?bodyBank=hip` dev switch, opt-in, to ride, pinned off in
   * the online rooms.
   */
  bodyBank?: 'hip';
  /**
   * '1.5' | '2' | '4' | '4.5': **the minimum carved radius the rider's COMMANDED lean is bounded by, m** (step 3.5a,
   * the owner's ruling of 2026-11-17 *"cap the ask"*; `RideSessionOptions.askCap`, `AttachedRiderOptions.askCap`), so
   * the bound on both the balance's own reference and the steer's request is `θ_max = atan(v² / (g R_min))` — 4.9° at
   * 1.3 m/s, 25° at 3, 52° at 5 on the advisor's 2.0 m.
   *
   * **The cap already ships** at `TURN_RADIUS = 4.5 m` on both lines, and shipped it is **0 off the plane**, so below
   * 3 m/s the rider already asks to stand plumb. Every value here therefore *loosens* the low-speed ask and tightens
   * nothing: the switch replaces R_min **and** removes the planing gate, and `'4.5'` isolates the gate alone. R_min is
   * the one unsourced number in it — nobody has published a shortboard's minimum carved radius.
   *
   * It bounds a **command**: no torque, damper, brake or yaw moment is added, and no force in the game changes. The
   * new surfer and the old both read it, since both reference lines are capped in `prepareBank`. Every spot. The
   * `?askCap` dev switch, opt-in, to ride, and pinned off in the online rooms.
   */
  askCap?: '1.5' | '2' | '4' | '4.5' | '9';
  /**
   * Step 3.5b, **shipped by default since step 3.5c**: **the stance ladder's fourth rung read**, the tube tuck's
   * 0.45 m of leg depth (`STANCE_TUCK`, measured from de Leva's segments in `3.2/inertia.probe.ts`). Without it
   * `stanceAt` clamps the depth at Compress's 0.30 m, and on `?rider=new` the ACHIEVED depth already passes that
   * ceiling in 0.11-0.96 of Compress's live ticks because the balance's own knee drop adds up to 0.044 m over the
   * command (step 3.3f) - so the balance designed and coupled those ticks as Compress, on a pendulum 37.5 % too long
   * and an inertia 1.89x out. The row adds the tuck to `stanceAt`/`bodyInertiaAt` **and** a fourth knot to the gain
   * schedule (neither reaches the gains without the other).
   *
   * **The owner's ruling D of 2026-11-17, "keep the row"**, with its cost stated: 0.70 s off Compress's median ride
   * on step 3.5b's own 20-run cell, falls unchanged at 20 of 20. `'off'` is the old three-row plant, kept so a ride
   * can be priced against this track's pre-ruling numbers; `'on'` is the shipped behaviour said out loud. The new
   * surfer only; no force and no hull law. Every spot. The `?stanceDeep` dev switch, pinned to the ship default in
   * the online rooms.
   */
  stanceDeep?: 'on' | 'off';
  /**
   * Step 3.5b: **the deepen button** (ruling C's addition of 2026-11-17, *"keep the held compress, both patterns are
   * real"*). `'on'`: full manual crouch reaches the tube tuck's depth (MANUAL_CROUCH_DEPTH, 0.45 m) anywhere, not only
   * under a tube's curl, and Compress no longer fades that extra tuck away - so the crouch key deepens whatever stance
   * is held, landing in the 35-50 %-of-standing spike band four of the five video references show at turn entry. **On
   * the owner's input only: no automatic dip, and no clock, timer, fatigue or stamina anywhere in it** (the owner's
   * *"lets leave it as infite stamina"*). One existing posture target is ungated; no force and no new quantity. Every
   * spot. The `?deepen=on` dev switch, opt-in, to ride, and pinned off in the online rooms.
   */
  deepen?: 'on';
  /**
   * Step 3.5g: **the arm carriage channel** (`engine-target.md` rows 4, 5 and 15; the owner's "geometry rows first" of
   * 2026-11-18). The drawn standing hands get a **height, a spread and a left/right of their own**, answering the
   * player's own stick and **never leg depth** (both *"tall ⇒ arms spread"* and *"deep ⇒ arms spread"* are refuted by
   * the footage): both hands low and drawn in at rest, the lead hand down at the rail with the rear arm up and back at
   * a turn's load, and the rear arm overhead only on a hard ask. Fast up and slow back, so the hand can arrive before
   * the rail bites and stay after the ask drops.
   *
   * `'on'` is the whole channel; `'rest'` holds the rest carriage whatever the stick says (row 15 on its own, for the
   * A/B). **Drawing only: no part mass moves, no force is added and no existing force changes.** No clock, no timer,
   * no fatigue and no stamina. Every spot. The `?armCarry=on|rest` dev switch, opt-in, to ride, and pinned off in the
   * online rooms (the drawn hands are on the wire).
   */
  armCarry?: 'on' | 'rest';
  /**
   * Step 3.6z (`RideSessionOptions.flows`; `docs/research/stability/three-flow/`): Vicente's three-flow surfer, part 1 —
   * the reactions drawn only (the arms from the plan's asked lean, the lead hand at the water, the brace from the judge's
   * reserve, the head's look) and the plan's way in with an empty library. The `?flows=three` dev switch, opt-in, to
   * ride, and pinned off in the online rooms.
   */
  flows?: 'three';
  /**
   * Step 3.8a (`RideSessionOptions.legTwist`; `docs/research/stability/lower-stance/`): the planted legs resist the hips'
   * twist, a passive stiffness and damping that grow as the legs bend. The `?legTwist=chain` dev switch, opt-in, to ride,
   * and pinned off in the online rooms.
   */
  legTwist?: 'chain' | 'braced';
  /**
   * Step 3.8b (`RideSessionOptions.twistPicture`, `legTwistDamp`; `docs/research/stability/agile-compress/`): the balance
   * designed for the legs' twist (with `legTwist`), and the legs' damping moved toward 3.8a's CF8 (with `braced`). The
   * `?twistPicture=on` and `?legTwistDamp=0.5|1` dev switches, opt-in, to ride, and pinned off in the online rooms.
   */
  twistPicture?: 'on' | 'estimate' | 'gains';
  legTwistDamp?: '0.5' | '1';
  /**
   * Step 3.8c (`RideSessionOptions.ankleLever`; `docs/research/stability/deep-lean/`): the across ankle's spring and damper
   * × min(1, L / 0.846 m), the leg's length now, so every stance keeps standing tall's ratio to the weight's toppling
   * stiffness; `on` designs the balance's picture by the same law. The `?ankleLever=body|on` dev switch, opt-in, to ride,
   * and pinned off in the online rooms.
   */
  ankleLever?: 'body' | 'on';
  /**
   * Step 3.8d (`RideSessionOptions.leanMetres`; `docs/research/stability/lean-metres/`): while Compress or the crouch is
   * held, the balance is asked for the lean that puts standing tall's moment on the board. The `?leanMetres=…` dev switch,
   * opt-in, and pinned off in the online rooms.
   */
  leanMetres?: 'moment' | 'height' | 'moment-stick' | 'height-stick' | 'moment-body' | 'height-body';
  /** Step 3.8d (`RideSessionOptions.turnDip`): the dip built into Compress at the turn's entry; `?turnDip=on`, a diagnostic, never served. */
  turnDip?: 'on';
  /** Step 3.8e (`RideSessionOptions.rollEdge`; `docs/research/stability/roll-edge/`): the board stopped before the edge while the stick is held; `?rollEdge=on|low|tall|keep` (3.8g: `ahead`, `docs/research/stability/edge-ahead/`), opt-in, pinned off in the online rooms. */
  rollEdge?: 'on' | 'low' | 'tall' | 'keep' | 'ahead';
  /** Step 3.8p (`RideSessionOptions.boardFirst`; `docs/research/stability/board-first/`): at the stick's reversal the hips (and the feet) act the new way for a window; `?boardFirst=hips|feet|pace`, opt-in, pinned off in the online rooms. */
  boardFirst?: 'hips' | 'feet' | 'pace';
  /** Step 3.8r (`RideSessionOptions.reverseDip`; `docs/research/stability/reverse-dip/`): at the stick's reversal the legs sink half a rung (`sink`), with the lean's pace doubled (`sink-pace`), or Compress let go for 0.25 s with the pace doubled (`up-pace`, a diagnostic); `?reverseDip=sink|sink-pace|up-pace`, opt-in, pinned off in the online rooms. */
  reverseDip?: 'sink' | 'sink-pace' | 'up-pace' | 'sink-pace-compress';
  /** Step 3.8u (`RideSessionOptions.entryPace`; `docs/research/stability/entry-pace/`): at the stick's onset from centre the legs sink half a rung with the lean's pace doubled (`sink-pace`), the same only with Compress held (`compress`), or the doubled pace alone (`pace`, a diagnostic), or that doubled pace only with Compress held (`pace-compress`, step 3.8v); `?entryPace=sink-pace|compress|pace|pace-compress`, opt-in, pinned off in the online rooms. */
  entryPace?: 'sink-pace' | 'compress' | 'pace' | 'pace-compress';
  /** Step 3.9b (`RideSessionOptions.stanceFwd`; `docs/research/stability/stance-forward/`): both feet, the stance point and the feet's pressure target 5, 10 or 15 cm further toward the nose; `?stanceFwd=5|10|15`, opt-in, pinned off in the online rooms. */
  stanceFwd?: '5' | '10' | '15';
  /** Step 3.9d (`RideSessionOptions.carveRelease`; `docs/research/stability/carve-release/`): the exit, carve forward and release back; `?carveRelease=r1|r2|r3`, opt-in, pinned off in the online rooms. */
  carveRelease?: 'r1' | 'r2' | 'r3';
  /** Step 3.9e (`RideSessionOptions.exitEarly`; `docs/research/stability/exit-early/`): the exit starts as the stick eases back; `?exitEarly=x1|x2`, opt-in, pinned off in the online rooms. */
  exitEarly?: 'x1' | 'x2';
  /** Step 3.9l (`RideSessionOptions.hipLead`; `docs/research/stability/hip-lead/`): at the stick's onset from centre, with Compress held, the hip-across rotor throws the upper body away from the steer for a short window, its reaction leaning the body and rolling the deck into the turn; `?hipLead=compress`, opt-in, pinned off in the online rooms. */
  hipLead?: 'compress';
  /** Step 3.9k part 7 (`RideSessionOptions.climbUnder`; `docs/research/stability/climb-under/`): after a fall, the hands bring the board under the chest before the climb back on; `?climbUnder=on`, opt-in, pinned off in the online rooms. */
  climbUnder?: 'on';
  /** Step 3.9o (`RideSessionOptions.frontPump`; `docs/research/stability/front-pump/`): the front pump on a button (pad L3 standing, key F): a fast down-and-up of the legs with a push along the board's heading from the stance; `?frontPump=on`, opt-in, pinned off in the online rooms. Step 3.9p (`docs/research/stability/front-pump-legs/`): `?frontPump=legs`, the leg-driven press: the legs bend and press the board, the drive from the press. */
  frontPump?: 'on' | 'legs';
  /**
   * Step 3.5h: **the trunk's fold moves the body's mass, and the drawn trunk stops being a function of leg depth**
   * (rows 1 and 2 of `docs/research/new-rider/3.5/engine-target.md`; `RideSessionOptions.trunk`,
   * `AttachedRiderOptions.trunk`, `RIG_SWITCHES.trunk`). The new surfer's hip rotor turns the mass model's own
   * torso, head and arms about the physical pelvis, on the axis `StandingBody.couple` already pairs its torque on;
   * and standing, the rig draws that one trunk instead of interpolating a second one from leg depth. **Geometry: the
   * torque was already paired and already booked, and no force, drive or constant is added.** The new surfer
   * (`?rider=new`) only. Every spot. The `?trunk=mass` dev switch, opt-in, to ride, and pinned off in the online
   * rooms.
   */
  trunk?: 'mass';
  /**
   * 'hull': the riders' boards resolve the water's **hydrostatic support** along the **hull** normal where the deck is
   * dry and the patch planes, blending back to the water-surface normal as it floats or submerges (step 3.3d, the
   * wave-shape advisor's item 2; `RideSessionOptions.buoyFrame`, `hullForces`' `HULL_BUOYANCY`). One existing force is
   * rotated, not added — but it is a **hull law**, so it changes how every spot drives the board and the owner asked
   * for it behind a switch, measured, with nothing changing until they say so. Every spot. The `?buoyFrame=hull` dev
   * switch, opt-in, to ride; online rooms run the default.
   */
  buoyFrame?: 'hull';
  /**
   * 'tilt': the balance's own internal model reads the water's twelve captive derivatives at the board's heel
   * **against the water** and takes the face's own tilt as a measured input, instead of reading them at the board's
   * roll from the **world's level** (step 3.3p; `RideSessionOptions.waterHeel`, `DesignWeights.waterHeel`). Every one
   * of those derivatives was measured in a lab against a flat free surface, so on a face the model is reading them at
   * an angle the lab never measured — a datum defect, found by reading. **Measured and not a fix**: it takes the
   * model's own water roll moment from 2.06–3.59× the game's to 0.97–2.93× and the share of ticks whose roll
   * acceleration it gets the SIGN of right from 0.190–0.462 to 0.390–0.825, and it makes both rows' magnitudes worse,
   * because that row is a near-cancellation. Nothing in the force path moves and no gain changes: the tilt is an
   * input to the predictor, so with the switch off the design is byte-for-byte the one that ships. The new surfer
   * (`?rider=new`) only. Every spot. The `?waterHeel=tilt` dev switch, opt-in, to ride; online rooms run the default.
   */
  waterHeel?: 'tilt' | 'predict' | 'ref';
  /**
   * 'deck' | 'felt' | 'both': the mount made to agree with its own argument (step 3.4e;
   * `RideSessionOptions.mountAgree`, `AttachedRiderOptions.mountAgree`). 'deck' places the standing body square to
   * the deck at **any** entry speed instead of plumb to the world below `PLANING_SPEED`; 'felt' seeds the felt
   * vertical's low pass at the **face's own normal** instead of the world's vertical; 'both' does both. Two initial
   * conditions at the moment of standing up; no force and no control law changes. The new surfer (`?rider=new`) only.
   * Every spot. The `?mountAgree` dev switch, opt-in, to ride; online rooms run the default.
   */
  mountAgree?: 'deck' | 'felt' | 'both';
  /**
   * 'two': the balance's own internal plant gives the rider's body an inertia of its own in the frontal plane, so the
   * board's roll, the body's bank, the turn and the sway are solved **together** and the force at the feet comes out
   * of the solve, instead of the body being a point mass on a massless leg whose reaction is the substituted
   * `τ / h − m g θ` (step 3.4a; `RideSessionOptions.riderBody`, `DesignWeights.riderBody`). The shipped plant is the
   * zero-inertia limit of the same system, which is what 'control' runs and what the tests assert. It changes the
   * plant the design, the filter and the predictor are built on; it changes no control law and no force in the game.
   * The new surfer (`?rider=new`) only. Every spot. The `?riderBody=two` dev switch, opt-in, to ride; online rooms
   * run the default.
   */
  riderBody?: 'two' | 'control' | 'symmetric';
  /**
   * 'point' | 'fixed' | 'plant': the balance's two **optional** costs — the bank's cost as each stance's own limit
   * (step 3.2n) and the capture point's own rank-one cost (step 3.2j), **neither of which the shipped design has** —
   * turned on together, with the capture point's ω₀ the point mass's `√(g/L)` ('point', which is 3.2j's and 3.2n's own
   * design and the control), the body's own with its feet held ('fixed'), or the plant's own solved rate ('plant')
   * (step 3.4b; `RideSessionOptions.riderCost`, `DesignWeights.captureOmega`). It changes the **cost** the gains are
   * designed against, no force in the game. The new surfer (`?rider=new`) only, and meant to ride alongside
   * `?riderBody=two`. Every spot. The `?riderCost` dev switch, opt-in; online rooms run the default.
   */
  riderCost?: 'point' | 'fixed' | 'plant';
  /**
   * '4.5' | '5' | '6': the lowest row of the balance's own plant table (`PLANT_SPEEDS`) its internal model may be
   * built on, m/s (step 3.4m; `RideSessionOptions.plantFloor`, `DesignWeights.plantFloor`). Shipped, the lookup
   * clamps to the table's first speed, so **every design at or below 4 m/s reads row `'4'`** — the table's own
   * sign-turnover row, measured at 46.4° of trim and 0.513 m of draft, while the game's board down there rides at
   * 16.0–17.3° and 0.273–0.301 m, nearest measured row `'4.5'` (README Parts 11–12). Each value is a row the lab
   * measured; none is invented. It changes the **plant** the design, the filter and the predictor are built on; it
   * changes no control law and no force in the game. The new surfer (`?rider=new`) only. Every spot. The
   * `?plantFloor` dev switch, opt-in, to ride; online rooms run the default.
   */
  plantFloor?: '4.5' | '5' | '6';
  /**
   * 'face': the new surfer's balance reads its water tables at the equivalent speed min(12, 1.68 v) instead of the
   * speed through the water, and its gain schedule reaches down to 3 m/s (step 3.5w; `RideSessionOptions.plantSpeed`,
   * `DesignWeights.plantSpeed`; `docs/research/new-rider/3.5/plant-rows.md` §8). It changes the plant the design is
   * built on, no force in the game. The `?plantSpeed` dev switch, opt-in, to ride; online rooms run the default.
   * 'taper' (plant-rows.md §9): max(v, min(1.68 v, 7.8)) — face's below 4.64 m/s, the 7.8 m/s water up to 7.8, the speed above.
   */
  plantSpeed?: 'face' | 'taper';
  /**
   * 'on' | 'model': the face in the new surfer's balance model (step 3.5r; `RideSessionOptions.faceTrim`,
   * `DesignWeights.faceTrim`): the face's tilt across the heading, sensed through the balance's own delay, drives its
   * internal model through the face's whole first-order column; 'on' also moves its reference to the face's neutral
   * trim. A change of model and reference, no force and no authority. The new surfer (`?rider=new`) only. The
   * `?faceTrim` dev switch, opt-in, to ride; online rooms run the default.
   */
  faceTrim?: 'on' | 'model';
  /**
   * 'ref': the new surfer's balance holds the line with the stick centred (step 3.5s; `RideSessionOptions.holdLine`,
   * `DesignWeights.holdLine`): standing, the stick centred and the hand unused, it asks the coordinated lean of the turn
   * back to the line he came out of a turn on, sensed through its own delay. A change of reference, no force and no
   * authority. The new surfer (`?rider=new`) only. The `?holdLine` dev switch, opt-in, to ride; online rooms run the
   * default.
   */
  holdLine?: 'ref';
  /**
   * 'stance': the new surfer's lean asked comes in at `LEAN_IN_RATE`'s own derivation at the stance's height (step 3.6b;
   * `RideSessionOptions.leanPace`): faster in Crouch and Compress, the same standing tall; the lean's size, the ankle's
   * range and every limit unchanged. The new surfer (`?rider=new`) only. The `?leanPace` dev switch, opt-in, to ride;
   * online rooms run the default.
   */
  leanPace?: 'stance';
  /**
   * 'firm': while a lean is asked, the new surfer's balance commands with the gains of its own design at half the effort
   * weight (step 3.6b; `RideSessionOptions.turnGains`); the same plant, reference and limits, the shipped gains with the
   * stick centred. The new surfer (`?rider=new`) only. The `?turnGains` dev switch, opt-in, to ride; online rooms run the
   * default.
   */
  turnGains?: 'firm';
  /**
   * Step 3.6h (`RideSessionOptions.pushAnkle`, `pushTwist`, `wobbleNotch`; `docs/research/stability/drift/README.md`): the
   * new surfer's balance feedback scaled per command (C1) and notched at the deep swing (C2), in proportion to the design's
   * depth (nothing standing tall, in full from Compress's 0.30 m). The new surfer (`?rider=new`) only. The `?pushAnkle`,
   * `?pushTwist` and `?wobbleNotch` dev switches, opt-in, to ride; online rooms run the default.
   */
  pushAnkle?: '0.75' | '0.5' | '0.35' | '0.25';
  pushTwist?: '0.75' | '0.5' | '0.35' | '0.25';
  wobbleNotch?: '2' | '1';
  /**
   * Step 3.6i (`RideSessionOptions.turnAim`, `turnPlan`, `notchScope`; `docs/research/stability/turn-entry/README.md`): the
   * new surfer's balance reference in a turn begun in Compress or Crouch (E1, E2), and the wobble filter's variants (N1,
   * N2). The `?turnAim`, `?turnPlan` and `?notchScope` dev switches, opt-in, to ride; online rooms run the default.
   */
  turnAim?: 'board';
  turnPlan?: '0.5' | '0.25' | '0.15';
  notchScope?: 'state' | 'stance';
  /**
   * Step 3.6j (`RideSessionOptions.turnFirst`; `docs/research/stability/turn-first/README.md`): turn first — the new
   * surfer's balance aims neither the turn rate nor the slip (`aim`), and with `on` the stick tilts the board past the body
   * and the lean follows the felt vertical. The `?turnFirst` dev switch, opt-in, to ride; online rooms run the default.
   */
  turnFirst?: 'aim' | 'on';
  /**
   * Step 3.6t (`RideSessionOptions.deepPicture`; `docs/research/stability/deep-picture/README.md`): the new surfer's
   * balance designs Compress and Crouch on 3.6n's physical refit R1 riding straight, fading to today's picture by the 12°
   * cap; standing tall unchanged. The `?deepPicture` dev switch, opt-in, to ride; online rooms run the default.
   */
  deepPicture?: 'on';
  /**
   * Step 3.6s (`RideSessionOptions.slipAim`; `docs/research/stability/slip-aim/README.md`): the slip the board makes — the
   * new surfer's balance with the slip's cost relaxed (`loose`), its aimed slip at the game's (`game`), or both. The
   * `?slipAim` dev switch, opt-in, to ride; online rooms run the default.
   */
  slipAim?: 'loose' | 'game' | 'both';
  /**
   * Step 3.6u (`RideSessionOptions.deepScope`, `slipShare`; `docs/research/stability/calm-turn/README.md`): the turn on a
   * calm entry, each only under 3.6i's entry mark — `deepScope: 'stance'` (with `deepPicture: 'on'`) the deep picture only
   * there, `slipShare: 'third'` the steady turn's slip at 1/3 with its yaw rate held. The `?deepScope` and `?slipShare` dev
   * switches, opt-in, to ride; online rooms run the default.
   */
  deepScope?: 'stance';
  slipShare?: 'third';
  /**
   * Step 3.6w (`RideSessionOptions.slipEnd`; `docs/research/stability/less-stick/README.md`): with `slipShare`, the share
   * only while the stick is held; the shipped steady turn once it centres. The `?slipEnd` dev switch, opt-in, to ride;
   * online rooms run the default.
   */
  slipEnd?: 'release';
  /**
   * Step 3.9v phase 2 (`RideSessionOptions.fastRail`; `docs/research/stability/fast-rail/BRIEF.md`): the fast-turn hold —
   * the new rider's balance reads its table of the board on its rail from 3.9q phase 4's measured rows above 11.0 m/s
   * through the water (`on`) or above 10.5 m/s (`early`), today's table below. The `?fastRail` dev switch, opt-in, to
   * ride; online rooms run the default.
   */
  fastRail?: 'on' | 'early';
  /**
   * `RideSessionOptions.bothHeld` (`docs/research/stability/both-held/README.md`): with the crouch and Compress both held,
   * the pieces that run only for Compress run while it is at least as deep as the crouch. The `?bothHeld` dev switch,
   * opt-in, to ride; online rooms run the default.
   */
  bothHeld?: 'deeper';
  /**
   * `RideSessionOptions.waterPicture` (`docs/research/stability/water-picture/`): while a stance is held, the new rider's
   * balance knows how the water answers a rolled board, and is asked for at most 45° of lean, less in Crouch and as it slows (`quick`: a cheaper trunk). Today's in Snap and riding straight under 8 m/s. The
   * `?waterPicture` dev switch, opt-in, to ride; online rooms pin it off. `tall`: as `on`, and standing tall too, in a turn, for at most 35°.
   * `plan`: as `tall`, leaning in along a planned movement (`BRIEF-5.md`); it belongs with `foamLayer: 'steady'`.
   * `face`: as `plan`, and it knows how a sloping face pushes the body back up (`BRIEF-6.md`, part A).
   */
  waterPicture?: 'on' | 'quick' | 'tall' | 'plan' | 'face';
  /**
   * `RideSessionOptions.standRise` (`docs/research/stability/water-picture/BRIEF-4.md`): after the pop-up the surfer rises to the riding stance over
   * 1.2 s instead of 0.8, in the physics and in the drawing (`gentle`: pushing up first and then easing into it, `BRIEF-5.md`; `path`: `gentle`, but once a stance is held the body goes one way to its height,
   * `docs/research/stability/one-rise/README.md`). The `?standRise` dev switch, opt-in, to ride; online rooms pin it off.
   */
  standRise?: 'slow' | 'gentle' | 'path';
  /**
   * `RideSessionOptions.kneeEnd` (`docs/research/stability/water-picture/BRIEF-4.md`): the knee bend that the balance asked for by itself comes back
   * over 0.15 s once Compress is let go, instead of 0.6. The `?kneeEnd` dev switch, opt-in, to ride; online rooms pin it off.
   */
  kneeEnd?: 'release';
  /**
   * `RideSessionOptions.balanceKnees` (`docs/research/stability/water-picture/BRIEF-5.md`): but in Snap, the balance doesn't bend the knees by itself, so the
   * player's Crouch and Compress have their whole way. The `?balanceKnees` dev switch, opt-in, to ride; online rooms pin it off.
   */
  balanceKnees?: 'off';
  /**
   * `RideSessionOptions.legPace` (`docs/research/stability/water-picture/BRIEF-6.md`, part B): the legs fold and come up only as fast as the feet can bear, so pressing
   * Compress or letting it go in a hard turn doesn't throw the surfer. The `?legPace` dev switch, opt-in, to ride; online rooms pin it off.
   */
  legPace?: 'feet';
  /**
   * `RideSessionOptions.comeUp` (`docs/research/stability/water-picture/BRIEF-7.md`): letting go of the stick and the stance together in a turn stands the surfer up in about
   * half a second. Only with a planned balance (`waterPicture: 'plan' | 'face'`). `'across'`: also through a stick thrown over to the other side, on the wave's face or with the legs in Crouch. The `?comeUp` dev switch, opt-in, to ride; online rooms pin it off.
   */
  comeUp?: 'quick' | 'across';
  /** The quicker lean into a turn (`RideSessionOptions.leanIn`), with a planned balance. Online rooms pin it off. */
  leanIn?: 'quick';
  /**
   * `RideSessionOptions.quickHands` (`docs/research/stability/real-turns/README.md`): a quick push of the stick and Compress let go quickly turn the surfer quicker, a slow hand as without it; `late`, and a lost balance counts
   * 0.3 s later; `off`, as without it until the settings say otherwise. The `?quickHands` dev switch; online rooms pin it off.
   */
  quickHands?: 'off' | 'on' | 'late';
  /** `RideSessionOptions.turnForce` (`docs/research/stability/turn-force/README.md`): the stick says how tight the turn is and the lean follows its force. The `?turnForce` dev switch; online rooms pin it off. */
  turnForce?: 'on';
  /** `RideSessionOptions.turnHold` (`docs/research/stability/turn-force/README.md`, section 20): 'free', the plan of the balance isn't slowed in the turn back. The `?turnHold=free` dev switch, opt-in, to test; online rooms pin it off. */
  turnHold?: 'free';
  /** `RideSessionOptions.snapMove` (`docs/research/stability/top-turn/README.md`): the Snap's button only says when, and the surfer turns with the balance they ride with otherwise. The `?snapMove` dev switch, opt-in, to ride; online rooms pin it off. */
  snapMove?: 'rhythm' | 'light' | 'wall';
  /**
   * The Snap pressed straight to the beach takes no lean from the stick; 'throw': and it throws, unless the balance bar is red; 'always': at any speed and from any stance (`RideSessionOptions.snapLine`, `docs/research/stability/top-turn/README.md`).
   * The `?snapLine` dev switch, opt-in, to test; online rooms pin it off.
   */
  snapLine?: 'free' | 'throw' | 'always';
  /**
   * `RideSessionOptions.slowBoard` (`docs/research/stability/slow-square/BRIEF.md`): on a slow board, with the stick centred, the surfer stands square to the water. Only with
   * `waterPicture: 'face'`. The `?slowBoard=square` dev switch, opt-in, to test; online rooms pin it off.
   */
  slowBoard?: 'square';
  /**
   * `RideSessionOptions.lying` (`docs/research/stability/lying-body/DESIGN.md`): the surfer's own body while they lie, get up and lie down again, held to the board by force. The
   * `?lying=body` dev switch, opt-in, to test; online rooms pin it off.
   */
  lying?: 'body';
  /**
   * `RideSessionOptions.backFoot` (`docs/research/stability/water-picture/BRIEF-8.md`): a button, held up to a second, that puts the weight on the back foot and starts a turn about
   * 0.15 s sooner. Only with `comeUp` and a planned balance (`waterPicture: 'plan' | 'face'`). The `?backFoot` dev switch, opt-in, to ride; online rooms pin it off.
   */
  backFoot?: 'press';
  /**
   * 'on': the pop-up cue the player is shown waits until the board can carry a stand, its speed through the water at
   * least `CUE_LATER_SPEED` while the shipped cue is lit (step 3.5u; `takeOffCue.ts` `playerCue`,
   * `docs/research/new-rider/3.5/cue-later.md`). The ride status's `cue` only: the rider's own cue (the paddle sprint)
   * and the drawn body's cue bit stay as they ship. The `?cueLater` dev switch, opt-in, to ride; online rooms run the
   * default.
   */
  cueLater?: 'on';
  /**
   * 'on': the riders' boards keep their deck, and a standing rider's legs over it, dry below the surface line while the
   * hollow behind a banked planing board's low rail is open (deck-hollow, 2026-11-10; `RideSessionOptions.deckHollow`).
   * 'dry' (3.8j): 'on' plus the tail's air path, so the slow, nose-high board's standing legs stay dry while it planes.
   * Every spot. The `?deckHollow=on` and `?deckHollow=dry` dev switches, opt-in, to ride; online rooms run the default.
   */
  deckHollow?: 'on' | 'dry';
  /**
   * 'on': while a surfer stands on it, the water climbs the tilted bottom of the board (`RideSessionOptions.railWet`, `docs/research/stability/wet-rail/BRIEF.md`). Every spot. The
   * `?railWet=on` dev switch, opt-in, to test; online rooms pin it off.
   */
  railWet?: 'on';
  /**
   * 'on': while a surfer stands on it, the board's bottom carries at steep angles to the flow what towed plates carry (`RideSessionOptions.wallGlide`, `docs/research/stability/wall-glide/README.md`). Every spot. The
   * `?wallGlide=on` dev switch, opt-in, to test (for the bench its parts, words joined by `-`, `BoardBodyOptions.wallGlide`); online rooms pin it off.
   */
  wallGlide?: string;
  /**
   * 'board': the balance reads the deck's roll and the ankle's angle on the board itself, not from the level heading, so a nose that stands up doesn't make them larger (`RideSessionOptions.deckRead`,
   * `docs/research/stability/right-reading/README.md`). Every spot. The `?deckRead=board` dev switch, opt-in, to test; online rooms pin it off.
   */
  deckRead?: 'board';
  /**
   * 'board': climbing back on after a fall, a part of the body loses its water only where it lies inside the board (`RideSessionOptions.climbWater`, `docs/research/wipeout-2026-12-24/SINK.md`).
   * Every spot. The `?climbWater=board` dev switch, opt-in, to test; online rooms pin it off.
   */
  climbWater?: 'board';
  /**
   * 'on': after a fall the get-up button swims up too while the head is under (`RideSessionOptions.fallUp`, `docs/superpowers/specs/2026-12-24-fall-and-swim-design.md`). Every spot. The
   * `?fallUp=on` dev switch, opt-in, to test; online rooms pin it off.
   */
  fallUp?: 'on';
  /**
   * 'muscles': the fallen body has muscles and limbs of their own size in the water (`RideSessionOptions.fallBody`, the same design, step 3). Every spot. The
   * `?fallBody=muscles` dev switch, opt-in, to test; online rooms pin it off.
   */
  fallBody?: 'muscles';
  /**
   * The duck-dive's two bodies (duck-two-body, 2026-10-31): the board as a submerged plate under water, and the ducking
   * rider as its own body held to the rails (`RideSessionOptions.duckBody`). 'old': as before (`?duckBody=old`).
   */
  duckBody?: 'old';
  /**
   * 'off': no board throws spray, as before board-spray (2026-10-29); by default a planing board throws a sheet off its
   * rails and tail (`physics/boardSpray.ts`), drawn in the spray (`SprayCloud`). Visual only. The `?boardSpray=off` dev
   * switch, for A/Bs; online rooms run the default.
   */
  boardSpray?: 'off' | 'old';
  /**
   * 'on' (C2 step 5g, `?lipVeil=on`, dev, opt-in): a plunging lip throws the veil the owner's Abu Dhabi reference
   * shows — Erinin 2023's two post-impact droplet regions in three size classes, carried up by the air the breaker
   * drives (`SprayCloud`, `LIP_VEIL` and `VEIL_AIR`). Visual only, and off by default, so the game is as it was.
   */
  lipVeil?: 'on';
  /**
   * 'thin' (`?sprayMist=thin`, dev, opt-in): mist thins as it spreads and the air carries it apart, so no white ball
   * stays behind a wave where its lip landed (`SprayCloud`, `THIN_MIST`); and a drop right before the lens is not drawn
   * as a cluster of round dots (`richSprayShaders`). 'loose' is that, and farther off a cluster is a few drops of unequal
   * size instead of the same star of dots every time (`LOOSE_DROPS`). Drawn only; off by default.
   */
  sprayMist?: 'thin' | 'loose';
  /**
   * 'old': the boards' spray as before snap-fan (2026-11-05): a jet steeper than 45° off its path leaves where its run
   * through a negative tan(2α) put it, not at the high rail of its own station (`HullSprayState.exits`), and other players'
   * hulls throw at their board's velocity alone, not with their spin (`RemoteSpray`, on the page). Visual only. The
   * `?snapFan=old` dev switch, for A/Bs; online rooms run the default here (the page's other players' spin follows it).
   */
  snapFan?: 'old';
  /**
   * 'off': the boards' spray leaves the hull as drops, as before spray-sheet (2026-10-30); by default it leaves as a
   * curtain of water that tears into the drops a little way out, drawn on the page (`SpraySheetMesh`). The
   * `?spraySheet=off` dev switch, for A/Bs; online rooms run the default.
   */
  spraySheet?: 'off';
  /** Foam e-folding times; defaults per spot. */
  foamDecay?: FoamDecay;
  /** Solver stage: 1 shallow water, 2 Madsen–Sørensen Boussinesq with Kennedy breaking (the default). */
  stage?: 1 | 2;
  /** Where stage 2 water steps: 'auto' on the GPU when a host offers one (the worker, with WebGPU), 'cpu' always on the CPU. */
  compute?: 'auto' | 'cpu';
  /** Online (spec N1): warm start so the sea, once spun up, sits at this sea time (the room's clock). */
  startSeaTime?: number;
  /** Whether the swept barrel's breaking front runs (the Padang Padang spec, Part B); defaults to SWEPT_BARREL. */
  sweptBarrel?: boolean;
  /** Where the swept barrel's lip throws: where the Navier–Stokes wave goes vertical ('measured', the default), or where the solver's onset joins it ('none'). */
  barrelLag?: 'measured' | 'none';
  /**
   * Where the swept barrel's front follows crests from, in place of the spot's own (`BarrelSpot.frontFrom`): the
   * relaxation zone's inner edge ('zone'), so a crest is sized at the foot wherever the foot lies, or the fine zone's
   * first row ('fine', Padang Padang's rows before the peak-sizing fix).
   */
  barrelFrontFrom?: 'fine' | 'zone';
  /** The swept barrel's front rules (`FrontOptions`), in place of the spot's own (`BarrelSpot.front`); `{}` for none. */
  barrelFront?: FrontOptions;
  /**
   * Whether the swept barrel's jets leave and land on its clock (the Padang Padang spec, Part B, PR 5): on wherever the
   * profile library is given at a swept spot (the default); off keeps Kennedy's lip there (the before-and-after probes).
   */
  sweptCrash?: boolean;
  /**
   * false: no wave throws a lip, so none closes over a tube; every break is white water, as at a spilling spot (`throwLip`). The game's seas ask for it
   * (`withoutOldTubes`). Unset, the lips as before: the reports and the tests that build their own seas.
   */
  lips?: false;
  /**
   * Whether a spilling spot's whitewater follows its spilling front (`SPILLING_SPOTS`, the canyon spilling prototype):
   * on by default there; off feeds the foam the solver's own breaking (the before-and-after probes).
   */
  spillingFront?: boolean;
  /**
   * Whether a spilling spot's broken faces carry the roller lens (the Canyon roller lens, S3, `SpillingRoller`): on by
   * default wherever the spilling front runs; off (or the front off) brings back the P11 roller push.
   */
  roller?: boolean;
  /**
   * Where the roller is drawn and felt, and where the rider's water breaks: behind the visible front ('front', the
   * default, the advisor's Q1) or wherever the solver breaks ('solver', Q1's evidence).
   */
  rollerMask?: 'front' | 'solver';
  /**
   * Whether a spilling spot draws its spilling lip (the Canyon spilling lip, `SpillingCurl`): a small curl at each
   * wave's front, and its white held back until the curl lands. On by default wherever the spilling front runs; off
   * draws the front's whitewater as it is felt (the before-and-after stills). Look only: nothing felt changes.
   */
  spillingCurl?: boolean;
  /**
   * Whether the spilling lip's curl, band and roller front take the local wave's H where a column has none of its own
   * (no lens, no section, a bridged gap), rather than the nominal take-off H (canyon-curl-front, 2026-10-23): on by
   * default; `?curlLocal=off` draws them as before, for A/Bs. Drawn only: nothing felt changes.
   */
  curlLocal?: boolean;
  /**
   * Whether a spilling spot's drawn whitewater and roller band fray at their ends and toe (the foam look, item 4a,
   * `drawnEdges.ts`): on by default where the spot's front asks for it; false draws them square (the before stills).
   * Look only: nothing felt changes.
   */
  drawnEdges?: boolean;
  /**
   * Whether a spilling spot with its spilling lip throws the roller front's drawn spray off its toe line (the Canyon
   * roller front, docs/research/roller-front-2026-10-22; Rich only): on by default; `?rollerFront=off` turns it off with
   * the front's ribbon, for A/Bs. Drawn only: nothing felt changes.
   */
  rollerFront?: boolean;
  /**
   * Whether the tank's open sides relax toward the incoming sea (`SideFeed`, the wave-sizes work): the config's say,
   * else `SIDE_FEED_SPOTS` (none since 2026-10-07).
   */
  sideFeed?: boolean;
  /**
   * Where the rider starts and relaunches, m seaward of the take-off, in place of the spot's own (`rideLineupOffset`):
   * the `?startOut=<m>` dev switch, to compare starts. Nothing about the waves changes.
   */
  startOut?: number;
  /**
   * The Canyon's layout (the `?canyonBed` and `?canyonRamp=half` dev switches, to ride them side by side): 'reef', the
   * default, today's (version C, canyon-c: one straight bank peeling from +x into the flipped reef bowl, `CANYON`); 'half',
   * today's with its bank's edge ramp halved (`CANYON_HALF_RAMP`, the advisor's option (b), with its own take-off depth and
   * starts); 'b', version B (`CANYON_B`, main's Canyon at 4eee1e5f); 'old', version A (`CANYON_BEACH`, main's at 376d9cd4),
   * B and A with their take-off and starts at the upcoast peak. Every other spot ignores it; online rooms always run the
   * default.
   */
  canyonBed?: CanyonBed;
  /**
   * 'on': the Canyon's steep pocket (`CanyonPocket`, the `?canyonPocket=on` dev switch; version B only, never online): on
   * the start peak's right arm and the far peak's left arm the foam peels no faster than `CanyonPocket.peelSpeed`, and the
   * face beside it is squeezed across shore by a smooth curve of angle against distance from the foam. Off by default.
   * 'cap' (`?canyonPocket=cap`, for A/Bs): the foam's limit alone, the face left as the sea's own.
   */
  canyonPocket?: 'on' | 'cap';
  /**
   * 'old' (`?pocketBand=old`, for A/Bs): with the steep pocket on, the drawn foam as today's. By default the pocket eases
   * it along its two arms (`PocketBand`), where pieces of foam held to a surfer's speed met in a wall.
   */
  pocketBand?: 'old';
  /**
   * The test wave (`?testWave=ride|catch`, the owner's request of 2026-11-20; `TEST_WAVE`): the sea is one regular train of
   * `significantHeight` m waves (the regular wave's height at the Canyon's 5 m swell depth, not an Hs), period
   * `peakPeriod`, from `directionDegrees`, so every wave is the same one (`testWaveSea`); the host pins the rest (spot,
   * layout, seed). Off by default; online rooms always run without it.
   */
  testWave?: TestWaveMode;
  /** With `testWave`: 'on' (`?testFoam=on`) lets the foam push the board and the rider again (`foamFelt`); else it is drawn only. */
  testFoam?: 'on';
  /**
   * The Wave Pool's kind of wave (the Surf screen's Waves row, the pool-barrel decisions of 2026-10-31): 'training', the
   * default, its A-frame for faces of 1.0–1.5 m (`POOL`); 'barrel', the same machine onto a floor that plunges a tube: the
   * straight reef its oblique wave peels along, a right-hander from the +x wall (`POOL_STRAIGHT`, pool-barrel-straight), or
   * step 1's A-frame (`poolBarrel` 'aframe'), each with its own take-off, start, ridden reef and breaking-age gate. Every
   * other spot ignores it; online rooms carry it in their conditions.
   */
  poolWaves?: PoolWaves;
  /** The long reef and its regular train of solitary waves, for stage 2 training only. */
  poolRun?: 'on';
  /**
   * The Wave Pool's Barrel layout (pool-barrel-straight): the straight reef the machine's oblique wave peels along, the
   * default (`POOL_STRAIGHT`), or 'aframe', step 1's mirrored A-frame (`POOL_BARREL`): the `?poolBarrel=aframe` dev switch,
   * for A/Bs. Only with `poolWaves` 'barrel'; online rooms always run the default.
   */
  poolBarrel?: PoolBarrelLayout;
  /**
   * The straight Barrel's reef face (pool-ledge-floor, 2026-11-08): today's 1/9.5 face (undefined, the default) or 'ledge',
   * the advisor's step-7 ledge (`POOL_LEDGE`: about 1:4.5 along the ray, its knee rounded ±1 m), the `?poolFloor=ledge`
   * dev switch, or 'inside', a shallow shelf behind the reef's top (`POOL_INSIDE`, ruling 12), `?poolFloor=inside`.
   * Only on the straight Barrel floor; online rooms always run the default.
   */
  poolFloor?: PoolFloorFace;
  /**
   * The straight Barrel at the owner's reference size (ruling 13, pool-look-reference 2026-11-11): 'ref', today's 1.8 m
   * Barrel made 1.11 times larger by Froude for 2 m faces (`POOL_REF`: the floor, the machine's period, the first break and
   * the start; the tube's transect, `barrelSpotOf`), the `?poolSize=ref` dev switch. The config's `significantHeight`,
   * `peakPeriod` and `poolTubeCase` are set with it (`surfZoneConfigFor`). Only on the straight Barrel floor; with
   * `poolFloor` 'inside' its shelf is scaled too, 'ledge' is ignored. Online rooms always run the default.
   */
  poolSize?: PoolSizeSwitch;
  /**
   * How the tube cases' held frames are found (ruling 16, pool-look-reference step 4): 'jet-step', `heldFrameJetStep`
   * (a frame whose jet area jumps over 1.25 × the frame before's is refused: the pool's `big` case holds at frame 175).
   * Set only with `poolSize` 'ref' (`poolRefConfig`; `?poolHeld=old` leaves it unset); unset, `heldFrame` as always.
   * Read where the library is built (`libraryFromBytes`): the surf zone's and the page's.
   */
  heldRule?: HeldRule;
  /**
   * The reference size's lengths along its reef (ruling 16, pool-look-reference step 4): 'short', the 1.8 m Barrel's
   * own (235 m, as before step 4), the `?poolReef=short` A/B; unset, × 1.11 (`POOL_REF`, `poolRefLine`). Read only with
   * `poolSize` 'ref' (the floor, the take-off, the peel's columns and the front's reach, `barrelSpotOf`).
   */
  poolReef?: PoolReefSwitch;
  /**
   * The reference size's front reach (ruling 17, pool-look-reference step 5): 'long' (`?poolReach=long`), the tube's
   * front follows crests to s 150 along the long reef in place of 111 (`POOL_REF_FRONT_REACH_LONG`). Read only with
   * `poolSize` 'ref' and the long reef (`barrelSpotOf`); unset, the reach as before. Online rooms pin `poolSize`.
   */
  poolReach?: PoolReachSwitch;
  /**
   * The Canyon's breaking-age join, in place of its layout's (`CANYON.ageJoin`): the `?canyonAgeJoin=<J>` dev switch, 0
   * for rule A as at every other spot (canyon-wave-r2), to A/B the gate alone on today's layout, its tube included. Every
   * other spot ignores it; online rooms always run the default.
   */
  canyonAgeJoin?: number;
  /**
   * A published breaking rule on Canyon B's bars (`BAR_BREAK`, canyon-bar-break W1; the owner, 2026-12-08: "Yes, test it"
   * and "Test both"): 'vb', Vincent & Briggs' onset 0.45 and end 0.35; 'kennedy', Kennedy's 0.65; each in place of the
   * bars' 0.40 (`barOnset`) with its depth easing, the bowl's rules untouched. The `?barBreak=vb|kennedy` dev switch, off
   * by default. Read only on version B (`canyonBed` 'b'); every other layout and spot ignores it; online rooms always run
   * the default.
   */
  barBreak?: BarBreakRule;
  /**
   * Version B's middle peak (`CANYON.middle`, `CANYON_MIDDLE`; canyon-middle, round W4, 2026-12-12; the owner: "i want that
   * middle to filled with waves so the area makes sense", "Yes, breaking waves"; the water-physics advisor's ruling): a
   * third sandbar peak in the channel between the reef bowl and the downcoast bar. 'shifted' (the round's probe 2, the
   * owner's pick): joined to the downcoast bar, one rip left beside the bowl, far enough from it to keep most of the
   * bowl's waves. The `?canyonMiddle=shifted` dev switch, off by default (W4c removed 'joined', 'rips' and 'whole').
   * Read only on version B (`canyonBed` 'b'); every other layout and spot ignores it; online rooms always run the
   * default.
   */
  canyonMiddle?: CanyonMiddle;
  /**
   * Version B's straight line (`CANYON_B_STRAIGHT`; canyon-straight, 2026-12-15; the owner: "this wave is not parellel to
   * the beach its clearly arc. this needs to be fixed"; the water-physics advisor's design): 'straight', the two outer
   * arms run on to the map's edges and the deep lanes there go, which takes half the wave's arc or more. Two lengths in
   * the bed: no rule, no solver line. The `?canyonLine=straight` dev switch, off by default. Read only on version B
   * (`canyonBed` 'b'); every other layout and spot ignores it; online rooms always run the default.
   *
   * 'reef' (the `?canyonLine=reef` dev switch, off by default; canyon-reef, 2026-12-23; the owner: "I want the wave straight
   * parallel to the beach", "expand the reef"): the straight map with the slanted reef (`CANYON_TERRACE`), which brings its own
   * floor, one starting place and one run of the white (`CanyonRun`, along one line on the map) and a cross-shore step that keeps a
   * waiting wave's crest (`SolverOptions.sharpCrests`); its page's swell is `CANYON_TERRACE.spreading` narrow
   * (`surfZoneConfigFor`). `canyonMiddle`, `barBreak`, `canyonHold` and `canyonPocket` belong to the sandbars and are ignored.
   */
  canyonLine?: CanyonLine;
  /**
   * 'steep': the Canyon's steep face beside the white on the slanted reef (`SteepFaceTracker`, `SteepMap`; the
   * `?canyonFace=steep` dev switch, off by default; canyon-steep, 2026-12-23; the owner: "a very step section", "the harp
   * wave that allows the surfer to have a board vertical while turn sharply"). The solver is never written to: the points
   * of the sea's own face are moved across shore, in the picture. Read only with `canyonLine` 'reef' and without
   * `canyonPocket` (`canyonReefConfig`); every other layout and spot ignores it; online rooms always run the default.
   */
  canyonFace?: 'steep';
  /** With it: the steepest angle on a low face and on a high one, degrees (`steepTop`, 65 and 80; `?canyonFaceTop=`). */
  canyonFaceTop?: [number, number];
  /**
   * With it: the wall's water comes at the pace of its half height, not of its crest (`SteepPatch.halfPace`; `?steepPace=half`); 'face': and never faster than a
   * real face runs over that water (`SteepPatch.facePace`).
   */
  steepPace?: 'half' | 'face';
  /**
   * The Canyon's waves in sets, 4 to 7 good ones and then a rest of small ones (`seaInSets`, `src/wave/seaSets.ts`): the spectrum, the heights and the periods stay, only the order of
   * the waves is chosen. The `?seaSets=on` dev switch, off by default (docs/research/wave-sets-2026-12-31/README.md). Not on the test wave nor in the Wave Pool; online rooms pin it off.
   */
  seaSets?: 'on';
  /**
   * The Canyon's waves as whole waves that keep their form (`WholeSea`, `src/wave/wholeSea.ts`), in place of the sum of sines that falls apart into a crest and smaller ones behind it. The
   * `?swellForm=whole` dev switch, off by default (docs/research/whole-waves-2027-01-01/README.md). Not on the test wave nor in the Wave Pool; online rooms pin it off.
   */
  swellForm?: 'whole';
  /**
   * The spilling lip drawn only off a face steep enough to throw one, its edge level with the crest (`?lipThrow=steep`, `src/scene/lipThrow.ts`). Drawn only, and
   * only while the foam engine's pieces are. Absent: as before. Online rooms pin it absent.
   */
  lipThrow?: 'steep';
  /**
   * The held break (`CanyonHold`; canyon-hold, 2026-12-16): along version B's two outer arms a wave may not start breaking
   * ahead of its own white, which then runs along the wave at this pace, m/s (`CANYON_HOLD.pace`, 5, from the
   * `?canyonHold=on` dev switch; a number there for A/Bs). With the steep pocket on, its foam is held to the same pace in
   * place of its own. Off by default. Read only on version B (`canyonBed` 'b'), with or without `canyonLine` and
   * `canyonPocket`; every other layout and spot ignores it; online rooms always run the default.
   */
  canyonHold?: number;
  /** With `canyonHold`: a crest whose height over its still depth passes this breaks wherever its white is (`?holdLimit`, for A/Bs); none by default. */
  canyonHoldLimit?: number;
  /**
   * 'clock': on the straight map (`canyonLine` 'reef') every wave's white runs at one pace (`CANYON_TERRACE.pace`) instead of
   * along its line on the map (`canyonRunLineZ`): for comparison only, no switch sets it.
   */
  canyonRun?: 'clock';
  /**
   * How version C's bank passes its breaking age along its crests (`canyonJoin`, the water-physics advisor's second ruling,
   * 2026-11-04): 'bed', the default, keyed to the bed (rule A on its face, the reef's gate on its top, back and inside); 'zone',
   * the take-off zone's gate up the line from x +31 (the `?canyonJoin=zone` dev switch: the branch's head at ca567450). Every
   * other layout and spot ignores it; online rooms always run the default.
   */
  canyonJoin?: CanyonJoinRule;
  /**
   * The Canyon's start along the shore: by default CANYON_START_ALONG m along x from its take-off (screen-left in the start's
   * front view), clear of the waves breaking on the rider; 'old' (the `?canyonStart=old` dev switch) at the take-off, as
   * before 2026-11-08; 'along' (`?canyonStart=along`), on the straight map only, further along the wave
   * (`CANYON_TERRACE.further`). Every other spot ignores it; online rooms always run the default.
   */
  canyonStart?: 'old' | 'along';
  /**
   * The Wave Pool's Barrel floor's breaking-age join, in place of its own (`POOL_BARREL.ageJoin`): the `?poolAgeJoin=<J>`
   * dev switch, 0 for rule A as the training floor runs, to A/B the gate alone. Every other floor and spot ignores it;
   * online rooms always run the default.
   */
  poolAgeJoin?: number;
  /**
   * Whether the Canyon's reef counts its waves' onsets in sequence (canyon-reef-sequence, 2026-10-27, `CANYON.reefBoreHold`):
   * in its columns a bore that drops out for under the hold is no new wave, and a crest breaking on the reef waits only
   * for the last break on the reef, not for the bores and shore break behind it, and the spilling front joins a following
   * crest a wavelength seaward of them even inside that wait, so each crest's white is drawn down the reef. False: the `?canyonReefSeq=off` dev switch, for A/Bs (main's until
   * 2026-10-27); online rooms run the default.
   */
  canyonReefSeq?: boolean;
  /**
   * Whether the Canyon's beach peaks draw and feel as the reef does (canyon-beach-look, 2026-10-28): their onsets feed
   * the spilling front, one group of waves per arm peeling away from its tip (`CANYON_BEACH_LOOK`), so their breaking gets
   * the drawn spilling lip and curl, the roller lenses and their push, and the roller front. False: the
   * `?canyonBeachLook=off` dev switch, for A/Bs (the solver's own whitewater there, main's until 2026-10-28); online rooms
   * run the default.
   */
  canyonBeachLook?: boolean;
  /**
   * How the swept barrel draws and collides its tubes (`TubeShape`): each case's own Basilisk frames, the default, or
   * 'bounded-C', the authored C profile drawn from 2026-10-05 to 2026-10-22 (the `?tubeShape=c` dev A/B). Online rooms
   * always run the default.
   */
  tubeShape?: TubeShape;
  /**
   * The Wave Pool's straight Barrel's tube cases (`PoolTubeCase`): 'a38', the Canyon's case, the default since the
   * owner's call of 2026-11-04 (unset or `?poolTubeCase=a38`), or 'pool', its own level-13 runs (the `?poolTubeCase=pool`
   * dev A/B). The page loads the cases and hands them to the surf zone, so both draw and feel the same. Online rooms
   * always run the default.
   */
  poolTubeCase?: PoolTubeCase;
  /**
   * The surfable tube's switches (the water-physics advisor's step 3 ruling, 2026-11-03; `TubeFace`), at a spot whose
   * barrel is `faceAnchor`'s (the Wave Pool's straight Barrel); the page and the worker read them alike, online rooms pin
   * the defaults:
   * - `tubeFace` 'old' (`?tubeFace=old`): the support is the loft's floor wherever the loft is, as before;
   * - `tubeFrom` 'piece' (`?tubeFrom=piece`): the fitted piece as before: the crest anchor and the forward rest, the join at
   *   the white with zero lag, the 2× catch-up clock, thrown ends over 1 m. With `tubeFace` 'old': exactly the build before;
   * - `tubeLag` 0 (`?tubeLag=0`): the join at the white, zero lag;
   * - `tubeClock` 'old' (`?tubeClock=old`): a thrown clock catches up at 2×.
   */
  tubeFace?: 'old';
  tubeFrom?: 'piece';
  tubeLag?: 0;
  tubeClock?: 'old';
  /**
   * Step 7, Q1's switches (the water-physics advisor's 2026-11-04 ruling, `TubeFace.continuity`, `.distance`, `.contour`,
   * `.wallFlow`), each piece's A/B alone, at the same `faceAnchor` spot; the page and the worker read them alike, online
   * rooms pin the defaults (all on). All three of `tubeAnchor`, `tubeForm` and `wallFlow` 'old' give step 6's build:
   * - `tubeAnchor` 'old' (`?tubeAnchor=old`): the anchor's shift computed afresh each build, as step 6;
   * - `tubeForm` 'old' (`?tubeForm=old`): the lagged join at its lead's depth, the clock's fit before the throw, the
   *   formation ramp from the join, the throw at the later of the crossing and the break, as step 6; 'early'
   *   (`?tubeForm=early`, ruling 17, opt-in): the formation as now, and the seam blend's share runs from −2.3 to −0.7
   *   √(h0/g) before the throw (`TUBE_FORM_EARLY`), read with `tubeSeam` 'blend' and `crestLine` (the URL switch sets both);
   * - `tubeThrow` 'break' (`?tubeThrow=break`): by distance, the throw waits for the solver's break as well;
   * - `wallFlow` 'old' (`?wallFlow=old`): the wall's water carries the solver's flow, as step 6.
   */
  tubeAnchor?: 'old';
  tubeForm?: 'old' | 'early';
  tubeThrow?: 'break';
  wallFlow?: 'old';
  /**
   * The step 7 follow-up's switches (the water-physics advisor's 2026-11-05 ruling, `TubeFace.contact`, `.cap`, `.merge`,
   * `.guard`), each piece's A/B alone; online rooms pin the defaults (the first three on, the guard off). The first three
   * 'old' (and no `tubeGuard`) give main's build before it:
   * - `tubeContact` 'old' (`?tubeContact=old`): a body takes its water from the vertical line through it, as before;
   * - `tubeCap` 'old' (`?tubeCap=old`): the anchor's continuity cap at 0.3 C, as before;
   * - `tubeMerge` 'old' (`?tubeMerge=old`): joins and overlap drops as before;
   * - `tubeGuard` 'on' (`?tubeGuard=on`, opt-in): the retire guard by the case's open time, the paced points' breaks and the
   *   unbroken jets returned to their crests; off (the default), the guard at 0.3 s + 0.5 s, as before (the coordinator,
   *   2026-11-05: on, it raised the meter 8.1 % at a38 1.5 m, past the owner's ±5 %).
   */
  tubeContact?: 'old';
  tubeCap?: 'old';
  tubeMerge?: 'old';
  tubeGuard?: 'on';
  /**
   * Ruling 3's switches (the water-physics advisor's 2026-11-05 ruling on step 7's five open questions; `TubeFace.track`,
   * `.inertia`, `.retire`, `.buoy`, `.drop`), each piece's A/B alone; online rooms pin the defaults (the inertia and no
   * retire on, the rest off). `tubeInertia` and `tubeRetire` 'old' (and none 'on') give main's build before it:
   * - `tubeTrack` 'on' (`?tubeTrack=on`, opt-in): the smooth wall; off (the default), the anchor read against its window's
   *   end, capped step by step, its per-step rate the wall water's speed, the wall water at full weight up to the solver's
   *   surface, as before;
   * - `tubeInertia` 'old' (`?tubeInertia=old`): no water acceleration on a hull's added mass in the wall water, as before;
   *   'path' (`?tubeInertia=path`): with `wallBody` 'stream' too, that acceleration along the hull's path as before, not
   *   the water's own (`TubeFace.follow`);
   * - `tubeRetire` 'old' (`?tubeRetire=old`): a contour-thrown point still unbroken retires 0.3 s past its throw, as before;
   * - `tubeBuoy` 'on' (`?tubeBuoy=on`, opt-in): the wall water's buoyancy along the true normal past the clamp; off (the
   *   default), along the clamped slope past 60°, as before;
   * - `tubeDrop` 'on' (`?tubeDrop=on`, opt-in): the lighter of two overlapping strips gives way; off (the default),
   *   overlapping strips dropped by phase, then weight, as before.
   */
  tubeTrack?: 'on';
  tubeInertia?: 'old' | 'path';
  tubeRetire?: 'old';
  tubeBuoy?: 'on';
  tubeDrop?: 'on';
  /**
   * Ruling 4's rank 1, the C1 formation clock (the water-physics advisor's advisor-ruling-4.md; `TubeFace.formClock`,
   * docs/research/form-clock-2026-11-11/README.md): 'old' (`?formClock=old`) is step 7's clock exactly (each step clamped
   * to 0.5–1.5 × real time, its crest a cell centre, the wall water's rate a difference over the last step); 'c1'
   * (`?formClock=c1`) the C1 clock; absent, `FORM_CLOCK_DEFAULT`'s. Online rooms pin the default.
   */
  formClock?: 'old' | 'c1';
  /**
   * Ruling 5's seam blend, opt-in (the water-physics advisor's advisor-ruling-5.md §4; `TubeFace.seam`,
   * docs/research/tube-seam-2026-11-11/README.md): 'blend' (`?tubeSeam=blend`) gives the case's drawn loft, its collided
   * surface and its water's flow one weight over the solver's, by the case's height over the solver's surface and by its
   * slice clock; `seamTau` (`?seamTau=on,full`, s) and `seamBand` (`?seamBand=m`) are its tuning inputs, read with it
   * alone. Absent: off, exactly as before. Online rooms pin all three absent.
   */
  tubeSeam?: 'blend';
  seamTau?: readonly [number, number];
  seamBand?: number;
  /**
   * Ruling 6's streamline wall water, opt-in (the water-physics advisor's advisor-ruling-6.md §4; `TubeFace.stream`,
   * docs/research/wall-body-2026-11-11/README.md): 'stream' (`?wallBody=stream`, read with `?tubeSeam=blend` alone) gives
   * the case's water the flow of a streamline along its surface at the wave's own speed. Absent: off, exactly as before.
   * Online rooms pin it absent.
   */
  wallBody?: 'stream';
  /**
   * The water behind the Barrel's tube (after-tube, 2026-11-11; ruling 11, docs/research/after-tube-2026-11-11/README.md):
   * 'roller' (`?afterTube=roller`, dev, opt-in) gives each column the Canyon's roller lens from its tube's touchdown on
   * (`TouchdownSeeds`, `SpillingRoller` with the 'solver' mask), drawn as the Canyon's band. Drawn only: the rider's
   * water is unchanged. Absent: the sea's flat foam there, as before.
   */
  afterTube?: 'roller';
  /**
   * C2 step 3 (docs/research/wave-strategy-alternatives/c2-step3.md), opt-in: 'library' (`?wave=library`), the breaking
   * wave from the Basilisk library in the 2 m pool (`poolSize` 'ref', the straight Barrel): each lane of the reef hands
   * its crest over from the sea (ruling 31's rule), the library's heights are written into the render nodes the sea's
   * mesh draws and the rider feels, and its overturn is a loft over them (`WaveZone`). The sea runs on underneath,
   * unchanged. Needs the library's cases (the constructor's `waveLibrary`); anywhere else, or without them, nothing.
   * Online rooms pin it absent.
   */
  wave?: 'library';
  /**
   * The thrown lip (T6, docs/research/thrown-lip), opt-in: 'on' (the Wave Pool's experimental Thrown lip choice,
   * `THROWN_LIP_CHOICE`, or `?thrownLip=on`), on the pool's straight Barrel drawn from its `big` case (`thrownLipOn`): the
   * case's face and root as the swept barrel draws them, and from the root on the lip as live rows by the measured release
   * table, flying at g, their water and momentum out of and back into the sea, drawn and struck as one sheet
   * (`ThrownLip`). Anywhere else, nothing. Online rooms pin it absent.
   */
  thrownLip?: 'on';
  /**
   * The thrown lip's look, round 1 (`?thrownSheet=smooth`, off by default; docs/research/thrown-lip/look), where
   * `thrownLipOn`: each row leaves at its own table time inside the step, the sheet's triangles are built on blocks of
   * rows by release time, a join between stations whose throws stand far apart is not drawn (`ThrownLip`), and the cut
   * root's top corner is rounded (`cutJet`). Drawn and struck alike. Absent: as before. Online rooms pin it absent.
   */
  thrownSheet?: 'smooth';
  /** Solo Peeling tube. The pool machine owns both the water and its overhead sheet. */
  peelingPool?: true;
  /**
   * The thrown lip's sheet drawn as a slab of the spot's water (`?lipShade=slab`, off by default;
   * docs/research/thrown-lip/look, the wedge round; `LipSheetMesh.setShade`): what lies behind it shows through.
   * Drawn only: the solver never reads it. Absent: as before. Online rooms pin it absent.
   */
  lipShade?: 'slab';
  /**
   * The water light (ruling 25e, `src/scene/water/waterLight.ts`): Rich body gain 1 and display exposure 1.6. 'on'
   * (`?waterLight=on`) at any spot, 'off' (`?waterLight=off`) in the 2 m pool, where it is on by default. Drawn only:
   * the solver never reads it. Absent: the spot's default (on only with `poolSize` 'ref'). Online rooms pin it absent.
   * 'half' (`?waterLight=half`, round G10): gain 2 and exposure 1.3, the same path.
   */
  waterLight?: 'on' | 'off' | 'half';
  /**
   * Round G1's look switches (`src/scene/water/lookSwitches.ts`, docs/research/water-look-g1): light through the face
   * and every lip under any sky (`?waterGlow=on`), streaks on clean water (`?faceStreaks=on`) and the tube's dark throat
   * and bright mouth (`?tubeShade=on`). Rich only and drawn only: the solver never reads them. Absent: as before. Online
   * rooms pin them absent. Round G3 adds a seabed with detail in the shallows (`?bedDetail=on`, the same kind), round G4
   * caustics that follow the sun (`?causticSun=on`, the same kind), round G5 aged foam as a thin layer (`?thinFoam=on`, the
   * same kind), round G6 the rider's submerged parts seen through the water (`?seeThrough=on`, the same kind, Classic too),
   * and round G10 the same with the layer's outline drawn smooth (`?seeThrough=smooth`).
   */
  waterGlow?: 'on';
  faceStreaks?: 'on';
  tubeShade?: 'on';
  bedDetail?: 'on';
  causticSun?: 'on';
  thinFoam?: 'on';
  seeThrough?: 'on' | 'smooth';
  /**
   * Round G8's seabed out of sight on the Canyon (`src/scene/water/bedFade.ts`, docs/research/look-fixes): the bed
   * faded out past about a metre of depth (`?bedFade=on`), or only its pattern (`?bedFade=flat`). Rich only and drawn
   * only. Absent: as before. Online rooms pin it absent.
   */
  bedFade?: 'on' | 'flat';
  /**
   * Round G9's ripples at constant contrast (`src/scene/water/rippleKeep.ts`, docs/research/ripple-keep): the base
   * water's two flow-map phases summed so the ripples no longer fade and sharpen each second (`?rippleKeep=on`), in the
   * tank, the far ocean, the curl and the swept barrel. Rich only and drawn only. Absent: as before. Online rooms pin
   * it absent.
   */
  rippleKeep?: 'on';
  /**
   * Round G11's foam (`?foamBody=band`, docs/research/water-look-g11, phase 0c): the roller band drawn by crest
   * (`drawnBand.ts`): every live lens, the pieces of one crest merged, a breaking gap bridged, the ends ramped after the
   * landing flash. Drawn only (`writeRoller`'s copy): the felt table, the water and everything the rider meets are
   * untouched. Absent: as before. Online rooms pin it absent.
   */
  foamBody?: 'band';
  /**
   * Round G14's `?bandReach=lens` (docs/research/foam-edge-g14), with `foamBody: 'band'` only: the band's remembered
   * reach down the face follows the crest's own lens while it is drawn (`DrawnBandBuilder`'s `ownReach`). Drawn only.
   * Absent: the reach is held (G14's fix alone). Online rooms pin it absent.
   */
  bandReach?: 'lens';
  /**
   * The Canyon foam engine (`?foamEngine=on`, `src/wave/foamEngine`, docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md):
   * each metre of a spilling crest followed from its first white to its last lace, by the power its breaking takes out of
   * the wave. It reads the sea after each step and writes nothing the water, the board or the rider reads. Only at the
   * Canyon with its spilling lip. Absent: nothing is followed. Online rooms pin it absent.
   */
  foamEngine?: 'on';
  /**
   * When its foam starts (`?foamStart=landing|steep|crest`, `src/wave/foamEngine/foamStart.ts`): once a lip has landed, from the
   * first moment on the reef's very steep strip only, or from the first moment on every wave. Absent: `FOAM_START`. Read
   * only with `foamEngine`. Online rooms pin it absent.
   */
  foamStart?: FoamStart;
  /**
   * The white behind a front stays on the water where its crest left it (`?foamWake=lies`, `src/scene/foamLive/foamLies.ts`). Drawn only.
   * Absent: it is laid straight back from the crest anew for each picture. Read only with `foamEngine`. Online rooms pin it absent.
   */
  foamWake?: 'lies';
  /**
   * The water under the foam is no brighter than the sea's own where a node's foam has only begun, either (`?foamGlow=own`,
   * `src/scene/foamLive/foamUnder.ts`). Drawn only. Absent: as before. Read only with `foamEngine`. Online rooms pin it absent.
   */
  foamGlow?: 'own';
  /**
   * Round G12's map limits (`?mapEdge=natural`, `src/scene/water/mapEdge.ts`, docs/research/water-look-g12): the
   * water, the far ocean and the sand drawn with no seam where the map ends. Drawn only: nothing here reads it, and the
   * felt water is untouched. Absent: as before. Online rooms pin it absent.
   */
  mapEdge?: 'natural';
  /**
   * Round G13b's far water (`?farWater=band`, `src/scene/water/farWater.ts`, docs/research/water-look-g13): the tank's
   * Rich water drawn per pixel only near the camera and from its vertices' slopes, with no march toward the sun, beyond
   * (the edge band's own rule, by distance from the camera). Drawn only: nothing here reads it, and the felt water is
   * untouched. Absent: as before. Online rooms pin it absent.
   */
  farWater?: 'band';
  /**
   * Round G13b's soft bar edges (`?barEdge=soft`, `src/scene/water/barEdge.ts`, docs/research/water-look-g13; his pick
   * A2): the depth the tank's Rich colour reads taken from a blurred, wandering bed where the water is deeper than 1 m,
   * so the bars' straight ends draw as soft edges. Drawn only: nothing here reads it, and the felt water is untouched.
   * Absent: as before. Online rooms pin it absent.
   */
  barEdge?: 'soft';
  /**
   * Round G15's forming face at midday (`?faceLight=midday`, `src/scene/water/faceLight.ts`, docs/research/water-look-g15):
   * the tank's ripples turned along the crest and grown into the face's frame, the glitter's spread with them, no face
   * streaks' stripes on the tank and no glow line on the crest's rim. Drawn only: nothing here reads it, and the felt
   * water is untouched. Absent: as before. Online rooms pin it absent.
   */
  faceLight?: 'midday';
  /**
   * The Canyon's Rich water under a low sun (`?waterMood=bold`, `src/scene/water/waterMood.ts`), a trial: the light worked
   * out in the wave, finer ripples and glints, and the sky photo with its sun brought down. Drawn only: nothing here
   * reads it, and the felt water is untouched. Absent: as before. Online rooms pin it absent.
   */
  waterMood?: 'bold';
  /**
   * With `waterMood`: what is seen through the water, the surfer's limbs and the board, is lit once everywhere in the sea
   * (`?limbLight=once`, `src/scene/water/steepLimbs.ts`). Drawn only. Absent: as before. Online rooms pin it absent.
   */
  limbLight?: 'once';
  /**
   * The surfer and the board in the light of the place, and its mirror (`?riderLight=sea`, `src/scene/character/riderLight.ts`). Drawn only.
   * Absent: as before. Online rooms pin it absent.
   */
  riderLight?: 'sea';
  /** `?suitSurface=wet`: the wetsuit's knit, folds and seams, drawing only. */
  suitSurface?: 'wet';
  /**
   * The solo Peeling tube's water with the Canyon's new light, its single pieces of foam, or both (`?poolSea=light|foam|new`,
   * `src/scene/water/poolSea.ts`), a trial. Drawn only: the wave, its sheet and the ride are untouched. Absent: as before.
   * Online rooms pin it absent.
   */
  poolSea?: 'light' | 'foam' | 'new';
  /**
   * The Wave Pool's practice waves in the big-wave light with its hours, the sun in the picture (`?poolSky=low|all`,
   * `src/scene/water/poolSky.ts`): `low` at dawn and sunset alone, `all` at midday too. Drawn only. Absent: as before.
   * Surf School and online rooms pin it absent.
   */
  poolSky?: 'low' | 'all';
  /**
   * With `waterMood`: dawn and sunset drawn in that light, each with its own sky and sun, instead of midday whatever hour is
   * chosen (`?moodHours=on`, `src/scene/water/moodHours.ts`). Drawn only. Absent: as before. Online rooms pin it absent.
   */
  moodHours?: 'on';
  /**
   * With `waterMood`: midday's glitter ends in no straight upright line, the wind chop's crests swing (`?glintEdge=soft`,
   * `src/scene/water/glintEdge.ts`). Drawn only. Absent: as before. Online rooms pin it absent.
   */
  glintEdge?: 'soft';
  /**
   * With `moodHours`: at dawn and sunset the haze over the sea takes blue first and stands thicker toward the sun (`?air=sun`,
   * `src/scene/water/airSun.ts`), a trial. Drawn only. Absent: as before. Online rooms pin it absent.
   */
  air?: 'sun';
  /**
   * With `waterMood`: the flat foam's lumps lit by the hour's sun and sky, as snow is, and not painted by their height
   * (`?foamLight=snow`, `src/scene/foamLive/foamSnow.ts`). Drawn only. Absent: as before. Online rooms pin it absent.
   */
  foamLight?: 'snow';
  /**
   * The groove the board cuts into the Canyon's Rich water (`?boardGroove=on`, `src/wave/boardGroove.ts`): the hull is
   * read after each step and handed to the page as plain numbers. Drawn only: the ride and the felt water are untouched.
   * Absent: as before. Online rooms pin it absent.
   */
  boardGroove?: 'on';
  /** That groove for a low camera, its older wall broken up (`?grooveWall=broken`, `src/scene/water/grooveWall.ts`). Drawn only. Absent: as before. Online rooms pin it absent. */
  grooveWall?: 'broken';
  /** That groove runs out toward where its path turns within its own width (`?grooveFold=out`, `BoardGrooveView.foldOut`). Drawn only. Absent: as before. */
  grooveFold?: 'out';
  /** With that groove, the wave's own water a turn pushes aside, standing beside it (`?grooveBank=on`, `GROOVE_BANK` in `src/wave/boardGroove.ts`). Drawn only. Absent: as before. */
  grooveBank?: 'on';
  /** The bubbles of that groove's foam lie at the top of the water and light none of what is under it (`?grooveAir=top`, `src/scene/water/grooveFoam.ts`). Drawn only. Absent: as before. */
  grooveAir?: 'top';
  /** The white along a hard turn's outer edge runs out along the path and does not stop at one slice (`?grooveRim=torn`, `src/scene/water/boardGrooveGlsl.ts`). Drawn only. Absent: as before. */
  grooveRim?: 'torn';
  /** The hollow behind the board is shaded or smooth, not both (`?grooveDark=once`, `src/scene/water/boardGrooveGlsl.ts`). Drawn only. Absent: as before. */
  grooveDark?: 'once';
  /** The smooth water behind the board melts into the water beside it as it ages (`?grooveTrail=melts`, `src/scene/water/grooveTrail.ts`). Drawn only. Absent: as before. */
  grooveTrail?: 'melts';
  /**
   * The board's splash from the foam engine's single pieces (`?boardSplash=engine`, `src/wave/boardSplash.ts`): the hull is read after each
   * step and handed to the page as plain numbers. Only at the Canyon, and drawn only while the foam engine is. Drawn only: the ride and the
   * felt water are untouched. Absent: as before. Online rooms pin it absent.
   */
  boardSplash?: 'engine';
  /** `?snapSplash=on|foam`: with it a bottom that is pressed into the water throws by the push on it (`throwPressed`, `src/physics/boardSpray.ts`), drawn as a white wall or as the wave's own foam (`src/wave/snapFoam.ts`). Drawn only; absent = off. */
  snapSplash?: 'on' | 'foam';
  /** With `snapSplash: 'foam'`: the soft, torn veil that hangs for a moment after that wall of water (`?splashVeil=torn`, `src/wave/splashVeil.ts`). Drawn only. Absent: off. Online rooms pin it absent. */
  splashVeil?: 'torn';
  /** The board's spray drawn as separate short drops (`?boardDrops=on`, `src/scene/boardDrops.ts`). Drawn only. Absent: off. */
  boardDrops?: 'on';
  /** The water round a surfer who lies on the board (`?paddleWater=on`, `src/wave/paddleWater.ts`). Drawn only. Absent: off. Online rooms pin it absent. */
  paddleWater?: 'on';
  /**
   * The drawn board, rider and camera target at the drawn water's own moment (`?boardStep=water`, `SnapshotTrack`), not a step behind it.
   * Drawn only: the ride and the felt water are untouched. Absent: a step behind, as before; the Wave Pool's is always in step. Online rooms pin it absent.
   */
  boardStep?: 'water';
  /**
   * Ruling 7's step 1, opt-in (the water-physics advisor's ruling 7; `TubeFace.crestLine`,
   * docs/research/crest-line-2026-11-11/README.md): each front point stands where its crest stands within its cell
   * before its throw, so the crest line moves with the crest; 'sub' (`?crestLine=sub`) by the parabola through the
   * crest's cell and its neighbours, 'top' (`?crestLine=top`) by the centre of the crest's top quarter. Absent: off,
   * exactly as before. Online rooms pin it absent.
   */
  crestLine?: 'sub' | 'top';
  /**
   * Ruling 18's build 1, opt-in (`TubeFace.anchorLine`, `?anchorLine=smooth`;
   * docs/research/pool-look-reference-2026-11-11/step6/README.md): the shifts the points kept are smoothed along the
   * crest once more into the records' anchor (one water for the drawing, the contact and the wall water; the crash's slices keep the kept places), and
   * the loft joins its records with a C1 curve. Read with `crestLine` alone. Absent: off, exactly as before. Online rooms
   * pin it absent.
   */
  anchorLine?: 'smooth';
  /**
   * Ruling 18's build 2, opt-in (`TubeFace.arcMesh`, `?loftMesh=arc`;
   * docs/research/pool-look-reference-2026-11-11/step6/README.md): before the throw the loft's vertices stand at fixed
   * shares of the crest-to-toe arc on the profile's own curve, so the quads between slices do not pleat where the
   * library's lip mark slides. The curve itself is unchanged. Absent: off, exactly as before. Online rooms pin it absent.
   */
  loftMesh?: 'arc';
  /**
   * Ruling 21, opt-in and with `tubeSeam` alone (`TubeFace.dug`, `?wallFoot=dug`;
   * docs/research/pool-look-reference-2026-11-11/ruling-21.md): on the wave's front the drawn surface, the collided one and
   * a body's water are the case's also where it lies under the solver's sea, and the return to the sea is made ahead of
   * the toe (hold to 0.05 H, ease over 2 H, give up at 5 H). Absent: off, exactly as before. Online rooms pin it absent.
   */
  wallFoot?: 'dug';
}

/**
 * Spilling spots (the canyon spilling prototype, docs/research/canyon-spilling-2026-10-05): their waves spill at any
 * size, never throwing a lip or a tube, and their whitewater follows a spilling front (`SpillingFront`) that peels
 * along each crest no faster than the spot's peel and never runs ahead of the solver's break.
 * - The Canyon stays one on the reef bed (2026-10-22, docs/research/canyon-reef-bed-2026-10-22), whose Big and sets by
 *   the peak plunge weakly: `throwLip` reads the bed's slope across its contours, about 3× the slope along the waves' path
 *   on the 70° arm, so jets would fire on the gentle fan too. The spilling lip draws its overturn (`SpillingCurl`) until
 *   the swept barrel is measured for it.
 */
/**
 * C2 step 3's lanes (`WaveZone`): traced from a row on the 2 m pool's platform across this span of x, m (wrapped into the
 * window); the lanes that never reach the throw contour within a face's reach are dropped.
 */
export const WAVE_ZONE_ROW = { from: 40, to: 200 } as const;

export const SPILLING_SPOTS: readonly SpotName[] = ['canyon'];

/**
 * The Canyon's beach peaks' groups of the spilling front (canyon-beach-look, 2026-10-28; `SpillingFrontOptions.groups`):
 * each arm's front keeps up with the solver's break (a 20° cap, c_b / sin 20° ≈ 2.9 c_b): its bars already peel at a
 * visible 50–60° on their own, and a front held to the reef's 55° (or 40°) withheld sections the solver broke ahead of
 * it, splitting the line (the up peak's frames with a patch 26 % → 31 % at 40°, Medium, 3 seeds). No upcoast gate: upcoast of an arm is its tip and the other arm,
 * whose own group draws it; counted from an arm's first onset, the reef's 6 m left a gap at the tip, where an A-frame's
 * first section breaks both sides of it at once. Each wave is dropped 20 s after its first onset, not the reef's 45 s:
 * an arm starts a wave every 3–4 s (Medium), and its break has run its 45–55 m arm in some 10–15 s, so at 45 s the
 * front kept some 60 beach waves live, each seeding roller lenses in its bores.
 */
export const CANYON_BEACH_LOOK = { peelAngleDegrees: 20, upcoastMargin: Infinity, lifetime: 20 } as const;

/**
 * Version C's bank's group of the spilling front (canyon-c, 2026-11-03): the beach peaks' (`CANYON_BEACH_LOOK`: the 20°
 * cap, so the front keeps up with the solver's break, and no upcoast gate, so rule A's spread up the line shows as the
 * solver breaks it), one group peeling −x from the tip to the bowl, each wave kept 30 s: the bank's line runs 162 m
 * along shore from its tip to the bowl at about c_b / sin α · cos 45°, 6.3–8.6 m/s from Small to Big (the advisor's peel
 * speeds, 8.9–12.1 m/s along the line), 19–26 s from the tip, where an A-frame's 45–55 m arm took 10–15 s.
 */
export const CANYON_BANK_LOOK = { ...CANYON_BEACH_LOOK, lifetime: 30 } as const;

/**
 * Each spilling spot's front: the Canyon's own waves (its reef bowl's) peel right to left seen from the beach (−x), at a
 * 55° visible peel, since canyon-c (2026-11-03) flipped the bowl to peel with the bank; left to right (+x) on versions B
 * and A (`?canyonBed=b`, `?canyonBed=old`).
 */
export const SPILLING_FRONT: Partial<Record<SpotName, Partial<SpillingFrontOptions>>> = {
  canyon: { direction: -1, peelAngleDegrees: 55, drawnEdges: true },
};

/**
 * The breakers' shoreward surface drift the drawn foam rides at a spilling spot with its spilling lip (the advisor,
 * round 2; Hansen & Svendsen 1984): a surface mass flux Q_s = `flux` H_b² (m²/s; 1.2–1.5 at the Canyon's Big, the
 * advisor's figure) carried over the still depth, no faster than `max`, where the waves break (still depth up to
 * `reach` h_b) and none deeper. Provisional.
 */
export const SURFACE_DRIFT = { flux: 0.18, max: 0.4, reach: 1.3 } as const;

/** Water thinner than this carries no spent foam (the foam engine), m. */
const SPENT_DEPTH = 0.03;

/** Each cell's shoreward drift for the drawn foam, m/s (`SURFACE_DRIFT`). */
export function surfaceDrift(solver: Pick<ShallowWaterSolver, 'bed' | 'restLevel'>, breakerDepth: number, into?: Float64Array): Float64Array {
  const { bed, restLevel } = solver;
  const flux = SURFACE_DRIFT.flux * (BREAKER_INDEX * breakerDepth) ** 2;
  const drift = into?.fill(0) ?? new Float64Array(bed.length);
  for (let i = 0; i < bed.length; i += 1) {
    const depth = restLevel - bed[i];
    if (!(depth > 0.05) || depth > SURFACE_DRIFT.reach * breakerDepth) continue;
    drift[i] = Math.min(SURFACE_DRIFT.max, flux / depth);
  }
  return drift;
}

/**
 * The drawn foam's decay at a spilling spot with its spilling lip (look only: the foam is drawn, never felt): its lace
 * lasts 6 s rather than the Canyon's 15 s, so the shoulder ahead of each front is clean water, as the owner asked
 * (2026-10-11), when the surface drift alone left the last waves' lace there (the coordinator's ruling, round 2).
 */
export const SPILLING_CURL_FOAM_DECAY: FoamDecay = { dense: 3, residual: 6 };

/**
 * Whether a sea draws the spilling lip: wherever its spilling front runs (no swept crash there: the Canyon's tubes leave
 * its spilling front, roller and curl as they were), unless the config says not.
 */
export function spillingCurlOn(config: PoolRunConfig & Pick<SurfZoneConfig, 'spillingFront' | 'spillingCurl' | 'sweptBarrel' | 'sweptCrash' | 'canyonBed' | 'poolBarrel'>): boolean {
  return spillingFrontOn(config) && config.spillingCurl !== false && !sweptCrashOn(config);
}

/** Whether a sea's whitewater follows a spilling front: the config's say, else SPILLING_SPOTS. */
export function spillingFrontOn(config: PoolRunConfig & Pick<SurfZoneConfig, 'spillingFront'>): boolean {
  return (poolRunOn(config) || SPILLING_SPOTS.includes(config.spot)) && config.spillingFront !== false;
}

/**
 * Spots whose barrel is the swept surface (the Padang Padang spec, Part B): their breaking fronts and slice clocks run.
 * The owner's switch: a spot with a barrel transect (`BARREL_SPOTS`) is switched on by adding it here (Part B, PR 7).
 * The Canyon left it on canyon-beach-break (2026-10-23, the owner: "spilling waves are supposed to be the default for the
 * Canyon. A tube on the reef section is OK. The tube in the video isn't surfable; it's the same as Padang's. Leave the
 * reef section as it is and the tubing work for later"): its tube is the `?canyonTube=on` dev switch, its wiring kept.
 */
export const SWEPT_BARREL: readonly SpotName[] = ['pool'];

/**
 * What the game leaves out of a sea: the older tubes, every one but the Wave Pool's Peeling tube (the owner, 2026-12-23: "the wave pool is the last one that
 * was worked on, remove the other tubes actually from usage they should not be in game"). That is the lip a plunging wave throws.
 * The Canyon's waves throw none (`SPILLING_SPOTS`), so its sea stays as it is. The code of the older tubes stays: a sea built without this has them.
 */
export function withoutOldTubes(config: Pick<SurfZoneConfig, 'spot' | 'peelingPool'>): Pick<SurfZoneConfig, 'lips'> {
  if (config.peelingPool || SPILLING_SPOTS.includes(config.spot)) return {};
  return { lips: false };
}

/**
 * The Wave Pool's floors whose barrel is swept (pool-barrel-drawing, 2026-11-01): the Barrel's straight reef, whose
 * transect its tube cases stand for (`BARREL_SPOTS.pool`). Training and the Barrel's A-frame (`?poolBarrel=aframe`) never.
 */
export const SWEPT_POOL_FLOORS: readonly PoolFloor[] = ['straight'];

/**
 * Whether a sea runs, and draws, the swept barrel: the config's say, else SWEPT_BARREL; never at a spot without a barrel
 * transect. At the Canyon, on either layout, only when the config asks (`?canyonTube=on`): its reef's tube as main ran
 * it from 2026-10-22 to canyon-beach-break, on the reef's columns alone (`advanceFront`).
 */
export function sweptBarrelOn(config: Pick<SurfZoneConfig, 'spot' | 'sweptBarrel' | 'canyonBed' | 'poolWaves' | 'poolBarrel'>): boolean {
  if (config.spot === 'pool' && !SWEPT_POOL_FLOORS.includes(poolFloorOf(config))) return false;
  return (config.sweptBarrel ?? SWEPT_BARREL.includes(config.spot)) && BARREL_SPOTS[config.spot] !== undefined;
}

/**
 * Whether a swept sea's jets leave and land on the barrel's clock (the swept crash, PR 5): the config's say, else the
 * spot's (`BarrelSpot.crash`: off at the Canyon), else on. It needs the profile library as well (the constructor's).
 */
export function sweptCrashOn(config: Pick<SurfZoneConfig, 'spot' | 'sweptBarrel' | 'sweptCrash' | 'canyonBed' | 'poolWaves' | 'poolBarrel'>): boolean {
  return sweptBarrelOn(config) && (config.sweptCrash ?? BARREL_SPOTS[config.spot]?.crash ?? true);
}

/**
 * Whether a sea throws its lip live (`ThrownLip`; the Wave Pool's Thrown lip choice, or `?thrownLip=on`): asked for, on
 * the pool's straight Barrel with its swept crash, and drawn from the pool's `big` case, whose release table it is
 * (`THROWN_LIP_CHOICE` sets it; at `?poolSize=ref` it is the default). Anywhere else, nothing.
 */
export function thrownLipOn(config: Pick<SurfZoneConfig, 'spot' | 'thrownLip' | 'sweptBarrel' | 'sweptCrash' | 'canyonBed' | 'poolWaves' | 'poolBarrel' | 'poolTubeCase' | 'tubeShape'>): boolean {
  return config.thrownLip === 'on' && config.spot === 'pool' && poolFloorOf(config) === 'straight' && sweptCrashOn(config)
    && config.tubeShape !== 'bounded-C' && poolTubeCaseOf(config.poolTubeCase) === 'big';
}

/** The tube a sea's swept barrel draws and feels (`tubeFaceOf`), with the thrown lip's cut where `thrownLipOn`. */
export function tubeFaceWith(face: TubeFace | undefined, config: Parameters<typeof thrownLipOn>[0] & Pick<SurfZoneConfig, 'thrownSheet'>): TubeFace | undefined {
  if (!face || !thrownLipOn(config)) return face;
  return config.thrownSheet === 'smooth' ? { ...face, thrown: true, thrownSheet: 'smooth' } : { ...face, thrown: true };
}

/** A crest joins a breaking front from this share of the edge's wave height above still water (provisional). */
const FRONT_MIN_HEIGHT = 0.25;


/** Columns at each open along-shore edge where no lip is thrown: the reach of the solver's stencils. */
const OPEN_EDGE_COLUMNS = OPEN_EDGE_REACH;

/** How far a breaking crest's path is followed for the gradient it climbs, m: past any window's bounds, which end it first. */
const REEF_PATH_REACH = 400;

/** The Canyon's shape a config asks for: its layout, version B's middle peak and line, and, on the straight map, its day's size. */
export function canyonShapeOf(config: Pick<SurfZoneConfig, 'canyonBed' | 'canyonMiddle' | 'canyonLine'> & Partial<Pick<SurfZoneConfig, 'significantHeight'>>): CanyonShape {
  return canyonShape(config.canyonBed, config.canyonMiddle, config.canyonLine, config.significantHeight);
}

/**
 * The window's along-shore width, m: the config's, else the Wave
 * Pool's (its straight Barrel's at the reference size has its own, `POOL_REF.alongShore`: ruling 14), or the Canyon's
 * layout's (`CANYON.alongShore`, 400 m since canyon-beach-break, on either layout).
 */
export function alongShoreOf(config: PoolRunConfig & Pick<SurfZoneConfig, 'alongShore' | 'canyonBed' | 'poolBarrel' | 'poolSize'>): number {
  if (poolRunOn(config)) return config.alongShore ?? 2 * POOL_RUN.halfWidth;
  return config.alongShore ?? (config.spot === 'pool' ? (poolRefOn(config) ? POOL_REF.alongShore : POOL.alongShore)
    : canyonShapeOf(config).alongShore);
}

export { STAGE_2_ONLY, solverStage } from './solverStage';

/** Swell components the tank's sea is built from, unless the config says otherwise. */
export const SEA_COMPONENTS = 24;

/** An internal water-only result. Until commit, neither solver arrays nor its logical clock changes. */
export interface PreparedWaterStep {
  /** False for a stale source generation; unsupported private diagnostics throw into the normal requested-step fallback. */
  commit(): boolean;
  /** Release staging and force the next device step to upload carried state from the committed solver. */
  discard(): void;
}

/** The stage 2 water stepped elsewhere (the GPU, plan P6): it advances the solver's own state in place. */
export interface SolverDevice {
  step(dt: number): Promise<void>;
  dispose(): void;
  /** Private solo worker capability; other devices and generic callers retain the ordinary step path. */
  prepareStep?(dt: number): Promise<PreparedWaterStep | undefined>;
  /** Optional timing of its latest step; hosts without a GPU can omit it. */
  readonly diagnostics?: { substeps: number; pack: number; cfl: number; encode: number; map: number; unpack: number };
  /** Optional traffic of its latest step: bytes uploaded and read back, readback maps and queue submissions. */
  readonly transfer?: DeviceTransfer;
  /** Optional: how it sends the CPU's changes, from its next step (barrel-gpu's switches). */
  configure?(options: SolverDeviceTraffic): void;
}

/**
 * What a device step moved between the CPU and the GPU, and how many round trips it took; and of its uploads, how many
 * sent the whole water (h, qx, qz), the whole plunge zone, or the whole layout (barrel-gpu, 2026-11-06).
 */
export interface DeviceTransfer {
  uploadBytes: number; readbackBytes: number; maps: number; submits: number;
  fullWater: number; fullPlunge: number; layouts: number;
}

/** How a device sends the CPU's changes (`GpuBoussinesq.configure`): each change's old path, for A/Bs (barrel-gpu). */
export interface SolverDeviceTraffic {
  /** 'span': the water the CPU changed goes up as one span from the first changed cell to the last. */
  water?: 'runs' | 'span';
  /** 'whole': the plunge zone goes up whole whenever a cell enters or leaves it. */
  plunge?: 'cells' | 'whole';
}

/** Under the held break, the drawn front's pace over the hold's (`SurfZoneSimulation`'s groups): a fifth more. */
export const HELD_FRONT_SLACK = 1.2;
/** Under the held break, white beside a held arm's tip starts that arm's foam only further out than this, z, m (the shore break and old bores start none). */
export const HELD_START_Z = -40;

/** A surf zone built spun up (on the CPU, at once), or only warm-started, to spin up later on its device (`spinUp`). */
export type SurfZoneStart = 'spun-up' | 'warm';

export interface RenderGrid {
  xMin: number;
  zMin: number;
  spacing: number;
  nx: number;
  nz: number;
}

/** Wave-tank layout across shore, m (z increases toward the beach). */
export const TANK = { offshore: -330, zoneInner: -270, blendEnd: -190, fineFrom: -150, shore: 30 };

/**
 * Flat tank bed offshore of each spot's blend, m below datum. The Canyon's 5 m is where its swells are given (`CANYON_SWELL_DEPTH`); its tank's own edge is
 * `CANYON.edgeDepth`, deeper, so its zone forces the solver's own (Madsen–Sørensen) wave numbers.
 */
export const OFFSHORE_DEPTH: Record<SpotName, number> = {
  canyon: 5, get pool() { return POOL.feedDepth; },
};

/** A tank's layout across shore, m, and the still depth of its flat edge under the relaxation zone, m below datum. */
export interface TankLayout {
  offshore: number;
  zoneInner: number;
  blendEnd: number;
  fineFrom: number;
  shore: number;
  edgeDepth: number;
}

function runOf(config: SurfZoneConfig): PoolRunShape | undefined {
  return poolRunOn(config) ? poolRunShape(config.significantHeight / Math.SQRT2) : undefined;
}

/** The bed shared by the solver and the page. */
export function surfZoneSpot(config: SurfZoneConfig): SurfSpot {
  return createSpot(config.spot, config.seed, {
    canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight,
    poolWaves: config.poolWaves, poolBarrel: config.poolBarrel, poolFloor: config.poolFloor, poolSize: config.poolSize,
    poolWindow: alongShoreOf(config), poolReef: config.poolReef, poolRun: runOf(config),
  });
}

/** The tank for this swell and floor. */
export function tankLayout(config: SurfZoneConfig): TankLayout {
  // The Canyon (its straight-crest bed): its own zone and edge (CANYON.edgeDepth, deep enough for Big since the canyon-big
  // redesign), with 1 m cells from the zone in, so the waves shoaling onto its platform are resolved (on 4 m cells they
  // lost a third of their height unbroken). Its layout's (`canyonShape`): the zone from z −390 since canyon-layout.
  if (config.spot === 'canyon') {
    const c = canyonShapeOf(config);
    const zoneInner = c.zoneInner;
    return { offshore: zoneInner - c.zoneLength, zoneInner, blendEnd: zoneInner + c.blendLength, fineFrom: zoneInner, shore: TANK.shore, edgeDepth: c.edgeDepth };
  }
  const run = runOf(config);
  if (run) return poolRunTank(run);
  // The Wave Pool's machine: its own layout, fed where its regular wave is near linear (the movement-flow spec).
  return { ...poolTankLayout(TANK.shore, poolFloorOf(config)), edgeDepth: OFFSHORE_DEPTH[config.spot] };
}

/**
 * Where a rider is held in this tank (the rider's bounds, the owner's 2026-10-09 playtest), m:
 * - along shore, a cell past the edge ramp inside each open side edge (21 m at 1 m cells);
 * - offshore, a coarse cell inside the relaxation zone's inner edge (seaward of it the water is held to the incoming sea);
 * - at the beach, the open edges' stencil reach of fine cells short of the shore wall.
 */
export function tankRiderBounds(config: SurfZoneConfig): RiderBounds {
  const tank = tankLayout(config);
  const half = alongShoreOf(config) / 2;
  return riderBounds({ xMin: -half, xMax: half, zoneInner: tank.zoneInner, shore: tank.shore }, {
    side: sideMargin(OPEN_EDGE_RAMP, config.dx ?? 1),
    offshore: config.coarseSpacing ?? 4,
    shore: OPEN_EDGE_REACH * (config.fineSpacing ?? 1),
  });
}

/**
 * Spots whose tank sides are fed with the incoming sea by default (`SideFeed`, the wave-sizes work: open sides drained
 * a directional, oblique sea on a 160 m window). None, by the owner's decision of 2026-10-07: Padang Padang's feed,
 * its only user since 2026-09-30, is off.
 * - With it on, its linear target lagged the solver's crests by 15–28 m at the sides, so each big set shed a wake from
 *   both sides that met mid-window as a crest running two ways (docs/research/crest-bends-2026-10-07/). Over 20
 *   minutes it also spun up a shelf current (0.07 to 0.15 m/s) with 2–3 m/s along the +x beach.
 * - With it off, over the same 20 minutes, the sides held (0.92–1.38 of the middle per 100 s) and the level did not
 *   drift (docs/research/padang-side-feed-2026-10-08.md). Padang Padang's square, narrow swell (s = 150) on its 320 m
 *   window loses little through open sides.
 * The feed stays for a sea that needs it (`SurfZoneConfig.sideFeed`).
 */
export const SIDE_FEED_SPOTS: readonly SpotName[] = [];

/** Kennedy onset per spot (plan Q27): 0.65√(gh) on plain or steep beds. */
export const BREAKING_ONSET: Record<SpotName, number> = { canyon: 0.65, pool: 0.65 };

/**
 * Foam e-folding times per spot, s (plan §2.4, G4). Dense whitewater decays like
 * oceanic whitecap foam, whose effective decay time is 1.4–4.8 s (Callaghan,
 * Deane & Stokes 2012). Surfactants stabilise a residual lace for much longer
 * (Callaghan et al. 2013, 2017); its times are game values.
 */
export const FOAM_DECAY: Record<SpotName, FoamDecay> = {
  canyon: { dense: 3, residual: 15 },
  // A pool's clean water holds no lace for long (a game value).
  pool: { dense: 3, residual: 8 },
};

/**
 * Wind shifts breaking onset (plan Q23), as a factor on the breaking thresholds
 * like the breaker index γ. With u = U/√(g h_b), positive onshore: γ(1 − 0.10u)
 * onshore and γ(1 + 0.05|u|) offshore, clamped to 0.6–1.1. Lab studies (Douglass
 * 1990 to U/√(gh) = ±2.3; King & Baker 1996 to ±1.1; reviewed by Zdyrski &
 * Feddersen 2022) find onshore wind lowers H_b/h_b by up to ~40 % and offshore
 * wind raises it by up to ~10 %, mostly by moving the breaker depth.
 */
export function windOnsetScale(windSpeed: number, breakerDepth: number): number {
  const u = windSpeed / Math.sqrt(GRAVITY * Math.max(0.1, breakerDepth));
  return u >= 0 ? Math.max(0.6, 1 - 0.1 * u) : Math.min(1.1, 1 - 0.05 * u);
}

/**
 * The depth the Canyon's swell heights are given at, m: its tank's edge before Big needed a deeper one (the canyon-big
 * redesign, docs/research/canyon-spilling-2026-10-05 §1). A deeper edge takes the same sea de-shoaled to it by linear
 * theory, so each size's waves reach this depth as they did.
 */
export const CANYON_SWELL_DEPTH = 5;

/** The sea's Hs at the tank's edge, m: the Wave Pool's as given; the Canyon's, given at `CANYON_SWELL_DEPTH`, shoaled to the edge by linear theory. */
export function edgeHeight(config: SurfZoneConfig, edgeDepth = OFFSHORE_DEPTH[config.spot]): number {
  if (config.spot === 'canyon') {
    return config.significantHeight * shoalingCoefficient(config.peakPeriod, edgeDepth + config.tide)
      / shoalingCoefficient(config.peakPeriod, CANYON_SWELL_DEPTH + config.tide);
  }
  return config.significantHeight;
}

/**
 * The seeded sea a surf zone is built from, at the tank's edge depth. Pure,
 * so the renderer can rebuild the same sea (for the far field) outside the worker.
 * A deeper tank's sea travels at the stage 2 solver's own (Madsen–Sørensen)
 * speeds, so its zone forces the waves the solver carries; today's tanks keep
 * the shallow-water numbers they were built with.
 */
export function surfZoneSea(config: SurfZoneConfig): SeaState {
  const tank = tankLayout(config);
  // The Wave Pool's machine: one regular wave, the same every time (the movement-flow spec).
  if (config.spot === 'pool') {
    // Square to the tank, or oblique onto the Barrel's straight reef (`POOL_STRAIGHT`): at its feed, wrapped across the sides
    // when they wrap (its along-shore wavelength fitting the window).
    const depth = tank.edgeDepth + config.tide;
    const direction = poolFloorOf(config) === 'straight'
      ? poolStraightDirection(madsenSorensenWaveNumber((2 * Math.PI) / poolPeriodOf(config), depth), alongShoreOf(config)) : 0;
    return poolSea(edgeHeight(config, tank.edgeDepth), depth, madsenSorensenWaveNumber, direction, poolRunOn(config) ? POOL_RUN.period : poolPeriodOf(config));
  }
  const deeper = tank.edgeDepth > OFFSHORE_DEPTH[config.spot] && solverStage(config.spot, config.stage) === 2;
  const waveNumberAt = deeper || STAGE_2_ONLY.includes(config.spot) ? madsenSorensenWaveNumber : shallowWaterWaveNumber;
  // The test wave (`?testWave`): one regular train, its height given where the Canyon's swells are and shoaled to the edge.
  if (config.testWave) {
    return testWaveSea(edgeHeight(config, tank.edgeDepth), config.peakPeriod, (config.directionDegrees * Math.PI) / 180, tank.edgeDepth + config.tide, waveNumberAt);
  }
  const spectrum: SpectrumParams = {
    significantHeight: edgeHeight(config, tank.edgeDepth),
    peakPeriod: config.peakPeriod,
    direction: (config.directionDegrees * Math.PI) / 180,
    spreading: config.spreading,
    componentCount: config.componentCount ?? SEA_COMPONENTS,
    depth: tank.edgeDepth + config.tide,
    bandwidth: config.bandwidth,
  };
  // `?seaSets=on`: the same waves in sets, where the tank's water begins and a ride's first set is looked for (`planSetRun`).
  if (config.seaSets === 'on') return seaInSets(spectrum, config.seed, { x: 0, z: tank.zoneInner }, waveNumberAt);
  return SeaState.fromSpectrum(spectrum, config.seed, waveNumberAt);
}

/** Whether the sea comes in whole waves: the Canyon's straight map alone, on the sea's own equations (stage 2), and never the test wave. */
export function wholeSeaOn(config: SurfZoneConfig): boolean {
  return config.swellForm === 'whole' && config.spot === 'canyon' && !config.testWave && solverStage(config.spot, config.stage) === 2 && canyonTerraceOn(canyonShapeOf(config));
}

/** Where the surfer waits, as a ride's first set is looked for. */
function waitingPlace(config: SurfZoneConfig, takeOff: { x: number; z: number }): { x: number; z: number } {
  return { x: takeOff.x + rideLineupAlong(config), z: takeOff.z - rideLineupOffset(config) };
}

/** The whole waves of `sea` (`?swellForm=whole`), told at the tank's inner edge, and the floor they run over to the surfer: pure, as `surfZoneSea`, so that the page draws the same ones far out. */
export function surfZoneWholeSea(config: SurfZoneConfig, sea = surfZoneSea(config)): { whole: WholeSea; depthAt: (z: number) => number; place: { x: number; z: number } } {
  const tank = tankLayout(config), place = waitingPlace(config, takeOffPoint(config));
  const spot = createSpot('canyon', config.seed, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight });
  const depthAt = (z: number) => tankDepth(spot, tank.edgeDepth, place.x, z, tank) + config.tide;
  return { whole: wholeSeaOf(sea, depthAt, tank.zoneInner, tank.zoneInner - tank.offshore, place, config.peakPeriod, config.significantHeight, config.seaSets === 'on'), depthAt, place };
}

/**
 * How each spot finds its take-off transect: where its bed gathers the swell (a canyon's peak sits beside the
 * shadow it casts, as measured over the Scripps canyon, Magne et al. 2007, and
 * moves with the swell's direction and period), or at the spot's own peak. The
 * Canyon's straight-crest bed has no canyon: its waves start breaking at its
 * arm's peak, so its riders wait there.
 */
export const TAKE_OFF: Record<SpotName, 'focus' | 'peak'> = { canyon: 'peak', pool: 'peak' };

/** Where a peak take-off waits along shore: at the Wave Pool's or the Canyon's own peak (its layout's). */
export function peakTakeOffX(spot: SpotName, canyonBed?: CanyonBed, poolWaves?: PoolWaves, poolBarrel?: PoolBarrelLayout, poolSize?: PoolSizeSwitch, poolReef?: PoolReefSwitch): number {
  const floor = poolFloorOf({ poolWaves, poolBarrel });
  // The reference size's reef (`?poolSize=ref`): its own line and take-off along it (`poolRefLine`).
  const ref = spot === 'pool' && poolRefOn({ spot, poolWaves, poolBarrel, poolSize }) ? poolRefLine(poolReef) : undefined;
  return spot === 'pool' ? (ref ? poolStraightAt(ref.takeOffS, ref.startX).x : floor === 'straight' ? poolStraightAt(POOL_STRAIGHT.takeOffS).x : floor === 'aframe' ? POOL_BARREL.takeOffX : POOL.takeOffX)
    : canyonShape(canyonBed).takeOffX;
}

/**
 * Where the Canyon's sets start breaking at its default start's beach peak (the upcoast bar's tip, canyon-beach-break,
 * 2026-10-23, docs/research/canyon-beach-break-2026-10-23), m deep, against a size's Hs (given at `CANYON_SWELL_DEPTH`): a
 * least-squares line through the depth by which nine in ten of each size's waves have started breaking in the tip's column
 * (± 4 m; each wave's most seaward break there, the game's onsets without their filters), 1.87, 2.61 and 3.57 m for Small,
 * Medium and Big (3 seeds × 14 periods each; the line gives 1.94, 2.50 and 3.61 m). Riders wait where the bar is this deep
 * (`takeOffPoint`), so the sets break at, not seaward of, the take-off. On the bar's 1:50 they break 94, 131 and 179 m from
 * the waterline: further out as they grow, as a spilling beach's do (the owner's decision 6). Re-measure if the bars,
 * their breaking or the swells change.
 */
export const CANYON_TAKE_OFF_DEPTH = { base: 0.95, perMetre: 1.11 } as const;

/**
 * Where the Canyon's reef's sets start breaking on its arm, m deep, against Hs: canyon-wave-r2's fit (2026-10-22,
 * docs/research/canyon-wave-r2-2026-10-22: 3 seeds × 14 periods each; 2.34, 2.73 and 3.47 m for Small, Medium and Big,
 * within 0.01 m of the line) in the take-off's column (x −9 ± 4 m). The reef's own take-off (`canyonReefTakeOff`), where
 * its readout reads its breaker, on the layout before canyon-b (`CANYON_BEACH`, the `?canyonBed=old` dev switch).
 * - With the breaking age's diagonal join (`CANYON.ageJoin`) the crest beside the peak's break no longer breaks early on
 *   the age it inherited, so the sets start breaking shallower: on the same face canyon-long-wave's fit was 1.50 + 1.00 Hs
 *   (2.39, 2.86 and 4.00 m), Big's most of all.
 * - Until 2026-10-11 the line ran through each size's median first onset (0.96 + 0.65 Hs). On the arm's 1:30 face the
 *   waves of a size broke over 30–60 m across shore, so half of them broke 15–45 m seaward of that take-off, on top of a
 *   rider who waited there: the owner's playtest (2026-10-11), "the wave blows right on top, without the chance to paddle
 *   to pick up speed".
 */
export const CANYON_REEF_TAKE_OFF_DEPTH = { base: 1.67, perMetre: 0.75 } as const;

/**
 * Where version C's sets start breaking at its start on the bank (canyon-c, 2026-11-03: x +75, a third of the way from the
 * tip to the bowl), m deep, against Hs: provisional, the upcoast bar's fit (`CANYON_TAKE_OFF_DEPTH`) until measured there.
 */
export const CANYON_BANK_TAKE_OFF_DEPTH = { base: 0.95, perMetre: 1.11 } as const;

/**
 * Where version C's sets start breaking at its start with its bank's edge ramp halved (`CANYON_HALF_RAMP`, the
 * `?canyonRamp=half` dev switch, the advisor's option (b), 2026-11-04), m deep, against Hs: a least-squares line through
 * the depth by which nine in ten of each size's waves have started breaking in the take-off's column (x 75 ± 4 m; each
 * wave's most seaward break there, the frame probe's), 2.18, 2.89 and 3.80 m for Small, Medium and Big (seed 1, seeds 1–2
 * and seed 1 × 12 periods; the line gives 2.25, 2.78 and 3.84 m). With the ramp halved the edge there is 1.68 m deep and the
 * sets break on the face, 23 m seaward of it at Medium's median: the take-off lies 3.5, 12.5 and 10 m further out than the
 * full ramp's (`CANYON_BANK_TAKE_OFF_DEPTH`). Provisional: one to two seeds a size.
 */
export const CANYON_HALF_TAKE_OFF_DEPTH = { base: 1.30, perMetre: 1.06 } as const;

/**
 * How deep the Canyon's sets of significant height Hs start breaking at its default start, m: on version C's bank
 * (`CANYON_BANK_TAKE_OFF_DEPTH`), no shallower than the bank's edge there (its face's top: shallower water lies only on the
 * beach face, 150 m inshore), or at the upcoast peak's tip on versions B and A (`CANYON_TAKE_OFF_DEPTH`; canyon-b's bowl
 * left the tip, where riders start, as it was).
 */
export function canyonTakeOffDepth(significantHeight: number, bed: CanyonBed = 'reef'): number {
  const c = canyonShape(bed);
  if (canyonBankOn(c)) {
    // With its edge ramp halved (`?canyonRamp=half`), its own fit (`CANYON_HALF_TAKE_OFF_DEPTH`).
    const fit = bed === 'half' ? CANYON_HALF_TAKE_OFF_DEPTH : CANYON_BANK_TAKE_OFF_DEPTH;
    return Math.max(canyonBankEdge(c.takeOffX, c), fit.base + fit.perMetre * significantHeight);
  }
  return CANYON_TAKE_OFF_DEPTH.base + CANYON_TAKE_OFF_DEPTH.perMetre * significantHeight;
}

/**
 * Where the rider starts and relaunches, m seaward of the take-off (`takeOffPoint`), at every spot but the Canyon (its
 * own is `CANYON_RIDE_LINEUP`). In the catch reports riders stood almost only from 4–8 m outside; from 25 m out the waves
 * pass before a paddler can reach the peak. The owner's playtest (2026-10-11) found 6 m sat on top of the breaking at the
 * Canyon, so every spot starts 5 m further out, to paddle into the wave before it breaks.
 */
export const RIDE_LINEUP_OFFSET = 11;

/**
 * The Canyon's start, m seaward of its take-off, against Hs (`rideLineupOffset`: linear between these sizes, held beyond
 * them): as far in as a paddler catches the sets best, but seaward of where one wave in ten starts breaking (the owner,
 * 2026-10-11: "not on top of the breaking"; 2026-10-23, decision 5). At the upcoast beach peak since canyon-beach-break
 * (2026-10-23, docs/research/canyon-beach-break-2026-10-23): canyon-wave-r2's catch model (`catch-model.mjs`: a point-mass
 * paddler, 80 kg, the prone drag and the 2.1 m/s sprint of `AttachedRider`, caught in `inTakeOffWindow`) on the solver's own
 * waves in the tip's column, 2 seeds × 12 periods a size:
 * - Small: one wave in ten breaks 4.5 m seaward of the take-off; 6 m out catches 90 % of the sets (one in ten breaks on
 *   the paddler): 6 m, 103 m from the waterline.
 * - Medium: one in ten breaks inside it; 9 m out catches 80 % of the sets, none breaking on the paddler (60 % from 11 m):
 *   9 m, 134 m.
 * - Big: one in ten breaks inside it; 3 m out catches 86 % (77 % from 11 m), none breaking on the paddler: 3 m, 183.5 m.
 * The bars' waves are kinder to catch than the reef's (its sets: 33, 44 and 50 % at its starts, canyon-wave-r2). On a 1:50
 * bar the starts lie nearer the beach as the swell drops: a spilling beach's sizes break across its width.
 * Re-measure if the bars, their breaking or the swells change.
 */
export const CANYON_RIDE_LINEUP: readonly { readonly significantHeight: number; readonly offset: number }[] = [
  { significantHeight: 0.9, offset: 6 },
  { significantHeight: 1.4, offset: 9 },
  { significantHeight: 2.4, offset: 3 },
];

/**
 * Version C's start on its bank (canyon-c, 2026-11-03), m seaward of its take-off (`CANYON_BANK_TAKE_OFF_DEPTH`), against
 * Hs, as `CANYON_RIDE_LINEUP`: provisional, the upcoast peak's until measured there.
 */
export const CANYON_BANK_RIDE_LINEUP: readonly { readonly significantHeight: number; readonly offset: number }[] = [
  { significantHeight: 0.9, offset: 6 },
  { significantHeight: 1.4, offset: 9 },
  { significantHeight: 2.4, offset: 3 },
];

/**
 * Version C's start with its bank's edge ramp halved (`?canyonRamp=half`), m seaward of its take-off
 * (`CANYON_HALF_TAKE_OFF_DEPTH`), against Hs: the bank's offsets (`CANYON_BANK_RIDE_LINEUP`), checked against the rule they
 * keep (seaward of where one wave in ten starts breaking): in the take-off's column one wave in ten broke first at z −163.5,
 * −211.5 and −251.5 at Small, Medium and Big (the frame probe, as the fit's), and these starts lie at −185.5, −212 and
 * −252.5. No catch was measured (the owner rides): provisional.
 */
export const CANYON_HALF_RIDE_LINEUP: readonly { readonly significantHeight: number; readonly offset: number }[] = [
  { significantHeight: 0.9, offset: 6 },
  { significantHeight: 1.4, offset: 9 },
  { significantHeight: 2.4, offset: 3 },
];

/**
 * Where the rider starts and relaunches, m seaward of the take-off: the config's (`startOut`, the `?startOut` dev switch),
 * else the Canyon's for its size (`CANYON_RIDE_LINEUP`), else RIDE_LINEUP_OFFSET. Online spawns start here too.
 */
export function rideLineupOffset(config: PoolRunConfig & Pick<SurfZoneConfig, 'significantHeight' | 'startOut' | 'canyonBed' | 'canyonLine' | 'poolBarrel' | 'poolSize'>): number {
  if (config.startOut !== undefined && Number.isFinite(config.startOut)) return config.startOut;
  if (poolRunOn(config)) return POOL_RUN.startOut;
  // The Wave Pool's Barrel floors: their own starts (`POOL_STRAIGHT.startOut`, `POOL_BARREL.startOut`, the catch probe's).
  if (config.spot === 'pool' && config.poolWaves === 'barrel') {
    return poolFloorOf(config) === 'aframe' ? POOL_BARREL.startOut : poolStraightStartOut(config.significantHeight / Math.SQRT2, poolRefOn(config) ? 'ref' : undefined);
  }
  if (config.spot !== 'canyon') return RIDE_LINEUP_OFFSET;
  // Version C's start on its bank (canyon-c); versions B and A at the upcoast peak (canyon-b left it as it was).
  const c = canyonShapeOf(config);
  // The straight map's own (`CANYON_TERRACE.starts`).
  if (canyonTerraceOn(c)) return CANYON_TERRACE.takeOffZ + canyonTerraceStart(config.significantHeight).out;
  const sizes = config.canyonBed === 'half' ? CANYON_HALF_RIDE_LINEUP : canyonBankOn(c) ? CANYON_BANK_RIDE_LINEUP : CANYON_RIDE_LINEUP;
  const height = config.significantHeight;
  if (!(height > sizes[0].significantHeight)) return sizes[0].offset;
  for (let i = 1; i < sizes.length; i += 1) {
    const [below, above] = [sizes[i - 1], sizes[i]];
    if (height <= above.significantHeight) {
      return below.offset + ((above.offset - below.offset) * (height - below.significantHeight)) / (above.significantHeight - below.significantHeight);
    }
  }
  return sizes[sizes.length - 1].offset;
}

/** The Canyon's start, m along x from its take-off: −x is screen-left in the start's front view (the owner, 2026-11-08). */
export const CANYON_START_ALONG = -10;

/**
 * Where the rider starts along the shore from the take-off, m (`canyonStart`): CANYON_START_ALONG at the Canyon, on its
 * straight map its own by the day's size (`CANYON_TERRACE.starts`), else 0.
 */
export function rideLineupAlong(config: Pick<SurfZoneConfig, 'spot' | 'canyonStart' | 'canyonBed' | 'canyonLine'> & { significantHeight?: number }): number {
  if (config.spot === 'canyon' && canyonTerraceOn(canyonShape(config.canyonBed, undefined, config.canyonLine))) return canyonTerraceStart(config.significantHeight, config.canyonStart === 'along').x - CANYON_TERRACE.tip;
  return config.spot === 'canyon' && config.canyonStart !== 'old' ? CANYON_START_ALONG : 0;
}

/** Where the rider's nose points at the start, rad from straight to the beach toward +x: along the open face in the Wave Pool's new wave, straight in everywhere else. */
export function rideLineupHeading(config: PoolRunConfig): number {
  return poolRunOn(config) ? (POOL_RUN.startNose * Math.PI) / 180 : 0;
}

/** A focus take-off stays this far inside the window's open along-shore edges, m. */
export const TAKE_OFF_EDGE_MARGIN = 30;

/**
 * Where the rider waits for waves: on the spot's take-off transect, where the
 * still depth first reaches the shoaled breaker depth. A focus transect is
 * where linear rays from the relaxation zone gather most densely at the break
 * line (`focusX`), inside the window's open edges.
 */
export function takeOffPoint(config: SurfZoneConfig): { x: number; z: number } {
  const run = runOf(config);
  if (run) return poolRunTakeOff(run);
  // The straight Canyon map's waves all start in one patch, at one distance (`CanyonRun`), whatever their size.
  if (config.spot === 'canyon' && canyonTerraceOn(canyonShapeOf(config))) return { x: CANYON_TERRACE.tip, z: CANYON_TERRACE.takeOffZ };
  const spot = surfZoneSpot(config);
  const tank = tankLayout(config);
  const height = edgeHeight(config, tank.edgeDepth);
  // The Wave Pool's regular wave first breaks where its arm is poolBreakDepth deep (the size probe): the shoaled-breaker
  // estimate from its Hs put the take-off 14 m seaward of the break, and 1.5 H put it 13–23 m inside it.
  // The Canyon's waves break up its arm's face (the straight-crest bed): the shoaled-breaker estimate put the take-off
  // inside the measured breaks.
  const floor = poolFloorOf(config);
  const target = config.spot === 'pool' ? (poolRefOn(config) ? poolStraightBreakDepth(height / Math.SQRT2, 'ref')
    : (floor === 'straight' ? poolStraightBreakDepth : floor === 'aframe' ? poolBarrelBreakDepth : poolBreakDepth)(height / Math.SQRT2))
    : canyonTakeOffDepth(config.significantHeight, config.canyonBed) + config.tide;
  const breakZ = (x: number) => firstReaching(spot, tank, x, target, config.tide);
  const reach = Math.max(0, alongShoreOf(config) / 2 - TAKE_OFF_EDGE_MARGIN);
  if (reach === 0) return { x: 0, z: breakZ(0) };
  // The Wave Pool's and the Canyon's riders wait at their peak, where each wave first breaks.
  if (TAKE_OFF[config.spot] === 'peak') {
    const x = Math.min(reach, Math.max(-reach, peakTakeOffX(config.spot, config.canyonBed, config.poolWaves, config.poolBarrel, config.poolSize, config.poolReef)));
    return { x, z: breakZ(x) };
  }
  const bed = (x: number, z: number) => tankDepth(spot, tank.edgeDepth, x, z, tank) + config.tide;
  const swell = { period: config.peakPeriod, direction: (config.directionDegrees * Math.PI) / 180 };
  const x = focusX(bed, swell, tank.zoneInner, breakZ(0), -reach, reach);
  return { x, z: breakZ(x) };
}

/** Where the tank's bed along +z at x is first `target` deep or shallower at the tide, scanning from the relaxation zone in, z. */
function firstReaching(spot: SurfSpot, tank: TankLayout, x: number, target: number, tide: number): number {
  for (let z = tank.zoneInner; z < tank.shore; z += 0.5) {
    if (tankDepth(spot, tank.edgeDepth, x, z, tank) + tide <= target) return z;
  }
  return tank.fineFrom;
}

/**
 * The Canyon's reef's own take-off, where its readout reads its breaker (canyon-beach-break: riders now start at a beach
 * peak): at its take-off x (`CANYON.reefTakeOffX`), where its arm is as deep as its sets start breaking
 * (`CANYON_REEF_TAKE_OFF_DEPTH`).
 */
export function canyonReefTakeOff(config: SurfZoneConfig): { x: number; z: number } {
  const c = canyonShapeOf(config);
  const depth = CANYON_REEF_TAKE_OFF_DEPTH.base + CANYON_REEF_TAKE_OFF_DEPTH.perMetre * config.significantHeight;
  return { x: c.reefTakeOffX, z: firstReaching(createSpot('canyon', config.seed, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight }), tankLayout(config), c.reefTakeOffX, depth + config.tide, config.tide) };
}

/**
 * How far above version B's bowl platform (canyon-b) its waves are taken to break, m, where the sea would break them deeper:
 * on the face just past the knee, where the platform has carried them unbroken (the advisor; Mead & Black). The readout's
 * bowl take-off (`canyonBowlTakeOff`) and the drawn curl's bowl columns (`SpillingCurlOptions.breakerDepthAt`).
 */
export const BOWL_FACE_BELOW_PLATFORM = 0.2;

/**
 * Version B's reef bowl's take-off (canyon-b), where the readout reads its breaker: midway along the whole bowl, where its
 * bed first reaches the depth the default start's sets break at (`canyonTakeOffDepth`), no deeper than just above its
 * platform (Big's sets would read the bar's slope seaward of it; they break on the bowl's face, the advisor).
 */
export function canyonBowlTakeOff(config: SurfZoneConfig): { x: number; z: number } {
  const c = canyonShapeOf(config);
  const x = c.upPeakX + 0.5 * (c.bowlFrom + c.bowlRamp + c.bowlEnd);
  const target = Math.min(canyonTakeOffDepth(config.significantHeight, config.canyonBed), c.bowlPlatform - BOWL_FACE_BELOW_PLATFORM) + config.tide;
  return { x, z: firstReaching(createSpot('canyon', config.seed, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight }), tankLayout(config), x, target, config.tide) };
}

/**
 * A Canyon beach peak's take-off (canyon-beach-break): at its bar's tip, where the bed is as deep as the default start's
 * sets start breaking (`canyonTakeOffDepth`), so its readout reads its breaker there.
 */
export function canyonBeachTakeOff(config: SurfZoneConfig, x: number): { x: number; z: number } {
  const target = canyonTakeOffDepth(config.significantHeight, config.canyonBed) + config.tide;
  return { x, z: firstReaching(createSpot('canyon', config.seed, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight }), tankLayout(config), x, target, config.tide) };
}

/**
 * Where the swept barrel's front follows crests from, z: the spot's rows (`BarrelSpot.frontFrom`) unless the config says
 * (`barrelFrontFrom`): the relaxation zone's inner edge, or the fine zone's first row. No crest is followed seaward of the
 * foot, so what changes is where a crest is sized: at the foot itself rather than at the fine zone's first row.
 */
export function barrelFrontFrom(config: Pick<SurfZoneConfig, 'spot' | 'barrelFrontFrom'>, layout: Pick<TankLayout, 'zoneInner' | 'fineFrom'>): number {
  return (config.barrelFrontFrom ?? BARREL_SPOTS[config.spot]?.frontFrom ?? 'zone') === 'fine' ? layout.fineFrom : layout.zoneInner;
}

/** Spot seabed with a flat floor under the relaxation zone at the edge depth, blended over the layout's zoneInner…blendEnd. */
export function tankDepth(
  spot: SurfSpot, edgeDepth: number, x: number, z: number, layout: Pick<TankLayout, 'zoneInner' | 'blendEnd'> = TANK,
): number {
  const toSpot = smoothstep(layout.zoneInner, layout.blendEnd, z);
  return edgeDepth + (spot.depthAt(x, z) - edgeDepth) * toSpot;
}

const WET = 0.01;
/** Lines of the snapshot the kernels make before they are copied out (`kernelSnapshot`): few enough to stay in the cache. */
const SNAPSHOT_LINES = 16;
/** `writeUniformSnapshot`'s row notes: a solver row holds foam, or air or plume. */
const FOAMED = 1;
const AIRED = 2;

/**
 * Physical surf zone for one spot: a seeded sea enters through an offshore
 * relaxation zone into the stretched solver (stage 2 Boussinesq by default,
 * stage 1 shallow water on request), which starts from a warm WKB field a
 * set's lead time before its peak.
 */
export class SurfZoneSimulation {
  readonly spot: SurfSpot;
  /** The tank this swell needs (the wave-sizes spec). */
  readonly tank: TankLayout;
  readonly sea: SeaState;
  readonly solver: ShallowWaterSolver;
  readonly plan: SetRunPlan;
  readonly breaking: BreakingModel;
  /** Ballistic lip parcels thrown by plunging breakers (plan Q12). */
  readonly lip: PlungingLip;
  /** Shared analytic wave and contact sheet for a solo Peeling tube ride. */
  readonly poolWave?: PoolWave;
  /** The Canyon's steep pocket (`SurfZoneConfig.canyonPocket`): the map the board and the picture both read. */
  readonly pocket?: CanyonPocket;
  /** The Canyon's steep face (`SurfZoneConfig.canyonFace`): the lanes the page's strip is drawn from. */
  readonly steep?: SteepFaceTracker;
  private readonly steepSea?: SteepSea;
  /** The Canyon's held break (`SurfZoneConfig.canyonHold`), or the straight map's one run of the white (`CanyonRun`). */
  readonly hold?: CanyonHold | CanyonRun | PoolRunHold;
  private readonly poolRun?: PoolRunShape;

  /** The steep pocket's two arms along shore (from, to, m, and the way their foam runs), where the drawn foam is eased (`PocketBand`); none with `pocketBand` 'old'. */
  private readonly pocketArms?: (readonly [number, number, number])[];
  private pocketBand?: PocketBand;
  /** `wanderWhitewater`'s share and scratch. */
  private wander?: { readonly share: Float64Array; readonly scratch: WanderScratch };
  /** Lip parcels that landed during the latest step: where spray splashes up (G6). */
  readonly lipImpacts: LipImpact[] = [];
  /** Foam carried by the flow (plan §2.4): made by bores and lip splashes. */
  readonly foam: FoamField;
  /** G9: the air breaking drives into the water. */
  readonly aeration: AerationField;
  /** Lip throws so far, and their total volume, m³. */
  lipLaunches = 0;
  lipVolume = 0;
  /** Breaks since the start that threw a plunging jet, and that spilled as a roller (plan P7). */
  lipJets = 0;
  lipRollers = 0;
  /** Each throw, for reports: the jet asked for and thrown, the wave, its void and, for a reef break, its vortex ratio. */
  onThrow?: (event: LipThrowEvent) => void;
  readonly peel: PeelTracker;
  /**
   * Whether a column's new break at z counts toward the peel, where the spot says (the Canyon's arm, `canyonPeelAt`);
   * every break elsewhere.
   */
  private readonly peelOnsetAt?: (column: number, z: number) => boolean;
  /** The waves breaking at the take-off, as surf reports measure them (the wave-sizes spec). */
  readonly surf: SurfMeter;
  /** Called with every wave measured starting to break, anywhere in the window (reports listen here). */
  onBreak?: (wave: BreakingWave) => void;
  /** The swept barrel's breaking front and its slice clocks, on SWEPT_BARREL spots only. It reads the water, never writes it. */
  readonly front?: BreakingFront;
  /** Shown slice clocks that paused rather than ran back, since the start (the advisor's check on the onsets' noise). */
  frontPauses = 0;
  /**
   * The swept barrel's jets on its own clock (the Padang Padang spec, Part B, PR 5), at a swept spot given the profile
   * library: they replace Kennedy's lip there, and the whitewater waits for their touchdown.
   */
  readonly crash?: SweptCrash;
  /** The step 3 ruling's tube at a `faceAnchor` spot (`tubeFaceOf`); undefined elsewhere, and with both old switches. */
  readonly tubeFace?: TubeFace;
  /** The Barrel's after-tube roller (`SurfZoneConfig.afterTube`) and its seeds: drawn, never felt. */
  private readonly afterRoller?: SpillingRoller;
  private readonly afterSeeds?: TouchdownSeeds;
  /** The spilling front, at a spilling spot (`SPILLING_SPOTS`): it holds the whitewater back ahead of each wave's peel. */
  readonly spilling?: SpillingFront;
  /**
   * The roller lens on each wave's broken face, wherever the spilling front runs unless the config turns it off (the
   * Canyon roller lens, S3). It reads the water and the front, never writes them; the rider's water reads it.
   */
  readonly roller?: SpillingRoller;
  /**
   * The spilling lip's look, wherever the spilling front runs unless the config turns it off (the Canyon spilling lip):
   * it reads the front, the lenses and the water, and writes only what is drawn.
   */
  readonly curl?: SpillingCurl;
  /**
   * The highest foot crest whose wave plunges a tube (`tubeFootMax`, the spot's tube regime), m: Infinity where every
   * front point does. The front's records leave the rest out (`writeFrontRecords`), so they are neither drawn nor felt.
   */
  readonly tubeFootMax: number = Infinity;
  /**
   * At a spot with `BarrelSpot.tubeSpan` (the Canyon): only the front's pieces that have reached their span draw, are
   * felt and take the curl's columns (`latchTubeSpans`).
   */
  readonly tubeSpanned: boolean = false;
  /** With a tube regime and a spilling curl: the library, and per column the solver time a tube there touches down and its crest's z (NaN: none). */
  private readonly tubeLibrary?: ProfileLibrary;
  private readonly tubeTouchdown?: Float64Array;
  private readonly tubeZ?: Float64Array;
  /** The roller front's toe line for the drawn spray (`rollerToes`), kept for the step it was written at. */
  /** `?foamBody=band`'s builder and scratch (`writeRollerByCrest`), and its last build's counts. */
  private bandBuilder?: DrawnBandBuilder;
  private readonly bandEntry = new Float32Array(ROLLER_STRIDE);
  private readonly bandMeta = { age: 0, since: 0, height: 0, direction: 1 };
  private readonly bandLens = createLensView();
  private readonly bandClock = { since: 0, age: 0, scale: 0, reach: 0 };
  bandCounts?: DrawnBandCounts;
  private toes?: RollerToes & { readonly table: Float32Array; readonly look: Float32Array; time: number };
  /** The whitewater whose foam is drawn with the spilling lip on: the front's, held back until each curl lands. */
  private readonly drawnWhitewater?: Float64Array;
  /** Where the window stood when the drawn foam's surface drift was laid on its bed (it follows the window). */
  private driftX = Number.NaN;
  /** The drawn foam's surface drift (`surfaceDrift`), kept in one place as the window slides. */
  private drift?: Float64Array;
  /**
   * The breaking the whitewater sees at a swept spot with the crash (withheld over open curls, `SweptCrash`), or at a
   * spilling spot (withheld ahead of the spilling front and grown down the face behind it, `SpillingFront`).
   */
  private readonly whitewater?: Float64Array;
  /** The breaking the rider feels with the roller behind the front (Q1): the solver's behind each front, none ahead. */
  private readonly felt?: Float64Array;
  /** `foamEngine: 'on'`: the power each breaking crest loses, and the sections it drives; `ms`, its last step's cost. */
  readonly foamEngine?: { readonly power: BreakingPower; readonly sections: FoamSections; ms: number };
  /** Scratch for the roller's reach across shore in the snapshot. */
  private readonly rollerExtent = { low: 0, high: 0 };
  private readonly crestSamples: CrestSample[] = [];
  /** When a front's lips throw after the solver's onset: the spot's barrel transect, its foot at the tide (BARREL_SPOTS). */
  private readonly onsetTiming?: OnsetTiming;
  /** Where the front follows crests from, z: the fine zone's start, or the relaxation zone's inner edge (`BarrelSpot.frontFrom`). */
  private readonly frontFrom: number;
  /**
   * At the Canyon with its beach peaks: whether an along-shore position is the reef's (its footprint, `canyonReefSpan`),
   * where the swept barrel's front follows crests and the spilling front sees onsets. The beach peaks' A-frames peel both
   * ways, which the spilling front (one direction, its upcoast gate) cannot follow: their white and the breaking the rider
   * feels are the solver's own, as at the Beach (the water-physics advisor, 2026-10-23).
   */
  private readonly reefAt?: (x: number) => boolean;
  /** The Canyon's beach peaks' tips along shore with the beach look on (`canyonBeachLook`): their arms' groups. */
  private readonly beachLook?: readonly number[];
  /** The Canyon's layout (`canyonShape`). */
  private readonly canyonShape: CanyonShape;
  /**
   * The Canyon's beach peaks (canyon-beach-break): each arm's peel, over the breaks on its own bar. One tracker across both
   * arms of an A-frame reads as a close-out (the Wave Pool's note), so the left arm (toward +x) and the right have one each.
   */
  private readonly beachPeel?: { x: number; left: PeelTracker; right: PeelTracker; onBar: (x: number, z: number) => boolean; bowl: boolean; bank: boolean }[];
  /** The Canyon's readout per peak with its beach peaks, built when first asked: each peak's take-off x and breaker there. */
  private peakBreakers?: { x: number; breaker: { value: number; type: BreakerType }; bowl?: { value: number; type: BreakerType } }[];
  lastStepMs = 0;
  /** C2 step 3's library zone (`SurfZoneConfig.wave` 'library'), and its last step's cost, ms. */
  readonly waveZone?: WaveZone;
  libraryMs = 0;
  /** Latest step's wall time by stage, including the device readback wait in `water`. */
  readonly stepCosts = { water: 0, breaking: 0, roller: 0, front: 0, lip: 0, foam: 0, airSources: 0, aeration: 0 };
  /** Most offshore breaking cell per column last step (Infinity when none). */
  private readonly outerBreak: Float64Array;
  /**
   * The Canyon's reef columns' onsets (`CANYON.reefBoreHold`, canyon-reef-sequence): where each column's break was last
   * seen, z, and when, s (a column breaking again within `hold` s counts its jump from there, not from none), and when
   * each last started breaking on the reef (`peelOnsetAt`), s, which alone a break on the reef waits 0.7 Tp for; one more
   * than `crestGap` m seaward of where the column last broke, inside that wait, goes to the spilling front alone.
   */
  private readonly reefOnsets?: { hold: number; crestGap: number; columns: Uint8Array; seenZ: Float64Array; seenAt: Float64Array; lastOnReef: Float64Array };
  /** The first pass records the warm field's bores; onsets count from the next step. */
  private onsetsArmed = false;
  /** When each column last started a wave that could throw a lip, s. */
  private lastThrow!: Float64Array;
  /** When each column last started breaking a new wave, s. */
  private lastOnset!: Float64Array;
  /** Sea time at solver time 0, s: set by the warm start, or taken over with a handed-over sea (spec N1). */
  private seaTimeOffset: number;
  private readonly boundary: SeaStateBoundary;
  /** The incoming sea fed into the window's sides (the wave-sizes spec): open sides drained a directional sea. */
  private readonly sideFeed?: SideFeed;
  private takeOff?: { x: number; z: number };
  private mapping?: {
    grid: RenderGrid; xMin: number; columns: Int32Array; columnWeights: Float64Array;
    rows: Int32Array; rowWeights: Float64Array;
  };
  /** Per-cell velocity scratch for `writeUniformFlow`. */
  private velocityX?: Float64Array;
  private velocityZ?: Float64Array;
  /** Each cell's void fraction, for `writeUniformAeration`. */
  private voidFractions?: Float64Array;
  /** Each cell's foam cover (dense + lace), for `writeUniformSnapshot`'s nodes. */
  private foamCover?: Float64Array;
  /** Per solver row, whether it holds any foam (`FOAMED`) or any air or plume (`AIRED`), for `writeUniformSnapshot`. */
  private snapshotRows?: Uint8Array;
  /** `outermostBreaks`' answer, and the kernels' list for it. */
  private outermost?: Int32Array;
  private outermostCells?: Uint32Array;
  /** The kernels' answer to `breakingFraction`: the wet cells, and the breaking ones among them. */
  private breakingCounts?: Int32Array;
  /** The kernels' snapshot, a few lines of its three arrays at a time (`kernelSnapshot`). */
  private snapshotStage?: Float32Array;
  /** Foam and aeration move over the same post-water flow; only their field values change between them. */
  private readonly advectionStencil = new AdvectionStencil();

  /** Solver seconds of spin-up that settle the warm-started sea's nonlinear shape. */
  private readonly spinUpSeconds: number;

  /** `barrel`: the swept barrel's profile library, at a swept spot (the page's cases): the crash runs on it (PR 5). */
  constructor(readonly config: SurfZoneConfig, start: SurfZoneStart = 'spun-up', barrel?: ProfileLibrary, waveLibrary?: WaveLibrary) {
    const run = runOf(config);
    this.poolRun = run;
    this.spot = surfZoneSpot(config);
    const tank = tankLayout(config);
    this.tank = tank;
    const offshoreDepth = tank.edgeDepth;
    const alongShore = alongShoreOf(config);
    const dx = config.dx ?? 1;
    const grid = {
      // The Barrel's straight floor wraps its sides when its machine's wave fits the window (`POOL_STRAIGHT.periodicWaves`).
      nx: Math.round(alongShore / dx), xMin: -alongShore / 2, dx,
      xBoundary: run ? 'wall' as const : config.spot === 'pool' && poolFloorOf(config) === 'straight' && POOL_STRAIGHT.periodicWaves > 0 ? 'periodic' as const : 'open' as const,
      zEdges: stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, config.fineSpacing ?? 1, config.coarseSpacing ?? (run ? POOL_RUN.rows : 4)),
    };
    const depthAt = (x: number, z: number) => tankDepth(this.spot, offshoreDepth, x, z, tank);
    const onset = config.breakingOnset ?? (run ? POOL_RUN.onset : BREAKING_ONSET[config.spot]);
    // The Canyon's breaking age joins through the diagonals only on steep enough water (`CANYON.ageJoin`, canyon-wave-r2).
    // So does the Wave Pool's Barrel floor's (`POOL_BARREL.ageJoin`, pool-barrel); its training floor keeps rule A.
    const diagonalJoin = config.spot === 'canyon' ? config.canyonAgeJoin ?? canyonShapeOf(config).ageJoin
      : config.spot === 'pool' && config.poolWaves === 'barrel' ? config.poolAgeJoin ?? (poolFloorOf(config) === 'aframe' ? POOL_BARREL.ageJoin : POOL_STRAIGHT.ageJoin) : 0;
    // Its beach breaks earlier than its reef (`canyonOnset`, canyon-beach-break): the onset over the bed, at each cell's
    // centre, levelled like the bed across the open edges' bands (the transect OPEN_EDGE_RAMP m in).
    // Canyon B's bars on a published rule (`barBreak`, canyon-bar-break W1): their onset, and with Vincent & Briggs their
    // end, in place of the bars' own; on every other layout and spot, and off, the layout as it is.
    const terrace = config.spot === 'canyon' && canyonTerraceOn(canyonShapeOf(config));
    const barRule = config.spot === 'canyon' && config.canyonBed === 'b' && config.barBreak && !terrace ? BAR_BREAK[config.barBreak] : undefined;
    // Version B's middle peak (`canyonMiddle`, canyon-middle W4): its bar in the layout, so the rules read its bed.
    const shape = barRule ? { ...canyonShapeOf(config), barOnset: barRule.onset } : canyonShapeOf(config);
    const inside = alongShore / 2 - OPEN_EDGE_RAMP;
    const onsetAt = config.spot === 'canyon' && config.breakingOnset === undefined && shape.beach && shape.barOnset !== onset
      ? (x: number, z: number) => canyonOnset(Math.min(inside, Math.max(-inside, x)), z, onset, shape) : undefined;
    // …and passes its breaking age along its crests by the beach's rule (`canyonJoin`: rule A), the reef keeping its gate;
    // on version C's bank by the bed, at each cell's centre (rule A on its face, the gate behind its edge), or by its take-off
    // zone (`SurfZoneConfig.canyonJoin` 'zone').
    const joinRule = config.canyonJoin === 'zone' ? 'zone' as const : 'bed' as const;
    const joinAt = config.spot === 'canyon' && config.canyonAgeJoin === undefined && shape.beach && shape.barJoin !== diagonalJoin
      ? (x: number, z: number) => canyonJoin(Math.min(inside, Math.max(-inside, x)), z, diagonalJoin, shape, joinRule) : undefined;
    const barEnd = barRule?.end;
    const endAt = barEnd !== undefined && config.breakingOnset === undefined && shape.beach
      ? (x: number, z: number) => canyonEnd(Math.min(inside, Math.max(-inside, x)), z, KENNEDY_END, barEnd, shape) : undefined;
    const kennedy = run ? poolRunBreaking(run, onset) : {
      onset, ...(diagonalJoin > 0 ? { diagonalJoin } : {}), ...(onsetAt ? { onsetAt } : {}), ...(joinAt ? { joinAt } : {}), ...(endAt ? { endAt } : {}),
    };
    const fields = config.seaKernels === 'off' ? undefined : SeaFields.for(grid.nx * (grid.zEdges.length - 1));
    this.solver = solverStage(config.spot, config.stage) === 2
      ? new BoussinesqSolver(grid, depthAt, { waterLevel: config.tide, breaking: kennedy, ...(terrace || run ? { sharpCrests: true } : {}), ...(fields ? { fields } : {}) })
      : new ShallowWaterSolver(grid, depthAt, { waterLevel: config.tide, ...(fields ? { fields } : {}) });
    if (run && this.solver instanceof BoussinesqSolver) {
      this.hold = new PoolRunHold(this.solver, run);
      this.hold.reset(this.solver.time);
    }
    // The straight map's one run of the white (canyon-reef): the sea's own rule there, whatever is drawn.
    if (terrace && this.solver instanceof BoussinesqSolver) {
      const line = config.canyonRun === 'clock' ? undefined : (x: number) => canyonRunLineZ(x, shape.day);
      const fray = (z: number, time: number) => canyonRunFray(z, time, config.seed);
      this.hold = new CanyonRun(this.solver, { ...CANYON_TERRACE, line, fray, fringe: CANYON_TERRACE.fray.most }, onDay(CANYON_TERRACE.pace, shape.day), tank.fineFrom);
    }
    // The steep face beside the white (canyon-steep): a wave's starts on the beach part and lasts as far as its white may run.
    if (terrace && config.canyonFace === 'steep' && this.solver instanceof BoussinesqSolver) {
      setSteepTop(config.canyonFaceTop);
      const { reefFrom, reefFade, tip, end } = CANYON_TERRACE;
      const way = end < tip ? -1 : 1;
      this.steep = new SteepFaceTracker(way, { from: reefFrom + 15 * way, reef: reefFrom - reefFade * way, to: end + 10 * way });
      this.steep.halfPace = config.steepPace !== undefined;
      this.steep.facePace = config.steepPace === 'face';
      this.steepSea = solverSteepSea(this.solver, tank.offshore);
    }
    this.sea = surfZoneSea(config);
    if (this.solver instanceof BoussinesqSolver) this.solver.onsetScale = windOnsetScale(config.windSpeed ?? 0, this.breakerDepth());
    const spinUp = (config.spinUpPeriods ?? 2) * config.peakPeriod;
    const pool = run && poolRunPlan(run, this.sea, spinUp, config.lead);
    const whole = pool ?? (wholeSeaOn(config) ? surfZoneWholeSea(config, this.sea) : undefined);
    if (pool) this.plan = pool.plan;
    else if (config.seaSets === 'on' && config.spot === 'canyon' && !config.testWave && config.lead === undefined) {
      this.plan = planFirstSet(this.solver, this.sea, waitingPlace(config, this.breakPoint()), tank.zoneInner, config.peakPeriod, spinUp, whole && ((from, to) => whole.whole.arriving(from, to)));
    } else this.plan = planSetRun(this.sea, 0, tank.zoneInner, 0, config.lead ?? 25, spinUp);
    this.seaTimeOffset = config.startSeaTime !== undefined ? config.startSeaTime - spinUp : this.plan.warmStartSeaTime;
    if (whole) whole.whole.fill(this.solver, this.sea, this.seaTimeOffset, whole.depthAt, run ? POOL_RUN.settle : undefined);
    else warmStart(this.solver, this.sea, { referenceZ: tank.zoneInner, seaTime: this.seaTimeOffset });
    this.boundary = new SeaStateBoundary(
      this.solver, this.sea, this.solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore), this.seaTimeOffset, whole?.whole,
    );
    this.solver.addRelaxationZone(this.boundary);
    if (!run && (config.sideFeed ?? SIDE_FEED_SPOTS.includes(config.spot))) {
      this.sideFeed = new SideFeed(this.solver, this.sea, { referenceZ: tank.zoneInner, timeOffset: this.seaTimeOffset });
      this.solver.addRelaxationZone(this.sideFeed);
    }
    this.spinUpSeconds = spinUp;
    // Nothing below reads the water, so all of it can be built before the spin-up.
    this.breaking = new BreakingModel(this.solver, kennedy);
    this.breaking.onsetScale = windOnsetScale(config.windSpeed ?? 0, this.breakerDepth());
    // The Wave Pool's A-frame peels both ways alike, so a
    // fit across both arms reads as a close-out: its peel is the right arm's, where riders wait. The Canyon's is its
    // arm's, from the peak to the beach face: upcoast of the peak, and past the arm's end (canyon-layout's flanks), the
    // square crests close out on the beach. Its layout's arm (`SurfZoneConfig.canyonBed`).
    const xCenters = this.solver.xCenters;
    const canyon = canyonShapeOf(config);
    this.canyonShape = canyon;
    const ridden = run ? (x: number) => x >= 0 && x <= POOL_RUN.reach
      : config.spot === 'pool' ? { training: poolRiddenAt, aframe: poolBarrelRiddenAt, straight: poolRefOn(config) ? ((line) => (x: number) => poolStraightRiddenAt(x, line))(poolRefLine(config.poolReef)) : (x: number) => poolStraightRiddenAt(x) }[poolFloorOf(config)]
      : (x: number) => canyonArmAt(x, canyon);
    this.peel = new PeelTracker(xCenters, config.peakPeriod, undefined, (column) => ridden(xCenters[column]));
    // The Canyon's lagoon and its beach face behind the arm are not its wave (`CANYON.peelReach`; every break on the old layout).
    if (run) this.peelOnsetAt = (column, z) => z <= poolRunLineZ(xCenters[column], run) + POOL_RUN.startBehind;
    if (config.spot === 'canyon' && Number.isFinite(canyon.peelReach)) this.peelOnsetAt = (column, z) => canyonPeelAt(xCenters[column], z, canyon);
    if (config.spot === 'canyon' && canyon.beach) {
      const span = canyonReefSpan(canyon);
      // The straight map's one wave runs over its reef: the reef has no break of its own.
      this.reefAt = terrace ? () => false : (x) => x >= span.from && x <= span.to;
      this.beachPeel = canyonBars(canyon).map((bar, k) => {
        // An arm's columns: from the tip's (a metre either side) out to the end of its taper (version B's upcoast bar's +x
        // arm on into its bowl, canyon-b; version C's bank's −x arm on through the flipped bowl to its −x end, canyon-c).
        const arm = (side: 1 | -1) => (column: number) => {
          const u = side * (xCenters[column] - bar.x);
          return u >= -1 && u <= (side > 0 ? bar.plusReach + bar.plusTaper : terrace ? bar.reach : bar.bank ? bar.x - span.from : bar.reach + canyon.barTaper);
        };
        return {
          x: bar.x, left: new PeelTracker(xCenters, config.peakPeriod, undefined, arm(1)), right: new PeelTracker(xCenters, config.peakPeriod, undefined, arm(-1)),
          // The straight map's one run is read as version C's one bank: one arm, its breaker at the start.
          onBar: (x: number, z: number) => canyonBarAt(x, z, canyon) === k, bowl: bar.bowl, bank: bar.bank || terrace,
        };
      });
    }
    this.outerBreak = new Float64Array(this.solver.nx).fill(Infinity);
    // The beach peaks' columns count their onsets in sequence too with the beach look (canyon-beach-look), each on its bar:
    // the spilling front's waves join by onsets, as the reef's.
    const reefSeq = config.spot === 'canyon' && canyon.beach && canyon.reefBoreHold > 0 && config.canyonReefSeq !== false;
    const beachSeq = config.spot === 'canyon' && canyon.beach && canyon.reefBoreHold > 0 && config.canyonBeachLook !== false && spillingFrontOn(config);
    if (reefSeq || beachSeq) {
      const span = canyonReefSpan(canyon);
      const bars = canyonBars(canyon);
      const { nx } = this.solver;
      const zone = (x: number) => {
        if (!terrace && x >= span.from && x <= span.to) return reefSeq ? 1 : 0;
        // Version C's bank (canyon-c): from the bowl to the end of its fade past the tip.
        // The straight map's run, and past its start where its white may fray out (`CANYON_TERRACE.fray`).
        const k = bars.findIndex((bar) => (terrace ? canyonArmAt(x, canyon) || canyonArmAt(x - CANYON_TERRACE.fray.most, canyon) : bar.bank ? x >= bar.x - bar.reach - bar.minusTaper && x <= bar.x + bar.plusReach + bar.plusTaper
          : Math.abs(x - bar.x) <= bar.reach + canyon.barTaper));
        return beachSeq && k >= 0 ? 2 + k : 0;
      };
      this.reefOnsets = {
        hold: canyon.reefBoreHold, crestGap: canyon.reefCrestGap, columns: Uint8Array.from(xCenters, zone),
        seenZ: new Float64Array(nx).fill(Infinity), seenAt: new Float64Array(nx).fill(-Infinity), lastOnReef: new Float64Array(nx).fill(-Infinity),
      };
    }
    this.lip = new PlungingLip(this.solver);
    // `?launchWater=old`: a launch marks the whole water for the device, as before barrel-gpu (the same water).
    if (config.launchWater === 'old') this.lip.launchMarks = 'all';
    this.foam = new FoamField(this.solver, config.foamDecay ?? (spillingCurlOn(config) ? SPILLING_CURL_FOAM_DECAY : FOAM_DECAY[config.spot]));
    this.aeration = new AerationField(this.solver, { period: config.peakPeriod });
    this.lip.onLand = (x, z, volume, vx, vy, vz, flight) => {
      // Its impact's energy drives air down in proportion to how far it fell (G9).
      const drop = flight ? Math.max(0.1, flight.launch.y - flight.y) : 1;
      // A swept barrel's pour lands under the solver's hump, where the drawn lip comes down: its spray rises from there (PR 5).
      this.lipImpacts.push({
        x, z, volume, vx, vy, vz, whole: flight?.volume ?? volume, kind: flight?.kind ?? 0,
        // C2 step 5g: the veil's ruler is the wave the parcel fell from, with its fall as the fallback the plunge hold uses.
        height: flight && flight.waveHeight > 0 ? flight.waveHeight : drop,
        ...(flight?.swept ? { y: flight.y } : {}),
      });
      this.landWater(x, z, volume, vx, vy, vz, drop);
      // Where it lands the water is an impact, not a dispersive wave: its wave's young roller is shallow water for a
      // while (a splash-up's short fall's zone lies inside its jet's), never back past where it left the crest.
      if (this.solver instanceof BoussinesqSolver) {
        const speed = Math.hypot(vx, vz);
        const flown = flight && speed > 0 ? ((x - flight.launch.x) * vx + (z - flight.launch.z) * vz) / speed : Infinity;
        this.solver.holdPlunge(x, z, vx, vz, flight && flight.waveHeight > 0 ? flight.waveHeight : drop, flown);
      }
    };
    // A collapsing tube's air that does not blow out breaks into bubbles (G9).
    this.lip.onAir = (x, z, volume, penetration) => this.aeration.addAir(x, z, volume, penetration);
    this.lastThrow = new Float64Array(this.solver.nx).fill(-Infinity);
    this.lastOnset = new Float64Array(this.solver.nx).fill(-Infinity);
    this.frontFrom = tank.fineFrom;
    if (sweptBarrelOn(config)) {
      // The spot's barrel record (`BARREL_SPOTS`); `barrel` is the constructor's profile library, for the crash.
      const record = barrelSpotOf(config)!;
      // The step 3 ruling at the pool (`TubeFace`): the thrown clock's cap, the lagged join, the crash's anchor. Its lagged
      // join keys on where the drawn case goes vertical: the lowest run scaled by Froude to the foot crest (`froude`).
      const face = barrel?.options.geometry === 'bounded-C' ? undefined : tubeFaceWith(tubeFaceOf(record.faceAnchor !== undefined, config), config);
      const tables = face?.lag ? { ...record.onset, throwDepth: { ...record.onset.throwDepth, froude: true as const } } : record.onset;
      this.onsetTiming = onsetTiming(record.footDepth + config.tide, config.peakPeriod, config.barrelLag !== 'none', tables);
      this.tubeFace = face;
      if (face) this.onsetTiming.thrownRate = face.clockRate;
      if (face?.lag && !face.distance) this.onsetTiming.formationRamp = record.faceAnchor!.ramp;
      // Step 7's formation by distance (`TubeFace.distance`): the join and the pre-throw clock by the throw contour.
      if (face?.distance) {
        // τ_e: each point's case's earliest frame at its size (the library's), as its drawn slice reads it.
        const library = barrel;
        const earliest = library && library.options.geometry !== 'bounded-C' && BARREL_SLOPE[config.spot] !== undefined
          ? (footHeight: number, footDepth: number) => library.profileTimes({ slope: BARREL_SLOPE[config.spot]!, footHeight, footDepth }).startSeconds
          : undefined;
        // The step 7 follow-up's guard (`TubeFace.guard`): the retire guard by each point's case's open time.
        const openTime = face.guard && library && library.options.geometry !== 'bounded-C' && BARREL_SLOPE[config.spot] !== undefined
          ? (footHeight: number, footDepth: number) => library.profileTimes({ slope: BARREL_SLOPE[config.spot]!, footHeight, footDepth }).touchdownSeconds
          : undefined;
        this.onsetTiming.distance = {
          to: this.throwDistance, contour: face.contour, ...(earliest ? { earliest } : {}), ...(openTime ? { openTime } : {}),
          // Ruling 3 (`TubeFace.retire`): a contour-thrown point is never retired for being unbroken.
          ...(face.retire ? { keepThrown: true } : {}),
          // Ruling 4's rank 1 (`TubeFace.formClock`): the C1 formation clock.
          ...(face.formClock ? { c1: true } : {}),
        };
      }
      const lead = face?.lag && !face.distance ? record.faceAnchor!.lead : undefined;
      const slope = BARREL_SLOPE[config.spot];
      const crash = sweptCrashOn(config);
      const carrier = barrel?.options.geometry === 'bounded-C' && slope !== undefined && crash ? new CarrierSupport(barrel, slope) : undefined;
      const frontOptions = config.barrelFront ?? record.front;
      const options = face?.distance
        ? { ...frontOptions, distance: this.throwDistance, ...(face.guard ? { paceBreak: true } : {}), ...(face.merge ? { merge: true } : {}), ...(face.formClock ? { subCrest: true } : {}), ...(face.crestLine ? { crestLine: face.crestLine } : {}) }
        : lead ? { ...frontOptions, lead } : frontOptions;
      this.front = new BreakingFront(config.fineSpacing ?? 1, this.onsetTiming, options, carrier);
      this.frontFrom = barrelFrontFrom(config, tank);
      if (barrel && slope !== undefined && crash) {
        // The thrown lip (the pool's Thrown lip choice, `?thrownLip=on`): live from the drawn root, where `thrownLipOn`.
        const thrown = face?.thrown ? new ThrownLip(barrel, slope, face.seam, face.thrownSheet) : undefined;
        this.crash = new SweptCrash(barrel, slope, face, thrown);
        this.whitewater = this.field();
        if (config.afterTube === 'roller' && config.spot === 'pool') {
          // Ruling 11 (after-tube, 2026-11-11): the lens after a plunge is born on its slice's clock, part-grown (a plunge
          // hands its energy to the roller at once), grows over 3 breaker depths (one splash cycle's travel), and does not
          // shed inside its first splash cycle, 2√(2 H_b / g) with H_b = 0.85 h_b. The Canyon's own are untouched.
          const splashCycle = 2 * Math.sqrt((2 * AFTER_TUBE.breakerHeight * this.breakerDepth()) / GRAVITY);
          this.afterRoller = new SpillingRoller(this.solver, {
            mask: 'solver', birthBy: 'seed', birthScale: AFTER_TUBE.birthScale, growthDepths: AFTER_TUBE.growthDepths, shedAfter: splashCycle, froudeBy: AFTER_TUBE.froudeBy,
          });
          this.afterSeeds = new TouchdownSeeds(this.solver.nx, (p) => barrel.profileTimes({ slope, footHeight: p.footHeight, footDepth: p.footDepth }).touchdownSeconds);
        }
      }
      // A spot whose waves plunge a tube only from a regime (the Canyon): the rest are its own look's, and the tube's
      // columns hold its white until the tube's own touchdown (`markTubeColumns`).
      this.tubeFootMax = tubeFootMax(config.spot, config.peakPeriod);
      if (barrel && slope !== undefined && Number.isFinite(this.tubeFootMax)) {
        this.tubeLibrary = barrel;
        this.tubeSpanned = BARREL_SPOTS[config.spot]?.tubeSpan !== undefined;
        this.tubeTouchdown = new Float64Array(this.solver.nx).fill(Number.NaN);
        this.tubeZ = new Float64Array(this.solver.nx).fill(Number.NaN);
      }
    }
    if (spillingFrontOn(config) && !this.crash) {
      // The Canyon's beach peaks: a group of the front's waves per arm, each peeling away from its tip (canyon-beach-look).
      // Version C's bank (canyon-c): one group peeling −x from the end of its fade past the tip to the flipped bowl, whose
      // own front (the front's own waves, `SPILLING_FRONT`) takes over where it ramps in.
      // The straight map (canyon-reef): one group, the whole run of its white, held to the hold's pace as the held arms below,
      // and past its start as far as the white may fray out there.
      const runGroups = terrace && config.canyonBeachLook !== false
        ? canyonBars(canyon).map((bar) => ({ direction: -1 as const, ...CANYON_BEACH_LOOK, span: { from: bar.x - bar.reach, to: bar.x + CANYON_TERRACE.fray.most } }))
        : undefined;
      const bankGroups = config.spot === 'canyon' && canyonBankOn(canyon) && config.canyonBeachLook !== false
        ? canyonBars(canyon).map((bar) => ({ direction: -1 as const, ...CANYON_BANK_LOOK, span: { from: canyonBankJoin(canyon).x, to: bar.x + bar.plusTaper } }))
        : undefined;
      const beachGroups = runGroups ?? bankGroups ?? (config.spot === 'canyon' && canyon.beach && config.canyonBeachLook !== false
        ? canyonBars(canyon).flatMap((bar) => ([-1, 1] as const).map((direction) => ({
          direction, ...CANYON_BEACH_LOOK,
          // Each arm's span: from its tip to the end of its bar's taper.
          span: direction < 0 ? { from: bar.x - bar.reach - canyon.barTaper, to: bar.x }
            // Version B's upcoast +x arm hands on to the bowl's own front where it ramps in (canyon-b).
            // (An arm's own reach and taper: version B's middle peak's joined +x arm is the longer, canyon-middle.)
            : { from: bar.x, to: bar.bowl ? canyon.upPeakX + canyon.bowlFrom : bar.x + bar.plusReach + bar.plusTaper },
        })))
        : []);
      if (beachGroups.length) this.beachLook = canyonBars(canyon).map((bar) => bar.x);
      // The steep pocket (`canyonPocket`): version B's two outer arms, whose foam it holds to a speed a surfer can follow.
      const pocketArms = config.spot === 'canyon' && config.canyonBed === 'b' && config.canyonPocket !== undefined && !terrace && !bankGroups && beachGroups.length >= 4;
      if (pocketArms && config.canyonPocket === 'on') {
        const bars = canyonBars(canyon);
        const width = this.solver.nx * this.solver.dx;
        // An arm that runs on past the window's side (the straight line, `canyonLine`) ends, for the pocket, where a rider's
        // water does: a column inside the open edge's levelled band (`riderBounds`' side margin). Today's arms end there or
        // a metre short of it, so they are as they were.
        const inside = OPEN_EDGE_RAMP + this.solver.dx;
        const ends = { 1: Math.max(beachGroups[0].span.from, this.windowXMin + inside), 4: Math.min(beachGroups[3].span.to, this.windowXMin + width - inside) };
        this.pocket = new CanyonPocket({ 1: bars[0].x, 4: bars[1].x }, ends, [this.windowXMin, this.windowXMin + width]);
        // Its two arms along shore, for the drawn foam's eased lower edge (`writeRoller`).
        if (config.pocketBand !== 'old') this.pocketArms = [[beachGroups[0].span.from, beachGroups[0].span.to, -1], [beachGroups[3].span.from, beachGroups[3].span.to, 1]];
      }
      // The held break (`canyonHold`): the two outer arms' waves wait for their own white, at one pace; the pocket's foam
      // then runs at that pace too, in place of its own limit.
      const holdPace = terrace ? onDay(CANYON_TERRACE.pace, canyon.day) : config.spot === 'canyon' && config.canyonBed === 'b' && !bankGroups && beachGroups.length >= 4 ? config.canyonHold : undefined;
      if (!terrace && holdPace !== undefined && this.solver instanceof BoussinesqSolver) {
        const [up, down] = canyonBars(canyon);
        this.hold = new CanyonHold(this.solver, [{ tip: up.x, to: up.x - up.reach - up.minusTaper }, { tip: down.x, to: down.x + down.plusReach + down.plusTaper }], holdPace, tank.fineFrom, config.canyonHoldLimit);
      }
      // Under the hold the two outer arms' foam follows the sea's white, which the hold already paces: a report on a joined
      // column's own crest starts no new piece (`sameBreak`), and the drawn front may run `HELD_FRONT_SLACK` over the pace,
      // so it rolls on between the hold's ticks and makes up what it loses (held to the pace itself it never did). The
      // hold tells the front where its white has come to (`CanyonHold.onWhite`, below): on the bar or past its end.
      const held = holdPace !== undefined && this.hold !== undefined;
      const groups = run ? [
        { direction: -1 as const, ...CANYON_BEACH_LOOK, span: { from: -POOL_RUN.halfWidth, to: 0 }, sameBreak: true },
        { direction: 1 as const, ...CANYON_BEACH_LOOK, span: { from: 0, to: POOL_RUN.halfWidth }, sameBreak: true },
      ] : held ? beachGroups.map((arm, i) => (terrace || CanyonPocket.onArm(i + 1) ? { ...arm, sameBreak: true, maxPeelSpeed: HELD_FRONT_SLACK * holdPace } : arm))
        : pocketArms ? beachGroups.map((arm, i) => (CanyonPocket.onArm(i + 1) ? { ...arm, maxPeelSpeed: CanyonPocket.peelSpeed } : arm)) : beachGroups;
      this.spilling = new SpillingFront(this.solver, {
        ...(run ? { drawnEdges: true } : SPILLING_FRONT[config.spot]),
        // Versions B and A's reef bowl and reef peel +x (canyon-b and before).
        ...(config.spot === 'canyon' && !canyonBankOn(canyon) ? { direction: 1 as const } : {}),
        ...(config.drawnEdges === false ? { drawnEdges: false } : {}), ...(groups.length ? { groups } : {}),
      });
      this.whitewater = this.field();
      // The held arms' foam takes its columns from the hold's own white (the start peak's −x arm is group 1, the far
      // peak's +x arm group 4): each joins the wave of that arm whose crest it lies on. Only white stepping onto the arm
      // beside the tip, further out than `HELD_START_Z`, may start a wave (a crest whose tip broke too weakly for the
      // simulation's own onset had no foam at all until a stronger column far along the arm started it).
      if (this.hold instanceof PoolRunHold) {
        const front = this.spilling;
        this.hold.onWhite = (arm, column, z, first) => front.observeOnset(column, this.solver.time, z, arm + 1, !first);
      } else if (held && this.hold) {
        const front = this.spilling;
        this.hold.onWhite = (arm, column, z, first) => front.observeOnset(column, this.solver.time, z, arm === 0 ? 1 : 4, !(first && z < HELD_START_Z));
      }
      if (config.roller !== false) {
        const mask = config.rollerMask ?? 'front';
        this.roller = new SpillingRoller(this.solver, { mask, ...(config.foamLayer === 'steady' ? { steady: true, ...(config.rollerToe === 'stage' ? { toe: 'stage' } : {}) } : {}) });
        if (mask === 'front') this.felt = this.field();
      }
      if (config.spillingCurl !== false) {
        const breakerDepth = this.breakerDepth();
        const canyon = this.canyonShape;
        // Version B's bowl (canyon-b): its waves break on its face, so its columns' curls are sized there even when the sea
        // would break them deeper (Big's, on the bar seaward of the platform).
        const bowlDepth = Math.min(breakerDepth, canyon.bowlPlatform - BOWL_FACE_BELOW_PLATFORM + config.tide);
        this.curl = new SpillingCurl(this.solver, {
          breakerDepth, breakerHeight: BREAKER_INDEX * breakerDepth,
          // The overturn fits' H0/h0, as the plunging lip's: the incoming sea's height over the tank's offshore depth.
          nonlinearity: run ? run.height / run.floor : edgeHeight(config, tank.edgeDepth) / (tank.edgeDepth + config.tide),
          ...(config.curlLocal === false ? { local: false } : {}),
          ...(terrace || run ? { raggedShoulder: true } : {}),
          ...(config.spot === 'canyon' && canyon.bowl ? { breakerDepthAt: (x: number) => (canyonArmAt(x, canyon) ? bowlDepth : breakerDepth) } : {}),
        });
        this.drawnWhitewater = this.field();
        if (config.foamEngine === 'on' && (run || config.spot === 'canyon')) {
          this.spilling.holdsNext = true;
          const strip = run ? undefined : (x: number, z: number) => this.steep?.stripAt(x, z) ?? onSteepStrip(x, z);
          this.foamEngine = { power: new BreakingPower(this.solver), sections: new FoamSections(this.solver, config.foamStart ?? FOAM_START, strip), ms: 0 };
        }
      }
    }
    // C2 step 3's library zone (`?wave=library`): in the 2 m pool's straight Barrel, with the library's cases.
    if (config.wave === 'library' && waveLibrary && config.spot === 'pool' && poolRefOn(config) && poolFloorOf(config) === 'straight') {
      let main = this.sea.components[0];
      for (const c of this.sea.components) if (c.amplitude > main.amplitude) main = c;
      this.waveZone = new WaveZone(this.solver, waveLibrary, {
        direction: main.direction, platformDepth: POOL_REF.platformDepth + config.tide, baseZ: poolStraightPlatformZ() + 2,
        fromX: WAVE_ZONE_ROW.from, toX: WAVE_ZONE_ROW.to, period: config.peakPeriod,
        // The reef's lanes: their throw point on its face (seaward of its top's back edge) and along its length.
        keep: (_tx, _tz, px, pz) => {
          const line = poolRefLine(config.poolReef);
          const { s, n } = poolStraightFrame(px, pz, line.startX);
          return s >= 0 && s <= line.crestProfile[line.crestProfile.length - 1][0] && n >= -POOL_REF.flatWidth;
        },
      }, this.renderGrid(1));
    }
    const takeOff = this.breakPoint();
    this.surf = new SurfMeter([{ xMin: takeOff.x - TAKE_OFF_BAND, xMax: takeOff.x + TAKE_OFF_BAND }], config.peakPeriod);
    if (config.peelingPool && config.spot === 'pool' && poolFloorOf(config) === 'straight') {
      this.seaTimeOffset = 0;
      this.poolWave = PoolWave.forPool(takeOff, config.significantHeight);
      this.solver.time = spinUp;
      this.poolWave.update(this.solver, this.breaking.strength, this.foam, this.lipImpacts, 0, this.aeration);
    }
    if (start === 'spun-up') {
      while (this.spinUpLeft() > 0) this.step(this.spinUpStep());
    }
  }

  /**
   * Spin a `'warm'`-built surf zone up: on its device when it has one (the GPU
   * is several times faster), else on the CPU. A failing device is dropped and
   * the CPU finishes from where it stopped. Fronts, lip water, foam and air
   * advance with every water step, just as they do after the rider joins.
   */
  async spinUp(): Promise<void> {
    // Startup advances only its requested intervals, never a staged future water step.
    await this.discardWaterPrefetch();
    while (this.spinUpLeft() > 0) {
      await this.stepAsync(this.spinUpStep());
    }
  }

  private spinUpLeft(): number {
    return this.spinUpSeconds - 1e-9 - this.solver.time;
  }

  /**
   * The next spin-up step: one substep at the CFL limit, re-checked every time. A trough draining a
   * shallow reef can shrink the stable step fivefold within a quarter second, and a stale bound diverges.
   */
  private spinUpStep(): number {
    return Math.min(this.solver.maxStableStep(), this.spinUpSeconds - this.solver.time);
  }

  /** The arrays that carry the sea's history (the handover's state probe found them; spec N1), by name. */
  private stateArrays(): Record<string, Float64Array> {
    const { solver } = this;
    const arrays: Record<string, Float64Array> = {
      h: solver.h, qx: solver.qx, qz: solver.qz,
      'foam.dense': this.foam.dense, 'foam.residual': this.foam.residual,
      // G9: the air breaking drove into the water, which draws the churn.
      'aeration.air': this.aeration.air, 'aeration.depth': this.aeration.depth,
      outerBreak: this.outerBreak, lastThrow: this.lastThrow, lastOnset: this.lastOnset,
      ...(this.reefOnsets
        ? { 'reefOnsets.seenZ': this.reefOnsets.seenZ, 'reefOnsets.seenAt': this.reefOnsets.seenAt, 'reefOnsets.lastOnReef': this.reefOnsets.lastOnReef }
        : {}),
    };
    if (solver instanceof BoussinesqSolver) {
      arrays.breakingStrength = solver.breakingStrength;
      arrays.breakingAge = solver.breakingAge;
      arrays.plungeHold = solver.plungeHold;
      const { predictor } = solver;
      if (predictor) {
        arrays['predictor.x'] = predictor.x;
        arrays['predictor.z'] = predictor.z;
      }
    }
    return arrays;
  }

  /**
   * This sea's state for a player joining the room late (spec N1: the sea
   * handover): the water, its breaking and foam, the lip in the air, and the
   * clock, copied. A sea built from the same room config and given it with
   * `importState` steps on exactly as this one does.
   */
  exportState(): SurfZoneState {
    const arrays = Object.fromEntries(Object.entries(this.stateArrays()).map(([name, array]) => [name, array.slice()]));
    return {
      nx: this.solver.nx, nz: this.solver.nz, solverTime: this.solver.time, seaTimeOffset: this.seaTimeOffset, arrays,
      counters: {
        lipLaunches: this.lipLaunches, lipVolume: this.lipVolume, lipJets: this.lipJets, lipRollers: this.lipRollers, onsetsArmed: this.onsetsArmed,
        ...(poolRunOn(this.config) && this.solver instanceof BoussinesqSolver ? { viscosityPeak: this.solver.viscosityPeak } : {}),
      },
      lip: this.lip.exportState(),
      ...(this.front ? { front: this.front.exportState() } : {}),
      ...(this.spilling ? { spilling: { front: this.spilling.exportState(), ...(this.roller ? { roller: this.roller.exportState() } : {}) } } : {}),
      ...(this.waveZone ? { library: this.waveZone.exportState() } : {}),
    };
  }

  /** Takes over another player's sea (`exportState`): this sea must be built from the same room config. */
  importState(state: SurfZoneState): void {
    const { solver } = this;
    if (state.nx !== solver.nx || state.nz !== solver.nz) throw new Error(`A sea state from another tank (${state.nx}×${state.nz}, not ${solver.nx}×${solver.nz})`);
    solver.markAllWater();
    const arrays = this.stateArrays();
    for (const [name, values] of Object.entries(state.arrays)) {
      const target = arrays[name];
      if (!target || target.length !== values.length) throw new Error(`A sea state from another tank: ${name} does not fit`);
      target.set(values);
    }
    // The turbulence is not handed over (it never feeds back into the water): the breaking stirs it afresh.
    this.aeration.turbulence.fill(0);
    solver.time = state.solverTime;
    // The outer break line came over as the donor last measured it, so the copy watches for new breakers when the
    // donor does (a wave starting to break then throws on both). A spun-up donor that has not stepped yet does not:
    // its line is unmeasured. States from before the flag was handed over had always stepped.
    this.onsetsArmed = state.counters.onsetsArmed ?? state.solverTime > 0;
    // The surf is measured afresh from here (the wave-sizes spec): its waves belong to the sea that was replaced.
    this.surf.clear();
    this.seaTimeOffset = state.seaTimeOffset;
    this.boundary.timeOffset = state.seaTimeOffset;
    if (this.sideFeed) this.sideFeed.timeOffset = state.seaTimeOffset;
    this.lipLaunches = state.counters.lipLaunches;
    this.lipVolume = state.counters.lipVolume;
    this.lipJets = state.counters.lipJets;
    this.lipRollers = state.counters.lipRollers;
    this.lip.importState(state.lip);
    // A donor without a front (an older build) hands over none: this one starts afresh.
    this.front?.importState(state.front ?? { nextId: 0, nextFront: 0, points: [], held: [], tracks: [] });
    // A spilling spot's front and roller lenses (S3, §5) come over exactly; a donor without them (an older build, a
    // stored lesson sea) leaves a fresh front and no lenses, which come back with the next onsets.
    if (state.spilling) this.spilling?.importState(state.spilling.front);
    else this.spilling?.reset();
    if (state.spilling?.roller) this.roller?.importState(state.spilling.roller);
    else this.roller?.reset();
    this.afterRoller?.reset();
    this.foamEngine?.sections.reset();
    // The spilling lip keeps nothing of its own: it is rebuilt from the front and lenses taken over, as the donor's was.
    if (this.curl) {
      this.markTubeColumns();
      this.curl.update(solver.time, 0, this.spilling!, this.roller, this.breaking.strength, this.tubeColumns());
    }
    if (solver instanceof BoussinesqSolver) {
      solver.invalidateDeviceLayout();
      if (state.counters.viscosityPeak !== undefined) solver.viscosityPeak = state.counters.viscosityPeak;
    }
    // The library's slices come over exactly; a donor without them leaves this zone as it stands (fresh lanes).
    this.pocket?.reset();
    this.pocketBand?.reset();
    this.steep?.reset();
    this.hold?.reset(this.solver.time);
    if (state.library) this.waveZone?.importState(state.library);
    if (this.poolWave) {
      this.lipImpacts.length = 0;
      this.poolWave.update(solver, this.breaking.strength, this.foam, this.lipImpacts, 0, this.aeration);
    }
  }

  get seaTime(): number {
    return this.solver.time + this.seaTimeOffset;
  }

  /** Seconds until the planned set peaks at the offshore zone line (negative once it has passed). */
  get timeToSet(): number {
    return this.plan.setPeakSeaTime - this.seaTime;
  }

  get windowXMin(): number {
    return this.solver.xCenters[0] - 0.5 * this.solver.dx;
  }

  /** Steps the water on a device instead of the CPU solver, when set (`stepAsync`). */
  device?: SolverDevice;
  /** Enabled only by WorkerCore's ordinary solo initialization capability. No CPU phase is prefetched. */
  private waterPrefetchEnabled = false;
  /** The length of the steps whose picture is still to be worked out (`finishStep`): the last one's, or, drawn once for a picture, all of them. */
  private left?: number;
  /** How far the foam and its sections stand ahead of the water, s: worked out for the picture's next steps too (`finishStep`'s `more`). */
  private foamAhead = 0;
  /** How much newer the water is than the one the foam's sections last read, s. */
  private sectionsSince = 0;
  private waterGeneration = 0;
  private futureWaterFailure?: { device: SolverDevice; error: unknown };
  private futureWater?: {
    device: SolverDevice; dt: number; time: number; version: number; plunge: number; generation: number;
    ready: Promise<{ ok: true; result: PreparedWaterStep | undefined } | { ok: false; error: unknown }>;
  };

  enableSoloWaterPrefetch(): void { this.waterPrefetchEnabled = true; }
  get hasWaterPrefetch(): boolean { return this.futureWater !== undefined; }

  /** Start one future water-only step after the current runner's complete CPU feedback, before its fill/reply. */
  prefetchWater(dt: number): void {
    const { device, solver } = this;
    if (!this.waterPrefetchEnabled || this.futureWater || !device?.prepareStep || !(solver instanceof BoussinesqSolver)) return;
    const generation = this.waterGeneration;
    const ready = device.prepareStep(dt).then((result) => {
      if (generation !== this.waterGeneration) result?.discard();
      return { ok: true as const, result };
    }, (error: unknown) => ({ ok: false as const, error }));
    this.futureWater = { device, dt, time: solver.time, version: solver.deviceLayout().version,
      plunge: solver.plungeVersion, generation, ready };
  }

  /** Before a restore, remote push or incompatible request; discard never advances the CPU or falls back speculatively. */
  async discardWaterPrefetch(): Promise<void> {
    this.waterGeneration += 1;
    const future = this.futureWater;
    this.futureWater = undefined;
    if (!future) return;
    const settled = await future.ready;
    if (settled.ok) settled.result?.discard();
    else this.futureWaterFailure = { device: future.device, error: settled.error };
  }

  private async consumeWaterPrefetch(dt: number, device: SolverDevice): Promise<boolean> {
    const future = this.futureWater!;
    this.futureWater = undefined;
    const settled = await future.ready;
    const solver = this.solver;
    const matches = future.device === device && future.device === this.device && future.dt === dt
      && future.generation === this.waterGeneration && future.time === solver.time
      && solver instanceof BoussinesqSolver && future.version === solver.deviceLayout().version && future.plunge === solver.plungeVersion;
    if (!matches) {
      if (settled.ok) settled.result?.discard();
      else if (future.device === device) throw settled.error;
      return false;
    }
    if (!settled.ok) throw settled.error;
    return settled.result?.commit() ?? false;
  }

  step(dt: number): void {
    const start = performance.now();
    this.lipImpacts.length = 0;
    if (this.poolWave) {
      this.solver.time += dt;
      this.poolWave.update(this.solver, this.breaking.strength, this.foam, this.lipImpacts, dt, this.aeration);
      this.stepCosts.water = performance.now() - start;
      for (const { x, z, volume, vx, vy, vz, height } of this.lipImpacts) {
        this.landWater(x, z, volume, vx, vy, vz, height ?? this.poolWave.height);
      }
      this.updateWhitewater(dt, start, performance.now());
      return;
    }
    this.solver.step(dt);
    this.afterWater(dt, start);
  }

  /**
   * Whether a step may leave what only the picture needs for after the next water is sent (`stepAsync`'s `leave`, `finishStep`): on a
   * spilling sea whose next water a device takes ahead. Elsewhere the curl, the thrown lip or the library's zone read and feed one another.
   */
  get leavesPicture(): boolean {
    return this.waterPrefetchEnabled && this.device?.prepareStep !== undefined && !this.front && !this.poolWave && !this.waveZone && !this.crash;
  }

  /** Whether the last step left what only the picture needs (`finishStep`): it may wait for the next step's, and is then worked out once for both. */
  get pictureWaits(): boolean { return this.left !== undefined; }

  /**
   * What `stepAsync` left, once the next water is on its way (sea-step-30, 2026-12-26): the curl, the drawn white, the foam and its
   * sections. They read the current as the water's step left it, before the boards pushed it, as they always did.
   *
   * `more`: the picture comes only that many seconds later (`SurfZoneRunner.drawnOnce`). The foam and its sections are moved on for that time
   * as well, on this water, while the card works out the next; the steps until then have only their curl left, which is worked out for each step.
   */
  finishStep(more = 0): void {
    const dt = this.left;
    if (dt === undefined) return;
    this.left = undefined;
    const start = performance.now();
    const foam = dt + more - this.foamAhead;
    const before = this.foamAhead > 0 ? this.stepCosts.foam : 0;
    this.foamAhead = more;
    this.solver.withKeptCurrents(() => {
      this.stepCurl(dt);
      if (foam > 0) this.updateFoam(foam);
      else {
        this.foam.skip();
        this.sectionsSince = dt;
      }
    });
    const end = performance.now();
    this.stepCosts.foam = before + end - start;
    this.lastStepMs += end - start;
  }

  /**
   * `step` with the water on the device when there is one; a failing device is dropped for the CPU solver. With `leave` (and
   * `leavesPicture`) only what the ride and the next water read is done: `finishStep` does the rest, before anything else reads this sea.
   */
  async stepAsync(dt: number, leave = false): Promise<void> {
    const { device } = this;
    if (!device) {
      if (this.futureWater) await this.discardWaterPrefetch();
      this.futureWaterFailure = undefined;
      this.step(dt);
      return;
    }
    const start = performance.now();
    this.lipImpacts.length = 0;
    try {
      const failure = this.futureWaterFailure;
      this.futureWaterFailure = undefined;
      if (failure?.device === device) throw failure.error;
      const consumed = this.futureWater ? await this.consumeWaterPrefetch(dt, device) : false;
      if (!consumed) await device.step(dt);
    } catch (error) {
      console.warn('Surf zone device step failed; stepping on the CPU from here.', error);
      device.dispose();
      this.device = undefined;
      // From here on a step leaves nothing: what an earlier one left is worked out on its own water.
      this.finishStep();
      // The processor's step does its foam whole: of a pair the card failed in, the foam goes one step too far.
      this.foamAhead = 0;
      this.solver.step(dt);
    }
    this.afterWater(dt, start, leave && this.leavesPicture);
  }

  /** A field of the solver's size, beside its water for the kernels where it has them. */
  private field(): Float64Array {
    const { h, fields } = this.solver;
    return fields?.f64(h.length) ?? new Float64Array(h.length);
  }

  /** The spilling lip's columns, after the lenses' step: what the next step's drawn whitewater and the snapshot read. */
  private stepCurl(dt: number): void {
    if (!this.curl) return;
    this.markTubeColumns();
    this.curl.update(this.solver.time, dt, this.spilling!, this.roller, this.breaking.strength, this.tubeColumns());
  }

  /** Everything a step does once the water has moved: breaking, lip, foam; with `leave`, all but what `finishStep` does. */
  private afterWater(dt: number, start: number, leave = false): void {
    let phase = performance.now();
    this.stepCosts.water = phase - start;
    // The held break reads the sea as this step left it and sets which cells may break in the next.
    this.hold?.update(this.solver.time);
    this.breaking.update(dt);
    this.markBreakingOnsets();
    // A spilling spot's whitewater follows its front (`SpillingFront`): it reads the breaking, never writes it. With the
    // spilling lip, the whitewater drawn waits for each curl to land (the lip's look, from its last step's columns).
    this.spilling?.update(this.solver.time, dt, this.breakerCelerity(), this.breaking.strength, this.whitewater!, this.felt, this.drawnWhitewater, this.curl);
    let end = performance.now();
    this.stepCosts.breaking = end - phase;
    phase = end;
    // Its roller lenses (S3) read the water and the front, after the front's step.
    if (this.roller) this.roller.update(this.solver.time, dt, this.spilling!, this.breaking.strength, this.breakerDepth());
    // The steep pocket's lanes for this step, from the sea's own surface and the front (it writes nothing back).
    this.pocket?.update(this.solver, this.spilling!, dt);
    // The steep face's lanes for this step, from the sea's own surface and its white (it writes nothing back).
    this.steep?.update(this.steepSea!, this.solver.time, dt);
    // The Barrel's after-tube lenses: born where its lips have touched down (the front's last step), then the water's.
    if (this.afterRoller && this.front) this.afterRoller.update(this.solver.time, dt, this.afterSeeds!.read(this.front.points), this.breaking.strength, this.breakerDepth());
    if (!leave) this.stepCurl(dt);
    end = performance.now();
    this.stepCosts.roller = end - phase;
    phase = end;
    this.advanceFront(dt);
    end = performance.now();
    this.stepCosts.front = end - phase;
    phase = end;
    // The library's zone reads the sea as it now stands and writes nothing back (C2 step 3: one-way).
    if (this.waveZone) {
      this.waveZone.step();
      end = performance.now();
      this.libraryMs = end - phase;
      phase = end;
    }
    this.lip.step(dt);
    end = performance.now();
    this.stepCosts.lip = end - phase;
    this.updateWhitewater(dt, start, end, leave);
  }

  /** The foam, then the air by the same bores and departures; with `leave` the air alone, and the foam in `finishStep`. */
  private updateWhitewater(dt: number, start: number, phase: number, leave = false): void {
    let end = phase;
    if (leave) {
      // The air first, by the bores alone: the rider reads it. It finds its departures itself, as the foam has none recorded yet: the same bits.
      this.foam.measureBores(this.whitewaterStrength);
      this.left = (this.left ?? 0) + dt;
    } else {
      this.updateFoam(dt);
      end = performance.now();
      this.stepCosts.foam = end - phase;
      phase = end;
    }
    this.aerateBores(dt);
    end = performance.now();
    this.stepCosts.airSources = end - phase;
    phase = end;
    this.aeration.update(dt, leave ? undefined : this.advectionStencil);
    end = performance.now();
    this.stepCosts.aeration = end - phase;
    this.lastStepMs = end - start;
    if (leave) this.solver.keepCurrents();
  }

  /** A falling parcel feeds the surface foam and drives air down by its impact energy. */
  private landWater(x: number, z: number, volume: number, vx: number, vy: number, vz: number, drop: number): void {
    this.foam.addSplash(x, z, volume);
    this.aeration.addPlunge(x, z, 0.5 * WATER_DENSITY * volume * (vx * vx + vy * vy + vz * vz), AERATION.plungeDepth * drop);
  }

  /** The straight map: the short pieces of the drawn white draw back unevenly away from the landing lips (`DRAWN_WANDER`); nothing felt reads it. */
  private wanderWhitewater(): void {
    const { nx, nz, dx, zCenters, time } = this.solver;
    const { share, scratch } = (this.wander ??= { share: new Float64Array(nx), scratch: wanderScratch(nx) });
    const white = this.drawnWhitewater!;
    const { age, crest } = this.curl!;
    const rows = this.spilling!.whiteRows;
    // Between which z some landing lip lies within reach of a row: outside, every column's white may wander in full.
    let from = Infinity;
    let to = -Infinity;
    for (let column = 0; column < nx; column += 1) {
      if (!(age[column] < DRAWN_WANDER.young) || !(crest[column] === crest[column])) continue;
      from = Math.min(from, crest[column] - DRAWN_WANDER.near - 1);
      to = Math.max(to, crest[column] + DRAWN_WANDER.near + 1);
    }
    for (let n = 0, count = rows ? rows.length : nz; n < count; n += 1) {
      const iz = rows ? rows[n] : n;
      const start = iz * nx;
      let any = false;
      for (let i = start; i < start + nx && !any; i += 1) any = white[i] > 0;
      if (!any) continue;
      if (zCenters[iz] < from || zCenters[iz] > to) share.fill(1);
      else wanderShare(age, crest, zCenters[iz], dx, share);
      wanderRow(white, start, dx, zCenters[iz], time, share, scratch);
    }
  }

  private updateFoam(dt: number): void {
    // The foam drawn: with the spilling lip, made only once each curl has landed and drifting shoreward on the surface;
    // its air's bores and the stencil the air rides stay the felt whitewater's and the current's.
    if (this.curl && this.driftX !== this.solver.xCenters[0]) {
      this.driftX = this.solver.xCenters[0];
      this.foam.setDrift(surfaceDrift(this.solver, this.breakerDepth(), (this.drift ??= this.field())));
    }
    // Cleared of the last waves' lace, and made none, on each unbroken shoulder ahead of a front (drawn only, round 3).
    this.curl?.clearShoulder(this.foam, this.drawnWhitewater, this.spilling!, dt, this.solver.time);
    if (this.curl?.options.raggedShoulder) this.wanderWhitewater();
    this.foam.update(dt, this.whitewaterStrength, this.advectionStencil, this.drawnWhitewater);
    if (this.foamEngine) this.followSections(dt);
  }

  /**
   * The foam engine's step: the power of this step's breaking behind each front (`feltBreaking`: the solver's own, not
   * the whitewater's, which is thinned for the picture while a section is young), then the sections it feeds. Reads only.
   */
  private followSections(dt: number): void {
    const start = performance.now();
    const { solver, foam } = this;
    const { power, sections } = this.foamEngine!;
    power.read(foam.breakingCells, foam.breakingCount, this.feltBreaking);
    if (this.poolRun) {
      // BreakingPower looks up to 6 m seaward for the crest. Keep its measured power,
      // but when that crest is held, attach the foam to the first breaking row of the face.
      for (let j = 0; j < power.count; j++) {
        if (poolRunHeld(solver.xCenters[power.column[j]], power.z[j], this.poolRun)) power.z[j] = power.from[j];
      }
    }
    sections.update(solver.time, dt, power, this.breakerCelerity(), this.curl, this.surfaceCurrent, this.spilling);
    this.sectionsSince = 0;
    this.foamEngine!.ms = performance.now() - start;
  }

  /** The water's shoreward speed at a column and z, m/s; NaN where the sand is dry (the foam engine's spent foam). */
  private readonly surfaceCurrent = (column: number, z: number): number => {
    const { solver } = this;
    const x = solver.xCenters[column];
    const depth = solver.sampleCentered(solver.h, x, z);
    return depth > SPENT_DEPTH ? solver.sampleCentered(solver.qz, x, z) / depth : Number.NaN;
  };

  /** The foam engine's sections for the page (`FoamSections.write`), how many; 0 without it. */
  writeFoamSections(into: Float32Array): number {
    return this.foamEngine ? this.foamEngine.sections.write(into, this.solver.time, this.sectionsSince) : 0;
  }

  /** The most sections a snapshot can carry: every column's crests; 0 without the foam engine. */
  get foamSectionCapacity(): number {
    return this.foamEngine ? this.solver.nx * FOAM_SECTIONS.perColumn : 0;
  }

  /**
   * Each column's tube, at a spot with a tube regime and a spilling curl (the Canyon): the solver time its youngest
   * tube-regime front point there touches down (its clock from now to the library's touchdown) and its crest's z, NaN
   * where none. The spilling curl draws nothing there and holds its white until that touchdown, so the tube and the curl
   * never draw the same metre of crest (the advisor, 2026-10-22). Read from the front as the last step left it.
   */
  private markTubeColumns(): void {
    const { front, tubeLibrary, tubeTouchdown, tubeZ } = this;
    if (!front || !tubeLibrary || !tubeTouchdown || !tubeZ) return;
    tubeTouchdown.fill(Number.NaN);
    tubeZ.fill(Number.NaN);
    const slope = BARREL_SLOPE[this.config.spot]!;
    const time = this.solver.time;
    for (const p of front.points) {
      if (!(p.footHeight <= this.tubeFootMax) || (this.tubeSpanned && p.tubeSpan !== true) || p.column < 0 || p.column >= tubeTouchdown.length) continue;
      const touchdown = time - p.tau + tubeLibrary.profileTimes({ slope, footHeight: p.footHeight, footDepth: p.footDepth }).touchdownSeconds;
      // The youngest wave's: the one touching down last.
      if (!(touchdown <= tubeTouchdown[p.column])) {
        tubeTouchdown[p.column] = touchdown;
        tubeZ[p.column] = p.z;
      }
    }
  }

  /**
   * At a spot with `BarrelSpot.tubeSpan` (the Canyon): marks the front's pieces that have reached their span, which then
   * stay marked (`latchTubeSpans`). H is the drawn height at the throw of a piece's highest foot crest, from the library
   * (the advisor's fourth ruling, 2026-10-22).
   */
  private latchTubeSpans(): void {
    const span = BARREL_SPOTS[this.config.spot]?.tubeSpan;
    if (!this.tubeSpanned || !this.front || span === undefined) return;
    latchTubeSpans(this.front.points, this.tubeFootMax, span, (p) => this.throwHeight(p.footHeight, p.footDepth));
  }

  /** A tube's drawn height at its throw (τ = 0) for a foot crest and depth, m: crest over the lower of its toe and front. */
  private throwHeight(footHeight: number, footDepth: number): number {
    const library = this.tubeLibrary!;
    const query = { slope: BARREL_SLOPE[this.config.spot]!, footHeight, footDepth, seconds: 0, hold: 'contact' as const };
    const point = this.heightPoint;
    library.pointAt(query, LANDMARK.crest, point);
    const crest = point[1];
    library.pointAt(query, LANDMARK.toe, point);
    const toe = point[1];
    library.pointAt(query, LANDMARK.front, point);
    return Math.max(1e-6, crest - Math.min(toe, point[1]));
  }

  private readonly heightPoint = new Float64Array(2);

  /**
   * Step 7's formation by distance (`FrontOptions.distance`, `OnsetTiming.distance`): the signed distance along (dx, dz)
   * from (x, z) to where the still depth is `depth`, m, on the solver's bed (`throwContourDistance`).
   */
  private readonly throwDistance = (x: number, z: number, dx: number, dz: number, depth: number): number => {
    const { solver } = this;
    return throwContourDistance((px, pz) => solver.restLevel - solver.sampleCentered(solver.bed, px, pz), x, z, dx, dz, depth);
  };

  /** The front's records as the page draws them and the contact feels them: the tube regime's and, with a span, the spanned pieces' (`writeFrontRecords`). */
  writeTubeRecords(out: Float32Array): number {
    return this.front ? writeFrontRecords(this.front.points, out, this.tubeFootMax, this.tubeSpanned) : 0;
  }

  /** The columns' tubes for the spilling curl (`markTubeColumns`), when there are any to read. */
  private tubeColumns(): { touchdown: Float64Array; z: Float64Array } | undefined {
    return this.tubeTouchdown && this.tubeZ ? { touchdown: this.tubeTouchdown, z: this.tubeZ } : undefined;
  }

  /** The swept barrel's front (Part B): the crests breaking in the fine zone, linked into lines, and their clocks. */
  private advanceFront(dt: number): void {
    const { front, solver } = this;
    if (!front) return;
    const minHeight = FRONT_MIN_HEIGHT * edgeHeight(this.config, this.tank.edgeDepth);
    let count = columnCrests(solver, this.breaking, solver.rowBelow(this.frontFrom), minHeight, this.crestSamples);
    // The Canyon's tube is the reef's (`?canyonTube=on`): its beach peaks spill, so their crests never join its front; the
    // Wave Pool's straight reef's, on its reef alone (`BarrelSpot.frontAt`).
    const ridden = this.reefAt;
    const at = barrelSpotOf(this.config)?.frontAt;
    if (ridden || at) {
      let kept = 0;
      for (let k = 0; k < count; k += 1) {
        const sample = this.crestSamples[k];
        if (ridden && !ridden(sample.x)) continue;
        if (at && !at(sample.x, sample.z)) continue;
        this.crestSamples[k] = this.crestSamples[kept];
        this.crestSamples[kept] = sample;
        kept += 1;
      }
      count = kept;
    }
    front.update(this.crestSamples, count, solver.time);
    this.frontPauses += advanceClocks(front.points, solver.time, this.onsetTiming!, dt);
    this.latchTubeSpans();
    if (this.crash) {
      // The barrel's jets leave and land on its clock, and the whitewater waits for its touchdown (PR 5).
      const { throws, volume } = this.crash.update(front.points, {
        solver, lip: this.lip, stillLevel: solver.restLevel, period: this.config.peakPeriod, strength: this.breaking.strength,
        whitewater: this.whitewater!,
      });
      this.lipLaunches += throws;
      this.lipJets += throws;
      this.lipVolume += volume;
    }
  }

  /**
   * The breaking the whitewater sees: the foam's bore source (and the spray and bubbles it drives), the bore's air and
   * turbulence, and the roar. At a swept spot with the crash it waits, over each open curl, for the barrel's touchdown
   * (PR 5); at a spilling spot it follows the spilling front; anywhere else it is the solver's own.
   */
  get whitewaterStrength(): Float64Array {
    return this.whitewater ?? this.breaking.strength;
  }

  /**
   * The breaking the rider's water reports (the Canyon roller lens, S3, the advisor's Q1): with the roller drawn and
   * felt behind the visible front, the solver's breaking behind each front and where no wave owns a cell, none ahead,
   * so the hold-down, the curl readers and the duck-dive goal follow the visible front too. Anywhere else, and with the
   * roller off or on the solver's mask, the solver's own.
   */
  get feltBreaking(): Float64Array {
    return this.felt ?? this.breaking.strength;
  }

  /** Still depth where the shoaled swell breaks, h_b = (Hs·D^¼/γ)^⅘, m. */
  breakerDepth(): number {
    return this.poolRun?.lineDepth ?? breakerDepthFor(edgeHeight(this.config, this.tank.edgeDepth), this.sea.depth);
  }

  /** Bore speed at the break, √(g h_b), m/s. */
  breakerCelerity(): number {
    return Math.sqrt(GRAVITY * this.breakerDepth());
  }

  /** Breaker-point Iribarren number from the bed slope at the break line and H_b = γ h_b. */
  iribarren(point = this.breakPoint()): { value: number; type: BreakerType } {
    const bed = (z: number) => tankDepth(this.spot, this.tank.edgeDepth, point.x, z, this.tank);
    const alongZ = Math.abs(bed(point.z - 2) - bed(point.z + 2)) / 4;
    // The Wave Pool's Barrel floor reads its bed's steepest slope, square to its arm's contours, as its lip throws do
    // (`throwLip`): along +z its 71° arm reads a third of it, 1:26 for 1:9.5, and called its plunging take-off spilling.
    const barrel = this.config.spot === 'pool' && this.config.poolWaves === 'barrel';
    const across = barrel ? Math.abs(tankDepth(this.spot, this.tank.edgeDepth, point.x - 2, point.z, this.tank) - tankDepth(this.spot, this.tank.edgeDepth, point.x + 2, point.z, this.tank)) / 4 : 0;
    const slope = barrel ? Math.hypot(alongZ, across) : alongZ;
    const depth = this.breakerDepth();
    const overCrest = submergedCrest((ahead) => bed(point.z + ahead) + this.config.tide, depth, slope);
    const readout = describeSwell({ height: BREAKER_INDEX * depth, period: this.config.peakPeriod, depth, bedSlope: slope, submergedCrest: overCrest });
    return { value: readout.iribarren, type: readout.breakerType };
  }

  /**
   * The peel the readout gives: the spot's (at the Canyon, its reef's), or, at the Canyon with its beach peaks, the peel of
   * the peak nearest along-shore position x when one is given (the rider's, or the view's): the reef's on its footprint,
   * else the nearest beach peak's two arms (`aFrameEstimate`).
   */
  peelEstimate(x?: number): PeelEstimate | undefined {
    const peak = x === undefined ? undefined : this.beachPeakNear(x);
    if (!peak) return this.peel.estimate(this.solver.time, this.breakerCelerity(), this.poolRun ? 0 : undefined);
    // Each arm's fit leaves out the open edge's levelled band, where the bed is no longer the bar's.
    const margin = OPEN_EDGE_RAMP / (this.solver.nx * this.solver.dx);
    const celerity = this.breakerCelerity();
    // Version C's bank (canyon-c) peels one way, −x from its tip into the flipped bowl: its one arm's peel, and the readout
    // says "spilling bank into a plunging reef bowl, right …°".
    if (peak.bank) {
      const bank = peak.right.estimate(this.solver.time, celerity, margin);
      const bowl = this.peakBreakerAt(peak.x)?.bowl;
      return bank && { ...bank, bank: true, ...(bowl ? { bowl: bowl.type } : {}) };
    }
    const estimate = aFrameEstimate(peak.left.estimate(this.solver.time, celerity, margin), peak.right.estimate(this.solver.time, celerity, margin), x! < peak.x ? -1 : 1);
    // Version B's upcoast peak runs into its reef bowl (canyon-b): the readout names the bowl's breaker too.
    const bowl = peak.bowl ? this.peakBreakerAt(peak.x)?.bowl : undefined;
    return estimate && bowl ? { ...estimate, bowl: bowl.type } : estimate;
  }

  /**
   * The Canyon's peaks with its beach peaks, for a readout that follows the view (the Wave Lab): each one's stretch of
   * shore (the reef's footprint, each bar's tip ± its reach and taper), its breaker and its peel now. Undefined elsewhere.
   */
  readoutPeaks(): { from: number; to: number; breaker: { value: number; type: BreakerType }; peel?: PeelEstimate }[] | undefined {
    if (!this.beachPeel) return undefined;
    const c = this.canyonShape;
    const reef = canyonReefSpan(c);
    const middle = 0.5 * (reef.from + reef.to);
    // Version B (canyon-b) has no reef of its own: its bowl is the upcoast peak's, whose stretch runs on into it.
    return [
      ...(c.reef ? [{ from: reef.from, to: reef.to, breaker: this.breakerNear(middle)!, peel: this.peelEstimate(middle) }] : []),
      // Version C's bank's (canyon-c) runs on through the flipped bowl to its −x end.
      ...canyonBars(c).map((bar) => ({
        from: bar.bank ? reef.from : canyonTerraceOn(c) ? bar.x - bar.reach : bar.x - bar.reach - c.barTaper, to: bar.x + bar.plusReach + bar.plusTaper, breaker: this.breakerNear(bar.x)!, peel: this.peelEstimate(bar.x),
      })),
    ];
  }

  /** The beach peak nearest along-shore position x, or none: off the Canyon's beach, or on its reef's footprint. */
  private beachPeakNear(x: number): NonNullable<SurfZoneSimulation['beachPeel']>[number] | undefined {
    // On version B's bowl (canyon-b) the upcoast peak's: the bowl is its +x arm's end, not a reef of its own.
    if (!this.beachPeel || (this.canyonShape.reef && this.reefAt?.(x))) return undefined;
    let best = this.beachPeel[0];
    for (const peak of this.beachPeel) if (Math.abs(x - peak.x) < Math.abs(x - best.x)) best = peak;
    return best;
  }

  /**
   * The breaker the readout gives for the peak nearest along-shore position x, at the Canyon with its beach peaks: the
   * reef's at its own take-off (`canyonReefTakeOff`) on its footprint, else the nearest beach peak's at its tip
   * (`canyonBeachTakeOff`). Undefined elsewhere: the spot's one take-off's (`iribarren`).
   */
  breakerNear(x: number): { value: number; type: BreakerType } | undefined {
    if (!this.beachPeel) return undefined;
    const peak = this.beachPeakNear(x);
    return { ...(this.peakBreakerAt(peak?.x) ?? this.peakBreakers![0]).breaker };
  }

  /**
   * The readout's breakers, built when first asked: the reef's at its take-off (none on versions B and C), each beach
   * peak's at its tip (version C's bank's at the start), and the bowl's at its take-off (`canyonBowlTakeOff`) beside its
   * peak's. The entry for a peak
   * at x (the reef's: none).
   */
  private peakBreakerAt(x: number | undefined): NonNullable<SurfZoneSimulation['peakBreakers']>[number] | undefined {
    if (!this.beachPeel) return undefined;
    this.peakBreakers ??= [
      ...(this.canyonShape.reef ? [{ x: Number.NaN, breaker: this.iribarren(canyonReefTakeOff(this.config)) }] : []),
      ...this.beachPeel.map((peak) => ({
        // Version C's bank's at the start (`takeOffPoint`), a third of the way along it (canyon-c).
        x: peak.x, breaker: this.iribarren(peak.bank ? this.breakPoint() : canyonBeachTakeOff(this.config, peak.x)),
        ...(peak.bowl ? { bowl: this.iribarren(canyonBowlTakeOff(this.config)) } : {}),
      })),
    ];
    return this.peakBreakers.find((p) => p.x === x);
  }

  /** Share of wet surf-zone cells breaking with B > 0.3. */
  breakingFraction(): number {
    const { solver } = this;
    let wet = 0;
    let breaking = 0;
    const { fields } = solver;
    if (fields?.hold(solver.h, this.breaking.strength, (this.breakingCounts ??= fields.i32(2)))) {
      const from = solver.rowBelow(this.tank.fineFrom) * solver.nx;
      fields.kernels.count_breaking(solver.h.length - from, solver.h.byteOffset + from * 8, this.breaking.strength.byteOffset + from * 8, 0.3, this.breakingCounts.byteOffset);
      [wet, breaking] = this.breakingCounts;
      return wet > 0 ? breaking / wet : 0;
    }
    for (let iz = solver.rowBelow(this.tank.fineFrom); iz < solver.nz; iz += 1) {
      for (let ix = 0; ix < solver.nx; ix += 1) {
        const i = iz * solver.nx + ix;
        if (solver.h[i] <= WET) continue;
        wet += 1;
        if (this.breaking.strength[i] > 0.3) breaking += 1;
      }
    }
    return wet > 0 ? breaking / wet : 0;
  }

  /** Each column's most offshore row, from `firstRow` on, that breaks harder than 0.3; -1 where none does. Asked row by row, as the grid lies in memory. */
  private outermostBreaks(firstRow: number): Int32Array {
    const { nx, nz, fields } = this.solver;
    const { strength } = this.breaking;
    const outermost = (this.outermost ??= new Int32Array(nx)).fill(-1);
    const from = firstRow * nx;
    const length = nx * nz - from;
    const cells = fields && (this.outermostCells ??= fields.u32(nx * nz));
    if (fields && cells && fields.hold(strength, cells)) {
      const count = fields.kernels.positive(strength.byteOffset + from * 8, length, cells.byteOffset);
      for (let n = 0; n < count; n += 1) {
        const i = from + cells[n];
        if (strength[i] > 0.3 && outermost[i % nx] < 0) outermost[i % nx] = Math.floor(i / nx);
      }
      return outermost;
    }
    for (let iz = firstRow; iz < nz; iz += 1) {
      for (let column = 0; column < nx; column += 1) if (strength[iz * nx + column] > 0.3 && outermost[column] < 0) outermost[column] = iz;
    }
    return outermost;
  }

  /**
   * A new wave starts breaking in a column when its most offshore breaking cell
   * jumps seaward by more than 5 m. Bores still crossing the inner surf zone
   * therefore do not hide the next onset.
   */
  private markBreakingOnsets(): void {
    const { solver } = this;
    const outermost = this.outermostBreaks(solver.rowBelow(this.tank.fineFrom));
    for (let column = 0; column < solver.nx; column += 1) {
      const row = outermost[column];
      const outer = row < 0 ? Infinity : solver.zCenters[row];
      const previous = this.outerBreak[column];
      this.outerBreak[column] = outer;
      // On the Canyon's reef a bore that dropped out for under the hold is still where it was last seen, and a break on the
      // reef waits only for the last on the reef (`reefBoreHold`): the bores and shore break behind it are other breaks.
      // A break on the reef more than `reefCrestGap` m seaward of where the column last broke is the next crest: inside the
      // wait it is no onset (the readout reads one wave a period), but the spilling front joins it, so its white is drawn.
      let from = previous;
      let seen = Infinity;
      const reef = this.reefOnsets?.columns[column] ? this.reefOnsets : undefined;
      if (reef) {
        seen = reef.seenZ[column];
        if (!(previous < Infinity) && solver.time - reef.seenAt[column] <= reef.hold) from = seen;
        if (outer < Infinity) {
          reef.seenZ[column] = outer;
          reef.seenAt[column] = solver.time;
        }
      }
      // On the reef (`peelReach`), or on its own bar in a beach peak's columns (`canyonBarAt`).
      const zone = reef ? reef.columns[column] : 0;
      const onReef = reef !== undefined && outer < from - 5
        && (zone === 1 ? !this.peelOnsetAt || this.peelOnsetAt(column, outer) : canyonBarAt(solver.xCenters[column], outer, this.canyonShape) === zone - 2);
      if (this.onsetsArmed && onReef && outer < seen - reef.crestGap && !this.newBreaker(column, row, reef.lastOnReef[column])) {
        if (this.newBreaker(column, row, -Infinity)) this.observeFront(column, outer);
      } else if (this.onsetsArmed && outer < from - 5 && this.newBreaker(column, row, onReef ? reef.lastOnReef[column] : this.lastOnset[column])) {
        this.lastOnset[column] = solver.time;
        if (onReef) reef.lastOnReef[column] = solver.time;
        if (!this.peelOnsetAt || this.peelOnsetAt(column, outer)) this.peel.markOnset(column, solver.time, outer);
        if (this.beachPeel) {
          const x = solver.xCenters[column];
          for (const peak of this.beachPeel) {
            if (!peak.onBar(x, outer)) continue;
            if (peak.left.measures(column)) peak.left.markOnset(column, solver.time, outer);
            if (peak.right.measures(column)) peak.right.markOnset(column, solver.time, outer);
          }
        }
        this.observeFront(column, outer);
        this.measureBreak(column, row);
        this.throwLip(column, row);
      }
    }
    this.onsetsArmed = true;
  }

  /**
   * The spilling front hears of a new break in `column` at z: on the Canyon's reef (or anywhere, without its beach) its own
   * waves'; with the beach look, on a beach peak's bar, its arm's group's (the −x arm's left of the tip, the +x arm's right).
   */
  private observeFront(column: number, z: number): void {
    // PoolRunHold alone feeds the two arms. An ordinary onset would start a duplicate in group zero.
    if (this.poolRun) return;
    const front = this.spilling;
    if (!front) return;
    const x = this.solver.xCenters[column];
    if (!this.reefAt || this.reefAt(x)) {
      front.observeOnset(column, this.solver.time, z);
      return;
    }
    if (!this.beachLook) return;
    const bar = canyonBarAt(x, z, this.canyonShape);
    // Version C's bank (canyon-c) has one group, peeling −x.
    if (bar >= 0) front.observeOnset(column, this.solver.time, z, canyonBankOn(this.canyonShape) ? 1 : 1 + 2 * bar + (x >= this.beachLook[bar] ? 1 : 0));
  }

  /** Where each column's outermost breaking cell lies across shore, z (Infinity when the column is not breaking). */
  outerBreakZ(column: number): number {
    return this.outerBreak[column];
  }

  /**
   * Whether a column's break at `row` starts a new wave: at most one per
   * 0.7 Tp after `last` (the column's last onset; on the Canyon's reef, its
   * last on the reef), and only where the still depth is at least 0.4 h_b.
   * Shallower first breaks are swash bores reaching the shore after a lull;
   * counting them read every spot's peel as mixed peaks.
   */
  private newBreaker(column: number, row: number, last = this.lastOnset[column]): boolean {
    const { solver } = this;
    if (solver.time - last < 0.7 * this.config.peakPeriod) return false;
    return solver.restLevel - solver.bed[row * solver.nx + column] >= 0.4 * this.breakerDepth();
  }

  /**
   * Measure a wave starting to break in `column` (the wave-sizes spec): its crest is the highest surface up to
   * four cells seaward of the outermost breaking cell, as for the lip, and its face runs from that crest to the
   * lowest water within half a wavelength ahead (√(g h) Tp / 2 at the crest's still depth).
   */
  private measureBreak(column: number, row: number): void {
    const { solver } = this;
    const { nx } = solver;
    let crest = row * nx + column;
    for (let iz = row - 1; iz >= Math.max(1, row - 4); iz -= 1) {
      if (solver.surfaceAt(iz * nx + column) > solver.surfaceAt(crest)) crest = iz * nx + column;
    }
    const stillDepth = Math.max(WET, solver.restLevel - solver.bed[crest]);
    const wave: BreakingWave = {
      time: solver.time,
      x: solver.xCenters[column],
      z: solver.zCenters[Math.floor(crest / nx)],
      face: waveHeightAt(solver, crest, 0.5 * this.config.peakPeriod * Math.sqrt(GRAVITY * stillDepth)),
    };
    this.surf.add(wave);
    this.onBreak?.(wave);
  }

  /**
   * Throw a lip where a new wave starts breaking in `column`, if the local
   * breaker-point Iribarren number says plunging. The crest is the highest
   * surface up to four cells seaward of the outermost breaking cell; H_b = γ h
   * there, and the slope is the local bed gradient. A column throws at most once
   * per 0.7 Tp (one wave), and only where the still depth is at least 0.4 h_b:
   * shallower first breaks are swash bores reaching the shore after a lull, not
   * new breakers, and a lip there would carry almost no water (volume ∝ H²).
   */
  private throwLip(column: number, row: number): void {
    // At a swept spot with the crash the barrel alone plunges, on its own clock; a wave no front joins spills (PR 5).
    if (this.crash) {
      this.crash.counts.onsets += 1;
      return;
    }
    const { solver } = this;
    const { nx, nz, bed, zCenters } = solver;
    if (solver.time - this.lastThrow[column] < 0.7 * this.config.peakPeriod) return;
    // The window's along-shore edges are open: their columns are what the boundary copies, within the
    // solver stencils' two columns. Lip water and momentum dropped there ran the oblique Reef away (Part B).
    if (column < OPEN_EDGE_COLUMNS || column >= nx - OPEN_EDGE_COLUMNS) return;
    let crest = row * nx + column;
    for (let iz = row - 1; iz >= Math.max(1, row - 4); iz -= 1) {
      if (solver.surfaceAt(iz * nx + column) > solver.surfaceAt(crest)) crest = iz * nx + column;
    }
    const crestRow = Math.floor(crest / nx);
    const stillDepth = solver.restLevel - bed[crest];
    if (!(stillDepth >= 0.4 * this.breakerDepth()) || crestRow < 1 || crestRow > nz - 2) return;
    this.lastThrow[column] = solver.time;
    // A spilling spot's waves spill at every size: no lip, no tube (the canyon spilling prototype).
    if (this.poolRun || SPILLING_SPOTS.includes(this.config.spot) || this.config.lips === false) {
      this.lipRollers += 1;
      return;
    }
    const slopeZ = (bed[crest + nx] - bed[crest - nx]) / (zCenters[crestRow + 1] - zCenters[crestRow - 1]);
    const slopeX = column > 0 && column < nx - 1 ? (bed[crest + 1] - bed[crest - 1]) / (2 * solver.dx) : 0;
    const breakerHeight = BREAKER_INDEX * stillDepth;
    const deepWavelength = (GRAVITY * this.config.peakPeriod ** 2) / (2 * Math.PI);
    const slope = Math.hypot(slopeX, slopeZ);
    const x = solver.xCenters[column];
    const overCrest = submergedCrest(
      (ahead) => solver.restLevel - solver.sampleCentered(bed, x, zCenters[crestRow] + ahead), stillDepth, Math.abs(slopeZ),
    );
    // A break over a submerged crest is a reef break: its shape follows Mead & Black by the gradient it climbs
    // along its travel (the Teahupo'o Reef, Part B); every other break keeps the plane-slope rule.
    const iribarren = slope / Math.sqrt(breakerHeight / deepWavelength);
    let motion: CrestMotion | undefined;
    let height = 0;
    let orthogonal: number | undefined;
    // Mead & Black's fit is of plunging waves: a spilling break over a crest (a bar's) stays a roller.
    if (overCrest && iribarren >= 0.4) {
      motion = crestMotion(solver, crest);
      if (!motion) return;
      height = this.breakingWaveHeight(crest, motion);
      const gradient = this.orthogonalGradient(x, zCenters[crestRow], motion, height);
      if (reefOverturn(gradient, edgeHeight(this.config, this.tank.edgeDepth) / (this.tank.edgeDepth + this.config.tide))) orthogonal = gradient;
    }
    const form = orthogonal !== undefined ? 'jet' : breakerForm(iribarren);
    if (form === 'roller') this.lipRollers += 1;
    if (form !== 'jet') return;
    if (!motion) {
      motion = crestMotion(solver, crest);
      if (!motion) return;
      height = this.breakingWaveHeight(crest, motion);
    }
    const shape = lipThrow({
      iribarren,
      slope,
      // The overturn fits' H0/h0: the incoming sea's height over the tank's offshore depth.
      nonlinearity: edgeHeight(this.config, this.tank.edgeDepth) / (this.tank.edgeDepth + this.config.tide),
      breakerHeight: height,
      windOverCelerity: (this.config.windSpeed ?? 0) / Math.sqrt(GRAVITY * stillDepth),
      width: solver.dx,
      reef: orthogonal !== undefined ? { orthogonalGradient: orthogonal } : undefined,
    });
    if (!shape) return;
    // The jet leaves the way the crest travels, measured from the crest's own motion, and outruns it
    // by the speed that flies it over its overturn's void (plan P7).
    const speed = motion.speed + shape.relativeSpeed;
    const along = motion.direction;
    // It keeps pouring from the crest until it lands, as measured jets do (Erinin et al. 2023).
    const thrown = this.lip.launch(
      crest, { x: along.x * speed, z: along.z * speed }, solver.surfaceAt(crest), shape.volume, motion.speed, tubeGeometry(shape.shape, height),
      jetFlightTime(shape.shape, height), height,
    );
    this.onThrow?.({
      asked: shape.volume, thrown, height, x, z: zCenters[crestRow], depth: stillDepth, iribarren, tube: tubeGeometry(shape.shape, height), vortexRatio: shape.reef?.vortexRatio, orthogonalGradient: orthogonal,
      speedOverCrest: speed / motion.speed,
    });
    if (thrown > 0) {
      this.lipLaunches += 1;
      this.lipJets += 1;
      this.lipVolume += thrown;
    }
  }

  /** The overturn scales with the wave the solver has: its crest over the trough half a wavelength ahead. */
  private breakingWaveHeight(crest: number, motion: CrestMotion): number {
    return waveHeightAt(this.solver, crest, 0.5 * motion.speed * this.config.peakPeriod);
  }

  /**
   * The gradient a breaking crest climbs, as Mead & Black (2001) measured it: along its travel, across the band
   * about its breaking depth (H / 0.78), over the window's own seabed (not the level strips at its open edges).
   */
  private orthogonalGradient(x: number, z: number, motion: CrestMotion, height: number): number {
    const { solver } = this;
    const { nx, nz, xCenters, zCenters, bed, dx } = solver;
    const [west, east] = [xCenters[OPEN_EDGE_REACH], xCenters[nx - 1 - OPEN_EDGE_REACH]];
    const [south, north] = [zCenters[0], zCenters[nz - 1]];
    const { direction } = motion;
    const depthAhead = (s: number) => {
      const px = x + s * direction.x;
      const pz = z + s * direction.z;
      return px < west || px > east || pz < south || pz > north ? Number.NaN : solver.restLevel - solver.sampleCentered(bed, px, pz);
    };
    return orthogonalGradient(depthAhead, height / BREAKER_INDEX, 0.5 * dx, REEF_PATH_REACH);
  }

  /** The flying tubes as a `tubeTable` (G9); returns how many. */
  writeTubes(into: Float32Array): number {
    return this.lip.writeTubes(into, TUBE_CAPACITY);
  }

  /** The width of the columns the lip throws in, m. */
  get tubeColumnWidth(): number {
    return this.solver.dx;
  }

  /** S3: the solver columns the roller's table spans (0 without a roller), the first one's centre x and their width, m. */
  get rollerColumns(): number {
    return this.band ? this.solver.nx : 0;
  }

  /** The roller that is drawn: a spilling spot's own (felt too), else the Barrel's after-tube one (drawn only). */
  private get band(): SpillingRoller | undefined {
    return this.roller ?? this.afterRoller;
  }

  get rollerColumn0(): number {
    return this.solver.xCenters[0];
  }

  get rollerColumnWidth(): number {
    return this.solver.dx;
  }

  /**
   * S3: the roller's table (`ROLLER_FIELD`, slot-major) as float32, for both looks to draw the band; returns its columns.
   * With the spilling lip, the copy's band waits for each curl to land and grows down from its landing line (the felt
   * table is never touched). With `look` (`BAND_LOOK_STRIDE` floats per slot and column), each entry's time since its
   * curl landed and its wave's H, for the roller front (drawn only; left as it is without the lip).
   */
  writeRoller(into: Float32Array, look?: Float32Array): number {
    const columns = this.writeRollerTable(into, look);
    // The steep pocket: along its arms the drawn foam is eased where pieces of it meet (`PocketBand`; drawn only).
    if (columns > 0 && this.pocketArms) {
      const { xCenters, dx, nx } = this.solver;
      const band = this.pocketBand ??= new PocketBand(nx, dx);
      for (const [from, to, way] of this.pocketArms) band.apply(into, look && look.length > 0 ? look : undefined, Math.ceil((from - xCenters[0]) / dx), Math.floor((to - xCenters[0]) / dx), this.solver.time, way);
    }
    return columns;
  }

  private writeRollerTable(into: Float32Array, look?: Float32Array): number {
    if (!this.band) return 0;
    if (this.config.foamBody === 'band' && this.curl && this.roller) return this.writeRollerByCrest(into, look);
    into.set(this.band.table);
    if (this.curl && this.roller) {
      this.curl.drawBand(into, this.spilling!, this.roller, this.solver.time, look && look.length > 0 ? look : undefined);
      // Its drawn band frays at its ends along the crest as the drawn whitewater does (the foam look, item 4a), its
      // peel-side end, where the lip lands, only a column while young (the Canyon lip, round 5).
      if (this.spilling!.options.drawnEdges) {
        frayBand(into, ROLLER_SLOTS, this.solver.nx, ROLLER_STRIDE, ROLLER_FIELD.scale, this.solver.time,
          { direction: this.spilling!.options.direction, age: this.curl.bandAge, young: this.curl.span,
            ...(this.spilling!.options.groups?.length ? { directions: this.curl.bandDirection } : {}) });
      }
    }
    return this.solver.nx;
  }

  /**
   * `?foamBody=band` (round G11 phase 0c): `writeRoller`'s drawn copy by crest (`drawnBand.ts`). Every live lens's entry
   * (`SpillingRoller.lensEntry`), cut to its curl's white as `drawBand` cuts a table entry (`SpillingCurl.drawEntry`),
   * merged by crest, bridged where the felt whitewater breaks across a gap, seated, ramped at its ends, then frayed as
   * today's. It reads the lenses, the front and the felt whitewater, and writes only `into`, `look` and the curl's band
   * ages (drawn only, as `drawBand` writes them): the felt table is never touched.
   */
  private writeRollerByCrest(into: Float32Array, look?: Float32Array): number {
    const roller = this.roller!;
    const curl = this.curl!;
    const front = this.spilling!;
    const { nx, nz, zCenters } = this.solver;
    const time = this.solver.time;
    const builder = this.bandBuilder ??= new DrawnBandBuilder(nx, this.solver.dx, undefined, this.config.bandReach === 'lens');
    const entry = this.bandEntry;
    const meta = this.bandMeta;
    const clock = this.bandClock;
    // The straight map: a crest left with nothing but newer pieces is drawn no further up the beach than its water now reaches.
    const follows = curl.options.raggedShoulder === true;
    const lens = this.bandLens;
    builder.clear();
    for (let column = 0; column < nx; column += 1) {
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const id = roller.lensEntry(column, slot, entry, 0);
        if (id < 0) continue;
        const base = entry[ROLLER_FIELD.crest];
        // Phase 0d: a crest the band already drew white keeps that white's clock (`DrawnBandBuilder.clock`).
        const older = builder.clock(column, base, time, clock) ? clock : undefined;
        const inherited = curl.drawEntry(entry, 0, column, id, front, roller, time, meta, older);
        if (inherited) {
          // As white and as far down the face as the crest was drawn: a new lens's felt scale and length start small.
          applyClock(entry, 0, base, clock);
          builder.noteInherited();
        }
        if (!(entry[ROLLER_FIELD.scale] > 0)) continue;
        const foot = follows && inherited && roller.lensOf(column, id, lens) ? lens.layer / lens.normalZ : undefined;
        builder.add(column, entry, 0, { base, since: meta.since, age: meta.age, height: meta.height, direction: meta.direction, inherited, foot });
      }
    }
    const white = this.whitewater!;
    const whiteOnFace = (column: number, crest: number, length: number) => {
      let most = 0;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        if (z < crest) continue;
        if (z > crest + length) break;
        const value = white[iz * nx + column];
        if (value > most) most = value;
      }
      return most;
    };
    builder.build(into, look && look.length > 0 ? look : undefined, curl.bandAge, curl.bandDirection, whiteOnFace, time);
    // G14: every entry ends at the water's edge, the first cell from its crest shoreward under `dryDepth` (its face).
    const { h } = this.solver;
    const waterEdge = (column: number, crest: number, toe: number) => {
      let low = 0;
      let high = nz;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (zCenters[mid] < crest) low = mid + 1;
        else high = mid;
      }
      for (let iz = low; iz < nz && zCenters[iz] <= toe; iz += 1) {
        if (h[iz * nx + column] >= DRAWN_BAND.dryDepth) continue;
        return iz > 0 ? Math.max(crest, 0.5 * (zCenters[iz - 1] + zCenters[iz])) : crest;
      }
      return toe;
    };
    builder.counts.clipped = clipToWater(into, nx, waterEdge);
    this.bandCounts = builder.counts;
    if (follows) {
      const { bed, restLevel, xCenters, dx } = this.solver;
      lobeToes(into, ROLLER_SLOTS, nx, BAND_LOBE_FIELDS, xCenters[0], dx, time, (column, z) => restLevel - bed[this.solver.rowBelow(z) * nx + column], curl.bandAge);
    }
    if (this.spilling!.options.drawnEdges) {
      frayBand(into, ROLLER_SLOTS, nx, ROLLER_STRIDE, ROLLER_FIELD.scale, time,
        { direction: this.spilling!.options.direction, age: curl.bandAge, young: curl.span,
          ...(this.spilling!.options.groups?.length ? { directions: curl.bandDirection } : {}) });
    }
    return nx;
  }

  /**
   * The roller front's toe line for the drawn spray (the Canyon roller front): the roller's drawn table and its look, as
   * `writeRoller` writes them for this step (once a step, however often it is asked), its columns and their place; none
   * without the spilling lip or with `rollerFront` off. Drawn only: it reads the felt table and writes a copy.
   */
  rollerToes(): RollerToes | undefined {
    if (!this.roller || !this.curl || this.config.rollerFront === false) return undefined;
    const nx = this.solver.nx;
    let toes = this.toes;
    if (!toes) {
      toes = {
        table: new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE), look: new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE),
        columns: nx, column0: this.solver.xCenters[0], width: this.solver.dx, time: Number.NaN,
      };
      this.toes = toes;
    }
    if (toes.time !== this.solver.time) {
      this.writeRoller(toes.table, toes.look);
      toes.time = this.solver.time;
    }
    return toes;
  }

  /**
   * The spilling lip's splashes where curls landed this step (`LipImpact`s): for the drawn spray only. They are not in
   * `lipImpacts`, which the sound and the reports read, and nothing of them reaches the water, the foam or the air.
   */
  get drawnImpacts(): readonly LipImpact[] {
    return this.curl?.splashes ?? NO_IMPACTS;
  }

  /** The spilling lip's curls as drawn (`CURL_FIELD`), at most `CURL_CAPACITY`; returns how many (none without it). */
  writeCurls(into: Float32Array): number {
    return this.curl ? this.curl.writeCurls(into, this.spilling!, this.drawnHeight) : 0;
  }

  /** The steep pocket's lanes (`POCKET_FLOATS`, `PocketMap`) as drawn and felt now; all 0 without it. Every crest record (the
   * roller's table, the curls) stays in the sea's own place: the page moves what it draws there by the same map. */
  writePocket(into: Float32Array): void {
    if (this.pocket) into.set(this.pocket.lanes);
    else into.fill(0);
  }

  /** The steep face's lanes (`STEEP_FLOATS`, `SteepMap`) as they stand; all 0 without it. Everything else sent stays in the sea's own place. */
  writeSteep(into: Float32Array): void {
    if (this.steep) into.set(this.steep.lanes);
    else into.fill(0);
  }

  /** The sea's own surface, for the curls' crests (with the steep pocket the page moves them with their water, as it moves the water). */
  private readonly drawnHeight = (x: number, z: number): number => this.seaHeightAt(x, z);

  /** Water surface elevation, m, with any roller lens's top (S3); on dry land this is the bed. */
  heightAt(x: number, z: number): number {
    // The steep pocket: the water drawn and felt at (x, z) is the sea's own from across shore (`PocketMap`).
    return this.seaHeightAt(x, this.pocket?.live ? this.pocket.map.sourceZ(x, z) : z);
  }

  /** `heightAt` on the sea's own surface, before the steep pocket's map. */
  private seaHeightAt(x: number, z: number): number {
    if (this.poolWave) return Math.max(this.bedAt(x, z), this.poolWave.surfaceAt(x, z));
    const surface = this.solver.sampleCentered(this.solver.h, x, z) + this.bedAt(x, z);
    return this.lip.carve(x, z, this.roller ? surface + this.roller.riseAt(x, z) : surface);
  }

  bedAt(x: number, z: number): number {
    return this.solver.sampleCentered(this.solver.bed, x, z);
  }

  /** Uniform render grid covering the window and the whole tank. */
  renderGrid(spacing: number): RenderGrid {
    const width = this.solver.nx * this.solver.dx;
    return {
      xMin: this.windowXMin,
      zMin: this.tank.offshore,
      spacing,
      nx: Math.round(width / spacing) + 1,
      nz: Math.round((this.tank.shore - this.tank.offshore) / spacing) + 1,
    };
  }

  /**
   * Resample the water to interleaved (height, foam) per render node. Dry nodes
   * sit 5 cm under the bed so the seabed mesh hides them. Foam is the foam
   * field's covered fraction. Under a flying lip the surface drops to its
   * void's floor, unless `carve` is false (the snapshot's raw heights, G9: the
   * page carves them from the tube table).
   */
  writeUniformSurface(data: Float32Array, grid: RenderGrid, carve = true): void {
    this.writeUniformFields(grid, data);
    this.waveZone?.applySnapshot(data, undefined, grid);
    this.poolWave?.writeSurface(data, grid);
    if (carve) carveGrid(data, grid, this.lip.tubeTable, this.lip.tubeCount, this.solver.dx);
  }

  /**
   * The worker's three visual fields share the same interpolation and one pass over the render nodes. A roller's lens
   * tops (S3) follow in a pass of their own over the rows they reach, asked only where `SpillingRoller.eachRise` puts a
   * lens: the main pass then calls nothing per node (the M1 CPU study, 2026-10-19). The arithmetic is unchanged.
   */
  writeUniformSnapshot(surface: Float32Array, flow: Float32Array, aeration: Float32Array, grid: RenderGrid): void {
    const { columns, columnWeights, rows, rowWeights } = this.mappingFor(grid);
    const { h, bed, qx, qz, nx, nz } = this.solver;
    const { dense, residual } = this.foam;
    const { air, depth: plume } = this.aeration;
    if (!this.velocityX || this.velocityX.length !== h.length) {
      this.velocityX = this.field();
      this.velocityZ = this.field();
    }
    if (!this.voidFractions || this.voidFractions.length !== h.length) this.voidFractions = this.field();
    if (!this.foamCover || this.foamCover.length !== h.length) this.foamCover = this.field();
    if (!this.snapshotRows || this.snapshotRows.length !== nz) this.snapshotRows = this.solver.fields?.u8(nz) ?? new Uint8Array(nz);
    const u = this.velocityX;
    const w = this.velocityZ!;
    const fraction = this.voidFractions;
    const cover = this.foamCover;
    const held = this.snapshotRows;
    const { curl } = this;
    if (this.kernelSnapshot(surface, flow, aeration, grid)) {
      this.writeLensTops(surface, grid);
      this.waveZone?.applySnapshot(surface, aeration, grid);
      this.poolWave?.writeSurface(surface, grid);
      return;
    }
    // Row by row, so a cell's column is at hand (canyon-perf, 2026-10-29): the same arithmetic as before, without a call
    // or a remainder per cell, and each cell's foam cover (dense + lace) summed once for the nodes that read it. Each row
    // also notes whether it holds any foam (FOAMED) or any air or plume (AIRED): a node whose four cells hold none gets
    // the +0 their weighted sum would give, without reading them.
    for (let iz = 0; iz < nz; iz += 1) {
      const start = iz * nx;
      let foamed = 0;
      let aired = 0;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = start + ix;
        const water = h[i];
        const wet = water > WET;
        u[i] = wet ? qx[i] / water : 0;
        w[i] = wet ? qz[i] / water : 0;
        const foam = dense[i] + residual[i];
        cover[i] = foam;
        // The plume's void fraction (`AerationField.voidFraction`).
        const reach = plume[i];
        const share = reach > 0 ? Math.min(1, air[i] / reach) : 0;
        // With the spilling lip, a young curl's column draws its air where the drawn whitewater is: none before it lands.
        const void_ = curl ? share * curl.airShareAt(ix, i, foam) : share;
        fraction[i] = void_;
        if (foam !== 0) foamed = FOAMED;
        if (void_ !== 0 || reach !== 0) aired = AIRED;
      }
      held[iz] = foamed | aired;
    }
    const nodes = grid.nx;
    const lines = grid.nz;
    for (let r = 0; r < lines; r += 1) {
      const row = rows[r] * nx;
      const tz = rowWeights[r];
      const line = r * nodes;
      const rowsHeld = held[rows[r]] | held[rows[r] + 1];
      const foamed = (rowsHeld & FOAMED) !== 0;
      const aired = (rowsHeld & AIRED) !== 0;
      for (let c = 0; c < nodes; c += 1) {
        const i = row + columns[c];
        const j = i + nx;
        const tx = columnWeights[c];
        const w00 = (1 - tx) * (1 - tz);
        const w10 = tx * (1 - tz);
        const w01 = (1 - tx) * tz;
        const w11 = tx * tz;
        const o = (line + c) * 2;
        const depth = h[i] * w00 + h[i + 1] * w10 + h[j] * w01 + h[j + 1] * w11;
        const bottom = bed[i] * w00 + bed[i + 1] * w10 + bed[j] * w01 + bed[j + 1] * w11;
        if (depth > WET) {
          surface[o] = depth + bottom;
          surface[o + 1] = foamed ? cover[i] * w00 + cover[i + 1] * w10 + cover[j] * w01 + cover[j + 1] * w11 : 0;
          flow[o] = u[i] * w00 + u[i + 1] * w10 + u[j] * w01 + u[j + 1] * w11;
          flow[o + 1] = w[i] * w00 + w[i + 1] * w10 + w[j] * w01 + w[j + 1] * w11;
        } else {
          surface[o] = bottom - 0.05;
          surface[o + 1] = 0;
          flow[o] = 0;
          flow[o + 1] = 0;
        }
        if (aired) {
          aeration[o] = w00 * fraction[i] + w10 * fraction[i + 1] + w01 * fraction[j] + w11 * fraction[j + 1];
          aeration[o + 1] = w00 * plume[i] + w10 * plume[i + 1] + w01 * plume[j] + w11 * plume[j + 1];
        } else {
          aeration[o] = 0;
          aeration[o + 1] = 0;
        }
      }
    }
    this.writeLensTops(surface, grid);
    this.waveZone?.applySnapshot(surface, aeration, grid);
    this.poolWave?.writeSurface(surface, grid);
  }

  /**
   * `writeUniformSnapshot`'s two passes on the kernels (`seaKernels.c`: the same arithmetic, two cells at a time), some
   * lines at a time, as the snapshot's arrays are the page's and lie outside the kernels' memory. False: not done, for
   * want of the kernels or of a field in their memory, or because an output shares bytes with another or with the sea's
   * fields: the JavaScript's order of reads and writes, node by node, then decides what is left in it.
   */
  private kernelSnapshot(surface: Float32Array, flow: Float32Array, aeration: Float32Array, grid: RenderGrid): boolean {
    const { h, bed, qx, qz, nx, nz, fields } = this.solver;
    if (!fields || nx < 2 || grid.nx < 2 || !fields.apart(surface, flow, aeration)) return false;
    const { columns, columnWeights, rows, rowWeights } = this.mappingFor(grid);
    const { dense, residual } = this.foam;
    const { air, depth: plume } = this.aeration;
    const { curl } = this;
    const u = this.velocityX!;
    const w = this.velocityZ!;
    const cover = this.foamCover!;
    const fraction = this.voidFractions!;
    const held = this.snapshotRows!;
    const block = SNAPSHOT_LINES * grid.nx * 2;
    if (!this.snapshotStage || this.snapshotStage.length !== block * 3) this.snapshotStage = fields.f32(block * 3);
    const stage = this.snapshotStage;
    if (!fields.hold(h, bed, qx, qz, dense, residual, air, plume, u, w, cover, fraction, held, columns, columnWeights, rows, rowWeights, stage)
      || (curl && !fields.hold(curl.age, curl.shoulderAir))) return false;
    const { kernels } = fields;
    kernels.snapshot_cells(nx, nz, h.byteOffset, qx.byteOffset, qz.byteOffset, dense.byteOffset, residual.byteOffset, air.byteOffset, plume.byteOffset,
      curl?.age.byteOffset ?? 0, curl?.shoulderAir.byteOffset ?? 0, SPILLING_CURL.airFoam, u.byteOffset, w.byteOffset, cover.byteOffset, fraction.byteOffset, held.byteOffset);
    const at = stage.byteOffset;
    for (let from = 0; from < grid.nz; from += SNAPSHOT_LINES) {
      const to = Math.min(grid.nz, from + SNAPSHOT_LINES);
      kernels.snapshot_nodes(from, to, grid.nx, nx, columns.byteOffset, columnWeights.byteOffset, rows.byteOffset, rowWeights.byteOffset, held.byteOffset,
        h.byteOffset, bed.byteOffset, u.byteOffset, w.byteOffset, cover.byteOffset, fraction.byteOffset, plume.byteOffset, at, at + block * 4, at + block * 8);
      const length = (to - from) * grid.nx * 2;
      const start = from * grid.nx * 2;
      surface.set(stage.subarray(0, length), start);
      flow.set(stage.subarray(block, block + length), start);
      aeration.set(stage.subarray(block * 2, block * 2 + length), start);
    }
    fields.ran.snapshot += 1;
    return true;
  }

  /**
   * A roller lens's top (S3) over the wet render nodes it covers: what is drawn is what the rider hits
   * (`PhysicalSurfWater`'s node heights). Where there is none (`SpillingRoller.eachRise`) the main pass's height stays.
   */
  private writeLensTops(surface: Float32Array, grid: RenderGrid): void {
    const roller = this.band;
    if (!roller) return;
    const { columns, columnWeights, rows, rowWeights } = this.mappingFor(grid);
    const { h, bed, nx } = this.solver;
    const nodes = grid.nx;
    roller.eachRise(grid.xMin, grid.zMin, grid.spacing, nodes, grid.nz, (r, c, rise) => {
      const i = rows[r] * nx + columns[c];
      const tx = columnWeights[c];
      const tz = rowWeights[r];
      const w00 = (1 - tx) * (1 - tz);
      const w10 = tx * (1 - tz);
      const w01 = (1 - tx) * tz;
      const w11 = tx * tz;
      const depth = h[i] * w00 + h[i + 1] * w10 + h[i + nx] * w01 + h[i + nx + 1] * w11;
      if (!(depth > WET)) return;
      const bottom = bed[i] * w00 + bed[i + 1] * w10 + bed[i + nx] * w01 + bed[i + nx + 1] * w11;
      surface[(r * nodes + c) * 2] = depth + bottom + rise;
    });
  }

  /** G9: every breaking bore drives air in by its dissipation, spilling shallower than a plunge. */
  private aerateBores(dt: number): void {
    const { h, bed, restLevel } = this.solver;
    // An open tube's water is clear until its lip lands (PR 5; the advisor's ruling 9b).
    const strength = this.whitewaterStrength;
    const { breakingCells, breakingCount, dissipation } = this.foam;
    for (let n = 0; n < breakingCount; n += 1) {
      const i = breakingCells[n];
      const still = restLevel - bed[i];
      if (dissipation[i] > 0) this.aeration.addBore(i, dissipation[i], h[i] - still, dt);
      // The wipeout spec, Part B: breaking stirs the water's turbulence.
      this.aeration.stir(i, strength[i], dt);
    }
  }

  /**
   * G9: resample the aeration to interleaved (void fraction, plume depth, m) per render node; 0 on dry nodes.
   *
   * C2 step 5b: the library's bore carries its own aerated water, so its void fraction and plume go in here too. The
   * worker's own snapshot gets them from `writeUniformSnapshot`; this is the in-page path (`PhysicalSurfaceSource`),
   * which asks for the three fields separately, and without this its bore kept the sea's air under the library's white.
   */
  writeUniformAeration(data: Float32Array, grid: RenderGrid): void {
    this.writeUniformFields(grid, undefined, undefined, data);
    this.waveZone?.applyAeration(data, grid);
  }

  /** Resample the depth-averaged current to interleaved (u, w) per render node, m/s; 0 on dry nodes. */
  writeUniformFlow(data: Float32Array, grid: RenderGrid): void {
    this.writeUniformFields(grid, undefined, data);
  }

  private writeUniformFields(grid: RenderGrid, surface?: Float32Array, flow?: Float32Array, aeration?: Float32Array): void {
    const { columns, columnWeights, rows, rowWeights } = this.mappingFor(grid);
    const { h, bed, qx, qz, nx } = this.solver;
    const { dense, residual } = this.foam;
    const plume = this.aeration.depth;
    if (flow && (!this.velocityX || this.velocityX.length !== h.length)) {
      this.velocityX = new Float64Array(h.length);
      this.velocityZ = new Float64Array(h.length);
    }
    if (aeration && (!this.voidFractions || this.voidFractions.length !== h.length)) this.voidFractions = new Float64Array(h.length);
    const u = this.velocityX;
    const w = this.velocityZ;
    const fraction = this.voidFractions;
    if (flow || aeration) {
      for (let i = 0; i < h.length; i += 1) {
        if (flow) {
          const wet = h[i] > WET;
          u![i] = wet ? qx[i] / h[i] : 0;
          w![i] = wet ? qz[i] / h[i] : 0;
        }
        if (aeration) fraction![i] = this.curl ? this.aeration.voidFraction(i) * this.curl.airShare(i, dense[i] + residual[i]) : this.aeration.voidFraction(i);
      }
    }
    const roller = this.band;
    const lenses = this.rollerReach();
    for (let r = 0; r < grid.nz; r += 1) {
      const row = rows[r] * nx;
      const tz = rowWeights[r];
      const z = grid.zMin + r * grid.spacing;
      const lensRow = surface !== undefined && z >= lenses.low && z <= lenses.high;
      for (let c = 0; c < grid.nx; c += 1) {
        const i = row + columns[c];
        const tx = columnWeights[c];
        const w00 = (1 - tx) * (1 - tz);
        const w10 = tx * (1 - tz);
        const w01 = (1 - tx) * tz;
        const w11 = tx * tz;
        const o = (r * grid.nx + c) * 2;
        const depth = surface || flow ? h[i] * w00 + h[i + 1] * w10 + h[i + nx] * w01 + h[i + nx + 1] * w11 : 0;
        if (surface) {
          const bottom = bed[i] * w00 + bed[i + 1] * w10 + bed[i + nx] * w01 + bed[i + nx + 1] * w11;
          surface[o] = depth > WET ? depth + bottom : bottom - 0.05;
          if (lensRow && depth > WET) surface[o] = depth + bottom + roller!.riseAt(grid.xMin + c * grid.spacing, z);
          surface[o + 1] = depth > WET ? (dense[i] + residual[i]) * w00 + (dense[i + 1] + residual[i + 1]) * w10
            + (dense[i + nx] + residual[i + nx]) * w01 + (dense[i + nx + 1] + residual[i + nx + 1]) * w11 : 0;
        }
        if (flow) {
          flow[o] = depth > WET ? u![i] * w00 + u![i + 1] * w10 + u![i + nx] * w01 + u![i + nx + 1] * w11 : 0;
          flow[o + 1] = depth > WET ? w![i] * w00 + w![i + 1] * w10 + w![i + nx] * w01 + w![i + nx + 1] * w11 : 0;
        }
        if (aeration) {
          aeration[o] = w00 * fraction![i] + w10 * fraction![i + 1] + w01 * fraction![i + nx] + w11 * fraction![i + nx + 1];
          aeration[o + 1] = w00 * plume[i] + w10 * plume[i + 1] + w01 * plume[i + nx] + w11 * plume[i + nx + 1];
        }
      }
    }
  }

  /** The roller's lenses' reach across shore for a pass over the render nodes; none without a roller. */
  private rollerReach(): { low: number; high: number } {
    const reach = this.rollerExtent;
    if (this.band) return this.band.extentZ(reach);
    reach.low = Number.POSITIVE_INFINITY;
    reach.high = Number.NEGATIVE_INFINITY;
    return reach;
  }

  /** Resample the bed elevation to one value per render node, with the same interpolation as `writeUniformSurface`. */
  writeUniformBed(data: Float32Array, grid: RenderGrid): void {
    const { columns, columnWeights, rows, rowWeights } = this.mappingFor(grid);
    const { bed, nx } = this.solver;
    for (let r = 0; r < grid.nz; r += 1) {
      const row = rows[r] * nx;
      const tz = rowWeights[r];
      for (let c = 0; c < grid.nx; c += 1) {
        const i = row + columns[c];
        const tx = columnWeights[c];
        data[r * grid.nx + c] = (bed[i] * (1 - tx) + bed[i + 1] * tx) * (1 - tz) + (bed[i + nx] * (1 - tx) + bed[i + nx + 1] * tx) * tz;
      }
    }
  }

  /** The take-off: where the break line crosses the spot's take-off transect (see `takeOffPoint`), the camera's break focus. */
  breakPoint(): { x: number; z: number } {
    this.takeOff ??= takeOffPoint(this.config);
    return { ...this.takeOff };
  }

  private mappingFor(grid: RenderGrid) {
    const { solver } = this;
    let mapping = this.mapping;
    if (!mapping || mapping.grid.nx !== grid.nx || mapping.grid.nz !== grid.nz
      || mapping.grid.spacing !== grid.spacing || mapping.grid.zMin !== grid.zMin) {
      const { fields } = solver;
      const rows = fields?.i32(grid.nz) ?? new Int32Array(grid.nz);
      const rowWeights = fields?.f64(grid.nz) ?? new Float64Array(grid.nz);
      for (let r = 0; r < grid.nz; r += 1) {
        const z = grid.zMin + r * grid.spacing;
        const iz = solver.rowBelow(z);
        rows[r] = iz;
        rowWeights[r] = Math.min(1, Math.max(0, (z - solver.zCenters[iz]) / (solver.zCenters[iz + 1] - solver.zCenters[iz])));
      }
      mapping = {
        grid: { ...grid }, xMin: Number.NaN, columns: fields?.i32(grid.nx) ?? new Int32Array(grid.nx),
        columnWeights: fields?.f64(grid.nx) ?? new Float64Array(grid.nx), rows, rowWeights,
      };
      this.mapping = mapping;
    }
    if (mapping.xMin !== grid.xMin) {
      for (let c = 0; c < grid.nx; c += 1) {
        const gx = Math.min(solver.nx - 1, Math.max(0, (grid.xMin + c * grid.spacing - solver.xCenters[0]) / solver.dx));
        const ix = Math.min(solver.nx - 2, Math.floor(gx));
        mapping.columns[c] = ix;
        mapping.columnWeights[c] = gx - ix;
      }
      mapping.xMin = grid.xMin;
    }
    return mapping;
  }
}
