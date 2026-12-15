# Round B, the deep turn: the registration of phase 1

*Builder: Claude (Fable 5.2), xhigh. Written 2026-12-15, 17:28 UTC, on `claude/deep-turn`, before any systematic count
of the sign and before any row of seeds 6 to 10 is opened. Work order: [BRIEF.md](BRIEF.md) (2b1e0288, with its §8).
Measuring only: nothing under `src` changes in phase 1.*

## 0. What I had already seen when I wrote this

All of it on 3.9z phase 2's control rows, seeds 1 to 5 (`<scratch>/39z/p2/runs`):

- **The recount of the brief's §1** (`tools/recount.py`): 42 balance falls on T2 and C (18 and 24); 21 with the body's
  lean at 35° or more half a second before, 21 under; 49 leans of 45° or more, 28 back under 30° and 21 that fell
  first. The two 21s are not the same rides: 19 leans that fell first end in one of the 21 deep balance falls, 2 are on
  stall-class rides at 4.5 and 5.0 m/s with the stick centred, and 2 deep balance falls have no lean of 45°.
- **Step-by-step traces of three rides** (one fall, two leans that came back).
- **One table of the 49 leans at the deck's 30° crossing** (unregistered, `eps2.py` in the scratch): the stick, the speed,
  the lean, the lean's and the deck's rate, the yaw rate, the capture point, the feet's centre of pressure and the peaks.
  So I have seen the lean's rate, the capture point across and the speed at the crossing for every lean, by group.
- **The hull's righting lever by rail and speed band** (one table), and one check that the rider's moment on the board
  equals the feet's load times their centre of pressure and the ankle's spring and damper.
- **Nothing of seeds 6 to 10:** their runs are in the queue; no row of theirs has been read.

The readings below (§3, §4) were written after that. Where a check was shaped by what I saw, it says so.

## 1. The rows and the controls

- **Seeds 1 to 5, saved:** 3.9z phase 2's `C/on`, `T/on/T1`, `T/on/T2`. Read only.
- **This round's rows** (`<scratch>/dt1/runs`, [jobs-p1.txt](jobs-p1.txt)): the same address, bundle source, drives and
  env keys, with one read-only key added, `LQTAP=on` (the `lq` row: the balance's reference, estimate, ankle gains,
  bias, raw and sent commands and clamps). Seeds 1 to 10. The bundle built from this branch is byte-equal to 3.9z phase
  2's (`cmp`).
- **R0:** on seeds 1 to 5 every row of this round's files except the `lq` rows equals 3.9z phase 2's, line for line
  (`tools/r0.sh`). Seed 1 gates the rest. A mismatch stops the round.
- **A second reader** (`tools/second.py`, its own loader and episode code) recounts the falls, the leans, the crossings
  and the chosen sign's hits.
- **Frames and signs:** tS is the time since the stand; a step is 1/60 s. Every angle, rate and moment is "toward the
  turn": sg × the row's value, sg the side of the body's lean (+1 toward the board's +x). The deck's roll and the body's
  lean are from the world's vertical about the heading (`o.roll`, `o.bank`); the rail is the deck's roll less the water's
  tilt under the board (`o.rail`). Roll moments are the roll ledger's (`w.q*`, about the board's long axis, a step's
  mean), given as + pushing the inside rail down.

## 2. Definitions

- **The fall classes** are 3.9z's at 8 s: lasting; take-off (fell before tS 2.0); stall (median speed through the water
  under 6 m/s in [t − 0.6, t − 0.3] s); balance (the summary's cause); other.
- **A deep lean** (the coordinator's rule, so its counts can be recounted; `tools/episodes.py`): it starts on the first
  step with the body's lean at 45° or more that is 0.4 s or more before the ride's end and more than 0.5 s after the last
  such step; a new one only after the lean has been under 30°. It **comes back** if the lean is under 30° on a later
  step more than 0.2 s before the end. Otherwise it **fell first**.
- **The crossing, z:** the first step with the deck at 30° or more toward the lean after its last step under 30° before
  the lean reaches 45°.
- **A run-away, the count B1 will use (R1):** a balance fall on T2 or C with the body's lean, toward the side it has on
  its last standing step, at 35° or more half a second (30 steps) before that step. Today: 21 (T2 7, C 14) [M].
  - *A second reading beside it (R2), deciding nothing:* a balance fall whose deck is rolled 62° or more toward the lean
    on its last standing step. It also takes in the quick roll-overs of a slow board.
- **Twins:** `hisway:climb1` is `hisway:left` or `:right` of the same wave until the climb's own stick differs, and T1
  is T2 until tS 2.0. Two leans whose `f` and `o` rows are equal at z are one ride up to there. They are listed, and
  every count of the sign is given both over all leans and with each twin pair counted once (a pair with two outcomes
  is called **split**; no sign read at z can tell a split pair).
- **A shallow crossing:** an upward crossing of 30° by the deck, from tS 1.0, that belongs to no deep lean. They are
  counted beside the sign, because a rider's rule would see them too.

## 3. The roll ledger (brief §4.2)

Aligned on z, at −0.3, −0.2, −0.1, 0, +0.1, +0.2, +0.3, +0.4 and +0.6 s; a lean counts at an offset only while it is
more than 0.1 s before its ride's end. Medians over the leans, the falls beside the come-backs, the climbs alone and T2
and C together, with n at every offset. `tools/ledger.py`.

| Part | Read as |
| --- | --- |
| The hull by term | −sg × `w.qB`, `qP`, `qAm`, `qRad`, `qFr`, `qFin`, `qRail`, `qSuc`, `qGy`; their sum is the water's moment |
| The rider's push | −sg × `w.qRid` (the ledger's residual), split as **load × lever**: the feet's normal load `p.N` and the lever = the push / `p.N`, with the feet's centre of pressure across (`w.copX`) beside it |
| The hull's lever | the water's righting moment / the water's normal load (`p.L` + `p.B`) |
| The ankle | its torque `w.aT`; the spring's part 800 N·m/rad × (lean − deck − rest), the rest `o.aRest`; the damper's part = the torque less the spring's |
| The command and its limits | the rest asked `o.aRaw`, its room and bite (`o.aRoom`, `o.aBite`, `o.aSat`); from the `lq` row the rest's parts: the steady turn's (`ru`), the bias, and −K × (estimate − reference) summed over the board's states (roll, roll rate), the body's (bank, bank rate), the turn's (yaw rate, slip) and the rest; all as rest toward the turn |
| The picture beside the board | the balance's own prediction of now (`o.pRoll`, `pBank`, `pYaw`) less the board's; its forward run 0.25 s ahead (`b.kR[3]`, `kB[3]`) less the board 0.25 s later; the schedule's rail (`o.sRail`) beside the real rail |
| The body | the lean, the lean less the deck, the felt vertical's tilt on the deck (`w.cTA`), the weight line's point on the deck (`w.cPA`), the capture point (`w.cA`), the margin |

**The mechanism's checks.** After the three traces I expect this, and each line can fail:

- **M1, the board is in balance in roll:** the rider's push equals the water's righting within 5 N·m on 90 % of the
  steps from z − 0.3 s to the end of the lean.
- **M2, the hull's lever has a ceiling:** the hull's lever against the rail, in 5° bins of rail and three speed bands
  (under 9, 9 to 10.5, 10.5 m/s and more), on every standing step from tS 1.0 of T2 and C. It rises to about 25° and
  then stops: the median lever at 30 to 45° of rail is within 0.015 m of the median at 45° and more, and its slope from
  30 to 45° is under a quarter of its slope from 5 to 20°. *Shaped by the lever table I had seen.*
- **M3, past the ceiling the deck follows the body:** on the steps of the deep leans with the rail at 30° or more, the
  lean less the deck equals the rest + the ankle's torque / 800 within 1.5° at the median (the damper's part is the
  rest of the torque).
- **M4, what differs is the ankle's rest against the load:** with ℓ the hull's lever ceiling (the M2 median at 30 to
  45° of rail in the lean's speed band), L the leg's length (`w.lLen`) and N the feet's load, the rest above which
  the weight line lies inside the hull's centre of pressure is δ\* = asin(ℓ / L) − N ℓ / 800. From z to z + 0.3 s the
  falls' rest less δ\* is higher than the come-backs' (the per-lean mean over that window; the medians of the two
  groups, and how many falls lie above the come-backs' median). *Shaped by two traces; the group result is not seen.*
- **M5, which part of the command moves the rest** (the `lq` rows): over the same window, the change of each part of
  the rest since z − 0.1 s, falls beside come-backs. No expectation is registered.

## 4. The sign (brief §4.3)

**The universe:** the deep leans of T2 and C. On seeds 1 to 5 that is 21 that fell first and 28 that came back.

**Read** at z and at z + 0.1 s (6 steps), toward the turn, from the rows as they are (the balance itself gets its senses
0.1 s late; that is said beside the result, not folded in).

**The candidates, fixed now:**

| # | Candidate | From | Can the balance sense it? |
| --- | --- | --- | --- |
| 1 | the lean's rate, °/s (the lean 3 steps later less 3 steps earlier, × 10) | `o.bank` | yes (the bank's rate) |
| 2 | the deck's roll rate, °/s (the same on the roll) | `o.roll` | yes (the bank's rate less the ankle's) |
| 3 | the speed through the water, m/s | `f.vW` | given to it |
| 4 | the lean, ° | `o.bank` | yes |
| 5 | the lean less the deck (the ankle's angle), ° | `o.bank`, `o.roll` | yes |
| 6 | the capture point across, m | `w.cA` | the game keeps it 0.1 s late for the knees and the hip |
| 7 | its speed term, m/s | `w.cSA` | as 6 |
| 8 | the weight line's point on the deck, m | `w.cPA` | as 6 |
| 9 | the feet's centre of pressure across, m | `w.copX` | the soles; not one of the balance's seven senses today |
| 10 | the yaw rate, °/s | `f.yaw` | yes |
| 11 | the lean less the turn's own lean, atan(vG × yaw rate / g), ° | `o.bank`, `f.vG`, `f.yaw` | yes, with the speed |
| 12 | the feet's load, body weights (`p.N` / (73 × 9.81)) | `p.N` | the load sense exists; the balance does not read it today |
| 13 | its rate, body weights/s (3 steps later less 3 earlier, × 10) | `p.N` | as 12 |
| 14 | the ankle's rest, rad | `o.aRest` | its own command |
| 15 | the rest less δ\* (M4), rad | `o.aRest`, `p.N`, `w.lLen` | with 12 |
| 16 | the lean 0.25 s on at its rate: lean + 0.25 × candidate 1, ° | `o.bank` | yes |
| 17 | the time to 70° at its rate, s: (70 − lean) / candidate 1 (infinite at a rate of 0 or less) | `o.bank` | yes |
| 18 | the balance's own forward run: the bank it predicts 0.25 s ahead, ° | `b.kB[3]` | its own |
| 19 | the same for the board's roll, ° | `b.kR[3]` | its own |
| 20 | the rider's push on the rail, N·m | `w.qRid` | no (candidate 9 × 12 is its sensed form) |
| 21 | candidate 1 at a or more **and** candidate 3 at b or more | | yes |
| 22 | candidate 6 at a or more **and** candidate 3 at b or more | | as 6 |

**The choice, on seeds 1 to 5 only:**
- A sign is one candidate, one read time, one direction (at or above, or at or under) and one threshold. Thresholds are
  the midpoints between neighbouring values seen (for 21 and 22, every pair of them).
- Its score is J = the share of the 21 it flags less the share of the 28 it flags.
- The chosen sign is the highest J among those the balance can sense (the table's last column: 1 to 5, 10, 11, 14, 16
  to 19, 21). Ties: a single candidate before a pair, then fewer wrong flags, then the earlier read.
- Beside it: the best five of all 22, the brief's own first candidate (the lean's rate at z) at its best threshold, the
  counts with each twin pair counted once, the counts on the climbs alone, the counts without the 2 stall-class leans,
  and how many shallow crossings the chosen sign flags.
- The stick after z is not a sign (the rider does not know it), but it is given beside every lean: the time from z to
  the first step with the stick under 0.95 of full.

**The test, on seeds 6 to 10:** the chosen sign, unchanged, on the deep leans of T2 and C there: how many of those that
fell first it flags, and how many of those that came back. It **holds** if its J there is no more than 0.20 under its J
on seeds 1 to 5. Nothing is re-chosen after seeds 6 to 10 are read. If it does not hold, that is the result.

## 5. Probes

None is registered yet. If the rows leave a question the ledger cannot settle, the probe is registered here, in an
amendment, before its rows are opened: a hand inside the solve, never `applyImpulse`; a zero dose equal to today's rows
as text.

## Amendment A1, 2026-12-15, 17:34 UTC: the `lq` row needs this round's own probe copy

- **What went wrong:** `LQTAP=on` writes its `lq` row only on the held arms (`hisway:slip…`), not on the climbs or the
  plain turns. Seed 1 of C and T ran with it and has no `lq` row. Its other rows are R0's: 8 of 8 drives equal 3.9z phase
  2's as text (17:29 UTC). I stopped the queue two minutes into seeds 2 and 3 of C and removed their partial files.
- **The change:** [`carve-probe-dt.ts`](carve-probe-dt.ts), a copy of the shared bench with one read-only key,
  `LQALL=on`: the same `lq` row on every standing step of every ride that is not a held arm, with four rows of the
  balance's own model for that tick. The shared bench is untouched. [jobs-p1.txt](jobs-p1.txt) now runs:
  - `C`, `T`: the plain control on the shared bench's bundle, seed 1 (R0, done) and seeds 6 to 10 (the sign's test);
  - `L`: the climbs of seeds 1 to 5 again with `LQALL=on`; `L2`: T2's two drives the same way, last.
- **R0 for the copy:** on seeds 1 and 2 of `L`, every row but `lq` equals 3.9z phase 2's as text. It gates the rest.
- **What this changes in §3:** the command's parts (and M5) are read on `L` and `L2`. Every other part of the ledger is
  read on 3.9z phase 2's rows, as before. Nothing in §2 or §4 changes.
- **What I had seen by now, beyond §0:** M1 and M2 on seeds 1 to 5 (`tools/lever.py`), and the sign's scan on seeds 1 to
  5 (`tools/sign.py choose`), both run as registered. No row of seeds 6 to 10 has been read.

## Amendment A2, 2026-12-15, 17:45 UTC: a second reading of the sign, on the leans whose stick stays held

*Written before any row of seeds 6 to 10 is read. The sign of §4 stands as chosen (`out/sign-chosen.json`, committed at
b0aefce4: the lean at 44.5° or more, read at z + 0.1 s) and is tested as registered.*

- **Why:** the first scan found no sensed sign above J 0.50. The stick after z decides part of it: on T2 many leans come
  back because the stick is let go within 0.1 s of z. A rule of the rider's would act while the stick is held, so that
  is the case to read apart.
- **The held leans:** the stick at 0.95 of full or more at z and on every step to z + 0.3 s (or to the ride's end if
  that comes first). On seeds 1 to 5: 15 that fell first and 15 that came back [M, seen].
- **The reading:** the same 22 candidates, the same score and rule (§4), read at **z − 0.2 s**, z and z + 0.1 s, on the
  held leans of seeds 1 to 5. The chosen one is tested unchanged on the held leans of seeds 6 to 10, and holds by the
  same line (J no more than 0.20 under). Its counts on all the deep leans are given beside it.
- **What I had seen of it:** an unregistered table of how well each of some twenty quantities ranks the falls above the
  come-backs at seven offsets (`early.py` in the scratch): on the held leans the speed through the water ranks them
  best at every offset from −0.4 s (0.84 to 0.90 of the pairs), and the lean itself at z + 0.1 s (0.92). No threshold
  and no J of the held leans had been computed when this was written.
- **The other crossings** are now listed by kind (`tools/sign.py`): shallow (the lean stays under 45° until the deck is
  back under 30°); a lean of 45° that the episode rule leaves out (within 0.4 s of the ride's end, or within 0.5 s of
  the last one); and a second pass of 30° inside a deep lean. This changes no count of §4.
- **M4 has failed on seeds 1 to 5** (`tools/ledger.py`: the rest less δ\* over z to z + 0.3 s is −0.051 rad on the
  climbs' falls and −0.047 on their come-backs; 5 of 12 falls above the come-backs' median). It is reported as it is.

## Amendment A3, 2026-12-15, 17:55 UTC: a wrong count in §2, and three readings that were not registered

*Written before any row of seeds 6 to 10 is read.*

- **R1's count in §2 was wrong.** I quoted 21 (T2 7, C 14), which is the coordinator's rule (the lean's size half a second
  before the fall's time). By §2's own wording (the lean toward the side it has on the last standing step, 30 steps
  before that step) it is **19 (T2 7, C 12)**. Both readers agree (`tools/recount.py`, `tools/second.py`). The two left
  out: seed 2 `hisway:climb` wave 7 (34.9° at 30 steps before the last standing step, 35.2° one step later) and seed 4
  `hisway:climb1` wave 3 (53.6° one way half a second before, and it falls on the other side). The wording stands. The
  coordinator's count is given beside it everywhere.
- **Not registered, and said so wherever they are used:**
  - `tools/stick.py`: the deep leans by how soon the stick is let go after z, split by the held sign. It came out of
    seeds 1 to 5. On seeds 6 to 10 it is read unchanged.
  - `tools/early39v.py`: `fastRail=early` beside `fastRail=on` on 3.9v phase 2's saved rows (T1 and T2, seeds 1 to 5),
    with this round's classes and R1.
  - `aim.ts`: the balance's own steady turn at full stick on Vicente's address, computed from the design code with no
    ride (3.8d's `steady-metres.ts` with this address's weights).

## Amendment A4, 2026-12-15, 17:59 UTC: probe P1, the stick let go at the sign (a drive, no hand)

*Registered before any of its rows exists. No row of seeds 6 to 10 has been read.*

- **What the rows cannot settle.** On seeds 1 to 5 the leans the held sign flags come back when the stick is let go
  within 0.3 s of z (10 of 13) and fall when it is held (14 of 16) (`out/stick-s1-5.txt`, not registered). But that
  let-go is T2's scheduled release at tS 3.0, or the climb drive easing its own stick. It is not chosen by the sign,
  and it falls on other leans than the ones that fall today. Would today's falls come back if the stick were let go
  when the sign fires?
- **The probe** ([`carve-probe-dt.ts`](carve-probe-dt.ts), header item 3): the drive suffix `:lg` with the key
  `LETGO=<rate>:<speed>`. A `:lg` ride is its plain drive in every way but the stick the bot sends. On the step 4 steps
  after the deck first passes 30° toward a full stick, if the lean came in at `<rate>` or more over the six steps
  around the crossing and the speed through the water at the crossing was `<speed>` or more, the bot sends no steer
  until the body's lean is back under 30°. Then the drive's own stick again. Only the bot's input changes: no hand
  and nothing written into the game.
- **The dose is fixed:** the held sign's thresholds, 28.575°/s and 10.2275 m/s (`out/sign-chosen.json`, 2c0cccc4). The
  bot reads the true state with no delay; a rule in the rider would read the balance's own estimates. So the probe says
  what the let-go can do, not what a build will do.
- **The zero dose:** (a) the plain drives ride in the same process, and their rows must equal 3.9z phase 2's as text,
  except `lq`; (b) a `:lg` ride with no let-go must equal its plain twin of the same process row for row, except the
  script's name.
- **The rows:** the climbs, `hisway:climb:lg` and `hisway:climb1:lg`, seeds 3 to 5 (in the `L` jobs) and then 1 and 2
  (`P`); T2's `hisway:left:lg` and `hisway:right:lg`, seeds 1 to 5 (`PT`). [jobs-p1.txt](jobs-p1.txt).
- **The readings,** each `:lg` ride beside its plain twin (`tools/letgo.py`):
  1. the let-gos: how many, on which leans; the plain twin's lean (fell first, came back, or no deep lean) and whether
     the `:lg` ride's lean came back under 30°; the run-aways (R1) and the falls by class on the plain rides and on the
     `:lg` rides, with the rides that change class and the rides that end 0.25 s or more sooner;
  2. the turn kept, paired on the rides standing in both: the heading gained from z to z + 0.5 s and to z + 1.0 s, the
     peak yaw rate from z to z + 1.0 s, the speed at z + 1.0 s.
- **What I expect:**
  1. of the plain rides' deep leans that fell first and that the rule lets go, at least two thirds come back on the
     `:lg` twin;
  2. the run-aways (R1) on the climbs' `:lg` rides are at most half of the plain rides';
  3. the heading gained by z + 0.5 s is within 5° of the plain twin's (the median of the paired differences);
  4. at most 1 `:lg` ride in 10 ends 0.25 s or more sooner than its plain twin.

## Amendment A5, 2026-12-15, 18:39 UTC: what else was added without a registration

*Written before any row of seeds 6 to 10 is read. Nothing here changes §2, §4, A2 or A4.*

Each of these came out of seeds 1 to 5 and is named "not registered" where the README uses it:
- `tools/leadup.py`: the 0.6 s before z, and each lean's own swing of load and yaw rate in the 0.8 s before z.
- `tools/after.py`: the heading, speed and peaks after z on the flagged leans, the stick let go beside the stick held.
- `tools/estsign.py`: the held sign read on the balance's own estimate (the `lq` rows) and on the game's own bank rate.
- `replay.ts` with `tools/replay.py`: the ankle's command recomputed at the logged estimates under other pictures.
- Two controls beside the registered checks: the feet's own edge beside the hull's lever (`tools/lever.py`,
  `tools/ledger.py`), and the push against the ankle's torque and the feet's load × their centre of pressure
  (`tools/ledger.py`).
- The yaw side, the twist and the hand's force are read in the ledger though §3 did not list them.

**Probe P1's first rows are read** (the climbs of seeds 3 and 4, 18:24 UTC): its registration (A4) was pushed at
f1dd49a2, before its bundle was built.

## Amendment A6, 2026-12-15, 20:03 UTC: the test is read, and what was not run

- **Seeds 6 to 10 were read at 20:01 UTC,** once, with the signs as committed (`out/sign-chosen.json`). Neither holds by
  §4's line: the README's §4.3 has the counts. Nothing was re-chosen.
- **One early look, said here:** at 19:05 UTC, with the climbs of seeds 6 to 10 complete and T2's still running, I ran
  the same test on the climbs alone (5 of 18 and 0 of 12; held 10 of 16 and 2 of 11). It changed no threshold and no
  rule. The counts in the README are the full set's.
- **Not run:** probe P1's rows on the climbs of seeds 1 and 2 (`P`) and on T2 (`PT`). The machine was slow (a job took
  30 minutes), so I stopped the queue when seeds 6 to 10 were in. P1's result is the climbs of seeds 3 to 5 alone.
