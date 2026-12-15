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

## Added at 20:58 UTC: which push brings the lean back, and a prediction for the felt lean

*Read on saved rides, no ride. The felt lean's own numbers below were worked out at 20:54 UTC, before any of its rides was on disk, and I had
opened none of them when I wrote this. Readers:
[coordinator-letgo.py](review/coordinator-letgo.py), [coordinator-arms.py](review/coordinator-arms.py), and two new modes of
[coordinator-picture.ts](review/coordinator-picture.ts).*

**Two small pushes brought the riders back when the bot let go of the stick (6 of 7, §5.2 of the README): about 2° of the ankle and about
11 N·m of the trunk, for a quarter of a second. The felt lean would give almost the same two pushes at almost the same moment.**

| After the let-go, less the plain twin [M] | Ankle's rest | Trunk | Lean | Heading, into the turn |
| --- | --- | --- | --- | --- |
| +0.05 s | −0.022 rad | +8 N·m | 0.0° | 0.0° |
| +0.15 s | −0.036 | +12 | −0.5° | +0.7° |
| +0.25 s | −0.034 | +12 | −2.5° | +1.8° |
| +0.40 s | −0.019 | +2 | −9.0° | +1.0° |

*A lower rest presses the inside rail and stands the body up against the deck. The let-go comes 0.07 s after z. Medians of 10 or 11 pairs.*

| On the 12 climbs' leans that fell, from z [C] | F1 (`deep`): ankle, trunk | F2 (`turn`): ankle, trunk |
| --- | --- | --- |
| −0.20 s | 0.00 rad, −1 N·m | **+0.025**, −8 |
| +0.10 s | −0.017, +5 | −0.013, +4 |
| +0.20 s | −0.033, +12 | −0.025, +9 |
| +0.30 s | −0.043, +17 | −0.033, +12 |
| +0.40 s | −0.075, +23 | −0.056, +17 |

*The last miss at each arm's own weight, through today's gains, on rides that did not have it. It is the first push, not the ride.*

On the 11 leans that came back F1 would press by 0.01 to 0.02 rad, a third as much.

**What I expect, so that it can be wrong:**
1. **F1 takes away more than half of the run-aways** on T2 and the climbs. If it doesn't, the size of these two pushes is not what saves
   the rider, and the let-go's other change is: it also stops asking for the lean.
2. **F1's saved leans stay deep.** The stick is still held, so the body goes back toward the 50° asked and not under 30°. Some may run away
   later in the same turn.
3. **F2 turns sooner and saves less than F1.** Before z it eases the ankle by 0.02 to 0.06 rad, which lets the rider in faster. After z it
   presses three quarters as hard.

**Two other ideas, closed on paper:**
- **Settings made for the rail the board is really on.** The balance's settings are made for at most 12° of rail. On paper, in Compress at
  8 to 10 m/s, they leave a swing of 1.3 to 1.7 Hz almost undamped at 30° of rail (a damping of 0.00 to 0.20) and growing at 40° (−0.21 to
  −0.04). Settings made at that rail damp it well at 8 and 9 m/s (0.65 to 0.74). But on the leans that fell they would ease the ankle
  by 0.5 to 1.4 rad from z on, which is the wrong way: their aim holds the deck at 24 to 31° (README §3.6) where today's holds 37°. Their
  gains alone press at first (−0.14 at z) and ease from z + 0.2 s. I read this as the reason the caps of 16° and 20° fell more (3.9q
  phase 3) [inferred].
- **Learning the missing push where it acts** (a moment on the hull and one on the body, in place of the ankle's slow correction, with the
  aim moved to match). It reads the falling lean about as well as F1 (a miss of 4 to 9°/s against 17). On paper at 30° of rail it makes
  the slow swing grow at 9 m/s and leaves a quarter of its damping at 10 m/s, where F1 keeps 0.8 to 0.9 of it (the builder's paper.txt).
  This was a scratch tool and is not kept.

**What it means for leaning further.** The two lean arms' extra falls are mostly run-aways [M: the eight drives, 240 rides an arm]:

| | Balance falls | Of them run-aways |
| --- | --- | --- |
| today | 46 | 21 |
| `moment` | 83 | 51 |
| `height` | 112 | 76 |

So if F1 holds, `moment` with F1 is worth one more ride: it turned 4.9° further at 1.5 s, and most of what it lost is the kind of fall F1
is for. Not before.

## Added at 21:08 UTC: the other balance falls, and what the felt lean should not fix

*Read on the same saved rides ([coordinator-falls.py](review/coordinator-falls.py); the belief and the pushes by a scratch replay). I had
still opened no ride of the felt lean.*

**19 of today's 46 balance falls are run-aways by the registered count. The other 27 are three more kinds** [M: the eight drives, seeds 1
to 5]:

| Kind | How I sorted it | Falls |
| --- | --- | --- |
| Run-away | the body leans 35° or more half a second before | 19 |
| **Quick topple** | not a run-away, and the lean grows by 25° or more in the last half second | 10, on 6 waves (8 of the 10 on seed 3) |
| Slow board | under 7.5 m/s through the water 0.2 s before | 10 |
| The rest | a growing swing, or the board drops away from the feet | 7 |

**The quick topple is the same misreading, only faster.** It comes at 8 to 10.7 m/s. On four climbs I followed step by step, the deck
first rolls back from 16 to 24° down to 3 to 11° and the board turns the wrong way for a moment. Then the body falls in. On seven
climbs, those four and three of the rest (medians) [M, C]:

| Before the fall | Lean | Deck | Its rate, true | Believed | F1's push |
| --- | --- | --- | --- | --- | --- |
| −0.50 s | 22° | 12° | 25°/s | 20°/s | none |
| −0.30 s | 28° | 20° | 72°/s | 57°/s | none |
| −0.15 s | 39° | 35° | 109°/s | 53°/s | −0.044 rad |
| −0.05 s | 50° | 42° | 129°/s | 72°/s | −0.072 rad |

**So I add two predictions:**
4. **F1 does not save the quick topples.** Its push starts about 0.15 s before the fall.
5. **F2 may add some.** From 0.7 to 0.45 s before the fall it would ease the ankle by 0.02 to 0.08 rad, on top of the 0.05 to 0.12 rad the
   balance already eases by.

**A third idea closed on paper: the load under the feet.** The picture takes the rider's weight as constant, and in these turns the push
under the feet swings between about 0.5 and 1.5 times it. I told the replay the measured load (on the body's weight, on the hull's push, and on
both). The falling leans' miss goes from 17°/s to 35 to 77°/s. The ordinary turn gains a little from the hull's part (18.0 to 15.8°/s).
