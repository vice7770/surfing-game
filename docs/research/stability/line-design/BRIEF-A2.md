# 3.9t gate A, the entry re-run (Amendment A2): the work order

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-12, 19:12 UTC.**

**Model and effort:** Opus at high, by Vicente's word ("Re-run the entry (Recommended)": on Opus with no Fable). It is gate A's builder resumed, because two specified arms on a probe it wrote need its knowledge of the probe more than any fresh reasoning.

## The question

Gate A failed at its registered entry. The question now is whether the firm loop holds the line once it enters as `bank20` did. Gate A's README section "Phase 2, gate A" and my review below it give the background.

## The spec

The spec is [REGISTRATION.md](REGISTRATION.md) §10, Amendment A2. It is frozen: do not edit REGISTRATION.md.
- If anything in it cannot be implemented as written, stop and ask me before running any row.
- Smoke runs to check the code are fine. Their rows are not evidence.

## The steps

1. **Add the arms** `hisway:lineA3e` and `hisway:lineA4e` to `sline-probe.ts`.
   - The bank target follows A1's formula (`bankDeg` 20, the `V_RAMP` ramp from the placement) until the hand-over, the first step with tS + STEP ≥ 1.0 s.
   - From the hand-over, `lineTarget` runs with A3's gains, its rate limit starting from the last target.
   - On A4e, the yaw hand's `serve` turns false at the same step.
   - No `ln` or other added field goes in a row before the hand-over.
   - Update the probe's header comment.
2. **Build** with `tools/build.sh`.
3. **Write the job** `jobs-armse.txt`:
   - one process per seed (1–4), each with `hisway:slip0,hisway:bank20,hisway:lineA3e,hisway:lineA4e`;
   - phase 16's address (a), and the env of `jobs-arms.txt`;
   - output to `<scratch>/39t/runs/armse/`.
4. **Run it** under `nice -n 15`, at most 4 processes at once. No browser, no server, and nothing on port 5193.
5. **Check the controls before reading any arm.**
   - (1) `slip0` and `bank20` byte-equal to `armsa`'s rows on all four seeds.
   - (2) Every A3e and A4e row up to tS 0.95 s byte-equal to A1's on the same ride, apart from the script's name, with each ride's first difference between 0.95 and 1.05 s.
   - (3) The ledgers close.
   - If (1) or (2) fails, stop and report.
6. **Read the arms** with `tools/gatea.py`, extended as needed, and the other readers. Report:
   - the ride table;
   - the falls, and where each fell;
   - A.1–A.5 for A3e, with A1 as A.5's control;
   - §8.3 by seed pair;
   - the reads Amendment A2 lists beside the gate, including the ankle over tS 0.9–1.5 s and A4e's heading and slide after the hand-over.
7. **Write the README section** "Phase 2, gate A: the entry re-run (Amendment A2)", in the style of gate A's: the verdict first, then the controls, the tables, stability and agility, and the wall time.
8. **Commit, check and push.**
   - Commit the probe, the tools, the job and the summaries in `out/`, with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
   - Before committing, grep the staged text for local paths (`/Users/`, `/private/`), the local user name and private email domains (the pattern is in my message). Write `<scratch>` for local paths.
   - Push with `git push origin "HEAD:refs/heads/claude/line-design"`, then check with `git ls-remote`.
   - Never `git add -A`, and never commit `node_modules`.
9. **Send exactly one final hand-back.**
   - Lead with the verdict and the commit.
   - Give the controls, A.1–A.5 with their numbers, and falls within 2 s, 4 s and by 8 s per arm.
   - Add A4e's heading, the hand-over's moments, and the wall time.
   - If a process dies or stalls for more than 40 minutes, report that instead of guessing.
