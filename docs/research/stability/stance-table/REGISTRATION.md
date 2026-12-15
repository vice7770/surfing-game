# The stance table: registration

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-15, from 17:15 UTC, on `claude/stance-table`, from the work order
[BRIEF.md](BRIEF.md) at 2597e859. Measuring only: nothing under `src`. Later changes are dated amendments in §10.*

## 0. What I had seen before writing this

- **No new row.** Seed 1 was running while I wrote. Its rows are not opened before this file is pushed. Only R0 reads
  them, as text, and prints "equal" or "not equal".
- **The saved Compress rows:** their field names, kinds and line counts.
- **Published results:** the documents the brief points to. So I know what Compress does on T1, T2 and the climbs, what the
  four stances did on the older addresses, and the deep turn's count for Compress (49 deep leans: 28 back, 21 fell).
- **Code:** how the legs go down and rise (`prepareLeg`), the crouch's share by trigger (`manualCrouchShare`), the hand and
  the pump's press, at c885add4.

## 1. The runs

**The bench:** [stance-probe.ts](stance-probe.ts), a copy of `../carve-falls/carve-probe.ts`; its header lists the changes.
Vicente's address with `fastRail=on`, Big on the Canyon, 8 s a ride. Bundle built at 662f7e75.

**One process a seed carries every stance and every drive,** so all of them ride the same sea. The seven runs of the brief's
§3 are therefore done together, seed by seed, instead of one after another. I read them in the brief's order.

| Group | Drives, `way:<stance>:` | Stances | Seeds |
| --- | --- | --- | --- |
| R, the rise | `release0`, `release0:left`, `:right` (the bench's own: Compress let go at tS 1.0, the stick for 1 s) | Compress | 1 to 3 |
| T1 | `left`, `right`, `rev`, `revR`, the stick from tS 1.0 for 1 s (each way) | five | 1 to 5 |
| T2 | `left`, `right`, for 2 s | five | 1 to 5 |
| C | `climb`, `climb1` | five | 1 to 5 |
| S | `straight` | five | 1 to 10 |
| I | `inout`: the stance from tS 2.0 to 4.0 | the four low ones | 1 to 3 |
| H | `hand`: the hand key from tS 1.0 on | normal, medium, Compress | 1 to 3 |
| P | `pump`: a press at tS 1.0 and every second after | normal, medium, Compress | 1 to 3 |
| X | 3.9x's `none:straight`, a control | – | 1 |

**The five stances.** In every one the trim is at +1 from the stand and let go once the board passes 4.4 m/s through the
water. The stance is held from tS 0.2.
- **Normal:** no key.
- **Medium crouch:** the crouch at **0.72** of the trigger. By `manualCrouchShare` that is 0.1955 m [C], the crouch's whole
  depth without the tuck, the depth DESIGN §4.1 gives its column for, and the pull 3.9o and 3.9p held.
- **Tuck:** the crouch at 1, 0.45 m. **Compress:** 1, 0.30 m. **Snap:** 1, 0.30 m.

**A warning about the medium crouch** [C]: from 0.6 of the trigger up, the tuck comes in. At 0.72 a tenth more of trigger
is 0.10 m more depth. On the keyboard the crouch key always ends in the tuck.

## 2. Words, fields and frames

- **A ride** is one drive, stance, seed and wave with a stand. **A wave** is a seed and a wave number.
- **A standing step** is an `f` row with `ph` `standing` and `at` 1, joined to the other rows by `tS` (seconds after the
  stand; a step is 1/60 s).
- **P,** the press of the stick: the first standing step with `f.st` ≠ 0 (T and R). κ is its sign. **R,** the release of the
  stick: P + 1 s on T1 left and right and on group R, P + 2 s on T2.
- **L,** Compress let go: the first standing step, after one with `f.sc` > 0, with `f.sc` = 0. **I,** the stance's press: the
  first standing step with `f.sc` > 0.
- **A mark** P + x is the standing step nearest it, within 0.009 s. A ride is **up** at a mark if that step exists.
- **Fields:** the board's heading `o.hdg` and the path `f.crs` (the ground course), in degrees in the world's frame, as change
  since P, wrapped; the body's lean `o.bank` and the deck's roll `o.roll` (degrees from the world's vertical); the rail
  `o.rail` (degrees from the water); the turn rate `f.yaw` (deg/s); the speed through the water `f.vW` and over the ground
  `f.vG` (m/s). All but the speeds are × κ, so + is toward the stick.
- **The leg's depth** d = −`w.le`, metres below the riding stance along the leg. It holds the leg spring's sag, about 0.02 to
  0.03 m under body weight, so a tall rider reads about 0.02. The stance's own target is `w.hd`, the legs' aim −`w.lr`.
- **The bar** is `f.res`, the part that sets it `f.lim`.

**Pairs.** A stance is read against normal on the same drive, seed and wave, both up at the mark. Each cell gives the pairs,
the stance's median and normal's on those pairs, the median of the paired differences, how many of the pairs are higher, and
a 95 % interval (10,000 resamples of the waves, `random.Random(20261215)`). Left and right are given apart and together.
The stance's median over all its own rides up at the mark stands beside it, with its count.

**Rides drop out by falling,** and stances fall at different times. So for every mark I list how many rides of each stance
are still up there.

## 3. Falls (every drive)

- **3.9z's classes** (`../rider-water/REGISTRATION.md` §3) in order: take-off (before tS 2.0), stall (2.0 to 8.0 s, the median
  `f.vW` over the attached steps with tS in [fall − 0.6, fall − 0.3] under 6 m/s), balance (the rest by cause `balance`),
  other, lasting.
- **Apart:** falls from P to tS 2.0, once per wave and side on T. Balance falls into the turn (from P to R), within 2 s after
  R, and later.
- **By ride against normal:** lost (normal lasts, the stance falls), saved, 0.25 s or more sooner, 0.25 s or more later.

## 4. Run-aways (T1, T2, C)

A **deep lean** starts on the first step with |`o.bank`| ≥ 45°, if the ride's fall is 0.4 s or more away. It **comes back**
when |`o.bank`| goes under 30° 0.2 s or more before the fall. It **falls first** if the ride falls before that. If neither
happens by 8 s it is still over. The next one starts only after it has come back, and 0.5 s or more after the last step at
45°. This is the deep turn's count made mechanical (`claude/deep-turn`, `review/coordinator-deep.py`). Its count for Compress
on T2 and C together is 49: 28 back, 21 fell. If mine differs I say by how much and why.

## 5. The turn (T1, T2)

- **Heading** at P + 0.4, + 0.6, + 1.0 and + 1.5 s, and the **path** at + 1.0 s beside it. The first three come from T2, where
  the stick is held throughout. P + 1.5 is given for T1 (stick off since + 1.0) and T2 (stick on) apart.
- **Turned 5°:** the time from P to the first step with the heading 5° or more toward the stick, on T2. A ride that has not
  by its fall or by P + 3 s is "not reached", and counts as longer than the rest in a median.
- **Peak turn rate:** the largest κ·`f.yaw` from P to P + 1.5 s, on rides up at P + 1.5 s.
- **The lean, the roll and the rail** at P + 1.0 s on T2.
- **T1 and T2 are one ride until tS 2.0.** Checked as text in R1, and counted once where it matters.

**The stick thrown across** (`rev`, `revR`). X = P + 1.0 s, when the stick changes sides, on rides up at X. κ is the first
side's.
- **Goes on turning the old way:** from X to the first of three steps in a row with κ·`f.yaw` ≤ 0.
- **Back at the same heading:** from X to the first step after that with the heading back at X's value.
- Not reached by the fall or by X + 3 s: "not reached", as above. I give the heading gained past X too.

## 6. The rise, and getting into a stance

**Into a stance,** on S from tS 0.2 (checkpoint 1) and on I from tS 2.0 (the end): from I to the first step with d at 90 % of
the stance's depth (`w.hd` at I + 0.5 s). **The depth held:** the median d over tS 1.0 to 3.0 on S.

**Out of a stance,** on R (from tS 1.0) and on I (from tS 4.0). dL is d on step L.
- **Half and 90 % of the way up:** from L to the first step with d ≤ 0.5·dL and d ≤ 0.1·dL. The second is "tall".
- **The top:** the step with the least d from L to L + 1.5 s, and the height there.
- **Settled:** from L to the first step from which d stays within 0.02 m of its own median over L + 1.5 to L + 2.0 s for
  0.3 s, looked for from "tall" on. Only rides up at L + 2.0 s.
- **The code's own clock** beside it, from the legs' aim `w.lr`: from L to the first step with `lr` ≥ 0, and from there to the
  first later step with `lr` ≤ 0.004 m. This is what DESIGN §5's "0.5 s to rise, then 0.5 s to settle" was read off.
- **How hard:** the fastest rise `w.lv`, the largest and least leg force `w.lf` over body weight (`b.mr` × 9.81), L to L + 1.0 s.
- **What it does to the ride:** `f.vW` at L + 0.25, 0.5, 1.0, 1.5, 2.0 and 3.0 s less Compress held straight on the same wave
  (group S), both up, and against normal straight. The falls by class, and those within 2 s of L.
- **With the stick going over on the same step** (`release0:left`, `:right`): §5's turn readings on T1's marks, paired with
  Compress held and with normal on the same wave and side (T1), and the same leg readings.

## 7. The rest

- **Speed:** `f.vW` at P + 1.5 s and R + 2.0 s (T1, T2); on S at tS 2, 4, 6 and 8 s (the last standing step for 8), over the
  ground beside it. Paired with normal.
- **The lowest bar,** and the part that sets it: in the turn (P to P + 1.5 s, rides up there; T1 and T2), on the straight ride
  (tS 1.0 to 3.0 s), and on every drive from the stand to tS 5.0 s or the fall (the stability report's `lowest`), for the rides
  up at 5.0 s and for the rest. The share of standing steps under 0.3 (the red), tS 1.0 to 5.0 s.
- **The climbs:** beside the falls, the run-aways and the bar, the time from the stick's first step to `s.pH` ≥ 40° (the first
  turn come round, 3.9z's rule), and the falls in it, in the up turns (`s.ph` 1 with `c.m` 0, or `c.m` 1) and elsewhere.
- **The hand** (H): the share of the held standing steps with |`b.Fhd`| > 1 N, and with a side found (`x.hs` ≠ 0); the same
  share without the key on S. The speed less the same stance's straight ride (S) at 1, 2 and 3 s of hold, and per second held.
  The falls within the hold against S's.
- **The pump** (P): presses sent, started and refused (`x.fp`). Net speed against S at 1.0 s after each press, and at tS 2, 4
  and 6, over the presses so far. The falls against S's.
- **Against DESIGN §5's targets,** line by line for each stance: meets, misses, or not read here. The first line for Compress is
  its own: the heading 1.5 s after the stick at least normal's on the same waves.

**It decides nothing.** There are no pass lines. A difference whose interval holds 0 is called "no difference shown".

## 8. Controls

- **R0:** `way:compress:*` equals the saved `hisway:*`, as text and in file order, once the script's name is put back: T1, T2, C
  (3.9z phase 2) on seeds 1 to 5, and straight (3.9x's `hisway`) on seeds 1 to 10. 3.9x did not write `cp` and I do not write
  its `sx`, so those kinds are left out there. Beside it, `none:straight` on seed 1. Seed 1 is checked before seed 2 starts;
  a mismatch stops the round.
- **R1:** as text, with the script's name taken out, on every wave: the five stances' rows with tS < I are the same on every
  drive; within a stance, every drive's rows before its own first different input are the same (T1, T2, `rev`, S and R until tS
  1.0 s; T1 `left`, T2 `left` and `rev` until tS 2.0; `climb` until 0.5 s; I until 2.0 s against normal's straight ride; H and
  P until 1.0 s). The `x`, `s`, `sd`, `c` and `bd` rows are left out: only some drives write them.
- **R2:** `f.sc` is 0, 0.72, 1, 1, 1 on every standing step from I on, `w.hd` is 0, 0.1955, 0.45, 0.30, 0.30, and d gets there
  (§6). `f.tr` is the same in every stance until the speeds part.
- **R3:** a second reader with its own loader and its own fall list, no shared code. It recounts every number in the main table.
- **The published counts:** Compress's falls equal DESIGN §10.1 on T1, T2 and C, and 3.9x's `hisway` falls on S's seeds.

## 9. What this can't say

- Bots ride, not Vicente. One board, one swell size, one spot.
- Five seeds are about 30 stands a drive, on about 25 waves. A difference of 1 or 2 falls is not a difference.
- The stances are held at once and for good. Vicente's own hands mix them.

## 10. Amendments

**1. 2026-12-15, 17:45 UTC, after reading seed 1 to try the readers** (R0 and R1 equal; nothing of seeds 2 to 10 read).
- **The leg's depth holds no sag.** §2 said a tall rider reads about 0.02 m. The rows say otherwise: `w.le` is 0.000 at the
  riding stance and −0.300 in Compress, so the code measures the leg from its loaded length. d needs no correction, and no
  reading changes.
- **R2 leaves out the step the key changes on.** The bench's clock puts tS 0.2 a hair under 0.2 on some waves, so the key goes
  down on tS 0.2 or 0.2167. I is read from the row, so no reading changes.
- **Compress's target goes under 0.30 m** for a moment on the reversals (down to 0.375). That is `reverseDip`, in Vicente's
  address, not an error.
- **Paired differences with "not reached" on both sides** count as 0, and a set with any "not reached" gets no interval.

**2. 2026-12-15, 17:57 UTC, names only.** Vicente settled the stances today: three, from tallest to deepest, normal, **Crouch**
and Compress. Vicente's Crouch is the medium crouch of §1 (0.72 of the trigger, 0.1955 m), so the tables call it Crouch, between
normal and Compress. The tuck keeps its own column, "the tuck, for a tube". Snap keeps its column, though Vicente did not count
it as a stance. The drives' names in the rows stay as they are (`way:medium:…`).

**3. 2026-12-15, 17:57 UTC, one count added to the rise (group R),** at the coordinator's request, before any row of seeds 2 and 3
was read.
- **Why** [C, checked in `prepareLeg`, `src/physics/AttachedRider.ts` at c885add4]: letting Compress go, the legs' aim rises no
  faster than `projectionCatch`, g·√(m/k) = 0.59 m/s at the new rider's leg (20 kN/m), so that the feet stay loaded (lines 6432
  to 6434). That limit holds only while `fromCompress` is true (line 6432), and line 6411 clears it as soon as anything asks the
  legs down. For this rider that includes the balance's own knee bend (`human.knees`). Once cleared it does not come back until
  Compress or Snap is held again. From then on the limit is 2.5 m/s, and the 4 cm rise over the riding stance is dropped too.
- **The count:** on how many rides does `w.lr` rise faster than 0.65 m/s, step over step, in the second from L? For those rides
  and for the others apart: the time to 90 % of the way by the aim and by the leg (d), the least leg force over body weight from
  L to L + 1.0 s (or the ride's last standing step), and the falls within 2 s of L. Beside them, how many of the same waves fall
  in those 2 s with Compress held.
- **What I was told and had seen:** the coordinator had read seed 1 quickly, unregistered: the limit held on 12 of 15 rides (90 %
  at 0.50 s by the aim) and was lost on the 3 rides of wave 8 (0.33 s), which fall by 1.7 s whether Compress is let go or not. I
  had read seed 1's rise too, without this count. So seeds 2 and 3 are the test.

**4. 2026-12-15, 19:56 UTC, after reading seeds 1 to 5** (checkpoint 1).
- **A fault of mine in R1, mended.** Leaving the key-change step out of R2 (amendment 1) also dropped that row from R1's text, on
  one side of two comparisons. They read NOT EQUAL for that one row. Mended in `tools/controls.py`: all eleven are equal.
  No reading used that code.
- **One reading added, not registered:** the falls within 2 s of letting Compress go with the stick over, set ride against ride
  (`tools/rise_falls.py`). I added it because the registered table showed more of them than I expected. Treat it as a lead.

**5. 2026-12-15, 20:09 UTC, after the coordinator's review.**
- **The stick thrown across is read on boards that had come round 5° or more** by X (`tools/across.py`). "Back" needs the heading to have
  gone more than 1° past X's first. My §5 rule counted boards that had hardly turned: the coordinator's correction.
- **The straight rides stop at seed 6.** Seeds 7 to 10 are not ridden, at the coordinator's word.
- **The let-go test** has its own registration, [LET-GO.md](LET-GO.md).

**6. 2026-12-15, 23:44 UTC, checkpoint 2.** I had read cp2.py's tables on every seed when I wrote this. The coordinator asked for readings
§3 to §7 do not have. They are added here before they are run, and marked "added" wherever they are quoted (`tools/rows.py`):
- **Time to 30°,** by §5's rule for 5°. For both times, the paired difference on the pairs where both rides get there.
- **The lowest bar and the speed for the moments** (the hand, the pump, letting go), each against the same stance held, on the same waves.
  The bar is read over tS 1 to 5 s for the hand and the pump, and 4 to 6 s for letting go on the straight ride.
- **The pump's height on the face:** the share of the face's height `b.ff` and the height itself, `b.ff` × `b.fh`, where the wave frame is
  valid in both rides; and the net speed 1 s after each press by the press's number.
- **Balance falls as a paired difference a ride,** with the waves resampled.
- **The spread between seeds:** each seed's own median paired difference, and their standard deviation. **"No difference shown"** is now said
  when the 95 % interval holds 0 (§7's rule), **or** when the difference is smaller than that standard deviation.
- **How a ride ends** stays 3.9z's classes. The rows name no wave as a cause. Beside the stalls I count those whose rider is behind the crest,
  or out of any wave frame, 0.5 s before the fall.
