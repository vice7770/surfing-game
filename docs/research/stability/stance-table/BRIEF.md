# The stance table: every stance on today's game (the stance model's step 1, part 2)

*Work order by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15. Builder: Opus 5.5 at high effort, because the
drives are specified but the reading is not mechanical. Branch `claude/stance-table`, from `claude/stance-step1` 79aff600.
Its `src` is c885add4, the build Vicente plays. **Measuring only: no change to `src`.***

## 1. The question

Vicente, 2026-12-15 (rule 22): stances are "something that can be hold for a long time and affects overall qualities around
the surfer, like compress increases stability and turn angle".

**What does each stance do today, on the same waves, on Vicente's address?** No bench has ever driven all of them there.
[`../../stance-model/DESIGN.md`](../../stance-model/DESIGN.md) §5 has what each should do, §10.1 what is measured, and
`REVIEW.md` beside it the corrections. This table is what every later step of that design is read against.

It starts now, without waiting for the lean arms: it measures today's game, so their answer doesn't change it.

## 2. The stances

| Stance | Input |
| --- | --- |
| Normal | none |
| Medium crouch | the crouch at a light pull. Find the pull that gives the medium crouch and not the tuck (DESIGN §4.1, §5.4), and say which you used |
| Tuck | the crouch at full pull |
| Compress | Compress at full |
| Snap | Snap held |

**Every stance rides Vicente's way but for the stance held:** the stance from tS 0.2, the trim at +1 from the stand and let
go once the board passes 4.4 m/s. The bench's `hisway` does this for Compress only. Add a drive family for the others (for
example `way:<stance>:<drive>`) in a copy of `../carve-falls/carve-probe.ts` in your own folder. `way:compress:*` must then
equal `hisway:*` as text, on every row.

## 3. The runs, in this order

1. **Compress let go** (seeds 1 to 3). Straight ride, Compress let go at tS 1.0 (`release0` exists), and let go with the
   stick going to full at the same moment, left and right (`release0:left`, `:right`). This is the rise the goal clip's pump
   needs, and no saved ride has it.
2. **The turns** (seeds 1 to 5), all five stances in one process per seed, so every stance rides the same waves: full stick
   for 1 s, left and right; the stick thrown across (`rev`, `revR`); full stick for 2 s, left and right.
3. **The climbs** (seeds 1 to 5): `climb` and `climb1`, all five stances.
4. **Straight, 8 s** (seeds 1 to 10), all five stances.
5. **Into and out of each low stance** (seeds 1 to 3). Straight, pressed at tS 2.0, let go at tS 4.0.
6. **The hand held** from tS 1.0, straight (seeds 1 to 3): normal, medium crouch, Compress.
7. **The front pump** pressed once a second from tS 1.0, straight (seeds 1 to 3): normal, medium crouch, Compress.
   `../front-pump-legs/legs-ride.ts` has the press.

Vicente's address with `fastRail=on` everywhere. [`../stance-step1/jobs-p1.txt`](../stance-step1/jobs-p1.txt) has the job lines. If
a process can't carry all the riders, split by drive, never by stance.

## 4. What to read

**Register it before any new row is opened.** One table, a column for each stance, every stance against normal on the same
waves (paired medians, with the number of pairs):

- **Falls** by 3.9z's classes (`../rider-water/REGISTRATION.md` §3), on each drive.
- **The run-aways:** how many leans reach 45°, how many of those come back under 30°, how many fall first
  (`claude/deep-turn`'s work order §1 has the reading).
- **The turn:**
  - the board's own heading at +0.4, +0.6, +1.0 and +1.5 s, and when it has turned 5°;
  - the peak turn rate; the body's lean, the deck's roll and the rail at +1.0 s;
  - the path's turn at +1.0 s beside it, because earlier tables quote that one.
- **The stick thrown across:** how long the board goes on turning the old way, and when it is back at the same heading.
- **Speed:** at +1.5 s, and 2 s after the release; on the straight ride at 2, 4, 6 and 8 s.
- **Into and out of each stance:** from the input to 90 % of the depth; from letting go to tall, and to settled. Say how you
  define each from the leg's length. DESIGN §5 reads "about 0.5 s to rise, then 0.5 s to settle" off the code. Is it so?
- **The hand:** the share of steps it is in the water, and the speed it costs for each second held.
- **The pump:** the net speed a press adds or costs, and the falls.
- **The lowest balance reserve** on each drive, and which part sets it.

Then say, stance by stance, which of DESIGN §5's targets today's game already meets and which it misses. No pass lines: this
is a measurement.

## 5. Controls

- **R0:** Compress's rows equal 3.9z phase 2's on T1, T2 and the climbs (`<scratch>/39z/p2/runs/{T/on/T1,T/on/T2,C/on}`), and
  the straight rides equal 3.9x's (`<scratch>/39x/runs/on`), as text.
- **R1:** before the first input that differs, every stance's rows on a wave are the same.
- **R2:** each stance's input reaches the rider, and the depth it reaches is the one DESIGN §4.1 gives.
- **R3:** a second reader with no shared code recounts every number in the main table.

## 6. Checkpoints

- **Checkpoint 1,** after runs 1 and 2: the rise from Compress, and the turn table. Commit, push and hand back.
- **Checkpoint 2,** after run 4: the climbs, the straight rides and the whole table.
- **The end:** runs 5 to 7, and the comparison with the design.

I review each as it comes and send you on.

## 7. Rules

[`../stance-step1/BRIEF.md`](../stance-step1/BRIEF.md) §5 (what stays closed) and §6 apply, with these changes:
- **One game process of yours,** 8 on the machine. Three other rounds run beside you. The queue
  (`../carve-falls/tools/queue.py`) reads your share from `<scratch>/st1/caps`. Set `R39V=<scratch>/st1`. I raise the share
  when another round ends.
- **Push** to `refs/heads/claude/stance-table`, and write in `docs/research/stability/stance-table/`.
- **Raw rows** stay in `<scratch>/st1`. Compact tables and the readers are committed.
- **The other rounds' folders** (`<scratch>/ss1`, `ts1`, `dt1`) and the saved rides are read only.
