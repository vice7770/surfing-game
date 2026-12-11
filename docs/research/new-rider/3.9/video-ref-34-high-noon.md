# Clip 34: "High Noon" (Surf Ranch), two water-camera rides read frame by frame

Read 2026-12-11 01:20 UTC by a Sonnet footage reader, blind to the Codex notes on clips 34-40. Source: `https://www.youtube.com/watch?v=7_2cuckjs1M`, title "High Noon | A SURF RANCH Snapt Takeover Starring Ho, Marzo & Coffin" (22:00 long, 1320.58 s). The title names Ho, Marzo and Coffin; **which rider is which is unverified, and the read does not depend on it.** Browser tab used: `tab-1` (every call carried it).

Every pixel-derived figure below is an **estimate**; the +/- is given where one could be. "Hip percentage" in this document would divide by STRAIGHT-LEGGED standing hip height (0.88 m in `stance-frame.md`); in practice **no hip percentage is reported** (section 4), because the lens refused it.

## 0. Method, in what matters

- Stream: `hd1440` accepted by the player, delivered 2560x1440 (`videoWidth` 2560). Measured on a 800x700 viewport with source crops drawn into an overlay canvas, every tile stamped `req t / got t` from `video.currentTime` after a `seeked` event plus 0.25 s. Every sheet's `got` equalled `req` unless noted.
- Frame grid: seeking 346.00-346.39 s on a 0.01 s grid and hashing a 64x36 picture gave changes every 1.67 samples on average (2,1,2,2,1,...), i.e. **a true 60 fps grid**. My steps (0.25 s, 0.3 s, 0.5 s) are 15-30 frames apart; **nothing below resolves anything shorter than about 0.25 s.**
- **Mid-roll ads:** two pre-roll ads (one skipped), then a mid-roll hit between 336 and 1036 s. The stamp caught it on the second window's first sheet (`got 1.707`, `0.000`, `60.081`); that whole sheet was discarded and re-taken after the ad ended and the video was paused. Windows below were taken with `ad:false` and `paused`.
- The pane was reported hidden by `tabs_context`, so I used poll-based seeking (`seeked` + wait), never `requestVideoFrameCallback`.
- The rider finder is a skin-colour centroid on a 160x90 copy; it only places a crop. **No measurement came from a strip.** Crops are fixed-size (1300 source px wide) so the rider's apparent size is not normalised, except the 1:1 frame at 1047.5.
- **Not done:** MediaPipe cross-check (not run, so nothing here is cross-checked), and no silhouette tracer.

## 1. The clips and the rides (what was accepted)

The film is an edit of **one handheld/pole water camera, wide-angle, very close to the rider (often 1-3 m), swinging with him**, and separate long-lens shots from the deck/pier. The same rider (long dark hair, black shorts, rainbow concentric-ring board with an ankle leash) carries both windows.

**Window 1, 05:45.5-05:50.5 (345.5-350.5 s).** Water-cam shot, continuous. Sheets at 0.3 s from 338 to 346.7 s and 0.25 s from 345.5 s show no cut in 339.3-353.0 s. Before 339.2 s the camera is inside spray/whitewater and the rider is seen only as hands and board edges (333.5-339.2 s). At 330 s the shot is a different camera (rider standing, seen from behind) and at 333 a board alone, so **the start of the ride cannot be pinned**: the cam shot begins by about 333.5 s, the rider is first readable at 339.3 s. The ride continues through a tube-like section, deep crouch from 354.0 s, and ends when the lip curtain swallows the lens at about 356.5 s (frames 356.5 and 356.75 show water only). **Read: 339.3-356.0 s (about 16.7 media s), with 333.5-339.2 s occluded.** The window is accepted fully.

**Window 2, 17:25.3-17:27.8 (1045.3-1047.8 s).** Water-cam shot, backlit, continuous from at least 1026 s to about 1049.7 s (whitewater swallows the lens at 1049.0-1049.75). At 1050.25 s a different camera shows the rider far away; it is not the same shot. **Ride bound: starts before 1026 s (not found), the readable cam shot ends about 1049.0 s.** The window is accepted fully; it sits inside a crouch that starts about 1046.0 s and continues to at least 1048.0 s.

**Refused windows.** 333.5-339.2 s: occlusion by spray. 351.0 and 351.5 s: camera directly behind and above the rider (back to lens), so fold and arms are visible but the leg chain is out. 1049.0-1049.75 s: whitewater.

## 2. Part A - what the body does

Camera is a wide-angle close lens at roughly board level, rider 440-560 px tall (head to feet, estimate +/-10 %), so the lens barrel-distorts: **parts of the body nearer the lens look bigger.** All angles are +/-10-15 degrees. Times are the player's clock; **the slow-motion factor was not found** (section 5).

### 2.1 Window 1, the sequence of moves (media seconds)

| t (s) | what the frames show (estimates) |
|---|---|
| 345.5 | Upright but softly flexed, trunk about 15-20 deg forward of vertical, knees only slightly bent, back arm low and behind, front arm low in front. Board flat. Wave face is far behind the rider's back (he faces the beach side, camera 3/4 from behind and the side). |
| 345.75-346.0 | Knees bend further (front knee more), trunk to about 35-45 deg forward at 346.0, back arm swinging out and back (shoulder-height), front arm forward and low. The head stays high and looking where the board goes. |
| 346.25 | Camera behind him: trunk folded about 40-50 deg forward, both arms trail back and out about at hip height, knees bent, wide stance. This is the bottom-turn load. Board's far rail visible at bottom left. |
| 346.5-346.75 | He comes up: shoulders square, arms out to the sides at waist-to-shoulder height, still flexed. By 346.75 he is far from the lens, back-on, one arm up, board nose toward the lip. |
| 347.0 | Rider on the lip, board nearly vertical (nose up), trunk upright over the board's mid-point, arms forward and low-to-mid, **knees only slightly bent**. A first top turn/snap. |
| 347.25-347.5 | Spray fan peaks (the tail slides); trunk leans back about 10-15 deg relative to the board's normal, front arm out forward/up, back arm low; knees flexed about 100-120 deg (eye). |
| 347.75-348.25 | Falling back down the face: trunk bends forward again (about 30 deg at 348.0, then folded about 40 deg at 348.25 with both knees clearly bent), front arm reaches forward and across, back foot loaded. |
| 348.5-349.0 | Camera directly behind and above him: deepest part of the bottom turn: trunk folded about 45-55 deg, arms trailing back low, hips visibly aft of the front foot, front foot ahead. |
| 349.25-349.5 | Second takeoff to the lip: he stands up (trunk about 10 deg), one arm up and back (counter-rotation), board turned across the face. |
| 349.75 | Second spray ring (a snap); body low-ish, trunk upright-to-slightly-back, front arm up, back arm low. |
| 350.0-350.5 | Re-entry and trim: upright, arms low and slightly out, **knees only slightly bent, trunk 5-15 deg forward.** The only tall moment in the window. |
| 350.75 | Starts to bend again: front knee flexed, trunk forward about 15 deg, hands forward and low. |
| 351.0-351.5 | Back on the lens: trunk folded forward about 40-50 deg at 351.0, then he stands wide-legged at 351.5, both arms out, hips square, rear hand reaching out. |
| 351.75-353.0 | A flat trim: knees bent about 20-30 deg off straight, trunk 5-20 deg forward, front arm out or across, back arm low, board flat (rail tilt small). |
| 353.5 | Trunk forward about 40 deg, knees bent, lower on the board (the move into the tube section). |
| 354.0-356.0 | See 2.3. |

### 2.2 The turn sequence in four beats (the two lip hits, 346.0-348.0 and 348.5-350.0)

Read at 0.25 s, so the beats are blurred to that grain.

- **Entry:** knees flex and trunk folds forward over 0.5 s (345.5 -> 346.0); the **head stays level** and looks along the board's path; the back arm goes out and back, the front arm forward-down. Hips are over or a little aft of the mid-point, front foot forward.
- **Load:** the lowest fold is at the bottom of the face (346.25 and 348.25-349.0), the trunk 40-55 deg forward, both knees flexed, arms trailing. Shoulders are rotated a little further than the hips toward the beach-side/lip (eye, not measured).
- **Peak:** the board goes steep and across; the body rises to a taller stance than at the load (347.0 and 349.25: trunk near upright, knees only slightly bent), and the spray fans (347.25-347.5, 349.75).
- **Exit:** he falls into the next bottom turn with the trunk folding again within about 0.5 s; there is no pause in a tall stance between hits. Only 350.0-350.5 holds tall for about 0.5 s.
- **What leads:** in four turns' worth of frames the trunk fold and arm swing begin **before** the board is visibly turned; the head moves least. The hip/shoulder order **could not be separated** at 0.25 s.

### 2.3 Window 1 end, the crouch (354.0-356.0) and window 2, the crouch (1046.0-1048.0)

These two are the same body shape in two different rides and are the clearest "held" pose in the film.

- **Rear (back) leg:** knee deeply bent; the hip sits low and close to the deck, over or aft of the rear foot, and the rear foot is near the tail.
- **Front leg:** long, nearly extended **forward** toward the nose, the foot far ahead; the weight is on the rear foot.
- **Trunk:** about 20-30 deg forward of vertical (window 2, 1:1 frame at 1047.5: neck base to hip about 22 deg, +/-10 deg).
- **Front arm:** extended forward and slightly down, palm open, pointing along the front leg (window 2); at 354.5-356.0 the same arm reaches toward the nose. **Rear arm:** bent, held forward at chest/shoulder height in window 2, tucked under in window 1 end.
- **Head:** up and forward, looking along the board.
- **Entry:** window 2 sinks into it over **0.5 s** (1046.0 -> 1046.5): knees flex first (front knee, then rear), trunk forward 25-35 deg, then the hips drop and the front leg extends as the front arm reaches out. Window 1 sinks over about 1 s (353.5 -> 354.5).
- **Hold:** window 2 holds the same shape from 1046.5 to at least 1048.0 s (**at least 1.5 media s**, 6 of 6 frames at 0.25 s steps show the same shape). Window 1 holds 354.5-356.0 (1.5 media s, 4 frames at 0.5 s steps).
- **Weight along the board:** aft. In both holds the hips are over the rear foot with the front leg extended ahead: **the fore-aft hip axis moves by about the board's stance width (eye, no number) between the mid-stance and the crouch.**

### 2.4 Window 2 before the hold (1045.25-1046.0)

Upright-ish, knees slightly flexed, trunk 5-15 deg forward, both arms low and hanging, feet well spread (front foot ahead of the board's midpoint, rear on the tail). The first deepening arrives at 1046.0.

### 2.5 Channels at the 1:1 frame, 1047.5 s (estimates, +/-)

| channel | value |
|---|---|
| leg depth | **refused** (thigh and shin projected ratio about 0.4: far from 1.0-1.1; the lens is near the front thigh and it points at the lens) |
| trunk fold | about 22 deg from vertical, forward (+/-10) |
| arm carriage | front arm about 25-30 deg below horizontal, straight, extended; rear arm bent, hand at about shoulder height forward; spread roughly 180 px between hands vertically at 1:1 |
| fore-aft hip axis | hip aft of the front foot by about 300 px (about 2.1 head-lengths, +/-0.4) and over the rear foot; rear foot about 110 px aft of the hip |
| hip above deck / head-length | about 115 px / 145 px = **0.8** (+/-0.25); a **level-lens** ruler, and this lens is near the board but not demonstrably level; no rung is named from it. If read literally against a standing 3.8 head-lengths (0.88 m / 0.23 m) it would sit near 20 % of straight-legged standing hip height, **which is below the ladder's lowest rung (35-50 %)**. Treat that as a lower bound on how low, not a rung. |

### 2.6 Repeats (counts)

- **Deep bottom-turn fold** (trunk about 40-55 deg, arms trailing): 4 in 345.5-352 s (346.25, 348.25-349.0, 351.0, and 353.5 as the entry to the crouch). Each lasts about 0.5-0.75 s at the 0.25 s grain.
- **Lip hits with spray fans** (board near vertical, tail sliding): 2 in window 1 (347.0-347.5, 349.5-349.75).
- **Tall interlude** between hits: 1 (350.0-350.5, about 0.5 s). Counted per 0.25 s sampling.
- **Held deep crouch with aft weight and front arm out:** 2 holds, each 1.5 media s or more (354.5-356.0 and 1046.5-1048.0+).

## 3. Timing

All media seconds, 60 fps stream. **The slow-motion factor was not found** (section 5), so no media time here is a real time. The player is not a 1.0x reference either: the spray detail looks slowed but I have no independent timer in the footage.

## 4. Part B - the mapping

The game's stances: Tall, Crouch, Compress, Snap. Moves: trim, drop-in, bottom turn, carve, cutback, snap, pump, tube ride. Mapping done against `stance-frame.md` (ladder: 75-95 % Tall; 66 % Crouch, never seen in any clip; 55-65 % Compress; 35-50 % tube tuck). **No rung is named from a leg chain** (refused); the head-length ruler is one reading and the two cannot be compared.

| what the rider does | game stance or move | have it / partly / not at all |
|---|---|---|
| Upright, knees slightly bent, arms low, flat board (350.0-350.5, 352-353, 1045.25-1045.75) | Tall / trim | have it |
| Trunk folds forward 40-55 deg over legs that are only moderately bent, arms trailing back (the bottom-turn load, 346.25, 348.5-349.0, 351.0) | bottom turn, Crouch/Compress as leg depth, but fold is a different channel | **partly**: the game sets leg depth only; no independent trunk fold |
| Arms swing out and back during the load, front arm forward, rear arm out; arms do not track the trunk exactly (346.0-346.25, 348.5) | none | **not at all**: arms are not a controlled channel |
| Trunk rises to near upright at the peak while the board goes vertical, spray fan from the tail (347.0-347.5, 349.5-349.75) | snap | **partly**: a snap exists, but the stance change from folded to upright inside 0.5 s is not modelled as a separate move |
| Fold-up-fold again with no tall rest between hits (346.0 -> 349.75, about 4 s) | snap/cutback chains | **not at all** as a chained rhythm; the game rests in Tall |
| Weight and hips aft over the rear foot, front leg long and extended forward, front arm reaching along the front leg, held 1.5 s or more (354.5-356.0, 1046.5-1048.0) | tube ride, tube tuck (35-50 %) | **partly**: depth may be at or below the tuck; **the fore-aft hip axis and the extended front leg are not modelled** (the game's leg depth is symmetric) |
| Two legs at very different extensions (rear deep, front long) in the same instant | leg spring | **not at all**: the game has one leg spring |
| Sinking into the crouch over 0.5 s with the knees first, then the arm | Compress entry | partly (0.5 s dip exists, order of joints does not) |
| Hold of the deep pose longer than 1 s | Compress hold | have it as a duration, but the depth here is lower than any ladder rung; **the skill asks whether any rider holds below 65 % for over a second; this one does, twice (the ruler reads 0.8 head-lengths above the deck, which cannot be placed on the ladder)** |
| Camera and head: head stays level and looks along the board while the trunk folds | none | not at all (the game's head is not a separate channel) |
| Wide stance, hips square, arms out at shoulder height, standing wide-legged (351.5) | Tall with arm spread | partly |
| Rear hand up and back at the lip (349.25) as counter-rotation | none | not at all |

## 5. Part C - what could not be seen

- **Source resolution 2560x1440** (player's `hd1440`; `hd2160` offered and not used). Rider about 440-560 px tall head to feet in the 0.25 s crops; the 1:1 frame at 1047.5 shows head about 145 px (estimate).
- **Slow-motion factor: not found.** The player gives no source frame rate; the stream is 60 fps but that is the delivery rate. I did not time a physical event (spray fall, a rail clock). A later reader should time a free-falling spray drop or a ball-park wave-period against the surf ranch's known wave speed.
- **Leg chain: refused** at the one frame it was attempted (projected thigh/shin about 0.4). The lens is close and wide; the front thigh points at it. The leg ruler is not offered for any frame here.
- **Head-length ruler:** the lens is near and wide, so the head and the hip sit at slightly different depths; its +/- includes that. It is one frame. **No rung named.**
- **Hip-above-deck of 0.8 head-lengths is not read as a stance.** Two body rulers do not exist here; the single ruler is one frame.
- **Trunk fold:** hand estimates by eye on tiles at 0.2x scale for most frames and 1:1 for one. **+/- 10-15 deg is generous for the 0.25 s tiles.**
- **Fore-aft hip axis:** eye only, except one 1:1 estimate.
- **0.25 s grain:** the beats of each turn are blurred; **hip/shoulder/head order inside a beat could not be separated.**
- **Ride start:** window 1 starts occluded (333.5-339.2); window 2's ride started before 1026 s. Neither is bounded.
- **Rider identity:** unverified.
- **No MediaPipe cross-check was run.**

## 6. Comparison with prior readings (written after sections 2-5)

Compared with `kirra-reference.md` and the tube/spray README (the movement map was only skimmed for structure, not for numbers).

- **Disagreement 1, the tube crouch.** `kirra-reference.md` reads the tube as hips 50-60 %, **weight aft, hips back over the tail, trunk 30-45 deg**, hands low near the front thigh, arms bent. This clip's holds agree on aft weight and trunk 20-30 deg but **extend the front leg far forward and the front arm out along it**, which Kirra's read does not describe (it saw the hands "close to the front knee"). The depth cannot be compared: Kirra's figure is a waistband estimate on 40-50 px riders; this one is a single head-length reading (0.8) that this document refuses to place on the ladder.
- **Disagreement 2, no rest.** Kirra saw "tall, low, tall" in each turn with a tall stance between; this clip's turns hit in about 1.75-2 s with **no tall rest between the load and the next lip hit** except one 0.5 s interlude (350.0-350.5). Different rider and wave; not a contradiction of Kirra's pattern, only evidence it is not general.
- **Agreement 1, arms.** Kirra: arms track trunk rotation; arms at or below shoulder height. Here the arms do swing with the load, but at 346.25 and 348.5-349.0 they trail behind the trunk rather than tracking it, and the rear hand rises above the shoulder at 349.25. **Partial agreement only.**
- **Agreement 2, hips aft in the loaded part of the turn.** Seen at 346.25, 348.5-349.0.
- **The tube-spray README** is about the wave and spray, which the owner told us to ignore, and has no body readings to compare.
- **The 'skill asks if any rider holds a depth below 65 % for more than a second (none has)':** this clip is the first in this reader's knowledge to show a hold of 1.5 media s, **at a depth the ruler cannot place and in media time of unknown real length.** If the footage is slowed by 2x or more, the real hold is under 1 s and the question stays open.

## 7. Files

Nothing but this document; the sheet and finder code are short and were typed live (not saved).

## 8. The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 01:25 UTC)

I checked the read on fresh frames in my own tab, at hd1440 (2560×1440). Every frame was stamped, and each requested time equalled the time reached. The frames:
- **At 1:1:** 346.25, 348.25 and 1047.5.
- **On survey tiles** (used only to find moments): 347.0, 347.25, 348.25, 349.25, 349.75, 350.25, 355.0, and 1046.0, 1046.5, 1047.5, 1048.0.

Before window 2, a mid-roll ad interrupted a sheet. I reloaded the page and skipped the ad; no frame from the ad was used.

**The place.** The video's description names Kelly Slater's Surf Ranch, a wave pool, as with clip 29. The body's movement is evidence; the wave is not evidence about ocean waves.

**Confirmed.**
- **Window 1's sequence:**
  - upright at both lip hits, with the spray fans (347.25, 349.75);
  - folded again on the way down (348.25);
  - the rear hand up in the second climb (349.25);
  - a short tall moment at 350.25.
- **The held crouch, in both windows** (355.0; 1046.5–1048.0, the same shape on all four tiles):
  - the rear knee deep, with the hips low near the rear heel;
  - the front leg long toward the nose;
  - the front arm out forward and down along it;
  - the rear arm bent high;
  - the head forward, looking along the board.

**Measured at 1:1** (±10°, by eye on single frames):
- **348.25, side-on:** the trunk is about 35–45° from vertical, depending on the landmark (shoulder joint or neck base, each to the hip joint). That agrees with the read's "about 40".
- **1047.5:** about 27° (neck base to hip joint), against the read's 22°, within the error.
- **Hip above the deck at 1047.5:** about 0.7–0.8 head-lengths, agreeing with the read's 0.8. The lens is close and wide, so no rung is named.

**Not measurable, so not to be quoted as numbers.**
- **The fold at 346.25 and 348.5–349.0:** the camera is behind and above the rider, so the back is foreshortened. The fold is plainly there, but the read's 40–55° for those frames is an eyeball estimate.
- **Every angle the read took off 0.2× tiles.** The skill's rule is that strips find moments and never measure them.

**Softened.** The read says "the arms trail behind the trunk in the load". At 348.25 the hands are low and in front of the front knee; at 346.25 they are out to the sides at hip height. Quote it as: the arms stay low (hip to knee height) through the load, and the rear hand rises above the shoulder in the climb (349.25).

**Codex's notes, read after this document was pushed** (`codex/clip-candidates`, `codex-candidates.md`):
- **They agree on:**
  - the repeated load → climb → lip turn → descent in window 1;
  - the rider higher before the tube, then tucking (window 2);
  - the slow-motion factor being unverified.
- **They disagree on two points:**
  1. **The frame grid.** Codex finds about 30 visually distinct frames per second in the 59.94 fps delivery (near-duplicate removal on a 4K excerpt). This read's hash found a change every 1/60 s. The native capture rate is therefore unresolved. That does not affect the qualitative read, but no timing below about 1/30 s should be claimed.
  2. **The rest between hits.** Codex describes a "descent toward taller trim" between hits; this read sees no tall rest except the 0.5 s at 350.0–350.5. Both fit the frames I checked: the body rises between the folds but does not settle in a tall stance.
- **Not read here:** Codex also lists a second rider in the same film (white board, 03:47.00–03:50.75). This read does not cover it.

**What clip 34 adds to the movement map** (to be merged with the later clips):
1. **Turns chained with no tall rest:** fold, rise, fold, with one tall moment of about 0.5 media s in about 4 media s.
2. **A held tube crouch that is asymmetric:** the rear leg deep and the front leg long, with the front arm along it. That is two legs at very different extensions, which the game's single leg spring cannot make.
3. **The head stays level and looks along the board while the trunk folds.**

**Still open, as the read says:** the hold's real duration (there is no slow-motion factor) and its depth on the ladder.
