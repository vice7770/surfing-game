# Video ref 26: two surfers, one wave ("No Problem?", Surfers of Bali) - first 3.0 s

Source: https://www.youtube.com/shorts/LK9RfqZWjWw. Window read: 0.0 to 3.0 s only, as the owner said only those are fine. Nothing after 3.0 s was read.

Owner's question: the angle of the back (trunk fold forward, toward the board's nose) while the surfers turn and cut compressed. Use: the game's drawn back fold under the three-flow build (42 degrees toward the nose at full depth, no source). Standing purpose: read the whole body without a thesis.

**Every figure below is a hand estimate from a still, not a measurement. Each carries its own error.**

## How it was read

- Own browser tab: `tab-1` (created with `tabs_create`; every call passed it). The existing `seed` tab was not touched. Consent gate answered "Reject all".
- Stream: 1080x1920 (portrait), player quality `hd1080`, which is the ceiling it lists (720p and below otherwise). Viewport 800x640 for frames, so each crop is 800x600 source pixels rendered **1:1** (canvas scale 1.0). Riders are roughly 250-300 source pixels tall (A) and 280-320 (B) when standing, so this is the best resolution the clip offers.
- Frames: 12 draws at 0.25 s steps (0.0, 0.5, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, plus two shifted re-crops of 2.5 and 3.0 to follow surfer B). Every frame has its time stamped into the canvas from the player's own `currentTime` after the seek; all stamps matched the requested times. One survey sheet (0.25 s tiles) was used only to find the riders.
- **Frame rate: not measured.** `requestVideoFrameCallback` never fired in the pane, and no frame-grid hash was run. The seeks landed on the exact requested times, which is all that is claimed. Timing below is therefore quoted to the 0.25 s step only, and the order of events inside one step cannot be read.
- Slow motion: nothing in the clip says it is slowed; the surfers' motion looks like real time, but I did not verify it.
- One frame (t=1.75) shows blocky compression artefacts in the whitewater; the riders are intact. No frame was dropped as stale.

## Camera, and what it does to the numbers

The lens is close, about at wave-face height, looking at the riders from the front/three-quarter side as they head to the image left (boards point left, tails right, riders face toward the lens). **The fold toward the nose therefore runs partly along the line of sight: a forward fold is foreshortened and the trunk reads more upright than it is.** The skill's note applies: a camera in front or above can mis-read a folded trunk by up to about 10 points. The horizon is not visible, so whether the lens is raised cannot be checked.

Surfer A: dark short-sleeve top, dark shorts with white panel, goes left of the frame. Surfer B: shirtless, dark patterned shorts, starts to the right of A.

## Frame-by-frame (t from the player clock; angles from vertical, toward the board's nose = image left)

"Trunk" = mid-shoulder to mid-hip line, hip landmark by eye (shorts hide the trochanter), error **about +/-15 degrees** per figure.

| t (s) | A | B |
|---|---|---|
| 0.0 | prone, paddling | prone, paddling |
| 0.5 | prone/just lifting, head up | prone, head up |
| 1.0 | deep crouch folded over the board, trunk close to horizontal (about 60-75 deg, foreshortened), both hands on the board | prone/up on hands |
| 1.25 | still folded over the board, hands on the rails, trunk about 55-70 deg | up, trunk about 55 deg, arms wide and low, hands near the knees |
| 1.5 | crouched, rear hand reaching back, front arm down; trunk about 35-45 deg | arm out wide to the left (front arm), chest high, about 30 deg |
| 1.75 | standing deep: knees well bent, trunk about 5-10 deg, front (nose-ward) arm out wide at shoulder height, rear arm trailing | trunk about 45-55 deg, head ahead of the hips, front arm low and forward |
| 2.0 | deep, trunk about 10-15 deg, arms out | trunk about 60-70 deg, hands low in front, reaching toward the water |
| 2.25 | trunk about 10-15 deg, rear hand reaching down to the board/rail | trunk about 65-70 deg, front hand down to the water |
| 2.5 | compressed turn: trunk about 12-18 deg, front arm out, rear hand on the rail | trunk about 45-50 deg, front hand trailing in the water, head forward |
| 2.75 | trunk about 5-10 deg, front arm out ahead, rear hand across the belly | (out of the crop; seen at the edge only) |
| 3.0 | trunk about 8-15 deg, front arm pointing nose-ward, rear arm across the hip; hips over the board | trunk about 35-40 deg, hands near the knees |

### Result per surfer (trunk fold through the cut)

- **Surfer A, turn and cut (1.75 to 3.0 s):** trunk about **5 to 18 degrees** from vertical, toward the nose, **+/-15**, probably under-read because of the front view (add up to about 10). Very deep leg bend, upright-looking trunk. The large folds (55-75 degrees at 1.0-1.25 s) are the **pop-up and getting up**, not a turn, and must not be quoted for the turn.
- **Surfer B, turn and cut (1.75 to 3.0 s):** trunk about **35 to 70 degrees**, **+/-15**, with the largest fold (60-70) while he reaches to the water at 2.0-2.25 s and about 35-50 at 2.5-3.0 s as he stands back up.
- **The two surfers disagree by about 30-50 degrees on the same wave at the same moment.** So there is no single "compressed turn trunk angle" in this clip; there is one rider with deep legs and an upright back and one with a heavily folded back.

## The other channels

**Leg depth.** The leg-chain ratio and its admissibility test (projected thigh/shin near 1.0-1.1) could not be applied: A's hip and thigh are hidden by the shorts, the rear arm and the foreshortening, and B's thigh is hidden by his shorts and the spray. **No leg-chain reading is published and no rung of the stance ladder is named.** A rough second ruler, hip above the deck in head-lengths, reads about 2.0-2.2 for A (1.75, 2.5 and 3.0 s), about 2.5-3 for B (3.0 s), against roughly 4 for a straight-legged standing rider. That would suggest A is in the Compress band and B above it, but the lens is not level and the hip landmark is uncertain, so **it is indicative only and gives no rung.**

**Hips fore-aft over the tail.** A: at 2.5 s the hips are over the board's rear half, toward the tail foot; at 3.0 s hips sit over the board centre-aft, with the rear leg straight-ish and the front knee bent. B: hips over the rear foot at 2.5-3.0 s, shoulders ahead of them.

**Chest over the front foot.** A: at 2.5-3.0 s the chest is over or just aft of the front foot (his front foot is under his chest, the head slightly ahead). B: chest clearly **ahead** of the hips and out toward the front foot, with the front hand reaching beyond it.

**Arms.** A: front (nose-ward) arm held out at shoulder or chest height, wide and pointing toward the nose through 1.75 to 3.0 s (five of five frames), while the rear hand drops to the rail/board (2.25, 2.5) and then crosses the body (2.75, 3.0). B: front arm reaches down and forward to the water (2.0-2.5 s), rear arm swept back; at 3.0 s both hands near the knees.

**Head.** A: head level over the shoulders, looking toward the lens/the line he is taking, only slightly ahead of the chest. B: head forward of the shoulders, looking down the line, always ahead of the hips.

**What leads and follows.** At the 0.25 s step only: in A the head and the front arm are already toward the nose before the trunk is (1.75), and the trunk stays upright while the knees bend and the hips drop; the rear hand then comes down to the rail. In B the head and front hand lead (reach to the water at 2.0-2.25), the trunk follows, and the trunk comes up last (3.0). The order inside one 0.25 s step cannot be resolved.

**Repeated.** Front arm out nose-ward at 5 of 5 A frames from 1.75 s. Front hand reaching down to the water in B at 3 of 4 frames from 2.0 s. One ride only, so these are counts inside one turn.

## The gate: what passes and what does not

| Number | Passes? | Why |
|---|---|---|
| Trunk fold, A, 5-18 deg | **No** | Front/three-quarter lens foreshortens a fold toward the nose (up to about 10 deg), hip landmark hidden by the shorts (+/-15), one rider, one turn, 0.25 s sampling. |
| Trunk fold, B, 35-70 deg | **No** | Same, plus the fold is partly a reach to the water (hand-down, not a held stance), only 4 usable frames of the turn. |
| Leg chain, both | **No (refused)** | Thigh occluded/foreshortened; no admissible thigh/shin ratio on any frame. |
| Hip above deck, both | **Indicative only** | Lens height unknown; no rung named. |
| Qualitative: A upright back with deep legs, B folded back, front arm out, hand to the water | **Yes, as observation** | Large differences seen on several frames, well outside the error. |

**Nothing from this clip passes the gate as a trunk angle.** Do not replace the 42 degrees with it, and do not quote A's 5-18 or B's 35-70 as measured values. What the clip does show is that the two surfers use opposite mixes: A's compressed turn has an upright back (well below 42), B's has a heavily folded back (above 42 at the reach, near 35-50 as he stands). So the 42 degrees sits between the two, and "fold into the turn" is rider-dependent.

## Mapping onto the game

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| A deep legs with upright back, front arm out, rear hand to the rail, through the cut | Compress with a small fold and arm carriage | Partly (the leg depth; the back fold of 42 would over-fold him) |
| B folded trunk with front hand reaching to the water | Compress/Crouch with a deep fold plus a hand drag | Partly (the fold, not the hand reach) |
| Trunk fold and leg depth varying independently between riders | Depth and fold as two separate channels | The game links them (fold scales with depth); the clip shows them independent |
| Front arm held out nose-ward through the whole turn | Arm carriage | Not at all (the game's arms are not a turn-tracking channel here) |
| Rear hand to the rail / across the belly | None | Not at all |
| Hips aft over the tail foot, chest over the front foot (A) | Weight fore-aft | Not at all (no fore-aft axis) |
| Pop-up from prone through a deep folded crouch (1.0-1.25 s) | Drop-in/stand-up | Partly (the stand; not the folded crouch pose, which is 55-75 deg) |

## What could not be seen

- Frame rate and any slow-motion factor (not measured).
- Hip landmark and legs under the shorts; the leg chain on every frame.
- B between 2.5 and 3.0 s in A-framed crops (separate crops were taken instead); neither surfer for the 0.25 s inside each step.
- The turn's own beats (entry, load, peak, exit): the clip's 1.75-3.0 s is one continuous action seen at five or six frames, not enough for four beats.
- Whether the lens is raised, since the horizon never shows.
- The clip beyond 3.0 s (not read, by the owner's instruction).

Not checked against earlier readings on file (`3.4/kirra-reference.md`, tube-spray); the front-view lens here makes the comparison weak in any case.
