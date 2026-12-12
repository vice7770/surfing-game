# The beach walk mapped from the videos: walk-map round 1

Dispatched by the coordinator (Claude Opus 5.5) on 2026-12-11 at about 19:18 UTC.
- **Branch:** `claude/beach-walk-map`, from Codex's `codex/canyon-beach-preview` at d5352f09.
- **Base:** Codex's branch is based on the game of 2026-11-27, so this round's work is not in his ride build. Merging it is his decision.

## His words

- **18:34 UTC,** after walking Codex's beach preview: "it works, thew walking needs to be mapped properly". Twenty seconds later: "to surfers actual movements".
- **18:38 UTC:** "also needs to be mapped to the controllers too later".
- **19:15 UTC:** "Yes, build it", answering "Build the full-body walk mapping from the videos?". His yes covers:
  - the task below;
  - the four downloads listed under "Downloads";
  - short browser pictures of the game, asked for one batch at a time.

## Model and effort

**Opus at high effort.** This is a full-body retarget with open questions:
- how far the pose model's depth can be trusted;
- how to join a side view and a rear view;
- how to keep the feet planted on sand.

It is neither wave-formation work nor balance work, so rules 18 and 19 (Fable) do not apply.

## What exists (Codex, d5352f09)

- **`src/scene/beachCarryStride.ts` and `beachCarryStrideFrames.json`:** one step per side, 40 samples for the right foot and 32 for the left. Each sample holds 10 numbers:
  - the moving foot: its progress, lift and tilt;
  - the hips: side sway and height;
  - the chest: lean, side bend and twist;
  - the free hand: forward and up offsets.
- **`src/scene/BeachWalker.ts`:**
  - places the feet, with Codex's planted-foot turns, stops and terrain;
  - blends the 10 numbers in, scaling a few (hip sway ×1.25, hip height ×1.15, chest side bend ×1.15).
- **`src/scene/BeachWalkRig.ts`:** builds the pose. Most of the body is not taken from the video:
  - The legs are two-bone IK to the foot targets, so the knees and thighs follow where each foot is.
  - The pelvis moves but never rotates.
  - The chest gets three small rotations, and the head only turns to look ahead.
  - The free left arm is IK to a hand target, and the right arm is IK to the board's grip.
- **`docs/research/new-rider/beach/2026-12-11-board-carry-walk.md`** records the two sources and windows:
  - **Lachlan Ross, side view** (Pexels 8775689): source frames 143–213 at 29.97 fps.
  - **Roman Odintsov, rear view** (Pexels 9185705): frames 81–237 at 30 fps, with the board under the right arm.

  Contact frames were judged by eye. The pose tool and its raw output are not in the repository.
- **The coordinator's measure of the data's range over one step:**

  | Channel | Range over one step |
  | --- | --- |
  | Hip height | about 2 cm |
  | Chest twist | under 1° |
  | Chest lean | 2–3° |
  | Free hand, forward and back | 5–7.5 cm |
  | Foot lift | 5–8 cm |

## The task

Make the beach walk follow the real surfers' whole body, behind a switch.

1. **Pose data.**
   - Run Google's MediaPipe Pose Landmarker (heavy) on every frame of each clip's window. Widen a window if the clip holds more clean strides.
   - Keep the world landmarks (3D, metres) and the image landmarks with their visibility.
   - Commit the tool that runs it and the landmark data (JSON), so the run can be repeated. Never commit the videos or the model.
2. **Check the data before using it.**
   - On each clip, overlay the detected skeleton on at least 8 frames across one stride: foot down, mid-stance, push-off and mid-swing, for each leg.
   - On the side clip, measure the knee angle and the trunk lean by hand at those frames, and compare them with the model's.
   - **Pass:** the skeleton sits on the body in every overlay, and the knee and trunk agree within ±8° on at least 80 % of the measured frames.
   - Record the pass or fail with its table. **If it fails, stop and hand back** with the overlays; do not build on data that failed.

   On 2026-12-10 the same model failed this kind of check on fast surf moves: the trunk agreed on 17 of 33 frames. Do not assume walking passes.
3. **Map every bone.**
   - Turn each frame into local rotations for the game skeleton's bones: the pelvis, spine, chest, neck and head; both thighs, shins and feet (and toes, if the rig has them); both shoulders, upper arms and forearms.
   - Map angles, not positions, so the walk fits any avatar.
   - Use each clip where its view is strong:
     - the side view for forward and back angles (hip, knee, ankle, trunk lean, arm swing);
     - the rear view for sideways angles (pelvic drop, side sway, side bend).
   - Say how you get the turning angles (pelvis and chest rotation) and how far they can be trusted.
   - Join the two clips at the foot contacts, and make the step loop without a jump.
4. **Keep the feet and the board.**
   - Planted feet stay planted: they slide less than 2 cm during stance.
   - Feet don't go through the sand, and terrain height still works.
   - The right hand stays on the board's rail. The free arm comes from the video.
   - Codex's turns, stops and footprints keep working.
   - A correction layer (IK) may adjust the mapped pose only where contact needs it. Report how much it moves each joint.
5. **Speed drives the gait.** Make the gait a function of walking speed, from standing to the videos' pace (the blend, cadence and stride). The controller mapping he asked for "later" then plugs in next round. Do not build the controller mapping in this round.
6. **The switch.**
   - `?beachWalk=full` turns the new mapping on. Read it the way the base reads its other switches.
   - With the switch off (the default), the walk must be exactly Codex's. A test proves the rig gives the same pose for the same inputs with the switch off.

## Evidence to return

- **The check (step 2):** the table and the overlay pictures, pass or fail.
- **Round trip, as numbers only (no GPU):** apply the mapped rotations to the game skeleton and measure the same joint angles back. They match the video's within ±3° at every frame.
- **In the game, as numbers (no GPU where possible):**
  - at the four moments of each step, the game's knee, hip, ankle, pelvis, trunk and free-arm angles against the video's, within ±8°;
  - the foot slide during stance;
  - the hand-to-rail distance.
- **Pictures:**
  - one sheet with each video frame next to the game at the same four moments, in the side view and the rear view, plus his own camera view;
  - charts of the main angles over one stride, the video against the game.
- **Build and cost:**
  - `npx tsc --noEmit -p .` is clean;
  - Codex's 85 tests and the new tests pass;
  - the rig's update time per frame, measured headless, with the switch off and on.
- **The docs:** a signed section added to Codex's doc that describes the mapping, the data and the switch. Keep Codex's text.

## Downloads

His yes covers exactly these four. Ask the coordinator before anything else.

| File | From | Size |
| --- | --- | --- |
| `8775689-hd_1920_1080_30fps.mp4` | Pexels, via https://www.pexels.com/download/video/8775689/ | 6.1 MB |
| `9185705-uhd_3840_2160_30fps.mp4` | Pexels, via https://www.pexels.com/download/video/9185705/ | 33.5 MB |
| `pose_landmarker_heavy.task` | https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task | 30.7 MB |
| MediaPipe tasks-vision 1.3.0 runtime | jsDelivr (https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/), loaded in the browser as in the 2026-12-10 pose test (`docs/research/new-rider/3.5/pose-test/recipe.js` on `claude/the-record`) | part of the about 46 MB pose software he approved |

- Do not install anything with pip or npm, and do not download other models or videos.
- Put each download in its own new, empty folder outside the repository, and keep your scripts in a different folder. Never commit the downloads.

## Machine rules

- **Before any use of the in-app browser pane**, for pose runs or game pictures, message the coordinator and wait for the go.
  - Pose runs use the CPU delegate and stay short: under 2 minutes each.
  - Game pictures (WebGL) need his go, which the coordinator gets.
- **The pane is shared** with other builders. Create your own tab, and pass its tabId on every call.
- **Ports 5193, 5194 and 5195 are his,** so never use them. Port 5195 serves Codex's preview to him from another folder; don't touch that folder.
- **Git:**
  - Work only in your own worktree.
  - Never run `git add -A`, and never commit `node_modules` (it is a symlink).
  - Push with `git push origin "HEAD:refs/heads/claude/beach-walk-map"`, then check with `git ls-remote`.
- **Scope:** change only the beach walk's files and what the switch needs. Don't touch surfing, physics, wave or look code, and don't merge anything.
- **Writing:**
  - No local paths in committed text.
  - Run `date -u` before writing any time.
  - Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Hand-back

- The branch and commit.
- Pass or fail on each line above, with the numbers.
- The pictures' paths.
- What you could not check.

Then stop: merging and the default are his decision.

## Addendum: the board's hold (coordinator, 2026-12-11, about 19:24 UTC)

His question was "Add the board's hold to the walk round?" His answer was "Yes, add it."

Under `?beachWalk=full`, match the board's hold to the videos:

- **Measure:**
  - the board's height against the shoulder and the hip;
  - where the hand grips along the board;
  - its angles: nose up or down, roll onto the rail, and toe in or out;
  - how it moves with the step.
- **Limits:** give each view's limits and the tolerance.
- **Don't change:** the board's model or its size.
- **With the switch off:** Codex's hold in `BeachWalker.pose()` stays exactly as it is. That is position (carrySide, carryHeight, −0.20) and rotation (−0.28, 0, −π/2 − 0.16).
- **Evidence:**
  - the board's angles and grip against the video at the four moments;
  - the hand-to-rail distance;
  - no board through the torso, arm or legs, checked as numbers;
  - the board shown in the side-by-side picture.

The coordinator added later that the game's board is a shortboard. So it matches Ross's hold: roughly level at the hip, with the hand on the lower rail. Odintsov's steep nose-up hold is reported as a contrast only.
