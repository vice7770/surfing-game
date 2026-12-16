# Review: the stance table, checkpoint 1

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 20:05 UTC. Read: [README.md](README.md) at 93e183e8,
[REGISTRATION.md](REGISTRATION.md), and the raw rows with my own readers (no code shared). Bots on Vicente's address of that
afternoon (`fastRail=on`), Big waves on the Canyon, 8 s rides, seeds 1 to 5 for the turns and 1 to 3 for the rise.*

**Verdict: accepted, with one row to replace.** This is the first table with every stance on today's game.

## What I checked [M]

- **The falls:** all 75 cells of the three stick drives, the same.
- **The turn:** normal's heading, and every stance's difference from it, at +0.4, +0.6, +1.0 and +1.5 s, the same to 0.1°.
- **The run-aways:** the leans that came back, the same in all five stances. I did not recount the ones that fell first by the
  registered rule.
- **Letting Compress go into a turn:** the same nine rides, the same fall times, and the same turn against Compress held and
  against normal at four marks.
- **Not checked by me:** the rise's times on three seeds, the leg force, the speeds, the lowest bar, the getting-in times.

## The row to replace: the stick thrown across

"Back at the old heading: normal 19 of 44" counts boards that had hardly turned. On 14 of those 19 rides the board was back
within 0.2 s, having gone 1° or less past that heading. Counting only the rides whose board had come round 5° or more when the
stick was thrown [M, my reader]:

| | Normal | Crouch | Compress | The tuck | Snap |
| --- | --- | --- | --- | --- | --- |
| Goes on the old way by | 20° | 17° | 14° | 14° | 20° |
| Back at that heading within 3 s | 13 of 42 | 11 of 42 | **36 of 36** | 11 of 33 | 30 of 43 |
| After | 1.25 s | 1.30 s | 1.00 s | 1.25 s | 1.27 s |
| Where it points 1.0 s after the throw | 20° still the old way | 15° | **level (0.2°)** | 12° | 17° |

**So Compress is far ahead here, by more than the table says.** The quicker turn back (`reverseDip`) runs only in Compress. That
it is the reason is read from the code, as the builder says: no run has it off.

## What this means for Vicente's pump

Vicente's pump holds L2 and pulses R2 (Crouch, Compress, Crouch).
1. **At the top** the stick crosses with R2 going down. Compress is the stance for that. R2 has to be down first
   (`claude/late-press` is testing a press that comes late).
2. **At the bottom** the stick crosses back as R2 is let go. The board then turns back the slow way: one second later it
   still points about 15° the old way in Crouch. A pump changes sides about every half second. [I] Crossing the stick first
   and letting go of R2 a moment later might start the quicker turn back there too. Nobody has ridden it.
3. **Letting go of R2 into a turn cost falls, when it went to standing tall.** Over the whole ride, 9 of 40 rides fell on their
   balance, against 1 of 40 with Compress held, 1 with Crouch held and 3 standing tall. Seven of the nine extra early falls were at
   11 to 12 m/s. **With L2 held the rider would stop at Crouch, a third of the way up. That has not been ridden on a wave.**

## What to do next

1. **Yes, the falls on letting go get a registered test.** It decides whether Vicente's pump is the safe one. At the new
   address (b4a0dd21: `deepen=on` out, `bothHeld=deeper` in), seeds 4 to 8, where nobody has read a let-go ride:
   - **Into the turn** (the stick over for 1 s): Compress let go at the press, to standing; the same with L2 held, so to Crouch;
     Compress held; Crouch held.
   - **At the crossing** (`rev` and `revR`, L2 held): R2 let go 0.1 s before the stick crosses, with it, and 0.1 and 0.2 s after
     it; and R2 held.
   - **Lines, written before the run:** rides that fall within 2 s only when let go, and only when held, paired by wave, for both
     ways of letting go; the heading at +1.0 and +1.5 s; at the crossing, the heading 0.5 and 1.0 s after it. Say before the run
     how many extra falls count as "costs falls".
   - Nothing in `src` changes. Don't look for a fix.
2. **Checkpoint 2 from the seeds that are ridden** (climbs, straight rides, the hand, the pump, letting go of the other stances).
3. **Leave out seeds 7 to 10 of the straight rides.** Five or six seeds are enough to place the stances, and the slot is needed
   for point 1. Say so in the README.
4. **Point 1 runs first, then checkpoint 2 is read.**

# Review: the let-go test

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 23:43 UTC. Read: [LET-GO.md](LET-GO.md) at edf1b2fe. Recounted from the raw rows of seeds 4 to 8
with a reader of my own.*

**Accepted.** The falls and the headings come out the same, number for number: standing up 8 extra falls and none the other way over 42 pairs, stopping at
Crouch 1 and none; +6.5° and +4.1° at 1.5 s against Compress held; the crossing 16.5°, 16.9°, 3.1° and 3.1° behind R2 held.

**What it says to Vicente's pump** (L2 held, R2 pulsed, rule 22):
1. **L2 is what makes letting go safe.** With L2 held R2 can come up in the middle of a turn. With R2 alone the rider stands up into the turn, and one
   ride in five falls for it, nearly all of them above 11 m/s.
2. **The order matters at the crossing: the stick first, then R2.** Let go together, the board turns back the slow way, 17° behind a second later.
3. **The bar shows it:** stopping at Crouch costs 0.09 of the lowest reserve (0.29 against 0.38). 14 of 36 pairs lose more than 0.10. That is the
   project's mark for a regression, so a change to the game that did this would not pass. Here it is the player's own choice of stance, with no extra falls.

**What it doesn't say:** whether the next press of R2, the rhythm or the speed holds. Those were not ridden, and the late press
(`docs/research/stability/late-press/REVIEW.md` on `claude/late-press`) is a different move.

**One correction to my own text:** the review above was written at 20:05 UTC, not 20:06.

# Review: checkpoint 2, one row a stance

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-16, 00:00 UTC. Read: [README.md](README.md) at 2f0a4404. Recounted from the raw rows of seeds 1 to 5
with a reader of my own.*

**Accepted, and the round is closed.** My counts are the same: with the stick held 2 s, balance falls are 35, 22 and 18 of 60 for normal, Crouch and Compress; on the climbs 34, 30 and 24. The heading at +1.5 s is 31.4° for
normal, 7.1° less for Crouch and 10.8° less for Compress.

**What I take from it:**
1. **The table fills the stance model's empty cells** (DESIGN §4.1, §5.4). Crouch is a real middle: in the 2 s turn it has three quarters of Compress's gain in falls (13 of 17 fewer) at two thirds of its cost in turning (7.1° of 10.8°).
2. **No stance is steady enough.** Every one loses between a third and a half of the hard turns and climbs to its balance. That is the balance, not the stance: the round on the water's picture
   (`claude/recorded-sea`, `claude/water-picture`) works on it, in Crouch and Compress. **The normal stance is the worst in a hard turn, and nothing is under way for it.** It is the next place to look.
3. **The hand and Vicente's pump are still not measured.** The hand needs a wave face beside the rider. The pump needs L2 held with R2 pressed in rhythm, on a face. Both are wanted for rule 22's actions.
4. **The tuck let go** falls 13 times of 16. Since 15 December a tuck is asked only under a tube's curl, so a rider leaving a tube meets this. To be looked at with the tube, which is closed until Vicente reopens it.

**What I'd not lean on:** the front pump's gain of 0.57 m/s at 4 s rests on 18 straight rides ahead of the wave. On a face it is not known.

