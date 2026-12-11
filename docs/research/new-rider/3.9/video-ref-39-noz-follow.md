# Clip 39: Surfing With Noz, "POV SURFING FOLLOW CAMS | MASSIVE AIRS & TURNS!" (window 299.8-301.05 s)

Read 2026-12-11 (about 02:35 UTC) by a Sonnet 5.5 footage reader, branch `claude/video-ref-39` cut from `claude/the-record` 8e6baff1. Evidence only, no `src/` change. Blind: none of the Codex notes or other clip documents were read before this was written. The rider is not named.

Every pixel-derived number is an **estimate**, marked "est." with its +/-. Times are the player's own clock (`video.currentTime`, media seconds). Every frame carries a `req t / got t` stamp; no frame used here had the two disagree.

**Tab used:** `seed` (the tab the pane opened for this read; claimed and passed explicitly on every call). Viewport 800x640, reset to desktop at the end.

## 0. Source and what was read

- Video 497.2 s long, **2560x1440 (hd1440 forced with `setPlaybackQualityRange`)**. Player offered hd1440 as its ceiling.
- Frame grid: **true 60 pictures a second**, measured by seeking on a 1/120 s grid from 300.000 s and differencing a 256x144 copy against the previous step. The diffs ran 0,0,0,13,12,0,12,0,0,12,13,0,12,... : three new pictures in every six 1/120 s steps (0.05 s), the rest exact duplicates. A 30-per-second stream would give one change in four steps. Data: `video-ref-39/helpers.js` header comment.
- Slow-motion factor: **not found.** Title and description do not say; the page text shows no slow-motion label. The spray and the board's fall look like ordinary time, but I did not measure a gravity or wave-speed check, so I give no factor. Times below are media seconds; treat real time as equal to media time only as an unverified assumption.
- Rider size: about **745 px tall (est. +/-40)** in the 2560x1440 source at 299.8-300.2 (close wide lens; head to feet, shoes included). Rider wears a black full wetsuit, bare feet.
- Camera: a follow cam on the filmer's own board (the filmer's nose is in view at 294.5-297.0). The lens is wide, close, low and **behind the rider, roughly 3/4 rear, and it rolls and pans by itself.** In the window the rider is about 2-3 m ahead.
- Tools: helpers are in `docs/research/new-rider/3.9/video-ref-39/helpers.js` (overlay canvas, stamped sheets, crop frames, grid test). Re-run by pasting into the page's `javascript_tool`.

## 1. The shots and the ride

| Media time | What |
|---|---|
| 287-292.0 | previous shot (walk down the beach, a ride at the shore), not read |
| ~292.1-294.4 | cut to a paddle-out POV (surfers far off) |
| 294.5-297.0 | the filmer takes a wave: his own nose in view, rider ahead not yet in frame |
| **297.1-~307.5** | **the ride read: one black-wetsuit rider on a white board, enters the frame from the right at 297.1 over the top of the wave, then rides toward the beach.** Continuous, no cut seen in a 0.1-0.15 s sheet through the first 3.3 s and 0.25-0.3 s after; I did not prove there is no cut after 304 (0.3 s steps) but the same rider, board and light continue to ~307.4 |
| ~308.0 | new shot (paddling POV, the filmer's arm), a cut |

The start of his ride (take-off, first turn) is **not in view**: he appears already low and moving at 297.1. So there is no take-off to read.

## 2. Part A: what the body does

### 2.1 The window as one event (299.8-301.5), frames at 0.05 s

View: **3/4 rear at 299.8-300.55 (back and one flank toward the lens), then more side-on from about 300.65 as the camera swings, then frontal-ish/rear again at 301.2-301.45.** Left and right below are the **viewer's** left and right; the board's nose points to the viewer's left, so the viewer-left leg is the front foot (the rider is a regular footer if he faces away from the lens, **inferred from the board's direction, not seen**).

Beats of the one move (a vertical re-entry off the lip, with a fold before it):

| Beat | Frames (media s) | Leg depth | Trunk fold | Viewer-left arm | Viewer-right arm | Fore-aft / board |
|---|---|---|---|---|---|---|
| Approach (trim) | 298.6-299.8: stands tall, stance widening from 298.9; | both legs near straight to slightly bent, hips high | upright, slight lean | hangs, loose | hangs, loose | feet apart; at 299.8-300.2 **feet about 0.5 stature apart (est. +/-0.1)** |
| Hold, entry just before | 299.8-300.20 (full frames 299.8, 300.0) | **Tall band** (visual; legs near straight from behind) | upright, shoulders about level | forearm hangs in front of the thigh, hand open | **akimbo: elbow out and back, hand at the hip** | weight level, board flat |
| Entry | **last upright frame 300.20-300.25; first folded frame 300.30** | begins to bend (viewer-left knee first) | head dips, shoulders start to turn toward the wave | drops back and down | swings out behind, palm open (300.30-300.40) | hips push **back toward the lens**, chest forward |
| Load / fold peak | 300.40-300.45 (1:1-ish frame 300.40) | knees bent; viewer-left knee forward, near-horizontal thigh (est.); **mid band, not measured** | **deep fold: trunk near horizontal in the picture, but seen from behind so foreshortened; fold present, no angle** | hidden by trunk | extended out and behind, hand open | hips back, shoulders over the front foot, head low and turned toward the face |
| Arm throw | 300.45-300.70 | stays bent | folded, twisting toward the face | **swings up overhead, fully up by 300.55-300.70** | trails low behind | board tail begins to kick up and lift at 300.60-300.70 |
| Peak (board rising) | 300.75-301.0 (1:1 frame 300.80, side-on) | **front knee flexed; leg chain about 0.74 (est. +/-0.10), thigh/shin 0.96, admissible; hip landmark uncertain in a black suit** | **forward lean about 35 deg from vertical (est. +/-10)** | comes down across the chest at 300.80, then **extends horizontal at shoulder height by 300.90-301.0** | trails behind, low | board goes steeply up the face; **both feet still on the deck** (the traction pad is seen at 300.80 and 301.10) |
| Top | 301.05-301.20 | legs bent, hips under the shoulders | upright-ish, head over the board | out wide, level | out wide, trailing | **board near vertical, nose up, from about 300.95 to 301.20 (est. +/-0.05)**; body above and behind it |
| Exit / landing | 301.25-301.45 | squats over the board | forward, shoulders level | spread wide at shoulder height | spread wide at shoulder height | board comes round flat, tail first into the foam at about 301.30; rider squared over it, **arms stay spread through 301.45** |

**Order inside the move (what leads, what follows).** The **head and trunk fold first (300.30-300.45), the arm goes up second (300.45-300.55), the board's tail lifts third (300.60-300.70), and the board reaches vertical last (about 300.95)**, about **0.5-0.65 s after the first fold frame and 0.4-0.5 s after the arm is up.** The shoulders turn toward the wave before the board does. (Estimates from 0.05 s frames, so +/-0.05 s each. A two-way bracket: last frame with the board flat 300.50, first with the tail visibly raised 300.60.)

**Upper body versus legs at the same moment.** At the fold peak (300.40-300.45) the legs are bent but the trunk's fold is the larger change; the trunk goes from upright to near horizontal in about 0.15-0.2 s (frames 300.25 to 300.45) while the knees move less. This is the same "depth in the trunk, not in the legs" split earlier reads found.

**The arms are independent of the trunk.** One arm is akimbo while the other hangs (299.8-300.2); both then go to different places in the fold (one out behind, one hidden), then one overhead while the other trails, then both extended wide and level in the landing. They never move as a pair until 301.2-301.45.

**Exit.** After landing, 301.5-302.1: a **deep low crouch in white water** (hips low, trunk folded and turned, arms hanging forward), then he **rises in about 0.3 s (302.1 to 302.4 est.)** and stands tall with a wide stance at 302.55-302.7. The deep crouch is held from about 301.55 to 302.15 (about 0.6 s, est. +/-0.1), the longest low hold in this ride; it is a landing absorption in foam, not a bottom-turn crouch.

### 2.2 The rest of the ride, shorter

- **Lead-in (297.1-299.8).** Enters low and folded at 297.1-297.7 (head down, trunk near horizontal, arms in), then rises over 297.8-298.5 into a standing trim. 298.6-299.8: standing, one hand (viewer-right) dropping as the stance widens; the board stays low in the face.
- **Move 2 (about 302.9-303.6).** Another vertical board: the board is nose-up with the rider folded forward at 303.03-303.19, then hidden by spray at 303.27-303.35. Mostly occluded: the body channels are **not readable**. At 303.85 the rider has arms spread wide above a board that is lower than he is, and by 304.1 he is far off (the camera fell behind).
- **Move 3 (about 305.0-305.6), only seen at a distance:** a lip hit with the arms out at 305.3-305.6. Too small to read.
- **After 305.9** the camera turns to the beach and the rider fades into white water by 307.4.
- **Count: three vertical board events in about 8.5 s (300.5-301.3, ~303.0-303.3, ~305.0-305.6).** Only the first is readable in the body; counts for the second and third are from the board and arms only.

## 3. Part B: mapping onto the game

**What I read of the game.** `docs/research/new-rider/3.5/stance-frame.md` in full (hip ladder 75-95 Tall 89 %, Crouch 66 %, Compress 55 %, tuck 35-50 %), the Snap section of `src/physics/AttachedRider.ts` (the Snap, TWIST_RANGE shoulders-first, SNAP_DEPTH, TRIM_SHIFT comments, the arms are the paddle arms), and the movement map's section list and its "Top turn and re-entry" section header. **I did not read `how-the-surfer-moves.html`: it is not in this worktree.** I did not read the arms/stance drawing code beyond a grep for "arm". Hip percentages are **not given** in this read: a rear view with a close wide lens and a black suit allows no head-length or waistband ruler (see Part C), so depths are bands.

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| Tall, wide stance (feet about 0.5 stature apart), trim, loose arms (one akimbo) | Tall, trim | **Partly.** Tall exists; the game draws one stance width and has no independent arm carriage |
| Fold the trunk deep (to near horizontal) with the legs only moderately bent, hips back, before the board moves | Compress / Snap | **Partly.** Snap puts hips over the back foot and has Compress depth for the legs, but **a trunk fold much larger than the leg bend, as its own channel, does not exist** |
| Head and shoulders turn toward the wave first, then the arm, then the board (about 0.5 s of lead) | Snap's "shoulders turning first" (TWIST_RANGE) | **Partly.** The shoulders-first twist exists in the physics; the **lead time of about 0.5 s over the board and the arm throw as a separate step** are not in the game |
| One arm swings overhead while the other trails, then both spread wide and level | arms in snap/pump | **Not at all.** The game's arms follow a stroke or a stance; no independent throw, no wide-spread landing arms |
| Board goes steeply up the face to near vertical (about 0.25 s at the top) with both feet on and the trunk leaning forward over it | cutback / snap; the movement map's "top turn and re-entry" | **Partly.** A snap turns the board; the **vertical board, the drop back down tail-first into foam and the rider squatting over it** is not a game move (no drop-in and no re-entry as such) |
| Deep absorbing crouch in foam after landing (about 0.6 s), then back up in about 0.3 s | Compress, tube tuck | **Partly.** The depth exists; the **timing as a landing recovery in whitewater** is not simulated |
| Stance in whitewater, board hidden, rider rises tall and wide | Tall | **Have it** (depth band) |
| Several lip hits in a row (3 in about 8.5 s) | snap | **Partly.** Snap exists; a chain with the board vertical each time does not |
| Arms spread wide at the landing at shoulder height while hips are low | none | **Not at all** (arms never spread in the game's rest or crouch) |

## 4. Part C: what I could not see

- **Resolution and size:** 2560x1440 source; rider about 745 px tall (est. +/-40), the largest of any clip in this series, so pixels were not the limit.
- **Accepted:** the whole window 299.8-301.45 for the sequence and ordering of the channels (0.05 s steps; full frames 299.8 and 300.0 and 300.4, 300.8 at about 0.75x scale); 301.5-302.7 for the landing crouch; the lead-in 297.1-299.8 for the standing trim.
- **Refused:**
  - **Hip percentage and any rung:** the camera is behind and close with a wide lens, the head has no chin, and a black full suit hides the hip joint. I give depth as a visual band (Tall at 299.8-300.25; mid/deep at 300.40-300.45 in the legs; trunk fold deep but not measurable from behind).
  - **Leg chain at 299.8-300.45:** both thighs point at the lens; the knee's bend along the board is hidden. Only 300.80 (side-on) gives an admissible chain (0.74 est., thigh/shin 0.96).
  - **Trunk angle at 300.40-300.45:** foreshortened by a rear view. Fold reported present, no number.
  - **The second and third lip events (302.9-303.6, 305.0-305.6):** spray and distance hide the body.
  - **Slow-motion factor:** not found.
  - **Left/right of the rider's feet and "regular footer":** inferred from the board's direction only.
  - **Deck roll against the horizon (the by-product):** **refused.** The lens looks at the rider from behind, the camera pans and rolls on its own (the horizon tilts differently from frame to frame), and the deck is not seen flat and side-on at any moment; both gates fail.
  - **Between 300.0 and 300.15** there is a screen tear in the lower part of the full frame at 299.8 (partial draw); the crop frames were taken after a settle and are not torn.
- **Ads:** two pre-rolls and a mid-roll appeared; the first sheet's tiles at 293.0-294.6 returned the ad stream (stamp showed 0.000/6.041) and one tile at 295.000 read 293.086; all were discarded.

## 5. Against the prior readings (written after Part A)

- **Kirra (`3.4/kirra-reference.md`): disagrees on the arms.** It reports arms **staying at or below shoulder height until the final vertical hit** and tracking the trunk rotation, with one arm up only at the top. Here **one arm is overhead about 0.4-0.5 s before the board is vertical** (300.55-300.70), while the trunk is still folded, and the **arms move independently of the trunk**, not with it. It agrees that the vertical hit's body is above and behind the board with a head-first lean toward the face, and that a deep low is followed by a tall stance.
- **Movement map "Top turn and re-entry":** it says "often the rear arm is overhead, but how early it goes up is disputed". This read supports "early": up by 0.4-0.5 s before vertical. **Which arm** (lead or rear) is uncertain: the rider's left arm (viewer-left) goes up, and if the board's nose points left he is left-foot-forward, so this would be the **lead** arm, against the map's "rear arm"; I rate this low confidence because the side is inferred, not seen.
- **Agrees with** earlier reads that the depth is carried in the trunk more than in the legs, that the deep crouch is a short spike (here after a landing, about 0.6 s), and that a standing stance returns tall and wide.

## The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 02:40 UTC)

I checked the read on fresh frames in my own tab at hd1440, the player's best. Every frame was stamped, and each requested time equalled the time reached.
- **The frame grid:** 13 seeks on a 1/120 s grid from 300.0 and from 301.0, each differenced on a 256×144 copy.
- **Whole-frame survey tiles:** 300.1–301.6 at 0.1 s.
- **Crops at about 0.23–0.28×:**
  - the window: 299.8, 300.0, 300.25, 300.3, 300.4, 300.5, 300.6, 300.7, 300.8, 300.9, 300.95, 301.05, 301.2 and 301.35;
  - the exit: 301.6, 301.9, 302.15, 302.3, 302.45 and 302.6.
- **300.8 on a 50 px grid,** at 1:1 (the legs) and at 0.67× (the whole rider).

**A method note.** The first grid, taken 180 ms after each seek, showed runs of consecutive changes that no fixed frame rate gives. With 450 ms after each seek, both grids alternate cleanly: an exact duplicate, then a change (12–23 of 255). At 1440p, a frame drawn 180 ms after its seek can still be the previous picture. Future reads at 1440p should wait about 450 ms.

**Confirmed.**
- **The stream:** a true 60 fps, with no slow-motion factor found.
- **The camera:** a close follow cam from a surfer behind the rider, on a wide lens that swings and rolls.
- **The window:**
  - Tall and upright from behind at 299.8–300.25, with a wide stance and the arms bent out at the sides.
  - The fold begins at 300.3.
  - One arm is thrown up and back by 300.5, while the other stays low.
  - The board turns up the face from 300.6.
  - The board is near vertical at 300.95–301.2, and the feet stay on the deck: both are on it at 300.95 and 301.05.
  - He lands with the board flat in the foam and the arms spread wide at shoulder height (301.35).
- **The order:** the fold, then the arm, then the board, then the board vertical, about 0.65 s after the first fold frame.
- **The exit:**
  - a crouch in the foam, 301.6–302.15;
  - a rise, 302.15–302.45;
  - tall with a wide stance by 302.45–302.6.

**Corrected.**
1. **The leg chain at 300.80 is withdrawn.**
   - The frame is not side-on. It is a rear three-quarter view: the back of the head and the left flank face the lens.
   - The visible leg is the rear leg, not the front: its foot is on the tail's traction pad. The front leg is mostly hidden behind it.
   - The visible leg's thigh is foreshortened. With the hip joint placed anywhere from the buttock's crease to the groin, I measure a thigh/shin of about 0.5–0.7. The chain itself comes out at about 0.74–0.79, close to the read's, but it fails the gate.
   - The read's 0.96 would need the hip joint at about the waist.
   - So no leg figure stands from this clip, and the depth stays a visual band.
2. **The 35° lean at 300.80 is withdrawn.** In a rear three-quarter view the in-picture lean mixes the forward lean with the lean toward the face; my landmarks give 45–50° in the picture. No trunk angle stands.
3. **The fold's timing.**
   - In the picture the trunk is at about 45–50° at 300.4–300.5, and near horizontal only at 300.6–300.7.
   - The camera swings from behind toward the side over the same frames, so part of the apparent deepening is the view.
   - So the fold grows over 300.3–300.7. The read's "upright to near horizontal in 0.15–0.2 s (300.25 to 300.45)" is withdrawn.
4. **"Overhead".** The thrown arm is up and back relative to a folded trunk. It points above the head in the picture, not along the body's long axis.

**Codex's notes, read after this document was pushed** (`codex/clip-candidates`, `codex-candidates.md`: the roll-onset table row, and "Closest footage"):
- **The camera:** a "low external follow from a separate surfer", in a "rear/oblique view". That agrees with the camera, and with the correction that 300.8 is not side-on.
- **The stream:** 60 fps, agreeing with the grid.
- **The roll:** Codex proposed the window for the roll's onset, with the horizon to be verified. The read refused the roll, because the camera rolls on its own and the lens is behind; I agree.
- **The sequence:** "the rider shifts down and banks toward the face" at 300.30–300.55, then "the crest masks the right-side view as the rider climbs". This agrees with the fold and the board turning up.

**What clip 39 adds to the movement map** (to be merged with the other clips):
1. **A vertical re-entry built in order:**
   - the trunk folds;
   - one arm is thrown up and back;
   - the board turns up the face and goes near vertical about 0.65 s after the fold begins, with both feet on the deck;
   - he lands with the arms spread wide.
2. **The arms do different things at every beat:** bent out at the sides, then one thrown up while the other stays low, then both wide at the landing. They move as a pair only at the landing.
3. **After the landing,** a crouch in the foam of about 0.5 s, then a rise of about 0.3 s to tall.
4. **Three vertical boards in about 8.5 s** (300.95, about 303 and about 305). Only the first is readable.

**Still open:** every leg figure and trunk angle; which arm is the lead arm; the second and third lip events.
