# Video ref 32 - Frewbru "Perfect 4-5ft Glassy Waves | POV Surfing Durban" (nose-cam, looks back at the rider)

URL https://www.youtube.com/watch?v=0V59PgACN0s. Read in browser tab `tab-5` (own tab, passed on every call). Tags: M = measured, I = inferred. Every figure is a pixel estimate.

## Headline (lead with the disagreement with the brief)
1. **The brief's main measurement - board roll against the world from the horizon - could NOT be made on this clip.** The camera looks back along the board toward the beach and the wave. The true sea horizon is never in view in any riding frame I surveyed (about 85 frames at 0.4 s, plus 0.3 s sheets of the turns). What shows at the edges is the wave face, a distant coast and skyline, or sun glare. A coastline lies in perspective and tilts on its own (M: the land line at 18.4 s reads about +3 to +7 deg rising to the right and at 47.2 s about +6 deg; neither is a horizon). **No roll, roll rate, time-to-peak or flat-to-peak time is quoted for any turn.** An automated line fit locked onto spray and wave crests (angles -53 to +7 deg on the same scene) and was discarded.
2. **The frame is not a round fisheye.** It is a rectangular 1800x1440 (5:4) wide frame with barrel distortion near the edges, so the chord-on-a-circle method does not apply as specified.
3. **The camera is rigid on the board (M).** The stringer line on the deck is the same in 34.0 s and 38.2 s (about 37-38 deg from image vertical, +-3 deg, read by hand on gridded crops), though the rider and wave differ a lot. Its vanishing point lies near the image centre (I), so image-vertical is roughly "board up" to within about +-5-10 deg (unverified).
4. **The body channels (trunk, head, arms, legs) can be read** and are reported below, coarsely.

## Method and limits
- Stream: hd1440 requested through `setPlaybackQualityRange`; the video reports 1800x1440 (M). Viewport 800x640, canvas to screenshot scale 1.0 (M). Duration 54.421 s.
- Frame grid (M): `requestVideoFrameCallback` mediaTimes over a 40-frame run and a whole-clip pass give a true **30 fps** grid at k/30 s, no skipped frames (one 0.067 s gap at the very start). The first 3 s contain isolated duplicate frames (zero frame difference at 1.167, 1.333, 1.5, 1.833, 2.0, 2.167, 2.5, 2.667 s), so the source was probably re-timed there (I). The clip freezes from about 49.27 s to the end (zero difference for 5.1 s, M); the riding ends at about 49.3 s.
- Stamp check (M): every frame carries "requested/reached" mediaTime. Four frames landed one frame early (16.4 -> 16.366, 22.367 -> 22.334, 32.8 -> 32.766, and one at 22.333 -> 22.3) and were discarded or re-read.
- Cuts (M, whole-frame sheets at one frame step around each spike of a 48x38 grey frame-difference trace over all 1630 frames): **hard cuts between 8.700 and 8.734, 19.433 and 19.467, 22.333 and 22.367, 32.567 and 32.600, 40.367 and 40.400.** So the clip is a 6-part montage, not one ride: 0-8.70 paddling (foam, face to lens); 8.73-19.43 paddle then ride A; 19.47-22.33 paddling; 22.37-32.57 ride B; 32.60-40.37 ride C; 40.40-49.27 ride D (opens in a tube). Two more spikes (6.667, 4.0) are splash/white-out, not cuts (I).
- Playback speed: **not determined.** Frame spacing is uniform 1/30 s with no ramp in frame differences, but I did not obtain a spray-drop clock. All times below are VIDEO seconds; treat them as real seconds only on the assumption of normal speed (I, unverified).
- Rider size: the rider spans about 650-900 px of the 1440 px frame height (M).
- Reading error: coordinates read by eye off 0.222x gridded tiles, about +-4 tile px, so trunk and head angles are +-4-5 deg.

## The turns (what I can and cannot say)
Candidate windows in video seconds: A 16.8-19.4, B 25.2-27.6, C 35.2-38.2, D 44.0-48.4.

| Turn | Board roll vs world | Peak / rate / time to peak | Body-vs-image-vertical (M, +-5 deg) | Notes |
|---|---|---|---|---|
| A 16.8-19.4 | **not measurable** (sun glare, wave in front; only coast line) | not quoted | not read at 0.1 s; survey tiles at 0.4 s only | Rider upright with the lead arm out; leaves the tube at 16.4 and straightens; arms swing across at 18.0-18.8 |
| B 25.2-27.6 | not measurable | not quoted | not read | Upright stance, arms low, then a deep crouch from 28.2 |
| C 35.2-38.2 | not measurable | not quoted | not read | Rises from the crouch at 35.2, turns shoulders toward the lens at 37.6-38.8 |
| D 44.0-48.4 | not measurable (coast line only at 47.0-47.5) | not quoted | trunk (mid-feet to mid-shoulders) -4, -4, -1, 0 deg at 45.2, 45.5, 45.8, 46.1 s; head leans +4 to +12 deg to the right of the trunk | The only turn read at 0.3 s |

Trunk angle: positive = top leans to image right. Lean against the board therefore stays within about 5 deg of image vertical through D (M), i.e. the trunk stays roughly perpendicular to the deck while the wave face tilts in the picture around him (I: the wave tilts because the board rolls and pitches, but this cannot be separated from the wave's own slope).

## What leads (I, from 0.3-0.4 s steps; not onset times)
Order I saw in D (44.0 -> 47.5): head already turned toward the wave side at 44.0; the lead arm is out toward the wave at 44.0 and stays out; at 46.4-46.7 the rear arm comes across the belly while the chest opens toward the lens; at 47.0-47.5 the legs extend and he rises taller. So head first, then arms/shoulders, then legs: **consistent with the upper body leading**, but no onset time can be given and **the board's roll cannot be placed in this order at all.**

## Leg depth - REFUSED
- Thigh/shin test (skill's admissibility gate; anatomy is about 1.0-1.1), read on four clear D frames: 0.64 (45.2 s), 0.60 (45.5), 0.4 (45.8), 0.6 (46.1) (M, +-0.15). All are far from 1.0, so the thigh points away from the lens and the shin is nearer the lens and foreshortened by perspective. **The leg chain is inadmissible; the fisheye-like perspective of a foot near the lens is part of why.** No knee angle and no hip fraction is quoted.
- Rider depth bands by eye only (I): A 14.4-16.0 and C 32.6-34.6 are the deepest holds (hips about knee height, tube tuck, held 1.5-2 s). D 40.6-43.4 is a tube crouch held 2.8 s.

## Beyond the turns (I unless stated)
- Rides: 4 stand-up segments (A, B, C, D) plus 3 paddle segments (0-8.7, 8.7-12, 19.5-22.3).
- Tube/crouch holds: A 14.4-16.4, B 28.2-29.4, C 32.6-34.6, D 40.4-43.4 - **4 holds of 1.2-3 s**, each opened by a crouch with the lead arm forward and a hand near the wave.
- Pop-up (A, 12.0-12.8): hands push, rear foot first, then the front foot; the hands come off at about 12.4-12.8 s.
- The same silhouette recurs: lead arm low and out toward the wave in every upright frame (about 20 of 20 read).

## Mapping onto the game
| Observed | Game thing | Have it? |
|---|---|---|
| Upright trim with lead arm out | Tall / trim | have |
| Deep hold on the face / in the tube, 1.2-3 s | Compress / `?snapDepth=deep` | partly - he holds below 66 % (not measurable here) for 1-3 s; the clip claims the footage's first sustained holds below the ladder, but I could not quantify the depth |
| Upper body turning ahead of the legs | Three-flow "body leads" | partly (not timed) |
| Board roll rate / lean speed | - | **not obtained** |
| Knee depth | - | **not obtained** |

## What footage would still work
The clip does not give roll or depth. Footage with the true sea horizon in view (a camera on the tail looking forward, or a nose camera at a point where the horizon is behind the rider in open ocean) and a camera that sees the rider from the side would.
