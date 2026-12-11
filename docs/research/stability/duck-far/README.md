# 3.9k part 6, phase 1: the far-out duck dive on the big wave, measured

Claude (Opus 5.5, builder), 2026-12-11. Branch `claude/duck-far`. Registration: [REGISTRATION.md](REGISTRATION.md) (52d1856f), with
amendments A1 (169b3e1b), A2 (2a9bc6e4) and A3 (9c67cc68). The coordinator's checkpoint (§0) stops this round after phase 1, so no
`src` change and no switch are made. The full tables are in [out/](out/).

**Outcome.** The far-out dive does not fail because the board pitches up. It fails because the board and swimmer stay too deep
after letting go, and how deep depends on the water's flow law.
- **Today's water (T):** the pair sits 1.0–1.1 m deep and rises through the water at about 5 cm/s, so the 6 s time-out comes
  first. 150 of the 162 dives that do not hand back fail the hand-back's depth test longest. No start hands back in more than a
  quarter of its meetings.
- **The kinematic flow (K, `&flowW=kinematic`):** on the same meetings, pressed at the same moment on the same face, the pair sits
  about 0.12 m shallower and hands back more often. The on-time dive hands back in 24 of 81 over six seeds (12 of 25 on seeds
  1–3). Over 304 paired meetings, K hands back in 92 and T in 25.
- **The nose-up at 0.3 s is the wave's face, not the dive,** on both waters. A paddler who does not dive pitches more.
- **Every far-out dive keeps the paddler about 8 m back,** against about 16 m for a paddler who stays on top (T, six seeds).
- **Pressed before the face,** the board goes under nose first. It still stays deep, and on T it times out.

The waters: today's (T), and T's address with `&flowW=kinematic` (K, paired with T by A1), on the Canyon, Big, `&barBreak=vb`, his
address (REGISTRATION §2). The input: part 4's bot paddlers at its
far-out places, pressing the duck for 1.5 s at the registered distances from the first broken water. Seeds 1–3, 10 min of sea each,
a new set of paddlers every 4 s. The reference frame: the board's pitch in the world, and against the local water surface along the
board; positive lifts the nose; time from the press. The gated seeds 4–6 are reported in §8 when they land.

## 1. Controls

- **C1 (the chain is part 4):** passes on both waters, seeds 1–3, with 0 differing.
  - T: part 4's results 2, 2 and 8; its dive rows 81, 81 and 324.
  - K: part 4's results 2, 2 and 8; its dive rows 81, 44 and 284.
- **C3 (A1's premise, the sea is the same on both waters):** passes. 2400 shared survey rows per seed, 0 differing. The paired
  meetings press at the same moment in 136 of 176, and the slope at the press differs by a median of 0°.
- **C2 (flat):** passes. The flat dives equal part 4's H1 rows at every shared frame, and all four hand back (1.58–4.07 s after
  letting go, deck 0.61–0.79 m deep).
- **M2 (closure):** `presCheck` is 0 in every window.
  - T: 1065 of 1066 windows close within max(2 % of Σ|terms|, 0.5 N·m). The one outside is 3.69 N·m of Σ|terms| 88.9, in the
    0.3–0.5 s window of seed 3 set 43, `sweep 1 m`.
  - K: 1060 of 1066 close. The largest gap is 3.79 N·m of 168.4 (2.3 %), in the 0.3–0.5 s window of seed 3 set 22, the five
    sweep starts that began together.
  - Those dives fall short of the registered 95 % per dive only through these named windows.

## 2. The yield (M1)

| way | T meetings, lying on the board (seeds) | K | already off the board before (A2), T / K |
| --- | --- | --- | --- |
| on top | 22 (2, 3) | 23 (2, 3) | 6 / 2 |
| on time 2.5 m | 25 (1, 2, 3) | 25 (1, 2, 3) | 3 / 0 |
| early 9 m | 23 (1, 2, 3) | 23 (1, 2, 3) | 2 / 0 |
| late 0.3 m | 17 (2, 3) | 17 (2, 3) | 6 / 2 |
| sweep 0.3 / 1 / 5 / 9 / 15 m | 24 / 24 / 23 / 23 / 23 (1, 2, 3) | the same | 3 / 0 each |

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

**K gives the same picture.**
- Before the press: 27° = 18° slope + 11° trim.
- At 0.3 s the turn against the surface is −6°, more than 20° in 0 of 54.
- Over 0–0.3 s the plate lifts the nose by +117 N·m and the hull law by +84 N·m. The press gives −38 N·m.
- The highest world pitch is 54°, at 0.80 s.
- On top pitches 42° at 0.3 s against 27° for the late dive.
The full tables: [out/read-s123.md](out/read-s123.md) and [out/drivers-s123.md](out/drivers-s123.md).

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
| **K** on time 2.5 m | 25 | **12** | 13 | 0 | 6.6 | 7.3 |
| K early 9 m | 23 | 7 | 16 | 0 | 7.4 | 7.9 |
| K late 0.3 m | 17 | 4 | 13 | 0 | 7.7 | 8.1 |
| K sweep 0.3 / 1 / 5 / 9 / 15 m | 24 / 24 / 23 / 23 / 23 | 12 / 10 / 12 / 10 / 9 | the rest | 0 | 6.3–6.8 | 7.2–7.8 |
| K on top (no dive) | 23 | — | — | 5 boards lost | 11.1 | — |

- **The time-out ends them**, 6 s after letting go. No grip is lost, and the swimmer grabs the board after most time-outs (14–20
  of 23–25).
- **The depth test fails longest**: in 150 of the 162 dives that do not hand back. It fails 5.2 s of the 5.2 s tested, as a median.
- **After letting go** (exploratory, [out/drivers-T-s123.md](out/drivers-T-s123.md)):
  - The deck stays deeper than 0.45 m the whole time (median 1.0–1.1 m).
  - The swimmer is 0.74–0.93 m deep, lying about 0.25 m over the deck (`ch`). The ropes are slack (pull 0 N).
  - The pair rises through the water at only 0.05–0.06 m/s. On flat water it rises at 0.08–0.19 m/s, but there it starts 0.46–0.53 m deep, just
    at the test's limit, so it hands back.
  - The board is steeper than 35° only 0–12 % of that time.
- **On K the pair sits shallower** (seeds 1–3; six seeds in §8), so many more dives get back within 0.45 m:
  - the deck at 0.74–0.88 m, the swimmer at 0.54–0.64 m;
  - the deepest deck 0.12 m shallower than T's on the same meeting (median over 176 paired meetings);
  - hand-backs: K 70, T 20. K alone hands back in 55 of these meetings, T alone in 5.
  - The press, the face and the dive's forces are the same on both waters. So the difference is the water's flow law, which
    the board and the swimmer both read (INVENTORY, the one water sample), acting after the press. The depth test still fails
    longest in K's dives that time out (231 of 268 over both waters).
- **What holds the pair deep is not booked** by this round's ledger, which records pitch only. The candidates:
  - the flow behind the crest acting on the swimmer and the board (T's flow law against K's);
  - the swimmer's weight on the deck (the contact);
  - the swimmer's water law (fix 4);
  - the plate's drag with both faces wet.
  A heave ledger would name it (§6, option A).

## 5. Today's timing window

- **On T, no start hands back in more than a quarter of its meetings.** The best is early (9 m), 4 of 23.
- **On K, seeds 1–3, the on-time dive and the sweep's 0.3 and 5 m starts hand back in about half** (12 of 25, 12 of 24,
  12 of 23). Over six seeds the on-time dive hands back in 24 of 81 (§8).
  The early and late dives do worse (7 of 23, 4 of 17).
- **The sweep's starts collapse.** Far out, the broken water first appears 0–3 m from the paddler (median 2.5–3.0 m even for
  the 9 and 15 m starts), so the 5, 9 and 15 m starts begin together.
- **Grouped by the face under the board at the press** (exploratory):

| water | slope at the press | dives | turn on the surface at 0.3 s | highest world pitch | deepest deck | hand-backs | setback m |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T | under 5° (before the face) | 29 | −14° | 21° | 1.42 m | 1 | 4.9 |
| T | 5–15° | 30 | −4° | 43° | 1.31 m | 6 | 7.4 |
| T | 15° and more (on the face) | 97 | −3° | 70° | 1.23 m | 11 | 7.1 |
| K | under 5° | 29 | −13° | 21° | 1.52 m | 4 | 4.2 |
| K | 5–15° | 29 | −8° | 45° | 1.11 m | 13 | 5.6 |
| K | 15° and more | 98 | −6° | 62° | 1.10 m | 48 | 6.6 |

Pressed before the face, the dive works as a dive: the nose goes first. On seeds 1–3 the setback is also the smallest, but not
over six seeds (§8). It goes deepest, and it hands back least on both waters. In the picture's middle row it over-rotates to −85°, and after letting go it turns end over end and hangs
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
- **B. The fix I would build after A, on whichever water he keeps: a come-up after letting go** (a new muscle-programme phase, his call).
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
- **E. The water's flow law** (his ocean-states call, not this round's). On the same meetings, K's flow already hands back
  about a third of the on-time dives (24 of 81), against T's 2 of 81. If K becomes the game's water, most of the difference comes with it. Cost here:
  none. Option A's heave ledger would say which force in T's flow holds the pair down.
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
| some start hands back in ≥ half its meetings | 0.30 | **yes, on K** (sweep 0.3 m 12/24, 5 m 12/23); no on T |
| no start hands back in more than a quarter | 0.50 | **no** (yes on T, best 4/23; K up to 12/23) |
| most end in a time-out / grip lost / hand-back | 0.60 / 0.30 / 0.10 | **time-out** on both (T 162/182, K 106/182 of the divers) |
| the test failing longest: up / chest / depth / rate | 0.35 / 0.30 / 0.25 / 0.10 | **depth** (T 150/162; both waters 231/268) |
| C1 passes on both waters | 0.85 | **yes** |
| M1 met on seeds 1–3 | 0.50 | **no** (on top and late on 2 seeds); met on both waters over six seeds |

## 8. Seeds 4–6 (gated by M1, A1)

**T, seeds 4–6** (6 min each, staggered every 4 s, no sweep). Seed 4 had no far-out meeting with the paddler lying on its board.
Over all six seeds ([out/read-T-s1-6.md](out/read-T-s1-6.md), [out/drivers-T-s1-6.md](out/drivers-T-s1-6.md)):

- **M1 is met on T:** on top 67 (seeds 2, 3, 5, 6), on time 81 and early 82 (seeds 1, 2, 3, 5, 6), late 60 (seeds 2, 3, 5, 6),
  and the sweep's starts 23–24 each (seeds 1–3; A1 left the sweep out of seeds 4–6).
- **The ends** are unchanged:
  - hand-backs: on time 2 of 81, early 6 of 82, late 4 of 60; time-outs the rest; no grip lost;
  - the depth test fails longest in 285 of 314;
  - after letting go, the deck sits 1.03–1.04 m deep and the swimmer 0.79–0.82 m, rising through the water at 0.04–0.06 m/s.
- **The setback:** on time 8.1 m, early 9.7 m, late 14.8 m; on top 15.8 m, with 55 of 67 boards kept.
- **The nose-up**, 205 timed dives:
  - before the press, 23° = 12° slope + 11° trim;
  - at 0.3 s, a turn of −4° against the surface (0 of 205 above 20°);
  - the highest world pitch 49°, at 0.75 s;
  - the largest nose-up term over 0–0.3 s: the plate in 177 of 340 dives, the hull law in 136.
- **M2:** 2006 of 2007 windows close.
- **A correction to §5.** On seeds 1–3, the dives pressed before the face had the smallest setback (4.9 m). Over six seeds they
  do not: 7.9 m before the face, 8.6 m at 5–15°, 7.8 m on the face. Hand-backs are 3 of 69, 7 of 82 and 14 of 156.

**K, seeds 4–6.** The coordinator's frame-rate hold paused these runs with SIGSTOP from 21:15:24 to 21:49 UTC. The benches step
a fixed dt, so no row changed. They finished at 22:10. C3 passes on seeds 4–6 (1440 shared survey rows each, 0 differing).
Over all six seeds ([out/read-all.md](out/read-all.md), [out/drivers-all.md](out/drivers-all.md)):

- **M1 is met on K:** on top 68 and late 59 (seeds 2, 3, 5, 6), on time 81 and early 81 (seeds 1, 2, 3, 5, 6), and the sweep's
  starts 23–24 each (seeds 1–3). So M1 holds on both waters.
- **Hand-backs on K:** on time 24 of 81, early 15 of 81, late 10 of 59; the sweep (seeds 1–3) 9–12 of 23–24. The rest time out,
  and no grip is lost. The on-time rate falls from 12 of 25 on seeds 1–3 to 12 of 56 on seeds 5–6.
- **Paired over six seeds** (304 meetings, both paddlers lying on their boards):
  - hand-backs: K 92, T 25; K alone 76, T alone 9;
  - the same press time in 207;
  - K's deepest deck 0.12 m shallower (median).
- **After letting go on K:** the deck 0.81–0.91 m deep, the swimmer 0.56–0.67 m. The depth test fails longest in 477 of 550 time-outs
  over both waters.
- **The setback on K:** on time 7.8 m, early 9.4 m, late 10.0 m; on top 16.9 m, with 57 of 68 boards kept.
- **The nose-up on K**, 204 timed dives:
  - before the press, 23° = 12° slope + 11° trim;
  - at 0.3 s, a turn of −7° against the surface (0 of 204 above 20°);
  - the highest world pitch 50°, at 0.78 s.
- **M2 on K:** 1990 of 1996 windows close.

## 9. For Vicente

![pitch and depth](phase1-pitch-depth.png)

- Far out, the bot presses when the wave's steep face is already under the board. The wave lifts the nose more than the arms
  push it down, so the nose rises.
- That nose-up is not what loses the dive. Even dives that go down nose first fail.
- In today's water nearly every far-out dive ends the same way: after letting go, the board and the body stay about 1 m under
  and come up far too slowly. So the 6 s timer runs out before the climb back on. In the other water we are testing (K), about a
  third of the on-time dives do get back on.
- Every dive still keeps you about 8 m back, where staying on top costs you about 16 m. Pressed early, before the face, the board
  does go under nose first. It just doesn't come back up in time.
- The fix I'd build after one more measurement is a "come up" move after the dive: pull the nose up and kick up along the board.

## 10. The registration's timing

| commit | time (UTC) | governs | its first run |
| --- | --- | --- | --- |
| 52d1856f, the registration | 18:13:18 | the flat run, T seeds 1–3 | 18:13:28–18:13:43 |
| 169b3e1b, A1 | 18:32:58 | K seeds 1–3 (paired), seeds 4–6 | K s1 19:41:38; T s4 20:27:30; K s4 21:05:34 |
| 2a9bc6e4, A2 (a reading rule) | 18:35:08 | the readings only | none |
| 9c67cc68, A3 (readers) | 19:01:35 | the readings only | none |

- A1's bundle was rebuilt at 18:33:40. T's seeds 1–3 kept the 52d1856f bundle, kept as `<scratch>/39k6/bin/duck-far-52d1856f.mjs`.
- A1, A2 and A3 were each written after reading some of T's rows from seeds 1–3, as each says. A2's rule and A3's two
  exploratory readings are labelled as such.
- The gate was written at 19:49:56 (`run`), after T's seeds 1–3 finished (19:41:38–19:41:48).
- A1's timetable put the last row at about 21:15. The gated T runs took longer (to 21:06), and the K runs were paused by the
  hold at 21:19.
