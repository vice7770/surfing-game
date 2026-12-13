# Canyon board carry walk reference

| Footage | Visible motion |
| --- | --- |
| [Lachlan Ross, side view](https://www.pexels.com/video/a-surfer-walking-along-a-beach-8775689/), player 5.8–6.4 s | The incoming right foot reaches with its toes up and settles flat. The trailing left heel rises while its toes stay down briefly. The knee then folds into swing. |
| [Roman Odintsov, rear view](https://www.pexels.com/video/a-surfer-carrying-surfboard-while-walking-on-the-shore-9185705/), player 2.0–3.2 s | The left foot settles as the right heel rises. The board remains tucked under the right upper arm. The loose left arm moves modestly, while the cuff it holds swings farther. |

These views establish the order of the motions. Perspective, partial occlusion and unknown capture speed limit measurements of joint angles, loading and step cadence.

## Initial hand-tuned pass

The existing Mixamo upper leg and shin IK carry each ankle through the step. The foot bone pitches toes down just after lift and toes up on approach, then returns to its flat bind orientation at landing. The opposite foot keeps its world-space placement throughout. The hips shift slightly toward the support foot during swing, and the free left hand follows the actual right-leg step. The short board moves with the hips and the right hand stays constrained to its rail through turns and stops. All amplitudes are animation choices based on what is visible in the references.

## Frame-by-frame revision

Google MediaPipe Pose Landmarker Heavy ran offline on both downloads in video mode. It tracked all 176 decoded frames in the selected Odintsov window and all 157 in the Ross window. The captures use different crops and camera angles. Time in either player measures the edited video, so game cadence comes from the walk controls.

| Source | Full stride used | Tracks |
| --- | --- | --- |
| [Lachlan Ross](https://www.pexels.com/video/a-surfer-walking-along-a-beach-8775689/) | Source frames 143–213 at 29.97 fps, approximately 4.77–7.11 s. Left contact is followed by right contact around frame 182, then the next left contact. | The oblique angle separates forward travel better. Each moving ankle is measured relative to the opposite ankle for step progress and clearance. Heel and forefoot landmarks drive foot pitch. |
| [Roman Odintsov](https://www.pexels.com/video/a-surfer-carrying-surfboard-while-walking-on-the-shore-9185705/) | Source frames 81–237 at 30 fps, approximately 2.70–7.90 s. Right contact is around frame 159. | The rear angle exposes the hips, shoulders and loose left hand. Pelvis height and weight transfer, chest angles and left-wrist travel are aligned to the corresponding Ross steps. The black loop in the left hand moves independently. |

Contact frames are visual estimates. The left ankle in the Ross clip briefly jumps in estimated depth during leg overlap. The affected samples are interpolated between adjacent usable frames. Estimated depth and angle are approximate, especially around the board. The game smooths and scales tracks to fit each avatar, matches both clips at foot contact and eases the sole flat at each landing. It keeps existing terrain constraints, planted-foot turns, stops and right-hand rail IK. It plays 40 right-step samples and 32 left-step samples, counting the shared contact in both. The pose model and video files are used offline and are outside the game build.

## Walk-map round 1: the whole body from the videos (Claude, 2026-12-11, about 20:40 UTC)

*Behind the switch `?beachWalk=full`, off by default. With the switch off the walk is exactly Codex's: `BeachWalkSwitchOff.test.ts` replays scripted rig and walker sequences on all four avatars and compares every bone, the board and the footprints with digests recorded on Codex's code at d5352f09. Codex's text above is unchanged.*

### What the switch does

`?beachWalk=full` is read like the other switches (`devParam`, `src/scene/beachWalkSwitch.ts`). `BeachWalker` then builds `BeachWalkFullRig` in place of `BeachWalkRig`, and the bones are driven by angles taken from the two videos, so the walk fits any avatar. The pieces:

- `src/scene/beachWalkMapFrames.json`: one gait cycle as Fourier series, 6 harmonics per channel.
- `src/scene/beachWalkMap.ts`: samples the cycle and makes the gait from speed.
- `src/scene/BeachWalkFullRig.ts`: the bones and the contact layer.
- `src/scene/beachCarryHold.ts`: the board's hold.

The tools are in `walk-map/pose-tool/`. `pose.html` and `server.mjs` run MediaPipe in the browser and save the landmarks. `extract.mjs` turns the landmarks into the curves and the game file. `charts.mjs` draws the charts. `game-sheet.ts` takes the game stills.

### The data and the check

MediaPipe Pose Landmarker (heavy, CPU) ran on every frame of both clips: Ross 0–267 and Odintsov 0–489. The landmarks are in `walk-map/data/`.

On Ross's clip, knee and trunk angles were measured by hand on 10 frames across one stride and compared with the model's. 28 of 29 agree within 8° (97 %). The one miss is frame 210's left knee (21° from the model, 3° by hand). Of the 10 Ross overlays, 9 sit on the body. Frame 205 does not: the left foot is hidden behind the right leg, and the model puts it on the dangling leash cuff, about 10 cm off the body. Odintsov's overlays at 60, 100, 120, 140, 160 and 190 sit on the body. The coordinator accepted this pass with masking:

- **Masks:** Ross frames 61–65, 134–138 and 204–209, where the far foot is hidden; Odintsov frames 182 and 455.
- **Odintsov 161–163:** the model swaps the ankle, heel and toe labels. The knee tracks show the legs never swap, and frame 160 is a genuine cross-over, so the labels are swapped back rather than masked.

### Which picture gives which angle

The model's own 3D depth reads forward and back distances short. Its step spread is 0.17–0.35 leg lengths, and its thigh swing is half the normal range. So Ross's forward-back angles are rebuilt from the picture instead:

- The view is 42° off his walking line, and the camera is tilted 10.6°, found from his body's average up direction.
- A picture distance becomes depth through the view angle and height through the tilt.
- His left leg is hidden behind his right in every stride. The game drives both legs from his right leg, with the left half a cycle later. This is an even-gait assumption: his own left heel strike came 0.021 of a cycle (1.5 frames) later.

| Channel | From | Notes |
| --- | --- | --- |
| Thigh and shin pitch (so hip and knee) | Ross, picture | Right leg; the left is the right half a cycle on |
| Trunk lean, free-arm upper arm and forearm | Ross, picture | Forearm is the noisiest (12.9° rms about its fit) |
| Pelvis and chest turn | Ross, picture | Only the once-a-stride swing; see the trust note below |
| Pelvis drop, trunk side lean, leg and arm side angles | Odintsov, picture (rear) | His camera is held level by the sea horizon |
| Side sway | Odintsov, picture | Hips' midpoint against a straight line through his path: about ±0.02 leg lengths (±2 cm) |
| Foot pitch | Codex's tracks | The videos' ankles fail (below) |

Phase 0 is Ross's left heel strike. In the even gait, the right toe leaves at 0.169, the right heel strikes at 0.479, the left toe leaves at 0.669 and the left heel strikes at 0.979. Odintsov's stride is placed on the same cycle at his foot contacts: frames 59, 134, 200 and 280 fall at 0, 0.479, 1 and 1.479.

**Against normal walking** (Kadaba et al. 1990, J Orthop Res 8:383–392; Perry & Burnfield 2010, *Gait Analysis*, 2nd ed.), over Ross's right-leg cycle from its heel strike:

- **Thigh:** +21° at heel strike, −22° at 50–55 % and +24° at 90–95 %. The 46° range is normal.
- **Knee:** 21° at heel strike, against about 5° normally. It stays near 21° to 25 %, falls to 0–3° at 40–55 %, is 33° at toe-off (69 %) and peaks at 73° at 85 %. The normal peak is 60–65° at about 72 %; his comes later because his stance is longer.
- **Stance:** 69 % of the cycle, against 60–62 % normally.
- **Ankle:** fails. The foot landmarks are small and seen from behind. The picture reads swing at −120° and the model's depth −48°, both against about +10° normally. The game keeps Codex's foot pitch, and the ankle is not checked.

**How far the turning angles can be trusted.** Twist about the vertical comes from how wide the hips and shoulders look, and the model's depth agrees only loosely.

| Estimate | Pelvis swing | Chest swing |
| --- | --- | --- |
| Ross's picture (what the game plays) | ±5.2° | ±7.7° |
| Ross's depth | ±7.1° | ±3.4° |
| Odintsov's depth | ±4.0° | ±2.8° |
| Normal walking | about ±4–5° | — |

- **The swings:** take them as a once-a-stride swing of a few degrees, right in size and timing to within a few degrees. The chest turns with the pelvis rather than against it, which fits an arm braced on the board.
- **The standing twist:** the chest sits turned 24–30° left of the pelvis (right shoulder ahead) in every estimate. The game uses −28°. This is the least certain number in the mapping, because it rests on the model's assumed body widths.

### The contact layer

The legs are the only part the game adjusts. The upper body, pelvis and free arm play the mapped angles as they are.

- **Planted foot:** a two-bone IK puts each ankle on the walker's foot. The knee bends in the mapped knee's direction, and always forward.
- **Hips height:** the hips ride as high as the longer mapped leg allows. That leg is the one ahead in double support, then the swinging one as it reaches down, so the height never jumps.
- **Trailing foot:** a foot behind its hip lifts its heel to its mapped length.
- **Push-off:** from the other heel strike to toe-off, the push-off foot rolls over its planted ball.
- **Swinging foot:** it follows the mapped ankle exactly through mid-swing. Small gaps ease out after it leaves the ground and ease in before it lands.
- **Track width:** the feet keep Codex's track width. The videos' leg side-angles show in the swing, but stance feet stay on the walker's track.

How far the contact layer turns each leg segment away from its mapped direction (3D angle, surfer1 at the videos' pace):

| Segment | Mean | Largest |
| --- | --- | --- |
| Left thigh | 7.4° | 12.9° |
| Left shin | 8.5° | 14.5° |
| Right thigh | 4.5° | 10.4° |
| Right shin | 5.8° | 16.5° |

Part of the left leg's correction is the 10° shin side angle that the track width removes.

### Speed drives the gait

`walkGait` takes the stick (0–1). Step length and cadence each grow with the square root of the stick, as they do in human walking, and every angle's swing scales with the step. Below 0.9 steps a second the swings shrink further instead, so the speed still follows the stick.

The videos give the step: at the heel strike, the lead and trail reach of the mapped legs. They do not give the cadence. Ross's stride plays in 71 frames, which is 0.84 steps a second: too slow for a 73° swing knee. Read as 2× slow motion it is 1.69 steps a second (101 a minute). Odintsov's clip matches that at 4×. This factor is an assumption, because the files carry no capture rate.

| Stick | Speed | Step | Steps/s | Swing |
| --- | --- | --- | --- | --- |
| 0.25 | 0.18 m/s | 0.20 m | 0.90 | 0.47 |
| 0.5 | 0.36 m/s | 0.30 m | 1.19 | 0.71 |
| 1 | 0.71 m/s | 0.42 m | 1.69 | 1.00 |

*The full walk's top speed is 0.71 m/s for surfer1, against 1.24 m/s for Codex's walk.* That is the videos' pace on these assumptions: a short, slow walk with a board. Changing it means changing `VIDEO_CADENCE` or allowing a faster pace beyond the videos.

Turning and stopping steps are Codex's: the mapped swing applies only to straight steps.

### The board's hold

The hold matches Ross's, since his is a shortboard like the game's. It was measured by eye on gridded crops at six moments of one stride.

| Measure | Ross's clip | The game |
| --- | --- | --- |
| Pitch | about level (±8°) | 0° |
| Toe-in (nose toward the midline) | 6° (±10°) | 6° |
| Roll onto the rail, lower rail out | 15° (±15°) | 22° |
| Share of the board behind the trunk's centre | about 35 % (±8 %) | 35 % (station 0.39 at the trunk) |
| Board centre height | about hip + 0.11 m (±0.04 m) | follows from the hold |
| Hand on the lower rail, from the tail | station 0.47 (±0.05) | 0.45 |
| Which face is against the body | not visible at that size | the deck, as in Codex's hold |

Notes on the game's values:

- **Roll:** 22° lets the upper arm pass outside the top rail. At 15° the arm's capsule runs 3 cm into the board.
- **Hand:** at 0.45 every avatar's arm reaches.
- **Top rail:** it sits under the armpit, 11 cm below the shoulder joint and 4 cm in from it.
- **Movement:** the board follows the shoulder joint, so it bobs and sways with the trunk. It also turns with the chest's stride swing.

Odintsov carries a longer board, with a big keel fin, steeply nose-up: the tail at knee height and the nose above his head. That is a contrast only and is not used. The board's model and size are unchanged.

### Evidence

All numbers are headless, from `BeachWalkFull.test.ts`, at the videos' pace on all four avatars unless noted. Run it with `PRINT_WALK_MAP=1` to print the tables.

- **Round trip:** the mapped angles put on the skeleton and measured back, with the contact layer off, match the cycle within 0.25° at every phase (the worst is the chest turn, 0.25°).
- **In-game angles at the four moments of each step** (foot down, mid-stance, push-off and mid-swing, for each leg), against the brief's ±8°:
  - **Upper body, pelvis and free arm:** within 2.0°.
  - **Legs:** 2 to 4 of 88 checks miss, depending on the avatar, the worst by 9.4°. The ankle is not checked.
  - **The misses** are of three kinds:
    - **Heel strike:** the trailing knee reads 8–9° against the video's −0.6°. A knee cannot bend backward, and near straight 2 mm of hip-to-ankle distance is worth 8°. The video's angles put both ankles within 1.2 cm of the game's there.
    - **Leading knee at heel strike:** it reads 13–14° against the video's 21°, 7–8° straighter on every avatar; only surfer3's right knee reaches 8.0°. The same tiny ankle gaps apply: the hips ride at the longer leg's height, which straightens the shorter-reaching knee.
    - **Push-off:** the stance (loading) thigh reads 8–9° flatter than the video's. Here the video's angles would put the planted ankle 8–9 cm ahead of where the foot is planted. In the pictures, the planted foot's path under the hips stalls at each heel strike, so taken literally it would slide forward.
  - The charts mark each miss, with its moment and leg, and plot that gap over the stride.
- **Foot slide:**
  - **Through stance:** under 1 mm on every avatar.
  - **Ball of the foot while it rolls:** 1.1–1.2 cm, a single step at the start of the roll.
  - **Turns, stops and slope:** a walk with turns, stops, a blocked step and a slope leaves 12–13 footprints. The ankles and balls never go below the sand; the lowest is 1.1 cm above.
- **Hand on the rail:** the wrist reaches its grip point on the board's bottom face (12 cm in from the lower rail) to within 0.1 mm.
- **Board against the body** (capsules around the bones), smallest gap over the walk:

  | Body part | surfer1 | All four avatars |
  | --- | --- | --- |
  | Torso | 6 mm | 2–44 mm |
  | Chest | 6 mm | 3–36 mm |
  | Right thigh | 13 mm | 10–46 mm |
  | Right upper arm | 20 mm | 20–37 mm |

- **Cost:** the rig's update takes about 10 µs a frame with the switch off and 21–23 µs with it on (two runs), headless (Node), surfer1.
- **Pictures:**
  - `walk-map/charts/walk-map-angles.svg`: the main angles over one stride, the videos against the game.
  - A sheet of video frames next to game stills (side, rear and his camera, with the switch on and off) at the right leg's four moments. It is kept outside the repo because it contains video frames.

### Limits

- **Video timing:** the cadence and the top speed rest on the 2× slow-motion reading.
- **Ankle:** the ankle is not mapped. The foot pitch is Codex's, and on push-off the contact layer's roll over the ball.
- **Twist:** the standing chest twist (−28°) and the turning swings are only as good as the model's width reading.
- **Even gait:** the left leg is the right leg half a cycle on.
- **Side angles:** they come from a different walker (Odintsov) carrying a different board.
- **Hold:** the board's hold was measured by eye at 3/4 rear, so the roll and toe-in are loose.

**What a true side-on clip would add.** A side-on clip of a surfer walking with a shortboard would remove the 42° view angle, the camera tilt and the depth guess behind every forward-back angle. Hip and knee would then be read directly, likely within 2–3° rather than the 5–10° these corrections may hide. The ankle and the foot's roll would become measurable, and the step length and the hips' forward speed through stance would come straight from the picture. That would settle the heel-strike stall that causes most of the contact layer's corrections. The board's pitch would also be measured directly instead of estimated.

## Port builder: round 1 on main (Claude Opus 5.5, 2026-12-12, about 12:49 UTC)

*Round 1 above is kept as reviewed on `claude/beach-walk-map` (2adb52b6). This section records the port onto main
1a4404f1 on `claude/beach-walk-port` and then `claude/beach-walk-main`, and corrects round 1 where the port found it
wrong. Codex's text and round 1's text are unchanged.*

### What was ported

Only round 1's own changes (`git diff d5352f09 2adb52b6`), not its branch. Main's walker had changed in one way since
d5352f09: the carried board is now `BEACH_BOARD_SHAPE`, a round-pin shortboard. The terrain wrap in `src/main.ts`
holds the bar's `blocked` test, and the camera boom, the surfers and Beach detail are outside the walker, so no other
walker code clashed.

- **The board's hold** now uses the board that is carried, `BEACH_BOARD_SHAPE`, in place of the ridden board's shape.
  The hold is set in stations and rails, so its numbers are unchanged. The board is about 3.4 cm wider at the trunk's
  station (0.39) and 2.3 cm wider at the grip (0.45), and 3–4 mm thinner there.
- **The switch** is still `?beachWalk=full`, off by default. No online room can reach the walk: `startBeach` leaves
  online play first, and the beach is started only from the solo Canyon surf panel. So no room pin is needed.

### Switch off

`BeachWalkSwitchOff.test.ts` digests were recorded on de13c22b before the port, and give the same on a clean main
1a4404f1. They cover the rig, the walker on a slope with turns, stops and a blocked step, and a new walk into the
bar's kiosk and a canopy through the bar's own `blocked` test. The port passes them on all four avatars. Round 1's
digests from d5352f09 no longer apply: the rig's are the same, but the walker's differ because main's carry board moves
the grip.

### Switch on: round 1's checks rerun

All four avatars, at the videos' pace, headless.

| Check | Round 1 review | Port |
| --- | --- | --- |
| Round trip | within 0.25° | within 0.25° (chest turn) |
| Upper body, pelvis, free arm | within 2.0° | within 2.01° |
| Legs beyond 8° | 2–4 of 88, worst 9.4° | 3, 2, 4, 3 of 88; worst 8.6°, 8.5°, 9.2°, 9.4° |
| Foot slide through stance | under 1 mm | 0.3–0.8 mm |
| Ball slide while rolling | 1.1–1.2 cm | 1.1–1.2 cm |
| Wrist to its grip | 0.1 mm | under 0.1 mm |
| Top speed | 0.71–0.77 m/s | 0.71, 0.73, 0.77, 0.77 m/s |

The board against the body is the only check that changed, because the board did:

| Body part | Round 1, surfer1 (all four) | Port, surfer1 (all four) |
| --- | --- | --- |
| Torso | 6 mm (2–44) | 8 mm (4–44) |
| Chest | 6 mm (3–36) | 4 mm (0–34) |
| Right thigh | 13 mm (10–46) | 17 mm (15–53) |
| Right upper arm | 20 mm (20–37) | 3 mm (3–33) |

With the ridden board's shape swapped back in, the port gives round 1's numbers exactly, so the change is the board's.
The chest touches its capsule on surfer2 (0 mm), and the upper arm is 3 mm off surfer1's. Nothing goes through.

**Cost:** the rig's update takes 10–12 µs a frame with the switch off and 23–24 µs with it on, headless (Node),
surfer1, in two runs.

### The bar, with the switch on

Each avatar walked east into the kiosk and into the first canopy (`BeachWalkFull.test.ts`), with the switch on and
off. In both modes:
- the root stops 0.1–0.5 cm short of the edge;
- no root position and no ankle is ever inside the bar;
- the walk stays still for the last 2 s.

The feet land closer with the switch on. The mapped step reaches farther ahead, and the walker checks only the ankle's
target.

| Approach | Switch | Ankles, closest | Balls of the feet, deepest | Footprint centres, deepest |
| --- | --- | --- | --- | --- |
| Kiosk | off | 20.9 cm short | 6–8 cm short | 15.7 cm short |
| Kiosk | on | 2.3–18.5 cm short | up to 11.1 cm in | up to 3.0 cm in |
| Canopy | off | 10.6 cm short | up to 4.1 cm in | 5.4 cm short |
| Canopy | on | 6.3–13.0 cm short | up to 6.4 cm in | 1.2–8.1 cm short |

### Corrections to round 1

- **The walk could stick (fixed).** At full stick from standing, after a turn of 90–135°, round 1's full walk stopped
  after about 0.4 m. This happened in 4 of 16 directions on surfer1 and 6 of 16 on the others.
  - On random routes on a slope (40 runs of 6 legs per avatar), it stuck in 34–43 legs per avatar.
  - The cause: the leading foot lands far ahead of the hips (the mapped reach), so `liftNext` took it for the foot
    holding the step back. It lifted it again and swung it in place, while the trailing foot held the hips at its
    reach.
  - The fix, with the switch on only: a far foot ahead of the hips is not lifted again. After it, 0 of 32 directions
    and 0 random legs stick. The straight walk's numbers are unchanged.
- **Feet in the sand (partly fixed).** Round 1's claim that "the ankles and balls never go below the sand" held on its
  one test route only.
  - On the random routes, the balls of its feet went up to 4.4 cm into the sand.
  - One cause: the rolling foot's ball was read after the hips had moved that frame. The fix keeps it from starting
    below its rest height above the sand, and leaves the straight walk's numbers unchanged.
  - With both fixes, the random routes still put the balls 1.1–1.8 cm into the sand. That happens during a sharp
    turn while a mapped step runs, with the feet still on the old heading. There the planted foot's ankle can also
    pop up by about 5 cm for a frame or two. This is left for a later round. On the same routes, Codex's walk keeps
    the balls 1.5 cm or more above the sand.
- **Round 1's "around the beach" route** now walks differently, because it no longer sticks. It leaves 13 footprints on
  each avatar, and the lowest ankle or ball is 0.4–1.8 cm above the sand. Round 1 had 12–13 footprints and 1.1 cm.

## Coordinator's review of the port, Claude Opus 5.5 (2026-12-12, about 12:52 UTC, signed)

**Accepted, and merged into main at his word.** He said "goo merge the wallk to main", after "Yes, port it".
`?beachWalk=full` stays off by default.

**Checked by me on the merge:**
- **The walk with the switch off is main's.**
  - The switch-off test, as recorded before any port code (5c26089c), passes 4 of 4 on main 1a4404f1's own code.
  - The final test has the same digests; only its comment changed. It passes 4 of 4 on the merge.
- **Types and tests:**
  - `tsc` is clean.
  - 47 of 47 tests pass in 8 files: BeachWalkSwitchOff 4, BeachWalker 11, BeachWalkFull 23, CanyonBar 1,
    BeachWalkRig 2, BeachGround 2, BeachFootprints 2 and BeachMaterials 2.
- **The port stays in the walker.** It changes `src/scene/BeachWalker.ts` and adds seven files beside it. It does not
  touch `src/main.ts`, the riding physics or the water.
- **The switch** reads `?beachWalk=full` through `devParam`. Any other value gives Codex's walk.

**Taken from the builder, not rerun by me:**
- the switch-on table;
- the distances at the bar;
- the cost per frame;
- the counts behind the two fixes.

**Kept:** the two round 1 fixes, both behind the switch. Without the first, the full walk freezes after a 90–135° turn
from standing, in 4–6 of 16 directions. He would meet that at once.

**Open with the switch on,** for the game sheet and his eye:
- the balls of the feet reach up to 11.1 cm into the kiosk's blocked area, and 6.4 cm at the canopy;
- in sharp turns there are dips of 1.1–1.8 cm into the sand, and the planted ankle pops up about 5 cm for a frame or two;
- the chest touches its capsule on surfer2, and the upper arm is 3 mm off on surfer1. Nothing passes through.

**Next:**
- Main goes into his ride build once he stops surfing, so his game does not reload mid-ride.
- Then the game sheet and the frame rate run in a GPU window.

**Update, about 13:11 UTC (coordinator):** he closed the walk work. His words were "im done with the beach walk" and "kill the port if needed and go with all other work".
- The game sheet stopped part-way and is not committed.
- The frame-rate run was not made.
- `?beachWalk=full` stays in main, off by default.
- The open items above stay open.

## Beach run round 2: walk, jog and run on the stick (Claude Opus 5.5, builder, 2026-12-12, about 18:10 UTC, signed)

*Behind the switch `?beachWalk=run`, off by default. With the switch off the walk is Codex's, unchanged: `BeachWalkSwitchOff.test.ts` passes against its recorded digests. `?beachWalk=full` is unchanged (`BeachWalkFull.test.ts` passes). The text above is unchanged.*

His words (about 17:00 UTC): the beach movement is not realistic; he wants running, and the controller's stick to drive it.

### What was unreal (phase 1, measured on surfer1, flat sand)

Ranked by how much shows at his camera:
1. **No run.** Codex's walk tops out at 1.12 m/s, the full mapping at 0.71 m/s. Real people with a board jog at 2.5–3 m/s and run at 3.5–4 m/s.
2. **Instant starts and stops.** Both modes reach 90 % of their speed in 0.10–0.13 s and stop within 0.23 s. A walk takes about one step (0.5–0.6 s) to start and one or two to stop (Brenière & Do 1986; Jaeger & Vanitchatchavan 1992).
3. **Flat-footed landings, 8 % double support.** Real walks land on the heel with about 20–24 % of the cycle on two feet (Perry & Burnfield 2010).
4. **Upright trunk and a stiff free arm** (elbow 31°, hand 6 cm fore-aft in Codex's walk). Runners lean 5–10° and carry the free elbow near 90° (footage read, clips A–C).
5. **The board's hold never changes.** In the run footage the board sits nose down 25–35° with the carrying arm near straight.

### What the switch does

- **Pace from the stick.** The left stick's tilt, past a round dead zone (the pad's own dead zone, 0.15 on a standard pad), is the pace from 0 to 1. A diagonal is as fast as a straight push. The pace maps to speed through a table: 0.45 → 1.35 m/s (walk), 0.62 → 2.0 m/s (the walk-to-run change), 0.78 → 2.7 m/s (jog), 1 → 3.6 m/s (run). The keys, the D-pad and touch walk at pace 0.45; holding **Shift** (the `crouch` binding; **LT** with the D-pad) runs. On the stick the tilt alone decides. Crouch does nothing on the beach. No other beach action uses Shift or LT (checked `Bindings.ts` and `Controls.ts`, including the Steam Controller driver's mapping). The hint under the screen says so when the switch is on.
- **A gait clock** (`src/scene/BeachRunStepper.ts`). Each foot stands for the duty share of the stride and swings for the rest. That gives double support at a walk (duty 0.62) and a flight phase at a run (duty 0.36). Speed eases toward the stick's at 2.2 m/s² and brakes at 3.2 m/s². Turns are made at up to min(7, 4/v) rad/s, and a reversal brakes first.
- **Planted feet never slide.** A planted foot rolls about its heel after a heel landing and about the ball of the foot at push-off. A swinging foot follows a landing prediction updated each frame; a sudden turn moves it no faster than about three times the body's speed. The body waits for a foot left out of reach, and a start from standing steps first with the foot furthest from the new direction.
- **The body** (`src/scene/BeachRunRig.ts`). The hips are lowest just after landing at a walk and at mid-stance at a run, and drop as far as each leg needs to reach. The trunk's lean, roll into a turn and counter-rotation are spread up the spine. The head holds level and looks into the turn. The free arm swings from its shoulder with its own elbow angle. The carrying hand holds the rail by IK.
- **The board** goes from Ross's walking hold (nose about level) to the running hold (nose down 30°, rolled 25° onto its rail, a little lower under the arm). It moves between the two over about half a second, not in the 0.1 s the gait takes to change when braking.
- **The bar** stops the run as it stops the walk. Its `blocked` test is wired into the walker's ground (`barFootprint`). The run looks ahead and brakes, and the body's front 0.26 m and each foot's toes are kept out.
- **Online rooms cannot reach the beach.** `startBeach` calls `leaveOnline()` first, unchanged.

### Numbers: game (surfer1, flat sand, steady 3–8 s) against references

| | Walk (pace 0.45) | Brisk (0.62) | Jog (0.78) | Run (1, or Shift) | References |
| --- | --- | --- | --- | --- | --- |
| Speed, m/s | 1.35 | 2.00 | 2.70 | 3.60 | Preferred walk 1.3–1.4 (Perry & Burnfield 2010). Walk-to-run change 1.9–2.1 (Thorstensson & Roberthson 1987; Hreljac 1993). |
| Step, m (footprints) | 0.70 | 0.83 | 1.00 | 1.28 | Walk ≈ 0.7 (Perry & Burnfield). Run step grows mostly by length (Cavanagh & Kram 1989). |
| Cadence, steps/s | 1.92 | 2.40 | 2.70 | 2.82 | Walk 1.8–2.0 (Kadaba et al. 1990). Run ≈ 2.7–3.0 at 3–4 m/s (Cavanagh & Kram 1989). |
| Two feet down / flight, % of time | 25 / 0 | 0 / 0 | 0 / 24 | 0 / 29 | Walk 20–24 % double support (Perry & Burnfield). Run at 3.2 m/s: stance 39 % of the cycle per foot, flight ≈ 22 % (Novacheck 1998). |
| Hips up and down, cm | 5.8 | 6.2 | 6.9 | 6.6 | Walk 3–5, rising with speed (Orendurff et al. 2004). Run 6–10 (Cavagna et al. 1976). |
| Landing foot, from standing | ≈ 22° toes up (heel) | ≈ 8° toes up | ≈ 4° toes down | ≈ 4° toes down (ball) | Walk heel strike (Perry & Burnfield). Habitually barefoot runners land on the forefoot or midfoot (Lieberman et al. 2010; run footage, clip A). |
| Trunk lean, hips to neck | −0.8° | +1.9° | +4.1° | +4.1° | Runners 5–10° (footage read). Surfer3 and surfer4: +1.8° walking, +6.9–7.2° running. |
| Free elbow / hand fore-aft | 31° / 26 cm | 62° / 33 cm | 89° / 28 cm | 89° / 28 cm | Run elbow ≈ 90° (footage, clip B). |
| Board nose down | 3° | | 30° | 30° | Walk ≈ level (Ross). Run 25–35°, on its rail (footage, clips A and C). |
| 90 % speed from standing | 0.57 s | 0.83 s | 1.12 s | 1.48 s | Steady walk by the end of the first step (Brenière & Do 1986). About 1.5–2 s to a run (footage). |
| Stop when the stick is let go | 0.42 s, 0.27 m | 0.62 s, 0.61 m | 0.83 s, 1.12 m | 1.12 s, 2.0 m | A walk stops in one or two steps (Jaeger & Vanitchatchavan 1992). |

Other surfers: all four bodies pass the same tests. Speed, step, cadence, flight, elbow and board are the same; the hips move 5.7–6.6 cm at the walk.

Soft sand costs walkers 1.6–2.5 times the energy of a firm surface (Lejeune et al. 1998; Zamparo et al. 1992). The game does not slow on soft sand; that is left open.

### Checks (`src/scene/BeachWalkRun.test.ts`, all four avatars)

**Route on a slope:** start, walk, run, reverse at a run, stop, curving turns, a slow sideways walk and a sharp turn.
- Planted heels, balls and soles drift 0.0 mm from where they touched.
- Planted ankles reach their targets (0.0 mm off).
- The lowest point of a foot is 3 mm into the sand, within the test's 5 mm.
- The fastest ankle moves 10.6–13.1 m/s (the run's swing).
- Before the two fixes in this round, a foot planted before a reversal was left 0.9 m behind (6.5 cm short of its target). A sudden turn also swung a foot at 17–18 m/s.

**Footprints:** they alternate, one per step, within 2.5 cm of the stride at the walk, jog and run. A run frame is 6 cm of travel.

**Board against body capsules** (walk-map round 1's capsules), smallest gap:
- Surfer1 at the run: arm 8 mm, torso 27 mm, right thigh 23 mm.
- Surfer2: arm 8 mm, thigh 19 mm.
- Surfer3 and surfer4: arm 8–24 mm, thigh 60 mm.
- Nothing passes through; the test fails below −4 mm.
- At the jog the first hold passed 15–19 mm into the carrying upper arm. Rolling the running board to 25° and tucking it 1 cm in fixed it.

**The bar (kiosk and first canopy), walk and run:**
- The root stops 26–42 cm short.
- Ankles stop 23–31 cm short, balls of the feet 9–19 cm short and footprint centres 18–26 cm short.
- Nothing enters.

**Controls:** the round dead zone, the diagonal at full tilt, half the travel giving half the pace, the keys at walk pace, Shift to run, and Codex's `beachAxes` unchanged.

### Sheets

- `run/sheets/run-stride.jpg`: walk, jog and run, one stride, side, rear and his camera. The camera is at offset (−5.3, 2.45, −2.65) after main 0b464fb5.
- `run/sheets/run-turn.jpg`: a 150° turn at a run.
- `run/sheets/run-stop.jpg`: the stick let go at a run. Each is 0.25 s apart.
- Rendered by `run/game-sheet.html` (served by the game's vite server: `?mode=run&paces=0.45,0.78,1&scene=stride|turn|stop`).
- The side-by-side with real frames uses Pexels stills kept outside the repo; the coordinator has the image.

### Frame rate (his address + `&beachWalk=run`, 2026-12-12 about 18:02 UTC)

- **Setup:** Chrome, a 1512×982 window at DPR 2, the 60 fps cap. The game was served from the branch on port 5261.
- **Preset:** written into the game's settings store for that origin before load. The values are each preset's own (`Graphics.PRESETS`), as choosing it in Settings writes them, with glow off. The stored preset was read back after load.
- **Machine:** the MacBook on battery (100 %, discharging). Load averages were 2.6–3.6 during the samples.
- **Samples:** 10 s each, standing, then running with Shift and an arrow, the direction changing every 2.5 s.
- **Missing switches:** main lacks these of his address: `cueLater legTwist barBreak seeThrough bedDetail causticSun thinFoam faceStreaks waterGlow tubeShade seaGuard bedFade frontPump reverseDip foamBody mapEdge canyonMiddle bandReach climbUnder barEdge` (and `frameCap`). They did nothing in this run.
- **Data:** `run/fps-beach-run.json`; driver `run/beach-fps.mjs`.

| Preset | State | Drawn fps | Frame gap p50 / p95 / max, ms | Main thread p50 / p95, ms | Sea rate | Canvas |
| --- | --- | --- | --- | --- | --- | --- |
| High | standing | 60 | 16.7 / 25.0 / 25.9 | 1.5 / 1.8 | 0.999 | 2611×1428 |
| High | running | 60 | 16.7 / 24.8 / 26.1 | 1.4 / 1.7 | 1.001 | 2611×1428 |
| Ultra | standing | 60 | 16.7 / 25.1 / 26.0 | 1.5 / 1.9 | 0.999 | 3263×1785 |
| Ultra | running | 60 | 16.7 / 25.2 / 25.8 | 1.5 / 1.8 | 1.002 | 3263×1785 |

**Reading the frame rate:**
- Running costs nothing measurable.
- The p95 gap of 25 ms is one 120 Hz refresh beyond the 60 fps beat. It is the same standing and running, so it is not the run's: 23–32 of 600 frames.
- This was on main's beach, not his ride build.

### Left open

- **Soft sand** does not slow or shorten the stride.
- **Uphill and downhill** use the same gait. The hips drop to keep reach on a slope, but there is no lean into a hill.
- **Lean on surfer1 and surfer2** is +4° at a run, below the footage's 5–10°, against +7° on surfer3 and surfer4 with the same pose. The cause is not measured.
- **The free hand** opens flat at the front of the run's arm swing. The fingers are not posed.
- **Stopping at the bar,** the run stops 26–42 cm short (the full walk stops within 2 cm). This is the braking look-ahead plus the 0.26 m front; his eye decides if that reads as hesitant.
- **Turning into the bar** is not tested apart from the two straight approaches.
- **His ride build:** the switch is on `claude/beach-run` only and is not merged.

## Coordinator's review of beach run round 2 (Claude Opus 5.5, 2026-12-12, about 19:12 UTC, signed)

I checked the hand-back against `claude/beach-run` e3d7cbb1 and reran the checks. The builder's section above stands as written.

- **Switch off:** `BeachWalkSwitchOff`'s recorded digests pass (4), so the walk without the switch is unchanged. `?beachWalk=full` is untouched (`BeachWalkFull` 23).
- **Checks:** `tsc` is clean, and `BeachWalkRun` 23 and `Controls` 33 pass. I reran them on e3d7cbb1, on his ride build after the merge, and on main after this merge.
- **Committed images are the game only.** The real stills stayed outside the repo.
- **The sheets agree with the phase-1 ranking:**
  - the run has flight, a heel kick and a bent free elbow;
  - the running carry holds the board on its rail by the hip, nose down;
  - starts and stops take steps.
- **Frame rate:** it was timed on main, which lacks his look switches, and on battery. The run is animation code with no GPU work, so the 60 fps on High and Ultra is enough for this change.
- **His decisions:**
  - "Yes, add it", about 18:25 UTC: in his ride build, with `&beachWalk=run` in his address;
  - "merge the walk", about 19:10 UTC: this merge into main.
- **Still open, from the hand-back:**
  - soft sand doesn't change the stride;
  - there is no lean on hills;
  - the run leans only +4° on surfer1 and surfer2, against 5–10° in the footage;
  - the free hand's fingers aren't posed;
  - whether the stop 26–42 cm short of the bar reads as hesitant is for his eye.

## Beach run round 3: soft sand, hills, the run's lean, the free hand and the bar (Claude Opus 5.5, builder, 2026-12-12, about 20:06 UTC, signed)

Branch `claude/beach-run-3` from main 9cd801d8. Everything is behind `?beachWalk=run`.
- **Switch off:** `BeachWalkSwitchOff`'s recorded digests pass (4), so the walk without the switch is unchanged.
- **`?beachWalk=full`:** unchanged (`BeachWalkFull` 23).
- **New tests:** `src/scene/BeachRun3.test.ts` (29). `BeachWalkRun` gained a dune route (27).

### What changed

1. **Soft sand.** `main.ts` gives the run a firmness: `beachFirmness(beachWetnessAt, beachDepthAt)` (`beachRunGait.ts`).
   - It is 1 in drawn water or where the wash memory is above 0.3, and 0 below 0.02, with a smooth step between.
   - The stepper eases the reading over 0.35 s.
   - Soft sand lowers the speed the stick asks for, the cadence (−4 %) and the flight. It lengthens the ground contact and lets the hips sink 1.5 cm more.
   - **Firmness follows what he sees.** Real damp sand stays firm far longer than the wash memory's roughly 2.5 minutes (memory below 0.02). The game follows the drawn wet sand on purpose, so the dark sand is the firm sand.
   - The memory starts at 0 on a new sea, so all dry sand reads soft until waves have washed it.
2. **Hills.** The stepper reads the grade along the heading over ±0.5 m.
   - Uphill costs speed and shortens the step. Cadence rises at the same speed, flight shortens and contact lengthens.
   - The trunk leans forward uphill and back downhill, more at a run.
   - The sole lies along the slope.
   - Downhill keeps the speed, with fewer and longer steps.
3. **The run's lean.**
   - **The cause:** the bodies' rest spines, not their bone axes (`setWorld` does not depend on the axes). At rest the hips-to-neck line leans −2.7° on surfer1, −2.6° on surfer2, −0.3° on surfer3 and −0.1° on surfer4, all backward. The same added spine turn therefore ended 2.5° apart. The spine segments also take the turn differently: the gain is 0.76 against 0.80.
   - **The fix:** the gait now asks for the trunk line's angle. The rig solves each body's spine turn for it (forward kinematics and three Newton steps, `BeachRunRig.leanForLine`).
   - The pose eases in from standing over the first 0.6 m/s, so a standing walker keeps its own rest pose.
4. **The free hand.** The fingers and thumb curl about each joint's own axis (the left hand mirrors the right).
   - At a walk they are relaxed and a little curled.
   - At a jog and run they make a loose fist, curled into the palm with the thumb over them.
   - The pose follows the running footage at the front of each swing (Pexels 7660363, 8–11 s). The first, looser pose was replaced after the real frames were set beside it.
5. **The bar.** The stepper now measures the room ahead to the toes' tip.
   - It casts three rays from the hips (the centre and ±0.13 m) to the first blocked point, then stops 1.5 cm short of it.
   - Braking follows that room, so the run slows into the wall instead of stopping at a fixed look-ahead.
   - A swinging foot whose toes would land inside is placed under the hips instead.
   - Pushing the stick into the wall stands still.
   - **The carried board stops at the wall too** (added after the coordinator's review).
     - The walker sets the board's outline in its own frame each frame: 24 stations a side, deck and bottom.
     - It sets it twice: as held now, and in the standing hold the board settles into after a stop. That hold's nose reaches further.
     - The stepper reads ahead from the forward-most point in each 3 cm lane across the heading. The walker stops when the nose is 9 cm from a wall, as a person carrying a board does. The 9 cm cover the arm's sway after the stop and a 60° wall.
     - A turn that would put more of the board inside a wall is held, so the walker goes on straight until the board clears.
     - Only the bar (`obstacleAt`, from `bar.blocked`) stops the board. It may still reach over water or a dune.
     - The board is not swung aside: stopping at the nose read right on the sheets.
6. **A fix found on the hills: the hips rise at most 0.8 m/s.** Round 2's hips could rise in one frame when a leg let go after a long push-off, which made the ankle pop.
   - Round 2's fastest ankle was 13.1 m/s; this round's is 10.4 m/s.
   - The same pop reached 17 m/s on the dune route before this fix.

### Numbers: game against references (surfer1; steady pace; probe `src/scene/beachGaitProbe.ts`)

"Source" means the number or direction comes from the cited work. "Model" means it is this round's choice, made safe and left to his eye.

| | Game | Reference | Kind |
| --- | --- | --- | --- |
| Walk speed, firm → soft | 1.35 → 1.22 m/s (−10 %) | Preferred walking speed on sand 1.21 against 1.34 m/s on stable ground (Jafarnezhadgero et al. 2019) | Source |
| Jog speed, firm → soft | 2.70 → 2.34 m/s (−13 %) | No running speed on sand found; sand costs runners 1.6 times the energy of a hard surface (Lejeune et al. 1998), about 1.2 times (Zamparo et al. 1992) | Model |
| Run speed, firm → soft | 3.60 → 3.06 m/s (−15 %) | As the jog | Model |
| Walk step, firm → soft | 0.70 → 0.66 m (−6 %) | Slower on every sand, slowest where the foot sinks deepest; longer step time on dry sand than on wet sand or a hard floor (Grant et al. 2024) | Source for the direction; size is the model's |
| Run step, firm → soft | 1.28 → 1.13 m (−11 %) | As above. A treadmill study found longer strides on sand (Zhu, Chen & Yi 2024), so the literature is mixed | Model |
| Cadence, firm → soft | walk 1.92 → 1.84, run 2.82 → 2.70 steps/s (−4 %) | Grant et al. 2024 (longer cycle on dry sand) | Source for the direction |
| Run flight, firm → soft | 29 → 19 % of the time | None found | Model |
| Firmness thresholds | firm above wash memory 0.3, soft below 0.02 | The drawn wet sand | Model |
| Wet to dry at a run | speed changes at most 1.05 m/s²; steps 1.27 → 1.13 m over about 6 steps | None | Model |
| Run speed uphill | +6 %: 3.28 m/s (−9 %); +10 %: 3.06 m/s (−15 %) | The cost of running rises steeply with grade (Minetti et al. 2002) | Direction from the source, −1.5 % per % grade is the model's |
| Run at 3.6 m/s, +7 % against level | cadence +4.5 %, step −4.3 %, flight −13.4 % | Cadence +4.5 %, stride −4.3 %, flight −13.7 % at 7 % and 4.17 m/s (Padulo et al. 2013, as cited by Lu et al. 2025) | Source |
| Run step by grade | −10 %: 1.33 m; −6 %: 1.31; level: 1.28; +6 %: 1.14; +10 %: 1.05 | Uphill shorter, downhill longer (Lu et al. 2025) | Source for the direction |
| Walk lean by grade | −10 %: −0.1°; −6 %: 0.7°; level: 2.0°; +6 %: 4.0°; +10 %: 5.2° | The trunk and pelvis tilt progressively forward uphill and backward downhill at 5 and 10 % (Leroux, Fung & Barbeau 2002) | Direction from the source, size is the model's |
| Run lean by grade | −10 %: 4.5°; −6 %: 5.9°; level: 8.0°; +6 %: 11.0°; +10 %: 12.8° | As above | Model for the size |
| Jog lean by grade | −10 %: 4.4° to +10 %: 11.5° | As above | Model for the size |
| Trunk line (hips to neck), all four bodies | walk 2.0°, jog 7.3°, run 7.9–8.0° (round 2: surfer1 and 2 +4.1°, surfer3 and 4 +6.9–7.2° at the run) | Runners 5–10° (round 2's footage read; the side frames of Pexels 7660363 on the lean sheet) | Target from the footage; each pace's value is the model's |
| Free hand, middle finger bent (knuckle to tip) | walk 44–45°, jog and run 112–113° | Loosely curled running hands (Pexels 7660363, 8–11 s) | Model, matched by eye |
| Bar, straight, walk and run | the board's nearest point 4–6 cm from the wall, never inside; the toes stop 91–95 cm short, the root 113–116 cm | A person carrying a board stops when its nose reaches the wall | Brief and coordinator's review |
| Bar, angled 20–60° from both sides, and a run turning 90° into it | the board's nearest point 0.5–8 cm from the wall, never inside; no foot point enters | As above | Brief and coordinator's review |

**Sources** (each was opened for this round, unless marked):
- Jafarnezhadgero A, Fatollahi A, Amirzadeh N, Siahkouhian M, Granacher U (2019). Ground reaction forces and muscle activity while walking on sand versus stable ground in individuals with pronated feet compared with healthy controls. *PLoS One* 14(9): e0223219. doi:10.1371/journal.pone.0223219.
- Grant BF, Charles JP, D'Août K, et al. (2024). Human walking biomechanics on sand substrates of varying foot sinking depth. *J Exp Biol* 227(21): jeb246787. doi:10.1242/jeb.246787.
- Lejeune TM, Willems PA, Heglund NC (1998). Mechanics and energetics of human locomotion on sand. *J Exp Biol* 201(13): 2071–2080. doi:10.1242/jeb.201.13.2071. The abstract was read through Europe PMC.
- Zamparo P, Perini R, Orizio C, Sacher M, Ferretti G (1992). The energy cost of walking or running on sand. *Eur J Appl Physiol* 65(2): 183–187. doi:10.1007/BF00705078. The abstract was read through Europe PMC.
- Minetti AE, Moia C, Roi GS, Susta D, Ferretti G (2002). Energy cost of walking and running at extreme uphill and downhill slopes. *J Appl Physiol* 93(3): 1039–1046. doi:10.1152/japplphysiol.01177.2001. The abstract was read through Europe PMC.
- Leroux A, Fung J, Barbeau H (2002). Postural adaptation to walking on inclined surfaces: I. Normal strategies. *Gait Posture* 15(1): 64–74. doi:10.1016/S0966-6362(01)00181-3. The abstract was read through Europe PMC.
- Lu Z, Suo B, Deng L, Wang J, Fu W, Zhong Y, Jin J (2025). A review of uphill and downhill running: biomechanics, physiology and modulating factors. *Front Bioeng Biotechnol* 13: 1690023. doi:10.3389/fbioe.2025.1690023.
  - It gives the 7 % figures from Padulo et al. 2013, which was not opened.
  - The brief named Vernillo et al. 2017, which was not opened either. Lu et al. cite it for the same direction: higher cadence, shorter stride and less flight uphill.
- Zhu, Chen & Yi (2024), arXiv 2403.03105 (sand treadmill strides).
- Footage, streamed into the sheet page and never saved: Pexels 7660363 (side view of runners at the water's edge, with free hands) and Pexels 7660618 (rear view, firm wet sand to dry soft sand).
  - No uphill footage was found.
  - The brief's Vernillo 2017 and the walk record's earlier citations were not reopened.

### Checks (all four bodies)

**Contact** (`BeachWalkRun`'s route on the 6 % slope and the new dune route: 6 % ± 3 % swells with patches of soft sand):
- Planted feet drift 0.0 mm. Planted ankles are 0.0 mm off target on the slope and up to 1.8 mm on the swells.
- The lowest point of a foot is about 0.0 cm into the sand. The planted heel now follows the sole's slope pitch, in the rig and in the test's model.
- The fastest ankle moves 8.8–10.4 m/s.
- Footprints alternate, one per step, within 2.5 cm of the stride.

**Board against the body:**
- The smallest gap is 3 mm, surfer1's right upper arm at the walk (round 2: 8 mm). Nothing passes through.
- At the bar no board point enters the blocked area at any time in any drive below (48 drives and 12 drives away from the wall, all four bodies). Points are every 5th vertex of the board's meshes, checked every other frame.
- **Before the board stop**, this branch's first hand-back let the nose 0.9 m into the kiosk.
- **Round 2 in main today** does the same: main 61b39246 with `?beachWalk=run`, this test's drives, every 5th vertex, every other frame. The worst board point inside, the same on all five bodies (surfer5 included) to about 6 cm:
  - straight walk: 68–69 cm;
  - straight run: 78–84 cm;
  - a run at 40° from the canopy side: 60–65 cm;
  - a run turning 90° into the kiosk: 82–84 cm.
  - So it is old, from round 2, and this branch fixes it.

**The bar** (`BeachRun3`):
- **Straight**, walk and run, at the kiosk and the canopy-side table, a 13 s drive:
  - the board's nearest point stops 4–6 cm from the wall;
  - the walker is still (0.0 mm) for the last 2 s.
- **Angled** 20°, 40° and 60° from both sides. The start needs 1.1 m clear round the hips: one 60° start had the board's tail in a table from the first frame.
- **A run** (3.3–3.6 m/s) turning 90° into the kiosk, from 3.05 m and 3.75 m off its face.
- **Away from the wall:** stopped at the kiosk at a run, then the stick turned away (back out, or either way along the wall). The walker backs out 2 m or more, or goes 2.0–2.2 m along the wall in 4 s, the turn held until the board clears. It never gets stuck.
- **No board point, ankle, ball, toe tip or footprint enters.**

**Hills and sand** (`BeachRun3`), on all four bodies:
- Soft against firm sand at the walk, jog and run.
- Wet-to-dry crossing smoothness.
- Hills at ±6 % and ±10 %: lean order, uphill step shorter.
- The 7 % cadence, step and flight figures.

**Lean** (`BeachRun3`):
- Each pace is within ±0.5° of its target on every body.
- The run is between 5 and 10°.
- Standing keeps the rest trunk line.

### Sheets (`run/sheets/`, game only; real frames kept outside the repo)

- `round3-sand.jpg`: firm wet and soft dry sand, walk, jog and run.
- `round3-hills.jpg`: +10 %, level and −10 %, walk and run.
- `round3-lean.jpg`: all four bodies at the run, side and his camera.
- `round3-hand.jpg`: the free hand, walk and run.
- `round3-bar-straight.jpg` and `round3-bar-40deg.jpg`: the stop at the kiosk.
- `round3-choice-hill-lean.jpg`, `round3-choice-soft-cut.jpg` and `round3-choice-fingers.jpg`: his three choices, round 2's look (×0) against this round's default (×1), side and his camera.
  - The soft-cut ×0 rows keep soft sand's other effects, its cadence, flight and sink. Only the speed cut is removed.

The sheet titles give the measured cadence (landings timed over 4 s) and the frame spacing. Round 2's titles printed the frame spacing as steps/s.

Rendered by `run/game-sheet.html`:
- `?mode=run&scene=stride|hand|bar&paces=…`
- `&firm=1,0&grade=0.1,0,-0.1&bodies=…&approach=40&views=side,his%20camera&tune=hillLean:0,hillLean:1`

The scales in `ROUND3_TUNING` (`beachRunGait.ts`) are set only by the sheet page; the game uses 1.

### Frame rate

Not timed this round. The shared GPU-timing lock was held by another builder for the whole window (checked 20:00 to 20:05 UTC; load averages 3.8–5.1, on mains). The changes are animation code on the CPU (gait numbers, one spine solve of three Newton steps, 15 finger bones, and three short rays a frame), with no GPU work. Round 2 measured 60 fps on High and Ultra with the switch on (`run/fps-beach-run.json`). Run `node docs/research/new-rider/beach/run/beach-fps.mjs <out.json> high,ultra` against this branch on 5261 under the lock before a merge.

### His choices (safe defaults built, all behind the switch)

- **Hill-lean size:** the run leans about the slope's own angle uphill and 0.6 of it downhill, and less at a walk.
- **Soft-sand speed cut:** −10 % at a walk (from the source) and −15 % at a run (the model's).
- **Finger curl:** a loose fist at a run, as in the footage.

### Left open

- **Corners:** a corner with walls ahead and beside could hold a turn until the walker goes straight. None of the tests got stuck.
- **Main has moved since 9cd801d8.** Main 61b39246 adds surfer5 (Kai), hair motion and wet-sand reflections, and touches `BeachWalker.ts` and `main.ts`. A merge needs those joined, and this round's tests run on surfer5, which they have not run on. *(Done 2026-12-13: see "Beach run round 3 brought up to main 61b39246" below.)*
- **Footprints** in dry sand are no deeper.
- **No uphill footage** was found. The hill lean's size is the model's.
- **New sea:** the wash memory is 0 on a new sea, so the dry sand reads soft until waves wash it.
- **The full walk** (`?beachWalk=full`) is unchanged and does not feel the sand or hills.
- **Not merged.** It is not in his ride build or main.

## Coordinator's review of beach run round 3 (Claude Opus 5.5, 2026-12-12, about 20:29 UTC, signed)

**Verdict: accepted in substance, behind `?beachWalk=run`. Merging into his build or main needs his word.**

- **What it does:**
  - soft dry sand slows and shortens the stride, read from the wash's memory, the same sand he sees darkened;
  - hills lean the body and change the stride;
  - one trunk line on all four bodies, where the cause was the rest spines, not the bone axes;
  - a posed free hand;
  - the stop at the bar.
- **The checks I asked for are in:** full references, each number marked as from a source or the model's choice, and before-and-after stills for his three choices.
- **The board at the bar.** The stop now ends at the carried board's nose, 9 cm out. In 60 drives no board point entered, the toes ending 91–95 cm back on a straight approach. Round 2's run, in his build and main today, puts the board 68–84 cm into the kiosk, and this round fixes that.
- **Frame rate, timed by me under the shared lock, 20:25–20:27 UTC.**
  - The setup: on mains, nobody connected to 5193 before or after, load 2.6–2.9. The branch at 0662f7c3 on the dev server on 5261, driven by `run/beach-fps.mjs` (his address of round 2 with `&beachWalk=run`, Canyon Medium, walking then running with turns).
  - The result: 60 fps on High and Ultra, standing and running, with the sea at 1.00 and the CPU at 1.4–1.5 ms median and 1.7–1.8 ms p95.
  - The gaps: the p95 frame gap is 25.1–25.2 ms (31–42 gaps over 25 ms in 10 s). That is the 60 fps cap's rigid-clock hitch, which this branch predates. His build carries the fix (`?frameCap=lock`).
  - The data is in `run/fps-beach-run-3.json`.
- **Still open:**
  - his three choices: the hill-lean size, the soft-sand cut and the finger curl;
  - a merge with main 61b39246, which adds surfer5 and touches `BeachWalker.ts` and `main.ts`, with the tests run on surfer5;
  - dry-sand footprints;
  - the full walk on sand and hills;
  - a new sea reading all sand as soft.

## Beach run round 3 brought up to main 61b39246 (Claude Opus 5.5, integration builder, 2026-12-13, about 00:55 UTC, signed)

**The ask:** his "Yes, all three" (2026-12-13, about 00:40 UTC): round 3 and Codex's main into his game. This is step 1, round 3 on main, on `claude/beach-run-3`. Step 2, the candidate for his build, is recorded on `claude/ride-r3-main`.

### The merge

- `origin/main` 61b39246 merged into 4a099f8e with no textual conflicts. Both sides touched `main.ts` and `BeachWalker.ts` in different places.
  - **`BeachWalker.ts`:** main's hair calls (`hair.reset()` in `reset`, `hair.update(dt)` after each pose) sit in both the walk's path and the run stepper's path, so Kai's hair moves with the run too.
  - **`main.ts`:** main's ripples, spray and reflection sit beside round 3's soft-sand and bar wiring. Both read the same `beachTerrain`.
- **Switch off:** main's own `BeachWalkSwitchOff` digests, including its new surfer5 row, pass: 5/5. The walk with `?beachWalk=run` off is main's.

### The rebuilt bar

- **What changed:** `CanyonBar.ts`'s `blocked` test is the same as before. On medium and up the game now draws the streamed Medão pavilion inside it, and on low the procedural kiosk as before.
- **The pavilion against `blocked`,** sampled over every triangle every 5 cm, from the sand to 1.9 m (6.8 million points):
  - **Outside it:** planters. Three stand along the inland wall, one at each front corner and one behind the surf rack. Their pots and leaves reach up to 0.40 m past the box, at 0.3–1.3 m, the height of the carried board. Round 3's walker would have put the board's nose into the inland planters and the front pots.
  - **Inside it but empty:** 0.67 m between the box's front face and the counter, and 1.13 m behind the back wall. The old kiosk had the same margins. They are left as they are, because the walk with the switch off uses this box. If he wants the walker to come up to the counter, that is his call.
- **The fix, behind `?beachWalk=run` only.** `src/scene/beachRunBar.ts` (`barAsDrawn`) is the box plus six rectangles round the planters, each 5 cm clear of the leaves. With the switch on, `main.ts` uses it for the feet (`canWalk`) and for the board (`obstacleAt`).
  - **What it does not do:** with the switch off, the walk keeps `blocked` alone. On low the planters are not drawn but still stop the run.
- **Checks** (`BeachRun3.test.ts`, the bar's tests now against `barAsDrawn`):
  - **The drawn pavilion:** 0 of 6,775,534 sampled points lie outside the run's walls.
  - **Approaches:** straight, at 20/40/60° from both sides, and turned in at 90° at a run, at the kiosk's face and now also at the inland planters and the inland front pot.
    - **Result, on all five bodies:** no board point and no foot point entered.
    - **Where they stopped:** the board's nose 2–11 cm from the wall, and standing still for the last 2 s.
  - **One expectation changed:** "turns away along the wall". The root now passes a front pot 0.44 m proud of the face, so its nearest gap is 1.00–1.01 m. The test's floor moved from 1.10 to 0.95 m, with the board never in.
- **The two bar sheets were re-rendered** (`round3-bar-straight.jpg`, `round3-bar-40deg.jpg`).
  - Surfer1 and Kai, walk and run.
  - They show the pavilion with the run's walls drawn faintly on the sand: the box in blue, the planters in red.
  - `game-sheet.ts`'s bar scene now loads the pavilion and walks against `barAsDrawn`.

### Kai (surfer5)

Every round-3 test runs on all five bodies (`SURFER_BODIES`). Kai passes them all with no change to round 3. `BeachRun3` 41/41, `BeachWalkRun` 32/32.
- **The trunk line:** 2.0° at a walk, 7.3° at a jog and 7.9° at a run. The targets are 2, 7.3 and 8, and the other four bodies read the same to 0.1°. His rest line is −0.3°.
- **The fingers:** middle finger bent 45° at a walk and 111° at a jog and a run.
- **Contact,** on both routes:
  - a planted foot drifts 0.0 mm;
  - the lowest point stays at the sand (−0.0 cm);
  - 33 and 31 footprints.
- **The board outline:** at the run, nose down 30°, with clearances of torso 90 mm, chest 82 mm and right upper arm 8 mm. It passes the round-2 limits.
- **Soft sand:** −10 % at a walk and −15 % at a run, the same cuts as the others.
- **The bar:** as above.

### Tests (each file alone, `nice -n 10`)

`BeachRun3` 41, `BeachWalkRun` 32, `BeachWalkSwitchOff` 5, `BeachWalkFull` 28, `BeachWalker` 12, `CanyonBar` 3, `MedaoPavilion` 2, all passing, and `tsc` clean.

## Integration: round 3 and main 61b39246 into his build, the candidate `claude/ride-r3-main` (Claude Opus 5.5, integration builder, 2026-12-13, about 01:20 UTC, signed)

**The ask:** his "Yes, all three" (about 00:40 UTC). The coordinator reviews this candidate, pushes his build and swaps his server. This branch is not his build.

**The branch:** `claude/ride-r3-main`, from his ride build 4e9b7f64 merged with `claude/beach-run-3` at c0a98aba (round 3 on main 61b39246, above).

### Conflicts

- **`src/scene/SpotSeabed.ts`** was the only textual conflict.
  - **Imports:** both sides kept, his build's caustic sun, look switches and `HoleRect` beside main's `BeachReflection`.
  - **The material's cache key:** his build's key (the map edge's wet-sand key and `-caustic-sun`) plus main's `-walker` when the wet sand reflects the walker.
  - **The `keepCompiledUniforms(material)` call** stays in place.
- **Merged without a textual conflict:**
  - **`WaterSurface.ts`:** main's ripples apply only on the beach route, and the tank's cache key already carries `-beach-shoreline`.
  - **`main.ts`:** main's beach changes and round 3's.
  - **`sandTexture.ts`, `CanyonBar.ts` and `BeachWalker.ts`.**
- `tsc --noEmit` is clean.

### The uniform-keep rule against main's new materials

| Material | Uniforms added under a condition | Covered |
| --- | --- | --- |
| the tank (`WaterSurface`), and the band and fallback through its compile | the footfall ripples (`beachSteps`, `beachSoles`, `beachStepCount`), on the beach route | already wrapped |
| `SpotSeabed` | the walker's reflection (`beachSky`, `beachSkyTurn`, `beachSkyGain`, `beachMirror`, `beachProjection`, `beachFeet` and the ripples), on the beach route at High and Ultra | already wrapped, and kept through the conflict |
| `BeachReflection`'s shadow catcher (`ShadowMaterial`) | none: its compile changes text only | not needed |
| the pavilion's materials and `BeachMaterials`' new `timber` | none of their own; the haze through `hazeMaterial` | already wrapped there |
| `surferMaterial` (Kai's hair, eyes, outfit) | the same set at every compile of a material (a fixed key per material) | not needed |
| `BeachSpray` | reads the ripple uniforms on the CPU; its points material is the game's existing one | not needed |

So no new wrap was needed. `keptUniforms.test.ts` gains a beach-route test: shore, then sea, then shore again for the tank, and the walker reflection on then off for `SpotSeabed`, at his address's caustic sun and natural map edge.
- It passes, 4/4.
- With the helper made a no-op it fails, naming `beachStepCount`, `beachSteps` and `beachSoles`.
- `SpotSeabed`'s program with the reflection declares 16 samplers or fewer, the budget the test checks.

### Tests (each file alone, `nice -n 10`, from the repository root)

All 35 files pass, 472 tests.
- **Water:** `keptUniforms` 4, `faceLight` 4, `farWater` 8, `WaterSurface` 24, `EdgeBand` 11, `PhysicalMode` 134 (2 files), `textureUnits` 4, `lookSwitches` 6, `waterGlow` 5, `faceStreaks` 3, `rippleKeep` 9, `barEdge` 4, `bedFade` 15, `seeThrough` 10, `hazeLand` 10, `mapEdge` 6 (2 files), `SpotSeabed` 4, `beachRipples` 3.
- **Beach:** `BeachRun3` 41, `BeachWalkRun` 32, `BeachWalkSwitchOff` 5, `BeachWalkFull` 28, `BeachWalker` 12, `CanyonBar` 3, `BeachFootprints` 2, `BeachGround` 3, `Controls` 49 (2 files), `BeachReflection` 3, `BeachSpray` 2, `MedaoPavilion` 2.
- **Surfers:** `SkinnedSurfer` 7, `HairMotion` 3, `surferMaterial` 5, `SurferChoice` 5, `SurferCard` 6.

### The water digest

G15's digest covers the tank, band and far ocean: 192 programs over 64 settings, run from `docs/research/water-look-g15/g15-digest.test.ts.txt`, copied in for the run and removed. Both read `b757f7cd…278d4b78`, the same:
- 4e9b7f64;
- the candidate.

Round 3 and main add no change to these programs. Main's water changes sit on the beach route, which the digest does not compile.

### The ride is drawn only

Main's and round 3's diffs touch none of the rider chain, the board, the balance or the controls' code.
- **What reaches the ride:** Kai's body and hair. The hair follows `state.clock` in `SkinnedSurfer`, which is drawn only.
- **What is not touched:** `Controls` and its tests are unchanged, and pass 49/49.

So no stability run was needed.

### His look: held stills against 4e9b7f64

- **The setup:**
  - the `lookStills` page at his full address, High;
  - the Canyon, big, the sea held at 353.91 s, the midday sun;
  - 1280×720;
  - the frame's RGBA bytes hashed.
  - The probe is uniform-keep's prep and held-hash probes run as one.
- **The face camera (side) and the ride camera:** byte-identical to 4e9b7f64 (`3aecf67a…`, `8ac6260e…`).
- **His pulled-back camera** differs: 16.4 % of the pixels, by at most 5 of 255. Every changed pixel is the dry sand above the wash, in the lower part of the frame.
  - No water pixel changed, and no wet-sand pixel changed.
  - **The cause:** main's efb57e84 adds broken wind ridges and mottling to the dry Canyon sand (`sandTextureFragment`, weighted by `dry`, which is 0 on wet sand).
- **Files** in `run/sheets/integration/`:
  - `held-high-base-his.jpg`;
  - `held-high-cand-his.jpg`;
  - `held-high-diff-his.jpg` (changed pixels coloured on the greyed frame);
  - `held-high-cand-ride.jpg`;
  - `held-high-cand-side.jpg`.

### The beach, at his address, High, Kai (`&surfer=surfer5`)

Files in `run/sheets/integration/`:
- `beach-kai-wet-sand-reflection.jpg`: Kai standing in the wash. His reflection is in the wet sand, the dry sand sits beside the wet, and the pavilion is behind.
- `beach-kai-into-the-wash.jpg`: walking into the wash.
- `beach-kai-dry-sand.jpg`: running on the soft dry sand, his hair loose.
- `beach-pavilion-kai.jpg`: Kai in front of the pavilion, its terrace and the dune crossing.

### Frame rate (his full address, the 60 fps cap, under the shared lock, 01:14–01:19 UTC)

- **Conditions:**
  - on mains;
  - nobody connected to 5193 before or after;
  - load 3.3–4.3.
- **The drivers:**
  - the surf: G15's driver, 1512×982, glow off, Canyon Medium, the ride camera after 20 s, then his pulled-back camera in the Wave Lab;
  - the beach: round 2's driver, standing and then running with turns.
- **The data:** `run/fps-ride-r3-main.json`.

| Preset | Where | fps | Frame gap p50/p95 (ms) | Gaps over 25 ms in 10 s | Main thread p50/p95 (ms) | Sea speed | Canvas |
| --- | --- | --- | --- | --- | --- | --- | --- |
| High | surf, ride camera | 60 | 16.7 / 17.9 | 0 | 1.8 / 2.0 | 1.00 | 2611×1428 |
| High | surf, his pulled-back camera | 60 | 16.7 / 17.9 | 0 | 1.4 / 1.7 | 1.00 | 2611×1428 |
| Ultra | surf, ride camera | 60 | 16.7 / 17.5 | 0 | 1.8 / 2.1 | 1.00 | 3263×1785 |
| Ultra | surf, his pulled-back camera | 58.1 | 16.7 / 24.9 | 14 | 1.1 / 2.7 | **0.367** | 3263×1785 |
| High | beach, standing | 60 | 16.7 / 18.1 | 0 | 2.3 / 2.7 | 1.00 | 2611×1428 |
| High | beach, running | 60 | 16.7 / 17.7 | 0 | 2.5 / 2.9 | 1.00 | 2611×1428 |
| Ultra | beach, standing | 60 | 16.7 / 17.7 | 0 | 2.7 / 3.1 | 1.00 | 3263×1785 |
| Ultra | beach, running | 60 | 16.7 / 17.9 | 0 | 2.6 / 3.1 | 1.00 | 3263×1785 |

- **Ultra at his pulled-back camera, at full size, is today's known slow case,** a separate round now running, and is not this merge's. Its sea speed reads 0.367 against about 0.36 before.
- **Everything else holds 60 fps with the sea at 1.00.** That includes the beach on Ultra with main's wet-sand reflection pass and round 3.

### For him to look at

- **The new beach:**
  - the pavilion;
  - Kai and his hair;
  - the footfall ripples and spray in the wash;
  - his reflection in the wet sand at High and Ultra;
  - the dry sand's new ridges, which also show from his pulled-back camera on the water.
- **The run stops short of the pavilion's planters.** On low, where the plain kiosk is drawn without them, it still stops there.
- **The walker still stops 0.67 m short of the counter,** at the old clearance box. Bringing it up to the counter would also change the walk with the switch off.
- **His three round-3 choices** are still open: the hill-lean size, the soft-sand cut and the finger curl.

### Coordinator's review of the integration (`claude/ride-r3-main`)

*Claude coordinator (Opus 5.5), 2026-12-13, 01:28 UTC. The integration builder's sections above are preserved as written.*

**Accepted.** The owner said "Yes, all three" at about 00:40 UTC: beach run round 3 and main 61b39246 go into his build. `claude/ride-look-legs` moves to the commit that carries this section, by fast-forward from 4e9b7f64. It is served on 5193, and his address is unchanged, because `&beachWalk=run` is already in it.

**The merges, redone independently with `git merge-tree`:**
- **Step 1.** The builder's c0a98aba differs from a clean merge of 4a099f8e and 61b39246 only in the round's own files: this record, `game-sheet.ts`, the two bar sheets, `main.ts`, `BeachRun3.test.ts` and the new `beachRunBar.ts`. So the staging slip the builder reported lost nothing.
- **Step 2.** dec7f4be differs from the raw merge of 4e9b7f64 and c0a98aba only in:
  - `SpotSeabed.ts`, the one conflict;
  - `keptUniforms.test.ts`;
  - this record, its stills and its timing file.

**The `SpotSeabed.ts` conflict.**
- **Imports:** his build's set (`causticSunPars`, the look-switch imports, `HoleRect`) plus main's reflection imports.
- **Cache key:** his build's key (`mapEdgeProgramKey()`, `-caustic-sun`) with main's `-walker` added.
- **`keepCompiledUniforms`:** stays in.

Accepted as resolved.

**The run's bar.** `barAsDrawn` is used only when the walker's mode is `run`; with the switch off, `bar.blocked` alone decides, as before.
- **On the low preset,** the plain kiosk has no planters, but the run still stops at their places.
- **The 0.67 m gap** before the counter belongs to the old clearance box and is left for the owner.

**The ride is drawn only.** No rider, board, balance, controls, physics, surf-zone or worker file is in the diff. Kai's hair and the surfer choice are drawing and menu changes, so no stability run is needed.

**His look.** The diff at his pulled-back camera is dry sand only, from main's wind ridges. No water or wet-sand pixel changed. The ride and face cameras are byte-identical.

**My re-run on dec7f4be:**
- `tsc --noEmit` is clean.
- 16 test files, each run alone under `nice -n 10`, pass 193 tests: keptUniforms 4, SpotSeabed 4, BeachRun3 41, BeachWalkSwitchOff 5, BeachWalkRun 32, CanyonBar 3, MedaoPavilion 2, beachRipples 3, BeachReflection 3, WaterSurface 24, textureUnits 4, faceLight 4, farWater 8, SkinnedSurfer 7, and Controls 49 across two files.

## Walk round 4: a smooth walk mapped from real women and men, behind `?walkGait=ref` (Claude Opus 5.5, builder, 2026-12-13, signed)

*Builder: Claude Opus 5.5, high effort, branch `claude/beach-walk-4` (from his build bb2523f4, merged with c70366fe). Written about 03:07 UTC.*

**His question** (about 00:45 UTC): the surfer's beach walk "still off"; find a smooth walk of women and men and map it onto a better movement.

**The reference.** The footage read on `claude/walk-ref` (7bd840ea), `docs/research/new-rider/beach/walk-ref/2026-12-13-smooth-walk-reference.md`: its timing, head bob and head sway, plus the gait-lab bands it cites for the joint angles. The real frames used in the comparison sheets stay in scratch and are not in the repository.

### Phase 1: today's walk measured (on bb2523f4, accepted at the checkpoint)

The gait lab (`src/scene/beachGaitLab.ts`, `BeachWalkGait.test.ts`) measures the walker's own bones every 1/240 s on flat firm sand. The table repeats the numbers on this branch (unchanged from bb2523f4; the off path is byte-identical).

| At the keys' walk (1.35 m/s) | Reference | Today, women (surfer1/2) | Today, men (surfer3/4/5) |
| --- | --- | --- | --- |
| Cadence, step | 110-125 steps/min, 0.36-0.45 H | 115, 0.43 H | 115, 0.41 H |
| Knee at contact / load / mid-stance | <=10 / 10-20 / about 5 deg | 11 / 26 / 12 | 11 / 22 / 14 |
| Knee at toe-off | about 35-40 deg | **3 (the push-off lock)** | 32 |
| Swing knee peak | 53-60 deg at 72-76 % | 66 at 81 % | 66 at 80 % |
| Heel off | 45-50 % | 36 % | 36 % |
| Swing clearance | about 1.5 cm | 5.7 cm | 6.0 cm |
| Pelvic drop (swing side) | 3-5 deg | 0 | 0 |
| Side sway, most over the stance foot | at about 30 % | at 56 % | at 56 % |
| Free arm, elbow | 50 (women) / 60 (men) deg p-p; elbow 25-30 fwd, 7-10 back | 32 p-p; elbow 31 fixed | 32 p-p; elbow 31 fixed |
| Head bob | 3-4 % H, high at mid-stance | 3.5 % H, high at 28 % | 3.3 % H, high at 28 % |
| Worst snap (change of a joint's angular speed per 1/240 s frame) | <= 1 rad/s | 24.4 rad/s (surfer1) | 6.1 rad/s |
| Hips jerk, rms / p99 | of the order of today's slow walk (rms 19, p99 27 m/s^3) | 16 891 / 107 778 | 5 152 / 26 720 |
| Start, 4 s walk, stop: snap | | 24.7-25.4 rad/s | 24.7-25.2 rad/s |
| Walk to jog and back: snap | | 99.7-100.7 rad/s | 90.4-97.6 rad/s |

**Causes, ranked.**
1. **The hips come from a sinusoid, not from the legs.** The knee takes the difference. So the stance knee stays bent (12-14 deg at mid-stance), the women's push-off locks the knee straight (36 -> 0.2 -> 22 deg across one toe-off) and the legs snap.
2. **The swing is a straight-line slide with a sine arc**, not a leg's motion. The foot rises 5-6 cm, the knee peaks late (80 %) and the heel leaves at 36 %.
3. **The pelvis has no frontal drop** and the side sway peaks at the wrong time (56 % instead of over the stance foot).
4. **The free arm swings about half the reference's range**, with a fixed elbow.
5. **Jog to walk re-plants a swinging foot** in mid-air (it lifts 7 cm, the ankle jumps 9 cm and the knee goes 0.2 -> 28.9 deg in one frame).

### The switch

`?walkGait=ref` (`src/scene/walkGaitRef.ts`). It acts only with `?beachWalk=run` and is off by default. With it off, the run's digests recorded on bb2523f4 (`BeachWalkGaitOff.test.ts`) and `BeachWalkSwitchOff` pass, so the default walk and run are unchanged. Its weight is `1 - gait.run`, so it fades out by the steady jog (2.7 m/s, weight 0): the jog and run are round 3's.

### What `ref` changes (all in the beach walker)

- **The walk's figures by sex** (`WALK_FIGURES`): cadence (122 women, 120 men at 1.35 m/s, growing with the square root of the speed), lean, pelvis and shoulder turn, pelvic drop, sway, arm range (50 / 60 deg), elbow, knee at load, landing reach.
- **The hips come from the legs** (`BeachRunRig.update`): as high as the weighted legs' knee targets allow, a smooth minimum over the legs, each leg's weight handed over gradually. The stance knee follows the reference's curve (`STANCE_KNEE`: 4 deg at contact, about 14 at load, 5 at mid-stance, 35 at toe-off).
- **The push**: the trailing foot rolls up onto its ball (to a soft cap of 66 deg) as far as its knee target asks. This replaces the locked knee.
- **The swing is a leg's swing** (`BeachRunStepper.refSwing`): forward kinematics of the reference's thigh, knee and ankle curves (C2 splines) from the hip joint, blended into the toe-off and the landing with the foot's own speed at each end. The clearance is a soft floor at about 1.4 cm.
- **The pelvis drops on the swing side**, the hips sway over the stance foot (most at about 30 %), the shoulders counter-turn the pelvis, and the free arm swings opposite its leg with the elbow bending more forward than back.
- **A walk comes to rest over about two to three steps** (braking 2.6 m/s^2 at the walk).
- **No re-plant**: a foot that has left the sand swings until its landing, even when the gait slows from a jog.
- **Speeding up from a stand** (this phase's fix for the round-3 route): the steps quicken (up to twice the cadence, only while accelerating) when a planted foot behind nears the end of the leg's reach. A pushing foot the leg no longer reaches leaves the sand, and the hips let go of it over 0.12 s. Without this the hips fell to the sand on the slope route (0.7 m safety drop; planted ankles 87 mm off their target).

### The pass table (worst over the five bodies, `walkGait=ref`, flat firm sand, 1/240 s)

| Line | Pass line | Worst (`ref`) | Today | Verdict |
| --- | --- | --- | --- | --- |
| Cadence | 110-126 steps/min | 120-122 | 115 | pass |
| Step length | 0.36-0.45 H | 0.39-0.40 H | 0.41-0.43 H | pass |
| Knee at contact | <= 10 deg | 7-9 | 11 | pass |
| Knee at mid-stance | about 5 deg | 4 | 12-14 | pass |
| Knee under load | 10-20 deg | 14-15 at 14-15 % | 22-27 | pass |
| Swing knee peak | 53-60 deg at 72-76 % | 60-61 at 74-76 % | 66 at 80-81 % | 1 deg over on four bodies |
| Ankle at contact | about 0 deg | -9 to -14 (toes up 15 deg) | -5 to -7 | **fails** (the sole lands 15 deg toes up; the ankle reads plantarflexed against the shank) |
| Ankle at toe-off | about 15 deg plantar | 16-20 | 9-20 | pass |
| Heel off / toe-off | 45-50 % / 60-65 % | 49 % / 62 % | 36 % / 62 % | pass |
| Pelvis turn | 8-12 deg p-p | 10 | 8 | pass |
| Pelvic drop, swing side | 3-5 deg | 3.5-4 each side (7-8 p-p) | 0 | pass |
| Sway over the stance foot | at about 30 % | most left at 27-31 % | 56 % | pass |
| Trunk forward | 3-5 deg | 3.6-3.8 | 2.0 | pass |
| Shoulders against pelvis | counter-turn | r = -1.00, 10 p-p | r = -1.00 | pass |
| Head level, facing forward | | yaw, pitch, roll 0.0 p-p | 0.0 | pass |
| Head bob | 3-4 % H, twice, high at mid-stance | men 3.7-4.1, **women 4.3-4.4** % H; twice; high at 30 % | 3.3-3.5 | women 0.4 % H over |
| Head sway | once a stride | once | once | pass |
| Free arm | opposite its leg, forward at the opposite heel contact; 60 / 50 deg | 60 men / 50 women p-p, forward at 50 % | 32 | pass |
| Elbow | 25-30 fwd, 7-10 back | 28-29 / 9 | 31 / 31 | pass |
| Snap, steady walk | <= 1 rad/s per 1/240 s frame | **1.19-1.67** | 6.1-24.4 | **fails** (closest to the line; 4-20x better than today) |
| Snap, slow walk (0.94 m/s) | <= 1 | **0.94-1.60** | 4.0-6.2 | fails on four bodies |
| Snap, start, 4 s walk, stop | <= 1 | **7.9-12.6** | 24.7-25.4 | **fails** (2-3x better) |
| Snap, walk to jog and back | <= 1 | **20-31** | 90-101 | **fails** (3-5x better) |
| Hips jerk at the walk, rms / p99 / peak | of the order of today's slow walk (19 / 27 m/s^3) | **1 285-1 664 / 5 134-6 584 / 5 543-6 730** | 5 152-16 891 / 26 720-107 778 | **fails** (4-16x better than today's walk, still about 70x today's slow walk) |
| Head jerk at the walk | same | same as the hips | same | fails |
| Planted-foot drift | <= 1 mm | 0.0 mm (all ten routes) | 0.0 | pass |
| No foot through the sand | | lowest -0.1 cm (a swinging heel on the slope, as round 3) | -0.1 | pass |
| Start | about two steps | 2 steps, 1.19-1.25 s (walk); 1 step at the slow walk | 1 step | pass |
| Stop | about two steps | 3 steps, 1.43-1.62 s | 3 steps, 1.49 s | about |
| Board clearance | no worse than round 3 on every body | at the walk, nearest part the right (carrying) upper arm: surfer1 **1**, surfer2 8, surfer3 33, surfer4 29, surfer5 30 mm; jog and run unchanged (weight 0): worst 8 mm | at the walk 3, 9, 34, 29, 30 mm | **fails by 1-2 mm** on surfer1-3 at the walk (surfer1 3 -> 1 mm; all stay above the test's -4 mm line and round 3's 8 mm worst is unchanged) |
| Round 3 on all five bodies (`ref` forced on) | holds | BeachRun3 40/41, BeachWalkRun 31/32, BeachWalkFull 28, BeachWalker 12, CanyonBar 3, BeachFootprints 2, BeachGround 3 | | holds, apart from two bands that state round 3's walk: the forward lean 'the same on all bodies, about 2 deg at a walk' (spread 1.57 deg: `ref` leans 3.6 deg for women and 3.8 for men, by the reference) and the footprints 'a stride apart' at the walk (0.042 m off against 0.025: the test takes round 3's cadence; `ref` steps at 122/120 a minute, so its steps are 3-4 cm shorter) |
| Off-path digests | pass | pass | | pass |

**The surfer1 trace across one left toe-off** (every 1/240 s frame; knee angle in deg, hips height in m, ankle target error in mm):

| | Today | `ref` |
| --- | --- | --- |
| Last stance frames | knee 25.2 -> 17.9 -> 11.5 (held 3 frames); hips 0.861 -> 0.865 -> 0.858 | knee 39.7 -> 36.1; hips 0.860 -> 0.869 |
| Toe-off | knee 7.6 -> **0.2 (locked straight for 6 frames)** -> 6.4 -> 26.5 | knee 35.6, 35.7, 36.1 ... 52.6 |
| Hips | 0.858 -> 0.871 in two frames (+13 mm) | +1.1-1.2 mm every frame |
| Ankle error | 0.5, 3.0, 2.7, 2.1, 1.2 mm | 0.0 mm throughout |

So today's women lock the knee at push-off and the hips jump; `ref` carries the knee and hips straight through.

### An option measured and left out: the hips' follow

A critically damped follow of the hips' height (9 Hz) cut the walk's hips jerk about five-fold (p99 1 087-1 324 m/s^3) and brought the women's head bob into the band (3.3-3.8 % H). But the legs then take the difference, and the steady walk's worst snap rose from 1.2-1.7 to 4.3-6.9 rad/s (14 Hz: jerk p99 1 739-2 145, snap 3.5-5.1). It is not in the switch. The jerk line and the snap line pull against each other here; which to favour is his and the coordinator's call.

### Jog and run (unchanged, as asked)

- `ref` has weight 0 from 2.2 m/s up, so the steady jog's numbers are round 3's (snap 10-15 rad/s, jerk rms 120, p99 169 m/s^3 on every body, today and `ref`).
- **Push-off lock:** today's jog at pace 0.62 (2.0 m/s) and 0.78 (2.7 m/s) does not lock: the knee never goes under 33-40 deg around toe-off. At the full run (3.6 m/s) the knee reaches 10.5 deg and the planted ankle is up to 99 mm off its target, with a knee change of 19.6 deg in one 1/240 s frame: the run's leg runs out of reach near toe-off.
- **Re-plant:** none in the steady jog or run. It happens today when slowing from a jog to a walk (cause 5). Under `ref` the no-re-plant rule removes it, but it stays in today's walk and in the off path.
- Nothing in the jog or run was changed.

### Frame rate (his full address, the 60 fps cap, under the shared lock)

*03:02-03:06 UTC on b9a4a5a6. 1512x982 window, the walker walking (an arrow) or running (Shift and an arrow), turning every 2.5 s, 10 s per row. His server had no browser connected before or after.*

| Preset | Beach | `walkGait` | fps | Frame gap p50 / p95 (max) | CPU per frame p50 / p95 | Sea speed |
| --- | --- | --- | --- | --- | --- | --- |
| High | walking | off (baseline) | 60 | 16.7 / 16.9 ms (17.5) | 2.6 / 3.6 ms | 1.000 |
| High | running | off (baseline) | 60 | 16.7 / 17.0 ms (17.7) | 2.6 / 3.6 ms | 1.001 |
| Ultra | walking | off (baseline) | 60 | 16.7 / 17.1 ms (18.3) | 2.9 / 3.8 ms | 0.982 |
| Ultra | running | off (baseline) | 60 | 16.7 / 17.1 ms (18.7) | 2.7 / 3.7 ms | 0.987 |
| High | walking | ref | 60 | 16.7 / 17.0 ms (17.5) | 2.7 / 3.8 ms | 1.000 |
| High | running | ref | 60 | 16.7 / 16.8 ms (17.6) | 2.7 / 3.8 ms | 1.000 |
| Ultra | walking | ref | 60 | 16.7 / 17.6 ms (17.7) | 3.0 / 3.9 ms | 0.982 |
| Ultra | running | ref | 60 | 16.7 / 17.6 ms (17.7) | 2.6 / 3.7 ms | 0.988 |

Every row holds 60 fps, with no frame gap over 25 ms. No baseline row is under 60. `ref` costs about 0.1 ms of CPU per frame. The timing files are `walk4/fps-walkgait-off.json` and `walk4/fps-walkgait-ref.json`.

### Sheets

Game only, in the repository (`docs/research/new-rider/beach/walk4/sheets/`):
- `phase1-today-all-bodies.jpg`: today's walk on all five bodies at the gait events (side).
- `p2-man-woman-today-vs-ref.jpg`: surfer3 and surfer1, today and `ref`, one stride at the gait's events (L heel contact, R toe-off, mid-stance, heel off, R contact, L toe-off, swing knee peak, late swing), side and his camera.
- `p2-ref-all-bodies.jpg`: `ref` on all five bodies at the same events (side).
- `p2-start-four-steps-stop.jpg`: a start from standing, four steps and the stop, every 0.25 s, side and his camera.
- `p2-walk-to-jog-strip.jpg`: walk to jog and back, today and `ref`, side and his camera.
- `p2-arm-default-vs-smaller.jpg`: the free arm at its forward and back peaks, default (x1: 60 deg men, 50 deg women) and smaller (x0.6: 36 / 30 deg), side and his camera.

With the real frames (scratch only, never committed): the real man B beside surfer3 today and `ref`, and the real woman C beside surfer1 today and `ref`, at the same gait events.

The sheets are made by `walk4/walk-sheet.html` (served by the dev server) through `walk4/sheet-driver.mjs`. The frame-rate driver is `walk4/walk-fps.mjs`.

### His choices

1. **The arm swing's size:** the reference's default (60 deg men, 50 deg women) or the smaller x0.6 (36 / 30 deg). `WALK_GAIT_TUNING.armSwing` in `walkGaitRef.ts`; the sheet shows both.
2. **The hips' follow** (above): smoother hips (jerk) against crisper legs (snap).
3. **Whether `ref` goes into his build** for him to walk: that needs his word.

### Tests (each file alone, `nice -n 10`, from the repository root)

- `tsc --noEmit` is clean.
- Default (switch off): BeachRun3 41, BeachWalkRun 32, BeachWalkSwitchOff 5, BeachWalkGaitOff 5, BeachWalkFull 28, BeachWalker 12, CanyonBar 3, BeachFootprints 2, BeachGround 3, Controls 49, SkinnedSurfer 7, HairMotion 5: all pass.
- `BeachWalkGait.test.ts` (new): 17 pass. It holds the phase-1 measurement, the round-4 guards on every body and the surfer1 toe-off trace.
- With `ref` forced on for the round-3 files: as in the pass table (two round-3 walk bands fail by design; every contact, route, sand, bar and board test passes).

### Coordinator's review of walk round 4 (2026-12-13, 03:19 UTC)

*Claude coordinator (Opus 5.5). The builder's text above stands as written.*

- **The branch.** `claude/beach-walk-4` (`b79941e6`) is his build (`c70366fe`) plus the walk only, so it fast-forwards from his build.
  - The code changes stay inside the beach walker: `BeachRunRig.ts`, `BeachRunStepper.ts` and `BeachWalker.ts`, plus the new `walkGaitRef.ts`, `beachGaitLab.ts` and their tests.
  - No ride, wave or water file changed.
  - The privacy grep of the branch's additions is clean.
- **My re-run,** in a separate checkout, under the shared lock from 03:16 to 03:19 UTC:
  - `tsc --noEmit` is clean.
  - 14 files and 209 tests pass, among them `BeachWalkGaitOff` (with the switch off, the walk matches digests recorded on `bb2523f4` before any round-4 code) and `BeachWalkSwitchOff`.
- **The sheets,** viewed beside the reference footage.
  - With `?walkGait=ref` the walker lands heel first with the toes up, stands on a straight leg at mid-stance, and pushes off with a bent knee instead of today's locked one.
  - The free arm swings with the elbow bent forward, as the reference man's does.
  - Today's walk looks crouched beside it.
  - At the default size the free arm reaches further forward than at ×0.6. The default is the reference's measured range.
- **The lines,** accepted as reported, not as passed:
  - The brief's snap line (1 rad/s per 1/240 s frame) and its jerk line (of the order of today's slow walk) are not met, though both improve four- to twentyfold.
  - The women's head bob is 4.3–4.4 % H, against a band of 3–4.
  - The ankle at contact reads −9 to −14°, against about 0.
  - Board clearance drops 1–2 mm on surfer1–3 (surfer1 to 1 mm). That is still inside the test's line.
  - The test file's snap and jerk bounds (2.5 rad/s, and a hips jerk p99 of 10 000 m/s³) guard this round's measured worst against regression. They are not the brief's lines.
- **Frame rate.** From the builder's run with his full address, 03:02–03:06 UTC:
  - Every row runs at 60 fps.
  - At Ultra the sea runs at 0.982 walking and 0.987–0.988 running, whether the switch is on or off, so the walk code costs nothing.
  - Whether 0.98 on the walk is inside the Ultra round's pass line has gone to that round.
- **The hips' follow option,** which the builder measured and left out, existed only in a scratch file. It is kept here as `walk4/hips-follow-option.patch`, against this branch's `BeachRunRig.ts` at 14 Hz, so it is not lost. It is not applied.
- **Status:** not merged. His word decides whether `?walkGait=ref` goes into his build, and he chooses the arm size and the hips' follow.

## Walk round 5: a smooth walk, behind `?walkGait=smooth` (Claude Opus 5.5, builder, 2026-12-13, signed)

His request: the walk "still off"; map a smooth walk of women and men to a better movement. The round builds `?walkGait=smooth` (it needs `?beachWalk=run`; off by default) beside round 4's `?walkGait=ref`, which is unchanged, so he can compare the two. Branch `claude/beach-walk-5`, from his build `a0c5c102`. No ride, wave, water or shader file changed.

### Why `ref` is not smooth (the phase-1 diagnosis, sent to the coordinator)

At the walk `ref`'s joints are smooth in mid-stance (hips jerk 2-35 m/s^3), but the hips are not smooth at the two double supports:
- **The hips' V.** The swinging leg's weight comes in from 75 % of its stride and pulls the hips into a sharp V that bottoms at 47.6 % of the stride (surfer1, 0.830 m), before the contact at 50 % (a real walker's centre of mass bottoms just after contact). Hips jerk is 5 000-6 700 m/s^3 at 42-50 % and 92-100 %, and 800-1 750 at 0-10 %, where the quintic heel rocker (15 deg to flat in 8 %) adds about 1 300.
- **Knee snaps** at the swing's terminal extension (the soft reach limit at 3.5 deg, then a re-bend), at the trailing knee before contact (6.6 to 37 deg in a tenth of a stride, then a wobble), at toe-off and in loading.
- **Starts** snap 8.2 rad/s per frame in the first frame (the upper legs), and 4.2 in the first step. The first swing started from the share the walker had last stopped at, so its first frame drew the foot well into its swing.
- **Stops** snap 4.6-7.4 in the stop's last step. About 1 s after stopping a foot steps in place, and the hips rise at round 3's fixed rate and stop dead.
- **Walk to jog:** 24.6 at the jog-to-walk drop. The steady jog itself snaps 6-15 (round 3's).

### What `smooth` changes (all in the beach walker, all behind the switch)

- **The hips through each double support.** In mid-stance the hips ride exactly as high as the planted leg allows at its knee target (round 4's rule for one leg). From 36 % of the trailing leg's stride to 14 % of the leading leg's, they follow a polynomial (`bridgeStep` in `BeachRunRig.ts`) instead of the V:
  - it starts from their own height, speed and acceleration;
  - it passes through the landing leg's height at contact with a 9 deg knee, rising at 0.15 m/s;
  - it ends on the landing leg's height, slope and curvature at 14 % (its loading).
  - The stepper predicts each leg's heights (`predictRise`) as rises against the owner leg's, so its prediction and the rig's exact solve share their offsets.
  - The polynomial is re-planned each frame until its last 50 ms, then held. The contact waypoint is dropped in the frame before contact, where a vanishing horizon would magnify any change.
  - Off the bridge, the gap it ends with closes over 0.1 s on a quintic (`settleGap`).
- **The heel meets the sand at its own speed.** Over the swing's last quarter the ankle goes from where and how fast it was last drawn to its landing on a quintic that arrives at the planted heel's speed with no acceleration of its own, and the foot then lands there and rolls on in the same frame. Round 4's landing stood still for one frame, so the leg's speed stopped dead at contact. Heights are carried over the sand under the foot, and a swinging sole may graze the sand by 2 mm but not sink in.
- **The heel rocker** starts at the swing's own turn rather than from rest.
- **A landing leg's reach caps the hips** softly (a 4 deg knee) from just after its contact until the hips ride it, so the slow walk's leading knee does not lock straight.
- **The swing's last tenth** pulls the thigh back (the swing leg's retraction) and arrives at the contact knee, so the heel is not stopped by the sand.
- **Starts and stops:** the first swing after a stand starts at its toe-off; the hips come back up on a critically damped spring after a leg lets them go (round 3's fixed 0.8 m/s stopped them dead); a stopped walker's feet settle flat the same way.
- The landing pitch, landing distance (0.44 of the stance's travel for both sexes), knee curves elsewhere, arm, pelvis, trunk and head are round 4's.

Tuning is in `WALK_SMOOTH_TUNING` (`walkGaitRef.ts`) and `REACH_SMOOTH`, `CAP_SMOOTH`, `FREEZE_TIME` (`BeachRunRig.ts`).

### The pass table (worst over the five bodies, 1.35 m/s unless stated, flat firm sand, 1/240 s)

Women are surfer1 and surfer2, men surfer3-5. "ref" is round 4 on this branch (byte-identical to `a0c5c102`).

| Line | Pass line | `smooth` | `ref` | Verdict |
| --- | --- | --- | --- | --- |
| Snap, steady walk | <= 1.0 rad/s per frame | **0.98-1.33** (surfer5 0.98; surfer4 1.11; surfer1-3 1.23-1.33) | 1.19-1.67 | **fails** on four bodies by up to 0.33. Worst 1.33 against `ref`'s 1.67 (20 % less); per body 20 % less on the women, 27 % on surfer4, 18 % on surfer5, but surfer3 1.23 against 1.19 (3 % more) |
| Snap, slow walk (0.94 m/s) | <= 1.0 | **0.76-0.84** | 0.94-1.60 | **pass** |
| Snap, start, 4 s walk, stop | <= 2.5 | **7.2-15.3** (women 7.2-7.6; men 10.2-15.3 at the second step) | 7.9-12.6 | **fails** |
| Snap, walk to jog and back | <= 2.5 | **16.4-32.0** (women 16.4-23.4, men 23.4-32.0) | 19.9-31.4 | **fails**; the steady jog alone snaps 10.3-14.5 (round 3's, the same in both) |
| Hips jerk at the walk, rms / p99 / peak | p99 <= 300 m/s^3 | **264-328 / 851-1 109 / 1 048-1 173** | 1 285-1 664 / 5 134-6 584 / 5 543-6 730 | **fails** by about 3x; 5-7x under `ref` |
| Hips jerk, slow walk | (reported) | 161-190 / 527-633 / 844-863 | 621-729 / 2 825-3 329 / 3 121-3 545 | 5x under `ref` |
| Head jerk | p99 <= 300 | the same as the hips (the head is carried level) | same | fails |
| The sinusoid's figure | (reported) | a head bob of the measured size at the measured cadence, A w^3: 65-75 m/s^3 at the walk, 27-33 at the slow walk | | |
| The bridge's own peak jerk, as planned at its start | (reported) | median 1 199-1 656 m/s^3 at the walk (women 1 199-1 203, men 1 443-1 656), 652-880 at the slow walk | | |
| Head bob, women | 3-4 % H | **3.76-3.83** | 4.32-4.41 | **pass** |
| Head bob, men | (3-4) | 3.90-4.37 (surfer4 4.37) | 3.70-4.13 | |
| Ankle at contact | +-5 deg, sole toes up | **-11 to -14**, sole 13-15 deg toes up (the shank about 27-29 deg from vertical, foot ahead, as the lab reads it) | -9 to -14 | **fails** (as `ref`): the heel lands about 0.36 m ahead of the hips, against about 0.25 in the footage, so the shank leans further than the footage's 15 deg sole. A 23 deg sole (`landPitch` -3.5 deg) reads -2 to -4 but raises the hips' jerk p99 to 1 093-1 689 and is not the footage's 15 deg; landing nearer the hips (0.37-0.40) brings the women's bob under 3 % H and the trailing foot off at 50 % |
| Swing knee peak | <= 60 deg at 70-76 % | **61-62 at 73-76 %** (59-61 at the slow walk) | 60-61 at 74-76 % | **fails** by 1-2 deg (timing passes). The peak is the solve's, not the curve's: lowering the curve's peak by 3 deg moved the measured peak by 0-1 |
| Stop | within 2 steps | 3 steps, 1.40-1.63 s | 3 steps, 1.43-1.66 s | as `ref` (about) |
| Start | within 2 steps | walk: 2 steps, 1.16-1.19 s (surfer1-3), 1 step, 0.69-0.73 s (surfer4-5); slow walk: 1 step, 0.76-0.88 s | 2 steps, 1.19-1.25 s; slow 1 step | pass |
| Board clearance at the walk | no worse than the old walk (3, 9, 34, 29, 30 mm) | 1, 8, 33, 29, 30 mm | 1, 8, 33, 29, 30 mm | **fails by 1-2 mm on surfer1-3, as `ref`** (the carrying arm is round 4's; above the test's -4 mm line) |
| Cadence, step | 110-126 /min, 0.36-0.45 H | 120-122, 0.39-0.40 H | same | pass |
| Knee: contact, load, mid-stance, toe-off | <= 10; 10-20; about 5; > 28 | 8-10; 13-14 at 15 %; 4; 36-48 | 7-9; 14-15; 4; 36-42 | pass |
| Heel off / toe-off | 45-50 % / 60-65 % | 49 % / 62 % | same | pass |
| Pelvis turn, drop, sway; trunk; shoulders; head level | round 4's bands | 10 p-p; 7-8 p-p swing side; most left at 27-31 %; 3.6-3.8; r = -1.00; 0.0 | same | pass |
| Free arm, elbow | 60 / 50 deg p-p, 25-30 / 7-10 | men 60, women 50, forward at 50 %; 28-29 / 9 | same | pass |
| Planted-foot drift | 0.0 mm, ten routes | 0.0 mm | 0.0 | pass |
| Lowest point | above -0.5 cm | -0.2 cm (a swinging heel on the swells) | -0.1 | pass |
| `ref` and the default walk | byte-identical to `a0c5c102` | digests pass (`BeachWalkGaitOff`, 10 tests; `ref`'s recorded on `a0c5c102` before any round-5 code) | | pass |

**The lines that cannot be met here, and why.** The jerk line (p99 300 m/s^3) and the steady-walk snap line pull against each other at the double support:
- At contact the heel is about 0.36 m ahead of the hips and the leg is nearly straight. As the hips pass over it, the leg must shorten at about 0.55 m/s, either by the hips rising (`ref`'s V: a jerk of thousands) or by the knee flexing (a snap). Near a straight knee, 1 mm of leg length is 2.5-4 deg of knee.
- `smooth` shares it: the knee lands at 9 deg and the hips are rising at 0.15 m/s at contact. Both measures beat `ref` at the worst body: snap by 20 %, jerk 5-7x. Neither reaches its line.
- The bridge's own planned peak jerk (1 200-1 650 m/s^3) is above the measured p99, because the contact waypoint bends it. Without the waypoint the hips miss the landing leg and jerk rises to 10^4-10^5; freezing the plan around contact raised the snap to 5-17 (both tried).
- Starts, stops and the walk-to-jog change are dominated by things outside the double support. The men's start snaps at the second step, where the hips are still coming down from standing as the foot reaches its landing out of reach (up to 38 mm). The stop steps in place about 1 s after stopping (round 3's, as in `ref`). The steady jog snaps 10-15 by itself. Rate-limiting the walk-to-jog mix over about a step (in `smooth` only, a critically damped speed for the gait) cut the men's jog-to-walk drop (21-34 to 18-20) but raised the women's walk-to-jog to 29, so it is not in the switch.

### Traces (surfer1, every 1/240 s frame)

**Across a left heel contact** (knee in deg, hips height m, vertical speed m/s, acceleration m/s^2):

| | `ref` | `smooth` |
| --- | --- | --- |
| Before contact | knee 6.5 -> 8.3; hips rising 0.167 -> 0.494 m/s, accel 47 -> 14 | knee 4.6 -> 8.2; hips -0.239 -> +0.010 m/s, accel 13.5 -> 10.9 |
| At contact | hips speed 0.551, accel 13.7 -> **-5.6 in one frame** | hips speed 0.052, accel 10.1 -> 9.0 |
| After | knee 8.6 -> 6.8; hips decelerate at -13 to -19 m/s^2 | knee 9.5 -> 12.4 over 0.03 s (loading), hips accel easing 7 -> 0.8 |

**Across a left toe-off:** the two match within 0.5 deg of knee and 0.5 mm of hips height (knee 39.9 -> 36.0 -> 35.8 at the toe-off frame -> 36.0; hips +1.3-1.4 mm a frame; ankle error 0.0 mm). Toe-off was not where `ref` lost its smoothness.

**Start, four steps, stop (stick let go at 4 s), every 50 ms:**
- `ref`: after the stop the walker stands at 4.50 s; a foot steps in place from 5.05 s and the hips rise 11 mm (0.8927 -> 0.9036 m) in about 10 frames, then stop dead.
- `smooth`: the same step in place rises 7 mm over 0.4 s (0.8965 -> 0.9035 m) and eases in.
- The start: `ref`'s first frame draws the knee 11 -> 55 deg; `smooth`'s 11 -> 20 -> 26 -> 30 deg.

### Frame rate (his full address with `&walkGait=smooth`, the 60 fps cap, under the shared lock)

*06:02-06:05 UTC on 710248a4 (the walk's code as committed), served by this branch's own dev server. The window was 1512x982. The walker walked (an arrow) or ran (Shift and an arrow), turning every 2.5 s, for 10 s per row. His server had no browser connected before or after. The machine's 1-minute load was 3.6-4.9 (an editor helper used most of one core), against about 2-3 in round 4.*

| Preset | Beach | `walkGait` | fps | Frame gap p50 / p95 (max) | CPU per frame p50 / p95 | Sea speed |
| --- | --- | --- | --- | --- | --- | --- |
| High | walking | ref | 60 | 16.7 / 17.9 ms (18.7) | 2.7 / 3.6 ms | 1.000 |
| High | running | ref | 60 | 16.7 / 17.9 ms (18.5) | 2.6 / 3.5 ms | 1.000 |
| Ultra | walking | ref | 60 | 16.7 / 17.6 ms (18.2) | 2.9 / 3.7 ms | 0.992 |
| Ultra | running | ref | 60 | 16.7 / 17.9 ms (18.6) | 2.7 / 3.6 ms | 1.005 |
| High | walking | smooth | 60 | 16.7 / 17.9 ms (18.5) | 2.7 / 3.7 ms | 1.000 |
| High | running | smooth | 60 | 16.7 / 17.9 ms (18.5) | 2.6 / 3.6 ms | 1.000 |
| Ultra | walking | smooth | 60 | 16.7 / 17.9 ms (18.6) | 2.9 / 3.8 ms | 0.992 |
| Ultra | running | smooth | 60 | 16.7 / 17.7 ms (18.6) | 2.8 / 3.6 ms | 1.005 |

Every row holds 60 fps with no frame gap over 25 ms. `smooth` costs at most 0.1 ms of CPU per frame more than `ref`, which is within the run-to-run spread. At Ultra the sea reads 0.992 walking with either walk. The timing files are `walk5/fps-walkgait-ref.json` and `walk5/fps-walkgait-smooth.json`. The script is `walk5/walk-fps.mjs`, and its third argument is `ref` or `smooth`.

### Sheets

Game only, in the repository (`docs/research/new-rider/beach/walk5/sheets/`), rendered 06:05 UTC under the lock:
- `r5-man-woman-ref-vs-smooth.jpg`: surfer3 and surfer1, `ref` and `smooth`, one stride at the gait's events (L heel contact, R toe-off, mid-stance, heel off, R contact, L toe-off, swing knee peak, late swing), side and his camera.
- `r5-smooth-all-bodies.jpg`: `smooth` on all five bodies at the same events (side).
- `r5-start-four-steps-stop.jpg`: a start from standing, four steps and the stop, every 0.25 s, `ref` and `smooth`, side and his camera.
- `r5-walk-to-jog-strip.jpg`: walk to jog and back, `ref` and `smooth`, side and his camera.

At the events the two walks look nearly the same: `smooth` keeps `ref`'s poses and changes how the body passes between them. The difference is in motion and in the numbers above, not in single stills.

With the real frames (scratch only, never committed): the real man B beside surfer3 `ref` and `smooth`, and the real woman C beside surfer1 `ref` and `smooth`, at the same events.

The sheets come from `walk5/walk-sheet.html` (served by the dev server) through `walk5/sheet-driver.mjs`.

### The full run's reach (optional, left)

`smooth`, like `ref`, has weight 0 from 2.2 m/s up, so the jog and run are round 3's in both. The full run (3.6 m/s) still runs out of reach near toe-off, as round 4 reported: the knee reaches about 10 deg and the planted ankle is up to 99 mm off its target. That comes from the run's stride and hips height. It is not the walk's double-support handover that `smooth` replaces, so it was not changed.

### His choices

1. **Which walk:** `ref` (round 4) or `smooth`. Both are switches. `smooth` is the smoother one by these measures: 5-7x less hips jerk and, at the worst body, 20 % less steady-walk snap than `ref` (surfer3 alone is 3 % above `ref`), and the slow walk passes the snap line. It misses the steady-walk snap line by up to 0.33 rad/s and the jerk line by about 3x.
2. **The ankle at contact:** keep the footage's 15 deg sole (the ankle reads -11 to -14), or a 23 deg sole that reads -2 to -4 at some cost in hips jerk.
3. **Whether `smooth` goes into his build** for him to walk: his word.

### Tests (each file alone, `nice -n 10`, from the repository root)

- `tsc --noEmit` is clean.
- Default (switch off): BeachRun3 41, BeachWalkRun 32, BeachWalkSwitchOff 5, BeachWalkGaitOff 10 (the default and `ref` digests), BeachWalkGait 23, BeachWalkFull 28, BeachWalker 12, CanyonBar 3, BeachFootprints 2, BeachGround 3: all pass.
- `BeachWalkGait.test.ts` gains round 5's guards on every body (the round-4 bands, snap < 1.5 and hips jerk p99 < 1 300 at the walk, snap < 1 and p99 < 800 at the slow walk, the women's bob inside 3-4 % H) and the `smooth` toe-off trace: 23 pass.
- `BeachWalkRun` with `WALK_GAIT=smooth`: the ten routes and the board all pass (15 of the contact block).
- With `smooth` forced on for the round-3 files: BeachRun3 40/41, BeachWalkRun 31/32, BeachWalkFull 28, BeachWalker 12, CanyonBar 3, BeachFootprints 2, BeachGround 3. The two failures are the round-3 walk bands that `ref` fails too, by design: the forward lean 'about 2 deg at a walk' (round 4's 3.6-3.8 deg from the reference) and footprints 'a stride apart' (0.040 m off against 0.025; the test takes round 3's cadence).

### Coordinator's review of walk round 5 (2026-12-13, 06:10 UTC)

*Claude coordinator (Opus 5.5). The builder's text above stands as written.*

- **The branch.** `claude/beach-walk-5` (`7cf5b74a`) is his build (`a0c5c102`) plus round 5, a fast-forward. The code changes stay inside the beach walker and its tests. The privacy grep of the branch diff is clean.
- **My re-run,** in a separate checkout, under the shared lock from 06:07 to 06:10 UTC:
  - `tsc --noEmit` is clean.
  - 14 files and 220 tests pass. Among them are `BeachWalkGaitOff`'s ten digests: without the switch, and with `?walkGait=ref`, the walk is byte-identical to his build. So the walk he tries in the morning is the one he approved.
- **The diagnosis is accepted.** The remaining corners sit in the double-support handover:
  - The landing leg arrives nearly straight, about 0.36 m ahead of the hips, and must shorten at about 0.55 m/s as the hips pass over it.
  - The hips rising takes it as jerk (`ref`'s V); the knee flexing takes it as snap, at 2.5–4° per millimetre near a straight knee.
  - `smooth` splits the difference.
- **The lines,** accepted as reported, not as passed.
  - **`smooth` is better than `ref`:**
    - hips and head jerk p99 is 5–7 times lower (851–1109 against 5134–6584 m/s³), still about three times the line;
    - the worst steady-walk snap is about 20 % lower (1.33 against 1.67);
    - the slow walk passes the snap line;
    - the women's head bob is inside its band.
  - **`smooth` is worse than `ref` in three places:**
    - the men's start, where the second step's snap is 14.7–15.3 against `ref`'s worst of 12.6;
    - the worst walk↔jog snap, 32.0 against 31.4;
    - surfer3's steady snap, 1.23 against 1.19.
  - **Unchanged from `ref`:** the ankle at contact, the stop in 3 steps and board clearance.
  - **Still to solve:** the steady jog's own snap (10.3–14.5, round 3's) bounds any walk↔jog line.
- **Frame rate.** 60 fps in every row. The walk code adds at most 0.1 ms of CPU per frame.
- **Viewed.** The real woman beside `ref` and `smooth` at the gait events. The poses are the same in stills; the difference is in motion. A trace plot of the hips and knee at each landing is being drawn for the owner.
- **Status.** Not merged. Whether `?walkGait=smooth` goes into his build to compare with `ref` is his word. The next step depends on his eye: the landing geometry (a longer heel rocker, or a knee already bent at contact) is the cause both lines point to.

## Walk round 6: the landing's cause, in `?walkGait=smooth` (Claude Opus 5.5, builder, 2026-12-13, signed)

The brief: remove the cause round 5 found at the landing instead of splitting the difference, in `smooth` only; bring the men's start down to `ref`'s worst (12.6) or better; keep `ref` and the default walk byte-identical. Branch `claude/beach-walk-5`, from the coordinator's review `03c01ab9`. `smooth` is not in his build, so it changed in place; round 5's numbers are the "before". No ride, wave, water or shader file changed.

### Why landing nearly straight snaps (the law the round worked to)

At contact the landing leg has to shorten at a rate set by the hips' and the ankle's speeds along it (about 0.2-0.45 m/s at 1.35 m/s). The knee takes that at q = rate / (dR/dk), and dR/dk = L1 L2 sin k / R is small near a straight knee (about 0.033 m/rad at 9 deg, 0.05 at 14 deg). If the knee's lowest point before contact is D below its contact angle, the snap per frame is about q^2 / (2 D 240). Measured on surfer1: a 6 deg contact knee snaps 3-5.7, 7 deg 4-5.9, 8 deg 1.3-1.8, 10 deg 0.9-1.0. So a 0-5 deg landing cannot meet the 1.0 line unless the leg's shortening rate itself falls. The round therefore takes the shortening out of the contact: the hips come down through it on a planned path, the heel rocker carries the ankle on, and the knee bends in over the swing's last quarter at the rate the landing leg will take it on. The knee then lands at 9-10 deg, not 0-5.

### What changed (all in `smooth`, `WALK_SMOOTH_TUNING` in `walkGaitRef.ts` unless named)

- **The hips' bridge is the path of least snap** (`snapBridge` in `BeachRunRig.ts`, `planner: 1`): two septics joined at the contact, its first six derivatives continuous there and its jerk continuous at both ends, through the landing leg's height at contact coming DOWN at 0.15 m/s (`contactRate -0.15`; round 5 rose at 0.15). It is held (not re-planned) in its last 50 ms and within 60 ms of the contact (`contactHold`). Only on a steady walk (`steadyAfter` 0.3 s at the asked speed); starts, stops and pace changes keep round 5's bridge, which re-plans as the stride moves.
- **The swing's approach comes in about the hip joint** (`polar: 1`): over its last quarter the ankle's place against the hip joint goes as the leg's length and its angle from vertical, each a quintic from how it was to the landing against the hips as the bridge has them at contact (`planAhead`). So the leg shortens at the rate the planted leg takes on, softly no straighter than 5 deg (`polarKnee`). Off a steady walk, the hips at contact are predicted from the leg's reach at the contact knee and give way over the approach to the hips as they are going, so the heel lands on the sand, not into it.
- **The landing meets the leg** (`meetLeg` in `BeachRunStepper.ts`): once the bridge is held, the landing moves along the heading (at most 40 mm, `landShift`) to where the leg meets the sand at the 10 deg contact knee from the hips as the bridge will have them. While the walk starts, it lands from the hips as they are, coming down at 0.3 m/s (`startMeet`, `startSink`, at most 120 mm), so the first steps are shorter. It never moves a landing further into a blocked place.
- **The heel rocker**: the heel lands about 23 deg toes up (`landPitch` -0.05 rad; round 5 15 deg), the rocker starts three times faster from the swing's own turn (`heelRoll 3`), and the foot is flat by 11 % (`flatAt`; 8 %). The 23 deg sole was judged with the others: with the bridge above it no longer raises the hips' jerk.
- **The stance knee** (`smoothStanceCurve`): 10 deg trailing at the other leg's contact, 30 deg target at toe-off (round 4/5's curve: 35).
- **Toe-off**: the leaving foot's speed leaves out the hips' planned rise (`leaveRise`), which round 5 counted twice in the swing's first frame.
- **The swinging knee's reach limit** (`REACH_SMOOTH`, rig) is 8 to 3 deg on a steady walk (round 5's 12 to 4 still while starting, stopping or changing pace, eased over 0.25 s), so the late swing is not pulled at the contact frame.
- **The follow window** is 18-32 % of the stride (`followFrom`, `followTo`; 14-36 %).

### The pass table (worst over the five bodies, 1.35 m/s unless stated, flat firm sand, 1/240 s)

Women are surfer1-2, men surfer3-5. Round 5 is `03c01ab9`; round 6 is this commit; `ref` is unchanged.

| Line | Pass line | Round 5 `smooth` | Round 6 `smooth` | `ref` | Verdict (round 6) |
| --- | --- | --- | --- | --- | --- |
| Snap, steady walk | <= 1.0 rad/s per frame | 0.98-1.33 | **0.97-1.00** | 1.19-1.67 | **pass** |
| Snap, slow walk (0.94 m/s) | <= 1.0 | 0.76-0.84 | **0.64-0.93** | 0.94-1.60 | pass |
| Hips jerk at the walk, p99 | <= 300 m/s^3 | 851-1 109 | **275-292** | 5 134-6 584 | **pass** |
| Head jerk at the walk, p99 | <= 300 | as the hips | **275-292** | as the hips | **pass** |
| Hips jerk, slow walk, p99 | (reported) | 527-633 | 176-224 | 2 825-3 329 | |
| Ankle at contact | +-5 deg | -11 to -14 | **-3 to -5** | -9 to -14 | **pass** (the heel about 22 deg toes up) |
| Knee at contact | 0-5 (the footage) | 8-10 | 9-10 | 7-9 | **misses** by 4-5 deg; by the law above, the price of the snap line |
| Swing knee peak | <= 60 deg at 70-76 % | 61-62 at 73-76 % | 60-62 at 73-76 % | 60-61 | fails by up to 2 deg, as round 5 and `ref` (the solve's peak, not the curve's) |
| Snap, start, 4 s walk, stop (whole drive) | aim 2.5; the men <= 12.6; no body worse than `ref` | women 7.2-7.6, men 10.2-15.3 | **7.65, 9.67, 8.60, 10.45, 9.40** | 8.17, 9.08, 7.88, 12.62, 10.33 | men **pass** the 12.6 line (worst 10.45); **misses** the 2.5 aim; surfer2 +0.6 and surfer3 +0.7 over `ref` |
| of which the start (first 1.5 s) | | | 7.7, 9.7, 8.6, 10.4, 9.4 | 8.2, 9.1, 7.9, 12.6, 10.3 | as above |
| of which the stop (after 4 s) | | 4.6-7.4 | 2.8, 3.2, 6.7, 4.7, 5.7 | 7.4, 7.3, 5.1, 7.3, 5.0 | surfer3 +1.6 and surfer5 +0.7 over `ref`; the rest under |
| Hips jerk p99, start-walk-stop | (reported) | | 1 042-2 948 | 5 928-7 185 | |
| Stop | within 2 steps | 3 steps, 1.40-1.63 s | 3 steps, 1.43-1.61 s | 3 steps, 1.43-1.66 s | fails, as `ref` (unchanged) |
| Start | within 2 steps | 1-2 steps | walk 2 steps 1.19-1.24 s; slow 1 step | 2 steps | pass |
| Snap, walk to jog and back | (bounded by the jog) | 16.4-32.0 | **15.8-24.9** (24.9, 22.7, 15.8, 22.6, 20.2) | 19.9-31.4 (24.6, 31.4, 20.0, 20.2, 24.3) | worst under `ref`'s; surfer1 +0.3 and surfer4 +2.5 over `ref` |
| Steady jog (the bound on walk-jog) | (reported) | 10.3-14.5 | 10.7-15.0 | 10.5-14.6 | round 3's jog, untouched (weight 0 above 2.2 m/s) |
| Board clearance at the walk | no worse than the old walk (3, 9, 34, 29, 30 mm) | 1, 8, 33, 29, 30 | 1, 8, 33, 29, 30 | 1, 8, 33, 29, 30 | fails by 1-2 mm on surfer1-3, as `ref`: the carrying arm is round 4's, shared with `ref`, so not contained to `smooth`; left |
| Head bob, women / men | 3-4 % H / (reported) | 3.76-3.83 / 3.90-4.37 | 3.18-3.24 / 3.34-3.78 | 4.32-4.41 / 3.70-4.13 | pass |
| Knee at toe-off | > 28; the reference 35-40 | 36-48 | women 34, men 46-47 | 36-42 | see below |
| Planted-foot drift, ten routes | 0.0 mm | 0.0 | 0.0 | 0.0 | pass |
| Lowest point, routes | above -0.5 cm | -0.2 | -0.5 (women, a swinging heel stopping from a backward run on the slope); men -0.2 | -0.1 | at the line (the test passes) |
| The bar | nothing into the kiosk or canopy | pass | pass (after the landing was kept out of blocked places) | pass | pass |
| `ref` and the default walk | byte-identical | digests pass | digests pass (`BeachWalkGaitOff`, 10) | | pass |

**The men's knee at toe-off (the coordinator's question).** surfer3-5 leave at 46-47 deg against the women's 34, `ref`'s 42 and the reference's 35-40. It is not intended, and it is not the curve: lowering the toe-off target from 30 to 20 deg leaves it at 46. The knee there is set by geometry (the trailing foot rolling on its ball behind hips that the bridge keeps lower for the men's longer legs), not by its target. Round 5 had it too (45-49). Left open: bringing it into the band needs the men's double-support hips higher or a longer heel rise, which moves the contact the round was built around.

**The start.** The second step (about 0.65 s) still snaps 8.6-10.4. From standing the hips are at about 940 mm and must be about 50 mm lower by that landing; round 5's re-planning bridge brings them down only in the last 0.1 s, so the swing's knee extends and then is braked. Tried and not kept (each measured on the five bodies): the least-snap bridge on starts too (24-31), a bridge through mid-stance while starting (14.7-18.5; the hips plunged to 765 mm), landing at the predicted speed (13.9-15.6), the contact rate off a steady walk (8.6-17.3), round 5's bridge's own path as the landing's prediction (7.9-12.9, stops to 12.9), easing or freezing the start's landing shift (9.4-17.8), and sinking or rising rates for stops (stops 5.2-9.7). The 2.5 aim needs the hips to come down over the first two steps on a plan of their own; that is the next step if he wants it.

### Traces (surfer1, every 1/240 s)

**Across a left heel contact** (knee deg, hip joint height mm in the rig's frame, snap):

| | `ref` | Round 6 `smooth` |
| --- | --- | --- |
| Before (ph 0.97-1.00) | knee 5.9 -> 8.3; hips rising 788 -> 798 (about +0.6 m/s) | knee 6.1 -> 8.7; hips coming down 816 -> 810 (about -0.3 to -0.1 m/s) |
| Contact | knee 8.6; hips rising through it at +0.6 m/s; the largest snap 1.00 just after (ph 0.02) | knee 9.3; hips 809.3, coming down at -0.12 m/s; snap 0.85 |
| After (to ph 0.04) | knee 8.9 -> 6.9 (unloads); hips 803 -> 813 | knee 10.0 -> 11.6 (loads); hips bottom at 808.8 (ph 0.015), rising to 811 |

The heel lands about 22 deg toes up and rolls flat by 11 % of the stride (`ref` 15 deg, flat by 8 %).

**Across a left toe-off:** the largest snap is 0.84 in `smooth` against 1.59 in `ref` (the frame of toe-off); knee 37.3 -> 33.5 -> 36.9 against 38.6 -> 35.6 -> 40.1; hips rising about 1.1 mm a frame in both.

**Start (surfer3, the second step):** the swing knee goes 44 -> 16 deg in 40 ms before the approach catches it; the largest snap is 8.6 at 0.646 s (round 5 14.7 at 0.66 s).

### Frame rate (his full address as round 5 timed it, with `&walkGait=ref` / `&walkGait=smooth`, the 60 fps cap, under the shared lock)

*07:28-07:31 UTC on the code of this round, served by this branch's own dev server; window 1512x982; 10 s rows, walking (an arrow) or running (Shift and an arrow), turning every 2.5 s. His server had no browser connected. 1-minute load 2.5-5.0 (rising during the smooth runs).*

| Preset | Beach | `walkGait` | fps | Frame gap p50 / p95 (max) | CPU per frame p50 / p95 | Sea speed |
| --- | --- | --- | --- | --- | --- | --- |
| High | walking | ref | 60 | 16.7 / 17.7 ms (18.6) | 2.6 / 3.7 ms | 1.000 |
| High | running | ref | 60 | 16.7 / 17.6 ms (18.3) | 2.5 / 3.6 ms | 1.000 |
| Ultra | walking | ref | 60 | 16.7 / 17.1 ms (18.5) | 2.9 / 3.7 ms | 0.992 |
| Ultra | running | ref | 60 | 16.7 / 17.5 ms (18.3) | 2.7 / 3.6 ms | 1.003 |
| High | walking | smooth | 60 | 16.7 / 17.7 ms (18.5) | 2.7 / 3.7 ms | 1.000 |
| High | running | smooth | 60 | 16.7 / 17.7 ms (18.4) | 2.6 / 3.6 ms | 1.000 |
| Ultra | walking | smooth | 60 | 16.7 / 17.1 ms (18.5) | 3.0 / 3.8 ms | 0.997 |
| Ultra | running | smooth | 60 | 16.7 / 17.7 ms (18.3) | 2.7 / 3.6 ms | 1.000 |

Every row holds 60 fps with no gap over 25 ms. `smooth` costs at most 0.1 ms of CPU per frame more than `ref` (the bridge solves a system of up to 12 unknowns each frame of a double support). Files: `walk6/fps-walkgait-ref.json`, `walk6/fps-walkgait-smooth.json` (script `walk5/walk-fps.mjs`).

### Sheets

`docs/research/new-rider/beach/walk6/sheets/` (round 5's tools in `walk5/`), rendered 07:31 UTC under the lock: `r6-man-woman-ref-vs-smooth.jpg`, `r6-smooth-all-bodies.jpg`, `r6-start-four-steps-stop.jpg`, `r6-walk-to-jog-strip.jpg`, the same views as round 5. In stills the visible change is the landing heel, now about 22 deg toes up. The real man B and woman C beside `ref` and `smooth` stay in the scratch folder.

### Tests (each file alone, `nice -n 10`)

- `tsc --noEmit` clean.
- Default: BeachRun3, BeachWalkRun, BeachWalkSwitchOff, BeachWalkGaitOff (ten digests), BeachWalkGait, BeachWalkFull, BeachWalker, CanyonBar, BeachFootprints, BeachGround: 10 files, 159 tests pass.
- `BeachWalkGait`'s `smooth` guards tighten to this round's lines on every body: snap < 1.06, hips and head jerk p99 < 310 and the ankle at contact within 6.5 deg at the walk; slow walk snap < 1 and p99 < 260 (round 5: 1.5, 1 300; 1, 800).
- `BeachWalkRun` with `WALK_GAIT=smooth`: 31 of 32; the one is the round-3 footprint spacing that `ref` fails too by design (0.030 m off against 0.025; round 5 0.040).

### His choices

1. **Whether `smooth` goes into his build** to walk beside `ref`: his word. It now passes the steady-walk snap, jerk and ankle lines that round 5 missed.
2. **The start's 2.5 aim** (a plan for the hips over the first two steps) and **the men's toe-off knee**: next round if he wants them.

### Coordinator's review of walk round 6 (2026-12-13, 07:39 UTC)

*Claude coordinator (Opus 5.5). The builder's text above stands as written.*

- **The branch.** `2a9b4f17` is my round-5 review (`03c01ab9`) plus two commits, a fast-forward.
  - The code changes stay in `walkGaitRef.ts`, `BeachRunRig.ts`, `BeachRunStepper.ts` and `BeachWalkGait.test.ts`.
  - The committed sheets are the game's own renders, with no outside footage.
  - The privacy grep of the diff is clean.
- **My re-run,** in a separate checkout at `2a9b4f17`, under the shared lock from 07:35 to 07:39 UTC:
  - `tsc --noEmit` is clean.
  - 14 files and 220 tests pass, among them `BeachWalkGaitOff`'s ten digests. Without the switch, and with `?walkGait=ref`, the walk is byte-identical to his build.
  - `BeachWalkRun`'s round-3 footprint spacing fails for both new walks: `ref` 0.042 m, `smooth` 0.030 m, against 0.025. The other 31 pass. The default walk passes all 32.
- **My precise read** (`measureWalk`, 1.35 m/s and 0.9 m/s, the five bodies; the line verdicts are strict):

| Line | `smooth` (round 6) | `ref` | Verdict |
| --- | --- | --- | --- |
| Steady snap, <= 1.0 | 1.0003, 0.9992, 0.9686, 1.0011, 0.9680 | 1.674, 1.655, 1.194, 1.516, 1.194 | met to rounding; strictly surfer1 and surfer4 sit 0.03 % and 0.11 % over |
| Hips / head jerk p99, <= 300 | 274.8-291.7 | 5 134-6 584 | pass |
| Ankle at contact, +-5 deg | -5.10, -4.97, -4.57, -3.13, -3.72 | -9.3 to -13.5 | met to rounding; strictly surfer1 sits 0.1 deg over |
| Slow walk snap, <= 1.0 | 0.64-0.97 | 0.94-1.60 | pass |
| Knee at contact | 8.8-9.6 | 7.5-8.8 | as reported (the price of the snap line) |
| Knee at toe-off, the reference 35-40 | women 33.9-34.0, men 46.0-46.6 | women 35.7, men 41.6-41.8 | the men miss, as reported |
| Swing knee peak, <= 60 | 60.4-62.1 | 60.2-61.3 | fails by up to 2.1 deg; the men 0.5-0.8 deg over `ref` |
| Women's head bob, 3-4 % H | 3.18-3.24 | 4.32-4.41 | pass |

- **The start, stop and walk-jog numbers** are accepted as the builder measured them; I did not re-measure them.
  - **The men's start** is now under `ref`'s worst (10.45 against 12.62), but the 2.5 aim is missed.
  - **Worse than `ref`:**
    - the start on surfer2 and surfer3;
    - the stop on surfer3 and surfer5;
    - walk-jog on surfer1 and surfer4.

    So the brief's "no body worse than `ref`" line is not met.
- **Viewed:**
  - the man and the woman, `ref` against `smooth` at the gait events (the heel now lands about 22 deg toes up);
  - a trace chart of the hips and left knee at each landing. `ref`'s hips drop in a V before contact, and their acceleration flips from about +14 to -6 m/s² in one frame on surfer1. `smooth`'s hips come down at about 0.15 m/s and bottom out at contact, with no flip.
- **Frame rate:** 60 fps in all eight rows, as the builder timed them.
- **The verdict.** Round 6 removes the landing's cause, the near-straight leg's jolt. The steady walk now meets its lines to rounding. The starts and stops are what remain.
  - Not merged. Whether `?walkGait=smooth` goes into his build to walk beside `ref` is his word.
  - A round 7 for the start, the stop, the "no body worse" line and the men's toe-off knee follows on a branch of its own, so this one stays as reviewed.

## Walk round 7: starts, stops and the walk-jog change, in `?walkGait=smooth` (Claude Opus 5.5, builder, 2026-12-13, signed)

The brief, in order: the start (every body at or under `ref`'s, the aim 2.5), the stop (within 2 steps, every body at or under `ref`'s), walk-jog no worse than `ref` on any body, the steady walk cleanly under its lines, the men's toe-off knee if it fits, the swing knee peak optionally. Branch `claude/beach-walk-7` from the coordinator's review `ab36d9c3`; `claude/beach-walk-5` stays at round 6. `smooth` changed in place; `ref` and the default walk are byte-identical (the ten digests pass). No ride, wave, water or shader file changed; the steady jog and the carrying arm are untouched.

### What the round found

- **The start's worst snap was a first-frame launch, in both walks.** A walker setting off from a stand computes the leaving foot's speed from its last drawn place, which a stand never updates: for a fresh or reset walker that place is the origin, so the first foot left upward at the 3 m/s cap (lift 7.6 mm in the first frame, 22 mm by the third). That is the 0.00 s worst in every body's start, `ref`'s 7.9-12.6 included (`ref` keeps it: it must stay byte-identical). In game it happens on the first start after the walker is placed.
- **Round 4's cadence hurry made the second step's snap.** Speeding up, the hurry doubles the cadence as the trailing leg nears its reach; it came on within a step.
- **The stop's 9.5 and its third step:** the landing during a stop was planned for the speed of the moment, so the swing ran on past where the walker would stand, and once stood a step "in place" followed (the third step).
- **The walk-jog worst (64-72 in the middle of this round, 15.8-24.9 in round 6) was the free arm.** Between the jog and the walk the gait's run share falls from 1 to 0 over 0.4 m/s of speed, and with it the walk's arm blend: the elbow went from 88 to 30 deg in 70 ms. Which step it landed on depended on the stride's phase, so the number swung with tiny changes (it is chaotic in `ref` as well: 20-73 over the release times below).
- **The steady walk's worst snap is the foot's toes-down turn into the landing,** a smooth peak of angular acceleration at 97-98 % of the stride, not a kink. Spreading it out freed the heel's angle to bring the ankle at contact inside 5 deg.

### What changed (all in `smooth`; `WALK_SMOOTH_TUNING` in `walkGaitRef.ts`, code in `BeachRunStepper.ts`)

- **`standLast`**: setting off from a stand, each foot's last drawn place is where it stands, so the first foot leaves at rest.
- **`hurryAbove` 1.5, `hurryBand` 0.5**: no hurry for a walk speeding up to a walk; eased in above an asked 1.5 m/s, so a jog or run start keeps it.
- **`startLatch`**: each swing keeps the start or steady meeting (`meetLeg`) it set off with until it lands (the switch mid-swing jumped the landing 39 mm, a 7.9 snap). **`startOnlyUp`**: a swing set off as the stick is let go keeps the steady meeting.
- **`stopPredict`, `stopDecel` 2, `stopBeside`**: slowing, the landing goes where the walker will be at the speed it will have (at the present deceleration until the asked speed, then at it), weighted in as the deceleration builds and by the walk's weight; stopping, beside where it will stand, and a step after standing lands beside the other foot. The prediction comes to the ordinary landing as the speed reaches the asked one, so nothing jumps when the slowing ends.
- **`armTau` 0.1 s**: the free arm's swing size, offset, elbow and its blend into the walk's arm follow a new walk or jog critically damped. At a steady walk or jog the targets are constant and nothing changes.
- **`pitchSpan` 0.8**: the foot's pitch rate comes to the landing's over the swing's last 80 % (round 4-6: 35 %); the swing's clearance keeps round 6's pitch, so only the foot changes. **`landPitch`** -0.065 rad (-0.05), **`contactKnee`** 0.185 rad (10 deg; measured 10.1-10.2 at contact, the round-4 band is under 11).
- **The men's `landAhead`** 0.418 (0.44): the toe-off knee 46 -> 42.
- Tried and not kept: lowering the hips over the first steps (`startDrop`, 6-16), a cadence lead while speeding up (worse starts and stops), hurry fully off (a slope route missed the planted ankle by 25 mm), a longer first share of the swing from a stand (2.6/2.4 before the real cause was found).

### The pass table (1.35 m/s unless stated, flat firm sand, 1/240 s; per body surfer1-5, women surfer1-2)

Snap to 3 decimals and angles to 0.1 deg where the line is close.

| Line | Pass line | Round 6 `smooth` | Round 7 `smooth` | `ref` | Verdict |
| --- | --- | --- | --- | --- | --- |
| Start snap (first 1.5 s) | aim 2.5; at or under `ref` | 7.7, 9.7, 8.6, 10.4, 9.4 | **2.1, 2.1, 1.7, 1.9, 1.8** | 8.2, 9.1, 7.9, 12.6, 10.3 | **pass**, the aim met |
| Stop snap (after the 4 s release) | at or under `ref` | 2.8, 3.2, 6.7, 4.7, 5.7 | **3.3, 3.2, 2.3, 1.8, 1.9** | 7.4, 7.3, 5.1, 7.3, 5.0 | **pass** |
| Stop steps | within 2 | 3 (1.43-1.61 s) | **2** (1.08 s surfer1, 1.21 s surfer3; slow walk 1-2) | 3 (1.43-1.57 s) | **pass** |
| Start steps | within 2 | 2 | 1 | 2 | pass |
| Walk to jog and back | no body worse than `ref` | 24.9, 22.7, 15.8, 22.6, 20.2 | **14.7, 14.6, 12.2, 12.9, 12.1** | 24.6, 31.4, 20.0, 20.2, 24.3 | **pass** |
| Steady snap | <= 1.0 | 1.0003, 0.9992, 0.9686, 1.0011, 0.9680 | **0.886, 0.917, 0.876, 0.938, 0.963** | 1.674, 1.655, 1.194, 1.516, 1.194 | **pass** cleanly |
| Hips jerk p99 | <= 300 | 274.8-291.7 | **296.7, 299.9, 278.6, 282.6, 275.3** | 5 134-6 584 | pass; surfer2 0.1 under |
| Head jerk p99 | <= 300 | as the hips | 296.6, 299.8, 278.6, 282.6, 275.3 | as the hips | pass; surfer2 0.2 under |
| Ankle at contact | +-5 deg | -5.1, -5.0, -4.6, -3.1, -3.7 | **-4.5, -4.1, -2.1, -1.7, -1.3** | -13.5 to -9.3 | **pass** cleanly |
| Slow walk snap (0.3 pace) | <= 1.0 | 0.64-0.97 | 0.986, 0.954, 0.931, 0.665, 0.872 | 0.94-1.60 | pass; surfer1 0.014 under |
| Slow walk hips p99 | (reported) | 176-224 | 184-223 | 2 825-3 329 | |
| Knee at contact | round-4 band < 11 | 8.8-9.6 | 10.1-10.2 | 7.5-8.8 | pass the band |
| Knee at toe-off | 35-40, or `ref`'s 42 | women 33.9-34.0, men 46.0-46.6 | women 33.4, 33.6; **men 42.0, 42.1, 41.9** | women 35.7, men 41.6, 41.8, 41.6 | men down 4.3 deg; 0.3-0.4 over `ref`; see below |
| Swing knee peak | <= 60 (optional); men no worse than `ref` | 60.4-62.1 | 60.4, 60.7, 60.1, 61.3, 60.9 | 60.6, 60.9, 60.2, 61.3, 60.9 | fails 60 by up to 1.3; men within 0.01 of `ref` |
| Head bob, women / men | 3-4 % H / round-4 band 2.8-5 cm | 3.18-3.24 / 3.34-3.78 | 3.21, 3.15 / 2.88, 3.24, 2.83 | 4.32-4.41 / 3.70-4.13 | pass; surfer5 0.03 over the band's floor |
| Planted-foot drift and ankle reach, ten routes | 0.0 mm | 0.0 | 0.0, 0.0 | 0.0 | pass |
| Lowest point, ten routes | at or above -0.5 cm | women -0.5, men -0.2 | women -0.26 to -0.43; men -0.23 to -0.49 | -0.1 | pass; the men's slope route at 14.50 s (a stop from 1.9 m/s, swinging heel) sits 0.1 mm over the line |
| The bar | nothing into the kiosk or canopy | pass | pass | pass | pass |
| `ref` and the default walk | byte-identical | pass | pass (ten digests) | | pass |

**Robustness over the release time** (the stop's and walk-jog's worst move with the stride's phase at the release; the standard drives above release at 4.0 s and 5.0 s):
- stop, released at 3.5-4.4 s every 0.1 s: round 7 worst 9.9, 10.0, 4.7, 6.1, 5.6; `ref` 25.0, 24.5, 27.2, 13.2, 23.1. The women's 8-10 come at 3.6-3.7 s and 4.1 s.
- walk-jog, jog ending at 4.5-5.4 s: round 7 worst surfer1 40.6, surfer3 30.5, surfer4 31.6; `ref` 72.6, 71.8, 69.2 (the free arm in `ref`).

**The men's toe-off knee.** It is set by how far ahead the foot lands, not by the stance knee's target (a 20 deg target leaves it at 46). Landing shorter (`landAhead`) lowers it about 1.9 deg per 0.01: 0.42 gives 42.4, 0.418 gives 42.0, 0.415 gives 41.4 (under `ref`), 0.40 gives 38.4 (in the band). But the shorter landing lifts the hips through the double support, and the men's head bob falls under the round-4 band's 2.8 cm (surfer5 2.77 at 0.415; surfer3 2.51 at 0.40), and at 0.40 the slow-walk snap passes 1.0 (1.28). 0.418 is the shortest landing that keeps every band; the 35-40 band does not fit without breaking a round-4 band.

**The footprint test** (`BeachWalkRun` with `WALK_GAIT=smooth`, the round-3 spacing against round 3's cadence): fails as in round 6, 31 of 32. The steady steps are the same pair (0.653 and 0.675 m against round 3's 0.704); the first failing step differs, so the message reads 0.050 against round 6's 0.030.

### Traces (surfer3, every 1/240 s; `_ct6` in the scratch folder)

**Start** (stick 0.45 from 0 s): the first foot now leaves at rest; the largest snap in the first 1.25 s is 1.74 at 0.425 s (the left leg as it lands), then 1.24-1.51 at 0.90-0.94 s. `ref`: 6.6-7.9 at 0.025-0.029 s, the foot already 104 mm up.

**Stop** (released at 4.0 s): the swinging foot lands about 4.47 s beside where the walker stands (snap 2.30, left thigh), the walker stands at about 4.52 s and nothing steps after; the largest snap after the release is 2.3. Round 6 (surfer1): 9.54 at the phase wrap at 4.46 s, then a third step from 4.72 s.

### Frame rate (his full address with `&walkGait=smooth` / `&walkGait=ref`, the 60 fps cap, under the shared lock)

*08:28-08:32 UTC on this round's code, this branch's dev server, window 1512x982, 10 s rows, walking or running and turning every 2.5 s. His server had no browser connected; 1-minute load 2.7-3.2.*

| Preset | Beach | `walkGait` | fps | Frame gap p50 / p95 (max) | CPU per frame p50 / p95 | Sea speed |
| --- | --- | --- | --- | --- | --- | --- |
| High | walking | smooth | 60 | 16.7 / 17.8 ms (18.4) | 2.6 / 3.6 ms | 1.000 |
| High | running | smooth | 60 | 16.7 / 17.3 ms (18.6) | 2.5 / 3.5 ms | 1.000 |
| Ultra | walking | smooth | 60 | 16.7 / 17.4 ms (18.4) | 3.0 / 3.8 ms | 0.995 |
| Ultra | running | smooth | 60 | 16.7 / 17.8 ms (18.4) | 2.7 / 3.7 ms | 1.005 |
| High | walking | ref | 60 | 16.7 / 17.9 ms (18.5) | 2.7 / 3.6 ms | 1.000 |
| High | running | ref | 60 | 16.7 / 17.9 ms (18.6) | 2.6 / 3.6 ms | 1.000 |
| Ultra | walking | ref | 60 | 16.7 / 17.7 ms (18.4) | 2.9 / 3.8 ms | 0.988 |
| Ultra | running | ref | 60 | 16.7 / 17.8 ms (18.6) | 2.8 / 3.8 ms | 0.998 |

Every row holds 60 fps with no gap over 25 ms. Files: `walk7/fps-walkgait-smooth.json`, `walk7/fps-walkgait-ref.json`.

### Sheets

`docs/research/new-rider/beach/walk7/sheets/`, rendered 08:32 UTC under the lock with round 5's tools: `r7-man-woman-ref-vs-smooth.jpg`, `r7-smooth-all-bodies.jpg`, `r7-start-four-steps-stop.jpg`, `r7-walk-to-jog-strip.jpg`. In the start-four-steps-stop strip `smooth`'s first steps are shorter (its fourth landing comes at 1.91-1.94 s against `ref`'s 1.68-1.71 s) and stands still by the third frame after the release, the feet side by side. The real man B and woman C beside `ref` and `smooth` stay in the scratch folder.

### Tests (each file alone, `nice -n 10`)

- `tsc --noEmit` clean for the shipped files.
- Default: BeachRun3, BeachWalkRun, BeachWalkSwitchOff, BeachWalkGaitOff (ten digests), BeachWalkGait, BeachWalkFull, BeachWalker, CanyonBar, BeachFootprints, BeachGround: 10 files, 164 tests pass.
- `BeachWalkGait`'s `smooth` guards tighten to the brief's lines on every body: snap < 1, hips and head p99 < 300, ankle within 5 deg at the walk; slow walk snap < 1, p99 < 240 (round 6: 1.06, 310, 6.5; 1, 260). A new guard on every body: start < 2.5, start-walk-stop < 4, walk-jog < 19, stop within 2 steps.
- `BeachWalkRun` with `WALK_GAIT=smooth`: 31 of 32 (the footprint spacing above).

### His choices

1. **Whether `smooth` goes into his build** beside `ref`: it now meets every line of the brief on every body except the men's toe-off knee (42.0 against 41.6-41.8) and the optional swing knee peak.
2. **The first-start launch in `ref`** (and the default walk): the same one-line cause; fixing it there changes the digests, so it is his word.

## Walk round 7b: a reused walker, in `?walkGait=smooth` (Claude Opus 5.5, builder, 2026-12-13, signed)

The coordinator found that `smooth` snaps when a walker is reused. The game keeps one walker (`this.beachWalker ??= new BeachWalker()` in `main.ts`) and calls `walker.reset` at each beach arrival. Same branch, `claude/beach-walk-7`, from `ccbf1cdd`.

### The cause (diagnosed before the fix)

I diffed every number in the stepper, the rig and the run pose of a reset walker against a new one's, then reset each group on its own (`_reuse7` probe, scratch only). `walker.reset` reset the stepper's stand but not three things `smooth` reads:

- **The run pose (`runPose`), which `reset` never touched.**
  - After jogging it still held the jog's hip drop (`hipHeight` -52 mm) and lean (0.13 rad). The stand was drawn with them, and the first walking frame rewrote them, so the hips and the planted legs under them jumped within three frames. Resetting `hipHeight` alone takes surfer1's 64.3 to 4.1.
  - After walking it still held the hips' bridge (`plan.bridge` true, with its contact and end times and heights). The rig followed that stale bridge in the first frames. Resetting the plan alone takes surfer1's 39.1 to 7.0; the body channels take the rest.
- **The rig's plan of the hips** (`planY/V/A/J`, `planReady`, the bridge's polynomial and least-snap plan, the follow and settle state, `steadyW`). After walking it carried on at -0.4 m/s and -2.2 m/s^2 from where the walk had left it. Resetting it alone takes 39.1 to 14.1.
- **The stepper's per-foot state** (velocities, latches, the landing shift, the settle). It made no measurable difference here, but it is cleared too so that a reset walker matches a new one.

Every large case was in the first three frames after the reset (LeftUpLeg or LeftLeg, 0.013 s). The arm follow is not the cause: the stepper's `reset` already cleared it. My round-7 note blaming it was wrong. The 48 I saw then came from these same states.

`ref` keeps the same stale pose, but nothing in it follows a plan, so a reused `ref` walker starts within 0.05 of a new one (7.87-12.62, its own first-frame launch).

### The fix (`smooth` only; `ref` and the default walk byte-identical, the ten digests pass)

- `walker.reset` with `?walkGait=smooth` sets the run pose back to a new pose's values in place (`resetRunPose` in `BeachRunRig.ts`). It also clears the rig's plan of the hips (`BeachRunRig.resetPlan`).
- `BeachRunStepper.reset` with `smooth` clears:
  - `steadyFor`, the asked speed, the walk weight and the amplitude;
  - each foot's last place, velocity, pitch rate, release, approach, landing shift, start latch and settle.
- Only the reset changed, not the per-frame code, so the frame rate was not timed again.

### Before and after: start, 4 s walk, stop on a walker reset after another drive (worst snap, rad/s per frame, 1/240 s)

| Body | Fresh walker | Reset after walking (3.3 s) | after jogging (3.3 s) | after a slow walk (2.1 s) | after a stop | After the fix (each case) |
| --- | --- | --- | --- | --- | --- | --- |
| surfer1 | 3.25 | 37.27 | 64.31 | 31.11 | 3.25 | 3.25 |
| surfer2 | 3.23 | 37.67 | 66.44 | 29.36 | 3.23 | 3.23 |
| surfer3 | 2.30 | 13.45 | 53.16 | 13.51 | 2.30 | 2.30 |
| surfer4 | 1.93 | 17.08 | 58.07 | 17.81 | 1.93 | 1.93 |
| surfer5 | 1.86 | 16.63 | 56.44 | 15.57 | 1.86 | 1.86 |

Before the fix every large value is in the start's first frames (0.013 s). After the fix, every reused case is equal to the fresh walker's to 1e-9, and the start alone is 2.10, 2.10, 1.74, 1.93, 1.79 in every case. The coordinator's 55-95 came from slightly different first drives, with the same cause.

### The game's other walker paths

- **The surfer switch** (`setSurfer` with another body, `main.ts` on a settings change while on the beach). It builds a new rig and stepper, so their state is new. The walker restarts from a stand where it is. The snap over the next 3 s after a switch mid-walk is 1.72-2.01 in `smooth`, as a new walker, against `ref`'s 7.88-8.17 (its first-frame launch). The same body chosen again changes nothing. The run pose is carried over, but the new stepper rewrites it before the new rig reads a plan, and the measure shows no jump.
- **A pause.** The walker is not updated while paused. On resume the frame is clamped to 0.1 s (`main.ts`). One 0.1 s frame in the middle of a walk, then 3 s more at 1/240 s, gives a worst of 0.88-0.96 in `smooth` (`ref` 1.19-5.29). The critically damped follows stay stable at that step.
- **Riding and coming back.** `startBeach` keeps the walker (`setSurfer` with the same body does nothing) and `resetBeachWalker` resets it. That is the path fixed above.

### Tests (each file alone, `nice -n 10`)

- `tsc --noEmit` clean.
- New in `BeachWalkGait`, on every body: a walker reset after walking, jogging, a slow walk and a stop must start like a new one. The start must be under 2.5 and start-walk-stop under 4, both equal to the fresh walker's to 1e-9. These checks fail on `ccbf1cdd` (all five bodies) and pass now.
- The fresh-walker tests are kept.
- The ten files pass 169 of 169: round 7's 164 and the five new ones. `WALK_GAIT=smooth BeachWalkRun` passes 31 of 32. The one failure is the footprint spacing test, which also failed in round 7.

### Coordinator's review of walk rounds 7 and 7b (2026-12-13, 08:55 UTC)

*Claude coordinator (Opus 5.5). The builder's sections above stand as written, including round 7b's correction of round 7's arm note.*

- **The branch.** `claude/beach-walk-7` is `ccbf1cdd` (round 7) plus `f1acc29f` (round 7b), from my round-6 review (`ab36d9c3`). It fast-forwards his build (`a0c5c102`).
  - The code changes stay in the beach walker (`walkGaitRef.ts`, `BeachRunStepper.ts`, `BeachRunRig.ts`, `BeachWalker.ts`) and its tests.
  - Every new reset step is gated on `smooth`.
  - The privacy grep is clean, and the committed sheets are the game's own renders.
- **My re-runs,** in a separate checkout under the shared lock:
  - **Round 7, 08:37–08:41 UTC:** tsc clean; 14 files and 225 tests pass.
  - **Round 7b, 08:52–08:56 UTC:** tsc clean; 14 files and 230 tests pass, `BeachWalkGaitOff`'s ten digests among them. `ref` and the default walk are byte-identical to his build.
- **My precise read of round 7** (`measureWalk`; fresh walkers, as the round measures them) matches the builder's table on every line:

| Line | `smooth` (round 7) | `ref` |
| --- | --- | --- |
| Steady snap, <= 1.0 | 0.886, 0.917, 0.876, 0.938, 0.963 | 1.19-1.67 |
| Hips jerk p99, <= 300 | 296.7, 299.9, 278.6, 282.6, 275.3 | 5 134-6 584 |
| Ankle at contact, +-5 deg | -4.5, -4.1, -2.1, -1.7, -1.3 | -9.3 to -13.5 |
| Slow walk snap, <= 1.0 | 0.986, 0.954, 0.931, 0.665, 0.872 | 0.94-1.60 |
| Start / start-walk-stop | 2.10 / 3.25, 2.10 / 3.23, 1.74 / 2.30, 1.93 / 1.93, 1.79 / 1.86 | 7.9-12.6 (the first-frame launch) |
| Walk-jog | 14.75, 14.60, 12.18, 12.91, 12.14 | 19.95-31.40 |
| Steps to start / stop | 1 / 2 on every body | 2 / 3 |
| Men's toe-off knee | 42.0, 42.1, 41.8 | 41.6-41.8 |
| Arm range | as `ref` (50 / 60 deg) | |

- **Found at review: a defect in `smooth` (rounds 6 and 7).**
  - **How the game reaches it:** it reuses one walker (`main.ts` 635) and resets it at each beach arrival (`main.ts` 687).
  - **The snap:** a walker reset after walking or jogging snapped the leg in its first frames, at 16-95 rad/s per frame against `ref`'s 8 (the left upper or lower leg at 0.013 s). After a stop it was fine.
  - **Why the tests missed it:** they built a fresh walker for every drive.
  - **Round 7b found the cause, stale `smooth` state.** Neither `BeachWalker.reset` nor the rig cleared the run pose (the jog's hip drop, the hips' bridge plan) or the rig's plan of the hips. 7b clears both, gated on `smooth`.
  - **My probe, all five bodies, on `f1acc29f`:** a walker reset after walking, jogging, running, a turning walk or a stop now starts exactly as a fresh one, on start-walk-stop (3.25, 3.23, 2.30, 1.93, 1.86 in every case).
  - **`ref` is unchanged by design.** Its reused walkers differ from fresh by at most 0.4 on its first-frame launch.
- **Still open, reported and not blocking:**
  - the men's toe-off knee sits at `ref`'s, not in the footage's 35-40 (the head-bob band decides that);
  - the swing knee peak is at most 61.3 against 60;
  - board clearance (the shared carrying arm);
  - the footprint-spacing test that both new walks fail (`smooth` 0.030 m, `ref` 0.042 m, against 0.025);
  - thin margins on surfer2's jerk (299.9), surfer5's head bob and the slope route's heel (-0.49 cm);
  - the first-frame launch in `ref` and the default walk, which shows in the game on the first step after each beach arrival. Fixing it there changes the digests, so it is his word.
- **Viewed:**
  - the round-7 start-four-steps-stop sheet;
  - a chart of the hips and knee at each landing;
  - a start-and-stop chart. `ref`'s first step starts with the foot about 9 cm up and stops in 3 steps; `smooth` sets off from the sand and stands after 2. `smooth`'s first step dips the hips about 2 cm below its steady walk's lowest point. That is smooth (no snap), but it is visible in the chart: one for his eye.
- **The verdict.** Rounds 7 and 7b meet every line of the round-7 brief except the men's toe-off knee in the footage's band and the optional swing-knee line. The reset defect is fixed and guarded by a test.
  - Not merged. `?walkGait=smooth` goes into his build at his word, as a fast-forward of this branch.
