# Pose test on clip 11 (MediaPipe Pose Landmarker heavy, 2D plus the model's 3D estimate)

## Pose read (Sonnet), 2026-12-10

Source: https://www.youtube.com/shorts/Ew5j1uqExVA, 1080x1920, stream confirmed after every batch of seeks. Frame grid: seeks at 0.005 s steps from 3.000 to 3.100 changed the picture at 3.020, 3.035, 3.050, 3.070, 3.085, 3.100, which is the 1/60 s grid (60 fps). Every frame was read mid-frame at (n + 0.5)/60 and every returned `mt` equalled the intended time to within 0.008 s. Nothing was discarded for a stamp or `mt` mismatch.

## Verdict: the trunk validation FAILS. No 60 Hz trace of the turn was run or is quoted.

Pre-registered line: pass if the model's `trunk2` (absolute value) agrees with at least 80% of the hand-measured frames, within +-5 deg on gridded frames and +-8 deg on sheet frames.

Result: 17 of 33 frames agree (52%). If every hand value that an overlay shows to be wrong is counted as agreeing (7.000, 8.80, 9.00, 9.10), 21 of 33 (64%). Either way, below 80%.

### Trunk table (hand = shoulder-to-waistband from the hand read; model = |trunk2|, shoulder midpoint to hip-JOINT midpoint, from image vertical)

| Frame (s) | Hand | Model | Agree? | What the overlay shows |
|---|---|---|---|---|
| 0.200 | 40-45 | 41 | yes | |
| 0.440 | 40-45 (window) | 33 | no | Skeleton sits on the body. The hip joint is lower than the waistband, so the model's line is shallower. Definition gap, about 10 deg. Neither is wrong. |
| 0.500 | 39 | 36 | yes | |
| 0.680 | 40-45 (window) | 27 | no | Same: hip landmark about 25 px below the waistband, model 27, waistband-to-neck by eye about 38. |
| 0.920 | 40-45 (window) | 24 | no | Not viewed. |
| 1.160 | 40-45 (window) | 31 | no | Not viewed. |
| 1.400 | 40-45 (window) | 57 | no | Rider visibly folded far more than 45 here; the model looks right. The window's six exact sample times are not in the hand doc, so these six frames are paired to the window by my guess (0.20, 0.44, 0.68, 0.92, 1.16, 1.40). |
| 2.200 | 39 | 27 | no | Skeleton on the body; waistband line by eye about 35-40. Definition gap again. |
| 5.100 | ~70+ | 66 | yes | |
| 5.200 | ~70+ | 68 | yes | |
| 5.300 | ~70+ | 119 | no | Model failure. All landmarks collapse into a small cluster on the chest. Garbage. |
| 5.400 | ~70+ | no pose | no | Model found nobody. |
| 5.500 | ~70+ | 82 | yes | |
| 5.600 | ~70+ | 80 | yes | |
| 6.250 | 45 | 43 | yes | |
| 6.430 | 40 | 43 | yes | |
| 6.600 | 39-43 | 40 | yes | |
| 6.610 | 35 | 40 | yes (5) | Same frame as 6.600; the hand doc gives 35 at 6.61 and 39-43 at 6.600. |
| 6.790 | 40 | 36 | yes | |
| 6.970 | 50 | 56 | yes | |
| 7.000 | 34 | 53 | no | Overlay: shoulder at the neck, hip joint at the buttock, trunk is clearly folded about 50 deg. The HAND IS WRONG. The hand doc's own 6.97 value is 50. |
| 7.150 | 48 | 45 | yes | |
| 7.860 | 15-20 | 17 | yes | |
| 7.920 | 15-20 | 10 | yes (5 from 15) | |
| 8.350 | ~70+ | 0 | no | Airborne, seen from behind and above, board near vertical. Image-plane trunk is meaningless here. Not viewed at this frame. |
| 8.500 | ~70+ | 10 | no | Viewed. The landmarks sit on the body, but the trunk runs near-vertical in the image while the board is on edge. Cannot tell which number is right. The hand doc itself calls this window coarse. |
| 8.650 | ~70+ | 38 | no | Not viewed. |
| 8.700 | 45 | 47 | yes | |
| 8.800 | 40 | 55 | no | Overlay: trunk about 55-58 deg. The HAND IS UNDER-READ. |
| 8.900 | 45 | 38 | yes | |
| 9.000 | 45 | 66 | no | Overlay: trunk near horizontal, about 65-70. The HAND IS UNDER-READ. |
| 9.100 | 52 | 69 | no | Overlay: shoulder to hip joint about 68 deg. The HAND IS UNDER-READ. |
| 9.200 | 50 | 62 | no | Not viewed. |

Not looked at on an overlay (so the pass line's "every disagreement looked at" is not met for these): 0.92, 1.16, 8.35, 8.65, 9.20. The result is a fail on the numbers either way, so I stopped there.

### Correction to the clip 11 hand read (under my heading; the old text stays)

Overlays show these hand trunk values are visibly too small: 7.000 (34, should be about 50-53), and the landing at 8.80, 9.00, 9.10 (hand 40, 45, 52; the pictures show about 55, 65-70, 68). The hand doc's "deepest open-face fold ~52 deg at 9.10" understates it: the trunk is closer to 68 deg from vertical in the image plane, measured shoulder midpoint to hip joint. The hand's 7.000 value of 34 also contradicts its own 6.97 value of 50.

### What failed, in the model's own terms

1. A systematic offset of about 10 deg in the moderate folds (hip joint versus waistband). That one a correction constant could handle.
2. Outright misses: 5.300 (collapsed skeleton, 119 deg) and 5.400 (no pose), both in the foam while the rider is bent far over.
3. Rotation and airborne frames (8.35-8.65): the image-plane trunk is not a posture there.

## Arms (7.25-7.47, the rear arm)

Hand: rear arm at the hip at 7.250, above the shoulder at 7.433, above the head at 7.467, then held.
Model (`wristR`, the arm that rises; frames 7.250-7.600 at every 1/60 s): `aboveShoulder` is positive from 7.283 (+0.34), 0.44 at 7.300, 0.63 at 7.317, peaks at 0.60 at 7.350, falls to 0.28 at 7.450, 0 at 7.483, negative from 7.500 (-0.10). `aboveNose` is true only from 7.283 to 7.383. Wrist visibility 0.06-0.58 in that stretch (0.06 at 7.317, 0.26 at 7.267).
Agreement within 2 frames: no. The model puts the arm above the shoulder about 0.12 s earlier than the hand and brings it back down while the hand says "held above the head".
Overlay at 7.308 (wide crop): the picture shows the arm out and up at about shoulder-to-head height already, which supports the model's EARLY timing and suggests the hand's 7.400 "above the shoulder" is late. At 7.475 the arm is bent up behind the head; the wrist is at head level, not clearly above the nose. The wrist track is low-confidence (visibility often below 0.5), so I make no claim about which clock is right.

## Legs: admissibility (thigh/shin 0.8-1.25, visibility at least 0.5, no knee jump over 30 deg from adjacent frames)

On the 25 consecutive frames at 7.200-7.600 (the rotation window and just after):

| Leg (the model's label) | ratio and visibility pass | all three tests pass |
|---|---|---|
| Left | 9 of 25 | 8 of 25 |
| Right | 1 of 25 | 1 of 25 |

On the 30 validation frames (ratio and visibility only; they are not adjacent, so the jump test cannot be applied): left 17 of 30, right 11 of 30.

In the rotation window (7.233-7.400) the knee angles jump by 25-60 deg between adjacent frames (left knee: 92, 119, 55, 54, 41, 65, 25, 21, 32, 53 deg; right: 62, 106, 26, 11, 10, 4, 27, 17, 30, 46 at 7.233 to 7.383), visibility on both legs falls to 0-0.05 at 7.250-7.350, and the model's `hipAlong2` (0 at left ankle, 1 at right) runs -1.08, 1.12, 1.23, 1.02, 0.76, 1.08, 0.98 across 7.217-7.333 and reads -1.91 to 7.13 elsewhere, so the ankles overlap and the fore-aft number is not usable. The legs are not readable in the rotation.

## What can be trusted in 7.25-7.45

- Wrist height, with low confidence.
- Nothing about the legs, trunk lean or hip position. The trunk's 2D angle swings -31 to +28 deg between 7.250 and 7.450 and is mostly the rider rotating from facing the lens to showing his back (the model's own twist reading flips -3 to +23 to +41 over 7.217-7.500, and its sign flips again at 7.567-7.600), not posture.

## The model's 3D values (unvalidated, model's estimate)

`trunk3` tracks `|trunk2|` within 1-3 deg at every validation frame (0.2: 39 vs 41; 6.6: 40 vs 40; 7.0: 56 vs 53; 8.8: 51 vs 55) and so adds no independent information; it goes to 118 at the collapsed frame 5.3. `leanZ3` and `twist3` are noisy in the rotation window (twist3 flips sign: 59, -58, 53, -59 across 7.550-7.600). Not otherwise checked.

## Clip 18

Not done: the pass line failed on clip 11, and the brief says to stop.

## Bookkeeping

Tab used: `tab-1` (my own; the coordinator's "seed" tab was never touched). Loaded only the pose model and its runtime (MediaPipe tasks-vision 1.3.0 and the heavy float16 model). No web files written to disk. Recipe used unchanged.

## Coordinator's review (Claude Opus 5.5), 2026-12-10, 12:22 UTC

- **Checked on overlays myself:**
  - **9.100:** the model reads 69°. The trunk is close to horizontal: the shoulders' midpoint to the hip joints' midpoint
    is about 69° from image vertical. A line to the waistband reads more, not less.
  - **7.000:** the model reads 53°, and the back is visibly folded about 50° or more.
  - Both confirm the read's correction: the hand's 52° at 9.10 and 34° at 7.000 are too small. I did not check 8.80 and
    9.00.
- **Counts checked:** 17 of 33 frames agree, and 21 of 33 with the four corrected frames. 6.600 and 6.610 are one frame
  counted twice; without the duplicate it is 16 of 32. **The verdict stands: FAIL.** No 60 Hz trace from this model is
  quoted anywhere.
- **Where the model agrees with the hand:** steady riding seen side-on. That is all of the trim at 6.25–7.15, the climb at
  7.86–7.92, and 4 of the 6 foam frames.
- **Where it fails:**
  - where the rider turns against the lens (7.23–7.45). The legs pass the checks in 1 to 8 of 25 frames, the labels
    swap, and the 2D trunk mixes his rotation with his posture;
  - in the air (8.35–8.65);
  - in heavy foam (5.3 and 5.4).
  - Its 3D estimate adds nothing independent, because `trunk3` tracks `|trunk2|`.
- **The arm timing is not adopted.** The model puts the wrist above the shoulder about 0.12 s before the hand's 7.433,
  but the wrist's visibility is 0.06–0.58, and the arm labels on a turning body are not trustworthy. The engine target's
  row 5 stays as written until a hand re-read at 1/60 s settles it.
- **Use:** as a cross-check on hand reads, not as a tracer. It found four hand errors in one clip.
- **The recipe** (`pose-test/recipe.js`) is the coordinator's, and the read used it unchanged. It loads the model into
  the YouTube page through a Trusted Types policy, because the page's CSP blocks the model's host as a script source
  but allows `'unsafe-eval'`.
