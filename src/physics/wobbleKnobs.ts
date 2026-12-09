/**
 * **Step 3.6c's diagnostic knobs** (`docs/research/stability/wobble/README.md` M4, M5): probes, not arms. Each moves one
 * candidate's own frequency, or swaps one depth-dependent ingredient to the tall stance's, so a probe can see which one
 * carries the deep stances' 2.5–3 Hz yaw swing.
 *
 * Every field is at its identity by default, and at its identity every use runs the shipped expression unchanged (each
 * use is guarded, not multiplied by 1). No address, option or saved setting reads this object: only a probe script
 * that imports it and writes a field can change it, so it is off in the game and online by construction.
 *
 * - `knee`: the new rider's knee stiffness (`KNEE_STIFFNESS`) × this; the leg's damping follows at the same ratio, so
 *   its axial mode's damping ratio is unchanged and its frequency moves by √knee.
 * - `ankleGain`, `twistGain`: the balance's feedback gain row (`PredictiveController.tick`, K[0] for the ankle's rest,
 *   K[1] for the twist's torque) × this. The reference's feed-forward and the bias are untouched.
 * - `senseShift`: ticks the senses reach the controller later (+) or sooner (−) than its design assumes; the design,
 *   the filter and the predictor are unchanged, only the sense the filter reads moves.
 * - `fins`: every fin's force and its implicit damping × this (the fin's lift slope).
 * - `designDepth`: ≥ 0, the depth the controller's design is scheduled at, whatever the leg's (−1, off).
 * - `splitDepth`: ≥ 0, the depth the rider's yaw inertia's lower and upper shares are read at (`coupleYaw`) (−1, off).
 *
 * **Step 3.6d's two** (`docs/research/stability/response/README.md` §0.3), the same rules:
 * - `designDelay`: ≥ 0, the ticks every design the controller builds assumes (`scheduledDesign`: the design's own
 *   `steps`, so the senses' line, the filter's age and the predictor all move with it); its cache key carries them
 *   (−1, off: the shipped `PREDICT_DELAY`, 6 ticks).
 * - `captureDelay`: ≥ 0, the ticks (1/60 s each) every reader of `HumanBalance`'s own sensing line reads it late, and
 *   the line's span widened to keep them (−1, off: `BALANCE_DELAY`, 0.1 s).
 *
 * **Step 3.8a's physical counterfactuals** (`docs/research/stability/lower-stance/README.md`), the same rules: probes
 * only, never served, identity by default, every use guarded so the shipped expression runs unchanged at identity.
 * Each changes one physical factor of the body, never the balance's design, gains or senses:
 * - `depthCap`: ≥ 0, m, the most leg depth the stance buttons may hold (`prepareLeg`'s `asked`); the reference's
 *   sustained crouch is 0.21–0.30 m (hips 55–65 % of the straight leg, `3.5/stance-frame.md`) (−1, off).
 * - `kneeAt`: ≥ 0, m, the hip–ankle distance the knees' strength is read at (`kneeStrength` in `project`, and so in the
 *   reserve's knee term): 0.705 gives every depth tall's 3.0 body weights (−1, off: the leg's own length).
 * - `travelTo`: ≥ 0, m, the depth the balance's own knee drop may reach from any stance: the knees' travel left is
 *   `max(0, travelTo − heldDepth)` in place of `stanceRoom`'s table (0.30 / 0.15 / 0.05 / 0 m). 0.45 lets every stance
 *   drop to the tuck; 0 takes the drop away from every stance (−1, off).
 * - `twistDamp`, `ankleDamp`: the twist joint's passive damping (`TWIST_DAMPING`, 3 N·m·s/rad) and the ankle's
 *   (`HUMAN_ANKLE_DAMPING`, 80 N·m·s/rad) × this, in the body only (the balance's picture keeps today's) (1, off).
 *
 * **Step 3.8c's physical counterfactual** (`docs/research/stability/deep-lean/README.md`), the same rules:
 * - `ankleLever`: ≥ 0, m: the across ankle's passive spring and damper in the body (`HUMAN_ANKLE_STIFFNESS` 800
 *   N·m/rad, `HUMAN_ANKLE_DAMPING` 80 N·m·s/rad, both in the solve's own diagonal and in the torque) × min(1, L / this),
 *   L the leg's length now (`legLength`, the centre of mass's height over the feet along the leg). At tall's standing
 *   length (0.846 m) every lower body keeps tall's ratio of the ankle's stiffness to the weight's toppling stiffness
 *   m g L (1.32), where today the same 800 is 1.32 m g L tall, 2.0 in Compress and 2.8 in the tuck. The balance's
 *   picture keeps today's 800 / 80; the legs' twist (`legTwist`) keeps the ankle's 800 (−1, off).
 */
/**
 * **Step 3.8g's two** (`docs/research/stability/edge-ahead/README.md`), the same rules: probes only, never served, identity
 * by default. Neither changes the body, the balance's design, its gains or its senses:
 * - `edgeAhead`: ≥ 0, s, the horizon `?rollEdge=ahead`'s key is run forward by (`AttachedRider.edgeLean`); 0 is 3.8e's key
 *   read now, the switch then `'keep'` row for row (−1, off: EDGE_AHEAD_TAU, 0.25 s). Read only with `rollEdge=ahead`.
 * - `edgeReadout`: 1 logs the key ahead at every horizon of EDGE_AHEAD_READ (`AttachedRider.aheadProbe`) while the stick
 *   is held, with the edge on or off; it reads only (0, off).
 *
 * **Step 3.8h's physical counterfactual** (`docs/research/stability/after-turn/README.md`), the same rules: probes only,
 * never served, identity by default, the use guarded so the shipped expression runs unchanged at identity:
 * - `bodyWater`: 0 takes the water off the standing body (`AttachedRider.waterForces`: each body part's buoyancy and drag,
 *   with their reaction on the water, and the reaching hand's drag, lift and yaw, `standingHand`) while the rider is
 *   upright; the board's water and every other phase are untouched. Any other value is the identity (1, off). It removes
 *   real forces, so it is a diagnostic only.
 */
/**
 * **Step 3.8l's two** (`docs/research/stability/pitch-ledger/REGISTRATION.md` §5), the same rules: probes only, never
 * served, identity by default, every use guarded so the shipped expression runs unchanged at identity:
 * - `buoyColumn`: ≥ 0, the share of the water column under a ventilated deck that supports a patch whose bottom lies
 *   deeper than its own slab: ρ g A max(t × submerged, share × draft) in `patchForce`, while a rider stands on the board (amendment W1s; the first rows, W1, applied it prone too) (−1, off:
 *   the slab's cap).
 * - `rollWet`: > 0, the rolled bottom's spray root: per station, each patch's depth for the bottom's wetting is raised
 *   by this × (the station's deepest patch depth − its own), where the station's low edge is under (`BoardBody`); 1 − 2/π
 *   is a wedge's (0, off).
 */
/**
 * **Step 3.8u's one** (`docs/research/stability/entry-pace/REGISTRATION.md`), the same rules (probes only, never served,
 * identity by default):
 * - `entryNoPace`: 1 takes the doubled pace out of `?entryPace=…`, so `sink-pace` is the entry's sink alone, 3.8q's E2
 *   (`?turnDip=sink-half` on `claude/dip-order`): the port control (0, off).
 */
/**
 * **Step 3.8x's one** (`docs/research/stability/rail-pull/REGISTRATION.md`), the same rules (probes only, never served,
 * identity by default, the use guarded so the shipped expression runs unchanged at identity):
 * - `buoyUngated`: 1 drops step 3.3d's dry-deck gate from `buoyFrame: 'hull'` (`patchForce`'s `(1 − deck)`), so the
 *   hydrostatic support turns onto the hull's normal by the planing share alone, buried deck or not: the lab's "direction
 *   alone" diagnostic. Read only where `buoyFrame: 'hull'` is on (0, off).
 */
/**
 * **Step 3.9m's three** (`docs/research/stability/board-volume/REGISTRATION.md`), the same rules: probes only, never served,
 * identity by default, read by no address, option or saved setting; every use guarded so the shipped expression runs
 * unchanged at identity. They size a bigger board on the right water's catch (the owner's "Yes, measure it", 2026-12-09):
 * - `boardVolume`: ≥ 0, litres, the board every `BoardBody` builds by default (`BoardBody`'s `options.shape` absent): the
 *   reference board's thickness × kt and width × kw, its volume × kt·kw, with r = boardVolume / 25.75, kw = r^boardSplit and
 *   kt = r^(1 − boardSplit). The length, outline, rocker, fins, section and the shell's 2.54 kg are today's. A board passed
 *   in as `options.shape` is untouched (−1, off: today's 25.75 L board, bit for bit).
 * - `boardSplit`: how `boardVolume` is made: 0 thickness only (arm V), 0.5 width and thickness each by √r (arm W). Read
 *   only with `boardVolume` on (0, off).
 * - `proneShift`: m toward the nose, the prone posture's places and its support moved along the board (`riderPose`'s
 *   prone case, the heights over the deck kept, so each part follows the deck's rise). It moves the lying body only: the
 *   push, the stance and the standing body are unchanged (0, off).
 */
export const WOBBLE = {
  knee: 1,
  ankleGain: 1,
  twistGain: 1,
  senseShift: 0,
  fins: 1,
  designDepth: -1,
  splitDepth: -1,
  designDelay: -1,
  captureDelay: -1,
  depthCap: -1,
  kneeAt: -1,
  travelTo: -1,
  twistDamp: 1,
  ankleDamp: 1,
  ankleLever: -1,
  edgeAhead: -1,
  edgeReadout: 0,
  bodyWater: 1,
  buoyColumn: -1,
  rollWet: 0,
  entryNoPace: 0,
  buoyUngated: 0,
  boardVolume: -1,
  boardSplit: 0,
  proneShift: 0,
};

/** Whether every knob is at its identity (for probes to print). */
export function wobbleOff(): boolean {
  return WOBBLE.knee === 1 && WOBBLE.ankleGain === 1 && WOBBLE.twistGain === 1 && WOBBLE.senseShift === 0 && WOBBLE.fins === 1
    && WOBBLE.designDepth < 0 && WOBBLE.splitDepth < 0 && WOBBLE.designDelay < 0 && WOBBLE.captureDelay < 0
    && WOBBLE.depthCap < 0 && WOBBLE.kneeAt < 0 && WOBBLE.travelTo < 0 && WOBBLE.twistDamp === 1 && WOBBLE.ankleDamp === 1
    && WOBBLE.ankleLever < 0 && WOBBLE.edgeAhead < 0 && WOBBLE.edgeReadout === 0 && WOBBLE.bodyWater !== 0
    && WOBBLE.buoyColumn < 0 && WOBBLE.rollWet === 0 && WOBBLE.entryNoPace === 0
    && WOBBLE.buoyUngated === 0 && WOBBLE.boardVolume < 0 && WOBBLE.boardSplit === 0 && WOBBLE.proneShift === 0;
}
