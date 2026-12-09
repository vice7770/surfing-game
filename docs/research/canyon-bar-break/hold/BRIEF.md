# Round W1b, the hold: does the 1.5 m wave hold his speed with his own rider?

*Brief by the Claude coordinator (Opus 5.5), wave track, 2026-12-09. One builder, Opus at high effort: it measures a rider
on faces it was not tuned for, and the causes of any loss are open.*

## His words

- 2026-12-04, his rule 15: "people do surf in small waves this wave should be enough to fulffill all my requests. The
  size of 1.5 m is enough for the surfer to move and not lose speed, maybe its the water mass, not sure but this need to
  be assign. I dont need to surfer 3meter waves to have stable speed"
- 2026-12-04: "once it refreshs the objective is too understand what is needed from the wave side, without it is not
  worth it to keep giving feedback on the movement for now"
- 2026-12-08, on the advisor's consult: "Yes, test it (Recommended)", to reopening his 2026-10-23 sandbar choice behind a
  switch that is off by default, and "Test both (Recommended)".
- 2026-12-09: "I dont have time to test, what work can your start without my input"

## Where things stand

- Round W1 (`claude/bar-break` `102558b9`, its README) built `?barBreak=kennedy|vb` on Canyon B's bars. `kennedy` passed
  every wave bar. `vb` halves the white line at Medium. The coordinator's check is in that README.
- W1's bot line used main's rider. It falls on the steeper faces within 0.5–1 s, so the line decided nothing.
- The surfer track's newest rider is `claude/flow-fix` `b56de8e8`. `claude/wave-ride` `90ce1544` is that rider with W1's
  code (`8435efd7`) applied and nothing else. This branch starts from it.
- His ride address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on`
  `&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`, plus `&barBreak=kennedy` or `&barBreak=vb`. Use exactly
  these switches. `flowW` stays off.

## The question

With his own rider and address, does Canyon B's 1.5 m wave (Medium) hold his speed on the face under `kennedy` and
`vb`, against today's wave? What does the steeper face cost his balance? Big is the second size.

## What to do

Work in this order. Run `kennedy` before `vb` in each part. Commit and push after each part.

1. **Rule 1 for the ride build.** With the switch off, `claude/wave-ride` must make the same water as `claude/flow-fix`
   `b56de8e8`.
   - Use W1's byte probe, `docs/research/thrown-lip/bytes-probe.ts` on main. Bring it over: this tree lacks it.
   - Bundle it from each tree and run it from that tree's root: Canyon B (`?canyonWaves=true`) and Canyon C (the
     default), 40 s each.
   - The rider's code is untouched: `git diff b56de8e8 90ce1544` changes no file under `src/physics`. Say so from the
     diff.
2. **The stability report on the three waves:** his address, `--mode full`.
   - Today's wave: `--extra '&cueLater=on&plantFloor=6&legTwist=braced&flows=three&deckHollow=dry'`. Then the same plus
     `&barBreak=kennedy`, then plus `&barBreak=vb`.
   - The report's build check must see `barBreak`. Add it to the printed switches in `scripts/stability-ride.ts` (the
     key list near line 250) and change nothing else, so the base drives stay byte for byte. Note it in
     `docs/research/stability/README.md` §2 on this branch.
   - Today's run is the reference. Pass it with `--baseline` as a file in the session scratchpad. Never write or move
     the project's `baseline-*.json`.
   - Report per group (`med`, `big`, and the quick groups) and per rule:
     - the rides that last their hold;
     - each balance fall and its time;
     - the lowest reserve.
   - Apply the report's three regression rules to `kennedy` and `vb` against today. List each regression and explain it.
3. **The speed on the face, from those rides** [M]. For each Canyon ride, give:
   - the ground speed and the speed through the water at tS 1, 2, 3, 4 and 5 s;
   - the board's height on the face, as a share of the local wave height;
   - its distance from the breaking front along the crest.
   Give the p50 and the range per rule, group and drive.
4. **W1's bot line with his rider.** Port the bot line in W1's `face-probe.ts` (on `claude/bar-break`) to his rider and
   address.
   - The rider is placed standing 2 m ahead of the curl at 5 m/s along its heading. It holds ψ 50° and 60° off the local
     fall line for 3 s by the probe's proportional steer, once tall and once in Compress.
   - Run 3 seeds × 12 periods: Medium, then Big. The rules are today, `kennedy` and `vb`.
   - W1's pass line stays: at least 2 s on the face (≥ 0.3 of H) at ≥ 6 m/s over the ground.
   - Report the pass counts, how each line ends (the end reasons), the ground speed at 1, 2 and 3 s, and the ψ held.
   - If the new rider will not hold ψ with W1's gain, tune only the probe's gain. Report the gain and the ψ held.
5. **Where the break starts** [M], per rule at Medium:
   - the curl's onsets from W1's measure: where they sit along the bar, the still-water depth there, and their distance
     from the shoreline;
   - whether the report's take-off spots move.

If the whole round would take more than about 6 hours of wall time, finish parts 1–4 for `kennedy` and today first, and
report what remains.

## Reference lines

Quote these lines, and do not change them.

- Shormann & in het Panhuis 2020, participant 1 (73 kg; waves about 1.3–1.4 m; GPS, so ground speed):
  - the mean of each wave's top speed: 7.3 m/s;
  - the speed into a bottom turn: 6.2 m/s;
  - the speed in a cutback: 5.7 m/s.
- The game today (3.9a): 23.5 and 17.5 km/h at tS 3–5, at the foot of the face.
- W1's peel ask at Medium: 7.6–8.3 m/s over the ground (per crest, c / sin α).

## Scope

- **Measurement only.** Change no file under `src/`. Tooling goes only under `scripts/` and `docs/research/`.
- **Leave these alone:** the defaults, the baseline files, the surfer and the water. Merge nothing. Start no dev server
  and no browser.
- **Processes:** at most 4 game processes at once. The report's own 4 count, so never run probes beside it.
- **Raw rows** stay in the session scratchpad, not in the repository.
- **Committed text** has no local paths, names or e-mail addresses. The repository is public.
- **Staging:** stage your own paths only. Never use `git add -A`, and never stage `node_modules`.
- **Commits** end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/wave-hold"` and check it with `git ls-remote`.

## Hand back

Write `docs/research/canyon-bar-break/hold/README.md` on `claude/wave-hold`:

- **For Vicente** comes first, in short plain sentences. Does the 1.5 m wave hold his speed under each rule? What does it
  cost his balance?
- Give the tables above. Each needs its input, sample, time and frame (over the ground or through the water).
- Add rule 1, the tooling change (if any), and what was not done or not verified.
- Tag each claim [M] measured or [I] inferred.

In your last message, give the branch head, the commits, and the five answers, one line each.
