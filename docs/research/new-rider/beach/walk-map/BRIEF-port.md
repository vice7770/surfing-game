# Walk-map port: round 1 onto his ride build (brief)

**The owner's decision** (2026-12-12, about 12:35 UTC, in chat):
- He asked whether I had improved the beach walk.
- I answered that walk-map round 1 was never added to his build. Codex has reworked the walker since, so adding it
  means a port.
- To "Port my walk round onto your build?" he answered "Yes, port it".

**The builder.** Claude Opus 5.5 at effort high: a port across a reworked walker, where how to resolve the clashes is
open.

**Start.**
- Branch `claude/beach-walk-port` at de13c22b, in the scratch worktree `wt/walk-port`.
- de13c22b is his ride build. It has main 1a4404f1, with Codex's reworked walker, beach bar and dunes, plus his picks
  and switches.

**The source** is `claude/beach-walk-map` 2adb52b6: walk-map round 1, reviewed on 2026-12-11 (pickup ed14f5c6).
- It was built on Codex's d5352f09. Its own commits are 87c02c2d (the brief) and 2adb52b6 (the round).
- **Its own code:**
  - new: `src/scene/BeachWalkFullRig.ts`, `beachWalkMap.ts`, `beachWalkMapFrames.json`, `beachWalkSwitch.ts`,
    `beachCarryHold.ts`, and the tests `BeachWalkFull.test.ts` and `BeachWalkSwitchOff.test.ts`;
  - changed: `src/scene/BeachWalker.ts` (+123 lines).
- **Its docs:** `docs/research/new-rider/beach/walk-map/`. Its record is appended to
  `docs/research/new-rider/beach/2026-12-11-board-carry-walk.md`.

A plain merge of the branch clashes in 10 files, because the branch brings d5352f09's older copies of files that main
has changed since. So port only round 1's own changes (`git diff d5352f09 2adb52b6`), never the branch.

**The job.**
- Carry round 1's whole-body walk onto today's walker, behind the same switch, `?beachWalk=full`.
  - **Off:** the walk is exactly today's, as at de13c22b.
  - **On:** round 1's mapping, as reviewed.
  - Off by default. If an online room can reach the walk, pin the switch off there as every switch is pinned
    (`src/main.ts`), and say whether one can.
- Keep everything Codex has added since, for example:
  - the bar's `blocked` test in `canWalk`;
  - the camera boom;
  - the board carry;
  - the surfers and their faces;
  - Beach detail.
- `2026-12-11-board-carry-walk.md` is Codex's doc on both sides. Keep main's text, and add round 1's record to it, so
  neither side loses anything.

**Not in scope:**
- improving the mapping (the legs at heel strike and push-off, the top speed);
- the controller mapping;
- the sand, the bar or the dunes;
- any download.

**Evidence to return:**
1. **Types:** `npx tsc -p tsconfig.json` is clean.
2. **Switch off:** the walker's pose output on a fixed input sequence is identical to de13c22b's. Adapt round 1's
   `BeachWalkSwitchOff` test to today's walker.
3. **Switch on:** round 1's own checks, rerun on the ported code:
   - the round trip;
   - the upper body;
   - the 88 leg checks;
   - the foot slide;
   - the top speed.

   Each should give the review's numbers, or the difference is explained. The review's numbers are: round trip
   within 0.25°; upper body within 2.0°; the legs miss 2–4 of 88 checks, worst 9.4°; top speed 0.71–0.77 m/s.
4. **The bar:** with the switch on, the walker still stops at the kiosk and the canopies.
5. **Tests:** BeachWalker's, BeachWalkFull, BeachWalkSwitchOff, CanyonBar and any other file you touch. Run one at a
   time with `--reporter=dot`.
6. **GPU** (in a window from me):
   - round 1's game sheet on today's beach, switch off and on;
   - the beach walk's frame rate at his address on High and Ultra, switch off and on. Rule 16: every setting holds
     60 fps on his M4 Pro.
7. **Commits** pushed with `git push origin HEAD:refs/heads/claude/beach-walk-port` and confirmed with
   `git ls-remote`, and a signed "Port builder" section in the round's record.

**Windows.**
- He may be playing on this machine:
  - do CPU work under `nice -n 10`, one test process at a time;
  - run every GPU run (game pictures, frame rate) in a window I give.
- When you are ready, end your turn with what is ready and what each run needs, and I will resume you.
- **Ports:** 5261/5262 and CDP 9441/9442 only. Never use 5193–5195, 5241/5242, 5251/5252, 9421/9422 or
  9431/9432.

**House rules:**
- No downloads.
- Run `date -u` in its own call before writing any time.
- **Git:**
  - Commit by path. Never `git add -A`, never a bare `git stash`, and never commit `node_modules` (a symlink here).
  - End each commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never write inside `.claude/worktrees/`. No local paths in committed text.
- If anything is unclear, stop and report instead of guessing.

## Target changed (coordinator's message, relayed by the port builder, 2026-12-12, about 12:41 UTC)

- **His words,** about 12:39 UTC: "goo merge the wallk to main".
- **The new base** is main 1a4404f1, not his ride build. The branch is `claude/beach-walk-main`, made from main, with
  this brief and the port's commits cherry-picked onto it. Push with
  `git push origin HEAD:refs/heads/claude/beach-walk-main`. `claude/beach-walk-port` stays as it was (0501b223).
- **"Today's walk"** now means main's at 1a4404f1. The walker's files are identical between main and de13c22b
  (`BeachWalker.ts` and its test, `CanyonBar.ts`, `BeachMaterials.ts`, `BeachScreen.ts` and `src/scene/beach*`); only
  `src/ui/App.ts` and `src/main.ts` differ. The switch-off digests recorded on de13c22b were rerun on a clean checkout
  of 1a4404f1 and match.
- Evidence 2 compares against main 1a4404f1. A room pin, if one is needed, goes in main's `src/main.ts`.
- The coordinator merges into main after review. Everything else in this brief holds.
