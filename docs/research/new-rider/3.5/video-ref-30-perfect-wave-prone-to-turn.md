# Video reference 30 (`@wavesonfire-canal`, *"A onda mais perfeita que já vi"*, YouTube Short `ctK2roYj0sE`), read 0–15.0 s only: **a prone ride in the foam, a hands-on-rails pop-up, ~9 s of crouch/trim/pump on the shoulder, and one turn at 13.3–14.0 s — filmed from a RAISED lens with a rider 80–135 px tall**

**Scope, set by the owner on 2026-12-09:** *"only to 15 seconds"*. The file is 29.341 s long; **nothing after 15.0 s was read.**
**Standing purpose (owner, 2026-11-17):** *"study surf movements to improve the riding engine."* This read has **no thesis**; any
overlap with an open question is a by-product and is reported as one.
**Blind:** written before reading any other clip's interpretation (clip 29's file was opened for its *format* only).
**Every number below is from pixels and is an estimate; each carries its tag ([M] measured on a gridded frame, [E] eyeballed,
[I] inferred), its ± and the frame it came from.**

---

## 0. The first page (for the owner, in plain words)

1. **It played.** Tab `tab-1`, stream 720×1280 at 30 fps; the rider is only **80 px tall at 7.1 s and about 130 px by 13–14.6 s** (the lens closes in). Camera: **raised lens, a beach/cliff/drone-type view down onto the wave face, roughly side-on with the rider's front or back toward the lens** — not water level.
2. **What happens:** 0–3.4 s he lies prone in foam; **3.4–4.5 s a pop-up with hands on the rails for about a second**; 4.6–13.3 s he crouches, rises and sinks about **7–9 times**, arms swinging one at a time; **13.3–14.0 s one turn**, then a long arc down the face toward the lens.
3. **What the engine lacks that this shows:** a **hands-on-the-rails pop-up** (not a snap to standing); a **tall → low → tall cycle inside 0.8 s** with no turn at all; and an **arm that leads the turn** by two frames before the board moves.

---

## 1. Provenance and instrument

| item | value |
| --- | --- |
| clip | YouTube Short `ctK2roYj0sE`, uploader `@wavesonfire-canal`, title *A onda mais perfeita que já vi*; duration 29.341 s; **read 0–15.0 s** |
| tab | **`tab-1`**, claimed with `tabs_create`, passed on every call. (`preview_start` first opened a seed tab; it was not used and was gone from `tabs_context` afterwards.) Only one tab was ever listed. |
| consent gate | answered **Reject all** |
| stream | the player first served **608×1080** (`large`); `setPlaybackQualityRange/Quality('hd720')` gave **720×1280, AV1**. Offered ladder: `hd720, large, medium, small, auto` — **720×1280 is this clip's ceiling**; 1080p is not offered. |
| viewport for frames | **800×640**, screenshot scale **1.0** (tiles of 200 px appeared at 200 px). Crops are **fixed-size source windows** (200×200, 130×130, 160×160, 270×270) placed by hand-keyed centres, **not** rider-normalised. |
| frame grid | **measured by hashing a 128×128 window on a 0.01 s seek grid, 8.00–8.59 s: new pictures at 8.04, 8.07, 8.10, 8.14, 8.17, 8.21, 8.24, 8.27, 8.30, 8.34, 8.37, 8.40, 8.44, 8.47, 8.50, 8.57** → **30 fps**, grid k/30 s. One slot (≈8.53) showed no new picture: a held frame or a hash coincidence, not explained. All frame labels below are `f<k>`, t = k/30. |
| stale-frame guards | every tile is stamped `want / got`; **all ~170 tiles read `got = want + 0.004`**. `requestVideoFrameCallback` was **not** trusted (its `mediaTime` lagged one seek in a test; the first 40-seek test also hit the ~45 s `javascript_tool` ceiling and kept seeking after its call returned — **none of its output is used**; measurement began after it finished). Poll-based seek: `seeked` + `readyState ≥ 2` + 140 ms. |
| compression | visibly heavy: blocky edges, over-sharpened halos on the dark suit (see the 3× crops). **A ~25 px limb is a few blocks.** |
| slow motion | **not established** (§6). |

## 2. The timeline, in order (frame → seconds)

Wave: a large green wall with a white lip along the top, travelling right-to-left on screen. One rider, one board, **no cut seen** in 0.5 s whole-width tiles (0–15 s) or in the rider-centred 0.13–0.17 s tiles (3.5–14.9 s). A cut shorter than the sampling gaps (0.27 s in 0.5–3.4 s) is **not excluded** for that stretch; the foam is continuous across it.

| time (frame) | what is on screen |
| --- | --- |
| **0.00–0.77** (f0–f23) | Rider **prone**, small (~40 px body), arms at his sides/back in a stroke, mid-face. |
| **0.77–1.57** (f23–f47) | White foam grows around the board from f23; by f39 (1.30) both forearms are planted and the head is up; at f47 (1.57) **both legs are lifted behind him**. |
| **1.57–3.43** (f47–f103) | **Prone in the foam**, board straight down the face toward the lens with a V-shaped wake opening upward behind it; arms spread/pushing at f71 (2.37), f87 (2.90, one arm up), f95 (3.17, both arms wide). |
| **3.43–3.90** (f103–f117) | **Hands planted, arms straight/bent, head up** (push-up posture), trunk ~60–90° from vertical [E ±15°]; board still pointing straight down the screen. |
| **3.83–4.17** (f115–f125) | **Hunched forward, both hands on the rails** (≥0.33 s), hips high, **feet arrive under him between f121 (4.03) and f125 (4.17)** — hidden by the body until then, so ±0.07 s. |
| **4.17–4.57** (f125–f137) | **The board swings from pointing down-screen to pointing left (travel direction)** while he rises; front hand still at the front knee at f131–f133 (4.37–4.43), **off the board by ~f135–f137 (4.50–4.57)**. Hands-on-board total ≈ **1.0 s** (f103 → f135). |
| **4.57–5.40** (f137–f162) | **First standing frames**, deep crouch, trunk folded ~30–40° [E], front arm dangling toward the front knee, back arm low. |
| **5.40–6.70** (f162–f201) | Arms open: front arm forward-low, **rear arm out at shoulder height** (f165 5.50 onward); the **crouch deepens** to the clip's lowest frame, **f201 (6.70)**. |
| **6.70–7.10** (f201–f213) | **Rises from the deepest frame to the tallest in 0.40 s**; rear arm horizontal at shoulder height at f209–f213. |
| **7.10–7.90** (f213–f237) | **Sinks again** (f221 7.37, f225 7.50 low; f229–f233 7.63–7.77 low, hips back, trunk folded), back up by f237 (7.90). |
| **7.9–13.0** | **Trim/pump on the shoulder** — see §3.4: about **7–9 dips** in 4.7 s, arms alternating. |
| **13.30–13.50** (f399–f405) | Standing, knees flexed; **front arm lifts to shoulder height or above at f403 (13.43)** and the board begins to edge. |
| **13.57–13.70** (f407–f411) | **Deep crouch** at turn entry, trunk leaning, front arm extended ahead of the board, rear hand trailing; **spray from the tail by f413 (13.77)**. |
| **13.83–14.04** (f415–f421) | Arms drop, **legs wide apart**, board now running **down and to the right of screen** with a long wake curving in behind it. |
| **14.04–15.00** (f421–f450) | Long straight run down the face toward the lens, wide stance, knees bent, arms low, one hand to the knee at f443–f448. The rider grows ~1.6× because the lens closes in. |

## 3. Part A — what the body does

### 3.1 Sizes, the ruler, and the lens

- **Rider height, head to feet, source pixels:** [M] **≈ 80 px (±5)** at f213 (7.10, 3× crop; legs near straight, so a true straight-legged value is ~83); [M] **≈ 136 px (±6)** at f399 (13.30); [M] **≈ 127 px (±6)** at f439 (14.64). **The growth is the lens zooming or closing in, not the rider**; heights are comparable only within one frame.
- **Lens: RAISED.** [E] The horizon sits near row 90 of 1280 at t = 0 while the rider is at rows 450–650; the wave face is seen from above and the lip sits behind and above the rider. Elevation angle **not quantified.** Consequence: **apparent stature in head-lengths is barred** (clips 10 and 11 showed it can read identical across a visible posture change); the depth ruler used here is **hip-above-deck ÷ standing hip height**, and its ±15 points include that.
- **Standing hip height denominator:** 0.53 × measured height — the straight-legged value; the rider never stands straight-legged on the board, so a 100 % pose does not appear.

### 3.2 Channel 1 — leg depth (hips), two measured frames

| frame | hip above deck [M ±3 px] | % of straight-legged standing hip [I] | rung |
| --- | --- | --- | --- |
| f213 (7.10), the tallest frame in the first 8 s | **≈ 32 px** vs 0.53 × 80 ≈ 42 px | **≈ 76 % ±15** | low edge of Tall; the ±15 reaches the Crouch gap |
| f201 (6.70), the deepest frame | **≈ 25 px** | **≈ 60 % ±15** | **Compress band** (55–65), overlapping the Crouch gap and the Tall floor |
| f433 (14.43), bare legs visible | hip→deck ≈ 50 px of ≈ 63 px | **≈ 79 % ±15** (upper bound) | **no rung named** — the two bands touch |

**The ±15 is dominated by the hip landmark, not by the pixel error, so these three rows do not separate Tall from Crouch.** The honest summary is: *tall → deep → tall = a swing of about 15 points between two frames 0.4 s apart, at an absolute level the image cannot place to a rung.* **No frame is shown below ~55 %**, and **no depth lower than about 60 % is held**; the 5.9–6.7 s deepening was seen in 0.13 s tiles but **measured at one frame only**, so "held" is **not** claimed.

**Leg-chain admissibility test: run and REFUSED.** At f433 and f421 the legs are bare and the knees visible, but each thigh is ~25 px and the knee is a few blocks; the **thigh/shin ratio could not be read to better than the ±0.4 that would be needed to tell 1.0 from the 0.3–1.5 spread clip 12 found.** No knee angle is reported. (Both legs near equal length hip→ankle at f433, ≈ 46 px each, front leg lying along the board — an upper bound.)

### 3.3 Channel 2 — trunk fold [E, ±15°, from vertical]

| frame | trunk | note |
| --- | --- | --- |
| f103–f125 (3.43–4.17) | **60–90° forward** | hands planted/on rails |
| f201 (6.70) | **10–20° forward** | the *deepest legs have the most upright trunk* |
| f213 (7.10) | **0–10° back** | tallest frame |
| f409 (13.63) | **10–20° back** | turn entry, arm extended |

**Leg depth and trunk fold are on different clocks here**: at the deepest legs the trunk is nearly upright; the big trunk fold is in the pop-up, not in any crouch. (The sign convention "back" is from the screen; I did not resolve which way the rider faces.)

### 3.4 Channel 3 — arms, and the repetition (counts, with their limits)

- **Arm carriage is asymmetric: one arm out, the other low** — rear arm out at 5.50–7.23 (f165–f217), alternating arms 8.2–10.3, **front arm up through 13.43–13.70**. In the 9.90–11.37 sample (12 tiles at 0.13 s), an arm was **out at shoulder height in 4 of 12 tiles**, hanging/near the body in 8. Eyeballed on a 90–100 px figure: ±2 tiles.
- **Dips between 8.3 and 13.0 s: about 7–9 (±2)**, counted as the hips visibly lower than the neighbouring tiles at 0.13 s. **Period ≈ 0.4–0.6 s, not resolved**: a 1-frame sheet of 8.57–8.94 shows one smooth bend → upright → arm-out sequence (**8.57 bent, 8.83–8.87 upright, 8.94 arm out**) and no flutter, so the 4-frame samples are **not** an alias for that stretch, but they may be elsewhere.
- **Tall → low → tall inside 0.8 s with no direction change**: f201 (low) → f213 (tall) → f225 (low), **6.70 → 7.10 → 7.50**.
- **The board's edge changes with the dips** (the deck/underside flips between flat and edged in 8.5–11.0 s) — **I did not count rail changes**; the white underside could be deck or bottom depending on the view and I did not settle which.

### 3.5 Beats, and who leads

**The pop-up (3.43–4.57).** Order, read at 1–2 frame steps: **hands/arms first (planted) → hips lift → feet arrive (hidden, 4.03–4.17) → board swings from straight-down to along the wave → front hand leaves the rail last (~4.5) → trunk uprights last.** About **1.0 s on the hands**, ~0.6 s from the rail grab to standing. **No snap to standing: the pop-up is a crouch walk-up.**

**The turn (13.3–14.04), four beats.**

| beat | frames | what the body does |
| --- | --- | --- |
| entry | f399–f405 (13.30–13.50) | upright, knees flexed; **front arm rises first (f403)** |
| load | f407–f411 (13.57–13.70) | **deepest crouch of the turn**, trunk leans, arm out ahead of the board, **board edges** |
| peak | f411–f413 (13.70–13.77) | **spray off the tail**; the rider is now at a very different heading |
| exit | f415–f421 (13.83–14.04) | arms drop, legs wide, board running down-right with a long wake behind it |

**Order [E, ±1–2 frames]: arm → knees → board/spray.** Duration of the visible change **≈ 0.7 s** (13.3 → 14.0). **Low at entry, extending toward the exit** — the same sign as 8 of the 9 turns on file (engine-target row 13), **n = 1 here**.

### 3.6 Feet, board, and stance — what is *not* known

The rider is **bare-foot and bare-legged**, long-sleeve top, dark shorts (light skin on feet at f373–f399, legs at f421–f448). **Which foot is forward, and whether he is front- or backside, is NOT established**: the silhouette against dark water does not show the chest or back, and from a raised lens the board's nose is not marked.
## 4. Part B — the mapping

| what the rider does | game stance / move | have it? |
| --- | --- | --- |
| lies prone in foam, 3.4 s | the game has a paddle/prone state; whether foam-riding prone is a state: **not checked** | partly |
| **pop-up on both hands for ~1.0 s, board swinging round under him** | the game has a `popUp`/`getUp` request (input), which flips state; **it is not checked whether the body is on the rails for a second** | **not at all (as a held, visible phase)** — *to confirm in code* |
| standing crouch walk-up from folded trunk (60–90°) to upright | Crouch rises to Tall | partly |
| **tall → low → tall inside 0.8 s with no turn** | Tall ↔ Compress swing with no steer | **not at all** (clip's own, one occurrence measured) |
| ~7–9 dips in 4.7 s with alternating arm | pump | partly (pump exists; its arm and its period were not compared) |
| **arm rising 2 frames before the knees and board** | none (arms are on a separate channel) | **not at all** |
| deepest legs with the most upright trunk (f201) | the stance ladder has one number | **not at all** |
| turn at 13.3–14.0: low at entry, arm ahead, spray off the tail, long arc after | bottom turn or cutback, then run | partly |
| wide stance with a hand to the knee in the run-out | none | not at all |

## 5. Checked against what is on file — leading with disagreement

- **Nothing here is below ~60 % hips, and nothing below 55 %:** the file says no rider has held < 65 % for > 1 s. **Consistent, not a test:** the deepest frame is ±15 from 65 and was held ≥ 0.2 s only at one sample.
- **The turn's sign (low at entry)** agrees with engine-target row 13 — **n = 1**.
- **Hands low over the deck (row 15):** this clip's hands-on-rails frames are the *same posture in a different context* (pop-up, not trim). **A "both hands low" frame in 8–13 s was not counted** (the rider's hands are mostly outside the body), so I make no claim on its share.
- **The 3.5-series claim that "arm carriage is its own channel" (row 4)** is **supported** by the f201 frame: lowest legs, arm hanging, trunk upright.
- **The clip is a take-off-adjacent ride:** the registry already marks clips 28 and 29 as take-off clips, so this is not the first pop-up on file. **This clip shows the hands-on-rails pop-up on a wave face, from above, at 30 fps in 720p** — the pose is visible, the feet are not.

## 6. Part C — what the image would not support, and why

| asked | answer |
| --- | --- |
| **Slow-motion factor** | **Refused.** No clock, no known-speed object. The wave, foam and rider look like ordinary speed, but a 1.0 s hands-on pop-up and a 0.4 s tall→low rise are both plausible at 1× and at slow motion. |
| **Knee angle / leg chain** | **Refused** (§3.2): resolution plus compression; thighs ~25 px. |
| **Regular/goofy, front/backside** | **Not established** (§3.6). |
| **Feet during the pop-up** | **Hidden** by the folded body and foam until 4.03–4.17. |
| **A rail count** | **Not made** (§3.4). |
| **A fore-aft hip axis** | **Not measured.** The rider's hips-over-feet position is visible in a few frames (f265–f266, f399) but **no fore-aft number** is given; the board's nose and tail are not marked from this lens. |
| **Head-lengths, stature ruler** | **Barred** — raised lens. |
| **Heading change through the turn** | **Not measured in degrees.** The board's axis goes from running along the wave (pointing left) to running down-right in ~0.7 s; whether the nose or the tail points right is **not resolved** from this lens. |
| **Anything after 15.0 s** | Not read, by instruction. |

## 7. What this clip gives the engine (by-products, not conclusions)

1. **A hands-on-rails pop-up**, 3.43–4.57 (≈1.0 s hands-on), the first frames of standing arriving **~0.6 s after the rail grab**.
2. **A tall→low→tall swing in 0.8 s with no steer** (6.70 → 7.10 → 7.50).
3. **Arm leads, knees and board follow, spray last** at the turn, ±1–2 frames.
4. **Deepest legs, upright trunk** at f201 — leg depth and trunk fold on different clocks.

## 8. One line for the registry

Clip 30 `ctK2roYj0sE` — `@wavesonfire-canal`, *A onda mais perfeita que já vi*; read 0–15.0 s of 29.34 s; 720×1280, 30 fps, rider 80–135 px, raised lens; prone 0–3.4 s, hands-on-rails pop-up 3.4–4.6 s, ~9 s of crouch/trim/pump, one turn 13.3–14.0 s; legs, knees, stance foot and slow motion all refused.

---

## The coordinator's review

*Claude (coordinator), about 19:02 UTC, 2026-12-09, on `50b4623c`. The reader's text above is kept as written. Tags:
[M] measured, [E] eyeballed, [I] inferred.*

*My own frames came from the same stream (720 × 1280, `hd720`). Every seek was verified: `currentTime` equalled the
requested time and every tile's hash was distinct. The windows are fixed in the source, not rider-normalised.*

### The pop-up: confirmed

[E: 12 tiles from 3.30 to 4.77 s, every 0.13 s, in a fixed 200 × 200 source window at (560, 480).]

| Time | What the body does |
| --- | --- |
| 3.30–3.43 s | Prone. |
| 3.57–3.70 s | Arms straight, chest up. |
| 3.83–4.23 s | Folded over the board, both hands down while the feet come under him. |
| 4.37 s | Rising, the front hand by the front knee. |
| 4.50–4.77 s | Standing low; the board now lies across the frame, along the wave. |

- The hands are on the board from about 3.5 s to 4.3–4.4 s, so for about 0.8–1.0 s.
- He is standing about 1.0 s after the push began. The reader's 1.0 s holds within one sample step.

### Correction 1: "one turn" in 0–15 s is not supported

There are at least two turns before 13.3 s.

[M: a dark-suit finder, the median x and y of the source pixels with r < 40, g < 45 and b < 50 in rows 360–760.
Every seek was verified. Whole-width bands at the same times show the same picture.]

| t (s) | 4.8 | 5.6 | 6.4 | 6.7 | 7.0 | 7.6 | 8.4 | 9.0 | 9.5 | 10.0 | 10.5 | 11.0 | 11.5 | 12.0 | 13.0 | 14.0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x (px) | 515 | 424 | 357 | 361 | 398 | 522 | 581 | 607 | 597 | 558 | 534 | 525 | 489 | 470 | 372 | 219 |

- **Correction to this review**, about 19:08 UTC: the first version gave x values eyeballed from scaled bands, and
  they were off by up to 110 px (11.0 s read 430, measured 525). The path's shape, and both reversals, hold.
- **The camera:** the lens closes in through 13–14 s, so the later x values mix the rider's motion with the zoom.
- **The path:** he goes left until about 6.4–6.7 s, right until about 9.0 s, and left again from about 9.5 s.
- **The first reversal, about 6.4–7.0 s, is a turn:**
  - At 7.0 and 7.6 s a curved white track lies behind him, opening upward. At 7.0 s it runs from about x 250 to
    x 370.
  - The track sits within a single frame, so it is a carve, not a pan.
  - It turns him back toward the foam, a cutback [I].
- **The second reversal, about 9–10 s,** rests on the path alone [I]. A camera pan is not excluded for it.

### Correction 2: "tall → low → tall in 0.8 s with no turn" is not supported

- The low at 6.70 s is the entry of the 6.4–7.0 s turn, and the rise to 7.10 s is its exit. [E: a fixed 200 × 200
  window at (345, 490) from 6.43 to 7.23 s; he is tall again by 6.97–7.10 s, with the rear arm out.]
- That is the series' usual pattern, low at the entry and taller at the exit (engine-target row 13). This clip shows
  it in two turns, not one.
- The sink at 7.37–7.77 s was outside my window and is not checked.
- So the §3.4 "dips" in 8.3–13.0 s may include turns [I]. The reader's own note fits that: the board's edge flips
  between flat and edged in 8.5–11.0 s. No count of pumps against turns is made here.

### Not established: "the arm leads the turn by two frames"

The lead is within the reader's own ±1–2 frames. It is at most a by-product, not a finding.

### The game's pop-up, for the mapping row

[M: `src/physics/AttachedRider.ts` on `claude/hip-lead`.]

| Phase | Constant | Time | What the body does |
| --- | --- | --- | --- |
| Push | `PUSH_TIME` | 0.72 s | The arms push up, hands on the deck. |
| Landing | `LANDING_TIME` | 0.48 s | The body moves onto its feet. |
| In all | | 1.2 s | |

- So the game already holds a hands-on phase, in the same order as this clip's and of comparable length.
- The mapping row's "not at all (as a held, visible phase)" should read: "have it; 1.2 s in the game against about
  1.0 s of clip time here".
- The slow-motion factor is still refused, so the real-time comparison stays open.

### What stands, and what may be quoted

- **Stands:**
  - the raised lens, the 720p ceiling and the 30 fps grid;
  - the timeline to 6.4 s;
  - the refusals: knee angle, stance foot, slow motion and rail count.
- **Quotable from this clip:**
  - the staged pop-up: the push, a folded hands-on phase while the feet come under, then the rise, about 1 s of clip
    time;
  - the board turning from straight down the face to along the wave during the pop-up, at 4.2–4.6 s.
- **Not quotable:** the turn count, the no-steer swing and the arm lead.

### 10–12 s, the owner's question

[E: 24 tiles from 10.0 to 12.2 s, every 0.1 s, in fixed 200 × 200 windows at (540, 540) and (492, 533). M: the
finder's path, every 2 frames.]

- **Where he is:** riding left along the wave, out of the turn he made at about 9.0–9.5 s. At 10.0–10.1 s the board
  is still edged and spray is in the air.
  - From 10.0 to 12.0 s, x goes from 558 to 470, steadily. The head stays within about ±10 px of one height, so he
    keeps one line along the face, with no big climb or drop [M].
- **What the body does:** he pumps in a medium crouch.
  - The board rocks from one rail to the other about every half second, edged at about 10.0, 10.4–10.5, 10.9–11.0,
    11.5 and 11.9 s and flatter between [E].
  - The legs bend and straighten with it [E].
  - The arms take turns: the front arm, the one toward the travel, reaches out at about 10.2–10.4, 11.3–11.4 and
    12.1–12.2 s; the back arm goes out behind at about 10.6–10.9 and 11.6–11.8 s [E].
- **Count:** about 3–4 pump cycles in the 2 s, a period of about 0.5–0.6 s [E]. That agrees with the reader's §3.4
  (0.4–0.6 s).
- **Not read:** knee angles, and whether a given rise is the legs extending or the board climbing the face. The head's
  height does not separate the two.

