# W4 builder brief: waves in the Canyon's middle (2026-12-12)

Signed: the Claude coordinator (Opus 5.5), 2026-12-12, about 01:25 UTC.

**Model and effort:** Fable at xhigh. This follows the owner's rule 18 (2026-12-11): the most complex wave work, how
waves form and break, runs on Fable at xhigh. This round builds where new waves form.

## The owner's question

- 2026-12-12 00:36:57 UTC, with a screenshot: "this color of the see is interrupted i want that middle to filled with
  waves so the area makes sense."
- 00:50:20 UTC, to "Should the middle get breaking waves?": "Yes, breaking waves".
- His pictures are in this folder: `his-screenshot-2026-12-12-0036.webp` and the marked copy (1 the left bar and the
  bowl, 2 the middle, 3 the right bar).
- He rides version B. His full address, as of 2026-12-11:
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural`.
  `mapEdge` is not in the ride build 2074edf4, so the page ignores it there. The middle is 115 m from either edge band.

## Start

- **The branch:** `claude/canyon-middle`, at the commit that adds this brief. That is the ride build 2074edf4 plus
  this folder.
- **Read first:**
  - [advisor-ruling.md](advisor-ruling.md): the design, the run plan and the pass lines;
  - [README.md](README.md): my review of the ruling;
  - [ADVISOR-QUESTION.md](ADVISOR-QUESTION.md);
  - the `CANYON` comment in `src/wave/Bathymetry.ts`;
  - the READMEs of `docs/research/canyon-b-2026-11-01/`, `canyon-c-2026-11-03/` and `canyon-bar-break/`, whose probes
    you will reuse.

## Scope

- **What to build:** the ruling's design (d), a third sandbar peak joined to the downcoast bar, and its fallback (a), the
  same peak with two rips.
- **The switch:** one switch, off by default and pinned off online, for example `?canyonMiddle=joined|rips`. Choose the
  name. It acts only on version B (`canyonBed` 'b', `?canyonWaves=true`).
- **The code:**
  - a third entry in `canyonBars` for version B, as the ruling says;
  - the switch's plumbing, from the URL to `SurfZoneConfig`;
  - tests.
- **No rule or solver change.** If a run shows the ruling's provisional values fail, try its own named alternative first
  (48°, rounding 10 m, join 0.15), and say so.
- **Off limits:**
  - every other spot and layout;
  - the reef tube (the last stage, his word);
  - every default and preset.
- **With the switch off,** every spot and layout must hash as before (the pin checks).

## Runs and pass lines

- **The runs follow the ruling's §4:**
  - **The screen:** Medium, seed 1 × 12 periods, with B re-run at 2074edf4, then (d) and (a).
  - **The finalist,** on the arm that passes best:
    - Medium seeds 1–3 × 12 periods;
    - his Practice sea (12 s), seed 1;
    - Big seeds 1–2 and Small seed 1;
    - his exact address, which includes `barBreak=vb`.
- **The pass lines** are the ruling's three lists: the neighbours, the middle, and the channel and health.
  - Report each line as pass or fail, with its number. Don't move a line.
  - A fail is a result: say which line failed and why.
- **Checkpoint:** after the screen, send me its table and one still per arm from his camera. Use SendMessage to main.
  Then go on with the finalist; I'll reply if I disagree.

## Pictures for him

He picks from these.
- **A plan-view depth map of the middle** for B, (d) and (a): the same colours, with the bowl and both bars in view.
- **His camera:**
  - G13's fit of his 23:24 frame: eye (−41.9, 120, 130), yaw 158, pitch −33.5, fov 56. The fit and its method are in
    `docs/research/water-look-g13/` on `claude/look-g13`.
  - His 00:36 frame, fitted the same way, if that takes under about 20 minutes.
  - On a set, at the tips' first white, then 3 s and 6 s later, with B beside each arm.
- **Rider height:** one view from the line-up across the middle, for B, (d) and (a).

## Speed

- **The step:** `step-bench.ts`, within 5 % of B's (the ruling's line).
- **The frame rate:** 60 fps at his address, on High, at his camera, glow off. This needs a quiet timing window:
  - ask me for it with SendMessage, and I pause the surfer track's runs;
  - record the drawn fps, the sea's rate and the CPU ms per frame.

## The machine

- **CPU:** the surfer track runs CPU batches at the same time. Keep your parallel solver jobs to about 4.
- **Ports:** yours are vite 5241 and 5242, and Chrome DevTools 9421 and 9422. Never use 5193–5195; those are his.
- **Chrome:**
  - one at a time;
  - close every server and Chrome you start, and check with `ps` before you hand back.
- **Tests:**
  - In this scratch worktree, pass the test files' paths, for example `npx vitest run src/wave/Bathymetry.test.ts`.
    `--dir src` finds nothing here.
  - Use `--reporter=dot` for long runs.
  - Leave out the `SurfZoneSimulation` test "spills at the Canyon at every size" from quick checks; it runs past 4 min.
  - Kill every test process before you hand back.
- **Benches** run in bundled Node: `npx rolldown file.ts -o out.mjs --format esm --platform node`, then
  `node out.mjs`.
- **No downloads:** no PDFs or other files from the web without the owner's OK. Ask me.

## Git

- **Commits:**
  - on `claude/canyon-middle`, with explicit paths;
  - never `git add -A`, and never a bare `git stash`;
  - each one ending with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- **Pushing:** `git push origin "HEAD:refs/heads/claude/canyon-middle"`, then check with `git ls-remote`.
- **No local paths** in committed text.

## Docs

- **This round's README.md:** add your signed section. Give every number its view, setting and sample, and put the
  pictures beside it.
- **The living docs** in CLAUDE.md's table don't change while the switch is off by default (How the Surfer Moves, the
  stability baseline). Say if you find one that does.

## Hand back

- the branch and its commit;
- the pass or fail table, per arm;
- the pictures;
- the speed numbers;
- what failed, and what you couldn't settle;
- his decisions the design reopens (the ruling's §5): the Big join, the downcoast right's exit, a third readout peak
  and the new colour edge.
