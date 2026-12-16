# Order: the balance that knows the water (`?waterPicture=on`)

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 23:48 UTC. Model and effort: **Opus, high**. The design is settled and ridden on a bench; the work is a careful
port into the game's balance with an exact check, a cost limit and an unseen test. Branch `claude/water-picture`, from `claude/stability-today` 630905501 (Vicente's b4a0dd21 plus the report on today's
address). The bench folder `../recorded-sea/` is copied in from `claude/recorded-sea` 4416bdae9 and compiles on this branch.*

## 1. What Vicente asked

> "compress balance and turning speed need work" (2026-12-15)

> "I just want the surf balance work, it should be the priority for you. [...] Balance with compress turns, speed loss. This needs to be solved and tested by you and me" (2026-12-13, rule 20)

Every round is judged on both, falls and turning. Nothing is traded in silence.

## 2. What is known

- **The cause** ([pause/README.md](../recorded-sea/pause/README.md)): the balance works with a straight-line picture of the board, read at 12° of rail. On a rolled board the water answers the slide, the turn and the
  roll's rate differently: what one degree of slide does to the body's lean goes from 149 °/s² flat to about 0 at 40° of roll and turns round after it. So the balance is wrong where a Compress turn lives.
- **The cure** ([SEARCH.md](../recorded-sea/SEARCH.md), section 9): one law of 26 terms of the balance's own ten states and the speed, fitted to what the picture misses in one tick. On rides it
  never saw, the miss of the lean's rate 0.1 s ahead goes from 28 to 11 °/s.
- **Ridden** on five recorded seas, 240 rides in Compress (`Ga35`, against today): balance falls 46 → 19, run-aways 19 → 4, rides that last 8 s 16 → 30. The board is 3.8° further round after 1 s and 5.6° after 1.5 s of a
  1 s turn, and the first 5° come 0.11 s sooner. **It costs the end of a long turn:** 1 s after a 2 s stick the board is 9° less round.
- **In the normal stance it did harm,** so there the rider keeps today's balance (`Ga35c`: in Compress as `Ga35`, in the normal stance as today).
- **Tried and closed:** a table by the roll alone (15 falls against 3), gains made again for where the board is (`Gh`, falls more), an ask that deepens as the board slows, a refit of the law, today's balance asked for a smaller lean.

## 3. What to build

**`?waterPicture=on`** (`AttachedRiderOptions.waterPicture?: 'on' | 'deep'`), off by default, wired as `fastRail` is (PhysicalMode, RideSession, SurfZoneRunner, SurfZoneSimulation, main's online pins). `on` asks for 35° at most,
`deep` for 40°. Add the key to `RIDER_KEYS` in `scripts/stability-ride.ts`.

The bench's own code is the definition: `../recorded-sea/policy.ts` (`stance`, `cap`) and `curved.ts` (`law`, `regain: 'aim'`), with the settings `W35` (`Ga35c` with `held`):

1. **A second controller beside today's,** with today's weights of this rider plus `twistLegs: 'braced'` (as `?twistPicture=on` gives).
2. **The law** (`terms`, `missing`; the weights in [pause/law1.json](../recorded-sea/pause/law1.json)) is added to the second one's filter step, to its forecast over the six ticks, and to its aim (the steady turn under the law,
   solved at the lean asked itself, without the tangent's factor).
3. **Its gains are made again** by the balance's own rule and costs for the picture plus the law's slope at the aim.
4. **The lean it is asked is held to 35°** (`deep`: 40°), after the pace's easing. The stick's own map and the pace don't change.
5. **Both run on every tick.** The command sent is today's up to 0.05 m of the body's depth, the new one's from 0.19 m, and between them a straight mix. Both are told the command that was sent.
   **The share is over 0 only while a stance is held** (`heldDepth` over 0: Crouch, Compress, Snap), and after it is let go until the body is back over 0.05 m. *Corrected at 23:51 UTC:* in the normal stance the
   knees give under load and pass 0.05 m for a moment, and the new balance then came in for a few steps in mid-turn; one wave fell at 1.6 s on both sides for it. This is `held` in `policy.ts`, and the settings to
   equal are now **`W35`** (`Ga35c` with `held`).
6. **Everything that reads the balance** (the bar, the felt lean, the edge look-ahead) goes on reading today's controller, whose forecast and raw command are mixed the same way while the share is over 0. Name in the hand-back
   every reader you found and what it sees.

Put the law in a module of its own with a small interface (a state and a speed in, what the picture leaves out and its slope back), and its weights in a data file that says where they come from. Keep today's path untouched:
no branch inside it that the switch doesn't need.

**Don't change:** the costs, the filter's gains, the length of the forecast, the lean's pace, the legs, the ankle's range, the water, anything drawn. If one of them seems to need it, say so and stop.

## 4. The checks, in this order

| | Check | It passes if |
| --- | --- | --- |
| C0 | Switch off | the game's balance is today's byte for byte: the locked gains, the physics tests, and the 26 rides of the stability report's quick run equal the baseline's in every field |
| C1 | The port against the bench | on recorded seas 1 and 4, T1, T2, C, N, K and S: the switch on gives `W35`'s rides, and in the normal stance (N) today's, in every field. Without any shortcut they must be equal in every field. With a shortcut (C2) the same end, cause and class on every ride, or every ride that differs named |
| C2 | The cost | the second controller, the law and the gains together add at most **0.10 ms** a tick (median) and 0.25 ms (95 %) on this machine, measured in the game's own loop. The bench's plain version adds about 0.5 ms. Ultra has about 0.3 ms left of its frame at 60 fps, so this is a hard line. The aim and the gains depend only on the speed, the depth, the lean and the twist asked: a solver that starts from its last answer, or a table filled as it is used, are both fine. Say what it costs at start-up too |
| C3 | Left and right | the mirrored state gives the mirrored command to 1e-9 |
| C4 | Nothing breaks | no NaN and no unbounded aim for any lean to 50°, any speed from 3 to 16 m/s, any depth to 0.45 m. Where the law has no steady turn, the picture's own aim, as in the bench |

Unit tests for C0, C3, C4, the law's terms against the bench's, and the mix at depths 0, 0.05, 0.12, 0.19 and 0.30.

**Checkpoint 1: commit, push, hand back** with C0 to C4. Ride nothing else before I have read it.

## 5. After checkpoint 1: the unseen test

Seas 6 to 10, never read by anyone, recorded for this. Arms: today, `on`, `deep`. Groups T1, T2, C, N, K, S as on the bench. Every row once. **The lines, written now:**

1. **Falls in Compress** (T1, T2, C): balance falls at most two thirds of today's, run-aways at most half, falls before 2 s and rides that last 8 s no worse by more than 3.
2. **The turn:** on 1 s turns the heading at +1.0 and +1.5 s and 1 s after the stick is let go no less than today's, and further on two thirds of the pairs. On 2 s turns the same at +1.0 and +1.5 s.
3. **Told first beside the lines:** the heading 1 s after a 2 s turn. I expect 5 to 15° less with `on`, and 0 to 15° more with `deep`.
4. **Speed:** the median within 0.2 m/s of today's at +2.0 and +3.0 s.
5. **The normal stance:** today's rides in every field. **Crouch:** no more than 1 extra fall.
6. **`deep`** is for Vicente to compare. It passes nothing by itself: on the first five seas it ran away as often as today.

Then the **stability report, full,** with the switch on against the baseline. Every regression by the report's rule is listed with its reason. Then the long suites `SurfZoneRunner`, `SurfZoneSimulation` and the physics folder.

**Checkpoint 2:** hand back with the answer first.

## 6. House rules

- **Game processes:** five in all for this track, shared with the coordinator. Until checkpoint 1 start at most **two** at a time (a replayed sea, a quick run and a stability run each count as one).
- **Where the raw rides are** and how to build the bench: the note `BENCH.md` in your scratch folder, not in the repository.
- No server, no browser, nothing on port 5193, no `?sound`. No pull request. Never switch branches, stash or reset; never `git add -A`; don't commit `node_modules` (a link here).
- Before every commit the staged diff must hold no local path and no account name (the grep in `BENCH.md` prints 0). Push with `git push origin "HEAD:refs/heads/claude/water-picture"` and check `git ls-remote`.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Run `date -u` before you write a time. Say "the rider"; Vicente is "Vicente".
- **Living docs:** list in the hand-back the edits that *How the Surfer Moves*, the handoff and the pickup need. Don't make them.
- Numbers come with their rides, sea, time and frame. If a check fails, say so first.
