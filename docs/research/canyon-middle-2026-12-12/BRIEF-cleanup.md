# W4c: the Canyon middle keeps only `shifted` (brief)

**The owner's decision.** On 2026-12-12 (answered by 11:38 UTC, on question cards with pictures), Vicente made two
picks:
- the Canyon middle: "Shifted (Recommended)";
- putting it in his game: "Merge both (Recommended)".

The merge card said the layouts he didn't pick come out of the switch. The merge is done: his ride build
`claude/ride-look-legs` carries `?canyonMiddle=joined|rips|shifted|whole`. It is now at 68ba8d3b: b8936597 plus the
map edge (`?mapEdge=natural`), the climb switch (`?climbUnder=on`) and main 1a4404f1, at his word. None of them
changes `src/wave/Bathymetry.ts` or `src/scene/water/rockBed.ts`.

**The job.** Remove `joined`, `rips` and `whole` from `?canyonMiddle`, leaving `shifted`. Nothing he sees changes.

**Start.** Branch `claude/middle-cleanup`, in the scratch worktree `wt/middle-cleanup`, at the merge of his current
ride build 68ba8d3b into this brief's first commit (b8936597 plus the brief). So the change merges straight back into
his build.

**The builder.** Claude Opus 5.5 at effort medium: a specified change in a few files, with known causes.

**Scope:**
- The switch's values and their code paths:
  - `src/wave/Bathymetry.ts`;
  - `src/game/PhysicalMode.ts`;
  - `src/wave/SurfZoneSimulation.ts` (the config type);
  - `src/scene/water/rockBed.ts`, if it names a layout;
  - their tests.
- The room pin `canyonMiddle: undefined` in `src/main.ts` stays.
- The value keeps its name `shifted`, so his address `&canyonMiddle=shifted` still works.
- An unknown value behaves as the parser treats it today. Check what that is, and keep it.

**Not in scope:**
- any change to the `shifted` bed, the solver or the look;
- the round's research tools and records in this folder. They stay as the round's history. The README gets a short
  section saying the values are gone after this commit.

**Evidence to return:**
1. **The bed is unchanged.**
   - The depth grid that `?canyonMiddle=shifted` builds hashes the same before (68ba8d3b) and after.
   - With the switch off, it hashes the same as 68ba8d3b's B.
   - Say how you hashed it: the cells and the grid size.
2. `npx tsc -p tsconfig.json` is clean.
3. **The touched test files pass:**
   - Bathymetry and PhysicalMode;
   - the `canyonMiddle` and middle tests inside `SurfZoneSimulation.test.ts`, by name filter.
   - Do not run the whole 109-test file: it takes 78 minutes.
4. The commit on `claude/middle-cleanup`, pushed with the HEAD refspec and confirmed with `git ls-remote`.
5. A signed section, "W4c builder", at the end of this folder's `README.md`.

**House rules:**
- **He is playing on this machine.**
  - Run one test process at a time, under `nice -n 10`.
  - No game server, browser or fps run is needed, so start none.
  - Never touch ports 5193–5195.
- No downloads.
- Run `date -u` in its own call before writing any time.
- **Git:**
  - Commit by path. Never `git add -A`, never a bare `git stash`, and never commit `node_modules`.
  - End each commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never write inside `.claude/worktrees/`. No local paths in committed text.
- If anything is unclear, or a value turns out to be used elsewhere, stop and report instead of guessing.
