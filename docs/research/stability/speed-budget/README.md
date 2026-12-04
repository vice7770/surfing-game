# 3.9f: the speed budget — where his speed goes, by phase and by term

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 17:01 UTC. Branch `claude/speed-budget` from
`claude/deck-pair` `5b50396f`. Registration `71487c75` (16:31, before any row); jobs' ENV fixed `fa6cff4b` (the first launch
lost PITCH/PLACE and was stopped, its rows deleted); amendment §8 `ca45f192` (16:37, on the advisor's answer, before any of it
was read). Rows 16:33–17:00. A measurement: no game code changed (C3). No correction built (the coordinator: not this round).*

Every claim is [M] measured or [I] inferred. km/h = m/s × 3.6. tS = seconds since the stand. vW = through the water.
Today = his address with `&legTwist=braced&deckHollow=dry`. Outputs in `out/` (`budget`, `pairs`, `refs`, `adv`, `face`,
`control`); reader `tools/phases.py`.

## 0. The answers

1. **The drag is about the same everywhere on the wave; the push is what changes** [M]. Pooled over every standing frame,
   the water's forces take **5–7 km/h per second** at every height on the face (Big 4.9–6.9, Medium 4.5–7.2). The push
   (gravity along the face plus the wave's flow) gives **+8 to +9 km/h/s above 0.2 of the way up the face**, and only
   **+2.7 km/h/s below 0.1**. **Every net loss on Big happens below 0.2 of the face** (−4.0 km/h/s at 0–0.1, −2.3 at 0.1–0.2;
   +2.5 to +3.7 above) [M]. By tS 2 he is at 0.07–0.16 of the face on every bench and stays at the foot [M].
2. **Hull pressure is the largest drag in every phase, friction second, fins third** [M]: after a turn 4.0–5.5, 1.3–1.9 and
   0.4–0.7 km/h/s. Body water, rails, the water's inertia: each ≤ 0.4 km/h/s.
3. **Compress does not lose speed against standing tall on the same straight rides** [M]: Big +0.10 m/s (+0.4 km/h) at tS 4
   (13 pairs, 4 lower), Medium +0.24 m/s (8 pairs, 2 lower). Registered "Compress loses": **no**. Compress rides 0.3–0.9°
   flatter, its hull pressure drag is 3–11 N lower, and **his load does not move** (within 1 cm). In turns Compress keeps as
   much as tall or more (b1 after the turn −6.1 against −7.0 km/h/s).
4. **Against real numbers** [M]: friction in band (1.08–1.15) except on Medium in the first 2 s and the turn (1.35–1.42,
   too big by the rule); pressure short in every phase (0.41–0.83, too small), shortest on the face; the hull's total at
   6 m/s inside the CFD band at the foot (0.18–0.20) and below it on the face (0.12–0.17); fins, body water, inertia, trim in
   band. **The speed:** above Shormann's 5.7 m/s through every Big turn (33–35 km/h), but at the end of the 3 s after the
   turn **too small on b2 Compress (18.1 km/h, 5.0 m/s) and Medium (13.1 km/h, 3.6 m/s against 4.9)**.
5. **The advisor's checks** [M]: the upward-flow correction `ub · sl` is **−0.68 m/s at the stand on Big** (−0.49 Medium),
   −0.57 over tS 0–1, and ~0 at the foot: the game's upward flow is too large by that much where the advisor said. Dp ÷
   (L tan axis) is **0.30–0.42 on the face** (Big tS 0–2) and **0.89–0.93 at the foot** (tS 2–5), against the flat lab's 1.00.
   [I] The pressure's shortfall sits where the upward-flow error sits, as the advisor suspected; not proven.

## 1. Controls [M]

| control | result |
| --- | --- |
| C1 T's s rows = 3.9c's D rows | 42,535 of 42,535 rows equal (b1, m8 seeds 1–3; b2 seed 1). So 3.9c's D b1 turns are used |
| C2 the budget closes | \|R\|/Mg median 0.0007, q90 0.0015 (70,085 steps); per-ride residual median 0.000–0.001 m/s in every phase |
| C3 no game code | `git diff 472bfeeb -- src scripts` empty |

## 2. The budget by phase (km/h per second, mean over rides; `out/budget.out` has N and every term)

Drive = slope + wch. "other" = bed, froth and suction (a few rides; median 0 N).

| bench, group | phase | n | vW km/h start→end | net | drive | hull pressure | friction | fins | body | other | rider's motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Big, all | the stand (1.2 s) | 18–36 | 13.2→18.9 | +4.3 | +8.1 | −1.8 | −0.8 | −0.3 | −0.3 | −0.1 | −0.3 |
| Big tall straight | tS 0–2 | 18 | 19.2→34.8 | +4.0 | +9.5 | −2.4 | −1.5 | −0.6 | 0.0 | −0.9 | 0.0 |
| | tS 2–5 | 13 | 36.9→19.9 | −5.3 | +1.0 | −3.5 | −2.0 | −0.7 | 0.0 | −0.1 | 0.0 |
| Big Compress straight (= his way) | tS 0–2 | 18 | 19.2→34.9 | +4.5 | +9.7 | −2.1 | −1.5 | −0.6 | −0.1 | −1.2 | +0.5 |
| | tS 2–5 | 13 | 37.3→21.1 | −4.9 | +1.5 | −3.5 | −2.1 | −0.8 | −0.1 | 0.0 | 0.0 |
| b1 tall turns (3.9c D) | turn tS 1–2 | 34 | 28.5→36.4 | +3.7 | +9.0 | −2.8 | −1.8 | −0.7 | 0.0 | −0.7 | +0.7 |
| | after tS 2–5 | 24 | 36.6→21.7 | −7.0 | +2.2 | −4.7 | −1.8 | −0.7 | 0.0 | −0.1 | −2.0 |
| b1 Compress turns (3.9c D) | turn | 32 | 28.3→36.1 | +4.5 | +10.9 | −2.7 | −2.0 | −0.8 | −0.2 | −1.0 | +0.3 |
| | after | 25 | 35.9→22.6 | −6.1 | +1.9 | −4.1 | −1.8 | −0.7 | −0.4 | −0.1 | −0.9 |
| b1 his-way turns | turn | 32 | 28.3→36.1 | +5.3 | +10.5 | −2.4 | −2.1 | −0.8 | 0.0 | −1.2 | +1.2 |
| | after | 24 | 36.5→22.6 | −5.8 | +2.0 | −4.0 | −1.9 | −0.7 | −0.3 | −0.2 | −0.8 |
| b2 tall turns | turn tS 1–3 | 34 | 28.5→30.5 | +0.9 | +7.0 | −3.7 | −1.7 | −0.7 | 0.0 | −0.5 | +0.5 |
| | after tS 3–6 (1.1 s before falls) | 12 | 30.8→21.6 | −10.3 | −0.9 | −5.1 | −1.5 | −0.4 | 0.0 | 0.0 | −2.4 |
| b2 Compress turns | turn | 32 | 28.3→31.6 | +1.3 | +8.3 | −3.3 | −1.9 | −0.8 | −0.3 | −0.7 | −0.1 |
| | after (1.5 s) | 15 | 31.7→18.1 | −8.1 | −0.2 | −5.5 | −1.3 | −0.4 | −0.4 | 0.0 | −0.5 |
| Medium, all | the stand | 13–26 | 13.1→15.9 | +4.2 | +9.8 | −2.6 | −0.9 | −0.2 | −0.7 | −0.3 | −0.4 |
| Medium tall straight | tS 0–2 | 13 | 15.6→24.1 | +0.5 | +7.6 | −4.3 | −1.4 | −0.4 | −0.6 | −0.6 | +0.2 |
| | tS 2–5 | 10 | 25.9→10.4 | −5.2 | +1.9 | −6.0 | −1.1 | −0.3 | 0.0 | −0.3 | +0.5 |
| Medium Compress straight | tS 0–2 | 13 | 15.6→17.4 | −0.4 | +6.5 | −3.8 | −1.4 | −0.4 | −0.6 | −1.0 | +0.3 |
| | tS 2–5 | 9 | 27.3→11.4 | −5.1 | +2.2 | −5.6 | −1.1 | −0.3 | −0.3 | 0.0 | 0.0 |
| Medium his-way turns | turn | 20 | 23.3→26.0 | −1.5 | +5.0 | −3.9 | −1.8 | −0.6 | 0.0 | −0.4 | +0.1 |
| | after | 18 | 27.0→13.1 | −5.1 | +1.5 | −4.9 | −1.2 | −0.3 | −0.1 | 0.0 | −0.2 |

- [M] The water's inertia (added mass, radiation) and the rails are ≤ 0.2 km/h/s in every phase; buoyancy along the track
  ≤ 0.2.
- [M] The drags barely change between phases (6–8 km/h/s together); the drive falls from +7 to +11 on the face to −1 to +2
  at the foot. The loss after standing and after a turn is the drive going away, not a drag growing.
- [M] Medium's first 2 s are flat (+0.5 tall, −0.4 Compress): the drive is smaller than on Big (+6.5–7.6 against 9.5) and
  the pressure larger (3.8–4.3 against 2.1–2.4) at a slower board (atk 9–10° against 6–7°).
- The stand phase is the same in every group (the scripts differ from 0.2 s after the stand).

## 3. Tall against Compress, same straight rides (`out/pairs.out`; paired medians, Compress − tall)

| | Big (18 pairs) | Medium (12–13 pairs) |
| --- | --- | --- |
| vW at tS 1 / 2 / 3 / 4 / 5 | −0.3 / +0.2 / +0.3 / **+0.4** / +0.4 km/h | −1.0 / +0.9 / 0.0 / **+0.9** / −0.4 km/h (3–10 pairs) |
| trim: atk, pitch (tS 0.2–5) | −0.27°, −0.16° | −0.91°, −0.63° |
| his place: weight line, feet's centre, hull pressure's centre | −0.007, −0.006, −0.006 m (levels −0.26 to −0.27 m from the middle) | +0.001, −0.001, −0.004 m |
| hull pressure over tS 0.2–5 | +0.22 m/s kept (3.6 N less drag) | +0.34 m/s (10.6 N less) |
| gravity along the face | −0.05 m/s (1.3 N) | −0.13 m/s (2.9 N) |
| water on the body | 0 | −0.11 m/s (2.5 N; tS 2–5: 4.9 N, the slow board at the foot) |

- [M] By the registered rule **Compress does not lose** (needs ≥ 0.3 m/s lower at tS 4 with two thirds lower). It gains a
  little through a flatter trim; the place is unchanged (agrees with the advisor and 3.8y).
- [M] On Big, his way (`hisway`, trim forward until 4.4 m/s) equals Compress straight: he is past 4.4 m/s from the stand.
- Prediction "Compress loses ≤ 0.3 m/s" (p 0.55) ✓; "hull pressure the term" ✓ in sign, but as a gain; "deeper trim" ✗
  (flatter).

## 4. Against real numbers (`out/refs.out`; medians over rides, frames at vW ≥ 3 m/s)

| term | Big face (tS 0–2, turns) | Big foot (tS 2–5, after) | Medium face | Medium foot | verdict |
| --- | --- | --- | --- | --- | --- |
| friction ÷ ITTC | 1.12–1.15 | 1.08–1.19 | **1.35–1.42** | 1.10–1.17 | in band, but **too big on Medium's face** [M] |
| (pressure + buoyancy) ÷ (load tan atk) | 0.41–0.63 | 0.72–0.83 | 0.54–0.65 | 0.77–0.78 | **too small everywhere**, most on the face [M] |
| hull total ÷ load, 5.5–6.5 m/s | 0.12–0.17 | 0.19–0.20 | 0.14–0.16 | 0.18–0.19 | in the CFD band at the foot; below it on the face [M] |
| fins ÷ reference | 1.12–1.25 | 0.90–1.16 | 1.11–1.26 | 0.95 | in band |
| body water | 0 N | ≤ 6.5 N | 0 | ≤ 3.5 N | in band |
| inertia ÷ hull | ≤ 0.02 | 0 | ≤ 0.01 | 0 | in band |
| axis − band top / − band low | −2.4 to +0.2 / +0.4 to +3.1° | −2.5 to −0.7 / +0.1 to +1.8° | | | inside |
| **speed through the turn** (median vW) | 33–35 km/h (b1, b2) | | 22.9 km/h | | above Shormann's 20.5–22.3 [M] |
| **speed 3 s after the turn** | | b1 21.7–22.6, b2 tall 21.6, **b2 Compress 18.1** | | **13.1** | **too small: b2 Compress (< 20.5) and Medium (< 17.6 km/h)** [M] |

- [I] Nothing in the drag is too big except friction on Medium's face (1.35–1.42; 3.9c saw the bore water there). Lowering
  the hull's drag below Savitsky or the CFD band has no source (the advisor).

## 5. The advisor's checks (§8 amendment; `out/adv.out`, `out/face.out`) [M unless marked]

- **A1** Dp ÷ (L tan axis): Big face 0.30–0.42 (tS 0–1: 0.30–0.32), the turn 0.60–0.76, the foot 0.89–0.93; Medium face
  0.57–0.74, foot 0.89–0.92. Against the lab's 1.00.
- **A2** `ub · sl`: Big −0.68 m/s at the stand [q25–q75 −0.75 to −0.57] (w[1] +1.86), −0.57 over tS 0–1, −0.39 to −0.41
  over tS 0–2, −0.13 to −0.25 in the turn, 0.00 at the foot. Medium −0.49 at the stand, −0.33 over tS 0–1. So the game's
  upward flow is too large by 0.5–0.7 m/s at the stand (the advisor: about 0.7 on Big).
- [I] A1 and A2 move together: the pressure is shortest where the upward flow is most wrong and near 0.9 where it is right.
- **A3** the height on the face (0 trough, 1 crest), medians: the stand 0.78 (Big) / 0.71 (Medium); tS 1 0.53–0.56 /
  0.35–0.37; tS 2 0.12–0.16 / 0.07–0.10; tS 3–5 0.01–0.18 / 0.00–0.06. Pooled budget by height:

  | height | Big: share of frames, net, drive, drag (km/h/s) | Medium | b2 |
  | --- | --- | --- | --- |
  | 0–0.1 | 0.29, **−4.0**, +2.7, −6.5 | 0.47, **−4.4**, +2.7, −7.2 | 0.19, **−4.0**, +3.4, −7.1 |
  | 0.1–0.2 | 0.11, **−2.3**, +4.8, −6.9 | 0.08, +0.1, +6.5, −6.7 | 0.14, **−3.3**, +3.9, −6.8 |
  | 0.2–0.4 | 0.18, +2.5, +8.3, −6.1 | 0.21, **−3.7**, +3.1, −6.3 | 0.18, +3.1, +9.3, −6.7 |
  | 0.4–0.6 | 0.16, +3.7, +8.1, −4.9 | 0.10, +5.3, +7.7, −4.5 | 0.18, +4.3, +8.6, −4.8 |
  | 0.6–1.0 | 0.26, +3.4, +8.0, −5.0 | 0.15, +2.4, +8.3, −6.8 | 0.31, +3.4, +8.0, −5.0 |

  The "share of all the speed lost" column in `out/face.out` sums negative steps and is dominated by per-step jitter; the net
  rate above is the reading.

## 6. For Vicente

- The water does not hold him back more than a real board. Its pull is about the same everywhere: 5 to 7 km/h every second.
- What changes is the push. High on the wave the wave pushes him 8 to 9 km/h every second. At the bottom it pushes only
  about 3. He gets to the bottom about 2 seconds after he stands, and he stays there.
- So he loses speed at the bottom of the wave: about 4 to 5 km/h every second, from about 37 km/h down to about 20 km/h
  on the big waves, and to about 13 km/h on the medium ones.
- Compress does not cost speed. On the same waves, Compress keeps the same speed as standing tall, even about 0.4 km/h more.
  He does not move back on the board in Compress.
- The biggest pull is the water pressing under the board, then the rubbing of the water on it, then the fins. All three are
  about right for a real board. The rubbing is a bit too big only on medium waves, in the first 2 seconds.
- The water-physics advisor found a possible error: the water under the board rises too fast high on the wave. I measured
  it: about 2.5 km/h too fast when he stands. Fixing it may make him a little slower there, not faster.
- To keep speed, a real surfer stays higher on the face. That is the wave and his line, not the drag.

## 7. What is not done

- No correction (the coordinator: the supported ones either slow him, the flow fix, or already exist, `?stanceFwd`).
- Tall against Compress in turns is by group, not by pair (3.9c's D rows; not registered as a pair read).
- b2's after-turn windows end early (falls; 1.1–1.5 s of 3 s).
- The friction on Medium's face (1.35–1.42) is not traced (3.9c: the bore water).

## 8. Edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

- The speed section: add 3.9f: the drag is in band and about constant over the face (5–7 km/h/s); the loss is the drive
  falling at the wave's foot (below 0.2 of the face); Compress costs nothing on straight rides and does not move his load;
  the upward flow is 0.5–0.7 m/s too large at the stand and the pressure ratio is shortest there.
- No function or line it names moved (`src/` unchanged).

## 9. Where everything is

- This folder: `PLAN.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/` (`phases.py`, `budget.py`, `q3.py`,
  `rows.py`, `queue.py`, `build.sh`), `out/`.
- Scratch `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39f/`:
  `runs/{b1,m8,b2}/T/`, `bin/` (built from `71487c75`), `logs/`, `queue.log`.
- Recompute: `python3 -I tools/phases.py control|budget|pairs|refs|adv|face`.

## 10. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-04, written from 17:03 UTC, committed from a scratch worktree (the app's guard).*

**Verdict: accepted as measured; no correction (as instructed).**
- The drag is about steady over the wave (5–7 km/h per second) and in band.
- He loses speed because he reaches the wave's foot about 2 s after standing, where the drive falls from 8–9 to about 3 km/h per second.
- Compress costs nothing on straight rides.
- The water's upward flow is 0.5–0.7 m/s too large at the stand, as the advisor found (knowledge base `94b19159`).

**What I checked:** Compress minus tall at tS 4, through the water, on 3.9c's D rows (Big), gives +0.10 m/s over 13 pairs, 4 lower. It
agrees with the README exactly.

**His calls, from this:**
- **Should the surfer, or the bots' line, climb back up the face after a turn?** That is movement work, and it is the main lever.
- **Should the waves get steeper faces for tube-like speed?** That is wave work, which is paused on his word.
- **Should the upward-flow fix be built behind a switch?** It is physical, but it makes the face slower.

— Claude (*coordinator, surfer track*), 2026-12-04
