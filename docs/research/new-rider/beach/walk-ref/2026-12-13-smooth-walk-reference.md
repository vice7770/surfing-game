# A smooth walk, read from footage (women and men)

Evidence only; no `src/` change. Owner request, 2026-12-13: the game's beach walk still looks off; map a real smooth walk of women and men onto a better movement.

## Reader's section (signed)

**Footage reader: Claude Sonnet 5.5, 2026-12-13.** Browser tab `tab-1` (own tab). Streams played straight from Pexels in the pane; no video saved. Every frame was seeked on the clip's own frame grid ((n+0.5)/fps), with the reached `currentTime` stamped on the canvas and compared with the intended time. Viewport 800x640 so the screenshot scale is 1.0. All numbers are hand readings on gridded frames or simple pixel finders (marked); every one is an estimate with its ±.

**Honest summary.** No clip met the whole brief.
- Both leg-angle reads are thin. The woman's legs are hidden by a bag and blurred; the man walks slowly in shoes.
- No clip gives a clean pelvis rotation or hip drop. They were not measured, and no numbers are offered.
- Timing, head bob and head sway are the solid findings.
- Pace: the man (side) strolls at about 0.7 m/s, below the 1.2-1.4 m/s asked for.
- Stature is assumed (1.65 m woman, 1.75 m man) to turn pixels into cm. This adds about ±6 %.

## Clips

| id | who | view | source | window | why | fps / resolution got | tab |
|---|---|---|---|---|---|---|---|
| M-side | man, shoes, hands in pockets | side, camera pans with him, silhouette at dawn | pexels.com/video/man-walking-on-beach-at-dawn-13606616 | 1.8-4.5 s | only full-body side view on a beach with sharp legs; ~445 px tall | 30 fps, 1920x1080, hd stream | tab-1 |
| M-front | man, barefoot, sandals in one hand | front, camera backs away | pexels.com/video/man-strolling-along-sunny-tropical-beach-29935103 | 4.5-7 s | barefoot beach, whole body, ~955 px tall | 30 fps, 1080x1920 | tab-1 |
| W-street | woman, flats, briefcase in the near hand | side, camera tracks her | pexels.com/video/woman-walking-on-pavement-5995594 | 3.5-5.2 s | real street pace; ~1430 px tall | 24 fps, 1440x2560 | tab-1 |
| W-barefoot | woman, barefoot, long shirt, wide jeans | near side, smiling at the camera | pexels.com/video/side-view-of-a-people-walking-together-9479426 | 5.8-7.8 s | barefoot foot roll visible, ~2200 px tall | 25 fps, 1440x2732 | tab-1 |

**Rejected or limited.**
- W-barefoot is **not real time as far as I can tell.** Her stance foot stays planted at least 0.6-0.9 s (frames 146-187). Her body crosses the frame at about 0.18 body heights per second. That is about 0.3 m/s, or a slow-motion clip of unknown rate. I use it for foot-roll shape only and give no timing from it.
- W-street holds a bag, so the near arm cannot swing. The far arm is hidden.
- M-side has hands in pockets, so no arm swing was measured. M-front carries sandals in one hand. Free-arm swing is therefore thin (M-front only).
- No woman was found barefoot at an everyday pace. Pexels free stock was the only source tried; YouTube reference clips were not tried (time).

## Tables

### Man, side (M-side, 30 fps; heel strike = HS)

| item | value | ± |
|---|---|---|
| Step time (HS f78 to HS f99; head-low f83.5 to f105) | 0.70-0.72 s, so 84 steps/min | ±0.03 s, ±3 spm |
| Stride time | ~1.4 s | |
| Both feet down | about 8 frames from HS to the other foot's toe-off, so ~0.27 s each, ~38 % of the stride | ±3 frames. It is long because the walk is slow. |
| Events (leg that lands at f78) | HS f78; foot flat f81; other foot toe-off ~f86-87; mid-stance ~f93; next HS of the other leg f99 | ±1-2 frames |
| Step length (ankle to ankle at HS) | ~0.29 body height, ~0.5 m, so ~0.7 m/s | ±0.05 H |
| Thigh at HS (from vertical) | ~30-35° flexed | ±8° |
| Knee at HS | near straight, ≤10° | ±8° |
| Knee under load (f84 to f90) | ~5-10° flexed; never locked | ±8° |
| Trailing leg at late stance | thigh ~15-20° behind vertical; trailing shank ~40° from vertical; ankle plantar-flexed ~30° with heel up | ±8° |
| Swing | knee ~40-50° flexed at mid-swing (f93); toe-off f107-108 | ±10° |
| Ankle at HS | toes up ~15° (heel lands first) | ±8° |
| Heel-to-toe roll | heel, then flat in 3 frames (0.1 s), heel up from f105, toe-off f107-108 | ±1 frame |
| Swing foot clearance | tiny, ~1-2 cm at mid-swing (soles level on the grid) | ±1.5 cm |
| Head-top bob (pixel finder vs horizon row, constant at 498 px) | 12-14 px p-p of ~445 px height = 2.7-3.1 %, ~5 cm | ±2 px |
| Bob phase | head highest at mid-stance (f67-73, f91), lowest mid double support (f82-84, f104-106) | ±2 frames |
| Forward speed of head | roughly constant (5.6 ±1 px/frame): no stop-and-go | |
| Trunk (f87) | axis ~3-4° behind vertical (upright); head 27 px (~6 % H) ahead of the shoulders | ±3° |
| Pelvis turn, shoulder counter-turn, hip drop | **not measurable** (side silhouette, hoodie) | refused |
| Arms | hands in pockets, no swing | |

### Woman, street (W-street, 24 fps) and barefoot shape (W-barefoot)

| item | value | ± |
|---|---|---|
| Step time (head-top finder, lows at f91, f105, f118) | 13.5 frames = 0.56 s, so 107 steps/min | ±0.03 s, ±5 spm |
| Step length (ankle to ankle at f91) | ~0.43 body height, ~0.7 m; with the cadence, ~1.25 m/s | ±0.07 H |
| Head-top bob (relative to a tracking camera) | 42 px p-p of ~1430 px = 2.9 %, ~4.8 cm | ±8 px; the camera may add or damp |
| Bob phase | head lowest with legs wide apart (f91, f105, f118); highest with legs together (f98, f111, f123) | ±1 frame |
| Trunk lean | ~7° forward (collar ahead of the hem) | ±3° |
| Head | steady, level gaze; the bag hand barely moves (near arm hangs straight) | |
| Knee and hip angles | **refused**: bag and motion blur hide the legs | |
| Feet (W-barefoot) | heel first, toes up; foot flat about 0.1-0.15 s later (3-4 frames at 25 fps) | |
| Late stance (W-barefoot, f181-187) | heel rises first and the push-off rolls over the forefoot | |
| Swing foot (W-barefoot) | travels low and forward with toes slightly down, a few cm off the floor | ±3 cm |
| Arms (W-barefoot) | loose, bent ~20-30° at the elbow, small swing | ±10° |
| Toe-out (W-barefoot) | slight, ~5-10° | ±5° |

### Man, front (M-front, 30 fps)

| item | value | ± |
|---|---|---|
| Lateral head sway (sunglasses centroid, f150-200) | one cycle per stride: min f158, max f177, min f197 (39 frames = 1.3 s). Range 27-39 px of 955 px, 3-4 % H, ~5-7 cm. Includes some camera sway. | ±4 px |
| Vertical head motion | ~13 px p-p = 1.4 % H, ~2.4 cm, period ~18.5 frames (0.62 s per step, ~97 steps/min). The camera backs away on a stabiliser and may absorb bob. | ±3 px |
| Step width | feet land close to the midline; the swing foot crosses in front of the stance foot | |
| Free arm | hangs, small swing, elbow slightly bent, hand loosely curled | |
| Hip drop, shoulder tilt | **not measured** | refused |

## Woman versus man

Only weakly supported.
- **Cadence:** woman 107 spm (street) against man 84 (M-side) or 97 (M-front). The man's two clips differ more than they differ from her, so this is the person and pace, not sex.
- **Step length:** about 0.43 H for the woman against about 0.29 H for the slow man.
- **Bob:** about 2.9-3.1 % H in both, so no difference found.
- **Not compared:** I could not compare pelvis rotation or hip drop. Both are commonly said to be larger in women; I have no footage evidence either way.

## Cross-check with published numbers

Only sources actually opened are cited.
- The Wikipedia article "Lower-limb walking pattern" (opened) gives stance about 60 % and swing 40 %, hip flexed about 30° at heel contact and extended 10-15° at the end of stance, knee almost fully extended at heel strike and about 60° at swing peak, ankle dorsiflexion about 10° and push-off plantar flexion 15-20°.
  - **Agrees:** hip about 30° flexion at HS (man ~30-35°) and a near-straight knee at HS.
  - **Not testable:** I could not reach the 60° swing peak or the push-off ankle value on the clips.
  - **Disagrees:** both-feet-down share. The slow man shows ~38 % of the stride; the usual figure is about 20 %. A stroll explains most of it, though it may also be my event calling (±3 frames).
- A search summary (not opened as a paper) said textbook knee flexion at contact is about 5° and rising to about 20° in loading response. My ≤10° and 5-10° agree loosely, within error.
- **Kadaba et al. 1990 was NOT opened** (PubMed would not load). Nothing here is checked against it. Winter and Perry were not opened.
- No published figure for bob or sway was opened. The bob figures above (~3 % H, 5 cm) are consistent with the commonly quoted 4-5 cm, but that is from memory, not a source I read.

## What the game's walk must do

Body terms, from the readings above.
1. **Cadence:** a natural pace is about 100-110 steps a minute (0.55-0.6 s per step). A leisurely stroll is about 85. Step length is about 0.4 body height at a normal pace, about 0.3 at a stroll.
2. **Both feet down:** a short share (the reference norm is about 20 % of the stride at a normal pace) and never a pause. The body's centre moves forward at nearly constant speed.
3. **Heel lands first,** knee almost straight (under about 10°), toes up about 15°. Then the foot is flat within 0.1 s and the knee bends about 5-15° under load, never locked.
4. **The thigh swings about 30° forward at contact** and about 15-20° behind at push-off.
5. **Push-off:** the heel lifts first and the foot rolls over the forefoot. The swing knee bends to roughly 40-60° and the foot clears the ground by only a few cm.
6. **The head rises and falls about 3 % of body height (about 5 cm),** highest at mid-stance and lowest when both feet are down, twice per stride. Add one slower sideways sway of about 3-4 % (5-7 cm) once per stride. Both are smooth sinusoids, no snaps.
7. **Trunk upright to about 7° forward;** the head steady and level.
8. **Arms:** loose, hanging with a small elbow bend (about 20-30°), a slow small swing opposite to the legs, and a relaxed curled hand. Big swing was not seen in any clip.
9. **Feet on narrow tracks,** the swing foot passing close to the midline. A stop or a start should blend over a couple of steps, because no clip showed one.

## Not measured, and why
- Pelvis turn and shoulder counter-turn.
- Hip drop.
- Peak swing knee.
- Arm swing range.
- Any start or stop of the walk.

Reasons: no suitable view, clothing, blur, or no such event in the clip.

## Files outside the repo (scratch, for the owner)
Contact sheets with stamped times, in `scratchpad/walkref/` (the folder `walkref/` of this session's scratchpad):
- `contact-man-side-13606616.jpg`
- `contact-man-front-29935103.jpg`
- `contact-woman-street-5995594.jpg`
- `contact-woman-barefoot-9479426-f156-171.jpg`
- `contact-woman-barefoot-9479426-f172-187.jpg`
- three gridded stills: `still-man-side-gridded-f87.jpg`, `still-man-front-gridded-f195.jpg`, `still-woman-street-gridded-f100.jpg`

---

## Second reader (signed)

**Footage reader: Claude Sonnet 5.5, second reader, 2026-12-13 01:23 UTC.** Browser tab `tab-2` (own tab, closed at the end). Method as the first read: every frame seeked on the clip's own frame grid, the reached `currentTime` stamped on each tile and checked against the intended time, viewport 800x640 so the screenshot scale is 1.0, nothing saved but stills. Consent gate answered "Reject all". All figures are hand readings on gridded tiles, or simple pixel finders where marked; every one has its ± and is an estimate.

**What changed against the first read.** YouTube works and holds the right material: a channel of animation walk references (barefoot or light clothing, free arms, plain background, fixed camera, front and side views in one frame, grid overlay). One clip is real time, which fixes cadence honestly. Three clips: one real-time man, two women (one slowed by an unstated factor).

**Limits, stated first.**
- The two women's clips are in **slow motion at an unknown factor**. I give their timing only as shares of the gait cycle, never in seconds. The man's clip is real time.
- Neither source has markers. **Pelvis turn, hip drop and the shoulder counter-turn are only coarsely readable** (they are small angles, so a width ratio or a level line is ill-conditioned). I give what is solid, and say what is not.
- Resolution: man 1280x720 (his body about 585 px tall); woman A 640x360 (about 150 px; source ceiling, no higher stream exists); woman C 1440x1080 (about 480 px tall in the front view, about 300 px in the side view).
- The clips are animation references, so the walkers are asked to walk "normally" on a mark. They look natural but are not candid.

## Clips

| id | who | view | URL | window | rate / resolution | playback | tab |
|---|---|---|---|---|---|---|---|
| B | man, "athletic", black sleeveless suit and leggings, barefoot, arms free | side (left panel) and front (right panel), fixed camera | youtube.com/watch?v=GBkJY86tZRE (Endless Reference, "Walk Cycle ... Athletic Male ... Realtime") | whole clip 0-5.58 s | 25 fps (changes every 0.04 s), 1280x720 | **real time** | tab-2 |
| A | woman, young adult, orange tank top, grey shorts, barefoot, arms free | side and front, fixed camera, grid overlay | youtube.com/watch?v=G8Veye-N0A4 ("Walk Cycle ... Young Adult Female ... Slow Motion + Grid") | 0-8 s read (stands, starts, walks); 24.7 s clip | 25 fps grid, 640x360 (source ceiling) | **slow motion, factor unstated** (video frames are 25 fps; a stride takes about 3.7 video s) | tab-2 |
| C | woman, "casual", crop top and leggings, barefoot, arms free | front (right panel), side (lower panel), grid overlay, camera fixed (she walks across and toward it) | youtube.com/watch?v=gCO8pq-3KF0 ("Casual Walk ... Female ... Slow Motion + Grid") | 4.0-11 s | 30 fps grid (changes at 2.04, 2.07, 2.10 s), 1440x1080 | **slow motion, factor unstated** | tab-2 |

Not used: no clip showed a start for the man (clip B opens mid-first-step) or a stop for the women (A and C were not read to their ends). Pexels free stock was not retried.

## What was measured

### Man (clip B, real time, 25 fps)

Pixel finders on every frame (feet spread = horizontal extent of the lowest 35 px of the silhouette; head-top row; both marked "finder"), plus hand readings on tiles.

| item | value | ± | how |
|---|---|---|---|
| Step period | 0.52 s mean (0.48-0.56 between spread peaks at 1.10, 1.62, 2.10, 2.66, 3.14, 3.70 s), so **115 steps/min** | ±0.03 s, ±6 spm | finder on feet spread |
| Step length (heel to heel at contact) | about 0.37 body height; with 1.8 m stature that is 1.3 m/s | ±0.03 H; stature assumed | tiles t=1.10, 1.62 |
| Head bob | head-top row 59-65 (highest, mid-stance) to 83-88 (lowest, double support): **22-24 px peak to peak of 585 px = 3.8-4.1 % H** (about 7 cm) | ±0.4 % H | finder; the camera is fixed (floor row steady at 645-651) |
| Bob phase | highest 0.78, 1.34, 1.86, 2.34 s; lowest 0.58, 1.08, 1.56, 2.10 s: twice per stride, high at mid-stance, low at double support | ±0.04 s | finder |
| Standing head against walking head | standing head row 77; mid-stance row 62-65: **the head is about 2-2.5 % H higher at mid-stance than standing** | ±0.5 % H | finder |
| Arm swing at the shoulder | forward arm about 25-30° ahead of vertical, back arm about 30-35° behind: **about 55-65° peak to peak** | ±8° | tiles t=1.10, 1.62 |
| Elbow bend through the swing | forward arm 20-35° flexed; back arm 5-10° (nearly straight) | ±8° | same |
| Arm timing | forward arm peaks at the heel contact of the **opposite** leg (within one frame, 0.04 s); back arm peaks at its own leg's heel contact | ±0.04 s | same |
| Hand | loosely curled, fingers relaxed, wrist neutral to slightly extended | | tiles |
| Hands in the front view | the swinging hand crosses slightly in front of the thigh at the forward peak | | front tiles t=1.10-1.86 |
| Trunk, side | upright to about 3-5° forward, steady through the stride | ±3° | side tiles |
| Swing knee | flexion at toe-off about 30°, about 35-45° one frame-step later; **peak not resolved**: the far leg hides behind the stance leg in the side view. Floor under it: at least 40° | ±12° | tiles t=1.14-1.54 |
| Heel contact | heel first, near-straight knee, toes up | not measured finer | tiles |
| Heel rise and toe-off | heel lifts late in stance (not timed finer than the 0.08 s tile step); foot leaves the ground when the ankle is plantar-flexed, thigh about 20-30° behind vertical | ±0.08 s | tiles t=1.10-1.14 |
| Shoulder turn (front) | vest width at chest narrows by about 4-8 % at double support against mid-stance, so the shoulders turn about 15-25° out of the frontal plane at the extremes; **ill-conditioned** (1 px is 1 %); read it as "visible, of the order 10-20°, not a number to build on" | large | front tiles t=1.10-1.86 |
| Shoulder tilt (front) | at most 3-5° | ±3° | same |
| Pelvis turn and hip drop | **not measured**: the black legging has no landmark | refused | |

**Stop to standing (clip B, 4.0-5.58 s, finder + tiles).** The last full step peaks at 3.70 s (feet spread 539 px). The next step is **shorter** (spread 478 px at 4.30 s). The feet are together by about 4.78 s (spread 335 px, the standing value, steady to the end). So **two steps, about 1.1 s, from last full step to rest: one shortened step, then the trailing foot closes up.** The head row falls to the standing value (77) during the second step and stays; the arms stop swinging and hang by about 4.8 s. No lean back or forward was read. The clip does not show a stop with a pause between steps.

### Woman A (clip A, slow motion, 25 fps, 640x360 source)

Timing in shares of the cycle only.

| item | value | ± | how |
|---|---|---|---|
| Start from standing | stands still about 1.2 video s; **the first foot to leave is the trailing one on the near side**, the other foot follows; trunk leans forward about 5-8° and the head stays level through the first step | ±4° | side sheet t=0.02-3.62 |
| Steps to pace | the first step already spans about the same length as later steps (heel-to-heel about 0.4 H by the second contact); the arms start swinging with the second step (first step the near arm hangs) | | same, step length from sheet |
| Step length | about 0.40 H heel to heel | ±0.04 H | tiles t=3.2-5.0 |
| Step period | about 1.85 video s, stride about 3.7 video s (a slowed clip; use only as 100 % = one stride) | | tiles |
| Arms | **small swing: about ±10-15° at the shoulder, elbow bent about 15-25°**; the front view shows the arms hanging close, shoulders almost square to the lens | ±8° | side and front sheets |
| Shoulder and waist lines (front) | shoulders level to within 2-3° on every tile read; the shorts' hem moves with the leg (not a pelvis reading) | ±3° | front sheet t=3.2-6.0 |
| Trunk | upright within 3-5° | ±3° | |

### Woman C (clip C, slow motion, 30 fps, 1440x1080)

| item | value | ± | how |
|---|---|---|---|
| Step length | about 0.41 H heel to heel | ±0.04 H | side tiles t=5.8, 6.0 |
| Arm swing | forward arm about 20-25° ahead, back arm about 30-35° behind (straighter); **about 50-60° peak to peak, elbow 25-30° flexed on the forward arm**; timing opposite leg as in clip B | ±8-10° | side tiles t=4.6-6.0 |
| Shoulders (front) | level to within 2-3° on all six tiles at t=8.0-9.25 (grid lines are horizontal) | ±3° | front tiles |
| Waistline (front) | waistband level to within about 3° at t=8.0, 8.25, 8.5, 8.75; **tilts about 4-5° at t=9.0-9.25 (the step where the pelvis is turned)** so the **hip drop on the swing side is of the order 3-5°** | ±3° | front tiles with level grid lines |
| Pelvis turn (front) | the waistband narrows by about 10-15 % between t=8.5 and t=9.25, with the near hip going back; that reads as roughly 25-30° but it includes the leggings' fit and the camera's changing distance as she approaches, so **I give it as "visible, not quantified"; the literature (below) says a total of about 10-12° and I believe the literature** | refused as a number | same |
| Torso (front) | rib cage and pelvis turn against each other: the bra line stays square while the waistband turns at 9.0-9.25 | qualitative | same |
| Foot placement (front) | each foot lands under the body line, the swing foot passes close to the standing leg; step width about 5-8 % H, toes out about 5-10° | ±3 % H | front tiles |

## Woman versus man

Weakly supported, three walkers. Observations only:
- Step length about 0.40-0.41 H (women) against about 0.37 H (man at 115 steps/min): within error, no difference.
- Head bob 3.8-4.1 % H in the man; the women's bob was not measured on this pass (the first read found about 3 %).
- Arm swing is larger in the man's clip (about 55-65° peak to peak) than in woman A (about 25° peak to peak) and woman C (about 50-60°). Woman A swings least. This is person and instruction, not sex: one woman swings as much as the man.
- Pelvic hip drop and a more marked pelvis turn are often said to be larger in women. The footage shows a visible drop (about 3-5°) in woman C only; it was not readable in the other two walkers, so I do not claim a sex effect.

## Literature

Only what was opened. All three are open access and were read as full text.
- **Moissenet, Leboeuf & Armand, Scientific Reports 2019**, "Lower limb sagittal gait kinematics can be predicted based on walking speed, gender, age and BMI" (PMC6606631). A regression fit on 54 healthy adults from the public gait dataset by Schreiber & Moissenet (Scientific Data 2019, PMC6610108, opened; its text gives no curve values, only the participant table and the protocol). The model gives key-point angles from speed (dimensionless, Froude number), age, sex (female 0, male 1) and BMI. **The "women" and "men" columns below are my own computation from its published coefficients** at Froude 0.44 (about 1.25 m/s), age 30, BMI 22 (women) and 23.5 (men). They are not numbers printed in the paper.
- **Normative column of PMC4016931** ("Gait Patterns in Hemiplegic Patients with Equinus Foot Deformity", BioMed Research International; the healthy comparison group, speed 127.8 ± 11.2 cm/s, cycle 1.1 ± 0.1 s, no sex split). The only source I opened that prints pelvis values.
- **Fukuchi, Fukuchi & Duarte, PeerJ 2018** (PMC5922232, opened): overground and treadmill data for 42 adults at comfortable speed and at 70 %/130 %. **Its text prints no joint-angle values** (curves are in the figures and the c3d files), so it is cited for the design and not for any number below.
- Kadaba 1990, Winter and Perry were **not** opened. The first read's cross-check to Wikipedia's "Lower-limb walking pattern" stands as before.

| quantity | women (computed, Moissenet 2019) | men (computed) | normative column (PMC4016931, no sex split) | footage (this read) |
|---|---|---|---|---|
| Hip flexion at heel contact | 27° | 23° | 30.9 ± 5.9° | thigh about 30° (first read, man) |
| Hip peak extension, late stance | -11° at 54 % of cycle | -17° at 55 % | -9.4 ± 5.7° | thigh 20-30° behind at toe-off (±8°): over-reads a little; includes pelvic tilt |
| Hip flexion peak in swing | 28° | 23° | 32.6 ± 5.4° | not resolved |
| Knee at heel contact | -2° (straight) | -3.5° | 4.5 ± 3.5° | near straight (first read ≤10°) |
| Knee loading-response peak | 11° | 11° | 16.0 ± 5.9° | first read 5-10° |
| Knee at toe-off | 35° | 33° | 38.9 ± 6.2° | about 30° (±12°) |
| **Knee peak in swing** | **55° at 74 % of cycle** | **53° at 73 %** | **64.9 ± 5.6°** | at least 40°; peak hidden (see above) |
| Toe-off | 64 % of cycle | 63.5 % | swing 39.7 ± 1.7 % of stride | not timed |
| Ankle at heel contact | -1° (neutral) | 0° | 2.6 ± 4.2° | **foot** toes up about 15° in the room frame (first read); the joint is neutral and the shank leans back so the foot is up |
| Ankle peak dorsiflexion, mid-stance | 15° at 47 % | 15° at 47 % | 15.9 ± 4.1° | not measured |
| **Ankle plantarflexion at push-off / toe-off** | **-16° at 66 %** | **-15° at 66 %** | **-10.4 ± 5.4°** at toe-off | plantar-flexed about 30° at late stance in the first read; mismatch: that was the whole foot angle, ankle plus shank |
| Pelvis rotation about the vertical | not in the sagittal paper | not in it | **minimum -5.8 ± 2.5°; if symmetric, about 12° peak to peak** | shoulders and rib cage turn visibly; pelvis not quantified |
| Pelvis frontal-plane tilt ("drop") | not in it | not in it | minimum -3.9 ± 1.9° (the hip ROM in the coronal plane 13.7 ± 3.2°) | about 3-5° (woman C, ±3°) |

**Where footage and literature disagree.**
- **Knee peak in swing.** Footage floor 40° (hidden), literature 53-65°. I believe the literature: the side view hides the swing knee behind the stance leg at the moment of peak. The game's walk should use about 55-60°.
- **Ankle at heel contact.** The first read's "toes up about 15°" is a foot-in-space angle. The ankle joint itself is about neutral. A game that drives the ankle joint must start at 0° and let the shank do the rest, or the foot will point 15° too far up.
- **Pelvis turn.** The footage cannot give it. Take the literature's total of about 12°, which is small.
- **Women's hip is more flexed, men's more extended.** The regression has a 4-6° hip offset by sex (women more flexed). The footage cannot test it.

## What the game's walk must do (updated, body terms)

This replaces the first read's list where they differ. "Cycle" is one stride, 0-100 %, heel contact at 0 %.

1. **Pace.** Everyday walking is about 115 steps/min (0.52 s a step, stride about 1.05 s) at about 1.25-1.3 m/s, with a step of about 0.37-0.41 body height. The earlier 107 and 85 steps/min readings were a bit slow and a stroll. At 100-115 steps/min the head, arms and legs below keep the same shape.
2. **Legs.**
   - Contact at 0 %: hip about 25-30° flexed, knee near straight (within ±5°), ankle at 0°.
   - Loading to about 15 %: the knee bends about 10-15°, then straightens. Never locked.
   - Mid-stance, about 45-50 %: the ankle dorsiflexes about 15° as the shank moves over the foot.
   - Heel lifts about 45-50 %. Toe-off at about 63-64 % of the cycle (so about 12 % of the stride is double support per pair, 36-37 % is swing).
   - At toe-off: the hip is about 10-15° extended, the knee about 35° flexed, the ankle plantar-flexed about 15° (joint angle).
   - Swing: the knee peaks at **about 55-60° at about 73-75 %**, then straightens toward contact.
3. **Pelvis (small, and slow).** About 12° total turn about the vertical, back of the swing-side hip at toe-off, forward at contact. A pelvic drop of about 3-5° on the swing side (not 0, and not above 6°), peaking just after toe-off of that leg. The footage did not give these; they come from the literature, and the owner should judge the feel.
4. **Shoulders turn the other way** from the pelvis. Visible in all three clips but small; about 10-20° total is plausible. Keep the head facing forward and level; the head does not turn with the shoulders.
5. **Head.** Bob about 3-4 % of body height (5-7 cm for a 1.75 m body), twice per stride: highest at mid-stance, lowest at double support. At mid-stance the head is 2-2.5 % higher than when standing, so a start must rise slightly and a stop must settle to the standing height. A sideways sway of 3-4 % once per stride (first read). Smooth sinusoids.
6. **Arms, free.**
   - Swing about 50-65° peak to peak at the shoulder, about 25-30° forward and 30-35° back from vertical. A quiet walker (woman A) swings only about 25° peak to peak, so make it a parameter.
   - Each arm is **opposite its own leg**: the forward arm peaks at the opposite foot's heel contact; the back arm at its own foot's heel contact. About 0.04 s of tolerance.
   - The elbow flexes about 20-35° at the forward peak and 5-10° at the back peak (the arm nearly straightens behind), never rigid.
   - Hand: loosely curled, wrist neutral.
   - A carried board changes this: the arm on the board side cannot swing. Swing the free arm only, a little wider, and let the carrying shoulder drop slightly.
7. **Trunk.** Upright to about 3-5° forward. It does not bob forward and back; it keeps a steady lean with the head over the feet.
8. **Feet.** Heel first, foot flat within about 0.1 s of contact; narrow track (swing foot passes close to the midline), toes out about 5-10°.
9. **Start from standing (one clip, woman A; treat as indicative).** About 1.2 s of stillness is not needed in a game, but the order is: lean the trunk forward about 5-8° first; the **trailing foot** lifts first; the first step is already almost full length; the arms begin to swing with the second step, not the first. Reach full pace in about 2 steps.
10. **Stop to standing (one clip, man B, real time).** The last full step is followed by **one shortened step** (feet spread about 0.7 of a normal step's by the finder, 0.6 s after the last full step) and then the trailing foot closes to a feet-together stand, **about 1.1 s in all, 2 steps**. The head drops back to the standing height, the arms stop swinging and hang by the end. No hesitation: the stop is a decaying walk.
11. **No numbers should be built from**: pelvis turn and shoulder turn from this footage (read the literature column), the swing-knee peak from the side view (the leg is hidden), and any timing in seconds from clips A and C.

## Not measured, and why (second reader)

- Pelvis turn and shoulder counter-turn as numbers: no marker, ill-conditioned width ratios.
- The swing knee's true peak: the side view hides it.
- Ankle at push-off as a joint angle: the shank and the foot are measured together by eye; the literature column is the only joint value.
- Trunk side lean: not visible in these views at the resolution; not claimed.
- A real-time woman: none found; her timing is in cycle shares only.

## Files outside the repo (second reader)

Stamped contact sheets and stills, in the folder `walkref/second/` of this session's scratchpad:
- Clip A (woman, 640x360): `sheet-A-woman-ER-survey-1.5s-steps.jpg`, `still-A-woman-ER-side-t4.52-t4.76-gridded.jpg`, `sheet-A-woman-ER-side-start-t0.02-3.62-0.4s.jpg`, `sheet-A-woman-ER-side-t3.2-5.0-0.2s.jpg`, `sheet-A-woman-ER-front-t3.2-6.0-0.2s.jpg`
- Clip B (man, real time): `sheet-B-man-ER-realtime-survey-1s-steps.jpg`, `sheet-B-man-ER-side-t0-1.8-0.2s.jpg`, `sheet-B-man-ER-side-one-stride-t0.26-1.34-0.12s.jpg`, `sheet-B-man-ER-side-arms-t1.10-1.62-1.86.jpg`, `sheet-B-man-ER-legs-swing-t1.14-1.54-0.08s.jpg`, `still-B-man-ER-swing-leg-t1.22-1.30.jpg`, `sheet-B-man-ER-front-torso-t1.10-1.86.jpg`
- Clip C (woman, 1440x1080): `sheet-C-woman-ER-casual-survey-1.1s-steps.jpg`, `sheet-C-woman-ER-casual-front-t8.0-10.5.jpg`, `sheet-C-woman-ER-casual-front-torso-pelvis-t8.0-9.25.jpg`, `sheet-C-woman-ER-casual-side-t4.6-6.0-0.2s.jpg`
