# 3.8v brief: the quick lean-in in Compress, with the faster reverse turn, as one ride build

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 12:17 UTC. Written under rule 8 and his "continue with
all the work for movement. I will try everything developed after" (relayed, about 11:53 UTC).*

*Builder: Opus at high effort, because this is a merge into the rider's code with likely conflicts, and the two switches'
interaction is open.*

*Branch `claude/quick-lean`, from `claude/reverse-deep` `940c8a0d`. That is 3.8t's reverse turn in Compress only, built on
3.8s's `6c26edca`.*

## Why

### His complaints

- On 2026-12-02, at about 21:10 UTC, he said "the agility turn still an issue".
- He also said "the surfer still keeps his back straight instead of leaning inside to cut the wave".
- His recording that evening (`<scratch>/rec38m/read.md`) shows a long Compress turn:
  - the board near flat;
  - no inward lean;
  - the speed falling from 36 to 17 km/h;
  - a roll-over at 8.4 s.

### What 3.8u found

3.8u is on `claude/entry-pace` (interim `81579394`), and my own reader has read it again. It doubled the lean's pace at the
stick's onset, without the sink. That arm is U3, a diagnostic that acts standing tall and in Compress. It is the best Compress
entry so far.

- **b1, Compress:**
  - 7 balance falls against 9;
  - H by tS 2.5 +4.28° (23 pairs, 23 up);
  - the body's bank +3.8° at +0.25 s and +7.7° at +0.5 s.
- **b2, Compress:** +3.79° (21 pairs, 21 up), and 19 falls against 20.
- **Every ride it lost was a tall ride:** 4 on b1 and 2 on b2.
- **Composed to Compress only,** using U3's Compress rows and braced's elsewhere, my reader finds:
  - b1: falls 13/7/6, none lost, 2 gained;
  - b2: none lost.
- **What it costs:**
  - The board turns the wrong way more in the first 0.3 s. Its least yaw rate goes from −12.5 to −22.0 deg/s.
  - On his way on Medium waves (m8, Compress), 5 balance falls come 0.25 s or more sooner, at 3 m/s or more. That arm turns
    no faster there (−0.08°).
- **It was never run with the dry legs,** which the ride candidate uses.

### Other rounds this builds on

- **3.8t** (`claude/reverse-deep` `940c8a0d`): with `&deckHollow=dry`, `?reverseDip=sink-pace-compress` is the
  reverse-turn ride candidate.
- **The September lean-in study** (`docs/research/lean-in-study.md`, the old rider) found that "a body that leans faster than
  its turn pulls falls in". Feeding the reference's rate forward fell.
  - A doubled pace is not a feed-forward. On Big waves, 3.8u's did not fall more.
  - [I] The sooner falls on Medium waves fit the study, because a slower board builds its turn's pull more slowly.

### Do not retry

- **A faster return at the release.** 3.8i's E-pace2 and E-pace4, and 3.6p, found it cuts the run-on and saves no falls.
- **The half sink at the entry.** 3.8u's U1 and U2 were no better in Compress, and their left turns went over.

## The question

There are two parts:

1. In Compress only, with the dry legs, does the doubled pace at the entry turn the board further and lean him in sooner,
   without more falls, on new waves too?
2. Does it sit with the faster reverse turn in one build, with neither losing what it gained alone?

## Scope

1. **Merge 3.8u's switch commit `e7e64fe5`.** Both branches start at `6c26edca`.
   - Resolve `AttachedRider.ts` so that each switch acts exactly as on its own branch.
   - Prove it with the controls below.
2. **Add one value, `?entryPace=pace-compress`.** It is U3's doubled pace without the sink, with U2's gate (Compress held).
   - Off by default, pinned off online, carried by `stability-ride`.
   - Unit tests:
     - it acts only with Compress held;
     - it never acts at a reversal;
     - with both switches on, the entry's pace never runs on a reversal's tick, and V2 never runs on an entry's.
3. **Nothing else in the rider changes.** Rules 2, 10, 12 and 13 stay as in 3.8u's brief.

## Arms

All run on his address with the braced legs, on the same water.

| Arm | Address additions | What it is |
| --- | --- | --- |
| Ad | `&deckHollow=dry` | the base |
| Pd | Ad + `&entryPace=pace-compress` | the quick lean-in |
| Rd | Ad + `&reverseDip=sink-pace-compress` | 3.8t's candidate |
| PRd | Ad + both | the ride candidate |
| P | braced + `&entryPace=pace-compress` | by composition |

- **Arm P:** prove on b1 seed 1 that it equals 3.8u's U3 on the Compress rows and A0 elsewhere. Read seeds 2–3 by
  composition.
- **Reused rows:** reuse earlier rows only where a control proves them byte for byte on at least one seed per bench. Ad can
  reuse 3.8u's A0d, and Rd can reuse 3.8t's dry rows.

## Benches

- **b1 and b2:** Canyon Big seeds 1–3.
- **m8:** Medium his way, steered and unsteered, held 8 s.
- **The reversal bench** that 3.8r–3.8t used: `<stance>:rev|revR` and his way reversed. 3.8t's README says which.
- **Held-out Big seeds 4–5** on b1, b2 and the reversal bench, for Pd and PRd, if Pd meets lines 1–3 on b1.
- **The full stability report for PRd,** and for Pd if time allows. Compare it with the braced baseline and with the dry legs'
  report.

## Lines

Register these before any row is read.

### Rule 9, for Pd against Ad on b1

1. At most 9 balance falls on the 36 Big Compress turns.
2. Compress H by tS 2.5 ≥ 0, paired, with the run-on counted.
3. No lasting ride lost, in any stance.
4. No report group worse.

Read b2 the same way. Line 1's bar is b1's.

### The two switches together

- **PRd against Rd on the reversal bench:** none of these worse, read as 3.8t read them:
  - the reversal's new-way heading at +1.0 s;
  - falls;
  - lasting rides.
- **PRd against Pd on b1 and b2:** none worse.

### Also report

- **Rule 5 (his call, not a pass line):** on m8, the balance falls that come 0.25 s or more sooner, with the board's speed at
  each.
- **The lean he asked for:**
  - the Compress body's bank and the rail at +0.25, +0.5 and +1.0 s after the onset, and at the steer's peak;
  - the wrong way: the least yaw rate over tS 1.0–1.3, and the least heading.

### A read, with no new runs

On m8, compare U3's sooner falls (3.8u's rows) with the same rides under A0. Does the path to each fall start at the entry,
or after the release?

- **At the entry:** the body ahead of its pull, the September study's force line.
- **After the release:** the bank, the moment and the speed at the release.

This read is for the next design. It is not a line.

### Controls

- The quick report with every switch off equals the braced baseline.
- Each arm equals its base before the onset.
- Rd equals Ad on b1 and b2, which have no reversal.
- `tsc -b` is clean, and the touched suites pass.
- The Canyon byte check.

## Processes

- At most 4 game processes for this round.
- The machine cap is 8. It counts 3.8u's full reports (running now) and his game when he plays.
- Check the count before each launch.
- If he plays, I pause your rides and resume them afterwards.
- Do not start or stop any dev server.

## Order and hand-back

1. **Build first:** the merge, the switch, the tests and the controls. Commit and push. When PRd builds, send me one line, so
   that I can serve it if he asks before the benches end.
2. **Then the benches, in this order:**
   1. b1, with Pd and PRd, and the controls on seed 1;
   2. m8;
   3. the reversal bench;
   4. b2;
   5. the held-out seeds;
   6. PRd's full report.
3. **Write the README.** Mark each claim [M] measured or [I] inferred. Include:
   - "For Vicente", in plain short sentences;
   - the edits How the Surfer Moves needs;
   - what is his to decide.
4. **Commit and push:**
   - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
   - Push with `git push origin "HEAD:refs/heads/claude/quick-lean"`, and check it with `git ls-remote`.
   - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
