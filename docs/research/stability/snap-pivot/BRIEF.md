# Round 3.9s: the pivot design (work order)

*Claude coordinator (Opus 5.5), surfer track, 2026-12-11, written from about 19:15 UTC.*

- **Branch:** `claude/snap-pivot`, from `claude/fast-snap` fcbd000c, which is 3.9r's final. It holds:
  - 3.9q's final (`claude/held-line` 31718979). Its physics is his ride build's rider (3f96de53) plus 3.9q's off-by-default switches `?upTurn` and `?facePicture`.
  - 3.9r's Snap benches (`snap-probe.ts`, `snap-face.ts`, `snap-tap.ts`), its tools and its rows, in `docs/research/stability/fast-snap/`.
  - The coordinator's correction to 3.9r's picture.
- **This is a design round, and nothing is built:**
  - no `src` or `scripts` change on this branch;
  - it ends in a design for Vicente's approval, or in the evidence that the pivot cannot be had without falls.
- **The order:**
  - **Phase 0** is the water-physics advisor's read. It started at about 19:19 UTC, beside round 3.9h, and runs no game.
  - **The designer (you)** starts when 3.9h hands back, since the movement track has one builder at a time.

## 0. Model, effort and why

**Fable at xhigh.**
- **Rule 19** (Vicente, 2026-12-11): turn designs, and the advisor's consults on them, run on Fable.
- **CLAUDE.md** asks for xhigh on a hard investigation with open causes.
- **Why this round qualifies:** it is a turn design with open physics. Nothing in today's model makes the yaw, and every pivot tried since November traded the rider's balance for the pivot.

**Budget.**
- At 19:13 UTC Vicente's weekly use was 25 % on Fable and 23 % on all models. His stop is at 99 %.
- Run nothing twice.
- If you delegate reading, use `model: "sonnet"`, never Fable.

## 1. His words

- **His pick** (about 19:09 UTC, relayed by the orchestration): "Design a pivot".
  - The buttons were "Design a pivot" and "Leave Snap as is".
  - The question was "Snap is a carve today. What next?".
- **What he saw before answering:**
  - **3.9r's picture:** `out/snap-today.png` on `claude/fast-snap` fcbd000c.
  - **Flat water:** today's Snap turns the board about 1° by half a second and 13–14° by one second. Clip 41 turns 90° in half a second.
  - **The face:** 4–7° by half a second (medians).
  - **Falls on the face:** riders fall about as often with Snap as with a plain turn, 21 of 24 against 21 of 25.
  - **Falls on flat water,** his way: 25 of 36 Snap runs fall, against 15 of 24 for the plain carve.
  - **The option as offered:** a design round with no build, on Fable at xhigh, with the water-physics advisor.
    - It needs a lean of about 45° in 0.2–0.3 s, a turning push from the feet, and a balance that stays up while the board turns.
    - It stops under his rule of November 5 if the design cannot keep the rider up.
  - **The order:** after 3.9h.
- **His rule for the pivot** (2026-11-05, `docs/research/snap-fan-2026-11-05/README.md`): "If the sharper pivot can't be had without falls, don't force it."
- **His ask for Snap** (2026-11-08, `docs/research/snap-stamp-2026-11-08/README.md`): "I need someone to have the ability to turn less or very sharply with snap." The agreed model is that the stick sets the sharpness.
- **What he rejected** (2026-11-03, snap-stance round 2, quoted at `AttachedRider.ts`:1065): "the board moves by itself ... the rider falls after".
- **His pick from clip 41** (about 16:02 UTC): "Fast snap".
  - The target: about 90° in about 0.5 s, about 180°/s.
  - The tail breaks loose, and the body stays over the tail.
  - The arms go wide as a wind-up and as an exit.
- **His standing complaints** (2026-12-03):
  - the turn is too slow;
  - the reverse turn answers far slower than "0.1 s from a human";
  - the board "loses speed to fast".
- **His main objective** (2026-11-30): stability AND agility. Never trade one for the other silently.
- **His three flows** (2026-11-29; `flows=three` is in his address):
  - the movement follows the stick;
  - the balance only judges;
  - drawn reactions go on top.

  He chose a physical body. How the Surfer Moves describes how this works today.
- **How he rides:**
  - Compress (R2) is held from 0.1–0.3 s after the stand, and he trims forward at the stand.
  - Snap (pad RB, key Q) is pressed on top of Compress, and then Compress is let go (`Controls.ts`:182).
  - The bots ride his way.

## 2. The question

Design a pivot that the rider's own body makes. On his ride it should:
- turn the board about a quarter turn in about half a second at full stick, and less with less stick;
- break the tail loose, and let it grip again;
- keep the rider on;
- carry the board on along its new heading, with as much speed as the physics allows.

Every newton-metre of the turn must come from one of two places:
- the rider's body, with its reaction carried by the body;
- the water, as its physics says.

No hidden push on the board, and no scripted yaw.

Answer with a design for his approval, or with the evidence that it cannot be had without falls. Both are good outcomes.

## 3. What is known (verify; do not trust)

1. **3.9r, today's Snap** (`docs/research/stability/fast-snap/README.md`; How the Surfer Moves v96, step 5 and the 3.9r item):
   - **It is a banked carve.**
     - The heading's rate equals g·tan(lean)/V, window by window.
     - No fin passes `FIN_STALL` 18° in 32 of 36 his-way cells.
   - **The lean:**
     - The lean asked paces at `LEAN_IN_RATE` 1.4 rad/s, which gives 40° at +0.5 s.
     - The body's lean trails it: about 10° at +0.5 s.
   - **The carve's ceiling:** at the lean's 50° cap a carve turns 96, 71 and 59°/s at 7.0, 9.4 and 11.4 m/s.
   - **No yaw source:**
     - Over the first second, about the composite centre, the water's sum is −2 to +9 N·m and the rider's −8 to +4 N·m.
     - The weight goes back slowly and stays 0.3–0.4 m ahead of the fins, and it makes no yaw (corrected in Amendment A, item 1).
   - **The old Snap rotor does not act on the new rider.**
     - On `rider=new` standing free, `twistStep()` returns after setting the twist asked (:6126–6129).
     - So the old rotor (`SNAP_TWIST_FREQUENCY`, the stamp) does nothing.
     - Snap reaches the new rider through three things only:
       - the twist asked (`snapAim()`, 45° on flat water);
       - the pressure target (`SNAP_PRESSURE`);
       - the lean's cap (`SNAP_RADIUS` 2.2 m), with the legs at Compress's depth.
   - **On the face:**
     - 107 of 114 `top` snaps reach the crest inside the first second, before the board comes round.
     - From an up turn the lean passes zero 0.90 s after the press. That is the median of the 17 that cross; 31 never cross.
   - **Falls:**
     - **Flat water, his way:** 25 of 36 Snap cells fall, 20 of them within 2 s of the release. The plain carve: 15 of 24.
     - **The face, today's water, within 2 s of the release:**
       - 110 of 114 `top` snaps;
       - 78 of 117 `cut` snaps;
       - the plain S-line turn back, 21 of 25, against its Snap twin's 21 of 24.
2. **3.9r's what-ifs** (probe only; README §5 and `out/x-pace.md`):
   - **Outside couples** of 100 N·m or more, for 0.3–0.5 s:
     - they swing the board at the clip's pace at 7.0 and 9.4 m/s; at 11.4 m/s the fins hold;
     - the rider is off 0.2–0.55 s after the couple begins, in 18 of 18 cells;
     - with the fins holding, the path turns with the board and the rider is thrown to the outside;
     - with the fins let go, the board is across its path and the rider is off 0.3–0.4 s after the couple begins.
   - **A lean that leads** (`pace8`) delays the fall by only 0.05–0.15 s.
   - **The rider's own twist is an exchange.**
     - The trunk above the hips (1.97 kg·m²) and the board with the legs and the water's share (2.0–2.4 kg·m²) turn against each other.
     - What the board gains it gives back: 11–17°, then back.
   - **Twice the lean's pace** gains about 3° of heading by +0.5 s.
3. **3.9r's reading.** This is the builder's reading, to test and not to adopt. A designed pivot needs three things:
   - a lean of about 45° inside 0.2–0.3 s;
   - a stance yaw couple of 100–150 N·m for 0.3 s that the body can react;
   - a balance that rides a board turning under it.

   In the builder's words, the design "should start from the lean".
4. **The footage** (movement map v4, `docs/research/new-rider/3.5/movement-map/movement-map.md` on `claude/the-record`, "Snap and layback"; clip 41's read and the coordinator's review on `claude/video-ref-41`):
   - **Clip 41,** his reference:
     - **The turn:** about a quarter turn in 0.4–0.6 s. This is an estimate in the picture's plane, filmed from behind with the camera swinging, at 24 pictures a second; no slow-motion label was found.
     - **The wind-up** at 16.2 s: both arms wide.
     - **The swing,** 16.5–17.1 s:
       - the hips behind and below the rear foot;
       - the trunk upright and leaning back;
       - the shoulders open;
       - spray from the tail;
       - **the board near flat.**
     - **The exit** at 17.4 s: the arms wide.
     - **After the exit:** upright at 17.6 s, then a fall from 17.8 s.
   - **Clip 8:** a 0.35 s snap. The rear arm is overhead from the shot's first frame, the body is coiled under it for about 0.25 s, and the board unwinds underneath.
   - **Clip 22:** a layback snap. The rider reclines with one hand up, the board is thrown near vertical with the nose up, and the rider is standing again 0.43 s after the lowest attitude.
   - **The conflict to weigh:**
     - Clip 41's board stays near flat with the trunk upright, which is not 3.9r's picture of a 45° lean.
     - Its hips behind the rear foot are what snap-stance round 2 removed to keep the fins holding.
5. **Real turns** (`docs/research/new-rider/3.3/stance-depth.md` §1.2):
   - cutbacks turn 152 ± 3° in 0.96 s at 6.7 m/s (Forsyth et al. 2024);
   - cutbacks turn 120–178° in 1.0–1.1 s at 5.7–7.4 m/s (Shormann & In Het Panhuis 2020).
6. **The balance on a turning board** (3.9q; How the Surfer Moves v95–v96; `docs/research/stability/held-line/README.md`):
   - **Phase 19:** the balance's flat-water picture of the lean cancels about three quarters of it.
   - **Phase 21:** aimed through the ankle, the balance takes about 90 % back.
   - **Phase 17:** the rider cannot hold a bank whose whole reaction is on the body.
   - **Phase 12:** the water turns the nose down like a weathervane. The side grip acts about 0.42 m behind, and the feet 0.23 m.
   - **Phase 16:** the water rights a banked board.
7. **The advisor's earlier snap ruling** (2026-11-05, `docs/research/snap-fan-2026-11-05/advisor-ruling.md`, on the older rider):
   - a real snap turns at about 300°/s with the fins slipping 20–30°;
   - in its words, "The bigger fan has to come from the Snap's motion."

## 4. Read before designing (the prior attempts)

Each of these was ridden or measured. Propose none of them again without saying what is different now.

- **`docs/research/snap-stance-2026-11-03/README.md`:** the weight on the tail.
  - **Round 2** leaned the body back, which put the centre of mass 0.15 m behind the back foot. On flat water at 7 m/s:
    - the board pivoted about the rider at about 200°/s, while the rider's path turned at about 30°/s;
    - the heading ran 60–70° off the path;
    - the fins stalled, at an attack of 45–85°;
    - the speed fell to 0.2 m/s;
    - let go, the fins weathervaned the board back 100°, and the rider fell.
  - **Hence the fix:** the hips over the back foot.
  - **His verdict:** "the board moves by itself ... the rider falls after".
- **`docs/research/snap-quick-2026-11-05/`:** the set-up at full effort, now the default. At `SNAP_TWIST_FREQUENCY` 16, the twist's reaction first turned the board away from the turn, and the peak fell to 132°/s from 148 at 9 m/s.
- **`docs/research/snap-fan-2026-11-05/`** and its `advisor-ruling.md`:
  - The sharper pivot was not built: every physical lever measured added little, or traded the rider's balance for the pivot.
  - Its probe-only yaw-moment ledger, `probes/yawLedger.patch`, is a template.
  - `?snapPivot=lean` (up to 70° of bank under Snap) was built opt-in at his pick, and is still in the code. A new switch needs a new name.
- **`docs/research/snap-upturn-2026-11-08/`:** with `?snapPivot=lean&snapStamp=on&snapDepth=deep` he said "I can't turn UP the wave ... The surfer gets confused and falls." The cause was `snapPivot=lean`: the riders fell in toward the face.
- **`docs/research/snap-stamp-2026-11-08/`:** `?snapStamp=on`.
  - Past 0.8 of stick, the upper body slams 0.15 m back for 0.25 s, then comes back.
  - It was sharper on static climbs, but on moving faces every Snap fell, the stamp included.
- **`docs/research/snap-carve-2026-11-08/`:** `?snapDepth=deep`.
  - On still water 5 of 12 riders fell after the release, against 2 at Compress's depth.
  - With `snapPivot=lean`, 11 of 12 fell at either depth.
- **`docs/research/rider-agile-2026-11-09/`:** two legs, on the older rider. Its words: "a bare 40 N·m couple on the board reached 218°/s and slid the tail. The feet can give that. The limit is what the body can react, and whether the fins are loaded when it pushes and when it comes back."
- **`docs/research/snap-legs-2026-11-10/`:** `?snapLegs=drive`. The legs extend as the board comes round.
- **`docs/research/snap-rail-change-2026-11-10/`:** the cutback turns the old way first, for about 0.5 s. `?snapCross=on` halves that, but it misses the bar, and the falls are unchanged.
- **`claude/snap-body-yaw`** (e76081d6, never merged; `docs/research/snap-body-yaw-2026-11-05/README.md` on that branch): `?bodyYaw=on` lets the body turn on its own over the board. His two moves still fell with it on: 0 of 40 riders stayed on, against 2 of 40 without it.
- **3.6b's `?leanPace=stance`** (`docs/research/stability/turns/README.md`): a quicker lean in Compress. It gained 1.1° at +0.5 s and regressed 51 report rides.
- **The reverse-turn rounds** (3.8o–3.8t): `docs/research/stability/reverse-turn` through `reverse-deep`, and their consult-log entries of 2026-12-03.
  - `?reverseDip=sink-pace-compress` sinks the body and doubles the lean's pace at a reversal in Compress.
  - A snap thrown against the old turn is a reversal.
- **3.9r itself:**
  - the yaw ledger, `out/d1-ledger.md`;
  - the chain, `out/d1-chain.md`;
  - the what-ifs, `out/x-pace.md`.
- **The front pump** (3.9o and 3.9p, on `claude/front-pump` and `claude/front-pump-legs`): the last move designed as a move of its own, on his pad's button and behind a switch. Its path is the model for this one.

## 5. Scope

### Phase 0: the advisor's read (the coordinator's; running)

The water-physics advisor answers open questions, without a thesis:
1. what applies the yaw in a real snap, and how big each source is;
2. what the fins and the tail do through the swing and at the exit;
3. how the rider stays on while the board swings under him;
4. where on the wave a snap happens, and what the water there changes;
5. what the game's model is missing or has wrong for a pivot, ranked;
6. the sources, and where the evidence is thin.

**How to use it:**
- Its read is committed as `docs/research/stability/snap-pivot/advisor-read.md` before you start.
- Read it as a second witness, and weigh it against 3.9r's rows and the footage.
- Put any follow-up questions for it in your phase-1 checkpoint. The coordinator puts them to it.

### Phase 1: the yaw budget and the candidates (no game runs; a checkpoint)

1. **The yaw budget.** Start from what a quarter turn in half a second asks of the board: the angular impulse, given the yaw inertia the turn meets. Then, term by term, say where that impulse could come from:
   - **the feet and the legs** (the stance couple), bounded by the feet's grip and by the legs' twist bound (100 N·m over ±0.87 rad, `AttachedRider.ts`:721–739);
   - **what reacts it in the body:**
     - the trunk's and the arms' counter-turn;
     - the angular momentum a wind-up stores (clip 8's coiled body; clip 41's arms);
     - the body's lean;
   - **the water:**
     - the fins: their attack, their stall at 18°, and their grip coming back;
     - the rails and the bottom: where the side grip acts, and the weathervane;
     - the tail let go;
     - the wave's water at the top of the face;
   - **gravity,** through the lean and the face's slope.

   For each term give:
   - its physical bound, from the advisor's read and the literature;
   - its bound in the game, with the code lines;
   - whether the game models it.
2. **The balance through the pivot.**
   - What the balance has to know, sense and do so the rider stays on while the board turns under him.
   - Which of today's terms would fight a pivot (its flat-water picture, the follow, the posture test, the fall test), with code lines.
3. **The candidates.** Weigh at least these, alone or combined, and add any others the physics suggests:
   - **Lean first** (3.9r's reading): the body crosses the board fast, then a stance couple swings the board under a body already leaning into the new heading.
   - **Tail let go** (clip 41's picture):
     - the board stays near flat;
     - the rear foot and the weight break the tail loose past the fins' stall;
     - the water's grip ahead of the fins swings the board round, until the tail grips again.
   - **Coiled body** (clip 8's picture): the upper body winds ahead and the board unwinds under it. 3.9r measured this as an exchange, so say what would keep the board from swinging back.
   - **At the top of the wave:**
     - Where is a real snap thrown?
     - Is the water there what makes the pivot possible: less grip, the lip's flow, the tail out of the water?
     - Does the game's water have it?

   For each candidate give:
   - the physics, and its source;
   - where the yaw and its reaction go;
   - what it does to the balance;
   - the code it would touch;
   - the prior attempt it resembles, and what is different now;
   - the risks.
4. **The stick:** how less stick gives a smaller pivot, down to today's carve (his ask of November 8).
5. **The probe plan:**
   - the one to three candidates worth probing;
   - the draft registration (§6).

**The checkpoint:** commit, push, hand phase 1 back to the coordinator, and wait. The coordinator answers with a go, with changes, or with a question for Vicente.

**Stop here for good if:**
- the only route needs a change to the water's model (that belongs to the wave track, and it is his call);
- every route needs a force that is not physical;
- the next step is a choice only Vicente can make.

### Phase 2: feasibility probes (probe only, registered)

**How each candidate is made:**
- Make it from its physical source, inside the solve:
  - the rider's own forces, with their reactions on the body;
  - or a water term, as its physics says.
- **Never put an outside hand on the board.** 3.9r measured those; do not repeat them.
- **Never use `applyImpulse`.** A hand outside the solve skips the water's added mass; 3.9q's hands acted 10–17 times too hard.
- Probes are files in this round's folder, as 3.9r's `snap-probe.ts` and `snap-face.ts` were.
- Shut every probe outside its window.

**The benches:**
- **Flat water,** as 3.9r's D1:
  - 7.0, 9.4 and 11.4 m/s;
  - his way, full stick, holds of 0.6 and 1.0 s, both sides;
  - plus one half-stick cell per speed.
- **The Canyon's face,** as 3.9r's D2 (Big, `barBreak=vb`, today's water):
  - the `top` and `cut` bots at their three speeds;
  - seeds 1–5;
  - rule 16 is that every test runs on the Canyon.

**The off arm** reproduces 3.9r's A0 rows byte for byte wherever the drive and the seed are shared.

**Per snap, measure:**
- the heading at +0.25, +0.5, +0.75 and +1.0 s;
- the time to 45° and to 90°;
- the fins' attack and the tail's slide;
- the yaw ledger, by term (it must close within 10 %);
- the body's lean, its twist and its angular momentum;
- the lowest balance reserve;
- the fall, with its time and cause;
- the speed 1.0 s after the quarter turn.

### Phase 3: the design, or the verdict

**If a candidate passes the lines,** write the design in `README.md`:
- **the move:** the wind-up, the swing and the exit, with times; what the stick, the body, the board and the water each do, in order;
- **the physics** of each piece, with its source;
- **the code** it would touch (functions and lines);
- **an off-by-default switch** with a new name. Not `?snapPivot`, which the older rider used; check that the name is free;
- **the build phases,** each with its lines:
  - the pace, as F1;
  - the falls;
  - the stability report, by CLAUDE.md's regression rules, with the switch off byte-equal;
  - the turn speed;
  - the speed kept;
- **what he would feel and see,** and the drawn reactions that would go on top later: the arms wide at the wind-up and at the exit;
- **the cost** in rounds, the risks, and what could still make it fail.

**If none passes,** give the verdict "not without falls":
- the closest candidate's numbers;
- what fails first.

By his rule, the pivot is then not forced.

## 6. Lines (registered before any probe row)

- **F1, the pace:** in a candidate's flat-water cells at 7.0 and 9.4 m/s, at full stick:
  - the median time from the press to 90° of heading is at most 0.8 s;
  - the median heading at +0.5 s is at least 45°.
- **F2, the falls:** on the same cells and drives, no more falls than today's Snap. Count them both ways:
  - **within 2 s of the release:** 20 of 36 on flat water, his way; on the face 110 of 114 `top` and 78 of 117 `cut`;
  - **in the whole ride:** 25 of 36 on flat water.

  Report the plain carve beside them: 15 of 24.
- **F3, staying on through the pivot:** of the cells that reach 90°, the rider is still on 1.0 s after reaching it in at least half.
- **F4, physical:**
  - the yaw ledger closes within 10 %;
  - every newton-metre is either the rider's body's (its reaction in the body, within the twist and grip bounds) or the water's;
  - no force acts only to turn the board.
- **Reported, not pass lines:**
  - the speed 1.0 s after the quarter turn, against today's Snap and the plain carve;
  - the half-stick cells' turn;
  - where the body is through the swing (the hips against the rear foot, the trunk, the shoulders), against clip 41's frames.
- **F1b, the exit** (Amendment A, item 2): 1.0 s after the release the slip is under 15°, and the heading has come back toward the old heading by no more than 20° from its peak.
- **A candidate passes** when F1, F1b, F2, F3 and F4 all hold. Report every line, passed or failed.

## 7. Process and git

**The worktree:** `<scratch>/wt/snap-pivot`, made by the coordinator (branch `claude/snap-pivot` from fcbd000c).
- `node_modules` is a symlink to the main checkout's, and it is never staged. `.gitignore`'s `node_modules/` does not match a link.
- Never write inside `.claude/worktrees/`.
- Never touch the main checkout's branch, and never switch or reset it.
- Runs and bundles go under `<scratch>/39s/`.
- 3.9r's `tools/run.py` (the queue with caps and HOLD) is a template.

**Game processes:**
- At most 2 at a time, and only after 3.9h has handed back.
- Round 3.9k's ocean work (part 6, then part 7) runs beside you with 3, and the machine total stays at most 8.
- Your queue reads `<scratch>/39s/caps` ("MINE LIMIT") before each start.
- It starts nothing while `<scratch>/39s/HOLD` exists; a running job finishes.
- I may also send HOLD and RESUME by message. Obey them at once.
- Start no server, and do not use the browser pane.

**Registration:** commit `docs/research/stability/snap-pivot/REGISTRATION.md` before any registered probe. It holds:
- the candidates and their probes;
- the predictions, with probabilities;
- the benches, the measures, the lines and the controls.

Smoke runs before it are allowed, and must be disclosed. Amendments are dated, and committed before the rows they govern.

**Docs:**
- Everything goes under `docs/research/stability/snap-pivot/`:
  - the README, with the design or the verdict;
  - the registration;
  - the advisor's read (committed by the coordinator);
  - the tools, and `out/`.
- Committed text has no local paths (write `<scratch>`).
- The edits needed in How the Surfer Moves (version 97 or later, on `claude/ride-everything`) go in the hand-back, as a list.

**Pictures:** before handing back, check every curve against the README's numbers. Label a single ride as one ride, and a median as a median. 3.9r's first picture showed the other water's rides under today's labels.

**Git:**
- Never `git add -A`, never commit `node_modules`, never a bare `git stash`. Stage only your paths.
- Push with `git push origin "HEAD:refs/heads/claude/snap-pivot"`, and verify with `git ls-remote`.
- Every commit ends with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- No PRs, no merges, no default or baseline change, and no serving.

**Privacy:** before each push, grep the diff and the messages for `/Users/|@gmail|@1global|@1Global`. Vicente's email and personal details never go in a commit.

**Shell:**
- Run Python with `-I`.
- In zsh an unquoted `$var` does not word-split: use `${=var}` or Python.
- zsh reads `$R:src/...` as a modifier, so write `"${R}:src/..."`.
- Run `date -u` in its own call before writing any time.

**Read first:** CLAUDE.md, and the surfer and wave handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`), both on `claude/ride-everything`.

## 8. Hand-back (to the coordinator)

**At the phase-1 checkpoint:**
1. the branch head, confirmed with `git ls-remote`;
2. the yaw budget by term, with the code lines and the sources;
3. what the balance needs through a pivot;
4. the candidates, each with its physics, its cost and the prior attempt it resembles;
5. the probe plan, and the draft registration;
6. any questions for the advisor.

**At the end:**
1. the branch head and the one-line outcome, first;
2. the probe rows against F1–F4, per candidate, bench and speed;
3. the design, or the verdict "not without falls";
4. the registration's timing: each commit's time against the first row of the batch it governs;
5. the How the Surfer Moves edits, as a list;
6. for Vicente:
   - a PNG picture: the board's heading over time for the candidate, against today's Snap and the clip's quarter turn, with the falls marked;
   - four or five plain lines;
   - the question the design leaves him.

## 9. Amendment A (coordinator, 2026-12-11, about 20:29 UTC, before any row)

This follows the advisor's read (`advisor-read.md`, with my checked note at its end).

1. **A correction to §3.1,** verified on 3.9r's raw rows.
   - 3.9r's pressure-centre figures and its `Ch` are measured from the board's mid-length (about 0.89 m from the tail), not from the stance's middle.
   - Through a 1 s hold of today's Snap, measured from the tail:
     - the feet's centre of pressure is 0.54–0.63 m;
     - the centre of mass is 0.52–0.62 m;
     - Snap's pressure target is 0.39 m;
     - the fins' centroid is 0.217 m.

     So the weight stays 0.3–0.4 m ahead of the fins.
   - `tail10` moved the pressure centre only 0.01–0.02 m by +0.6 s, so the weight further back is untested.
2. **The pace line gains the exit** (the read's §8, item 1). Counted by the nose alone, snap-stance round 2's board would pass F1. A candidate now also needs F1b (§6). Report beside the heading's turn:
   - the course's turn (through the water) at +0.5, +1.0 and +1.5 s;
   - the heading kept at +1.5 s.
3. **A 5.0 m/s flat-water cell** joins the benches (the read's §8, item 2): a real snap is thrown slower through the water than the 9.4 m/s bench. F1 stays registered at 7.0 and 9.4 m/s, and every line is also reported at 5.0 m/s.
4. **Phase 1 adds, from 3.9r's rows:**
   - the centre of mass and the feet's centre of pressure from the tail, through the hold, against the fins' centroid and the support's back edge;
   - the speed through the water and the face's slope at the press in the `top` and `cut` snaps (the read's open question 5);
   - a check of the read's fin-law sketch (the force across the board by slip and speed; the weathervane's spring by station) against the game's own fin and hull code, before any design leans on it.
5. **The fins' law** (the read's gap 3 and open question 9).
   - `finForces.ts` is the board's physics, so a change to it behind a switch is in this track's scope; 3.9q's phase 11 changed it that way.
   - It touches every turn, so the design must plan the stability report for it.
   - The water's own aeration at the lip belongs to the wave track.
6. **The speed in the question to the advisor.** "At about 9 m/s" was the coordinator's wording, not Vicente's and not the clip's. Clip 41 gives no speed.
7. **The owner's questions** that the read raises go to him at the phase-1 checkpoint, with the designer's numbers and a picture:
   - Is a bounded drift (a swing of 40–65°, of which part stays) a snap for him, or only the quarter turn?
   - May flat water differ from the face?
   - Does he reopen the face's slope? That belongs to the wave track, after the surfer work by his order.

   Frame the candidates so each question can be answered with numbers. Give a bounded-drift variant beside the quarter turn wherever the physics allows one.


## 10. Amendment B (coordinator, 2026-12-11, about 22:36 UTC, before any row)

**His word** (22:29:52 UTC, relayed by the orchestration): "A: add to designer". He was answering card T of How the Surfer Moves, "The first turn's pace" (3.9h). Option A gives this round the first turn up the face as a second target.

1. **The pivot stays the first target.**
   - §2's question, §6's lines and his rule of November 5 do not change.
   - Nothing done for the first turn may cost the pivot a line.
   - Report stability and agility for both targets, and never trade one for the other silently.

2. **The second target, as it was offered to him** (3.9h's option A): a first turn up the face that meets three conditions:
   - it is on a course along the wave about 1.3 s after the stick's full lock (today 2.20 s), at 9–11 m/s;
   - its lean stops where the stick asks;
   - it brings no more falls.

3. **What 3.9h measured** (`claude/climb-back` f38c807f; my check is at the end of its README, with the correction in 936da351).
   - **What to read:** README §3.2–§3.7, §4, §5.3, §5.4 and §7. They move from background into scope.
   - **The bench:** A0, his address, Big waves, `barBreak=vb`, the Canyon, seeds 1–5, 42 first climbs.
   - **The wave's time:** after the stand, the board stays 1.25 s on the part of the wave that drives it (2–6 m ahead of the crest).
   - **The turn's time:**
     - From the stick's full lock to t_k, the turn takes 2.20 s, on the 23 climbs that reach t_k. t_k is the moment the course first keeps pace with the wave.
     - By part, as medians:
       - 0.30 s for the ask's ramp (`LEAN_IN_RATE`);
       - 0.57 s for the body's bank (the balance's lean);
       - 1.28 s for the board to come round on its rail.

       Medians do not add, so the parts sum to 2.15 s.
   - **The board:** for its rail, it turns as a level banked turn does (g·tan(rail)/V), up to about a fifth faster. The board and the water are not the limit.
   - **The lean:**
     - it cannot grow while the board runs down the face, and waits at about 17° until the foot (§5.3);
     - once it grows, it does not stop where the stick asks: on 12 of the 42 the rail passes 50°, and 11 of those fall (§3.2, §4).
   - **What a board round before the foot is worth:** one ride of 26 came round before the foot and rode all 8 s at 7.4–9.4 m/s (§5.4).
   - **Today's result:**
     - 15 of 42 come back within 6 m of the crest, at about 5.0 m/s;
     - none comes back at 6 m/s or more;
     - all 52 rides fall by 8 s.
   - **The replay** (inferred, not ridden): only a turn that is over sooner brings boards back with speed.
     - Taking the same time off every ride, the number back at 8 m/s or more is 11 of 42 for 0.6 s, 15 for 0.8 s and 17 for 1.0 s.
     - Taking each ride's own delay off (median 0.87 s), it is 12. It is 2 if the turn's own loss of speed comes sooner with it.
   - **The stick pressed as he stands** (3.9h's amendment D): the turn comes 0.06 s sooner, and 6 rides fall in the first 1.5 s against 1. It is not a fix.

4. **Phase 1 adds, for the first turn** (still no game runs):
   1. **The time budget:**
      - Where the 2.2 s goes, part by part, with the code each part runs through.
      - Which parts a body-made move could shorten.
      - Which parts share a channel with the pivot (the lean's pace, the stance couple, the balance's flat-water picture of the lean), and which do not.
   2. **The drop:** why the lean waits at about 17° while the board runs down the face, with code lines, and what would let it grow there.
   3. **The overshoot:** what would stop the lean where the stick asks. A faster lean that overshoots more trades stability for agility.
   4. **One move or two:** whether a pivot candidate also brings the first turn in on time, or whether the first turn needs a different move. A pivot candidate can carry it in either of two ways:
      - the same body move at a smaller size (his November 8 ask: the stick sets the sharpness);
      - one fix to the lean's pace that serves both.
   5. **If one move carries both,** add the first turn to the probe plan and the draft registration.
      - **The bench:** 3.9h's A0 drive and its 42 labelled first climbs.
        - Its probe files are on `claude/climb-back`: `climb-probe.ts`, `climb-held.ts` and `tools/`. Take them with `git show`, as files in this round's folder.
        - The two branches have the same `src`: 3.9h's base, 31718979, is an ancestor of fcbd000c. So the off arm must reproduce 3.9h's A0 rows byte for byte.
      - **Draft lines,** beside F1–F4. You may sharpen a measure, but do not loosen a target, and say why.
        - **T1, the pace:** the median time from the stick's full lock to t_k is at most 1.3 s. Today it is 2.20 s.
        - **T2, back with speed:** at least 11 of the 42 come back within 6 m of the crest at 8 m/s or more.
          - 11 is a quarter, 3.9h's own bar.
          - "Back" is 3.9h's registered "arrived": within 6 m of the crest within 4 s, before the speed falls under 6 m/s.
          - Today none does.
        - **T3, the lean stops:** fewer first climbs with the rail past 50° than today's 12 of 42.
        - **T4, the falls:** no more falls than today's A0 on the same climbs. Take today's counts from 3.9h's rows, and count in two windows:
          - from the stick to 1.0 s after t_k, or to 4 s if t_k is never reached;
          - over the whole 8 s.
        - **T5, physical:** as F4.
      - The F lines decide the pivot, and the T lines decide the first turn. A candidate may pass one set and fail the other. Report both.
   6. **If the first turn needs a different move,** say so with the numbers from items 1–3 and stop the first turn there; do not design it in this round. The plan he accepted then gives it its own design round (card T's option B, Fable at xhigh). I put that round to him at your checkpoint.

5. **The phase-1 checkpoint (§8) gains:**
   - the answers to item 4, with the first turn and the pivot side by side;
   - a PNG picture for him: today's 2.2 s by part (0.30, 0.57 and 1.28 s), against what each candidate would take off each part, with the wave's 1.25 s marked;
   - any choice the first turn leaves him, framed with numbers, as Amendment A's item 7 asks.

6. **Unchanged:**
   - the model and effort (Fable at xhigh, rule 19);
   - the game-process caps;
   - every change going behind an off-by-default switch;
   - the stops in §5.

   Phase 2's benches gain the first-turn bench only under item 4.5.
