# 3.8u brief: the turn's entry through the body (the half sink with the faster lean, at the stick's onset)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 10:18 UTC, under rule 8 and his "continue the surfer movement work"
(relayed, about 10:17 UTC). Builder: Opus at high effort (an implementation with open causes). Branch `claude/entry-pace`, from
`claude/reverse-check` `6c26edca` (V2's reversal sink and pace, D1, the probes and readers).*

## Why

- **His complaint is the turn's agility,** at entry as well as at a reversal:
  - "the agility turn still an issue";
  - "back straight instead of leaning inside";
  - his clip: the low at each turn's entry, with the board on its rail.
- **The lean asked is paced** by `LEAN_IN_RATE` (1.4 rad/s, 80°/s) at a turn's entry too: the full 50° lean takes about 0.63 s
  (3.8o).
- **At a reversal,** 3.8r and 3.8s (reviewed) found that the doubled pace is safe only with a half-rung sink.
  - The sink unloads the board and lowers him, so the faster lean does not swing the board the old way first.
  - In Compress with the dry legs: +15–21° the new way after 1 s, no more falls, held on new waves.
- **At entry, only the halves have been tried:**
  - the half sink alone (3.8q's E2): steadier, no faster;
  - a faster lean alone (3.6l, on the balance's picture): turns the board the wrong way first.
  - Together they are untested.

## The question

At a turn's entry (the stick's onset from centre), does the half-rung sink with the lean's pace doubled turn the board further and
lean him in sooner, without more falls? Report both goals per stance.

## Scope: one switch (`?entryPace=...`), at most three values, registered before any row

- **U1:** at the stick's onset, the half-rung sink (3.8q's E2 depth and timing) with the lean's pace doubled over the entry window. The
  window is yours to justify, for example until the lean asked reaches its target.
- **U2:** U1 only when Compress is held. Standing tall lost rides under V2 at reversals; Crouch has no rung below.
- **U3, a diagnostic:** the doubled pace at entry without the sink. It is the control that shows what the sink adds.
- **The rules stay:**
  - Rule 2: the legs' and balance's own actuators, inside today's limits.
  - Rule 10: the stick sets the turn; a plan may shape the lean.
  - Rule 12: the sink comes back to the held stance, never above it.
  - Rule 13: the surfer sinks into each turn on his own; this is that sink, with a faster lean.
- **Leave out:** reversals (V2's) and the entry dip D1. Port 3.8q's E2 code (`claude/dip-order` `84c53895`) if this branch lacks it.

## Benches and lines

- **Arms,** on his address with the braced legs, and the same with `&deckHollow=dry`:
  - the base;
  - U1, U2 and U3;
  - U2 with the dry legs.
- **Benches:**
  - b1 and b2 (Canyon Big seeds 1–3);
  - m8, his way steered (`hisway:left|right`) and unsteered;
  - held-out Big seeds 4–5 on b1 for the arm that passes on seeds 1–3;
  - the full report for every arm that meets rule 9's lines 1 and 2 on b1.
- **Measures, paired with the base:**
  - balance falls by stance over the hold;
  - H by tS 2.5 (b1) and by tS 3.0 (b2);
  - the run-on;
  - the body's bank and the rail at +0.25, +0.5 and +1.0 s after the onset;
  - the board's yaw rate in the first 0.3 s (does it turn the wrong way first?);
  - lasting rides lost and gained.
- **Rule 9 against braced** (and against the dry legs for the dry arm):
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. the paired H by tS 2.5, median ≥ 0;
  3. no ride that lasts with the base falls;
  4. no report group worse.
- **Rule 5:** no sooner fall at low speed on his way, steered.

## Controls

- The switch off: the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
- The Canyon byte check at the reference.
- `tsc -b` clean, and the touched suites by path, the gain lock among them.
- Reversal and straight rides are untouched by the switch, row for row.

## Logistics

- **Worktree:** `.claude/worktrees/entry-pace`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - At most 4 game processes of your own. Start none while 8 or more node processes with `--max-old-space-size` run machine-wide.
    3.8t runs beside you.
  - If the coordinator messages a lower cap (he may play), follow it at once.
- **Git:**
  - Never edit a script while it runs.
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/entry-pace"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- Each arm against its base, per stance.
- Rule 9 and rule 5.
- The controls.
- What is not done.
