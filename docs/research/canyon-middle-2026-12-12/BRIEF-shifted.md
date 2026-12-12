# W4b: the finalist checks on `shifted` (brief)

Coordinator: Claude Opus 5.5, 2026-12-12, about 06:30 UTC. Wave track.

**Model and effort:** Opus at high effort. The work is measurement with this round's own tools, but a fail may need
a short diagnosis. On `whole`, the catch's set-wave swap was one.

## The owner's ask

- 2026-12-12 00:36:57 UTC, with a screenshot: "this color of the see is interrupted i want that middle to filled with
  waves so the area makes sense."
- 00:50:20 UTC: "Yes, breaking waves".

## The question

W4 built four layouts behind `?canyonMiddle=`. He rides his Practice sea (Hs 1.4 m, Tp 12 s) with `barBreak=vb`.
Under those settings my recommendation to him is `shifted`: see the coordinator's review of the hand-back at the end
of [README.md](README.md).

The finalist checks were run on `whole` alone (checkpoint 6). This round runs them on `shifted`, so that if he picks
it, it can go into his game without waiting.

## Start

- **Branch:** `claude/canyon-middle`, at the commit that adds this brief. Its scratch worktree is the one you are
  given.
- **`node_modules`** is a symlink. Never commit it.
- **Read in [README.md](README.md):**
  - the ruling's lines;
  - checkpoints 3, 4 and 6 (how each row was run on `whole`, with its tool);
  - checkpoint 7;
  - both coordinator's reviews.

## Scope

- **Measurement only.** No change under `src/`.
- **New files go only in this folder.** Outputs go in `runs/`.
- **Your record** is a signed section, `## W4b builder, Claude Opus 5.5`, added after the coordinator's review of
  the hand-back. Never edit the other sections.
- **Lines:** every pass line is the ruling's. Report pass or fail with its number. Don't move a line.

## The runs

Run each on `shifted`, with B beside it as the finalist table has it. Reuse B's existing runs where the sea, seed and
rule are the same, and say which you reused. The Medium seeds 1 to 3 on `shifted` exist from checkpoint 3; reuse them
too.

1. **The finalist table**, laid out as [finalist-table-whole.md](runs/finalist-table-whole.md), with `whole`'s
   column beside yours. Write it to `runs/finalist-table-shifted.md`.
   - **Lines passed of 22, by sea:**
     - his Practice sea with the default rule, seed 1;
     - Big, seeds 1 and 2;
     - Small, seed 1;
     - his rule (`barBreak=vb`) at Medium, seeds 1 to 3.
   - **The catch:** `catch-probe.ts` on the same seas, seeds, riders and tries as checkpoint 6, with the same-waves
     pairing against B.
   - **The flow:** over 1800 s, with `crest-current.ts`.
   - **The floor:** channel breaking seaward of z −60 at each sea, including the floor by 5 m of x at Big.
   - **The take-off Hs drift.**
   - **The edge chevrons.**
   - **The step:** `step-bench.ts`, interleaved with B, two rounds.
2. **The dip.** The still depth along the shore between the middle bar and the right-hand bar: its shallowest point
   and where it is. Measure it for `joined`, `shifted` and `whole`, against the ruling's 4.5 m channel rule. This is
   bed arithmetic; no solver.
3. **The readout.** `readout-probe.ts` on `shifted`, at his settings and at Medium, seed 1, as it was run for `whole`.
4. **The frame rate.** At his full address with `&canyonMiddle=shifted`, as checkpoint 6 timed `whole`:
   - High, his camera and the ride camera, glow off and on, with B beside it;
   - report the drawn fps, the sea's rate and the CPU ms per frame;
   - **this needs a quiet window: ask me with SendMessage and wait for my go.**
5. **The tests.** The simulation file's 109 tests in full, with `--reporter=dot`, outside any fps window.

**A stale bundle once ignored the switch in this round** (checkpoint 6). Rebuild every probe bundle from the current
source. Make each run print one number that only `shifted` has, such as its tip's still depth, so the log shows the
switch took effect.

**Not in scope:**
- the comb scan (round G14 fixes the foam band itself);
- `rips`;
- any new layout;
- any change to the bed.

## Checkpoint

Message me with SendMessage before going on if either of these happens:
- `shifted` fails a line that `whole` passed at the same sea;
- the catch falls below 31 of 52.

Otherwise carry on to the hand-back.

## The machine

- **Another round shares the machine.** Round G14 (the foam band) is running and needs its own quiet fps window soon.
  - When I send "hold", let your running jobs finish and start no new one. Reply when nothing of yours is running.
  - Start again only at my "go".
- **Parallel solver jobs:** about 4.
- **Ports:** yours are vite 5241 and 5242, and Chrome DevTools 9421 and 9422.
  - Never use 5193–5195; those are his.
  - Never use 5243, 5244, 9423 or 9424; those are G14's.
- **Chrome:**
  - one at a time;
  - close every server and Chrome you start, and check with `ps` before you hand back.
- **Tests:**
  - Pass the test files' paths, for example `npx vitest run src/wave/Bathymetry.test.ts`. `--dir src` finds nothing
    in this worktree.
  - Kill every test process before you hand back.
- **Benches** run in bundled Node, as the round's brief says.
- **No downloads.** No files from the web without the owner's OK. Ask me.
- **Times:** run `date -u` in its own call before you write any time.

## Git

- **Commit** only your docs and run files, and add them by path. Never use `git add -A`, and never commit
  `node_modules`.
- **End each commit message with** `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Push** with `git push origin HEAD:refs/heads/claude/canyon-middle`, then check it with `git ls-remote`.
- **No local paths** in committed text.

## Hand back

Under 600 words, with file paths:
- the finalist table for `shifted` beside `whole`'s, every line pass or fail with its number;
- the dip;
- the readout;
- the frame rate;
- the tests;
- what is still open.
