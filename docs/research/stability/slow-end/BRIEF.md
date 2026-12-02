# 3.8f brief: the slow end with the braced legs (a measurement)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 00:20 UTC. It was planned under rule 8, beside
3.8e, after 3.8d's review (`claude/lean-metres` README §16.3, line 3).*

> **Status:** planned and dispatched by the coordinator under rule 8 while Vicente sleeps.
>
> This is a **measurement round**: docs, probes and readers only, with no `src` change. Its answer feeds his open
> rulings (braced as a default, the damping's size) and 3.8e's review.

## Why

Every design built on the braced legs misses rule 9's lines 3 and 4 on the same rides, before its own change acts. The
labels below are from today's `baseline-full.json` and 3.8a's switch-on full report:

| ride | today | braced (`?legTwist=braced`) |
| --- | --- | --- |
| `med:s1:w6:hisway` | lasts, lowest reserve 0.000 | falls at +4.63 s (balance) |
| `med:s2:w11:hisway` | lasts, 0.000 | falls at +4.78 s (balance) |
| `med:s1:w10:hisway` | lasts, 0.377 | lasts, 0.130 |
| `med:s2:w2:hisway` | lasts, 0.149 | lasts, 0.034 |
| `big:s3:w6:none:left` | lasts, 0.038 | falls at +2.82 s (balance) |

- **So Medium has 16 balance falls, against today's 14** (his way 2 against 0). That holds in braced and in every arm
  built on it (3.8b–3.8d). This is line 4's miss.
- **The two Medium falls and the tall Big ride** are rides that last today, so line 3 misses too, read on every ride as
  the handoff words it.
- **3.8a's reading:** these are calm straight rides (yaw swing 1–2 deg/s) at 1–3.5 m/s through the water. They go over
  near the end of the 5 s hold, through the capture point. The rows part from tS 0.15–0.35. The mechanism was not
  traced. 3.8a called `big:s3:w6:none:left` the ride on the edge today, which every variant tips over.
- **The null-change floor** (2026-11-27; `ankleGain` 0.99 and 1.01 on today's game, three full reports) was one ride.
  Neither nudge flipped these his-way rides for today.
- **His open ruling on the damping's size:** 3.8a §7 item 9 and §8, and 3.8b's sensitivity `?legTwistDamp=0.5|1`.
  Braced borrows the game's 0.3 s braced ratio, which no source gives for the twist.

## The question

**Is braced's loss at the slow end of his way a real weakness of the braced legs, or luck at the edge? If it is real,
what carries the surfer over there, and does the damping's size (an existing switch) move it?**

Nothing is designed here.

## Read first

- **Rules 2, 5, 9 and 10:** in the handoff, `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`.
- **3.8a** (`docs/research/stability/lower-stance/` on this branch): README §4–§8 and its regressions table. That covers
  the braced switch, CF8 and the damping's size.
- **3.8b's `legTwistDamp`** (`agile-compress/`).
- **3.8c's slow-end trace** (`deep-lean/` §6.2): its `on` arm's pair toppled together about 2 s sooner at 1–3.6 m/s.
- **3.8d** README §7 and §16.3 (`lean-metres/`).
- **The stability system:** `docs/research/stability/README.md`, and `scripts/stability-report.ts` (its `--only` and
  `--reuse` options).
- **The null floor:** `<old scratch>/nullfloor/` (`m099`, `p0`, `p101` are today's full reports under `ankleGain` 0.99,
  none and 1.01; the reader is `nullfloor.py`).

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/slow-end`, from `claude/lean-metres` `a5f71279`.
- **No `src` change.** If a run needs a hook in `src`, stop and tell the coordinator.
- **The address:** his address
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three`,
  with and without `&legTwist=braced`.

### Q2, the runs

Register them and your predictions in `REGISTRATION.md` before you read any row.
1. **Nudges on braced:**
   - **What to run:** the Medium set (his way is the target) and `big:s3:w6:none:left`.
   - **The nudges:**
     - `ankleGain` 0.99 and 1.01 (the floor's nudges);
     - the bot's Compress press one frame earlier and one frame later (the probe's press time). His own presses vary
       by far more.
   - **Today's control:** today's nudged Medium rows may already exist in `nullfloor/`. Check that they still equal
     today's labels. If the probe differs, rerun today's control too.
2. **The damping's size:** braced with `&legTwistDamp=0.5` and with `=1`, on the same rides.
3. **A trace,** braced against today, of the two falling rides and the two reserve drops:
   - where the rows part (3.8a saw tS 0.15–0.35);
   - the twist's state;
   - the speed through the water;
   - which of the reserve's limits empties (the tipping margin, the knees or grip);
   - how the fall goes (the capture point).

### Q3, what to report

- **For each ride in each run:** whether it lasts or falls (time and cause), and its lowest reserve.
- **A verdict per ride, by a rule registered before the rows:**
  - "real": braced falls under every nudge, and today lasts under every nudge;
  - "edge": either one flips under a nudge;
  - or "mixed".
- **Each run's Medium balance falls and his-way falls,** against today's 14 and 0.
- **If a damping size recovers the Medium rides:** run Big with it as well. Give the 36 Compress and Crouch turns' falls
  and the heading change by tS 2.5 against braced. Report it as a measurement for his ruling, not as a design.
- **"For Vicente",** in plain, short sentences.

### Q4, the controls

- Every run prints its address and knobs.
- The probe's rows without the switch match today's full-report labels on Medium, ride for ride.
- The braced rows match 3.8a's `full-on` Medium labels.

## The evidence to return

- **The README:** the question; the runs and their registration; the per-ride table; the verdicts; the trace; the
  damping's size; "For Vicente"; findings; the edits How the Surfer Moves needs (if any); what is not done; and where
  everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Paths:**
  - `<old scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
    It holds 3.8a's `38a/full-on/` and the null floor's `nullfloor/`, read only.
  - `<new scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
    3.8d's rows are in `38d/` (read only). **This round's raw rows** go in `38f/`.

## Logistics

- **Processes:** at most 2 game processes, because 3.8e runs up to 6 beside you. Start one only while fewer than 8 run
  machine-wide. Ports 5184 and 5185 serve him; never stop them.
- **Work only in `.claude/worktrees/slow-end`.** Its `node_modules` is a link to the main checkout's.
- **Never touch** the main checkout or any other worktree. `roll-edge` is 3.8e's.
- **Usage:** the weekly window was at 14 % at 23:10 UTC. Stop new work near 99 %, and commit and push with notes.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/slow-end"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is a diagnosis (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
