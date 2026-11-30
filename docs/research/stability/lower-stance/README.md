# 3.8a: why does a lower stance fall more in a turn?

*Builder: Claude Opus 5.5, xhigh effort, 2026-11-30. Branch `claude/lower-stance`, from `claude/three-flow` `d77a7256`
(today's game, the probe hook and 3.6z's judge instrumentation). Brief: `BRIEF.md` (`c641b905`). Registration:
`REGISTRATION.md` (`2d24a3ec`, before any run; addendum 1 `bc1c8142` before the fix's rides; addendum 2 `a01bf38c`
before its variant's).*

**The answer, in four lines.**
- **What ends the deep falls:** the capture point, into the turn, inside the steer (Compress 12, Crouch 12 of 36 turns,
  against tall's 1), thrown by the board's yaw swing, which is 1.7× tall's on the same waves. The knees, the grip and
  the depth's stroke are not it.
- **Why lower is worse in the game:** the balance's 0.1 s loop rings at 2.5–3 Hz; a lower body is faster, so the delay
  costs it more, and its twist turns a lighter board; the hips' twist joint has little zero-delay damping (3 N·m·s/rad,
  the spine's, at every depth), so the fins and the hull alone must drain the swing, and they do not in time.
- **What a real crouch has:** bent, planted legs that resist and damp the hips' twist at once, more the lower he is.
  Raising only the twist's passive damping (a probe) takes Compress 19 → 7 and Crouch 20 → 10 with the turn kept.
- **The physics fix, tested:** `?legTwist=braced` (off by default): the legs' own resistance to the twist from the
  game's ankle, through the hips' lever over the leg's length. Tall 13, Compress 9, Crouch 6 balance falls: lower is the
  stable one. It meets rule 9's lines 1 and 3 in both deep stances and misses line 2 (the deep turn 0.8° and 5.4° slower
  by tS 2.5). In the full stability report it has 16 regressions (the test wave's placed start, Snap, his way on Medium)
  and Medium gains 2 balance falls, because it also stiffens the twist that Snap and the placed start use and the
  balance does not know it. So it is not ready; the twist's damping is the lever, its size is his ruling, and no source
  gives it.

## 1. The diagnosis (Q2): the same waves in three stances

*Input: 3.6z's switch-on Big rows (`<scratch>/36z/big-three/`, physics identical to 3.6j's off rows), 3.6j's labels
(`review36j/m/off/big/rides.jsonl`, the report's cause rule, reproduced 252 of 252 by this round's labeller). Canyon Big
Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with `&cueLater=on&plantFloor=6&flows=three`, the full stick ±1 from
tS 1.0 to 2.0 s. Frames 1/60 s; tS s after the stand. Signs: + toward the steer's side (the board's +x for steer +1).
Capture quantities are in the deck's frame across the felt vertical, as `HumanBalance.capture` computes them. Readers:
`tools/diag1.py`–`diag4.py`, outputs `out/diag*.out`.*

### 1.1 Which test ends each fall

| | tall | Compress | Crouch (the tuck, 0.45 m) |
| --- | --- | --- | --- |
| balance falls of 36 turns | 15 | 19 | 20 |
| test that ended it (`ft`) | capture 14, posture 1 | capture 18, posture 1 | capture 16, posture 4 |
| least margin at the last frame | capture 15 | capture 18, grip 1 | capture 18, posture 2 |
| into the turn (capture point on the steer's side) | 13 | 16 | 17 |
| fell inside the steer (tS ≤ 2.0) / after | 1 / 14 | 12 / 7 | 12 / 8 |
| fall time, median | 2.95 s | 1.88 s | 1.90 s |

The knees' margin is the least at no fall and the grip's at one; neither test can end a ride. The capture point ends
nearly all of them, into the turn, and the posture backstop the rest.

### 1.2 The bar over the second before the fall (median; under 0.3 of n)

| | −1.0 s | −0.5 s | −0.25 s | −0.1 s | last frame |
| --- | --- | --- | --- | --- | --- |
| tall | 0.48 (4 of 15) | 0.30 (7) | 0.28 (8) | 0.00 (13) | 0.00 (15) |
| Compress | 0.52 (0 of 19) | 0.50 (3) | 0.46 (4) | 0.29 (10) | 0.00 (19) |
| Crouch | 0.45 (5 of 20) | 0.47 (0) | 0.41 (4) | 0.30 (9) | 0.00 (20) |

The deep falls come from a full bar in about a quarter of a second; tall's are announced (red for 0.25–0.5 s).

### 1.3 The state 0.25 s before the fall, and the same wave standing tall at the same moment

Medians. e: the centre of mass's lean off the felt vertical (cPA/cH), deg; ė its rate, deg/s; ξ the capture point, m;
cH the centre of mass over the feet, m; yd/hd achieved/held depth, m; knees: strength left; load: body weights.

| | e | ė | ξ | cH | yd / hd | knees | load | bank / roll / rail | twist torque | ankle torque |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tall falls (15) | 3.9 | 8 | 0.125 | 0.67 | 0.18 / 0 | 0.48 | 1.28 | 39.5 / 33.3 / 40.5 | −7 | 47 |
| Compress falls (19) | 6.6 | 26 | 0.079 | 0.54 | 0.31 / 0.30 | 0.55 | 1.02 | 17.1 / 13.6 / 13.3 | 8 | 45 |
| … tall on the same wave, same tS (15) | 4.8 | 35 | 0.211 | 0.75 | 0.12 / 0 | 0.66 | 1.00 | 14.9 / 9.2 / 10.5 | 3 | 54 |
| Crouch falls (20) | 9.1 | 61 | 0.124 | 0.39 | 0.45 / 0.45 | 0.48 | 1.03 | 20.3 / 13.4 / 13.9 | 2 | 43 |
| … tall on the same wave, same tS (17) | 5.0 | 43 | 0.218 | 0.70 | 0.15 / 0 | 0.56 | 1.06 | 19.2 / 15.4 / 14.9 | 2 | 71 |

At the last frame the capture point is 0.52–0.58 m out in every stance, and ė 140 (tall) against 218–226 deg/s (deep).

**What differs, at the moment it matters:**
- **Not the margins' size.** A quarter of a second before a deep fall the capture point is *closer* to the feet in
  metres (0.08–0.12 m) than tall's on the same wave at the same moment (0.21 m). In angle the deep body leans further off
  the felt vertical (6.6–9.1° against 4.8–5.0°), but a shorter body tolerates more angle (the feet's 0.13 m is 8.9° at
  0.84 m, 13.7° at 0.55 m, 18.6° at 0.40 m).
- **Not the knees.** Their strength left is 0.48–0.55 a quarter-second before the deep falls and 0.74–0.81 at the last
  frame (the feet unloading); it is the least term on no fall.
- **Not the rail.** The deep falls come early in the steer with 13–14° of rail; tall's come after the release at 40°.
- **The board's yaw swing.** Over the steer the board's yaw rate swings 1.72× tall's in Compress (larger on 23 of 24
  waves) and 1.75× in Crouch (20 of 24), median 27.4 and 22.4 against 11.7 deg/s (high-passed, std); its range is 178 and
  169 against 133 deg/s, with the twist torque's range about the same (83, 69 against 72 N·m). So the same twist torque
  yaws the deep board more: regressed over the standing frames of tS 0.5–2.0 of the turns and straight rides (wave falls
  out, to 0.1 s before a fall),
  the board's yaw acceleration per N·m of twist torque is 0.32 standing tall, 0.39 in Compress and 0.42 rad/s² in Crouch
  (r 0.77, 0.76, 0.66; 2,170–3,024 frames): 21 and 30 % more, an effective yaw inertia of 3.1, 2.6 and 2.4 kg·m². The fall is the speed term (3.6c: 0.36–0.40 of the capture point's 0.46–0.50 m move): the
  board yaws from +110–130 to −180–220 deg/s inside 0.2 s, the feet go sideways, and the body is thrown into the turn at
  220 deg/s of lean rate (traces: `s3 w7`, `s2 w10`).
- **Standing tall drops.** In every tall turn but two the balance's knee drop fires (its strategy at 0.99) and lowers
  the body 0.27 m during the steer (median: cH 0.84 → 0.58 m by tS 2.0); Compress drops 0.03 m and Crouch 0.00 m, because
  the stance room leaves them 0.05 and 0 m of knee travel. So "standing tall" is a tall entry and a deep turn.

## 2. The counterfactuals (Q3): one physical factor at a time

*Probe-only knobs (`src/physics/wobbleKnobs.ts`; identity by default, every use guarded, read by no address), never
served. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, his address `&cueLater=on&plantFloor=6&flows=three`,
the full stick ±1 from tS 1.0 for 1.0 s; scripts tall / Compress / Crouch left and right (36 turns each), the three
straight rides (18 each) and the prone twin. Labels by the report's own cause rule. "Today" is this branch's knobs-off
control (`runs/ctl`, seeds 1–3: 144 of 144 shared rides equal to 3.6z's rows in every f, o and w field, 79,111 rows; it
adds tall's straight rides). The paired heading H is the board's heading (the `o` row's `hdg`, world frame) toward the
steer from tS 1.0 to 2.5, on rides up at tS 2.5 both ways; the swing is the board's world yaw rate less its 0.25 s
moving average, std over tS 1.0–2.0, paired by ride. "Inside" = balance falls by tS 2.0. Each line and prediction was registered first (`REGISTRATION.md`).*

| run | tall: balance (inside/after), lasts | Compress: balance (inside/after), lasts, lasting rides lost | Crouch: the same | paired H median: tall / Compress / Crouch (pairs) | straight balance falls | the order |
| --- | --- | --- | --- | --- | --- | --- |
| **today** | 15 (1/14), 7 | 19 (12/7), 5, — | 20 (12/8), 4, — | — | 1 / 1 / 1 | lower falls more |
| CF1 depth 0.25 m | 15 (1/14), 7 | 17 (11/6), 6, 1 | 21 (10/11), 2, 3 | +0.00 / +1.37 / +7.93 (20/14/9) | 1 / 1 / 1 | lower falls more |
| CF2 knees at tall's strength | 15 (1/14), 7 | 19 (12/7), 5, 0 | 20 (12/8), 4, 0 | +0.00 / +0.00 / +0.00 (20/16/11) | 1 / 1 / 1 | lower falls more |
| CF3 delay 67 ms (3.6h) | 13 (0/13), 9 | 6 (0/6), 18, 0 | 13 (1/12), 11, 0 | -1.23 / +1.96 / +0.10 (18/16/11) | 1 / 1 / 1 | reverses |
| CF4 legs' spring 20 → 10 kN/m | 16 (1/15), 6 | 18 (13/5), 6, 1 | 21 (10/11), 2, 2 | -0.35 / +0.83 / +14.77 (17/14/6) | 1 / 1 / 1 | lower falls more |
| CF5 yaw split at tall's | 15 (1/14), 7 | 14 (10/4), 10, 0 | 15 (3/12), 8, 1 | -0.15 / +0.38 / +0.25 (20/16/11) | 1 / 1 / 1 | reverses |
| CF6 knee drop to the tuck | 14 (1/13), 8 | 20 (10/10), 4, 1 | 20 (12/8), 4, 0 | -0.94 / -0.03 / +0.00 (19/14/11) | 1 / 1 / 1 | lower falls more |
| CF7 no knee drop | 13 (3/10), 9 | 15 (12/3), 9, 0 | 21 (11/10), 3, 1 | -2.90 / +0.01 / +0.59 (17/16/10) | 1 / 1 / 1 | lower falls more |
| CF8 twist damping 3 → 12 | 14 (0/14), 8 | 7 (0/7), 17, 0 | 10 (1/9), 14, 0 | -2.05 / +1.72 / -0.15 (19/16/11) | 1 / 1 / 1 | reverses |
| CF9 ankle damping 80 → 160 | 12 (0/12), 10 | 8 (4/4), 16, 0 | 13 (5/8), 11, 0 | -10.15 / +0.93 / -0.60 (20/16/10) | 1 / 1 / 1 | lower falls more |

The CF3 row is 3.6h's rows (`36h/scr/R`, its off rows equal to today's on 144 of 144 rides' physics fields), labelled
by its own address; its lasting tall ride lost is s3 w7 right. "Lasting rides lost" counts any fall: s3 w3 Crouch left
falls to whitewater in CF1, CF4 and CF5 (and in `chain`, §5); the rest are balance falls.

**Each against its registered line** (does this factor make lower more stable than tall?):

| run | verdict | why |
| --- | --- | --- |
| CF1 depth | does not carry | Compress −2, Crouch +1; a held 0.25 m crouch falls inside the steer as Compress does |
| CF2 knees | does not carry | the same 15 / 19 / 20 |
| CF3 delay | **reverses** | 13 / 6 / 13; no deep fall inside the steer but one |
| CF4 legs | does not carry | 16 / 18 / 21 |
| CF5 split | **reverses** | 15 / 14 / 15; the tuck's falls inside the steer 12 → 3 |
| CF6 stroke | does not carry | 14 / 20 / 20 |
| CF7 no drop | partly | Compress 19 → 15 (its falls after the steer); tall still holds the steer without its drop |
| CF8 twist damping | **reverses** | 14 / 7 / 10; deep falls inside the steer 0 and 1 |
| CF9 ankle damping | carries the deep excess | inside the steer 4 and 5 (≤ 6), but Crouch 13 > tall 12, and tall's turn −10° |

**What each one shows:**
- **CF3, the delay (67 ms; 3.6h's rows, physics otherwise today's).** Every deep fall inside the steer goes: Compress 12 → 0,
  Crouch 12 → 1; tall 1 → 0. Balance falls 13 / 6 / 13 (tall / Compress / Crouch), so Compress falls less than tall and
  Crouch ties it: the order reverses. The turn is not slower (paired H +1.96° in Compress, 16 pairs; +0.10° in Crouch,
  11). The swing goes to 0.60 (Compress) and 0.80 (Crouch) of today's on the same waves. It passes rule 9's three lines
  in Compress and misses line 1 in Crouch (13). **But the sources do not support a 67 ms loop:** leg postural responses
  start 73–110 ms after a surface perturbation (Horak & Nashner 1986), and in standing the short-latency reflexes carry
  little (Loram & Lakie 2002; Mirbagheri et al. 2001). It measures what the delay costs the faster pendulum; it is not a
  realistic body.
- **CF5, the yaw split read at tall's (`splitDepth=0`).** Crouch 20 → 15 balance falls and, inside the steer, 12 → 3; its
  yaw swing goes to 0.69 of today's paired (median 13.8 against tall's 10.7 deg/s, today 22.4). Compress 19 → 14, inside
  the steer 12 → 10, swing 0.87. Tall unchanged (15). The order reverses (15 / 14 / 15). The turn is not slower (+0.38°,
  +0.25°). So **in the tuck the swing's excess over tall is the yaw split**: with tall's split the tuck swings as tall does.
  In Compress it is a small part.
- **CF7, no knee drop in any stance (`travelTo=0`).** Tall keeps its falls inside the steer low (1 → 3) and its balance
  falls 15 → 13; its swing is today's (0.95). So **tall's 0.27 m drop is not what keeps tall up in the steer** (my
  prediction, that tall would then fall inside the steer like the deep stances, is refuted). Compress 19 → 15 (its falls
  after the steer 7 → 3), Crouch 20 → 21.
- **CF8, the twist's passive damping 3 → 12 N·m·s/rad in the body only (`twistDamp=4`).** Compress 19 → 7 balance falls,
  inside the steer 12 → 0, lasting rides 5 → 17, paired H +1.72° (16 pairs, 10 up / 6 down), no lasting ride lost: all
  three of rule 9's lines. Crouch 20 → 10, inside 12 → 1, lasting 4 → 14, paired H −0.15° (11 pairs, 5 / 6), none lost:
  misses lines 1 and 2 narrowly. Tall 15 → 14, one lasting ride lost (s3 w6 left), H −2.05°. The yaw swing over the steer
  goes to 0.35 (Compress), 0.45 (Crouch) and 0.39 (tall) of today's on the same waves. **The largest single physical
  lever found, and it acts in both deep stances.**
- **CF6, every stance's knee drop may reach the tuck (`travelTo=0.45`).** Compress 19 → 20 (inside 12 → 10), Crouch 20
  (the same rides: it has no stroke to gain), tall 15 → 14. Compress's extra 0.10 m of stroke does nothing: **the vertical
  stroke is not the cause**. My prediction (Compress's falls inside the steer to ≤ 8) is refuted.
- **CF1, a moderate depth (`depthCap=0.25`, hips 60 % of the straight leg).** Compress 19 → 17 (inside 12 → 11), Crouch
  (now 0.25 m, not 0.45) 20 → 21 (inside 12 → 10, and 3 lasting rides lost); tall unchanged (frame for frame). **A
  moderate crouch falls inside the steer about as much as Compress does**: the jump is between standing tall and any
  held crouch, not between Compress and the tuck. The turn is faster (+1.4° and +7.9°), from the higher stance.
- **CF9, the ankle's passive damping 80 → 160 N·m·s/rad in the body only (`ankleDamp=2`).** Compress 19 → 8 (inside 12 → 4),
  passes its three lines (+0.93°, none lost); Crouch 20 → 13 (inside 12 → 5), misses lines 1 and 2 (−0.6°); tall
  15 → 12 but its turn slows (paired −10.2°, 18 of 20 down). **Zero-delay damping in the roll channel carries Compress
  too, less the tuck, and costs the tall turn**; the twist's damping (CF8) does more for less.
- **CF2, the knees as strong at every depth as standing tall (`kneeAt=0.705`, 3.0 body weights).** 15 / 19 / 20 balance
  falls, the same rides (the paired heading moves on 8, 2 and 2 rides, by nothing at the median). The knees' strength cap
  hardly binds in these turns: **not the cause** (prediction held).
- **CF4, softer legs (`knee=0.5`: the axial spring 20 → 10 kN/m, the damping at the same ratio).** 16 / 18 / 21, the
  swing unchanged (1.02, 1.11): **not the cause** (prediction held). The legs' vertical suspension does not reach the
  deep swing, as 3.6c found for its frequency.

## 3. The sources (Q4)

*One research agent (opus, default effort), 2026-11-30; its full report with every reference is in
`sources.md` beside this file. Each item names what the source states; **(inference)** marks arithmetic or reasoning
of ours. The surfer stands side-on, so the board's rail-to-rail lean is the body's front–back (sagittal) balance: the
ankle- and hip-strategy work, Peterka and the ankle-stiffness studies map onto the game's lean axis directly.*

| mechanism | what the sources say | what the game has |
| --- | --- | --- |
| **Base of support against the centre of mass's height** | Stability needs the extrapolated centre of mass, x + v·√(l/g), inside the base (Hof, Gazendam & Sinke 2005, J Biomech 38:1–8; the capture point, Pratt et al. 2006). Ship-motion tipping thresholds scale with half the stance over the CoG's height (Graham 1990, via Morris & Langlois 2014). | The same test (`HumanBalance.capture`): the feet's 0.13 m is 8.8° of lean at 0.84 m, 13.3° at 0.55 m, 18.0° at 0.40 m; the largest steady sideways acceleration g·l/h is 1.52, 2.32 and 3.19 m/s². The game has this advantage. |
| **The faster pendulum against a fixed delay** | Delayed feedback on an inverted pendulum has a critical delay tied to its period (Stépán 2009, Phil Trans R Soc A 367:1195; Insperger, Milton & Stépán 2013). **(inference)** τc ≈ √2·√(l/g): 0.41, 0.33 and 0.29 s; the game's 0.1 s uses 24, 30 and 35 % of it. Leg postural responses start 73–110 ms after a surface perturbation (Horak & Nashner 1986). | One 0.1 s delay for the whole active loop (`BALANCE_DELAY`), as in humans. 3.6h's 67 ms rider is the size of what it costs (§2). |
| **Zero-delay stiffness against the load** | Intrinsic ankle stiffness in quiet standing is 0.44–0.93 of m g h (Loram & Lakie 2002; Vlutters et al. 2015), insufficient alone; it rises in proportion to the joint's mean torque, more than tenfold from rest to maximum (Weiss, Hunter & Kearney 1988; Hunter & Kearney 1982), and with dorsiflexion (Mirbagheri et al. 2000); knee stiffness and viscosity rise steeply with contraction (Zhang et al. 1998). Short-latency stretch reflexes: soleus about 41 ms (Toft et al. 1991), quadriceps about 25 ms (Mrachacz-Kersting et al. 2006). | The ankle across is 800 N·m/rad and 80 N·m·s/rad at every depth: 1.3, 2.0 and 2.8 × m g h, already above a braced human's (and ruled out as a lever by 3.4i). The twist's 20 N·m/rad and 3 N·m·s/rad are fixed too. Nothing rises with the crouch's load. |
| **The knees as a vertical actuator** | With the ground force along the line from the feet to the centre of mass, the outward horizontal force is the vertical force × x/z, so letting the body drop cuts it (Koolen, Posa & Tedrake 2016, the variable-height pendulum: up to 39 % more recoverable velocity ideally, about 6 % with a realistic height path). Casting the knees rigid worsens recovery (Oude Nijhuis et al. 2008). Elite giant-slalom skiers flex the outside leg under the turn's load for about 1.0 s, then extend (Berg, Eiken & Tesch 1995). | Standing tall, the balance's knee drop (`HumanBalance.strategies`) has 0.30 m of travel and uses 0.27 m in every turn. Compress has 0.05 m and the tuck 0 (`stanceRoom`'s table). |
| **Suspension** | Bent knees lower the body's vertical stiffness and shock transmission (McMahon, Valiant & Frederick 1987) and move the standing body's main vertical resonance from about 5–5.5 Hz to about 2.75–3 Hz (Matsumoto & Griffin 1998, secondary; Subashi, Matsumoto & Griffin 2006, 2008): isolation above about 4 Hz, amplification near 3 Hz. **Isolation of horizontal or roll motion by bent knees: not found.** | One axial leg spring, 20 kN/m (legs bent), at every depth: about 2.6 Hz with 73 kg. |
| **Against a deep stance** | Under fast side-to-side platform perturbations, 65° of knee flexion gave a *smaller* margin of stability than 0° or 15° (Jiang et al. 2024, Hum Mov Sci 94:103184), and more sway standing still (Jiang et al. 2023). Real surfers peak near 65° of knee flexion in turns (Weiß et al. 2024, river wave, one rider, 9 turns; 47 % front–rear differences in the 7-surfer journal version, 2025). | The game holds Compress and the tuck at the bottom of its range for as long as the button is held. |
| **Gains scaled to the body** | Human postural stiffness is about 1.33 × m g h and its gains scale with body mass and inertia (Peterka 2002, J Neurophysiol 88:1097). | The balance's design is scheduled by depth (`scheduledDesign`): controller territory, not this round's. |
| **The felt vertical in a turn** | In a carved turn balance needs the effective gravity (gravity plus the turn's pull) along the line from the centre of mass to the edge (Komissarov 2018, 2022; Jentschura & Fahrbach 2004). **(inference)** For a point mass the steady lean, atan(a/g), does not depend on height; a lower body reaches it with less travel and sooner, and tips out of it sooner. | `HumanBalance.capture` reads the capture point across the pair's felt vertical in the deck's frame. |

**What the sources support most strongly** (the agent's ranking, checked against the abstracts it read): (1) the lower
toppling demand (the game has it); (2) zero-delay impedance relative to the load (the game has it in the ankle, fixed);
(3) vertical knee travel kept in reserve (the game's deep stances have none); (4) suspension in the vertical (bent legs,
already in the game's 20 kN/m); (5) gains scaled to the body (controller). **And the evidence against a deep held
stance:** a 65° knee bend recovers worse than a slight one, and real surfers do not hold the tuck.

## 4. The cause and the fix (Q5)

### 4.1 The causes, ranked by the evidence

1. **The hips' twist joint has little zero-delay damping, so the balance loop's own oscillation reaches the board
   unchecked; the deep stances make that oscillation bigger.** The deep falls are the balance loop's 2.5–3 Hz yaw–roll
   swing (3.6c), grown inside the steer and thrown into the turn through the feet (§1). The twist joint between the upper
   body and the board, through which the swing's energy reaches the board's yaw (3.6c), has a passive 20 N·m/rad and
   3 N·m·s/rad at every depth, the trunk's axial values (Kosmopoulos 2012, which this round's sources could not verify),
   for a joint the game itself describes as the legs' twist (the hips and the bent knees). Raising only its passive
   damping to 12 (CF8) removes the deep falls inside the steer (12 → 0 in Compress, 12 → 1 in Crouch), halves Compress's
   and Crouch's balance falls (19 → 7, 20 → 10), cuts the swing to 0.35–0.45 of itself in every stance, and keeps the
   turn (Compress +1.7°, Crouch −0.2°, tall −2.1°). No other body factor tried does as much in both deep stances; only
   the 67 ms delay (CF3) compares.
2. **A lower body is faster, and the delay is fixed.** ω0 = √(g/h) is 3.4, 4.2 and 5.0 /s standing tall, in Compress and in
   the tuck, so the 0.1 s delay costs the low body more phase (ruling 29o; Stépán 2009: the critical delay is about
   √2·√(l/g), 0.41 / 0.33 / 0.29 s). With a 67 ms rider (CF3) the deep falls inside the steer go (12 → 0 and 12 → 1) and
   Compress falls less than tall. But a 67 ms whole-body loop is shorter than the sourced 73–110 ms, so the delay
   measures the cost; it is not a fix.
3. **In the deep stances more of the body turns on the twist and less with the board** (`STANCE_TABLE`, de Leva posed in
   the game's stances: the tuck 2.44 kg·m² on the twist and 0.86 with the board, against tall's 1.44 and 1.37), so each
   twist torque yaws the deep board 21–30 % more (§1). Read at tall's split (CF5) the tuck's swing becomes tall's and its
   falls inside the steer go 12 → 3; Compress's only 12 → 10. The split is measured, and its direction is physical (a
   folded trunk and the thighs carried by the hips); what the game lacks is the planted legs' resistance to that twist.
4. **Not the cause:** the knees' strength (CF2), the knee drop's stroke (CF6) or its absence (CF7), the legs' axial
   compliance (CF4), and a moderate held depth (CF1: a held 0.25 m crouch falls inside the steer as Compress does).
   Neither the grip's nor the knees' margin ends a fall (§1.1). The hull's roll stiffness and 3.4i's list were not
   re-proposed.

**In one line:** the game's lower stances fall more in a turn because the balance loop's delayed wobble, which a lower,
faster body feeds more strongly and whose twist turns a lighter board, reaches the board through a hip joint that has
little immediate damping; a real surfer's bent, planted legs hold and damp that twist at once.

### 4.2 The proposed physics fix, and what needs his ruling

**The twist joint gets the legs' own passive impedance** (`?legTwist`, off by default, pinned off online):
- the hips' twist on planted feet carries each hip 0.085 m × ψ across the board, so each leg tilts across over its
  hip-to-ankle length D and the ankles' spring and damper resist it: + 800·(0.085/D)² N·m/rad and a damping from it
  (`chain`: the across ankle's 0.1 s; `braced`: the braced stance's 0.3 s, the pitch ankle's own ratio);
- it grows as the legs bend (1/D²), which is the physical sense in which a lower stance is steadier in the twist;
- passive, in the same implicit solve, every torque with its reaction; no motor, reference, gain, sense or bound.
- the leading version is `braced`: in the rides it reverses the order (tall 13, Compress 9, Crouch 6) and empties the
  deep falls inside the steer, at a small cost in the deep turn (§5).

**What it changes when on:** the twist's stiffness rises by 11.6 / 35 / 89 N·m/rad and its damping by 3.5 / 10.6 /
26.7 N·m·s/rad (`braced`) standing tall, in Compress and in the tuck, on top of 20 and 3; nothing else in the body, the
board, the water or the balance.

**His rulings:**
1. **Whether the body's twist may carry the legs' impedance at all**, and so leave the trunk's 20 / 3 (a default change
   when accepted). It changes the turn: `braced` is 0.8° (Compress) and 5.4° (Crouch) slower by tS 2.5, and `chain`
   slows standing tall's by 9° (§5). Its added stiffness also costs the moves that use the twist: the full report has
   16 regressions (the test wave's placed start, Snap, his way on Medium; §5.1).
2. **The size of the twist's damping.** CF8 shows what carries the deep stances is damping (12 N·m·s/rad with no added
   stiffness), and the chain's ankle-only share is smaller (6.5 in all in Compress at 0.1 s; 13.6 at the braced 0.3 s).
   No source this round found for the axial (yaw) damping of a crouched body on planted feet; the hips' own rotation and
   the knees would add to the ankles' share, and `braced`'s 0.3 s is the game's own ratio (§7, finding 9). A measured
   value is needed before any default.
3. **Not the delay.** A 67 ms rider does what the damping does, but it is shorter than the sourced human response.

## 5. The fix's test (Q5): `?legTwist`, against rule 9's first three lines

*Canyon Big seeds 1–3, his address `&cueLater=on&plantFloor=6&flows=three` plus the switch, the bench's full stick from
tS 1.0 for 1.0 s, the stance probe (`stance-probe.ts`); 36 turns per stance, paired with today's rows (`runs/ctl`);
labels by the report's own cause rule; heading and swing as in §2 (world frame). Each variant was named in `REGISTRATION.md` before its rides (addenda 1 and 2).*

| | today | `chain` (addendum 1) | `braced` (addendum 2) | CF8, for reference (the twist's damping alone ×4, a knob) |
| --- | --- | --- | --- | --- |
| Compress balance falls (line 1, ≤ 9) | 19 | 14 ✗ | **9 ✓** | 7 ✓ |
| … inside the steer / after | 12 / 7 | 4 / 10 | 0 / 9 | 0 / 7 |
| … paired heading by tS 2.5, median (line 2, ≥ 0) | — | +0.87° ✓ (14 pairs, 8 up / 6 down) | **−0.78° ✗** (15; 7 / 8) | +1.72° ✓ (16; 10 / 6) |
| … lasting rides lost (line 3, none) | — | 0 ✓ | **0 ✓** | 0 ✓ |
| … rides that last 5 s | 5 | 10 | 15 | 17 |
| Crouch balance falls (line 1, ≤ 9) | 20 | 11 ✗ | **6 ✓** | 10 ✗ |
| … inside the steer / after | 12 / 8 | 1 / 10 | 0 / 6 | 1 / 9 |
| … paired heading by tS 2.5 (line 2) | — | −1.90° ✗ (10; 4 / 6) | **−5.37° ✗** (10; 3 / 7) | −0.15° ✗ (11; 5 / 6) |
| … lasting rides lost (line 3) | — | 1 ✗ (s3 w3 left, whitewater) | **0 ✓** | 0 ✓ |
| … rides that last 5 s | 4 | 12 | 18 | 14 |
| tall balance falls (beside) | 15 | 14 | 13 | 14 |
| … paired heading by tS 2.5 | — | −9.01° (20; 5 / 15) | −0.68° (19; 6 / 13) | −2.05° (19; 5 / 14) |
| … lasting rides lost | — | 1 (s3 w6 left) | 1 (s3 w6 left) | 1 (s3 w6 left) |
| straight rides, balance falls tall / Compress / Crouch (beside) | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 |
| yaw swing over the steer, paired ratio tall / Compress / Crouch | 1 | 0.89 / 0.70 / 0.65 | 0.62 / 0.39 / 0.28 | 0.39 / 0.35 / 0.45 |
| the order (lower at most tall?) | no | yes (14 / 14 / 11) | **yes (13 / 9 / 6)** | yes (14 / 7 / 10) |

**The verdict.** `?legTwist=braced` meets lines 1 and 3 in both deep stances and misses line 2 in both: the deep turn is
a little slower by tS 2.5 (Compress −0.8°, Crouch −5.4° median, on the 15 and 10 rides up at tS 2.5 both ways). So it is
**not ready by rule 9**: it trades some of the deep turn for stability, and the brief says the fix must not. With it the
lower stance is the stable one, as in real surfing: tall 13, Compress 9, Crouch 6 balance falls, and no deep fall inside
the steer. `?legTwist=chain` misses line 1 in both and slows standing tall's turn by 9°.

**Where the turn goes.** By tS 2.0 the paired heading is −2.1° (Compress, 16 pairs) and +0.4° (Crouch, 16) under
`braced`; the losses at tS 2.5 are concentrated on a few rides (Compress −27, −22, −16, −12°; Crouch −16, −15, −11, −10,
−8°), the rest within −5 to +9°. Counting every ride up at tS 2.5, not only the pairs, Compress's median heading is 17.4°
on 23 rides against today's 17.9° on 16, and Crouch's 15.1° on 23 against 25.4° on today's 11 survivors.

**Tall's one lost ride** (s3 w6 left) falls under both variants and under CF4, CF6, CF7, CF8 and CF9, at tS 2.58–2.82
for balance; today it lasts with its bar down to 0.038. It is a ride on the edge of falling today, which any change to
the body tips over.

### 5.1 The stability report with `?legTwist=braced` (the full mode)

*`npm run report:stability`'s two bundles built from `d0cab5d7` (the final `src`), `--mode full --jobs 3 --extra
'&cueLater=on&plantFloor=6&legTwist=braced'`, 22:11–22:51 UTC, 40.2 min; every process printed the switch built as asked
(`legTwist` asked `braced`, built `braced`); exit 1. Against `baseline-full.json`.*

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | **16 / 14** | 14 / 14 | 3 / 3 | 6 / 8 |
| big | 52 / 77 | 54 / 54 | 3 / 4 | 53 / 27 |

By stance on Big: tall 13 / 15, Compress 9 / 19, Crouch 6 / 20, Snap **23 / 22**, his way 1 / 1 (lasting 9 / 7, 15 / 5,
18 / 4, 0 / 0, 11 / 11). So rule 9's line 4 (no group with more balance falls than today) **misses**, on Medium (+2,
his way) and on Big's Snap (+1).

**Regressions: 16; improvements: 112.** Each, and why (the per-ride frames of `full-on/` against `full-off/`; the
test-wave pair re-ridden with the stance probe for its `o` and `w` rows, `twprobe/`):

| rides | what | why |
| --- | --- | --- |
| `tw-ride:compress:straight`, `tw-ride:hisway` (the same ride on the test wave), `tw-ride:crouch:straight` | fall sooner: +2.57 against +4.82 s, +2.57 against +4.82, +1.53 against +4.50 | Placed standing on the face, today's rider winds the twist to its end stop (0.87 rad, `TWIST_STOP`, an unsourced 2,000 N·m/rad stop) by about tS 1.0 and rides the rest there, the upper body locked to the board. With the switch the twist meets 35–89 N·m/rad more and does not reach the stop (Crouch holds about 21°, Compress reaches 50° only at tS 1.8); the body leans out steadily (Crouch 29° at tS 0.9 to the 70° clamp at 1.35) while the board yaws to −145 and −218 deg/s, and the capture point ends it. The balance still designs for the 20 N·m/rad twist, so its twist commands turn the stiffer joint less than it expects. |
| `tw-ride:none:right` | falls sooner, +2.42 against +4.57 s | the same start; tall's swing rises (21.0 against 12.9 deg/s) |
| `big:s1:w8:snap:right`, `big:s3:w6:snap:right`, `tw-catch:snap:right` | lowest reserve to 0 (from 0.11 and 0.19), a fall 0.32 s sooner | likely: Snap aims with the twist (step 5d) and the switch's stiffness resists the twist Snap asks for; not traced |
| `big:s3:w6:none:left` | lasted, now falls at +2.82 s | the ride on the edge today (bar down to 0.038), which every variant and CF4, CF6, CF7, CF8 and CF9 tip over (§5) |
| `big:s1:w9:none:right`, `med:s3:w6:none:left` | fall sooner, +2.28 against +3.47 s and +3.13 against +3.88 | on the Big ride tall's swing grows (29.9 against 17.4 deg/s over tS 0.5–2.2); on the Medium ride the knees' strength is spent at 2.08 s (the knee term the least). Likely the same as the test wave's: tall turns with the twist (it reaches the stop on 11 of 24 steers today), not traced further |
| `med:s1:w6:hisway`, `med:s2:w11:hisway` | lasted, now fall at +4.62 and +4.77 s | calm straight rides (yaw swing 1–2 deg/s) that go over near the end of the 5 s hold, through the capture point; the frames diverge from tS 0.15–0.35, and the mechanism was not traced further |
| `med:s1:w10:hisway`, `med:s2:w2:hisway` | lowest reserve 0.38 → 0.13 and 0.15 → 0.03 | the same rides' ends, lower, still lasting |
| `big:s2:w12:crouch:left`, `big:s2:w16:crouch:left` | lowest reserve to 0 (grip), from 0.13 and 0.16 | wave-thrown waves (cause `wave` both ways); the reserve reaches 0 before the wave's fall |

**So the switch is not ready for a default, and not only by line 2:** it changes how the body turns on the twist, which
Snap and the test wave's placed start use, and the balance's picture does not know it. A version that keeps the twist's
reach (the twist's stop and Snap's aim) while damping it, or a balance designed for the new twist, would be the next
step; both are beyond this round's registered tests.

## 6. For Vicente

- **Why the lower stance falls more in the game.** In a hard turn the board's nose wobbles left and right, two or three
  times a second. In Compress and Crouch this wobble is almost twice as big as standing tall, on the same waves. It
  throws the body over the inside rail in about a quarter of a second. Standing tall, he falls later, after you let go.
- **What makes the wobble.** The balance reacts 0.1 s late, like a person. A lower body falls faster, so the late
  reaction costs it more. And in a deep crouch more of the body turns on the hips, so each twist of the hips swings the
  board more.
- **What a real surfer has that the game does not.** His bent legs stand on the board. When his hips twist, his legs must
  bend to follow, and they resist and soak up the twist at once, with no delay. The lower he is, the more they hold. In
  the game the hips twist on a weak spring with little damping (the spine's numbers), the same at every depth.
- **The test.** With more damping in the hips' twist, only in the body, the deep falls in the turn almost all go:
  Compress 19 → 7, Crouch 20 → 10, and the turn is as fast as today. Lower is then steadier than tall, as in real surfing.
- **The physical version.** I built the legs' own resistance from the game's ankle (`?legTwist`, off by default).
  With the legs braced, as a crouch is, it holds: Compress 19 → 9, Crouch 20 → 6, standing tall 15 → 13, and no deep
  fall left in the turn. Lower is then the steady stance. But the deep turn is a little slower (about 1° in Compress
  and 5° in Crouch by 2.5 s), and it makes some other rides worse: the test wave's standing start, Snap, and two of
  your way's rides on Medium. It stiffens the hips' twist that those moves use. So it is not ready yet.
- **Not the cause:** the knees' strength, the knees' room to drop, a less deep crouch, and softer legs.
- **Your decisions.** (1) May the hips' twist carry the legs' resistance? It changes how the board turns, so it is your
  ride and your default. (2) How much damping: no source gives this number for a surfer's crouch, so it needs a
  measurement or your choice. (3) The 0.1 s delay stays: a faster rider also fixes it, but real people are not faster.

## 7. Findings

1. **The stance difference is when he falls, not how far he leans.** On the same 24 turns the wave does not throw, the
   deep stances fall inside the steer (Compress 12, Crouch 12) where standing tall falls after the release (14 of 15).
   The order of the totals (15 / 19 / 20) is the small part of it.
2. **The deep falls are sudden and are the board's yaw swing.** A quarter of a second before, the bar is 0.41–0.46 and the
   capture point nearer the feet than tall's on the same wave; then, in the traced falls (s3 w7 and s2 w10, Compress and
   Crouch), the board's yaw rate swings by 290–350 deg/s inside 0.2 s and throws the body over the inside rail. The swing over the steer is 1.7× tall's in both deep stances (paired,
   23 and 20 of 24 waves), and the same twist torque yaws the deep board 21–30 % more.
3. **The knees, the grip and the stroke are not it.** The knees' margin is the least at no fall and the grip's at one (a
   Compress fall); the capture point or the posture backstop ends every one; the knees at tall's
   strength change nothing (CF2); giving Compress 0.10 m more stroke changes nothing (CF6); a moderate held crouch
   (0.25 m) falls inside the steer as Compress does (CF1).
   Standing tall's falls after the release do come with the knees spent: their strength left is 0 at the release
   (tS 1.9–2.1) on 10 of its 14 (the drop has taken it to Compress's depth under about 1.4 g), against 0.28 and 0.31 left
   on the deep stances' falls after the steer; but with tall's strength at every depth (CF2) tall still falls 15 times,
   so the spent knees go with those falls rather than cause them.
4. **Standing tall's 0.27 m knee drop is not what keeps tall up** (CF7: without it tall still falls inside the steer on 3
   of 24, against 1).
5. **Zero-delay damping carries the deep stances.** The twist's passive damping ×4 (CF8) takes the deep falls inside the
   steer to 0 and 1 and the balance falls to 7 and 10, with the turn kept; the ankle's ×2 (CF9) carries Compress but
   costs the tall turn 10°. The yaw split read at tall's (CF5) carries the tuck. The 67 ms rider (CF3) carries both,
   but is shorter than the sourced human response.
6. **The physical fix reverses the order.** `?legTwist=braced` (the planted legs' resistance to the hips' twist, at the
   braced damping time): tall 13, Compress 9, Crouch 6 balance falls, no deep fall inside the steer, 15 and 18 deep rides
   lasting (against 5 and 4), the straight rides unchanged (1 / 1 / 1) and calmer (swing 0.27–0.73 of today's). It meets
   rule 9's lines 1 and 3 in both deep stances and misses line 2: the deep turn is 0.8° (Compress) and 5.4° (Crouch)
   slower by tS 2.5 at the median of the rides up both ways. In the full stability report it has 16 regressions and 112
   improvements, and Medium gains 2 balance falls (his way) and Big's Snap 1: the test wave's placed start, which today
   rides with the twist at its end stop, cannot reach the stop through the added stiffness and goes over; Snap aims with
   the twist. Rule 9's line 4 misses.
7. **The turn's cost differs by variant, and its cause is not isolated.** Standing tall's paired heading by tS 2.5:
   `chain` −9.0°, `braced` −0.7° (the same added stiffness, three times the damping), CF8 −2.1° (damping alone), CF9
   −10.2° (the ankle's damping). So the twist's added stiffness alone does not explain `chain`'s cost; a twist that is
   stiffer but lightly damped is the likelier reading, not tested on its own.
8. **A modelling mismatch in the twist.** The game describes the twist as the legs' (the hips about 30°, the bent knees
   about 20°) but gives it the trunk's axial spring and damper (20 N·m/rad, 3 N·m·s/rad, Kosmopoulos 2012; the research
   agent could not identify or verify that source), the same at every depth.
9. **The braced variant's 0.3 s is the game's own ratio, not a measured one.** The game's pitch ankle uses a braced
   damping time of 0.3 s, citing Weiss, Hunter & Kearney 1988 and Kearney & Hunter 1990; those papers measured the
   human's sagittal ankle, which on a side-on surfer is the game's *across* ankle, and that one uses 0.1 s (80 / 800).
   The papers give the direction (more viscous when co-contracted), not 0.3 s. So `braced` borrows the game's choice,
   and the damping's size is still the open number (§4.2).

## 8. Predictions against results (registered in `REGISTRATION.md` before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| CF1 depth 0.25 | Compress 15–18, Crouch 15–18; no reversal | Compress 17, Crouch 21; no reversal | half (Crouch missed) |
| CF2 knees | within ±2 everywhere; does not carry | 15 / 19 / 20, the same rides | held |
| CF3 delay (known) | Compress 6, Crouch 13, tall 13; reverses for Compress | 6 / 13 / 13; reverses (Crouch ties tall) | held |
| CF4 legs | within ±3; does not carry | 16 / 18 / 21 | held |
| CF5 split | deep down by 3–6 each, tall ±2; partly | Compress −5, Crouch −5, tall 0; the order reverses | held (and more: it reverses) |
| CF6 stroke | Compress inside ≤ 8; tall ±3; Crouch unchanged; partly | Compress inside 10 (total 20); tall 14; Crouch identical | **refuted** for Compress |
| CF7 no drop | tall inside ≥ 6, its balance falls ≥ 18; deep ±2 | tall inside 3, balance 13; Compress 15, Crouch 21 | **refuted** (tall's drop is not what holds it) |
| fix `chain` | Compress 13–17, Crouch 12–16, tall ±2, H −1 to −3°; misses line 1 | Compress 14, Crouch 11, tall 14; H +0.9 / −1.9 / −9.0 (tall) | Crouch better than predicted; tall's turn cost not predicted |
| fix `braced` | Compress 8–11, Crouch 7–10, tall's turn −5 to −9°, Compress H ≥ 0, Crouch −2 to +1 | Compress 9, Crouch 6, tall 13; H −0.8 / −5.4 / −0.7 (tall) | falls held (Crouch better); the turn: Compress and Crouch worse, tall better than predicted |
| CF8, CF9 | registered without a numeric prediction (optional, "if the evidence points at zero-delay impedance") | CF8 19 → 7 / 20 → 10; CF9 19 → 8 / 20 → 13 | — |

## 9. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **"What goes wrong in Compress and Crouch (measured)", a new first item** (3.8a): on the same Big waves, Compress and
   Crouch fall inside the steer (12 and 12 of 36 turns, against tall's 1) through the board's yaw swing, 1.7× tall's
   (larger on 23 and 20 of 24 waves); standing tall falls after the release instead. A quarter of a second before a deep
   fall the capture point is nearer the feet than tall's on the same wave; the swing throws the body over the inside
   rail in about 0.2 s. The knees and the grip never end a fall.
2. **5c (the stance's depth)**: standing tall, the balance's knee drop uses 0.27 m of its 0.30 m travel in every turn, so
   a tall turn is a tall entry and a deep turn; Compress has 0.05 m and the tuck 0. Taking the drop away (3.8a's CF7)
   does not make tall fall in the steer.
3. **8 (body and board solved together, `coupleYaw`)**: the twist's passive stiffness and damping are 20 N·m/rad and
   3 N·m·s/rad at every depth (the trunk's axial, Kosmopoulos 2012, a source this round could not verify), and the deep
   stances put more of the body on the twist (the tuck: 2.44 kg·m² on the twist, 0.86 with the board, against tall's
   1.44 and 1.37), so the same twist torque yaws the deep board 21–30 % more.
4. **A switch note beside 8**: "`?legTwist=chain|braced` (3.8a, off by default): the planted legs resist the hips'
   twist — the ankles' passive spring through (0.085 m / the hip-to-ankle length)², 11.6 / 35 / 89 N·m/rad more standing
   tall, in Compress and in the tuck, with damping at the ankle's 0.1 s (`chain`) or the braced 0.3 s (`braced`: 3.5 /
   10.6 / 26.7 N·m·s/rad). With `braced` the bots' Big turns fall 13 / 9 / 6 (tall / Compress / Crouch) against
   15 / 19 / 20, the deep turn 0.8° and 5.4° slower by 2.5 s, and 16 regressions in the full report (the test wave's
   placed start, Snap, his way on Medium)." Described as a switch until he accepts it.
5. **"The delay is the same" (in "What real surfers do differently")**: add that the delay costs a lower body more
   (critical delay about √2·√(l/g): 0.41, 0.33 and 0.29 s for 0.84, 0.55 and 0.40 m), and that a 67 ms rider removes
   the deep falls inside the steer (3.6h's rows), but the sources put leg postural responses at 73–110 ms.
6. **"What to change"**: a new option line, "E. The body's twist carries the legs' impedance (3.8a)", with 3.8a's
   result and its open number (the twist's damping), beside B–D.

## 10. Controls (Q6)

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (on the final code) |
| The deletions against the base (`git diff --stat d77a7256 HEAD -- src scripts`) | 12, every one a line replaced in place (the guarded knob uses and the switch's plumbing) |
| The gain lock, `vitest run src/physics/stabilityGains` | 5 of 5; `git diff d77a7256 -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty |
| The touched suites (`PhysicalMode.test.ts`, `RideSession*`, `threeFlow*`, `lowerStance`, `SurfZoneRunner.test.ts`) | 6 files, 212 of 212 |
| The switch's own test (`lowerStance.test.ts`) | 4 of 4: only `chain` and `braced` are read; absent, a flat-water Compress ride is frame-identical to the option left undefined, and the chain's read-out stays 0; on, the ride differs and the added stiffness is 9–14 N·m/rad standing tall and 70–110 in the tuck; every knob at its identity by default |
| The knobs at identity (this branch's counterfactual bundle, `2d24a3ec`, no knob) | Canyon Big seeds 1–3: 144 of 144 shared rides equal to 3.6z's rows in every f, o and w field (79,111 rows) |
| The labeller (`stability-report.mjs --mode full --only big --reuse`) | 3.6j's labels reproduced on 252 of 252 rides (fall, time, cause); today's control 144 of 144 |
| The switch off: the full report (`--mode full --jobs 3`, `&cueLater=on&plantFloor=6`, bundles from `d0cab5d7`, whose `src` is the final code's) | exit 0, 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json` in every field** (`tools/same.py`); 22:11–22:51 UTC, 40.1 min |
| … its test-wave rides against `baseline-quick.json` (the quick report's 27 processes) | **26 of 26 identical to `baseline-quick.json`** in every field |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, the final code) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (22:51–22:56 UTC; `byte-check.txt`) |
| The switch on: the full report with `&legTwist=braced` | §5.1 |

**A run thrown away, and why.** The first switch-on full report (21:42 UTC) rode a report bundle built at 20:57, before
`braced` existed: every process printed `legTwist` asked `braced`, built `null`, so it was riding the switch off. The
build print-back caught it; both reports were stopped and rerun from bundles built on the final code (22:11 UTC). Its
files are kept as `full-on-stale/` and `full-off-stale/` and nothing is read from them.

## 11. What is not done

- **Rule 9's line 2.** `?legTwist=braced` makes the deep turn a little slower by tS 2.5 (Compress −0.8°, Crouch −5.4°
  median on 15 and 10 pairs). No further variant was ridden: addendum 2 made `braced` the last, so the next step is not
  mine to tune.
- **The damping's size.** No source found for the yaw (axial) damping of a crouched body on planted feet; `braced`
  borrows the game's own 0.3 s braced ratio (finding 9). The hips' own rotation, the knees and the hips' along-board
  offset (the pelvis set back 0.13 m in the deep postures) are left out of the chain: it is a lower bound on the legs'
  stiffness from the ankles alone.
- **The balance's picture** keeps today's twist (20 / 3), so with the switch on the balance designs for a softer twist
  than the body has; the test wave's regressions show it (§5.1). Redesigning it is controller work and was not done.
- **A damping-led version.** CF8 (damping without stiffness) keeps the turn and passes Compress's lines; `braced` adds
  the chain's stiffness, which costs the test wave's start and Snap. A physical source for a damping-led twist (the
  muscles' viscosity in a crouch) was not found, so no such variant was built.
- **The 16 regressions** are listed and explained in §5.1; the two Medium his-way falls and the Snap ones are explained
  only as likely mechanisms, not traced substep by substep.
- **Not served, not ridden.** Nothing was served for his ride (the fix misses line 2, and serving is the coordinator's).
  The drawing is not changed by the switch, and the page was not opened.
- **The water-physics advisor was not consulted:** no new question about the board in the water came up.
- **How the Surfer Moves** is not edited here (it lives on `claude/ride-everything`); the edits are listed in §9.
- **The quick report was not run at the start** as the brief asks: it ran at the end, inside the full report (its
  test-wave rides are the quick report's 27 processes), after the knobs-off Big control had already shown the build
  equal to today on 144 of 144 rides.
- **The test wave and Medium** are judged only through the full report; no counterfactual was ridden there.

## 12. Where everything is

- **This folder** (`docs/research/stability/lower-stance/`): `BRIEF.md`, `REGISTRATION.md` (with addenda 1 and 2),
  this README, `sources.md` (the research agent's report and its references), `stance-probe.ts` (3.6z's flow probe with
  `legTwist` in `RIDER_KEYS`), `flat-probe.ts` (a flat-water probe, not used for any finding), `tools/` (the readers,
  copied from the scratchpad: `load.py`, `diag1.py`–`diag4.py`, `trace.py`, `compare.py`, `cftable.py`, `queue.py`,
  `same.py`, `report_on.py`, and `controls.sh`, which ran the two full reports and the byte check).
- **The code:** `src/physics/wobbleKnobs.ts` (the five probe-only knobs), `src/physics/AttachedRider.ts`
  (`legTwist`, `TWIST_HIP_HALF`, the knobs' guarded uses in `prepareLeg`, `project`, `coupleYaw`, `coupleStanding` and
  `predictiveBank`/`humanBank`'s `setAnkle`), the switch's plumbing (`RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `PhysicalMode.ts`'s `legTwistSwitch`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s
  `RIDER_KEYS`), and `src/physics/lowerStance.test.ts`.
- **The raw rows** (`<scratch>/38a/`, `<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, and `rides.jsonl`/`report.md` from the report's labeller) for `ctl`,
  `cf1-depth`, `cf2-knees`, `cf4-legs`, `cf5-split`, `cf6-stroke`, `cf7-nodrop`, `cf8-twistdamp`, `cf9-ankledamp`,
  `fix-chain`, `fix-braced`; `runs/today` links `ctl`'s three seeds (today, labelled); `runs/cf3-delay` and
  `runs/today36z` are links to 3.6h's `36h/scr/R` and 3.6z's
  `36z/big-three`; `out/*.out` (every reader's output); `bin/` (the bundles: `probe.mjs` from `2d24a3ec` for the
  counterfactuals, `probe2.mjs` from `50099e2c` for `fix-chain`, `probe3.mjs` from `a01bf38c` for `fix-braced`);
  `rep/` (the stability report's bundles, from `d0cab5d7`) and `full-off/`, `full-on/` (its runs; `full-*-stale/` are the
  thrown-away first runs, §10); `twprobe/` (the test wave's placed start re-ridden with the stance probe, switch off and
  `braced`, §5.1); `byte.txt` (the byte check; copied beside this README as `byte-check.txt`).
- **Recompute:** `python3 -I tools/compare.py runs/<run>` (labels by `bin/stability-report.mjs --mode full --only big
  --reuse`; set `EXTRA` to the run's address when it is not `&cueLater=on&plantFloor=6&flows=three`), and
  `python3 -I tools/cftable.py name=runs/<run>[:EXTRA] …` for the table.

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-30, about 23:00 UTC)

*Checked with my own code from the raw rows and labels (`<scratch>/review36y/p6.py`). It covers today and three runs:
CF8, `chain` and `braced`. The input is the Canyon Big full-stick turns, seeds 1–3, and the 36 turns per stance stood on
today. Falls use the report's labels. H is my own reading of the board's heading change toward the steer, tS 1.0 →
2.5 (world frame), paired over the rides up at tS 2.5 both today and in the run.*

### Confirmed

| run | tall: falls, lasting, lost, H | Compress | Crouch |
| --- | --- | --- | --- |
| today | 15, 7 | 19, 5 | 20, 4 |
| CF8, the twist's damping 3 → 12 (a diagnostic) | 14, 8, 1, −2.05° | **7**, 17, 0, **+1.72°** | 10, 14, 0, −0.15° |
| `chain` | 14, 8, 1, −9.01° | 14, 10, 0, +0.87° | 11, 12, 1, −1.90° |
| `braced` | 13, 9, 1, −0.68° | **9**, 15, 0, −0.78° | **6**, 18, 0, −5.37° |

- **The builder's numbers hold.** Under `braced`, the order reverses: tall 13, Compress 9, Crouch 6. The lower stance
  becomes the stable one, as in real surfing.
- **Rule 9 for `braced`:**
  - Compress meets lines 1 and 3, and misses line 2 by −0.78°.
  - Crouch meets lines 1 and 3, and misses line 2 by −5.37°.
  - The full report's 16 regressions miss line 4.
- **`src` is probe knobs and the switch only.** The 8 files are inert when off. The switch-off full report is 227 of 227
  identical, and the byte check is at the reference.

### Added by the coordinator

1. **This is the first physics change in this track that makes Compress the stable stance,** with no change to the
   controller. The cause it names is the hips' twist joint, which has little passive damping at every depth, so the
   balance's 2.5–3 Hz swing reaches the board. It fits Vicente's "the surfer needs bette center of gravity": bent legs
   brace the body against twisting.
2. **The diagnostic CF8 is the cleanest single result.** Only the twist's damping changes, and Compress meets all three
   lines: 7 falls, +1.72°, none lost. Crouch is just short: 10 falls against 9, and −0.15°. No source gives the
   damping's size, so the size needs a measurement, a source, or his feel.
3. **The cost is the turn in Crouch** (−5.4°) **and 16 regressions,** mostly the test wave's placed-start straight rides
   and Snap. Both have likely mechanisms (§5.1): the twist held at its end stop today, and Snap aiming with the twist.
   The balance is still designed for today's twist. Designing it for the braced twist is the natural next step for the
   turn. That is controller work that follows the new physics, not a hidden correction.

### Verdict

**A cause is found, and a fix candidate reverses the order.** It is not ready under rule 9 (lines 2 and 4), so nothing
is served without his word. His rulings:
- whether the twist may carry the legs' impedance (a default change);
- the damping's size;
- whether to ride `braced` for feel, labelled as not passing.
