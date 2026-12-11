# 3.9k part 6, phase 1: the far-out duck dive on the big wave, measured

Claude (Opus 5.5, builder), 2026-12-11. Branch `claude/duck-far`. Registration: [REGISTRATION.md](REGISTRATION.md) (52d1856f), with
amendments A1 (169b3e1b), A2 (2a9bc6e4) and A3 (9c67cc68). The coordinator's checkpoint (§0) stops this round after phase 1, so no
`src` change and no switch are made. The full tables are in [out/](out/).

**Outcome.** The far-out dive does not fail because the board pitches up. It fails because the board and swimmer stay about 1 m
deep after letting go. They rise through the water at about 5 cm/s, so the 6 s time-out comes first: 150 of the 162 dives that do
not hand back fail the hand-back's depth test longest. The nose-up at 0.3 s is the wave's face, not the dive. A paddler who does
not dive pitches more (46° against 27–33°). Pressed before the face, the board does go under nose first and keeps the paddler 5 m
back instead of 13 m, but it still stays deep and times out. No start hands back in more than a quarter of its meetings.

The water: today's (T), on the Canyon, Big, `&barBreak=vb`, his address (REGISTRATION §2). The input: part 4's bot paddlers at its
far-out places, pressing the duck for 1.5 s at the registered distances from the first broken water. Seeds 1–3, 10 min of sea each,
a new set of paddlers every 4 s. The reference frame: the board's pitch in the world, and against the local water surface along the
board; positive lifts the nose; time from the press. K's rows and the gated seeds 4–6 are reported in §8 when they land.

## 1. Controls

- **C1 (the chain is part 4):** passes on T, seeds 1–3. Of part 4's results, 2, 2 and 8 are compared, with 0 differing; of its dive
  rows, 81, 81 and 324, with 0 differing. K: see §8.
- **C2 (flat):** passes. The flat dives equal part 4's H1 rows at every shared frame, and all four hand back (1.58–4.07 s after
  letting go, deck 0.61–0.79 m deep).
- **M2 (closure):** 1065 of 1066 T windows close within max(2 % of Σ|terms|, 0.5 N·m). The one outside: 3.69 N·m of 88.9, window
  0.3–0.5 s, seed 3 set 43, `sweep 1 m`. `presCheck` is 0 in every window.

## 2. The yield (M1)

| way | T meetings, lying on the board (seeds) | already off the board before (A2) |
| --- | --- | --- |
| on top | 22 (2, 3) | 6 |
| on time 2.5 m | 25 (1, 2, 3) | 3 |
| early 9 m | 23 (1, 2, 3) | 2 |
| late 0.3 m | 17 (2, 3) | 6 |
| sweep 0.3 / 1 / 5 / 9 / 15 m | 24 / 24 / 23 / 23 / 23 (1, 2, 3) | 3 each |

These meetings come from 11 distinct waves (1, 4 and 6 on seeds 1–3). Staggered sets meet the same wave at different places.
M1 is not met on T's seeds 1–3: on top and late have only seeds 2 and 3, because seed 1's single far-out wave reached those
paddlers after they had already lost their board. So the gate opened (19:49:56 UTC, `run`), and seeds 4–6 follow per A1.

## 3. What pitches the board nose-up

From [out/drivers-T-s123.md](out/drivers-T-s123.md), the 54 timed far-out dives on T (on time, early, late), as medians:

- **Before the press:** the board is already pitched 28° in the world. That is the face's slope along the board (18°) plus
  the board's trim on the face (12°). It is also already turning nose-up as the face lifts the nose.
- **At 0.3 s** (part 4's mark): the board has turned −4° against the surface. More than 20° in 0 of 54. So the nose-up there
  is the face plus the trim already present. A paddler who does not dive (on top) pitches 46° at 0.3 s after the broken
  water's arrival. The late dive, pressed at that same moment, pitches 33°, so the press lowers the nose.
  - Part 4's 43–48° came from its few released dives. C1 reproduces those rows exactly. Over the 25 on-time meetings the median
    at 0.3 s is 27°.
- **Over 0–0.3 s, by term** (`read.py` ledger, all 182 far-out dives):
  - nose-up: the plate (+81 N·m) and the hull law (+76 N·m). This is the rising water, at about 2 m/s up and 1 m/s shoreward
    at the middle, under the forward bottom. One of them is the largest nose-up term in 162 of 182 dives (plate 93, hull 69).
  - nose-down: the press (−33 N·m).
  - the water's answer: the added mass (−174 N·m).
  - The dive's own forces together come to −4 N·m.
- **After 0.3 s:** the board keeps turning, to a highest world pitch of 56° at 0.75 s. That is 32° against the surface, more
  than 20° in 36 of 54. It mostly keeps the rate it had before the press: that rate alone gives 29° of the 29° world turn.
  - Leaving out the added mass, the chest's rope is the largest nose-up term in 36 of 54 (+30 N·m). The face lifts the
    swimmer, and the swimmer holds the grips 0.3 m ahead of the middle.
  - The knee pulls the nose down (−42 N·m). It never reaches the tail far out (`kOn` 0): its spring pulls the tail up toward
    the leg.
  - The added mass (+113 N·m) carries the turn. In this ledger the added mass includes the water's own acceleration on it
    (`waterAccel`, ruling 3), so it is a driver here as well as an answer. The two are not split.

**The answer:** the nose-up is the face's slope plus the board's trim on it, with the turn the face had started. The dive's forces
do not cause it. The terms that lift the nose are the hull law and the plate, on a board pressed while the face is already under it.

## 4. What ends the far-out dives

| T | n | hand-back | time-out | grip lost | setback m | lie after letting go s |
| --- | --- | --- | --- | --- | --- | --- |
| on time 2.5 m | 25 | 1 | 24 | 0 | 7.1 | 7.7 |
| early 9 m | 23 | 4 | 19 | 0 | 7.9 | 7.7 |
| late 0.3 m | 17 | 1 | 16 | 0 | 8.8 | 9.4 |
| sweep 0.3 / 1 / 5 / 9 / 15 m | 24 / 24 / 23 / 23 / 23 | 3 / 2 / 3 / 3 / 3 | the rest | 0 | 7.2–7.3 | 7.5–8.4 |
| on top (no dive) | 22 | — | — | 5 boards lost | 12.7 | — |

- **The time-out ends them**, 6 s after letting go. No grip is lost, and the swimmer grabs the board after most time-outs (14–20
  of 23–25).
- **The depth test fails longest**: in 150 of the 162 dives that do not hand back. It fails 5.2 s of the 5.2 s tested, as a median.
- **After letting go** (exploratory, [out/drivers-T-s123.md](out/drivers-T-s123.md)):
  - The deck stays deeper than 0.45 m the whole time (median 1.0–1.1 m).
  - The swimmer is 0.74–0.93 m deep, lying about 0.25 m over the deck (`ch`). The ropes are slack (pull 0 N).
  - The pair rises through the water at only 0.05–0.06 m/s. On flat water it rises at 0.08–0.19 m/s, but there it starts 0.46–0.53 m deep, just
    at the test's limit, so it hands back.
  - The board is steeper than 35° only 0–12 % of that time.
- **What holds the pair about 1 m deep is not booked** by this round's ledger, which records pitch only. The candidates:
  - the swimmer's weight on the deck (the contact);
  - the swimmer's water law (fix 4);
  - the plate's drag with both faces wet.
  A heave ledger would name it (§6, option A).

## 5. Today's timing window

- **No start hands back in more than a quarter of its meetings.** The best is early (9 m), 4 of 23.
- **The sweep's starts collapse.** Far out, the broken water first appears 0–3 m from the paddler (median 2.5–3.0 m even for
  the 9 and 15 m starts), so the 5, 9 and 15 m starts begin together.
- **Grouped by the face under the board at the press** (exploratory):

| slope at the press | dives | turn on the surface at 0.3 s | highest world pitch | deepest deck | hand-backs | setback m |
| --- | --- | --- | --- | --- | --- | --- |
| under 5° (before the face) | 29 | −14° | 21° | 1.42 m | 1 | 4.9 |
| 5–15° | 30 | −4° | 43° | 1.31 m | 6 | 7.4 |
| 15° and more (on the face) | 97 | −3° | 70° | 1.23 m | 11 | 7.1 |

Pressed before the face, the dive works as a dive: the nose goes first and the setback is the smallest. Then the board stays
deep like the others. In the picture's middle row it over-rotates to −85°, and after letting go it turns end over end and hangs
deep. The 2.5 m timing presses on the face in most meetings (median slope 15°).

## 6. Phase 2: the options, each with its cost (no switch built, per the checkpoint)

Most of the cause is in his calls (brief §5): the swimmer's water law (fix 4), the plate law, the climb's hand-back test, and the
dive's muscle programme. So these are options:

- **A. Measure first (recommended, no `src` change).**
  - A heave ledger: the vertical forces on the board and the swimmer after letting go (buoyancy, hull, plate, contact, ropes,
    and the swimmer's own water forces), on flat water and far out.
  - Starts timed by the face, not the broken water: press when the face's foot is 2, 4, 6 and 8 m ahead.
  - It names what holds the pair 1 m deep, and finds today's window for a press before the face.
  - Cost: about 1 h of harness work and about 1.5 h of runs (T and K paired, 3 seeds, 6 min, no sweep).
  - Lines: the heave ledger closes like M2. Each of the face-timed starts collects at least 12 meetings per water.
- **B. The fix I would build after A: a come-up after letting go** (a new muscle-programme phase, his call).
  - Behind `?duckUp=on`, off by default.
  - Once the press is released, the swimmer's arms draw the nose up toward the surface, and a kick drives the body up along the
    deck. This is what a real surfer does after passing under: the board's buoyancy then carries both up.
  - About 60–80 lines in `duckingBody.ts` and `RideSession.stepDucking`.
  - Lines: the brief's F1–F4 and C-off, C-on and C-catch. The new body motion touches the board's contact, so C-catch applies.
  - Cost: about 2–3 h of build and about 2 h of runs plus the stability report.
  - The honest limit: with today's 2.5 m timing the press comes on the face, so F2 (nose first) would still fail there. F1–F2
    need the press before the face as well. That is the player's timing, and option A's face timing for the bots.
- **C. The hand-back test** (the climb, his call). Accept the hand-back from deeper once the wave has passed. This is the
  cheapest change, one constant behind a switch with about 30 min of runs. But the climb would start from about 1 m down. I do
  not recommend it before A.
- **D. The plate law or the press force on the face** (his call). This is not needed for the hand-back. Pressing on a 15–20°
  face with the board already turning up fails in real surfing too, so this part reads as right for the physics.

## 7. Predictions (REGISTRATION §8)

| prediction | P | outcome |
| --- | --- | --- |
| most timed dives turn > 20° against the surface by 0.3 s | 0.75 | **no**: 0/54 (timed), 10/182 (all divers) |
| largest nose-up 0–0.3 s is the hull law | 0.45 | **no as stated**: the plate leads (93/182), the hull law 69/182; together 162/182 |
| … the ropes or press / added mass / contact or knee / none | 0.20 / 0.10 / 0.10 / 0.15 | the plate was not named: "none of these" holds (P 0.15) |
| the board moves shoreward > 3 m/s, and through the water > 3 m/s | 0.60 | **no**: −1.0 to 0.4 m/s along the travel, 1.4–1.8 m/s through the water |
| breaking under the board at the press < 0.3 | 0.70 | **yes** for the timed dives (median 0.00–0.16); on top and late meet it at 0.31 by definition |
| the lip struck the body in the 2 s before | 0.35 | **no**: 0 in every way |
| some start hands back in ≥ half its meetings | 0.30 | **no** |
| no start hands back in more than a quarter | 0.50 | **yes** (best 4/23) |
| most end in a time-out / grip lost / hand-back | 0.60 / 0.30 / 0.10 | **time-out** |
| the test failing longest: up / chest / depth / rate | 0.35 / 0.30 / 0.25 / 0.10 | **depth** (150/162) |
| C1 passes on both waters | 0.85 | T yes; K see §8 |
| M1 met on seeds 1–3 | 0.50 | **no** (on top and late on 2 seeds) |

## 8. K and seeds 4–6

To come.

## 9. For Vicente

![pitch and depth](phase1-pitch-depth.png)

- Far out, the bot presses when the wave's steep face is already under the board. The wave lifts the nose more than the arms
  push it down, so the nose rises.
- That nose-up is not what loses the dive. Even dives that go down nose first fail.
- Every far-out dive ends the same way: after letting go, the board and the body stay about 1 m under and come up far too slowly.
  So the 6 s timer runs out before the climb back on.
- Pressed early, before the face, the dive does go under and keeps you about 5 m back instead of 13 m on top. It just doesn't
  come back up in time.
- The fix I'd build after one more measurement is a "come up" move after the dive: pull the nose up and kick up along the board.
