# Clip 35 — "Surfing in Summer Paradise" (Surfing With Noz), read frame by frame

Read 2026-12-11 by a Sonnet footage reader on branch `claude/video-ref-35`. **Evidence only: no `src/` change.**
Video `0la1gOO-jws`, window **01:09.25–01:11.25** (player clock), read as part of one ride. Rider identity unverified.
Every figure from pixels is an **estimate** and is marked with its ±. Time stamps are the player's own `currentTime`
(each frame carried `req t / got t` and was kept only where they agreed).

**Reading order.** Parts A, B and C were written from the frames alone. The prior readings (`kirra-reference.md`,
the movement map) were opened only after, and their comparison is the last section.

## The shot, the ride and the clock

- **The shot** runs from a cut at about **65.9 s** to a cut at **73.5167 s** (frame difference 56.6 at 65.9 and 48.8 at
  73.5167, against about 9–23 inside the shot; last rider frame **73.50**, ±1 frame). A different camera shows another
  surfer before 65.9 and empty water after 73.5167. So **the ride is shown in full from the paddle, but its end is the
  editor's cut, not the rider's**: he is still standing and moving at the cut.
- **The ride's beats** (player clock, ±0.05 s unless marked): prone paddle 65.9–68.0; pop-up 68.05–68.65; first
  standing stretch 68.65–69.2; turn 1 69.2–70.0; turn 2 70.0–71.2; top (lip) work 71.2–72.0; low squat and lunge
  72.2–72.8; rising and sliding 72.9–73.5.
- **Camera.** A close water-level follow camera (a person or pole, a few metres from the rider). It moves **every shot**:
  in front and left of the rider at 68.0, behind him from 68.6, behind and above at 70.0–70.7, in front and level
  at 71.5–72.8, behind again at 73.0–73.5. The rider is **330–650 px tall** in the 2560×1440 source depending on the shot
  (estimate ±15 %), because the lens is 2–4 m away and moving.
- **Frame grid (method: seek on a 1/120 s grid, mean absolute difference of a 256×144 copy against the previous
  seek).** From 70.000 to 70.242 every second seek is an exact duplicate (0.00) and every other seek differs by
  **8.9–9.9 of 255**; no distinct frame was ever identical to its neighbour. So the stream has **a new picture every
  1/60 s: a true 60 fps grid**, not a 30 fps capture repeated. (`requestVideoFrameCallback` fired only once a second in
  the hidden pane, so it was not used; its `presentedFrames` counter did rise by 60 per media second.)
- **Slow-motion factor: could not be found.** Nothing on screen gives real time (no wave of known period, no clock).
  The pop-up takes **about 0.6 s** from the first push-up frame to standing, which is a real-time figure for a pop-up,
  and nothing looks slowed or sped. **Treated as 1.0×, unverified.**

## Part A — what the body does

### A.1 The paddle (65.9–68.0)

Prone, chest up on the deck, head up looking forward, **alternate arm strokes**: 66.2 one arm reaching and in the
water with the head up; 66.8 both hands forward, one arm just entering; 67.1 an arm recovering high over the back with
the hand open. Three strokes' worth of phases are visible in the four frames read at 0.3 s steps. **The stroke rate was
not counted**: the read had 0.3 s steps there, which is coarser than a stroke. The legs lie flat and trail.

### A.2 The pop-up (68.05–68.65), the only transition seen from the front

Read at 0.05–0.1 s steps, camera in front-left, hidden by spray from the waist down (the board is not visible, so no
foot is seen to land).

| t, s | what the body does |
|---|---|
| 67.9–68.0 | still prone, chest lifting, one arm planted |
| 68.1 | chest higher, back arched, arms nearly straight (the push-up's top) |
| 68.2 | **full push-up**: arms straight, trunk a plank above the deck, hips high, hind end up |
| 68.25 | knees come under, **hips still high**, back near horizontal, hands still on the deck |
| 68.30–68.40 | the feet are under him; torso **still near horizontal, head low, both hands on the rails**, a deep crouch (the lowest of the ride's entry) |
| 68.45–68.5 | hands come off, the torso lifts to roughly 45° from horizontal while the knees are still deeply bent |
| 68.6 (camera now behind) | **upright**, torso about vertical, knees flexed, arms low and out |
| 68.7 | upright, arms out about 30° from the trunk, legs flexed |

- **Duration:** about **0.6 s ±0.1 s** from the first push-up frame (68.05) to upright (68.65), by the player's clock.
- **Order:** arms push first, hips stay **high** while the knees come under (68.2–68.25), then the **torso drops into
  the crouch as the feet land** (68.3–68.4), **hands leave the board last** (about 68.45–68.5), then the whole body rises.
  So the sequence is push → feet in → hands off → rise, and the hands are on the board for roughly **0.15–0.2 s after
  the feet are under him**.
- **Weight fore and aft:** cannot be read (spray covers the board).

### A.3 The channels through the ride

**Leg depth.** The legs can be read at 1:1 on only three frames (72.2, 72.4, 72.6), and the leg chain is
**inadmissible on all three** (thigh/shin ratio **1.49** at 72.4, ±0.2, and the shin hidden or pointed at the lens at
72.2 and 72.6, against the 1.0–1.1 the gate needs). So **no leg-chain figure and no knee angle is given.**
The second ruler, hip-above-deck ÷ head-length (head length is cap-top to chin), is used where the lens is near head height
(horizon crossing the rider at about head height at 72.2 and 72.4):

| t, s | hip above deck, in head-lengths | as % of straight-legged standing hip height (stature 7.5 head-lengths, hip 0.53 of it = about 4.0 head-lengths) | ± | note |
|---|---|---|---|---|
| 72.2 | 1.1–1.4 | **28–35 %** | ±12 | deep squat, hips about a hand's width above the deck |
| 72.4 | 2.3–2.4 | **58–60 %** | ±12 | lunge, front thigh near horizontal |
| 72.6 | not measured (head clipped by the frame) | — | — | wide stance, trunk folded, hips well above the deck |

The denominator is the **straight-legged** standing hip height, and the board's deck is tilted on a face, so "deck level"
is approximate. These are **two single frames 0.2 s apart**, which is how fast the depth changes: **about 30 points
in 0.2 s**.
Every other frame's depth is a **visual call**, given as a band only:

- **68.8–69.1 and 73.0–73.4, seen from behind:** legs nearly straight (visual call; behind-view, no ruler). **Tall.**
- **69.5–69.6 and 70.2–70.6:** hips low, knees deeply bent, **a deep squat** (visual call).
- **70.8–71.2:** legs extending as the body climbs, then nearly straight at 71.1–71.2 (visual call).

**Trunk fold** (hip to shoulder-joint line against vertical, forward = positive; estimates):

| t, s | trunk | ± | view |
|---|---|---|---|
| 68.2–68.4 | 80–90° (near horizontal) | ±10 | front-left; pop-up |
| 68.8–68.9 | 15–25° forward | ±15 | from behind: **foreshortened, reported as present only** |
| 70.4 | strongly folded, back near the deck's plane | — | above and behind: **no angle given** |
| 72.2 | **15–20°** forward | ±10 | near front-on; upright torso over a deep squat |
| 72.4 | **55–60°** forward | ±10 (3/4 view, so likely a minimum) | the lunge |
| 72.6 | **45–50°** | ±12 | head clipped; trunk folded over the front knee |

So **trunk fold and leg depth move on different clocks**: at 72.2 the legs are at their deepest (28–35 %) and the trunk is
nearly upright (15–20°); 0.2 s later the hips have come up to about 60 % and the trunk folds to 55–60°.

**Arm carriage** (independent of both):

- 68.6–69.1: arms low and out about 30° from the trunk, relaxed.
- **69.6–69.8: one arm thrown wide and low, the other back at the hip** (the near arm reaching away from the body).
- 70.4–70.7: **the lower, front arm hangs and reaches toward the water**; at 70.6–70.7 the hand is at the surface on the inside
  of the turn; the other arm is behind.
- **71.0–71.2:** both arms **wide**, one forward, one out behind (about 150–180° apart in the frame).
- **71.7–71.8: both arms horizontal, spread**, a span of about five head-lengths (estimate), with the torso upright and the
  head over the hips.
- 72.0: one arm **raised above the head**, the other forward.
- 72.2–72.4: front arm **extended forward horizontally**, rear arm behind and lower.
- 72.6: leading hand **dropped to the water / board nose**, trailing arm up behind.
- 73.0–73.4: arms bent and hanging, one hand near the hip.

So the arms take **at least eight different carriages in 5 s**, and no carriage matches one leg depth: arms spread wide
at 71.75 with legs extended, and also at 69.7 with legs deeply bent.

**Fore-aft hip axis** (read only where the board and both feet are visible):

- **72.2:** feet close together in the frame, the hips about mid-way between them, slightly toward the
  rear foot; weight centred, torso upright.
- **72.4:** the hips are **behind the front foot by about 2.1 head-lengths**, over the rear foot; the front thigh is
  horizontal and the front knee leads: a sit-back lunge with the trunk and the front arm reaching forward.
- **72.6:** feet far apart in the frame (rear foot on the tail and looking light), the hips
  mid-stance, the chest and the leading hand over and ahead of the front knee.
- **70.4:** seen from above and behind, the rear foot sits on the tail pad and the front foot mid-board; the hips look to be
  **over the rear foot**; the trunk is thrown forward over the front hip. **Weight placement from this angle is not
  separable** (hips above the deck project forward).

**Stance width: NOT established, and withdrawn.** The apparent change (feet 2.8 head-lengths apart at 72.2, about 5 at
72.6) was first read as a rider's change. It is not safe: the lens moves closer and the board turns from a three-quarter to a
broadside view between the two frames (the board's visible length roughly doubles), so a distance measured in head-lengths
changes with the camera alone. In board-lengths neither frame can be read (the board's far end is cut off or hidden by foam).
**So this read does not show the feet moving.** The hips are seen moving from over the rear foot (72.4) to mid-stance (72.6).

### A.4 The turns, in four beats (0.1 s steps; the order of events inside 0.1 s is not resolved)

**Turn 1 (about 69.2–70.0).** Camera behind.

- **Entry (69.2–69.3):** from an upright stance with almost straight legs and a vertical back (68.9–69.2), the **torso begins
  to lean forward and the trailing arm drifts out**; the board is pointing to the left of the frame.
- **Load (69.4–69.6):** knees bend, **hips go back and low**, the trunk folds forward over a deep squat; the rear leg
  is out to the side (heel side). **The shoulders open toward the lens** (69.6–69.7).
- **Peak (69.6–69.8):** deepest. The trunk is turned (shoulders near square to the lens while the board points away), one arm
  thrown wide and low.
- **Exit (69.9–70.0):** the body comes up to a near-upright stance, **a hand on the hip**, legs bent less, arms
  closer to the body.
- **Lead / follow (±0.1 s):** the trunk and the arm move before the legs; the legs finish the rise last.

**Turn 2 (about 70.0–71.2).** Camera above and behind, so the board's deck is visible; the board goes from flat to
steeply on its edge.

- **Entry (70.0–70.2):** the board is flat with its deck to the lens; the rider is crouched (hips low over the rear foot,
  the trunk upright to 30° ±15°) and starts to lower.
- **Load (70.3–70.5):** deepest crouch of the turn; the **trunk is folded far forward over the front hip, the front arm
  hangs low, the head leads**; the rear foot is on the tail pad, the front foot mid-board; the board is still flat.
- **Peak (70.5–70.7):** the board **rolls steeply onto a rail** (its deck faces the lens and stands near vertical in the
  frame; the frame's tilt is the lens's own, so no bank angle is given); the **front hand reaches the water on the inside**
  (70.6–70.7); the trunk is still folded, the other arm swings back.
- **Exit (70.8–71.2):** the body **extends upward first at the trunk and arms** (70.8–70.9: the torso rises and both arms
  open), the **rear leg and the rear foot stay bent on the tail for another 0.1–0.2 s** (70.9), and by 71.1 the legs are
  nearly straight and the arms are spread wide as he reaches the top of the face.
- **So the exit leads with the upper body and the arms; the legs lag.**

**Top and re-entry (71.2–72.0).** At 71.2 the board stands nearly vertical at the lip with the rider very small
and high; 71.3 the board is turning back under him; 71.4 the board is flat and spraying, the rider **hunched
low with the torso turned**; 71.5–71.8 he is upright and **arms wide**, the board flat under him and a plume behind it;
72.0 he is deep again with one arm up.
The **tall, wide-armed stand at 71.7–71.8 comes immediately after the hunched, low contact at 71.4–71.5** (about 0.25 s later).

**Low squat and lunge (72.2–72.8).** The board lies flat across the face, side-on to the lens:
72.2 deepest squat (28–35 %), trunk upright, feet close; 72.4 hips come up to about 60 % and the trunk folds forward to
55–60° with the front arm out; 72.6 feet far apart in the frame, trunk folded, leading hand low at the board nose;
72.8 the hips are up again and the shoulders have turned toward the lens.

**Exit / ending (72.9–73.5).** Legs extend to nearly straight at 73.0–73.4 (seen from behind), the board slips across and
away to the left in the frame, arms bent, then the cut.

### A.5 Repeated things, with counts

- **Deep squats** (hips low, knees deeply bent): **3**, at about 69.5–69.7, 70.2–70.6 and 72.2–72.6. Each is followed within
  0.5–0.7 s by a visibly taller stance. **Hold time at the deepest: about 0.2–0.4 s each** (visual, ±0.1).
- **Tall stands** (legs nearly straight): at **68.8–69.2, about 71.1–71.2 and 73.0–73.4**: **3** (the 69.9 stand is partial).
  Gaps between tall peaks: **about 2.4 s, then 2.0 s** (68.9 → about 71.15 → about 73.2), with deep spikes between them.
- **Deep → tall time:** 69.6 → 69.9 (about 0.3 s, partial), 70.5 → 71.1 (about 0.6 s), 72.2 → 73.0 (about 0.8 s).
- **Arms spread wide and level:** at least **3** (69.7, 71.0–71.1, 71.7–71.8).
- **A hand to the water or the board:** **2** (70.6–70.7 inside hand; 72.6 leading hand).
- **Pumping:** no repeated down-up on a straight line was seen; every deep dip belongs to a turn.

## Part B — mapping to the game

The game's stances: Tall, Crouch (shipped at 66 %), Compress (55 %), Snap, and the opt-in tube tuck (35–50 %).
The moves: trim, drop-in, bottom turn, carve, cutback, snap, pump, tube ride. Read from `AttachedRider.ts` (pop-up:
`PUSH_TIME` 0.72 s + `LANDING_TIME` 0.48 s, then `SETTLE_TIME` 0.8 s) and the drawn rig (`HumanoidRig.ts`: a chest-then-hips
twist cascade, and an inside hand reaching for the water on the low rail).

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| Prone paddle, alternate strokes, head up | prone / paddle | **Have it** (not compared: no stroke count) |
| Pop-up in **about 0.6 s**: arms straight, **hips stay high while knees come under, hands stay on the rails about 0.15–0.2 s after the feet land**, then upright | pop-up (1.2 s of push + landing, then a 0.8 s settle) | **Partly**: the game's is about twice as slow; one rider |
| Landing crouch with torso **near horizontal and head low** at the feet-in moment | pop-up landing crouch | **Partly**: the landing load is modelled, a horizontal trunk is not read |
| Upright stand with nearly straight legs, arms low and out | Tall | **Have it** (behind-view, so no depth rung) |
| **Arms spread wide and level**, 3+ times, with legs extended (71.0, 71.75) and also with legs deeply bent (69.7) | the arm's carriage; the project's own reference hangs the free arms "relaxed, never spread" (`stanceArms.test.ts`) | **Not at all**: arm carriage is not a free channel; the rider spreads wide, in both extended and deep stances |
| **Arm raised above the head** (72.0), and a **hand on the hip** (69.9, 73.4) | arms | **Not at all** |
| **Deep squat with an upright trunk (15–20°)** (72.2, 28–35 % ±12) | the tube tuck rung (35–50 %), opt-in `?snapDepth=deep` | **Partly**: depth exists as a switch; **the upright trunk over the deepest legs does not**: the game has one leg spring |
| **Lunge, hips up to 60 %, trunk folds to 55–60°, front arm out, hips behind the front foot** (72.4), 0.2 s after the squat | Compress, Snap | **Not at all**: the trunk folds as the legs rise, a **crossover of the two channels** |
| **Trunk folded far over the front hip with the front hand near or at the water, hips low and over the rear foot** (70.4–70.7) | Compress at a turn's base, with the drawn inside hand | **Partly**: the drawn hand-to-water exists; the trunk fold is not independent of the legs |
| **Shoulders open toward the lens while the board points away; hand thrown wide** (69.6–69.8) | the twist cascade (chest leads, hips follow) | **Partly**: the drawn twist exists; not tied to a held, reached arm |
| **Body extends upward at the trunk and arms first, rear leg stays bent on the tail 0.1–0.2 s longer** (70.8–71.1) | turn exit | **Not at all**: the game's legs and trunk rise on one spring |
| **Board rolls steeply onto a rail while the rider is deepest** (70.5–70.7) | bottom turn / carve | **Have it** as a move, no feel match claimed |
| **Hunched contact at the lip, then tall wide-armed stand 0.25 s later** (71.4 → 71.75) | snap / top turn | **Partly**: Snap exists as a hold; the hunch-then-extend reversal is the same speed as the turn |
| **Three tall → deep → tall cycles in 5 s**, each deep hold **0.2–0.4 s**, tall gaps 2.0–2.4 s | the stance ladder's deep spike | **Partly**: spikes ≤0.7 s exist in the earlier clips; this one repeats them with arms and trunk varying |
| **Board flat and sliding across the face while the rider rises to straight legs** (73.0–73.4) | trim in whitewater / ride-out | **Partly**: trim exists; the slip is the board's, not read |
| **Weight fore and aft by hip position along the stance** (over rear at 72.4, mid at 72.2 and 72.6) | none (one leg spring, a point mass) | **Not at all** (as in clips 7 and Kirra) |

## Part C — what could not be seen

- **Source:** 2560×1440 (`hd1440`, pinned with `setPlaybackQualityRange`; `hd2160` is offered and was not used). Measured at
  an 800×640 viewport with a 1:1 source crop (800×600) for the single frames; the 0.5× quads (1200×900 source crops into
  400×300) and the 0.33× survey sheets were used to find moments only, and **no angle is taken from them**.
- **Rider height:** **330–650 px** in the source depending on the shot (the camera is close and moving). At 72.2 and
  72.4 (1:1) the head length is about 50–62 px and the crouched rider about 340 px tall.
- **Accepted windows:** 72.2, 72.4 (hip-above-deck ruler, level lens, ±12 points; trunk fold ±10°); 72.6 (trunk only); the
  0.5× quads for 67.9–73.5 for sequence and arm carriage; the pop-up 68.05–68.65 for order and duration.
- **Refused windows and why:**
  - **Leg chain, all frames:** thigh/shin ratio 1.49 (72.4), shin hidden or pointing at the lens (72.2, 72.6): projection
    and occlusion. **No knee angle is given anywhere.**
  - **Hip-above-deck at 70.4 and the behind-view frames (68.8–69.9, 73.0–73.4):** the lens is raised or behind the rider, where
    the ruler contains the fold and is unsafe; depth there is a visual call only.
  - **Trunk angles from behind (68.8–70.0, 73.0–73.4):** foreshortened; reported as present, no angle (68.8–68.9 gets a loose 15–25° ±15 only).
  - **Pop-up weight fore and aft, foot placement, hip height:** hidden by spray from the waist down (68.0–68.5).
  - **Paddle stroke rate:** sampled at 0.3 s, coarser than a stroke.
  - **Frame order inside 0.1 s** (which of arm, trunk or hip moves first): not resolved; the 0.1 s steps are 6 frames, and
    the read did not go to the 1/60 s grid inside the turns.
  - **Slow-motion factor:** not found (see above).
  - **Turn direction (frontside or backside) and the rider's stance (regular or goofy):** not determined from behind-views.
- **By-product, the deck's roll against the horizon: refused.** The horizon is in many frames, but the camera is a moving
  hand-held or pole camera that rolls and tilts on its own, the wave face is itself tilted, and in the one stretch where the deck is
  clearly visible (70.0–70.7) the camera looks down on it, so the board's outline is a perspective view, not a roll.
  A 2D line angle against the horizon would not be a bank angle, and the error could not be bounded.

## Comparison with prior readings (read after Part A)

Leading with disagreement. Both priors were opened only after Parts A–C were written; nothing above was changed by them
except the withdrawn stance-width claim, which the movement map's "the feet never move while standing" made me re-test.

**Disagreements**

1. **Arms.** Kirra: arms stay at or below shoulder height until the final hit and "track the trunk rotation, not
   independently". Here: arms **level and wide at 71.0 and 71.75**, **one overhead at 72.0**, a hand on the hip at 69.9 and
   73.4, and an arm that reaches out while the other is behind (69.7, 72.4), in turns that are not the final hit. The movement map
   agrees with this clip rather than with Kirra (the two arms do different jobs; an overhead arm is a turn's gesture).
2. **Exit order of a turn.** The map's bottom-turn step 5 says the trunk can stay folded 60–70° for 0.4 s after the board has
   come round, with the legs extending. Here, in turn 2's exit (70.8–71.1), **the trunk and arms open first and the rear leg
   stays bent on the tail longer** (0.1–0.2 s ±0.1). Different move (a rail-up climb to the lip, not a flat bottom turn),
   0.1 s frames, so this is a possible contradiction, not a settled one.
3. **Weight aft.** Kirra: weight biased to the back foot at the loaded part of every turn. Here at 72.4 the hips are behind the
   front foot (agrees), but at 70.4 the trunk is thrown **forward over the front hip** with the front hand at the water and at
   72.6 the chest and hand are ahead of the front knee (disagree, although 70.4 is seen from above and behind).
4. **Depth held.** Kirra's low phases are 1.5–2 video seconds of slowed film at hips about 50–70 %. This clip has **three
   dips of 0.2–0.4 s** (visual) and one measured 28–35 % ±12 at 72.2, which is at or below the ladder's tube-tuck band,
   in an open-face turn. The ladder's "0.25–0.7 s spikes" fit; "none has held below 65 % for over a second" holds here too.
5. **Pop-up speed.** About 0.6 s ±0.1 here, against the movement map's "about 0.4 to 1 s" (consistent) and the game's 1.2 s
   (+0.8 s settle). The map's clip 30a shows "a crouch walk-up" with the trunk 30–40° after the feet; here the trunk is
   near horizontal at the feet-in moment (68.3–68.4), then upright within about 0.25 s: **faster rise than clip 30a**.
6. **Feet.** The map: feet never move while standing (0 steps in six clips). This read neither confirms nor contradicts: no
   step was seen, but the stance-width change that looked like one is a camera effect (see A.3).

**Agreement:** the tall → low → tall cycle inside a turn (Kirra §1, §5); the lead arm reaching toward the water on the inside of
a turn (map, bottom turn step 3; Kirra's lead arm); head parked low and trunk near horizontal at the landing (map, pop-up
step 5 and clip 6); and a hand placed on the board until just after the feet are under (map, step 2).

## The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 01:43 UTC)

I checked the read on fresh frames in my own tab at hd1440 (2560×1440). Every frame was stamped, and each requested time equalled the time reached. A pre-roll ad was skipped before any frame was taken.
- **At 1:1, on a 25 px grid:** 72.2, 72.4 and 72.6, the three frames every depth and fold figure rests on.
- **The frame grid:** 14 seeks on a 1/120 s grid from 72.0, each differenced on a 256×144 copy.
- **On survey tiles** (used only to find moments):
  - the arm carriages at 69.7, 69.9, 70.65, 71.75, 72.0 and 73.4;
  - the pop-up at 0.05 s steps, 68.20–68.60.

**Confirmed.**
- **The frame grid.** Every other 1/120 s step is an exact duplicate (difference 0.00), and every 1/60 s step differs by 8.3–8.7 of 255. A new picture arrives every 1/60 s, as the read says.
- **The arms**, on survey tiles:
  - a hand at the water on the inside of the turn (70.65);
  - both arms spread level (71.75);
  - one arm above the head (72.0);
  - a hand at or near the hip (69.9, 73.4).
- **72.4:**
  - the hip about 2.3 head-lengths above the deck, about 58 % of the straight-legged hip by the read's own denominator;
  - the trunk 50–61° from vertical, depending on the landmark (neck base or shoulder joint, each to the hip joint).

  Both agree with the read.
- **The pop-up's order and length.**
  1. Arms straight, hips high (68.20–68.25).
  2. The legs swing in (68.25–68.30).
  3. A crouch with the back near flat and the hands low (68.30–68.45).
  4. The rise (68.50–68.60).

  That is about 0.55–0.6 s from the push to standing. Spray hides whether the hands are still on the board after the feet land; they stay low near the deck until about 68.45–68.55.
- **The game's pop-up** is `PUSH_TIME` 0.72 s + `LANDING_TIME` 0.48 s, then `SETTLE_TIME` 0.8 s (`src/physics/AttachedRider.ts` lines 1798–1800 on `claude/ride-everything`), as the read cites.

**Corrected.**
- **72.2's depth.** The read's 1.1–1.4 head-lengths matches the lowest point of the seat. The hip joint sits higher: where the two thighs meet the pelvis, I read about 1.5–1.7 head-lengths, about 38–42 %.
  - Quote 72.2 as **about 30–45 %**: clearly deeper than Compress, in or just below the tube-tuck band. No rung is named.
  - The rise to 72.4 becomes **about 15–30 points in 0.2 s**, not 30.
- **72.2's view and trunk.** The face is hidden under the cap, and the back of the head and the hair face the lens. So the view is from the side and behind, not near front-on.
  - The trunk reads 20–29° (landmarks as above), and the fold may be foreshortened.
  - Quote it as "a fold of at least about 20°", not "upright".
- **72.6 can be measured.** In the source frame the head is whole (the cap's top at source row about 408); only the read's crop cut it off.
  - The trunk reads 55–70° there, against the read's 45–50°.
  - The hips are high, about 3.4 head-lengths by eye. That figure cannot be quoted: the lens is close, and the front foot is nearer to it than the hips are.

**The read's main finding survives, and is stronger.** From 72.2 to 72.6:
- the legs straighten from the deepest squat toward a nearly tall stance;
- the trunk folds from about 20–30° to 55–70°;
- the leading hand reaches to the nose.

The trunk hinges at the hips while the legs extend. The game cannot make that crossover: it has one leg spring, and its trunk follows that spring.

**Codex's notes, read after this document was pushed** (`codex/clip-candidates`, `codex-candidates.md`, the "Follow-up" section):
- **Codex proposed this window as a lead for the board's roll,** with the deck and the horizon in view together (70.00–70.75). It was not proposed as a body read.
  - Codex also wrote that "the camera looks downward on the crouched rider".
  - The read refused the roll for the same reason: the lens looks down on the deck, and the camera rolls on its own.
  - The two agree: no roll rate comes from this clip.
- **Codex decoded 120 distinct frames in 2 s,** which agrees with the 60 fps grid.
- **Codex reports that the uploader's description names a 4K/60 SuperView capture and an edited production.**
  - SuperView stretches the edges of the picture. A head-length and a hip height measured at different places in the frame therefore use different scales. In the three depth frames the rider is near the middle of the frame, which limits the error but does not remove it.
  - "Edited" leaves the slow-motion factor unverified, as the read says. The pop-up's 0.55–0.6 s is a plausible real-time figure, and nothing more.
- **Not read here:** Codex's second rider in the same video (bare legs, 03:07.75–03:09.75).

**What clip 35 adds to the movement map** (to be merged with the later clips):
1. **The arms move as a channel of their own.** There are at least eight carriages in 5 s (the read's count; six checked here), and none is tied to the leg depth: arms wide with the legs extended (71.75) and with them deeply bent (69.7).
2. **The trunk hinges at the hips while the legs extend** (72.2 → 72.6). The depth changes by about 15–30 points in 0.2 s.
3. **The pop-up is fast:** about 0.55–0.6 s (push, legs swing in, a flat-backed crouch, rise). The game takes 1.2 s plus a 0.8 s settle.
4. **Tall, deep, tall, repeated:** three deep squats in about 5 s, each followed by a rise within about 0.3–0.8 s. These are the read's counts; I checked the squat at 72.2 and the deep fold at 70.65.
5. **A possible order at a turn's exit,** from one turn in 0.1 s samples and not settled: the trunk and the arms open first, and the rear leg stays bent 0.1–0.2 s longer.

**Still open:**
- the slow-motion factor;
- any knee angle or leg-chain figure (refused on every frame);
- whether the feet move (the read does not show it).
