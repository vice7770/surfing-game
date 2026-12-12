# G13b: the colour options on the new middle, and the far water drawn the band's way (brief)

**The owner's decisions** (2026-12-12, answered by 11:38 UTC, on question cards with pictures):
- **Colour:** "Redraw (Recommended)". Redraw the colour options on the shifted middle; he then chooses from the new
  pictures.
- **Speed:** of the four cheaper versions in G13's review, he picked only "Far water, band's way". Do not build the
  three he didn't pick: the glow's target without MSAA, the canvas without MSAA, and Ultra at scale 1.1.
- **His ride build** is now `claude/ride-look-legs` 68ba8d3b. It has the shifted middle (`?canyonMiddle=shifted`), the
  foam fix (`?bandReach=lens`), the map edge (`?mapEdge=natural`), the climb switch (`?climbUnder=on`) and main
  1a4404f1 (Codex's beach bar, dunes and Medão sand) merged in, at his word. His address gains
  `&canyonMiddle=shifted&bandReach=lens&climbUnder=on`.

**The builder.** Claude Opus 5.5 at effort high: look work with an open design for the far water. It is the one
builder on the look track.

**Start.** Branch `claude/look-g13b` at 4d5e3180 (G13's record, which sits on `claude/map-edge` b7e6f4d6), in the
scratch worktree `wt/look-g13b`.
- **Step 0:** merge `origin/claude/ride-look-legs` (68ba8d3b) into this branch. The tree then has the shifted
  middle, the foam fix, `?mapEdge=natural`, the climb switch and main's new beach. Main's sand and dunes can change
  the colours near the beach, so the redrawn pictures must come from this tree.
  - Keep every room pin in `src/main.ts`.
  - Get `tsc` clean before going on.

**Phase 1: the colour options, redrawn** (drawing only, untimed). Use G13's probe
([a2-options-probe.js.txt](a2-options-probe.js.txt)) and its views.
- **Arms:** now, A2 (soft bar edges), and C2 (the band's sooner hand-over). A3 is not offered, because it goes
  against his 2026-10-23 pick.
- **The address:** his address plus `&canyonMiddle=shifted&bandReach=lens`, with `&mapEdge=natural` as G13 drew.
- **The views:**
  - G13's four: his 23:24 camera, its top-right crop, and the two rider-height views;
  - one more of the new straight colour edge at the middle bar's −x end (x 18–30), since A2 softens bar edges
    there too.
- **The table:** each area's mean RGB, as in G13's, with the middle's area added.
- **Checkpoint:** hand back the sheets and the table. Then wait for my word before phase 2's timing; phase 2's code
  can go on.

**Phase 2: the far water drawn the band's way, behind its own switch.**
- **The design** is G13's cheaper version 1: apply the edge band's own rule to the tank, by distance from the camera.
  - Near the camera: the per-pixel surface and the crest-light march, as now.
  - Far: the vertex slopes, without the march.
- **The switch:**
  - Name it, for example `?farWater=band`.
  - Off by default and pinned off in online rooms (`src/main.ts`), like every look switch (his rule 17).
  - Off, every compiled program has the same text as the base.
- **Pass lines.** Report each result as found; never move a line.
  - **Near the rider, no visible change:** pixel differences at rider height within 30 m of the rider. Report the
    share of pixels changed and the largest change.
  - **From his camera:** before and after pictures. He judges the far water.
  - **Speed on the held sea** (`lookStills`, G13 B1's method): the ms per frame saved at his camera and on the ride
    camera, on High and on Ultra.
  - **Speed live:** drawn fps, the sea's rate and the sea guard's step at his address.
    - Both cameras, glow off and on, High and Ultra, in ABBA order.
    - Every setting must hold 60 fps on his M4 Pro (rule 16).
- Run the tests and `tsc` for what you touch.

**Windows.** Every GPU run (stills, held-sea timing and live timing) goes in a window I give. He may be playing on this
machine, and a run beside his game spoils both. When you are ready, ask me with SendMessage. Meanwhile, do code and
CPU work under `nice -n 10`.

**House rules:**
- **Ports:** 5251/5252, and CDP 9431/9432.
  - Never use 5193–5195.
  - Never use 5241/5242 or 9421/9422.
- No downloads.
- Run `date -u` in its own call before writing any time.
- **Git:**
  - Commit by path. Never `git add -A`, never a bare `git stash`, and never commit `node_modules`.
  - End each commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin HEAD:refs/heads/claude/look-g13b`, then check `git ls-remote`.
- Never write inside `.claude/worktrees/`. No local paths in committed text.
- **Records:**
  - Record everything in a signed section of `docs/research/water-look-g13/README.md`. Keep G13's text.
  - Living docs: none is concerned while the switch is off by default.
