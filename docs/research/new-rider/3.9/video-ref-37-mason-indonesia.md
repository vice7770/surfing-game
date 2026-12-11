# Clip 37 — "Mason Ho Slow Motion Water Footage Indonesia", 03:07.0–03:17.8

Read 2026-12-11 by a Sonnet footage reader on branch `claude/video-ref-37`, with the `surf-video-read` method. Evidence only: no `src/` change. The rider's identity in any shot is unverified (the uploader's title names him; nothing on screen confirms it). Every pixel-derived figure below is an **estimate**, marked "est." with its error. Helpers: `video-ref-37/helpers.js`.

**Headline:** the window is **one continuous shot (no cut)**, a water-level camera facing the rider. It holds **one ride that ends in a fall**, then a stand-and-wade in foam. It is *not* a clean turn sequence: about 5 s of video riding, 1.1 s of board flick, then about 1.1 s of falling, then 3.4 s of upright recovery.

## Method, grid and clock

- Stream: **2560x1440 (hd1440)**, asked of the player with `setPlaybackQualityRange`; measured on an 800x640 viewport (screenshot at 1:1 for 800x640 source crops).
- **Frame grid: 30 fps** (method: seek on a 1/120 s grid, 256x144 difference; one new picture per 4 steps, e.g. changes at 190.025, 190.058, 190.092 s, the in-between steps exact duplicates, so the capture is 30 fps, not 60). Timing resolution is therefore about ±0.033 s.
- **Slow-motion factor: could not be measured.** The title says "slow motion" and the water and droplets move slowly, but there is no known-speed event on screen to calibrate against. Every duration below is **video seconds**; if the source were 120 fps conformed to 30 the real time would be a quarter, but that is a guess and is not used anywhere. Do not compare these durations with real turn times.
- Cut check: whole-frame sheets at 0.1 s steps over 187.0–197.8 (two sheets of 54 tiles). The rider, the wave and the light run on without a jump. The camera drifts toward the rider (the rider grows from about 460 source px to over 900). Not a montage. (Per the skill, a coarse sheet cannot prove this; the 0.1 s sheet and the continuous stamped crops agree.)
- Stamps: every frame quoted carries `req t / got t`; all agreed to 0.001 s.

## Part A — what the body does

**View.** Camera at **water level (the sea surface cuts the frame low in 187–189)**, in front of and slightly to the side of the rider; his chest faces the lens or three-quarters to it for the whole ride. Front-quarter view: **not side-on**. That kills the leg chain and the hip-above-deck ruler (below), so depth is given as bands.

**Rider size.** About **460 source px** head-to-board-level at 187.0–188.5, **about 700–900 px** from 192 on (camera approaches; scale not constant, so never compare frames by pixels).

### The sequence (video time; frames carry the numbers)

| Video time | What happens |
|---|---|
| 187.0–189.5 | **Low trim, upper body turned to the lens.** Deep legs, trunk leaning, lead arm out |
| 189.75–190.85 | **Set-up for a turn into the wall.** Chest opens toward the wave, back arm drops to the wave face, head and shoulders lean out |
| 191.0–191.95 | **Board comes round and is thrown up.** One leg carries the weight, the other reaches out to the board |
| 192.0–192.5 | **Board near vertical, rider's trunk pitched head-down to horizontal**: the ride ends here as a fall |
| 193.0–194.15 | **Separation**, board flips out of the frame, the feet go to the water |
| 194.45–197.8 | **Upright in foam**, bent forward, hands near the surface, then straightened and walking/wading |

### Channels, frame by frame (est.)

Leg depth, trunk fold, arm carriage and the fore-aft hip axis are given separately.

| Frame (req = got) | Leg depth (band) | Trunk fold (est., ±12°, from front-quarter so a forward fold is under-read) | Arms | Fore-aft hip axis |
|---|---|---|---|---|
| **187.000** (0.5x crop) | **deep**: thighs nearly horizontal on screen, hips low near the waterline | upright to about 20° forward/sideways | lead arm held out at about chest height (hand level with shoulder), the other hangs, hand near the front knee | not readable: the board is under the water line |
| **188.500** (1:1) | **deep**: knee (screen-left) at about hip height, shin vertical; the rider is below the sea-level line | about 20° (hip to neck, est.) | lead arm out to the side: about **245 px, over two head-lengths** at 1:1, hand dropping about 20° below the shoulder; back arm hangs | not readable |
| **189.200** / **190.000** | deep to mid, hips hidden by foam | chest rotating toward the wave | lead arm still extended and horizontal (now up-and-behind at 190.000) | not readable |
| **190.300** (1:1) | **mid-deep**: thigh near horizontal on the screen-left leg | **about 35–40°** toward the wave (hip to neck, est. ±12°) | lead arm cocked **up and back**, back (wave-side) hand low and **touching the face** | the shoulders are beyond the hips toward the wave; the hips sit over the board's middle |
| **190.850** (1:1) | **mid**: wide stance, weight apparently inside the board | **about 35–40°**, head further out | same: the wave-side hand is at the water, the other arm high | hips between the feet, shoulders out over the rail |
| **191.400** (0.42x crop) | **mid to tall**: the screen-left leg is nearly straight and vertical, carrying the weight; the other leg is reaching to the board | upright to about 15° | wave-side arm straight out to the side at shoulder height, the other arm low | the board is far out from under the body (the rail up): weight is on the one leg, the board's load is light |
| **191.950** (0.42x crop) | **leg far out**: the reaching leg is stretched forward onto the board's deck mid-way, the other bent under the body | **about 40–50° forward**, head forward and up | back arm **raised high** (hand above the head), the lead hand low | the hips are behind the reaching foot; head and shoulders over the front |
| **192.500** | the front leg stretched out along the board; trunk and legs nearly in a line | **close to horizontal (about 70–80° from vertical, est. ±15°)**, head down | reaching down toward the water, one hand | the whole body is ahead of the board, which is vertical |
| **193.050 / 193.600 / 194.150** | the board is no longer under the feet; legs trail, then the feet go down | still near horizontal, head leading | both arms reach down | falling forward over the board |
| **194.450–194.700** | standing/bent, knees flexed | forward fold, perhaps 60–70° from vertical | hands to the board or the water | head and shoulders ahead of the feet |
| **195.250–196.350** | standing in foam, hunched | forward fold (est. 40–60°) | hands low, near the water | head ahead of the hips |
| **196.900–197.800** | upright, knees slightly bent | about 15–25° | arms swing as he steps | upright, walking |

**Leg chain, thigh/shin ratio, hip-above-deck: all refused for every frame.** The thigh is inside boardshorts from knee-line up in nearly every frame; the feet are under the waterline in 187–189; and on the front-quarter view the thighs point at the lens. I did not measure a ratio. Head-length ruler: at 188.500 the head measures about 100 px against about 365 px from the crown to the waterline, i.e. the head is drawn larger than a crouched stature allows, which is the close-wide-lens failure; **no percentage and no rung is named for any frame.** The one general statement the footage allows: **187.0–188.5 and 190.3 are deep**; 191.4 is mid-to-tall on one leg.

### Beats (the "turn", one of them; est.)

Only one board turn is in the window. In four beats:

1. **Entry (about 189.2–190.3):** the lead arm leaves its sideways carriage and swings up and back; the chest opens to the wave. **The shoulders and head lead, the hips hold deep.**
2. **Load (about 190.3–190.85):** hips deep over the board, the wave-side hand touching the face (the hand is a third contact point), the trunk leaning toward the wave about 35–40° (est.).
3. **Peak (about 191.4–191.95):** the legs split: one straightens to carry the weight, the other reaches out to the deck and the board is swung up to a steep rail. The back arm goes up. Trunk folds forward.
4. **Exit (192.0–192.5):** instead of a recovery the board goes vertical and the trunk goes horizontal. **The upper body leads and the board follows.** This is where the ride is lost.

### Counts

- Board turns: **1** (not completed). Falls: **1**.
- Hand-in-the-wall contacts: **1 continuous** (190.3–191.4).
- Repeated pump cycles: none seen in the sampled 0.1 s sheets, but the early rider is only 20–25 px in the sheet tiles, so a small pump could be invisible. **Not counted.**

## Part B — the mapping

Game stances: Tall, Crouch, Compress, Snap. Moves: trim, drop-in, bottom turn, carve, cutback, snap, pump, tube ride (and the existing steering moves).

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| Low trim, deep legs with the chest turned to the lens and one arm out, held about 2.5 video s | Compress / trim | **partly**: depth band probably deep, but no rung can be named (rulers refused); the game's rider has no chest-to-camera trunk turn independent of the board |
| Lead arm held out to the side and then cocked up and back as the turn starts | arms in `Compress` | **not at all** as an anticipatory arm move; the arm is independent of leg depth |
| Wave-side hand touching the face while the trunk leans toward the wave | none | **not at all**: a third contact with the water that stabilises and steers |
| Trunk leans out toward the wave 35–40° (est.) with the hips over the board | carve / bottom turn lean | **partly**: the game banks the board, but it has no trunk lean separate from the board bank |
| Wide stance, one leg nearly straight and loaded, the other reaching out to the deck as the board comes round | snap | **not at all**: two legs doing different jobs, one carrying, one pushing the board out; the game has one leg spring |
| Board swung up to near vertical with the rider's head and trunk going forward and down | snap | **partly**: a snap rotates the board, but not as a loss of the rider ahead of it |
| Fall: board leaves from under the feet, rider goes head-first | fall | **partly**: the game has falls; whether it models the trunk going horizontal while the board is vertical is not checked |
| After the fall, upright wade in foam, hunched, hands to the water, then walking | none | **not at all**: no post-fall wading state in the game |

## Part C — what I could not see

- **Resolution:** 2560x1440 source. Rider about **460 px** high at 187–189 and **700–900 px** from 192. The camera approaches so scale changes between frames.
- **Accepted:** 188.500 at 1:1 (trunk, arm, depth band); 190.300 and 190.850 at 0.5x and 1:1 views for the trunk lean; 191.400, 191.950, 192.500 at 0.42x for the leg split and the fold angle. All stamps agreed.
- **Refused:**
  - leg chain, thigh/shin ratio, hip-above-deck ruler, all frames: camera and occlusion (shorts, waterline, front-quarter view);
  - head-length ruler: lens (head drawn larger than the legs);
  - a trunk angle on the 193–194 frames: the body is horizontal and foreshortened toward the lens;
  - the board's deck: the water line hides it in 187–189;
  - **fore-aft weight along the board** in 187–189 and from 192.5 on: the board is out of sight;
  - slow-motion factor: nothing on screen to calibrate against;
  - whether he is on the board at 194.45–194.70: the foot is near the deck but it is not clear; I called it standing/wading.
- **By-product, the deck's roll against the horizon: refused.** The horizon is not visible in any frame of the ride (the wave fills the frame); the camera is moving and rolls on its own; and from 187 to 189 the deck is under the water line.
- Left blank on purpose: stance (regular or goofy) and which hand is "lead": the board's nose points off the right of the frame in 190–192, but a front-quarter view does not fix the rider's front foot. Nothing in this document depends on it.

## Part D — against the prior readings (written after Parts A to C; disagreement first)

Compared with `3.4/kirra-reference.md` and `3.5/movement-map/movement-map.md`.

**Disagreements**

1. **The fall's arms.** The movement map's only wipeout read (clip 19) gives "arms up and out". Here, at 192.500–194.150, both arms reach **down** toward the water with the trunk horizontal and the head leading. That agrees with the map's clip 20 ("hands never reach the shoulder line, they go lower") and clip 21 (head-down, folded, horizontal), and not with clip 19. The map's "one wipeout in 30 clips" should not be read as a pattern in either direction; whether this fall was involuntary is not known from the footage.
2. **Arms do not track the trunk.** Kirra says the arms move together with the trunk rotation and stay at or below shoulder height until the vertical hit. Here the lead arm stays out sideways while the trunk leans 35–40° (est.) at 190.3, and the back arm goes **overhead** at 191.950, in the turn, before the board goes vertical. That agrees with the map's clips 21/22 ("arms up is a turn signature") and not with Kirra's "arms stay low until the hit". Both are a single read each.
3. **The deep stance.** The map and Kirra find holdable crouches in the 55–65 % band and spikes lower. Here the first 2.5 video seconds look deep (thigh near horizontal), which would sit at or below the Compress rung, but no ruler is admissible, so I name no rung and this is not evidence against the 55–65 % band.
4. **The wall hand.** The map has the trailing hand dropping toward the water in clip 27's carve (one read). Here it is a held contact for about 1.1 video s (190.3–191.4), with the trunk leaning toward the same side. It is a second case of the same thing, not new in the footage, but the game has nothing for it.

**Agreements**

- Trunk leans toward the inside of the turn (Kirra's peak at 40–40.8 s; here 190.3–190.85).
- Shoulders and head lead, the hips stay deep at turn entry (Kirra's loading beat).
- The lead arm points out along the line of the turn.
- A board thrown to near-vertical with the body above and behind it ends as a "head-first lean" in both clips; here the head-first lean ends in a loss of the board.

**Not comparable**

- Kirra's tall-low-tall cycle: this window has only one low-to-mid transition; no repeats, so I cannot say anything about it.
- Weight on the back foot: not readable here (the board is hidden or vertical for most of the window).

## The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 02:08 UTC)

I checked the read on fresh frames in my own tab at hd1440. The player offers up to hd2160; 1440p is the method's ceiling. Every frame was stamped, and each requested time equalled the time reached.
- **The frame grid:** 13 seeks on a 1/120 s grid from 190.0, each differenced on a 256×144 copy.
- **Whole-frame tiles across the window:** 187.0, 188.5, 189.6, 190.3, 190.85, 191.4, 191.95, 192.5, 193.3, 194.15, 195.5 and 197.5.
- **Close crops** at about 0.25–0.3× (enough to see the board under the feet, not to measure angles):
  - 190.3, 190.85, 191.4 and 191.95;
  - 193.05, 193.3, 193.6, 194.15, 194.7, 195.5 and 197.5.

**Confirmed.**
- **The frame grid.** A new picture comes every fourth 1/120 s step (differences 4.4–4.6 of 255, zero between), so the stream carries 30 distinct pictures a second.
- **The clock.** The video's own title says "Slow Motion", so every duration here is video time. The slow-down factor is unknown, as the read says.
- **One continuous shot** from the water in front of the rider.
- **The sequence up to the lip:**
  1. A low, crouched trim with the arms out (187.0–189.6).
  2. A hand down at the water on the wave side beside the board (190.3–190.85), while the other arm is cocked up.
  3. The arm pointing toward the wave (191.4).
  4. The board thrown vertical, with the back arm overhead and the front leg reaching to the deck (191.95).
  5. The trunk going to horizontal (192.5).

**Corrected: there is no fall.** The rider stays on the board and recovers.
- **193.05 and 193.6:** the body is horizontal, head down, with the hands reaching down. The feet are on the board: one on the tail at 193.05, both at 193.6.
- **194.15 and 194.7:** he is crouched over the board, which is under his feet, with his hands at the water or the rail.
- **195.5:** folded forward in the foam.
- **197.5:** upright, with the deck visible under his feet.

So 192.5–197.5 is a recovery from a near-fall, not a fall and a wade. That changes these parts of the read:
- **The headline, the table rows at 192.0–194.15, and the counts** ("falls: 1") are withdrawn.
- **The mapping rows:**
  - "Fall: board leaves from under the feet" (partly) is withdrawn.
  - "After the fall, upright wade in foam" (not at all) becomes: **a recovery from a near-fall.** The trunk pitches to horizontal, head down, both hands reach down, the feet stay planted, a deep forward crouch rides it out, and he rises. That takes about 5 video seconds, 192.5–197.5. The game has **not at all**: its balance falls when the reserve runs out, and it has no hands-down recovery.
- **The exit beat** becomes "where the ride is nearly lost and saved".
- **Part D's first disagreement** (the wipeout's arms against map clip 19) is withdrawn: this is not a wipeout. The arms reaching down belong to the recovery.

**Codex's notes, read after this document was pushed** (`codex/clip-candidates`, `codex-candidates.md`, "3. Mason Ho Slow Motion Water Footage Indonesia"):
- **The sequence.** Codex describes setup, bottom-turn loading, climb, a lip turn with a low reach and trunk rotation, "then compression and partial recovery". That agrees with the correction above.
- **The clock.** Codex reports 29.97 encoded fps and an unknown slow-down, agreeing with the grid and the clock.
- **Measurements.** Codex claims no joint or depth measurement, and this read gives none.

**What clip 37 adds to the movement map** (to be merged):
1. **A recovery with the feet kept planted.**
   - The trunk goes past horizontal while the feet stay on the deck and the hands reach down to the water or the rail.
   - A deep crouch then carries him until he can rise.
   - In the game, a lean that size ends in a fall.
2. **A hand dragged in the water on the wave side** through the turn's load, as in map clip 27.
3. **The arms ahead of the board.** One arm is cocked and then thrown up before the board goes vertical; the back arm is overhead at the peak.
4. **Two legs doing different jobs at the peak:** one carries the weight, the other reaches to push the board out.

**Still open:**
- the slow-down factor;
- every knee angle and leg depth (refused);
- the trunk's angles, which are estimates from a front-quarter view, where a fold reads smaller than it is.
