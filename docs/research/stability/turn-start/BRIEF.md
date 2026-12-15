# Round T: why the turn starts late, and what could start it sooner

*Work order by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15. Builder: Fable 5.2 at xhigh, because this is
a root cause that two builds have already failed on. Branch `claude/turn-start`, from `claude/stance-step1` 79aff600. Its
`src` is c885add4, the build Vicente plays.*

## 1. The question

Vicente, 2026-12-15: "compress balance and turning speed need work"; "turning and the balance need more resources". Clip
43 is the goal for the rider. Its board goes from nose down to nose up in about 0.4 s, and changes sides about every half
second.

**In every stance, our board has not started to turn 0.4 s after the stick goes over.** Its own heading toward the stick
(big waves, left and right paired by wave; `docs/research/clip-43-goal/README.md` on `claude/ride-everything`, last
section):

| After full stick | Standing tall | Compress | Crouch, full pull | Snap |
| --- | --- | --- | --- | --- |
| 0.4 s | −0.6° | 0.2° | 0.1° | −0.5° |
| 0.6 s | 1.3° | 1.0° | 1.9° | 2.6° |
| 1.0 s | 17° | 10° | 8° | 15° |

With the stick thrown from side to side in Compress, the board goes on turning the old way for about 0.4 to 0.5 s.

1. **Where do the first 0.4 to 0.65 s go,** link by link from the stick to the board's yaw, in each stance?
2. **The same for the stick thrown from one side to the other.**
3. **Which link, made quicker, starts the turn sooner without first swinging the board the wrong way?**

## 2. What is already known (check it, don't assume it)

- **The body leans slowly.** At 0.5 s it is at 11 to 12° with 41 to 50° asked, and nothing in the body is at a limit (the
  consult log, 2026-12-09, "The turn's entry studied read-only"; 3.9h).
- **The balance paces it.** It aims at the finished lean at once and brakes its own lean. Every faster design of that kind
  swung the board further the wrong way first (3.6l).
- **The board has a step.** Its rail stays near 10° until the rider's roll moment passes 55 to 60 N·m, then goes to 21 to
  31°, the same in every stance (3.8c, `claude/deep-lean`). In Compress the push passes it about 0.65 s after the stick.
- **The fins swing the nose the wrong way** when the deck rolls fast (3.9l).
- **Half a second with no heading** was already measured on the older build (How the Surfer Moves, on 3.6l).

## 3. What was tried, and what "new" means here

| Tried | What it did | Result |
| --- | --- | --- |
| `entryPace` (3.8u, 3.8v) | the lean's pace doubled for about 0.3 s, with or without a half-step sink | body 8° further in by 0.5 s; the nose first swings 8 to 15°/s further the wrong way |
| `hipLead` (3.9l) | the upper body thrown away from the turn for 0.1 s | the deck rolls in at once, the fins swing the nose the wrong way, and the body is over the rail before the board carves: more Compress falls on every bench |
| faster balance designs (3.6l, 3.6m, 3.6r), `leanPace=stance` (3.6b) | a quicker aim for the lean | more wrong-way swing, or a worse balance |
| `turnAim` (3.6j) | the steady turn's targets taken out of the aim | 16 to 55° less turn |
| the dip, `turnDip` (3.8c, 3.8d) | Compress let go just before the steer and pressed again | +1.9 to 2.0°; Vicente: "more unstable because of the quick stance change" |
| `reverseDip` (3.8t) | a sink when the stick is thrown across | **in the build**; the board starts back about 0.4 s sooner |

Search the consult log (`claude/the-record`) and `docs/research/*-study.md` for more before you propose anything.

**An arm is new** only if it acts on a link none of these acted on, or removes the wrong-way swing that stopped them. For
each arm, name its link, the nearest earlier arm, what differs, and the wrong-way swing you predict.

**Ideas to weigh, not a list to build:** the swing itself (a yaw from the hips' twist or the weight on the back foot,
timed with the roll); the board's step (which part of the hull holds the deck flat, and whether a real board does that);
when the stick is thrown across, using the old turn's pull to carry the body over.

## 4. Phase 1: the diagnosis, then a checkpoint

1. **Saved rides first.** 3.9z phase 2's rows: `<scratch>/39z/p2/runs/{T/on/T1,T/on/T2,C/on}` (Compress, every row kind).
   The stability report's rides in `<scratch>/39v/runs/p2/stab/full-on` hold all four stances, `f` rows only. Read them;
   never write there.
2. **The time budget.** For each link, when it starts and what it costs: the stick, the lean asked, the body's lean, the
   rider's roll moment on the board, the deck's roll, the yaw moment by term, the yaw rate, the heading. Pair left and
   right by wave, so a drift common to both cancels. Each stance, and the reversal.
3. **The wrong-way swing:** which yaw terms make it, and how much heading and time it costs.
4. **Probes where the rows can't tell.** One link at a time, made immediate by a hand from outside: for example the deck
   rolled past its step at once, the body leaned at once, the swing cancelled. Each shows how much sooner the heading
   starts and whether the rider stays on. Hands act inside the solve, never through `applyImpulse` (corrected 2026-12-11).
   A zero dose must equal today's rows as text.
5. **Is the board's step real?** Which hull term makes it, and what sources say about a shortboard under a rider's weight
   shift (`docs/research/water-physics/`, papers). Change nothing in the water.

**Register each probe before its rows are opened.** Then commit, push and hand back **checkpoint 1**: the budget, the links
worth attacking, and up to three designs with what is new in each. I answer at once with the ones to build. Don't build
before that answer.

## 5. Phase 2: up to three designs, side by side

- **Each behind its own switch in `src`, off by default.** Off, every row equals today's as text.
- **Every move comes from the rider's body** (legs, hips, trunk, arms, weight) inside the limits the code already has. No
  force from outside. If an arm needs a new motor, say so plainly: that is Vicente's call.
- **Bench:** Vicente's address with `fastRail=on`. Compress on T1, T2 and both climb drives, seeds 1 to 5. Standing tall on T1
  too, because the pump turns standing tall. [`../stance-step1/jobs-p1.txt`](../stance-step1/jobs-p1.txt) has the job
  lines, and its `tools/` the readers.

**Pass lines** (an arm passes only on all of them; register them with your readings before any arm's row is opened):

| Line | Read as |
| --- | --- |
| **T1, sooner** | the board has turned 5° toward the stick at least 0.15 s sooner (paired median; today about 0.8 s), with at least two thirds of the pairs sooner, in Compress on T1 left and right |
| **T2, no wrong-way swing** | the deepest wrong-way heading in the first 0.6 s is at most 0.5° deeper than today's (paired median) |
| **T3, falls** | step 1's L1 and L1b: no class of falls up by more than 1 ride on any of the eight drives, and the balance falls summed over all eight no higher. A ride the control lost earlier, to the catch or the balance, and that now stalls later is postponed, not worse: leave it out of the stall count and list it (amended, §8) |
| **T4, the turn after it** | heading and speed at +1.5 s, and the peak turn rate, no lower (paired medians) |
| **T5, the reversal** | the board starts back no later; give the gain |
| **T6, the stability report** | 0 regressions against `<scratch>/39v/runs/p2/stab/full-on`; each one explained |

Falls and turn go in one table for every arm. The quick report runs after each change to `src`, the full one before you hand
back. Seeds 6 to 10 only for an arm that passes T1 to T5.

## 6. What stays closed

By Vicente's rulings: the ankle (2026-12-11), 3.9w's yaw hand, the designed Snap pivot, and 3.9s's first turn with its
entry design E ("Stop here", 2026-12-12; again 2026-12-14). P2 is set aside. Don't bring any of them back.

This round is about how every turn starts. It opened on Vicente's words of today, through the orchestration. A quicker start
would also move the first turn's time, which Vicente has closed twice. So report by how much, and I will put it to Vicente.

## 7. Rules

[`../stance-step1/BRIEF.md`](../stance-step1/BRIEF.md) §6 applies, with these changes:
- **At most 2 game processes of yours,** 8 on the machine. Three other rounds run beside you. The queue
  (`../carve-falls/tools/queue.py`) reads your share from `<scratch>/ts1/caps`. Set `R39V=<scratch>/ts1`.
- **Push** to `refs/heads/claude/turn-start`, and write in `docs/research/stability/turn-start/`.
- **Commits** end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- **The bench is shared.** If you need to change `../carve-falls/carve-probe.ts`, change a copy in your own folder.
- **Raw rows** stay in `<scratch>/ts1`. Compact tables and the readers are committed.

**Hand back** a `README.md` (answers first, each number marked measured, computed or inferred), the registration, the
readers, what you did not check, and the edits How the Surfer Moves will need.

## 8. Amendment, 2026-12-15, 17:24 UTC (the coordinator's, before any arm exists)

**T3 was badly put, and it is corrected above.** A turn that no longer falls on its balance often stalls a few seconds
later, because the board has run out of speed. By the letter, that raises the stall count, so an arm that does its job would
fail the line.
- **The proof is `fastRail` itself,** which Vicente has ridden and has in the build. On 3.9v phase 2's rows, its stalls are
  up by 2 to 6 on all six T drives. Every one of them is a ride that the control had lost earlier, to the balance or the
  catch [M, my reader]. By the letter it fails on all six.
- **Read it this way:** on each drive, the stalls less the postponed ones are at most the control's + 1. The take-off and
  balance classes are at most the control's + 1, and the lasting rides at least the control's − 1. The sum line stays as it
  is.
- **Give both counts** for every arm, the letter's and this one, and how many rides moved from which class to which.
