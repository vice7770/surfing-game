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
