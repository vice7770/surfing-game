# Review: round B, checkpoint 1 (the deep turn that runs away)

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 20:18 UTC. Read: [README.md](README.md) at 05e8b68f,
[BRIEF.md](BRIEF.md), and the raw rows with my own loader (no code shared). **[M]** measured, **[C]** computed from saved rows, no
ride.*

**Verdict: the diagnosis is accepted. None of the three designs is built.** My check of the rows found a better-founded one: the
balance misreads how fast the body is leaning, and only in the leans that fall. It goes to a new round, `claude/felt-lean`.

## What I checked [M]

| Claim | My count |
| --- | --- |
| Falls by class and deep leans, seeds 1 to 5 | the same: T2 18 balance falls, the climbs 24; leans 21 that fell first, 28 that came back |
| Deep leans on seeds 6 to 10 | the same: 27 and 28 |
| The lean's rate as a sign | the same: 20 of 21 and 16 of 28; on the new seeds 25 of 27 and 14 of 28 |
| The held sign fails on seeds 6 to 10 | it does: 12 of 18 and 6 of 22 (the README has 23) |
| The let-go probe | the same: 11 let-gos, 6 of 7 falling leans come back; balance falls 16 to 12 |
| `fastRail=early` on the 2 s turn | the same: balance falls 18 to 9, run-aways 7 to 1, 4.9° less heading 1 s after the release (35 pairs) |

- **Two things to add on `early`:** 1 s after the release its board is 0.21 m/s faster (35 pairs). On the 1 s turn it costs 0.7° (44
  pairs).
- **The hull's limit is not new.** Step 3.4i (2026-11-17) found the ankle and the hull in series, and the hull soft: its roll
  stiffness was gone by 15 to 20° of heel on a still-water test. This round measures it at speed, on today's board.

## What I found beside it

**1. The let-go saved those leans with very little.** On the six saved pairs the ask goes away, but the ankle's command is only 0.02
to 0.04 rad further toward standing the body up, from 0.1 to 0.4 s after the deck passes 30° [M]. Until 0.3 s the deck is within 1° of
the falling twin's. So a small, early press was enough.

**2. The balance does not know that the lean is still running** (the climbs of seeds 1 to 5, its logged estimate of "now" against the
body) [M]:

| After the deck passes 30° | Falls: the body's lean rate | what the balance believes | Come-backs: the body | the balance believes |
| --- | --- | --- | --- | --- |
| 0.0 s | 54°/s | 41 | 31 | 32 |
| 0.1 s | 57 | 41 | 40 | 33 |
| 0.2 s | 55 | 36 | 28 | 28 |
| 0.3 s | 52 | 31 | 24 | 22 |
| 0.4 s | 56 | 28 | 25 | 17 |

- Its senses are 0.1 s old. It runs its picture forward to now, and the picture expects the turn and the hull to catch the body. In a
  run-away they don't.
- The misreading starts 0.8 s before the fall (12°/s) and grows to 30°/s.
- **It does not explain the other balance falls.** There it passes 30°/s only in the last 0.2 s.

**3. Had it known the truth, it would have pressed at the right moments, on the right leans** [C: its own gains, at the logged
moments]: 0.03 rad more at 0 to 0.2 s, 0.06 at 0.3 s and 0.10 at 0.4 s in the falls. In the come-backs 0.01 or less from the crossing on. That
is about the let-go's dose, with no sign to choose and the good turns left alone.

**4. It can know, from its own senses.** The miss lasts: what surprised it 0.1 s ago is still true now. Carrying that surprise forward
takes the misreading in the falls from 10 to 30°/s down to 4 to 5°/s, and presses 0.02, 0.03 and 0.05 rad more at 0.1, 0.2 and 0.3 s
[C].

**5. In an ordinary turn it errs the other way.** From 0.7 to 1.5 s after the stick goes over, 50° of lean is asked and the body is at
19 to 31°. Over that time the balance believes the body leans in 8 to 28°/s faster than it does, and holds it back [M, 24 rides]. So the
same correction may also deepen the turn.

*Points 3 to 5 are computed on the first tick. In a ride the correction changes what follows. Only the bench can say whether it helps.*

## The three designs

- **A, the let-go: not built.** Its key flags half of the good deep leans on both sets of seeds. It also lets go of the lean while the
  player still holds the stick, and Vicente's rule is that the movement follows the stick.
- **B, the measured rows only deep on the rail: waits.** It keeps about half of what `early` saves. It comes back if the felt lean fails.
- **C, the legs: not built.** An association only, as the builder says.
- **`fastRail=early` rides beside the new arms** on all eight drives, and for the first time on the climbs.

## Answers to the builder's calls

1. **The first pass line** counts the registered wording, with the last crossing at 8 m/s or more: 18 today (19 less the one at
   6.3 m/s). A slow roll-over later counts in the falls line.
2. **The peak turn rate** is read on rides that stand in both arms 1 s after the release.
3. **The ankle's ruling** stays as it is: no push added to the ankle from outside the balance. The felt lean changes what the balance
   believes. Its gains, its aim and the ankle's range stay as they are, which is the kind of change `fastRail` was.

**Round B closes here.** Its edits for How the Surfer Moves (README §8) are mine to make.

## Added at 20:41 UTC: why the balance misreads the lean

*Measured on the same saved climbs (seeds 1 to 5, 60 rides, 8,303 ticks), no ride. Reader:
[coordinator-lean-cause.py](review/coordinator-lean-cause.py), with the balance's own picture from
[coordinator-picture.ts](review/coordinator-picture.ts).*

**The three pushes on the body are large and cancel almost exactly. The balance's picture cancels them too, up to about 35° of lean.
Past that it adds a push that stands the body up, and the ride has none.**

| The body's lean | The ride: gravity | the turn | the ankle | left over | The picture at the same moment, left over |
| --- | --- | --- | --- | --- | --- |
| 10–15° | +81 | −46 | −41 | −1 | −7 |
| 20–25° | +155 | −100 | −59 | +1 | −1 |
| 30–35° | +215 | −144 | −73 | 0 | −8 |
| 35–40° | +237 | −163 | −74 | −1 | −15 |
| 40–45° | +269 | −190 | −78 | −2 | −31 |
| 45–50° | +276 | −192 | −84 | −3 | −36 |
| 50–55° | +298 | −207 | −90 | −2 | −50 |

*N·m about the body's own mass centre, + tips it further into the lean. Medians [M]; the picture's column is computed at the ride's true
state [C].*

- **The cause is the picture's simplified geometry.** It is built for small angles: it counts the turn's push at its whole lever however
  far the body leans. At 45° the real lever is 30 % shorter.
- **The same error counts almost twice as much in Compress.** 1 N·m held for the senses' 0.1 s changes the lean's rate by 0.74°/s with
  the body at Compress's height and by 0.40°/s standing tall [C: the balance's own model, 9 to 10 m/s, 12° of rail]. The low body has
  about half the inertia (4.6 against 8.7 kg·m²).
- **So no table can be good enough.** To keep the misreading under 10°/s in Compress, the leftover must be right within about 13 N·m,
  out of pushes of 100 to 300. That fits what 3.6t, 3.9q and 3.9v found: a better table helps in places [inferred].
- **The exact geometry alone is not the answer either** [C: the filter and its forecast run again on the saved senses]:

| The forecast | Leans that fell (12): the lean rate's miss, its mean size | Leans that came back (11) |
| --- | --- | --- |
| today's | 17.4°/s | 5.5°/s |
| with the exact geometry | 10.5 | 11.6 |
| with its last miss carried forward | 6.9 | 6.2 |
| both | 11.4 | 11.5 |

- **Carrying the last miss is the best of the four.** It needs no table, and it hardly touches the leans that come back. That is what
  `claude/felt-lean` is building.
- **In an ordinary turn it takes away the steady part of the miss** (11.2°/s to 0.5°/s) and not its size (18.0 to 17.6). So expect less
  from it in the first second of a turn than past 30° of lean.
- **Between 10 and 30° of lean** the balance believes its ankle is set 0.4 to 0.9° further into the turn than it is (6 to 13 N·m). Its slow
  correction is holding the picture's leftovers. Nothing is proposed for it here.

**A correction.** My third question to Codex in the consult log read the early miss as the picture's righting or its 12° cap. At the true
state the picture's side force is 84 to 96 % of the ride's at 10 to 55° of deck roll, and its moments close within 8 N·m up to 35°. So
neither of those is the cause.
