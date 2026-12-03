# 3.8o brief: the reverse turn (rail to rail in Compress)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 00:31 UTC, under rule 8. Builder: Opus at high effort (a
diagnosis with open causes). Branch `claude/reverse-turn`, from `claude/pitch-ledger` `426bdc0e` (the base of 3.8m and 3.8n).
A measurement round: nothing changes in the game by default, and nothing is served.*

## Why

- **His feel ride on port 5193** (relayed verbatim by the orchestration session, 2026-12-03 about 00:30 UTC): "looks good, could not
  notice a difference between &railWet=on. The staibility is better and the movement to but still to slow of a turn the surfer
  still turn to slow and responds very slow to a reverse turn. Example if i cut the wave inside to ride it, then cut to the other
  side to center in the wave or go down(all while in compress). The surfer simply does not turn after, once he fully turns he cant
  turn to in the other direction. Each goes against the video where the movement and direction is very fast like 0.1 s from a
  human, but in the game he surfers reaction is very slow"
- **His reference clip** (video read 31, `claude/video-ref-setup` `497de4f9`): low, tall and low again in about 0.8–1.1 s; the
  direction changes with the rhythm.
- **No round has measured the reversal.** 3.8h's top-turn bench (`<stance>:rev`, `claude/after-turn`) was a conditional
  diagnostic that never ran. The probe already has the drive: `<stance>:rev` steers +1 from TURN_AT for TURN_FOR, then −1 for
  TURN_FOR.
- **What is known about the turn's timing:**
  - the balance aims at the finished lean at once and brakes its own lean (3.6l);
  - the board answers the lean 0.2–0.25 s later (3.8e);
  - the turn runs at the rider's limits about 0.1 s after any kick (3.6v);
  - after a release the run-on keeps turning the old way (3.8k, 3.8m);
  - the hips' twist command swings to its ±100 N·m limit after a release (3.8k).

## The question

When the stick reverses after a full turn, how long does each part of the surfer and board take to answer, in Compress first
(then tall and Crouch)? What holds the board on its old rail and its old turn? Answer in physics terms (rule 2), so the next
round can make the reversal faster without a hidden motor.

## Scope

1. **Benches.** Use his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`,
   and the same with `&deckHollow=dry` (he rides it; it is not yet normal).
   - Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3.
   - `<stance>:rev` for tall, Compress and Crouch, with TURN_FOR 1.0 s and 2.0 s.
   - Add a right-first mirror (`:revR`, or your name for it), because the wave makes left and right different.
   - If cheap, add a reversal his way (Compress with the trim release, `hisway:rev`).
2. **The response, timed from the stick's reversal** (tS = 1 + TURN_FOR). Give medians by stance and side, with counts:
   - the balance's lean ask crossing zero;
   - the body's bank rate changing sign, and the body's bank crossing zero;
   - the board's roll crossing zero (the rail change);
   - the heading rate crossing zero (the old turn stops), and reaching 10°/s and 20°/s the new way;
   - the heading change the new way by +0.5 s and +1.0 s;
   - the balance falls during and after the reversal.
3. **What holds the old rail and the old turn,** read over the reversal window from the existing ledgers:
   - the roll ledger, or the bank ledger's pair view: the water's righting, the rider's ankle and hips, inertia;
   - the yaw ledger: the hull's pressure, the fins, added mass, the rider's yaw coupling;
   - the balance's ask, aim and brake, and each actuator against its limit (the ankle; the hips' ±100 N·m).
4. **At most two diagnostic what-ifs,** probe-only knobs, registered as an amendment before their rows. Pick them from what step 3
   shows. Examples: the hips' twist limit, the balance's brake on its own lean, or `railWet` (3.8m's switch, on `claude/rail-wet`;
   port it only if a what-if needs it).
   - A what-if is a diagnosis, never a design. No default, motor, bound, gain, weight or sense changes.

## Controls

- **Identity:** the probe's f, o, w and b rows on the rides both rounds share equal 3.8l's (f, o, w, b on the common fields).
- **Knobs:** any new knob is identity by default. With the knobs off, the quick report gives 26 of 26 identical to the braced
  baseline (`claude/braced-baseline` `d5331fba`).
- **Byte check:** the Canyon byte check stays at the reference if `src` changes.

## Logistics

- **Worktree:** `.claude/worktrees/reverse-turn`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` (the benches, the timing definitions, the ledger windows, your predictions) and push
  it before any Canyon row.
- **Processes:**
  - **Start no game process until the coordinator messages you "resume".** Vicente is playing, and his game must have the machine.
  - Until then: read the code, build the probe and the readers, unit-test, register.
  - After "resume": at most 3 game processes of your own, and none started while 7 or more node processes with
    `--max-old-space-size` run machine-wide.
- **Git:**
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/reverse-turn"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- The response times by stance and side.
- What holds the old rail and turn, with numbers.
- The what-ifs.
- The controls.
- What a faster reversal would need, in physics terms.
- What is not done.
