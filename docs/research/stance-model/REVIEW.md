# The stance and action design: the coordinator's review

*Claude (Opus 5.5), the surfer track's coordinator. Written 2026-12-15, about 16:25 UTC, on `claude/stance-model`
75dd245a. The builder's [DESIGN.md](DESIGN.md) is unchanged. No game ran for the design or for this review.*

**Verdict: accept, with seven corrections (§2).**
- The design answers rule 22. It gives each stance its qualities, each action its trigger, phases, effect and cost, and
  Snap both ways. It says plainly which half of Vicente's example the game does not have.
- **The main correction:** the design says Compress can't reach normal's turn with the levers still open. A switch
  already in the build did it on the bench on 2026-12-01 (`?leanMetres`). It was dropped because more riders fell after
  the release.
- A later fix, `?fastRail`, cut today's Compress falls on that same bench from 9 to 3 of 36. The two were never run
  together.
- **So I'd change the build order in one place:** step 1 also runs those two switches together. That needs no code. It
  should be read before the rail probe and before any game rule.

Nothing goes to Vicente before the orchestration's review.

## 1. What I checked, and what holds

My readers are in [review/](review/). Each takes its folders as arguments.

- **Scope:** the branch changes `docs/research/stance-model/` only. `src` at 75dd245a equals c885add4. The privacy grep
  is 0.
- **Quotes** (`review/quotes2.py`): of 147 quoted passages, 140 are in the project's files word for word. The other
  seven are three near-quotes or commit messages, one phrase from my own brief, and three names the design coins.
  No ruling of Vicente's is misquoted.
- **Rulings:** every consult-log line the design cites for Vicente's words or rulings says what the design says it does.
- **Code:** every cited line of `AttachedRider`, `humanBalance`, `predictiveBalance`, `standingBody`, `frontPump`,
  `Bindings` and `HumanoidRig` at c885add4 is the thing named. The two speed caps and the hand's forces recompute.
- **The three readers in `tools/`** reproduce the design's numbers from the saved rows.
- **Falls by class** (§10.1): all twelve drives recount from 3.9z's rows.
- **"About half as far"** (`review/paired_stance.py`), paired on the same wave and side, which the design did not do:
  - 1 s after the stick goes over, Compress has turned 0.53 as far as normal, and 0.50 with `fastRail` on;
  - it turned less on 25 of 26 turns, by 5.3° and 5.6° (medians);
  - the crouch's ratio is 0.46, and Snap's 0.89.
- **Older benches:** the numbers from 3.8b to 3.8d, 3.9o to 3.9s and the held line trace to their reports, except the
  ones in §2.
- **Clips 41, 42 and 43:** the times match the reads and their reviews.

## 2. Corrections

### 2.1 Compress has already turned as far as normal once, by physics (§3.1, §5.3, §9 G1)

Today the stick asks every stance for the same 50° of lean. `?leanMetres` (3.8d; `AttachedRider.ts` 1773 to 1794) asks
a low stance for more, so its lower weight goes further over the rail: about 1.12 times the lean in Compress with
`moment`, about 1.57 times with `height`. It adds no motor, force or gain.

Compress, full stick for 1 s, 36 turns, seeds 1 to 3, the braced legs, the sea before `vb` [M, 3.8d §2.2]. The turn is
the heading's change by tS 2.5, less normal's on the same seed, wave and side:

| Switch | Against normal's turn | Without the switch, same rides | Balance falls of 36 (without: 9) |
| --- | --- | --- | --- |
| `leanMetres=moment` | −6.1° | −12.8° (21 rides) | 10 |
| `leanMetres=height` | **+0.1°** | −11.8° (18 rides) | 13 |

- With the stick held for 2 s, `moment` closed the gap too: +0.2° against −17.2°, with 20 falls against 20. That is on 11
  rides of 36, the ones still up in both.
- The added falls came after the release. The round's verdict, mine included, was that no arm passed rule 9. Vicente has
  neither ridden it nor ruled on it.
- The design's row for 3.8g gives only what the early edge cost the 18 rides it moved (−16.6°). Over all the Compress
  turns, `height` with `rollEdge=ahead` fell 7 times against 9 and turned 2.7° further (median).

**What changed since.** `fastRail` (2026-12-14, in Vicente's address) corrects the balance's picture of the rail above
11.0 m/s.
- On that bench it took Compress's falls from 9 to 3 of 36.
- The seven falls it removed or delayed are all on four waves, where the board reaches 11.6 to 12.3 m/s
  (`review/fastrail_waves.py`).
- Seven of the eight `moment` falls traced after the release are on those four waves. So are 8 of `height`'s 13.

**So §5.3's "can't be met by anything the stance changes today with the levers that are still open" is not shown.** The
lean the stick asks for is a quality of the stance, in Vicente's sense, and it is the one the game does not set.

**The proposal:** in step 1, run `leanMetres=moment` and `leanMetres=height` with `fastRail=on`, in Compress only, on T1,
T2 and the climbs. Judge them by the design's own lines, falls and turn in one table. The bench's probe already passes
both switches to the rider.

**Why it may still fail:**
- Today's Compress falls come with the stick held for 2 s and on the climbs, and they go into the turn. On the 2 s turn
  `moment` moved falls into the steer: 12 of 20, against 9.
- `fastRail` holds the lean back at speed. It took 9.4° off six fast turns that hold, so it may take back part of the
  gain.
- The sea is now `vb`.

**Limits:** the crouch got worse with both (14 falls against 6, some on slower waves), so leave it out. The switch acts on
the crouch too, so a version to ride needs a Compress-only form, a small change in `src`. A ride needs Vicente's word.

### 2.2 Holding the rail needs a trunk that folds, and it doesn't today (§6.2, step 5)

- In the physics the rider's trunk stays straight above the hips unless `?trunk=mass` is on (`foldTrunk`,
  `AttachedRider.ts` 7881). It is off, and it is not in Vicente's address.
- The design's reach numbers (the deck within reach on 59.7 % of the tuck's frames and 1.0 % of Compress's) are for that
  straight trunk. The same report's second finding is that the hand can't properly reach the deck until the trunk folds.
- `?trunk=mass` as built doesn't give that fold. It left the falls unchanged on every bench. On the drawn rider it took
  away the fold there is: about 40° without it, 0 to 3° with it (2026-11-19). Vicente's rides with it went badly from the
  pop-up.
- **So** step 5 starts from the tuck only, or a fold that the physics and the drawing share is a step of its own before
  it. The probe in step 4 doesn't need it.

### 2.3 As a strut, the hand probably comes too late (§6.2, effect 2)

- The design quotes the most a palm on the deck can add: 0.102 m of support.
- The same round measured what was needed when the palm landed: the capture point was already a median 0.327 m outside
  the feet, and past the palm on 159 of 176 frames.
- **So** the rail's case rests on its push on the board. The strut counts only if the hand is there before the fall
  starts, and the probe should count that.

### 2.4 The rail probe needs three changes (step 4)

- **A higher dose.** The doses stop at 200 N, about 44 N·m. In 3.9q's phase 17, with half the reaction on the rider, the
  hand had to carry 67 N·m by my count and 76 by the builder's, because the rider's own push fell to about nothing. At
  0.22 m that is 300 to 350 N, inside the 450 N grip. Add a dose there.
- **The two forces on one line.** The press on the rail and its reaction must act along the line from the shoulder to the
  hand. Otherwise the probe adds a turning moment that no arm makes.
- **"The balance told" touches the ankle.** Telling the balance about the hand changes what it aims for, and so what it
  asks of the ankle. The ankle tests are closed, so the question to Vicente has to say this.

### 2.5 The front pump's speeds are totals, not a press's (§6.3, §9 G4, §10.3)

| The design | What was measured |
| --- | --- |
| "−0.069 m/s a press", the legs alone (G4) | the mean over tS 1 to 5 s of a ride with six presses, with the set push on. The legs alone gave −0.132. Press by press, the medians run from +0.06 to −0.28 |
| the push alone, "+0.19 to +0.21 m/s a press" | the net at tS 4.0 and 5.0 after six early presses, at 8.7 to 9.9 m/s, where the push is down to about a third |
| the push alone, "+0.87 / +0.68 / +0.42 / +0.32" by tS 5.0 | four late presses, from tS 3.0, with the 0.15 m leg drop as well |

**So** "+0.2 m/s a press below 6 m/s" is not the push's measured size. Nothing was measured under 6 m/s, where the push
is whole; the code's value there is 0.3 m/s. Step 1 presses the pump on slow straight rides, and that should set the
line.

### 2.6 The medium crouch has been ridden straight, but never turned (§2.2, §5.4)

3.9o and 3.9p held it (0.1955 m deep) on a straight line, 15 lasting rides, and lost none with the gated press. The
design's own §6.3 uses those rides. "No rows on any bench" should read "no turn on any bench".

### 2.7 Three wordings to fix before they are quoted

- **"Nothing between the stick and the lean reads the stance"** (§4.1). The design's own table has two exceptions: Snap's
  2.2 m radius, and Compress's doubled pace at a reversal. The hand key also adds up to 2.9° of lean toward the wave
  (`AttachedRider.ts` 4760).
- **Question 4's "Today the key finds water on under 1 % of steps".** That was measured on 2026-11-18, before the `vb`
  sea. Step 1 should measure it again.
- **Question 6's "The rule works on the bench".** The outside hand held a line at 20° of bank, and 10 of 15 riders still
  fell by 8 s. No turn was tried with it.

## 3. The build order I recommend

1. **Step 1, the stance table,** with the two lean arms of §2.1. No code; an Opus builder at high effort, on the
   orchestration's go. It measures every stance on today's game, so the later lines can be set.
2. **Read it.** If Compress reaches normal's turn without more falls, the next step is a Compress-only switch for Vicente
   to ride. If not, the rail probe follows, with §2.4's changes.
3. **The rest as the design has it.** The registry, the hand in the wave, the pump, the crouch and Snap are separate
   steps, each behind its own switch, and those marked in the design wait for Vicente's answers.

## 4. The questions for Vicente

The orchestration sends these after its review, each with a picture checked against its numbers.

- **Ready to ask:** 1 (Snap, already being asked), 2 (the crouch), 4 (the hand in the wave, with its date) and 5 (the
  pump, waiting since 2026-12-10).
- **Better after step 1:** 3 (holding the rail) and 6 (the game rule). If the lean gives Compress its turn, the rail
  becomes an action for its own sake, and the rule may not be needed. Holding the board is Vicente's own idea, so it is
  kept, not dropped.
- **When 3 is asked,** it should name the two things it needs: a trunk that folds (§2.2), and a balance told about the
  hand (§2.4).

## 5. Not checked

- The times from clips 5, 8, 14, 15, 22, 30a, 31 and 37 to 40, and the published figures the design takes from earlier
  rounds (Forsyth 2024, Mathiowetz 1985).
- The raw rows of 3.8d, 3.9o and 3.9p are no longer on this machine. Their numbers are checked against the committed
  reports and review outputs.
- Whether `leanMetres` and `fastRail` do anything together. Nothing in the consult log or the branches I searched runs
  both.

— Claude (*coordinator, surfer track*), 2026-12-15
