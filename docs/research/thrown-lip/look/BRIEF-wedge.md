# The Thrown lip's look: the dark wedge (brief)

*Coordinator: Claude Opus 5.5, 2026-12-03, about 00:40 UTC. The wave track, one builder.*

| | |
|---|---|
| **Branch** | `claude/lip-wedge`, from this brief's commit |
| **Worktree** | `.claude/worktrees/lip-wedge` |
| **Builder** | Opus, **high** effort |

The branch holds:
- main `62510505`, which carries look round 1 behind `?thrownSheet=smooth`;
- the onboarding's merge note (`6170d49d`).

`CLAUDE.md` asks for high effort on a diagnosis with open causes. Nobody has found the wedge's cause yet.

## The owner's words

- **After the first films (2026-12-02):** "the wave is really rough, can we work on the way it looks".
- **About 00:36 UTC:** "Yes, find the cause". He was answering "Shall I find the cause of the dark wedge on the lip tonight?"
- **About 00:37 UTC:** "continue with all the work dont wait for my feedback". So when the cause is clear, go on to the fix (phase 2) without waiting for him. The merge into main still needs his word.

## What is known

- **Round 1 smoothed the sheet but left a wedge.** Round 1 removed the zig-zag strips and the fine stripes. A large dark navy wedge stays on the smooth sheet in the raised and front views.
  - The coordinator's check of round 1 is in [README.md](README.md).
  - From these angles, the sheet's own shading draws it dark, so the pleats were not its only cause.
  - Nobody has checked whether the switch-off sheet has the same wedge.
- **The evidence.** It lives in the main checkout's `recordings/lip-smooth/`, which is gitignored; never commit it.
  - The crops `crops/front3-{off,on}.jpg` and `crops/raised9-{off,on}.jpg`.
  - The contact sheets `sheet-raised.jpg`, `sheet-front.jpg`, `sheet-low.jpg` and `sheet-classic-raised.jpg`. Classic draws with the other material, so this sheet shows whether Classic has the wedge too.
  - Each film's folder holds its stills at 0, 3, 6, 9, 12 and 15 s.
- **The drawing code** (`src/scene/LipSheetMesh.ts`):
  - **Classic** is a `ShaderMaterial`: `DoubleSide`, transparent, `depthWrite: false`. Its colour is `facing = abs(dot(normal, view))`, then a fresnel mix of the body colour and the sky colour, then foam.
  - **Rich** is a `MeshPhysicalMaterial`: `DoubleSide`, transparent, `depthWrite: false`. Its `onBeforeCompile` replaces `color_fragment` and adds the sun's glitter.
  - **The normals** come from `lip.normals`, or from `computeVertexNormals()` when the sheet has indices (about line 282).
- **The target look.** The knowledge base already rules on how a lip should look. Read the lip-look rulings that `docs/research/water-physics/` cites, `lip-thickness-and-foam-2026-11-13.md` and the look consult in [README.md](README.md). A fix must make the lip look like a real lip, not just brighter.

## Phase 1: find the cause

1. **Reproduce the wedge** in your own stills. Use round 1's cameras and seed, with the switch on and off. Also film one Classic pair.
2. **Isolate the cause by changing one thing at a time.** Take an A/B still of each change, using a dev toggle or a local patch. A throwaway patch need not be committed. Possible causes, not exhaustive:
   - **The winding and normals of the block sheet's triangles.** Triangles wound the wrong way average their normals away. `DoubleSide` also flips the back face's normal.
   - **The underside.** These cameras may see the side of the sheet that faces the tube. Find what that face reflects or draws.
   - **Transparent self-overlap.** Where the curl lies over itself, two layers blend in an arbitrary order.
   - **Shadows.** Check whether the sheet casts shadows on itself or receives them (High's `surfaces` shadows).
   - **The pool's water light** (ruling 25e: body gain and exposure), or the haze-and-land route as applied to the lip.
   - **The body colour as the sheet thickens.**
3. **Report** the cause, its code lines, and the A/B stills that show it.

## Phase 2: the fix, if the cause is clear

- **If a fix is honest to a real lip,** build it behind a new dev switch.
  - Name it `?lipShade=…`, or say why another name is better.
  - It is off by default and pinned off online, beside `thrownSheet` in `main.ts`.
- **The switch only changes drawing.** The sim's bytes must stay identical with it off and with it on. Use the byte probe from round 1 (`docs/research/thrown-lip/bytes-probe.ts`, `runs/bytes.txt`).
- **If the cause is in the sheet's geometry or normals** inside `ThrownLip`, keep what the rider meets unchanged. The rider meets the drawn triangles.
- **If the dark wedge is physically right,** build nothing. For example, a thick lip's underside may really look that dark from these angles. Then say so, with sources.

## Checks to return

- **`tsc`:** clean for the app and the server.
- **Tests:** the test parts that cover the files you change, `src/scene` at least, each run to completion. Report every part, and never claim a pass you did not see.
- **The byte probe:**
  - with the switch off, identical to base `6170d49d`;
  - with the switch on, the sim's bytes identical to off.
- **The cost:** what the switch adds to drawing, if measurable.
- **The films:** use the dev film tool (`src/dev/rideRecorder.ts`), watch mode. The URL is `?inpage&record&spot=pool&size=big&waves=thrown&watch=15&thrownSheet=smooth`.
  - **Cameras:**
    - raised: `side=12&shoreward=8&lift=4`;
    - low: the defaults;
    - front: `side=0&shoreward=14&lift=2`.
  - Film each camera without and with the fix, plus one Classic pair.
  - Make one contact sheet per camera, with the stills without the fix on the left and with it on the right.
  - Use the same seed for every film.
  - `&source=<label>` sets the overlay's label. Read the recorder for how it sets the graphics look.
  - The receiver is `node scripts/ride-video-receiver.mjs <folder>` on port 5199. Check that the port is free first.
  - Save each film in its own folder under the main checkout's `recordings/lip-wedge/` (gitignored).
  - A 15 s film takes about 2.5 min in a hidden pane. Editing a source file while a film runs makes Vite reload the page.
- **For Vicente:** a short, plain note, in short sentences. He is not a native English reader.

## Limits

- **Scope:** the thrown lip's drawing only. Do not touch:
  - the Canyon or the other spots;
  - the surfer;
  - the sea's foam lace (F) or the spray (G);
  - the tube's size, its seam or its slices.
- **Processes:** at most 2 game processes at a time. The browser counts. The surfer track runs 6 tonight.
- **Dev server:**
  - Use port **5195**, through the launch entry `breakline-lip-wedge` in the main checkout's `.claude/launch.json`. It is already added.
  - Never use ports 5184, 5185 or 5190–5194.
  - Use your own Browser-pane tab (`tabs_create`), and pass its `tabId` on every call.
  - Stop the server at the end.
- **Other worktrees:** never read or edit them.
- **Commits:**
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never `git add -A`. Never stage `node_modules`, which is a symlink here.
  - Push with `git push origin "HEAD:refs/heads/claude/lip-wedge"`, and check it with `git ls-remote`.
- **Main:** do not merge into it or push to it. The coordinator reviews, and the merge is his word.
- **No downloads.** No local paths in committed text: the repo is public.
- **Living docs:**
  - Record your round in [README.md](README.md) under your own signed heading, "The builder's wedge round". Keep the text above it as it is.
  - Add any switch to the choice section of `../README.md`, described as a switch.

## Hand back

- The branch head.
- The cause, with its code lines and the A/B stills.
- The fix and its switch, or why none was built.
- The checks, with their results.
- The films and contact sheets, with their paths.
- The note for Vicente.
- What is not done.
