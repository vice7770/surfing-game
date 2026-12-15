# Round B: the deep turn that runs away

*Work order by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15. Builder: Fable 5.2 at xhigh, because the cause
is open and it touches the balance. Branch `claude/deep-turn`, from `claude/stance-step1` 79aff600. Its `src` is c885add4,
the build Vicente plays.*

## 1. The question

Vicente, 2026-12-15: "compress balance and turning speed need work"; "turning and the balance need more resources".

On Vicente's address, Compress has 42 balance falls in the hard turns I read: 18 with full lock held 2 s (T2) and 24 on the
two climb drives (C), seeds 1 to 5, 60 rides each. **In 21 of them the deck runs away.** With the stick at full and the
lean asked steady at 50°, the body is at 17 to 33° for the second before it. Then the deck goes from about 21° to 64° in
three quarters of a second, and the body passes the 50° asked and goes over.

**But a deep lean is not lost by itself.** On the same rides 49 leans reach 45°: 28 come back under 30°, and 21 fall first.
On the climbs the stick is still at full in both groups. There, from the moment the deck passes 30° (medians):

| After the deck passes 30° | Deck: falls / comes back | Body's lean | Body's lean rate | Turn rate | Rider's push on the rail |
| --- | --- | --- | --- | --- | --- |
| 0.0 s | 30° / 30° | 38° / 38° | **51 / 28°/s** | 28 / 31°/s | 84 / 83 N·m |
| 0.2 s | 42° / 38° | 50° / 44° | 56 / 30°/s | 56 / 47°/s | 100 / 91 |
| 0.4 s | 50° / 42° | 62° / 50° | 59 / 25°/s | 79 / 61°/s | 122 / 94 |
| 0.6 s | 63° / 50° | past 70° / 53° | — / 10°/s | 126 / 65°/s | 120 / 93 |

*These are my own quick readings: 12 leans against 11, nothing registered. My readers are in [`review/`](review/). **Recount
them with your own code before you build on them.** The leans at T2 are muddier, because there the stick is let go at 2 s.*

1. **What keeps the deck rolling past 45° when the ask stops at 50°?** The rider's push grows with the turn's load. Does
   the hull's righting grow as fast? What do the ankle and the balance do at that moment, and what does the balance's
   picture say (its rail is held at 12°)?
2. **What tells the two groups apart, early enough to act on, that the balance can sense?** The lean's rate at 30° of deck
   is my first candidate.
3. **What stops the run-away without giving back the turn?**

## 2. What is already known (check it, don't assume it)

- **3.9z phase 2** (`../rider-water/README.md` §10 and its reviews): on the climbs the board does not slide out. The failing
  up turns start faster (11.3 against 10.3 m/s) and at first lean less.
- **3.9v:** the balance leans the rider in at about 55°/s at 11.4 m/s, against 26°/s at 10.3 m/s. `fastRail` gives it the
  board's measured rail rows from 11.0 m/s up, and cut the fast turn's falls from 44 to 12 of 180. **The run-aways above
  start at about 10.7 m/s, just under where it acts.** The measured rows at lower speeds made turns slower (3.9q phase 5).
- **3.8g:** acting a quarter of a second ahead on the board's edge halved the falls after a 1 s turn, but turned the good
  rides less too. It could not tell which turns needed it.

**The other 21 falls are not this round's target.** Half a second before them the body leans only about 12°. Eleven come at
T2 after the stick is let go, as the board slows to 6 or 7 m/s. Ten come on the climbs at full stick. Count them in every
arm's table. They may not grow. The stalls (about half of all rides) are lost speed, and the falls within 2 s of the stand
are mostly the catch (3.9x). Neither is in this round.

## 3. What was tried

| Tried | What it did | Result |
| --- | --- | --- |
| `rollEdge=keep`, `=ahead`, `edgeAhead` (3.8d, 3.8e, 3.8g) | eases the lean near the board's edge, at once or 0.25 s ahead | half the falls after a 1 s turn, less turn; not served |
| `upTurn=rail`, `speed`, `ceiling` (3.9q phase 2) | asks for less lean in the turn up the face | 22, 17 and 18 falls of 42 against 20 |
| `railCap` 16 and 20 (3.9q phases 3 and 4) | lets the balance's picture tilt past 12° | fell more |
| measured rail rows (3.9q phase 5; `fastRail`, 3.9v) | the board's real response in the picture | `fastRail` is in Vicente's address; below 11 m/s, slower turns |
| `facePicture`, P2 (3.9q phase 22) | the face in the picture | doesn't hold the line; set aside |
| the exits: `exitEarly`, the eased release (3.9d, 3.9e) | the way out of the turn | none passes |
| `leanMetres=moment`, `height` (3.8d; running again on `claude/stance-step1`) | asks Compress for more lean | more turn, and more falls with the deck at 25° or more at the release |

Search the consult log (`claude/the-record`) for more before you propose anything. **An arm is new** only if it acts where
none of these did, or tells the run-aways from the good turns. For each arm, name the nearest earlier one and what differs.

**Ideas to weigh, not a list to build:** a brake that answers only a fast lean at depth; the measured rows used by rail
rather than by speed; the legs giving as the load spikes; an inside hand that presses on the water.

## 4. Phase 1: the diagnosis, then a checkpoint

1. **Saved rides first:** `<scratch>/39z/p2/runs/{T/on/T1,T/on/T2,C/on}` (every row kind). Read them; never write there. The
   lean arms' rows land in `<scratch>/ss1/runs`. Leave them alone until that round has handed back.
2. **The roll ledger** from 0.3 s before the deck passes 30° until the fall or the return: the hull by term, the rider's push
   split into load and lever, the ankle, the command and its limits, and the balance's picture beside the real board.
3. **The sign:** every candidate read at the 30° crossing and 0.1 s later. Give how many of the 21 it catches and how many of
   the 28 it wrongly flags. Choose it on seeds 1 to 5, then test it unchanged on seeds 6 to 10.
4. **Probes where the rows can't tell:** hands inside the solve, never `applyImpulse` (corrected 2026-12-11). A zero dose
   must equal today's rows as text. Register each probe before its rows are opened.

Then commit, push and hand back **checkpoint 1**: the cause, the sign and its hit rate, and up to three designs with what is
new in each. I answer at once with the ones to build. Don't build before that answer.

## 5. Phase 2: up to three designs, side by side

- **Each behind its own switch in `src`, off by default.** Off, every row equals today's as text.
- **Only the rider's own body acts,** inside the limits the code already has. If an arm needs a new motor or a new contact,
  say so plainly: that is Vicente's call.
- **Bench:** Vicente's address with `fastRail=on`, Compress on T1, T2 and both climb drives, seeds 1 to 5
  ([`../stance-step1/jobs-p1.txt`](../stance-step1/jobs-p1.txt), and its `tools/`).

**Pass lines** (an arm passes only on all of them; register them with your readings before any arm's row is opened):

| Line | Read as |
| --- | --- |
| **B1, the run-aways** | at most half of today's, by your registered definition (today about 21), over T2 and C together |
| **B2, all falls** | step 1's L1 and L1b: no class up by more than 1 ride on any of the eight drives, and the balance falls summed over all eight no higher. A ride the control lost earlier, to the catch or the balance, and that now stalls later is postponed, not worse: leave it out of the stall count and list it (amended, §8) |
| **B3, the turn** | heading at +1.5 s and 1 s after the release, the peak turn rate, and speed at +1.5 s, no lower (paired medians, T1 and T2). On the climbs, the first turn up comes round no later |
| **B4, the good turns** | of today's leans past 45° that come back, at most 1 falls, and their heading is no lower |
| **B5, the stability report** | 0 regressions against `<scratch>/39v/runs/p2/stab/full-on`; each one explained |

Falls and turn go in one table for every arm. The quick report runs after each change to `src`, the full one before you hand
back. An arm that passes B1 to B4 is confirmed on seeds 6 to 10.

## 6. What stays closed

By Vicente's rulings: the ankle (2026-12-11), 3.9w's yaw hand, the designed Snap pivot, and 3.9s's first turn with its
entry design E, its release and the face's slope (2026-12-12; again 2026-12-14). P2 is set aside. If the cause leads to one
of them, report it and stop there.

## 7. Rules

[`../stance-step1/BRIEF.md`](../stance-step1/BRIEF.md) §6 applies, with these changes:
- **At most 2 game processes of yours,** 8 on the machine. Three other rounds run beside you. The queue
  (`../carve-falls/tools/queue.py`) reads your share from `<scratch>/dt1/caps`. Set `R39V=<scratch>/dt1`.
- **Push** to `refs/heads/claude/deep-turn`, and write in `docs/research/stability/deep-turn/`.
- **Commits** end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- **The bench is shared.** If you need to change `../carve-falls/carve-probe.ts`, change a copy in your own folder.
- **Raw rows** stay in `<scratch>/dt1`. Compact tables and the readers are committed.

**Hand back** a `README.md` (answers first, each number marked measured, computed or inferred), the registration, the
readers, what you did not check, and the edits How the Surfer Moves will need.

## 8. Amendment, 2026-12-15, 17:24 UTC (the coordinator's, before any arm exists)

**B2 was badly put, and it is corrected above.** A turn that no longer falls on its balance often stalls a few seconds
later, because the board has run out of speed. By the letter, that raises the stall count, so an arm that does its job would
fail the line.
- **The proof is `fastRail` itself,** which Vicente has ridden and has in the build. On 3.9v phase 2's rows, its stalls are
  up by 2 to 6 on all six T drives. Every one of them is a ride that the control had lost earlier, to the balance or the
  catch [M, my reader]. By the letter it fails on all six.
- **Read it this way:** on each drive, the stalls less the postponed ones are at most the control's + 1. The take-off and
  balance classes are at most the control's + 1, and the lasting rides at least the control's − 1. The sum line stays as it
  is.
- **Give both counts** for every arm, the letter's and this one, and how many rides moved from which class to which.
