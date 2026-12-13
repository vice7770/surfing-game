# 3.9u: the speed through and after a turn, a fresh design. The work order

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-13, 12:43 UTC.**

**Model and effort:** Fable at xhigh, by Vicente's rule 19: the hardest surfer work (designs and root-cause reads) runs on Fable at xhigh. This round is a root-cause read and a design, made against a record in which many earlier rounds failed. It needs the deepest reasoning available.

## His question and his word

- **His complaint, 2026-12-12:** "Im done testing, as you said surfing nothing has changed the surfer loses to much speed".
- **3.9t, the held line,** was his pick for that complaint.
  - Its gate A missed one pass line by one ride.
  - He had set before the run that a fail stops the round for good, so it is closed.
- **His word, 2026-12-13 at 12:34 UTC** (relayed by the orchestration):
  - The question: "Restart the turn-speed work with a fresh design?"
  - His answer: "Yes, design first".
  - The orchestration had described the step as "a fresh look at why the board loses speed after a turn, avoiding the held-line approach you closed".
- **His standing objective:** more stability AND agility.
  - Every option is judged on both: the falls, and the turn speed (how fast the board comes round).
  - The speed kept is judged too.
  - No option trades one of these silently.

## The scope

- **Design only.**
  - Nothing under `src/` or `scripts/` changes.
  - His build (`claude/ride-look-legs` 8f7c26f4) is not touched, and nothing merges.
- **Measurement probes on this branch are allowed:** probe files in this folder, as 3.9q and 3.9t had.
  - Bench processes run under `nice -n 15`, at most 4 at once.
  - No browser, no server, and nothing on port 5193: he may play at any time.
  - No GPU runs.
  - Any probe hand acts inside the solve, never through `applyImpulse` (3.9q's correction of 2026-12-11: `applyImpulse` skips the water's added mass).
- **Every bench is on the Canyon** (his rule 16), on his address of today (below), with Big waves on `vb`.
- **Every drive that measures falls rides his way:**
  - Compress held from 0.1–0.3 s after the stand and through the turns;
  - the trim forward at the stand, released once the board is moving;
  - the stick centred across the face after each turn.
  - Steer-only drives may sit beside these, never instead of them.
- **If a phase needs the water-physics advisor,** say so at the checkpoint, and I dispatch it.

## Closed: do not propose these again, in any form

- **The held line** (3.9t, `claude/line-design` ae607771, closed for good on 2026-12-12). This is a bank, or a balance aim, that holds the board along the face, in any form:
  - test hands;
  - a re-aimed balance;
  - a bank that follows the height.
- **The pivot, and the snap as a pivot** (3.9r and 3.9s, `claude/snap-pivot` 545b1a5c). Closed 2026-12-12; Snap stays a carve.
- **The first turn's timing** (3.9s, his "Stop here", 2026-12-12).
  - Today's first turn stays: on course 2.20 s after the stick, against the 1.25 s the wave gives.
  - The entry E is not built.
  - No round opens on the release or on the face's slope.
- **The duck dive** (3.9k part 6). It is not to be asked again.
- **The ankle as the lever** (3.9q phases 18–21; the ankle tests ended on 2026-12-11) and **P2** (phase 22, closed).
- **Lowering a right drag to gain speed.** The advisor's read at 3.9f: it would be a fake, like the removed CARVE_CARRY, a sourceless force (ruling 29).
- **The friction.** Answered: 3.9a's excess was the wet deck, and `deckHollow=dry` (in his address) brings it to 1.08–1.12 × ITTC.

## What the record establishes

Read these. Re-measure only what your design needs.

- **3.9a** (`claude/speed-read` 4ba778d2): after a turn, hull pressure was about 60 % of the loss and friction 25–40 %. That was before the dry deck.
- **3.9f** (`claude/speed-budget` 083f0c3d):
  - The drag is steady, 5–7 km/h/s, at every height.
  - Every net loss is below 0.2 of the face, which he reaches about 2 s after the stand.
  - Compress costs nothing on straight rides.
- **3.9g** (`claude/flow-fix` 61dbf43c): the upward flow is 0.5–0.7 m/s too large at the stand.
  - The kinematic fix `?flowW=kinematic` is right, but it breaks the catch.
  - It is an off-by-default switch, and trying it is his call.
- **3.9q** (`claude/held-line` 31718979, `docs/research/stability/held-line/README.md`, phases 1–22). In particular:
  - **phase 6:** on the face the board grips half as hard sideways as the balance's picture. At 8 s most falls are stalls under 6 m/s.
  - **phase 7:** the bench rider is at the foot by about 2 s and stalls at about 4.8 s.
  - **phase 8:** the first turn's delay is half the rider and half the board.
    - The carve runs 9.5–12.5 m at 30–40° of rail and 8–10 m/s, against about 4 m for real bottom turns.
    - A real bottom turn's load factor of about 2.1 is missing. The advisor put it on the face's steepness (3.2r, step 5e), and the face's slope is closed (above).
  - **phase 12:** the water, not the balance, turns a sliding board's nose down the face (the grip 0.42 m behind, the feet 0.23 m).
  - **phases 13–16:** by bank the water carries the line.
- **3.9h** (`claude/climb-back` f38c807f):
  - From the stick's full lock, the first turn takes 2.20 s to a course that keeps pace with the wave.
  - 15 of 42 boards come back within 6 m of the crest, at about 5.0 m/s. All 52 fall by 8 s.
  - On 12 of 42 the rail passes 50°, and 11 of those fall.
- **The other rounds:**
  - 3.9b (`claude/stance-forward`, the stance forward);
  - 3.9d (`claude/carve-release`: the exit; falls within 0.25 s of the release are out of reach of any act that starts at the release);
  - 3.9j (`claude/turn-round`);
  - 3.9n: from today's catch on the right water the board turns no faster and keeps no more speed;
  - 3.9o and 3.9p: the front pump's legs press is safe but gives no net speed. It stays a switch.
- **The studies in `docs/research/`:** carve-drag, bottom-turn-entry, rail-change, rail-control, lean-in, angulation, body-lean and performance (`*-study.md`).
- **How the Surfer Moves** (`claude/ride-everything`, `docs/research/new-rider/how-the-surfer-moves.html`): the chain from the pad to the board, the measured problems, and the option cards A–T and L.
- **Real surfing:**
  - the movement map v5 (`claude/the-record`, `docs/research/new-rider/3.5/movement-map/movement-map.md`; 40 clips; clip 42: the lean back is in the top turn);
  - the water-physics advisor's knowledge base (`docs/research/water-physics/`).
- **The consult log** (`claude/the-record`, `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`) has every round's review. Search it by the round numbers above.

## The task

### Phase 1: where the speed goes today (probe-only, then a checkpoint)

1. **On his address of today and his way, measure the speed through and after his turns,** the first turn and the later ones:
   - **by term:**
     - gravity along the path;
     - the water's push (its flow and its slope);
     - hull pressure and friction;
     - the fins;
     - the slide's drag;
     - any other force in the board's ledger.
   - **by place:** the height on the face and the metres ahead of the crest, at the turn's start, its apex and its exit, and at +1, +2 and +4 s.
   - Report the speed kept at each of those moments, and the turn speed: the time from the stick to the new course, and the heading rate.
2. **Set the game's numbers beside what real surfers keep** through the same moves, from the movement map and the literature. Say what is measured and what is inferred.
3. **Name the gap term by term:** which terms differ from a real ride, and whether each belongs to the board, the water, the rider's movement or the wave.
4. **Checkpoint.** Hand back a short diagnosis, one page and its tables, before designing options. I review it and answer.
   - If the gap sits only in closed levers or in the wave, say so plainly.
   - "No fresh lever" is an acceptable result, under his rule of November 5: if it can't be had without falls, say so and stop.

### Phase 2: the design (after my answer)

- **Two or three options,** each distinct from every closed item. Each needs:
  - the physical mechanism, with its sources;
  - what would change (the file and the function), behind an off-by-default switch;
  - the evidence for it, from phase 1 and the record;
  - predicted numbers:
    - the speed kept at +2, +4 and +8 s after the turn;
    - the falls within 2 s, within 4 s and by 8 s;
    - the turn speed;
  - registration-ready pass lines. These include no more falls than today, no slower turn, and, for any build, the stability report under CLAUDE.md's regression rules;
  - the cost: the model and effort by stage, the rides, the wall time, and the Fable points.
- **Your recommendation,** with the reason.
- **For each open choice to put to him,** a table of the numbers its picture needs (axes, series and labels). Don't draw it: I have the pictures drawn on a cheaper model.

## Where you start

- **The branch:** `claude/turn-speed`, at the commit that adds this brief, made from his build 8f7c26f4.
  - The worktree is `<scratch>/wt/turn-speed`, with `node_modules` linked.
- **Tools to reuse.** Copy what you use into `docs/research/stability/turn-speed/`:
  - from `claude/held-line` 31718979 (`docs/research/stability/held-line/`): the probe and readers;
  - from `claude/line-design` ae607771 (`docs/research/stability/line-design/`): `sline-probe.ts`, `tools/build.sh`, `tools/queue.py`, `tools/gatea.py`, `tools/p16hread.py` and `tools/p14falls.py`;
  - from `claude/climb-back`: the climb drive.
- **His address of today** (the orchestration's pickup on `claude/ride-everything` keeps it current, so check its latest status lines):
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth`
  - **The sea is different from older benches.** 3.9t's gate A found that `canyonMiddle=shifted` moves the bench's sea, compared with phase 16's address. Any number from an older bench carries that caveat.
- **No stability report is needed,** because no `src` changes. The orchestration ran a quick report on 8f7c26f4, and I pass its result on.

## Evidence and hand-back

- **Tag each claim:** [M] measured, [C] computed, [I] inferred. With every physical number, give the input, the sample, the time and the reference frame.
- **Write `README.md`** in this folder.
- **Commit** with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
  - Before each commit, grep the staged text for local paths, the local user name and private email domains. The pattern is in my message. Write `<scratch>` for local paths.
  - Never `git add -A`, and never commit `node_modules`.
- **Push** with `git push origin "HEAD:refs/heads/claude/turn-speed"`, then check with `git ls-remote`.
- **One hand-back per phase:** the checkpoint after phase 1, and the design after phase 2. Lead with the finding and the commit.
