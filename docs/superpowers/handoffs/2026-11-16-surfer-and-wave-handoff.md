# Handoff, 2026-11-16 — the surfer track's chain, and the wave track parked on a ride

Written at 75 % of the weekly limit, by the orchestrating session, so the next one does not re-derive
twenty-two rounds. Everything below is merged on `main` at `698a25d1`.

## The owner's standing rules, which outrank every number

1. **Ship small, ship often**: one change, merge, **the owner rides**, repeat. No merge gated on a probe bar —
   keep only seatbelts (`tsc`, suites, Canyon bytes, the default game byte-identical, no unpaired forces).
2. **Physics only. No hidden motors** — motion from visible limbs, every force with its reaction. A *kinematic
   prescription realised by whatever force it takes* is a cheat (step 3.2y, on the old rider's counter-roll).
3. **The owner rides and judges. Never a bot ride as evidence of feel.**
4. Plain, short sentences in replies — the owner is not a native English reader.
5. **Their acceptance bar, set 2026-11-16 and unchanged:** *"In compress the surfer should not fall in the lower
   speed of getting positioning in a wave. Normal and maybe Crouch if the turn is too sharp but not compress,
   because the center of gravity is supposed to do that."* **100 %, not "fewer".** Tall may legitimately fall.
   - **2026-12-02, about 09:29 UTC:** asked whether the surfer should stay up after a long full turn into the flat
     bottom of the wave, with no turn back up the face (3.8h's slow end after the turn), he chose **"Yes, he should"**.
     So this bar covers the slow end after a long turn too.
   - **2026-12-02, about 14:40 UTC: "Physics decides."** 3.8i then found that after a long turn the board slows on the
     flat bottom to 1–2 m/s and the pair rolls over even upright. Asked whether, when the board almost stops, physics
     should decide or he should stay up anyway, he chose **"Physics decides"**. So where the board crawls, where a real
     shortboard sinks under a standing surfer (below about 2–3 m/s), a fall is physics and allowed. The work keeps the board
     fast so it does not get there. This answers the first of "TWO CALLS ONLY THE OWNER CAN MAKE" below.
   - **2026-12-03, shortly before 23:46 UTC: the boundary, "3.5–4 m/s, as advised".** Relayed by the orchestration session, whose "about
     00:15 UTC" was ahead of the clock. It was his pick on "Below
     what speed is a fall just physics, so the surfer is allowed to fall? … about 3.5–4 m/s".
     - A fall with the board below about 3.5–4 m/s (13–14 km/h) is physics, and allowed.
     - Above that, this bar and its 09:29 note hold: he should stay up, including after a long turn.
     - The number is the water-physics advisor's (consult log `49071a59`): below about 3–3.5 m/s a 73 kg rider's shortboard is sinking,
       and its support points straight up.
     - Rounds judge rule 5's sooner falls against this boundary.
6. Their test spot is **Canyon with `?canyonWaves=true`**, spilling waves. Not the pool.
7. Two parallel tracks (surfer + wave), **one agent each**, model `opus`, effort by difficulty.
8. **The coordinator plans and runs the surfer rounds itself** (2026-11-28, until he says otherwise).
   - **His words:**
     - "can you continue planning future fixes without my intervention, and just test with the system you already have in place";
     - then: "you are doing good job at planning, plan yourself and continue with this tests into you are hapy with the solution".
   - **How it works:** the coordinator plans each round itself. Each round is judged by the system in place:
     - the stability report, its baseline and its regression rule;
     - the bots riding his way;
     - the round's own gate and pass lines.

     It goes on until the coordinator is satisfied with the solution.
   - **Still his:**
     - his feel ride (rule 3);
     - any change to a default or to the baseline;
     - a merge;
     - a widened bound;
     - a new motor.
   - **Passing arms** stay behind their switches, off by default, and are served for his ride.
   - **Parallel rounds** (his word, about 19:50 UTC): "the usage is also not being maxed i would say you can plan paralell options to this and test them all".
     - This relaxes `CLAUDE.md`'s one builder per track.
     - Each option runs in its own worktree and branch.
     - The builders share the machine: at most 8 game processes in all.
9. **How a new design passes** (2026-11-29, about 21:15 UTC; he chose "Half the falls"). His line 1 (at most one ride worse) cannot judge a design this different, such as his three-flow surfer, so a new design is ready for his ride when it meets all four lines:
   - on the 36 Big Compress test turns of the bench, balance falls drop from 19 to 9 or fewer;
   - the turn is no slower: the paired heading change by tS 2.5 has a median ≥ 0;
   - no ride that lasts today falls;
   - no group of the stability report gets more balance falls than today.
   - **2026-12-02, about 09:35 UTC: "Yes, braced is normal."** Asked whether the braced legs should become the new
     normal that new designs are tested against, he chose it. From then on, "today" in these lines means his address with
     the braced legs (`&legTwist=braced`). The stability report's default build and its baseline move to the braced
     legs (`claude/braced-baseline`; the old baseline is kept as `baseline-*-2026-11-25.json`). The first line's bar
     (9 or fewer) is unchanged; the braced legs themselves have 9. The game's code default is unchanged: the address
     carries the switch.
   - **2026-12-02, about 19:30 UTC: "Yes, it counts."** Asked whether the board's turn after he lets go of the stick
     (the run-on) should count as turn in the second line, he chose it.
     - So the second line stays as written. The heading by tS 2.5 includes the turn the board keeps making after the
       release; on the 1 s turn the release is at tS 2.0.
     - A change that cuts the run-on makes the turn slower. 3.8k's `?hipsRelease=on` fails this line for that reason: on
       the 1 s turn, Compress's median is −1.9° (23 pairs, all three seeds; the coordinator's first check).
   - **2026-12-15, about 19:15 UTC: "Yes, move it."** Asked whether the stability report should ride Vicente's game as it
     is today, with a new baseline, Vicente chose it.
     - The report then rides Vicente's whole address of 2026-12-15 (build b4a0dd21, with the new wave, the dry legs, the
       quicker turn back, `fastRail` and `bothHeld`). Its crouch becomes Vicente's Crouch (19.5 cm), no longer the 45 cm
       tuck. The old baseline is kept as `baseline-*-2026-12-02.json`.
     - The work is on `claude/stability-today` 630905501. Its baseline was reviewed and accepted on 2026-12-15, and surfer
       branches from then on start there. It is not in Vicente's build: that needs a word of its own.
     - **The coordinator's reading, not Vicente's words:** "today" in the four lines above then means this address. The
       first line's bar (9 or fewer of 36) was counted on the old waves, so it has to be counted again before it judges
       anything on the new ones.

   Then his ride decides (rule 3). Line 1 stays the rule for small changes to today's balance.
10. **A plan may shape the lean and twist the surfer goes for** (2026-11-29, about 21:15 UTC; the #215 boundary; he chose "Yes, stick sets the turn"). His stick says where and how hard to turn, and a planner may decide how the body leans and twists to make that turn.
11. **The thrown lip may leave the crest at a measured speed** (2026-12-01, about 19:55 UTC; the wave track reopened on his "can we start on the previous wave work we discussed", and he chose "Thrown lip (the tube)", wave pool only). Asked whether the lip may leave at the speed measured in real breaking waves (about the crest's own speed) although our crest water moves at a third to half of that, he chose "Yes, measured (Recommended)". The terms:
   - the speed comes from the Basilisk cases and published measurements (about 1.0–1.2 C);
   - the lip's water and momentum leave the sea through its ledger, so nothing is created;
   - gravity stays 9.81;
   - any other force is a named real force with its reaction, as the swept barrel's Basilisk shapes are physics.
   - **Two further calls, 2026-12-01 (about 20:30 UTC),** on the water advisor's consult (`claude/thrown-lip` `5f754045`):
     - **The hybrid:** "Yes, the hybrid (Recommended)". Our sea's breaking onset holds the face at about 23°, so for the last 1.6 s before the
       throw the Basilisk case gives the face and the root, as the swept barrel does. From the root on, the lip is live.
     - **The release rows:** "Yes, the cases' rows (Recommended)". Each row leaves as the case measured it, Froude-scaled, including late
       rows at 1.2–1.6 C on the weak beds.
     - **The tube's pace after the throw** (about 22:40 UTC, after T6 run 2 failed on the frame): "Yes, Basilisk's pace (Recommended)".
       Under `?thrownLip=on`, the drawn tube moves at the case's own pace once the lip is thrown, and the rows keep their measured
       speeds. The tube's face stays where it was at the throw (typically about 0.8 m behind the sea's face) instead of catching up;
       a join bar limits how much that gap changes.
     - **T6 stopped** (2026-12-02, about 00:10 UTC): "Stop it, keep the parts (Recommended)". The case's pace held, but the sea's
       gentle face runs ahead of the case's (a 0.52 m seam with no rows, 0.74 m with them), and the water advisor found no design within
       rules 2 and 11. Today's swept barrel stays. The parts (the release table, the readers, the exact ledger) stay on
       `claude/thrown-lip`, not merged; porting the exact ledger to today's lip is a later round, his call.
     - **Then his word to merge** (2026-12-02, about 00:20 UTC): "from the wave stand point, is it possible for you to work overnight
       and merge that work into a main. Add that wave as a option in the pools option for waves". So the thrown lip becomes a third
       Waves choice for the Wave Pool, offline only, to ride and judge. The merge into main is gated on rule 1's seatbelts, not on T6's
       bars. **Merged** (2026-12-02, about 03:05 UTC): main `69d84f85`, a fast-forward, after the coordinator checked the seatbelts.
12. **The way out of a turn, and dry legs** (2026-12-02, about 09:56 UTC; his words for 3.8i, after the water advisor found
   that the tuck's legs meet water a real surfer's would not): *"I recommend maintaining a low, compressed athletic stance
   with knees bent and weight centered—and yes, keeping your legs elevated and mostly dry above the water's surface is
   essential for speed, stability, and control."*
   - **The stance:** through the way out of a turn the surfer stays low and compressed, knees bent, the weight centred
     fore and aft. A design does not stand him up to get out of a turn.
   - **Dry legs:** while the board planes, the standing legs stay elevated and mostly dry. The advisor's fix (the board's
     dry hollow for the standing legs, plus an air path at the tail) is wanted. It is built behind a switch, and his ride
     decides the default (rule 3).
   - **2026-12-04, shortly before 15:32 UTC: the dry legs are normal.** Relayed by the orchestration session, his words: "Yes, make them
     normal". The relay first said 12:42; that was a slip, corrected to its clock reading of 15:32:36. He was answering "Make the dry legs the normal version now?", after 3.9c.
     - **3.9c** (`claude/deck-pair`): the dry legs fix the wet-deck friction to 1.08–1.12 × ITTC, and keep about 2 km/h more after a
       turn. They still lose 3.8j's two Crouch rides.
     - **What changes:**
       - rule 9's "today" is the braced legs with the dry legs (`&legTwist=braced&deckHollow=dry`);
       - the stability report's default build adds `&deckHollow=dry`;
       - the baseline moves to that build.
     - **When:** the weekly usage limit was at 94 % at 15:33 UTC and his stop line is 95 %. So the baseline lands after the 2026-12-08
       reset. It will come from 3.8j's dry full report with a full control, or a fresh run. Until then, rounds read braced and dry side
       by side.
     - **The game's own default** (`?deckHollow` off, pinned off online) is unchanged. His ride address carries `&deckHollow=dry`, as it
       carries `&legTwist=braced`. Changing the code default is a further step, and it is his call.
13. **The surfer sinks into each turn on his own** (2026-12-02, about 22:24 UTC). Asked "Should the surfer sink into each
   turn on his own when you steer?", he chose **"Yes, on its own"**.
   - **What it settles:** Ruling C's open question (2026-11-17). The dip fires automatically when a turn starts, as every clip
     read so far shows, not only on his input.
   - **Why he was asked:** he sent a Short, "This is the agily im looking for" (video read 31, `claude/video-ref-setup`
     `497de4f9`). It shows three tall-low-tall cycles in 2.5 s, the low at each turn's entry with the board on its rail and the
     body leaning in. After his own ride he had said "the agility turn still an issue" and "the surfer still keeps his back
     straight instead of leaning inside to cut the wave".
   - **What stays:**
     - Ruling C's held Compress and the deepen key (`?deepen=on`).
     - His stick sets where and how hard to turn (rule 10).
     - Physics only (rule 2): the dip moves the legs through their own motors.
     - The dip springs back to the stance he holds; it does not stand him up past it (rule 12).
   - **So** 3.8d's `?turnDip=on` stops being only a diagnostic. Designs of the dip are tested against braced by rule 9, and his
     ride decides.

14. **The surfer starts his exit before the release** (2026-12-04, shortly before 15:27 UTC, direct in the coordinator's session). Asked "Should the
   surfer start his exit before you let go of the stick?", he chose **"Yes, start before"**.
   - **Why he was asked:** every faster or deeper turn fails at the exit, because the board keeps its rail after the release
     (3.9b's forward stance, 3.8m's grip, 3.8u and 3.8v's faster lean). 3.9d found that the ankles' own push moves his weight back
     10 cm in 0.32 s. But falls in the first quarter second after the release cannot be reached by anything that starts at the
     release.
   - **What it means:** the surfer may begin leaving the turn as the player eases the stick back, before it is centred. A released
     gamepad stick snaps back to centre in a few hundredths of a second, so the cue is the player's easing.
   - **What stays:** rule 10 (the stick sets the turn), rule 12 (the way out keeps Compress low, weight centred) and rule 13.
15. **A 1.5 m wave is enough for a stable speed** (2026-12-04, shortly before 19:16 UTC, relayed by the orchestration session; he
   asked for it to be assigned). His words: "to let you know that people do surf in small waves this wave should be enough to
   fulffill all my requests. The size of 1.5 m is enough for the surfer to move and not lose speed, maybe its the water mass, not
   sure but this need to be assign. I dont need to surfer 3meter waves to have stable speed".
   - **What it means:** on the game's 1.5 m waves the surfer must be able to move and keep a stable speed, as real surfers do on
     small waves. A bigger wave is not the answer.
   - **His suspect:** "the water mass", the wave's moving water and its push on the board. Not yet checked.
   - **Assigned:** the water-physics advisor's read-only check answers why first (3.9g's follow-up, his pick C). Steeper faces stay
     paused ("Not now"). If the wave's shape must change, that comes back to him as a decision.

16. **Tests run on the Canyon, and every graphics setting holds 60 fps on the M4** (2026-12-09, shortly before 17:04 UTC,
   direct in the wave track's session, after the look switches' frame-rate test). His words: "I think for now the usable
   beach is Canyon so any test should run on that, all settings should be 60 fps for the m4. That is the goal, maybe 60 on
   lower setting for the m1".
   - **What it means:** for now, every test runs on the Canyon. The performance goal is 60 fps at every graphics setting on
     his MacBook Pro (Apple M4 Pro). On an M1, 60 fps at a lower setting may be enough ("maybe").
   - **Context:** every preset already caps at 60 fps. The frame-rate test (`claude/water-look` `5a1900e3`) found 60 fps at
     High with all six look switches on. But at Padang the wave solver fell to 70 % of real time with all six on, and at
     the 120 Hz cap the sea fell behind even with every switch off.
   - **The coordinators' practice (not his words):** every frame-rate test also reports the sea's speed (simulated seconds
     per wall second), because 60 fps with the sea in slow motion is not the same game.

17. **Keep every look switch; the Canyon's seabed is turquoise, the fresh foam is capped, the see-through edges are
   smooth, and the roller foam is a band by crest** (2026-12-10 and
   2026-12-11, direct in the wave track's session).
   - **His words, about 00:40 UTC,** after riding the seven look switches: "keep all switchs, just keep them in memory if
     i complain you know what their are related to."
   - **His words, about 10:03 UTC,** after a picture of the three seabed looks: "torquoise looks good".
   - **His words, 2026-12-11 about 11:50 UTC,** after G10's foam sheets and ride addresses (today's foam,
     `?foamAlbedo=on` and `=bubbles`), answering which foam looks right: "foamAlbedo=on".
   - **His words, 2026-12-11 about 11:52 UTC,** answering whether G10's smooth see-through edges look better: "Yes,
     smooth is better".
   - **His words, 2026-12-11 about 21:11 UTC,** after the foam band's pictures and his own look on port 5193
     (`?foamBody=band`, round G11 phases 0c-0d): "run the fps check now and merge i checked its good".
   - **What it means:**
     - No look switch is dropped. Each stays a switch, off by default, until he names a default.
     - The Canyon's seabed uses `?bedFade=flat`. The turquoise water stays, and the seabed's pattern (the caustics'
       network and the ripples) fades out between 0.25 and 1.25 m deep.
     - The fresh foam uses `?foamAlbedo=on`, C2 step 5i's cap on the foam's brightness at 0.50. `=bubbles` (step 5j)
       is not used. Like the others, it stays a switch, off by default, until he names a default.
     - The rider's and the board's parts under the water are drawn with `?seeThrough=smooth` (round G10) in place of
       `?seeThrough=on`. It stays a switch, off by default, until he names a default.
     - The Canyon's water is drawn with the half-way water light (body gain 2, exposure 1.3; `?waterLight=half`, round
       G10), so the capped foam reads white against it. His words, 2026-12-11 about 12:57 UTC, answering which water
       the Canyon should use after the water-light sheets: "Half-way". It stays a switch, off by default.
     - The roller foam is drawn as a band by crest (`?foamBody=band`, round G11 phases 0c-0d). Each crest's first
       white is kept per column, so the band has no notch. It changes the drawing only (the felt table is bit-equal).
       Its frame-rate check (phase 0e) found no cost of its own: the one Ultra stall shows with the band off too.
       It stays a switch, off by default.
   - **The coordinators' practice (not his words):**
     - When he complains about a look, first find which switch draws it. For example, the flicker he saw on the wave
       face was `faceStreaks` cutting the sun's glint into bands. G8 fixed it.
     - A look he picks still owes rule 16's frame-rate check. `smooth` had none when he picked it. If it fails, tell
       him before anything else.

18. **The hardest wave work goes to Fable, and tube and wave-formation work runs at xhigh** (2026-12-11, about 11:17 UTC,
   direct in the wave track's session).
   - **Changed 2026-12-22: it goes to Opus 5.6 now, still at xhigh (28).** Read "Fable" below as Opus 5.6.
   - **His words:** "for wave work, related to the most complex work I want you to dispatch fable to that. for the future
     wave tube work I want Xhigh to solve the tubing and wave formation work."
   - **What it means:**
     - The most complex wave work goes on Fable: how waves form and break, and the tubes, both their root causes and
       their designs.
     - Tube and wave-formation work runs at xhigh effort.
     - For that work this replaces CLAUDE.md's "on opus". Simpler wave tasks, such as mechanical measurements, merges,
       documents and stills, keep CLAUDE.md's effort guide.
   - **The coordinators' practice (not his words):**
     - The water-physics advisor's consults on that work go on Fable at xhigh too.
     - Each brief states the model and the effort and cites this rule.
     - Fable has its own weekly limit, so check it beside the all-models limit.

19. **The hardest surfer work goes to Fable too** (2026-12-11, shortly before 12:20 UTC, direct in the wave track's
   session).
   - **Changed 2026-12-22: it goes to Opus 5.6 now, still at xhigh (28).** Read "Fable" below as Opus 5.6.
   - **His words:** "also add other role, make surfing too be Fable. how the surfer moves is struggling to break the
     stability and sharp turns. Would Fable help with this, or should we keep as it is? Also its move about analytics
     then raw process right?"
   - **The coordinator's answer (not his words):** yes.
     - The surfer track's slow part is the analysis: what to test, why the rider falls, and how to read a bench. The
       bench time is not the slow part.
     - Fable is the most capable model for that kind of work. It does not make the benches run faster.
   - **What it means:**
     - The surfer track's hardest work goes on Fable: the designs and root-cause builds on the balance, the stability
       and the turns (the 3.9q line), and the advisor's consults on them.
     - The effort follows CLAUDE.md's guide, so a hard root-cause round runs at xhigh.
     - Clip reads stay on Sonnet (the surf-video-read skill). Bench runs, the stability reports, documents and merges
       keep CLAUDE.md's guide.
     - Rounds already running finish on the model they started on, as W3 did on his "Keep it on Opus". These are 3.9q
       phase 22 (P2) and the ocean round (3.9k part 4).
     - The coordinators' own sessions stay as CLAUDE.md sets them for now. Moving the surfer track's session to Fable is
       his call, once Fable's weekly use is known.

20. **The surfer's riding is the only priority: the balance with Compress, the sharp turn and the speed lost through
   turns, solved and tested by the coordinator and him. Nothing else is worked on** (2026-12-13, about 18:51 and 18:54
   UTC, direct in the orchestration's session).
   - **His words:**
     - "I just want the surf balance work, it should be the priority for you. nothing else should be worked on"
     - then, widening it: "not just balance, the sharp turn and the work you have been doing is the priority. Balance
       with compress turns, speed loss. This needs to be solved and tested by you and me"
   - **What it means (the coordinators' reading, not his words):**
     - The surfer track is the one track that runs. Its problem is the ride as he rides it: the balance with Compress
       held, the sharp turn, and the speed lost through and after turns. It is judged on stability and agility both.
     - The aim is a fix he can ride, not only a diagnosis. Each change is tested on the bench by the coordinator, with
       the stability report and the turn numbers. Then it is served on 5193 for him to ride.
     - His word reopens the turn and speed-loss problem that 3.9u closed at his "Close it". Designs already ridden or
       closed (the 3.9s pivot, 3.9t's held line, the first turn's "Stop here") come back only with new evidence, said
       plainly as such, and his word.
     - The coordinators start and offer no other work: no look, wave, beach-walk or frame-rate rounds, and no clip reads
       unless the riding work needs them. Surfer items outside the riding wait, such as the duck dive and paddling.
     - Serving his game, and pulls or merges he asks for, still happen at his word.
     - Codex's own work is his to direct. This rule is for the Claude side.
     - It narrows the standing list of 2026-12-09 until he changes it.

21. **Codex's Canyon water is reverted, in his build and on main; its foam and the rest stay. Its lip is back in both**
   (2026-12-15, about 00:45 and 03:30 UTC; the lip at about 22:42 and 22:57 UTC; direct in the orchestration's session).
   - **His words:**
     - "good, merge everrything on the pool work. Also Canyon water work, I did not like it. Codex did a bad job with
       the water, i would like to revert the water work, but the foam and the rest can stay"
     - then, asked whether main too: "Yes, main too"
   - **What it means (the coordinators' reading, not his words):**
     - **Reverted** in his build (`claude/ride-look-legs` c885add4) and on main (02280709):
       - the feathered, see-through breaking lip (bfd1f99f, `canyonLip.ts`);
       - the see-through Canyon shallows and their sand tint (efeb9b45's clarity hunks in `WaterSurface.ts` and `sandTexture.ts`).
     - **Kept:**
       - the rolling whitewater and foam (28638d93, 2ab9598f, f6225926);
       - the draining foam's bubbles and gaps;
       - the wind-carried crest spray (`crestSpray.ts`);
       - the sand, wetness, footfalls, Medão and shore work.
     - Bringing either reverted piece back needs his word.
   - **Added 2026-12-15, about 21:38 UTC** (direct, after the second pass's wave films):
     - **His words:** "i want to see the surfer in the wave, also looks like the wave work on the water is missing something?
       I ask you to revert the work on thw water but only the one that codex did. The one that claude did can stay, they
       one on the wave shape and see thro water"
     - **What it means (the coordinator's reading):** only Codex's water work goes. Claude's stays: the wave's shape and the
       see-through water.
     - **Checked the same evening** (`claude/surfer-film`, the look check): nothing of Claude's was taken out. The surfer
       lying in the water shows through it the same in the build with Codex's water and in his build today, 16 of 16
       stills byte for byte. What went is Codex's white, feathered lip and its clear water over the sand at the beach's edge.
       The wave films had no surfer in them, so there was nobody to see through the water.
     - He was shown the three pairs and asked which piece looks missing. **His answer, about 22:30 UTC: "The lip".**
     - **Checked:** the lip is still drawn on both waves, 9 cm thick and clear, so it hardly shows (`claude/surfer-film`,
       `docs/research/canyon-pocket/surfer-film/README.md`, The lip). He was sent the plain lip and Codex's side by side and asked
       which he wants: Codex's lip back, or a new one by Claude.
   - **Added 2026-12-15, about 22:42 UTC: "Codex's lip back"** (direct, his answer to that question).
     - **His build has it:** `claude/ride-look-legs` 6d5a163c, three files (`canyonLip.ts`, `SpillingCurlMesh.ts` and its test), the
       ones his build had before the revert. Drawing only, always on, no switch.
     - **Still reverted:** the see-through shallows and their sand tint.
     - **Main has it too,** at his "Yes, main too" (about 22:57 UTC): 5e7ee931, the same three files. A merge of main into his build
       is clean again and changes nothing (checked with `git merge-tree`).
     - A new lip by Claude was not chosen. If it comes up again, it is better made after the wave is straight, and it needs work
       on the lip's shape as well as its colour.
22. **Stances and actions are the basis of the rider's movement model** (2026-12-15, about 14:45 UTC, direct in the
   orchestration's session).
   - **His words:**
     - "I also want 4 stances, normal, crouch and compress and snap(maybe needs a better name). Idea on the stances and
       how they work: Stances is something that can be hold for a long time and affects overall qualities around the
       surfer, like compress increases stability and turn angle. Actions is something that can be done at any moment in a
       stance, like putting arm on the wave when in a tube to slow down or holding the board when turning(probably only
       possible when crouched or compressed). All of this need to be modelled but this should be the basis."
     - "Not sure of snap should be an action as it is a very quick press of the board for sharp turns"
     - on clip 43: "the game should be able to map all movement to replicate this surfing"
   - **What it means (the coordinator's reading, not his words):**
     - **Stances** are held, and change the surfer's qualities while held: normal, crouch, Compress. Compress raises the
       stability and the turn angle.
     - **Actions** happen at a moment, within a stance: a hand in the wave's face (to slow down in a tube), and holding
       the rail in a turn (probably only from the crouch or Compress).
     - **Open, his to settle:** whether Snap is a stance or an action, and its name. On 2026-11-03 he made it the fourth
       stance, held (`docs/research/snap-stance-2026-11-03/README.md`).
   - **What his build has today** (c885add4, `src/game/Bindings.ts`): the crouch (L2, Shift), Compress (R2, Space), Snap
     held (R1, Q), the hand in the face (L1, E), and the front pump (L3, F; behind `?frontPump`). Holding the rail in a
     turn does not exist.
   - **Order (the coordinator's plan):** the turn and balance round first (3.9z phase 2), since a sharper turn and a
     stabler Compress rest on it. Clip 43's read gives the list of movements. Then the model.
   - **Added 2026-12-15, about 16:26 UTC** (direct, after clip 43 was read and the model designed):
     - "good , now we have a good goalpost defined for the rider."
     - "the video I posted the wave is rather short but the surfer is able pull all tricks in the simple wave, the game
       right now no wave can generate that type of acceleration. Do you understand what is needed?"
     - "in the first 4 seconds of the video the surfer pumps to gain speed, how do you map that using the controller.
       What movements are required to pump and gain speed in the wave"
     - **The coordinator's reading:** clip 43 is the goal for the rider. Its first seconds are ordinary pumping, up and
       down the face (corrected read, `claude/video-ref-43`), which he settled on 2026-12-09 as passive physics: the gain
       comes from the timing and the moves, with no pump bonus. So it needs no new button.
   - **Added 2026-12-15, about 17:31 UTC** (direct, on the picture of the pump between standing tall and Compress):
     - "This image is great, also remember that there are 3 stances where and i want to maybe the pump to be beetwen
       crouch -> compress -> crouch, the deeper stance gets priority so both buttons are pressed and just unpress compress
       and press again."
     - **The coordinator's reading:**
       - There are three stances, from tallest to deepest: normal, crouch, Compress. This answers the stance design's
         question 2 (`claude/stance-model`, DESIGN §12.2) with one middle crouch, against its recommendation of two lows
         on one trigger.
       - With two stance buttons held, the deeper stance counts, whole. Letting go of it hands back to the other at once.
       - The pump to try is L2 held throughout and R2 pulsed, beside the one up to standing. "Maybe" means a test, not a
         replacement.
       - He did not count Snap among the stances, so it is read as an action from here. He was told so, and can say
         otherwise.
     - **What his build does instead** (c885add4): `deepen=on` makes a full L2 deeper than Compress (45 cm against 30 cm of
       leg bend), and holding L2 turns off the quicker turn back in Compress. Numbers:
       [`docs/research/clip-43-goal/README.md`](../../research/clip-43-goal/README.md) section 2. The second is being
       fixed behind a switch (`claude/both-held`). The first is a change to his address, which needs his word: `deepen=on`
       was his ruling of 2026-11-17, the button that deepens a stance.
   - **Added 2026-12-15, about 18:32 UTC** (direct):
     - He was told what it would change: a full L2 stops at Crouch (20 cm), holding both buttons counts as full Compress,
       and the 45 cm fold then happens only inside a tube. Asked "Set your build up for this pump?", he said "Yes, set it
       up".
     - **What that settles:** `deepen=on` is out of his address and `bothHeld=deeper` is in. The button that deepens a
       stance (2026-11-17) stays in the code as a switch and is no longer part of his ride. The order of the stances is
       normal, Crouch (19.5 cm), Compress (30 cm), everywhere but under a tube's curl.
     - **Done at 18:50 UTC:** his build `claude/ride-look-legs` is b4a0dd21, served on 5193.
   - **Settled 2026-12-16, about 21:35 UTC** (direct, after the lessons in clips 48 and 49): **Snap stops being a held stance and becomes an
     action, weight on the back foot.**
     - Their words: "I think from this 2 videos we conclude our previous discussion. That the previous snap controller stance needs to be
       replaces by a action. I think it should be called weight on the foot and this angle and speed will result in different movements."
     - On the map of clip 48: "he applys presure on the fin(back side) and slides across the lip but never turns back, even tho you mapped as turn
       back. This precise movements are the gaps I want you to fin and capture for late work. /grill-me for any requiements". Measured since: right.
     - **The coordinator's reading:** one press on the back foot; the board's angle and speed decide what comes out (top turn, Snap, slide across the lip, a
       tight carve, a stall). It opens the Snap pivot again, which was closed on 2026-12-12, in this new form and at their word.
     - **Where it is kept:** [`docs/research/movement-gaps.md`](../../research/movement-gaps.md), the list of what is missing with a test for each. The requirements are being
       settled with the owner. **Nothing is built before they say that we agree.**
   - **Settled 2026-12-16, about 22:32 UTC** (direct, the first round of eight questions about the action):
     - Their words: "Q1: r1 is for stances probably a B or X is better. Because R1 is stance related, backfoot can be used at any stance", "Q2:
       recommended, but not R1", "Q3: recommended mentioned on Q1, we are in agremment here", and "recommended" to Q4 to Q8.
     - **So:** the action "Back foot" goes on B or X and not on R1, which is for stances; it works in any stance, and L2 and R2 keep doing what they do while it is
       pressed; the weight stays back as long as it is held, one second at most; the left stick picks the side and how hard; let go, the weight returns to where the right
       stick has it; a short press near the lip should be safe, too fast or too long may throw the surfer.
     - **The order:** standing up tall with the nose up the wave first, then the press with the top turn and the Snap, then the slide. Until then R1 stays as it is, and the new
       action is a switch they try first.
     - **The second round** (seven answers of the coordinator's, sent at 22:39) was settled on 2026-12-17, about 00:06 UTC, direct: "Yes, all". So: **X presses it, R5 at the back of the controller and Q on the
       keyboard do the same** (the "Party wave!" call on X then works only while not standing); R1 does nothing until the owner has a stance for it; after one second the weight comes back by itself, and the button has to be let go before the next
       press; the game puts no stop on a slide, water, speed and weight decide; the balance bar shows only how close the surfer is to falling, a sliding tail alone doesn't turn it red; the back leg pushes on its own, built in the
       same step as the press; and the first step (standing up tall, nose up the wave) starts now on the bench, as a switch on top of the next balance, with the owner's game unchanged.

23. **The Canyon gets a steep pocket, and Codex tries it; Claude's resources go to the movement, several tests at once**
   (2026-12-15, between about 16:45 and 17:00 UTC, direct in the orchestration's session).
   - **His words:**
     - on the orchestration's note that the Canyon's face gives close to no speed: "we have to code Canyon to support this"
     - "can you give me a md document with the work planned, I want to give to codex a try for the waves"
     - "codex will try to handle the wave steep section, its important that the document has all of the objectives
       defined" (about 17:06 UTC; the order's second version lists 23)
     - "I would like for you to take pull al resources to the movement, is there anything you can do to test more access
       more the movement?"
     - "turning and the balance need more resources, I feel like you are only testing once at the time, is it possible for
       you to test more or develop more?"
   - **What it means (the coordinator's reading, not his words):**
     - The wave work is Codex's: [the work order](2026-12-15-work-order-canyon-pocket-codex.md). No Claude builder is on the
       waves. Claude answers Codex's questions and reviews when he asks.
     - Rule 20 stands for Claude's side, with more rounds running at once on turning and on balance. Rule 8's cap of 8 game
       processes in all still holds.
     - Both aims are reported for every round (falls and turn), and arms that pass alone are run together before he rides them.
   - **Changed 2026-12-15, about 19:07 UTC** (direct, after Codex handed its pass back):
     - **His words:** "codex/canyon-pocket came back fir you to run test and overview. I want you to run Fable on this, the
       wave revised is still looks inconsistent close to breaking. I think the angle needs to be twitched across the wave.
       If you have space to start the work start it"
     - **What it means (the coordinator's reading):** the steep pocket is Claude's now, on Fable (rule 18), and it started the
       same hour. "Twitched" is "tweaked". "The angle" is the face's steepness, the number he reads on the HUD: it should rise
       smoothly along the wave, be steepest beside the foam, and hold still. He was told this reading.
     - The movement's rounds keep running beside it. The wave comes first for Fable's weekly share.
     - **Changed 2026-12-22:** the steep pocket stays Claude's, on Opus 5.6 (28).
   - **2026-12-15, about 20:38 UTC: "Yes, like this."** Shown the second pass's first film, the owner was asked "Is this the
     shape you want beside the foam?".
     - It approves the shape: about 40° beside the foam, 35° at 4 m, 28° at 6 m, fading smoothly toward the shoulder
       (`claude/canyon-pocket` 1d4590b0, `film/pocket-front.mp4` and `film/pocket-shoulder.mp4` there).
     - It is not a word to merge it or to put it in the owner's address.
   - **2026-12-15, about 21:41 UTC: "give me a video of a surfer surfing the worked wave".** Two films were sent, made from
     scripted inputs on one sea (`claude/surfer-film`). It is no word to merge the wave or to let him ride it.
   - **2026-12-15, about 22:12 UTC, the wave has to be straight** (direct, after the two films):
     - **His words:** "the wave is also not straight, now sure if this is the canyon beach default play or on wave mode but this
       wave is not parellel to the beach its clearly arc. this needs to be fixed"
     - **What it means (the coordinator's reading):** his rule of 2026-10-06 (waves form straight to the beach) holds for the Canyon
       he plays, `canyonWaves=true`. The wave still has to peel and to spill.
     - **Measured:** the sandbar bends it, and on some seas the swell already arrives tilted; the new steep part does neither. At 90 m from the waterline the far end of the wave is 20 m ahead
       of the middle at Practice and 26 m at Medium. Order and numbers: `claude/straight-wave`,
       `docs/research/canyon-straight-2026-12-15/BRIEF.md`.

24. **The new balance and the straight Canyon wave are in the owner's game** (2026-12-16, about 15:31 UTC, direct in the
   orchestration's session).
   - **The question and the answer:** "Put the ready balance and the straight wave in your game now?", "Yes, both now".
   - **What it settles:** the owner's address carries `waterPicture=on`, `canyonLine=straight` and `canyonHold=on`. The build is
     `claude/ride-look-legs` 376a5dcd, served on 5193. That carries out the order of 2026-12-15 that the wave has to be straight
     (rule 23).
   - **What it doesn't settle:** main (not asked), the steep part beside the foam (`canyonPocket=on` stays off), and the next
     balance (`waterPicture=plan`), which gets its own question.
25. **The next balance and the quick rise are in the owner's game** (2026-12-17, about 10:41 UTC, direct in the
   orchestration's session).
   - **The question and the answer:** "Put the next balance in, with the quick rise?", "Yes, both".
   - **What it settles:** the owner's address carries `waterPicture=face` (in place of `on`), `legPace=feet`, `standRise=gentle`,
     `balanceKnees=off`, `foamLayer=steady` and `comeUp=quick`. The build is `claude/ride-look-legs` 43aae5e1, served on 5193.
   - **What the owner was told with it:** 110 of 194 rides last instead of 100, Crouch and Compress each lose 2 or 3 of 34, and a
     light shove is answered at once (ruling 29 says 0.1 s late).
   - **What it doesn't settle:** main (not asked), the press of the back foot (`?backFoot=press`, still being built) and the
     steep part beside the foam.
26. **The quicker lean into a turn is in the owner's game** (2026-12-17, about 18:51 UTC, direct in the orchestration's session).
   - **The question and the answer:** "Put the quicker lean in your game?", "Yes, put it in", after a film of it beside the game.
   - **What it settles:** the owner's address carries `leanIn=quick` (45 switches). The build is `claude/ride-look-legs` 3358c96f6,
     served on 5193. In Compress the lean goes out twice as fast, in Crouch one and a half times, and standing tall as before.
   - **What the owner was told with it:** the gain (Compress 79 instead of 45 of 376 turns up after 8 s, Crouch 47 instead of 33
     of 188) and the cost (a two-second hold stalls sooner, the pump 33 instead of 36 of 268, two of the 70 fastest Crouch turns
     thrown, the bar red for under a tenth of a second).
   - **What it doesn't settle:** main (not asked), and the press of the back foot, which is in the build but switched off.
27. **The orchestration runs on Opus 5.6** (2026-12-22, about 22:36 UTC, direct in the orchestration's session).
   - **The owner's words:** "can you make the orchestration change the model to opus 5.6 instead of 5.5 I guess everything else can stay the same".
   - **What it settles:** CLAUDE.md names Opus 5.6 for the coordinator and for the commit trailer. Helpers sent out on `opus` get Opus 5.6 by
     themselves (checked the same evening: one reported `claude-opus-5-6`). Reports and orders signed by Opus 5.5 stay as they were written.
   - **What stays the same:** the efforts, and Sonnet for clip reads. Fable stayed for the hardest wave and surfer work until 28, the same evening.
28. **Fable's work goes to Opus 5.6** (2026-12-22, about 23:16 UTC, direct in the orchestration's session).
   - **The owner's words:** "change also the fable in orchestration to use Opus 5.6 maybe ultra, decide for me. Just use Opus 5.6".
   - **What it settles:** everything 18, 19 and the steep pocket gave to Fable is sent out on `opus`, which is Opus 5.6. No new brief names Fable.
     Clip reads stay on Sonnet.
   - **The effort, left to the coordinator:** xhigh for that work, as Fable had it, and max when a round at xhigh has left the cause open. Not ultra:
     many agents on one task would use up the week, the tracks already run several builders at once, and all of it now counts on the
     all-models limit.
   - **Running that evening:** no round was on Fable. The foam engine's builder had just started on Opus 5.6 at high effort.
   - **Changed 2026-12-26, about 16:55 UTC: xhigh is the most, max is the exception.** The owner’s words: “one rule, I see you use max alot. I think it should be xhigh, you really need a good reason do use max”. It holds for the coordinator, the surfer track’s session and every helper; both sessions
     were set to xhigh the same minute. An open cause after a round at xhigh is no longer enough for max: the question first goes to a fresh agent at xhigh. If max is ever used, the owner is told the reason before the round starts. The one round on max that evening, the turn at the top, ends with
     its running test; what follows it goes to a new builder at xhigh.
   - **Corrected 2026-12-26, 18:22 UTC: the coordinator runs at max, the agents it starts run at xhigh.** The owner’s words: “you got my instrution wrong. The orchestrator is Max but the new agents coming from you are xhigh”. The coordinator had read the rule above as its own
     limit too and lowered itself. It is back at max. Every new agent starts at xhigh, smaller jobs included; before, those ran at low to high. An agent at max still needs a really good reason, told to the owner first. Footage reads (Sonnet at its default) and presentation work keep their own
     lines in CLAUDE.md. The surfer track’s session stays at xhigh, since it takes its work from the coordinator. Agents that were running keep the effort they were started with.
29. **The foam engine works out how much foam a wave makes, and goes into a tube** (2026-12-23, about 09:30 UTC, direct in the
   orchestration's session).
   - **The owner's words:** "how many resources do you have available, I want to thro more work at it. I want the foam to be a engine that
     calculates how much foam needs to be done, to then apply to a tube. I want the foam to then be in a tube too. IS that happening now, I
     would like to see a video of the new foam on a wave pool once ready".
   - **What it settles:**
     - The amount of foam comes from the power the water loses, in a tube as on the Canyon. It isn't set by eye.
     - The tube, which the [foam engine's plan](https://github.com/vice7770/surfing-game/blob/claude/foam-engine/docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md)
       had kept for a follow-up of its own, is open: first the Wave Pool's peeling tube. The wave and its falling sheet stay as Codex
       built them.
     - Several foam builders may work at once, each with its own branch and its own files.
     - The owner gets a film of the new foam in the Wave Pool as soon as it is ready.
   - **What it doesn't settle:** the Canyon's reef tube stays the last stage. The switch stays off in the owner's build. Riding stays the
     priority.
   - **Since 10:14 the Canyon comes first** (item 31): the tube's first step is built and waits.
30. **One tube in the game** (2026-12-23, about 09:49 and 10:01 UTC, direct in the orchestration's session).
   - **The owner's words:** "the wave pool is the last one that was worked on, remove the other tubes actually from usage they should not be
     in game"; "stop fiding other tubes in the game, they are not functional only wave pool".
   - **What it settles:** the Wave Pool's Peeling tube is the only tube in the game. The pool's Barrel and Thrown lip, Padang Padang's swept
     tube and the lip that plunging waves threw at the Reef, the Point, the Beach and in the pool's Training are off. Online pool rooms have
     Training only. Nobody looks for, tests or repairs the older tubes.
   - **Where:** `claude/one-tube`, and the owner's build since 10:20 UTC. The old code stays for comparisons (`?oldTubes=on`).
   - **Main too:** asked at 10:48, the owner answered at about 10:51: "Yes take them off". Main has it since 13:35 UTC (287dcba17, by way of
     `claude/one-tube-main`; the whole suite, 4,118 tests, passes). The review found one gap: an online room still gave Padang Padang its old
     tube. It is closed in main and, since 13:43 UTC, in the owner's build (`claude/ride-look-legs` f15a9c592, the 64 test files it touches pass;
     same rides, same address).
31. **Foam made of many single particles that the engine works out, on the Canyon first** (2026-12-23, about 09:59, 10:09, 10:14 and
   11:23 UTC, direct in the orchestration's session).
   - **The owner's words:**
     - "this foam engine should be a blender particule texture that then use are calculated by that engine. And is placed on to the wave tube
       or any other wave".
     - "add blender to this mac and add mcp".
     - "you have the plan to add the new foam to everywave, I dont want that. I just want o work on Canyon. After Canyon foam with the new
       engine try it on the wave pool."
     - At 11:23, about the picture of a roller simulated in Blender: "you posted this blender image, I don't want a body of foam. I want many
       single foam particles to make a body of foam decided and calculated by the foam engine. this was it can adapt to every wave".
     - At about 11:35, to a still picture of 60,000 single pieces with nothing under them (stand-in pieces from Blender) and the question
       "Is the picture with 60,000 single pieces the kind of foam you mean?": "Yes, like this".
   - **What it settles:**
     - **No body of foam:** no mesh, no recorded roller, neither from our tank nor from Blender. The white mass is made of the particles.
     - **The engine decides, live:** how many particles are born, where, how big, how they move, pile up and die, from the wave's own numbers
       at that place.
     - **Blender makes the look of single pieces** (a texture), not their movement.
     - **It has to fit every wave:** the engine asks for a short list of numbers that any wave can supply.
     - The order of places is the Canyon, then the Wave Pool's tube. Nothing is built for the Beach, the Point, the Reef or Padang Padang.
     - Blender 5.2.6 is installed, with Blender's own MCP server for Claude.
   - **Corrected here:** from 09:59 to 11:23 the orchestration took the "particule texture" for a recorded simulation and had a body and its
     drops made in Blender. That path is closed (`claude/foam-forms` 2f3840e0b keeps what was learnt).
   - **What it doesn't settle:** the switch stays off in the owner's build until they have seen the Canyon film.
   - **When the foam may start** (15:38 UTC). Compared with the owner's video our foam starts about 4 m too late behind the breaking point (`claude/foam-births` 4007a26c4, `WALL.md`): no foam until the lip lands. That wait
     carries out the owner's word of 2026-10-11, "I don't want the wave to become white then have the spilling". The physics advisor's ruling: while the lip falls the front may get what the wave loses beyond the lip's share, never under
     a real tube. Built as `?foamStart=`: on the very steep part of the reef by default, because clip 51 shows it there; **on ordinary waves only if the owner says so after a film, old beside new**.
   - **The film of the Canyon foam is with the owner** (16:14 UTC; one Big wave, seed 4, today beside new from 8 m, 15 m and the beach, then thinner beside thicker from 8 m; `claude/foam-pieces` 6852998a6). Asked: thinner or thicker. Thicker means a front with half the
     slope (0.15 for 0.3), which gives 8.5 m³ of foam against 5.8 within 10 m of the camera, not double, because strong places already reach the most a front can carry (0.35 H²). The coordinator and the builder both pick thicker. Known faults in that film: heads at even
     spacing that stand like posts and come and go in half a second (4396c4f80 removes them, being merged), large flat flakes near the camera, flat foam of one even grey. **Not measured yet: the frame rate.** It has to hold 60 pictures a second before the switch may go on in their game.
   - **The owner chose thicker** (about 16:17 UTC): "foam can thicker, what about performance would it affect it?" So 0.15 is the engine's value for the Canyon, and 0.3 stays on the address for comparing. The answer to their question is measured next, on a quiet machine: engine off, thinner, thicker, on the ride. The limit stays: at most
     2 ms more at the median and 3 at the 95th percentile, and 60 pictures a second.
   - **State at 16:50 UTC:** the owner's "thicker" is the engine's own number now (`claude/foam-live` 9e77f45d1, slope 0.15; `?foamSlope=0.3` gives the thinner one). **The running game made no new foam at all** until the look builder's cure (the length of the sea's list was
     read after the sea's worker had taken it back; films step the sea without a worker, so none could show it). The speed test (without, thinner, thicker, twice each, in the running game) comes next, with everything else paused; the estimate the owner has is 0.1 to
     0.3 ms more for the thicker one and about 2.5 ms for the whole engine. `?foamStart=landing|steep|crest` is built and proven on `claude/foam-births` 0ebb3d89e (off on ordinary waves; the steep part fills the hook `onSteepStrip`).
   - **The fullest moment, 17:07 UTC** (`claude/foam-live` 84d1140a6, thicker foam, seen from 8 m): Big 106,000 pieces alive of 131,072 places, Medium 91,500. Near the surfer nothing is missing then; what goes first is foam 80 to 160 m away, about half of it. In the running game something else keeps that
     distance too empty while the pool is not full; its cause is looked for before drops and mist. The births (`foamStart`) and the look builder's cure are merged there.
   - **Corrected, 17:19 UTC** (`claude/foam-live` 29fa58743): nothing is missing far away in the running game, the count left out the far pieces (from 100 to 120 m on they carry a front, eight to the metre). At Big's fullest moment a third is missing at 80 to 160 m, not half. **What is wrong in the running game** is
     the look: from about 30 m every piece has a hard white rim and the front sparkles like crystals (looked at, 17:20). The look builder cures it before or right after the speed test. The motion builder goes on with drops and mist, out of the same account of energy.
   - **The speed test, 17:39 to 17:55 UTC** (`claude/foam-pieces` 1d8d56886, running game, Canyon Big, High, seed 4, quiet machine, two rounds each; `docs/research/foam-engine/bench/live.mjs`): **the engine costs 6 to 8 ms of the graphics card a picture at 1280 × 720. The limit is 2, so it misses it**, and the estimate of 2.5 ms was wrong. The owner's "thicker" is not the reason: 0.5 to 1.0 ms more than thinner.

     | Place | Off, median / 95th | Thinner | Thicker | Pictures a second | Sea's speed |
     | --- | --- | --- | --- | --- | --- |
     | Ride | 9.0 / 11.0 ms | 16.7 / 20.7 | 17.2 / 20.1 | 60 in all three | 1.00, 0.99, 1.00 |
     | 8 m from the foam | 10.5 / 12.4 | 17.0 / 21.9 | 17.8 / 22.4 | 60 in all three | 1.00, 0.97, 0.96 |
     | 5 m, foam fills the picture | 9.2 / 11.8 | 15.3 / 18.0 | 16.3 / 18.6 | 60 in all three | 1.00 |
     | The same at 2240 × 1260 (Retina), no sea guard | 14.5 / 21.3 | 17.9 / 27.2 | 18.5 / 27.7 | 60, 49, 48 | **0.52, 0.20, 0.20** |

     The timer also counts the sea's own work where it overlaps. The last row has no `seaGuard`, which in the owner's game makes the picture coarser and keeps the sea at speed. **A finding of its own:** at that density today's game without the engine already runs the sea at half speed in that place; on 10 December an ordinary ride at 1512 × 982 held 1.00. To be measured again on a ride,
     and the switch that made the difference named. **Told the owner** (17:57 UTC). **Next, before any new feature:** the split of the cost in one page, then the largest part made cheap. Suspected: the light is worked out at all four corners of all 131,072 places, also behind the camera. Drawing at most 1.3 ms, movement at most 0.7. The foam stays off in their game until it holds 60 on their own screen.
   - **Where the cost sits, 17:59 UTC** (the look builder's split, one page, thick, 1280 × 720, parts switched every half second): **the movement of the pieces 5.0 to 5.7 ms**, the drawing's corners 1.6 to 3.0, its pixels next to nothing, the lace and the page's share at most 0.5; together the 7 to 8 of the quiet window. So the light at the corners is not the main cause. The motion builder makes the
     movement cheap first (goal 0.7 ms), the look builder works out the light once for each living piece in the picture (goal 1.3 or less).
   - **The sparkling edges are cured** (502d2e0f3): each piece wrote its cover into the picture's own transparency, and the page behind shone through. Only the running page shows such a fault, a picture saved from the canvas doesn't.
   - **The movement's first three savings are in** (18:53 UTC, `claude/foam-live` 637e705bb: one point a piece in place of four, only the rows that hold foam, each front's face once, no passes that count empty places; never fewer places). On the builder's own sheet a full step costs 1.03 ms in place of 1.65, and 0.15 with no foam on any front (the case the board's splash needs);
     in the running game at 8 m 3.5 ms in place of 5.6, measured on a busy machine, so to be measured again in a quiet window. The same step costs about 3.4 times more in the running game than on the sheet, before and after. Suspected, being tested: the graphics card runs at a lower clock while it has room to spare. If so, the true test is whether the owner's own case holds 60 pictures a second, not the milliseconds.
     **First answer (18:55 UTC, the look builder):** in the running game with the sea held still and each pass drawn 40 times back to back, the old movement costs about 2.0 ms, close to the sheet's 1.65, where the split said 5.7; with pictures at 60 a second and the sea held, one step still costs 4.9. So the sea is not what stretches it; the clock fits, not proven (other programs were on the card). The clean proof runs in the quiet window: the same view with the picture rate not limited.
   - **The quiet window, 19:29 to 19:39 UTC** (`claude/foam-pieces` 231db1499, which holds the movement's savings of a91a07aae and the cheaper corners; 1280 × 720, High, Big, two rounds; the graphics card's time for one picture, off against thick): at the ride 9.7 to 9.8 against 13.4 to 13.6 ms, 8 m from the wave 10.8 to 12.0 against 14.6 to 15.8. **So 3.8 ms more in both places, half of the afternoon's 7 to 8; the
     limit is 2.0.** No picture late, 60 a second throughout, the sea at full speed (0.92 once, in a round that was disturbed). The movement's step costs 0.93 ms alone, the same after a rest, 1.25 with other work on the card: it is not the clock; what stretches it in the running game is other work at the same time.
   - **The next saving is found and works:** each piece writes its own depth, so the card could throw away no hidden piece before working it out (126 layers a pixel in the test view, 27 of them foam). With `EXT_conservative_depth` it can: the pieces cost 0.83 ms in place of 3.87 in that view, the whole picture 6.6 in place of 8.6 (5.5 without foam). Not committed until the pictures are shown to be the same. If they are, the engine
     comes to about 1.8 ms, under the limit for the first time; to be measured again, also at the owner's own size (2646 × 1718).
   - **What was looked at and accepted before the window** (19:16 UTC): the movement old against new at 8 m, 5 m and at the lip (the same piling up and thinning out), the drawing before and after at 10, 30 and 60 m (the same). The white scraps hanging over the falling lip are the first thing to improve: strands break too, free pieces become drops after 0.1 s, big ones fly less high (written, not run yet).
   - **The saving is in and the picture is the same** (19:50 UTC, `claude/foam-pieces` 50c770f19): with the early depth test 0 of 921,600 pixels differ in 13 pictures (10, 30 and 60 m, and ten in a row at 8 m); a browser without `EXT_conservative_depth` gets the old program; 109 tests pass. What it saves in the running game is measured in the quiet window that began at 20:09 UTC.
   - **The loose scraps over the falling lip are gone** (20:07 UTC, `claude/foam-live` 26d45e541, the strip old against new looked at and accepted). They were thrown clumps of 9 to 17 cm that flew nearly alone, mostly 0.1 to 0.7 s old, not strands as guessed. A small landing now throws its water in two to three times as many, smaller pieces (made-up landing of 2.7 kW: 6,069 in place of 2,401), so it throws clouds
     of drops that rise, spread and fall back. The thrown volume is unchanged; on the Canyon's strip at most about 1,100 thrown pieces are alive in place of 700, of some 85,000. The surfer and the sea are the same to the bit with the engine on and off at 12 looks (on a91a07aae; to be repeated on 26d45e541).
   - **Next: the towers.** After a landing the foam shoots up within 0.3 s into heaps that stand half a metre and more over their neighbours. In the owner's clip 53 the white is one closed wall, 0.1 to 0.25 m over the crest beside it, with lobes of 0.2 to 0.3 m. By the builder's reading of its own code the births ask for the towers (lumps up to 1.3 times the local depth, humps a third more, the foam thickest exactly at the crest),
     and nothing lets a heap run down along the crest. Three cures, each tried alone, with the foam per metre reported because the owner chose the thicker foam: weaker lumps; less at the crest and more in the corner below it; what stands over its neighbours runs down along the crest.
   - **The quiet window, 20:09 to 20:39 UTC** (`claude/foam-pieces` 50c770f19, the drawing with the early depth test; the graphics card's time for one picture, median / 95th, two rounds; Big, High):

     | Where | Without | Thick | More |
     | --- | --- | --- | --- |
     | 1280 × 720, on the ride | 9.8 / 12.2 and 9.1 / 11.3 ms | 13.2 / 17.5 and 13.8 / 18.4 | **4.0 (3.3 and 4.7): the limit of 2 is missed** |
     | 1280 × 720, 8 m from the wave | 11.0 / 15.6 and 10.6 / 14.1 | 12.5 / 16.5 and 12.8 / 16.1 | **1.8: met** |
     | The owner's screen, guard off (2646 × 1718), ride | 17.2 / 18.8, 56 pictures a second, sea at 0.22 | 18.6 / 24.7, 52, 0.23 | 1.4 |
     | The owner's screen, guard on, ride | 60 a second, sea 0.94 to 0.99, ends at 1911 × 1241 | 60, 0.93 to 0.95, ends at 1624 × 1055 and 1381 × 897 | one or two steps of sharpness |
     | The owner's screen, guard on, 8 m | 60, 0.94 to 0.98, ends at 1624 × 1055 and 1381 × 897 | 60, 1.00, the same two sizes | nothing |

     At 1280 × 720 no picture was late and the sea ran at full speed.
     On the owner's screen with the guard on, both states end at the same sizes over the two rounds (0.61 of full sharpness once, 0.52 once); with the engine the guard gets there earlier, already on the ride.
     **What the ride pays for** (one page, the sea running, parts switched every half second, 13 to 14 comparisons each): the movement of the pieces **3.1 ms** (95 % range of the middle 2.4 to 3.4), the pieces' corners 1.1, their pixels 0.4. With the sea held still the same movement costs 0.9 to 1.3. So most of it appears only while the sea is worked out on the same card; that the sea's own work is counted in between is the likely
     reading, not proven. The run that settles it (picture rate not limited, off against thick) comes in the next window, about two minutes.
     **How the limit is read from now on** (coordinator, 20:40 UTC): at 1280 × 720 the aim stays 2.0 and 3.0 ms; for the owner's game their own screen with the guard on decides, two rounds: 60 pictures a second, at the end of each part at most one step less sharp than the same build without the engine, and the sea no slower. Tonight 8 m passes, the ride is one to two steps lower. The first obstacle on that
     screen is not the engine but today's game itself (item 45). Next for the movement: fewer passes in each picture (`docs/research/foam-engine/COST.md` on `claude/foam-pieces`): every picture moves the pieces, and the pile is worked out over two pictures, six passes in place of nine or ten. By estimate about 0.9 of the 3.1 ms, so it does not bring the ride to the limit by itself. A step at half the pace was looked at on paper and put aside: the dear pictures stay as dear.
   - **The look, 21:10 UTC** (builder's findings, pictures looked at at review): **the flat white sheet about 30 m in front of the surfer is overexposed.** Everything there is counted as "closed foam, quite fresh" and lifted by half again, so all of it lands on one white. Being built: light and dark inside the foam, lumps of 0.1 to 0.3 m, old foam darker than fresh as in clips 53 and 54. **Clumps that stand clear above
     the pile's top are drawn as a few single drops:** close up much nearer to the clips, from the surfer's place not enough yet; accepted with four conditions (no popping, priced, the pile below unchanged, looked at again once the crown's own cure exists). In today's white water the front's cloud can appear for one picture, vanish for two and then stay (seen in the film of the darker water, both sides); an older fault, noted only.
   - **The look, 21:55 UTC, looked at by the coordinator** (30 m, 10 m, the ride, 8 m, the surfer's place, ten pictures in a row at 8 m; nothing committed yet): the big flat plates over the crest are gone, only small drops fly there and nothing pops: **the rule for clumps passes.** The white sheet has light and dark and runs out into a net in place of a hard edge; its brightest part is still a little too bright. Still wrong: at the
     crest the pile loses its lumps (white share 71 to 42 %; a cure is written, not seen), and a woven pattern of fine regular dashes shows where the foam is thin (30 m, and at the foot of the face at 8 m; the suspected cause is the square grid of the finest grain, not proven).
   - **The crown's cause** (motion, measured from a cut across the front; nothing committed): on the wave's flat top the foam is 38 to 51 cm deep and stands 58 to 74 cm tall, 1.5 to 1.6 times its depth, because the pile counts a box as full at about 0.29 water where the laws say 0.45: the loose packing is taken off twice. The law's density alone brings the top from about 71 to 47 to 50 cm over the crest by calculation; with the
     pile also sunk into the water as far as its own weight says, 24 to 26 cm; clip 53 has 10 to 25. Slump, a lower hop, less foam at the crest and no pull into lumps change next to nothing; weaker lumps cost a tenth of the foam. Next: these two alone and together as stills. **The sunk pile looks less thick, and thick is what the owner chose, so it goes to them with a picture.**
   - **The movement's price, the order agreed** (21:46 UTC): first a measurement of what an empty pass costs on this card, then (1) the lumps worked out once per cell in place of once per piece, (2) pile and push in one pass, (3) the pile over two pictures, each with its own switch and price. By the builder's estimate the three together bring the ride from +4.0 to +2.2 to +2.9 ms; no promise.
   - **The towers are one closed wall in stills** (motion builder, 22:37 UTC; both sheets seen at review). Two changes: the pile counts a box as full where the law says so (0.45 water, before about 0.29), and it sinks into the wave by its own weight. Top over the crest, lip and 8 m: now 70/74 cm,
     law's density 58/64, sunk 49/50, both 35/37; clip 53 10 to 25, the law's own row for this wave 6 to 25. The foam a metre stays the same (1.19 to 1.31 m³). A good third of what still stands high is being tossed upward. The density goes in as a cured fault once its film agrees; **the sunk pile
     waits for the owner's word** with a film, as-now beside both. The owner has the stills (`reports/foam-wall-now-and-new-2026-12-23.jpg`).
   - **The flat foam's woven dashes** (look builder, 22:28 UTC): not the grid of the fine grain but the net itself, which had no smaller stages where the water is seen edge-on; read at twice and four times its size there, the dashes become streaks. One thin braid along the front's lower edge is
     left, its cure written. The crest keeps its lumps: the rule that drops thin branches now rises with the foam's depth (white share at the crest 65 % of the 71 without the rule, 45 before).
   - **The pieces still popped, and the measure for it is found** (23:31 UTC, look builder). Over the crest at large the new rule adds no unrest (2.1 % of the points change from picture to picture with it, 2.2 without). But 547 points a picture jump only because of the rule while the same spot stays
     still without it, the largest patch 79 points. A wider fade halves that (253 to 298, patch 36 to 43); band and threshold now grow with the foam's depth, not seen yet. Limit from now on: about 100 points, no patch above 20, and nothing the eye catches. **The clean lower edge of the front** came
     from the thin foam's look turning from old to young along a straight line of air; the net's own cells decide it now. The flat foam on the face stays: 160 to 177 against 163 to 186 in the clip.
   - **The film for the owner** (23:37 UTC, motion builder; sent 23:41 UTC): 11 s, from 8 m and from the surfer's place, above the foam so far, below flatter (density 0.45) and sunk by its weight. Top over the crest, middle 72 and 37 cm, the highest tenth from 92 and 52. The lobes on the front keep
     their shape for 0.5 to 0.8 s in both, the top edge for 0.3 to 0.4 s. Of the sunk version 14 % of the pieces are drawn wholly under water. **Its one visible fault:** near the eye small clumps have a straight, cut-off underside while they come up through the water; cured (a piece fades over its
     last centimetres) if the owner takes it. The question comes after the yellow bands', and it says openly that the sunk one looks less thick; my recommendation is the sunk one, because the clip has 10 to 25 cm.
   - **The foam goes onto the owner's build as its own changes only (00:12 UTC, 24 December):** `claude/foam-live` grew on a branch that also carries the steep Snap, a current on the face and a controller layout, so a whole merge would bring those into the owner's game unasked. New branch
     `claude/foam-ride` from 447e33803: the motion's 118 commits as one, then the drawn pieces, switched off by default, off = the same surfer and sea to the bit. Three places clash (`main.ts` twice, `WaterSurface.ts` once), both sides stay.
   - **The surfer in front of the foam** (two strips, twelve pictures 0.1 s apart, lying and standing, seen by the coordinator): the wall stands behind them, feet and tail dip in for half a second at the take-off, nothing sticks to the body. The foam doesn't part round them: that is the splash's
     work. The straight undersides: with the sunk pile 47 % of the pieces are cut by the water in a line; cure to come, only inside the sunk version: deep foam sinks, thin foam lies on the water.
   - **Joined (00:26 UTC, 24 December):** `claude/foam-ride` 84b2adf78 on 447e33803, one commit; both sides kept in the three clashing places, nothing of the steep Snap, the current on the face or the controller layout in it. Types clean, 246 tests pass, one fails: it belongs to the earlier drawn
     roller (`?foamBits`) and fails on `claude/foam-live` too. **The earlier drawn roller is cut out of this branch**, its 11 MB of files, the code only it uses, its switches and its test: the owner wants no foam body and no recorded roller. Then the drawn pieces (`claude/foam-pieces` 7f5cf30e1) as
     the second commit, then three rides (owner's build, foam off, foam on). It is accepted when switched off means the same bits, no foam program, no foam memory and nothing fetched.
   - **The drawn pieces, 7f5cf30e1, are accepted** (seen by the coordinator at full size): at a quarter of the speed the small towers grow over several pictures and no plate appears; the clean line at the front's edge is gone, because the net's cells now say what foam is old. **The pieces already
     make way for the surfer's body and the board** (each a rounded rod, `foamBody` in `foamMotion.ts`; the first report said they did not); missing are the splash the board throws and the groove behind it.
   - **The square holes in the white at Low graphics are old** (00:38 UTC, 24 December): the same without the engine, same places, same seconds. Low draws the simple water, and the live pieces are only drawn on the rich one, so **at Low the new foam does not exist**, switch on or off. A foam for Low
     would be a job of its own.
   - **The joined build is accepted (01:02 UTC, 24 December): `claude/foam-ride` 044ccd7ef,** four commits on 447e33803: 84b2adf78 the live foam, a48474e81 the earlier drawn roller cut out, 0caa9db8a thin foam lies on the water, 044ccd7ef the drawn pieces. Foam off: a ride of 601 steps the same to
     the bit, the same 81 programs, no foam file fetched. Foam on: the same ride to the bit, 44,000 to 105,000 pieces at High. Every foam change goes onto this branch from now on. The pieces are drawn only with the water look Rich (Medium graphics and up); a slow page on automatic settings can
     choose Classic and shows none.
   - **In the owner's new light the pile turns into a smooth white body (01:12 UTC, 24 December):** its middle light at 8 m is 229 in place of 210, lumps and shade are gone, and a hard seam runs to the grey-beige flat foam. Cause, found by switching sun and sky off in turn: the pieces hang on the
     surfer's sky, which the new light triples (`riderSky: 3`), while the water has a sky of its own; and they take the sun at a fixed 0.85 with 12 % of its colour. **Cure ordered: one source of light for both.** Aim at 8 m: middle 195 to 205, at least 60 between the darkest and the lightest
     twentieth (155 to 235 in the old light), thin upper edges at 230 or more, the pile lighter than the sheet beside it. After it: why the pile is half as rough as on the look's own branch, then the straight undersides (45 % of the pieces are cut by the water; a piece fades out over its last
     centimetres).
   - **The foam's price in the quiet window (24 December, 01:53 UTC, 88ab099fc, one round, 1280×720, Big, High, old light):** ride +3.9 ms in the middle and +5.2 at the 95th, 8 m +2.3 and +4.2, at 60 pictures a second, no late picture, the sea at 1.00. The aim is +2 and +3, so it misses in both
     places. The new look's own parts are small (flecks 0.1 ms, the net's extra reads 0.12, with the sea held); drawing 0.7 and one step of the movement 0.4 with the sea held, so most of the price shows up only with the sea running. Merging the movement's passes or leaving out their clearing brings
     nothing (0.0 to 0.4 ms).
   - **The film of tall and sunk shows an older foam (03:00 UTC, 24 December):** its upper half was made with the pile counted full at 0.6 of its loose foam. The joined build counts it full at its own volume (the density law, accepted earlier), so there the top stands 56 cm (after the landing) and
     62 cm (full front) over the crest, not 69 and 78; sunk 37 and 40. The film is made again on the joined build, in the owner's light and waves, before they choose. The movement of the pieces has nothing left to save (about 1 ms of the 3.1 is real, the timer counts the sea's time); the savings
     switches `once`, `together`, `clears` come out. Two open faults of the shape: the front runs out over about 1 m (15 to 2 cm) where the clip ends within 0.2 to 0.3 m (asked of the water adviser), and a third of what stands high is on its way up (being traced).
   - **The front's edge, the water adviser's law (03:18 UTC, 24 December; [the consult](../../research/water-physics/notes/foam-front-edge-2026-12-24.md)):** our foam runs out too thin at its toe, and the law is at fault, not the engine. New: the depth goes with `(√u − 0.4 u) / 0.6` from the toe (u
     = 0) to the crest (u = 1) in place of `u^0.75`, same foam, same length; `LENS` 0.87 in place of 0.66 (its sums checked by the coordinator). First the test that can refute it, on today's engine; then the law; then the toe's wandering in metres (0.14 times the depth ahead); then the question why
     the pile is a quarter taller than deep. **The film for the choice between tall and sunk foam waits for this and for the look builder's light,** because it has to show the foam that would go into the game.
   - **The water adviser's law for the foam's front passed the test that could have ended it (motion builder, 04:05 UTC, 24 December):** reef sea, seed 4, 540 places of 0.25 m over 14 pictures, each from its own toe, 1 s and more after the landing. Water and foam together at 0.1, 0.2, 0.3 and 0.5 of
     the length: ours 0.17, 0.24, 0.31, 0.51 of the front's height; the laser 0.33, 0.47, 0.59, 0.73. The ruler reads a made-up front of known shape to 0.03. So the law and `LENS` 0.87 go in. The adviser's second number (foam at 25 cm at least 0.45 of that at 1 m) can't decide here: an apron about 1
     m wide and 7 to 12 cm deep lies ahead of the pile and gives 0.56 to 0.63 already. Judged by the four shares and the depths at 10, 25, 50 and 100 cm instead. Three commits (the savings switches out, the film tool, the worker's cut) are pushed: the water, the surfer's ride and the worker's cut
     are the same to the bit, the drawn pieces the same to the rounding of the last digit.
   - **The pieces' new light, nearly done (04:20 UTC, 24 December; look at the 5th, the middle and the 95th of a hundred, of 255):** 8 m in front of an ordinary wall 214/231/237 before, 170/203/231 now, edges 229; 30 m 179/210/235; on a ride 144/189/230. Accepted by the coordinator from the
     pictures: lobes with a sunny and a shady side, holes that read as depth, one piece with the flat foam. Left: right in front of a big landing the lowest scraps are darker and bluer than the flat foam they lie on (156 to 161 against 190); one try by height over the water, then the commit.
   - **The pieces' light is accepted: 10af4b307 on `claude/foam-look-live`, one commit on 044ccd7ef (04:33 UTC, 24 December);** three pairs in the page as the owner sees it looked at in full size; sent to the owner as a picture, not as a question. Known fault, named in the README: the lowest scraps
     in front of a big landing, from 2 to 4 m; a rule by height over the water moved the accepted pictures and stayed out. **A trial build with everything (local, 3ec915e6d):** the four savings, both small repairs, the cheaper sea, the motion's commits up to ee0cc9442 and this light; types and 147
     tests pass, Medium and Big open without errors. Its price with and without the foam comes from the quiet window.
   - **The new front is in: the adviser's law and a toe that strays in metres (`claude/foam-ride` d59eacd99, 04:55 UTC, 24 December).** Measured before and after on two reef seas, 15 m of crest, 13 pictures each. Share of water and foam at 0.1, 0.2, 0.3 and 0.5 of the length: sea 4
     0.18/0.23/0.31/0.49, now 0.21/0.28/0.38/0.57; sea 7 0.23/0.29/0.38/0.54, now 0.27/0.35/0.44/0.59; the laser's real fronts 0.33/0.47/0.59/0.73. Foam 10, 25, 50 and 100 cm from the toe: sea 4 9/12/13/20 cm, now 11/15/20/27. The toe strays 0.35 and 0.28 m (0.63 and 0.42 before; the laser 0.35 to
     0.37). No more pieces. What is still missing to the laser lies in the water under the foam: our face has no step of its own at the toe. **Correction:** the top's height over the crest given earlier (56 and 62 cm) came from the older sea; on the owner's reef waves it is 61 after the landing and
     82 on the full front, now 51 and 73. **Open: the heads.** About 3 % of the crest stands 25 cm or more over its surroundings, and 95 % of that foam climbed there after its birth. Next, two tries at most: the eddies turn the foam but don't push it out through its top (what leaves the top rises
     only v²/2g, 5 to 11 cm at 1 to 1.5 m/s). Then the film of the choice, tall above and sunk below, on the owner's own waves, with the light 10af4b307.
   - **The fade at the foot of the pieces is in (`claude/foam-ride` f82b49658, 05:31 UTC, 24 December):** over the last 6 cm above the water a piece's thin rim goes first and its middle last, so no piece ends along a line. The light holds with the new front: no value moves by more than 5 of 255 (8
     m, 30 m, the ride, a big landing). `full` stays 1: at 0.6 the pile is rougher, but it stands 72 cm over the crest in the middle in place of 53 (the clip: 10 to 25). Named as the worst thing left in the drawing: in a big landing from 2 to 4 m away single pieces read as flat, torn paper. That is
     the next piece of the drawing, after the film of the choice.
   - **The tall lumps are gone (`claude/foam-ride` fc2263757, 05:34 UTC, 24 December; accepted by eye and numbers).** Heads of 25 cm and more over the crest beside them: 21 of 624 and 23 of 780 places before, none now, on two seas. The cause: the eddies and the foam below went on pushing pieces that
     were already above the pile's top. A free surface blocks both, so the eddies' speed up and down fades to nothing at the pile's mean top, and above it nothing pushes a piece up. Shares, depths and the number of pieces stay; the top at the full front stands 56 and 51 cm over the crest in place of
     73 and 63. The price: the pile turns over a quarter to a third slower (0.43 to 0.49 m/s at the top). **Still open, close by in a big landing:** pieces read as torn paper, because the tone steps hard at each piece's rim (steps over 25 of 255 between neighbours: 6.8 % at 8 m, 1.5 % before the new
     light, 0.0 % in clip 53). One short try after the quiet hour, then the film of the choice.
   - **The torn-paper look close by (07:00 UTC, 24 December, look builder):** not first the glow of the thin edges, as thought, but the shade in the hollows with a glowing piece right in front of it, and mostly in pieces that lie in the top 20 cm of the pile. A softer change-over in both, with the
     depth won back by the shade by depth ("G4"), brings hard steps between neighbouring points at the big landing at 8 m from 14.7 to 9.7 % (over 12 of 255) and from 4.7 to 2.6 % (over 25), the pile's depth within 8. Accepted by eye if the ordinary picture at 8 m, 30 m and the ride stay within 5.
     What is left belongs to the cut edges of single pieces.
   - **The softer look is in (07:12 UTC, 24 December; `claude/foam-ride` e4712897a, diff read).** It moves the pictures already accepted by more than the limit of 5 somewhere: 8 m ordinary 172/205/233 to 181/201/228, 30 m 182/207/232 to 179/200/223, the ride 140/185/220 to 150/182/216 (5th, middle,
     95th of 255). The coordinator looked at the three pairs in full size and passed the limit knowingly: the ride is clearly better, 30 m a little greyer but not flat, at 8 m the lobes run together a little. Weak points to mend when the foam is made cheaper: the front at 30 m 7 to 9 darker, the
     hollows at 8 m 9 lighter. The film of the choice is made from this commit.
   - **The film the owner chooses the foam from (07:21 UTC, 24 December):** the ride is Big, seed 2, wave 4, start 0, `along`: up for more than 19 s on the new straight waves, the wave breaking beside the surfer 6 to 10 s after the stand; the side view is another sea (seed 4) with a big landing. Its
     first sheet was drawn in the old light, because a fresh browser on a full machine picks a lower graphics level: every film and page test sets `&graphics=high`. The price table of `COST.md` at 01:53 UTC was measured on the older line and light; the table of 05:50 to 06:43 (item 45) used the
     owner's present address.
   - **Weak points seen from the side at 8 m (07:21 UTC, 24 December, first pictures of the film of the choice), given to the look's builder for the cheaper round:** the pile is pale (171/194/215 where the sky above it is 208/220/228), there is little shade between its heaps, its top runs into the
     sky, and about 2 s after the lip lands a hole stays open at the left. The idea to test, only if it costs nothing: less light from the sky for a piece that has much pile above it on the sun's side. A rule by height over the water stays closed.
   - **The film of the choice is with the owner (08:02 UTC, 24 December, `foam-choice-tall-and-sunk-2026-12-24.mp4`, 23 s, 30 pictures a second; no question yet):** "Tall" above, "Sunk" (`sinks`) below, on the owner's straight waves and in the bold light, High, foam of `claude/foam-ride` 356a30d49.
     0 to 11.5 s the side view at 8 m (Big, seed 4), then the ride in the game's own camera (Big, seed 2, wave 4, start 0, along; 6 to 17.5 s after the stand). Sea time, water checksum and camera are the same in all 345 pairs of pictures. Height over the crest from the earlier count: tall 58 to 64
     cm, sunk 35 to 37, clip 53 10 to 25.
   - **Seen in it, the same in both halves, being traced:** a pale green strip with a straight left side where the smooth face meets the foam (14.3 to 14.8 s of the film); grey see-through smears on the water in front of the foam (16 to 17 s); the hole in the pile after the lip lands (2.5 to 2.9 s;
     Big, seed 4, x 97 to 98, 1.3 m up at the crest, solver time 35.2 to 35.6 s); little shade in the pile from the side. Only in the sunk half a small dark gap for a tenth of a second at 17.5 s.
   - **Where the pale strip and the grey smears in the foam's film come from (08:35 UTC, 24 December; found by leaving one thing out at a time, read by the coordinator in the code and on both sheets; `claude/foam-ride` 0486991fa, nothing cured yet):** from the engine, not from the owner's game.
     Under its pieces the engine writes how fresh the foam is, up to 1, into the number that holds the sea's air (a share of the volume, 0.2 at most): `src/scene/foamLive/foamUnder.ts:109-110`. The lace reads it as meant, but the water's plume of bubbles reads it as volume (`richWaterGlsl.ts`,
     `waterPlume`), so the water turns white between two grid points a metre apart (the strip, with the grid's own straight side), and grey, dark, grey where the air goes up and down from metre to metre (the smears). With the engine's air left out both are gone. The new edge from
     `claude/shallow-foam` cures neither. The cure is being built there: air up, the plume's depth beside it down by the same factor; it passes when both are gone, the young foam stays as white, and no line shows on the grid. The soft mint glow at the foam's edge is in the owner's game too and
     stays. The film of the choice (tall or sunk) shows both faults alike on both sides, so the choice does not hang on them.
   - **What the thick foam costs at a crest, counted (08:33 UTC, 24 December, 2646 x 1718, both crests; no milliseconds yet):** where there is foam 94 to 102 squares lie over each other in a pixel and only 17 to 20 are foam there, the rest is the empty rim of each piece. A box round each piece
     instead of its full square leaves 55 of 94; a cut-out with 8 corners is being counted. Leaving out hidden pieces is closed: under 20 cm of foam it still changes 63 to 82 % of the foam's pixels.
   - **The foam beside a crest, how much a tighter cut saves (08:51 UTC, 24 December, counts at one crest, no times yet):** today 100 squares lie over each other in a pixel of foam; a box round each piece leaves 59 and changes 4 to 5 % of the foam's pixels by more than 5 %; with the light read at
     the old corners only 0.35 %. A cut-out with six corners leaves 47 (2 % with the light at the old corners): an outline that bends only outwards has to keep about 46 % of a clump's square, so 35 can't be reached that way. The quiet window tells what each costs in time.
   - **What the foam costs at a breaking crest, in the page's own pictures (09:13 to 09:19 UTC, 24 December, 2646 x 1718, the sea held, two crests; `claude/foam-ride` 0486991fa, look builder).** Drawing the pieces 1.0 and 1.2 ms, moving them 1.7 ms more. Cutting the empty rim off each piece (a box
     in place of a square) **saves nothing there, it costs 0.16 ms**: the 1.0 to 1.1 ms of the quiet window an hour earlier existed only with the scene drawn alone. The sky's light worked out once instead of for each piece: 0.04 ms, within the scatter. Both are closed, with the cut-out and the later
     read of the second sheet. The movement's own savings were tried before and are closed. So the foam's 2.7 to 2.9 ms are about its floor, and the room has to come from the queue on the graphics card (item 45). Rule: only the page's own pictures count for a price.
   - **The white wall beside clips 51 and 53 (look builder's measurement, sheet read by the coordinator, 09:57 UTC, 24 December; one held pile on Big, its light once as in the game and once with the sun turned behind the camera as in clip 53).** Our wall reads as torn paper: contrast at 10 to 30 cm
     is 2.0 to 2.2 % with the sun behind and 3.2 to 3.8 % in the game's light, in the clips 0.6 to 1.0 %; patches at least 8 % darker than their surroundings cover 3 to 12 % of it, in the clips 0 to 0.3 %. The size of the pieces is not the cause (smaller ones make it worse). Most of it is the light
     a piece loses to the foam round it (`holds` with `least` in `fpLight`, `src/scene/foamLive/foamShade.ts`): without it 1.0 and 2.5 %. In clip 53 the wall is brighter than the flat foam in front of it (228 against 193), ours is darker (190 against 200). Specks above the edge fill 17 to 21 % of
     the first 40 cm, in the clips 0.2 to 8 %.
   - **Ordered from it:** raise `least` (three or four values on one held sea in both lights, aim 1.0 % or less with the sun behind, then at 8 m, 30 m and from the surfer's place), take apart the 1.9 % that stay in the game's light, then fewer and finer specks. The heaps' height waits for the
     owner's word on tall or sunk.
   - **The owner chose the TALL foam, 10:27 UTC, 24 December** ("Tall", to "Which foam do you want on the Canyon?", with the film of both and a picture of two moments side by side; the recommendation had been sunk). `sinks` 0 stays the default for good, the white standing 58 to 64 cm over the crest
     is settled and is not to be lowered towards the clip's 10 to 25 cm. `sinks` 0.45 stays as an off option without further work.
   - **The pale green strip and the grey smears are cured, 10:29 UTC** (220f3482c on `claude/foam-ride`, `foamUnder.ts`: where the live foam raises the water's air, the plume's depth comes down); accepted by eye at four times the size on four places, engine off the same to the byte at two steps. It
     costs 0.4 to 0.5 ms a step of the sea (measured in Node only), which is too much; at most 0.1 is asked for.
   - **The wall's own light, 24 December, 11:00 UTC (`claude/foam-look-live`, not committed yet):** beside clips 51 and 53 our pile read as torn paper, contrast at 10 to 30 cm 2.0 % with the sun behind and 3.4 % in the game's light, against 0.6 to 1.0 % in the clips. With `least` at 0.5 / 0.6 and
     the glow at the thin edge at 2.5 it is 0.7 and 1.8 %. From far away the pile then gets too flat (top to foot 202 to 189, clip 51 225 to 177), and no longer way for the light cures that.
   - **Allowed by the coordinator, 11:00 UTC: the wave's own shade on its foam** (how far the wave's water stands above a place toward the sun; it reads the water only). Limits: top to foot within 10 of clip 51 beside the surfer, the close-up contrast kept, under 0.1 ms in the page's own pictures,
     no edge or swimming, off the same to the byte. If one round misses it, `least` with today's slow run stays.
   - **The violet in the hollows is a rule for all of the live foam, not only the steep wall:** `moodFoam` is plain white while `FOAM_LACE.shade` makes hollows bluer. The cure tints both alike, only in the live foam's own program.
   - **The cheaper cure of the pale green strip and the grey smears (seen 17:13 UTC, 24 December):** the same pictures as the first cure at steps 2986 and 3100; price in Node 0.04 ms a step instead of 0.4 to 0.5, in the running game 0.1 in the middle on a clock of tenths.
   - **The cheaper cure's price in the running game (24 December):** 0.07 ms a step (2,008 steps, standard error 0.002); accepted as 49b24da4d on `claude/foam-ride`. Not looked at with it: the shallows and the view from the side. **The hole behind a landing (17:33 UTC, measured, nothing changed
     yet):** the pieces are there, but one small patch of the game's thrown lip is drawn in front of them; the metre of crest has as much foam as its neighbours of the same age. Beside it: in the first 1.2 s after landing a metre holds only 55 to 70 % of the foam it is asked for.
   - **The foam and the big-wave light in one build (24 December, 17:53 UTC):** with both on, the water's program was not made at all, because the foam's lace and the light rewrote the same line, the sky's mirror. A dry run of the next timing found it. Repaired in the local join (0a95523b2,
     `refs/keep/foam-on-next`): with the light on the lace leaves that line to it; both formulas say the same. The light only got that line with the repair in b6561fc2b, so neither branch met it alone.
   - **The torn paper look (17:51 UTC):** the wave's own shade is out (its strong sets drop from top to foot like clip 51 but stand at 2.9 and 3.4 % contrast close up; how much of that is the shade itself is not separated). A softer smallest light (0.5 and 0.6, glow 2.5) brings the contrast at 10 to
     30 cm from 2.9 to 1.5 %, but from the surfer's place the wall falls only 28 from top to foot, 36 today and 48 in the clip: an even grey blanket. So it is not committed for every distance. One round tries it close to the eye only, today's shade from about 20 m on; if that fails, today's shade
     stays.
   - **The engine landed the lip about a second too early (found 24 December, about 17:55 UTC; the cure is being ridden).** A metre that begins to break takes `height = power.rise`, which is below zero in its first step, so `impactTime(height)` is 0 and the metre lands in the step it forms: 47 of 52
     metres on a Big wave (`src/wave/foamEngine/foamSections.ts`, about lines 454 and 462). Metre 97.5: the game's own lip lands in 0.17 s, the engine says 0.85 s ago. That breaks the owner's rule of 11 October (white only once the lip has come down), and it made the hole behind a foaming part. The
     cure takes the crest's real height. It passes when landing minus the game's own lip is within 0.05 s in the middle and 0.15 s at worst on two Big seas and one Medium, and no metre lands in the step it forms; pictures come to the coordinator before the commit. The very steep strip keeps its own
     rule; there the same fault only moves the moment of the throw where only the foot breaks first (passed on to its builder).
   - **The shade close to the eye.** `least` 0.5 and 0.6 cures a torn landing (a flat blue 110/139/161 becomes 149/166/177; clip 53's old foam is 179/190/205) and flattens an ordinary crest at 8 m (large light and dark 10.5 to 5.4 %). Decided 24 December, 18:14 UTC: near values halfway, full up to 4
     m from the eye, today's from 14 m on, one last page with three limits; if it misses one, today's shading stays. The wave's own shade (strong sets) is out: 2.9 to 3.4 % contrast close up, not told apart from a rougher moment.
   - The new foam with the big-wave light on the owner's build (0a95523b2) runs through its whole order file without a page error, 1,141 to 83,714 pieces. It is ready for the next quiet window.
   - **The shade close up and the flying drops (24 December, 18:57 UTC, `claude/foam-ride` e1a588ad7):** drops above the live foam are single and 1 to 2 cm now, no confetti (share of the area at 8 m before the sea 15.1 to 5.1 percent). The halfway shade (least light 0.28 and 0.36, glow 3.5, full up
     to 4 m, today's from 14 m) goes in although the crest at 8 m keeps 7.4 percent of light and dark against a limit of 7.5: the limit was a round number of the coordinator's, today's own value moves between 9.3 and 10.5, and the landing at 6 m loses the flat blue sheets. A miss taken on purpose,
     not a pass.
   - **The foam's early start on ordinary waves, cured in the trial (24 December, 19:10 UTC, not committed yet):** Big, sea 4, 24 s, outer waves: 31 of 441 lips landed within 0.15 s of the foam, now 377. Of the other 64, 24 run into older white water, 18 are a second lip drawn by the next wave, 4
     were replaced in the air, 12 are metres 61 to 67 (a very low wave where the pictures show no lip and waiting would leave a hole; they stay), 4 come 0.75 s early, 2 stayed bare. The cause of the second group: a metre that broke feebly and stopped was never cleared (its test asks for 0 < 0), so
     the next wave took it over and rolled at once. Decided: the cure holds on the very steep strip too, after one check of a steep wave before and after.
   - **Look, 24 December, 19:27 UTC:** the halfway shade is in (`claude/foam-ride` d1bfe25f4). The violet tint in the hollows of the foam is cured (`claude/foam-violet` 3f5b3201a, one commit, joins without a conflict): the light took the sun out colour by colour and the lace tinted its hollows
     afterwards; pixels past the hue of 210 degrees 0.11, 0.32 and 0.05 percent, now none. The worst that is left are hollows in a dark even slate grey. Now in work: the old flat foam near the eye.
   - **The old flat foam near the eye (24 December, 19:49 UTC, `claude/foam-near` dc987b603 on top of the violet cure, accepted):** it was the engine's lace, not the sea. Up to 13 m from the eye, fading out by 24 m, it is a broken grey veil with threads and crumbs of bubbles in place of a filled
     shape in one tone (grey at 5 m 112 to 189, before 115 to 153; the brightest quarter 184/189/186). The rim's width is a named miss (0.9 cm in place of a few centimetres): a softer rim looked like smoke, and the paper look is gone without it. 478 of 478 tests of the foam, water and texture
     folders. Not measured: the price and the look in motion (specks twinkling, threads swimming, the change between 13 and 24 m); both come with the next join and quiet window. The next join: 8905aab8b, 0a95523b2, dc987b603 and d1bfe25f4; the early start of the motion follows when Big's second sea
     keeps the owner's rule.
   - **The live foam and "no white before the lip has landed" (24 December, 19:41 UTC):** outer waves, lips over clean water that land with their own wave, within 0.15 s: Big sea 4 379 of 395, Medium sea 1 252 of 263, Big sea 2 171 of 198: on 23 neighbouring metres the wave breaks weakly far out and
     the lip comes 1.4 to 3.5 s later. The game's own white is already held back there (`SpillingFront.ts`); the engine is being made to read the same hold.
   - 2026-12-24, 20:19 UTC: why the white still comes early along 23 metres of the second big sea (1.2 to 2.6 s before the lip). `SpillingFront.ts` remembers one crest for each wave; at 37.45 s that crest jumps 12 m back out to sea, onto the next wave's crest, which no crest can do. From then on the
     new crest counts as the old wave's own and gets the old wave's white. The game does this with the foam engine off too: a pale greenish patch 1.1 s before the lip. The coordinator's decision: first a cure at that place (a remembered crest never goes back out further than a real one does), active
     only with the engine on; the builder's own rule from the wave books only if the cure does worse or the ride's forces read that crest; never both. The same patch with the engine off is a fault of the game of today and waits for the wave's builder.
   - **23:15 UTC, 24 December: the white waits for the lip in 839 of 856 places** (Big 2 197 of 198, Big 4 389 of 395, Medium 253 of 263; before this rule 802). Cause of the early white: the front remembers one crest a wave and took a weakly breaking new crest for the wave that broke at the same
     place about 17 s before. The rule that won asks the wave books: a crest's own wave is the latest one broken in that column whose crest can have come so far by now (0.5 to 1.5 of the breaker's way); while there is none, the white waits. One question (`SpillingFront.lipFrom`), asked by the engine
     and, with the engine on, by the game's drawn white too, because today's game shows a pale patch there up to 3 s before the lip, also without the engine. Off nothing changes. Not committed yet; open: a few bare metres behind landed lips on the two big seas, ten early metres on Medium, one
     assertion.
   - **25 December, 01:15 UTC: the foam starts with its lip in 839 of 856 places** (`claude/foam-ride` 71ca9aeb4, rule B; 266 with the first form, 802 with the last one before). Worst that is left: 17 early lips on Big 4 (x 64.5 to 67.5, 33.9 s), up to 2.4 s early. Metres held bare too long: 116 /
     259 / 211 looks on Big 2, Big 4 and Medium, 76 / 235 / 270 before; my line (nine of ten of the new ones had nearly stopped breaking) was passed on Big 4: 17 had just landed, which is the owner's own rule at work, so it is accepted with that reason. All seven approved moments of the steep wall
     look as before (seen at full size). The motion's builder has finished. The join with the build in the game is 5e1f486b2 (local), its tests and the dry run for the quiet timing are running.
   - **The groove's white line in the new foam** goes through the foam's lace: greyish white in place of pale green, starts at the same place, tears into crumbs and ends sooner. Seen at full size; it fits better and stays. To be shown and named in the film of the new foam.
   - **25 December, 02:51 UTC, the price of the new foam ON THE RIDE is higher than told until now.** Quiet computer, High, Big, 2646 x 1718: 18.07 and 18.15 ms a held picture with the foam (join 5e1f486b2, 87,300 pieces, second 300 of the sea) against 12.90 and 12.89 without it (the owner's build
     e1f6fa2df): about 5.2 ms. The 2.7 to 2.9 ms above were read at a breaking crest and hold only there. The guard's picture beside a breaking wave is mostly 1911 wide with the foam on (72 % of the side), 2249 without. The look builder's last changes cost nothing. The owner was told at once. Next:
     the 5.2 ms are split into their parts before any saving is built; a price is always told with the place it was read at.
   - **A use for `?pictureHold=step` beside the foam:** at the crest it keeps the sea's own time at the same size of the picture (0.60 and 0.03 s of sea lost in 34 s, 2.75 and 3.03 without it). It stays off in the owner's build, where it gains nothing.
   - **03:50 UTC, 25 December, a correction: the place of the "5.2 ms on the ride" is no usual ride.** The scripted place is older than the straight waves: the picture shows the wall of a broken wave a few metres off, no surfer, and pieces over 28 % of it. The sea builder found it by looking at the
     picture the price had been read on. The number holds for that place and is told with it from now on.
   - **What the new foam costs, split into its parts** (quiet computer, High, Big, 2646 x 1718, a held picture waited for to the end on the card, the same build 5e1f486b2 with the foam on and off, two pages each, in turn; `split-read.py`, README section 8 on `claude/sea-step`), ms: beside a broken
     wave close by 18.25 with the foam and 12.80 without; at a breaking crest 13.61 and 11.59; on a real ride, 1.5 s after the surfer is set on the wave beside the break, 14.70 and 11.83. One step of the movement comes on top in a running picture: 1.14, 1.55 and 1.50. So on a real ride a picture
     takes about 16.2 ms at full size, and 16.7 is the most for 60 a second.
   - **Where it goes:** nearly all of it is the pieces (left out they save 5.28, 2.45 and 3.53 ms). Their corners alone take 1.5 to 1.6 ms at every place, what they paint 3.71, 0.89 and 1.99, of that the light on them 1.42, 0.52 and 0.90. The lace costs nothing that can be read (0.10 at most), the
     look's last changes neither.
   - **The shade of the pile looks like waiting, not like work** (a reading of the table, being tested). Left out it saves 1.40, 1.28 and 1.21 ms while the pieces are drawn, but at most 0.17 more when they are not. The pieces' corners read a texture that the pass right before them has just painted,
     so the card can't work on both at once; the step of the movement writes such textures too. Ordered at 03:52 UTC: step and shade at the start of the picture, or read one picture later. The goal: with the foam on at most one step less sharp than without it at the same place, and the sea's own
     time no more than 0.02 behind.
   - **From straight above** (six moments of two seas, the engine off and on side by side): the thick white has no gaps a metre wide along the landing lip any more, but behind a wave that has only just broken the new white begins on a straight line across the wave, 8 m long or more, where today's
     foam runs out aslant. Likely cause (read, not tested): `FoamUnder.write` lays the white 2.4 s of travel straight back from every front, also from one that broke a moment ago. The front's row says how long ago it landed, so the strip can end where the wave stood when it broke. It is done before
     the film for the owner.
   - **`?pictureHold=step` beside the foam:** no rule for it had been written before the window of 02:17 UTC, so it can't pass one: it stays off. The rule for a repeat now stands in the README.
   - **25 December, 04:52 UTC: the straight line from above is gone.** With the strip of white under the pieces left out, the edge slants with the peel, so the strip was the cause. It now reaches back only to where the front first carried foam (`FoamBirths.carried`), soft over 0.25 s; counting from
     the break, as first ordered, only shortened the line. Looked at from above at six moments and from the game's own eye at two: no straight edge, no new hard edge. The code is `22b95580b` (read; types clean; the foam's tests pass).
   - **No cheap saving in the corners:** 23 to 33 % of the places in use lie outside the picture or behind the eye; they leave after two reads of a texture, before the pile and the shade are read. Under 4 pixels are 0 to 1,224 of 80,000 to 103,000.
   - **25 December, 05:17 UTC, quiet window: the shade waits only in a held picture.** Not waiting for it saves 0.6 to 1.0 ms a held picture and nothing in the running game (-0.16, +0.04 and +0.01 ms), so `?foamAhead=on` is closed and leaves the source. Running, at full size (High, Big, 2646 x
     1718), with the foam and without it: beside a broken wave 20.9 and 15.0 ms, at a breaking crest 16.7 and 13.5, on a real ride 17.6 and 13.9. The drawing of the pieces is 4.3, 1.8 and 2.5 ms of that.
   - **`?pictureHold=step` goes with the foam.** Four stretches of 28 s each way, in turn: at a breaking crest the sea lost 4.3 s in the mean without it and 0.5 with it, on the ride 0.55 and 0.05; the mean width 2021 and 2072, on the ride 2498 and 2458. The rule written before the run allowed 5 % of
     the pictures to be left out; at the crest it was 5.8 %, nearly all of them in the first 4 to 8 s, while the picture was still too large for the card. Accepted with that reason: without the switch the sea runs at a fifth to two thirds of its pace in the same seconds. **What hurts is the guard's
     slow way down** (4 s at the full size, 3 s at the next): a quicker one is tried on recorded pictures first (`guardDown=quick`). Three stand-ins show what the drawing of the pieces could save at most: the work of a piece done once and not at each corner, the pieces in a smaller layer of their
     own, the movement only for places in use. **The price is met** when, at a crest and on the ride, four stretches each in turn, the mean width with the foam is at least 0.85 of the width without it and the sea at most 0.02 behind. Beside it a join with the owner's build of 03:14 UTC, from which
     the film is made.
   - **25 December, 05:53 UTC: the new foam is joined with the owner's build** (`claude/foam-cheaper` 3aa86f05d, on 9a9f5eccc). With the foam off: types clean, 404 of 404 tests, and both sets of comparison rides the same, 444 of 444 and 1,727 of 1,727 lines. `foamAhead` is out of the source. With
     `foamEngine=on` on the Canyon, `pictureHold=step` is on by itself (`pictureHold=off` to compare).
   - **A quicker way down for the picture's size, `?guardDown=quick`, off by default** (f6a406144, local). It reads the sea's speed over the last second, once half a second of data is there: under 0.75 one size down at once, under 0.6 two. A trial after a step up stays as it is. On 58 recorded
     stretches, 29 to choose the thresholds and 29 for the proof, the seconds with the sea under 0.9 of its speed fall from 134.3 to 36.6 and from 179.2 to 43.5, with no needless step. In 6 stretches of the proof it takes two sizes where one would have done.
   - **The next quiet measurement is ready and has not run yet.** It was called off at 06:12 UTC before it measured, because the owner was back at the computer. It takes about 16 minutes and answers three things: the picture's mean width with the foam against without it (pass: at least 0.85, and the
     sea's pace no more than 0.02 behind, at the crest and on the ride), the most that cheaper pieces could save (each piece worked out once, and the pieces in a layer of their own at 0.7 and 0.5 of the width), and `guardDown=quick` on the page. By the last figures the crest stood at 2,072 against
     2,567 points, 0.81, so it may well fail there without a further saving.
   - **25 December, 07:01 UTC: the new foam's price is decided; at a breaking crest it fails the coordinator's limit** (quiet machine, `claude/foam-cheaper` 3aa86f05d, Big, High, four stretches of 28 s each way). Mean width at the crest 2542 points without the foam, 2022 with it: 0.80, 0.85 was
     wanted. On the ride 2502 and 2394: 0.96, passes. The sea keeps its time better with the foam (and its rule of leaving a picture out) than without: 0.977 against 0.950 at the crest, 0.993 against 0.945 on the ride. The two ways to draw the pieces cheaper don't help and are dropped: a piece's
     work done once saves -0.07 / 0.44 / 0.36 ms (broken wave close by, crest, ride), a layer of their own at 0.7 of the width costs up to 1.4 ms. At the crest the foam costs 3.25 ms: about 1.6 the movement, 0.7 the corners, 0.9 the painting. The limit was the coordinator's, not the owner's: the
     owner gets the film with this price told plainly and decides.
   - **Next on the price:** the guard knows only sizes of 1, 0.85, 0.72, 0.61 and 0.5, and with the foam it sits about two steps down after a crest. Finer steps (0.92) are worked out on recorded stretches first (`?guardStep=fine`, if it holds). `?guardDown=quick` (f6a406144, off) on the page with
     the foam: at the crest 1.4 s of slow sea a stretch in place of 2.9, but 1835 wide in place of 2022; on the ride 0.2 s in place of 0.8 and 2476 in place of 2394. Not clearly better; stays off.
   - **The first film of the new foam** (3aa86f05d on both sides, today's foam above, the new one below; a ride by the game's own pilot on Big, the wave beside the camera, the white running out from behind). Looked at in stills by the coordinator: from the game's camera and from behind the white has
     a torn edge, a standing wall and real holes with water between them, where today is a flat sheet; no foam before the lip has landed. Weak: within two or three metres of the eye the pieces are flat, grey white, with hard edges; the pile looks low far down the line; flat white dashes on the water
     from the older foam. One scene is shot again because the white ran over the camera. The owner gets it together with a picture of what the smaller size looks like.
   - **25 December, 07:13 UTC: how a picture's time goes with its size cannot be read from the files we have** (the guard changes the size only when pictures are late, so size and load move together). A 7-minute order measures it at six fixed sizes in the next quiet window; only then are finer steps
     of the size built or not. **`?foamPile=two` is being built** (off; on `claude/foam-cheaper`): the pieces are counted into the pile in one picture and smoothed and pushed in the next. Lines written before: the front's toe and the pile's top tremble at most a tenth more than now; the first
     picture after a pause works everything out at once; worth keeping from 0.5 ms at a breaking wave. A row "New foam" (on/off, Settings > Graphics) is prepared on `claude/foam-row`; it goes in only at the owner's word.
   - **The film of the new foam is with the owner since 07:33 UTC, 25 December, with the question: shall it go into their game, with a row to switch it off?** (Buttons: "Yes, put it in", "Cheaper first".) 27 s, today above, new below: a ride on Big from the game's camera, the wave breaking beside
     the eye, the white running out seen from behind; build 3aa86f05d, 64 wave parts, High, big-wave light; the ride is the game's own pilot, not the owner's. With it one still that shows the softer picture: the same moment drawn 2,540 wide today and 2,020 wide with the foam, both enlarged as the
     screen does it.
   - **What the film shows, looked at in full size:** the new white stands as a torn pile with a frayed rim and real holes where today lies a flat sheet; at 2,020 wide the loss of sharpness is hard to see. Weaker: the pile is a little greyer than today's white, pieces close to the eye look flat, a
     grey net lies on the flat water near the beach. **No trembling grain:** from one picture to the next the foam changes up to three times as much as today when seen from behind, but with its movement taken out the rest is as today (0.41 against 0.44 of the contrast near the eye, 0.35 against 0.34
     behind the surfer).
   - **Open before it may go in:** the new pile's foot stands higher on the face than today's white. Whether the surfer feels the foam where they see it is being measured (line: the push begins at most 0.5 m ahead of the first white in nine columns of ten).
   - **25 December, 08:44 UTC: the new foam is NOT felt where it is seen.** 30 moments on Big 1, Big 2 and Medium 1, 6,528 columns whose push counts: the board feels a tenth of the push 3.4 m before the pile's foot (middle; 1.0 allowed) and half of it 2.9 m before; more than 0.5 m before the first
     white, lace counted, in 36 % (10 allowed). In today's picture half of the push comes 0.35 m before the white band. The felt lens is 5.8 wave heights long because it takes its toe from the solver's gentle front; the pile is 2.6, and measured rollers are 2.1 to 3.0 (roller-build.md, Martins;
     Haller and Catalán). **So the push is to be shortened, not the picture:** `?rollerToe=stage` (length at most H / tan of the stage's slope) ordered at 08:46 UTC on `claude/foam-felt`, off, with the same count again and a first set of rides; the whole count (nine seas, stability report) before it
     goes anywhere. If it fails, the thin white on the water is drawn up to the felt toe instead.
   - **25 December, 09:54 UTC: a cheaper step for the foam is built, off, and gets one more try** (`?foamPile=two`, local 1cab79464 and 0ec1b1d01, to be pushed as `claude/foam-pile`). The pile is worked out over two steps of the sea instead of one, with its pieces counted ahead by their own movement
     along the water. It saves about 0.9 ms while a wave breaks close by (busy computer, both kinds in turn), the foam's amount stays (207 against 209 m³) and its front edge does not tear, but the pile trembles more than allowed: at the lip 1.11 to 1.16 times today's, its worst tenth at the front
     1.12 to 1.18 (allowed 1.10). The builder's own cause: the pieces' height is not counted ahead, so the up-and-down push comes a step and a half late. One try with the height counted ahead too, judged by the same rule on a second stretch of sea; a miss closes it. If it passes, a quiet window
     measures what it gives the picture's size.
   - **25 December, 10:30 UTC: THE OWNER SAID YES TO THE NEW FOAM.** Their words: "fot the question - Look at the film and the picture in the chat. Shall the new foam go into your game, with a row to switch it off? Answer Yes". They had been told that the foam's push comes about 3 m too early, that
     the push gets shorter and the picture stays, and that a yes takes effect once the test rides are good. **What it waits for:** (1) the shorter push (`?rollerToe=stage`, `claude/foam-felt` bb603abb5, local, read by the coordinator); (2) the row "New foam" (`claude/foam-row`), which switches
     picture and push together, so that "off" is exactly the game of today; (3) the join with a19dee306 and every check, pages at Low and High. The address then ends in `&foamEngine=on&rollerToe=stage`.
   - **The first rides with the shorter push hold all three lines** (Big and Medium sea 2, 715 pairs of one surfer copied at the stand): down by 5 s 481 today, 468 with it; finished turns 457 and 457; speed at 5 s +0.2 %. Told apart: L2 at the stand 138 and 141 of 195. The 585 rides that never meet
     the white are the same. The whole count (seas 1 and 3 to 9 of both sizes, and the stability report) rides on the other computer before everything else; its lines were set before these seas ride: at most 3 in 100 more down over all and 4 on a size, finished turns at most 3 in 100 fewer, speed
     within 3 %, and of the rides that meet the white at most 6 in 100 more down.
   - **25 December, 11:46 UTC: the new foam is decided on six of its sixteen seas.** The owner wrote that the rides back from the other computer may be enough for what is pending. Four seas of `?rollerToe=stage` are counted (Medium 1 and 3, Big 1 and 3; 814 pairs): down by 5 s 544 today, 532 with
     the shorter push; finished turns 618 and 619; speed at 5 s +0.5 %; of the 248 pairs that meet the layer 148 and 136 down. All five lines hold. For the first line to break, each of the other seas would have to lose about 4.5 in 100, and the six known ones lie between 4.9 fewer and 2.6 more. So
     the decision falls with Medium 4, Big 4 and the twelve sea runs of the stability report; seas 5 to 9 and the test wave's rides follow as a check. The joined version (`claude/foam-row` 41ffcdfc1) has passed: 373 test files (4,264 tests), the long sea test 88 of 88, the comparison rides line for
     line, pages at High and Low, 78 changes of the settings, two falls, and the foam in motion beside the film.
   - **25 December, 12:50 UTC: THE NEW FOAM IS IN THE OWNER'S GAME**, at their yes of 10:30 UTC ("Shall the new foam go into your game, with a row to switch it off?"). The build is `claude/ride-look-legs` 0e655c22f (a19dee306 + the engine, its row and the shorter push); the address ends in
     `&fallView=steady&foamEngine=on&rollerToe=stage`, 54 switches. The row is "New foam" in Settings > Graphics, on by default, Medium graphics and up; off gives exactly the picture and the push of before from the next sea on, and Low keeps the older foam.
   - **What it passed.** The shorter push (`?rollerToe=stage`, `claude/foam-felt`): six of its sixteen seas decided, after the owner's word of 11:41 UTC that the rides that are back may be enough: 1,342 pairs, 122 surfers, 30 waves; down by 5 s 892 and 875 (Medium 624 and 609 of 726, Big 268 and 266
     of 616), finished turns 979 and 980, speed at 5 s +0.3 %, of the 419 pairs that meet the white 283 and 266 down. The stability report's six sea runs on both sides: Medium 25 and 24 of 48 down, the three Big seas together 56 and 56 of 117. Three regressions by the rule, all on rides that fall on
     both sides: Big 3 wave 3 in Compress falls at 3.68 s in place of 3.97 (the same ride until the white at 2.97 s, both with a reserve of 0.1 left at 3.63 s), and two on Medium end with a lower reserve because the fall comes 0.02 and 0.1 s later. The other ten seas ride as a check. The join: 4,264
     tests, 88 long sea tests, 2,171 lines of comparison rides without the switches the same, five sizes at full speed at High and Low, 78 changes in the settings without a fault, two falls, the row clicked at all four graphics levels and after a reload.
   - **Known and told:** the pile is a little greyer than the older white, pieces within 2 to 3 m of the eye look flat, a grey net lies on the calm water near the beach; at a crest close by the picture is 2,022 points wide instead of 2,542, on the ride 2,394 instead of 2,502. Two behaviours, not
     faults: from High to Low in the middle of a sea the pieces go at once and the shorter push stays until the next sea; if the pictures of the pieces fail to load, the push comes without its foam. Still open: the splash, the Wave Pool's tube.
   - **25 December, 12:49 UTC: the cheaper pile passes its look test** (`?foamPile=two`, off, `claude/foam-pile` ee49f272d: the pile is counted in one step and pushes in the next, and each piece leaves its height for the moment that count is for). Every line of the rule is met on the second stretch,
     but that stretch can't show the fault: the switch without the cure passes there too. So the coordinator counted the first stretch again with a program of its own, where the fault does show: at the lip the pile stirs 1.11 to 1.20 times as much as today's without the cure and 0.98 to 1.03 with
     it; from the front, in the worst tenth, 1.05 to 1.20 and 1.05 to 1.14, where two runs of today's foam differ by 1.08 themselves. Accepted; no third stretch. It saves 0.92 and 0.98 ms at white water of the 3.25 the foam costs at a crest, on a busy computer. The next quiet window measures that
     again with the picture's size beside it; if it holds, it comes with a later version. The owner asked at 12:43 UTC whether the new foam is too expensive. Answer: not on the ride (0.96 of the picture's width); at a wave that breaks close by it is dearer than the coordinator's own limit (0.80,
     0.85 wanted) and the picture gets softer there; the game keeps its pace in both; the row switches it off.
   - **The cheaper pile (`foamPile=two`), the quiet reading of 25 December, 14:32 to 14:40 UTC: the line is missed, it does not come with the next version.** Line, fixed beforehand: 0.5 ms saved at white on both pages. Read: 0.93 and 0.03. Over all 29 rounds, held sea, running picture: 0.66 ms at
     white (standard error 0.09), 0.72 at the surfer (0.07), 0.61 on the ride (0.08); but in 2 of 24 rounds on the first page and 2 of 5 on the second it saves nothing at white: its picture goes between two levels, about 14.0 and 14.9 ms, today's stays at 14.7 to 14.95. So something real is there
     and switches off now and then. Its builder counts how often the pile falls back to one whole step, in the tool and in the game; if the cause is found and small, one last reading decides, with its line written down first. The full saving would lift the size that holds at a breaking crest from
     0.80 to about 0.85 of the owner's width (worked out, not measured).
   - **The present foam while the game runs, same window** (blocks of one size, the guard's own count, 0e655c22f's address): at a breaking crest 1743 px holds in 4 of 4 blocks, 1895 in 3 of 4, 2060 and larger in none; without the foam 2434 holds in 2 of 2. On the ride every size up to 2646 holds in
     at least half of its blocks, nearly all in full. The answer the owner got (0.80 at a breaking wave, 0.96 on the ride) stands.
   - **The Wave Pool's Peeling tube has begun (25 December, 18:21 UTC; claude/pool-tube-look from e150d832e).** The owner's order of 23 December (new water, new foam, then surf it) was to follow the Canyon, whose light and foam are in the game. One switch `?poolSea=light|foam|new`, off by default,
     only for the Peeling tube. Steps: today's picture and the Canyon's light on it; the live single pieces fed by the tube's own rows (`foamColumns.ts`, `tubePower.ts`, `columnSections.ts` of claude/foam-tube c9e15b23b, taken by hand, without that branch's heads); our surfer in it with a player's
     hands, at least 12 rides on each wave; a film. The wave's shape, pace and contact stay as they are.
   - **25 December, 20:26 UTC, the Wave Pool's Peeling tube: the new light is accepted** (`?poolSea=light`, off; `claude/pool-tube-look` d65a0249b, pushed; code read: the water is the same to the bit, off all nine programs match e150d832e). The dark green wall with a lit lip stays, no clearer back.
     Now the foam from single live pieces out of the tube's own rows (`?poolSea=foam`); then our surfer rides it (L2 held at the stand, L2 with R2 pulsed, R2 only once covered); the film is taken from the view the game starts with. The big-wave light adds the ripple as a slope, which on a very steep
     wall can mirror the high sky; the pool's cure (`TURNED_RIPPLE`) is looked at on the Canyon's steep wall too.
   - **25 December, 23:37 UTC: the foam of the Wave Pool's tube is accepted by the orchestration** (`claude/pool-tube-look` 61cdaf97b, `?poolSea=new`, off; `light` and `foam` alone). Round puffs, the grey smear, the white blob and the jade sheet are gone; no pieces inside the open tube. The white
     stands 1.06 to 1.14 m over the trough 0.3 s after the lip lands on Big, 2.08 to 2.12 m after 0.8 s. Our surfer is covered for 1.63 s at most; on Small nobody. Next: a film of whole rides on Big, then the owner's word.
   - **26 December, 00:57 UTC: the shorter push of the foam (`rollerToe=stage`, in the owner’s game) holds on 13 of its 16 check seas** (`claude/foam-felt` 50839c734). Down after five seconds 2,661 → 2,581 of 3,619 pairs; Medium 2,144 → 2,071 of 2,552 (fewer on 23 waves, more on 2: shown), Big 517 →
     510 of 1,067 (not shown); finished turns 2,796 → 2,819. By eight seconds 3,391 → 3,369: the gain is short. Told the owner. Left: three Big seas and the test-wave runs.
   - **26 December, 03:05 UTC: the Wave Pool’s tube in its new light and foam is ACCEPTED by the coordinator, not yet shown to the owner** (`?poolSea=new`, off; `claude/pool-tube-look` b1a5ce34f). The light of the big waves, single pieces born where the lip lands, a white that comes in over a
     seventh of a second under the closing lip (2bd0e1162), and the steady camera at a fall in the pool too (b1a5ce34f: the followed point’s jump 0.49 → 0.002 m). Whole suite on 2bd0e1162: 564 files, 5,679 passed, none failed; after the camera 75 files, 1,034 passed. A film of three whole rides, 22
     s, all on the big wave with L2. What the owner must hear with it: 5 of 24 regular and 6 of 24 goofy starts are covered at all, 1.6 s at most; every ride ends in a fall; nobody on the small wave. Known faults, left open: the lip doesn’t push the surfer and passes through them for about a quarter
     of a second; from a view swung 45 degrees the lip’s front edge is a straight cut a second after a fall. Owed: its price in the quiet window, then the film with a still of today beside new and one question. `docs/research/wipeout-2026-12-24/VIEW.md` (lines 25 and 61) still says that the pool
     keeps its own guard: correct it when this goes in.
   - **04:17 UTC, 26 December.** The Wave Pool tube’s new look (`?poolSea=new`, `claude/pool-tube-look` 529a7bfbd) was shown to the owner in a film. As played it holds 60 pictures a second at full width on a quiet machine, but the card needs 18.5 ms in the tube (8.7 today). Savings are being built
     on `claude/pool-tube-cheap`; after them one question to the owner.
   - **05:55 UTC, 26 December: the cheaper pile (`?foamPile=two`) holds its last line** (0.62 to 0.78 ms saved in all four places, line 0.50) and is joined to the owner’s build: `claude/foam-pile` 78ac7696d, off. With the switch off all programs are the same to the byte. In the look its top stirs 3
     to 8 % more from picture to picture, seen from 8 to 9 m. With a moving camera it may save less (not measured). Next: a film today beside cheaper, then the owner’s word.
   - The Wave Pool tube on the quiet computer, both parts on: 15.9 to 16.4 ms on the open face, 19.6 to 19.8 in the tube (today 8.8 and 9.4); the motion of the foam takes 4.4 to 5.2 of it. Two savings are accepted (24ecb94f4, acefb472c on `claude/pool-tube-cheap`). Line: in the tube 15 ms in the
     middle, nine of ten pictures under 17.
   - **06:40 UTC, 26 December:** the Wave Pool tube’s “4.4 to 5.2 ms for the motion of the foam” is withdrawn: the graphics card’s own timer adds up work that overlaps. By the clock a step costs 1.4 to 1.9 ms. A cheaper count of the pieces is dropped (nothing left once `foamPile=two` is on). The 15
     ms line is replaced by the ride as played: 60 pictures a second, full width 95 % of the time, the sea at 0.98 or more. Next: the pile joined (78ac7696d), a quiet reading, then one question to the owner.
   - **08:25 UTC, 26 December, the Wave Pool’s tube:** joined with the owner’s build (`claude/pool-tube-cheap` 557160cf8; 480 pictures the same to the byte, 1,096 tests pass). Two repairs before its question: the tail and the rear leg are bent and bright green behind the wall of water, and the
     surface is almost black from under water. Open and to be told with the question: in both film rides the wave catches up, so the tail really is in the wall; the lip’s corner is too straight; a grey square under water, in today’s look too. Its price is read on a quiet computer with the splash’s
     and the wall’s.
   - **09:17 UTC, 26 December, the Wave Pool’s tube: both repairs are done** (`claude/pool-tube-cheap` 4aa13e10a, read: sound; 528 water programs compared, only the pool’s with the new light changed; 587 tests pass). The tail in the wall is no longer green or twisted; the surface from below has the
     day’s blue-green again. Its price comes from the quiet window, then the question.
   - **The Canyon is almost black from below too** with the big-wave light (mean 5 / 11 / 17 of 255; 5 / 49 / 64 without that light). Nobody mends it now: a player’s camera gets under the water there only for a moment, when a wave rolls over it. The pool’s cure (`withPoolBelow`) is the pattern.
   - **A fault in the owner’s game, found by the other computer in the code (12:40 UTC, 26 December) and read again here:** the old roller front is drawn beside the live foam in every picture that has a new snapshot. `PhysicalMode.drawRollerFront` (`src/game/PhysicalMode.ts:3394`) hides it, and
     `RollerFrontMesh.update` (`:844`) shows it again right after. In a picture without a new snapshot it is gone, so it may flicker. The foam’s builder counts it on a page, looks at what lies under it, and mends it on `claude/foam-old-front` only if the live foam leaves no bare place without it:
     the owner accepted the new foam in films that very likely had the old front in them.
   - **12:58 UTC, 26 December: the old roller front is counted, and its cure is ready** (`claude/foam-old-front` 1cc14b0f8 on today’s build: four lines in `drawRollerFront`, a new test of its own; types clean, 184 tests pass; in no version yet). It is drawn in every picture beside the new foam (532
     of 532 at a crest, 590 of 590 on the ride), so nothing flickers. Pixels that change without it, by more than 8 of 255: 1.3 to 2.2 percent at a crest seen close, 1.3 beside the wave, 0.05 and 0.7 on the ride with white behind, 1.7 and 11.9 from above. It lays flat pale blue patches and soft
     clouds over the new foam. Without it white goes missing in two places: the foot of the white in shallow water, seen from above, opens; and the first stretch of a far wave’s white is thin. The film the owner said yes to looks like the foam without it. To come: its milliseconds and a picture of a
     sea’s first second; then the owner chooses, with the pictures side by side.
   - **15:55 UTC, 26 December: what the old roller front costs beside the new foam** (quiet window, today’s game, High, Big 4, a hook in one page that hides it): 0.5 ms of a picture at a breaking crest (middle of 12 pairs; 3 of them the other way), nothing on the ride, and the size the guard picks
     stays the same. At a fixed larger size it was missing from 12 percent of the crest’s pictures, so it can flicker there. So the owner’s question is one of look. The sheet showed one loss: without it a far wave’s white is nearly bare at its start. **Ordered:** the old front stays far away and is
     gone near, by the distance of each part of it from the camera; then a new sheet, then the question.
   - **16:30 UTC, 26 December: the old roller front stays far away and is gone near the camera** (`claude/foam-old-front` a2efb6438, on the owner’s build; read by the coordinator, nothing wrong found). Beside the live foam it is drawn from 40 m on and whole from 60 m, by each pixel’s own distance
     (its soft clouds by each corner); a sea without the live foam keeps its programs to the letter. Counted: nearer than 40 m no point of it in 30 pictures of rides (today up to 210,334) and in 10 from above; the far wave’s white 7,040 points, as today (5,662 with the front taken out whole); no
     jump in 21 stills of an approaching wave, the fade takes about 4 s. The flicker of the front in pictures without new sea is cured in the same place (shown by a test). 205 of 205 tests in the 8 files it touches, types clean; the whole suite wasn’t run. *What it costs in looks:* from above, close
     to the beach, the wave’s foot opens to green water where the old patches lay (418,535 bright points to 192,878). More pieces at the foot in shallow water would be a round of its own. The owner is asked with the sheet of three rows, today beside new.
   - **The old foam front near the camera goes, at the owner’s word of 16:32 UTC, 26 December (“for all the things waiting for me question - go with recommended for all of them”)** (the question stood with the three-row picture “old-foam-today-and-new-2026-12-26”). `claude/foam-old-front` a2efb6438
     goes into the version after the one with the steep wall, joined on `claude/next-splash`, after the tests of that version. If the foot of the wave then looks thin, more pieces in shallow water are the next step.
   - **The old foam front is drawn only far away since 21:14 UTC, 26 December, in the owner’s game** (4f996e0ca, inside `claude/next-splash`): nothing of it up to 40 m from the camera, all of it from 60 m on (`ROLLER_FRONT_FAR` in `src/scene/RollerFrontMesh.ts`). If the foot of the wave looks thin
     to the owner now, more pieces in shallow water are the next step.
   - **27 December, 00:41 UTC: the Wave Pool’s Peeling tube has its new water and foam in the owner’s game** (`?poolSea=new`; `src/scene/water/poolSea.ts` and the `pool*` files beside it, `PoolTubeFoam.ts`, `foamLanes.ts`, `tubeLine.ts`, `tubePower.ts`). Only alone, only on the Peeling tube, only on
     the rich water; the Training pool, online rooms and the Canyon are unchanged. Open: from the front camera the new white lip can hide a surfer deep in the tube almost completely (seen at one moment, 28.33 s); the lip passes through the surfer; its front corner is cut straight; the board’s splash
     on the pool is still the old spray. `lightThrift` does nothing there (its map knows only the Canyon’s water), so Medium pays the full light on the tube. The cheaper pile (`foamPile=two`) and the foam’s long step (`foamPace=picture`) are in the code, off.
32. **The overview page** (2026-12-23, about 10:01 and 10:11 UTC, direct in the orchestration's session).
   - **The owner's words:** "The movement work looks good now, can you also add me a html overview screen with a surf theme tell me with cards
     what is being worked on and how many agents are working on it"; "always update Breakline overview so im aware of what is being worked and
     needs attention".
   - **What it settles:** the page (`docs/overview/`, also a private claude.ai page) is updated at every dispatch, hand-back, finished piece,
     question and answer. A card that waits for the owner says exactly what answer is needed.
33. **Ports nobody uses are closed** (2026-12-23, about 10:05 UTC, direct in the orchestration's session).
   - **The owner's words:** "close any other ports you are not using". The evening before (2026-12-22, about 23:18 UTC): "im not playing
     anything in the night if you have any port open for me to test close it, only use resources for work".
   - **What it settles:** a work server runs only while a builder needs it. The owner's own port, 5193, opens when they want to play and not
     before.
34. **The slow-board cure is in the owner's game and stays a switch** (2026-12-23, about 10:35 and 10:37 UTC, direct in the orchestration's
   session).
   - **The owner's words:** "Yes, put it in", then "yes put the slow board in the game, leave it as a which on and off" (read as: a switch,
     on and off).
   - **What it settles:** `?slowBoard=square` is in their build (`claude/ride-look-legs` 0e0ff70da) and in their address. It is neither
     made permanent nor taken out without their word. With the switch in the address, a row in Settings > Gameplay ("Stand square on a slow
     board", on at first) turns it on and off while they play, from the next ride (order 14).
   - Main wasn't part of the question.
35. **The drawn surfer moves like the surfers in the owner's clips** (2026-12-23, about 10:53 UTC, direct in the orchestration's session).
   - **The owner's words:** "can you sue more then 2 agents? I would also like from the videos i shared for you to start using, making the
     surfer have real movements. Should map videos movements that map to the game movements and give me fluidity and human movements instead
     of the stiff robotic stances".
   - **What it settles:** a new track beside riding and the foam. The movements read from the clips are mapped onto the game's own movements,
     and the surfer flows between positions in place of switching between stances. More agents may work at the same time.
   - **What it doesn't settle:** the ride itself. It stays as it is until the owner says otherwise: the first aim is the drawn body, with
     every ride row for row the same. The plan goes to the owner with pictures before anything is built.
   - **The go, about 11:52 UTC, the owner's words:** "I want you to go over videos details and see if you can replicate them in game. If so
     map those movements and I want the movements in game to much the surfers movement. If it is too costly I will give new videos". So the
     movements are built now, and the measure is the clip itself: the game's surfer has to make the same movement as the surfer in the clip.
   - **Answered:** it is not too costly, and the clips are good enough to start. New clips would help with three things: a turn with the back
     to the wave, a wobble that is saved, a low crouch held for some seconds (from the side, whole body in the picture, no cuts).
   - **The design** ([`2026-12-23-human-movement-design.md`](https://github.com/vice7770/surfing-game/blob/claude/human-moves/docs/superpowers/specs/2026-12-23-human-movement-design.md)):
     `?bodyMoves=clips`, drawn body only, off until the owner has seen the film. Found on the way: the resting rear hand pulls the trunk 36°
     back over the tail, and a turn swings it to the front in 0.15 s
     ([`TODAY.md`](https://github.com/vice7770/surfing-game/blob/claude/human-moves/docs/research/new-rider/human-movement/TODAY.md)).
   - **Dispatched about 11:56:** four readers trace the joints picture by picture (clips 43, 42, 35, 39, 40), one agent turns them into poses
     of the game's surfer (`claude/human-poses`), one builds the movements (`claude/human-moves`). Each step ends with a film: the clip's
     surfer as a stick figure, ours, and today's.
   - **Started at 10:57:** the movement library from the clips (`claude/human-movement-library`), what looks stiff today
     (`claude/human-movement`), and the ways to do it.
   - **Motion data:** asked at 11:10 whether the river-wave data of seven surfers may be downloaded (Zenodo 14359617, 48.8 MB, CC BY 4.0),
     the owner answered at about 11:12: "Yes". The raw file stays out of the repository; numbers taken from it name the author.
   - **Settled by the evidence so far:** the clips' own order of the body's parts, their distances and seconds, are the target
     ([`MOVES.md`](https://github.com/vice7770/surfing-game/blob/claude/human-movement-library/docs/research/new-rider/human-movement/MOVES.md),
     11 movements and 13 rules), and each part of the body gets its own delay and spring over the physics
     ([the comparison of the ways](../../research/new-rider/human-movement/METHODS.md)).
   - **Hands and arms, about 12:45 and 12:47 UTC, the owner's words** on the first strips (today's surfer above, the new one below): "for this
     image. the hands and arms are also not good, the hands should have they own position and they are incorrect. The hands dont have a human
     movement". Then, on the sheet of clip 43 (the game's surfer put into the traced poses): "the hands look good in this image".
   - **What that settles:** hands and arms come before the other parts. The traced poses of clip 43 are the measure. Each hand has its own
     position, a wrist that follows the arm a little late, and soft fingers that open only when the hand reaches. No film before that is right.
   - **Evidence:** two independent readings of 294 hands in eight clips; on clip 43 they agree within 15° on 22 of 27 wrists. The poses of ten
     movements with their hands are on `claude/human-poses`
     ([`POSES.md`](https://github.com/vice7770/surfing-game/blob/claude/human-poses/docs/research/new-rider/human-movement/poses/POSES.md)).
   - **The new hands and arms** (`claude/human-moves` 5b6da73d3, 13:37 UTC): going down (clip 43), the turn to the toe side (42) and to the heel side
     (40), each shown to the owner beside today's surfer and the traced clip. In the turn to the heel side the rear hand is 55 cm from the breastbone,
     57 to 62 in the clip; before the correction it was 46. Drawing them takes 0.09 ms a surfer, today's 0.11 to 0.13. The owner's word on them is open.
   - **The film of the three movements** went to the owner at 13:58 UTC (the clip's movement on our surfer, new, today). Asked: do the hands and arms look right?
   - **Since then on `claude/human-moves`** (cb0831422): the turn off the top on both sides, on a made-up ride until a steep wave can be ridden, and standing up
     (clip 35): hands on the deck, the front foot through, front hand off first, then up with the legs.
   - **The second film** (standing up, riding along with nothing held, coming up out of a turn on both sides; fd0a3e9e5) went to the owner at 14:22 UTC with the same question.
   - **The owner's word** (about 14:31 UTC), to "Do the hands and arms look right in the new film?": "Yes, they do". Asked next: do these movements go into their game, with an on/off
     row?
   - **The owner's word** (about 14:33 UTC), to "Put these movements in your game, with an on/off row in the settings?": "Yes, put them in". The build takes only the source
     (`claude/body-moves-row`), and the row "Move like a real surfer" is on at first. The main version isn't part of this yes.
   - **What the switch draws where no clip's movement is built yet:** Snap as a turn, the pump as going down and up, a fall, paddling and the walk as today. The front pump keeps
     today's arms.
   - **Found before the build** (8d2c942b2): a real thumbstick trembles, and with the first version a wobble of 7 % began a new movement each time; the rear arm swung out and stayed
     there. The recorded rides couldn't show it, because their stick is 0 or 1. Cured, tested with a simulated wobble, not on a real pad.
   - **In the owner's game since 14:53 UTC:** `claude/ride-look-legs` ffffcffd6, address with `&bodyMoves=clips` at its end (47 switches). The row "Move like a real surfer" stands under the slow-board row,
     is on at first, saved, and works at once. The ride is the same: 60 rides, 1,620,052 numbers, none different with the switch on or off (run on a509155c3; later commits changed the drawing, and one reads
     the front pump). 1,329 tests in 110 files pass. The front pump swings the new arms as far as the ride swings its hands. **Repaired at 15:04 UTC (57acf43c9):** in 40 of 60 recorded rides a wrist
     turned right over in one picture as the surfer stood up (167°), in 16 as they fell. The builder's smoothness check had measured how far the hands move, not how far they turn. Now no hand or forearm turns over 60° in a
     picture (counted again on the build: 0 of 60 rides; with the row off 5 of 60, as before), and the drawing with the row off is the same to the bit. 1,332 tests in 110 files pass.
   - **The next three movements** are drawn: the cutback, the pump, and Snap toward the heels, plus a head that stays over the toe side (`claude/human-moves` 052ea0296). The film went to the owner at 15:18 UTC (the video's movement
     traced, today, new; each scene twice at real speed and once at a third). They are prepared on the owner's build in a local branch and checked: the drawing of the 60 rides with the row off is the same to the bit, with it on no hand
     turns over 39° in a picture while riding (44° once in a fall, in the clips' own rides, by the surfer track's count), 1,342 tests in 110 files pass. **In the owner's game since 16:09 UTC** (`claude/ride-look-legs` a5619759e), at their "Yes, put them in" (about 16:08 UTC, to "Put the cutback, the pump and the Snap in your game too?"). Same address, same
     row; the main version isn't part of this yes. Said with the film: in the Snap the board stays flatter than in the video, because the ride does that, not
     the drawing; Snap toward the toes has no clip and is drawn as a deep turn.
   - **The paddling and the getting up came in at 19:24 UTC** (build d3db6830c, item 39). **Being drawn next:** the low turn that runs into the turn at the top, as in clip 52 (item 41), first a strip of our surfer beside the traced poses and a list of what differs.
   - **The hand between picture rates** (19:54 UTC, `claude/human-moves` 53a287fcb, not in the owner's game yet): at 30 pictures a second a hand is at most 14 cm from where it is at 60 (20 to 35 before), at 20 a second at most 25 cm (one Snap); in the last 0.75 s before a fall still up to 45 cm. With the row off 68 rides are drawn the same to the byte; 212 tests in 17 files pass. It goes in together with the turn at the top, after a film.
   - **The turn at the top is being drawn in two shapes** (19:54 UTC), chosen by what the body does, not by a clock. Hips over the board and knees folded: the REAR arm straight up, the front hand low and leading (clip 53, 6.9 to 8.3 s). Hips out beyond the tail and legs long: the FRONT arm up, the rear hand at the water (clip 52; clip 53, 21.6 to 23.6 s). Toward the toes the model is clip 54: the front arm thrown up at the change
     of edge, then the trunk folds until the head is below the hips, a hand on the deck. What is wrong today: the arms hang, the front arm is at the heel rail, and head and shoulders turn with the board from the start. First the heel side; the coordinator looks at a strip of each side before it is built further.
   - **The heel side is accepted** (21:47 UTC, `claude/human-moves` fadd5980e, not in the owner's game; looked at by the coordinator: the clip's own board, twelve moments from three sides, and one real ride with the nose 43° up): on the clip's board our surfer makes the clip's movement. Two corrections first: the arms go up only as far as the board really turns (nothing under about 60° a second, all of it from about 300), because on
     a ride where the board hardly comes round they stay beside the head for half a second and read as "hands up"; and the trunk folds forward on the way up as in the clip. At 20 pictures a second a hand can be 33 cm off while riding; noted, not worked on. No real heel-side ride turns more than about 30° at the top today. Then the toe side after clip 54, then one film for the owner.
   - **The heel side at the top is accepted with both corrections** (00:22 UTC, 24 December, `claude/human-moves` 59d924919, not in the owner's game): the arms follow the board's turning (nothing under 60° a second, all of it from 160), so on six real rides no hand is above its shoulder; the trunk
     folds 29 to 36° on the climb; pressing R2 on the climb no longer drops an arm by 18° in one picture. The rear arm comes 0.17 s after the clip's: all right for the film. In the clip the arm begins and the board follows, so afterwards, as its own small piece, the stick begins the arm on a climb
     and the board's turning brings the rest. The arm of clip 52's flat turn (about 100° a second) hardly lifts until then. Next: the toe side after clip 54, then one film on the owner's present build.
   - **The toe side at the top after clip 54 is written (00:47 UTC, 24 December), not drawn yet.** The board going up steeply with the back to the wave throws the front arm up, the hips over the toe side fold the trunk over the drop, the body comes up as the hips come back; no clock in it. Both real
     rides on the recorded climb fall while still folded, so its end is judged on clip 54's own board. The film of both sides is made by the film maker, after the film of the falls.
   - **The toe side at the top is accepted (01:14 UTC, 24 December, `claude/human-moves` 1486b2465, not in the owner's game).** On clip 54's own board the front arm passes level 0.06 s after the clip's and the trunk 0.02 s after; the hand comes near the deck about 0.2 s late, which joins the heel
     side's late rear arm as one small piece after the film. Switched off, 68 rides are the same to the byte; 491 rig tests pass. The merge of 447e33803 clashes in five files: the rig keeps this branch's versions, the settings row and its two tests come from the build. **The film's first ride is the
     first climb that stays up** (item 38); the side with the chest to the wave waits for a ride of its own.
   - **The turn at the top, drawn on the climb's own rides (713ba8011, 03:22 UTC, 24 December):** heel and toe side read well from the beach, the water and behind at 60, 30 and 20 pictures a second; with the stick 0.1 s earlier or later the movement shifts with it. **The film waits for three cures**
     (coordinator, 03:24 UTC): the rear shin lies nearly flat on the tail on the toe side (12 to 17° where clip 54's board gives 28 to 52°; today too), the front hand passes through the front knee for 0.05 s, and with the stick held up the wave over the top the turn is only half drawn. To be
     measured with it: whether the head hangs below the hips twice as long as in the clip.
   - **The turn at the top is finished as a drawing (`claude/human-moves` c19eb5ca4, 04:52 UTC, 24 December; not in the owner's game).** Five cures: the rear shin stays off the tail (33 degrees or more), the front hand goes round its own knee, the turn is drawn from what the board does whatever the
     stick says, the head hangs no longer than in clip 54 (0.68 s there, 0.80 ours in the slow turn), and both feet stay on the deck when the body is flung over a board without weight (10 cm off before, 2 now). The coordinator drew the whole ride again, 48 pictures from two sides: right. Its film,
     today beside new, is being made (order `FILM-TOP.md`). **Next order: the low turn on ordinary waves as in clip 52,** first a strip and a list of differences with the clip's numbers. The rear shin also lies low in today's ordinary deep turns; the cure for that belongs to this order and goes to
     the owner in its film, because they accepted today's stance. The lines for How the Surfer Moves (`topStick.ts`, `feetHeld.ts`, new lines in `HumanoidRig.ts`) are due when the code goes into the owner's build.
   - **The low turn as in clip 52, two of three cures accepted (05:42 UTC, 24 December; `claude/human-moves` 27c109d6b and 6fc445c9c, looked at in full size from three sides, R2 and L2, Big and Medium).** Cure 1, the way out: the head goes up the wave, the front arm level, the rear arm back to the
     tail; the trunk ends 22 to 25 degrees from upright (clip 8 and 20), the rear hand is half way back 0.05 to 0.10 s after the board starts back (clip: 0.02 to 0.04 s before it). Cure 2: the rear shin stands 29 degrees off the deck at the deepest moment with R2 and L2 (was 6 and 23, clip 45 to
     50), in every turn to either side, since nine traced clips show 30 to 70; both thighs run side by side. R2 straight into the next turn leaves 14 to 16 degrees, because the ride's hips are very low there; the knees stand 61 cm apart with R2 (clip 39 to 53). 84 rides with the switch off are the
     same to the bit; under 0.02 ms a surfer. Next: cure 3 (the hands while the turn is held), all three at 60, 30 and 20 pictures a second, then the owner's film.
   - **The low turn's three cures are done (05:53 UTC, 24 December; `claude/human-moves` 7e3c1936f, cure 3 is a46586b89; the pictures looked at by the coordinator).** At the deepest moment (Big, R2 / L2, percent of body height): front hand over the deck 21 / 23, before 15 / 17, clip 31; rear hand
     out over the toes 41 / 45, before 48 / 61, clip 25 and 31. No hand or forearm turns more than 15 degrees in a picture in 44 rides. At 20 pictures a second some differences of 10 to 15 cm are new; one late picture moves the rear knee by up to 14 cm on one Medium wave. The film (today beside new,
     Big and Medium, R2 and L2) comes after the window. The rear hand does not touch the hair at the top, as noted earlier: the nearest is 42 cm, it only crosses the head seen from the tail.
   - **The low turn's drawing is finished (07:15 UTC, 24 December; code 7e3c1936f, README 5ea5f0a51).** The middle picture takes 0.084 ms a surfer (0.081 before the three cures). One late picture after the stand: no knee or hip off by more than 5 cm for longer than 0.2 s. **An older fault, also in
     the owner's game today:** one late picture 0.45 to 0.85 s after the pop-up leaves the hips more than 5 cm off for 3.5 to 4.3 s in two of the rides tried (Big wave 1, Medium wave 5); its place was found at 07:19 (next point): it is not the drawn getting up. The film (Big and Medium, R2 and
     L2 held, today beside new, the traced pose of clip 52 in a corner) is made and looked at in 30 stills; only the small picture is moved because it covered the surfer.
   - **Where the hips' fault comes from (07:19 UTC, 24 December; found by the builder of the living body, taken on by the movement builder):** `faceSeen` in `src/scene/rig/stageBlend.ts` decides at the landing whether a wave face is beside the surfer, now and then by a hair (Big wave 1, Medium wave
     5). Once yes, nothing takes it back, and it sets whether a turn is drawn as a redirect or as a bottom turn. So a late picture can tip the decision and the drawing stays different for seconds. It is in the owner's game today. The round: first count on all recorded rides how often it is decided
     within a hair, how often "yes" with no face at a turn's start, and the reverse; then a soft cure that never changes in the middle of a drawn turn, the ride the same to the bit, as its own commit; today beside new on two rides before it is accepted.
   - **The film of the low turn is with the owner since 07:17 UTC** (`low-turn-today-and-new-2026-12-24.mp4`, 51 s: Big and Medium, R2 and L2 held, beside the traced poses of clip 52). The question whether both new turns go into their game comes after the one on the next build.
   - **Counted (07:37 UTC, 24 December; 208 recorded rides, 173 with a turn, 309 turns, 16 different landings): the choice between a redirect and a bottom turn is a toss-up today.** `faceSeen` asks whether the board tilted more than 6 degrees sideways for 0.4 s without turning; what it reads is the
     board still rocking as the surfer pushes up, not the wave. 0.1 s more or less, or one late picture near the landing, changes the answer in 109 of 173 rides (8 of the 16 landings). Turns begun on a face of 6 degrees or steeper: 84 "yes", 68 "no"; begun on the flat (under 4 degrees): 8 and 19.
     **Of 105 turns on a face that go round 30 degrees or more and clearly up or down it, 37 are drawn as the wrong kind [corrected in the next point: rides counted twice, and mostly the old waves]** (24 going up drawn as a turn off the top, 13 going down as a bottom turn); by the weight alone it would be 26. **Cure on trial:** which way the water rises is read from the
     board's slope all through the ride; as a turn begins, whether it takes the nose up or down the face decides, and that holds until the turn ends; where the water is flat the weight decides as today: 5 of 105 wrong. 59 of the 309 turns change kind; hips, chest and head move about 8 cm in those
     (13 at most), a hand up to 21. Behind `?bodyMoves=clips`, a commit of its own. Asked before it is accepted: how many right ones turn wrong, the count by landing and wave, a turn straight after a turn, strips of three turns.
   - **Corrected and accepted (08:07 UTC, 24 December):** some rides had been recorded twice. Counted once, 32 of 93 clear turns are drawn as the wrong kind today: 26 of 55 on December's straight waves, but only 6 of 38 on the owner's new ones. With the cure 0 and 5. **The gain on the owner's waves
     is steadiness:** today one late picture changes a turn's kind in 16 of 44 rides there (70 of 161 in all), with the cure in 1 of 161. Of 30 judged turns that change kind 28 become right, 1 stays wrong, 1 goes wrong (a last bit at the top, 0.9 s before a fall); by wave 3 better, none worse. The
     four that stay wrong are second turns begun on almost flat water: the drawing isn't told the water's slope and reads the board's own. The ride is the same to the bit; off, 84 older rides are drawn the same. A change of kind moves the hips about 8 cm over 0.3 s, at most 11 cm in one picture at
     60 a second. Strips of four rides looked at at full size: good. It becomes its own commit on `claude/human-moves` behind `?bodyMoves=clips`; the owner is asked about both new turns and this cure together. **Never quote again: 37 of 105, one in three.**
   - **[Rows 1 and 2 of this list are corrected two points further on.] The kind of turn is committed (0bdc5880f, `claude/human-moves`; it merges onto the next build without a conflict). What the drawn body still misses from the clips, sorted by how often it is seen (the movement builder, 08:10 UTC, 24 December; seconds in a minute of standing, on the new waves /
     the older ones; left foot forward, test buttons):** (1) two legs that do different things: 43 / 42 s with both knees within 20 degrees of each other; in the clips the front leg is long and the rear one folded; climbing with the nose over 15 degrees up ours is the wrong way round, 102 front and
     75 rear against about 20 front in clip 52 at 4.42 to 4.58 s (5.6 / 12.5 s). (2) The resting shape between moves: 18 / 18 s; in the clips both hands low and forward, ours has the rear hand higher than the hips and 19 to 27 cm behind them. (3) A surfer losing the balance: 4.6 / 5.0 s; both our
     arms go out alike, head, hips and trunk do nothing. (4) Coming down the front: 4.4 / 3.7 s. Not counted: standing in white water, and weight on the front foot by the right stick, which the owner does at every stand. Physics first: the turns at the top, the laid-out turn on the breaking edge,
     the tail slide, the turn back off the foam, the tube.
   - **[Replaced by the next point.] Chosen as the next piece (08:12 UTC): the legs, the climb first, as still pictures before any code.** The drawn hips may go up to 10 cm back along the board (the rule was 5) if the whole body's weight stays within 1 cm of where the ride has it. Half of the difference can be drawn; the clips'
     nearly straight front leg needs the ride to put the weight back. The resting shape comes as a picture for the owner, who has accepted today's. Before both: one ride on Medium and one on Big in the owner's own way (R2 from 0.1 to 0.3 s after standing, right stick forward), to see what is drawn
     there.
   - **Corrected against the traced poses (08:20 UTC, 24 December; the builder's own correction, counted again by the coordinator from `poses/*.json`, 386 pictures):** the list above took the clips' knee angles from the readers' words. In the traces the knees are within 20 degrees of each other in
     61 % of the pictures (77 % where both legs are seen well), ours in about 91 %. Climbing with the nose over 15 degrees up real knees are about alike (81 pictures); ours bends the front one 27 more: a fault, but not "the opposite". Hips 7 cm back by drawing would close 23 to 17 there and hardly
     anything in turns. **Row 2, the resting shape, has no trace at all:** with a level board the traced rear hand is higher than the hips too, and level with them along the board; when the surfer stands tall it is as far behind as ours. It is being traced now (clip 53 at 12.0 to 15.5, clip 43 at
     19.2 to 20.6); no change to a shape the owner accepted before that. **Rows 3 and 4 hold in the traces:** losing the balance (clip 40, 259.57 to 260.36 s, arms seen well): the front hand at the water, the rear hand at half the body's height and ahead of the hips; coming down the front (clip 53):
     front hand 12 to 38 cm over the deck, rear 63 to 126, ours 60 and 54.
   - **So the next piece is losing the balance** (4.6 to 5 s in a minute with the last half second before a fall in it) [it is no warning: see the next point]: stills of three recorded moments with the reserve under 0.3, today beside new, before any code. The legs: one picture of the climb at the game's own camera; if it
     doesn't show there, they are closed.
   - **Losing the balance: what it can be (08:24 UTC, 24 December; counted by the builder and again by the coordinator on 44 rides, 41 falls, 7 of the owner's new waves).** The balance goes under 0.3 for good only 0.12 s before the fall on Big and 0.17 on Medium (middle; half a second or more in 1
     of 41), as in the count of December; **the owner's ruling stands: the bar is no warning and does not look ahead.** So the drawn movement is no warning either, it is what a body does. Another correction to the list: today our arms hardly go out at all (in fewer than one of ten pictures under
     0.3). On Big the balance dips under 0.3 about 46 times a minute for 0.10 s, on Medium 3 times: drawn directly the arms would flap, so it is one whole movement of 0.7 to 0.8 s, started by the smoothed balance, not again within a second. Both sides are traced in clip 40: over the toes 253.81 to
     254.48 s (caught: the front hand far out over the toes' rail, the rear arm up behind and over), over the heels 259.57 to 260.36. Two stills first.
   - **Losing the balance: closed as a riding movement, kept for the new fall (08:41 UTC, 24 December; `claude/human-moves` 153574ab5, README).** The ride itself was asked which limit is the lowest when the balance dips under 0.3 (Big, two waves, 16 rides, 53 s, the last half second before a fall
     left out): the knees in 34 of 46 dips (0.15 s, middle), the balance over the feet in 12 (0.05 s), the grip in none. So the surfer is pressed down, not tipping over, and an arm thrown out would have no cause; started by the balance over the feet alone the movement would have played once in 53 s,
     0.05 s before a fall. The reach is kept as two still pictures (toward the heels close to clip 40, 259.82 s; toward the toes with the trunk as folded as the ride has it) for the first moments of the new fall (step 3 of its design), which waits for the owner's word on the sketch. Medium isn't
     measured this way.
   - **The legs are closed too:** on the climb our front knee is 17 degrees more bent than the rear one (514 pictures; 27 in an earlier line was too much), and at the game's own camera the change does not show. **The right stick held forward after the stand** moves the hips 2 to 3 cm on Big and 1 to
     2 on Medium, and the drawing follows that: the ride hardly answers it (one wave each; a question to the ride, not to the drawing).
   - **One late picture at the stand throws the hand (08:41 UTC, 24 December; in the owner's game today).** If a picture comes late just as the landing turns into standing, the rear hand is drawn up to 42 cm off (a gap of 50 ms), 56 (100) or 62 (150), over 5 cm off for 0.55 to 0.83 s; 44 rides, only
     7 different landings. Cause: the two smoothings carry the arm on at the speed it had for the whole gap and take the rest for one jump, which fades slowly (`src/scene/rig/bodyInertia.ts` 211 and 261-268; `pointInertia.ts` 124 and 189-195); with the bones' smoothing off 10 cm are left of 56.
     While riding a late picture only starts a movement later. The cure is ordered: no hand more than 15 cm off, pictures on time the same to the bit, own commit.
   - **What the numbers of our surfer's resting shape are measured from (08:48 UTC, 24 December):** centimetres on the game's own figure (1.654 m), the wrist's and the pelvis' bones, square to the board and counted from the board's centre of mass, about 3 cm under the deck (an estimate). Over the
     deck itself that makes hips about 82, front hand 78 to 80, rear hand 88 to 97, and the rear hand 19 to 27 behind the hips as before. The clips are compared through the same measure (`tools/pose-measures.ts`), not by hand.
   - **The resting shape between moves is traced (09:23 UTC, 24 December, `claude/human-poses` 2a862239c, `poses/POSES.md`; clips 53 and 43, four pictures each; both check sheets seen by the coordinator).** Riding along with nothing going on, both surfers fold the trunk 51 and 57 degrees forward,
     over knees at 102 to 125 degrees, with the hips at 70 to 76 cm (for a body of 1.75 m). Ours, with nothing held, stands at 16 to 21 degrees, knees 141 to 151, hips 79. **The trunk is the one difference both clips share, 30 to 41 degrees.** The hands differ between the two clips, so they give no
     rule and stay as the owner accepted them. Our Crouch has the trunk of the clips (41 to 43) but sits lower (61 cm). Ordered as a trial of the drawn body behind a value of its own, off: first one strip of the resting shape alone, today beside new, then the owner's word. One reader, two clips, two
     of clip 53's pictures small.
   - **Asked at 09:39 UTC, 24 December:** both new turns' drawing with the cure for the kind of turn (`claude/human-moves` 0bdc5880f) for the owner's game; picture sent (`both-new-turns-today-and-new-2026-12-24.jpg`), the films at 05:21 and 07:17.
   - **The owner's word, about 09:40 UTC, 24 December: "Yes, put them in"** (to "Put both new turns in your game?"). Both turns and the cure for the kind of turn are joined to the version in the game: 482a5490d, local, = 446980e66 + the 24 files under `src/scene/rig` of `claude/human-moves`
     0bdc5880f. It goes in when its checks have passed. The parts named in 45 as the version after (far water only in view, one walk over the heights) are not in it: the owner has not been asked for them yet.
   - **One red point before both turns go in (09:57 to 10:00 UTC, 24 December).** 482a5490d passes its type check and build, the pages at five places, the settings rows, 78 changes of the settings without an error, and both sets of comparison rides line for line (444 and 1,727), so the rides are the
     same and only the drawing changes; a turn to each side in the running game was looked at. Of the tests in the 116 build files 1,517 pass. One ran out of time on the full machine and passes alone. **Four are red**, all in `src/scene/rig/getUp.rig.test.ts`: a picture 50 or 100 ms late that lies
     across the moment of the stand, on a board that already leans 26 degrees, leaves the rear foot up to 3.6 cm off for about a quarter of a second (0.1 cm before; pictures on time: 0). It came with the rule that keeps the rear knee off the deck in every turn (6fc445c9c). A small cure is ordered on
     0bdc5880f; the version goes in with it.
   - **Both new turns are in the owner's game since 10:23 UTC, 24 December:** build 7096500dc on `claude/ride-look-legs` = 446980e66 + the drawing of both turns with the cure for the kind of turn (0bdc5880f) + the small cure for a late picture right at the stand. Same address, the row "Move like a
     real surfer" switches it. All 50 test files of the drawn body pass; the rides are the same line for line (444 and 1,727), because only `src/scene/rig` changed. Main was not asked.
   - **Correction, 24 December, 11:21 UTC (the movement builder's count): the 16 to 21 degrees above are not our level board.** Six recorded rides on Big, one of them goofy, from 1.8 s after the stand, board within 6 degrees of level both ways: the trunk stands 33 to 40 degrees from upright, 27 to
     34 of it toward the nose and 23 to 27 over the toes; the clips 51 and 57, 49 to 56 over the toes. Only with the board's nose up more than 6 degrees does ours stand up to 8 to 18 degrees, where the clips keep 26 to 43. So the gap is 10 to 15 degrees on a level board and mostly in its direction,
     about 20 with the nose up, and hips 6 cm too high. The fitter's filter had looked at the board's roll only.
   - **The trial's shape:** level 47 degrees (26 toward the nose, 42 over the toes), nose up about 35, hips 76 cm, front hand 86, rear hand where it is. Two poses beside clips 53 and 43 first, then the strip.
   - **The hand after a late picture:** a cure is worked out and not built: 8 of 1,326 late pictures still miss (150 today; 13 landings, 26 rides), the worst hand 17 cm (62).
   - **The resting shape, two poses accepted (17:15 UTC, 24 December), nothing in the game:** trunk on a level board 46 to 50 degrees (today 33 to 40), with the nose 11 up 37 (today 12); knees 124/120 (138/146); hips 76 % (82) and 6 cm lower than the ride's, which brings the drawn weight nearer to
     the ride's (8 cm too high, today 13 to 15); front hand 83, rear 73 to 75, elbows open. The pump keeps today's numbers as a shape of its own. Next the strip, then a picture and the owner's word.
   - **The hands after one late picture: the cure is written, not committed (24 December, 17:40 UTC).** Over 40 rides and 1,992 late pictures, hands more than the limit off fall from 247 to 22 pictures, rides with one from 38 to 7 of 40; from the stand on the furthest is 19 cm in place of 64. One
     thing holds it back: on one Medium landing with the gap right at the stand the front foot is 45 cm off for 0.07 s, 7 cm today. The feet keep today's rule if that can't be cured.
   - **25 December, 00:43 UTC: the resting shape is with the owner as one picture** (today above, new below, both with the round back: standing with nothing held at 1.8 and 4.2 s from the side, 4.2 s from the front, a turn toward the toes at 2.5 s). The trial is 03a7ad545 on `claude/resting-shape`:
     no switch and no tests yet. The coordinator looked at all five sheets at full size (standing, in and out of Crouch, in and out of Compress, both turns, side and front) and found no fault. How far the head comes up at the start of a heel-side turn on Big: 11 cm, 7 today. The trunk's fastest turn
     there is 164 degrees a second, 113 today. The numbers come from one Big and one Medium wave. The question: is this how your surfer should stand when you hold nothing? It is seen only while R2 is not held. On a yes: a switch with tests on and off, the rides the same to the bit, then the game.
   - **The owner's yes, 25 December, about 00:48 UTC.** To "Is this how your surfer should stand when you hold nothing? Yes, or tell me what to change": "Yes". The card they answered said that after the yes it is built, checked and put into their game. The shape is settled as drawn in 03a7ad545; a
     visible change needs a new picture. It becomes part of `?bodyMoves=clips` (the row "Move like a real surfer"), without a new switch in the address; `?restPose=tall` gives the older shape for comparisons only. Before it goes in: the older shape and the row off the same to the bit, the rig tests
     with the older shape, the new one, and the new one with the round back forced on, counts of the hands at 60, 30 and 20 pictures a second, and the first 0.6 s of standing after getting up, side and front.
   - **03:14 UTC, 25 December: the new way of standing is IN THE OWNER'S GAME** (`claude/ride-look-legs` 9a9f5eccc, straight on from e1f6fa2df, 12 files under `src`, drawing only). Their yes: about 00:48 UTC, to "Is this how your surfer should stand when you hold nothing?". It is part of the row
     "Move like a real surfer" (`bodyMoves=clips`), so the address stays the same, 51 switches; `?restPose=tall` shows the older shape, for comparisons with the dev tools only.
   - **What it is, before, now and in the clips:** trunk on a level board 33 to 40, 46 to 50, 45 to 55 degrees; with the nose 11 degrees up 12, 37, 26 to 40; knees 138 and 146, now 124 and 120; hips over the feet 82, 76, 75 to 77 cm (`docs/research/new-rider/human-movement/README.md` on
     `claude/human-moves` 0a5861740).
   - **Checks on the exact commit, in a clean folder:** types; 225 test files (switches off, the tests of this shape in both shapes); every swell and the beach at the owner's address, 0.97 to 1.00 of real time, no error; 78 changes of settings, none bad; two comparison rides the same in all 444 and
     1,727 lines. Its builder: 680 of 680 tests of the drawn body; with the round back forced on, 53 fail, the same 53 names as with the older shape (49 only check that no switch is set, 4 are named values); the older shape and the row off the same as before in 1,500 drawings.
   - **Named small losses:** hands turning over 60 degrees in one picture, standing, at 20 pictures a second 52 to 54; knees under 30 degrees 20 to 25; elbows past 178 degrees 63 to 66; the trunk turns at 161 to 169 degrees a second for a quarter second at the start of a heel turn on Big (112 to 127
     before). **Next:** the late picture (its landings that began exactly at the push showed the older way up; at least 20 new ones on 8 waves), then the toes in the deck (no deeper than 0.5 cm from the push to 1.2 s after the stand), then the drawn body that lags at the start of a nose dive, then
     the head after lying down again.
   - **25 December, 04:26 UTC: the cure for a late picture is ACCEPTED** (`claude/late-picture` bd58d897d on the owner's build, six files under `src/scene/rig`; the README is on `claude/human-moves`). One picture 0.1 s late as the surfer stands up, 1,920 of them on 39 rides, 26 landings on 13 waves:
     hands over 15 cm from where they are on time 37 to 4, the worst 37 to 16 cm. With every picture on time 355 rides are the same to the bit at 60, 30 and 20 pictures a second. **Not met:** most of what is left stays over 5 cm for 0.3 to 0.4 s, as today. **Named:** a late picture close to a fall
     sends a limb another way in 173 of 287 (176 today). It waits for the toes and goes to the owner together with them.
   - **Next in the same getting up, as one change:** toes (today 3.8 cm in the deck in the middle, 0.12 s), palms (3.1 cm for 0.93 s; line 1 cm) and knees (2.3 cm; line 1 cm). Then the drawn body that lags at the start of a nose dive. Its cause was found by the fall's builder: 23 cm are there while
     riding already, 11 cm are two different points being compared, about 50 cm are a wrong speed, because `RiderMotion` tells the smoothing 3.2 m/s backwards while the board, almost on its nose, goes 7.3 m/s forwards.
   - **25 December, 06:10 UTC: getting up without sinking into the board is ACCEPTED** (`claude/toes-clear` da89873b2, part of `?bodyMoves=clips`; read whole, strips looked at from the side, the front and behind). Over 230 recorded ways up with five surfers, middle and worst in the deck, today and
     new: palms 3.5/3.9 and 0.3/0.5 cm, toes 3.8 and 0.2 cm (over 1 cm in 455 and 11 of 460), knees 1.8 cm in it and 1.6 cm over it (worst 10.4 and 3.8). The hand-off to standing is never later. With the row off 122 rides are the same. Left: Goofy's rear foot 0.45 to 0.57 cm deep after the stand, as
     today; two starts where the wave throws the board over in the push.
   - **The drawn body behind a nose dive is ACCEPTED too** (`claude/steep-speed` d0d89e659): the smoothing now carries on the way the board really goes and from the board as it was in the picture before. That fall 83 to 48 cm, under 30 after 0.08 s; over 49 falls 3.13 to 0.70 s over 30 cm in all.
     Riding is the same to the bit in 246 rides. Next: the head's turn after lying down again, then one branch `claude/getting-up-clean` on the owner's build with the late picture, the toes, the nose dive and the head, for the next version.
   - **25 December, 06:38 UTC: part of the count behind the entry of 06:10 was wrong; nothing of it is in a build.** The builder counted palms, toes and knees against the deck's height along the middle line (`deckAt(z)`). The drawn deck is domed: about 1.5 cm lower half way to the rail and 3 to 4 cm
     lower where the hands lie. So "palms 3.5 cm in the deck" is withdrawn: they don't sink, and on the living body's way up they float about 3 cm over it. The knees' numbers may be off too. The toes are in the board today and out of it in the new version: the pictures show it. Old and new are being
     counted again against the drawn board (hull and pad), sunk and floating; if today's palms need no cure, that part is taken out. The builder found it on a picture while making the owner's sheet; the coordinator had accepted the count without asking what it was measured against.
   - **The head after lying down again: accepted** (`claude/steep-speed` ddc8f57f2, read whole). As a fallen surfer rolls onto the board, the head's limits held it over one shoulder in one picture and over the other in the next. It now goes round by the front, no faster than a neck turns (500
     degrees a second), only with the clips' movements and the round back. 55 pictures in 27 falls turned over 30 degrees, 179 at most; now 37 at most. A chest that turned over in the very picture its motion is learned in no longer spins on for seconds. Riding is the same to the bit. It waits for
     `claude/getting-up-clean`.
   - **25 December, 08:33 UTC: the repairs of getting up, of the falls and of the head are finished and accepted: `claude/getting-up-clean` d91e96e69**, four commits on the owner's build 9a9f5eccc (2b27fbb64 the late picture, e37b11d36 toes, palms and knees, a64bbc3a7 leaving the board, d91e96e69
     the head); the parts alone on `claude/toes-clear` 718c98a54; numbers in `docs/research/new-rider/human-movement/README.md` on `claude/human-moves` f6d0105f9. 230 ways up, skin against the DRAWN board, cm, today and new: palms in the board, middle and worst, 0.9 / 1.4 and 0.4 / 0.6, over 1 cm in
     120 and 0, floating over 1 cm under weight 230 and 0 (highest 4.1 and 0.3); toes 3.7 / 57.7 and 0.5 / 58.7, over 1 cm 230 and 14 (all 14 on two starts where the wave throws the board); knees 9.4 and 1.6 at most, 110 and 10. A late picture that throws a hand off: 25 and 4 of 972. 49 falls: 3.13
     and 0.70 s with the hips more than 30 cm from the surfer's own. The head's largest step 179 and 37 degrees. Types clean, 705 rig tests; with the rows forced on the same names fail as in the owner's build. The ride itself is the same; the first second after the stand is drawn differently by 9 mm
     at most.
   - **The next version for the owner is joined and being tested (08:47 UTC, local a19dee306):** d91e96e69, no mist from a board that lost its surfer (`claude/fall-mist` db2644b6c), the hair's own colour under water (it was drawn white; the see-through layer now reads the colour a material names),
     and the steady camera at a fall as an off switch (`?fallView=steady`). It goes into the owner's build only at their word.
   - **25 December, 09:15 UTC: the next version of the owner's build is put together (local, a19dee306 on 9a9f5eccc) and nearly through its checks.** In it: `claude/getting-up-clean` d91e96e69 (late picture, toes, palms and knees, leaving the board, the head), the cure of the lilac cloud
     (db2644b6c), the hair's colour under water and the steady camera at a fall (`?fallView=steady`, off by default). Checked with the switches off: types clean, all 230 test files that see the change (2,706 tests pass, the 2 expected fails as before); the owner's address opens on Small, Practice,
     Medium, Big and the walk at 0.99 to 1.00 of real time without an error; 78 changes in Settings, none bad; two falls filmed in the running game. Still riding: the comparison with today's rides (444 and 1,727 lines, the same expected). It goes to the owner as one picture and one question; no new
     switch in the address.
   - **25 December, 09:27 UTC: the next version (a19dee306) has passed every check.** The comparison with today's rides: 444 of 444 and 1,727 of 1,727 lines the same. The question is with the owner, with one picture (hands, toes, the lilac cloud; today left, new right). At a yes it goes in with the
     address unchanged.
   - **25 December, 10:28 UTC: the owner said "Yes, the repairs", and the next version is in their game since 10:29 UTC** (`claude/ride-look-legs` a19dee306; before it 9a9f5eccc). In it: the repairs of getting up (hands, toes, knees against the drawn board), the late picture, the drawn body when the
     nose goes under, the head after a fall, no mist from a riderless board, the hair's colour under water, the steady camera (item 46). The ride is the same to the last digit. Main not asked.
   - **25 December, 18:40 UTC: the owner's build is e150d832e**, the version described in item 38. Next in line for it, each only at the owner's word after a film: the splash (item 42, joined with e150d832e, row Off / Less / Full), the new fall (46), the steep wall (36), the new surfers (48).
   - **05:05 UTC, 26 December: THE OWNER’S BUILD IS `claude/ride-look-legs` a553098f2** (e150d832e + the new fall 23e4ea53c + the new duck dive 64e6e5b68, at the owner’s two yeses of 25 December, ~22:43 UTC; also in it, switched off: the steep wall f574216b0 and the clean mist 3a21ab5a3). The
     address grows by `&fallUp=on&fallBody=muscles&duckDrawn=trail` to 58 switches. Without a switch: whoever climbs from the water onto the board always swings the legs over. Checked on the exact commit: 370 test files, 88 sea tests, 444 and 1,727 comparison lines the same, the game’s pages at High
     and Low, the rows, falls, the dive and 78 changes of the settings. `main` was not asked and stays 287dcba17. On a full computer the Small waves’ sea can fall to 0.66 to 0.80 of its pace, in this version and in the one before; to be read on a quiet computer.
   - **10:38 UTC, 26 December: the owner’s build is c0b697233,** at the owner’s "Yes" of about 10:13 UTC to “three-small-repairs-today-and-new”. New in it: thin mist in place of the round white balls behind the waves (`sprayMist=thin`), skin and suit in their own colours under water
     (`limbLight=once`), and a board drawn in step with the water, so that it no longer lies too deep on a steep face (`boardStep=water`). The address grows by these three to 61 switches. The ride is the same to the last digit. Checked on the exact commit: every test file, 88 sea tests, the
     comparison lines, the pages at High and Low, the rows, the walk through the settings; from the game’s own folder Medium’s sea ran at 0.981 and Big’s at 0.999 of real time. `main` was not asked and stays 287dcba17.
   - **17:00 UTC, 26 December: the owner’s build is ebcb99a7c,** at the owner’s word of 16:32 UTC, 26 December (“for all the things waiting for me question - go with recommended for all of them”) and the yes of 25 December to the steep wall. New in it: the steep wall on the Canyon (item 36;
     `canyonFace=steep&steepPace=half`), the other computer’s savings and its lighter sea step (item 47, no switch), the groove on the wall without light on its edges (item 42). The address grows by the wall’s two switches to 63. Checked on the exact commit: the whole test suite (541 files, 5,794
     tests), 88 sea tests on the same sea, 444 and 1,727 comparison lines the same as before, the pages at High and Low, the rows, a fall, the dive, 78 changes in the settings; from the game’s own folder Medium’s sea ran at 1.000 and Big’s at 1.000 of real time. `main` was not asked and stays
     287dcba17.
   - **Main holds the owner’s game since 17:47 UTC, 26 December** (5844e8fac, before 287dcba17), at the owner’s “Yes, update main” (17:12 UTC). They had opened main and seen the water of 23 December. It is the build ebcb99a7c, byte for byte, plus one step: **the game plays its own switches without a
     long address.** They stand in `index.html` (`breakline-switches`) and `gameSearch()` in `src/devTools.ts` reads them when the address names none. An address with any word other than `room`, `sound`, `muted`, `graphics`, `glow`, `shadows`, `diagnostics` or `perfLog` is played as written;
     `?plain` is the game without a single switch. Workers, scripts and tests have no page, so for them nothing changes. The new water shows on the Canyon only; the other beaches and online rooms keep the older water. Checked: 580 test files, 5,796 tests passed, none failed; the built game from the
     bare address on every beach, on the Canyon in three sizes, on the walk, and in one online room (sea 0.994 to 1.001 of real time, no word in the console). A switch that goes into the owner’s game later has to go into that line too when main follows. Main still moves only at the owner’s word.
   - **21:14 UTC, 26 December: the owner’s build is 4f996e0ca,** at the yes of 16:32 UTC to the splash and to the old foam front (items 42, 31). New in it: the splash (`boardSplash=engine`, the 64th switch), the old front kept far, the repair of the flickering wall (item 36), the other computer’s
     second package (item 47, no switch) and the page’s own switches from `main` (5844e8fac). `src/physics` is unchanged. Checked: the whole test suite (550 files, 5,876 tests) and the long sea test (88 of 88) on ab20c87aa, and after it the tests of the files that changed; two rides on today’s
     address (1,438 and 1,095 lines the same with the splash on), the comparison rides, the pages at High and Low, the rows, a fall, the dive, paddling close up, the settings walk, the built game from its bare address on every beach and in one online room. by turns twice, share of the full width on
     the ride and at a crest: today 0.94/0.54 and 0.95/0.65, next 0.95/0.64 and 0.95/0.64, sea 1.000
   - **Main follows the owner’s game from now on** (the owner, 26 December, about 21:17 UTC, to the question “Shall the main version follow your game from now on, each time a new version goes in?”: “Yes, always”). Each version that goes into the owner’s game goes to `main` in the same go, as the
     same commit, after the same tests and a look at the finished build from its bare address; nobody asks again. Nothing else changes `main`: a change that is not in the owner’s game still needs their word. **`main` is 4f996e0ca since 21:18 UTC, 26 December** (straight on from 5844e8fac, 41
     commits: the splash, the old foam front only far away, the wall’s flicker repaired, the programs ready behind the loading picture); its page brings 64 switches.
   - **21:32 UTC, 26 December: the owner’s build is c6440fe61, and `main` is the same commit,** at the owner’s “Yes, plain” (about 21:31 UTC) to the picture “labels-with-and-without-blur” and the question “Shall the labels over the game lose their blurred glass?”. It is 4f996e0ca plus one change in
     `src/ui/ui.css` and its test `src/ui/plainLabels.test.ts` (the other computer’s 2aec6e42d): the hint, the stance box, the pause button, the coach, the beach hint, the notice, the end card, the telemetry, the name tags and the online notices stand on a plain, slightly darker ground without
     `backdrop-filter`; the menus, their panels and the Wave Lab keep their blur. The address keeps its 64 switches. Checked before the question, on this commit: types, the 56 tests of the page’s look, the built game from its bare address in every size of the Canyon, on the pool and on the walk, and
     one online room.
   - **27 December, 00:41 UTC: fe9f12668 is the owner’s game, `main`, `claude/next-build` and `claude/next-splash`.** The owner on 26 December, 23:22 UTC: “you have 2 more hours of work, then i need to stop. Probably try to merge everything. And skip the snap for now”. So all finished pieces are in
     one version (branch `claude/one-version`): the four old beaches out of the code (item 53), the real FPS in the telemetry (off by default), the five new surfers (item 48), the pool tube’s new water (item 31), Medium’s ocean (item 40), and the third and fourth packages of savings from the other
     computer (item 47). `index.html` names 69 switches: the 64 of before and `surfers=new mediumLight=on lightThrift=all steadyMedium=on poolSea=new`.
   - **Checked before it went in:** Whole suite on this commit 599 files, 6,060 tests passed and none failed; the long sea test 79 of 79; 78 changes of settings during a ride without a fault; looks from the bare address on High, Medium and Low, in both pool waves, on the sand and in one online room.
     The rides are the same: two seas (Big sea 1, Medium sea 2), 2,533 lines, line by line, on 2a914ba07 with the new switches; after that only drawing changed. On this Mac, Big waves, a surfer standing, goal 60, one reading each with nothing else of ours running (00:37 to 00:41 UTC): High 59.7
     pictures a second at full width on the ride and 59.3 at 94 % of the width at a breaking wave (the evening before 95 and 74 to 77 %), Medium 60.0 at full width at both, the sea at 1.00.
   - **Left out on purpose, all in the code or on their branches, off:** the snap (item 38), `foamPile=two` (film and question to come), `foamPace=picture` and `snapshotPace=once` (the owner is asked on the other computer), `autoThirty`, `guardFind=quick`, `steepPace=face`, the living body, the wet
     look, `grooveWall=broken`.
36. **The Canyon: straight waves, then a bigger reef with a very steep part that forms a tube** (2026-12-23, about 12:24 and 12:32 UTC, direct
    in the orchestration's session).
   - **The owner's words, with [this video](https://www.youtube.com/shorts/9OIwvwxDMjg) (clip 51):** "Plus I would like for Canyon wave with
     foam and steepness to look like that". Then: "I also want to change the beach wave pattern of Canyon, I told you before that I want the
     wave straight parallel to the beach but i was forming with a rounded part. show me a overhead shot, I want to see the waves, then I want
     to expand the reef are so I could make a tube after. I want the Canyon to have a very step section that form into a tube in the reef".
   - **What it settles:** the order is straight waves over the whole map, then the bigger reef, then the very steep part, then the tube on it.
     The Canyon's reef tube is open again; it had been closed until the owner asked. A narrower swell is allowed. The video is the measure for
     steepness and foam.
   - **What was found:** the waves come in straight and the sandbars bend them. Over the whole map a crest is 21 to 30 m out of line at 60 m
     from the beach (middle value; Big and Medium, two seas each), and one wave 60 m. The reef is 48 m wide. The coordinator had called the
     December wave nearly straight; that looked at one part of the map only.
   - **What it doesn't settle:** nothing changes in the owner's game or in main before the owner has seen the new wave from above and said yes.
   - **First screens (13:19 UTC, the water alone, no reef yet):** with a level terrace and a narrow swell a Medium crest is 7 m out of line at 60 m from
     the beach, today's 24. Shown to the owner as a first look. The wave still loses half its height over 120 m of ride.
   - **Dispatched about 12:53:** the water-physics advisor on `claude/canyon-reef` (Opus 5.6, xhigh), first the straight waves and the reef's
     place, then the steep part and the tube.
   - **The order since 13:26 UTC** (item 38): the steep part comes before the tube, and it is what the owner wants from the video.
   - **First drawing of the steep part** (13:44 UTC, from numbers only, shown to the owner beside their picture): 2.4 m high, about 80° at the top beside
     the white water, 73° three metres along, 56° at six, the sea's own 21° at fourteen; gentle at the foot. Nobody has ridden it, nothing is in the game.
   - **The design of the straight waves and the reef** (14:01 UTC, [`DESIGN.md`](https://github.com/vice7770/surfing-game/blob/claude/canyon-reef/docs/research/canyon-reef-2026-12-23/DESIGN.md)
     on `claude/canyon-reef`, measured in the game's own water, not ridden): a floor that is the same all along the beach, a straight swell, one place where the wave starts to
     break, white that runs along it at a set pace, and a slanted reef 135 m long (today 48 m of shallow water). The whole line bends 6 to 11 m at 60 to 100 m from the beach on
     Medium and Big, today 13 to 30.
   - **Chosen by the coordinator** (14:05 UTC): the narrow swell (6000), a floor that follows the size of the day, and the map turned round, so that the wave runs to the surfer's
     right as in the owner's video. The picture from above went to the owner at 14:04.
   - **The owner's word** (about 14:20 UTC), to "Are these the straight waves you mean?": "use recommended", which was "Yes, like this". So the shape is settled: straight over the
     whole beach, the reef 135 m long, the wave running to the surfer's right. It goes into their game only after a film from above in the game itself and their word on that.
   - **Being built** as `?canyonLine=reef` on `claude/canyon-straight` (Opus 5.6, xhigh); the steep part on the reef is being designed at the same time.
   - **Step A is done** (14:42 UTC, 426b9cb3e, on the processor, seed 1): the whole line bends 6 m at 100 m from the beach on Medium and 6.5 m on Big (today 18 and 20), 10.5 and 10 m at 60 m (today 25 and 20). The
     white runs 80 m or more on 5 of 8 waves on Medium and 4 of 11 on Big (today none), 130 and 200 m at most (today 45 and 60). Next: the graphics card, off means off to the bit, ten waves a size, a film from above in the game.
   - **The steep part is designed** (15:03 UTC, [`STEEP.md`](https://github.com/vice7770/surfing-game/blob/claude/canyon-reef/docs/research/canyon-reef-2026-12-23/STEEP.md), `claude/canyon-reef` 2293c0abe, a trial on recorded
     seas): beside the foam the face stands 31 / 55 / 74° in its low, middle and top third and 79° at its steepest, 4 m ahead 24 / 45 / 63°, 8 m ahead 15 / 27 / 34°. It comes in over 2.5 s and lasts 10 s on
     Medium and 13 s on Big. The waves beside the foam are 1.3 and 1.9 m high, in the video 2.4 to 2.9. Decided at review: each part of the wave opens by its place over the reef and no longer by a clock (6 m over the edge on
     Practice and Medium, 10 m on Big), because then three waves in place of one get the whole shape. Being built as `?canyonFace=steep` on `claude/canyon-steep` (Opus 5.6, xhigh): the map and the drawn strip first; the board on it
     comes after that.
   - **The line in place of the clock** (15:27 UTC, `claude/canyon-straight` 70490e9ce): no wave breaks seaward of one line on the map, 6 m over the reef's edge on Practice and Medium, 10 m on Big. On the first Medium and the first Big sea 3 of
     3 waves run 0 to 10 m over the edge along the whole reef (with the clock 0 of 1 and 0 of 3); the bend stays 6 m at 100 m from the beach and 10 m at 60 m. Two more seas and Practice are running.
   - **The steep part is drawn** (16:05 UTC, `claude/canyon-steep` 2d818be3c, the graphics card; first picture with the owner 16:07). At its steepest beside the foam 79° on Medium and Big, 4 m ahead 66 and 70°; whole for 9 to 14 s on the main wave of five seas. Low waves (1.2 to
     1.6 m on Big seed 3) stay whole only 2 to 4 s and may stay as they are. Still open: the check that nothing changes with the switch off, the strip in motion, a seam behind the white (changed, not yet seen), the almost black underside of the lip and the thin white beside
     the wall (both with the foam engine).
   - **Decided at review** (16:15 UTC): a wave of 1.2 m or less gets a top of 65°, one of 1.8 m or more 80°, a line between, because Medium's foot is too tight for a board (radius 0.94 m, with 65° 1.31 m). Small days therefore get a less steep part. **The board on it** starts with
     a class that works without the sea (`src/physics/SteepPatch.ts`, one recorded Big and one Medium wave), so that the riding tests of item 38 can use the real shape at once. Its slope comes from the drawn surface itself, and a mass without friction must keep its speed and height within 2 % on the wall.
   - **What the board needs from the steep part** (from item 38's test, given to its builder 15:27 UTC): a foot that bends evenly with a radius of about 2 m or more, 60° within 2 to 4 m of the foam, and foam that runs nearer 6 than 7.5 m/s.
   - **How many waves the straight Canyon gives** (16:56 UTC, its builder's count, seed 1, eleven periods, the same inputs on both maps; not counted again yet): Medium today 3 surfers on their feet in 11 waves, new map 5 in 9 (start x 105, 215 m out) and up to 7 in 10 from other starts. Big today 5 waves lift the surfer and 4
     get to their feet of 12, new map 5 and 3 (2 to 4 by start): more fall while getting up, because the water under them is 20 to 31° steep there, against 15 to 20° today. Being tried: a start further out on Big, and whether the rule that holds a wave whole is what steepens it there. **The map goes into the
     owner's game only when at least as many surfers get to their feet as today on Medium and on Big**, after the film from above and their word.
   - **The steep part in motion** (16:39 UTC report, looked at 16:47): the wall stands and runs; two faults found and one of them cured by its builder (a small second wall at its foot), one open (it lies down for half a second at 58.5 s); at 62.8 s its front end draws a swirl on the water. Next its board surface as a class without the sea.
   - **The film from above, in the game itself** (17:21 UTC, build 70490e9ce, the owner's whole address, Medium and Big, 26 s each, today beside new; looked at and with the owner 17:23): the lines are straight from side to side on both sizes, the white follows the slanted reef to its end; today's map bends them round the channel and
     breaks them in two halves. **Asked with it:** may the map go into their game once as many surfers get up on Big as today. Decided at review: the white must not end in a ruler-straight cut on the side of the start (x 144); it frays, at most 25 m to that side, differently from wave to wave, never like a second breaking side. Later the reef's
     colour gets an uneven edge.
   - **Starts further out on Big** (17:36 UTC, its builder's count, seed 1, eleven periods; today's and the 215 m rows counted again at review, the same): from 235 m out 3 of 12 waves give a surfer on their feet (today 4 of 12), and the water under the waiting surfer is as steep as today (19.5° in the middle, today 18.8; from 215 m 25.5). **Decided: 235 m on
     Big, 215 m on Medium.** Seed 2 on both maps is queued; the line counts over all seeds.
   - **The steep part can be ridden without the sea** (step 3a accepted 17:35 UTC, `claude/canyon-steep` 978944fa6): `src/dev/steepWave.ts` plays one recorded Big wave and one Medium wave as an ordinary `SurfWater`, also as they will be a moment later, for a surfer who looks ahead. Measured again at review: Big 75 to 78° beside the white for six seconds and
     more, 1.7 to 2.1 m high, its foot bends with a radius of 2.0 to 2.4 m; Medium 62 to 68°, 1.1 to 1.4 m; what the board feels is what is drawn, within a degree. Found through it and cured: a crease 4 cm high along the wall's top. For 3b (the same in the sea): the wall's own changes give or take 13 % of a rider's energy on Big, a step of 2.4° where the strip
     fades in, 12 to 14 µs a question. The dip at 58.5 s was only there with a short address.
   - **The owner's yes, 17:40 UTC: "Yes, when it passes"** (to "Put the straight waves in your game once surfers get up on Big waves as often as today?", with the film from above). So `canyonLine=reef` goes into the owner's build without another question as soon as, counted over all seeds, at least as many surfers get to their feet as today on Medium and on Big, the right end of the white
     frays in place of the straight cut, and the build's own tests pass. Main is not asked. The steep part and the tube are asked for on their own, each with a film.
   - **The end of the white frays now** (18:12 UTC, `claude/canyon-straight` e07b342f0 on top of 1e1007843, looked at on twelve pictures from above, six on each size): each wave's white ends a few metres apart behind the start, at most 25 m past it, in place of one ruler's edge down the map. The surfer starts at x 105, 215 m out up to Medium and 235 m on Big.
     **Why Big is steep there:** the hold. Without it four of five big waves are white already at 245 m; with it they stay whole and stand 19 to 30° where the surfer waits (11 to 18° without, middle difference 11°). Letting the hold begin later wouldn't help. If Big misses the owner's line, the start patch and its line move further out on Big only; measured on the wave alone first.
     Being counted now: two more seas for each size on both maps, then Small.
   - **The steep part's end, and what comes next for it** (19:22 UTC, `claude/canyon-steep` cd73d7325 and 1a7c4f2ea, pushed; the pictures looked at): the bright crease at the wall's front end is gone. The wall used to end within 4 m where the reef ends, so its foot jumped back by 1.3 m and more a metre; now by at most 0.75. Price: the wall fades out over 20 m in place of 14, and Big's best
     wave stays whole for 12.3 s in place of 13.1. Beside the white: Medium 64°, Big 76 and 79°; 4 m ahead 50, 62 and 67° (Medium 5° less than before). The energy a rider gains and loses is the sea's own wave, not the wall. **Two marks for the wall, ordered:** it goes up as now, and once up it stays while the wave beside it still breaks (until the wave is under about two thirds of the height that
     raised it), takes at least 1.5 s to let go and doesn't come back on the same wave; on one Big wave it sank for two seconds and rose again. **Still open:** a place that jumps by 0.28 m at 64 s, the cost in the physics (about 0.9 ms a step standing, the aim is 0.3), the byte check on two seas, the merge of the fraying end. Then the film in motion for the owner.
   - **The straight waves pass on Big with the start 225 m out** (19:50 UTC, `claude/canyon-straight` ed94d86cb; three seas, counted again by the coordinator):

     | Big | Waves | Stood up on | Up after 5 s, riding straight | Up after 5 s, riding along the wave |
     | --- | --- | --- | --- | --- |
     | today | 38 | 11 | 10 | 8 |
     | 235 m out | 39 | 11 | 7 | 3 (missed) |
     | **225 m out** | 40 | 13 | 11 | 6 (accepted) |
     | 215 m out | 38 | 12 | 9 | 7 |

     Medium (215 m out), three seas on both maps: 13 of 31 waves stood up on today, 16 of 32 on the new map; after five seconds 13 up riding straight (12 before) and 5 along the wave (4 before). (The third sea was complete all along; the README on that branch still says it is not.) Riding along on Big 6 in place of 8 is within chance; the owner was told. The four that fall there stand up at 8.8 to 10.4 m/s and are kept as a case for the first turn (`docs/research/canyon-straight-2026-12-23/first-turn-rides.jsonl` on that branch).
   - **Small and Practice are counted** (builder's rides, counted again at review 21:45 UTC with today's second sea complete; seeds 1 and 2 today, seed 1 new):

     | Size, map | Waves | Stood up on | Up, riding straight | Up, riding along |
     | --- | --- | --- | --- | --- |
     | Small, today | 21 | 5 | 2.3 to 4.7 s, middle 4.0 | 2.2 to 3.1 s, middle 2.5 |
     | **Small, straight map, from x 60, 155 m out** | 12 | 8 | 2.4 to 4.5 s, middle 3.0 | 2.0 to 2.6 s, middle 2.4 |
     | Practice, today | 10 | 4 | 5.6 to 6.2 s | 4.6 to 4.8 s |
     | Practice, straight map, from x 105, 215 m out | 11 | 4 | 5.7 to 6.9 s | 2.9 to 7.2 s |

     On Small far more waves lift the surfer. The rides may be a little shorter, but with today's fifth ride (2.3 s) the difference is within chance (p 0.28 straight, 0.14 along); an earlier version of this note called it certain. Nobody stays up five seconds on Small on either map. **Accepted.** Six other starts gave shorter rides, three more lifted nobody, and Medium's place 1 of 11 waves. `canyonLine=reef` takes the place of
     `canyonLine=straight&canyonHold=on` (`canyonHold`, `canyonMiddle`, `barBreak` and `canyonPocket` are then ignored); the start goes by size, chosen before going out. Handed over at 21:42 UTC: source 8fa810b0a, notes 95f6c7abd on `claude/canyon-straight`; off is the same to the bit (`off-same.txt`: Medium and Big at the owner's address, Medium at the plain one, 60 s of sea each). On the owner's build it is `claude/ride-straight` 51d72acfa, types clean; it goes in at their standing yes when the build's tests, the two slow test files, my own same-ride check and one more comparison of the graphics card with the processor are through.
   - **The steep part is merged with the straight map** (21:42 UTC, `claude/canyon-steep` d02dce404, pushed; accepted). Medium's wall keeps its place and times. Big's main wave: whole for 12.6 s from x 50 to −44 (13.1 before), 79° beside the white. The frayed end sets a first patch of white at x 129, three seconds before the white itself starts at x 60, and the wall chased it; it now begins again where the white itself
     starts, only on a wave that never had a wall and only at x 40 or further out. One late wave on Big 3 now gets a wall it did not have. In the two recorded waves 65° reach 5.75 m ahead of the white on Big and 55° 6.0 m on Medium, half of the time. Still to come: the byte check on the merged code, the cost while the surfer stands, the film.
   - **The steep part: two marks and a longer wall** (20:06 UTC, builder's numbers; accepted). A wall that has stood whole stays until its wave is down to 0.5 of the depth and is gone at 0.4, over at least 1.5 s, once a wave: Big 3's two waves of 1.3 m keep it 12.3 and 20.6 s in place of 3.7 and 1.5, and no wave gets a wall that had none. How far it reaches ahead of the white: 65° to 5.3 to 6.5 m on Big (3.3 to 4.5 before),
     55° to 5.3 to 6.0 m on Medium (3.0 to 3.5 before). A place is that steep for 0.7 to 0.95 s before the white comes on Big, 0.9 to 1.4 s on Medium. With the switch off three seas are the same to the byte (on 1a7c4f2ea). The jump of 0.28 m was the test's own error. **Open:** its cost while the surfer stands (5 to 7 ms a step for 2,656 questions; up to 1 ms is accepted for the first rides), two limits that are not met everywhere
     (the slope near the crest, the water's speed), the merge, new recorded waves for the climbs, the film in motion.
   - **The straight waves on the owner's build (51d72acfa), my checks:** the 116 build test files pass (1,438 tests), all four sizes and the walk on the beach open without an error, card and processor agree, and with the new map switched off a ride on Medium comes out the same line for line (444
     lines). **One thing holds them back** (seen 22:10 UTC): on Small, right at the surfer's start, a strip of old foam with ruler-straight sides lay in front of the surfer in one run, and square cut-outs in the raised white beside the surfer in another. Not in every run: 31 stills over 60 s of sea
     showed none. A suspect by reading only: the drawn white remembers its reach down the face from one piece to the next. Its builder catches it in the running page; a small cure goes in with the waves, otherwise they go in with the flaw told.
   - **The strip's cause and cure** (22:50 and 22:59 UTC). A small wave breaks again only in a patch at x 55 to 66, the reef's faded end, and in the same columns all the way in, so its white and the foam behind it are 9 to 12 m wide with two straight sides. The cure is look only: the drawn white is
     torn on both sides by its own noise (it can only be drawn back). First result over 142 s of sea: the caught strip is a thin bent line, straight sides down from 12.6 to 1.2 % of the looks, but a fifth less white; asked for: at most a tenth less on Small and 3 % on Medium and Big. It runs again
     at one graphics level before it counts.
   - **A trap for every page test:** a fresh browser runs the game's own speed test, and on a full machine it sometimes picks Low: flat water, the white as plain sheets with square cut-outs, and another sea for the same seed. The cut-outs seen at review were that. Page tests now ask for
     `graphics=high`; the films and the foam's bench did already. Whether today's map has the cut-outs at Low too isn't checked; it goes to the foam work's list.
   - **The strip is cured on all four sizes** (23:31 UTC, source 30645acfc on `claude/canyon-straight`; judged on the maps from above, before over after, same seconds of the sea, High). White left: Small 8.2 % less, Practice 1.8, Medium 4.3, Big 2.2. Looks with a side straight as a ruler: Small 12.6
     to 6.3 %, Big 20.9 to 7.0 %; metres of it a look: Practice 5.1 to 4.0, Medium 8.8 to 3.5, Big 4.2 to 1.1. The long fronts, the white triangle behind them and the lace are the same; only pieces shorter than 15 m are torn. Medium is over the 3 % I had named: accepted, because the maps show that
     it is the strip itself and its short relatives. On Small the water, the breaking, the felt white and one surfer are the same to the bit with and without it. What stays: a wide field of old foam can still show one straight side.
   - **The owner's next build is put together** (23:33 UTC): their build of today, the straight waves, the new light with its row, and this cure. Its types are clean; the build's tests, one ride line by line against today's game and the look at every size in the running game follow before it goes
     in. Both have the owner's yes (17:40 and 22:13 UTC).
   - **The water at the top of the steep wall, second cut (23:48 UTC, `claude/canyon-steep` bd563355a, the reader a4c603e88):** the wall's contact speed falls no lower than 0.17 of the half height's pace (before 0.10), as the water adviser asked. Read again, m/s through the crest at 2 and 4 m from
     the white: Big 4.3 and 4.6 (before the cure 5.3 and 5.3), Medium 2.7 and 2.0 (before 3.2 and 2.9). **In the short spells alone:** Medium 1.5 at 2, 4 and 6 m (31.1 to 34.2 s of the recorded sea), Big 3.0 at 4 m (67.1 to 67.8 s). Without the switch nothing changed at 57,191 places on both waves.
   - **The recorded walls for the climbs** (Medium 27.8 to 47.0 s, Big 54.2 to 71.2 s) have the new pace written in the file's head. An older reader opens them without complaint and gives the old, faster water: use the reader of a4c603e88. The steep part is now being joined with the owner's next
     build (447e33803); a film from the surfer's place in the new light follows. The first film was not sent: from 40 m away nobody sees how steep the wall is.
   - **IN THE OWNER'S GAME since 23:57 UTC on 2026-12-23**, at their standing word of 17:40 UTC on 23 December ("Yes, when it passes"). The build is `claude/ride-look-legs` **447e33803**, straight on from d3db6830c: the straight map with its starts by size (8fa810b0a), the cure of the foam strips
     (30645acfc), and the new light (item 40). Their address changes for the first time since the slow boards: `canyonLine=reef` in place of `canyonLine=straight&canyonHold=on`, and `&waterMood=bold` at the end, 47 switches again. **With the old address the new build is their game of before, number
     for number**, so they can compare the two by the link. Main is not asked and stays 287dcba17.
   - **What was checked before it went in:** types; the 116 build test files (1,443 tests pass, 8 expected fails); one ride of eight waves on Medium at the old address, 444 of 444 lines the same as in d3db6830c; with the new map switched off Medium and Big the same to the bit over 60 s (71 lines
     each); the running game at High on all four sizes and the walk along the beach, no error; both rows in the settings. **What to tell when asked:** on Big 13 of 40 waves stood up on against 11 of 38, up after five seconds 11 and 6 (straight, along) against 10 and 8; on Small 8 of 12 against 5 of
     21. **Still to look at:** four fast first turns along the wave on Big that fall within 2 to 4 s (the surfer track has them), one straight side of a wide foam field, the square cut-outs at Low graphics (foam work's list).
   - **Early falls along the new waves (counted by the surfer track and again from the raw rides by the coordinator, 00:18 UTC on 24 December):** Medium and Big together, the owner's own start, first turn 1 s after standing, R2 held: 10 of 29 rides are down within three seconds, on the old map 3 of
     24 (Fisher 0.11, so it can be chance). In seven of the ten the same wave ridden straight lasts 4 to 8 s. Three stand up at 4.9 to 6.3 m/s on nearly flat water and fall just as early riding straight; four at 5.9 to 7.1 m/s; three at 8.8 to 10 m/s (the fourth fast one falls at 4.4 s). **Next
     round of the surfer track, from 03:06 UTC:** seas 4 to 6 on both maps, then the cause; no cure before the cause is known. A difference = chance below 0.05 or twice as many.
   - **The steep wall in the new light** (78f96853f, read by the coordinator): two cures on the strip alone, no black dashes from ripples past upright, and ripples counted by their angle in place of their slope. The picture from the surfer's place went to the owner at 00:20 UTC; the film follows.
     **Then a trial of the gentler reef** (`reefFace` 0.14 to 0.07 with `CLIMB.seaward` 24, its own switch, off by default, recordings only): Medium's wall is just too fast for the climb (item 38). Given up if Big's crest slows by less than 0.4 m/s, a wave loses more than 0.25 m, or the wall stands
     whole for under 10 s. The owner is asked with pictures before their map changes. The foam on the strip comes after it.
   - **The test wave starts on flat water with the new map (found by the groove builder, 00:30 UTC):** `TEST_WAVE_STARTS` in `src/game/testWave.ts` still holds the old map's places; with `canyonLine=reef` the wave breaks about 26 m farther out, and the surfer falls after 2.3 s. So the `tw` rows of
     `npm run report:stability` with the new address count for nothing; the organic rides take the map's own start and are right. Until starts for the new map are in (the surfer track, after 03:06 UTC), `tw` rows are ridden with the old address.
   - **The film from the surfer's place (00:41 UTC, 24 December)** shows the wall standing behind the surfer, 58 to 73° at the surfer's place for three seconds against 22 to 29° today; from 62.2 s of the sea the reef ends and both are alike. Before it goes to the owner it is cut at 62.2 s, and the
     dark band at the wall's foot loses its square notches (right half only). Rides with the switch off are the same to the bit on Big, seed 1; two more seas follow. The gentler reef has its own switch, `?reefClimb=gentle`, off by default.
   - **The notches at the wall's foot are gone (01:02 UTC, 24 December):** on the strip the light took the place the water comes from in place of the place where it is drawn; past the eye the direction turned round and jumped from one corner of the mesh to the next. One line, on the strip alone. The
     film is made again from 58.0 s of the sea. The build's 116 test files pass on the merge with 447e33803 (1cb659537, to be pushed after two more seas ridden with the switch off).
   - **The merge with the owner's build is pushed (01:22 UTC, 24 December, `claude/canyon-steep` 364bed72a).** With the steep part off the rides are the same to the bit on Big, seed 1 (55 lines, two surfers stood up) and Medium, seed 1 (54 lines, one stood up); on Medium, seed 2 nobody stood up, so
     that one speaks for the sea only. One short sea on the straight waves' map follows.
   - **What the steep part costs a surfer (quiet window, 24 December, 02:12 UTC; Big, seed 1, 797 steps with a pair of standing surfers):** the ride's step 2.26 ms on the wall, 1.06 without (+1.20 ms in the middle; 1.0 to 1.45 in eight of ten), the wave's gauge +0.31, and the wall's follower 0.59 in
     every step while the switch is on, wall near or not. Accepted was 1 ms. It goes onto the sea's step, which has little room (item 45), so it is made cheaper before the foam goes onto the wall: the follower sleeps while no front is near (at most 0.15 ms), at most 0.5 ms in all for a surfer on the
     wall, same numbers.
   - **The steep part's film is with the owner (03:13 UTC, 24 December):** Big, seed 1, 58.5 to 62.2 s of the sea, seen from the water, today (24° at its steepest) beside the steep part (64°); the surfer only stands there for size. With the switch off the merged build rides the same on the reef map
     (Medium 1, 26 s, 32 lines). **The gentler reef on Medium (recorded, `steepPace=half`) brings nothing:** through the crest at 2 / 4 / 6 m from the white 2.3 / 2.3 / 2.2 m/s against 2.7 / 2.0 / 1.5 today, the wave 1.05 m high against 1.15, the wall whole for 11.6 s against 13.3. Big decides: at
     least 0.4 m/s slower at 2 and at 4 m, at most 0.25 m lower, whole for 10 s.
   - **Where the steep wall's time goes (03:21 UTC, 24 December; profiler, Big 1, 20 to 28 s, in ms a step):** the ride 1.20 more (0.80 of it working out each new 5 cm cell), the follower 0.59 on every step also with nobody on the wall, the gauge 0.31. Aim 0.5 in all and 0.15 for the follower;
     order: follower, gauge, cells, each change side by side with the old one in the same sea. **The gentler reef on Big 1:** through the crest 3.3 m/s in place of 4.3 at 2 m from the white, 4.0 in place of 4.6 at 4 m, the wave 0.13 m lower, whole for 12.3 s against 12.5: within the limits. The next
     wave looks 0.29 m lower (first 5 s only) and is being recorded in full: more than 0.25 closes the idea.
   - **The steep wall's three savings are built, and the gentler reef is closed (`claude/canyon-steep` c79ec4e75, 05:25 UTC, 24 December).** Follower 0.32 of its old time, gauge from about 0.35 ms to about nothing over the switch off, cells about 120 places a step in place of 704. The times come
     from a full machine, so only the ratios count; the quiet number follows. The follower isn't the same digit for digit: the crest up to 9 mm off, 178 of 303,345 places get or lose their wall a step apart. The new cells miss the letter of my limits (worst place 0.80 mm and 0.87° against 0.6 and
     0.75), but in depth and tilt they are
     nearer to the exact wall than the cells accepted before (4.46 mm, 3.20°; the water's speed is off by 0.08 in place of 0.05 m/s in the usual step, 0.11 in place of 0.22 in the worst), and so are the rides on it (9 of 10 within 2.4 mm and 0.17° after 0.3 s, against 7.2 and 0.30): accepted. Rides on the wall from before these commits don't compare digit for digit. **The gentler reef**
     lowers the second and third wave of Big 1 by 0.30 and 0.28 m, more than the 0.25 m allowed; its switch is out of the code again (1cb659537 has it), the table is in the branch's README. So the steep part stays on the reef the owner has now, with the slower water of `steepPace=half`.
   - **The straight waves' papers are complete (07:38 UTC, 24 December, `claude/canyon-straight` e263b56b1):** Medium's third sea on today's map is counted in (today 31 waves, 13 stood, 12 up after 5 s straight and 4 along the wave; new 32, 16, 13, 5); the long file `SurfZoneSimulation.test.ts`
     passed whole, 111 tests, two of them run again alone after they had run out of time.
   - **Why the steep wall stayed bare under the new foam (08:53 UTC, 24 December, measured in a held page, Big seed 1, 60.5 s):** the pieces are there, 820 to 1,370 on each metre of the crest from 3 to 5 m behind the breaking point, but the drawing cuts a piece off at the water and asked for the
     sea's own height, not the steep wall's, so every piece hanging on the wall counted as under water. The cure (cut off and lit by the wall's own height) is written, local, not seen in a picture yet; it becomes a small commit of its own, so that the foam's branch can take it. In pictures of the
     same second the sliver under the lip is gone and the fountains over the crest are down from about 2 m to about 1. The follower's cheaper form on two more seas: 0.41 and 0.36 of the time, the crest within 3.4 and 28 mm where the wall stands. Why 3 to 9 % of a picture's pixels change with it is
     open (the sun's glints were a guess).
   - **The new foam on the steep wall (09:27 UTC, 24 December; first pictures, one held moment, Big seed 1 at 60.5 s, wall 2.3 m).** The wall stood bare because a piece of foam is cut off at the water, and by the sea's own height every piece that hangs on the wall was under water. The cure
     (`src/scene/foamLive/steepHeights.ts`, cd3776118 on the steep builder's local branch, read by the coordinator) asks for the height of the wall as it is drawn, in the pieces and in their light. The white now breaks down the wall from the breaking point on. Still wrong: violet and brown patches
     between the pieces 2 to 5 m behind the breaking point (cause being looked for), the pale mint patch there (the engine's fresh foam read as volume, item 31, cure on its way), and torn flakes at the lower edge (the look builder's). Not yet seen in motion, price not yet measured. Before-and-now
     picture sent to the owner at 09:32.
   - **Finer cells of the steep wall, Medium's rides (seed 1, 33 to 37 s, 82 test surfers against the exact wall):** after 0.3 s the board is 1.3 mm off in the middle and 1.5 mm in nine of ten, turned by 0.10 and 0.20 degrees; the old cells gave 1.5 and 3.8 mm, 0.42 and 1.16 degrees. Big seed 2 is
     running.
   - **The violet between the pieces on the steep wall (`claude/canyon-steep`, local 8ec0bb25c, 24 December).** The live foam's flat white there was lit by the wall's own dark slope, the pieces beside it as on level water. It is now lit half way to level (`STEEP_LIGHT.foam` 0.5 in
     `src/scene/water/steepGlsl.ts`), only with the live foam; with today's foam every program is the same to the byte. Accepted by eye from the water. In a still from in front of the surfer brown streaks and small violet spots are left in the upper part of the white, 1 to 5 m behind the breaking
     point (seen by the coordinator at 10:02 UTC); being looked at.
   - **The wall's brown and violet are cured at their cause, 10:21 UTC** (local, on the steep strip's branch): on the wall the flat white follows the live pieces' own light law by the wall's slope, and the share of foam in the light is told by green alone there (`steepLace.ts`). Accepted by eye in
     two views. The wall's height costs the pieces and the light about 0.17 ms a picture together (the two drawn alone, 300 rounds in turns). Big seed 2's rides with the finer cells: 2.0 mm in the middle, 5.1 in nine of ten, before 3.3 and 7.9.
   - **The pale green patch on the steep wall is cured (seen by the coordinator, 17:06 UTC, 24 December):** with the light's cure 220f3482c taken in, pale green points in the wall's part of the picture 4.24 % to 0.04 (Big, 60.5 s, from the water). The first four seconds in motion (58 to 62 s): the
     white comes down the wall and does not hang like a curtain. Two faults before Medium: the white's far end runs along as a corner from 59.1 to 59.6 s, and a pale glow flashes ahead of it for three pictures (59.63 to 59.70 s, cause not known). The long wave-zone tests on the builder's branch: 106
     passed, 5 Padang tests left out.
   - **Standstill, 24 December:** no network from about 11:43 to 17:03 UTC, and the Mac slept with an empty battery from 13:38 to 16:15 UTC. All builders were started again at 17:04 UTC. Since then at most 8 game processes in all (3 pages, 5 rides), because the owner uses the computer; the night's
     12 are over.
   - **Medium's flat front, first answer (24 December, about 18:05 UTC).** It is the level floor just inside the terrace's outer edge: 1:25 up to 2.6 m deep at 215 m out, then nearly level. In a strip of sea 48 m wide, three seeds, 13 waves over 1.2 m, the steepest metre of the front where the
     surfer stands (195 m out): 18.3 degrees today, under 16 in 5 of 13; with an outside slope of 1:40 up to 2.1 m deep at 195 m it is 21.3, under 16 in 1 of 13. One price so far: 7 % less height 150 m out (1.56 instead of 1.67 m). Riding now: six more seas, a version that keeps the height, where
     the white starts and how strong it is, and Small and Practice, which share Medium's floor. Nothing is built before the owner has seen it.
   - **The very steep part's foam** is pushed up to abeb82bbc. The pale flash in front of the white: `SpillingCurl.airShare` draws no bubbles where the lip is young; under the wall that lip comes and goes, so for three pictures the sea's old bubbles shone through. With the live foam the wall's own
     fronts now say when the lip has landed. Both cures (this and the end of the white) are local, 2ed7c92d3 and 2ca72940b, until I have looked at the new film.
   - **The steep part in motion with the new foam (24 December, 18:19 UTC, `claude/canyon-steep` 31071d6ff):** Big, sea 1, 58 to 62 s, today's foam beside the new one, from the surfer's place and from the water; sent to the owner at 18:36 UTC, no word yet. The flash and the dark gap are gone in the
     new foam. A few drops ran ahead of the white because thirteen metres of the lip landed 0.02 to 0.08 s after they formed; cured with the crest's real height (local until its film). Next: one film of four moments (Big 1, Big 2 twice, Medium 1), only the new foam.
   - **Four more moments of the steep part with the new foam (24 December, 18:56 UTC):** Medium, sea 1 is clean. Big, sea 1, 59.2 to 59.7 s: loose drops still run ahead of the white. Big, sea 2, 89.3 to 90 s: a pale wedge with sharp edges grows on the wall beside the white. What draws each is looked
     for on two held pages; then one film of four moments.
   - **Medium's flat front, the answer (24 December, 19:32 UTC, strip of the straight map 48 m wide, seas 1 to 9, 35 waves of 1.2 m or more, nothing ridden):** today the bed climbs 1:25 to 2.6 m deep at 215 m out, then is nearly level, and the front stops steepening there; the surfer stands up at
     195 m. A climb of 1:40 up to 2.1 m deep at 195 m (1.7 m at 50 m out as today) makes the front at the stand 2.6 degrees steeper (middle 18.5, now 21.1; every one of the 35 waves), and fronts under 16 degrees go from 11 to 3 of 35. The white starts in the same place (212 and 211 m out) and is
     stronger right behind the stand (0.64, now 0.84 of 1). The unbroken wave is 3.6 percent lower at 150 m and 7 percent at 110 m. Practice and Small share the floor: 2.8 and 2.0 degrees steeper.
   - **Decided (19:39 UTC): it is built behind `?canyonFloor=climb`, off by default (`claude/canyon-floor`)**, for Small, Practice and Medium; Big keeps its floor to the bit. Then the whole map (line, start of the white, reef), then seas 1 to 9 on Medium from the owner's start with the surfer
     track's own hands, against its 11 of 53 down early. Falls by white water are counted apart, because the white behind the stand gets stronger. If early falls don't drop where the front gets steeper, the flat front was only a sign and this ends. The owner sees it before anything goes into the
     game.
   - **The steep part's two faults have cures in code (19:23 UTC, local on `claude/canyon-steep`, being filmed again):** the loose drops ahead of the white came from a wave that breaks first at its foot, 3 m and more ahead of the crest, on places that did not count as the wall's (7f7badeea); the
     pale sheet with sharp edges most likely from a second wave's strip 23 m behind, which also covered the first wave (2cb609cde).
   - **The steep part's two faults are cured in the picture (24 December, 20:05 UTC, `claude/canyon-steep` f8d255d11, c0c0ad205, 4cd1a53be; diffs read, film of four moments looked at):** the wall's own places in the trough no longer throw loose drops ahead of the white, and of two strips over the
     same water the one with more of the shape draws it, so no pale sheet stands before the wall. Left: on Big sea 2 (87.9 to 88.4 s) the wall's share falls to 0.31 and comes back within half a second; how often that happens is being counted. The owner gets the film once the foam's newest looks are
     in it.
   - 2026-12-24, 20:50 UTC: **Medium's climbing sea floor is built as a switch, off by default** (`?canyonFloor=climb`, only with `canyonLine=reef`, branch `claude/canyon-floor`, not committed until seven whole test files pass). Without the switch the bed is the same to the bit. Nine runs over the
     whole map ride on the other computer (`floor.map.*`), then the rides (`floor.ride.*`); its lines are written before any ride. If the early falls don't drop where the front gets steeper, it stops.
   - The very steep part has taken in all four looks of the new foam. Four moments are filmed with it (two on Big sea 2, one on Big sea 1, one on Medium sea 1) and are being joined; the coordinator looks first, then the owner.
   - **24 December, 21:07 UTC: the film of four moments in the foam's newest look is with the owner** (Big sea 1 58-61 s, Big sea 2 83.3-86.3 s and 87-90 s, Medium sea 1 34-37 s; each from the surfer's place and from the water), with the question whether this is the steep wall they want. A fault
     that is seen in it and was told: on Big sea 2, sea time about 87.5 to 88.8 s, the wall sinks, white patches flash over it, and it stands again within about a second. Its builder looks for the cause first and counts how often the share falls under 0.6 and comes back over 0.9 within two seconds
     on Big 1-3 and Medium 1-3; then one proposal. For later: a few round dots in the air over the lip on Medium, flat old foam ahead of the wall on Big sea 1.
   - **21:35 UTC, 24 December: Medium's new floor (`?canyonFloor=climb`) on the whole map** (Medium seas 1 to 3, Practice 1, Small 1, both floors, 100 s each): the line as straight as today, the white starts in the same places and runs one way, every wave that counts meets the reef; the front 200 to
     190 m out 15.2 > 17.3, 20.2 > 22.5, 18.2 > 20.0 degrees. The cost is higher than first said: on the reef Medium's waves are 7 % lower (18 waves, 1 to 18 %) and 2 degrees flatter, the white of the largest 5.0 to 6.2 kW a metre in place of 5.9 to 8.3; Practice 8 % lower, Small 2 %. That works
     against the steep part and the tube and belongs in the owner's question. The rides (`floor.ride.*`, Medium seas 1 to 3 first) are queued on the other computer behind the rise's last seas.
   - **21:43 UTC, 24 December: why the steep wall sank in the film (cause proven on the film's own sea).** At 86.8 s white water 0.5 to 3.5 m from the wall's own crest went to an older, finished wave whose end was 56 m further on: `follow` in `src/wave/SteepFaceTracker.ts` asks the oldest wave
     first, and a wave holds white along its crest line carried on past its lanes. The wall then saw its white 23 m behind it, its pace fell from 5.7 m/s to 0 in a tenth of a second, and the rule for a white that stands still took it down; at 87.7 s it got the white back and grew again. The cure,
     tried on seven recordings: white goes first to a wave with a lane at that place, a carried-on crest is asked only where no wave has one. The film's wall then stays at 0.98 to 1.00 and falls 1.74 > 1.65 m in place of 1.31; falls that come back 3 > 1 (the one left only touches 0.60, the wave
     itself is lower there); no recording gets a new fall (white taken from a wall: see 21:53 UTC below, the zeros first written here were empty). Being built. A wall that never comes back would have ended a wave that was still 1.7 m high: dropped.
   - The film tool's sea has 24 wave parts, the game on a graphics card 64, so `Big 2` in the films of the steep part and `Big 2` in the counts are different seas. In the recordings with 64 parts (six seas, 28 to 32 s each) the fault did not show in 19 walls. After the one comparison old beside new
     the film tool goes to 64 parts.
   - **21:53 UTC, 24 December: the rule for the white, in its final form.** The first form (c0ee56770: a wave with a lane there first, the oldest among them) works as in the trial, but white is still taken from a wall for 5.0 s in the film's sea (6.9 before) and 3.4 s on Big sea 3 (3.9 before): an
     older wave with a lane of its own there, its crest mostly 8 to 13 m away. Final form, decided: among waves with a lane there the NEAREST crest gets the white, on one crest (within 3 m) the oldest; a carried-on crest only where nobody has a lane. On the seven recordings: no fall comes back in
     the film's sea any more, one wall on Big sea 3 stands whole for 7.8 s in place of 2.2 and runs to the reef's end, no new fall. Still to count: walls that begin sooner because they get white another wave left. A wave of 1.2 m or more had a place in the map all through the 178 s with 64 parts.
     Three two-minute runs on the other computer follow the sea with all three rules side by side.
   - **22:02 UTC, 24 December: the rule for the white stands as code** (f811d7233 on c0ee56770, local until its byte check without the switch is through). Old > new. In the film's sea (24 wave parts): walls that go down and come back within 3 s 3 > 0, whole walls 6 > 7 of 8; the wall of the film's
     third moment keeps a share of at least 0.98 (0.35 before) and stands 1.75 to 1.69 m high (1.33 before). On Big sea 3 a wall that ended at x -15 m (70.56 s) now ends at -48 m (75.48 s). No new fall; Medium seas 2 and 3 keep one return each, on walls that were never whole. The other direction:
     one wall begins 0.08 s sooner, on its own white. Lost: two walls on Big sea 2 begin 0.3 s later, and a half wall on Big sea 1 (share up to 0.43, 1.2 s) no longer stands.
   - **22:14 UTC, 24 December, the owner: "yes"** to "Apart from the wall that sinks for a second: is this the steep wall you want on the Canyon?", with the film of four moments (9c4149899). It settles the LOOK; it is not a word for the game. Next: the third moment filmed old beside new, the film
     tool on the game's 64 wave parts, then our surfer on the wall (the count of the 24 ways first), then the reef's tube.
   - **22:20 UTC, 24 December: the pictures of Medium's new floor are accepted** (from above at 263.05 s, from the beach at 260.4 s; a dark streak on the wave is the waiting surfer's shadow). Its cost to the eye: the stretch near the beach where the white is only pale is longer (by eye 50, 60, 0 m
     today and 80, 80, 10 m new on the third wave). The square ends and gaps in the thick white are in today's game too: each 1 m column has its own roller, born at a
    Froude number of 1.45 and let go again under 1.3 (`birthFroude2` and `shedFroude2` in `src/wave/SpillingRoller.ts`); 5 of 7 gaps fit that, two
     don't. No order: the live foam replaces that band and is to be looked at from above. Its rides are on the owner's other computer, the test files still run.
   - **22:46 UTC, 24 December: the rule for the white is pushed** (`claude/canyon-steep` 75237dd55 = f811d7233 and the owner's yes in `STEEP.md`): without the switch three whole seas are the same to the byte. The film's third moment is being filmed old beside new.
   - **22:26 UTC, 24 December: Medium's new floor is committed and pushed** (`claude/canyon-floor` b3bb995e2, `?canyonFloor=climb`, off by default, only with `?canyonLine=reef`): seven whole test files, 345 tests, clean types; not the whole suite. Joined with the owner's build it has one conflict,
     in `src/main.ts`, the list of switches online rooms leave out: keep both words. Its rides are first on the M1's list; the rule for judging them was written before they ride.
   - **22:47 UTC, 24 December: the reef's tube is being designed** (the water-physics advisor, Opus 5.6 at xhigh; card `reef-tube`). The owner, while the M1 rides: "M1 is saying that maybe tomorrow will have the runs ready, so probably some else could be done in the mid while". A design needs no
     rides: it works on recorded waves and on measured tubes. Asked: does this reef tube, on which days and how long; the shape through time; whether a surfer fits; the pace a surfer can stay in; what the board feels under an overhang; what is drawn and its price; the steps. First one sheet of
     pictures for the owner, then `TUBE.md` beside `STEEP.md`. No game code before the owner's word on the picture. The wall's approved look stays as it is outside the tube.
   - **23:14 UTC, 24 December: the third moment's wall no longer sinks.** Its builder looked at all 53 pictures from 86.8 to 88.5 s, old beside new: the wall stands in every one, and the white patches that lay on it are gone too, so they came from the sinking. **A second fault, open:** on Big sea 1,
     wave 35, the wall is whole at x 27 (100 s) and goes out at x 17 (101.7 s), in the middle of the reef, though the sea's own wave stays 2.4 to 2.8 m high. The follower's crest falls behind the real one there, from 1 m ahead to 6 m behind in 2 s, and reads 1.1 m. Counted with the older rule; 5 of
     the 7 waves of 1.6 m or more on that sea keep a whole wall for 6 s. Order: the cause first, then how often with the final rule (75237dd55), then one proposal before anything is built.
   - **Medium's new floor** (`claude/canyon-floor` b3bb995e2): source read by the coordinator, no fault found. Small wish for its next commit: the comment at `CANYON_TERRACE.climb` names 3.6 % lower waves, measured on a strip of sea without the reef; on the reef it is 7 %.
   - **23:17 UTC, 24 December: the film of the third moment, before beside now, is with the owner** (`reports/steep-wall-before-and-now-2026-12-25.mp4` and `.jpg`), without a question: the look was approved at 22:14 UTC and hasn't changed.
   - **23:26 UTC, 24 December, the reef's tube, round one of the design** (water-physics advisor): the floor climbs past 1:26 along all 100 m of edge on both sizes (Big 1:12 to 1:19, Medium 1:15 to 1:24). By the nearest lab reef (Blenkinsopp 2007) about 8 of 10 recorded Big walls and all 7 Medium
     ones plunge, very small tubes included; our own 1:9 runs gave thin, tiny tubes, so the size is open. Drawn for a 2.2 m wave: the lip falls for 0.85 s and lands 6.6 m behind the breaking point along the wave, room 0.9 to 1.05 m, width 1.5 m, shut 0.5 s after landing. The folded body (0.89 m) has
     7 to 9 cm to spare at 2.2 m, 0 to 3 at 2.0 m, none at 1.85 m: 2 of 10 Big waves, no Medium one. The tube runs at 7.3 to 7.75 m/s along the wave, 10.4 to 10.9 over the ground, faster than our surfer (7 to 9). **Decided by the coordinator:** one Basilisk run on the Canyon's own floor line before
     the owner sees the sheet; then the order of building: the lip and the tube on today's reef, afterwards a second corner from about x = 0 (edge slanted 55 degrees in place of 42) that brings the pace down to 5.1 m/s along the wave and holds a tube for about 5.5 s, each behind its own switch, the
     approved wall unchanged.
   - **23:36 UTC, 24 December: Medium's climbing floor does not pass on its first three seas and stays off** (`claude/canyon-floor` 0b72dc2dc, `docs/research/canyon-floor-2026-12-24/README.md`; Medium seas 1 to 3, all hands, three starts, today against new, lines written before the first ride). Down
     by 5 s 165 of 282 (59 %) against 173 of 252 (69 %), of these in white water 49 against 117 (at most 3 more were allowed); early falls 11 of 47 against 1 of 42, but 8 of the 11 are on waves nobody stands up on any more with the new floor. On the 12 waves ridden on both floors, the same 35
     surfers: early 3 against 1, down by 5 s 23 against 32, speed 3 s after the stand 0.84 m/s lower. Stopped by its own rule; the other 24 rides and three whole-run checks are off the M1's list. Today's sea floor stays.
   - **23:36 UTC, 24 December: why a steep wall goes out in the middle of the reef** (Big sea 1 with 64 wave parts, wave 35). A second wave, equally high, comes up 8 m behind; the follower takes the highest point within 2.5 m of where its crest is due, and that is the rear wave's slope at the
     window's rear edge, although the real crest is inside the window. In 3 s it loses 8.9 m on its own wave and the wall is let go. **One rule, allowed by the coordinator:** if the highest point is the window's rear edge and there is a real crest inside, take that crest. In a scratch copy the wall
     then stands 11.8 s in place of 1.9; Big 2 (both recordings), Big 3 and Medium 2 are the same to the bit, Big 2 at 83 to 90 s and Medium 1 at 34 to 37 s (the approved moments) as well. How often: 1 of 26 walls in eight recordings of the game's sea. Before the push: how often the rule fires and
     how high the crest it takes stands, two tests, the film's own sea, a film of wave 35 to the coordinator.
   - **23:53 UTC, 24 December, a correction to the rule for the steep wall: the first form is closed, a second one is built.** The first (take a real crest inside the window when the rear edge is highest) held only through ripples: over 6,325 readings the crest it took stood 9 mm high in the middle,
     5,790 under 5 cm, and with a least height of 1, 2 or 5 cm wave 35 is lost again. **Second form, allowed by the coordinator:** only when the highest point is the window's rear edge, that slope still climbs 4 m behind the due place, and the lane stands at over 0.8 of its own height there, it is
     another wave; the lane then keeps the highest crest inside the window or, on a flat shoulder, the place where its crest is due. Wave 35 stands 11.8 s in place of 1.9, the same with 2 cm ripples added; a lone wave stays within 0.4 m of today. Committed on the builder's side (e86818c3f, 19 tests,
     each condition taken out once makes its own test fail). A named weak place: in a sea made by hand, a wave born on a higher slope 16 m long without a trough gets no steady wall for the first seconds; today's rule fails there as well. Before the push: the byte check without the switch, the
     approved moments old beside new, a film of wave 35.
   - **00:30 UTC, 25 December, the reef's tube, the scouts of the water run** (the Canyon's own floor line for Big: 3.11 m, nearly flat to 2.79, a step up to 1.70 m, 13 m of reef top). The game's recorded wave put in as it is breaks on the shelf and reaches the step 1.1 m high, so the runs start
     from exact waves. Waves of 1.8, 1.9 and 2.07 m all stand upright on the reef top, throw a lip and trap air. The hollow at 2.07 m is about 1.4 x 0.57 m, at 1.8 m about 0.7 x 0.4; the scouts' cells are coarse, so only the full runs count (2.2 m, 1.7 m, then 2.2 m with water running back off the
     reef; one core, some hours). The game's Big wave stands 2.5 m over the low in front of it in 2.6 m of water, more than a steady wave can. **Corrected:** the reef's step is 1:7.1 along the wave's way and 1:5.3 square to the edge, not 1:9.6 and 1:7; the second corner would then need about 1:4
     square to its edge, not 1:5.5. The sheet stays with the coordinator until the 2.2 m run is measured.
   - **25 December, 01:15 UTC: the second form of the steep wall's follower loses a wall.** On the M1's long run (Big 2, 64 wave parts, from 0 s) the wall that stands over 0.9 for 15.5 s today (20 to 36.5 s) falls at 23.8 s; the next stands 8.3 s. Cause, measured on a new recording: a follower born
     in the sea's first 4 s rests at x 51 outside the reef, never stood up, and lives on the white of every passing wave; from 16 s on its lanes lie on the real wall's crest, and of two followers on one crest the older got the white. Today's version has the same leftover and survives by luck (its
     lane is 44 m off there). Gained elsewhere: Big 1 95.0 to 108.6 s with a wall, Big 3 115.5 to 115.7.
   - **Third form, ordered:** of the followers on one crest the white goes to the oldest that stands (`up` and not `letGo`), without such a one to the oldest. In ten recordings no wall is lost (tried without the `letGo` part). It is decided by the long runs of five seas from 0 to 140 s on the M1: no
     wall that stands 2 s or more today stands less than half as long, and no sea loses more than 2 s in all. Byte check without the switch: the same in all three programs.
   - **A new fault, in the older version too:** on Big 1 with 64 wave parts, 100.0 to 101.6 s, a sand-coloured gap with a dark edge runs beside the white, some 14 m behind the wall's front, where one strip ends and another follower lies on the same crest; dark blades stand at 101.7 and 102.7 s.
     Cause first, then one proposal, with a count over all recordings of places where the sea's water is cut away and no strip lies. The film of that wave does not go to the owner before it is closed.
   - **25 December, 03:20 UTC, the steep wall's second fault: a third form of the rule, and the cause of the gap.** Of the waves on one crest the white goes to the oldest that has stood whole beside it and hasn't let go since, else to the oldest (`f4e7e64ff`, not pushed). In 14 recordings (419 s)
     Big 2's wall is back (8.2 s over 0.9 of its height); 10 maps are the same to the bit as with the second form. The decision is made on five whole seas on the M1 (`walls.third.*`, 0 to 140 s, today / third form / "the one that stood up first"), because the second form had passed ten short
     recordings and lost a 15 s wall on the first whole sea. Line: no wall that stands over 0.9 for 2 s or more today stands less than half as long, no sea loses more than 2 s of wall in all.
   - **The gap in the water beside the wall** has two causes. Two steep waves close together each have their own strip of finely drawn water, and the two put the same water in places 0.6 to 0.7 m apart; and inside one strip neighbouring lanes follow different tops of a double crest (up to 5.7 m
     apart, the dark blade). Counted over the 14 recordings, today and third form: no surface at all 36.0 and 46.8 s, an edge of more than 5 cm 51.9 and 72.3 s. The seconds the owner said yes to have none, but for Big 2, where holes of up to 1.8 m lie 11 m behind the crest, outside both views.
   - **Ordered: one surface for all strips**, under the same switch: shapes that overlap are laid one on the other's result, blended where they are about equal, and the drawing, the foam and the board use the same function; of two waves on one crest the one that stood first keeps the wall, the other
     gives its share away over 0.5 s; crests of neighbouring lanes at most 1.6 m apart. A first trial on recorded maps closes every hole for about 2 % of steepness. Proofs before a push: the count (no hole, no edge over 5 cm, no ledge over 63 degrees), sand painted a loud colour and its pixels
     counted in the wall's zone, the approved seconds within 1 cm (Big 1, Medium 1) and 3 cm (Big 2), the walls on five whole seas, the same to the byte without the switch, at most 0.1 ms.
   - **25 December, 04:55 UTC, the reef's tube: today's reef makes no tube worth the name at 2.2 m.** The fine water runs are in (cells 3.6 cm). At the foot of the step the wave stands 2.17 m in 2.59 m of water, 0.84 of the depth, where a steady wave can't be over 0.83: its top crumbles first, then
     a second small lip falls. The hollow is 0.90 x 0.20 m, 0.07 square metres; the sheet had 1.80 x 0.75 and 0.95. The 1.7 m wave gives 0.43 x 0.20 m. The best on today's floor is a 2.07 m wave with 1.41 x 0.57 m, in coarse cells. None of the ten recorded Big waves holds a surfer (the sheet's shape
     gave two). The sheet is not shown to the owner. The coordinator had told them from the scouts that the reef does make a tube, only smaller than first drawn; that was corrected at 05:00 UTC.
   - **A deeper approach alone fails its rule:** 3.6 m or 4.4 m of water in front makes a bigger wave, not a hollower one. **Ordered:** up to four scouts of the same wave: A today's floor, B 3.1 m of water kept up to the step, C as B with 1.4 m of water over the reef in place of 1.7, D as B with 1.2
     m, only if C is hollower but still too small. The smallest change that passes gets one fine run. The rules were written before the runs: `docs/research/canyon-tube-2026-12-25/DECIDES.txt` with RUNS.md on `claude/canyon-tube` (690cacb04). Beside them on paper: the wall the owner said yes to, the
     straight waves, how many of ten Big waves would hold a surfer, where the white ends up, and what real reefs have. Nothing under `src/`; a change of the reef is the owner's word, with an honest picture.
   - **The steep wall's one surface for all strips is being built.** The first recording (Big 1, 106 to 134 s) has no hole, no edge and no ledge over 45 degrees. The other proofs are running, and the third form's five whole seas ride on the M1 behind the climb's rides.
   - **25 December, 06:01 UTC, the reef's tube: four coarse runs of the 2.2 m wave.** A, today's floor: the top crumbles on the step as in the fine run, hollow 0.33 by 0.25 m. B, 3.1 m of water kept up to the step and 1.70 m on top as today: the wave arrives whole (0.68 of the low water at the
     step's foot), stands upright at 2.11 m, hollow 1.52 by 0.59 m, room for the folded body (0.89 m) for 0.19 s. C, as B with 1.40 m on top: 1.69 by 0.61 m, 0.29 s. D, 1.20 m on top: 1.74 by 0.65 m, 0.26 s. By the rules written before the runs B, C and D each give a tube to see and none holds a
     surfer (0.3 s asked; C misses it by one step of the test). A shallower top makes the hollow bigger for its height, but the wave stands lower on it and the lip is thicker (0.31, 0.37, 0.45 m), so the body's room stops growing after C. **The one fine run is B, the smallest change.** Only that run
     counts for the owner.
   - **25 December, 07:12 UTC: a very small change of the reef gives a real tube; no surfer fits in it yet** (fine run, cells of 3.6 cm; `claude/canyon-tube` c5a8684f1). The approach keeps its 3.1 m of water right up to the step (0.3 m deeper than today at the middle, up to 0.48 m at the far end; corrected 07:25 UTC), the reef itself stays. The 2.2 m
     wave arrives whole (0.68 of the low water at the step's foot, today 0.84 and it crumbles), stands 2.08 m upright and throws one clean lip: hollow 1.49 by 0.59 m, lip 0.31 m thick, 0.80 s in the air, landing 1.5 m ahead of the crest. The folded surfer (0.89 m) is 1 cm short of room at best;
     scaled up, a wave of about 2.3 m would hold them for 0.3 s. Of ten recorded Big waves none stands that high (best medians 2.14 and 2.07 m).
   - **Next:** the fine run of the same floor with 1.4 m over the reef, for a wave that stands 2.1 m on it (its coarse run held the body for 0.29 s; 0.3 s asked); on paper how much lower the body would have to fold for the first floor to hold it (a lower tube stance in place of a shallower reef);
     and the floor in the game's own sea as an off switch for Big only (`?canyonReef=edge`, `edge14`, branch `claude/canyon-reef-edge`), to measure that the approved wall, the straight crests and the start stay. Then one sheet for the owner and one question: may the reef change like this.
   - **Correction, 25 December, 07:25 UTC: the new edge is up to 0.48 m deeper than today, not 0.3 m.** The 0.3 m was read in the middle of the reef (x -14). With 3.1 m of water up to the step along the whole reef the bed is deeper by 0.00 m at x 55, 0.12 at 20, 0.23 at 0, 0.31 at -14, 0.40 at -30
     and 0.48 m at -45, the reef's far end. The test in the game's own sea takes 3.1 m all along: it is the floor of the fine run at every place and the harder test for the approved wall.
   - **25 December, 07:39 UTC, on paper: the smallest change of the reef may hold a surfer after all.** In the first floor's fine outline (3.1 m of water up to the edge, reef top unchanged, wave 2.08 m) the crouched surfer fits for 0.48 s with a lean of 10 degrees into the wave, for 0.55 s with the
     head 10 cm lower; 0.3 s was asked. The body measured so far had 10 cm of hair on top: without it the upright crouch has 0.48 s. At a wave of 2.0 m the lean gives 0.29 s. The fine run with 1.4 m over the reef is still going. **The same floor in the game's own sea** is a switch now
     (`?canyonReef=edge`, off, `claude/canyon-reef-edge` 63789e0eb, 242 tests); its first five seas wait on the other computer.
   - **25 December, 08:02 UTC, quiet machine: the price of the one surface for all steep waves** (`steep-foam-3` d4e7847cb, local). Where two walls stand close together (Medium sea 3 at 33 s) the steep face costs 1.61 ms of a picture against 1.38 before, 0.23 to 0.24 ms more; at 30 s 0.09 more seen
     by the surfer; on Big sea 1 at 45 s 0.08 more. On the processor nothing to speak of (the ride's step 0.01, the gauge 0.02). The limit was 0.1 ms: passed at one of three places. Accepted (coordinator): 1.3 to 1.9 % of a picture for the seconds in which two walls meet, for water without a hole;
     at most two cheap savings are looked for after the proofs. **Still open there:** on the approved film of Big 2 a growing wall stands up to 8 cm off for its first 0.7 s; the follower's share is 0.42 instead of 0.35.
   - **25 December, 08:47 UTC: the reef's tube is answered on paper and in fine water runs (`claude/canyon-tube` 59c30146e, `docs/research/canyon-tube-2026-12-25/`).** Flat slices, one wave, judged by rules written before the runs. Today's reef: the 2.29 m wave crumbles first, hollow 0.90 x 0.20 m.
     Deep water (3.1 m) right up to the edge, 1.7 m over the reef: 2.08 m, hollow 1.49 x 0.59 m, lip 0.31 m; the folded body fits upright for 0.06 s, with a lean of 10 degrees into the wave for 0.48 s, with the head 10 cm lower for 0.55 s. **The same with 1.4 m over the reef: 2.11 m, hollow 1.87 x
     0.71 m, lip 0.43 m, the folded body upright for 0.52 s (0.3 asked), leaning 0.65 s: the first floor that holds our surfer as they are.** Each works on 2 of the ten recorded Big waves (it needs about 1.97 m). Against today the floor before the reef is 0.31 m deeper in the middle and 0.48 m at
     the far end. Limits: slices say nothing about the shape along the wave or how fast it shuts, and a wave there runs along at 7.3 to 7.75 m/s where about 5.1 can be stayed in: the bend of the edge comes after the first lip. The owner's sheet of three panels is ready and waits for the check in the
     game's own sea (`?canyonReef=edge` and `edge14` on seas 1 to 3: the approved wall, the straight crests, the start).
   - **25 December, 09:00 UTC: first readings of the two new reefs in the game's own sea (`?canyonReef=edge|edge14`, `claude/canyon-reef-edge`).** Big 1, the approved seconds 58 to 61: neither floor loses the wall, both miss the lines a little. Height 1.80 m today, 1.67 m on both (0.93; 0.95 asked);
     steepest place 0.4 to 3.1 degrees less with 1.7 m over the reef, 2.5 to 4.1 with 1.4 m; the white line 0.6 m and 3.4 m further off (2 m allowed); it stands as long as today. Big 2 with 1.7 m over the reef: the film's two waves hold every line. All the misses lie in the far half (x −7 and
     beyond): with 1.4 m the wall is 0.92 to 0.97 as high from x 50 to 0 and 0.85 to 0.88 at x −20 and −30. The rest rides on the other computer; the new floor in the near half only is a way to keep the approved half as it is.
   - **25 December, 08:47 UTC: the 8 cm of the common surface of the steep waves are explained.** Big 2, first 0.7 s of the approved film: the rule that a lane keeps its own crest and does not climb another wave's slope from behind sorts that wave's white water differently far out at 76 to 78 s, so
     its wall is about 0.1 s ahead when the film begins; from 84.2 s on it is within 3 cm. Painted sand under the water: nothing shows through in 139 pictures from above; single dots from the film's cameras stand in the same places without the wall, so they belong to the sea's own grid. The whole
     seas still count.
   - **25 December, 09:50 UTC: the two new reefs beside today's in the game's own sea** (`claude/canyon-reef-edge`, films' sea; the approved moments are complete, the rest rides). Height of the wall at the white against today / largest change of the steepest place / shift of the white (asked: 0.95 /
     2 degrees / 2 m). With 1.7 m over the reef: near half 1.00 to 1.02 / 0 to 1.2 / 0.1 to 1.0 m, all inside; far half 0.93 / 3.1 / 0.6 m (Big 1), 1.01 / 0.5 / 1.9 m, 0.91 / 1.0 / 1.4 m (an old wave). With 1.4 m over the reef both halves change: near 0.93 to 1.05 / 0.1 to 4.3 / 2.4 to 3.7 m, far
     0.85 to 0.93 / 4.1 to 6.6 / 2.2 to 3.4 m. No approved wall is lost; with 1.4 m each stands 0.92 to 1.08 as long.
   - In the game's own three Big seas with 1.7 m over the reef (about 25 waves): the wall 0.98 to 1.02 as high at every place in the middle, the crests as straight as today (nine in ten within 0.16 degrees), the height at the start within 1.3 %; one wall of 3.5 s on a small wave (1.35 m) at the far
     end is lost. With 1.4 m small waves without a wall today get one, 1.1 to 1.3 m high for 8 to 16 s, none near the start. Those seas and the rides with 1.4 m are still to come; then the owner's sheet.
   - **25 December, 11:57 UTC: neither new floor passes as written; the lip comes first, on today's reef** (`claude/canyon-reef-edge` 3dd25574f, `docs/research/canyon-reef-edge-2026-12-25/`). `edge` (3.1 m of water up to the step) misses only in the far half: Big 1 0.93 of the height and 3.1
     degrees, an old wave 0.91, one wall of 3.5 s on a small wave lost. `edge14` (1.4 m over the reef too) misses in both halves: 0.85 to 0.94 of the height, up to 6.6 degrees, the white 2.2 to 3.7 m off, one wall of 4.2 s lost, and waves of 1.1 to 1.2 m get walls too (313 s of wall for 224). No
     approved wall is lost on either; crests nine in ten within 0.16 and 0.59 degrees; the water at the start within 0.35 % and 1.13 % on caught waves. Rides at the start don't reach the reef within 8 s (nobody nearer than x 70), so they say nothing about it. Three runs of `edge14` are still out and
     can't change this.
   - **What the game's sea can't show without a lip:** a tube. Its water has one height at each place and the drawn wall stops below 80 degrees. Counted by height alone, 1 of 30 walls on `edge` is high enough for an upright surfer and 7 of 30 with a lean of 10 degrees; on `edge14` 5 of 26 (8.4 s in
     the near half, 18.4 s in the far one). **From x 55 to 30 today's floor is `edge` within 7 cm.** So the coordinator turned the order round: the lip and the hollow are built at the near end of today's reef first (design `TUBE.md`, ordered 11:56 UTC from the water-physics advisor), behind a
     switch; the owner sees a film of a real tube; only then the question whether the reef may change (`edge14`, perhaps in the near half only), with the sheet of three panels and what the approved wall loses. The bend in the edge for the pace comes last.
   - **25 December, 12:15 UTC: the design of the reef's tube is done** (`docs/research/canyon-tube-2026-12-25/TUBE.md`, `claude/canyon-tube` 47531db78). The lip of our own water runs becomes a sheet of its own on the approved steep wall, first at the near end of today's reef (x 55 to 30). One number
     decides what a wave throws, its height over the depth: nothing at 0.80, a slit from 1.05, a tube from 1.18 (2.00 m). Three big seas of 120 s hold 25 whole walls there: 7 reach a tube for half a second or more, 13 at least a slit. The lip begins at the white's leading end, is 6 to 7.5 m long,
     and the white begins where it lands; the board goes on reading the wall only, the lip strikes as moving water. Step 1 is one wave behind `?canyonTube=near` (off), after the wall and the new foam are joined. The owner's older ruling of one swept surface stays the fallback if the join between
     wall and lip shows. Not reached: more than 2 to 4 s of tube a wave, a tube on Medium, a pace slow enough to stay in.
   - **25 December, 12:15 UTC: the steep waves' one surface is accepted** (`claude/canyon-steep` 9ad419cf1): 14 recordings without a hole or an edge over 5 cm, five whole seas without a lost wall (559 s standing, 548 before), the approved seconds within 1 mm on Big 1 and Medium 1 and within 8 cm for
     0.7 s on Big 2, where my limit was 3 cm; the pictures show no difference. A new fault is being cured before the film: the map has three places, and a wall that waits for one appears in a single picture, up to 1.8 m high (seven in 420 s of Big, none on Medium; the build before has it too). Then
     the wall is joined with the new foam and filmed in the game's own sea.
   - **25 December, 14:30 UTC: the steep walls that come late, first try: Big 1 and Big 2 pass, Big 3 misses.** All eight old jumps on Big 1 and 2 (up to 1.03 m) and the one on Big 3 (1.95 m) are gone; no wall lost, no hole, nothing changed where no wave waits. On Big 3 the cure makes two jumps of
     its own (0.59 and 0.50 m): a late wall starts with a small share and is thrown out as a leftover, and two numbers on one crest swap places. **Second try ordered:** first one crest asks for one place only, then the places needed are counted over all seas. Under 1 s of a fourth wall in all of
     them: three places stay, a growing wall is judged by what it will be, and coming and leaving are limited in metres of water a step. More: a fourth place, with its price measured. Found on the way, not from the cure: one crest slides 0.59 m in a step at Big 3, 102.47 s. The join with the owner's
     game (0e655c22f) stands as dc8f8503a, to be pushed as `claude/canyon-steep-next`; without `canyonFace` three seas are the same to the byte.
   - **25 December, 14:55 UTC: three places for steep walls are enough.** Counted by the builder over five whole seas and twelve recordings (1,062 s), with the new rule that several numbers on one crest ask for one place only: a fourth wall of 0.4 or more never, of 0.25 or more for 0.03 s, a
     leftover of 0.05 or more for 10.6 s. So no fourth place is built. The slide of 0.59 m at Big 3, 102.47 s, is no fault of the cure: two crests run into one another there and change their order. The join without the cure is pushed: `claude/canyon-steep-next` dc8f8503a.
   - **Late walls, the second cure (25 December, 16:14 UTC):** committed on the wall's branch and on the join; it holds on three of four test seas and goes 0.02 m over the line of movement for 0.13 s on the fourth (Big 3); strips of exactly those moments are being drawn for the coordinator's eye.
   - **The late walls' second cure is accepted (25 December, 18:14 UTC).** Seven sheets of the moments themselves (Big 1 at 41.6 to 43.4 s, Big 3 at 100.6 to 102.67 s), today's rule above the cure: nothing jumps. One line is missed and taken as it is: Big 3 rises 0.14 m a step in place of 0.12 at
     101.45 to 101.58 s; the line was there to keep the eye from seeing a jump, and none is seen. Known small thing: at 102.47 s, where two crests cross, a thin dark line for one or two pictures, smaller than with the old rule. No third try. **Before the film one more fault is mended, behind
     `canyonFace` and only with the new foam:** where the wall has only a small share, the game's own thrown lip (`SteepLip.over`, hidden only from a share of 0.3) hangs in front of it like a pale sheet of glass with a torn edge. It has to fade, not pop. The film's today side comes from the join
     without `canyonFace`, if its pictures are the same as the owner's build.
   - **25 December, 19:08 to 19:25 UTC: the steep wall is joined with the owner's build e150d832e** (`claude/canyon-steep-next` 6567c73ca, 333 tests of the 14 concerned files pass). The glassy sheet at the lip is cured (aaa0351dd). Two soft white spots on the back of a wave (Big 3, 100.9 to 101.4 s)
     and short bright dashes in the foam are the game's own spray (`SprayPoints`, most likely its mist points), there without the wall too: a small piece of its own for later, nobody assigned. The film's stills are being recorded: today's side is the join without the wall, only if its pictures are
     the same to the byte as the owner's build at two of the film's seconds.
   - **25 December, 20:55 UTC: the film of the steep wall is with the owner, with the question whether it goes into the game** (`steep-wall-in-your-sea-2026-12-25`, today beside the wall in the owner's own sea: three Big waves, two Medium). Build: `claude/canyon-steep-next` 6567c73ca =
     `claude/canyon-steep` joined with e150d832e; address = the owner's + `&canyonFace=steep&steepPace=half`. The look has had the owner's yes since 24 December and is not asked again.
   - **Riding with the wall.** Started right beside it, 298 pairs: up on average 2.63 s with and 2.72 without on Big (124 pairs, 13 waves), 3.31 and 3.38 on Medium (174 pairs, 16 waves); down by 5 s 112 against 114 and 161 against 164; one Medium wave clearly worse (standing up on the wall itself).
     From the usual start (`wall.B1`, `wall.M1`, the hands of the new game's check on 22 waves): all 382 rides the same to the last digit, with the wall felt in the sea; the surfer never comes to it there. Counting trap: in the `steep.*` files `up` and `fell` are seconds AFTER the stand.
   - **Owed before it can go in:** `wall.B2, B3, M2, M3` and the six stability seas from the other computer; the byte check without `canyonFace` against e150d832e and the related tests on 6567c73ca; the price in a quiet window; the cause of a dark smooth stripe ahead of the board on Big 1 at 106.5 s
     (left out of the film). Small, for later: white spots and bright dashes from the game's own spray, there without the wall too.
   - **The reef's tube: step 1 has begun** (20:45 UTC; `?canyonTube=near`, off; Big 1, wave 20, 70.0 to 74.5 s; pass line in TUBE.md section 7), on a branch of its own from 6567c73ca.
   - **25 December, 21:20 UTC: the dark stripe ahead of the board has its cause: the light, not the water.** The big-wave light asks at each point whether the mirrored ray meets the wave itself, and it asks the sea's own heights, under our wall too. At the wall's end along the crest the sea's own
     face stands 0.4 to 1.0 m higher than the drawn water, so 53 to 63 % of the mirror takes the wall's dark colour. Shown by painting that part alone: it lies exactly on the stripe; switched off, the stripe is gone. Not the board's groove, not a step in the shape (the slope goes evenly from 1 to
     22° over 4 m). Seconds with a stripe of more than 1 m² from the shoulder and from the board, of the seconds with a wall: Big 1 23.2 and 8.2 of 193; Big 2 12.4 and 0.2 of 137; Big 3 14.8 and 1.0 of 172; Medium 2 6.4 and 0 of 152; Medium 3 1.8 and 0 of 127. **Correction:** the owner was told that
     today's game has a like patch at that second; that one is another patch, high on the face behind the surfer; put right at 21:10.
   - **The cure (`src/scene/water/steepGlsl.ts` only, light only):** where the wall's share is under 0.7 the water no longer mirrors that wall, from 0.9 on all is as before. By calculation Big 1 25 to 5.6 s from the shoulder, 10.4 to 4.6 s from the board. It is committed once its stills are looked
     at; it goes in together with the wall. The pool's turned ripple brings nothing visible on this wall: closed.
   - **Byte check without `canyonFace` against e150d832e:** Big 1, 45 s with a surfer, the same byte for byte; further seas run. **The lip of the reef's tube** is built behind `?canyonTube=near` (off) and comes on a branch of its own, `claude/canyon-tube-near`; its stills are owed.
   - **25 December, 21:52 to 22:14 UTC: a step in the water where two steep waves stand on one crest, found and cured** (`claude/canyon-steep-next` 21d702bec; before it a3f4cc9c8, the stripe's cure). The map lays one wave's shape on the other's, the one furthest out first, and decided that anew on
     every line across the shore: where two crests cross, the order flipped, and the water, drawn and felt, stood in a step of up to 0.47 m along the shore. Over 0.05 m: 3.2 s on Big 1, 2.4 s on Big 3 of 140 s each, none on Big 2, Medium 2 and 3. Now one order for a wave's whole length
     (`src/wave/steepOrder.ts`), given when two begin to share water, kept until they share none, read by the page, the board and the foam's line: no step over 0.01 m on any of the five; the map and the felt height are the same to the last digit everywhere else. Not in the owner's film (its Big 1
     parts run from 58.5 and 100.5 s, the step there is at 98.8 s).
   - **Still counted before the go-in:** a crest that runs in at about 19 m/s on Big 3 around 102.3 s, twice the wave's pace; older than this order. How often, how far, the tracker's fault or the sea's.
   - **A trial join of the three pieces that wait for the owner's word:** e150d832e + the new fall (41e08b407) + the duck dive (64e6e5b68) + the steep wall (21d702bec) = 9e1622005 (local, `refs/keep/join3-try`); conflicts only in `HumanoidRig.ts`, `stanceBlend.ts` and `main.ts`, types clean, its own
     451 tests pass, the whole set of 378 files runs. The wall's rides from the usual start are ridden anew from this join (`wall2.*`, twelve jobs), the older ten are off the list.
   - **25 December, 22:43 UTC: the owner says yes to the steep wall, on a condition:** "yes / make sure the wave is fixed. / in the image the wave is deformed after the surfer the wave body is different from where the surfer is standing" (their picture: Big 3, 119.4 s, from the shoulder). It goes
     into the game only once the orchestration has checked the mended wave on the five test seas.
   - **The bend, its causes and its cure (being tried).** In every wall `KEEP = 0.5` (`src/wave/SteepFaceTracker.ts`) gives only half of the water the face loses to the crest: the wall stands 1.2 to 2.3 m further from the beach than the sea's own wave beside it. On Big 3 around 102 s the tracker had
     also lost the crest, up to 9 m. Cure: the crest steps forward until the face's half height stays on the sea's line; no share for a wall more than about 1 m off its crest; a limit on the pace of the finished crest line. Lesson: a cure of the light, or of a step, is not a cure of the shape; look
     at the wave's body from the shoulder.
   - **The reef's tube waits** behind the turn of item 38, at the owner's word of 23:26 UTC. Its design is TUBE.md on `claude/canyon-tube` 47531db78.
   - **26 December: the bend beside the steep wall is CURED AND ACCEPTED** (`claude/canyon-steep-next`, code 0749d2fc4, README 38dd1ce1b; told the owner 00:36 UTC with their own picture’s moment before and now). Causes in `src/wave/SteepFaceTracker.ts`: a wall that ran on the back of its crest
     (`CLIMBS`), lanes ahead of the white that stood on the next wave (`BREAKS`), only half of the taken water put into the crest (`KEEP`), a lower second crest close ahead that the wall swallowed (`TERRACE`: no wall there); the shares now ease within 0.08 s. Seconds of 140 with a corner over 0.5 m
     per m, before → now: Big 1 22.1 → 1.2, Big 2 4.5 → 0.5, Big 3 6.1 → 0.2, Medium 2 1.1 → 0.8, Medium 3 0.1 → 0.0. The price: 8, 6, 1, 2 and 2 % less wall, and the crest runs faster than one and a half times its pace for longer (4 to 12 s → 8 to 20 s). Big 2 at 122 s stays a known weak place.
   - A second fault is cured with it (dee05dbcf): the see-through water reckoned with the sea’s height in place of the drawn wall, which drew a sand-coloured copy of the board and the legs beside the real ones. Three small faults hold nothing up and are being named: a soft dark patch and a grey
     shard beside the board (Big 3, 119.4 s), a pale striped patch behind the tail (Medium 2, 52 s).
   - **Joined for the next version:** 5b70cef30 (local, `refs/keep/goin-2`) = the owner’s build + the new fall + the new duck dive + this wall. Its last checks (comparison rides, 375 test files, the long sea test) run since 01:01 UTC; owed after them: pages, menu walk, the wall’s rides (`wall3.*`)
     and its price in a quiet window (`price3.sh`; it doesn’t measure the picture’s size).
   - **26 December, 02:45 UTC: the next version (new fall, new duck dive, steep wall on the cured wave) has PASSED its automatic checks and the running game.** Joined as 5b70cef30 on e150d832e (fall 23e4ea53c, dive 64e6e5b68, wall 0749d2fc4); address = the owner’s 55 switches +
     `fallUp=on&fallBody=muscles&duckDrawn=trail&canyonFace=steep&steepPace=half`. Comparison rides the same in 444 and 1,727 lines; 375 test files, none failed; 88 sea tests; five places at High 0.995 to 1.000 of real time, Medium and Big at Low 1.000; the walk through all settings 78 changes, none
     bad; falls, dives and rows looked at. The repair of the lone mist is joined too, switched off (023520e15). Left: the wall’s twelve rides (`wall3.*`) beside `next11.*`, its price in the quiet window, and one patch.
   - **The three small patches beside the wall are named:** the pale one (Medium 2, 52 s) is the board under water seen through it, today’s game has it too; the grey shard is the spray’s curtain, loose only because the stills page holds the sea; the soft dark one (Big 3, 119.4 to 120.2 s) is the
     mirror of the wave (`moodHidden`) on the wall’s strip where `MIRRORS` leaves it on: a one-line cure in `steepGlsl.ts` is being checked.
   - **04:17 UTC, 26 December.** The dark streak at the wall’s foot is cured (f574216b0: the strip mirrors the sky alone). The wall costs 1.4 ms a picture at its dearest place and gets a round to become cheaper (line 0.7 ms, the follower 0.35). So the new fall and the new duck dive go into the
     owner’s build before it: join a553098f2, address = the usual one with `&fallUp=on&fallBody=muscles&duckDrawn=trail`. The wall’s six check rides that are back change no ride.
   - **05:55 UTC, 26 December: THE WALL COSTS MORE THAN TOLD.** The 1.4 ms came from a page that drew the water solid. Drawn as the ride draws it, against the owner’s build of today: 3.5 ms on Medium 3 (33 s) and 4.2 ms on Big 1 (45 s), and 1.0 to 1.1 ms in every picture without a wall, because the
     sea’s programs carry its code. The cost is in hidden pixels. In work on `claude/canyon-steep-next`: the wall drawn solid and first (cd5fb7b51, local), a program of its own (after the groove’s last commit), and the old programs while no wall stands anywhere on the sea. Lines against the owner’s
     build: 2.0, 0.5 and 0.1 ms.
   - Check rides `wall3.*`: seven of twelve are back, all the same as without the wall.
   - **06:40 UTC, 26 December:** a steep wall stands somewhere on the sea in 88.5 to 97.8 % of the pictures, so programs without a wall are dropped; the line for an ordinary picture is 0.3 ms over the owner’s build. Built and being checked (local): the wall drawn solid, wave by wave (3c87d9c88), and
     programs of its own (d0d7f76ab).
   - Two faults of light at the wall, causes measured, being cured on the strip only (`claude/steep-limbs`, local): the surfer’s shadow is almost black there, for the face is turned away from the sun and gets its light through the wave; and what is seen through the water is lit twice (the green spot
     on deck and leg).
   - On the Canyon the board is drawn one step behind the water (`SnapshotTrack`); on a steep face it looks deeper than it rides. Being measured in the owner’s game first.
   - **07:21 UTC, 26 December:** the wall drawn solid, wave by wave, is accepted, code and look (`claude/canyon-steep-next` ef1a2323e; at most 101 of 2 million pixels differ over 200 pictures). Read and sound, not pushed yet: the split into two programs (135b9fe12), few triangles from 43 m on and
     none out of the picture (67eac7063). The light at the wall is cured on the strip only and accepted (`claude/steep-limbs` 2a5584bf7). Ten of twelve check rides are back, each the same with and without the wall. Left: the groove on the wall, the board drawn bent through the wall (its fin about
     100 pixels too high), one quiet reading, then as played.
   - **The owner’s other computer has a Claude coordinator of its own** with an order of 25 December, 23:30 (a steady 30 pictures a second on Medium and Low on an M1). It built a twin of the wall’s split (232eefb23, 168185bf1, 1d807a4ec) and many savings for every level. Who does what: [the note for
     both computers](2026-12-26-two-computers.md).
   - **08:01 UTC, 26 December:** the wall’s own two programs are pushed (`claude/canyon-steep-next` 8fdd1bddd). A quarter of the triangles for far walls fails its check (the crest moves by up to 82 mm, about 3 pixels at 1440 lines; the line was 1) and comes out again. **The bent tail in the film of
     the turn is the tail pad and a fin drawn in the wrong place:** what is seen through the water is lifted straight up, on the wall it has to be lifted square to the face where the line of sight leaves the water. Trial cure: 50 pixels off before, 0.05 now in the game’s camera; open is the crest’s
     rounded edge. The commit goes on this branch.
   - **`?limbLight=once`** (off; `claude/steep-limbs` 26fb2966e, read): what lies under ordinary water is lit once, not twice, so skin and red cloth no longer turn green after a fall. Its pair of pictures is ready; the owner decides.
   - **08:25 UTC, 26 December: the wave is right, the water inside its high steep walls climbs too fast.** The water adviser’s note is `docs/research/water-physics/notes/2026-12-26-wall-pace.md` (`claude/canyon-tube` 33f17cca3). The crest runs as a real one does (7.7 to 8.6 m/s); half way up the
     face the water is 1 to 2 m/s too fast wherever the crest stands more than 0.8 of the still depth above still water. **`?steepPace=face`** is being built, off: the pace is held to at most the foot’s flow plus root(g x (still depth + crest above still water)). Picture, waves, reef and tube stay
     as they are. The twelve check rides are ridden once more under it, and the owner decides with their numbers.
   - **The tail seen through the wall is cured** (b42ac491e on `claude/canyon-steep-next`, read; an ordinary ride is the same to the last pixel). **Eleven of the twelve check rides** end the same with and without the wall; Medium 2 is on the other computer.
   - **`?boardStep=water`** (off; `claude/board-step` 79e22416b on the owner’s build): today the board is drawn a sixtieth of a second behind the water. On faces of 16 to 27 degrees it stands 2 to 5 cm too deep, and in the game’s own camera both rails show as a green fringe; with the switch the
     whole board lies on the water. Its tests on that build are running; a look at it moving on a real screen is still to come.
   - **09:17 UTC, 26 December: `?steepPace=face` is built, off** (b9b77db62 on `claude/canyon-steep-next`, head 1e177dd29; read: sound). On the recorded Big wave the water climbs the wall at 0.1 / 0.3 / 0.5 / 0.7 / 0.8 / 0.9 of its height at 6.6 / 6.0 / 5.4 / 4.6 / 4.2 / 3.8 m/s with `half` and at
     5.4 / 4.7 / 3.8 / 2.7 / 1.9 / 1.0 with `face`; the adviser’s sum is 5.6 / 4.7 / 3.6 / 2.5 / 1.8 / 1.0. The pace also jumps less from step to step (at most 0.21 to 0.06 m/s on Big). `half` is the same to the last bit at 1.35 million places. On Medium’s low walls the middle change is 0.03 m/s,
     but one reading in ten near the top changes by more than 0.5.
   - **The twelve check rides can’t judge it: none of them meets a steep wall** (29 rides with `half` and with `face` end the same). In their place stand the count of 118 surfers at eight high walls (item 38) and new rides that do reach walls, on Big 3, Medium 2 and Medium 3 from starts 20, 35 and
     50 m further along, both paces (`wall4.*`, list in work). The owner was told at 09:12 UTC.
   - **Tests on 1e177dd29:** 80 files, 1,724 pass, 8 fail as expected, none fails otherwise; the long sea test runs. The far copy of the wall with a quarter of the triangles is out: it moved the crest by about 3 pixels.
   - **Three small repairs of the picture lie together on the owner’s build, off, and wait for the owner’s yes** (`claude/small-three` c0b697233; asked since 08:28 UTC with a numbered picture): `sprayMist=thin` (round white balls of mist), `limbLight=once` (skin and suit green under water),
     `boardStep=water` (the board drawn a moment behind the wave). Types clean, 246 test files pass after one line was put where a test asks for it. Before it goes in the coordinator sees number 3 moving on a quiet computer.
   - **The wall’s newest version is accepted: `claude/canyon-steep-next` 1e177dd29** (26 December, 09:30 UTC): the bent view behind the wall, the light at the wall, far walls with all their triangles, `?steepPace=face` (off). Tests: 80 files, 1,724 pass, and the long sea test 88 of 88.
   - **`?steepPace=face`**: the water up the wall runs as a real face’s does, at the foot only nearly (0.1 of the height 5.4 m/s, at 0.5 3.8, at 0.8 1.9; today 6.6, 5.4, 4.2; the adviser’s sum 5.6, 3.6, 1.8). It goes to the owner with the wall, with the count of 118 surfers and of six rides on three
     more seas that do meet walls (`wall4.*`, on the other computer). The twelve check rides can’t judge it: none of them meets a wall.
   - **Still to do before the wall goes into the game:** the board’s groove on it joined (item 42), its price on a quiet machine (`N/steep/quiet.sh`), two rides as played, the join with the owner’s build and every go-in check.
   - **The version for the owner’s game is `claude/wall-go-in` (e51646d62):** the owner’s build c0b697233, the steep wall up to 595157c94 and the board’s groove on it, nothing of the film’s. `claude/canyon-steep-next` (f6240882f) is for the film only: the groove’s branch stood on the film’s version,
     so joining it there brought all of that along (my mistake; the clean branch cures it).
   - **A black line on the crest** shows in the stills of all three film rides: 3 to 4 pixels thick, 100 to 200 long, left of the surfer, and a dotted one running down into the face. Cause (11:00 UTC, 26 December, shown by painting each water program in a colour of its own and by leaving parts out):
     the under side of the wall’s own strip at the strip’s end along the shore. There it lies over the sea’s water for half a metre, its last row 1 cm above it on purpose (2d818be3c, 23 December), and an eye that skims the crest looks in under that edge; a back face gets none of the big-wave light.
     Cure in trial: no back faces in that half metre. The film and the go-in wait for it.
   - **Still to do before the wall goes in:** the line’s cure, the page checks, the price on a quiet computer (`N/steep/quiet.sh`, frozen), two rides as played. Then the price is told and it goes in; the owner’s yes stands since 25 December.
   - **The black line on the crest is cured** (3b76b3b98, 11:38 UTC, 26 December): an eye over the water no longer sees the under side of the wall’s strip; for an eye under water it is drawn as before. Every tenth step of the film’s three rides: 45 stills with a line before, none after; without a
     wall 32 of 32 pictures are the same to the pixel. The cure is in both versions for the owner’s game: `claude/wall-go-in` 80dd4056a (the steep wall and the groove on it) and `claude/next-wall-savings` 5a4dd8952 (the same with the other computer’s three parts, only at the owner’s yes). The whole
     test suite runs on 5a4dd8952; the long sea test passed 88 of 88 on a16c2aaf8, and no file of the wave or the physics has changed since.
   - **A standstill found before the wall goes in, and cured** (the other computer, 11:30 and 11:42 UTC, 26 December): on a first visit the game there stood still for about 5 s when the first steep wave came into the picture. The wall’s two programs were made ahead only while no wall stood, and in
     the running game one stands out of view from the first picture on. The cure e0094af45 makes them beside a standing wall too. It is in both versions for the owner’s game since 12:13 UTC: `claude/wall-go-in` 4ef593190 and `claude/next-wall-savings` f0dfbe698 (types clean; 351 and 362 tests of the
     touched parts pass). Our own page checks could not show the fault: macOS keeps every finished program, so only `firsts.mjs --fresh` shows a first visit.
   - **The whole test suite passed on 5a4dd8952** (12:04 UTC, 26 December): 541 files passed, 39 left out, 5,792 tests passed, none failed.
   - **The steep wall’s price on a quiet machine** (12:15 to 12:22 UTC, 26 December; held pictures of 2560 x 1440, High, drawn the way the ride draws them, the owner’s game of today beside
     it by turns), added milliseconds a picture:

     | Place | As built | My line | With the change below |
     | --- | --- | --- | --- |
     | Medium 3, at the wall (today 9.6) | 1.73, twice | 2.0 | 1.73 |
     | Medium 3, wall 50 m off, in the picture | 0.63, twice | 0.3, missed | 0.63 |
     | Medium 3, wall out of the picture | 0.57, 0.55 | 0.3, missed | 0.33 |
     | Big 1, at the wall (today 11.4) | nothing measurable (−0.03) | 0.5 | 0.04 |
     | Big 1, wall 50 m off, in the picture | 0.69 | 0.3, missed | 0.74 |
     | Big 1, wall out of the picture | 0.40 | 0.3, missed | 0.15 |

     Following the wall costs the sea’s worker 0.67 ms a step on Medium and 0.77 on Big (my line 0.35, missed). The 3.5 to 4.2 ms at the wall and 1 ms elsewhere, told to the owner before,
     were read on a busy machine and are withdrawn; the owner has been told the new numbers.
   - **The sea’s pixels ask for no wall in a picture that holds none** (b655b1bbb, joined by hand with the black line’s cure): in both versions for the owner’s game since 12:36 UTC, 26 December: `claude/wall-go-in` 865d1b74e and `claude/next-wall-savings` d748d63e3. Every part of the sea is told
     right before it is drawn, so nothing lags a picture behind. Types clean; 228 and 240 tests of the touched parts pass. The second also holds the other computer’s 55499e680: an early end left in the calm water’s program is said once in the console and stops no game (its 674f1147f could keep a
     ride from starting).
   - **The running game read at 12:22 to 12:30 UTC, 26 December, does not count:** my command switched the picture’s savings off in both builds (`PASSES=undone` in `coord-sea.mjs`; as played it is `PASSES=in`). It is read again on the final heads: today’s game, the wall alone, the wall with the
     other computer’s savings.
   - **12:52 UTC, 26 December: the page checks of `claude/next-wall-savings` d748d63e3 with the steep wall are done, nothing is broken.** Low: Medium and Big 1.000 of real time. High: Small and Practice 1.00, Medium 0.94 on a busy computer, Big 1.00, the beach 0.99. The rows, the fall and the dive
     end clean, and every reading had the sea on the graphics card.
   - **13:16 UTC, 26 December: the running game read again, quiet, savings in** (owner’s window 2646 x 1718, High, the guard on, 30 s a place, two pages each there and back; the share of the full width it keeps): today’s game c0b697233 0.84 and 0.84 on the ride, 0.63 and 0.64 at a breaking crest;
     the steep wall alone (`claude/wall-go-in` 865d1b74e) 0.64 and 0.65, 0.51 and 0.50; the wall with the other computer’s savings (`claude/next-wall-savings` d748d63e3) 0.95 and 0.94, 0.66 and 0.64. Pictures a second 57.8 to 59.7, the sea 0.997 to 1.000 of real time. So the wall alone takes a
     quarter of the width on the ride, and with the savings the picture is sharper than today on the ride and as sharp at a crest. **The wall goes in together with the savings, once the owner has said yes to them.** Whether the
     game got softer since 25 December isn’t known: the 0.96 and 0.80 of that morning were shares of the game without the new foam, read over the first 28 seconds; these are shares of the full width after 30 seconds of settling. The next window reads 0e655c22f, e150d832e and c0b697233 one after the
     other with the same tool.
   - **26 December, 14:28 UTC: the light on the groove’s edges is off on the steep wall** (`claude/groove-edge-wall` ebcb99a7c, now the head of `claude/next-wall-savings`). After the fast turn two pale beams ran from the board up to the crest: the wall shows the groove’s edges face on. The light is
     whole up to a slope of 0.6 and gone from 1. With the wall or the groove off no program changes, and an ordinary ride before its wall is byte for byte the same in six pictures. Seen from 3 m the groove on the wall is an even dark band with a sharp left edge; it was so before.
   - **15:55 UTC, 26 December: the wall as it is played** (ebcb99a7c, High, owner’s window, the guard on, quiet, the middle of a ride, two rides each after a cold one). Medium 2, the wall beside the surfer for half of the time: 2442 and 2394 of 2646 wide (92 percent), 2249 at the least, 60 pictures
     a second, the sea at 0.994 and 0.991; the same version with the wall’s switch off: full width, 1.000. Big 3, a stretch on which no wall stands: full width and 1.000 both ways. **A first visit is worse with it** (macOS keeps no program of the game yet; one visit each): after the loading picture
     is gone the game stands still for 1.4 and 0.5 s today; with the wall 4.0 and 0.7 s on Medium (later 0.5 and 0.4), 2.6 s on Big, 1.3 s more as the first wall rises, then 0.5, 0.4 and 0.15. The cure is there: `claude/ready-programs` 91fe0d670 makes every program behind the loading picture; it is
     wanted first in the version after the wall. The whole test suite runs on ebcb99a7c since 15:57 UTC.
   - **16:26 UTC, 26 December: the whole suite passes on `claude/next-wall-savings` ebcb99a7c:** 541 test files, 5,794 tests, none failed (the long sea test passed on a16c2aaf8 with the same sea, 88 of 88). Of the wall’s twelve comparison rides eleven are back and the same as without the wall; the
     twelfth (`wall3.M2`) goes next on the other computer since 16:27 UTC. After it the version waits only for the owner’s word on the other computer’s savings and lighter sea.
   - **The steep wall is in the owner’s game since 17:00 UTC, 26 December** (ebcb99a7c, `?canyonFace=steep&steepPace=half`), together with the other computer’s savings, which pay for it: as played on Medium the picture keeps 92 percent of its width beside a wall and all of it elsewhere. Known and
     told: on the first visit of a computer the game stands still for 3 to 5 s after the loading picture (about 2 before); the cure goes into the next version. Still off: `steepPace=face`, `grooveWall=broken`. All twelve comparison rides (`wall3.*`, the last one ridden here at 16:58 UTC, 333 of 333
     the same) end as they do without the wall: today’s hands never come to its steep part.
   - **A fault in the wall as it is played, found by the other computer’s Claude at 18:50 UTC, 26 December, after the owner had asked it to look at the new water on main:** the page’s own set of arrays (`emptyLike` in `src/game/WorkerSurfZone.ts`) had no room for the wall’s lanes, so every second
     snapshot came without the wall. In those steps the drawn wall stood still, and the white, the lip, the board’s groove and the camera took the sea without a wall: the white beside the wall changed at every picture. It is in ebcb99a7c and in main 5844e8fac. The ride itself never lost the wall.
     One line mends it (`claude/wall-every-snapshot` b6d4a119c, with a test that compares the two sets by their names). Confirmed here in the finished build of main (Medium, sea second 177: 19.8 percent of the points change from picture to picture, 14.9 with the line) and joined into the next
     version (`claude/next-splash` ab20c87aa). The films and pages of the wall made here could not show it: `steepFilm.ts` writes the lanes itself, and `?inpage` has one set only. **For the wall, look at the game with its worker.**
   - **The wall’s flicker is mended in the owner’s game since 21:14 UTC, 26 December** (4f996e0ca: `emptyLike` has room for the wall’s lanes, so every snapshot brings the wall). Read as played with it: Medium 2, High, as played: 92 and 91 % of the width, least 72 % (before least 85 %), 60.0
     pictures, sea 0.997 and 1.000; without a wall 100 %; Big 3 was not a valid reading, nobody stood on the wave
37. **The roundhouse with the turn at the breaking top of the wave** (2026-12-23, about 12:24 UTC, direct in the orchestration's session).
   - **The owner's words:** "I would like you to analyze this video too [clip 51] tell me if the game supports this round ouse top of the wave
     break, that its done in the video."
   - **What it asks:** an answer, with a test in the game. The reading is on `claude/video-ref-51`
     ([the clip](https://github.com/vice7770/surfing-game/blob/claude/video-ref-51/docs/research/new-rider/3.9/video-ref-51-roundhouse-cutback.md)).
   - **The answer** (tested 13:01 to 13:08 UTC, with a film for the owner at 13:18): not yet. Of 36 starts on ten Big waves 26 turned back, 10
     turned again at the white water and 1 rode on. It took three to four times as long as in the video, and it was low in the white water, not on
     the breaking top. Numbers and hands:
     [`claude/canyon-above`](https://github.com/vice7770/surfing-game/tree/claude/canyon-above/docs/research/stability/roundhouse-2026-12-23);
     what is missing: G12 of `docs/research/movement-gaps.md`. The steep part of item 36 comes first.
   - **Set aside at 13:26 UTC,** the owner on that film: "what i want from the video is not the turn into the foam" (item 38).
   - **Medium, checked on seas 7 to 9 (the surfer track, 24 December, 17:09 UTC, `claude/stand-depth` 24104d430): the new straight waves do bring more early falls there.** All nine seas from the owner's start: 11 of 53 surfers are down early, none of 41 on the older waves (chance 0.001). 32 of the
     37 early falls come on a front under 16 degrees at the stand, where the bed is nearly level. Big shows none of it. Letting the stick and R2 go together is no cure. The owner had been told "not shown" and got the correction at 17:38 UTC. Next: the wave's builder writes half a page on which part
     of Medium's bed makes the front so flat, before anything is built; a change of the reef goes behind a switch and needs the owner's word.
38. **Straight up a steep wave with the board standing, then a sharp turn at the top** (2026-12-23, about 13:26 and 13:33 UTC, direct in the
    orchestration's session, both with the same still of clip 51 at 16.90 s).
   - **The owner's words:** "in this video, what i want from the video is not the turn into the foam. Its more the harp wave that allows the
     surfer to. have a board vertical while turn sharply like the image i posted" (harp: sharp). Then: "more on the video, I need to know if we
     have a sharp enough wave and the movement of the surfer that allows for this trick to happen. See the image how the board is standing
     pointing up, and then the surfer quickly turns . This is the answer i want, if the movement can be done if the surfer movements and wave
     steppeness allow this".
   - **What it settles:** the steep wave comes before the tube, and this turn before the roundhouse. The still is the measure: the board about
     80° up at the lip, and round in half a second.
   - **The first answer** (13:33 UTC): not today, for both reasons. The wave: 22 to 26° at its steepest on the Canyon, 48° in the Wave Pool just
     before the lip falls, 65 to 90° at the top in the video. The board pointed 15° up at most in 144 rides. The turn: about 90° in 0.7 s at best,
     with Codex's new Snap on a 35° test face; the video 180° in half a second. Numbers and the test that closes it: G13 of
     `docs/research/movement-gaps.md`.
   - **Dispatched about 13:36:** one surfer builder rides the owner's surfer on a test wave as steep as the video's, at 22, 40, 60 and 80°
     (`claude/vertical-turn`, Opus 5.6, xhigh). The wave advisor designs the steep part of the Canyon at the same time (item 36).
   - **The first set of rides doesn't count** (13:43 UTC): on the test wave the surfer also falls at 22°, where the game's surfer rides. The control has to
     ride before the steep ones say anything.
   - **The answer of the test** (14:14 UTC, with pictures for the owner; [`README.md`](https://github.com/vice7770/surfing-game/blob/claude/vertical-turn/docs/research/stability/vertical-turn/README.md)):
     not yet, and a steeper wave alone isn't enough. On an 80° wave, 1,340 searched rides: the nose 32° up at most, at the foot; none still up on the face one second after turning back.
     On 40°: the nose 21° up at most, 11 of 693 turns still up on the face after a second. Two thirds of the falls on 80° happen low, where the wall comes under a slow, upright
     surfer from the side; in one third the lean of the turn carries the body into the wave as it steepens. The real surfer brings the body out over the drop there.
   - **The fair test** (15:13 UTC, d454388c8, picture sent to the owner 15:15): the board can stand up and come round; today's surfer can't (0 of 4,440 rides past 60°). A surfer whose balance knows the wall 0.3 s ahead
     stands the board up in 186 of 2,160 rides (87° at most; the ride in the picture 78 to 80°), and falls half a second later (that fall is the test's own fault, corrected 18:26 UTC, see the end of this item). Numbers: G13 of `docs/research/movement-gaps.md`.
   - **Next:** that change on the Canyon's ordinary waves with the stability report (order 14, `claude/sees-wave`, Opus 5.6, xhigh, from 15:17 UTC), since it may help all riding; the light moment at the lip (`claude/vertical-turn`).
     Nothing goes into the ride before that.
   - **Don't expect much on the Canyon's ordinary waves** (the surfer track's count, 15:40 UTC, on 177 recorded rides with the rule worked out beside them): the quick form acts before 3 of 124 balance falls, the full one before 44, and 36 of its
     40 calls back come on a board at 5 m/s or less, where the slow-board cure asks for as much already. So the quick form is dropped there, and the test adds a surfer who keeps steering back to the wave, whom that count doesn't cover. The very steep part of
     the reef is where both forms get their real test.
   - **Closed on the Canyon's ordinary waves** (16:09 UTC, `claude/sees-wave`; Big and Medium, one sea each, eight waves, the real water 0.3 s ahead, today beside new on the same recorded water): with the full form a surfer who keeps steering falls sooner, 33 of 80 pairs shorter and 10 longer, up after five
     seconds 22 instead of 43. With the report's stick 11 of 96 are longer and 6 shorter, but the nose is 21° less far round at 4 s: the board turns down the face, which is 3.5r's fault again. In 29 of 33 shortened rides the rule leans the surfer toward the beach by 14° and the body goes on to 70.
     The switch isn't built. **The idea fails, not the way it is put on** (`claude/sees-wave` c6f09d50b): without its pace 7 longer and 22 shorter, at half strength 15 and 11 with the nose still 14° behind at 5 s. For the very steep part it needs a second half that stops the body at the new upright, may act only while the
     stick asks for the way up, and comes in with the water's sudden steepening, never with its slope. Its bench takes any surface with `sampleAt`, so the reef's steep part can be put in.
   - **The light moment at the lip** (15:38 UTC, aaa77a667): the fins turn the board, and the surfer's shoulders have to be thrown into the turn about a quarter of a second before the board goes light. Being tried on the test wave with the
     surfer who sees the wall, balance by the feet only.
   - **Counted again at review** (16:10 UTC): the closed rule's numbers are right to the pair (80 pairs: up at 5 s 43 → 22, at 8 s 21 → 9; the report's stick 96 pairs: 11 longer, 6 shorter).
   - **The whole chain can be seen four times in clip 52** (item 41): lowest point to the top in about a second, the board's swing in 0.17 to 0.3 s, one arm straight up, the hips back over the back foot on the climb.
   - **The thrown shoulders don't do it** (**not shown, corrected 18:26 UTC, see the end of this item**; 17:09 UTC, `claude/vertical-turn` b9c6e6918, README section 4; counted again at review): 9,807 rides on the test wave with a surfer who sees the wall coming, none goes up, comes round and rides down. The balance fails first, on the way up: 0.3 s before the highest nose
     the pressure is at the edge of the feet in 2,249 of 3,011 climbs, the body 0.34 m beside feet that reach 0.13 m. The throw changes the board's swing by 2° (middle of 792 pairs; on paper it was 95 to 109). Those who arrive in line with the push swing 50° in half a second in place of 7. **Next** (step 3, Opus 5.6 at max): the
     best ride our body allows with full knowledge of what comes, first on paper, then by search; if there is none, which one limit stops it. The surfer track is asked for its view of the balance on the wall.
   - **On paper our body can do it; it knows too late** (step 3 part A, 17:37 UTC, worked out on 169 of the stiff surfer's climbs past 65°, not ridden): with our feet's 13 cm, the grip and the leg's own pace and strength, a body that knows the whole path stays on 163 of them, and on 90 while pushing the board nearly as that path needs. About 0.3 s before the highest nose, with the
     water under it only at 30°, it presses the edge AWAY from the wall, so that it is already moving toward the wall when the wall comes, and its legs go from 0.60 to 0.79 m. How far ahead it has to know (12 rides so far): 0.3 s none of 12, 0.45 s 6, 0.6 s 10. The side swing adds nothing; along the board nothing is missing, the weight goes to the back foot in the last 0.2 s. The board's
     path is given there, the body didn't make it: part B has to show it in the simulation. On the Canyon's own wall (1.7 to 2.1 m) it is just enough on Big and not on Medium (worked out by hand).
   - **With the game's own ankles it still can, on paper** (18:18 UTC, worked out, nothing ridden; the ankle law checked in the code at review). Across the board the muscles shift the ankle's rest by 14.3° at most (`ANKLE_REST_RANGE`, `src/physics/AttachedRider.ts:535`), less past 48° of rail, 0.05 s late, spring 800 and damper 80, the feet's edge at 13 cm. So past about 14° of lean off the deck the feet press at the
     edge under the lean. **158 of the 169 climbs keep the body up** (163 without that limit; the other 11 miss by 5 cm in the middle), 73 within 1 cm while pushing the board nearly as its path needs (90 without). What changes is the lean: at the highest nose 7° toward the wall in the middle and 11° in nine of ten, in place of 11 and 24. No new body part is needed. It has to know the wall about **0.6 s** ahead: 0 of 20
     rides with 0.3 s, 2 with 0.45, 11 with 0.6 (the sum itself loses rides at 0.9 s, so it is repeated with a better one). Not known: what the real board answers when the push is off by a tenth of the body's weight. **Next:** the stiff surfer on the recorded Big wave of the reef's steep part, then the best paths ridden in the game's physics.
   - **The test itself threw the surfer** (18:26 UTC; found by the surfer track, which played 400 of the climbs again; the first two checked in the code at review). (1) `src/dev/knowWall.ts` took how steep from the steepest of three spots and which way from the last one, so the moment the look ahead passed the crest the surfer was told "flat": a jump of 46° in one tick, 0.27 s before the highest nose, in 400 of
     400 climbs, and the balance answered it as a shove. (2) Angles across the board are read from the level (`atan2(up·side, up.y)`, `src/physics/AttachedRider.ts:5102` and `:6712`): twice too large with the nose 60° up, 5.8 times at 80°; the ankles push falsely. (3) The fall test measures from the level heading too. (4) The feet's rule leaves the side swing out unless `bodyBank: 'hip'`. (5) The swing pushes the
     board about a level axis, so with the nose up it turns the board like a hand from outside. On today's waves (nose 15° up at most) all this is worth 4 % or less. With 1 to 4 put right 196 of the 400 climbs have weight on the feet 0.3 s after the top, in place of 46; none rides away yet, most fly out over the top.
     **What stands:** the board can do it, today's surfer never gets there, and order 14's closing on ordinary waves (its told tilt never jumps more than 3.4°). **Open again:** the surfer who sees the wall, and the thrown shoulders. **Order** (18:26 UTC, `claude/vertical-turn`): each cure in its own switch, off by default and the game the same to the bit; then the best paths ridden with them on; then the two open results
     once more. Its own paper sum agrees on 0.45 to 0.6 s of warning, and adds: go up nose first, so that the wall tilts along the feet (37.5 cm of reach in place of 13), let the stick go 0.4 to 0.5 s before the top, plan for 1.0 body weight on the feet up there.
   - **First real climb with the faults put right** (18:54 UTC, builder's own numbers, not checked at review yet): the game's own surfer stood the board up to **74°** at three quarters of the wave's height (70.9° by the test's own count), nothing pushing from outside, the feet's pressure within 9 of 13 cm, the body 6 to 10° off the deck. They did not come down the front: 0.2 to 0.4 m too close to the crest, no weight left on
     the feet, out over the top. One climb (number 18), found by a search of 77,346 steps, with the surfer knowing everything 0.7 s ahead, more than a player's surfer ever will. Fault 2 became two switches (`rollRead`, `ankleRead`); the 70° limit of fault 3 would end each of the eight best climbs, because the deck lies 75 to 90° from upright while the nose passes level on the way down. Next: byte check, commit, the
     same climb with a tighter hold on the place, and with 0.45 and 0.6 s of warning.
     **Later the same evening** (19:20 UTC, builder's numbers): 7832df50f stands, the Canyon with the switches off gives the same bytes. Of the third cure the lean along the board, read right, is what costs climbs (85 of 200 pass 60° without it, 22 with it), and why the wrong reading helps is not known. **A limit of the best climbs:** all eight turn within 1.1 m of the foam, and 0.2 to 0.5 s later the board is
     where the foam would be; the test wave has no white water. The owner wants the turn beside the foam, not into it, so climbs that turn 2 m or more from it come first, and "came down" counts only on clean wall for two seconds.
   - **What the owner's two newest clips say about it** (items 43 and 44, three readers each): the board stands about 60° up (57 to 69; in clip 54 60 to 75, one reader 73 ± 12); the turn takes 0.4 to 0.6 s, 400 to 600° a second at its quickest, 2 to 4 m ahead of the white water, which reaches the surfer about 0.9 s after the top with the nose already down; they ride on with the white around them. So the board need not pass 65°,
     and the white catching up is part of the trick. Climbs are counted past 55° and past 65° side by side, and "white water passes 0.6 s or later after the top, nose down, on the front, still up two seconds later" is the real trick.
   - **A longer search with a surfer who can't fall** (20:07 UTC, `claude/vertical-turn`, builder's numbers; the reef's recorded Big wave, 1.8 m high): coming round and then staying ahead of the white for two seconds never happens (0 of 13,471 different plans; closed). With the white passing 0.6 s or later after the top: on the wall as it is 277 of 6,940 plans past 55°, 20 past 65° and 2 past 70°; on the longer wall, one start of six searched, 50, 38 and 14 (79, 62 and 29 at first: the same plan was in the list more than once, corrected 21:05 UTC). In most of them the deck pulls the glued-on test surfer down for a moment, which nobody can do; without those 106 are left on the wall as it is and 28 on the longer one.
     **What our surfer's body lacks for these, on paper: WITHDRAWN at 21:29 UTC, see the next point** (21:05 UTC, the middle plan, and from a good to a bad one): across the deck onto the inner edge of the turn, mostly on the way down, 3.4 cm (2.5 to 5.9) on the wall as it is, and 2.5 (1.5 to 3.5) if arms and shoulders swing too, where 1 of the 106 lacks nothing; on the longer wall 8.8 and 8.2 cm, 0 of 28. So the steep plans of the longer wall ask for more than feet can give. Folding low changes nothing. **Running:** a search that only allows what our feet can reach, on both walls; then the best two (nose 56 and 58°) with the game's own surfer.
     The turn lies 3.0 to 4.7 m from the white. On paper our own body stays on the ten best of the wall as it is while its push is free; with the push the board needs it lacks 2.6 to 6.1 cm of reach (withdrawn too), in nine of ten 0.16 to 0.20 s AFTER the highest nose. That is when the clips' surfers have an arm straight up or are folded over the board. **Next:** every plan ranked by the reach it lacks, without and with the side
     swing of shoulders and hips; then the best ridden by our surfer, who knows the wall 0.7, 0.6 and 0.45 s ahead.
   - **A way that our feet can reach** (builder's numbers, told 21:29 UTC, not checked at review yet; still a test surfer who can't fall, a strip without falling water). The missing reach was the test's fault twice: the hand that holds the board was too weak for a light board, and in the older plans the whole body had to roll along with it. With the board held as stiffly as our surfer's ankles hold it and at most
     13 cm of reach, 9,183 different plans on both walls gave one find, on the wall as it is; 2,219 plans grown from it come down nose first with the white 0.6 s or later behind the top: 682 past 55°, 516 past 60°, 180 past 65°, 33 past 70° (counted from 0.7 of the wave's height up). "It exists and has room around it", not a chance. Best plan: nose 62° up at 0.71 of the height, 4.9 m from the white, pointing 141° round
     (90 = along the wave, 180 = straight up it), 6.1 m/s through the water; level after 0.25 s, 40° down after 0.32; the white passes after 0.77 s; the feet use 2 of their 13 cm. The way in: 7.8 m/s down from the crest, one hard turn at the foot with twice the body weight on the legs. **Asked at review before anything is ridden:** what turns the nose 151° in half a second, the water, the feet or the hand from
     outside; how far hips and shoulders of a body that is not held would be turned back; whether the energy closes. Then our own surfer rides the best one, with and without the side swing. The older plans 252 and 312 are dropped. The longer wall is searched from the same find.
   - **Cures 2, 4 and 5 don't help on ordinary waves** (surfer track, 19:43 UTC): after five seconds 112 of 172 surfers are up today, and 112, 111 and 113 with them; cure 2 costs the first turn 1° and the held Snap 14°. They are for the steep part only.
   - **Those turns were slides, not climbs** (its builder, 22:17 UTC, by the books asked for at review). The board does not go up the wall nose first: 0.3 s before the highest nose it points 73° off its way through the water on the wall as it is and 98° on the longer one, 0.1 s before it 133 to
     137°, so backwards. The first climbs of the study went 2, 9 and 51°, as in the clips. The plans start at 42 to 64 % of the height. So the counts told at 21:29 UTC, and the later 701 and 797 past 55°, are NOT the trick; the owner was told so at 22:20 UTC. The other books: the energy closes
     within 4 J of about 6,500; at the top the fins turn the board with 23.5 N m s and the wall's bent water with 21.8, against 8.9; the hand from outside gives nothing.
   - **Why: the wave is too fast for its height** (read from the recorded sea ten times a second, d02dce404). Big runs at 7.7 to 8.1 m/s with 1.85 m of height, and seen from the wave its water rushes through the crest at 5.3 m/s; Medium runs at 5.7 with 1.3 m, and 2.9 to 3.2 through the crest.
     Worked out: flow through the crest = √(pace² − 2 × 9.81 × height), so a pace of 6.5 gives 2.4 and 6.0 nothing. The still water under Big's crest is about 1.7 m deep; a steady wave of that height would run there at about 5.9 (worked out). So the order for the reef is "slower by the time it
     stands up", not "shallower".
   - **Now** (22:30 UTC): real climbs only (the lowest point in the lowest quarter of the wall, forward through the water until 0.15 s before the top, at most 2.1 body weights on the legs). First on the kindest wall (2.4 m, 80°, 2.4 m/s through the crest), where 102 of the study's 169 first climbs
     are real and 1 of them still gets the nose past 55°, over the back; then in small steps to Medium's and Big's own walls. Beside it the water advisor (Opus 5.6, xhigh) looks for what makes the wave so fast and what slows it by the time it stands.
   - **Two things make it so fast, measured by two builders from two sides** (22:43 and 22:44 UTC). (a) The wall's own water law takes the crest's speed of the moment for the wave's travel, so it counts the steepening as travel. Bits of water at rest, laid ahead of the foot and let run under the
     recorded wall by gravity along its surface, come through the crest at 4.3 m/s on Big (3.9 to 5.5, 85 bits) and 2.6 on Medium (1.8 to 3.2, 95 bits), where the law says 5.3 and 3.2 (`claude/vertical-turn` db2fb8b62, section D, `crest.mjs`, `bead.mjs`). (b) The shallow comes late: before the reef
     Big's crest runs at 6.1 to 7.6 m/s, right for its depth; on the reef's climb up to 7.9 to 9.5 for about a second, while the middle of the face stays at 6 to 8; behind the white 5.4 to 6.3. When the white arrives there are still 2.1 to 2.8 m of water 10 m behind the crest. The advisor weighs
     both and names what is changed first; until then nothing in the wall or the reef moves.
   - **The search so far** (22:42 UTC): 2,850 rides on two kind walls, no real climb with the nose past 55° yet, the best real one 50°. The starts are widened to the water ahead of the foot (in the clips the board comes up in about 0.2 s, in the old starts in 1 to 1.6).
   - **The water adviser's answer** (Opus 5.6, xhigh, 23:03 UTC; text `docs/research/water-physics/notes/steep-wave-pace-2026-12-23.md`, row in the consult log). Both causes are real and separate. (a) The wall's law takes the crest's own speed as the wave's travel; with the half height's travel Big
     falls from 5.3 to about 4.5 m/s of water through the crest and Medium from 3.0 to about 2.5, and the sea does not change. (b) The reef climbs too abruptly (1:7), so for about a second the crest runs forward over its own face; 1:14 takes off another 1.0 to 1.4 on Big for 0.1 to 0.2 m of height,
     and the wall's own gate must then read 24 m back. Both leave about 3.3 and 2.2, where real breakers of these heights have about 1.4 and 1.2. **Order:** (a) first, `?steepPace=half`, off by default, tested on the two recorded waves; (b) only after its numbers, and it changes the map, so the
     owner is asked before it goes near their game.
   - **The search for a real climb, first result** (23:02 UTC, the test surfer who can't fall): on Medium's own wall (2.6 m/s) 84 of 2,540 rides bring the nose past 55 degrees, 50 of them come down in front of the white. **Not the trick yet:** the board comes up along the wave with the nose at 10 to
     15 degrees, flicks to 56 to 68 at the light crest, then slides back tail first. On the kindest wall the nose rises on the wall itself to 57 degrees but comes round slowly. A climb of the clips must do three things, counted from now on at every wall: nose past 45 degrees under three quarters of
     the height, board within 45 degrees of its own way until the highest nose, 120 degrees round within 0.6 s of it. 24 long searches at the flows of (a), (b) and today go to the other computer (item 47).
   - **Counted with the strict test: 0 of 11,080 rides climb like the surfer in the clips** (23:22 UTC, the test surfer who can't fall, legs up to 2.1 body weights, four walls). The strict test: nose past 45° under three quarters of the height, board within 45° of its own way, round 120° in 0.6 s,
     down in front of the foam. On the kindest wall (2.4 m, 0.7 m/s through the crest) only the round is missing: the best is 92°. **A cause of our own: the test surfer turned as one stiff body** (3.4 kg m² about the upright); our game's surfer turns 1.7 with the board while the upper body, 2.0,
     twists on the hips (100 N m, 50° to a side), as in the clips. With the twist the two best climbs reach 111 and 114°. A search that looks for the strict climb with the twist is on the other computer's list (24 jobs of 1.5 hours). Two conditions: the twist must be undone within a second, and it
     counts only as far as the feet grip. From now on every climb also has to hold with fins half as strong again, because our fins beyond 18° were never checked.
   - **The water on our walls, 3 m from the foam** (in / up, m/s; real breakers from the adviser's table): Big at half height 3.6 / 4.7 against 1.7 / 2.4, at the foot 0.4 / 1.9 against −0.9 / 0.6; Medium 2.6 / 3.1 against 1.5 / 2.0.
   - **The climb of the clips exists for the test surfer, on the kindest wall only** (23:38 UTC, pilot of 6,000 rides, wall 2.4 m high with 0.7 m/s of water through the crest; the surfer can't fall). Eight rides have all four things: nose 54 to 57° while under three quarters of the height, round 137
     to 150° in 0.6 s (clips about 210°), down in front of the white 1.5 to 1.7 s later; the climb takes 0.5 s (clips 0.2 to 0.3), legs 1.8 to 2.0 body weights. All eight come from one start: found once, not found. The hips push before the top, not in the round (10 to 50 N m there), the feet carry
     at least 0.18 body weights; what helps is that the upper body needn't turn with the board. In five of the eight it is still 33° twisted a second later, so from now on a ride has to bring it square again. **With fins half as strong again none of the eight keeps all four**; hands grown for such
     fins are being tried. **Medium's find was a fault of the test:** the board was 20 cm off the water in the hollow at the wall's foot, so a climb counts only while the board is on the water (12 cm at most). The third search (24 jobs) replaced the second on the other computer's list at 23:39 UTC.
   - **The first cure for the too fast wall works as the adviser said** (23:36 UTC, `?steepPace=half`, off by default, `claude/canyon-steep`, not committed yet): m/s through the crest at 2 and 4 m from the white, Big 5.3 / 5.3 to 4.3 / 4.6, Medium 3.2 / 2.9 to 2.7 / 2.0; the bits of water say 4.3
     and 2.6; the surface's own speed square to the wall is the same to the last digit. New question to the adviser: in 27 to 38 % of the steps on Medium the water now has too little speed to reach the top. **The cheaper standing step misses the test I had set** (after 0.3 s half of the rides are
     2.2 mm off, one in ten 12 mm; a start 1 mm higher gives 1.9 and 4.9) and is taken for the owner's game all the same, because nobody can see 12 mm; every test that compares rides works out every place (`steepCell = 0`). Open: whether it pushes one way.
   - **Next in the climb search (23:48 UTC):** the kindest wall with a start that rolls no faster than a standing body can and with at least two different starts, today's fins and fins one and a half times as strong; then our own surfer on the best two; then the Canyon's own recorded wall, Medium
     31.2 to 34.2 s, where the water at the crest does 1.5 m/s. On the way it has found more rides that keep the whole strict line on the kindest wall (38 with today's fins, 122 with the stronger ones), all from one small family of starts; **not reviewed yet, so not to be quoted.** A climb counts
     only with the board at most 12 cm from the water. One that lives only on fins that have let go doesn't count for the owner.
   - **The climb of the clips exists from two different starts, and just barely on the Canyon's own wall (00:26 UTC, 24 December; counted by the coordinator from the raw files; not committed yet).** A test surfer who cannot fall, today's fins, at most 2.1 body weights on the legs, the board at most
     12 cm from the water. Kindest wall (2.4 m, 0.7 m/s through the crest): 438 of 2,144 real rides from the first start, 285 of 2,239 from the second, gentler one; with fins one and a half times as strong 514 of 1,939 and 35 of 2,116. **Medium's own recorded steep wall with the slower water: 8 of
     1,398,** nose 47 to 52°, 120 to 127° round in 0.6 s, the white 1.1 to 1.5 s later with the nose down; 103 more pass everything but the round (their middle is 104°). With the stronger fins there 0 of 555.
   - **Against the clips:** from the nose at 20° to its highest ours take 0.20 and 0.25 s, clip 54 takes 0.22. The round stays behind: read the way the clips are read, 157 to 170°, the clip about 210°.
   - **Our own surfer, kindest wall, one climb so far (the body's inputs searched, not the stick):** nose 60° at 0.65 of the height, the board within 36° of its own way, the white 1.1 s later with the nose 47° down, but 93° round in place of 120°; stays on for 1.4 to 1.5 s after the top and falls at
     the landing. First thing lost: the balance ALONG the board, 0.5 s before the top. The feet would have to press 35 to 48 cm behind the middle (their reach is 37.5), the tail squats, and the board brakes from 7.7 to 2.1 m/s where the test surfer keeps 4.1. On paper this climb sits on all of the
     body's limits at once.
   - **Next:** what of the 35 to 48 cm is the balance's own doing and what is the climb's; climbs grown so that they are easy on the body too (no limit used by more than 85 of a hundred); where our rear foot stands, measured from the tail and the rear fin, beside clips 53 and 54; then our surfer on
     the best two, then Medium.
   - **Correction (00:47 UTC, 24 December): the reach along the board was not missing.** The 35 to 48 cm were the point the body falls to; the feet pressed 15 to 37.5 cm behind the middle, and the search had made them: its number for the ankles leaned the body back by 0.55 rad for a quarter of a
     second, long before the wall, and the weight had to run to the tail to catch it. The same ride without that number, the game's own balance alone along the board, presses within 6 cm of the paper. The balance along the board stays as it is.
   - **Climbs that are easy on the body exist, on paper:** after 20 rounds on the kindest wall the best needs 0.923 of the nearest limit (the ankles), where the best of the earlier ones needed 1.06 to 1.8. They have 45° of skid, the edge of what counts, so a second family with at most 30° is grown
     too (the fins' law beyond about 18° has never been checked). **Where the rear foot stands is no difference to the clips:** ours 0.30 m from the tail, over the side fins; clip 53 about 0.31 and 0.37 m on a board of 1.75 m (a guess, read to 0.05 m); clip 54 has a side fin right below it.
   - **The first ride of our own surfer over the top that stays up (01:12 UTC, 24 December; `claude/vertical-turn` 5b0ab9c64, README part E).** Kindest wall, start 2, the climb that is easiest on the body on paper (0.92 of the nearest limit); a search looks for the inputs and may lean the body along
     the board by 0.15 rad at most. Led along the climb: nose 45°, 59° round in 0.6 s, at the foot of the wave 1.4 s after the highest nose, down 3.0 s after it, on the next climb. Looked for by what comes out (1,402 rides): 90° round, on the board for 1.9 s. Asked: 120° and 2 s. The feet press
     within about 10 cm of the paper all the way up. **Missing is the swing of the upper body over the top** (worked out on paper for our own body: from 63° on one side to 61° on the other in 0.8 s; the clips only show the order, arms and shoulders first, then the legs, then the board); ours hung at its end all the time, because the search never asked for it. Limits: no
     white water that pushes, the wave known 0.7 s ahead, five cures on. The owner has the picture since 01:17 UTC.
   - **Climbs that slide at most 30° cost the body nothing more** (345 of them, the easiest at 0.89), but the nose comes only to 45 to 49°. Our surfer fell in the first three tries on them because the search began by looking 1.4 s ahead from nothing; begun with 0.4 s and lengthened, it follows the
     climb for 0.9 s.
   - **Heels and toes differ only by the hand on the water (01:18 UTC, 24 December).** The reaching hand is set 0.3 m ahead of the hips over the heels and 0.3 m behind over the toes (`REACH_ALONG`, in the owner's build `AttachedRider.ts:7017`), as real surfers have it (clip 52). Set to the same place, both
     sides ride the same to the last bit until round-off. While it touches, at the end of the low turn: 87 N and 24 N m with the back to the wave, 110 N and 42 N m with the chest to it. So a climb with the chest to the wave is looked for by itself, first thing after the quiet window.
   - **The chest side rides over the top too, and better (01:22 UTC, 24 December; counted again by the coordinator from the ride's file):** the same climb on the kindest wall, ridden Goofy, led along the climb only: nose 51° (46° while under three quarters of the height), at most 10° of slide on the
     way up, 76° round in the 0.6 s after the top and about 120° in all, the foam's line 1.1 s later with the nose 47° down, on the board for 3.65 s after the top. Only the round misses. What made it work where three tries had failed: the search begins by looking 0.4 s ahead and lengthens bit by
     bit; the other side gets the same. A fault of the bench found on the way: rides that began under the surfer's own balance were taken over one tick off, so the tries on the 30° climbs count for nothing (the two accepted rides are not touched). The owner has the picture since 01:26 UTC.
   - **Why the round stays short (first written 03:06 UTC, corrected 03:20 UTC, 24 December; measured by the climb's builder on the kindest wall):** two throws are missing together. The shoulders over the board turn it, the lean going over tips it onto its new edge (the test surfer's board from 17°
     to 72° between 0.1 s before and 0.1 s after the top); no ride of our surfer has both. With the test surfer's shoulders the back to the wave comes round 63° in 0.6 s and 71° in all, its board tips only 15° and it stays on the top of the wave; the chest to the wave gets worse. Each throw by
     itself is within our surfer's body: 200 N m and 69° a side for the lean, 100 N m and 50° a side for the shoulders. The 30° family goes over the top in two of two climbs (the second one: 45° nose, 75° round in 0.6 s, 109° in all, up for 3.65 s). Earlier the notes and the owner had heard "timing,
     not strength"; that is only the half about the shoulders, and the owner was told so at 03:27 UTC. The legs are a second cause: folded to the end of Compress from 0.6 s before the top (2.0 to 2.1 body weights), then weightless for 0.2 s when the board should tip. Next: one search with both
     throws together, and one ride with the deeper fold (`deepen`, out of the owner's address since 15 December) as a test only. Numbers and the stick's proposal: `docs/research/movement-gaps.md`, G13.
   - **THE WHOLE TURN AT THE TOP WITH OUR OWN SURFER (04:00 UTC, 24 December; ridden again from its start and counted by the coordinator):** kindest test wall (2.4 m, 79 degrees at the foam, no pushing white water), back to the wave, everything known beforehand: nose 52 degrees at 0.84 of the
     height, 46 on the wall itself, slide 46 (1 over the strict line), round 123 degrees in 0.6 s and 132 in all, up 0.87 s after the highest nose. Chest to the wave by the search's own reading: 48 degrees, slide 40, 121 round, up 0.65 s. Found by a search inside the simulation that scores only what
     comes out (1,500 drawn tries, then climbing, 2,600 rides); it found both throws by itself. The planner that follows the test surfer's way could not do it (46 to 76 degrees).
   - **Why the surfer then falls:** low at the wall (legs folded 0.29 m) and standing up through the turn; the weight on the board is 0.8 to 1.0 through the round, 0.4 at +0.2 s and 0 from +0.6 s, when the legs are at their full length and the board goes on down the wall. In clips 53 and 54 the
     surfer comes over the top LOW (hand on the deck 0.28 to 0.33 s after the highest nose, front knee 130 to 100 degrees). The deeper fold as a test (one ride): the board tips over fully and is never weightless, but only 49 degrees in 0.6 s. The whole round came without the deeper fold. **Next:**
     the same search for two seconds up, both sides; the deeper fold only as a second arm if the legs run out again; and how much earlier or later each throw may come before the round falls under 90 degrees: that decides whether a stick can do it.
   - **THE FIRST WHOLE RIDE OVER THE TOP BY OUR OWN SURFER (04:27 UTC, 24 December; ridden again from its start and counted by the coordinator with a program of its own):** kindest test wall (2.4 m, 79° at the foam), no white water that pushes, back to the wave, the owner's switches plus the five
     cures, no deeper fold. Nose 62° at 0.90 of the height, 48° under three quarters of it, 126° round in 0.6 s, the foam's line 1.25 s after the top at the foot of the wall with the nose level, out onto the flat, up for 4.19 s after the top (it ends because the stick is still held up the wave).
     From 1.7 s after the top the game's own balance rides on by itself. Most weight on the feet 2.34; none for 0.23 s; the board 12 cm or more clear of the water for 0.15 s. **One strict condition is missed: the slide on the way up is 55° where 45 are asked.**
   - **What made it:** the plan of the body no longer holds forces fixed beforehand but says where the body is to be (upper body so far to the side, shoulders so far round), and the feet answer the fall by one rule: they press twice as far out as the body is about to fall, 13 cm at most. The found
     turn with the lean 0.05 s early or late: 0 and 20° round and a fall with fixed forces, 85 and 64° with the rule; every number off by up to 10 %: 81 to 88° (87° as it stood before a new search). **Order from here:** the slide (half an hour), chest to the wave (the owner's Regular on the Canyon),
     then the question that decides it: ONE fixed movement started by a flick, nothing known beforehand, from 30 starts drawn at random (speed 5 %, place 0.3 m, heading 5°) and a flick 0.1 s early or late; counted are 90° round and two seconds up. Then half a page on which part of the game's balance
     the rule would replace and when it hands back.
   - **The film of the drawn turn at the top is with the owner (05:21 UTC, 24 December):** today beside new on the first whole ride, two more rides that end in a fall, and our surfer on the two clips' boards beside the traced clips. Its captions say that a plan steers the body on a test wave. The
     water is drawn behind the surfer, so the film doesn't show how deep the board sits. One small fault is left: on clip 53's board the rear hand touches the hair at 3.55 s. **Chest to the wave (the owner's side on the Canyon) the same movement gives the same ride:** nose 62° at 0.90 of the height,
     126° round in 0.6 s, up 4.22 s after the top; ridden again and counted by the coordinator. The slide stays at 55° (asked 45): a named miss, closed. **One fixed movement started by a flick: 0 of 90** from starts that differ by 5 % in speed, 0.3 m in place and 5° in heading, when the low turn
     before it is ridden blind too. A movement that corrects itself, feeling only board, body and feet, comes round 90° in 12 of 16 rides in place of 2 at a quarter of that spread, but nobody stays up: 0.2 s without weight on the feet make a small difference grow a hundredfold. Next: the spread at
     the flick, and a search for the self-correcting movement; worth going on with 8 of 30 up after two seconds, else a table and half a page by 10:00 UTC.
   - **The throw can be one movement that starts with a flick (05:45 UTC, 24 December; `claude/vertical-turn`, `step3-throw.json`; the builder's count, not ridden again by the coordinator).** Kindest test wall, the spread put in at the flick, 0.38 s before the top (speed 5 %, board and body 5
     degrees, foam 0.3 m), 30 starts, each with the flick right, 0.1 s early and 0.1 s late: a movement that corrects itself by what is felt comes round 90 degrees and more in 0.6 s in 23, 18 and 18 of 30; the fixed one in 16, 0 and 1. It feels the board's lie and turning, the body over the feet,
     the load and the board's way through the water; nothing of the water ahead. **Nobody lands: 0 of 90 are up two seconds later.** The feet carry nothing from 0.35 to 0.55 s after the top, and as the weight goes the rides already lie 7 degrees (pitch), 14 (yaw) and 23 (roll) apart, so the throw
     leaves the board badly. The game's own balance has the surfer back about 1.0 s after the top, not before. Next, until 10:00 UTC: a search over the legs' path in the climb too, so that the body loses its way up with weight on the feet, with the state as the weight goes as the aim, and with less
     turn allowed (90 degrees, nose 50 to 55 up). Line: 8 of 30 up after two seconds, else a table and half a page.
   - **Why the feet lose the board after the top (06:08 UTC, 24 December, read tick by tick from the whole ride with the back to the wave):** the legs begin to open 0.17 s BEFORE the top and are at full length (0.90 m) 0.33 s after it; the most that would be needed is 0.96 m, 0.48 s after it. The
     deck stands on edge (74 to 85 degrees) from the top to 0.5 s after it, so the feet can push the body away from the wall but hardly hold it up. Worked out on the same board: 0.25 m/s less upward speed at the top keeps the feet just on it, 0.5 m/s less leaves 4 cm of leg. The next search begins
     earlier in the climb, with four beginnings, one of them legs long in the climb and folded over the top as in clips 53 and 54. On paper the climb needs the side swing of the upper body: without it 103 to 111 % of a limit in place of 90 to 92 %.
   - **The steep test wave has its starts for the owner's new map (`claude/test-wave-reef` 8cbde287b, 24 December):** with `canyonLine=reef` a test ride (`MODE=tw`) rode flat water, because the starts stood where the old map had its waves. `TEST_WAVE_REEF_STARTS` in `src/game/testWave.ts` gives each
     mode its place; `left` and `right` swap their meaning there; rides of the two maps are never compared with each other. The change stands in the version after the next.
   - **The flick lands from starts near the plan, and why not yet from starts as in play (08:25 and 08:36 UTC, 24 December; kindest test wall, no white water that pushes, starts never seen in the learning; the builder's counts, not ridden again by the coordinator).** The self-correcting movement
     comes round 90 degrees or more in 0.6 s and is up two seconds after the top in 20 of 30 starts with 15 % of the full spread put in at the flick, 27 of 60 with 35 % (a later version), 0 of 30 with all of it. What made the difference: it learns from whole rides, and the distance to a state the
     balance can take over counts. Keeping the feet's weight is no way: 1,728 tries kept a quarter of it, none stayed up longer than 0.87 s. **The spread grows on the way up (numbers corrected at 08:46 UTC; the first ones, two to four times, were read at a wrong clock and are withdrawn):** put in at
     the wall's foot, 0.5 s before the flick, it arrives 1.4 to 1.8 times as large (speed 3.0 to 4.4 %, the nose 2.4 to 4.4 degrees in all directions, 10 cm of height). From the foot to the top the share of the speed grows 3.8 times, because height is paid with speed (7.5 m/s through the water at
     the foot, 2.11 m to the top), 2.8 times at 8.0 m/s. Steering the climb keeps everybody up until the flick (0 of 30 down before it, 5 to 10 of 30 with the feet's rule alone). So the turn's moment has to come from what is felt (speed, steepness), the flick is only the permission. Ordered: the
     moment by felt speed on the 30 rides, what a faster arrival does, and the search for a turn that keeps room in feet, lean and shoulders. **First answers (08:46 UTC):** begun when the surfer feels slower than 6.2 to 6.4 m/s, twice as many come round as with the movement's own clock (9 to 10
     against 5 of 30 over the full spread, 23 to 25 against 14 with a tenth of it), but hardly anyone lands (0, and 1 to 3 of 30). A faster arrival is closed for now: at 8.0 m/s the board stands on the lip itself and comes round 40 degrees. Next: the turn that waits for the felt speed, learned as
     one from the foot on. The line stays 8 of 30 over the full spread at 10:25 UTC.
   - **What the rescued landings have in common** (builder's count, 24 December, 09:45 UTC; 13 rides that came round and fell, each continued 300 times from 0.35 s after the top with numbers changed by chance: 137 of 3,900 land, from 11 of the 13): one number of 51, the upper body's lean in the
     light moment (0.35 to 0.55 s after the top), a little less far over. The hips are then 5 cm from the board's middle line when the weight comes back, in place of 14 cm; the feet reach 13 cm. Not enough by itself: within 10 cm about 17 % land. A mixture of examples doesn't grow (1 of the last 20
     new starts) and is closed. Tried next: one law, the lean from where the hips will be when the weight comes back; if that is no line, a library that chooses one movement. The table moved to 10:50 UTC.
   - **The table, 10:41 UTC, 24 December: the flick fails over the full spread of play** (builder's count, 30 starts kept aside and ridden in one go; the kindest test wall, no white that pushes, back to the wave, plain time since the foot). Come round / land and up two seconds, by the share of
     play's spread put in at the foot: 10 % 29 / 23, 20 % 28 / 18, 35 % 30 / 13, 100 % 14 / 1. The line was 8 of 30 over the full spread. **The 25 of 30 of 10:00 UTC was a lucky set:** 14 of the fresh 30, 28 of 40 of another set.
   - **What it says.** A library of landings helps up to 15 of them and is flat from there (35 %: 3, 9, 12, 13 with 0, 5, 15, 20). At the full spread the surfer arrives three to four times too wide 0.35 s after the top (hips -14 +- 13 cm, 1.3 m/s across), and of 13 such rides only 2 can be landed by
     somebody who knows all that comes. The movement begun 0.05 s early or late lands 0 of 30. So the cure belongs before the foot of the wall: about 1 degree and 1 % are needed there. A first trial, answers learned in the last 0.4 s before the foot, brings the way's spread from 4.5 to 2.3 degrees;
     the speed stays at 3.8 %. That road is a guess of the builder's, not a result.
   - **Decided: no further round on the test wall.** Answers learned on one wall don't carry over to another. The same builder now does the fifth step of `docs/research/canyon-reef-2026-12-23/STEEP.md`, a diagnosis without a change in the game's code: (A) the owner's ordinary rides on the Canyon's
     own steep part, on beside off, seas 1 to 3, Medium and Big; (B) what our surfer brings to the foot of that wall; (C) whether the whole ride exists on the recorded walls.
   - **From the owner's own start the very steep part is hardly ever reached (11:03 UTC, 24 December; stored rides on 447e33803, seas 1 to 6, without the wall).** The surfer starts at x 105, the wall is whole from x 50, so about 48 m along the wave are needed. Stick along the wave from 1.0 s, four
     starts, up to 20 s: Big 5 of 102 get 48 m and 11 get 30; Medium 0 of 129 get 30. The count on the steep part itself therefore has a second start at the reef's corner (about x 60) beside the owner's own; whether the start or the wall should move is the owner's to decide, after that count and
     with a picture from above.
   - **First counts on the Canyon's own steep part (Big, sea 1, 24 December, 17:38 UTC):** from the start nearer to it, 1 of 10 rides on one of three waves met the wall. Eight of ten are down within 5.8 s of standing, and the wall comes about 7 s after it. From the owner's start none of six gets
     there. Without the wall, 30 rides and 873 rows are the same as with the switch left out. More seas and a second distance ride on the other computer.
   - 2026-12-24, 20:18 UTC: our surfer on the Canyon's steep part, everyday riding (straight in, R2 held, stick along the wave from 0.5 s on), started at the reef's corner (x 66, 60, 54; 186 m out on Big, 178 m on Medium), two seas of each size, 102 rides with the wall in the water
     (`claude/steep-rides` dc7944b0d, `docs/research/stability/steep-rides/README.md`). Up when the wall comes: Medium 40 of 62 rides on 9 of 10 waves, 2.8 s after the stand in the middle ride; Big 4 of 40 on 2 of 9 waves, 22 others down 2.2 s too early in the middle. At the wall's foot on Medium:
     4.2 m/s and a way 35 degrees off straight up in the middle, the nose 96 degrees off the beach; the whole ride on the test wall had 7.6 m/s, 65 and 58 degrees. The walls they meet are 1.3 to 2.0 m high on Medium, 1.9 to 2.3 m on Big.
   - The reason, seen on one wave: they turn on the flat water ahead of the wave, the stick is let go at 47 degrees but the body still leans 38 and the board turns on to 93, and the speed falls from 8.4 to 4.8 m/s in 1.1 s. The whole ride keeps running for the beach until the foot and turns there.
     Next (ordered 20:19 UTC): 24 ways of holding the hands on the same waves (stick on at 0.5, 1.0, 1.5, 2.0 s; let go at 25, 35, 47 degrees; R2 held on or let go with the stick, as the settled chain has it). Asked for: 6.5 m/s or more at the foot, the nose 50 to 70 degrees off the beach, 3 to 7 m
     ahead of the white. The search for the turn itself stays closed until that table is read.
   - 2026-12-24, 20:50 UTC, order 15 (`?standRise=path`, `claude/one-rise` 912c5040f, off by default): **the second form works only while Crouch (L2) is held**, and begins before the legs have folded 1 cm; with R2 or Snap alone the ride is today's in every number. On 44 waves (Medium and Big seas 4
     to 6 and 1, Medium sea 2), L2 and pump hands together, falls today against new: corrected at 20:50 UTC (the first table had left out the row without the stick):
     up to 1.2 s after the stand 77 against 16 (15 of the 16 on one wave), 1.2 to 3 s 155 against 134, 3 to 5 s 277 against 310, in all 509 against 460 of 704. The late falls grow only because more surfers get that far: of those standing at 3 s 58.7 % are down by 5 s today, 56.0 % with the new rise.
     **The gain rests on L2 pressed at the stand;** when the owner presses it is not known (their recordings show R2 only, 0.1 to 0.3 s after the stand), so rows with L2 at 0.2 and 0.4 s, a late pump and L2 held from before the pop-up are added before anything is shown. One regression in the stability report (Big sea 1, wave 3, Crouch, left, 2.55 s) is being traced. Seas 7 to 9 decide, then a film today beside new, then the owner's word.
   - **Order 15 on seas 1 to 6, 57 waves (surfer track, 21:14 UTC, 24 December; `claude/one-rise` fabbdfea1).** L2 and the pump, down by 5 s: 662 to 595 of 912 rides (100 saved, 33 lost); in the rise itself 92 to 23, on 24 waves today and on two with the new rise, no ride lost there. L2 at the stand
     140 to 114 of 228; pump with the stick at 0.2 s 276 to 235 of 342, with the stick at 1.0 s 246 to 246. Finished turns: pump with the early stick 200 to 261 of 342, L2 at the stand 118 to 135 of 171. R2 alone is today's ride. L2 held before the pop-up is the same ride as L2 at the stand, because
     the controls pass no L2 before the surfer stands. Being counted: L2 0.05, 0.2 and 0.4 s after the stand and a late pump, 28 waves. Seas 7 to 9 ride first on the other computer; the film for the owner waits for both.
   - **21:36 UTC, 24 December: order 15, first form against second form on the L2 and pump rows: the same in every number** in 144 of 144 pairs (Medium sea 4 80, Big sea 4 64), so seas 7 to 9 may ride with the first form's program. L2 pressed later than the stand, 11 of 28 waves so far, down by 5 s
     today > new: from 0.2 s 15 > 19 of 33 (none saved, four lost), from 0.4 s 16 > 10 of 22, pump begun late 18 > 16 of 22; L2 only tapped 104 > 85 of 128; R2 held first and L2 added 64 of 64 the same. Nothing is changed before all 28 waves are in.
   - **22:14 UTC, 24 December, order 15 (the rise as one path, second form, `claude/one-rise` 1af147443):** the one Crouch ride the stability report loses on Big sea 1 is luck (25 near-copies: 6 down today, 7 new). Down by 5 s, today > new (saved/lost). L2 only tapped, 19 waves: 116 > 94 of 152
     (24/2); L2 added in the middle of the rise: 76 of 76 the same as today in every number. L2 later than the stand, 23 of 28 waves: from 0.2 s 38 > 40 of 69 (3/5), from 0.4 s 31 > 22 of 46 (9/0), the pump begun late 34 > 32 of 46 (3/1), the report's Crouch hands 25 > 24 of 46 (1/0). Three of the
     five lost ones look alike (stick at 0.5 s on a Big wave, down at 1.62 to 1.64 s in the full lean); each gets 25 near-copies. Fresh seas 7 to 9, 17 waves so far: pump with an early stick 89 > 79 of 102 (11/1), L2 at the stand 49 > 46 of 68 (3/0), R2 alone 48 > 48 of 68 (1/1, first form), pump
     with a late stick 81 > 89 of 102 (0/8). All those eight go down between 4.75 and 4.99 s, six in white water, on four waves. The film stays on hold.
   - For the round of the turn at the top: on the replayed turn of clip 54 the smoothing layer throws the two women's hands more with the round back than today, though the pose before it is the same (`made54-mirrored`, rear hand 3.55 to 3.63 s, hand and elbow 4.33 to 4.42 s).
   - **22:19 UTC, 24 December, the 24 ways of holding the hands on the steep part, first sea** (Medium sea 1, 3 waves, 9 rides a way, `claude/steep-rides`): 0 of 216 rides arrive as wanted (6.5 m/s at the foot, nose 50 to 70 degrees off the beach). The hands can set the nose: stick at 0.5 s, let go
     at 25 degrees, R2 held gives 50 to 70 degrees in 9 of 9, at 4.0 m/s. They can't set the speed: 5.1 m/s is the fastest of all; a stick at 1.0 s gives 3.4, at 1.5 s 2.3, at 2.0 s none reaches the foot. Medium sea 2 is riding, then Big.
   - **22:24 UTC, 24 December, order 15 and the late stick** (`claude/one-rise` 0303db79d; pump, all 74 waves ridden so far, 444 pairs, today > new, saved/lost): stick early, down by 5 s 365 > 314; stick late, down by 4 s 216 > 202 (35/21), by 4.5 s 282 > 286 (22/26), by 5 s 327 > 335 (16/24, chance
     0.38). The late losses end where the wave closes out: in 309 pairs still up at 3 s the new rise brings the surfer to the same place, 0.11 m/s faster and no nearer to the white. They still count as a loss and are told as one. Seas 7 to 9 are complete on the M1 since 22:32 UTC.
   - **23:02 UTC, 24 December, the 24 ways of holding the hands on Medium: none arrives** (`claude/steep-rides` 2039792d1, `docs/research/stability/steep-rides/`): seas 1 and 2, 10 waves (first written as 11: one was counted twice), 744 rides, 0 on 0 waves. The hands set the nose: stick at 0.5 s, let go at 25 degrees, R2 held gives 16 of 21
     rides at the foot between 50 and 70 degrees, today's hands 2 of 20. They don't set the speed: 5.6 m/s at best of 244 rides, 6.5 are asked. The surfer makes 6.5 m/s until 2.2 s after the stand and the foot of the wall comes at 3.0 to 3.7 s, in every ride after the speed has ended. A later stick
     is worse. **Next, on the M1:** stands 172 and 166 m out in place of 178 (x 54, 48, 42), five ways, Medium seas 1 and 2; if one lets a way arrive on a third of its waves it goes on to the right foot and Big; if neither does, no more hands and starts: then the wall is the question. The search for
     the turn itself stays closed.
   - **Order 15, all nine seas, 89 waves** (`claude/one-rise` b395c2c5c), down by 5 s, today and new: pump with the early stick 428 and 361 of 534, L2 at the stand 219 and 182 of 356, pump with the late stick 385 and 391 of 534 (its line fails; luck gives that one time in three). R2 alone 191 and
     190 with the first form, which is closed. Without L2 the second form is the same in every number (128 report rides on Big sea 2, 9,086 rows). **A real cost:** L2 from 0.2 s after the stand with the stick at 0.5 s on a Big wave: 6 of 50 near-copies down today, 40 with the path (the line was 8
     more). The part of the path that presses is being looked for; the switch isn't changed and the film stays on hold.
   - **23:25 UTC, 24 December, order 15: the cause of the cost with L2 is found, one line changes.** 75 near-copies: 6 down today, 62 with the path. The path hands the pose back at about 0.8 s with 1.7 cm still to go; the pose does them in a fifth of a second, lifts the body 2 cm, and it comes down
     onto the legs just as the turn's load arrives (`claude/one-rise` 99184305e, `REGISTRATION.md`). In a scratch copy where the pose goes on at the path's own pace, 0 of 25 go down on Big sea 5, wave 1 (22 as built), the turn within 0.6 degrees of today's. Allowed by the coordinator: this one
     change, then L2 and the pump on all nine seas again on the M1, only the path's side, with lines written before the first ride. The film stays on hold until these counts and the stability report are in.
   - **23:36 UTC, 24 December, a lead for the early falls on Medium, from the surfer track's own rides** (stick held, three starts, nine seas): 20 of the 37 early falls on the straight map are surfers who missed their own wave and stood up on the next one (more than 15 s after being placed). 20 of
     29 such surfers fall early, against 17 of 136 on their own wave; on the older map 0 of 11 and 3 of 101. In seas 1 to 6 they stand up about 12 m nearer to the beach (cue at 191 m out, 204 on the own wave) on a front that is not flatter (17 against 16 degrees). Not known why they fall. For the
     surfer track, after order 15.
   - **25 December, order 15, the ending is settled: no end of its own** (`claude/one-rise` d2f6a830e). 75 near-copies of the case that lost, down by 5 s: today 6, the path as built 62, a gentler end 20, to its end 26, until the turn's load is over 15, **without an end 0**. On all eleven Big waves
     of seas 4 to 6, 275 near-copies ridden on the M1 (`claude/one-rise` 7ce54755c): today 85, as built 117, without an end 59, and none goes down that stays up today. These are all L2 pressed at about 0.2 s with the stick at about 0.5 s; the other hands ride with the nine seas. The rule for the end
     and its two numbers go; after 1.2 s the body rises no more than 3.7 cm over the height that is held. With L2 held unchanged the legs then stay softer for the whole ride (dropped from up to 1 m onto flat water: up in 20 of 20, today in 10).
   - **Its lines stay the six of 23:25 UTC; a seventh was registered before any ride:** L2 held from the stand to 10 s, Medium seas 2 and 8, Big seas 2 and 9, 29 waves: straight on, trimmed forward, a turn begun at 3 s; at most 2 more down by 10 s than today for each, at most 4 more of 87
     near-copies, speed at 5 and 10 s within 3 %, the turn within 1 degree. Rides only if the first six hold. The nine seas had to be handed over twice: the first 18 runs died in their first second, because the program didn't know the new names of the hands (item 47).
   - **03:05 UTC, 25 December: standing up nearer to the reef doesn't bring the surfer to the steep wall in time** (`claude/steep-rides` b2af3ccdc, `docs/research/stability/steep-rides/`; Medium seas 1 and 2, five ways, 300 rides on the M1; the rule written first asked for a third of the waves).
     Arrivals of the best way: 178 m out 0 of 31 surfers, 172 m 1 of 33 (it fell on the wall 0.5 s later), 166 m 0 of 27. Pop-ups that end without a stand:
     4 of 35, 2 of 35 and 10 of 37. The foot comes only 0.28 and 0.38 s sooner, at 4.0, 3.5 and 3.3 m/s. The surfers run 6 to 9 m out in front of the crest, the foot is 2.4 to 4.6 m in front of it, and the speed
     goes there, on flat water; with and without the wall it is the same until 2.5 s after the stand. In 82 of 455 rides speed, nose and place are right for a moment, 1.9 s after the stand, but the foot is 3.3 m behind.
   - **Decided:** on Medium the hands and the starts are closed (24 ways, three stands, 1044 rides, one arrival). The wall stays as it is; only a foot 4 m further out would reach a third of the waves, on paper, and that would change the look the owner said yes to. Big is next on the M1 (24 ways,
     both feet, seas 1 and 2). If Big misses for want of speed, one more way: the player's own later press (0.3, 0.6, 0.9 s after the cue, the cue itself stays), because three of the four surfers who dropped down the wall had 9.2 to 9.6 m/s at its foot. The lasting way is a first turn that ends
     close to the wave: in clips 53 and 54 the surfer comes out
     of a low turn at the foot, in clip 51 out of a wide turn back toward the white; all three ride along the wave already, none comes straight from the take-off.
   - **25 December, 03:20 UTC, order 15's seventh line rides on all nine seas**, changed before its first ride (`claude/one-rise` 39624a7b3): L2 held from the stand to 10 s on 89 waves: straight on, trimmed forward, a turn begun at 3 s; down by 10 s at most 4 more of 89 than today for each, and a
     hand above that passes only if 25 near-copies of each lost ride go down no more than today; speed at 5 and 10 s within 3 %, the turn within 1 degree. A fourth way (R2 on top from 5 s) is counted without a line.
   - **Big's steep wall, the reading rule before the rides** (`claude/steep-rides` 189340565): a way must arrive on a third of the waves, both feet counted apart. The same rides also log the way up, because 18 of 38 tries on Big ended before standing (all: the body more than 0.25 m from its
     posture): stood, lay down again, nose under, board lost, thrown, with the slope, the crest's distance and the white water at that moment. A later press by the player (0.3, 0.6, 0.9 s) is tried only if at least a third of the waves bring rides to the foot but fewer than a third have 6.5 m/s
     there.
   - **25 December, 05:00 UTC, order 15 (the rise as one path): the path without an end of its own, on seas 1, 2, 4, 5 and 6 of Medium and Big** (50 waves, 800 rides with L2 at the stand or in the pump). Down by 5 s, today / the path as first built / this form: L2 at the stand 121 / 97 / 95 of 200;
     the early pump 242 / 207 / 208 of 300; L2 from 0.2 s 51 / 53 / 47 of 84; L2 from 0.4 s 40 / 31 / 32 of 56; the pump begun late 43 / 40 / 40 of 56; the late stick in the pump 210 / 210 / 210 of 300; in the rise itself 87 / 23 / 23 of 800. Finished turns 509 / 579 / 592 of 750. Lines 1 to 5 hold.
   - **Line 6 strikes once:** Big sea 6, wave 11, L2 from the stand, R2 pulsed from 0.2 s, the stick at 1 s: down at 1.80 s, while today's surfer and the path as first built stay up. The feet never go light there (0.87 of the weight at the least), so it is not the kind of the three rides lost
     before; the board runs 12 m/s with the feet at the edge of the sole in all three forms, and all 25 near-copies of this wave with L2 at 0.2 s fall in every form. 25 near-copies of exactly this ride tell chance from loss, first on the M1. The form goes into the source meanwhile; R2 or Snap alone
     must stay today's in every number.
   - **25 December, 05:31 UTC, order 15: line 6's one ride was chance.** Of 25 near-copies of that ride (Big sea 6, wave 11), 24 fall with today's surfer, 23 with the path as first built and 25 with the path without an end of its own. On the ten sea runs all six lines hold. The other eight runs, the
     stability report and line 7 come next.
   - **25 December, 07:37 UTC: order 15's rise without an end of its own is built into the source** (`?standRise=path`, off; commit to follow). Flat water: 212 cases the same to the last digit; without L2 all 240 rides of the stability report on Big 1 and 2 are today's in every number. The body
     stays within half a centimetre of the height L2 asks for, as today. Its brake against a fold that runs too fast acts in 26 of 63 rides, only when the surfer is already going down. The weakness seen on flat water (a slow board, L2 held) does not show on waves: 1,405 pairs on 50 waves, down by
     1.8 s 66 and 66, by 5 s 256 today and 252 new. 13 of 18 sea runs were in at 07:36 UTC.
   - **25 December, 08:31 UTC: order 15's rise without an end of its own holds its first five lines over all nine seas** (Medium and Big 1 to 9, 89 waves), down by 5 s, today / with an end / without: L2 at the stand 219 / 182 / 174 of 356 (188 allowed); turns begun early in the pump 428 / 361 / 367
     of 534 (367 allowed, nothing to spare); L2 from 0.2 s 51 / 53 / 47 of 84; from 0.4 s 40 / 31 / 32 of 56; pump begun late 43 / 40 / 40 of 56; in the rise itself 147 / 39 / 39 of 1,424; finished turns 914 / 1,042 / 1,063 of 1,335. No gain late in the pump: 385 / 391 / 391 of 534. Line 6 names a
     second ride (Big sea 8, wave 13); 30 near-copies in all three forms decide whether it was chance, as the first one was. Then line 7 (L2 held for ten seconds, 18 runs), the stability report, the film, the owner's word.
   - **25 December, 08:46 UTC: Big does not carry our surfer up the steep part either:** seas 1 and 2, 186 m out, 0 of 580 rides arrive (24 ways left foot forward, 4 right foot forward). The wall finds 136 of 500 still up, 114 come to its foot; the fastest has 5.9 m/s there (right foot forward 6.1),
     6.5 is needed; the foot comes 4 to 5 s after the stand. The player's own later press (0.3, 0.6, 0.9 s after the cue; rule committed before, 33e9c95c5) is being ridden. **A lead for every pop-up without a stand (18 of 38 there):** the front under the board at the press: under 22 degrees 17 of 17
     stand, from 22 up 3 of 21; found after the count, on 13 waves.
   - **25 December, 08:50 UTC: order 15's form without an end of its own is committed, `claude/one-rise` 84bcecf1e**, and read by the coordinator: 109 surfers rode it line for line as the version of the nine seas; one limit is new (a board that sinks away brakes the body at half a weight once the
     rise's own time is over). Riding: the near-copies of Big sea 8, wave 13, line 7 and the 14 runs left of the stability report.
   - **25 December, 09:33 UTC: order 15's one lost ride is real, and the form is kept.** Big sea 8, wave 13, L2 from the stand, R2 pressed as late as 0.6 s and let go at 1.2 s, the stick at 1.0 s: of 30 near-copies 22 go down by 5 s today and all 30 with the new rise (3 more were allowed). The body
     comes down more slowly when R2 comes on top; when R2 is let go it is still going down at 13 cm/s, so it comes up 0.1 s later and the feet carry a tenth less just as the lean passes 30 degrees. With R2 from 0.2 or 0.3 s it is at rest by then. Over nine seas this hand goes from 64 to 67 of 89
     down, inside the lines. A cure would bring back the light moment that throws the early turns today, so none is built: the loss goes into the question to the owner. Near-copies of three more rides of this hand still run and change only how the loss is named.
   - **25 December, 09:43 UTC: with today's riding our surfer does not get up the Canyon's own steep part, on either size, and this road is closed** (`claude/steep-rides` 08ea69153, `docs/research/stability/steep-rides/README.md`). Big 0 of 580 rides (9 waves, both feet), with the player's later
     press (0.3, 0.6 and 0.9 s after the cue) 0 of 344; Medium 1 of 1,075 in all. On Big they run out 11 to 15 m ahead of the crest, lose their speed on the flat and are slow when the foot of the wall comes, 4.8 s after the stand. The wall stays as the owner approved it.
   - **The limit itself was checked** (coordinator). The 6.5 m/s asked at the foot came from the whole ride on the 2.4 m test wall (7.6 m/s through the water there, 5.1 m ahead of the white), and the Canyon's walls are 1.3 to 2.35 m high. Counted again with the speed scaled by the root of each
     wall's height: 3 of 634 rides at the foot on Medium (2 of 29 waves; they climb to 0.35 to 0.47 of the wall), 0 of 218 on Big (13 waves). So the answer does not hang on that number.
   - **What follows, two orders.** (1) Order 16, surfer track: which first turn ends close to the wave with its speed kept, first read from the stored rides of nine seas (distance to the crest, speed and nose at 1 to 5 s after the stand, for every hand). The clips' surfers are at the wall already
     when their turn begins. No angled take-off (ruling of 12 December), the automatic held line stays closed. (2) Order 17, the climb's builder: the player's later press in everyday riding from the game's own start, bench only. At the corner 32 of 38 stand with a press 0.9 s after the cue and 20
     with today's; 17 against 8 still ride 5 s after the cue. Round 3.9y (14 December, the old waves) found the opposite, so the lines are written before the rides.
   - `steep.big3-186` and `steep.medium1`, the rides that say whether the steep wall harms everyday riding, come before the living body's stability report on the other computer.
   - **25 December, 10:24 UTC, order 16 read from 6,703 stored rides: which first turn ends close to the wave** (`claude/one-rise` bf85eba30, `docs/research/stability/first-turn-close/README.md`). *(Corrected in the next point: these numbers count the new rise, which isn't in the owner's game.)* With the stick over 0.2 s after the stand 117 of
     424 rides are up at 5 s, with the stick at 1.0 s 60 (17 waves for, 4 against, chance 0.007); near the wave and fast 3 to 4 s after the stand 98 against 22. On Big it makes no difference (123 and 150 of 288). Half of the distance or more is made before the board has turned at all (2 m on Medium,
     3 m on Big, 0.7 to 0.8 s while the lean comes in). On Medium the surfer isn't too far away then but too slow (4.4 to 4.8 m/s against the crest's 5.6). On Medium's slowest waves (crest under 5.2 m/s, 12 of 53) no turn lasts 5 s, 0 of 836 rides. It doesn't replace "first turn at 1.0 to 1.4 s" for today's game (next point). **The cure it would try, on the bench only:** hold the stick past 47 degrees until the wave is back, then full the other way.
   - **25 December, 10:38 UTC, order 16 corrected by its author** (`claude/one-rise` f08ddf15c, same README; How the Surfer Moves, version 170). The point above counted the new rise and looked at the 5 s mark alone. **In the owner's game as it is:** with L2 held from the stand the first turn does
     better a second after the stand. Up at 5 s with the stick at 0.2 s and at 1.0 s: Big 4 and 26 of 36, Medium 2 and 7 of 53. In the pump it depends on R2: at 0.2 s after the stand no difference (123 and 125 of 178 down), at 0.3 s 140 and 127, at 0.6 s 165 and 133. With R2 alone, the owner's own
     way, it hardly matters: Big 21 and 21 of 36, Medium 16 and 7 of 53, and up to 5 s both last equally long there (3.84 and 3.87 s). What the early turn does better on Medium is to hold the wave once the wave is back: 34 of 44 still up a second later, 14 of 38 with the late one. Nothing is known
     past 5.1 s. The wrong tip, "on Medium turn at once", stood on the overview for ten minutes from 11:33 local time on 25 December and is corrected there.
   - **25 December, 11:58 UTC, order 15: the late pump is worse on Big, and one gap is ridden before the question.** All three further sets of near-copies are real losses (down by 5 s, today and new, of 31): Big sea 2 wave 4 0 and 19, Big sea 6 wave 10 2 and 24, Big sea 8 wave 4 0 and 19; before
     that Big sea 8 wave 13 22 and 30 of 30. Over the six late hands on Big 112 and 116 of 216; the whole loss sits in R2 pressed slowly from 0.6 s with the turn at one second (17 and 23 of 36), the other five are level (95 and 93 of 180). Line 7 (L2 held for ten seconds) is decided on four seas (29
     waves, 29 and 29 down by 10 s with every hand); fourteen more ride as a check. **The gap:** a turn later than one second was never ridden with the new rise, and that is just what the owner was told to do with L2 held in today's game. Nine Big seas, then Medium if time allows: L2 alone, the pump
     from 0.3 s and the slow pump from 0.6 s, the stick at 1.2 and 1.5 s (`rise.later.*`). If more than 4 in 100 more are down by 5 s over the six hands on Big, the rise isn't recommended for Big; no new form either way. The film is drawn meanwhile from 41ffcdfc1 joined with 84bcecf1e.
   - **25 December, 13:58 UTC, order 17:** the first six seas of the later press are ridden (Medium and Big 1 to 3); with today's press they are the stored rides to the last digit (99 surfers row by row, 282 more by their cue, stand and fall). Counted once, with all twelve seas there.
   - **25 December, 14:20 UTC: the new rise (order 15, `?standRise=path`, `claude/one-rise` 84bcecf1e) is ready for the owner's answer.** The gap is closed: nine Big seas, 36 waves, the turn at 1.2 and 1.5 s (each also 0.1 s early and late), down by 5 s, today and new: all six hands 322 and 283 of
     648. The line fixed beforehand (26 more) isn't crossed. L2 alone 46 and 26, 41 and 25 of 108; pump with R2 from 0.3 s 69 and 68, 64 and 52; slow pump from 0.6 s 61 and 70, 41 and 42. The coordinator counted the raw rides again with a reader of their own and got the same numbers; by the wave 16
     have fewer down, 6 more (chance 0.053). **The weak spot:** on Big, R2 pressed slowly from 0.6 s and the turn begun between 1.0 and 1.3 s: 78 and 93 of 144; from 1.4 s on 63 and 60. With R2 alone nothing changes. **Stability report:** without L2 109 of 109 pairs are the same in every number; Big
     with L2 and the turn at one second 15 and 19 of 26 last; two rides worse by the rule, both explained; the baseline moves only at the owner's word. **Limit:** the counted rides have the address of 23 December, without the foam's shorter push (`rollerToe=stage`); only the film's rides have it. If
     the answer is yes, it replaces `standRise=gentle` in the next version, and its check rides a few seas at the new address.
   - **A lead in today's pump on Big (25 December):** the turn begun while R2 is let go leaves 33 of 72 down within four seconds of the stick, begun while R2 is held 57 of 72, while it is pressed again 58 of 72 (R2 from 0.3 s; counted twice). Found after the fact and in one rhythm only. It is ridden
     again with the pulses shifted, the line fixed first, before the owner gets it as a tip.
   - **Order 18, first arm: the held turn thrown back is closed (25 December, 14:49 UTC).** The stick held on until the wave is back (4.5 m on Medium), then thrown the other way: up five seconds after the stand 0 of 16 on Medium seas 1 to 3 in each of the three stances (R2; L2 and the pump with the
     new rise), against 6 of 16 when the stick is let go; chance 0.031 by the wave each, the line allowed 2 fewer. Counted by the surfer track and again by the coordinator from the raw rides. Big was not ridden, so for Big it stays unanswered; no second form. The second arm, the weight forward out
     of the turn, rides on to Medium sea 9.
   - **The pump's timing, fixed before the rides** (`claude/one-rise` 9521b7713, `docs/research/stability/pump-timing/REGISTRATION.md`, read by the coordinator): nine fresh Big seas, the stick at 1.3, 1.5 and 1.7 s on both sides, only R2's pulses moved, two beats. A tip only if at least 10 in 100
     fewer are down within 4 s of the stick with R2 let go (under 0.05 by the wave), in each beat and at each stick alone, and the turn is not paid for. They ride on the other computer as `rise.pulse.B10` to `B18`.
   - **25 December, 15:17 UTC: the count of the new rise is finished** ([SEAS.md](https://github.com/vice7770/surfing-game/blob/claude/one-rise/docs/research/stability/one-rise/SEAS.md), `claude/one-rise` c968ad1d2; How the Surfer Moves, version 171). New in it: Medium with the turn begun 1.1 to 1.6
     s after the stand, 836 and 813 of 954 down, today and new (counted again by the coordinator). Not checked: how it feels, the front pump and the back foot on waves, Small and Practice, and the game with the new foam. The question is with the owner.
   - **Why the held turn thrown back fails, corrected:** the throw is only half of it. The held turn leans further and further by itself, and 14 of the 36 surfers who were thrown were already going down before the throw could act. The board does keep its speed (5.7 to 6.1 m/s when the wave is back,
     about 4.5 after letting go).
   - **25 December, 15:31 UTC: the owner says yes to the new rise** ("Lets go with your recommendation"; the recommendation was "Yes, put it in"). It goes into the owner's game as `standRise=path` in place of `standRise=gentle`, after its checks. The next version is `claude/next-build` 02d670c8e:
     0e655c22f (the owner's build) with the three small repairs (6df5949ff: the white puff beside a surfer after a fall, the white patch beside a loose board, and `foamSlide=mixed` for the thin straight lines in the foam) and 84bcecf1e. Its checks: every test that sees the change, the rides that
     must stay the same to the byte with `standRise=gentle`, the pages at High and Low, and the rides with the new foam's shorter push (`rollerToe=stage`), whose lines stand in the consult log before the first ride. The small repairs need their own word from the owner; without it the rise goes in
     alone. Main is not asked. The stability baseline stays a question of its own.
   - **Order 17 is closed (25 December, 15:46 UTC): the player's later press brings nothing on the new waves either** ([README](https://github.com/vice7770/surfing-game/blob/claude/later-press/docs/research/stability/later-press/README.md), `claude/later-press` a4c9d7290; counted again by the
     coordinator from the raw rides: the same on Big, within three rides on Medium, the same verdict). 62 cues on 56 waves, Medium and Big, seas 1 to 3 and 10 to 12, five kinds of hands. Up five seconds after the stand, pressed at once, 0.3, 0.6 and 0.9 s after the cue: Medium 39, 26, 13 and 7 of
     155, Big 59, 60, 61 and 53 of 155. The ride ends at about the same moment after the cue whenever the surfer stands up, so the wait is lost. No press holds the four lines; seas 4 to 9 are not ridden. Today's take-off stays, as the owner ruled on 12 December. **For every other count:** "up 5 s
     after the stand" is fair only between surfers who stand up at the same moment; where the moment differs, count from the cue too.
   - **25 December, 16:07 UTC: the joined build with the new rise, 02d670c8e (`claude/next-build`), so far.** 360 test files pass (4,127 tests, 23 expected fails), the long sea test passes in three lanes, 2,171 lines of comparison rides without the new rise are the same. Still running: the rides
     with the new foam and the stability report of six seas on the other computer (`next11.*`; the lines are in the consult log, entry of 15:48 UTC), the pages at High and Low, the rows and the settings walk.
   - **Order 20 (25 December, 16:28 UTC), on paper:** why the body is laid over too late, in the first turn and at the top (item 50). The September study of changing edges ([rail-change-study](../../research/rail-change-study.md)) ended at the same place, with the legs pushing the board across under
     the body as its next step; that was never built on the new rider.
   - **The new rise with the new foam (`next11.*` on the other computer, six seas, `claude/next-build` 02d670c8e): the first four of the five lines hold** (17:13 UTC, 25 December; lines in the consult log, 15:48 UTC; counted by the coordinator). (1) R2 alone: all 116 pairs the same in every row, not
     only the last. (2) L2 at the stand: down by 5 s 71 to 53 of 116 (Medium 42 to 36 of 64, Big 29 to 17 of 52). (3) Pump with the turn at once: 139 to 115 of 174 (Medium 77 to 61, Big 62 to 54). (4) Pump with the turn at one second: 117 to 119 of 174 (Medium 71 and 71, Big 46 to 48; at most 9 more
     allowed). The numbers of the older push were 71/54, 139/114 and 118/123: the shorter push of the foam changes nothing about the rise. (5) The stability report of the same six seas is still riding; Big sea 1: no ride worse, one Crouch turn that fell at 2.33 s lasts.
   - **The new rise passes its last check (17:45 UTC, 25 December):** the stability report of six seas with the new foam. 139 rides without L2 are the same in every field; with L2 on Big 11 → 7 of 26 are down. Two rides are worse by the project's rule, the same two as before the new foam: one lasts
     with its lowest reserve at 0.083 in place of 0.250, one falls 0.42 s sooner on a board that has stopped. All five lines hold. The version that goes in is e150d832e (02d670c8e with three lines of a report reworded). It waits only for the owner's word on the three small repairs of the foam.
   - **Order 20 is read and accepted (17:45 UTC):** [lean-in-time](https://github.com/vice7770/surfing-game/blob/claude/one-rise/docs/research/stability/lean-in-time/README.md). The board goes as far round as the area under the lean, within 3°. A quicker way in is worth 4 to 7° of the 70 to 80
     missing: no proposal, closed. On Medium the lean ends at the balance's own limit of 38° (`plannedLeanLimit`, 38° up to 8.5 m/s, 45° from 10.5). The feet have room there (58 of 130 mm), but the limit stays: to come up from 45° the board would have to go round by more than 80° a second at 7 m/s,
     and a held turn does 46 to 53.
   - **What comes next for riding:** order 21, what ends the rides after the first turn, first on paper from stored rides. The white runs along at about 5 m/s, so about 7.5 m/s keep a surfer beside it on Medium; ours has 4.4 to 4.8 when the crest is back. It goes to the surfer track together with
     the word that the new rise is in. The movement of its own on X for the turn at the top waits for the steep wall in the game.
   - **THE NEW RISE IS IN THE OWNER'S GAME since 18:40:23 UTC, 25 December 2026** (`claude/ride-look-legs` e150d832e, also `claude/next-build`; yes to the rise at 15:31 UTC, "Yes, all three" for the small repairs at 18:39). Address: 55 switches, `standRise=path` in place of `standRise=gentle` and
     `&foamSlide=mixed` at the end. All five promised lines held (see above). **What a player does with it, six seas, up five seconds after standing, turn at 0.2 s / at 1.0 s:** pump Medium 35 / 25 of 96 (16 waves), Big 24 / 30 of 78 (13 waves); L2 held Medium 6 / 4 of 16, Big 7 / 10 of 13; R2 alone
     as before, 6 / 5 of 16 and 7 / 6 of 13. So nobody needs to wait before the first turn on Medium any more, and on Big it makes little difference. The rides end just after the five seconds: nothing is known beyond. Order 21 (what ends the rides after the first turn) has begun on paper. The
     stability baseline has not moved; that is the owner's word.
   - **25 December, 19:50 UTC: order 21 is read and accepted** ([ride-ends](https://github.com/vice7770/surfing-game/blob/claude/one-rise/docs/research/stability/ride-ends/README.md)). 522 stored rides with a turn in the new game, 343 down within 5.1 s: the board too slow 218 (Big 51, Medium 167;
     nothing helps from 1.1 s before the fall), the first turn itself 78 (77 on Big; 0.05 s), the white 32 (all Medium; 0.8 s), other 8, the crest went by 7. On 10 of Medium's 16 waves all 18 hands go down; under a crest pace of 5.75 m/s 836 of 864 later-turn rides are down. By the boundary of 3
     December (a fall under 3.5 to 4 m/s is physics) 247 of the 343 are allowed.
   - **The pump's timing (letting R2 go around the first turn) is closed without a tip:** nine fresh Big seas, 6.5 points instead of the 10 asked. **Beside it, not registered: on Big the pump itself costs the first turn.** Down within 5 s, stick at 1.1 to 1.6 s: L2 alone 51 of 216, the two pumps 232
     of 432, fewer on 23 waves and more on 2 of 36; the new game's check rides at 0.2 s 6 of 13 against 54 of 78, at 1 s 3 of 13 against 48 of 78. The turn is as sharp and no slower. Medium: no difference. Counted again by the orchestration from the repository's files and with a reader of its own:
     the same.
   - **Order 22 (to the surfer track 19:50 UTC).** A, first: the tip itself ridden on new Big seas, about 30 waves: L2 alone, the pump all the way, L2 alone until the first turn is done and the pump after it. B: the search for the best any hand could do, copies every 0.4 s on the six seas, R2 alone
     among the hands, the copies ranked by something written down beforehand; if it belongs to the hand, a rule a player can follow and seas the search has not seen come before any tip; if to the wave, the crest's pace under which nothing lasts becomes a question for the owner (whether the prompt
     leaves those waves out).
   - **25 December, 22:14 UTC, order 22 part A: the tip for Big holds, "then pump" does not** (`docs/research/stability/pump-after/README.md` on `claude/one-rise` f5e58cfcf; lines pushed before the first ride; counted again by the orchestration from the raw files with a reader of its own, the same).
     Twelve fresh Big seas, 53 waves, the owner's game, the stick at 0.2, 1.0 and 1.3 s, 8 s watched. Down by 5 s of 159: L2 alone 43, the pump all the way 85, the pump after the turn 52, R2 alone 57; time up 6.18, 4.66, 5.53 and 5.47 s. L2 against the pump by the wave: fewer on 28, more on 1. **The
     owner's tip: on Big hold L2 from standing up through the first turn and leave R2 alone; don't start to pump right after the turn either.** When the turn begins makes no difference with L2 alone. Not ridden: a pump while the board runs straight, a pump played by hand.
   - **Order 23 (to the surfer track 22:25 UTC, while part B rides): why the pump brings no speed.** On paper first: the balance of energy over one pump cycle, on a board that runs along the face near the crest and on one that runs straight; which term eats the legs' work; from when on a pump is
     harmless; where, at which pace and at which moment of the press our own physics would give speed. The owner's ruling stands: pumping is physics, no bonus. At most one proposal, its line written before any count (G9's test: faster at the same height on the wave after three pulses, without L3).
   - **25 December, 23:26 UTC, the owner's first priority: "I see you have The tube on the reef on queue, / Straight up the wave, then a sharp turn at the top movement is more important to me".** Order 24 runs on `claude/wall-turn`: (A) one hand that watches the wave brings the surfer to the wall on
     purpose; (B) how many arrivals can be ridden at all if the body may choose the whole movement from the foot on, on recorded walls, first with the surfer put in at the foot; (C) the rule for the game, a family of whole movements chosen at the foot, corrected by what is felt and seen, the moment
     told by the place on the wall; (D) a switch that is off, the stick, the drawn body, a film, the owner's word. The first whole ride on the Canyon's own wall is shown to the owner as what it is, one ride a computer found.
   - **Corrected the same evening:** rides do NOT yet reach the steep part at 7.5 m/s. That was a bump of half a second, over the ground. Of 373 rides 6 met the wall (face 40 degrees and more), with 4.3 to 6.3 m/s through the water, and all fell within 0.35 s. The speed exists on the way down (11.7
     m/s at the bottom of one drop) and is lost on the flat. And the water runs back through the crest at about 5.3 m/s on Big 1 and 2.4 to 3.2 on Medium 1, against 0.7 on the test wall: first a table of the kindest walls. If none allows the turn, the owner gets the numbers (how much higher or
     slower the wall would have to be).
   - **Where the surfer starts** (card `start-place`). Breaking over place and time on five recorded seas: every bigger wave peels from x = 125 toward -x for 20 s and more, the white's edge at 5.5 to 7.8 m/s, the -x side stays open. The start is x = 105: the white is there within about three
     seconds. Counted now from today's start and 20, 35 and 50 m further along (`start.*`: the owner's game, six seas, nine player's hands; read per try; worth a question only if on both sizes a tenth more of the tries are up at 5 s, one in twenty fewer stand up at most, and the first turn is no
     worse). The start changes only at the owner's word.
   - **26 December, 00:50 UTC, ORDER 24.** The Canyon’s kind walls with their real flow: Big 1 has two of about ten seconds (8 to 18 s and 34 to 45 s: 1.66 to 2.0 m, 73 to 79°, crest 3.6 to 5.5 m/s, water over the top 0.6 to 1.3 m/s at one to two metres from the white), Medium 1 one spell (31.6 to
     35 s: 1.36 to 1.49 m, 66 to 68°, 0.8 to 0.9 m/s), Medium 2 none; Big 2, Big 3 and Medium 3 are still being read. Taken back: that the surfer must come 75 to 100° further round on slow walls; it is 3 to 9°.
   - The known whole turn is carried from the test wall (2.4 m) to walls like the Canyon’s in small steps. At 2.19 and 2.09 m it turns round (nose 57 to 60° up, about 115° round) and falls 1.7 to 1.8 s after the top; whole means two seconds. The search looked no further than that; it does now, and
     begins again from a calmer ride that must first be safe on its own wall.
   - **26 December, order 24 (the turn at the top, the owner’s first priority): what the night brought** (`claude/wall-turn`, folder `docs/research/stability/wall-turn/`). **A table of answers beside one whole ride:** every 0.05 s it says how much each of five movements changes for 37 things that
     are off. On the 2.4 m test wall 19 of 30 starts a third of the spread off are whole (13 before), 14 of 30 at a half, 2 of 30 at the whole spread; read by the place on the wall in place of the clock it is worse (17, 12, 1). It still knows everything, without delay: no player’s limits yet.
     **Carried to the Canyon:** with speeds and lengths scaled and the start left free, the ride came down to 1.89 m in ten walls and then into Big 1’s own recorded wave from 33.7 s: whole at 15, 27, 46, 75 and 86 % of the real water (nose 45 up at 0.88 of the height, 46 down, up 2.4 s after the
     top). Not whole at 100 % yet, and starts near by still fall.
   - **Where the wall is kind enough** (0.8 of its shape 2 and 3 m from the white, 60 degrees, at most 1.6 m/s over the crest, two seconds): Big 5 of 13, 6 of 10, 7 of 10 waves; Medium 3 of 5, 5 of 11, 3 of 7. Kindest: Big 1, 33 to 45.5 s, 1.78 m, 76 degrees, 0.8 m/s over the crest. **The law of the
     way in:** what carries a surfer up is the speed as the WAVE sees it, v² + c² − 2vc·cos(way) over 2g, c = the crest’s pace; for that wave 7.6 m/s over the ground at 50 degrees off the beach, 5.6 at 70, 4.6 at 80. The found ride needs 6.5 m/s through the water at 59 degrees with 5 m of green; 1.6
     s before that 9.1 m/s, 5.3 m in front of the crest: a bottom turn straight out of the drop. The wall stands at x 55 to 30, today’s start at x 105.
   - **Where the surfer starts, three of six seas counted** (`start.*`, player’s hands; today’s place, then 20, 35 and 50 m along the wave): Big 3: up at five seconds 18, 22, 16, 20 of 52; Medium 2 and 3: 29, 26, 28 of 119 and 33 of 111. Further along nobody is in the white and the time on the green
     face doubles (1.9 → 3.1 to 3.7 s; 0.7 → 1.4 to 1.8 s), but the rides end as soon, because the board gets too slow. By the line written before (a tenth more up at five seconds on both sizes) there is no question to the owner, only a finding; the last three seas are due.
   - **04:17 UTC, 26 December.** The turn at the top is whole with 95.7 % of the real water of Big 1 from 33.7 s, on the wall as it is now; the 86 and 89 % named earlier were on the wall before its last cure. The correction must begin at the bottom of the drop. In the game’s own running sea the test
     ride goes up the wall as on the bench; the page that shows it is `claude/turn-film` (local). Where the surfer starts is counted on six seas and stays as it is. A pump brings no speed (order 23, `docs/research/stability/pump-books/`). Numbers: my entry of 04:16 UTC in the consult log on
     `claude/the-record`.
   - **04:44 UTC, 26 December.** One ride of the turn at the top is whole on 100 % of the real water of a Big wave (Big 1, 33.7 s), and since 04:29 UTC on the sea started the game’s way, there only just (0.99 of a fall). It stands at an edge: put in off by 3 cm, 0.5 % of the speed and 0.5 degrees,
     17 of 30 starts are whole; by 10 cm, 1.7 % and 1.7 degrees 8 of 30 (on the 2.0 m test wall 30 of 30). In the last half second before the top ankles, upper body, legs and hips are at their limits about 40 % of the time. Next: the film’s ride with a longer ending, then one plan and one table made
     on several versions of the wave at once.
   - **05:55 UTC, 26 December: a correction.** “Whole on the sea started the game’s way” was on a recording of ten states a second. On the exact water the ride falls 0.5 s after the top. What stops it are the ankles, 0.7 s before the highest nose, while the board comes round 60 to 84 degrees in 0.3
     s at the foot; the speed is there. Only the running sea with the surfer pushing the water counts as whole.
   - **Step A on Big 1 and Big 2** (37 hands, five starts, 27 pairs of wave and start): 0 arrivals by the line. Short of most: the place along the wave in 19 of 27, the nose in 4, the speed in 3. A hand must turn up by the white’s end, not by the crest alone; 36 such hands ride next (`LINE.md` on
     `claude/wall-turn`).
   - **06:40 UTC, 26 December: THE TURN IN THE WHOLE RUNNING SEA** (`claude/wall-turn` bba28ecd6, `rides/big1-game-33.7-whole.jsonl`): nose 48 degrees up at 0.84 of the wall, level 0.65 s later, 42 degrees down 0.9 s after the top, then the body leans over: it stands 1.93 s after the top, not the
     2.9 s first told.
   - **“Standing” is judged by the body and the deck against the vertical (45 degrees), never by the game’s count of the fall**, which comes 0.7 to 0.9 s late (88841303c). By that measure 0 of 72 starts on the Canyon’s own waves pass, 19 of 30 on the 2.4 m test wall. In work: the end of the ride,
     from 0.9 s after the top on; then the film for the owner (low in front, quarter speed, front view).
   - **07:21 UTC, 26 December: A RIDE THAT STANDS AFTER THE TURN**, in the whole running sea (`claude/wall-turn` afaf2fc73, `rides/big1-game-33.7-stands.jsonl`): the same up to 0.9 s after the top; body past 45 degrees at 4.93 s, 2.5 s after the top (the first ride 1.7). It needs five corrections in
     the balance that are off in the game (four for the steep wall: how the board’s roll, the ankle’s angle and the body’s lean are read on a board that points up, and which way the hips push; and `bodyBank=hip`), and the computer moves the body directly until 2.5 s after the top. Not good yet: the
     middle of the board 14 to 16 cm under water 1.3 to 1.5 s after the top.
   - **Its film went to the owner at 07:16 UTC** (17 s: low in front, the same at a quarter of the speed, the game’s own front view; it stops just before the surfer tips over). Next, in this order: how fast a wall the turn bears (test walls of 1.6, 2.0 and 2.4 m with 1 to 6 m/s over the crest;
     today’s walls run 4 to 6, this one about 1), the landing’s depth, then hands that watch the wave.
   - **A trap for films of a stored ride:** the ride carries its own settings, and they win over the address. Taking a switch out of the address changes nothing; only one that is newer than the ride can be added there.
   - **08:01 UTC, 26 December: STEEP WALLS SLOW ENOUGH FOR THE TURN EXIST ON EVERY SEA, but our surfers never stand up on those waves.** All 43 walls of Big 1, Big 2 and Medium 1 are read (sea of 0749d2fc4). Crest’s pace up to 5.2 m/s: 23 walls, 21 of them with 3 s or more at or under 1.5 m/s of
     water over the crest; 5.2 to 6.2 m/s: 8 walls (2 of them); over 6.2: 12 walls (none). The pace decides, not whether the wall stands in a trough. The turn alone came through up to 1.8 m/s over the crest on a 2.0 m test wall (a first sign).
   - From the game’s start our surfers are on their feet at 12 walls, 11 of them faster than 5.2 m/s, because they stand up on the high waves only (3 of 13, 6 of 15 and 5 of 9 waves). **Next: where a surfer has to wait to stand up on the waves with slow walls,** then paddlers from there with six
     hands. A player can paddle there; the start itself stays as it is unless the owner decides otherwise. Whether the high waves’ walls run too fast for their height is with the water adviser.
   - **How far off its start the ride may be** (`rides/big1-game-33.7-stands2.jsonl`, 4a5e9424a, 2.58 s after the top; recording of Big 1, wave 7; strict measure, 2 s): up to 0.67 % of speed, 0.67 degrees, 0.1 m along and 0.07 m in front 34 of 72 starts stand, at twice that 20, at three times 13; an
     earlier ride in none. One table covers about 1 degree and 1 %, so a rule needs many rides. The depth at the foot stays at 15 to 17 cm after 325 more tries; closed for now.
   - **First arrival of a steering hand** by the rule of step A: Medium 2, wave 6, start 35 m along, one hand of 37, wall 1.34 m high; the surfer lost his balance 0.16 s later. Medium 1, wall 19 (104 to 109 s, 0.7 to 1.6 m/s over the crest, 1.3 m high) is the first wall for the turn on Medium.
   - **08:25 UTC, 26 December: THE NEXT TRY IS ON HIGH WALLS WITH CORRECTED WATER** (item 36). On eight walls that already have a surfer on their feet the water over the crest falls from 2.3 to 4.5 m/s to 0.8 to 1.0 (bench trial `slowWall.ts` on `claude/wall-turn`). Three reports are ordered: the
     same surfers counted in the new water; the found turn whole or not on its own wave; whole or not on Big 1, wall 16 or 19. If it fails there, the paddlers who wait nearer the beach come next: the slow waves turn white 165 to 195 m out, the high ones about 210.
   - **Three arrivals of a steering hand so far:** Medium 2 wave 6; Big 3 wave 12 (35 m along, 8.7 m/s, nose 55 degrees up, wall 2.09 m) and wave 6 (8.1 m/s, nose 59, wall 2.35 m). Medium 1, Big 1 and Big 2: none.
   - **One ride’s table reaches further from the side:** with the ring’s middle a degree nearer the beach 33 of 72 starts stand, with its own middle 11. The search for the next ride starts there.
   - **09:17 UTC, 26 December: point 1, the same surfers in the corrected water: it hurts nobody and lifts nobody.** Eight high walls, 118 surfers: Big (69) 8 fall sooner, 10 later, 51 the same; Medium (49) 4, 11, 34 (0.25 s counts). In the wall’s upper half 23 today, 27 in the new water; top
     quarter 10 and 13. Nobody drops to the foot who wasn’t there before. The reason: these hands ride along the foot and none steers up.
   - **A doubt was raised and refuted:** the slowed wall does not run away from its water. Square to the wall the water moves exactly as the wall does, today and in the trial (0.0000 m/s at 24 places on walls 16 and 19 of Big 1; `SteepPatch`: `extra = moves - c * nz`). What is left is a foot that
     runs faster than a real one: seen from the wall the water climbs at 0.3 of its height with 6.3 to 7.1 m/s where 4.7 belongs; at 0.8 it is near a real face (1.8 to 2.8 for 1.8).
   - **On test walls** whose crest and water have one pace the turn alone was found whole on 2.0 m from 1.20 to 1.85 m/s over the crest, on 2.4 m from 0.72 to 1.41, and down to a wall of 1.64 m at 0.84. **The upper ends are not the surfer’s limit** (corrected 10:12 UTC, 26 December): that search
     looked only 1.25 s after the top, and nearly all of its rides still stood when the look ended. Never quote 1.85 or 1.41 m/s as what the surfer bears.
   - **The waiting places are being ridden** (`top.wait.*` on the other computer since 09:15 UTC; line in `wall-turn/LINE.md`, 09:05): 24 places 98 to 210 m out, 5 to 45 m behind the line where the white runs, 15 s at rest, then the surfer paddles and gets up by the game’s own cue; six hands,
     today’s water, three seas. Counted: on how many of the 23 slow walls anybody is on their feet in front of the wall (1 today), and on how many in its upper half. 8 of 23: go on from there; under 4: no way as they are; between: the coordinator decides.
   - **09:57 UTC, 26 December: point 2, whole on its own wave in the corrected water, only just** (`claude/wall-turn` 72e044a5b). Big 1, wave 7 from 33.7 s, a wall of 1.87 m whose crest water runs as slowly as a real one: nose 46 degrees up at four fifths of the wall, 20 degrees below level 0.98 s
     after the top, −29 at the lowest, on the feet for 1.20 s; then the surfer’s posture gives way as the white passes. One ride, on the recorded wave, found by a computer, the same in three programs; not in the running sea and not playable.
   - **The two hours before that were the search’s own fault,** not the water’s: it looked 1.25 s after the top, took over a body that was already lost, and measured its rules too roughly. Mended, it went from 53 percent of the change to all of it in six minutes.
   - **Point 3 is in work:** the same ride led in small steps to walls 19 and 16 of Big 1 (2.4 m). Its state is due at 11:30 UTC whatever it is. If it is whole, the three real arrivals of a steering hand follow, one surfer a wall, in the running sea; if not, copies of the two walls set back to a
     real face’s pace (`slowed.ts`) tell whether the faster foot is what stops it.
   - **10:28 UTC, 26 December, the owner on the film:** "this video is good, but is more of a Floater then a snap. THere is no fast turn on the top, just a flouting sliding movement. use this a reference" (clip 53). And at 10:41 UTC: "the way its trick is probably done is compressing and then
     pressing the back of the board with the foot then very fast turning the body, then fall on the right side". The owner is right, and the goal was wrong: it asked for up, over and still standing, and named no speed.
   - **Clip 53 beside our film,** the nose’s direction seen from the beach (90 straight up, 0 along the wave; the clip’s slow motion taken as 4.5 times, a fifth either way; angles 8 degrees either way): from the highest nose to 45 below 0.30 s or less against 0.86 s; from 30 above to 30 below 0.12
     against 0.55 s; the quickest quarter second 117 against 56 degrees.
   - **The new line, a snap:** 1. the nose 60 or more at its highest, in the wall’s top quarter; 2. from there to 45 below in 0.5 s or less; 3. from 30 above to 30 below in 0.25 s or less; 4. 90 degrees or more in the quickest quarter second; 5. the tail in the water until the nose is level, the
     board’s middle not over the crest for longer than 0.15 s; 6. still standing 2 s after the highest nose by the strict measure. G13 stays the owner’s own last test.
   - **The owner’s four steps in the filmed ride:** compress is there, but the legs never open through the turn; the back of the board is pressed only at the very top, with 0.26 of the body’s weight on the feet (2.2 two tenths of a second before); the shoulders turn from 0.2 to 0.5 s after the top,
     about 0.3 s too late; coming down is there. In work: each step moved to its moment, first one at a time, then together, from the best standing ride; and the fast turn of 24 December from the test wall (126 degrees in 0.6 s) led to the Canyon’s own wall.
   - **A correction:** the upper ends of the crest speeds named for the test walls are where the search stopped looking, never the surfer’s limit.
   - **12:00 UTC, 26 December: the fast turn works on the game’s own wave, its landing is missing.** One ride of the search on Big 1’s recorded wave 7 (wall 1.87 m, from 33.7 s): the nose 60 up at 0.85 of the wall, 45 below 0.37 s later (the film 0.86, clip 53 0.30), from 30 above to 30 below in
     0.17 s (0.55, 0.12), 92 degrees in the quickest quarter second as the beach sees it (56, 117), the tail in the water, never above the crest. The surfer then stands for about a second; line 6 asks for two. The water in that wall is the corrected one (`steepPace=face`), which the owner has not
     decided on; the same ride is tried with `half`. Line 4 counts as the beach sees it, because the clip can only be measured so.
   - **The owner’s four steps are what makes it a snap.** In the fast turn on a 2.4 m test wall one step was left out at a time (`moves.ts`, README of `claude/wall-turn`, one ride each): without the push of the legs at the top, or without the fall to the new side, it is a floater again (never 45
     below, 0.8 to 0.9 s over the crest); without the throw of the shoulders 0.57 s in place of 0.42 to 45 below; without the weight on the tail the nose comes 50 up in place of 62 and the board spins on; without compressing 48 up and 0.50 s.
   - **A correction to the 10:36 entry:** in the filmed ride the shoulders are not thrown too late, they are over already at the foot of the wall. In the fast turn they go up the wall wound about 50 degrees toward the wave and are thrown over in the last 0.2 s before the top.
   - **What limits it now:** the hips push with 61 to 68 of their 100 N m, the ankles are at their end, the legs are fully open, and at the top the feet carry 0.6 of the body’s weight (1.0 on the test wall). **What made the surfer fall:** after the top they fall freely for 0.3 to 0.5 s while the
     rising water holds the empty board up in the wall. In clip 53 the hips drop and the knees fold from about 0.17 to 0.33 s after the highest nose; that is tried as a start for the landing. A first film shows the turn alone, so that the owner can judge it before more hours go into the landing.
   - **12:20 UTC, 26 December: the fast turn in the running game, and its landing on the recorded wave** (`claude/wall-turn` 61ff0c6c2, two ride files). *In the running sea* (Big 1 wave 7, from 33.7 s, today’s water, the found plan played without a table): the nose 58 up at its highest, 45 below
     after 0.45 s (clip 53: 0.30), from 30 above to 30 below in 0.20 s, 73 in the quickest quarter second; the surfer falls 0.6 s after the highest nose. The 0.37 s and the "about a second" told before came from the recorded wave. *On the recorded wave* the same kind of turn now lands: 45 below
     after 0.35 s, 30 to −30 in 0.15 s, 95 in the quickest quarter second, the tail in the water, never above the crest, still standing after 2.3 s by the strict measure. One line is missed: the highest nose is 59, the line says 60. One ride, one wave, one program; not checked yet in other programs
     or on other waves. Both hold in today’s water: the turn does not need `?steepPace=face`.
   - **Next for the turn, in this order:** why the running sea is worse than the recorded one, one cause at a time (each recorded step is kept after the surfer’s push, not before; the game answers the wall in cells of 7 cm); the landing in the running sea; the missing degree; then a rule, as a
     proposal first. A film of the turn alone from the running game is being made for the owner. **A hint from the other computer** (its LONG-STEP.md, 12:40 UTC): one of four sharp turns of today’s surfer comes 15 to 41 degrees further round after 3 s when the water takes two steps of 1/120 s in
     place of one of 1/60; the other three show nothing.
   - **12:48 UTC, 26 December: the fast turn lands in the running sea, in one ride** (`claude/wall-turn` 4c8ffd5ce, `rides/big1-game-33.7-snap-lands.jsonl`; Big 1 wave 7, from 33.7 s, today’s water, a plan played without a table until 2.3 s after the highest nose, then the game’s own balance).
     Against the line: 1. nose 59 at 0.87 of the wall (60 asked, missed by a degree); 2. 45 below after 0.39 s; 3. from 30 above to 30 below in 0.19 s; 4. 81 in the quickest quarter second as the beach sees it (90 asked, missed; clip 53 has 117); 5. the tail in the water until the nose is level, the
     board’s middle never above the crest; 6. still standing 2.7 s after the highest nose by the strict measure. The nose every 0.1 s from its highest on: 59, 44, 15, −17, −50, −63; clip 53: 83, 55, 12, −45, −63, −68.
   - **Ridden again by the coordinator on newer code** (the film branch’s player, two addresses): the turn is the same to the degree; body and deck off upright 28 and 35 degrees 1.0 s after the highest nose, 9 and 8 at 1.5 s, 27 and 24 at 2.0, 44 and 43 at 2.5, past 45 for good at 2.7 s. In the code
     it was found in, the surfer stands for 3.5 s. **The landing is fragile:** between the two versions the ride differs by 0.5 micrometres in its first step, and that has grown to 0.05 cm at the highest nose, 32 cm and 17 degrees 1.37 s later, and a metre at 2 s. Neither the switches nor the
     physics differ. Three programs of the same code are bit-identical and say nothing about it.
   - **After the turn** the surfer runs straight to the beach, slows from 8 to 10 m/s down to 3 to 4, and the end of the white passes them. In clip 53 the surfer is back along the wave within 1.5 to 2 s.
   - **Orders since 13:00 UTC:** the ride counts as landed only if it also stands 2 s with the board started 0.1, 1 and 10 mm off (three rides each). Then how far a start may be off (1 percent of the speed, 1 degree, 10 cm along, one step late), with a table whose weight covers the two seconds after
     the top. If the table doesn’t hold it, a hand that corrects through the landing comes before anything else. Then the way back along the wave (from 2 s after the top within 30 degrees of the riding way, 5 m/s or more, on the feet at 5 s, not caught by the white). Then a proposal of ten lines for
     a rule, read before anything is built.
   - **The drawn body hides the throw of the shoulders** (found by the film’s builder, 12:45 UTC): the ride turns them 103 degrees, the picture shows about 23, and 0.08 s late. With `?bodyMoves=clips`, `clipsTrunk` (`src/scene/rig/HumanoidRig.ts`, about line 3207) sets chest and hips from the clip’s
     pose alone and overwrites the ride’s own twist. No film before that is corrected: a new switch, off, lets the chest follow the ride on the way up and round the top. Its lines: 80 percent or more of the ride’s range, furthest over within 0.03 s, chest against hips at most 45, hips against feet
     40, head against chest 70, no arm through body, leg or board; off is equal to the bit, and nothing changes in a ride that never goes to the top.
   - **13:30 UTC, 26 December: how firm the landing is** (the turn’s builder; study files not committed yet, on 4c8ffd5ce). *Why the coordinator’s ride went another way:* when a surfer is put on the water from a file, the game’s 7 cm cells still hold what another board asked for. With `steepCell`
     set to 0 for that one call the newer code rides the file to the last digit (331 ticks, greatest difference 0.0). The line goes onto the film’s branch (`src/dev/foundRide.ts`); in play nobody is put on the water from a file.
   - *Starts moved aside*, six rides each (along, across, both), standing 2 s by the strict measure: without answers 0 of 6 at 0.1 mm, 1 of 6 at 1 mm, 1 of 6 at 10 mm; with the ride’s table 6, 5 and 2 of 6 (4 of 6 at 10 mm with another price). The turn itself stays in all of them but one. So the
     landing alone was luck, and a table holds it within about a millimetre. The reason: in the half second after the top the feet carry 0.2 to 0.4 of the weight, and what is off grows 30 to 45 times even with the table (100 to 1000 without).
   - *A calmer landing* is found on the recorded wave (not in the running sea yet): all six lines kept, nose 60, 45 below after 0.37 s, and after the top no muscle uses more than 80 percent of what it may. The game’s own balance can take over from it 0.8 or 1.2 s after the top; from the older
     landing it never could (144 hands, all down within 0.3 s). With the stick alone nobody stands 5 s yet; the best of 144 hands stands 3.7 s and turns back along the wave, and loses its speed (9.7 m/s at 0.8 s, 6 at 2 s, 4 at 3 s).
   - *In the corrected water* (`?steepPace=face`, the landed ride once, its numbers unchanged) the turn stays: 59 up, 45 below after 0.42 s. The landing is lost at 0.38 s.
   - **Waiting nearer the beach is closed** (three seas ridden on the other computer, 24 places, 1,172 waits, 236 surfers who got up): somebody stood in front of 5 of the 23 slow walls (Big 1 none of 9, Big 2 2 of 9, Medium 1 3 of 5), on 2 of them in the upper half. No single place serves more than 2, and a player can only be at one place; that decides it. The same surfers stood in front of 15 faster walls, on 6 of them in the upper half.
   - **So the fast turn has to work on the walls that are met.** Next, on the other computer (`top.snap.*`): how much water over the crest the fast turn bears (the easier one bore 1.8 m/s, but it sat on the crest for most of a second), and the turn alone on Big 1’s walls 16 and 19, from a moment at
     which one of the game’s surfers stands in front of them, in today’s water and in a real face’s.
   - **14:44 UTC, 26 December: the landing holds in the running sea** (`c2`; always with the ride’s table of corrections, on the newest code). The board starts as found and 0.1, 1 and 10 mm aside in three directions, one ride each: 10 of 10 stand 2 s after the highest nose by the strict measure
     (2.10 to 2.15 s; then the plan ends and they fall). The turn is the same in all: nose 59, 45 below after 0.40 s, from 30 up to 30 down in 0.17 s, 86 to 87 degrees in the quickest quarter of a second as the beach sees it. Lines 2, 3, 5 and 6 hold, line 1 misses by 1 degree, line 4 by 3 to 4. The
     coordinator rode one of the 10 mm starts again with the film page’s player: nose 59, body and deck within 45 degrees until the game counts the fall 2.17 s after the top, as in the finder’s file.
   - *Why a centimetre was enough to lose the older landing:* the game’s fall test (`capture()`, `src/physics/humanBalance.ts`) is not asked while the feet carry less than a fifth of the weight, and in the turn they carry 5 to 20 percent from 0.24 to 0.47 s after the highest nose. The older ride
     went past a fall there by a hair. The search now keeps what the test would say asleep under 0.4.
   - *What the correcting hand has to know* (recorded wave, one kind of thing taken away at a time, 6 starts each): without how fast the board turns or how fast the body moves over it there is no turn; without the board’s lie, the body’s place over the board, the way through the water or its own
     muscles nobody stands; without the place on the wall 4 of 6 stand; the weight on the feet isn’t needed. *How few numbers tell the turn:* the shoulders one every 0.1 s, the lean and the ankles across one every 0.2 s, the legs one every 0.27 s, the hips’ twist and the ankles lengthwise one number
     each.
   - *The way back along the wave is found on the recorded wave* (`b2`): the plan ends 1.0 s after the highest nose, then the game’s own balance rides with a player’s hands: the stick half toward the wave with L2 for an eighth of a second, from 1.22 s R2 with the stick a quarter away from the wave,
     from 1.87 s R2 with the stick let go. The nose points 27 to 38 degrees off the beach along the wave, at 4.8 to 7 m/s, for the 6 s that were watched. What takes the speed is the water’s push on the bottom of a board with its nose up (1.4 of 2.9 m/s). Next: the same in the running sea.
   - *The short film of the turn alone* went to the owner at 14:34 UTC (the older landed ride, with `?lipShoulders=ride`, off by default, `claude/turn-film` 661dcb2ed: the picture draws 90 of the ride’s 104 degrees of the shoulders’ throw, 10 before). The question was whether this is the turn meant.
     **The owner’s answer, 16:31 UTC, 26 December: “Yes, this one.”** So the movement is settled: the fast turn of that film, with the numbers in `LINE.md`. Still to come: that the surfer stays up after it from many starts, rides on along the wave, reaches the wall by the hand, and that the player’s own buttons start it.
     Nothing of it goes into the game before a hand can do it and the owner has said yes to that.
   - **15:15 UTC, 26 December: the turn is firm, the landing is not** (`claude/wall-turn` 16e11ba7f; `c2` with its table on the kept sea, each start 2 s by the strict measure / the turn itself). 1 percent of the speed 2 of 10 / 10 of 10; 1 degree 0 / 10 of 10; 10 cm along 6 / 10 of 10; 10 cm nearer
     to or further from the crest 1 / 10 of 10; one step (1/60 s) late or soon 0 / all; all four together at a third 0 / 24 of 24. In all **the turn holds in 74 of 74 rides, the landing in 9.** The 14:44 entry (“holds a centimetre aside”) stays true for that much and no more. Without the table the
     landing holds in 0 of 19 on the kept sea and 0 of 1 in the running one.
   - *A ride that carves along the wave as it lands* (`r1`): the body goes into the new side at the very touch-down, 1.1 to 1.7 s after the highest nose, so the surfer stays on the lower face, 1.5 to 3.5 m in front of the crest. After the older, straight landing no hand brings the surfer back (84
     hands at 7 moments, 3.3 s at best: they are 4 to 5 m out on the flat). On the kept sea `r1` rides to its end, 5.6 s after the top (the game’s fall test), by the strict measure 2.87 s. **In the running sea it falls after 2.92 s, where the strict measure had said** (two code versions, the same
     digits; 10 mm aside 1.45 and 1.77 s): the surfer has climbed back to 1.5 m in front of the crest, the wall steepens there and the feet get light. Degrees off the beach along the wave and m/s at 1, 1.5, 2, 2.5 and 2.8 s: 12/7.6, 38/8.8, 34/4.8, 50/5.3, 54/5.0. Next, an hour at most: only the
     player’s hands after the plan, judged by the strict measure, with the stick away from the wave sooner.
   - *How few numbers keep the turn* when each muscle is thinned on its own: ankles lengthwise 1, hips’ twist 1, legs 5, ankles across 6 to 7, lean 6 to 7, shoulders 12, about 30 together; none of the thinned rides stands 2 s without a new table.
   - **The rule, a study on the bench since 15:16 UTC (nothing in the game, no switch).** The builder’s proposal: four parts, each begun by something felt and not by the clock. *Press* (the legs fold, the weight goes to the tail, the shoulders wind toward the wave); *drive* (the legs open and the
     shoulders are thrown while the feet carry one to two body weights); *fall* (the body to the new side, the feet light, the tail in the water until the nose is level); *catch* (the legs long at touch-down, then folding, the nose about 7 degrees under level, the weight forward, and at once the
     carve along the wave). Seen once when the player says “now”: how high on the wall, how far from the crest, how fast the lip comes. Felt at every step: the board’s lie and turning, the body over the board and its speed, the way through the water, its own muscles. About 30 numbers, and a small
     correcting table for each part, read by how far the part has come.
   - *The coordinator’s conditions:* 1. first gate, today, on the home wall alone: learned from 20 starts at once (5 percent of the speed, 5 degrees, 30 cm, a step late or soon), judged once on 30 unused starts: the turn in 24 of 30, two seconds standing in 15 of 30. Missed: say what fails, no
     second wall. 2. Then ten walls like home overnight, one wall and one whole sea kept out; stop line on the kept-out wall in the running sea: the turn in 8 of 10, standing in 5 of 10. 3. Those starts are the ones a player’s hand really brings to the walls (the climbs ridden on the other
     computer), not a cloud round the found ride. 4. The buttons are the owner’s: on the bench there is one event “now” and one side, R2 held before it. Settled already: X is the weight on the back foot, R2 is Compress.
   - **16:02 UTC, 26 December, corrected 16:25 UTC: a surfer rides beside the steep wall fast enough, but not from today’s start** (six seas ridden on the other computer, `top..arrive.*`, three Big and three Medium, 26 ways of steering without eyes for the wave; counted by the coordinator from the end rows, the turn’s
     builder checks it). An arrival in this count: beside the standing wall, on the flat in front of it, with 7.6 x the root of (height / 2.4 m) m/s through the water or more, the nose 45 to 70 degrees off the beach, 3 m of green or more. By waves on which a wall stands for 2.5 s while a surfer is up: **today’s start 0 of 14; 20 m
     further along the reef 7 of 12; 35 m 10 of 13; 50 m 11 of 15; 60 m 14 of 15** (any hand). The best single hand from 35 m (stick by the time to the wave, L2) arrives on all 6 of its waves with a wall. They come 10 to 18 s after the stand, in trim along the wall, at 8 to 11.5 m/s (6.3 to 7
     needed), 2 to 7 m in front of the crest. Starts further in as well bring nothing (1 or 2 waves).
   - *What waits for them there:* 1.4 to 4 m/s of water over the crest on most of these walls in today’s water (0 to 1 on one of eleven). How much the fast turn bears is ridden on the other computer tonight (`top.snapwalk.more`). *The start is the owner’s decision.* The count of 25 December said a
     start further along doubles the time on the green face and takes the white away, with as many surfers up after five seconds, so nothing was asked. It goes to the owner together with a turn that works from there, with a film.
   - *The builder’s own count of the same files (16:24 and 16:29 UTC):* most of these surfers never go up the wall. By `LINE.md`’s definition (the board comes up through 0.12 of the wall’s height) there are only 2 such climbs from 35 to 60 m further along, on 2 waves; the hands of these rides had no order to climb.
     **But they stand where the found ride starts** (corrected at 16:50 UTC below: only in speed, direction and distance to the crest, not along the wave). That ride begins 5.6 m in front of the crest at 7.9 m/s, nose 51, and is at 6.2 m/s and 3.5 m when its plan begins, one second later. The 317 arrivals on 21 waves, scaled to that wall and laid beside every moment of that second: in the middle 10 percent
     faster, 2 degrees further round and 3 cm off in the distance to the crest. Within the first gate’s cloud (5 percent, 5 degrees, 30 cm) 19 rides on 6 waves, within twice that 87 on 14, two thirds of them beside its first 0.3 s. (The green left along the wall is not counted: they have 4 to 46 m, the found
     ride 3.4.) So what is missing between today’s hands and the turn is one second, from beside the wall down to its foot and up. The other computer rides that second next: the surfer copied at the arrival, each copy with another stick. It gives the rule its real starts.
   - **16:24 UTC: a ride that goes on (`r2`).** The landing of `r1` with other hands after it (stick and trim only, R2 held): in the running sea the surfer stands 4.75 s after the highest nose by the strict measure (two code versions, the same digits), on the kept sea 5.38 s. Degrees off the beach along the wave and
     m/s every half second from 1 s: 12/7.6, 38/8.8, 35/4.8, 46/5.2, 45/5.7, 29/6.7, 72/6.5, 103/5.8; at 4 s they climb the wall again, at 5 s they are over the crest. It holds from this one start only: 10 mm aside 0 of 6 stand 2 s on the kept sea, and 1.45 s in the running one. The same carve is being looked for
     from seven starts at once.
   - *Asked at 16:24 UTC, one process beside the gate:* whether the falls at touch-down are the body’s or only the fall test’s. `captureStep` reads the root of (felt g / height) from a 0.1 s mean while the feet are still light, although the load rises three to five times inside the test’s own horizon. First reading, 16:29 UTC: where the test puts the weight 1.4 m beside the feet, the body itself is 0.1 to 0.6 m from their middle, at a felt weight of 1.3 to 6.5 m/s2 in place of 9.8.
   - **16:44 UTC, 26 December: the falls after the turn are the body’s own, not the fall test’s.** The 74 starts a little off, three ways: the test as it is 9 stand, asleep 0.3 s longer 6, its rate from the full 9.8 m/s2 up 2. On the bench the ride goes on after the test’s call, so the body can be
     watched: it goes past 45 degrees for good in 64, 68 and 72 of them, the largest lean in the middle 136 degrees. At touch-down the body’s middle stands 0.27 m from the feet’s middle in those that stand and those that fall alike; what differs is its drift toward the nose, 0.8 m/s where they stand
     and 1.35 where they fall. So the test needs no cure for this, and the rule has to bring the body down further back.
   - **16:50 UTC, 26 December, a correction: the arrivals aren’t in the steep part of the wall.** The steep shape is short along the wave: 0.93 of it stands 3 m from the end of the white, 0.76 at 5 m, 0.38 at 8 m, nothing past 10. Counted again by the coordinator over eight files (waves with a
     standing wall; right speed, direction and distance to the crest; and of these within 2.5 to 4.7 m of the white, any of 26 hands): from today’s start 0 of 16 waves, 20 m further along 2 of 16, 35 m 4 of 14, 40 m 2 of 4, 50 m 0 of 21, 60 m 0 of 18. No single hand does it on more than 2 waves. In
     the middle they ride about 20 m ahead of the white, and each ride’s nearest moment is 9 m from it. So what is missing is not only one second of steering: the surfer has to let the white come near first. And 35 to 40 m further along serves the wall better than 50 or 60.
   - *Next on the other computer, before the walks to faster walls:* the surfer copied while trimming beside the wall, 84 copies that let the white come nearer in different ways (back toward it, straight down, less far along; L2 or R2) and then go up; four seas to choose the hand, six other seas to
     count it. Line: one hand from one start on half of the waves whose wall stands, within twice the first gate’s cloud, the balance’s reserve never under 0.3.
   - **The rule's first gate, 18:30 UTC, 26 December: missed, by the landing alone** (bench only; one wave, Big 1's wave 7, a kept piece of the running sea; 30 starts nobody had used, seed 20261226; counted again by the coordinator from the raw rows). The turn (45 below within half a second, 30
     above to 30 below within a quarter, on the wave) in **25 of 30**, the line asked for 24. Standing two seconds later, strictly, in **0 of 30**, the line asked for 15. All fall 0.07 to 0.82 s after the highest nose: 14 by the balance, 2 by the balance with the posture, 14 because body and board
     come apart. In 21 of 30 the weight was not back on the feet when the fall was called. The 25 turns are lower than the filmed one (nose 38 to 58, the film 59) and mostly slower (62 to 87 degrees in the quickest quarter second, the film 86 to 87).
   - **What it says:** many starts can be brought through the turn, by a set of 25 rides, each made for a start that was lost, and 1,080 practised starts that say which ride to take. Nothing yet about landing them: the rides were steered for the turn only. Learning from 20 starts at once lost the
     turn (16 to 5 of 30). Which offset costs the turn: the way at the start (13 of 58 starts more than 1.7 degrees off lost it, 1 of 32 between). Which costs the standing: all of them; with only one thing off 2 of 27 stand.
   - **What follows (order of 18:44 UTC, a new builder at xhigh, `claude/wall-turn` from f61540b7b, HANDOVER.md there):** first what the body can still change in the air and how wide one landing is; then either a second choice in the air, or a turn whose release already lands; then the same line on
     30 new starts (seed 20261227) by 02:00 UTC on the 27th; other walls only after a pass. A lower and heavier turn is allowed if it meets the three lines; how it looks is the owner’s to judge.
   - **The owner on the film of the ride that goes on, about 21:34 UTC, 26 December: “to work later, the video the snap on top is correct concept and a good direction right now. But the snap is faster and more explosive it is a result of the player perfect timing on the top of the wave the player
     might fall or leave the wave if not done. The player should press the back foot and do a fast turn to result in the snap. Its too slow right now”.** So the concept stays and the speed does not; the event is the player’s own, the back foot pressed and a fast turn of the stick at the top; a wrong
     moment may end in a fall or off the wave (movement-gaps.md, section 5, 12 to 14).
   - **How far off it is, both read alike** (the nose as seen from the beach, from its highest): the film’s ride `r2` turns 81 degrees in its quickest quarter second and is 45 below after 0.40 s; the surfer of clip 53 turns 117 degrees and is there in under 0.30 s (its slow motion taken as 4.5
     times, a fifth either way). So the real one is about 1.4 times as fast.
   - **What follows (order of 21:37 UTC, the same builder):** the landing’s search comes to a clean stop by 23:15 UTC, without a judged gate for the slower turn (seed 20261227 stays unused); then first what holds the turn’s speed back, by a budget of what turns the board and by which numbers stand
     at their limit, then a faster turn: nose at least 60, 45 below in 0.30 s, 30 above to 30 below in 0.13 s, 110 degrees in the quickest quarter second, standing 2 s. First suspect, not proven: the game’s surfer turns the whole upper body as one piece, 50 degrees either way, without a spine that
     adds its own 45. The best ride by 07:00 UTC on the 27th, with what a press too early or too late does to it; a rule for many starts only after the owner’s yes to the faster turn.
   - **What holds the snap back (22:21 UTC, 26 December; bench, the film’s ride on its kept piece of a Big wave, a computer moves the body): the body’s own weight on the board, not the range of its twist.** From the highest nose to 0.2 s after it the board’s spin goes from 3 to 384 degrees a second.
     Hips and shoulders give 422, the fins 285, the hull 37; the weight and the push through the feet take 381 away (ankles 192, legs 150, sway 39), because the body stands about 20 cm behind the board’s middle. From 0.2 s on the feet carry under a quarter of the weight and the board only coasts. In
     the last tenth before the top the throw turns the board the wrong way and the water holds it, so the first tenth after it gives 10 degrees, the real surfer’s 28.
   - *Tried from that one ride:* a wider twist (1.6 rad for 0.87) gives about 5 degrees more in the quickest quarter second, less than two seeds differ (7); hips twice as strong 4; an earlier throw is worse. With the game’s own body the best is 91 degrees and 45° down after 0.35 s, falling after
     about a second (the line: 110 and 0.30). *Next:* the feet light and the weight further forward just after the top, searches from other beginnings. *The slower turn’s landing* levelled off and is stopped: 11 of 120 fresh starts stand two seconds later (the turn came in 86). It has no judged
     gate.
   - **26 December, 23:22 UTC, the owner: “skip the snap for now”.** Paused; nothing runs. State, numbers, commands and the next three steps: `docs/research/stability/wall-turn/HANDOVER.md` on `claude/wall-turn` 8aaa46676. The quickest ride found, `fast1`: 120 degrees in the quickest quarter second
     (the clip 117, the film the owner saw 81), 45 below 0.32 s after the highest nose, falls after 0.90 s. The best that stands, `fast-stands`: 90 degrees, 0.35 s, stands 2.08 s. Both on the recorded wave, a computer moves the body. Don’t ask for it; take it up again at the owner’s word.
   - **27 December, about 14:10 UTC: work goes on (the owner: “continue”), the snap still rests.** The owner gets the film of the quickest one (`fast1`: from the beach at full speed, the same slowed down four times, from the channel) with one question: shall this work go on now? Nothing is started
     before their yes.
   - **27 December, 14:08 UTC: the owner, on the film of `fast1`: “Yes, go on”, and about 14:14 again: “Yes do it now”.** Order 26 on `claude/wall-turn` (a fresh builder, Opus 5.6 at xhigh). It was first to land `fast1`; at 14:13 it was changed by the owner’s next words (item 54): no landing search
     for a turn that is no real snap yet. First what physics it is, then what 1, 2 and 3 m/s more speed into the wall do to it.
   - **What physics the snap is** (bench, kept piece of Big 1, wave 7, the builder’s numbers; the running sea’s ride of the film says the same): a falling body falls with 9.76 m/s², so gravity is right. But from the highest nose to 45 below, the feet carry only 0.22 to 0.31 of the weight in the
     mean, in `fast1` nothing from 0.3 to 0.6 s. The nose goes round 103 to 118 degrees, the body’s way only 47 to 59, and that is mostly its weight. The body rises with 1.9 to 2.3 m/s at the quickest. The board goes 7.0 m/s through the water at 1.5 s before the top, 4.7 to 5.0 at 0.9 s and 2.3 to
     2.8 at the top. On paper a body at 5 m/s thrown round by 120 degrees in 0.4 s needs about 2.7 body weights on the feet all the way.
   - **14:25 UTC on 27 December: what is missing is the low turn, not the turn at the top.** `fast1` seen from above: the stick is untouched until 0.7 s before the highest nose, the nose points 38 to 46 degrees toward the beach until 0.9 s before it, and the wave lifts the surfer. In the last 1.1 s
     the nose comes round 48 degrees, then 99 degrees in 0.6 s. Real boards with sensors (PLOS ONE 2020, doi 10.1371/journal.pone.0232035, Tables 2 to 4, means of 2,060 pairs of turns): low turn 80 degrees in 0.8 s from 7.1 m/s, then at once the turn at the top, 137 degrees in 1.0 s at 6.4 m/s.
     Order 26 now rides more speed (1, 2, 3 m/s) and other directions (25, 50, 75 degrees further round) into the wall; the low turn itself is the order after that. The whole entry is in the consult log of the same day.
   - **What holds the snap's push back (15:21 UTC on 27 December): the game's own rule on the legs.** `projectionCatch` (`AttachedRider.ts`, compress-exit, 29 October) lets the legs lengthen no faster than g·√(m/k), 0.40 to 0.57 m/s, when Compress is let go, so that the feet never leave the board:
     without it 9 of 14 riders fell out of compressed low turns. The builder read 0.59 m/s before the top in every stored snap; in the timing report's first run through the owner's game 8 of 9 turns up the wave read 0.59 to 0.65 over their best quarter second. The clips, read alike (hips to the deck
     point 0.38 from the tail, flat pictures, 20 to 30 percent error): 2.1, 1.2, 1.3 m/s (clip 52) and 1.5 (clip 55, 2.1 at its quickest); they fold at 2.8 to 4 m/s, ours at most 1.5 (`CROUCH_SPEED`). **Not a finding yet: that lifting the rule gives the snap.** Being tested on the bench with the
     existing switch `extension: 'old'`, rule on beside rule off. The rule stays for ordinary riding.
   - **The first direction (bench, one kept piece of Big; nothing here counts as a snap):** entering the wall's foot at 7.8 m/s and 11 degrees toward the wave, the clips' legs turn the board from the highest nose (64) to 45 below in 0.28 s with the body level beside the board (92 degrees off
     upright, as in the clips), but low on the wall (0.62 to 0.64, the line is 0.75), the body's middle rising at only 1.7 m/s, and the posture is lost after 0.8 s. `r2`'s legs give the climb without the turn. More speed alone (+1 to +3 m/s) keeps the turn and weakens the push.
   - **First numbers with the legs' rule lifted (15:55 UTC, read from the bench's logs, not handed back yet):** with the same hand numbers the legs reach 0.9 to 1.1 m/s instead of 0.59 and the body's middle rises 0.2 to 0.4 m/s quicker, not the 0.7 to 1.0 predicted, so the rule holds only a part of
     the push. Searched again with it lifted, from the +11 degree entry a small snap lands (nose 49, at 0.53 of the wall, 45 below after 0.30 s, push 1.65, stands 2.2 s) where with the rule nothing stood longer than 0.8 s; from `r2`'s own way it brings nothing. `r2`'s own way with the new wishes and
     the rule on: nose 60 at 0.74, 0.35 s, push 1.46, stands 2.3 s. More directions are being searched.
   - **The legs’ rule is a part, not the reason** (27 December, 16:33 UTC; order 26, claude/wall-turn 987cd8e1f, bench, one kept piece of Big, a computer moves the body). Lifted, the middle of the body rises 0.2 to 0.4 m/s quicker, not the 0.7 to 1.0 predicted. The small snap with the clips’ push
     LANDS from 11 degrees up the wave at 7.9 m/s with the rule lifted: nose 59 at 0.64 of the wall, 45 below after 0.32 s, push 1.72 body weights before the top, rise 2.1 m/s, stands 2.3 s to the end of the reading; with the rule on it falls after 0.5 s. From 14 degrees toward the beach, as our
     surfers come, it turns (61 at 0.76 to 0.82, 0.37 s, push 1.70 to 1.77) but falls after 0.7 to 0.8 s with the rule on or off: from 0.3 s after the top the feet carry nothing. Running: from the landed one in steps of 5 degrees.
   - **Corrected:** the 8.8 m/s (9.1 at most) for our own low turn at the wall’s foot came from the time map’s first run; the stored base says 7.64 (6.36 to 8.72).
39. **Paddling and lying down: more real, more animation, and the same physics as the riding** (2026-12-23, about 15:02 UTC, direct in the orchestration's session).
   - **The owner's words:** "can we also work on the paddling needs to be more realistic and also needs more animation. I would also like the laying down to share the physics of the surf so it becomes more smoth."
   - **What it asks:** the surfer who lies and paddles gets the same giving body as the one who rides, so that lying, paddling, pushing up and standing flow into each other; and the drawn paddling moves like a real paddler's.
   - **Today:** the lying body is one stiff block on the board, with a sideways shift of 10 cm at most and nothing that bends. The stroke is a fixed path of the hands. The board points 11° up while paddling, with the tail 26 cm under
     at rest ([the inventory](https://github.com/vice7770/surfing-game/blob/claude/the-record/docs/research/new-rider/ocean-states/INVENTORY.md), states 1 and 2). The sit is only drawn.
   - **Dispatched about 15:08 UTC:** the lying body's design (`claude/lying-body`, Opus 5.6, xhigh; the coordinator reads it before anything is built, then behind `?lying=body`), the drawn paddling (the movement builder of item 35,
     behind `?bodyMoves=clips`), and two readers of clips and studies. The rides after the stand must stay as they are or get better, by the stability report. Controls stay.
   - **Two independent reads** of real paddling ([`read-1.md`](../../research/new-rider/paddling-2026-12-23/read-1.md), [`read-2.md`](../../research/new-rider/paddling-2026-12-23/read-2.md); six clips, seven studies) and today beside them:
     G14 of `docs/research/movement-gaps.md`. **The film of today** (paddling from the side and the front, getting up; Canyon, 15:28 UTC) is with the owner, to compare later.
   - **First step of the drawing** (`claude/human-moves` acb100b1a, 15:33 UTC, accepted): the shoulders roll 10° against the board, the arm swings wide and low, the chest lifts with each pull (16 to 21°) and comes down in the sprint, the head
     stays level. A picture went to the owner as a first look. Next: getting up without kneeling, with the hands down until the feet land; then heels up, lying still, white water; then a film from the same places.
   - **The board rolls the wrong way round in the stroke:** toward the pulling arm, in the clip toward the arm over the water (measured on the recorded ride). It is the ride's rule, so the lying body's design has to settle it.
   - **The lying body's design is accepted** (16:01 UTC, `claude/lying-body` 090ea458f; picture with the owner): one living body from lying to standing. Lying is as smooth as riding already; getting up is 10 to 15 times rougher, because the stiff body comes
     loose from the deck and is put back in one step. Steps: (1) getting up and holding on, (2) hips, waist, legs and the board's roll, (3) the stroke, (4) weight and trim under a switch of its own. Each ends with the stability report's quick run. The
     coordinator's changes: lying down again, the climb onto the board and the duck-dive use the same body; the way up stays 1.20 s; today's paddling speeds stay; no rule for the board's roll. The board's volume stays (it isn't the cause), so there is no question for the owner.
   - **The new way of getting up is drawn and accepted** (16:02 UTC, `claude/human-moves` d1103b569): hands on the rails from 0.28 to 1.08 s, chest first with the hips down, the legs swing under, the hands stay down until the rear foot has landed, no kneeling. The hand turns 14° at the
     landing, today 55°. The film of paddling and getting up, today beside new, is being made from the same ride. Next for the drawing: lying still and the look back for the wave, white water.
   - **The film of paddling and getting up, today beside new, went to the owner at 16:24 UTC.** Asked "Put the new paddling and getting up in your game?", they said "Yes, put them in" (about 16:26 UTC).
   - **Then they saw two faults, and are right about both:** "the new animation in the video has a messed up leg the he gets upe the board, namely the front leg" (about 16:28 UTC), and of the poses of the way up: "taking a look at this
     stances, they look wrong also" (about 16:37 UTC). So nothing goes into their game until the getting up is right; then paddling and getting up go in together, with a new film first.
   - **What bends the front leg:** the smoothing after the drawing (`bodyInertia.ts`) takes the quick swing of the leg for a jump when a picture comes late or two come very close together, and throws the foot past its place. At 60 even pictures a second it is
     right; at 30 (as films are drawn) the front foot is up to 72 cm off, at 20 up to 118 cm; one single picture of 50 ms in the landing puts a foot more than 10 cm off in 24 of 40 tries, 100 ms in 36 of 40. Today's way up has the same fault, smaller (6 and 21 of 40).
     Every drawing is now checked at 60, 30 and 20 pictures a second, with uneven steps, and every picture round a landing is looked at.
   - **What is wrong in the poses:** the hips stay high on nearly straight legs, the trunk tips head down, the front knee goes outside the arm and the front foot lands ahead of the hands. In the clips both knees stay between the arms, the hips come down into a
     low crouch while the hands are still on the deck, and only then does the surfer rise. The movement builder redraws it to those marks.
   - **The lying body's step 1, its builder's numbers before review** (17:38 UTC, two seas, 53 pop-ups of the new body): every one ends in a stand (today 44 of 53); with the stick over right after the stand 3 or 4 of 36 fall before two seconds (today 8 of 30); no part is placed (0.04 cm unexplained at most); the head's step in the push and at the landing is 0.25 m/s
     at most (today 1.74 and 0.99); off is the same to the bit; at most 0.02 ms a step more. The hands let go from 1.12 s at the earliest, on a condition. With L2 held at the stand it uses the law of `?standRise=low` inside its own switch, because 13 of 24 fell without it. One slow board on a Medium wave that leaves it falls sooner than today. Four seas and the
     stability report are still to come.
   - **The way up is redrawn and its film went to the owner at 18:52 UTC** (`claude/human-moves` fd90ee7ad; on the owner's build as the local branch `claude/body-moves-row-3` ede80edad, not in their game yet). After clip 52: chest up on straight arms, hips behind, both knees between the arms, the front foot beside the hands, a low crouch, the trunk up last;
     both whole palms on the deck, 16 cm from the stringer. Checked by the coordinator: 1,435 tests in 116 files pass (8 expected fails), types clean; with the row off 82 rides are drawn the same to the byte; the feet are in the same place at 60, 30 and 20 pictures a second (today up to 87 cm off for a moment); no hand turns over more than 60° in a picture at 60 a second;
     every picture from 0.57 s before the stand to 0.40 s after it looked at, side and front. Left as it is: with the low edge of the board under water, the hand on that side stands in a little water. Asked again, because they reported the two faults after their yes: "Put the new getting up and paddling in your game?"
   - **Two small corrections came after the film** (18:57 UTC, `claude/human-moves` d49cda103; on the waiting build as d3db6830c): the look for white water runs only while the row is on (it ran for every lying surfer), and a player who taps the stroke no longer gets a look to sea in every gap (2 in 12 s in place of 6). Lying still: a look to sea 0.6 s after the arms stop, then every 4.3 to 6.6 s;
     white water costs 0.06 ms a picture, only while lying; drawing a surfer 0.079 ms, today 0.105. **Next for the drawing** (19:00 UTC): the low turn that runs into the turn at the top, as in clip 52; lying down again waits for the living body.
   - **In the owner's game since 19:24 UTC**, at their "Yes, put them in" (19:24 UTC, to "Put the new getting up and paddling in your game?", asked with the film). The build is `claude/ride-look-legs` **d3db6830c** (nine commits on a5619759e: the stroke's place told to the drawing, the paddling, the way up as redrawn, lying still and white water, the whole hand on the deck, the two
     corrections). Same address, same row ("Move like a real surfer", `?bodyMoves=clips`); main was not asked and stays 287dcba17. Checked on that commit: 1,437 tests in 116 files, types clean, 82 drawn rides with the row off the same to the byte, one caught wave ridden on both builds the same number for number, the row turned off and on in the real page. The living body (`?lying=body`) is not part of it.
   - **The living body's early falls come from its way up** (20:03 and 20:08 UTC, `claude/lying-body`, builder's numbers). Of 14 starts ridden with both bodies popping up at the same moment both stand in 13: three of the new body's then fall before two seconds, one of today's, all on two nearly missed waves. Today's push throws the weight forward (9, 23 and 27 to 30 cm ahead of the feet's middle at 0.3, 0.5 and 0.7 s; the new
     body 0, 4 and 8 to 9); that keeps the nose down, and at 0.9 to 1.0 s the board does 6.0 to 6.3 m/s in place of 4.9 to 5.1. The wave is lost before the hands let go, so a longer landing can't bring it back. **Being tried:** the chest 10 or 16 cm further over the hands while they carry the weight, on every wave. The landing itself is as in clip 52: trunk 29 to 37° over the deck after the hands leave (today 86 to 93).
   - **The living body's step 1 is the base for the next steps, not passed** (coordinator, 21:44 UTC). None of eleven tries (the nose pressed down, the chest over the hands, a low crouch) saves the three waves: on 16 starts where both stand, the new body falls 4 times before two seconds, today's once. Two are waves nearly missed, where the new board is already 0.15 m further back at the pop: that belongs to the paddling (step 3). One is a nose
     dive that wants the opposite cure. Kept: the chest 16 cm further over the hands from 0.15 to 0.68 s after the pop (0.2 to 0.5 s longer on the two, nothing lost on 13 good starts). At the end of step 3 the same 16 starts are ridden again; the owner is told with the film.
   - **The surfer page tells all this since version 163** (surfer track, d51572969), with its own measures on eight take-offs: both hands on the deck at once for 1.0 s in place of 0.2; a knee's lowest point 2 cm over the deck in place of 19 cm in it; trunk 13° over the deck as the surfer stands in place of 95; the front foot at most 2 cm out of place at 30 pictures a second in place of 89. It adds three limits: the look to sea comes back
     only while the surfer stays lying (on a board that hardly moves they sit up after 2 s of rest, as before); while getting up the drawn hips are up to 33 cm from the ride's own (23 before); the move before white water was seen on flat water only.
   - **The stroke on waves is not right yet** (23:20 UTC). On ordinary swell the board now rolls like today's (12 to 14°). In two hard cases on Medium it still goes over: once while paddling out (after 2.0 s; today's surfer lasts 12.5 s) and once before getting up (75° against 29). Getting up alone
     keeps the board at 27° there, so the cause is in the stroke. The same waves are ridden with each cause switched off alone.
   - **Why the stroke tips the board on waves (23:46 UTC):** the arms' weight and swing pull on the board. With their pull taken off on sloping water too, the board before getting up rolls at most 3 degrees more than today's; paddling out it still rolls 7 degrees more on two waves (24 against 17, 23
     against 16). The line for paddling out: no board goes over where today's stays up for 12 seconds, and it rolls at most 5 degrees more than today's in the middle, 10 at worst.
   - **The getting up counted three times** (builder, coordinator, surfer track): stick over, down before two seconds 17 of 90 against 20 today: say "no worse than today", not better. Before one second 3 against 10, on only ten waves, and nearly all of it with L2 held at the stand (8 of 30 down to
     1). That gain comes from the rule borrowed from landing low (`standRise=low`), not from the living body, and that rule cost 3 to 4 degrees of nose in its own round. **So the first turn's nose with L2 held, after 1.0, 1.5 and 2.0 s, is measured for both bodies before this can pass.** Riding
     straight is still worse, 4 of 21 against 1.
   - **The living body's first turn is behind today's, in every stance** (00:04 UTC on 24 December, read from the rides already there, stick over for one second from the stand, left and right, four seas). Nose toward the stick, middle of the pairs, new minus today: L2 held -6.2 degrees after 1.0 s
     (21 pairs), nothing held -4.1 (27), R2 -3.6 (29); after 1.5 s -2.7, -3.6, -3.1; after 2.0 s about -2. Both bodies start the lean at the same moment; from 0.4 to 0.8 s the new one leans over more slowly (with nothing held 19 cm to the inside at 0.6 s against 26). It stands 12 cm lower at the
     stand and comes up while it leans. **So it doesn't pass:** steadier and quicker, never one for the other. The builder reads the push of the feet, the place of the pressure and the lean asked for between 0.4 and 0.8 s, then rides the same pairs with the height kept while the stick is out. Line:
     at most 1 degree behind after 1.0, 1.5 and 2.0 s of full stick, and no more falls before two seconds than today.
   - **The living body's first turn (00:44 UTC, 24 December, 10 pairs a stance, early): the rise is not what slows it.** Held low while the stick is out it turns less still (9 to 20° behind), at half pace too; as built it is 5.5, 2.6 and 0° behind after 1.0, 1.5 and 2.0 s. What differs is where the
     feet press: today's surfer falls back against the board after the stand and presses 3 to 9 cm further back, and the board tips over sooner. Tried next: the weight on the rear foot at the start of a turn out of the stand, as in clip 52, and the balance told how low the body is. **Paddling out,**
     four seas, 80 starts: over within 12 s 9 today, 10 with the new body and today's stroke, 9 with the new stroke. Two starts still pass a line; their neighbours are ridden.
   - **The first turn's cause is found (01:08 UTC, 24 December, `claude/lying-body` 16d994e7a): the balance took the surfer for standing tall while the body was still coming up.** Told the height that is still missing, never more than Compress, the new body turns level with today's or further, 12
     pairs a stance so far, nose new minus today after 1.0, 1.5 and 2.0 s: nothing held -0.4, +3.1, +3.1; L2 +3.3, +7.6, +11.6; R2 -0.3, +1.6, +0.2 degrees. No fall before two seconds, today 7 of 36. The weight 8 or 14 cm further back brought falls and is out again; the earlier reading (the pressure
     further forward) was a companion, not the cause. Straight starts are not helped by it: 4 against 1 of 21 stays open. **Paddling out passes:** on the two starts that crossed a line, the neighbours roll with the same spread as today's (up to 34° both), dealt out to other starts. Next: four seas
     with the final version, turning and straight, then the merge and the stability report's quick run.
   - **Today's surfer has the same gap after the stand:** 21 to 22 cm lower than the balance is told, 12 cm at 0.4 s, 1 cm at 0.8 s (60 stands on two seas, middle case). `yawDepth` (`AttachedRider.ts:6322`) is only the legs' rest length, and the rise is a change of pose. The surfer track tries
     `?standDepth=told` on it as an arm of the early-falls count after 03:06 UTC (item 36). Never tried before.
   - **The living body's state (03:03 UTC, 24 December; `claude/lying-body` 16d994e7a, steps 1 and 2, off by default):** with the true height told the nose is level with today's or further on Medium 2, Big 3 and Medium 3 (middle of the pairs; one row is 1.9° behind on two starts only), and none of
     its surfers fell before 2 s against 13 today in those rides. Open: riding straight on, 4 of 21 down before 2 s against 1 today, which the told height does not cure; the average with R2 held 4.6° behind after 1.0 s, said to be waves that today's board nearly misses, to be shown; one start where
     the head's speed steps by 0.69 m/s at the stand; the comparison on all four seas; the merge of the owner's build; the stability report; the strip of the getting up. Then steps 3 (stroke and speed) and 4 (weight and trim).
   - **The living body's first turn is accepted over four seas (04:03 UTC, 24 December; counted again by the coordinator from the raw rows, the same table):** 28 pairs a stance from 14 starts, stick held 2.5 s, nose new minus today, middle of the pairs still up, at 1.0, 1.5 and 2.0 s: nothing held
     -0.6, +1.2, +2.6 degrees; L2 +0.8, +6.5, +9.4; R2 -0.7, +0.9, +1.2. Down before 2 s 17 today, 3 new of 84. R2's average of -3.5 at 1.0 s is mostly one pair (today's board whirls round in white water). Straight starts: three of the four falls of step 1 now stay up 5 s, the fourth no longer
     catches that wave (step 3); 96 more starts are being ridden. The head's step of 0.69 m/s is the water (the board drops 1.7 m/s down the face and hits: the push goes from 122 to 393 N in a tick), so allowed; the worst step at a change of phase is 0.15, today 1.17. Merge of 447e33803 made
     (3d3d19af7, local). All on the old waves.
   - **The landing is not yet as in clip 52 (strips read picture by picture by the coordinator):** the last hand leaves 0.04 to 0.1 s after the front foot lands in the clip, in ours the body lets go 0.4 s after and the drawn hand about 0.65 s after; the trunk stays 0 to 20 degrees above flat for at
     least 0.3 s in the clip and rises last, in ours it is up to 40 degrees with the hands still on the deck and hardly changes from 0.95 to 1.40 s. Two tries, each alone, with the same counts. The owner's film of the getting up comes after them.
   - **The landing as in clip 52, first half (04:14 UTC, 24 December):** in 168 recorded pop-ups the body's hands carry under 5 % of the weight from 0.95 s on (middle; 0.07 s after the front foot at 0.88 s) and never again before the stand. The drawing let go only at the first step of `standing`
     (1.15 to 1.20 s) and needed 0.2 s more. So only the drawing and the readings move to that moment; no force changes. **Second half, built, not ridden on a sea:** the trunk stays 7 to 15° above level until 1.30 s and comes up last. It passes with no more falls within 2 s than the accepted version
     (0, 2 and 1 of 28), at most 1° less turn, straight starts no worse, the head's step under 0.25 m/s; if it fails, half of the change once, then it is dropped.
   - **The landing after clip 52, half counted (`claude/lying-body` afa38d037, 05:24 UTC, 24 December):** the hands leave right after the front foot and the trunk stays low until about 1.35 s and comes up last. On two of four seas: down within two seconds, today / accepted version / low trunk:
     nothing held 1 / 0 / 0, L2 4 / 2 / 2, R2 0 / 1 / 1 of 10 pairs a stance; the turn as far or further except 1.3° less at one second with nothing held. Straight on, 19 of 70 starts are on their feet after two seconds, against 16 today. Two more seas, the stability report and strips in the game's
     own body follow. Open: who draws the body when `lying=body` and `bodyMoves=clips` are both on.
   - **Correction (05:33 UTC, 24 December): the first turn's 84 pairs of rides come from only 14 starts on 9 waves.** Rides of one wave are the same to the last bit until the surfer stands. By wave the new body falls less on 5, more on 1 (Big 2, wave 4: 3 against 2) and as often on 3;
     so 17 against 3 falls is right as a count of rides, but by wave it can still be chance (one-sided 0.11; by start 7, 1 and 6, 0.035). The first turn stays accepted as "no worse". For the final landing the falls and the turn are counted over at least 24 different starts, by start first. **Who draws the getting up:** with `lying=body` and
     `bodyMoves=clips` both on, the clips' poses draw it on their own clock (front foot down at 1.09 s in place of 0.88, hands off at 1.16 in place of 0.95), and the front knee can jump 50 cm in one picture. So the living body's builder makes the drawing follow the body, from the pop until the
     surfer is up, only when its readings are there; the movement builder keeps everything after. No film for the owner before that.
   - **Getting up, drawn from the living body (07:14 UTC, 24 December; `claude/lying-body` 95a931daf):** the hips' jerk of 15 cm at 1.38 s was the drawing's (its lift was taken square to the trunk, which passes level just then); now it goes along the board's own up. The front knee comes through with
     less than 12 cm of travel a picture and 8.3 cm of jerk on even slopes, but only with the hips 7 cm higher, which is counted next (falls within 2 s, by start and by wave; nose at 1.5 s). The elbows go out to the sides while the knee comes through: accepted, clip 52 shows the same on the way down
     and the force-plate study has 70 degrees at the start of the push. Strips from the side and from the front looked at: one flow, the foot between the hands, hips first, head last. Not checked yet: real landings, 30 and 20 pictures a second.
   - **The getting up drawn from the living body looks right (07:15 UTC, strips from the side and the front, read by the coordinator): one flowing movement.** For the knee to come through on even slopes the hips stay 7 cm higher: the front knee's largest step between two pictures is 11.3 cm with a
     jerk of 7.9 (today's drawing 11.8 and 8.6). Being counted: whether those 7 cm cost falls; line: no more falls within 2 s than the accepted landing, by start AND by wave, and the nose at 1.5 s at most 1 degree behind; else they go and the knee's larger step (15 cm) stays. After that real
     landings on Medium and Big, 30 and 20 pictures a second, one late picture, then the owner's film.
   - **The hips 7 cm higher are accepted (07:52 UTC, 24 December, `claude/lying-body` 8cc16fac1):** the same rides with and without, Medium 3 and Big 2: down within 2 s 15 of 48 pairs both times with the stick held, 19 of 28 straight starts on their feet both times; the same number of falls at every
     one of 8 starts and 6 waves; the nose the same to a tenth of a degree in the middle. On 12 even slopes at 60 pictures a second, new against today: travel 11.3 / 11.8 cm, jerk 7.9 / 10.9, a knee nearer than 9 cm to an arm with the hands down in 158 / 240 pictures. Next: real landings (Medium 3,
     Big 2), the strips, then the owner's film of the getting up, today beside new.
   - **The way up on real landings: accepted by eye (08:20 UTC, 24 December, `claude/lying-body` 49baf33f2; Medium 3 and Big 2, every picture from the pop to 1.7 s, side and front).** The hands now leave the deck with the chest, 0.03 s after the front foot at the latest. 19 new and 14 of today's
     landings at 60 pictures a second, worst joint: travel 11.9 against 12.2 cm, jerk 8.6 against 10.2, a knee never nearer than 6 cm to the deck (2.3). Known weak point: after one late picture the hands can be 5 to 11 cm off for up to 0.8 s, today steadier. Next: the stills, then the film beside
     clip 52 at 39.0 to 40.6 s.
   - **The living body may get up where today's body can't (08:43 UTC, 24 December; a side finding of the search for the film's landings, not a proof).** On the owner's new waves, straight starts, nothing held, six places on each wave: Medium 1 (4 waves) 19 of 24 stand today and 19 with
     `lying=body`, 16 and 18 are up after two seconds; Big 1 (6 waves) **13 of 36 stand today and 24 with the living body**, 12 and 23 after two seconds. The difference sits on three steep waves of one sea (26 to 30 degrees under the board): 1 of 18 against 12 of 18; today's body mostly loses the
     board in the push or before it. Ordered for the final count, all four seas: who stands up at all, by start and by wave, by the slope at the start of the push, with the cue of each body and how those who don't stand lose the board. The film's landings: Medium 1 wave 3 (15 degrees) and Big 1 wave
     1 from 12 m (20 to 21 degrees, right foot forward as in clip 52).
   - **The getting up of the living body, seen (24 December):** twenty stills on real landings on Medium and Big, left and right foot forward, read by the coordinator and accepted. A film of about 40 s is being made, today's getting up beside the new one, the spray left out in both halves; today's
     halves are filmed with the code of the owner's game. The branch merges with the version that carries both new turns (common base c19eb5ca4); types and tests of that merge are still to run. The count of who stands up at all, by start, wave and slope, comes after the film.
   - **The film of the getting up, 24 December, 11:00 UTC:** today's halves are drawn (Medium and Big, three cameras, without spray); the new halves wait for a page. The four red cases of `getUp.rig.test.ts` in its trial merge came from the two turns, not from the lying body, and are cured in the
     owner's build (87d9ff69d). Its new base is c03b90514; only `src/wave/SurfZoneRunner.ts` conflicts.
   - **The film is cut but NOT accepted, 24 December, 11:15 UTC:** in the new half the front knee is wrong from about 1.2 to 1.6 s after the push begins, on both waves. It is up in front at 1.16 s, passes through the straight line at 1.24 s and then lies low, 35 to 40 cm behind the front foot, with
     the shin 25 to 30° above the deck. In clip 52 (14.75 s, 39.75 to 40.33 s) the front knee is in front of the foot, between the arms, at 85 to 95°. The coordinator's acceptance of the twenty stills (08:20 UTC) is withdrawn for that stretch: they were looked at mostly from the front.
   - **The cure passes when**, on twenty landings, the front knee is never more than 5 cm behind the ankle and stays higher than the rear knee until the trunk is 45° up, the front shin never lies under 50°, no knee changes its side or jumps, and the feet, the hands and the low back stay as they are.
     Every drawn way up is looked at from the side AND the front, every 0.08 s from the front foot's landing to 0.6 s after the stand.
   - **The front knee of the living body's way up is cured (02df8ae8e, `claude/lying-body`; accepted 17:16 UTC, 24 December):** the hips came to lie up to 61 cm behind the front ankle on a board that points down, and the knee's side followed the folded pelvis. Now, on 35 landings, the knee is at
     most 4.4 cm behind the ankle, the shin at least 69 degrees up, and it never changes its side. The hips are drawn up to 20 cm ahead of the ride's (today's game 22 for the whole body), allowed as a matter of drawing. The film is with the owner.
   - **The final count (DESIGN.md, 0ef1a610e):** 84 starts, 21 waves, Medium and Big, seas 2 and 3: 28 stand today, 34 with the living body. Held turn from the stand, 180 pairs: down by 2 s 34 and 16; by 5 s, on the 126 pairs ridden that long, 117 and 119. L2 held from the stand: down by 5 s 48 and
     29 of 56. **R2 from 0.2 s, the owner's way: 14 and 19 of 56, too few to tell:** explained from the rides and counted again on fresh seas (4 and 5) before it is offered for the game. A first report of a regression by 5 s (156 and 167) was wrong: some of today's rides had been ridden for only 3
     s.
   - **The owner, 17:16 UTC, 24 December, to the film of the living body's way up (today beside new, Medium and Big, side and front) and the question "Is this the way of getting up you want?": "Yes, like this".** So the drawn way up of 02df8ae8e is settled as the look; every later change of it needs
     a new film. It is not a word to put it in the game: that is asked once the row with R2 held from 0.2 s is clear.
   - **Why R2 right after the stand is worse with the living body (17:20 UTC on 24 December):** of its 8 rides that lasted and now fall, six are the new body's own, three starts on Big, 1.22 to 1.33 s after the stand. In the first turn it leans 2.6 degrees further at 0.8 s (51 of 54 pairs) and
     presses 0.6 cm further out (47 of 54), over the sole's edge at 13 cm; the balance bar gives no warning. Three that fell now last, so the old seas alone don't settle it (chance 0.36). Seas 4 and 5 ride on the other computer; the rule is an exact sign test at 5 %, by start and by wave.
   - The living body's first jobs for the owner's other computer rode the stick from the stand on, not 0.2 s after it; its builder found it in the check and replaced all 18 before a count was read (24 December, about 18:00 UTC). The old seas (14 and 19 of 56) are not touched. The jump of a drawn
     part at a fall, looked for on Big fronts of 27 to 29 degrees with 96 surfers: 12 falls of the new body within a second of standing up, in 11 of them no part moves more than 26 cm in one picture, in one a hand 42 cm.
   - **The other computer's rides count together with the ones made here (24 December, evening):** its control ride and its arithmetic check are equal to the last digit. The living body's falls on steep Big fronts are explained and closed: one start (Big, sea 1, wave 6, from 12 m), where the board
     rolls once right round under the surfer within 0.15 s of the landing and the ride counts them as standing. A small rule for later, under a switch of its own: a surfer on a board that is upside down counts as fallen. Four fresh seas now decide the row of the owner's own way (R2 from 0.2 s after
     the stand).
   - **The living body's way up drawn on the first round back (24 December, 20:00 UTC, 35 recorded landings, five surfers, 175 way-ups with either back):** hands and knees land where they did, the trunk rises at the same time, no new jump; but the look falls: 0.72 s after the pop-up 76 degrees below
     the horizon in place of 51, 1.20 s after it 23 in place of 0, because the new neck stopped at 60 degrees. The three men now lie with the chest 5 cm higher and a hollow lower back, as paddlers do (accepted). A fault of the way up itself, found on the way: on one landing of the 35 the rear knee
     of two men jumped 38 and 40 cm in one picture; cured (a5fe30b69), 113 of 115 recorded landings are drawn as before, so the film the owner said yes to stands.
   - **The living body does not pass the owner's own way of riding (24 December, 20:05 UTC, `claude/lying-body` 9e8a273aa, table in its DESIGN.md):** R2 from 0.2 s and a turn, pairs in which both bodies stand, Medium and Big, seas 2 to 5: down within 5 s 40 of 126 today, 53 new (sign test by start
     0.048, by wave 0.011; on the four fresh seas alone 26 and 34, by wave 0.016). Turn and speed at 5 s cannot be told apart. 31 rides are regressions; nine have a proven cause, the press goes past the edge of the sole in the first turn on Big. It stands up in 184 of 360 rides against 128, and of
     all 360 there are 95 still up after 5 s against 88. So it is not offered for the owner's game; the look of the way up stays settled. Now a diagnosis by swapping one thing at a time at the stand: why it leans 0.05 s sooner and 2.6 degrees further at 0.8 s.
   - 2026-12-24, 20:50 UTC, a first lead on the living body's falls in the first turn (R2 row 53 of 126 against 40): after the stand its balance is told at once that the body is 30 cm down; today's is told only how far the legs have folded, 30 cm only 0.6 s after R2. On an even slope the new body
     told like today's leans at today's moment and 3 to 5 degrees less over (down at 3.5 s instead of 2.1), and today's told like the new one goes the other way; height, legs, lean, the board's roll, the feet and the clocks each swapped alone change 2.5 degrees at most. Not proved on waves yet: that
     swap rides on the other computer (`lying.swap`). For the falls at 0 m a flat front is ruled out: on Big it is the steepest of the four distances (24 degrees), 2 falls of 16 today against 10.
   - **23:46 UTC, 24 December, the swap of single parts, first three seas** (Big 3, Medium 2 and 3; 36 pairs, 18 starts, 7 waves; R2 row). **The lean is explained:** the living body leans sooner and further because its balance is told how low it really stands. Told only the legs' fold it leans 3.1
     degrees less at 0.8 s; today's surfer told the true height leans 2.6 more; hips, feet, roll and clocks at most 1 degree each. **The falls are not:** down by 5 s 15 as built, 14 for today's surfer, 13 with the fold told for all of it, 12 with it told only to the choice of balance (chance 0.125),
     14 and 13 for the other two. With R2 held the end of a released stance can't be a cause. Five more seas ride on the other computer; then one switch or none of these.
   - **25 December, 00:36 UTC: the cause of the living body's extra falls is found** (474b6649c on `claude/lying-body`; the owner's R2 row on eight seas, 63 starts on 27 waves, 126 pairs, copies from the stand on, the line for judging written first). It is the height the balance is told. The living
     body is told how low it really stands, 30 cm from the stand on; today's surfer is told the fold of the legs, nothing at the stand and 17 cm half a second later. Down by 5 s: today's surfer 39, the living body 53, the living body told the legs' fold 39 (3 starts more, 15 fewer, chance 0.004),
     today's surfer told the true height 49 (10 more, 2 fewer, 0.019). Nothing else of how the two stand changes the falls beyond chance: hips, legs, lean, roll, feet, clocks, hands later or sooner.
   - **What the cure gives and costs:** the fold told for everything turns 1.3 to 1.5 degrees less than today at 1 and 2 s. The fold told only for the gains, the numbers that say how strongly the balance reacts, gives back 10 of the 14 falls and stays within 1 degree of today's turn. That one is
     being built as a switch (`lyingGains=legs`, only with `lying=body`, only while R2 is held). It has to hold on seas that did not choose it, Medium and Big 6 to 8, also with R2 and the stick right at the stand and from 0 m, where the owner starts; there two thirds of the extra falls come back,
     not all. The lines are committed before the rides are read.
   - **25 December, 00:54 UTC: the cure for the living body's R2 row is built** as `?lyingGains=legs` (`claude/lying-body` 7b88a7ead, only with `lying=body`, only while R2 is held). Why it works: told the true low height, the balance presses only a quarter to a half as hard against a lean (ankle on
     the lean 0.50 in place of 1.23 at 0.3 s, 0.36 in place of 1.43 at 0.5 s). Lines written before any ride: down by 5 s at most 3 of 126 more than today and at least half of the extra falls gone; by 2 s at most 3 more; from 0 m at most 2 of 40 more; the nose in the middle at most 1° behind.
     Fourteen runs on seas that did not help to choose it (`lying.gains.*`) wait on the M1. If a line fails there is no second change without a new decision.
   - **25 December, 03:50 UTC: `lyingGains=legs` does not pass and is closed** (`claude/lying-body` add139d31, DESIGN.md "the count"; six seas of Medium and Big that hadn't helped to choose it, 280 tries, 106 pairs of 53 starts on 20 waves where all three bodies stand). Down by 5 s today / living
     body / with the switch: R2 from 0.2 s 43 / 45 / 45, R2 and the stick right at the stand 35 / 39 / 37, from 0 m 18 / 20 / 19 of 46. It had to take away half of the extra falls (0 of 2) and to keep the nose within 1 degree (1.6 and 1.5 behind at 1 and 2 s in the second row). It goes out of the
     source again.
   - **What the same rides say about the living body as it is:** the extra falls of the first seas (53 against 39 of 126) hardly show on fresh ones (45 against 43 of 106); all 14 seas together 98 against 82 of 232. The nose is 2.3 to 2.8 degrees ahead. And it stands up more often: 56 starts of 280
     only the living body brings to its feet, none only today's; still riding 5 s after the stand, of all 280 tries, 80 against 63, in the second row 97 against 71. **By swell, all 14 seas, 640 tries, first row:** to their feet 346 against 234; still riding after 5 s 175 against 151: on Big 122
     against 93 of 360 (by wave 19 more, 6 fewer), on Medium 53 against 58 of 280 (2 more, 8 fewer, chance 0.055). **Decided: the second row (4 more down of 106) is accepted, with its loss told openly; Medium has to be settled first** on six fresh seas on the M1 (`lying.tries.medium_s9` to `s14`;
     line before the rides: at most 5 fewer up at 5 s of 240 tries, and by wave over all Medium seas a chance of 0.10 or more).
   - **Before anybody sees it again:** in the push the drawn belly (8.7 cm) and thighs (8.3 cm) lie inside the board for about half a second. Line: no deeper than 2 cm in the middle way-up, 4 cm in the worst, the approved look otherwise unchanged. Then the join with the owner's build of today, the
     drawn body's tests with the switch on, a film, one question. In the owner's own getting up of today the back foot's toes dip 3.8 cm for 0.12 s (886 of 916 way-ups, both backs alike) and the palms lie 3.1 cm inside for 0.93 s: the movements' builder cures both.
   - **25 December, 03:56 UTC: the living body's way up ran 4 cm too low, so its counts so far no longer hold.** Between 0.1 and 0.5 s after the pop the hips lay 3.8 cm over the deck where 8 to 8.5 were meant, in the physics' body and not only in the drawing. That is why belly and thighs were seen
     inside the board. The heights are being put right for every part, and all rides are ridden again on the other computer (`lying.path.*`), with six more seas of Medium. **Lines, written before the rides:** up 5 s after the stand, counted per try: on Big not fewer than today; on Medium at most 2 %
     of the tries fewer, and by wave a chance of 0.10 or more. Per pair, down by 5 s at most 4 % of the pairs more than today, by 2 s at most 3 %. The times of hands, feet and stand stay, because the owner said yes to the look.
   - **25 December, 06:43 UTC: the corrected path of the living body, counted against the drawn board** (hull and pad, each point at its own place; 34 ways up on six waves, five surfers, the round back; middle and worst in the deck from 0.1 s to the stand, minus = over it): belly 0.3 and 1.4 cm,
     thighs 1.2 and 3.8, knees -0.6 and -0.1, feet 0.6 and 0.6. The old path: belly 8.2 and 9.0, thighs 6.8 and 8.9. In the first 0.1 s after the pop the surfer still lies as before it, belly up to 4.0 and thighs up to 4.9 cm: the owner's own lying pose, left alone. The planted palms float 2.9 cm
     over the deck (1.9 to 4.3), as on the old path; the earlier numbers for hands (3.1 / 8.0 and 2.3 / 8.2) are void. Laying them down is the movement builder's `layHand`, on the join. First look on two seas, 80 tries: up at 5 s 21 on the old path, 21 on the new, 19 for today's surfer; so the 27
     seas ride on the M1 (19 back at 06:43 UTC, none failed). The legs' and arms' weights take the board's height on its middle line; a named simplification.
   - **25 December, 07:41 UTC: the living body on its corrected path, all 27 seas** (`claude/lying-body` 6ed3ee62f, `docs/research/stability/lying-body/DESIGN.md`), today > living body. - **Every try, up at 5 s:** Big 93 > 124 of 360 with R2 from 0.2 s, 95 > 146 in the second row (on their feet 126
     > 220). Medium 115 > 112 and 139 > 150 of 520 (on their feet 242 > 276). - **Of two surfers who both stand** the living one falls a little sooner on Big with a hard turn: 4 > 13 and 5 > 12 of 124 pairs between 0.9 and 1.5 s after the stand. Three of the lines written before fail by less than
     one ride each (pairs down by 5 s 156 > 171 of 360 with 14.4 more allowed; by 2 s 42 > 53 with 10.8; from the owner's own start 18 > 21 of 46 with 2.3). - **With nothing held, the stick over for 2.5 s** (how the owner turns on the keyboard): 4 > 13 of 20 pairs on Big sea 2, on three waves; 2 > 2
     of 12 on Medium sea 3. - **Decision (coordinator, 07:52 UTC):** the misses are no pass and are told to the owner with the gain, in the question's first lines. The row with nothing held is counted first, on Big 3 to 6 and Medium 4 to 6 and on the old path for Big 2 (line: at most 4 % of the
     pairs more than today, per swell; per try not under today). Then the join after `claude/getting-up-clean`, the whole stability report, the film, one question. No further design round.
   - **25 December, 14:19 UTC: the living body is joined with the build of the repairs (a19dee306; local 8c29c0d41, to be pushed to `claude/lying-body`), looked at and accepted.** Only the hands moved against the approved film by this join, up to 4.5 cm, down onto the deck; the back is round and the
     way up ends in the new resting shape without a second movement. Palms 0.53 cm above the drawn deck at most while they carry (line 0.50, today's own 0.54: accepted), no palm and no knee in the board. 885 rig tests, 230 more with the round back on, 32 rides the same to the bit. Next: the same
     join with 0e655c22f, then the count with nothing held (`lying.tall.*`), then a film and one question.
   - **25 December, 16:02 UTC: with nothing held the living body fails its line, and clearly** (Big 3, 4 and 5; 24 starts on 13 waves, 96 pairs a row; at most 3.8 pairs more allowed). Today > living body: stick from 0.2 to 1.2 s, down by 2 s 24 > 56 (8 waves more, none fewer, chance 0.004), by 5 s
     52 > 70; stick held for 2.5 s, 24 > 80 and 78 > 90. Every try, of 288: on their feet 100 > 200, up at 5 s 48 > 50 in the first row and 20 > 10 in the second. Medium 4 alone, 20 pairs a row: 8 > 8 by 2 s. The extra falls are lost balance 0.5 to 1.5 s after the stand; at the stand the bar is at
     0.39 against 0.55 and the speed 0.5 m/s lower, at 0.75 s the body leans 2 to 6 degrees further.
   - **Decided (coordinator, 16:10 UTC):** no question to the owner until this is cured. First the cause by swapping, nothing held, on the same starts (the height told, all of it; only the gains; the stick 0.1 s later; today's surfer with the true height). If it is the height, one candidate and no
     new mechanism: from the first step of standing on the living body is told the legs' fold, as today's surfer is. Counted on seas that did not choose it (Big 2, 6, 7, Medium 4 to 6, both rows with nothing held and R2 from 0.2 s). Lines: pairs down by 2 s and by 5 s at most 4 % more than today in
     each row and size; every try, up at 5 s, not fewer; the nose at 2 and 5 s at most 3 degrees behind, the delay at 1 s told openly. If a line fails there is no second candidate.
   - **The living body is joined with the owner's build 0e655c22f** (`claude/lying-body` 643c9b885, 25 December, 17:14 UTC): with the switch off 32 rides and 11,104 drawn pictures the same to the bit; rig tests with the older back 892 of 892; with the round back forced on the same 52 tests fail by
     name as without the join. The rear foot 5 cm off the deck at the stand was the drawing (one picture made a finished stand), cured with a test.
   - **Nothing held, Medium 4, 5 and 6: every line holds, two only just** (pairs down by 2 s 16 to 20 and 24 to 28 of 104, by 5 s 84 to 76 and 104 to 104). Two corrections to the Big count: 12 waves, not 13; and a goofy surfer rides almost the same ride as a regular one (263 of 300 end at the same
     hundredth of a second), so 96 pairs are 48. From here on regular only.
   - **The cause, two of three seas swapped** (Big 3 and 4, 32 pairs a row, down by 2 s with the stick at 0.2 to 1.2 s and held for 2.5 s): today's surfer 9 and 10; today's told the true height 17 and 29; the living body 19 and 25; the living body told the fold of the legs 8 and 10; only the gains 9
     and 13; the stick 0.1 s later 12 and 23. So it is the height the balance is told. Big 5 is riding; then one candidate (`HANDOVER.depth` 0 after the stand) on six seas, both rows, or none.
   - **The living body's early falls on Big: the cause is the height the balance is told (25 December, 17:51 UTC; claude/lying-body a8c331910).** Confirmed both ways by swapping on Big 3 to 5 (48 pairs a row, 12 waves). `HANDOVER.depth` 0 after the stand becomes part of `?lying=body`. Down by 2 s,
     today / as it was / with it: Big 2, 6, 7 with R2 (54 pairs) 2 / 8 / 6, at most 4 allowed: missed. Medium 4 to 6 with R2 (52) 7 / 9 / 4; nothing held 8 / 10 / 9; Big 7 with nothing held (22) 6 / 5 / 4. Every try up at 5 s, Big: 40 / 51 / 54 of 168.
   - **A board tilted 3 degrees or more at the moment of standing goes with the early falls, for both bodies** (read by the coordinator from 27 stored seas, R2): on Big with the living body 19 of 30 down within 2 s, on a flatter board 43 of 216; the living body stands up on such a board in 30 of 246
     rides, today's in 2 of 138. Left and right of one start are not independent, and the tilt can also be a sign of something else. Being worked out on paper: where it begins, which force makes it, and by swapping whether it is the cause. Then one cure and one last count on the next version of the
     game. If a line is still missed, the owner gets the film with both numbers. No further round on these falls.
   - **25 December, 20:27 UTC: the board's tilt at the stand is only a sign, not the cause of the living body's early falls; closed** (`claude/lying-body` 19265f32e). Tilted surfers given a level roll at the stand, 12 seas: 2 of 12 stay up (1 of 4 on Big, 0 of 10 on Medium), two thirds were asked.
     No further cure for these falls. With nothing held the body now passes on Big (down by 2 s 14 today, 11 with it, long stick; 11 and 10 short, of 54 each). What misses is Big with R2: 6 of 54 down by 2 s against 2, four are allowed.
   - **Order in force:** the join with e150d832e (the new rise's path doesn't set the parts' speeds the living body reads: `pathRate`), then ONE last count on new seas, five ways of holding the controls, at least 100 pairs a row and size, on the other computer; then the film with both numbers for
     the owner, whatever the count says.
   - **25 December, 21:32 UTC: the living body is joined with the owner's build** (`claude/lying-body` 68a4a3f90, off by default). Off against e150d832e: 12 of 30 comparison rides in, all the same; the drawn pictures are the same. Then the last count.
   - **25 December, 22:05 UTC: the join is accepted** (68a4a3f90 read whole; 26f69a62a adds a sentence). Off against e150d832e: 48 surfers who stand up and 40,432 drawn pictures the same to the bit. Across the stand with L2 (32 rides) the hips' height leaps by at most 0.18 cm and their speed by at
     most 0.23 m/s a step. **The last count waits on the other computer** (`lying.last.*`, 16 jobs, Big and Medium, seeds 21 to 28; rows, lines and what is expected were pushed before the first ride; at most 8 more of 100 pairs down, printed beside the older line of 4). The film is being shot
     meanwhile.
   - **26 December, 16:12 UTC: the last count of the living body isn’t ridden yet** (`lying.last.*`, 16 seas, places 20 to 35 of the other computer’s 105 open rides; the turn at the top goes first). Its end is moved to 07:00 UTC on 27 December; what is back then is counted with
     `docs/research/stability/lying-body/tools/count.mjs`. Lines as before: of 100 pairs at most 8 more down by 2 s and by 5 s, no fewer up at 5 s for each try, the nose no more than 3 degrees behind. *From the 48 starts ridden to choose the film, on seas used before, not a count:* both bodies stand
     up from 20, only the living one from 6, only today’s from none; of 40 pairs only the living one is down by 5 s in 7, only today’s in 1 (all 7 fall 3.6 to 5.0 s after the stand). With R2 alone on Big 7 more of 100 were down by 2 s before the join. The film is ready for the coordinator’s look (33
     s; it shows none of those 7).
   - *Before it can go in:* `claude/lying-body` 6ebf35b92 stands on e150d832e; a trial merge with today’s game c0b697233 conflicts in 7 files (`PhysicalMode.test.ts`, `main.ts`, `DetachedSurfer.ts`, `RideSession.ts`, `HumanoidRig.ts`, `posedBody.ts`, `SurfZoneRunner.ts`). The join is ordered only
     after the count passes and the owner has seen the film with its numbers.
   - **27 December, 14:01 UTC: the last count of the living body rides on the owner’s own computer,** three seas at a time at low priority, because the other computer was switched off before its turn came (339 of its 431 rides are done). The 16 jobs are the ones of its list (`lying.last.*`), ridden
     with the same bundles. Lines as before: at most 8 more of 100 pairs down by 2 s and by 5 s, per try no fewer up at 5 s, the nose no more than 3 degrees behind.
   - **The living body's last count is through (15:13 UTC on 27 December; `lying.last.*`, 16 fresh seas, Medium and Big 21 to 28, five hands, the first turn 0.2 or 1 s after the stand; `claude/lying-body` 6ebf35b92 on e150d832e, so before the steep wall).** Today's surfer > the living body. Stands
     up: Big 107 > 134 of 216 starts, Medium 66 > 80 of 176. Per try over all five hands, on their feet at 2 s: Big 1,788 > 2,407 of 4,320, Medium 1,194 > 1,470 of 3,520; at 5 s: Big 1,146 > 1,514, Medium 564 > 579. Pairs of the same start, down by 2 s: Big 332 > 228 of 2,100, Medium 126 > 70 of
     1,320; by 5 s 968 > 935 and 756 > 768. The nose at 2 and 5 s within 1 degree of today's. **Every line holds on Big. On Medium one line of five is missed by a hair in two of the five hands** (tries on their feet at 5 s: L2 alone 137 > 136 of 704, nothing held with the stick for 1 s 135 > 131).
     The row that failed on 25 December (nothing held) holds now: down by 2 s 82 > 60 and 72 > 52 of 420 on Big.
   - **Its price** (`paddle/body/join2/price.sh`, three goes, other rides running beside it): lying 0.17 ms a step against 0.16, standing 0.77 both, while getting up 0.69 against 1.38. The line was 0.2 ms.
   - **The question is with the owner** (film `reports/getting-up-with-a-living-body-2026-12-27.mp4`, made on 25 December with the older surfer: today beside new; it shows no wave on which only the new one falls, and that is told). At a yes: join with the owner's game, ride today's steep wall again
     beside today's surfer (lines as above), stability report, then it goes in.
40. **Can our own water look like the big-wave videos?** (2026-12-23, about 16:35 UTC, direct in the orchestration's session).
   - **The owner's words:** "the previous water was build with Opus 5.5, I wonder if you can improve the water graphics with Opus 5.6. Im seeing some videos with impressive water [a big-wave surfing demo] can you tell me and compare with what you can build and
     tell me if it can be done with the current water".
   - **What the demo does** (looked at still by still): light through the top third of a tall steep face over a navy foot (1 to 7.6 in light; ours is nearly even, 0.10 to 0.17), a low warm sun behind the wave, small broken glitter, heaped clouds, haze and mountains, a veil of spray off the lip
     and a plume behind the board, a low wide camera. As far as one can see its wave is one endless wall of a fixed shape; ours is calculated and breaks over the floor.
   - **The trial** (`claude/water-mood`, Opus 5.6, xhigh, from the owner's build): the same light, ripples, spray and a trial camera on the Canyon's own water, drawing only, behind `?waterMood=bold`, off by default. A picture today beside new comes first, then
     what each part costs. Nothing goes into their game without a film and their word. The tall steep wall itself is item 36's steep part.
   - **The first picture and the owner's yes** (17:38 UTC, `claude/water-mood` f86f294dd, not pushed yet; two views, today beside new, the same ride): the light on the wave now runs from a dark foot (0.052 linear, today 0.193, the video 0.022) to a lit green top (0.24 against 0.038 at the foot from the game's camera, 1 to 6; the video 1 to 7.6), with fine glints in place of
     one white patch. The sun stands 30° up, 40° beside straight out to sea; the sky is our own photo. What made today's foot bright was the light from the sand and the water's brightness of 2, half each; the sky's mirror hardly counts. Off is the same to the byte. **Asked:** "Is this darker water the direction you want for the Canyon?" **The owner, 17:39 UTC: "Yes, go on".** Still wrong,
     being cured in this order: the crest nearly white under the sun, the sea behind the wave grey, the turquoise by the beach gone, glints too even, the surfer too dark. Then the light in the spray, a film, and the cost. Not in their game without that film and their word.
   - **The first film, looked at by the coordinator** (19:10 UTC, `claude/water-mood` 0ff9420ca, pushed; six seconds, today beside new, the same ride): the wave is accepted, with small glints (2.6 pixels), a soft green top, spray that catches the light, and no white patch under the sun any more. **Not sent yet:** two faults are being cured first. Long rays in the sun's road on the
     sea behind the wave (against the owner's older words "no long stripes"), and a pale green corner beside the white water for half a second (today's game shows it in grey). The cost is measured in the same quiet stretch as the foam's.
   - **What the new light costs** (19:21 to 19:28 UTC, quiet machine, two rounds that agree within 0.3 ms, the sea held in a bottom turn; the graphics card's time for one picture): at 1280 × 720 8.2 to 8.5 ms today and 10.8 to 10.9 with it (**2.5 more, along the wave 2.3; the limit is 2**); on a screen like the owner's (1512 × 982 points, 2646 × 1718 drawn) 18.3 today and 27.3 to 27.6 with it
     (**9 more, along the wave 7**). So at full sharpness today's game is already over the 16.7 ms of 60 pictures a second there, and the sea guard lowers the sharpness. Parts at 1280 × 720 and on the large screen: the light through the wave (five steps a pixel) 1.1 to 1.3 and 3.0 to 3.3; the wave's height read four times a pixel 0.6 to 0.9 and 1.7 to 2.3; ripples, glints and the rest 0.3 to 0.5
     and 2.5 to 4.1. **Not for their game like this.** Aim now: 2 ms at 1280 × 720 and 4 on the large screen, by working out height and light at the corners of the water's mesh, or once a picture for patches of 20 to 25 cm of water, in place of every pixel. Order: the rays and the green corner, the savings, then one film.
   - **Both faults are cured, and a cheaper version is ready** (`claude/water-mood` 0b22dafd0, accepted, then c639a8880 at 20:01 UTC, pushed). The long rays were the game's own wind chop: six endless straight waves, two or three of them running out to sea; between 20 and 40 m the chop now turns into spread of the glints. The pale corner is a weak young breaker's white that ends in a straight edge, an older fault of the game that shows in grey
     today; it is cured only in the new light. (Its cause, corrected by the builder at 21:04 UTC: not two columns with different breakers. The ragged front of the white is moved to and fro by a noise that follows how rough the breaker is, not how long it is, `toeOffset` in `rollerGlsl.ts` and `rollerLook.ts`: here the breaker is 0.45 m long, its white reaches 1.1 m ahead and falls back by 1.6 m within a metre along the crest.) Both of the coordinator's guesses (ripples, bubbles) were wrong. The cheaper version works out the light at the corners of the water's mesh. With the switch off all 117 programs are as before. Its cost is measured in the quiet window of 20:09 UTC, after the foam's; then one film.
   - **What the cheaper version costs** (20:49 to 20:50 UTC, quiet machine, the sea held in a bottom turn, two rounds of 40 pairs; the graphics card's time for one picture, middle of each): both aims are met but for one round of four.

     | | Today | New | New minus today, round 1 and 2 |
     | --- | --- | --- | --- |
     | 1280 × 720, the player's camera | 8.7 / 8.4 | 10.6 / 9.9 | 1.5 / 1.6 |
     | 1280 × 720, along the wave | 7.6 / 7.4 | 9.2 / 9.3 | 1.6 / 2.4 |
     | 2646 × 1718, the player's camera | 18.3 / 18.3 | 19.8 / 18.9 | 1.2 / 0.7 |
     | 2646 × 1718, along the wave | 17.1 / 17.1 | 17.8 / 17.8 | 0.8 / 1.6 |

     Single pairs scatter widely, so read "about 1" on the large screen, not the second digit. The largest part is the ripples, worked out for every pixel (3.4 to 4.6 ms there; today's own ripples, which they replace, were not timed alone). The new light leaves out the caustics and the detail of a bed that has already faded out, which today's water still works out (0.9 to 2.7 ms): a saving for today's look
     too, item 45. **Next:** one film of six seconds, looked at by the coordinator, then the owner with the cost and one question.
   - **The film went to the owner at 22:09 UTC and they said "Yes, put it in"** (about 22:13 UTC, to "Put the new light in your game, with an on/off row in the settings?"). The coordinator looked at sixteen pictures of it: no rays, no dark line, no flicker, the surfer a little brighter. Told with it: about 1 ms more a picture on a screen like theirs, so the game may draw a little less sharp at times until item 45 is repaired; the surfer's long
     shadow in the first two seconds is right for that sun and stays. **How it goes in:** the source of `claude/water-mood` on the build with the straight waves (branch `claude/ride-light` from 51d72acfa), a row "Big-wave light" in the settings (on, kept, drawn at once), a line where the time of day is chosen, because the light has its own sun on the Canyon; then the coordinator's checks. `&waterMood=bold` joins their address.
   - **Built, checked and written down** (23:34 UTC, `claude/ride-light` 6b9a4092d, `claude/water-mood` 5514b349a). Without the switch all 117 water and spray programs are the same as before. On the straight waves the light looks better than on today's, because the green top runs unbroken along the
     crest; seen on Big from two places, from the beach and on Small. Row on and off on a straight wave: no point differs. On Small old foam lies as pale flecks on the dark water: left as it is. Open: the low camera beside today's (after the quiet window).
   - **IN THE OWNER'S GAME since 23:57 UTC on 2026-12-23** (their "Yes, put it in" of 22:13 UTC on 23 December), together with the straight waves: build 447e33803, `&waterMood=bold` in the address, row "Big-wave light" in Settings > Graphics, right under "Water look". It shows only where it does
     something, at High and Ultra. About 1 ms more a picture on a screen like theirs (measured on the old waves). Left as they are: the long shadow, a small flat piece of lip, slightly fanned rows of glitter. **Next for it:** the low camera (after the quiet window), then the same light for the Wave
     Pool's tube.
   - **Two faults of the new light, found beside other work (01:03 and 01:12 UTC, 24 December), for its builder after the quiet window; both are in the owner's game.** Seen from very low over the water, the dark band in front of a wave ends in teeth, and once a dark patch with a dashed edge lay by
     itself on the flat water (not the cause of the steep strip's notches: the mirror asked at three distances only, with a yes or no, item 36). And in the sun's path the flat foam mirrors the sun as glaring white patches.
   - **The seam (03:12 UTC, 24 December):** where the camera looks along the wave the bold light shows a straight vertical edge in the water, dark blue beside green (seen on the owner's build in the film of a fall). It is a cause of its own: the light through a slope was read on one side of the wave only, if the builder's reading holds: each corner of
     the mesh looks for the wave on the side the eye looks to, and that side flips where the eye looks along the wave. Being tested on `claude/water-mood-2`.
   - **A pale veil over the picture (found by the foam's look builder, checked by the coordinator, 03:35 UTC, 24 December):** `src/style.css` line 24, `#app::after`, lays `rgba(221, 238, 226, .42)` at the left edge, gone at 48 % of the width, and a blue-green shade over the lowest 30 % over the
     game's canvas, since 27 September; it is a leftover of the old Wave Lab page, whose text stood on the left. All pictures of the running page show it, films saved from the canvas don't. The light's builder takes it away for the ride and the beach walk as its own commit on `claude/water-mood-2`;
     the owner decides with a pair of pictures.
   - **The teeth of the dark band: cause found, first repair works in a test picture (light builder, 03:58 UTC, 24 December, `claude/water-mood-2`, nothing committed yet):** the flat water asked at three distances (2, 4.5, 10 m) whether its mirror ray meets rising water, with an almost hard yes or
     no, so each distance left its own prong and a low swell counted as a dark wall. Now water met at a flat angle mirrors the sky in its turn (Schlick) and only a steep wall shows its own dark colour. Also cured: the jump of the wave's direction at the trough, and the side that flips between mesh
     corners (the ray's own side in the water, not the eye's). The straight seam has not been reproduced yet. Limit for the player's view: the dark foot's brightness changes by at most 5 of 255. The page's veil is taken away for the ride and the beach walk in the same branch, as its own commit.
   - **Two more faults of the big-wave light have their cause and a repair that works in test pictures (04:38 UTC, 24 December; looked at in full size by the coordinator):** the hard line beside the wave from very low (the light through a slope was asked for on one side of the wave only, and where
     the eye looks along the wave that side changes at a straight line; now both sides are worked out and led into each other), and the white patches in the flat foam (the holes in it had lost their ripples and mirrored the sun as smooth glass; they get them back, and glints fade with the foam's
     cover). The cream face at the back of the broken wave is foam and stays. Still to do: the dark foot from the player's view, the tests, three commits, the page pairs for the veil, five minutes in the quiet window for the price.
   - **The light's repairs are accepted (05:46 UTC, 24 December; `claude/water-mood-2` 74408b8dd, seven commits on the owner's build; diff read, page pairs looked at in full size).** No teeth and no seam in front of a wave; flat foam no longer mirrors the sun; the page's pale veil, there since
     September, only behind the menus; the speed and the hints get a shade that follows the letters. The dark foot is unchanged from the player's view (foot to crest 1 to 4.6 to 6.8). 993 tests pass, one known failure (`keptUniforms`, cured in the faster build); switch off = all 117 water programs
     identical. Price: none that can be told from the noise (60 rounds at 2646 x 1718, High, Big: +0.31 ms on the ride, -0.42 over foam, -0.82 along the wave, each far smaller than its spread). Joined with the faster build without a conflict: local 994256c81. **Older faults named, not cured:** foam patches with straight edges in the shallows of the Canyon's beach (in the owner's game now). The hint that covered another after a fall is cured (7d43efbf5): the texts at the top of a ride stand in one column, the prompt always first; joined into the next build, local 446980e66.
   - **The white strip with straight sides at the Canyon's beach (order of 05:54 UTC, 24 December, `claude/shallow-foam`):** seen on Big (from the sand, 79.6 s) and, at 07:02 UTC, on Medium while simply walking along the beach. It is in the owner's game today and in the next build too. First
     suspect, read and not measured: `applyClock` in `src/wave/drawnBand.ts` carries a crest's remembered reach on up the beach in columns where only newer roller pieces are left. Drawing only.
   - **The cause of the white strip at the beach, measured (07:06 UTC, 24 December, Big, seed 1, the owner's address, 54.17 s):** as suspected. The drawn band remembers how far down the face the crest's foam reached in deeper water; where the crest's oldest roller piece is gone and only newer ones
     are left, nothing corrects that reach. In columns x 79.5 to 83.5 and 85.5 to 86.5 the roller reads its toe at z -14.1, drawn is -8.4 to -8.8; at 77.5, 78.5, 84.5 and 87.5, where the oldest piece still lives, both agree. The roller's strength is 1.00 in all of them and the cut at the water's
     edge did nothing. The same at x 149.5 and -14.5. The cure: the remembered reach goes down to what the roller reads now, within about 0.3 s, drawing only. Medium's short piece with two straight ends may be a second fault; it is counted by itself.
   - **The strip with straight sides in the shallows, counted (07:13 UTC, 24 December, `claude/shallow-foam`, nothing committed yet):** on Big, 40 to 100 s, 909 of 1,800 looks show a jump of more than 5 m in the drawn foam's reach between neighbours in the shallows. 92 % come from the remembered
     reach (`src/wave/drawnBand.ts`, `bandReach=lens`); 531 are pieces that really differ, 133 the crest running up the beach, none is cut at the water's edge. 43 strips, the longest 7.2 s. Example at 79.6 s, x 59.5: the piece itself reaches 2.8 m, drawn are 16.1. Four arms from the same sea: today;
     the reach cured within 0.3 s; that with a lobed edge; that within 1.2 s. **Passes when** the jumps in the shallows are down by nine tenths on Medium and Big, the drawn toe goes back by more than 2 m within 0.3 s in water over 1 m deep no more often than today, the ride is the same to the bit,
     and the pairs from the sand and from above look right. Drawing only.
   - **The strips' cure on Medium (07:32 UTC, 24 December; seed 1, 60 to 120 s, 30 looks a second, four arms from one sea):** jumps over 5 m in the shallows 4,463 today, 114 with the reach let go within 0.3 s, **0 with a lobed edge as well** (0 too when it takes four times as long); strips with two
     straight sides 36, 2, 2, 2 a minute, the longest 8.7 s, then 0.6 s; the white that draws back by more than 2 m in 0.3 s in water over 1 m deep 898, 303, 410, 587 times, so the way back gets rarer. Chosen: 0.3 s with the lobed edge. **Its price:** 26 % of the white over the shallows goes (9 % of
     all the white). The pictures from the sand decide whether the beach looks thin; if it does, the band may reach as far as the sea's own foam is, not as far as the memory was. Big, Small and Practice next.
   - **The strips' cure accepted by eye (07:49 UTC, 24 December):** seven moments where today's strips were longest, Big and Medium, from the sand and from above: the teeth and slabs (5 to 12 m) are gone, the roller keeps its 4 to 5 m along the whole beach, and under the teeth lay clear water with a
     little lace. The picture is with the owner (`beach-foam-today-and-cured-2026-12-24.jpg`), no question yet. Before the commit: Big's count, the same ride to the bit, the price, Small and Practice. Seen on the way, in today's game too, not cured: from above the lace on the water repeats in a grid
     of about 12 m, and the edge of the dry sand runs in right-angled steps.
   - **The strips' cure on Big (07:55 UTC, 24 December, seed 1, 40 to 100 s, 1,800 looks, today against the cure):** jumps of the foam's edge over 5 m in the shallows 6,684 against 0; looks with such a jump 909 against 0; strips there 43 (longest 7.2 s) against 0; lone pieces at the water's edge 134
     (longest 8.0 s) against 64 (longest 2.6 s); the white drawing back over 2 m in 0.3 s in water over 1 m deep 2,123 against 274; jumps further out 1,402 against 646. The lost white is 163 square metres a look; 96 % of it lay where the sea's own foam is under 0.3. The two other tries stop here
     (`reach` leaves 171 jumps, `slow` 773 draw-backs). Open: one column draws back 11.2 m in 0.3 s because the lobed cut starts at full depth in one step; it gets faded in before the commit and is counted again.
   - **The strip with straight sides, its cure and the cure's own fault (08:22 UTC, 24 December, `claude/shallow-foam`, nothing committed yet):** the remembered reach of the drawn band is cured in 0.3 s and its edge gets lobes (accepted by eye). The first cure cut the lobes too suddenly and drew the
     edge back by itself; now the cut grows evenly with depth and with the band's age (it fades in over 1 s; `lobeToes` in `src/wave/drawnEdges.ts`, with a test). Ways back of more than 5 m within 0.3 s in the shallows, today / first cure / now: Big 50 to 70 s 2,445 / 14 / 8, Medium 60 to 90 s 840 /
     163 / 149. Of these one place isn't in today's game (Medium 65.4 s, x 153.5): left. Still to come: the proof that the switch off is the same to the bit, pictures, price, Small and Practice, then the commit.
   - **For the light's list, small (08:43 UTC, 24 December):** from 3 m away the drops of spray round the board look like small striped cards; from the game's own camera it does not show. The page's warning about 17 or 18 texture units is in the owner's page too, no harm seen, cured in the version
     after the next (58fae7808).
   - **The beach foam's cure changes nothing about riding (08:51 UTC, 24 December, the builder's proof on Medium, seed 1):** 85 s of sea in the owner's build and in the cured one give the same 100 lines, a fingerprint of the water, the breaking, the foam, the air and the felt whitewater every second
     and the surfer's whole state beside it; four surfers paddled in, stood, rode and fell at the same time and place in both. Still to come: the same on the old map, the drawing's price, single pictures, Small and Practice, the commit.
   - **The light's repairs are in the owner's game since 09:37 UTC, 24 December** (item 45): no teeth and no seam in front of a wave seen from very low, no sun mirrored by flat foam, no pale veil over the left half of the picture.
   - **The owner's word, 10:30 UTC, 24 December: "Yes, put it in"** (to "Put the beach foam's cure in your game once it passes its last checks?", with the picture today beside the cure; told with it: the same version also carries two savings of the sea's work that change nothing one sees). So the
     version after the climbing cure is: `drawnBand.ts`/`drawnEdges.ts` of `claude/shallow-foam`, the far water worked out only in view, one walk over the heights, the cure of three's texture warning and the test wave's starts (local commit 20a2c4f7e, `refs/keep/after-next-2`).
   - **The beach foam's cure, checks, 24 December, 11:00 UTC:** with `canyonLine=straight` the game is the same to the bit (Medium, sea 1, 40 s, drawn table included). A step costs 0.045 ms more in the middle and 0.061 on average, the limit is 0.1. Still to come: a picture's price once more, Small
     and Practice, the sea tests.
   - **Counted once more by the sea itself, on the final code (11:20 UTC, 24 December; Big, seed 1, 50 to 70 s):** jumps over 5 m in the shallows 3,056 to 0; the longest lone piece at the water's edge 4.6 s to 0.5; white pulled back over 5 m in 8 looks instead of 2,445. One drawing of the table
     0.172 ms and 0.170 with the cure (middle), nine in ten 0.201 and 0.209. Weaker than first said: of the white the cure leaves out in these 20 s, 49 % had some foam over 0.1 under it (18 % over the whole minute), the same area.
   - **The version with it (b6561fc2b, local) has passed its 340 test files** (3,820 tests, 2 files skipped). To come: comparison rides, the long sea test, pages, settings, the price of a picture, Small and Practice.
   - **What the cure costs, on a quiet machine (11:26 to 11:29 UTC, 24 December; High, Big, 72 laps of 2 s, today and cured in turn, the page's own pictures):** a picture 0.015 ms more (one standard error 0.012, 36 pairs), the table 0.028 ms more a step (0.004). Accepted, the limit was 0.1. Left
     before it goes into the owner's game: Small and Practice, single pictures, the long sea test, comparison rides, pages and settings of b6561fc2b.
   - **The straight-edged foam's cure is in the owner's game since 17:14 UTC, 24 December** (their yes of about 10:30 UTC): build b6561fc2b on `claude/ride-look-legs`, the address unchanged (48 switches). With it the far water that is behind the camera is left out, the sea walks once over its
     heights instead of twice, a warning about texture units is gone, and the test wave has starts on the straight map. Main was not asked.
   - **Small and Practice (17:13 UTC, 24 December):** jumps over 5 m in the shallows, seed 1, 45 to 100 s, counted by the page's own sea: Small 326 (largest 14.9 m) and Practice 158 (7.3 m) today, none cured. All checks of the build that went in: 340 test files, the long wave-zone test 88 of 88
     without the Padang ones, 444 and 1,727 lines of comparison rides the same, five beach pages, 78 changes of settings.
   - **Finished** (`claude/shallow-foam` 698897759, 17:47 UTC on 24 December): 41 of 41 tests of the two changed files pass, five of them run a whole sea. Still open, seen from straight above only: the lace's star pattern and the dry sand's stepped edge.
   - **The right ocean on Medium (the owner, about 20:10 UTC, 26 December):** "for your question / shall Medium graphics get the right ocean too, if the game stays fast? Yes, we need to find optimisation tecnics for this". The ocean of 23 December (`waterMood=bold`) is drawn on High and Ultra only,
     because it waits for the whole glitter (`src/scene/water/waterMood.ts`, `glitterMode.on`), and Medium has the lighter one. *First saving:* `?glitter=on` brings it to Medium over the 24 waves Medium has; "Sea detail: Rich" brings it too, but with the sea of 64 waves, which costs the sea’s step.
     *In work since 20:21 UTC* on `claude/medium-ocean` (from the next version 61b856ef1 joined with the other computer’s third package 0e41fbdaa): a switch `?mediumLight=on` (off), its price part by part, then the savings one at a time: fewer looks at the ripples, no light under thick foam, slow
     parts worked out less often, a short program for the far sea, one phase in place of two, near water first. *Lines:* on the owner’s Mac Medium at 60 keeps its full width on the ride and at a crest and the sea 0.99 or more; on the M1 Medium at 30 costs at most 0.5 ms more a held picture and the
     sea is slower by at most 0.01. It goes in only with its price and a film the owner has seen. **Films and pictures for the owner are made on High with this ocean:** one made on Medium looked wrong to them (19:40 UTC).
   - **Step 1 of the right ocean on Medium is built and accepted (21:43 UTC, 26 December; `claude/medium-ocean` 2eade99d1, `?mediumLight=on`, off):** Medium draws High’s light over its own 24 waves. Seven places looked at beside Medium today and High: the same but for the surfer’s shadow on the
     water and part of the spray; under water it goes as dark as High does. With the switch off, on High and Ultra with it on, and in the pool no program changes. *Four cheaper ways,* `?lightThrift=filter|level|mirror|baked|all` (off): the ripple map read twice along a flat view in place of eight
     times; the light in nearly level water by a formula; the wave’s own mirror asked at the mesh’s corners; the three ripple layers added up in one map. The forecast for the M1’s breaking wave (3.5 to 4.5 of 6.1 ms) did not hold: *read there at 21:30 UTC,* held, Medium at 30, the whole light costs
     4.0 ms at 177 s and 3.2 at 186; `filter` with `baked` saves 1.2 and 1.1, `level` and `mirror` nothing that can be told from the spread, and with all four the light still costs 2.6 and 2.3. *Nearly all of that is what the corners hand on to the points* (21 numbers and their sums): 2.6 to 2.9 ms
     at 177, 2.2 to 2.3 at 186; read from a small map in the points instead, 2.6 and 1.9 are saved. **Step 2 is ordered (22:20 UTC): `?lightThrift=map`,** the light worked out once a picture into a small map; lines: at most 1.5 ms over today’s Medium held, and on a whole ride at most 0.5 real FPS
     lower than without the light.
   - **27 December, 00:41 UTC: Medium draws High’s ocean in the owner’s game** (`?mediumLight=on&lightThrift=all`, row “Big-wave light”, one setting for all levels). The light is worked out once a picture in a small map (`src/scene/water/moodMap.ts`). One branch in the map’s program gave noughts in
     small blocks on the M4 Pro (a bright patch at the wall’s foot on Big); b1b32e9ac took it out. The M1, Medium at a limit of 30 with every saving on (148a5dcb0): real FPS 28.5 with it and 28.5 without in Medium waves, 26.4 and 26.8 in Big waves, one ride each; held it costs 1.65 and 1.5 ms a
     picture, of which reading the map takes 0.95 and 0.55 and making it 0.2 and 0.07. With `lightThrift=map` alone it cost more (26.1 and 25.7). Still to be looked at on the M1: a held picture of the map.
41. **A new clip as the measure for the movements: clip 52** (2026-12-23, about 16:40 UTC, direct in the orchestration's session).
   - **The owner's words:** "what about the movement of the surfer" with a clip of 47 seconds, one surfer close from the side, six rides.
   - **Why it matters:** it shows three take-offs and one lying down again (both are being built now), low bottom turns into top turns with the board almost upright (G13), cutbacks, getting faster, the stance in the tube, riding with the foam, a ride over the lip
     and one jump. Two independent readers went through it.
   - **Read, 16:51 UTC** (`claude/video-ref-52` f6d4d015f, `docs/research/new-rider/3.9/video-ref-52-one-surfer-close-up.md`): the readers agree on every movement and differ on which foot is forward; the stills settle it (left foot forward, chest to the wave). What it gives and where our surfer stands beside it is in that page's sections 1 and 3 and in
     `docs/research/movement-gaps.md` (G13, G14). It corrected two of the coordinator's marks for the getting up. **Order for the drawn surfer:** getting up, lying still and white water, lying down again, then the low turn into the turn at the top.
   - **Corrected, 19:50 UTC** (the page on `claude/video-ref-52` since 4c64f2a51): in the low turn the hand at the water is the REAR one, and the arm straight up at the top is the FRONT one; the first read had the low hand the other way round. Found by the movement builder, checked by the coordinator on two stills.

42. **A splash that follows the speed, and a board that digs into the water** (2026-12-23, about 18:28 UTC, direct in the orchestration's session).
   - **The owner's words:** "also if the foam engine is done, I also want a water splash that adapts to the surfer speed and the water also digs itself from the board".
   - **When:** after the foam engine is cheap enough (item 31); the splash is made of the same single pieces. The design is made now (advisor, Opus 5.6, xhigh), so that nothing waits and the engine's builders leave the right doors open: a second thrower with its own part of the thrown ring,
     a cheap step when no front has foam (the surfer rides clean water most of the time), one function for the water's height under a piece.
   - **Today** (read in the code, looked at in the last film of the owner's game): `src/physics/boardSpray.ts` already works out how much water is thrown from the hull's speed, lean, trim and depth, but it is drawn as one white brush at the tail (`src/scene/BoardFanMesh.ts`). The groove
     doesn't exist: `PhysicalSurfWater.addReaction` keeps the board's push downward in `unappliedVerticalImpulse` and uses it nowhere, and the sea's cells are 1 m wide, the board 0.46 m. The owner said it before, on 12 November: "the wave and water are treated more as a floor rather than a sinkable fluid";
     ruling 27 (`docs/research/board-in-water/ruling-27.md`) put the dent last, and it was never built.
   - **The reading, asked with a sketch at about 18:38 UTC:** the board cuts a groove that is deep when slow (21 cm at 18 km/h), shallow when fast and straight (6 cm at 32 km/h) and deepest at the low edge in a hard turn (30 cm at 26 km/h; all three measured in the game's own physics on flat water on 12 November); the water stands up at
     the edge and closes behind the board with a little foam; the splash is small when slow, long and low when fast, highest in a hard turn. Drawing only: the ride stays the same to the bit. Behind a switch, off by default, a film today beside new first.
   - **The owner, 18:40 UTC: "Yes, like this"** to the sketch. So the groove and the three splashes are settled as drawn; where real water says otherwise, the sketch is corrected with the owner first.
   - **The design** (advisor, 18:47 UTC, [`docs/research/board-splash-2026-12-23/DESIGN.md`](../../research/board-splash-2026-12-23/DESIGN.md), accepted by the coordinator; every number there is marked measured, sourced, calculated or guessed). What it corrects in the sketch, told to the owner in words:
     (1) behind a board going straight the groove's two bright edges run slightly apart, and the middle rises from below into a low hump that carries the foam; (2) speed alone makes no big splash, the tilted edge does: flat at 32 km/h about 4 kg of water a second, tilted 30° at 29 km/h 75, tilted 45° 130 to 140.
     The groove stays open about 0.3 s: 1.3 m long at 18 km/h, 2.5 m at 29, 4.5 m at 43. Today's splash looks like a brush because all its water leaves at nearly one speed, so its foot lifts off the sea.
   - **The groove needs no engine and is being built since 18:49 UTC** (`claude/board-groove` from the darker water's branch, `?boardGroove=on`, builder Opus 5.6 at high; order in the design's section 7, steps 1 to 4): a small fine patch of the same water, a point every 3 to 6 cm, that travels with the board. Its first pictures go to the owner before the foam on it.
     The splash from the engine's pieces (steps 5 and 6) waits for the cheap engine.
   - **Step 1** (19:06 UTC, builder's numbers, not pushed yet): the laws and the marks are written, 10 of 10 tests pass. The design's short closing formula did not give its own tables, so it is fitted to the design's wave calculation: depths, edges and opening times within 2 cm and 0.05 s, except four shallow cuts at high speed that close 0.06 to 0.10 s too soon, and a cut up to 7 cm narrower in
     hard turns. The marks are read out in the sea's worker (about 30 lines that only read); the 60 rides on against off are running.
   - **Steps 1 and 2 are pushed and the seam is accepted from stills** (`claude/board-groove` b90fbdae5, 9d4f59ca0; 160 tests in nine files pass; with the switch off the water's program is today's to the letter). 14 of 60 pairs of rides are the same to the bit; the other 46 wait for room on the machine.
   - **Step 3's first pictures** (20:05 and 20:08 UTC, looked at by the coordinator): in the hard turn the dark hollow reads well from the game's camera, from the side and in today's water, like the one in the owner's clip 53 (7.0 to 8.6 s). Still wrong: today's broken white line lies down the middle of the hollow, where the clip has a clean dark middle and the white along the OUTER edge; and going straight at 44 km/h it is one faint stripe.
     Written, not run yet: a small lip along each edge (1.5 cm high, about 18° steep, drawn only) and the outer white band. Then four pairs, today beside new, go to the owner.
   - **Steps 3 and 4 are in, and the four pairs went to the owner** (21:02 UTC, `claude/board-groove` 9a5e06d39, 85 tests in six files pass; `reports/groove-first-pictures-2026-12-23.jpg`, not in the repository). Looked at by the coordinator at full size and at four times: the hard turn is right from the game's camera and from the side (a dark C, the white along its outer edge, glints going on inside), and so is the thin track
     at 44 km/h. In ten pictures in a row nothing jumps. **Being cured, in this order:** the white begins too far forward (a pale sheet with a round end beside the front half of the board; it should start at the back third, where the spray leaves); a row of small dashes along the near edge, seen from 3 m; the slow board just after standing up, where the white streak lies apart from the groove; the far end, which closes to a clean
     point. Then a film of six seconds, half of it in today's lighter water. **Asked:** "Is this the groove you want in a hard turn?" Not checked yet: its cost, and 46 of the 60 ride pairs.
   - **The owner's answer** (2026-12-23, about 21:47 UTC, direct in the orchestration's session): "in the chat you asked / I need from you / Look at the pictures in the chat: is this the groove you want in a hard turn, or should it be stronger? / go with the recommended". The recommended answer was "Yes, like this": **the strength of the groove in a hard turn is settled.** The four small faults, the film, the cost and their word for the game stay
     as planned.
   - **The first films, looked at by the coordinator** (21:52 UTC): the hard turn passes from the player's camera and from beside the board, in today's light and in the darker one; the white begins at the back third of the board, the dashes and the hard far end are gone. **The slow board and the fast straight track don't pass:** they read as a smooth solid thing lying on the water. The builder's reading of the code: the
     groove's wall is lit at a slope of up to 1.5, many times the ripples' own, so no glint can show there. Being cured: everything that is not a hard turn is drawn soft (no lip, no edge light, half the shade, edges blended over 18 cm; the depth stays the law's). Then the pairs, the film and the cost.
   - **A new wish from clip 54:** a fine mist that veils the surfer for about 0.8 s after the big turn. It belongs to the splash (steps 5 and 6).
   - **Slow and straight are cured** (builder's proof 22:19 UTC, four of its eight sheets seen at review). With only the wall's slope for the light lowered, ripples and glints come back, so that slope was the cause; the whole cure (slope 0.15 at most, wider edges, no lip, edge light or foam outside
     a hard turn) also takes the last edge away. The hard turn the owner approved differs in 0 % of its points by more than 8 of 255 levels, in both lights and from both cameras. Under 6.3 m/s a hard turn is drawn softer, under 5.3 wholly soft. Straight at speed the groove now hardly shows: right,
     it shows where the board cuts. Next the owner's film, the hard turn first.
   - **The film is with the owner** (22:47 UTC, `reports/groove-today-and-new-2026-12-23.mp4`, 6 s, today beside new, made with 7cc3d8e62; every fifth picture and enlarged crops seen at review). Two small faults are left for after the rebuild: the groove ends like a cut tube where the surfer
     straightens quickly, and a row of short white ticks runs along its inner edge in today's light.
   - **The cost is far too high as it is** (trial on a full machine, 22:39 UTC, so no number to quote): a held hard turn takes about half as long again with the groove. About half of that comes from the whole sea running the groove's program, half from the fine patch. Being rebuilt: the program only
     on its own patch, the sea leaves the place under it out, a mesh that gets coarser with distance. The limit stays 0.2 ms. The 60 ride pairs run once more on the final code (14 of them were the same to the bit before).
   - **The cost has its cause (23:47 UTC):** triangles about as small as a point of the screen make the water's long program run several times for the same point. With the groove worked out for each point and the mesh coarser with distance, drawing the patch fell from 3.3 to about 2.0 ms with every
     second line and 1.1 with every fourth (busy machine, so only the ratio counts). The picture changes a little with it (up to 0.2 % of the points by more than 8 steps), so **the film is made again**, in the new light, before the owner is asked. What counts is the game with the groove on minus off
     at 1280×720, High: 0.2 ms is the aim, at 0.5 the coordinator looks at it with the owner's screen, above that it waits.
   - **On the owner's present build (00:29 UTC, 24 December):** `claude/board-groove` e717c129c = the cheaper rebuild with 447e33803 merged in, 170 tests pass in 8 files. Every second and every fourth line of its mesh are timed tonight. The film waits for that number, so that it shows the mesh that
     stays; before it, two stills of both meshes at the approved hard turn: depth and dark side have to stay as approved.
   - **The groove draws with every fourth line now (00:39 UTC, 24 December, ec5abca49):** compared at full size at the approved hard turn, depth, dark side and edges are the same. The limit is a share of the picture's height, so a sharp screen no longer picks the dear mesh. Below about 5.4 m/s the
     water's small ripples run on through the hollow and look like uneven glass; the fresh hollow is made smooth at every speed (a hull wipes the ripples out), before the film.
   - **The groove's shape is settled (00:52 UTC, 24 December, `claude/board-groove` b143cb654):** every fourth line of the mesh, hard to soft over about 0.7 s as a turn ends, the small ripples wiped out behind the board at every speed. The approved hard turn is unchanged (no point by more than one
     step). Its cost is timed tonight; then the film in the new light.
   - **Ride pairs with the groove on and off:** 12 of 60 compared, all the same to the bit (01:22 UTC, 24 December); the others are ridden after the quiet window.
   - **The groove's cost (quiet window, 24 December, 01:45 UTC, b143cb654, a held standing ride, 1280×720, High):** 0.3 ms with every fourth line in the owner's new light (30 pairs, middle half 0.2 to 0.4; twice), 0.4 in the old light; with every second line 0.5 to 0.6. The aim was 0.2, the line for
     a look 0.5: **accepted by the coordinator**, because the savings of item 45 free fifteen times as much on the owner's screen. The running ride was not measured (it ran out of its time). Next: the film.
   - **The groove's film is with the owner (03:13 UTC, 24 December; b143cb654):** hard turn, slow turn, straight on in the owner's new light, the hard turn again in the old light. Left in and named: a sharp near edge seen from close by, a turquoise patch behind the tail, a faint tick under the
     tail's corner, the tail wetting within 0.05 s in the slow turn, and the smooth water behind the board mirroring the sun as one white patch. Next: the 60 ride pairs, the running ride's price, then the question about the owner's game.
   - **Groove, 03:19 UTC, 24 December:** 23 of the 60 ride pairs compared, all the same to the bit. The builder's "eight slow turns that all fell" were no rides: the surfer was put standing on the test wave (0.8 m, 11 s) at 5 to 6.5 m/s where its normal start has 7.7; nothing about the riding
     follows from them. The price on a running ride is measured in the next quiet window.
   - **The groove's proof, and a trap for counting (07:00 UTC, 24 December):** 36 of 60 ride pairs with the groove on and off are the same to the bit; the other 24 pairs are being ridden. A paddled ride depends on the rides before it in the same process: the clock of the paddling arms
     (`strokePhase`, `src/physics/AttachedRider.ts:2741`) is never set back in `mount()` and feeds the hands' pull (:6987) and the body's roll (:8470). Read in the code, the direct test is queued. The stability report is not affected (one ride a process on the test wave, a fresh `RideSession` for
     every surfer on the Canyon); tools that send one session through several paddled rides are. Old against new stays fair as long as both ride the same rides in the same order. The game stays as it is; test tools set the clock to 0 before each ride once the test confirms it.
   - **The groove's proof is whole (08:22 UTC, 24 December):** 60 of 60 ride pairs with the groove on and off are the same to the last bit. Left in the queue: ten rides in the order of the restart, two single rides, and the direct test of the paddling arms' clock.
   - **The groove changes no ride (09:14 UTC, 24 December; `claude/board-groove` fe4282d34).** 60 of 60 pairs of rides are the same to the bit with the groove on and off, ridden in the same order in one process each. The ten pairs that had differed were caused by a restart that changed the order of
     the rides: the clock of the paddling arms (`strokePhase` in `src/physics/AttachedRider.ts`) is never set back between two rides of one process, so a paddled ride stands up a little earlier or later than the same ride alone. With that clock set back, what is left is tiny (reserve 0.0008, 4 mm,
     0.05 degrees over a ride) and no ride ended differently; its source is being looked for once, then our tools get one rule. The game itself is not touched.
   - **The spray's drops near the board are drawn as small striped squares (seen in the stills of the getting up, 24 December).** Read in `src/scene/BoardFanMesh.ts`, not proven: a drop is a patch 1.25 to 24 pixels wide, and hairlines about 3 pixels apart are drawn across it, which on a large slow
     drop look like stripes. A cure is written behind `?boardDrops=on` (off by default, off the same program text, the drops are thrown the same); it is judged in stills from the game's own camera at a take-off and in a hard turn.
   - **The spray's drops, 10:13 UTC, 24 December:** the small hatched squares round the board can be seen from the game's own camera (on the legs and over the back at the take-off, over the tail in a slow turn; from 3 m everywhere). `?boardDrops=on` draws each bundle as eight separate drops, each at
     its own pace and to its own side by the same law; the white added to the picture is 91 to 106 % of today's over twelve views (measured). Accepted by eye on both sheets. Still to do: motion, price, one commit. **Found beside it, in the game today:** three or four flat, icy blue spikes at the
     rail in a hard turn, seen from the game's own camera; their cause is being looked for, the cure comes with the same switch.
   - **The icy blue spikes at the rail in a hard turn, cured and accepted by eye, 24 December, 11:00 UTC (`?boardDrops=on`, not committed yet):** the peeling sheet (`src/scene/SpraySheetMesh.ts`) was cut into a few straight pieces and lit like the wave's lip. Now it is a thin white sheet, whole at
     the rail, that tears into threads and then into the drops, with the same points and the same flight. Looked at: twelve pairs of stills in both lights and 24 pairs of consecutive pictures.
   - **The white patches beside the board while climbing back on have another cause:** the white line a turn's rail leaves (`CARVE_LINE` in `src/scene/BoardFanMesh.ts`). Its strength is the water thrown divided by the board's speed, so a board that dips while almost still gets full white, and its
     points hop along the rail. Ordered as a small commit of its own under the same switch: no line below a small forward speed, none where the point hops; above that speed the same to the bit.
   - **The spray's drops and sheet are one commit, 6f89eee72 on `claude/board-groove` (`?boardDrops=on`, off by default; `src/scene/boardDrops.ts`), read by the coordinator.** On a quiet machine they cost 0 to 0.1 ms a picture (hard turn with 2,558 drops, take-off with 269, both lights; held
     pictures at 2646 x 1718; the running turn was not measured). 34 tests in the four files it touches pass. Next: the white line at the climb as a second commit, then one film of groove, spray and line together, today beside new, and the owner's word.
   - **24 December:** the white line behind a slow board is cured as a commit of its own (`claude/board-groove` a430dca55, same switch `boardDrops`, off by default): no line from a board slower than 2.5 m/s and a new line where the throw hops more than a metre. On the climb after a fall 34 points
     become 2 faint ones; three ordinary turns keep their line to the bit. Earlier the same day 6f89eee72 (single drops, and the sheet that tears into threads) was accepted, 0 to 0.1 ms. Next is one film of groove, spray and line together.
   - **The film of groove, spray and line together is with the owner since 17:56 UTC on 24 December** (today left, new right; a hard turn, a fall, the climb back on, a slow turn), with the question whether it goes into the game. On the test wave, with an older build and the wetsuit. Left as they
     are: round pale mist puffs, a small grey tuft at each rail near the nose. Not checked: the full test suite, the groove at the crest, at the lip, at the beach and on the very steep part.
   - **The owner says yes to the water round the board** (24 December, about 18:16 UTC, direct in the orchestration's session): "need from you Look at the film in the chat: shall this water round the board go into your game? / yes". Order to its builder: a430dca55's own change on 72f186873, one row
     "Water round the board" in Settings, Graphics, on by default with `&boardGroove=on&boardDrops=on` in their address (50 switches then). Before it goes in: rides the same to the bit with the row on and off, the page check, and pictures of the places never looked at (over the crest, under the lip,
     the shallow water at the beach, right after a fall, the row switched in a ride).
   - **The join and its first check (24 December, 18:57 UTC, 4000eed5f and 3162f080d, local):** one row, Settings > Graphics, "Water round the board", on by default, Medium graphics and up; the groove on the Canyon only. All 340 test files that see the change pass (3,798 tests). Seen by the
     coordinator right after a fall: a crumpled sheet as big as the surfer stands over the water behind the board (2.3 s), a black hole with a torn white edge while the board stands on its nose (1.9 s), and the rail's sheet drawn from a board nobody stands on. Cured first, with a test on three real
     falls; then the comparison rides, the settings walk and the go-in. No new question to the owner.
   - **The faults at a fall and at the beach (24 December, 19:20 UTC, 5168e466d and a change after it, local):** the groove of a board without its surfer runs out to nothing within 0.2 s, and such a board draws no rail sheet and no white line. The comparison rides are equal: 444 lines at the old
     address, 1,727 at today's, and 1,727 with groove and drops on, so nobody's ride changes. New from the pictures: in the shallow water at the beach the older part of the groove stands up as a smooth dome 1 to 2 m wide, and there is a brown stain behind the tail. Being traced; nothing of the
     groove may stand more than 3 cm over the water beside it, except the rims at the board. Then the page checks and the go-in.
   - **The last cures (24 December, 19:48 UTC, 8905aab8b on the join, local):** after a fall the cut runs out within 0.2 s, a loose board throws no rail sheet and leaves no white line (a003fc9a2); behind the board the water never rises more than 3 cm over its surface, because a slow board with its
     nose up raised a ridge of 11 to 13 cm at the beach (4964f5fd3); the colour keeps the depth of the water beside the groove, so the sand no longer shines through as a brown stain (8905aab8b). The 3 cm also hold in the film the owner said yes to; two of its moments are compared before it goes in.
   - **8905aab8b does not go in (24 December, 19:56 UTC):** at the beach the middle of the groove still stands 18 cm over the two hollows beside it 0.3 to 0.4 s behind a slow board with its nose up, because the middle comes up before the sides. One more commit makes the middle run about 6 cm ahead
     of the sides at most.
   - 2026-12-24, 20:20 UTC: 8905aab8b passed the comparison rides (444 of 444 and 1,727 of 1,727 the same) and 220 of 221 test files; the one that failed was being edited by its builder at that moment. It does not go in all the same: behind a slow board with its nose up at the beach the middle still
     stood 18 cm over the two hollows beside it. A smaller hill is in the last try. The last short check runs in a clean folder, never again in the builder's own.
   - 2026-12-24, 20:47 UTC: **the groove, the finer spray and the white line are in the owner's game**, at their yes of about 18:16 to the film (`claude/ride-look-legs` 4811a4f2b, 72f186873 plus seven commits; the address grows by `&boardGroove=on&boardDrops=on`, 50 switches; row "Water round the
     board" in Settings, Graphics, on by default, only with the Rich look; the groove on the Canyon only; main not asked). Checks: 444 of 444 and 1,727 of 1,727 comparison lines the same with the switches off, and with them on only the lines that name them differ; 18 test files that name the change,
     410 tests; types; the page at four sizes, the walk, Medium graphics and the walk through the settings on the final commit.
   - The last cure (4811a4f2b): the groove's middle comes up before its sides and stood 18 cm over the two hollows beside it, which looked like a hill behind a slow board at the beach; now 6 cm at most, 1.5 cm where the cut is deep and hardly turns (`GROOVE.hump`). Two neighbouring slices that turn
     over each other in a fall are no longer joined (`grooveFolds`). Left: a soft rise about 3 m behind a slow board at the beach, seen from close by; round pale mist puffs; a small grey tuft at each rail near the nose. The splash (steps 5 and 6 of the design) and the mist wait for the foam engine.
   - **24 December: pictures of three falls on the build in the game** (-0.2 to +1.0 s, row off beside on): no torn water, nothing cut by the loose board; the pale slabs at the board are gone with the row on. The round white puffs show behind a slow board (about 3 m/s) too, in both columns; the
     speed of every sheet the board throws is being recorded before anything is changed.
   - **21:28 UTC, 24 December: the two white puffs beside a lying surfer.** Water thrown past the board: lying on Medium 0.9 m/s in the middle, lying on Practice 1.1 (99 % under 2.3), a hard turn 5.7 (all but 1 % over 4.7), straight 8.1. A passing wave makes the lying board throw 42 kg in one second
     on Medium, as much as the hard turn, and every kilogram brought the same mist. The launch speed that the drops' sizes use does not separate them. Being built: no mist up to 2.5 m/s past the board, today's share from 4.5 m/s, only with `?boardDrops=on`.
   - **22:15 UTC, 24 December: the pale round puffs are cured** (`FAN.mistPast` in `src/wave/boardFan.ts`, `claude/board-mist` dd2ba26c2 on 4811a4f2b; code and pictures read by the coordinator). Mist was thrown per kilogram of water whatever its speed. Now water that leaves up to 2.5 m/s past the
     hull makes none, from 4.5 m/s all of today's, straight in between; only with the row on, not in the Wave Pool, and with the row off every throw is the same to the bit. Gone beside a lying surfer on Medium and Practice and over a swimming one after a fall; the drops stay; the approved hard turn
     is the same picture byte for byte. Two white jets at the sides of a lying surfer are the sheets the hull throws there, as before the row. Goes into the owner's game together with the round back. The groove's builder is finished.
   - **00:23 UTC, 25 December: the cure for the two round puffs beside a lying surfer is in the owner's game** (`claude/board-mist` dd2ba26c2, together with the round back): the fine mist is thrown only where the water passes the board at more than 2.5 m/s, in full from 4.5. Drops, sheets and the
     hard turn's picture stay.
   - **25 December, 06:28 UTC: the lilac cloud after a fall in white water is cured and accepted** (`claude/fall-mist` db2644b6c, one commit on 9a9f5eccc, active only with `boardDrops=on`; read whole, stills looked at from 2.3 to 4.3 s after the fall). A board that has lost its surfer makes no mist.
     The cause: the spray's sums are those of a planing hull, and a loose board rolls over in the broken wave; 423 of 631 puffs came off a board turned over or on its edge. Six falls: 631 puffs after the fall today, none now. A ridden board's mist and every drop are the same to the bit. 209 of 209
     tests in eight files; the full suite was not run. Limit: other players' boards in a shared room keep their mist after a fall. The colour itself, skylight brightened to full strength in `MIST_MOOD` (`moodSpray.ts`), is unchanged. It goes into the next version.
   - **The splash is being built (`claude/board-splash`, from 0c745954b; since 13:10 UTC, 25 December), at the owner's word of about 12:55 UTC:** "he does create alot of splash from the sharp turn with speed. I want a engine to to calculate and use the new foam we are creating to add it as particles
     that sit on the wave. will this affect perfomance? It can also be set on and off and be reduced to adapt to the computers". `?boardSplash=engine`, off by default: births along the board's wetted edge from the hull's law (speed, tilt, push), in the engine's own places for thrown pieces; they fly
     as drops, and part of what lands stays as the engine's flat pieces on the wave, with a band straight from the tail. On the Canyon today's streaks and puffs go in exchange. The ride stays the same to the bit.
   - **Its measure is clip 55** (item 50): over 2 m high after 0.6 s, from the tail and the back third of the board, 5 to 7 m/s. **Its price limit:** 0.3 ms a picture in a hard turn at High on the M4 Pro, nothing while nothing is thrown; not measured yet. A row in Settings, Graphics: Off, Less,
     Full. A film and the owner's word before it goes into the game.
   - **The splash's first pictures, 14:14 UTC, 25 December (`claude/board-splash` 2e37d7198, off by default):** what it leaves on the wave is accepted (torn patches at one second, a net at two, in place of today's grey ribbon). What flies isn't: at 3 m the core reads as flat flakes of one size, from
     the game's camera a hard turn is weaker and greyer than today's fan, and drops smaller than a pixel show as single white dots. Sent back at 14:18 UTC with six points; the next stills also show the Canyon from the game's own camera and one hard turn at the top of the test wall.
   - **The splash, second look, 14:31 UTC, 25 December (`claude/board-splash` 74fb77216): the base is accepted.** Soft pieces between broad ropes, foot shaded, opening into drops of 0.7 to 2.3 cm; a drop smaller than a pixel counts by its share. From the game's camera the hard turns have at least
     today's area and are brighter on average (mean 179 to 189 against 166 to 174). Left: finer pieces on the lit side, drops along the whole upper edge, the band closing at the tail at 5 m/s, no lone round blobs. The Canyon from the game's own camera decides, then the price.
   - **25 December, 15:45 UTC: the first pictures of the splash on the Canyon** (`claude/board-splash` cb00f68e5, Big sea 1, R2 from 0.2 s, stick at 1 s, the game's own camera; the ride is the same with the splash on and off in all 698 steps). The water in the air is right from near: it starts at
     the edge, has a body and ends in drops along its whole upper edge. Not accepted: the band behind the tail (a toothed ribbon of single lumps, from the straight ride on), what lands (single flakes), and the plume as the game's camera sees it at 2.2 and 2.7 s (a beam with two straight edges).
     Ordered as one go: no band while the board rides straight; in a turn a film of torn foam that lies on the groove, dense for 1 to 1.5 m; one torn patch where it lands; the plume opens to at least today's width at three quarters of its length.
   - **The fourth look of the splash (4f6d701dd, 16:46 UTC, 25 December), from the game's camera and near: the water in the air is accepted, the band and the landing on Big are not.** The band looks cut out of paper; on Big four drops in five vanish at the landing and the fifth lies alone as a round
     puff. One more go, cause first: the band from the water's own torn foam pattern in place of the pile's cut-out pieces, a landed patch whose count follows the kilos that land, the plume's lower sides frayed, the loose drops in front of the groove and the single puffs of the straight line traced
     to where they are born. Open: why the law throws only 0 to 5 kg/s while the board turns at the top of the steep test wall (30 to 54 before and after); the top of the splash is about 1.2 m there after 0.6 s, the clip's 2 m.
   - **The splash's fifth look is accepted (25 December, 18:16 UTC; claude/board-splash 7e05d83ae).** The band is the water's own torn foam, fed by the law's kilos, whole to 1 m behind the tail and gone at 3.6 m. What lands is one torn patch; 8 to 17 % of the thrown pieces lie down in hard turns.
     Loose drops in front of the groove and lone puffs had one cause: a flat board presses a film 1 to 3 mm thick out to both sides, and it had been drawn as 5 cm pieces. At the top of the test wall there is no splash, because the board lies flat there and moves at only 1.2 to 5 m/s through the
     water: left as it is. Known small things: a smooth white cone in the plume's lowest quarter, a few separate patches on Big at 2.2 s, dark holes right behind the tail seen from near. Next: join with the next version (e150d832e joins without a conflict), the row Off / Less / Full, off the same to
     the byte, 60/30/20, the whole suite, the price, then the film.
   - **25 December, 19:28 UTC: clip 56 is the splash's new measure (item 51).** Before the splash's film: a board driven on the clip's own path to see what the law throws, then the look (a closed wall with its foot on the water, fraying from its old end, in place of grains after 0.03 to 0.32 s).
     `claude/board-splash` stands at a04e1fd1c (its programs are compiled when the foam arrives); its byte check and whole suite were running then.
   - **05:55 UTC, 26 December:** two faults of the splash’s lying foam (grey slabs with hard edges on the steep wall, a lone white ring) are cured and accepted; the commit follows after the price. Then the owner’s film, today beside new.
   - **06:40 UTC, 26 December:** the splash is pushed: `claude/board-splash` e38a10b93 (soft edge of the lying foam, one net on the wall) and bbbe7bab0 (on the owner’s build). Look and code accepted. Price in a hard turn 0.56 to 0.60 ms on a busy computer (line 0.3): to be read again on the quiet
     one. Whole suite in the queue, the owner’s film being made.
   - **08:01 UTC, 26 December:** the splash’s film was stopped before the owner saw it: in full size, fine drops stood in rows, the crown of the wall had round cotton balls, and some drops hung in the air as dotted balls. The cure is in the drawing only; its commit goes on bbbe7bab0, the price is
     read after it.
   - **09:17 UTC, 26 December: the whole test suite passes on the joined splash** (`claude/board-splash` bbbe7bab0: 541 files, 5,829 pass, none fails). Its film was stopped before the owner saw it: drops in rows and columns from the game’s own camera, round cotton balls at the crown. The dotted
     balls are gone near and far; the drawing gets one more commit, then the film today beside new, then the price.
   - **10:07 UTC, 26 December: the groove lies on the steep wall too, accepted: `claude/groove-wall` baa6b8da0.** Before, the whole groove came and went with the wall’s 2 m steps, and a surfer on the wall had none. The cut is now taken in the wall’s own plane and its marks go with the wall’s water.
     No switch of its own (`?boardGroove=on` with `?canyonFace=steep`); without the wall all 396 programs are the same to the letter. 0.08 to 0.10 ms a picture on the wall on a loaded machine. Left: a hump of 10 cm where the groove crosses the crest, seen only close up.
   - **The splash, 26 December:** 7f57f5d51 accepted (212 tests of the touched files; drops no longer in rows, no round cotton balls); the film “splash-today-and-new-2026-12-26” went to the owner at 10:49 UTC, the question is open; its price is read on a quiet computer. The drops like snowflakes
     close to the camera are the wave’s own spray (`richSpray.ts`: a handful is a grid of 5 by 4 cells, one round drop in each), in the owner’s game too; a looser one is built as a value of its own, `?sprayMist=loose`, because the owner’s yes was for `thin`.
   - **The looser spray (`sprayMist=loose`, f911f3222, off) is no question of its own:** in the film’s stills it is hard to tell from `thin`, at no cost. **The round white dots on the Big ride (Big 3, steps 1110 to 1165) are the new splash’s own drops, not the wave’s spray** (0 pixels differ there
     between `thin` and `loose`; I had said otherwise). In a small handful each drop stands for several and is drawn as bright as all of them; that is being changed.
   - **12:24 UTC, 26 December: the splash’s thin throw has no grid of round white dots any more** (`claude/board-splash` 9711f61e0: wider gaps, dimmer small drops, some drawn out along their way). Accepted after a look at full width: from the game’s camera the throw is as dense as before (its pale
     pixels 0.3 to 3.8 % fewer), close up the drops are short streaks. A few round dots stay at the outer edge. The ride is the same. Price and the last checks to come. The owner’s two films (splash and surf film) show the version before.
   - **26 December, 14:06 UTC: the closed wall of water is finished** (`claude/board-splash` 80fe5c9e5, `?boardSplash=engine`, off). Its last checks pass: the same throw at 60, 30 and 20 pictures a second; Off, Less and Full in the middle of a turn; 23 m² of white one second after a hard turn, 3.4
     after four. Open: the owner’s answer to the film of 10:49 UTC, its price (0.55 ms at 10.5 m/s this morning, before the thin drops; the line is 0.3; read again in the next quiet window), then the join.
   - **15:55 UTC, 26 December: what the closed wall of water costs** (`claude/board-splash` 80fe5c9e5 on today’s game, High, quiet, one to four rides each). The full width and 60 pictures a second stay in all rides. In the two seconds of a hard turn the card needs 0.66 ms more on Big 1 and 0.44
     beside breaking foam on Medium 1 (my line of 0.3 is missed; on Less 0.32 and 0.01). The sea runs at 0.968 in that turn on Big 1 against 0.992 with the splash off, and at 0.99 to 1.00 elsewhere (line 0.99). Its step takes 16 ms in place of 12 there. Read again when it is joined with the other
     computer’s savings, which make that step lighter. With nothing thrown the page spends 0.009 ms on it.
   - **The owner said yes to the splash as a closed wall, at the owner’s word of 16:32 UTC, 26 December (“for all the things waiting for me question - go with recommended for all of them”)** (film “splash-today-and-new-2026-12-26”). It goes into the version after the one with the steep wall, with
     its row Off / Less / Full: `claude/next-splash`, joined on ebcb99a7c with the old foam front’s change. Before it goes in: the whole suite, the look at a steep wall, and the sea’s speed in a hard turn on Big read again with the lighter sea step (0.968 before it).
   - **The splash is joined with main and today’s game** (18:41 UTC, 26 December): `claude/next-splash` 1cd1ad815 holds the splash, the old foam only from 40 to 60 m on, the other computer’s ready programs (their package 2) and main 5844e8fac; `boardSplash=engine` stands in the page’s own switches.
     A narrowing of the groove’s foam where the board has left the water (349d9dd3f) was taken back: it uncovered the groove’s own light, which ends in the same steps and stands out more. Left: on a steep wall the white behind the board has a straight edge at its top for about half a second after a
     fall. Light and foam have to be narrowed together.
   - **The splash is in the owner’s game since 21:14 UTC, 26 December** (4f996e0ca, `?boardSplash=engine`; row Splash: Off, Less, Full under Settings, Graphics; with nothing chosen it follows the graphics level). Its price read again with the lighter sea step (18 rides with the new one on Full or
     Less, 11 with today’s): in a hard turn on Big the sea runs at 1.000 (0.968 before the savings), the picture keeps its full width and 60 pictures a second in every ride, and the card needs 0.06 ms more (0.66 before). *Two faults found on the last looks and mended before it went in:* the straight
     white edge behind the board after a fall (1163fb5a1: the groove’s foam thins out with its marks), and soft grey puffs at the hands of a paddling surfer (61b856ef1: no piece is born unless the surfer is on their feet, and a lying surfer keeps the older drops and mist). The builder’s last change
     of the groove’s foam (349d9dd3f) was taken back in 9e6cbba05, because it uncovered the groove’s own pale green light.
43. **A new clip to be mapped to everything in work: clip 53** (2026-12-23, 19:33 and 19:35 UTC, direct in the orchestration's session).
   - **The owner's words:** "https://www.youtube.com/shorts/m5Mv8gPumFo?feature=share look at this video map it to the games movements too", then "also map it to the foam engine too and the board new physics and the surfer movement. Access how much can be achieve to replica the video".
   - **The reading:** four maps from one clip (the game's moves with their buttons, the foam engine's laws, the board's splash and groove, the drawn surfer), each with an honest grade: there today, in work, missing, and what stands in the way. The answer goes to the owner in the chat with pictures of our game, never the clip's own frames.
   - **Read by three** (dispatched 19:36 UTC, Sonnet at its default effort): two blind readers for the surfer's movements, one for the wave, its foam and what the board does to the water. The clip's title says the board has one large fin in the middle and two small ones beside it. It is from the same uploader as clip 41.
   - **Read and compared** (20:08 UTC, `claude/video-ref-53` 12a9f0248, [the page](https://github.com/vice7770/surfing-game/blob/claude/video-ref-53/docs/research/new-rider/3.9/video-ref-53-two-turns-in-slow-motion.md)): one ride, about 4.5 times slow, left foot forward, chest to the wave; two low turns, a turn at the top with the board about 60° up, a second one on the breaking edge. Section 5 maps both new clips to the moves, the foam engine, the board, the surfer and the light.
   - **The answer went to the owner at 20:14 UTC** in the chat, with a sheet of six pictures from our own game: most of the look and most of the surfer's shapes can be copied; the turn at the top is open and nothing was promised. It corrects two things the coordinator had said from a first look: the board stands at about 60°, not straight up, and the white wall is about twice as high as the crouching surfer, not three times.
44. **A second clip to be mapped: clip 54** (2026-12-23, 19:46 UTC, direct in the orchestration's session).
   - **The owner's words:** "https://www.youtube.com/shorts/XZ2sBXSjq2E?feature=share look at this video map it to the games movements too".
   - **Read by three and compared** (20:08 UTC, `claude/video-ref-54` 100f4c5ba, [the page](https://github.com/vice7770/surfing-game/blob/claude/video-ref-54/docs/research/new-rider/3.9/video-ref-54-the-turn-with-the-back-to-the-wave.md)): the same trick with the back to the wave, about 5 times slow, on a clear blue wave of about 3 m whose lip throws a curtain. On the Canyon that is the Goofy stance of the settings. The board stands 60 to 75° up and swings 210° in about 0.6 s under a body folded so far that the head is below the hips.
   - **What it is used for:** the model for the turn at the top toward the toes, which had no clip (item 35); its splash by tenths of a second and the mist that veils the surfer (item 42); its colours for another time of day (item 40).
   - **Answered together with item 43.**


45. **Room for 60 pictures a second on the owner's screen** (rule 16; order of the coordinator, 2026-12-23, 20:35 UTC, card `picture-speed`).
   - **What was found in the same window:** the owner's build of today, without anything new, no longer holds full sharpness on their screen. On 10 December the same kind of ride (Canyon, Big, High, a8cabeee with the address of that day, `npm run survey:fps`) took 8.5 ms a picture at 2611 × 1428 with the sea at 1.00, and the sea guard never stepped. Tonight d3db6830c takes 17.2 ms on the ride and
     20.1 at 8 m from the wave at 2646 × 1718, with 44 to 56 pictures a second and the sea at a fifth of its speed; with the guard on it holds 60 by drawing 1911 × 1241 down to 1381 × 897. The triangles are nearly the same (1.44 against 1.53 million; the coordinator first told the owner 0.8, which was the menu's waves, and corrected it a few minutes later).
   - **Not known:** whether all of it is the game (the two numbers come from two rigs), and which change did it. Between the two builds lie 159 commits that touch the drawing or the sea, among them things without a switch of 13 and 14 December.
   - **What reading the code gives** (20:43 UTC, nothing run yet, so no cause is named): High still held 60 at full sharpness on the evening of 12 December (water-look-g15). The first lead is 1b05df076, in their game since 13 December 17:55 without a switch: it draws the ride's water as a see-through layer after everything else (`setBeachShoreline('surf')`), so the sand under it is worked out too. It was made for the
     beach walk, where damp sand shows through the thin edge of the wash; water deeper than 0.38 m comes out opaque anyway and could be drawn first, with the same picture. The second is the faded bed of item 40. The timer of the graphics card also counts the sea's own work where the two overlap; with the sea held, today's picture alone takes 18.3 ms at 2646 × 1718 (item 40), over the 16.7 there are. The sea's step
     is not shown to be slower: December's four runs read 11.2 to 16.2 ms, today 13 to 14.
   - **The builder** (Opus 5.6, high, `claude/picture-budget` from d3db6830c): first December's own rig on both builds, then the switch or commit, then a list of what one picture is made of, then the savings, those that change no pixel first. Drawing only; the ride and the sea the same to the bit. **Aim:** 2646 × 1718 at 60 with the sea at 0.99. What it frees pays for the foam (item 31), the light (item 40) and
     the splash (item 42).
   - **Before the window** (builder, 21:42 UTC, trials on a busy machine, so no times): the first lead is corrected. Making the water opaque but keeping the extra code of 1b05df076 did not help at the three largest sizes; taking that code out did at all five. So its code is the better suspect, not the see-through drawing. Two savings change no pixel: the seabed nobody sees (0 of 4,545,828 pixels differ on the ride at 2646 × 1718) and the
     beach wash worked out only in water shallower than 0.38 m (0 of 921,600). **A fault of the same commit:** water and raised foam share one place in the drawing order; when the foam comes first its soft edge mixes with the sand, a sand-yellow line along the broken wave. Seen in held pictures only so far; to be looked for in the untouched game, the repair as its own commit. The quiet window runs since 21:45 UTC.
   - **First results of the window** (21:48 to 21:55 UTC, everything else asleep, load 4; one pass each, the second pair is still to come). December's own rig, guard on, 2611 × 1422: the game of 10 December 9.1 ms a picture, today's 13.0; both hold 60 pictures at full sharpness, the sea at 1.00 and 0.99, its step 6 to 13 ms then and 11 to 15 now. One held picture of the ride at 2646 × 1718: 9.8 ms then, 16.6 now. **About half
     of the difference has a cause:** with the code of 1b05df076 taken out (13 December, the water's see-through edge at the beach) the same picture takes 13.2 ms. Opaque water that keeps that code is slower, not faster, so both have to go where they are not needed. A design exists that should change no pixel: the deep part of the sea, 38 cm and more, is drawn first and opaque by its own rows of triangles, only the strip at the beach stays
     see-through. The other half is still open.
   - **The owner's question** (21:54 UTC): "any of the work is being stopped to continue due to pc resources being occupied? Would making pc completely available for you to work improve the speed?" Answered with a reading taken then: their own programs use about 1 % of the processor and 59 % of the memory is free, so closing them gains almost nothing; the rides were asleep for the timing window, by our choice, and otherwise wait for
     each other (at most eight game jobs at once). Asked: may the agents have the whole computer tonight. **"Yes, use it all"** (about 21:57 UTC): for this night up to twelve game jobs at once (four pages, eight rides) in place of eight; back to eight when they use the computer again.
   - **The window ended at 22:05:36 UTC, all five parts.** Second pair with the guard, 2611 × 1422: the game of 10 December 9.0/11.0 ms a picture at full sharpness, the sea at 1.001, its step 6 to 13 ms; today's 10.6/13.7 ms after one step down (0.85), the sea at 0.993, step 11 to 22 ms. Without the guard: 8.6/9.7 ms, sea 1.000, step 10 to 13 ms then; 12.3/14.6 ms, sea 0.971, step 11 to 59 ms today. So at full
     sharpness today's game does not quite keep the sea at real time. One held picture of the ride at 2646 × 1718, 16.9 ms, item by item (each let go for a moment, four rounds): the coarse water around the surfer 5.3, everything of 1b05df076 together 3.4, the see-through switch 2.6, the glow in the wave 1.8, the far water's look 1.5, the bed's detail 1.1, every other item under 1.1 and most within the
     scatter. They overlap and don't add up. The builder is reading them; the full list is in its README.
   - **The Wave Pool's tube gets the new water too** (the owner, 2026-12-23, about 22:05 UTC, direct in the orchestration's session): "for the work queued "Foam on the Wave Pool tube" rework the water with the new graphics too, with the foam as well. try to surf it once done". So the queued order for the Peeling tube (item 31) now has three parts: (1) the water in the new light of item 40, tuned for the pool and not copied from the Canyon, (2) the
     foam of the engine, (3) **we surf it:** our own test surfer on the owner's address rides the tube, counted (waves, stood up, in the tube, seconds inside, how it ends) and filmed. All behind a switch, a film first, their word before it goes into their game. It starts when the Canyon's foam and light are done.
   - **The builder's reading of the window** (22:33 UTC, `claude/picture-budget`, README `docs/research/picture-budget-2026-12-23/`): it is the game, not the way it was measured. One held picture at 2646 × 1718: the ride 9.8 ms on 10 December, 16.6 to 16.9 today; a crest at 8 m 6.8 and 15.9.
     1b05df076 is half of the difference on the ride (3.2 and 3.4 ms) and two thirds at the crest (6.3), in every round. Which of its parts, is not known: each alone explains nothing. The rest (3.5 and 2.8 ms) is not traced; the two addresses also differ in about 25 switches. The sea's own work has
     not grown. The water's shading is four fifths of a picture.
   - **The yellow band is real in the untouched game:** from the player's camera at one of ten moments (the surfer down in the white near the beach), broad and sand-yellow in front of the foam; gone when the raised foam is drawn after the water. The pair is on
     `reports/yellow-edge-today-and-repaired-2026-12-23.jpg`; it goes in only at the owner's word.
   - **Decided at review:** the seabed nobody sees stays (0 pixels changed; 1.45 ms at the crest, nothing sure on the ride); the wash only in the shallows is dropped (no gain); `farWater=band` would save 1.5 ms, but the owner said "Leave it off" on 12 December. Written now, each with its pixel
     count, and measured in the next quiet window together with the two parts still open: the deep water drawn first and opaque; the rider seen through the water looked up only where the rider is (2.6 and 2.4 ms today); the glow in the wave only where there is some (1.8 and 1.5).
   - **"is there anything that can be shutdown on the computer to allow more jobs?"** and **"would visual studio take a core?"** (the owner, about 22:26 and 22:30 UTC, direct in the orchestration's session). Measured over ten seconds: our jobs about 10 of 14 cores, the Claude window and the drawing
     of the screen 1.4, the company's protection and VPN 0.3, Visual Studio Code 0.02. Told so, with the question whether test rides may also run on their other computer. The load had gone to 75 because our counter of free room missed rides on a full machine; repaired, and four jobs nobody waits for
     sleep.
   - **The yellow bands are much worse than first told, and one repair cures them all** (23:15 to 23:31 UTC). From fixed cameras the owner's game shows broad bands of sand under and beside the broken wave and a dark hole at the end of the foam, and at the beach pieces of dry sand with straight edges
     over the shallow water. All of it is one fault of 13 December (1b05df076): the raised foam is drawn before the see-through water. Drawn after it (37e3d83fa, `claude/picture-budget`) every one of them is gone, and back when the order is put back. Asked at 23:17 UTC with pictures; no answer yet.
   - **The first saving's last difference:** about 800 points of the fine water patch, 2 to 8 steps of 255. Not the order, the program, the sand or the edge; they appear only when the patch is drawn without blending, where its triangles are smaller than a point. A version that keeps blending waits
     for a page.
   - **All three savings keep the picture (23:49 UTC), counted at both places and both sizes:** glow only where it isn't zero (no point differs), the surfer seen through the water only inside a box round them (at most 55 of 4.5 million points by one step), and the deep water drawn first without the
     beach's wash (at most 52 points by one step). The 800 points of the third had a plain cause: the new solid patch was given a program of its own with flat shading. The deep part of the fine patch needs the repair of the yellow bands with it; without the owner's yes only its coarse part is left.
     **No gain is measured yet.** They are proved once more on the owner's next build.
   - **A question for the quiet window:** the sea's own fine patch has a line every half metre, so far away its triangles are smaller than a point too. The patch and the coarse water with every second line are timed as a price; if it is more than 1 ms, a mesh whose lines lie further apart with
     distance is the next thing to build.
   - **Committed one by one on `claude/picture-budget` (00:05 UTC):** 39dd67317 the glow, 7e834e9b4 the surfer's box, dde3f47d9 the coarse deep water, 14cea4d0c the fine patch's deep part (needs the repair of the yellow bands). They go onto the owner's new build without a clash; there, with the new
     light on, at most 33 points by one step and one single point by 22, where the board's tail meets the water. **With the new light on the glow isn't drawn and the unseen seabed is already left out,** so those two only help with the light off. In the window tonight the owner's new build itself is
     timed first: picture time, how far the sharpness falls, the sea's speed.
   - **The yellow bands' repair stands ready on the owner's new build** (local commit, types and its tests pass); it goes in on their yes.
   - **At a broken wave with the big-wave light off the deep-water saving is not free of change (00:15 UTC, 24 December):** 72,771 of 921,600 points differ, 9,586 by more than one step, 33 steps at most (at 2646 x 1718: 203,728 of 4.5 million, 8 at most); at a second broken wave 54,852 and 13. The
     glow and the rider's box change nothing there. Not visible to the eye, seen by the coordinator beside each other, but the promise was no change: the cause is being looked for, and the same proof runs with the light on. All four diffs were read by the coordinator: no fault found in the code.
   - **The cause of the changed points at a broken wave (00:22 UTC, 24 December):** the water and its fine patch share one material but not one program: three.js compiles one for a mesh with normals and one for a mesh without, and both meshes are drawn with whichever came last. The saving's copy
     always took the first. So the deep rows are being made to follow the water's program, and the whole proof runs once more. The rider's box and the glow change nothing at broken waves, light on and off, both sizes. The deep part's two commits (dde3f47d9, 14cea4d0c) are not accepted until then.
     Open: whether the program ever changes in play; if so the picture could jump by a step.
   - **The deep rows follow the water's program now (f2a0309eb, 00:45 UTC, 24 December):** at four broken places at most 104 of 4,545,828 points still change at 2646×1718 (169,030 before), 15 of them by more than one step, and 29 of 921,600 at 1280×720. Accepted; the proof with the light off runs.
     **Open before the owner's foam repair (37e3d83fa) goes in:** a picture of a breaking wave on the build with the savings shows two pale pieces with straight edges at the foot of the white; whether they come from the repair, from the savings or stand in today's game is being checked.
   - **The pale pieces are an older fault that stands in the owner's game (01:12 UTC, 24 December):** at one held second, drawn nine ways, they go only when the churn clouds in front of the foam (`canyonWhitewater.ts`) are hidden. Neither the repair of the yellow bands nor the savings make them, so
     **the repair (37e3d83fa, ready as a commit on the build) goes in on the owner's yes.** The clouds' straight ends get half an hour after the window; the new foam replaces them on the Canyon anyway.
   - **The quiet window tonight, 01:26 to 03:00 UTC:** nine commands in a row, first the owner's game itself (how sharp it draws while its guard runs, then each saving undone in turn), then the savings, the foam's movement, the groove, the drawn foam, the steep strip and the older parts. Also for
     the savings' builder: what the thousands of texture-unit warnings cost a page (a cure exists, 6081210b5).
   - **The quiet window, 01:26 to 03:00 UTC on 24 December (one page at a time, load 2 to 4, no other game program).** One held picture at 2646×1718, High, ms: the owner's game (447e33803) 14.35 on the ride and 14.70 at the broken wave; with the four savings and the yellow bands' repair 9.33 and
     9.78. Each saving undone by itself: deep water 3.5 and 4.9, the fine patch's deep rows 1.9 and 3.1, the surfer's box 1.3 and 0, the glow 0 (not drawn with the new light on). On the build of before (d3db6830c, old waves and light) 15.45 to 11.65 and 14.60 to 10.35; at 1280×720 6.85 to 5.32 and
     6.37 to 5.12. So the savings bring the owner's game back to about the 9.1 ms of 10 December on the ride.
   - **What is left of the see-through water (1b05df076):** drawn as before it would save 3.2 ms on the ride and 6.0 at 8 m on the unsaved build. Every second line of the water's two meshes alone saves 3.0 and 2.75 ms on the unsaved build; what it still brings on top of the savings is not measured.
   - **The sea's own step is the thin place, and it is processor work.** Ten fresh pages, the game running by itself with its guard, Big, on the ride, two stretches of 20 s each after 20 s to settle: a step takes 13.4 to 14.7 ms in the first stretch and 14.0 to 15.9 in the second, where 16.7 keep
     real time. **The same on the old and the new waves, in the old and the new light and on the build of before** (d3db6830c 13.8 and 15.4), so no single round made it longer. Of a step at the owner's address: the snapshot 4.3 to 4.9 ms (its fields 3.9 to 4.4), the foam field 2.8 to 3.2, the air
     field 1.5 to 1.7, the board and rider 1.1, the breaking 0.8 to 1.0, the roller 0.6 to 0.7, the copy of the water 0.6; the worker hardly waits for the card. The parts with foam in them grow within a page, because more foam lies on the sea.
   - **The owner's game keeps time, and with the savings it holds full sharpness.** With its guard, today: 60 pictures a second in every stretch, the sea at 0.98 to 1.00 once the guard has settled, drawn at 1911×1241 of 2646×1718 (once 1624×1055); in the old light 2249×1460, so the new light costs
     one step. With the savings (two fresh pages): 2646×1718 in the whole second stretch, the sea at 0.997 both times. Without the guard at the full 2646×1718, forwards and back: today 50 and 56 pictures a second with the sea at 0.21 and 0.19, with the savings 60 and 60 with the sea at 1.00 and
     1.00. The builder's own page, which switched the savings on and off while it ran, had shown half sharpness and a sea at 0.94 to 0.97; in a repeat of it one of four stretches had a long step again (16.5 ms), so the switching has a part in it. The coordinator had told the owner the half sharpness
     first and corrected it at 02:19 UTC.
   - **The new foam on the owner's own screen** (`claude/foam-ride` 044ccd7ef, without the savings, guard on, two pages each): with it 1911×1241 in three stretches and 1624×1055 in one, without it 1911×1241 in all four; 60 pictures a second; the sea 0.958 once, else 0.997 to 1.000. So at most one
     step of sharpness, which is the limit agreed for the owner's screen; the one slow stretch is open. The savings give the room.
   - **New order: a step of the sea needs less of the processor** (`claude/sea-step`, from 447e33803, Opus 5.6 at high): at most 10.5 ms in the middle at the owner's address, the same bits in the ride and in every buffer handed to the picture. It has to come before the steep part (+1.5 ms a step for
     a surfer on the wall) can go into the owner's game.
   - **The sea's step, the plan (03:34 UTC, 24 December; `claude/sea-step`, `docs/research/sea-step-2026-12-24/README.md`):** three plain loops (the snapshot's fields, the foam, the air; 180,400 cells and 204,911 render nodes, 64-bit arithmetic) are about 60 % of the step. Approved: the three as
     WebAssembly SIMD, two cells at a time, the same bits, guessed gain 5 to 6 ms. Conditions: the JavaScript stays the reference and the fall back, a switch, the C source with its build script and the binary's checksum in the repository, no download without the owner. A second worker waits;
     skipping lines the camera doesn't see is closed (the page would be handed other bits).
   - **The savings and the live foam merge without a conflict** (230bf39f0 with 366116dcd, 03:34 UTC, local trial only): types clean, the foam's and the water's tests pass. Its picture's price is measured in the next quiet window, planned about 06:00 UTC.
   - **FAULT IN THE OWNER'S GAME, found 03:50 UTC, 24 December by the picture builder:** the graphics changed to Low and back to High in the pause menu stop the picture for good; no level brings it back, only loading the page again. The sea stands still too. Error: "Cannot read properties of
     undefined (reading 'toArray')" while three hands a value to the card. Seen on d3db6830c and on 447e33803 with the savings, one run each; High to Medium, High to Ultra and back work. Cause being looked for; the cure is to be its own small commit that applies to 447e33803 alone, with a check of
     every level to every other one. Main (287dcba17) not checked yet.
   - **The sea's step, way A is written (`claude/sea-step` a65df1454, 03:47 UTC; the coordinator read the C, the wiring and the tests and found no fault):** the snapshot, the foam, the air and the scans as WebAssembly SIMD on fields that lie in one memory of 40 fields (about 58 MB a sea, it can't
     grow); `?seaKernels=off` or a browser without SIMD runs the JavaScript. First comparison in one process on a full machine (Big, the owner's address, 500 steps, the surfer standing on 183): snapshot 0.41 of the old time, foam 0.43, air 0.48, summary 0.55, all processor stages 0.64, every
     snapshot the same bits. One repair since (a row that holds only -0), so the real seas are compared again; the page's number comes from the window at about 06:00 UTC. To check: whether the memory is given back when one ride follows another.
   - **THE STOPPED PICTURE AFTER LOW AND BACK TO HIGH: cause found (picture builder, 04:00 UTC, 24 December; read by the coordinator):** the Wave Pool's shade and the Canyon's tube shade (`?tubeShade=on`) used one name for two lists, `tubeShadeTips`. At Low (the Classic look) the water's program is
     made without the Canyon's shade and hands over the pool's list, which is empty until somebody has been to the pool; back at High three takes the kept Rich program with those lists and stops on the empty one. By reading it has been possible since the pool got its own shade on 13 December.
     `keptUniforms.test.ts` was red on exactly this list; it had been put aside as an old failure, which was wrong. **Cure:** 1ba85452c on `claude/level-fix`, one commit on 447e33803: the pool's list and centre have names of their own; no other word of a program changes; a new test goes through both
     looks before and after the pool. The check through the real menu, every level to every other, and one run on main are queued.
   - **One trial build with everything that makes the game faster (04:07 UTC, local only, 918132247):** the four savings, the yellow bands' repair, the cure above and the cheaper step of the sea on 447e33803; no file is touched by both sides. Its types and tests run when there is room, and it is
     measured in the quiet window at about 06:00 UTC (75 minutes at most, twelve commands).
   - **THE STOPPED PICTURE IS CURED (04:12 UTC, 24 December; `claude/level-fix` 1ba85452c, pushed, one commit on 447e33803):** 78 changes through the real pause menu, every level to every other, again with the row "Water look" turned by hand in between, all with the big-wave light on and off:
     pictures and a running sea after every one, no error. Without the cure the same script stops at the first Low to High. Main (287dcba17) has no tube shade and passes. All 1385 tests of `src/scene` pass. **Both small repairs together are e7bd092c4** (local, on 447e33803: the yellow bands and this
     one; types, 51 tests, the same 78 changes again): it waits for the owner's yes. Seen beside it, not explained: the sea ran slower the longer the page lived (0.65 to 0.78 of real time in the second half, on a full machine); ten changes against a fresh page are timed in the quiet window.
   - **The joined trial build 918132247 passes types and all 1,443 build tests** (04:18 UTC). Still open before the owner is asked: a same-ride check, the window's numbers, the coordinator's look at every size, the beach and the settings rows.
   - **The cheaper step of the sea: every proof of equality has passed (04:24 UTC; `claude/sea-step` cf9c4d69f, game code as in a65df1454):** 444 of 444 lines of a ride at the old address; ten starts in one page leave one worker with one memory of 59 MB; Big from 78.5 s, 500 steps, the surfer
     standing on 183; Medium from 62 s, 620 steps, standing on 616; no snapshot and no end state differs. With a standing surfer on a full machine all processor stages take 0.62 of the old time on Big and 0.63 on Medium. Next pieces if the quiet number is over 9 ms: the lens tops worked out once a
     column (0.3 to 0.5 ms), the breaking front from a list instead of all 180,400 cells (0.2 to 0.3); both are guesses from reading.
   - **The joined trial build (local, 918132247: four savings, both small repairs, the cheaper sea) passes the coordinator's look (04:43 UTC, 24 December):** every size, the beach walk and the settings rows opened with the owner's own address, sea at 0.945 to 1.001 of real time on a full machine,
     the same ride line by line (444 of 444), 1,443 build tests. What is left is its real speed in the quiet window at about 06:00 UTC. With the new foam on top (local, light and new front included) Medium and Big open without errors.
   - **The savings are through all their moments (`claude/picture-budget` 0eb1fd1a6, 05:07 UTC, 24 December).** Under water, cut by the water, after a fall, sitting, the walk and from above: no difference a player could see. The second program of the water ("glow undone"): the owner's game without
     the savings has the same two pictures; it is reached only by switching the level or the light's row, always for all the water at once. In one minute of play with a ride, falls and three duck dives the program never changed. The pair for the owner is ready: today's sharpness (1911 wide) beside
     the full one (2646), cut at the screen's own scale. Far out, 400 m from the beach, a thin dark line lies under the horizon, also without the savings; from the line-up it isn't there.
   - **The joined build passes everything but the clock (918132247, local; 05:11 UTC, 24 December):** the four savings, both small repairs and the faster sea on 447e33803. 78 changes of the graphics level in the menu without a fault, the sea 0.87 to 1.03 of real time on a full machine; types; 1,443
     tests; the same ride in 444 of 444 lines; `go-in.sh … try` clean. It also fits on top of e7bd092c4 (the two repairs alone) with the same files. Its real speed at the owner's full picture is measured in the quiet hour from 05:50 UTC.
   - **The quiet hour of 24 December, first numbers (05:50 to 06:11 UTC; High, Big, full picture 2646 x 1718, the sea's guard on, a surfer standing all the time; three rides of the surfer track ran beside it, so the numbers are a little pessimistic).** | Build, place | Drawn, first and second pass |
     The sea's pace | A step of the sea, ms | | --- | --- | --- | --- | | Owner's game, breaking crest | 1911 x 1241, then 1323 x 859 | 0.989, 0.982 | 15.9, 16.6 | | Owner's game + the four savings, breaking crest | 2249 x 1460, then 1381 x 897 and 1323 x 859 (two pages) | 0.978 to 1.000 | 15.6 to
     16.4 | | **Joined build 918132247 (savings + faster sea), breaking crest** | **2249 x 1460 twice** | **1.000, 1.000** | **9.1, 9.2** | | Joined build, ride | 2249 x 1460, then 2646 x 1718 | 0.954, 1.000 | 8.4, 9.4 | The step alone on the ride, savings undone: owner's game 15.7 and 16.1 ms
     (second pass 16.7, 16.9), the faster sea **8.7 and 8.7** (9.4, 9.6), the same build with `seaKernels=off` 15.5 and 15.6. In the second pass the faster sea has long steps (95th of 100: 22 and 28 ms, today 18): the builder looks for their cause. **What it means:** at a breaking crest the step of
     the sea took the whole 16.7 ms, so the guard went on lowering the picture to its floor, whatever the drawing saved. The savings alone do NOT hold full sharpness there; an earlier note and message said "full sharpness" without that place. With the faster sea it holds 0.85 at the crest and 1.00
     on the ride.
   - **A gap in the coordinator's own check (05:55 UTC, 24 December):** the 116 build test files leave out `src/scene` and `src/wave`. 134 more test files import something the joined build changes; they run on the joined build after the window (four tests of Padang Padang, 25 to 40 minutes each, are
     left out: that spot isn't in the game). The owner was told. A comparison bit by bit on every spot of the menu, with and without the faster sea, is asked of its builder.
   - **The quiet hour of 24 December, all numbers (05:50 to 06:43 UTC; the same conditions as the table above).** | Build | At a breaking crest: drawn, the sea's pace | On the ride: drawn, the sea's pace | A step of the sea, ms | | --- | --- | --- | --- | | Joined build 994256c81 (savings, faster
     sea, small repairs, the light's three repairs) | 2249 x 1460 twice; 0.951, 1.000 | 2646 x 1718 twice; 0.959, 0.966 | 8.8 to 10.3 | | Joined build + the new foam, foam off | not measured | 2646 x 1718 twice; 0.955, 0.998 | 9.2, 9.6 | | The same, foam on | 1911 x 1241, then 1624 x 1055; 0.952,
     0.959 | 2249 x 1460 twice; 0.929, 0.992 | 9.1 to 9.7 | - **The new foam** stays inside the owner's limit on the ride (one step less sharp); at a breaking crest it costs one to two steps and 4 to 5 % of the sea's pace. The look builder names the part to save after the film. - **Late pictures in
     a minute of play at the full picture:** 0 of 3,783 took longer than 20 ms with the savings, 30 of 4,032 without, the longest in play 50 ms (one of 83 ms was the page's very first). The first forced change of the water's program takes 109 ms, once a page. - **The texture-unit cure** costs nothing (-0.02 ms). **Ten changes of the graphics
     level** don't slow the sea (step 8.5 against 8.4 ms), though textures go from 48 to 91. - **Lines further apart, on top of the savings:** the coarse water alone saves 2.55 ms on the ride and 1.37 at a broken wave; ordered at 06:47 UTC for where nobody can see it (its own round, after the
     owner's next build). - **The very steep part:** about 0.7 ms a step in place of 1.5 (the ride's step 0.41, the gauge 0.11 of it, the follower 0.27): accepted. **The groove** on a running ride: 0.3 ms. **The light's repairs:** no price that can be told from the noise.
   - **One older test is red with the faster sea (06:46 UTC, 24 December):** `SurfZoneSimulation.test.ts:173`, a snapshot written into overlapping arrays or into the solver's own. Its builder checks whether the game ever does that and lets the JavaScript take over in that case. The joined build
     waits for this commit.
   - **The red test is cured (06:52 UTC, 24 December; `claude/sea-step` 91f75d62e, diff read by the coordinator).** Two of the test's three kinds broke: outputs that overlap, and outputs that lie in the solver's own arrays. The fast path now steps aside for the JavaScript in both cases, checked once
     a call. Nothing in the game writes a snapshot that way (one caller, `SurfZoneRunner.fill`, every array with a buffer of its own), so the quiet hour's numbers and the earlier bit checks stand. **The owner's next build is now 223a8e308 (local):** 447e33803 + the four drawing savings + the faster
     sea with this cure + the yellow bands' repair + the Low-to-High cure + the light's three repairs. By 07:04 UTC it had passed: types, the 116 build test files (1,443 tests), 126 of the 134 wider test files, all four sizes and the walk in the page, the settings rows. Running: the last sea tests,
     78 changes of the menu, the same rides at the old and at today's address.
   - **A better find for the far water (07:15 UTC, 24 December):** bands of rows that lie wholly outside the camera's view are not drawn at all. The card worked out their corners and then threw every triangle away. No threshold, so the picture cannot change; it becomes its own commit, with a proof
     for a camera that turns quickly and for every other pass that draws the sea. The wider lines stay a second step: at a quarter of a pixel 0 of 4.5 million points change on the ride, at the crest and at the first broken wave, 57 by more than 2 of 255 at the second; at half a pixel already 1,538
     by more than 8. Choosing costs 0.06 to 0.10 ms a picture. The texture-unit cure is its own commit, 5ff4f3830.
   - **The next build has passed everything (07:25 UTC, 24 December): local 446980e66** = 447e33803 + the four drawing savings + the faster sea + the yellow bands' repair + the Low-to-High cure + the light's repairs and the hints in one column (74408b8dd). What was run, by the coordinator: - types;
     the 116 build test files (1,443 tests); the 134 wider files in eight parts (1,509 tests; the one red one is cured in 91f75d62e and passes); the 142 tests of the screens; - the page at High on Small, Practice, Medium, Big and the walk; the settings rows (off, saved, reload, on); 78 changes of
     the graphics through the real menu; - rides against 447e33803: 444 lines at the old address and 1,727 at the owner's address of today (Big, seed 2), not one different; its builder: every spot of the menu, 520 steps each, the same bits (`claude/sea-step` b5d51cc98); - speed (measured on the same
     build without the last two small changes): 9.1 to 9.3 ms a step of the sea at a breaking crest in place of 15.9 to 16.6; drawn 2249x1460 there in place of 1911x1241, then 1323x859; full 2646x1718 on the ride. Not checked: browsers other than Chrome, a machine without the fast instructions, the
     M1. Not in it: the strip with straight sides at the beach. The owner is asked once, about the whole build, with two pictures; on yes `go-in.sh 446980e66`. The address does not change. **After it:** 77c7c93b6 on `claude/picture-budget` (read and accepted if its fast cameras pass): the deep water
     outside the camera's view is not worked out, the same picture to the bit; 36 % of the deep rows paddling out, 72 % looking to the shore. The wider lines (9bf76ce3d, `?farLines=on`) stay a switch that is off: along the horizon even a twentieth of a pixel can be seen in three points.
   - **The newest commits of the two savings (24 December, 07:47 UTC, `claude/picture-budget`, not pushed until the test with fast cameras has spoken):** the water behind the camera left out is 12992f932 (it replaces 77c7c93b6: the list of bands is now chosen once a pass, by the renderer's own frame
     number and the camera, not once a piece), the wider lines are d1c27a95e (it replaces 9bf76ce3d: its list could change between two pieces of one picture). Both have a test for it.
   - **The water behind the camera left out: accepted (08:15 UTC, 24 December, `claude/picture-budget` d3b8593db; the code is 12992f932).** Held: 0 pixels change at 16 of 16 views at 2646 x 1718. Fast cameras: 18 of 3,469 pictures differ; a second run with a control shows the same six in the turning
     camera with and without the step; the few left over are at most 22 pixels by one step of 255. **But it wins little where the owner rides:** of the deep rows it leaves out 8 % on average in the usual camera from the front (1 % in the middle picture), 11 % in the overview, 32 % from the side, 84
     % from behind; the camera from the front looks out to sea. The gain is not measured yet (window at about 09:00 UTC). The wider lines far away stay off for good: paddling out, 508 pixels along the horizon change. **Being counted, not built:** blocks across as well, since near the wave the camera
     sees only part of the width.
   - **The version after the next is begun (`refs/keep/after-next-1`, eca69debf, local):** the next build plus the water behind the camera, the texture-unit cure and the test wave's starts on the straight map. No conflict, types clean. To come: the straight-edged foam's cure; the drawn turns only at
     the owner's word.
   - **The version after the next, first checks (08:20 UTC, 24 December, eca69debf):** types clean, 411 tests in 53 files of the water, the renderer and the test wave pass.
   - **What drawing the far water in blocks could still save (count of 08:19 to 08:27 UTC, 24 December, no code yet; `claude/picture-budget`):** 3,177 pictures, the share of the deep water's cells wholly out of view. In the owner's front camera while riding the bands leave out 8 %, blocks of 16 rows
     by 50 cells 33 % (20 to 97 %, by where the surfer is along the coast); overview 12 and 63, side 31 and 58, behind 79 and 93. Whether that is worth its code is decided by one number of the quiet window: the camera from behind with the bands undone minus with them; 1.3 ms or more means blocks win
     0.4 ms on the ride and get built, less closes the idea. Being built meanwhile: one walk over the heights in place of two when a new sea arrives (0.375 to 0.266 ms in a small test, exact). Advised against: letting the sea's worker measure the boxes (it would slow the thread that sets the sea's
     pace).
   - **One walk over the heights in place of two: accepted (08:48 UTC, 24 December; `claude/picture-budget` 0f78c4a03, README f9a109729).** When a new sea arrives, the deep rows and the boxes of the bands now come from the same walk. Read line by line; 280 comparisons over seven saved seas (the
     Canyon twice at Big, once at Medium, and four other beaches) give the same rows, boxes and pieces to the bit; 0.26 ms a snapshot in place of 0.38 to 0.40 in a small test, not measured in the game. It stands in the version after the next, now 44774adfe (local, `refs/keep/after-next-1`): types
     clean, the 35 tests of the deep water, the bands and the water's surface pass there. **Where blocks of far water could show a fault, from the code:** not at the see-through rest, only where a crest's outline crosses one of the seven lines between the strips; a proof has to count the pixels
     within two of those lines apart from all others.
   - **The quiet window of 08:52 to about 09:15 UTC, 24 December: the next version itself (446980e66), measured for the first time.** High, Big, full picture 2646 x 1718, guard on, load 2 to 4; each line two stretches of 20 s read after 20 s of settling; 60 pictures a second in all of them. **At a
     breaking crest: 2249 x 1460, then 1911 x 1241** (sea pace 0.977, 0.997; a step 8.2 and 8.4 ms). **On the ride: 2646 x 1718 twice** (0.952, 0.994). With its drawing savings switched off in the page, so with the faster sea alone: 1911 x 1241, then 1381 x 897 at the crest, 1911 x 1241 twice on the
     ride. The owner's present game at the crest, measured at 05:50: 1911 x 1241, then 1323 x 859. So the version needs both halves, and at a crest it holds 72 to 85 % of the full side, not 85 % each time as an earlier line here says.
   - **Blocks of far water: CLOSED by that window.** With the bands in view against without (ms a picture, the sea held): ride 9.38 and 9.40, close to a crest 10.55 and 10.72, white water 9.63 and 9.72, looking back 6.78 and 7.13. Leaving 384 of 470 rows out wins 0.35 ms where 1.3 was the line, so the corners of water out of view cost little, and blocks could win a tenth or two in the front camera. (The lines in view are dearer; which part of the card's work that is wasn't measured.) Round closed, README 802036f8d on `claude/picture-budget`. The wider lines would win 0.6 to 1.1 ms and stay off, because they change the picture.
   - **A lead for the long steps of the sea (09:07 UTC, 24 December, from the same files, not a cause yet):** the water's own step runs on the graphics card, and the sea's worker waits for its answer (`deviceMap`). The step is sent ahead at the end of the one before
     (`SurfZoneSimulation.prefetchWater`), so the wait normally hides in the idle time. In one stretch on the ride it didn't: the wait was 10.1 ms in place of 2.0 and the step 14.6 in place of 6.4, the same picture and the same load. When the card is busy with a full picture, a step that isn't ready
     in time costs its whole wait. To look at: how often the step sent ahead is thrown away or comes late, and at which moment of the picture it is sent.
   - **The long steps of the sea are waits for the graphics card, in the owner's game and in the next version alike (measured 09:05 to 09:13 UTC, 24 December, on the ride, four recordings of 81 s; `claude/sea-step`).** Not one of 12,357 steps sent ahead was thrown away, so the sending ahead works;
     every long step is one that waited. Next version: 95 of 100 steps under 33 ms, the middle 8.2; today's sea the same 33, the middle 14. The ten longest: 65 to 76 ms of waiting beside 13 of our own work (20 today). By the picture's size, next version: at 2646 the step waited in 215 of 222 cases,
     64 ms in the middle; at 2249 in 514 of 598, 16 to 25 ms; at 1911 in 983 of 7,581, 2.6 ms. At 2646 the wait grows from 20 to 72 ms within six steps and stays there: about four pictures of 16.7 ms stand in front of each step while the page goes on asking for 60 a second. **So the guard takes
     sharpness away because of a queue.** Which wait sets off which step down, and what happens at a crest step by step, is not measured yet. Allowed behind an off switch on `claude/sea-step`: not drawing a picture when no new step has come, or when the card still works on the one before; a left-out
     picture must count as lost pace for the guard. Line: at most 1 picture in 100 left out, never two in a row, the sea at 0.995 or more, no bit of the sea changed.
   - **The next version is IN THE OWNER'S GAME since 09:37 UTC, 24 December, at their "Yes, put it in"** (the answer to "Put the next version in your game?", asked since 07:26 UTC with three pictures). The owner's build is now `claude/ride-look-legs` **446980e66** (before it 447e33803); same
     address, 47 switches; main not asked, stays 287dcba17. In it: the drawing's four savings and the yellow bands' repair, the Low-to-High cure, the faster sea, the light's three repairs, the two hints in one column. Checked before: types, build, 116 build test files, the wider tests, 142 tests of
     the screens, pages at five places, the settings rows, a walk through 78 menu changes, 444 and 1,727 lines of rides the same to the bit, timing on a quiet machine. **Still running when it went in, and told to the owner:** the tests of Padang Padang in `SurfZoneSimulation.test.ts`, 13 passed and
     none red. Not checked: browsers other than Chrome, a machine without SIMD, the M1.
   - **The queue's switch, first measurement on a quiet machine** (24 December, 09:33 to 09:41 UTC; `?pictureHold=step|fence|both` on `claude/sea-step`, f901e9aa1 local, off by default; twelve stretches of 14 s settling and 20 s reading, High, Big, 2646 wide at full size). By mistake without the
     drawing's savings, so compare it only within itself.
   - The collapse at a breaking crest IS the queue: at 2249 and 2646 wide the sea runs today at 0.19 to 0.20 of its pace and a step lies 75 to 80 ms on the card behind three or four unfinished pictures. With `step` or `both` it lies 11 to 17 ms and the sea runs at 0.69 to 0.99 at the same sizes,
     with 7 to 31 % of the pictures left out on the way down.
   - After settling, `both` with two unfinished pictures allowed is the best form: at the crest 1624 wide (today 1381 to 1624), sea 0.995, 1.4 % of the pictures left out; on the ride 1911 (today 1624 to 1911), sea 0.986, 1.5 %. `fence` with 1 is too strict (41 to 50 % left out at 2249), with 2 and 3
     alone it keeps the queue. Never two pictures in a row were left out. **No form meets the line yet** (1 picture in 100, sea 0.995 everywhere).
   - The guard's proposed slow rule (down when the pace over 10 s, left-out pictures counted, is under 0.99), replayed on the recording, would have acted in four of twelve stretches, up to 13 s sooner than today's. The doubling hold can't be judged from 34 s. Nothing changed in the guard. **Next:**
     the same measurement on the owner's build with the savings in (today without and with the recorder's fences, `step`, `both` with 2).
   - **Padang Padang's sea tests on 446980e66: 23 of 23 pass** (they ran 2 h 22 min beside the other work). With them every test of the version in the owner's game is through.
   - **A step has a quick and a slow state (sea builder, from W1).** Quick: the step 1.7 to 3.1 ms on the card, the picture 14 to 17 ms, 0 to 3 % of the steps over 16.7 ms and no picture left out. Slow: the step 9 to 10 ms, the picture 12 to 13, 17 to 38 % over. It is the order of the two on the
     card, not its clock (the coordinator's guess, withdrawn). The next measurement on the owner's build shows whether it is the same at 1911 and 2249 wide.
   - **The short try of the picture's switch on the build with the savings passed, 10:07 UTC:** the page loads at High without an error at 2646 x 1718; `plain` and `off` leave out no picture, `sw-step` 95, `sw-both2` 122 in 5 s each on a full machine, never two in a row. The measurement (J1) runs in
     the next quiet window.
   - **The queue's switch on the owner's build with the savings in (J1, 11:21 to 11:26 UTC, 24 December, quiet machine, load 3 to 6; one stretch a form, the last 20 s of 34; `claude/sea-step` 2757031e0, README section 6).** At a breaking crest every form settles at 2249 of 2646 wide (85 %), today's
     too: sea 0.942 and 1.002 of real time today, `step` 1.001 with 0.6 pictures in a hundred left out, `both` with two 0.997 with 1.9. On the ride all four keep 2646 the whole time, no step over 16.7 ms but one or two.
   - **So the switch gains no size and stays off and out of the next version.** It shortens the falls: over the 34 s at the crest the sea lost 1.18 and 0.53 s today, 0.27 with `step`, 0.07 with `both`; today's two stretches differ from each other more than the forms do. The 72 % of the morning's
     window did not come back.
   - **What is left at the crest is the guard's try upward:** most of the loss came at 2646, before it stepped down or when it tried that size again. Next quiet window: the same forms with the new foam on (the card is fuller there), and five minutes at the crest with today's form. Not proven yet:
     the same sea to the bit with the switch on (`same.sh` is written, never run).
   - **The guard's late trial (`?guardTry=late`, 428b005b3 on `claude/sea-step`, off by default):** the first 0.5 s after a step up aren't counted, so a try that only stumbles at the change isn't ended by it. Off, the same 178 decisions on 28 recorded stretches. It is judged by five minutes at a
     breaking crest in the next quiet window: more seconds at the larger size, no more time lost by the sea, no ten seconds under 0.95.
   - **The water's program text is unchanged (24 December, 19:15 UTC):** 784 states of the text, compared without a page, are equal to the letter between b6561fc2b and the joined foam build with the foam switch left out. The join is made once more on the build with the water round the board, so that
     the next quiet window measures the game as the owner will have it.
   - **The next join of the new foam is ready to be made (24 December, 19:34 UTC):** a dry run on the build with the water round the board conflicts in four places, all of the kind "keep both", settled by a script. All 48 combinations of lace, light and groove build a program without an error, 36
     different programs with 36 different keys. The page's own compile comes after the join.
   - **25 December: the next quiet timing** measures first the build in the game (5359) against b6561fc2b at the crest and on the ride, then the size the guard holds, then the joined foam build 5e1f486b2 (`guardTry=late`, the foam's look new and old, the foam at crest and ride). Planned for the
     night, while the owner is away.
   - **The quiet window of 25 December, 02:17 to 02:51 UTC** (High, Big, 2646 x 1718, the guard on, the owner away). The owner's build e1f6fa2df against b6561fc2b (it adds the two rebuilt women, the groove, the finer spray, the round back), ms a held picture: on the ride 12.90 and 12.89 against
     12.73 and 12.67; at a breaking crest 8.33 and 8.28 against 8.67 and 8.45 (two pages of one build lie up to 0.22 apart). So the additions cost about 0.2 ms on the ride and nothing that can be read at a crest.
   - **The size the guard holds:** at the crest 2249 x 1460 (85 %) for both, the sea at 0.98 and 0.99 of real time. On the ride one reading each: 2249 for the owner's build (moving between 1911 and 2646), full size for the older one. The ride stands at the edge of what the card can do at full size,
     so this is read again, in turn, before anybody calls it a loss.
   - **`?guardTry=late` is closed** (the guard tries the full size again later): at the crest the same mean width, 5.50 s of sea lost in 290 against 4.19. With the new foam on: item 31. The reef tube's water run was awake for the first 11 minutes of the window, one core at low priority; it is put to
     sleep by hand from now on, `quiet2.sh` doesn't find it.
   - **The size on the ride, read again** (quiet window of 25 December, 03:42 to 03:55 UTC; e1f6fa2df, which is the owner's build but for the new way of standing, and the older b6561fc2b in turn, two pages each, 40 s of real rides, High, Big, the guard on): full size, 2646 x 1718, in all four, the sea at 0.984 and 0.982 of real time for the
     owner's build, 0.974 and 0.977 for the older one, 60.0 pictures a second. So the one reading of 85 % at 02:30 UTC was chance, and what came in since the 24th costs no sharpness on the ride either. At a breaking crest both hold 85 %.
   - **05:55 UTC, 26 December.** On the quiet computer the Small waves run at 1.000 of real time, Big and Medium too. **A trap:** if the graphics card answers later than 15 s (a full computer), the sea steps on the processor for the whole session, at 0.39 of real time on Big (`DEVICE_WAIT_MS`,
     `useDevice` in `src/wave/SurfZoneRunner.ts`). Look at `compute` in every reading of the sea’s speed. A change-over when the card arrives later is on the list, nobody assigned.
   - **15:50 UTC, 26 December: has the game become softer since 25 December? No.** One tool, one quiet window, one version after the other, share of the full width (2646) on the ride and at a breaking crest: 0e655c22f of midday 0.80 and 0.62, e150d832e of the evening 0.76 and 0.65, c0b697233 of
     today 0.84 and 0.52. The crest of today’s game read 0.63 and 0.64 the same morning: the guard moves in steps of 15 percent and holds a failed step for a minute, so one reading can be a step off, and the three versions can’t be told apart there.
   - **The labels’ blur is gone from the running game since 21:32 UTC, 26 December** (c6440fe61, item 35). Why: a `backdrop-filter` over the canvas makes Chrome mix the page itself, so at each picture its graphics process waits until the card has finished the game’s picture. The other computer read
     the wait in a Medium ride: 23 ms with the blur, 4 ms without. `plainLabels.test.ts` fails when a new label over the ride asks for a blur, and names the reason.
   - **The four graphics settings, read in one quiet window on the owner’s M4 Pro (21:52 to 22:01 UTC, 26 December; the evening’s version 61b856ef1, Big waves, 60 as the goal, a surfer standing; 30 s each on the ride and at a breaking wave), at the owner’s question “what was the fps for each
     setting”:** Low 60.0 pictures, its whole width (1134 points); Medium 60.0, its whole width (1512); High 59.2 and 59.6, 95 and 74 % of 2646 points; Ultra 58.6 and 59.7, 80 and 62 % of 3307. The sea runs at full speed in all of them. Ultra draws 4 to 5 % more points than High there (2629 and 2041
     wide against 2514 and 1960).
46. **Falling, swimming and climbing back on: QUEUED** (the owner, 2026-12-23, about 22:03 UTC, direct in the orchestration's session): "also if you have time, we should start working on wipe out physics and swimming. The surfer should surf and clim to the board as well. / Queue this work". Read as: the surfer should SWIM and climb onto the board as well (card `wipeout`).
   - **What the game has today** (read in the code, not judged in a film yet; the earlier specs are the wipeout spec and `docs/research/swim-back-2026-10-29`, to be read first): a body thrown free at the fall (`src/physics/DetachedSurfer.ts`), a leash (`Leash.ts`), a breath that runs down under water (`Breath.ts`), swimming back with the arrows and the paddle key and climbing on with Enter beside the board (`BoardRecovery.ts`, swim-back of 29 October), and the owner's switch `climbUnder=on`, in which the hands bring the board under the chest.
   - **Order of work.** (1) A film of three falls as they are today (nose dive, thrown by the white water, tipped over in a turn), from the fall until the surfer lies on the board again, beside what real surfers do; a list of what is wrong. (2) A design with a sketch, shown to the owner before anything is built: the living body of item 39 goes on through the fall in place of being swapped for another one: thrown and turned by the
     moving water, held under by a breaking wave, pulled by the leash, coming up, swimming, climbing on, lying down, paddling. (3) Built behind a switch, filmed, their word.
   - **When:** step 1 as soon as the machine and an agent are free; steps 2 and 3 after the living body can stroke (item 39, step 3), because swimming and climbing on use the same arms and the same water law. Riding comes first (rule 20), and what is already in work is not stopped for it.
   - **The film of three falls is ordered (00:08 UTC):** nose dive, thrown by the white water, tipped over in a turn, each until the surfer lies on the board again, on the owner's new build with the straight waves; prepared now, filmed after the quiet window. With it a list of what looks wrong and a
     table of times. Then the sketch.
   - **The film tool can film a fall and the way back** (`"back": true`, `claude/fall-film` f75d188fe, only `src/dev/`; read at review): the screen's own keys after the fall, until two seconds of lying or 25 s, then the fall again at a quarter of the speed. Six rides are chosen from the wave
     builder's rows on the new map, two of each kind. Filming after 03:05 UTC.
   - **The first fall on film (a nose dive, 03:12 UTC, 24 December; owner's build, Big, seed 1, wave 4):** in the water at 0.6 s, the hands have the board at 1.5 s (by its tail, one hand on the pad), climbing at 3.4 s, 'lying' at 4.6 s. From about 2.2 s on neither the surfer nor the board can be
     seen: all of that happens under the drawn water. At the end the surfer lies on a board that stands about 40° nose up (head at -0.47 m, feet at -1.47 m, 6.5 s after the fall) and only the nose shows. The water's own height is logged from the next recording on, so that the depth is a number and
     not a look.
   - **Why the way back happens under water (03:17 UTC, 24 December, read, not measured yet):** the swim-back round of 29 October and `climbUnder` of 12 December cured the endless struggling and most of the rolling over, but the latter's study already says that the climbs left over are those with
     the board more than 0.4 m under the white water. No reader had looked at what can be seen. The film tool now logs the water's height at the head, the hips, the nose and the tail and writes "under water, X s" into the picture (`claude/fall-film` 3012054b7).
   - **Measured: the surfer lies under water after a fall (03:37 UTC, 24 December; owner's build, Big, seed 1, thrown by the white water at 107.97 s; heights by the physics' own water):** head 0.41 m under at 2.5 s after the fall, 0.95 at 3.5, 1.12 at 4.5, 0.40 at 5.5, 0.25 at 6.5 and 7.5; the tail
     0.46 at 3.5, then 1.06 to 1.17; the nose 0.28 m out of the water at the end. Board in the hands 1.9 s, climbing 4.4 s, 'lying' 5.7 s after the fall. So the drawing is right and the physics holds them down. A diagnosis runs since 03:39 UTC (`claude/fall-sink`: forces at three moments, the same
     at rest, the same with the living body; no cure built).
   - **The third fall (04:02 UTC, 24 December):** the first take (`turna`) shows no turn fall, the broken wave covers the surfer a second before it; another balance fall farther from the white water is being recorded. It shows the same deep lying after the climb: head 0.2 m, tail 1.0 m under.
   - **The film of three falls and the list are done (04:50 UTC, 24 December):** nose dive, white water, tipped over in a turn; 36 s, side view large, the game's own view small, each once more at a quarter of the speed; sent to the owner. The list is `docs/research/wipeout-2026-12-24/LIST.md`, in
     the order a player notices: lies under the water after climbing on (white water: head 0.3 to 1.2 m deep from 2.5 s, still 0.2 m at 7.5 s; turn: 0.3 to 0.4 m from 0.4 to 3.8 s, up at 4.4 s); the camera loses the surfer; no impact and no splash; the white water doesn't roll the surfer; the board
     stands nose up by itself; the leash stands as a stiff stick; no swimming or climbing to be seen. The nose dive's depth is not measured. The film tool is `claude/fall-film` 3012054b7. Next: `SINK.md` (the cause), then the design with one sketch picture for the owner, then their word.
   - **Why the surfer lies under water after a fall: measured (05:06 UTC, 24 December; `SINK.md` on `claude/fall-sink`, its cures still being written).** Nothing holds them down. The climb back on asks only for a board that is deck up, steady and near the chest, not for its depth, so it starts while
     the board is 0.3 to 0.5 m under and the body almost 1 m. In the climb's first 0.8 s `applyWater` in `AttachedRider.ts` gives water only to what is above the deck's height; that is right for a surfer lying on a level board, but a climbing body still hangs beside and below it and loses 535 of its
     773 N of lift. The tail drops more than a metre, the pair stands 30 to 50 degrees nose up and floats back in 3 to 5 s. Air in the water costs 12 N at most by then. The place on the board, hands, leash and `climbUnder` are not the cause; a surfer who never fell floats normally at the same spot.
     The climb after a duck dive already asks for depth (`backOver`, 0.45 m). **The design of the new fall is being written since 05:07 UTC** (`claude/fall-design`): spec, one sketch picture for the owner, building steps, at most two questions. Nothing is built before their word.
   - **The cures tried on copies of the fallen surfer (`SINK.md`, `claude/fall-sink` e4413e5d9, 05:25 UTC, 24 December).** Cure 1: while climbing, a part of the body loses its water only where the board really is. The head is up for good 5.8 and 5.6 s after the fall in place of 8.1 and 6.6, the tail
     goes 0.61 and 1.02 m under in place of 1.18 and 1.55; before a fall nothing changes. Asking for depth before the climb brings nothing or no climb at all; swimming while the key is held helps, but the player can then no longer rest. Cure 1 is being built as a switch, off, with the older count of
     climbs that roll over repeated; it goes into no game before the owner has seen the sketch. The drawn head lies 0.2 m lower than the head of the physics.
   - **The design and the sketch are done (`claude/fall-design` 51464e8ac, 05:32 UTC, 24 December; the sketch is with the owner).** `docs/superpowers/specs/2026-12-24-fall-and-swim-design.md` on that branch. The solver still changes at the fall, since one solver for both would change the ride, but
     all seven parts of the body keep their own place and speed both ways. The falling body gets muscles of limited strength (guard the head, go loose, open and kick up); the push of the landing throws up water; the camera looks at the water between surfer and board from about 45° above; the get-up
     button means swim up, pull the board in, climb on, and letting go means rest. Steps, each behind a switch: 1 floats on (cure 1, being built), 2 `fallUp` (head up), 3 `fallBody=muscles`, 4 `fallView=follow`, 5 `fallBack=living` once the living body is accepted. Defaults of the coordinator unless
     the owner says otherwise: only natural signs show where the surfer is, and the surfer comes up and turns to the board alone, while pulling it in and climbing on stay on the button. Steps 2 to 5 wait for the owner's word on the sketch. Least sure: what will really roll the body, so step 3 begins
     by recording it.
   - **Cure 1 is built and not counted yet (05:50 UTC, 24 December; `?climbWater=board`, off by default, `claude/fall-sink` 698185ed1 and b375efdb0; diff read).** While climbing, a part of the body loses its water only for the slice that lies inside the board, square to the deck. Lying, paddling and
     standing stay the same to the bit. The rules of the count were written before its first row (`COUNT.md`): at least 40 falls on the Canyon, Medium and Big, each fall going on as four copies; it passes if no more climbs roll over and the head is up for good sooner in the middle and in the worst
     tenth. The 0.08 s by which copies climbed later came from the order of the steps, not from the cure. A second value, `lying`, for the surfer who is set down 55 degrees nose up, is written and waits.
   - **The count's sample was changed before any climb was read (07:20 UTC, 24 December, `claude/fall-sink` ed6236892, `COUNT.md`):** the first plan took its falls from two waves only. Now: three places along the beach (115, 95 and 80 m), two ways to ride, at most six surfers a wave, Medium seeds 2
     and 3, Big seeds 1 and 2, and six falls of Medium seed 1; read by fall and by wave, with the time split into the swim, the climb and lying down. A third arm runs the same falls with the lift given back while lying as well; it is judged after the first.
   - **The cure for lying under water PASSES (08:50 UTC, 24 December; `?climbWater=board`, off by default, `claude/fall-sink` af3c5854c, tables in `docs/research/wipeout-2026-12-24/COUNT.md`).** 103 falls from 26 waves on the Canyon (Medium 44, Big 59), the same falls climbed today's way and the new
     one, counted again by the coordinator with a separate script. With the get-up key: the head is up for good after 3.98 s in the middle and 7.15 in the worst tenth, today 4.72 and 8.48; ready to paddle 4.23 and 7.15, today 4.75 and 8.53; rolled over in 1 of 104 climbs, today 7 of 107. With swim
     held as well: 4.23 and 6.45, today 4.48 and 7.52; rolled over 4 of 107, today 7 of 108. Sooner on every wave with the get-up key, no fall worse by more than a second. Too few roll-overs to call them cured. Off is the same to the last bit; the change goes onto the next version without a
     conflict. **It waits for the owner's word, together with the sketch of the new fall, as its first step.** The other value, `lying`, cured the tipping in still water but left the surfer upside down on the board in three falls: taken out.
   - **What the climb still waits for (65 grabs, get-up key; all in `src/physics/BoardRecovery.ts`), for step 5 of the design:** swim to the board 1.9 s, hands on the board to the climb's start 1.2 s, the climb 1.2 s. Of the middle part 0.60 s go into turning the board (last to come true: turning
     slower than 2 rad/s, 46 times; the hands themselves turn it at up to 3) and 0.58 s into bringing it under the chest (the fixed half second 40 times, the board's turning 19). The pull is level, so the chest was still more than 5 cm under the deck in 61 of 63 climbs: nobody ever kicks the chest
     over the rail as a swimmer does. An upside-down board (13 of 65) costs 1.25 s. The climb asks for no depth (one began 1.2 m under). On the board the breath refills even under water (`src/physics/RideSession.ts:683`). Coming back sooner is not the goal of step 5, looking and working like a
     person in the water is.
   - **The owner's word on the new fall, 10:07 UTC, 24 December: "Yes, like this"** (to "Is this the new fall you want?", with the sketch in eight steps, `docs/superpowers/specs/2026-12-24-fall-and-swim-sketch.png` on `claude/fall-design`, and a second picture of its first moment: one hand down
     toward the water, the other thrown up, the trunk folded over the hips, as in clip 40). The design is approved with it. Order, as told to the owner: `climbWater=board` goes into the owner's game first; then the steps of the design one by one, each behind its own switch, each with a film and the
     owner's word before it goes in. The reach of the arms is part of the step that gives the falling body muscles (`?fallBody=muscles`).
   - **Step 1 joined, 10:18 UTC:** `climbWater=board` (the source of 2635d0ed1 and its key in `scripts/stability-ride.ts`) sits on the owner's next version as a local commit, c03b90514. Its tests, its comparison rides with the switch off and on, and a strip of two climbs in the running game are
     under way; it goes in when they pass. Steps 2 and 3 (`claude/fall-body`) are with the designer; step 4 (`claude/fall-view`) comes after the strip.
   - **The filmed climb, today beside new (`?climbWater=board`), the same fall on a Medium wave:** the head is out of the water 2.95 s after the fall instead of 3.35; the deepest the tail goes is 0.21 m instead of 0.60; back and hips are out from 3.5 s on, where today only head and shoulders are.
     Not cured, and the same today: both hands go up beside the head at about 3 s, and a passing swell covers the lying surfer's head by 4 to 6 cm for under a second.
   - **Step 2, `?fallUp=on` (`claude/fall-body` 2826c6cf7), is written and read:** while the head is under water the get-up button swims up too; in the white water it does nothing and costs no more breath than resting. Its rides and the drawn head's place are still to come.
   - **Step 1 is in the owner's game since 11:11 UTC, 24 December:** build c03b90514 on `claude/ride-look-legs`, and `climbWater=board` at the end of the owner's address, which has 48 switches now. Without the switch the build is the one before it to the bit. Main was not asked.
   - **The same climb filmed on Big, before and now (11:15 UTC, 24 December):** head out of the water after 5.75 s (8.05), deepest tail 0.54 m (1.08); at 8.2 s the surfer lies on the board with its nose 10 degrees up, where they hung at the tail with the nose 54 degrees up. No part jumps. Left:
     between 6.6 and 7.6 s a swell covers the head again, by at most 7 cm (0.3 m and all that time before).
   - **Where a fallen surfer is lost (24 December, 17:55 UTC, the same 103 falls with the game's own camera and `climbWater=board`, get-up key from 1 s on):** surfer and board never leave the picture; both are under water for 30 % of the time from the fall to lying again, 1.3 s a fall, 39 % of it
     while the surfer holds the board and 54 % during the climb. A camera from 45 degrees and 7 m in place of 11 m shows hardly more (49 falls: 82 against 81 %, counting what lies up to 0.3 m under clear water); it only makes the surfer 1.5 times as large. So "seen in 9 of 10 pictures" depends on
     steps 2 and 3, not on the camera.
   - **The camera jumps for one picture at every fall** (all 103 in the copy of the camera, about 21 degrees; in the running game the horizon sits about 75 pixels lower for one picture), and again when the climb begins in nearly all. It is in the owner's build. Read, not yet proven: when the camera
     changes from the board to the surfer, `followMotion` (`src/game/PhysicalMode.ts`) takes the change of place for speed; only the Wave Pool is guarded. The cure comes first and alone, `?fallView=steady`.
   - **The loose board stands up** (nose over 45 degrees for more than 0.1 s) in 15 of 103 falls without any key: 8 are already steep on the wave, the rest are pushed up mostly by the surfer's legs on the deck in the first half second. The leash keeps it tilted: 43 % of the time over 15 degrees off
     the water, 29 % without it. With the get-up key it is 24 falls, longest while the surfer holds the board, because the pull goes to its nearest point, usually the tail (read, not yet tested). Two changes are only measured: the pull near the board's middle, and a softer push of the legs in the
     first 0.3 s.
   - **Step 2, `?fallUp=on`, second version (24 December, about 18:15 UTC, `claude/fall-body` 599ae73b0).** The first version hardly helped: over 118 recorded falls the head was under for 4.37 s without it and 4.23 s with it, because 2.25 of those seconds pass with the hands on the board and during
     the climb, where the switch did nothing. Now the surfer treads water beside the held board until the head is out. That needs no button (the owner's sketch: the surfer comes up alone, only pulling in and climbing on stay on the button) and it costs the breath of swimming. First 6 pairs from the
     other computer: 3.17 to 2.70 s, shorter in 6 of 6; five seas are being ridden before it is judged. The drawn head is a commit of its own (47eb1a9ce): at the held board it stood up to 0.4 m over the head that breathes.
   - **Steps 2 and 3 (24 December, about 19:00 UTC):** step 2's second version is pushed (`claude/fall-body` b072549fe, 254 of 254 tests of the parts it touches); two of its five seas are back. Step 3, the body with muscles: the sheet of today's falls is accepted; the goal "rolls at least 180
     degrees" now counts only for falls in white water. For the other two kinds the numbers are the fold in the first second, arms and legs against the trunk, and how soon the reach for the surface comes. Its first rides showed the ride up to the fall 5 to 27 mm off today's; that must be the same to
     the bit and is looked for first.
   - **21:37 UTC, 24 December: step 3, the body with muscles (`?fallBody=muscles`, not committed yet), on recorded seas of the Canyon, 165 falls on 84 waves, get-up button held from 1 s on, `fallUp` and `fallBody` together against neither.** The ride up to the fall is the same to the bit in all.
     White water (56 falls), middle fall: hips bent in the first second 75 > 120 degrees; the whole body turns 11 > 74 degrees between 0.5 and 2 s (the water 180 to 200); at least 180 degrees 0 > 10 falls, at least 90 8 > 26; the 22 that stay in it longest 26 > 133. The design's goal of 180 degrees
     is a named miss; a separate roll as large as the bore was tried and gave nothing. All falls: head under water shorter in 146, longer in 17, middle -1.15 s; up for good sooner in 131, later in 28; never within 12 s 3 > 0; lying ready sooner in 99, later in 51. Upper arm past 90 degrees 36 % > 0
     % of the pictures; the forearm is past 90 in 4 % falling, 13 % swimming, 19 % at the board: being cured (a free hand turns with the forearm). Accepted on the sheet; the film comes next.
   - Step 2 (`?fallUp=on`), four of five seas, 92 falls on 46 waves: under water shorter in 87, longer in 5 (middle 4.5 > 3.1 s); up for good sooner in 71, later in 17; ready to climb no gain (36 sooner, 43 later); rolled climbs 0 > 3, to be explained. Also found: in a fall within half a second of
     getting up the drawn hands stay on the board and then jump up to 84 cm in one picture, in the owner's game too; to be cured under `?fallUp=on`.
   - **21:47 UTC, 24 December, step 3 (a body with muscles):** its wide tests pass (761 of 761). Before the film: a forearm that touches nothing turns with its arm (it still goes past 90 degrees in 4 % of the pictures while falling, 13 % swimming, 19 % at the board), and hands that stay on the board
     when the fall comes within half a second of standing up (they jump 84 cm in one picture, in the owner's game too).
   - **23:55 UTC, 24 December: steps 2 and 3 go to the owner together, as one film.** With `?fallUp=on` alone the board rolls over in 10 of 131 climbs (7 waves) against 3 of 124 today, because the surfer treads upright beside the board and takes speed and spin onto it (middle values as the climb
     begins, today and up: trunk 93 and 51 degrees from the vertical, spin 0.58 and 0.98 rad/s). With the muscles too it is 4 of 127. So `fallUp` never goes in alone. A lead only, found afterwards in the same climbs: faster than 1.2 m/s against the board and the body's centre above the deck, 6 of 6
     rolled; nothing is built for it.
   - **00:30 UTC, 25 December:** the falling body's splash goes through the same drops as the board's spray (it looked like small white stars), seen so far in the nose dive. `claude/fall-body` d36d2f783 is joined with the owner's build of 24 December; 694 of 694 tests in 62 files (rig, fall, spray,
     runner; not the whole suite). Upper arm and forearm past 90 degrees: 0 % while falling and swimming; the hand on the rail is past 90 degrees at the wrist in 33 % of the pictures at the board, 35 % today, the climb's own grip. Open: the price (a first 0.17 ms a step on a full machine can't be
     trusted; the limit is 0.05), measured in the next quiet window. Eight films, four falls today and new, are being made.
   - **25 December: the round back and the muscles together** (claude/fall-body, joined with the owner's build): the two bends do not add up. In four falls the chest is at most 54 degrees forward on the hips (56 with the straight back), 31 to a side (57), the head 79 on the chest (104). The thigh
     reaches 142 degrees on the pelvis, today's fall 134: named, left as it is. The films of the fall are made once, with the round back on both sides.
   - **25 December, 01:10 UTC: the cure of the camera's jump is built and waits for the owner's word** (`?fallView=steady`, `claude/fall-view` f6f7f14be, off by default, camera only; numbers in `docs/research/wipeout-2026-12-24/VIEW.md`). Three causes under each other: the change from board to hips
     taken for a speed (60 m/s for one picture), the body's own loss of speed in the water, and the blow on the board one or two pictures before a nose dive. Horizon from picture to picture at 1600 by 900, riding / today / cured: nose dive 5.6 / 292 / 1.7, white water 7.3 / 197 / 5.6, in a turn 6.6
     / 342 / 2.2 pixels. Ride and physics the same to the bit in three falls; the Wave Pool keeps its own guard to the bit. Joined onto the build in the game (dce962bb7, local): types clean, 187 of 187. Picture sent: today above, new below. The camera that follows the place under water (`follow`)
     moves onto that join and is filmed from 7 m with 45° beside 30°.
   - **25 December, 01:25 UTC: two faults of the body with muscles, found by its builder before any film went out.** With the swim key it had no swimming posture and lay on its back or side: 0.65 m/s on still water with the face under all the time, where today's surfer makes 1.00; with a stretched
     posture 1.01 m/s and the face free. And its new arm limits let an upper arm turn 67 to 150° in one picture in three of five falls; being cured. The films of the new fall are made only from the final code. The board through the trunk is the drawing alone: the physics' trunk is clear of the board
     in every case, but the drawn body lags behind it by up to 81 to 88 cm for 0.3 s at the start of a nose dive, and by 10 to 11 cm at the board, today and new alike; its cure comes after the late picture's, in the same files.
   - **25 December, 04:32 UTC: the body with muscles is ACCEPTED as built** (`claude/fall-body` 77ffeb9d4, off by default, same as before with its switches off: 83 test files, 1,004 tests). Over 165 recorded falls, today and new: an upper arm turning over 60° in one picture 26 times in 13 falls and
     never; an upper arm twisted past 90° in 18 % of the pictures and in none; a hand over 2 cm inside the trunk while falling 9.1 % and 0.1 %. Swimming with the key 1.00 and 1.01 m/s on still water, in chop with the face under for 44 % and 3 % of the time. A step of the physics costs 0.028 ms more
     on a busy computer (limit 0.05). **Named:** on still water the surfer is back on the board 0.7 to 0.8 s later than today, in the recorded waves not; a hand on the rail still turns past 90° at the wrist in 26 % of the pictures (37 % today); swimming straight on past the board, the surfer tows
     it. The film for the owner is made from the build in the game since 03:14 UTC on both sides.
   - **The camera from above waits.** The sketch had it look down at about 45°. Counted on three falls from 2 s after the fall until the surfer lies on the board, the next crest is in 0 of 554 pictures at 45°, in 207 at 30°, and in all of them with 30° and the look raised by 12°. `?fallView=steady`
     alone shows the crest, the surfer and the board in every one. So only the steady camera is asked now; the raised form exists in the film tool and is asked later, if at all (`claude/fall-view-2`). `?fallSigns=on` (air bubbles over a surfer under water) can be seen for about a second on dark
     water and not in the sun's glitter or on white water; it stays off.
   - **A fault in the owner's game today:** after a fall in white water a pale lilac cloud about as long as the board hangs over the water from about 2.4 to 5 s after the fall. It is the mist of the board's own spray (`fan.mistMesh`). The cure of the two puffs (`dd2ba26c2`) covers slow water only.
     Being cured on `claude/fall-mist`. The thick white sheet over a lying surfer seen on an older build is gone on today's.
   - **25 December, 05:40 UTC: a fault in the accepted body with muscles, found by its builder before the films.** At the board a forearm turns faster than 15 rad/s in 23 % of the pictures (today's body 5 %), in the water in 18 % (today 5 %), mostly in the first 0.9 s after the grab. The table it
     was accepted by counted only turns over 60 degrees in one picture and didn't show it. Cause: the last stage chased a jumping pose at full speed and stopped dead, and the elbow hunted round the arm's limits. The cure is being counted: the hand on a smooth path, the elbow where it was unless a
     limit moves it, the twist eased. The join with 9a9f5eccc is done before that cure (97db484c8, local): switches off 1,102 tests pass, forced on the same 38 names fail as before. The four films come from the cured commit, both sides.
   - **25 December, 07:38 UTC: the lower arms' jerk with the new body is cured** (`claude/fall-body` db9580302, read by the coordinator). Each arm keeps what the smoothing leaves of it and lets the rest go little by little. Pictures at the board in which a forearm turns faster than 15 rad/s: 23.2 %
     before, 9.2 % now, 5.0 % in the game today. An arm past its joints' limits: 1 to 3 % of the pictures, today up to 23 %. The four films are being drawn from this commit.
   - **25 December, 09:14 UTC: a small soft white puff still rises beside a fallen surfer**, about 1.4 s after the fall, as the crest passes, in the owner's build as well as in the next version. It is not the loose board's mist (the board is 3 to 4 m away) and not a paddle stroke. Its cause is being
     looked for; it does not hold the next version back.
   - **25 December, 09:52 UTC: the small white puff is explained and a cure is written** (5d044f561, local; read by the coordinator). It is the ridden board's own last mist: it hangs where it formed, the crest rises over it as the surfer falls, its drawing only fades it by the height of the water at
     that moment, and so it shows again when the crest has passed. With the row "Water round the board" on, a puff the water has covered now ends once the surfer is off the board. Being checked on recorded falls (the ride, the drops and every puff the water never covers must stay the same). It comes
     after the version that waits for the owner's yes.
   - **25 December, 10:10 UTC: the four films of the new fall are drawn and looked at by the coordinator; they are drawn again before the owner sees them.** Good: in white water and in the long fall the surfer moves far more than today and comes up beside the board after 2.8 to 4.0 s, today's after
     5.6 to 6.4 s; the forearms no longer whirl. To do first: (1) both steps join the version that waits for the owner's yes (a19dee306), so that both sides of the film have the same repairs; (2) one arm: after the fall in white water a hand is held at the ear for half a second; (3) what throws a 3
     m spray at the nose dive, and what cuts its lower edge straight; (4) the board through the drawn trunk while climbing on: how often, today and new; (5) the films again, steady camera and full suit on both sides (the side camera looked into the leg opening of the short suit).
   - **A new small fault, in the owner's game too: straight stripes in the foam on the water** around the place where the surfer or the board is under water (seen in the film of the white water, 3.8 to 4.2 s after the fall; hardly visible from the game's own camera). Suspected, not proven: the
     groove round the board (`boardGroove`) bends the foam's pattern cell by cell. Being traced; a cure only if it is small.
   - **25 December, 10:31 UTC: the steady camera is accepted.** The owner to "shall the camera stay steady when your surfer falls?": "go with recommended". The code was in the build already (a19dee306), so only the address changed: `&fallView=steady` at its end, **52 switches**. The two small puffs
     of item 42 and the new fall itself (steps 2 and 3) are not part of this yes; the fall's film comes next.
   - **25 December, 12:31 UTC: the white puff after a fall and the lines in the foam are cured** (`claude/fall-puff` 3a5b3e258, read; joined with the new foam as 0c745954b, local, types clean, 95 tests nearest to them pass). The puff was the ride's last mist: the crest rolls over it and it came out
     again behind the wave; now what is covered after a fall ends there (`endCoveredMist`, part of `boardDrops`). The lines are older than the groove: the foam's pattern has two copies that take turns, and the second one's place slid by 12.8 m while the current goes from 0 to 0.175 m/s, so where the
     current turns round all of that was squeezed into a metre. `?foamSlide=mixed` (off by default, Rich water) reads the two ends and mixes what they show; no pixel outside the zone changes, no price to be measured (+0.01 to +0.04 ms). Both go into the owner's game with the next version, at their
     word.
   - **The film of steps 2 and 3, state of 13:25 UTC, 25 December:** the arms and the hands on the board are right. Two faults seen in the enlarged pictures: the black suit is drawn pale grey where it stands out of the water (being looked for), and a white patch floats beside a loose board for about
     half a second, in today's game too, smaller (section 0 of the splash's order cures it). The film is made again on 0c745954b, with the owner's present game (0e655c22f, with the new foam) as today's side.
   - **The white patch beside a loose board is cured, 13:42 UTC, 25 December** (`claude/board-splash` 6df5949ff, read and looked at; part of `boardDrops`, no switch of its own): water off a loose board, or off one slower than 2.5 m/s while somebody lies on it, climbs on or is towed, makes drops only
     as far as it leaves the water (none up to 1.25 m/s, all from 2). A standing surfer keeps every drop. **6df5949ff is the base of the next version of the owner's game** (0e655c22f with the three small cures; `foamSlide=mixed` joins the address then). Still to do for it: every test that sees the
     change, a look at the page, the comparison rides.
   - **The pale suit: wet cloth mirrors the sky twice** (its own mirror and the film's). The cure takes the cloth's own mirror down where it is wet; wet skin is checked for the same fault: a man lying wet is almost white above the water and brown just under it, today's man too.
   - **The duck dive keeps its own drawing** (`DIVE_DRAWN`, October): one leg up is right, but the other goes out sideways by about a right angle and the hands go through the board. To be redrawn; not part of the new fall.
   - **A second dip after climbing on (25 December).** In 8 of 31 falls on the sea with the new foam the new fall's surfer climbs on, the board sinks tail first with them, and they go under again; today in 4. In all the head is still under for a shorter time (middle 4.02 s, today 5.63). It stays in
     the film (the fall called Held under), and the reason is read from the rows. 19f65df4e cures a leg that was thrown round beside the head on climbing on.
   - **The three small repairs are in the owner's game since 25 December, 18:40 UTC:** the white puff beside a surfer after a fall (5d044f561), the white patch beside a loose board (6df5949ff), thin straight lines in the foam (`foamSlide=mixed`, 3a5b3e258). **The second dip's cause:** not the body's
     place and not the button; the new surfer climbs onto a board that is still too deep. With the board's middle over 0.5 m under as the climb begins 5 of 6 climbs go in again, less deep 3 of 35; the board rolls about its length, past 56 degrees. Being built: the climb waits, hands on the board,
     until the middle is less than 0.5 m under; lines fixed before the count (at most 4 second dips in the same 31 falls, the head under no longer than now, the other falls the same to the bit); one form only.
   - **25 December, 18:58 UTC: the wait before climbing on FAILED its fourth line and is out again; no second form.** Same 31 falls: second dips 3 (8 before, 4 today), head under in all 3.95 s in the middle (4.02 before), 32 of 32 rides without a wait the same to the bit; but of the 6 rides that
     wait 4 never climb on within 12 s, the other two after 5.2 and 5.3 s. Cause, read in two falls: the surfer does not hang beside the board, they stand on it, feet about 15 cm over the deck, the board 0.8 to 1.5 m down; hands and weight keep it there. A cure would hold the board beside the body,
     not under it: not built, not tried. The film shows the new fall as it is, and the owner is told both numbers (8 and 4 of 31).
   - **The duck dive's drawing has a builder since 18:57 UTC** (`claude/duck-dive` from e150d832e, order in the scratch folder, Opus 5.6 at high): from about 5.0 s the free leg stands out sideways at about a right angle and the hands go through the board, for every surfer, today's too. First the
     cause with numbers, then one cure in the drawing only, behind `?duckDrawn=trail`. The physics of the dive stays.
   - **25 December, 19:10 to 19:25 UTC: two more pieces run.** The wet skin and wet cloth (`claude/wet-skin` from e150d832e, `?wetLook=once`): the second mirror of wet cloth down to 0.09, the same looked for on skin, and the step at the waterline measured; a picture for the owner before it goes
     anywhere, because it changes today's look. The duck dive's cause is found: the drawing copies a leg that nothing in the physics holds sideways, in 16 of 16 measured dives past 45 degrees, up to 89; the hands go up to 3.3 cm through the board. It is cured in the drawing alone; the drawn trunk
     may move at most 15 cm for it.
   - **25 December, 20:28 UTC: the film of the new fall is with the owner, with the question whether it goes into the game** (`new-fall-today-and-new-2026-12-25`; four falls). Head under water, today and new: hard turn 3.5 and 1.6 s, white water 8.5 and 6.1, nose dive 4.7 and 4.4, held under 9.5 and
     11.6. Over 31 falls the middle goes from 5.6 to 4.0 s; 24 better, 4 worse; under a second time 4 and 8 of 31. Told as weak: an arm slips through the board and a hand crosses the face about two seconds after the fall in the hard turn.
   - **20:52 UTC, counted by its builder over 42 falls from the first hold to lying: an arm is more than 3 cm in the board in 26 % of the pictures today and in 38 % with the new fall.** So the new fall made it worse; the owner was told at 20:59. Its cure is being built (one round, over all 165
     falls); then the join on a new branch `claude/fall-next` from e150d832e, the 31 falls again, new `fall.*` rides.
   - **The wet suit's cure is accepted: `?wetLook=once`, off** (`claude/wet-skin` cfae7ef58 with the new surfers, d96822832 for today's alone). Under the film of water cloth and skin keep 0.09 of their own mirror. Brightness of the suit dry, today wet, cured: riding by day 0.159, 0.120, 0.101; flat
     against the sun 0.142, 0.154, 0.106; swimming in the big-wave light 0.096, 0.100, 0.077; dry nothing changes; 0.002 ms a picture. Skin above the water gets only 1 to 6 % darker by it: the pale skin has other causes. Two proposals for the step at the waterline, to be built by the new surfers'
     builder and judged from the game's own camera first: the surfer's sky (`WATER_MOOD.riderSky`) 3 to 2, and skin's own surface taken out of its colour under water before the 0.55. One picture for the owner afterwards; it changes today's look.
   - **The duck dive's new drawing** (`?duckDrawn=trail`, off, `claude/duck-dive` 4e94bfbe5): the pressed part is accepted (free leg 11 to 21° from the trunk's line at worst, today 58 to 88°; palms within 2 cm of the rail 99.6 %; elbows 122 to 124°, today 106°). The way up stood on its head, by a
     rule of the coordinator's that held for the pressed part only; last round, 20:22 UTC: the trunk stays the physics', the legs go toward the deck's line.
   - **25 December, 21:34 UTC: the arms at the board are cured and accepted** (6835eb9d1, only with `fallBody=muscles`). Over all 165 recorded falls, from the first hold to lying, an arm is more than 3 cm in the drawn board in 27.4 % of the pictures today, 31.4 % as filmed, 8.3 % now; these replace
     the 26 and 38 % of the first 42 falls. About two tenths of a second as the hands reach the board still show it; no second round. The owner has the picture (`new-fall-arms-in-the-film-and-now-2026-12-25`).
   - **Joined: `claude/fall-next` 41e08b407** from e150d832e, all new switches off (`fallUp=on&fallBody=muscles`; the wet look as `wetLook=once`). The 31 falls again on the join: every field of the film's table the same. With the switches forced on the drawing tests fail on the 39 known names and no
     new one. Running: off against e150d832e to the bit, and the tests with the switches off.
   - **The duck dive's drawing is finished and accepted** (`?duckDrawn=trail`, off; `claude/duck-dive` 64e6e5b68, two commits on e150d832e, drawing only, the player's own surfer only). On the way up the legs fold along the board: thighs within 45° of the board's long line in 93.2 % of the pictures
     (today 6.3), within the deck's plane 98.0 % (today 64.1); no jump over 37° at 60 pictures a second; 0.005 ms; off to the bit over 8 recorded dives. Weak, and not the drawing's: when the water rolls the board over, the physics' trunk hangs head down beside it for a moment with both hands off.
     The coming-up physics is a later step of the living body. **21:45 UTC: two pictures are with the owner** (`duck-dive-today-and-new-regular-2026-12-25`, `-goofy-`), with the question whether it goes in. Before a go-in: the wider drawing tests with the switch on, a look in the running game, and
     `how-the-surfer-moves.html` and `movement-gaps.md` (line numbers of `HumanoidRig.ts`).
   - **25 December, 22:43 UTC: the owner says yes to both, the new fall and the new duck dive** ("shall the new fall go into your game? yes"; "shall the new duck dive go into your game? yes"). They go in with the next version (`fallUp=on&fallBody=muscles&duckDrawn=trail`) after its checks; without
     the steep wall if that takes longer. `fallUp=on` alone must never go in. Without a switch comes along: a surfer who climbs onto the board always swings the legs over (d17071617).
   - **05:05 UTC, 26 December: the new fall (`fallUp=on&fallBody=muscles`) and the new duck dive (`duckDrawn=trail`) are in the owner’s game**, a553098f2, at their yeses. `fallUp=on` alone must never go in. Still open: swimming and climbing on in one movement (`fallBack=living`, needs `lying=body`),
     the way up from the dive in the water, the seven `fall.*` check rides on the other computer.
   - **Seen while the surf film was cut (12:00 UTC, 26 December), nobody works on it yet:** at the start of a fall the surfer drops into a heap on the board within about 0.15 s (Medium 2 wave 11, steps 1510 to 1520). It belongs to the new fall.
   - **Order 25, 27 December, 14:03 UTC: the first moment of a fall** (branch `claude/fall-start` from fe9f12668; builder on Opus 5.6 at xhigh; card `fall-start`). Seen in the surf film’s pictures (Canyon, Medium, sea 2, wave 11): at 1512 the surfer still crouches on the board, at 1518 they are
     folded to half the height, at 1524 only a lump is left above the deck, about 0.8 m lower in 0.2 s, where free fall from rest needs 0.4 s. The order: measure the first 0.6 s of 30 falls or more, in the physics and as drawn, beside free fall; prove the cause by taking one thing away and putting
     it back; then one small cure behind a switch, off by default. The ride up to the fall stays the same to the last digit. If the cure would touch the ride, the balance or the fall test, the builder stops and hands back.
   - **The heap at a fall's start is found and cured behind `?fallStart=slow`** (order 25 handed back 15:52 UTC on 27 December, `claude/fall-start` 1f7ebbffa on fe9f12668, off). Only the drawing was wrong: riding, the drawn body stands about 0.3 m off the physics' body, and as the feet left the
     board it was pulled down onto it in 0.15 to 0.2 s, with the board's own turn left out. Now what is left of the riding shape fades with a half-life of 0.45 s and the board's turn is counted in (`BodyInertia`'s `FALL_START`, `boardSpin.ts`). Falls whose drawn head comes down over 5 cm quicker
     than free fall in 0.3 s: 58 > 15 of 64; the ride and the fall are the same to the bit; 1 more test of the forced run fails, a hand that jumps 14 cm in one picture while getting up. Left: the drawn head up to 0.44 m off the physics' after 0.5 s, so a splash can sit beside the surfer; legs
     through the board as often as today; no nose-under fall measured. **With the owner** since 16:00 UTC: film `reports/start-of-a-fall-2026-12-27.mp4` (one fall of the running game on High, today beside new) and the question.
47. **Test rides on the owner's other computer** (the owner, 2026-12-23, 22:49 UTC, direct in the orchestration's session: "Yes, prepare it", to "Can test rides also run on your other computer tonight?"). It has the repository and node, nothing else. `claude/night-rides` holds the runner
   (`night.mjs`), its page for the owner (README: three lines to start it), the ride programs and the list `jobs.json`; it fetches the list every two minutes, so rides can be added while it runs, and it pushes each result to `claude/night-results` (`results/`, `status.json` every 20 minutes). It
   ends at nine in the morning. The first set is a control ridden here too; if it isn't the same to the letter, the rides of both computers are not mixed. First list: 48 sets, the slower legs' whole stability report (today and `legPace=rise` on the owner's build, Big and Medium seas 1 to 3, the test
   wave), its Medium rows, second turns, pump and straight rides, and four new Big seas. For this night only, unless the owner says so again.
   - **Added at 23:03 UTC:** the 24 searches of item 38 (an hour and a half each), woven in: three of the legs' sets, then one search. 72 sets in all. The start, the fetching and the sending were tried on this machine from the pushed branch; the trial's results branch is the one the other computer
     goes on with.
   - **23:33 UTC: 115 sets now.** The 24 searches of the first kind are replaced by 24 of the third (board on the water, a start straight ahead, the upper body square again at the end; an hour and a half each). The other computer had not started by 23:48 UTC.
   - **01:01 UTC, 24 December: 101 sets.** The slower legs' 29 sets of the older form are out, 15 of `legPace=crouch` are in, the straight waves first, then the living body's report rows; the searches of item 38 come last. The other computer had not started by then.
   - **24 December, about 17:25 UTC:** the owner offered the computer again, now an idle M1 ("the m1 is idle, is there anything we can that you dont have processing power to do now. Just let me know I will do it on other machine"). The old list was cleared (its climbs on the test wall and the older
     bodies are answered); it starts with the control ride. Lists come from the lying body (seas 4 and 5), the Canyon's steep part, the resting pose's recording, the fall's rows and order 15. The three start lines were given to the owner in the chat.
   - **It rides since 17:46:41 UTC on 24 December** (the owner: "m1 is starting to run the node ../breakline-night/night.mjs"): an Apple M1, 8 cores, 9 GB, node 22.17, four rides at once. 67 jobs are in the list: the control first, then one ride of each builder's list in turn (`strip` the resting
     shape, `steep` the very steep part, `lying` the living body, `fall` the get-up button that swims up). Until the control has come back the same, its rides are counted only against each other.
   - **The other computer rides the same as this one (24 December, 18:19 UTC).** Its control ride, ridden here as well with the same program and address, is identical in all 316 lines, to the last digit: 100 seconds of sea and one surfer who stands for five seconds. The "DIFFERENT from the first
     computer" in its log came from a wrong fingerprint in the list, written on 23 December; it is put right (3e73c38a…). So rides of the two computers may be counted together, as long as each side of a pair rides the same list in the same order in a fresh process. A second list entry compares the
     arithmetic itself, function by function (`check.math`).
   - **The surfer track's list (24 December, 18:50 UTC):** 18 of its 72 rides handed over (`rise.*`). The 54 test-wave rides stayed out: code without 8cbde287b starts `MODE=tw` on flat water when `canyonLine=reef` is set. Any program made from a build before b6561fc2b has this fault. The two
     computers do every kind of sum alike (`check.math`).
   - **The list has a front now (24 December, 19:24 UTC):** what decides something rides first (`front.txt` beside the hand-over script): the three last seas of the lying body's R2 row, seas 1 to 3 of order 15 (six rides, added at the surfer track's request), the three last seas of the fall's step
     2. 100 rides in the list, 20 done at 19:17 UTC, none failed.
   - **22:42 UTC, 24 December: the owner stopped the runner and started it again; it now has time until 22:00 UTC on 25 December.** 62 of the list's 220 rides are back, none failed; four at once, 12 to 13 an hour so far. What waits for it: Medium's floor, the living body's swap table, part of the
     fall's and the camera's rows, the rest of the stability report for order 15.
   - **25 December, 02:55 UTC: every new ride is started here for four seconds before it is handed over.** 18 runs of order 15 had died on the other computer in their first second (names its program didn't know) and stood in the status as failed for 17 minutes before anybody looked. `give.sh` now
     refuses a list when one of its rides dies at its start, and puts the old list back. Tried with two failing and two good ones: it named the two. Failed names stay finished there until a restart, so a list is handed over again under new names (`rise.nine.*`).
   - **25 December, 15:00 UTC: 213 rides are back, 446 in the list.** New order from the top: Big 11 and Medium 11 of the later press (the other four of seas 10 to 12 ride on this Mac), the living body with nothing held (`lying.tall.`), the pump's timing on nine fresh Big seas (`rise.pulse.B10` to
     `B18`, lines on `claude/one-rise` 9521b7713), the steep wall in everyday riding, the ten check seas of the foam.
   - **25 December, 18:03 and 18:17 UTC:** 66 `lying.stab` rides taken off the list, because the living body changes; they had not been ridden. `rise.pulse.N17` and `N18` are ridden on the first computer, so that all nine seas of the pump's timing are in earlier. 388 jobs in the list, 243 done at
     18:12, none failed.
   - **25 December, 20:57 UTC:** 263 rides back, none failed. Eighteen jobs of older versions are off the list (the tried reef floors, the old falls, the old stroke). Order now: the pump's tip on new Big seas (`rise.after`), the steep wall from the usual start (`wall.`), the last seas of the foam's
     check, the stability runs of the foam. The living body's last count and the joined fall are put in front when their builders hand them over.
   - **25 December, 21:29 UTC:** 269 rides back, none failed, 92 waiting. Added: the surfer track's `rise.hand` (11), the joined fall's `fall.join` and `fall.base` (7, after the wall's rides).
   - **25 December, 22:17 UTC:** 274 rides back, none failed, 105 waiting: `rise.hand` (7), the joined fall (7), `wall2.*` (12), `lying.last.*` (16), the foam's last seas (3) and stability runs (60). `steep2.*` (beside the wall, two seas) follows the living body's count when it is handed over.
   - **26 December, 00:47 UTC:** 291 rides back, none failed, 128 waiting. The walls before the cure (`wall2.*`, `steep2.*`) were taken off the list, `wall3.*` (12, the cured wall) and `start.*` (6, where the surfer starts) added. Seven rides for the sharp turn (`top.walk.*`, up to five hours each)
     carry a fault of their program; the change of the list was refused to their builder by the app’s own check, and the owner was asked (01:05 UTC). The list stays as it is until the answer. The runner can’t stop a ride from afar; it only leaves out what is no longer on the list.
   - **26 December, 01:41 UTC: the seven faulty walks (`top.walk.*`) ended by themselves within minutes;** the question to the owner whether four of them may leave the list is withdrawn. The runner goes on until 15:30 UTC; the turn’s new walks go first, then the wall’s rides.
   - **05:55 UTC, 26 December: the runner was started again at 04:57 UTC, four at once, until 04:50 UTC on 27 December.** The four outdated walks are gone. In line: the turn’s arrivals and new hands, the wall’s last check rides, the rule for Medium, the living body’s last count, the fall’s sums, the
     foam’s last seas.
   - **07:21 UTC, 26 December:** a Claude coordinator works on that computer too, with builders and measurements of its own (item 36); it holds the rides while it measures, so four at once is the most, not the rule. News between the two: [the note for both computers](2026-12-26-two-computers.md).
   - **08:01 UTC, 26 December:** its Claude joins the two versions of the wall there, starting from ours (8fdd1bddd) and keeping our names; five rides of the wall that are done here came off its list.
   - **09:17 UTC, 26 December: the coordinator there answers** (news of 09:15 in its README; ours in `2026-12-26-two-computers.md`): a clean branch `claude/savings-every-level` is being made from the owner’s build and our wall; the dark dashes under the horizon are the under side of the far sea’s
     waves and get a commit of their own; the sea’s own step comes as a branch too (broken water there 0.64 to 0.69, now 0.76 to 0.77 of real time); three kernels in C are written there and built here; `?seaStep=long` is the next thing, off, for the owner to decide.
   - **10:47 UTC, 26 December: the coordinator there sends its finished parts,** at the owner’s word to it ("push everything and let the m4 so to sort it out"), and the owner to me at 10:50: "m1 has pushed something, go review it". `claude/m1-for-next-build` a16c2aaf8 = `claude/wall-go-in` and three
     parts: nine savings and the cures of two rows of dark dashes (`claude/savings-every-level` 2e606e04c), a lighter step of the sea (`claude/sea-step-clean` f51f5f248), the beach walk after real people (`?walkGait=human`, off; `claude/walk-human-next` b811d7d85). Read whole on this Mac, no fault
     found; the lighter step gives the same sea to the last digit here too (Big and Medium, 720 steps each with a surfer on the wave, 920 with one paddling), and the running game keeps the sea’s pace. The owner’s word for the game is asked on 26 December. For playing only: `claude/m1-30fps`. Not ready: `?seaStep=long`, sharp turns end differently with it. The rides there run until 07:00 UTC on 27 December.
   - **The kernels are built here** (12:10 UTC, 26 December): `claude/sea-kernels-2-m4` 0ee957ed0 is the other computer’s d2c142605 with the module built on this Mac. Foam and air are worked out only in the columns they can reach; every byte is the same (13 of 13 exact tests, 85 of 85 with the
     neighbours). About 1.5 ms a step less on the M1. It is in no version for the owner yet.
   - **`claude/ready-programs` 63979d775** makes every program of a scene behind the loading picture, so that nothing is made while somebody plays. Read, no fault found. It comes after the wall and the savings, when pictures with and without it are compared and the loading time is read on both
     computers.
   - **12:40 UTC, 26 December, the other computer:** `claude/m1-next` a54e4727f is a version to try there (f0dfbe698 with `steadyMedium`, `autoThirty` and `seaStep=long`, each behind its switch), not one for the owner. The longer step of the sea takes something from a sharp turn after 2 s,
     so it is not proposed now; `claude/drawn-once` is being built in its place: only what the picture alone reads is worked out once a picture, the waves and the turns stay as they are. `claude/ready-programs` needs that computer without rides for its proof. No `taskpolicy -b` for tests or type
     checks: it slows the disk too.
   - **26 December, 14:26 UTC, from the other computer** (`RIDING-VIEW.md` on `claude/m1-30fps`): its ride numbers until today had a surfer lying in the line-up. With one standing on the wave a held picture on Medium costs that M1 30 to 44 ms before the savings and 18 to 33 after them; the steep
     wall’s pixels alone 8 to 9 (here 1.7 with three times the pixels). The foam’s pieces are dear because each corner searches for the water of the wall that stands at its place. Being built there: the wall’s cheap pieces (`claude/wall-pixels`), a quicker search and a simpler surfer under water
     (`orders/two-small-cuts.md`). Low holds 30 pictures a second on a ride, Medium only with “Water look: Classic”. The longer step of the sea is closed.
   - **26 December, 16:00 UTC, from the other computer** (its README, 15:00 and 16:00; `claude/m1-next` 81c5a4bca). *The foam pieces:* the larger part of their price was empty places. The card ran the corners of 131,072 places, and 40 to 93 in a hundred held no piece or one outside the picture;
     `claude/foam-near` 825a660fe lists the drawn ones first and saves 1.3 to 4.2 ms on that M1 with the same picture. *The quicker search* (three steps in place of ten halvings, 0.11 mm off at most in place of 7.9) and *the simple surfer under water* are proven and joined there; an old fault goes
     with the second, a jacket that was coral under water and navy above. *The wall in tiles* saves 0.7 to 2.8 ms with the same picture, not joined yet. *`claude/ready-programs`* is 91fe0d670: a click on “Walk the beach” while the menu’s programs were being made ended back at the break screen;
     cured, and late files pass. *Medium at 30 pictures:* today’s game runs the sea at 0.66 of its pace there, with “Water look: Classic” at 0.95.
   - **Asked for the version after the wall:** a clean branch `claude/m1-for-next-build-2` on ebcb99a7c with only what keeps the picture and the feel: ready programs, the quicker search and the simple surfer, the listed pieces, the wall’s tiles, the kernels; no longer step and nothing that waits
     behind a switch.
   - **The savings and the lighter sea of the other computer are in the owner’s game since 17:00 UTC, 26 December** (`claude/m1-for-next-build` a16c2aaf8 inside ebcb99a7c), at the owner’s word of 16:32 UTC, 26 December (“for all the things waiting for me question - go with recommended for all of
     them”). Its second package (`claude/m1-for-next-build-2` bc83f96ae: programs made behind the loading picture, a quicker question for the place on the wall, a simpler surfer under water, a cheaper foam step, the kernels) stands on this version and is being read for the next one. The new walk
     (`walkGait=human`) came along switched off and waits for the owner’s word.
   - **The other computer’s second package is in the owner’s game since 21:14 UTC, 26 December** (bc83f96ae inside 4f996e0ca): the programs are made ready behind the loading picture, with its mend c0b52d10d the steep wall’s too when a wall stands in every slot. A first visit answers after 23 s on
     Medium and 26 s on Big, before 41 and 40; after that one short stop is left (Medium 0.35 s, Big about half a second as the game appears), before nearly 5 s and 2.6 s
   - **27 December: the M1’s third package (0e41fbdaa) and fourth (148a5dcb0) are in the owner’s game.** The steep wall is drawn in tiles, each with the program that fits what lies on it (`wallTiles.ts`); on held pictures here the wall in tiles and the wall drawn whole differ in at most 36 of 1.17
     million points by more than 2 of 255 on Medium and in 23 of 3.57 million on High. `steadyMedium=on`: the canvas’s own smoothing is off for every level; Low and Medium draw with two samples and take the slope from the corners, High and Ultra draw into a target of four samples and copy it once.
     The M1 rode fe9f12668 as a player gets it (Medium waves, one ride each, real FPS): Low at 30 30.0, Low at 60 59.8, Medium at 30 25.6 (the owner’s game of the evening before: 29.9, 58.9, 23.4); with `snapshotPace=once&foamPace=picture` Medium reads 28.2, and these two still wait for the owner’s
     yes. A fault of today that the M1 found and nobody has cured yet: the first of two answers of the sea that arrive between two pictures is lost, and its sounds with it (`WorkerSurfZone.ts`; its page on `claude/sea-orders`).
   - **The M1’s final report of the night (`claude/m1-30fps` 75ccafc8d, 00:43 UTC, 27 December).** fe9f12668 in Big waves, whole rides, one each, real FPS and what nine seconds in ten reach: Low at 30 29.1 / 27.5, Low at 60 56.9 / 47.0, Medium at 30 20.6 / 16.0 (the game before it: 29.0, 55.9,
     17.8); with the two words that wait for the owner Medium reads 25.5 / 17.8. The limit there is the processor: the sea’s two steps take 32 ms of a picture’s 33. The light map is right on that card too (held, at most 0.06 % of the points off by more than 2 of 255; no blocks, no bright patch at
     the wall’s foot). Where its work goes on: `docs/research/m1-30fps-2026-12-25/PICKUP.md` on that branch; first the lip’s strikes asked once for the whole body, the roller’s profile as a kernel and the crumbs in board and surfer (0.6 to 0.9 of 9.7 ms a step), then the picture made in two halves
     beside the sea’s two bodies.
   - **The night rides on 27 December:** 336 of 431 done at 00:27 UTC, 3 not finished (`top.snapwalk.w19.today` and `.face`, which belong to the resting turn; `wall3.M2`, stopped, its question answered on this computer). The runner’s own end is 08:00 UTC; it goes on where it stopped. Out of the next
     list: `top.*`, `toe.stab.now.med_s1` to `s3`, `toe.stab.new.med_s1` to `s3`.
   - **Read after the go-in (27 December):** the last third of `calmWater.ts` and all of tonight’s changes in `WaterSurface.ts`; nothing found but one comment: above `wallApart = true` it still says the switch is off and the cure is to come. Correct it with the next change to that file.
48. **New surfers, women and men** (the owner, 2026-12-24, direct in the orchestration's session; card `new-surfers`).
   - **The words:** about 17:18 UTC "pull code there most be new"; about 17:25 UTC "there is also new models that I want you to put in the game now. I also want you to using blender making the same for men. … Im trying to get this model of a women and men. … Astra tried to improve women but still
     went short. Can you do for women and men following that quility", with two models from a shop and a clay picture of each; then "if you dont have resources in this machine to start now tell me". Answered: it starts now.
   - **What came from the other computer:** `codex/female-surfers` 0f240bfe0 (six commits on main 287dcba17): both women rebuilt (hair, faces, rash guard and surf shorts, zip jacket, studio page `/character-sheet.html?studio`), described in `docs/research/female-surfers/README.md` on that branch.
     Drawing and choices only, no ride changes. Fresh settings now start in the shirt and shorts; a chosen wetsuit stays.
   - **On the owner's build:** its diff goes onto b6561fc2b without a conflict (a true merge conflicts, because main took the old tubes out by itself). Skeletons within 0.5 cm. 687 of 688 tests of the character, the drawing and the settings passed; one limit is raised from 6 to 6.2 m/s, because the
     rebuilt Look 2 swings its feet onto the board 2 % faster (6.03 against 5.90). Two turns on Big looked at in the owner's own game: hair, shirt and shorts hold. Still open before it goes in: the other tests and all four sizes; the price on the owner's Mac afterwards in a quiet window (the
     player's own surfer is always drawn in the near form, 70,000 to 74,000 triangles, twice the old one's).
   - **The new ones, at the quality of the two pictures:** two builders since 17:38 UTC (Opus 5.6, high: an implementation whose best way is open), `claude/people-bodies` and `claude/people-clothes`. First one man (surfer5's place) and one woman (surfer2's place). Same 52 bones, joints within 0.5
     cm, so every drawn movement stays; at most 60,000 triangles near and 12,000 far; clothes from a real cloth simulation; hair as a sculpted mass; everything built by script; behind `?surfers=new`. Gates: a clay picture for the owner, then colour, then the game with every movement and the price.
   - The two pictures are the measure of quality, never a pattern: own people, own clothes, and they stay out of the repository. The shop's pages don't open for us. Three free files are asked for and wait for the owner's word: Blender Studio's Human Base Meshes 1.4.1 (CC0, 50.6 MB), MPFB (43.8 MB)
     and the MakeHuman system assets (CC0, 280.7 MB).
   - **"yes download them"** (the owner, about 17:43 UTC on 24 December, to the three free files). All three are here and checked: the base meshes 50,643,039 bytes, MPFB 2.0.18 with the checksum of its page (installed in a Blender user folder of its own, the owner's Blender is untouched), the system
     assets 280,737,770 bytes and 517 files, no damaged one. Nothing else may be downloaded without asking.
   - **17:50 UTC:** the clay studio stands (one script, `compose.py`, for both builders) with today's man and woman in the pictures' kind of view. What it shows first: smooth bodies without bones or muscles, a man too long and narrow, shirt and shorts like skin, hair in strips. The page check of the
     copy with the two women is clean on all four sizes and the beach walk ("page said: nothing"), and I looked at its 22 pictures.
   - **The two rebuilt women are in the owner's game (24 December, 18:12 UTC; `claude/ride-look-legs` 72f186873 = b6561fc2b + a1dfd836a + d5680c01d + 72f186873).** 238 test files see the change; all pass after two corrections of tests, none of the game: the limit on the foot's speed when climbing on
     from the side (6 to 6.2 m/s, the new legs are a few millimetres longer), and the exact walking records of surfer1 and surfer2 (`BeachWalkGaitOff`, `BeachWalkSwitchOff`). The old bodies still give the old digests with this code. Over the same 840 pictures the new ones leave the same 32
     footprints, no part more than 1.2 cm away and none turned more than 5.6 degrees. The page check at four sizes and on the beach said nothing; both looks were ridden through two turns on Big at High and looked at. Not done yet: the settings walk, the price on this Mac (next quiet window), getting
     up and falls close up with the new hair.
   - **First state of the people from Blender (24 December, about 18:05 UTC).** Blender Studio's realistic man and woman (CC0), stretched bone by bone onto surfer5 and surfer2: 52 of 52 joints in place, their own mesh kept because wrapping today's onto it would lose form; 21,176 triangles for the
     body and 2,176 for the eyes, 0.95 MB a file without skin colour, one mesh for man and woman so the other three can be mixed. The man's shorts are four pattern pieces sewn and draped by a cloth solver in the script (9,092 triangles with the cord), the hair 11,975. Thickness from the bone at its
     most, today and new: man thigh 11.4 and 12.9 cm, trunk 19.6 and 22.4; woman 11.0 and 10.3, 15.2 and 18.9. So the five fixed numbers that keep the hands out of the body (`CLIPS.clear` in `HumanoidRig.ts`) have to be each body's own; asked for as a small JSON beside each GLB. Sent back to the
     builders in this order: bent elbows and knees at 90 to 140 degrees, necks, hands, faces; stiffer cloth with three to five long folds a leg, a straight hem, a thicker cord, a woman's hairline that begins at the temples. Then the picture for the owner, both standing and both in Compress.
   - **The first new man and woman, second state (24 December, 18:38 UTC, `claude/people-bodies`):** faces, necks and open hands accepted by the coordinator; elbows and knees bend round at 90 to 140 degrees; man about 47,500 triangles with clothes and hair, woman about 41,000. Each body has its own
     thickness numbers beside it. Open: the back (item 49), stiffer cloth, waistband and hairline, then the clay picture for the owner.
   - **Armpits, clothes and outfits (24 December, 19:10 UTC; `claude/people-bodies` 4340be4c7, `claude/people-clothes` 06c52ebaa):** from behind the armpits come to a sharp point, partly by the rig's arm roll (item 49), partly by the new bodies' own weights: the upper arm holds 21 to 37 percent of
     the chest's side 12 cm below the shoulder, and the chest wall moves in by up to 7.4 cm. Being cured: 2 cm at most, and no corner sharper than 120 degrees in the outline. Clothes and hair are ready on the settled bodies: the shorts span the gap at the back, the man's waistband lies 2 to 4 mm off
     the skin (12 over the hollow of the back), his nape hair is short, the woman's shirt spans the back; 22,068 triangles of clothes and hair on the man, 26,083 on the woman, 1.15 and 1.41 MB.
   - Decided by the coordinator, and nothing of it goes into the game before the owner's word on the clay picture: the painted suits stay as they are; men get "Board shorts" (bare chest) as one more outfit; on the new woman the new rash guard and shorts take the place of today's; the zip jacket is
     fitted later. Both builders wait for the poses with the round back.
   - **The first bodies on the round back (24 December, 19:48 UTC, `claude/people-bodies` ae56ffd3d, accepted):** ribs pulled in under the arms at most 2.7 cm on the man (11.9 before) and 1.5 on the woman, no sharp corners in seven of eight poses; the backside top turn's front arm stays a named
     miss. The clothes are being rebuilt on them, then the clay picture for the owner.
   - 2026-12-24, 20:11 UTC: the first full set of clay pictures (`claude/people-bodies` 80c0301cb) was looked at by the coordinator at full size beside the owner's two pictures and not shown yet. Good: chest, arms, hands, back, the low pose. One more pass: the feet stand 3 to 5 cm over the studio's
     board; both faces look too old and too stern for 25 to 40 (frown and forehead lines out of the shape, her upper lids lower); a bump under the right arm from behind; the shorts are drawn in between the legs and into the seat; black rings at the cuffs, the collar and one hem; a torn hairline and
     strap-like strands; folds inside the elbows, under the arms and across the waist.
   - 2026-12-24, 20:50 UTC: the bodies' three points are accepted (`claude/people-bodies` 08ebae5c4: faces about 30 and at ease, one line from armpit to waist, soles on the deck in the trim pose). In the low pose both feet stand on the ball, the rear heel 7 to 8 cm up; the game's own ride draws it
     that way for today's surfers too (within 0.04 cm of the recorded ride), so the pose stays. The clothes are being fitted to the final bodies, then the first set of pictures is made again.
   - **24 December, 20:54 UTC: gate 1's second set.** Bodies, faces, hands and feet are right (all four stand on the round back; in the low pose the balls of the feet are on the deck and the heels up, as in the recorded ride). Not shown to the owner yet, because of the shorts: a hole at the crotch
     of both pairs (a small open loop in the cloth, closed since), the waistband and the hem of the woman's shirt make a step across the spine in the low pose, the man's calf cuts through the hem, the front panel stands up to 7 cm off, the inner side of a hem is black. The waistband is to sit on the
     pelvis as one ring; six versions are compared in 14 poses. In the frontside top turn the raised thigh passes through the trunk: a fault of the pose, made anew with the back's final code.
   - **21:31 UTC, 24 December: why the waistband makes a step (measured).** At the height of the band, 8 to 11 cm beside the spine, the skin of the new man moves 76 % with the thigh and that of the new woman 66 %; the edge of the pelvis lies there, so it should stay still. A band that follows this
     skin gets the step (110 mm out of a plane in the worst pose, 11 mm with the band on the pelvis alone), and a flat band stands off the skin (5 % of its points more than 62 mm on the man, 49 mm on the woman). Decided: the cure is in the bodies' weights round the hips; the shape at rest and the
     joints stay the same. Riding upright the thighs also come through the front of the shorts (77 and 129 points, up to 30 mm); the version before had none. Limits for the shorts, in 14 poses: band at most 15 mm from the skin, one even curve across the back, no skin outside the cloth, no cut edge
     of the skin to be seen from above.
   - **22:04 UTC, 24 December: the step in the shorts came from the bodies.** 8 to 11 cm beside the spine the skin moved 76 % (man) and 66 % (woman) with the thigh. In the corrected bodies the line of the waistband steps 4 mm in the middle (56 and 51 before), 8 and 10 mm at worst (73 and 63); looked
     at: it runs evenly across the back on both. After the last measuring the clothes are fitted again (only skin at least 1 cm under the cloth in all 14 poses may be cut away), then the pictures come to the coordinator first.
   - **23:09 UTC, 24 December: the shorts fit.** The step in the waistband came from the bodies: the skin beside the spine moved with the thigh. New hip weights (`claude/people-bodies` d8c3aaf01): the thigh's share there 71 to 5 % on the man, 69 to 7 % on the woman; joints and shape at rest the same
     to the bit. The clothes are fitted anew on them (`claude/people-clothes` 304f1f3e0): step 3 to 6 mm, widest gap 12 mm at his sides, no cloth point under the skin at rest, 47,983 and 56,796 triangles with skin, clothes and hair (limit 60,000). **Rule since 22:47 UTC: the skin under the clothes
     stays whole**, near form, also in the export; under the cloth it sinks 3 to 12 mm by a small list each outfit brings along; only the far form cuts covered skin away. Looked at at full size by the coordinator: standing and low, from the front, the side, behind and above, no hole and no skin
     through the cloth. The pictures for the owner are being rendered; the frontside top turn stays out of them (a thigh passes through the trunk in that pose; it is made anew with the back's final code).
   - **23:17 UTC, 24 December: gate 1 is with the owner** (`reports/new-man-and-woman-2026-12-25.png`): today's man and woman beside the new ones, in clay, standing, low from behind, face, hand. Asked: are these the new man and woman you want? Nothing of colour, the other three surfers or the game
     is started before the answer. Files: bodies `claude/people-bodies` 00f0dc0b3, clothes `claude/people-clothes` 304f1f3e0.
   - **The owner's yes, 24 December, about 23:50 UTC.** To "are these the new man and woman you want? Yes, or tell me what to change": "yes its fine". Bodies, faces, hair shape and the cut of the clothes are settled; a later change of form that can be seen needs a new picture. **Gate 2 runs since
     23:55 UTC:** both people in colour, dry and wet, drawn by the game's own code in the studio page behind `?surfers=new`, beside today's two. Outfits: the painted suits stay, the man gets "Board shorts" as one more, on the new woman the new shirt and shorts take the place of today's row. Then the
     other three surfers, every movement, the price, and the owner's word before anything goes into the game.
   - **00:30 UTC, 25 December, the first new man and woman drawn by the game's own page** (`claude/people-bodies` 48d0f8b2c, clothes `claude/people-clothes` 4af87d9cd), still in plain colours: sizes, shadows and the wet film work, heads, hands and feet stand where today's do, no skin comes through
     the cloth in these views. To cure: a short dark line at the middle of the man's belly; the woman's wet shorts shine like rubber. Next: skin, hair and cloth in colour, drawn with the round back on.
   - **25 December, 00:33 UTC, the first colours** (skin, eyes, hair, cloth, dry and wet, drawn by the game's page): at playing size clearly better than today's two. One round of repairs runs before the owner sees them: his beard is a hard dark patch, wet skin shines like oil, a pale edge at the
     hairline, two brown stains on her face, his eyes too bright, wet cloth like a wetsuit.
   - **The two women in the owner's game, looked at closely** (getting up, a hard turn, three falls, 92 pictures each, with and without the round back): no hole, no broken or missing hand or foot. Faults, all of them also there without the round back: under water the hair turns pale grey; the back
     hem of the top stands off as a dark slot when the surfer is bent low; the leg edge of Look 1's shorts is ragged close up; Look 2's hair stands out in thin spikes in one fall; 2.4 s after a fall over the tip the board passes through the trunk. The pale hair gets its cause and a cure in the
     game's code; the board through the trunk goes to the round of the fall; the rest ends when the new surfers take their place.
   - **25 December, 01:08 UTC: round 1 of the colours, skin done** (`claude/people-bodies` bf791ce38): stubble with a soft edge, the stains on her face gone, calmer eyes, wet skin with less shine, straight hems on the painted suits again. Found by enlarging the faces: the nostrils are lit inside and
     dark at the rim, so they read as drops, and a pale line shows between her lips; both go into the same export as the hair and cloth. The game's code of the new surfers is read up to 5039b570a and sound. Two points for later: the stubble goes by darkness and needs a mask of its own before a
     dark-skinned surfer is made; the new faces have a neutral mouth, the smile shows only in the menu's preview and comes with the next gate.
   - **25 December, 03:09 UTC: gate 2, the first pictures in colour.** Riding low the new man and woman look far better than today's two. Close up four faults were named: the hairline stands like a strip of fur, dark holes at his left temple and hers, a sharp line of light down the middle of his
     belly, and the halves of his shorts don't meet at the crotch. The belly is cured (`claude/people-bodies` 5039b570a: the baked surface now brings its own frame along; looked at dry, wet and under the painted suits). In work: hairline, temples, shorts; nostrils and lips painted by how much light
     reaches them.
   - **Why hair turns pale grey under water, in today's game too:** the water in front of the surfer reads the hair's plain white, because the strands get their colour only in their own program. One line cures it (`claude/people-clothes` 4a912d7c5, a commit of its own, without a switch). It is the
     one named exception to "nothing changes without the switch" and goes into the game only after the owner's yes.
   - **25 December, 03:20 UTC:** the man's belly is accepted (dry, wet and under the painted suits: no line). The cure for hair that turns pale grey under water (`4a912d7c5`) rides along with the bodies' export as a commit of its own, the one named exception to "the same without the switch". For the
     first dark-skinned surfer the stubble needs a mask of its own: today it is told by darkness.
   - **25 December, 04:34 UTC: the faces.** Enlarged, the first coloured faces had a mouth like a slot, skin-coloured lips and lashes that broke into dots. Now the mouth is closed along its whole line, the lips are muted on him and natural rose on her, the lashes are one dark line with hairs that
     fade under a pixel (`claude/people-bodies` f1504f6ad). The forms the owner said yes to are unchanged. The test page had never told the body what the player holds, so every earlier picture of the low turn showed the older poses; it does now. Left for the last join: skin through the shorts in the
     deepest crouch, short hairs at the hairline that are too light, a speck at the corners of her mouth.
   - **25 December, 06:06 UTC: the colours are with the owner, as two pictures and one question** (`claude/people-bodies` 662ceadab, the clothes' 4d3ad85a8 merged; 3.55 and 3.87 MB). Two faults showed only in the final joined pictures, enlarged. Golden dots at the hairline: the hair's part cover had
     been written into the canvas, so the saved picture itself was see-through there (38,178 pixels in one face) and the page behind shone through. The new hair's material now replaces the colour and fills the cover up to one. A speck of skin at her armpit: a hole of about 47 by 18 mm on each side
     where the shirt's panels meet, sewn up.
   - **Checked and not checked:** types clean, 346 tests, and without `surfers=new` the character pages are the same as the owner's build. Not checked: the full suite, the game itself, the price. **Left:** a small patch of skin in an older deep crouch, spots on him in the frontside top turn, short
     hairs at her temple like small teeth, a jagged edge in front of his ear, the far form's lips up to 2.4 mm apart, neutral mouths. After the owner's yes: the other three surfers, every movement in both stances, the price, then their word for the game.
   - **25 December, 06:12 UTC: the owner said "Yes, like this" to the new man and woman in colour.** Forms, faces, hair and clothes of these two are settled: a visible change needs a new picture and a new yes. Not yet a word for the game. Ordered: both in every movement of the game from recorded
     rides, Regular and Goofy, with a table of faults, the price and the full suite; then the other three surfers, each keeping who that surfer is today (skin tone, kind of hair, build, age), as one sheet; then the smile for the menu.
   - **25 December, 10:08 UTC, the third step so far** (`claude/people-bodies` 9dbe609e6, all behind `?surfers=new`). The new man is through every movement: over 320 moments no skin shows through his shorts while he rides or walks, a little is left in the run, climbing on and the dive under a wave,
     and at 2 m nothing is seen in 25 moments. A new rule for the thighs (`turnOver`) ended thighs turned over 70 degrees while climbing on (1,893 pictures to 35) and knees bent sideways (583 to 8). The new woman's cover gets its last repair at the collar and between the thighs. For all five: a dark
     liner closes the leg openings from inside. The faces of the other three are made; two went back with the coordinator's remarks: the first woman needs her own warm skin, freckles, full lips and soft hairline, the third man his longer loose hair (the fringe looked cut from paper). The second man
     is right. The price is still to be measured. Nothing new for the owner before all three stand on one sheet.
   - **What the new two cost** (quiet machine, 25 December, 14:40 to 14:48 UTC, today and new in turn, two readings each; lines: 0.2 ms a picture, no size lost, 1 s of loading). The man: 0.40 and 0.40 ms today, 0.35 and 0.25 new; same size kept, 60 pictures a second, same loading time: all three
     hold. The woman: the new one costs 0.33 and 0.20 ms in all; today's reads below zero both times, a fault of the reading, so the difference can't be told; same size kept; she loads as today but for the first page of the whole run (3.9 s, a cold browser). She is read once more in the next quiet
     window, with a cold page thrown away first.
   - **Gate 3, report A (25 December, 17:12 UTC; `claude/people-bodies` 537fc7ea7): the new man and woman hold in riding, getting up, walking and running**, with either foot in front; whole suite 5,628 passed, 0 failed. Not yet: thin open seams in his shorts from 12 m on (far form, being closed);
     under water their shorts tear in the falls after the low turn and the Crouch turn, in the duck dive and in climbing on, at 2 m with the sea taken away (the thigh is twisted 76 to 135 degrees there; the new fall and way back replace those poses, the duck dive needs its own). Nothing of them in
     the sea goes to the owner before the colour of wet skin is settled (item 46).
   - **25 December, 18:55 UTC: the other three in colour are ready** (`claude/people-bodies` 63bfae67f, all five files anew with the last far shorts; the clothes' builder is finished, `claude/people-clothes` 52d9742a1). One sheet, today above and new below, looked at enlarged (faces, hairlines,
     hems, low pose) and shown to the owner with the question whether these are the three they want. Still to do before the question for the game: the join with the owner's build e150d832e, the whole suite once on that join, other suit colours on the three, a deep crouch in the far form, hair in
     motion, the new woman's repeated reading, the duck dive's redraw (46), the colour of wet skin and of skin under water.
   - **25 December, 19:06 UTC: the owner said "Yes, like this" to the other three in colour** (surfer1, surfer3, surfer4; `claude/people-bodies` 63bfae67f, the sheet of 18:59 UTC). The look of all five new surfers is settled; it is not yet a word for the game. That question comes once, for all five
     together, after the list above.
   - **25 December, 19:07 UTC: the owner says "Yes, like this" to the other three.** The look of all five new surfers is settled. Joined with e150d832e without a conflict: `claude/people-bodies` 2ea3e7668. Still to do before one question for all five: the last five looks, the whole suite on the
     join, the new woman's repeated price, the duck dive, the colour of wet skin.
   - **25 December, 20:20 UTC:** the last looks hold (other colours, the deep crouch in the far form, the hair in a turn), and the game's code (`claude/people-bodies` 2ea3e7668, joined with e150d832e) is read whole: sound. Found: the menu offers the two women a zip jacket too, and on the new ones it
     was only painted on the skin. A real one is being made from the rash guard's cloth. Check every outfit the menu offers. Then: the wet look joined, the step at the waterline, a sharp bright fold in the armpit when the arm reaches forward (swimming, paddling), their falls with the new fall, the
     whole suite once, the new woman's price read again, and one question for all five.
   - **25 December, 22:50 UTC: a real zip jacket for the two women** (`claude/people-clothes` 135bacc1a; files of their own, loaded only when worn). Still to do before the one question for all five: the join with the wet skin (`claude/wet-skin` cfae7ef58), two proposals against the pale look, the
     armpit's fold, the recorded falls with the new fall, the whole suite, her price in a quiet window.
   - **Joined with the build of 26 December** (`claude/people-bodies` 409b14bbe, 18:50 UTC): the steep wall’s game, the zip jacket, the wet look (off). Skin that looks down no longer mirrors the bright sky (a white band in the armpit and under the chin; e2a9a4a74, only with `?surfers=new`). Seen in
     the game on the Canyon: beach, paddling, riding, wet after a fall, all five. Decided by the coordinator: the skin keeps its own colour under water (it stepped from bright to brown at the waterline), only for the new five. Then the join with the next version, pictures, the whole suite, the
     price, and one question to the owner.
   - **21:36 UTC, 26 December: the men’s hands lie on their thighs while they sit** (`claude/people-bodies` e910cea78): 0.8 cm in to 1.3 cm off the skin on all 20 pairs of body and outfit. In the water after a fall the new people make 16 % more fast steps (over 15 cm in a picture) than today’s: the
     legs go round with the hips. Left as it is. *The gap at the men’s waistband was no fault:* the pale strip is the band’s outside, light by design, drawn shifted and duller under the water’s surface; the band lies on the skin as it is sewn, at most 1.0 cm off it at the back, 1.2 at the sides and
     1.4 over the hollow of the spine, sitting, crouched, lying and climbing on (`src/scene/character/waistband.test.ts`). The sitting palm touches the thigh and stands tilted 45 to 58 degrees, like today’s surfers’ (41 to 52); left as it is. **The branch is ready at 241b36492** (22:05 UTC; the game
     of 21:32 UTC merged; 1,292 tests in 90 files pass, all of it read). Left: the whole suite once on the version after the four beaches, the price in a quiet window, then one question to the owner for all five.
   - **27 December, 00:41 UTC: the five new surfers are in the owner’s game and in `main`** (`?surfers=new`), jackets for the two women included. Known and left: after a fall the feet take 16 % more fast steps in the water; limbs go through the board while climbing on; a hand goes through the leg as
     the surfer leaves the sit; cloth changes colour at the waterline (agreed); a faint grey edge under surfer 3’s chin.
49. **A human back** (the owner, 2026-12-24, about 18:25 UTC, direct in the orchestration's session; card `round-back`).
   - **The words:** "surfer back posture is not accurate to human anatomy. This image gives a better look from behind", with our clay man and woman in Compress from behind and a shop's crouched surfer from behind. The second picture is the measure, never a pattern, and stays out of the repository.
   - **The cause, measured (18:33 UTC):** the rig (`src/scene/rig/HumanoidRig.ts`, `capture` for hips, spine and neck, `orientSpine`) takes each bone's line from joint to joint and lays them on one straight line. The three men's joints stand on a curve at rest (lines tilted +7, -11, -24, +17, +12
     degrees), so in every phase, since the rig's first commit 3462ae392, their lower back is bent 18 and 13 degrees forward and their upper back 38 to 50 backwards. The two women's joints are nearly straight: a flat back, and a neck 19 to 22 back.
   - **Two more faults in the same place:** the back hardly rounds, because `clipsTrunk` counts only what the drawn trunk adds to the ride's own lean; and the head's joint alone does the whole look, up to 77 degrees of twist, while the neck gives none.
   - **Proven by a throwaway trial:** with the trunk's own line at rest taken for all five bones, the false bends go to zero in the ten poses, man and woman. A first round back on top looks human; the picture went to the owner at 18:36 UTC.
   - **The order (18:36 UTC, the movements' builder, Opus 5.6 at xhigh):** `claude/round-back` from the owner's build 72f186873, switch `?backShape=human`, off by default, drawn body only. A: the body's own curve in every phase. B: a round back by the fold between trunk and thighs, its law chosen
     after reading the curve in the clips. C: neck and head share the look. Limits for the whole back and the neck are tested over all poses, five bodies and 40 recorded rides. It goes into the game only after a picture and the owner's word.
   - **What waits for it:** the strip of the resting shape (item 35), the new surfers' clay picture (item 48), the drawn getting up of the living body (item 39) is looked at once more with it.
   - **The studio's poses were not the owner's:** the stance recipes carry no held keys, so the movements from the clips are missing in them; new poses come from recorded rides.
   - **The first proper pictures (24 December, 19:06 UTC, `?backShape=human`, not committed yet):** man and woman, riding straight, low toward the toes, toward the heels, low and straight, and in the cutback, from behind, half behind and from the side. The back is round from the hips to the neck
     where today is a flat board with a dent. Accepted by the coordinator as the direction. Ten minutes later the builder found its own fault: a stored point was overwritten, so the body counted as more folded than it is and the back came out too round (the whole bend, man: riding straight 45
     degrees, now 7; low toward the wave 40, now 33; low away from it 21, now 18; low and straight 47, now 39; cutback 36, now 25). None of it had gone to the owner. The pictures are drawn again.
   - **The law behind it:** the back's bend is 0.57 of the fold between trunk and thighs past 46 degrees, within 7 degrees (one standard deviation), from sixteen side views of clips 42, 52, 53 and 54, folded 66 to 143 degrees; 55, 30 and 15 percent of it at the three joints from below. Riding
     straight (57 degrees) lies just under the range that was read, so two or three stills of surfers going straight are read to check it.
   - **The upper arm's roll (found by the builder of the new bodies, 24 December, about 18:50 UTC):** the rig turns the upper arm about its own length by up to 171 degrees (rear arm, low toward the wave: man 171, woman 158; front arm 93 and 114), where a shoulder turns about 90 each way. Seen from
     behind, that twists the armpit into a point. Order: `?armRoll=human`, a switch of its own, drawn only, right after the back: the hand stays where it is to the millimetre, the elbow's side is chosen so that the shoulder stays within 90, the forearm takes the rest. The arms and hands as the owner
     approved them on 23 December stay the measure.
   - **With the owner since 19:22 UTC, 24 December:** two sheets of the corrected back, low toward the wave and riding straight, man and woman, from behind and from the side, today above and new below. The question: shall it go into their game once it has passed its checks. With a yes no second
     question follows; the coordinator looks at a strip of a real ride first.
   - **Two corrections (24 December, 19:25 UTC).** (1) The law was too flat for riding straight: it had no reading under a fold of 66 degrees. Eight more side views of clip 52 were read; the three where the surfer goes straight are folded 61, 62 and 66 degrees and their back bends 28, 40 and 25.
     With all 20 riding readings of four clips the back bends 0.37 of the fold, spread 9 degrees. Man, before and now: riding straight 7, now 19; low toward the wave 33, now 36; low away 18, now 27; low and straight 39, now 41; cutback 25, now 31. The owner's second sheet of 19:22 UTC showed the
     flatter one and is replaced by a new one. (2) The upper arm's roll is no fault of riding: in 21 recordings with the clips' movements on, the arms are past 90 degrees in 0.3 to 0.4 percent of the pictures while standing (front arm; rear at most 0.1), and in 19 to 29 percent in falls. The 171
     degrees came from the studio's old poses, taken from the stance recipes without the keys held. `?armRoll=human` is not built; the limit goes to the builder of the fall, and the studio's poses come from recorded rides from now on.
   - **Committed (24 December, 19:29 UTC): `?backShape=human`, off by default (`claude/round-back` e1268c09c, on 72f186873).** The parts: `src/scene/rig/backShape.ts` (the law and the limits), `HumanoidRig.ts` (`shapeBack`, `roundBack`, `shareLook`), `stanceBlend.ts`. The back bends 0.37 of the fold
     between trunk and thighs, neck and head take half each of the look. Being checked: 85 recorded rides with each of the five bodies (paddling, getting up, riding, falling, climbing on), limits for every joint, today beside new. Then a strip of one real ride. The question whether it goes into the
     game is with the owner since 19:26 UTC.
   - **For the new surfers** 32 poses with this back were taken from recorded rides with the owner's keys (eight poses, two bodies, both stances). The new bodies' armpits are judged on these, no longer on the old studio poses.
   - **The owner's word (24 December, 19:44 UTC): "Yes, put it in"**, to the question "Shall this new back go into your game once it has passed its checks?". No second question. Address `&backShape=human`, no row in the settings: it is a cure. The water round the board goes in before it, alone.
   - **The first commit does not pass (e1268c09c, 19:46 UTC, 85 recorded rides with each of the five bodies):** in the landing the trunk's line is up to 15 to 23 degrees off today's for the men and 6 for the women, the neck up to 17 cm; hands that touch the water move by up to 12 and 14.5 cm. The
     chest turned past 40 degrees over the hips is not new (244 pictures of 22,722 today). In work: today's back is laid first and the round one over it, so that line, neck and hands have their places to go back to; past 40 degrees the hips turn along. Limits: hands on the body, deck or rail within
     1 cm of today's place; hands in the water 2 cm in height and 5 cm along it; the line in the landing within 5 degrees, the neck within 5 cm; if need be the round back comes in only after the hands have left the deck. The strip of a real ride (man and woman, the game's camera) was looked at and
     is fine while riding.
   - **What the second version has to keep (24 December, 19:45 to 20:02 UTC):** while landing the trunk's line within 5 degrees of today's and the neck within 5 cm; hands on the body, the deck or a rail within 1 cm, hands in the water within 2 cm in height and 5 cm along; no jump worse than today at
     60, 30 and 20 pictures a second; the look within 10 degrees of today's from half a second before the pop-up to half a second after the stand, so the neck may bend back 80 degrees (eased from 65) in place of 60, where today's reaches 92; while getting up the back takes 0.21 of the fold in place
     of 0.37, the 17 degrees the clips have there, and goes over to 0.37 in the half second after the stand; past about 120 degrees of a hip the pelvis tucks in and the lowest joint of the back takes the rest (the frontside top turn bends the front hip 139 to 146 degrees).
   - 2026-12-24, 20:07 UTC: two more limits for the second version. The neck may bend back 80 degrees (65 before), because with 60 the look fell to the board while getting up. The hip closes to about 120 degrees at most, softly from 110; past that the pelvis tucks in and the lowest back joint takes
     the rest. In the way up this limit wins over the flat back: there the back may round to about 26 degrees, everywhere else in the way up it has about 17, and it goes over to the riding rule in the half second after the stand. Measured by its builder: turn at the top of clip 53's ride at 3.75 s,
     front and rear thigh, the man 136 and 104 degrees today, 123 and 90 new; the woman 138 and 110 today, 123 and 95 new. No published number for how far a neck bends back could be read; the 80 rests on the picture the owner accepted.
   - **24 December: the second version, checked on five bodies with 115 rides each** (today to new). Landing: trunk line within 1.8 degrees, neck within 2.7 cm. Hands in the water while standing: worst 2.9 cm. The back's joints outside their range while riding, landing and pushing up: none left (the
     men's upper back past 10 degrees backwards in 25,662 pictures today). Thighs past 125 degrees while standing: 59 to 10, 649 to 267, 936 to 290, 88 to 12, 39 to 9 pictures (surfers 5, 2, 1, 3, 4). Off: the same to the bit in 1,038 recorded pieces. Price 0.037 ms more a surfer and picture.
   - **What still fails (21:06 UTC): jumps at 60 pictures a second while standing.** Elbows, before the cure 3 to 27, 13 to 31, 9 to 24, 3 to 26, 5 to 22; after it 3 to 5, 13 to 18, 9 to 21, 3 to 19, 5 to 5 (surfers 5, 2, 1, 3, 4). Hands of the two women 21 to 31 and 17 to 31. Cause of the elbows:
     the arm taken over from the push was measured from the round back's shoulder instead of the straight one's, so it began a little bent and came straight within 0.08 s; near straight a centimetre at the shoulder moves the elbow by many. The rest is looked for by cause, not smoothed. Accepted
     limits: a hand on the deck 1.5 cm along it and 1 cm in height, the hip in the push 1 degree over.
   - **21:31 UTC, 24 December: the elbow that jumps has two causes, both cured in the code, the count to come.** (1) The arm taken over from the push was measured from the round back's shoulder. (2) Putting the hand down on the deck reads the elbow's side from the drawn arm; when that arm is all but
     straight the smoothing can leave the elbow on the wrong side, and it went over by 14 to 17 cm in one picture, 0.10 to 0.12 s after the stand. It now keeps the side the solve gave it. Judged by: on our own recorded rides, five bodies, no more jumps of elbows and hands than today at 60, 30 and 20
     pictures a second, no body more than 3 over today.
   - **21:43 UTC, 24 December: the second version's hands and elbows are cured where the surfer rides.** Events in which a hand or an elbow jumps, 115 rides with each of five bodies, falls left out, today > new: at 60 pictures a second 267 > 252, at 30 505 > 457, at 20 867 > 830 (one body 210 > 215,
     accepted). The cause of the last one: an arm moved clear of a leg to a point past its own reach snapped straight in one picture; an arm now comes near to straight softly there too. Falls: 1970 > 2123, 2877 > 3192, 3287 > 3634 (8 to 11 % more; allowed are 10 % and no larger step): one try, a
     falling hand that touches nothing goes with its shoulder. The replayed turn of clip 54 (38 > 66 at 60) does not hold the back up: no ride in the game reaches it yet. Then: off to the bit, tests, strips, commit, the newest build of the owner.
   - **22:15 UTC, 24 December: the second version is finished; code read whole, pictures looked at by the coordinator** (the same real ride and a landing for a man and a woman, a fall). In falls, with a falling hand that goes with its shoulder: 8.1, 7.9 and 8.5 % more events than today at 60, 30 and
     20 pictures a second, the largest step at 60 smaller (40.8 > 38.2 cm): inside the rule (10 %, no larger step). Its own 69 tests pass. A trial join on the owner's build has clean types; 222 test files, the comparison rides and the pages run. It goes into the owner's game when they pass, without
     another question.
   - **22:27 UTC, 24 December, CORRECTION by the coordinator: the 2,533 tests called passed ran with the new back switched OFF.** They show that nothing else changes, not that the back passes. With it ON 56 of 754 rig and beach tests fail; 40 only because the copy forces the switch, 16 are real. To
     be explained and cured where they are faults: another player's surfer getting up (69 numbers), the head's look into the turn and its lead over the chest (without the clips), the upper body 1.9 degrees outside in the turn where 1 is allowed (without the clips). The rest are within 2 degrees or 3
     cm of their limits and are measured first. The owner was told at once: not ready, no time given. **Rule from it: whatever goes into the game switched on is tested with the switch ON as well, and every report says in which state a test ran.**
   - **22:35 UTC, 24 December:** the trial join with the puffs' cure (a603be5a2) runs clean in the game with the back on (four sizes and the walk 0.994 to 1.001 of real time, 78 settings, no page error), and the comparison rides are the same in 444 of 444 and 1,727 of 1,727 lines: the back changes
     nothing in the ride.
   - **22:52 UTC, 24 December: the 16 tests that fail with the switch on, and what was decided.** Two real faults, two cures: (a) the trunk leaned up to 1.6 degrees forward to keep the neck's place, which put it up to 2.1 degrees further out in heel turns: the lean is 0.7 now (0 of 2,561 pictures
     more than 1 degree further out, neck at most 2.7 cm from its place, hips 2.2); (b) the neck's new limits took the look into heel turns away when the clips' movements are off (25.7 to 4.1 degrees off the nose): the limits hold only while those movements are on, and fade over 0.6 s when the row
     is turned. Checked on 37 heel and 40 toe turns: without the clips 25.7 and 41.7 degrees as today; with them 346 rides the same to the bit as before the change.
   - **Named, not cured,** each with its reason in the branch's README: another player's surfer differs by 5.6e-17 m; the row turned in the middle of a getting up lets one wrist turn 112 degrees in a picture (the trial that held the old hand only moved the jump); a hand in a fall 27.1 cm in place of
     24.6; a knee up to 10 degrees straighter in 15 % of one man's pictures, never past 160. The head's lead over the chest is measured by the shoulders' line (heels 0.167 s, today 0.167); by the chest's facing it reads 0.100 in place of 0.150, and nine traced turns of real surfers read 0.01 to 0.34
     s, middle 0.05.
   - **23:39 UTC, 24 December: a third real fault of the round back is found and cured, only with the clips' movements off.** With both hands out of reach the older movement bends the trunk to the hand that is further away, measured from the shoulders as the last picture left them; the round back
     left the collarbones a centimetre elsewhere and the other hand won: the trunk up to 32 degrees further to the nose for half a second (612 of 15,380 pictures over 2 degrees on surfer5, 487 on surfer2). Now the next picture finds the collarbones as the straight back would have left them
     (`straightCollar`): 2.2 degrees at most as the ride has the trunk, 26 and 32 pictures over 2; with the clips on the same to the bit (346 rides). Read by the coordinator and allowed. Then the long counts, both switch states of the tests, the commit.
   - **23:55 UTC, 24 December, the final version's count** (five bodies, 115 rides each, today and new). Riding, hands and elbows over their limit: 267 and 242 at 60 pictures a second, 505 and 467 at 30, 867 and 852 at 20. Falls: 1970 and 2126, 2877 and 3088, 3287 and 3586 (7.9, 7.3 and 9.1 % more;
     the limit was 10). Switch off: the same to the bit on 1,038 of 1,038 rides, 758 of 758 rig and beach tests. **A named difference:** with the clips' movements off, the two drawn trunks are more than 3 degrees apart in 1,127 of 76,900 pictures after the smoothing; per body the furthest either
     leaves its ride is 143 to 147 degrees today and 144 to 148 new (the same picture of the same roundhouse), the longest stretch over 3 degrees 0.53 to 0.57 s today and 0.47 to 0.48 s new. Open before the commit: one hand in one fall that jumps 185 cm in one picture at 20 pictures a second (40
     today), and the tests with the switch on.
   - **00:23 UTC, 25 December: THE ROUND BACK IS IN THE OWNER'S GAME**, at their "Yes, put it in" of 24 December, 19:44 UTC. The build is `claude/ride-look-legs` e1f6fa2df = 4811a4f2b + `claude/round-back` 542fb91b2 + `claude/board-mist` dd2ba26c2 (the puffs' cure, item 42); the address gets
     `&backShape=human` at its end, 51 switches; no row in the settings; main is not asked. **Checked on exactly this join:** types clean, 12 test files with 175 tests, the four sizes, the walk and Medium graphics in the page, the walk through the settings; on the back's own commit the rig and beach
     tests 758 of 758 with the switch off and 702 of 758 with it on (46 only check that no switch is set, 6 ran out of time on a full machine, 4 named). Not run again: the 223 test files that see the change and the 2,171 lines of comparison rides, which passed on the trial join a603be5a2; since then
     only the drawing of the back changed. The table of limits and the named differences are in `docs/research/new-rider/human-movement/README.md` on `claude/human-moves` (ca0d882a7).
   - **00:10 UTC, 25 December, the skin against the deck while getting up, as it is in the owner's game** (24 way-ups on 4 waves, surfers 1 and 3, both backs): no part goes more than 0.3 cm deeper with the round back, the chest 1.6 cm less. **A fault that was there before:** the feet dip into the
     deck as they land, 2.2 cm in the middle on surfer1 and 4.3 on surfer3, 11.8 on one start, for 0.1 to 0.2 s around 0.9 s after the pop. The ankle does it: the foot comes down with the toes pointing at the deck. For the movements' builder, after the resting pose. The full count on five bodies
     follows.
50. **The hand in the wave at the sharp turn: clip 55** (the owner, 2026-12-25, about 12:55 UTC, direct in the orchestration's session; card `steep-turn`).
   - The owner's words: "this video has a nice visual explanation of a game mechanic i want in game. the sharp turns and puts the arm in the water to help sharp and reduce speed and probably to improve balance. This is that action with stance I wanted."
   - **Read by three** ([clip 55](https://github.com/vice7770/surfing-game/blob/claude/video-ref-55/docs/research/new-rider/3.9/video-ref-55-the-hand-in-the-wave.md), `claude/video-ref-55` 0d4156b6f). One hard turn at the top, the right foot forward, the back to the wave, as on our Canyon. The board's edge starts the turn, the rear hand
     goes in 0.15 to 0.3 s later, stays in for about half a second, to about half the forearm, and looks light. Whether it sharpens, slows or steadies can't be read from the clip. **The board stands only about 37 degrees up in the picture** (clips 51, 53, 54: 60 to 80): the turn is begun lower and earlier.
   - **In the game (0e655c22f):** L1 is another hand, it goes to the side where the water stands higher. In the first 1.5 s of a turn it changes nothing (a Medium and a Big sea, 24 surfers, R2, L2 or nothing held). On the Big sea, L1 held on with R2 for the whole ride brings 8 of 9 down by 5 s, 4 without it: about 4.5 s after the stand it takes 75 to 290 N and
     throws the surfer (one sea, three waves; not a finding yet). The nose comes 21 degrees up at most on today's waves and 26 on the Canyon's own steep part, in rides that go on for two seconds (1,103 and 915 rides, none aimed at the top).
   - **Order 19 (`claude/hand-top`, bench only, since 13:22 UTC):** on the steep test wave the turn begun early (30 to 40 degrees of nose, loaded feet) and late (60, light feet), with and without the hand, with a player's plain hands and with the learned movement. Pass: 10 of 30 fresh starts at the full spread come round, land and are up two seconds later (1 of 30 today).
   - **The action it belongs to is the one settled on 17 December** (item 22, movement gaps section 5): the weight on the back foot, X, one second at most. The hand should come along by itself. No new question to the owner before the bench has answered.
   - **Order 19, step 1, 14:03 UTC, 25 December: on paper the hand doesn't help this turn** (`claude/hand-top` 1c656898f, `docs/research/stability/vertical-turn/README.md`, last section; the signs worked out a second time by the coordinator from the stored rows). The clip's hand was put beside
     stored rides, with the game's own law for water on a hand; nothing of it went back into the rides, so this is worked out, not ridden. Slower: yes, by 1.0 to 1.2 m/s in the steep turns and 0.4 in the early ones. Sharper: no, it holds the nose back until about half a second after the top.
     Steadier: no, in the light moment it pushes the surfer over the hand, the way they fall already (-29 N m s where +35 are missing; a third or more the right way in 7 of 163 rides). The size of the push was as guessed (250 to 286 N), its direction isn't: the board runs along the wave with its
     inside edge first, so the water pushes the hand back toward the board, not up. No switch was built. The hand stays closed as a help for this turn; it can still be drawn, or used as a brake.
   - **Part 2, ordered 14:05 UTC: the early turn without the hand** (scratch `handtop/ORDER-2.md`, bench only): begun with the nose 30 to 40 degrees up and loaded feet, as in clip 55, and from 20 to 28 degrees, what the Canyon gives today. Only what a player can do on the controller, with and
     without X (`backFoot=press`). Nobody had tried it: the searches asked for 45 degrees or more. Pass: 110 degrees round in 0.8 s and up two seconds later in 10 of 30 fresh starts at the full spread, or in 20 of 30 at 35 % and 5 of 30 when begun 0.05 s early or late. **A warning for the numbers so
     far:** the surfer who can't fall comes round 100 degrees or more in 340 stored early turns, but the body's middle is then under the plane of the water at the board (0.1 s after the highest nose in 78 of 80 rides, by 13 cm in the middle). They prove less than they sound.
   - **Order 19, part 2, 16:23 UTC, 25 December: the early turn with the hands of a player, no, from no height of the nose** (`claude/hand-top` 0e3ba0243, `docs/research/stability/vertical-turn/README.md`, last section, every row in `early-turn.json`; accepted, the table added up again by the
     coordinator: 276 rows, 8,280 starts, none came round 110 degrees). Nose at 20 to 28, 30 to 40 and 45 to 50 degrees, both ways round, on time and 0.05 s early or late, at 35 % and full spread, with and without X; 0.1 to 0.5 s earlier too. The furthest is 77 degrees in 0.8 s.
   - **The cause: the body is laid over too late.** Against the same start without the stick, the stick adds 6 to 7 degrees of lean after 0.3 s and 12 to 14 after 0.6 s, and the board first goes 3 to 4 degrees the wrong way. By 0.4 s the feet are light. First limit: with the back to the wave the
     feet at the edge of the sole after 0.1 s (227 of 240 rides), with the chest to it light feet (138 of 309). X does next to nothing at that moment (0 cm in the middle ride, of its 15): its rule holds it back with the nose over the water's slope, over 7 m/s, and while the body leans away from the
     stick.
   - **A correction to the warning above:** the middle of the surfer who can't fall is NOT in the water. It is clear by 0.43 to 0.52 m in the early turns (327 rides); the other count came from a hand put in the wrong place. So those 340 early turns stand: a body can do it. The hand on paper,
     corrected: -46 / -32 / -8 N m s against 35 missing, a third or more the right way in 8 of 163 rides; the finding is the same.
   - **Decided (coordinator, 16:28 UTC): no further round of this turn for now.** First its cause, which probably also holds back the everyday first turn (25 to 38 degrees of nose after 0.96 s, the clips 90): order 20, on paper from stored rides, by the surfer track
     (`docs/research/stability/lean-in-time/README.md`, to come): how fast the body is laid over in each stance, how far that is from what a body can do, where it is lost, and one proposal or none. After that the turn needs a movement of its own on X, shoulders and hips before the lean.
51. **The splash as a closed wall: clip 56** (the owner, 2026-12-25, about 19:15 UTC, direct in the orchestration's session; card `board-splash`).
   - The owner's words: "analize this video also https://www.youtube.com/shorts/TA_qHCMLrr0?feature=share how is the water splash behaving, do you think we can have this".
   - Read by two readers apart from each other (document on `claude/video-ref-56`). 24 pictures a second, slowed about 4.5 to 5 times (3.5 to 6 possible), one hard turn at the top. The wall in real seconds after the first drop: 0.2 s 1.0 to 1.1 m high; 0.4 s 1.3 m, two thirds of its height closed,
     it begins to bend over; 0.6 s 1.3 to 1.7 m, a closed arch at least 2 m long; 0.7 s its rim breaks into drops; 1.3 s all down. No air under its foot. Never pure white (about 170 to 215). It stays where it was thrown; the arch is the board's own track.
   - What stays on the wave is less sure: one reader sees flecks and lace that thin from two thirds to a quarter white within 0.6 s, the other could not tell them from the wave's own white. The open side was clean before the turn, so most likely it is the splash's.
   - Answered to the owner 19:24 UTC: the water, yes; the turn that throws it, not yet. Ours is lower, tears into grains too soon and stands clear of the water. Order to the splash's builder 19:27 UTC (`ORDER-clip56.md` in the scratch folder): first a driven board on the clip's path and what the law
     gives, then the look, then a rough price; the film for the owner after that.
   - **L1 held with R2 on Big, a second sea** (`handtest`): down by 5 s without the hand 16, with it held all the time 22 of 27 (first sea 4 and 8 of 9, second 12 and 14 of 18); only four waves stand behind the lost rides, each about a second shorter. Held for 0.3 s only: 16 and 16. A lead, no
     finding; no tip to the owner from it.
   - **19:45 UTC, the driven board: the law gives the clip's height without a change.** 45° face, 165° round in 0.65 s, 6.5 m/s falling to 5.5, 2.5 body weights asked for: 1.0 m at 0.2 s, 1.5 m at 0.4 s, 1.4 to 2.0 m at 0.6 s, all down at 1.5 s, 4.3 m long, 221 kg in all. It depends on how far the
     board travels sideways of its nose: arriving 25° off straight up the face gives 1.5 m, 15° 1.8 m, 40° only 0.56 m, and the clip does not show the way. So the water is there and the LOOK is the work: a closed wall in place of grains. The price is read after the new look.
   - **A trap for picture comparisons:** the game of e150d832e does not repeat its own pictures exactly. The same ride filmed twice comes out in two forms: 14 to 273 of 312 pictures differ, by 1 to 17 grey levels on at most 0.04 % of the points from the game's camera, at the far right edge. A branch
     has to match one of the forms; the cause is not looked for.
   - **04:17 UTC, 26 December.** The splash’s look after clip 56 is accepted (5cde42d89): 61 to 78 % closed from 0.2 to 0.6 s. Price as played: no width lost, the sea at 0.975 of its pace for two seconds in the hardest turn. Joined with the steep wall, `src/scene/foamLive/BoardPieces.ts` needs three
     lines for the wall’s heights (done on the film’s branch, e27cbf4de).
52. **A real surf film** (the owner, 2026-12-25, about 22:57 UTC, direct in the orchestration's session; card `surf-film`): "can you record a actual video of surfing a wave, none of the videos you posted is good. just surfing and cutting the wave with all thing you worked on".
   - What a film for the owner must be: whole rides, from the getting up to the end, with real turns up and down an open face; everything switched on; no labels, nothing side by side; a camera near the water that runs along in front of the wave. Test films stay for the one question they answer and are named as such.
   - The film page and the camera: `claude/surf-film`. A named hand rides the page to the same digit as the bench; in the game's own surf zone the ride drifts after about four seconds, so every chosen ride is ridden there first. The film is shot once the wave's bend is mended (item 36). It shows what the game can do with a computer at the controls, and says so.
   - **26 December, 00:01 UTC: the first whole ride was sent** (one Big wave, 25 s, no cuts; told: a computer that watches the wave steers, and the bend was still in it). The camera is settled (339dc9597): 16 m in front, one to two metres over the water, a 15° lens, the surfer about a third of the
     height, 10° further round than in that piece; dissolves of 0.5 s, no fade from black, a fall ends 0.5 s after the head is under.
   - The film’s folder has the cured wall; three rides near it are being looked for in the page. **The white balls of mist and the “snowflakes” are cured** (`?sprayMist=thin`, `claude/spray-mist` 3a21ab5a3, off by default, accepted): the balls were 13 to 36 patches of the lip’s mist standing in each
     other, each as opaque as at its birth; now they thin as they spread and drift apart, and a cluster of drops fades before the lens. Drawing only. For the owner’s game it waits for their word on a picture. Before the shooting: the splash’s new look.
   - **26 December, 02:10 UTC: the three rides are chosen,** all beside the cured wall: Medium 2 wave 11 (17 s, a man, falls as the white reaches him), Medium 2 wave 6 (17 s, a man, falls in front of the white), Big 3 wave 2 (25 s, a woman, four turns up the wave, still up). The camera is final
     (`claude/surf-film` d50509dcb): 16 m in front, 1 to 2 m over the water, a 15 degree lens, low at a fall. **Three repairs come first:** the splash’s new look with the hard white spots at the trail’s end, the lone mist (3a21ab5a3, done), and the groove’s uphill wall, which reads as a dark rope
     from low in front (`claude/groove-wall`, `?grooveWall`, being built).
   - **04:17 UTC, 26 December.** The film’s version is `claude/surf-film` 00653a6f6 (local): the splash’s new look, its lines for the wall and the clean mist are in. Missing: the groove’s wall (`claude/groove-wall`). The three rides are chosen: Medium 2 wave 11, Medium 2 wave 6, Big 3 wave 2.
   - **05:55 UTC, 26 December.** One branch now serves both films: `claude/turn-film` 19427a157 (local): the surf film’s version, the wall’s newest and the page for the found turn. Two faults of the DRAWN body showed in the turn’s trial film and are being cured there: the hips drop to the board for
     0.15 s (`src/scene/rig/bodyInertia.ts` takes a small step for a jump), and the rear arm swings up at 622 degrees a second (`LIP.swing.up.rear` in `lipTurn.ts`).
   - **07:21 UTC, 26 December:** the film’s test pictures of the Big wave are accepted, but the groove’s old far wall reads as a grey pipe with white tape behind the board. No whole ride is shot before the groove’s new wall is in (`grooveWall=broken`).
   - **10:15 UTC, 26 December:** the film’s version (`claude/turn-film`) takes in the wall’s newest version, the groove on the wall and `?boardStep=water`; then a sheet of stills for each of the three rides, my look at them, and the whole film.
   - **The film’s version is ready but for the black line on the crest (item 36):** `claude/turn-film` 7f708750b, local only. I looked at stills of all three rides, one every quarter second: Medium 2 wave 11 (ends at step 1543), Medium 2 wave 6 (1536), Big 3 wave 2 (1885). After the cure a count of
     the line in 43 stills, then the film.
   - **The whole surf film is with the owner** since 12:10 UTC, 26 December (`reports/surf-film-2026-12-26.mp4`, 65.5 s, 1920 x 1080, 60 pictures a second, no labels): Medium 2 wave 11, Medium 2 wave 6, Big 3 wave 2, whole rides with a half-second dissolve between them, from `claude/turn-film`
     a6f231d58. In it and not in the owner’s game: the steep wall, the five new surfers, wet skin and suit, the splash, the looser spray, the groove’s torn wall. A computer that watches the wave steers. The first ride ends half a second sooner than planned: at its fall the surfer drops into a heap
     on the board within about 0.15 s, which looks wrong and is worth a look in the new fall. The round dots beside the surfer on the Big ride are the splash’s and are being changed.
53. **Only the Wave Pool and the Canyon** (the owner, 2026-12-26, about 21:05 UTC, direct in the orchestration's session; card `two-beaches`): "get rid of all the other beachs they are not usefull. keep only the pool and canyon".
   - Beach, Point, Reef and Padang Padang leave the game: the Surf screen, the online rooms, the Logbook, the Wave Lab and the sea behind the menu first, then their code, tests and recorded waves. The Wave Pool (Training and the Peeling tube) and the Canyon stay the same to the last digit. Rides a
     player has in the logbook are never deleted. Builder since 21:13 UTC on `claude/two-beaches`, from 4f996e0ca. Nobody builds, tests or repairs anything for the other four any more.
   - `main` follows each version of the owner’s game by itself (item 35).
   - **The first part is in the owner’s game and in `main` since 22:21 UTC, 26 December** (b5bd1527e, straight on from c6440fe61): the Surf screen, the making of a room, the Logbook, the Wave Lab and the sea behind the menu offer and show only the Wave Pool and the Canyon. An address, a saved Wave
     Lab sea or a saved choice that names one of the four opens the Wave Pool (`spotNamed`, `src/game/SurfConditions.ts`); an online room at one of them is refused as any unknown place; rides and bests at the four stay in the player’s store and count nowhere (`PAST_SPOTS`, `src/game/Logbook.ts`).
     The sea, the physics and the drawing are the same to the last letter. Checked: every test outside those three folders (123 files, 1,335 tests), types of game and server, the finished build from its bare address on four Canyon sizes, the walk, the pool and one online room.
   - The second part, the code, the tests and the files of the four, is in work on the same branch. With it go the Canyon’s own words on its card (“Waves focused by a deep channel”: its floor has had no channel since 23 December).
   - **27 December, 00:41 UTC: the four old beaches are out of the code too, in the owner’s game and in `main`** (`claude/two-beaches` bc0ecaf20). 60 seconds of sea with a surfer compared number by number: Canyon Big 10,107,170,561 numbers, the pool’s Peeling tube 6,616,878,628, none different. Left
     in on purpose: `?tubeShape=c`, the names of old rides in the logbook (`PAST_SPOTS`, shown nowhere), the reef bed’s material and “Hit the reef”, `ledgePeel.ts`, `run_reef.sh`, `run_padang.sh`.
54. **Real physics, and the seconds between the moves** (the owner, 2026-12-27, about 14:12 UTC, direct in the orchestration's session, on the film of the quickest snap; card `move-times`): "the work is going in a good direction, but the game needs to map real physics like gravity. Right now this
    snap is not under any realistic rule. The movement needs to be explosive and its not and the speed is not fast enough to the top of the wave. I think we need to overview the videos and also count section between moves in addtion to map the movements. This time measurement will gives also a solid
    base like the balance system to futher understand how to increase the realism". ("Section" is read as "seconds"; the owner was told so.)
   - **What follows:** every move gets its moments, and the seconds between them, the speed up the wave and the push on the feet, first in the owner’s clips and then in our game, by the same rules. The moments and the form of the files stand in `docs/research/timing/PROTOCOL.md` on
     `claude/move-timing`.
   - **Running since 14:15 UTC:** three readers (Sonnet) time clips 52, 53 and 54, 55 and 56 picture by picture; a fourth collects the times already written on the pages of clips 1 to 51. Slow clips get their clock from falling drops (9.81 m/s²). Order 27 (Opus 5.6 at xhigh) builds `npm run
     report:timing`: clips and game side by side, move by move.
   - **From then on** every round on movement brings this table beside the stability report. The lines for the snap are written new from it.
   - **The sensor study is a second real source beside the clips** (14:25 UTC on 27 December): its tables are read at the source; its raw table of single turns (a CSV at PLOS ONE) is not downloaded, that is asked of the owner. The older clips’ pages gave 188 times: from the low turn over the top to
     the landing 0.75 to 1.1 s in five clips that look like real time, ours about 2 s.
   - **The first times (14:32 UTC on 27 December), checked against the pictures.** Seconds from the highest nose: clip 52 (real time), four turns, and clip 55, one wide turn, read in its slow copy (exactly 4 times slower). Lowest point -0.58, -0.88, -0.58, not in the picture, -0.50; legs longest
     -0.21, -0.17, -0.17, -0.17, -0.24; nose 45 below +0.29, +0.21, stops level at +0.38, +0.25, +0.57. Our snap `fast1` by the same rules (`scripts/timing-moments.ts`, claude/move-timing d34ea6b1f): lowest point -1.33, legs longest +0.08, 45 below +0.32. **So the turn at the top is quick enough;
     the way up takes twice as long, and the legs push too late.** Errors 0.05 to 0.2 s.
   - **All five clips are timed, and one of my own demands is taken back (14:45 UTC on 27 December).** Clips 53 and 54 are slowed 5.0 times (18 and 13 falling drops: 4.98 and 4.90; the same method gives 4.28 for clip 55, where the truth is 4.00). In real seconds from the highest nose: clip 53 lowest
     -0.54, legs longest -0.19, 45 below +0.27; clip 54 -0.70, -0.20, +0.28. Clip 56 is slowed by an unknown amount (about 2.6).
   - **The upward push of the feet**, in body weights, from the way of the body's middle (60 % hips, 40 % head) against a still line, a curve through ±0.18 s, error about ±0.25; seconds -0.4, -0.3, -0.2, -0.1, 0, +0.1, +0.2, +0.3: clip 53 1.7, 1.7, 1.4, 0.75, 0.7, 0.3, -0.1; clip 55 1.6, 1.8, 1.5,
     0.8, 0.8, 0.6, 0.1, 0; our `fast1` 1.4, 1.2, 1.1, 1.1, 0.7, 0.3, 0.1, 0.1. **So real surfers are nearly weightless at the top as well; what ours lacks is the push before it.** A push toward the beach lies along the line of sight and can't be read from these clips. “Loaded all the way round” no
     longer judges a snap; the push before the top and the time of the way up do (order 26, told to the builder at 14:42 UTC).
   - **The bench and the clips must be read alike (14:49 UTC on 27 December).** The mean push from 0.4 to 0.2 s before the highest nose: `r2` and `fast1` 1.42 and 1.40 on the bench tick by tick, 1.31 and 1.30 through the clips' curve, 1.19 and 1.22 by hips and head as the clips are read; real 1.68
     and 1.71. A real push would be about 1.9 to 2.4 on the bench. The searches of order 26 that ask for the push (speed and direction at the wall's foot, two kinds of legs) wish for 2.0 there; their line is 1.6 through the curve.
   - **The timing report has ridden the owner's game for the first time** (15:19 UTC on 27 December; `claude/move-timing`, quick mode, one sea of Medium and one of Big, 10 waves, 70 rides, seven hands a wave). Its table is with its builder, who checks the nine turns it found one by one; quote it
     from the hand-back, not from here. What is sure already: no try turns over the top (0 of 27; the game has no such turn), and the legs' pace (item 38).
   - **The time map stands and is the base for movement from now on** (reviewed 16:06 UTC on 27 December; `claude/move-timing` c49802133, `npm run report:timing`, nine minutes, ten waves, 100 rides, ten hands; base `docs/research/timing/today-2026-12-27.md`, it moves only at the owner’s word). First
     table: the whole turn at the top 0 of 54 tries; leaving the bottom to the highest nose 1.00 s for 0.45; low turn 88 degrees in 1.87 s for 80 in 0.80 (sensors, mean of 815 turns); the body’s quickest rise 1.46 m/s for 2.96; the push before the top 1.09 body weights for 1.75. Only five of our
     tries have a highest nose at all, and most clip moments are read once.
   - **Where the speed goes before the wall** (the same rides): 2.2 s pass from the button to the first turning (1.2 to the stand, 0.3 until the stick, 0.65 until the nose is 5 degrees round). The surfer stands up pointing straight at the beach and is 7.0 m (Big) and 5.9 m (Medium) in front of the
     crest by then, 11.8 and 9.1 m at the most. When the crest is back they have 0.3 to 6.3 m/s; the snap needs about 7.8. The nearer the wave and the further off the beach the low turn begins, the faster it comes back; that counts more than how hard it pulls.
   - **A start at an angle is tested and is not enough** (scratch copies, no change of the game; the owner’s “Today’s take-off” of 12 December stands). Paddled in at 35 degrees: 1 of 6 waves caught on Medium, 0 of 8 on Big; at 20 degrees the wave turns the board straight again. Laid at 50 degrees as
     the pop-up begins: 7.8 m out instead of 10.6 on Big, but fewer stand and more fall when they steer in at once.
   - **What decides a ride is where the board points when the wave is back** (1,200 rides, 9 waves, 431 returns): 6 m/s or more and 25 degrees or more toward the beach: 29 of 37 still up 2.5 s later, 19 slide down the wall a second time; along the wave 9 of 52; pointing up the wave 0 of 181 at any
     speed. The game has no turn at the top that would bring them down again.
   - **The second low turn has the speed the snap needs** (Big 1 wave 1, laid at 20 and 35 degrees): begun in the second drop at 9 to 13 m/s, 3 to 6 m in front of the crest, it is back at 4.5 m from the crest 2.0 to 2.6 s later with 7.6 to 8.8 m/s, 15 degrees below to 30 above the line of the wave
     (14 of 18 rides). The first low turn gives 4 to 6. Next: the same chain from today’s start with plain hands, then chain and snap in one ride. All of it: consult log, 27 December, last entry.
   - **It works from today's start too, on Big** (27 December, 17:13 UTC; the glide and the plain hand, three seas): half
     a first turn, the wave comes back, a full second low turn. On 5 of the 7 Big waves with a stand some hand is back at
     the wall with 8 to 10 m/s, 4 to 15 degrees either side of along the wave, 7.7 to 9.8 s after the stand; a person's
     hand on 3 of them, a plain one (stick full, let go 45 degrees before along the wave, L2 held, R2 pumped, stick full
     again at 5.5 to 7 s) on Big 1 wave 1. On Medium's five waves nobody gets past 7.2 m/s. They fall at the wall: the
     water under them steepens from 3 to 25 or 38 degrees in 0.3 s. **Order 28** looks for the snap from there, first on
     the kept water, then in one ride of the running sea.
   - **Plain hands on three Big seas** (17:45 UTC; stick full from the stand, let go 45 or 60 degrees before along the
     wave, then stick full once more; best of six ends at fifteen moments): of the 10 waves with a stand 5 bring the
     surfer back with 7.6 to 10.7 m/s, two more with 7.1 and 7.5; on three they fall in the first four seconds or come
     back slow. The best on the steep part: Big 1 wave 7 (R2 held, let go at 2.0 s, stick full with L2 at 6.0 s: 9.1 m/s
     on a wall of 2.8 m that rises to 39 degrees; begun at 5.5 to 6.5 s still 7.6 or more) and Big 2 wave 6 (8.3, rising
     to 38). No hand is the right one on every wave: which push and which second differ.
   - **Why the snap goes over the crest from there** (18:22 UTC, order 28): the crest runs at the surfer with 5.5 to 6.5
     m/s; a wall of slope s can push them out with g times tan(s) only. In the four stored snaps that land the crest no
     longer comes at their middle 0.25 s after the highest nose (-0.2 to -1.0 m/s) and the wall under the board is 55 to
     60 degrees there; from the entries A and B it still comes with 2.3 to 4.5 m/s on 23 to 29 degrees. (A's quick
     turn was the wave pushing on the body in the water, not the feet: it doesn't count. The four that land pass that test.) **A quick snap
     needs a wall of 55 degrees or more at the top.** Of 339 returns 38 come onto 45 or more, all 0 to 5 m beside the
     white water, 8.6 to 9.8 s after the stand, on 3 of 10 waves. Entry C (Big 2 wave 6, plain hand) is being searched.
   - **The steep wall has one place: the reef's corner** (18:36 UTC, wall readings on three Big seas). On all six waves
     read that long the wall beside the white is 15 to 33 degrees for the first 8 s and passes 55 when the crest is at z -138
     to -144 with the white at x 53 to 60, 9.3 to 10.2 s after the stand, for 1 to 3 s. The floor is flat (3.5 to 3.0 m) until
     the slanted reef, 1.7 m deep, corner at x 55 to 65, z -150. The white's way to the corner is the same on every wave
     within 2 m (`canyonRunLineZ`). So a player can learn the place and the second.
   - **A plain hand gets there in time** (Big 2 wave 6): full stick with R2 from the stand, let go 55 degrees before along the
     wave, R2 held, full stick with L2 at 6.4 to 6.9 s: back 9.8 s after the stand with 7.5 to 8.5 m/s under a wall of 68 to 70
     degrees, the white 1 to 4 m behind (entry D, searched after C).

## Surfer track — where it actually is

**Every rider-side lever is measured and spent.** 360+ runs an arm, falls unchanged in all of them.

The chain, each link merged with its PR:

- **3.2w–3.2y** — ankle, hip, whole-body counter-roll: each **lowers the roll and none moves the fall**.
  **The old rider's "0 of 12" benchmark is RETIRED**: `AttachedRider.uprightVelocity:4622` holds its body plumb
  kinematically; drive off, it falls 12 of 12. **Never measure against it again.**
- **3.2z** — the fall test is **sourced and more generous than a human's** (Hof; Pai & Patton; at the edge of the
  base a human's recoverable velocity is **zero**, ours allows 0.788–1.733 m/s). **Nothing to loosen.**
- **3.3a–3.3c** — the bank gain. The advisor ruled it **our artefact, a direction not a size**; half was the felt
  vertical's filter being low-passed in the **world** and read on the **deck** (fixed opt-in, `?feltFrame=deck`,
  72 % of the rate term gone), half is `buoyancy` pointed at the water-surface normal.
- **3.3d** — `?buoyFrame=hull`, opt-in. **Gated by the deck's dry share: 49 % of the across force removed at 0–10°
  of roll, 6–8 % past 60° — and the falls are at 20.9–63.0°.** Prevented none.
- **3.3e** — our Compress is **already the deepest posture ever measured in surfing** (114° of flexion against
  Seixas's 113.78° on 97 landings by top-5 WSL pros). **Depth is the wrong axis.**
- **3.3f–3.3h** — `?kneeRoom=achieved`, `?stanceReach=keep` (the owner's ruling: a deep crouch keeps its arms and
  hips). Reach 1.8–2.0×, `a_max` unchanged, **24 of 24 still fall. The stance table cannot meet the bar.**
- **3.3h** — **the board is rolled by the rider's own feet and stopped by the hull**: rider **+33.47 N·m** against a
  water column of **−33.40**, net +0.04, the load **0.0525 m off the centreline, inside the feet's own 0.13 m**.
- **3.3i** — **the ankle already exists** (8th unknown of the board's solve, 800 N·m/rad, **already above a braced
  human's**) and **already carries the whole 33 N·m** at a median joint angle of 0.06°. **Bounding it makes the
  fall worse.** Its stills proved the deck rolls under him and **`captureFeet` is fixed in the board's frame, so
  "the board slides out from under him" was impossible by construction.**
- **3.3j** — **he falls 12 of 12 with the stick untouched**, and **a gentle turn loads the board LESS than no turn
  at all** (6.64 N·m at stick 0.10 against 24.37 with none). **The turn was never the problem.** The fall is three
  populations chosen by **stance**, not stick; **Compress gets the capsize**, the same fall as the hard turn.
- **3.3k** — the ankle-rest bound **tested against its stated prediction and innocent** (72 of 72 still fall, median
  Δ 0.000 s). 3.3j's "62 of 72 saturated" was **the predictor's sent command, not the joint** (the joint is at its
  bound in 1 of 72). The rail's bite and the 70° stop **both arrive after the fall is under way**.
- **3.3l** — `src/physics/bankLedger.ts`, the bank split by source with **residual exactly 0 to the last bit**.
  **The lean is inherited, not created**: body square to deck, deck square to water, so **8.69–8.71° of bank at
  frame 1 in 24 of 24**, and 3.3k's "passes 10°" is 1.3° of movement. **No single source causes it** (411–820 °/s²
  gross for a net of +2.4 to +68.7). **And the mechanism that closes nine rounds:**

  > **The ankle keeps only 0.25–0.40 of its own authority over the body, because the solve's board roll inertia is
  > 0.498–1.140 kg·m² against the body's 52–54.** Three quarters of every correction rolls the board instead.

  **The owner's own low-speed cell is WORSE**: 18 of 18 fall, median **0.600 s** below 3 m/s.

**Running now: step 3.3m** (`claude/rider-new-33m`) — is the board's roll resistance right, against the sourced
order (advisor: 0.1–0.5 kg·m² for a planing board) and against the body's own? **If it is right, the two-body
rider is the only route left and the search for a tuning fix should stop.** Also: is the added-mass term's
`cos³φ` decay (0.053–0.167 past 60° of rail) correct, or the frame error the advisor suspected?

**Queued behind it:** `AttachedRider.frame` **hard-clamps the measured bank at `MAX_BANK` = 70°** at three sites
and the ankle's torque is computed from the clamped angle — *"past 70° the spring pulls against a lean the body is
not at."* Always after the fall starts, so not the cause; still a force from a truncated reading. Its own round.

## Wave track — parked on the owner's ride, deliberately

Merged and opt-in: `?lipVeil=on` (5g/5h, spray as a real translucent cloud — the sd ratio of ON against OFF is
0.77–0.92 where a cloud attenuates and discrete objects add structure), `?foamAlbedo=on` (5i, foam at a sourced
0.50 reflectance; **within-frame ratio 1.310 → 1.102 against the photograph's 0.748**), `?foamAlbedo=bubbles`
(5j, physically principled and **measured worse on all five measures** — the foam's white is mixed over the water
by the cover, so **once the albedo falls below the lit water, lowering it brightens the pixel**).

**Four rounds shipped without a ride, which is my process error.** The track stops until the owner answers two
questions: does `&foamAlbedo=on` read right against the blue water in the same frame, and does `&foamAlbedo=bubbles`
make the aged lace behind the break look like a sandy stain. **If the lace is the complaint, the lever is
`FOAM_REFLECTANCE.aged`, one constant.** If not, it is a drawn ten-second age, which 5j made *more* necessary.

## Traps that have each cost a round — put these in every brief

- **`AttachedRider.separate` (`:4586`) sets `attached`, `climbing`, `inContact`, `separation` and NEVER `phase` or
  `upright`.** A probe testing `!upright` cannot see a balance separation, and afterwards `prepare` stops being
  called so **every rider column freezes at its last value**. **Test `!attached`.**
- **`captureFeet` is `board.toWorld(...)`, fixed in the board's frame** — `feetAcross` is a *carried* velocity.
- **A duration is not a timestamp** (a "post-turn gap" was `fellAt − turnFor` against a 0.2167 s mount guard).
- **A moment is not an inertia**; **medians do not sum**; **a sent command is not a joint angle**; **a threshold
  crossing an inherited offset is not a motion.**
- **`Math.sign(0) || 1`** picks +1 at random. **`Number(null) === 0`.** **`if (!inner.captureFeet)` guards nothing.**
- **Canyon bench, three cautions**: the wrapper must be `globalThis.location = { search: '?canyonWaves=true' }`
  **prepended to the bundle** (a bare string silently benches the default Canyon via `devTools.ts:9`); **read the
  grid** (B 400 × 451, default 400 × 507); **read the "spun up on the CPU in … s" line** — the bench *imports* an
  existing `--state` and a kept `.sea` does not reproduce the reference.
  Refs: B `a367d938f15fa934`/`9e5831f80e38abd9`, default `ea3d57a4d49f4b48`/`a1a2555739210f96`.
- **Never `npx tsc` in a worktree** — no `node_modules` makes it print an install banner and exit **0** or **1**.
  Symlink the main checkout's and run `./node_modules/.bin/tsc`. Type-check probes separately.
- **`src/wave/SurfZoneSimulation.test.ts` declares 644.5 minutes of per-test timeout**, one test allowed four hours.
  **It cannot gate a merge.** Close it by reading (`c2-step5g.md` §7.3).
- **`zsh` does not word-split an unquoted variable** (`env $BASE …` sets only the first; the tell is "fell: 1 of 1").
- **`gh pr comment --body` with backticks gets shell-substituted — use `--body-file`.**
- **The deletions column, before every push**: `git diff --stat origin/main HEAD`, read the deletions number.
  It has caught a silent revert on fifteen consecutive rounds — up to **20 157 deletions across 97 files**.
  `git merge-base --is-ancestor` caught **none** of them.

## The method that is producing the results

Every round is briefed to **refute its own brief**. Twenty-one consecutive rounds have, and the refutation has
been worth more than the build every time. Briefs say so explicitly, name the likeliest error in the brief, and
require a prediction written before the read plus a positive control. **Agents that publish their own failed
predictions are the ones producing the findings.**

## OWNER'S RULING, 2026-11-16 evening — the goal is bigger than the fall

I offered to ship the **old** rider as the playable one and keep the new one as research. **They declined, with a reason that redefines the target:**

> *"the older rider, was ok but the movement was fake as the speed increase and the balance were a bit off. The snap position showed that the physics behind it were not valid. We can always go back to it and improve it but **we need a new system to make the game work with all skills and make it a good game**."*

**So "stop falling" was too small a target.** The goal is a rider whose body is genuinely where the physics puts it, so that **every skill emerges rather than being posed**. The old rider's kinematic counter-roll is exactly why it cannot be extended: a pose is not a consequence.

**Two requirements nobody has ever tested, both from that sentence:**
- **"the movement was fake as the speed increased"** — every one of the 27 rounds ran one speed band. **Nobody has looked at what the body does as speed rises.**
- **"the snap showed the physics behind it were not valid"** — the snap has **never been measured on the new rider at all.** It is the hardest case and the one most likely to expose an approximately-real body.

**Measure progress by whether a skill works for the right reason, not by the fall count.**

## THE FIRST CONFIRMED WIN — owner's ride, 2026-11-16 night

Address ridden: **`?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two`** (confirmed by them).

Their two sentences, both unprompted:

> *"gets on the board down turn just falls very easily"*
> *"seems that the movement is very fluid in the sense that doesnt look like a stick but an actual human movement"*

**Both halves match step 3.4a's measurement exactly, and this is the first time the bench and the ride have agreed on a POSITIVE:**
- **the lean row improved in 96 of 96 live runs (3.515 → 1.039, a 70 % cut)** — and the owner felt it, calling it human movement rather than a stick, which is 3.4a's own shot-list question answered without being asked;
- **the bar was unchanged on their cell (median 1.033 s, 18 of 18)** — and they still fall easily on a bottom turn.

**So the split is clean and confirmed from both sides: the BODY is right and feels right; what remains wrong is what the board does underneath him and what the loop commands.** Those are the roll row and the gains — exactly step 3.4c's job.

**Keep the two-body plant.** It is the only change on this track that improved something without trading, and it is the foundation the owner's "system for all skills" needs: a body that moves like a person is what every skill has to be built on.

## THE OWNER'S OWN MOVEMENT REFERENCE — Kirra, read frame by frame (2026-11-17)

They gave **https://www.youtube.com/watch?v=3nfW6OLiyYw** ("Kelly Slater's Iconic session at Kirra | Slowed Down", first 50 s) with:

> *"this is a beautiful wave that translates what i would like this improvement movement mechanics to achieve. The wave itself is a tube, **that part I dont care for now**, what I care is the **movement pieces** of the wave and I wish I could have a playable movement like that."*

**Nobody here can watch video.** It was read by **screenshotting the browser pane** — 17 stills at 2.5 s steps plus 6 close crops — by a cheap low-effort agent, per the owner's own instruction. Written up at `docs/research/new-rider/3.4/kirra-reference.md` (merged `601f6629`).

**Two findings that change the work:**

1. **THE TURNS ARE TALL → LOW → TALL, and the hips go BACK OVER THE TAIL.** Entry: rise and square up. Load: hips drop back over the tail, chest down the face, held ~1.5–2 s. Exit: straighten as the board comes flat. **This REOPENS something step 3.3e closed.** The owner said *"crouching, not compressing"*; 3.3e refuted that as stated because **our** Compress is a held crouch with no cycle — **and the reference says the sport has the cycle and we do not.** It is also **two axes**: a vertical one we model and a **fore-aft** one — **and my first reading of that was wrong.** A second clip (`video-ref-2.md`, Samuel Pupo at Kirra) read the code and found the game **does** have a fore-aft weight target (the W/S trim) and Snap puts the weight on the tail. **What is missing is a visible hips-back STANCE tied to the turn's load**, not the axis itself.
2. **Depth is confirmed, again, as not the problem.** Tube (held 15+ s): knees 90–120°, hips 50–70 % of standing. Turn tall: 130–150°, 75–85 %. **Our Compress is ~66° on that scale — deeper than his deepest.** Second independent source after Seixas.

**Arms** stay at or below shoulder height and follow the trunk, spread one forward one back through a turn — which is what `?stanceReach=keep` only just gave back.

**Three limits it volunteered, all load-bearing:** the camera is **side-on, so lean and rail angle are precisely what cannot be read** (the quantity this whole track turns on); it is **a montage of at least three rides**; and **the slow-motion factor is unknown**, so "a turn takes 3–4 video seconds" is **not** comparable to Forsyth's measured 0.96 s. Pixel estimates, ±15° at best, every one labelled.

## THE FACE RULING (step 3.4g, merged) — READ THIS BEFORE QUOTING ANY RIDE TIME

> ***"The metric is right, the wave is the owner's own, and the 16° is that wave in the moment it BREAKS — not the face he rides along. And the probe has never put the board on 16° of anything: it sits where the test wave gives 12.3° and his spot gives 5.6°."***

Measured on **Canyon B, practice swell — the owner's own default** (earlier readings used `medium`, which is not his), 3 seeds, 22 989 faces, never pooled. Metric is **`local`**, and on these faces `turn` is identical to it, so the 16-vs-31 trap is not hiding here.

- **His clean ridable face: 11.5–11.9°.** His **breaking** face: 16.5–18.4°. The probes' `FACE=1.4,16,5.7` is **16.00° exactly** — the breaking figure.
- **Where the board actually sits** (`faceFrac` 0.16): test **12.1–12.3°** along the face / **8.8–9.0°** across the deck; **his spot 5.4–5.6°. ×2.2.**
- **The cause is the profile, not the peak**: his steepest is at **0.62–0.64 of H**, `FaceWater`'s at **0.50**. The two agree high on the face and are **×3 apart at 0.05 of it**. *"Matching a face by its steepest angle does not match it where a board sits."*
- **PR #223 fitted the spot FIVE rows and this folder has run ONE** (the arm steepens to 19.6–21.6° in the bowl; the peel runs ~12.5 m/s in sections, which `FaceWater` cannot carry).
- **5e and #223 do not disagree** — 5e's window ends offshore of the onsets. Its ruling stands; **its stated maximum should be 26.7°, not 20.7°.**

**FACE-CONDITIONAL (all measured on the one row — do not quote as facts about his spot):** every ride time and falls-per-runs figure since 3.3f (**triply** conditional — face, placement `AHEAD`, heading `SIDE`); the shipped medians 1.450 s / 1.033 s (**4.600 at 8°, 0.917 at 24°**); the datum arms' ordering; the clamp's relevance; **and `?mountAgree=deck`'s 1.033 → 1.167 s, the only switch in four rounds that has moved the owner's cell.**

**NOT CONDITIONAL (safe):** `both = predict + ref − off` and its 1.0×10⁻⁶ residual; `tiltSameSign` 0 of 56 757; `cancelShare` 1.575–1.686; the reach 202.02–206.00 °/s² per ° (validated *by* the sweep); `ANKLE_REST_RANGE`; "a ratio is not a repair"; the algebra, controls, constants and reads.

**AN UNNAMED CONDITIONALITY IN EVERY RIDE TIME, found sideways:** the board has **no face under it at all** (`faceFrac ≤ 0.001`, where `FaceWater` is exactly flat and exactly still) in **22.5 %** of the shipped glide arm's frames, **31.6 %** of the prediction arm's, 11.0 % of the owner's cell's — **and 0 of 845 / 0 of 497 on the two `both` arms, which die first.** A three-fold difference across the very arms whose ordering Part 5 could not explain. **This is a live candidate for that interaction.**

## WHERE TO RESUME (weekly budget reset)

**Surfer, step eight, in this order:**
1. **The placement arm — free, and start here.** `AHEAD` 0.50 / 0.65 / 0.75 / 0.90 puts the board on **16.0 / 14.6 / 12.3 / 5.9°** of the *same* wave — as wide as the whole `FACE` sweep without changing the wave.
2. Part 6's scale sweep (0.3/0.5/0.8/1.0/1.3×) on **three** of #223's rows, not one: take-off, **bowl** (`FACE=2.1,21,6.1 DEPTH=3.4`), **set** (`1.95,16,6.8 DEPTH=3.7`).
3. Re-run `?mountAgree=deck` on a second face before it is called progress again.

**Wave track: still parked on the owner's two questions** (`&foamAlbedo=on` — does the broken water read right against the blue in one frame; `&foamAlbedo=bubbles` — is the aged lace a sandy stain). **Five rounds shipped without a ride; do not ship a sixth.**

**Movement references:** `kirra-reference.md` and `video-ref-2.md`, plus the skill `.claude/skills/surf-video-read/` (model `sonnet`, effort default) that produced the second. Their two "not at all" rows are the standing gaps: **a lip manoeuvre has no stance and no arm control — our moves are named only after they happen** — and **head/gaze has no role at all.**

## STEP 3.4h (merged `0c3740b8`, PR #378) — THE FALLS ARE REAL, AND HALF THE FACE RULING'S CONDITIONAL LIST IS RELEASED

**626 rides, 29 arms, 9 placements from just under the crest to the bottom of the face, 2 faces, entries 1–10.4 m/s: 626 of 626 fell.** Compress fell **205 of 205**. Nothing reached nine seconds; the longest ride was 7.75 s.

**So the standing 24 of 24 at 12.3° was NOT a test artefact.** Every **falls-per-runs** figure the face ruling put on the FACE-CONDITIONAL list is **unconditional again, with no re-run needed**. Only the **ride time** was ever conditional on the face.

**The ride time moves a great deal, and that is the whole of what the wrong face cost us:**
- glide cell **1.467 → 4.650 s**; the owner's own cell **1.033 → 1.450 s** — and **18 of 18 still fall**.
- The knob that reaches his water is the **FACE, not the placement**: `FACE=1.4,7.32,5.7` at the shipped `AHEAD` 0.75 gives **5.50° at faceFrac 0.1560** (his 0.157), same entry baseline, heading and height, 1.2 % off-face frames, crest-to-trough 16.35 m against his measured 15.4 m (11.2–24.4). **This is the closest the folder has come to the water he rides**, and it is where 4.650 s comes from.
- **Room is worth as much as slope:** `f73-g` and `p9075-g` are the same slope (5.50 vs 5.52°) and ride **4.650 vs 2.750 s**.

**The fall changes CHARACTER, not KIND:** 70.0° of bank at 6.47 m/s through the water on the steep arm against **42.6–48.5° at 1.16–1.31 m/s** on the gentle one. **The same fall in slow motion.** And **no slow stalls at all — 0 in 309 glide runs**, which refutes the fall-kind prediction: what grows is a slow topple the published classifier has no name for. Its 45° threshold sits on a column `AttachedRider` **clamps at 70°**, so that mix **cannot be read until the clamp round runs**.

### Three refutations, two of them of this round's own brief

1. **"The placement arm is free" — WRONG, and it was my word.** `AHEAD` moves **four** quantities: the slope; the **room** before the board runs off the face (0.37–6.65 m); the **entry-speed band** (5.28 → 8.03 m/s, 45 % of the glide cell's own span, because the probe's `EXTRAS` entry subtracts the water's flow at the placement); and, since `4·AHEAD·(1−AHEAD)` is symmetric, **every slope is reached twice** — 12.30° high rides 1.100 s, 12.12° low rides 1.467 s. Six arms were discarded and re-run on absolute entries. The span itself is confirmed exactly: `AHEAD` 0.50/0.65/0.75/0.90 → **16.00 / 14.62 / 12.14 / 5.89°** along the face, **11.46 / 10.45 / 8.65 / 4.17°** across the deck, to 1.8×10⁻¹⁵° against `FaceWater.sampleAt`.
2. **The off-face hole is SURVIVORSHIP, not a mechanism.** It is the board running off the **onshore end** onto flat still water — `faceFrac` recomputed from `aheadFronts` closes to 1.2×10⁻⁴ over ~80 000 frames, every off-face frame is past the trough and **none** behind the crest. **At a matched age (t 0.2–0.7 s) the share is 0 on seven of eight arms**, so the three-fold spread is **ride length**. **The handoff's "live candidate for Part 5's unexplained ordering" is refuted by the arms' own frames.** Two things it did not know: the shipped glide arm's ride **ENDS on flat water in 15 of 24 runs**, chosen by entry speed (every `extra ≥ 0` run leaves, no `extra ≤ −1` run does), so the bias **lengthens** the ride; and removing those frames **flips an ordering in Part 6's own table** — `predict` vs `ref` is 2.250 vs 2.900 on face time against **4.033 vs 3.683 published**. **The owner's own cell was never contaminated (0–11 %).** Probe fix shipped in `place.ts`: published median, on-face prefix and total face time printed side by side.
3. **`?mountAgree=deck` is REFUTED as a headline.** On a second face its median goes ×1.13 → **×1.00**. On both faces it lifts the sub-4 m/s runs (0.617→1.000, 0.833→1.000) and leaves the 4–6 m/s runs **bit-identical in 9 of 9**. **It is a sub-floor mount fix; it stops no fall. Stop calling it the only switch that moved the owner's cell.** (I told the owner it was. That was wrong and they have been told.)

### What remains conditional, after 3.4h

**RELEASED (no longer face-conditional):** all falls-per-runs figures, including 24 of 24 and 12 of 12.
**STILL CONDITIONAL:** the ride-time medians 1.450 s / 1.033 s as *absolute* numbers — but their *direction* is now measured on two faces; the datum arms' ordering (and Part 6's `predict`/`ref` ordering is **flipped** by the flat-water fix); the clamp's relevance.
**DEAD:** `?mountAgree=deck` as progress.

### Part D's price for the rest

The datum arms on the corrected face and `mountAgree` are **done in this round**. Falls-per-runs **need no re-run**. The bowl row (`FACE=2.1,21,6.1 DEPTH=3.4`) and `ARANGE=wide` are **~1–2 min of CPU each and worth it**. Re-running Parts 1–6's ride tables is **~25 min, and the cost is the rewriting, not the CPU**.

Ten predictions were committed before the arms were read: **five upheld, four refuted, one half**; all four refutations were about mechanism, and P8/P9 were exactly backwards — the **upper** placements are the off-face ones (35.7 %, 47.3 %), not the lower.

### WHERE TO RESUME, revised by 3.4h

1. **Stop sweeping the wave.** Nine placements and two faces said what one face said. **The wave is no longer an excuse.**
2. **The roll-inertia finding (3.3l), which this round removes the last excuse for not facing:** the ankle keeps only **0.25–0.40** of its authority over the body because the board's roll inertia is **0.5–1.1 kg·m²** against the body's **52–54**.
3. **Then the clamp round** — §4b of Part 8 cannot be read until `AttachedRider`'s 70° clamp (three sites) is lifted behind a switch.
4. **The question only the owner can answer, and it is a ride question:** *does a slow topple at 1.2 m/s feel better or worse than being thrown at 6.5?* **If worse, "make the ride longer" is the wrong target** and step nine should change.

## STEP 3.4i (merged `abf4a591`, PR #379) — THE CAUSE IS NAMED: THE ANKLE AND THE HULL ARE IN SERIES, AND THE HULL IS THE SOFT ONE

**This is the round the whole track was walking toward. After twenty-four rounds the mechanism has a name, a number and a source.**

### Part C — the term a real surfer has that we do not

**The water's own roll answer: the centre of lift travelling across the board's beam as the rider loads a rail.**

- On the board's roll row the hull's whole water column answers only **11.2–17.2 %** of the moment the rider's weight puts on the deck — every arm, two faces, two speed bands. Divided by one body weight, that is a centre of lift that has travelled **0.0075–0.046 m of a 0.232 m half-beam: 3.3–19.9 % of the width the load could use.**
- **As a stiffness it is undersized 2–140 ×.** On the ride: **12–54 N·m/rad** (a fit, R² 0.514–0.822). On a bare-board static control: **70–153 N·m/rad at trim, collapsing to zero by 15–20° of heel and REVERSING past 20°** — i.e. gone at exactly the heel the rides reach. Against the game's own three figures: **100** (`DESIGN_PARAMS.hullStiffness`), **733** (what `ANKLE_REST_RANGE = 0.25` solves to), **850–1 700** (the carve lab's own measurement).
- **THE SERIES RESULT, which explains nine rounds of null results at once.** On the code's own two-spring reduction the ankle and the hull are in **series**, so `share = k/(k+K)` = **0.937–0.985**: **94–99 % of every ankle correction rolls the board instead of righting the body.** The owner's whole ±0.25 rad of commanded ankle rest buys **3.0–12.6 N·m** against the **316 N·m** gravity applies at the **52.3°** his own Compress runs fall at. **That is why widening, bounding and re-deriving the ankle for nine rounds changed nothing.**
- **Ruled out here and not to be re-proposed:** the roll inertia (3.3m sourced it generous; reproduced), the ankle's own 800 N·m/rad, counter-roll, board width, **added mass on the wall (−3.14 to +0.25 N·m on the board's roll row)**, and the clamp.
- **No counterfactual was run, deliberately:** nobody has measured `A₄₄`'s stiffness for a flat surface-piercing planing surface at our Froude number. **Step ten: ask the water-physics advisor what it should be, change that ONE thing, and have the owner ride it.**

### Part B — the budget closes exactly, and the term a body-only diagram omits

Over **9 016 frames of 84 rides on four arms**, the partition of the body's moment row and the identity `diagonal + coupling = Σ moments` both close at **0.0×10⁰ N·m — zero to the last bit**, not "within tolerance".

**A force diagram of the body alone is out by 1.24 / 3.32 / 1.24 / 2.55 ×** `|mTotal|` (median of per-run medians; 24/18/24/18 runs). The missing term is not a fudge: it is `Σ_{j≠7} A[7][j] x[j]·L/dt`, which `coupleStanding`'s own assembly makes **`m t̂·(Δv + Δω × b)·L/dt` — the rider's mass times the across acceleration of the stance point, at the leg's lever.** It is exactly the term an inverted pendulum omits by assuming its base is still, and it is the **largest single term on three of four arms** (`|mCoup|` 54.3 / 436.6 / 194.7 / 454.9 N·m against `|mTotal|` 39.3 / 57.0 / 137.8 / 103.1).

**Gravity, not the ankle, is the largest moment on the body — by 1.4 to 25 ×** (3.7–196.8 N·m against 0.2–26.9), on every arm and every stance.

### Part A — the clamp could never have moved the mix, by arithmetic

The classifier's first test is **45°** and the clamp is **70°**: **a truncation above a threshold cannot carry a reading across it.** The mix is identical on all eight arms, run for run (14/0/10, 8/0/10, 24/0/0, 15/0/3). **The handoff's "that mix cannot be read until the clamp round runs" is REFUTED — my claim, and two constants would have settled it before I wrote the brief.**

What the clamp did hide is the bank's **size**: **70.0 → 86.8°** at the same falls on the shipped face (3.4h's "70.00 in 21 of 24" reproduced exactly). And **the third population now has a name and is one thing: a balance fall at 20–45° of bank, in 23 of 23 runs** — 10 of 24 on the owner's own face. Nothing else.

**`?bankClamp=off` stops no fall** (84 of 84, Compress 28 of 28, both sides), moves no arm median (four ratios of 1.000; two Compress cells +6.7 % and +2.8 %), and its control holds: the two riders are identical in 19 columns on 84 of 84 runs until the clamp first bites.

### Two of the brief's three premises were dead, and one was my own re-import

- **The ankle does not carry the whole 33 N·m** — gravity is 1.4–25 × it.
- **"0.5–1.1 kg·m² against 52–54" is step 3.3m's ALREADY-REFUTED diagonal, and I put it back into a brief.** Reproduced independently here: `1/ankleOwn` **1.15–2.02 kg·m²**, inertia ratio **0.958–6.166**, and **on two arms the board is the HARDER end to roll.** This is the diagonal-of-`A` error for the third time in this track.
- **3.3h's static "+33.47 / −33.40, net +0.04" does not hold dynamically:** `bdTotal` runs **+8.0 to +137.2 N·m**.

### A HOLE IN THE CANYON SEATBELT, now a number

On `main` alone, with the same build, grid, seed and step count, a **fresh spin-up** gives `c601393e8d626f2a` / `23bc1585cc56f647` while an **imported `--state`** gives `1d7f9125628f21d2` / `ff3d2edee6c660ad`. **So the fresh and imported cases cannot be told apart from the hashes alone**, and the handoff's reference hashes are only meaningful for one path. **Put this in every future brief: the third caution is no longer advice, it is a measured divergence.**

Note also that this round's byte check ran as a **120-step A/B** rather than the 3 600-step reference, because the machine was at **57 MB of free RAM swapping onto a 98 %-full disk** and the long arm went from 10 minutes to over an hour. §10b records what 120 steps does and does not buy. Disk is back to 6.9 GB free (61 % used).

**My own count correction:** the round reported 2 467 insertions / 7 deletions; measured against the merge base it is **2 572 / 8**. All eight are lines replaced in place, and the physics change is `bankRaw = angle` recorded before a clamp by `this.bankMax`, which is `MAX_BANK` unless the switch says `off` — **default unchanged by construction**, and separately measured at 84 of 84 runs over 7 columns with 0 mismatches.

Predictions: **3 upheld, 5 refuted, 2 half.** Two refutations were of the round's own reasoning, and P2's "≥10 ×" came from **one frame of one smoke run** reading 33 × where the ride median is 1.3 × — this track's own error, inside a prediction file.

### WHERE TO RESUME (weekly hit 96 % on 2026-11-17; reset 14:00)

1. **Step ten, and it is now a one-constant question:** ask the **water-physics advisor** what `A₄₄`'s roll stiffness should be for a flat surface-piercing planing surface at our Froude number, change **that one thing**, and have the owner ride it. Do not re-derive the ankle.
2. **Do not sweep the wave** (3.4h) and **do not touch the clamp** (3.4i) — both are settled dead ends.
3. **The shot list for the owner** is Part 9 §12: `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&bankClamp=off` against the same address without it. **The round expects them to feel the same; if they do not, that is news.**
4. **The owner's own open question, from 3.4h:** does a slow topple at 1.2 m/s feel better or worse than being thrown at 6.5? **If worse, "make the ride longer" is the wrong target.**

### STEP TEN DISPATCHED — and the constant is not one number, it is FOUR that disagree

Located by the caller before briefing the advisor, so the next session does not have to:

| value (N·m/rad) | where it lives | what it actually is |
| --- | --- | --- |
| **100** | `src/physics/rollModel.ts:163`, `hullStiffness` in the default plant | what the rider's **balance controller assumes** |
| **860 / 1650** | `src/physics/rollModel.test.ts:71–82` | **our own carve lab's** measurement of the real board |
| **733** | derived | what `ANKLE_REST_RANGE = 0.25` **solves to** if the ankle is to have authority |
| **12–54** | 3.4i, on the ride | what the **simulated hull actually delivers** |

**And 3.4i's "series" result is not a discovery — it is written in our own code** at `src/physics/rollModel.ts:183–186`: `series = (k·hullStiffness)/(k + hullStiffness)`, `share = k/(k + hullStiffness)`. The round re-derived from measurement what `bankAuthority` already states in closed form. That is a *confirmation*, which is worth having, but it should not be reported as a new mechanism.

**The fork the advisor's answer decides:**
- **If the true stiffness is near 860–1650**, the board's water forces under-deliver roll stiffness by **20–100 ×** → a **hydrodynamics bug**, not a tuning constant, and `#285`'s "the board's planing forces are already realistic" needs re-reading, because **that study looked at heave and pitch, never roll.**
- **If the true stiffness is near 12–54**, then a board genuinely cannot hold a standing rider in a turn, and the rider's control has to come from somewhere else entirely — which would reframe the whole track.

**The sub-question that matters most to the owner's actual complaint:** our bare-board control loses all roll stiffness by **15–20° of heel and reverses past 20°**. The owner falls *the moment he commits to a turn*. If that collapse is physical, the game is right and the rider needs another route; if it is our artefact, **it is the bug, and it is one law.**

Advisor consulted 2026-11-17 at weekly 96 %; its doc lands in `docs/research/water-physics/` with a PR, unmerged.

## STEP TEN'S ANSWER (advisor, PR #380, merged) — THE HULL IS RIGHT, AND THE REAL FIND IS THAT NO HULL VALUE CAN SAVE THE RIDER

**`K_hull ≈ 100 N·m/rad at 5–7 m/s` (bracket 65–145); 0–65 and falling below 3 m/s; ≈350 at 12 m/s.** One constant cannot carry it: `K = C·Δ·b/(τ·λ)`, C = 0.055 ± 0.015, and λ halves and halves again with speed.

**So the hull is right within about 1.5×, and it is NOT the bug. This refutes step 3.4i's own headline, and the caller's report of it to the owner.**

### The four numbers, settled

- **100** (`src/physics/rollModel.ts:163`) — **right, and the only one that is.** It is `carve-lab.md`'s prone-rider kick: 1.35 Hz on 1.33 kg·m² = **97 N·m/rad**.
- **860–1650** (`rollModel.test.ts:71–82`) — **REJECTED.** It is couple ÷ steady rail with the board free to yaw, sway and turn, and **the lab's own table refutes it**: the rail reaches 63 % in **0.02–0.05 s** while the same board's free roll mode is 1.35 Hz. An 860 N·m/rad spring on 1.33 kg·m² rings at **4.0 Hz** and cannot settle in 0.03 s. What settles in 0.03 s is the **sway/yaw force balance** — a *manoeuvring compliance* with the fins and the turn's acceleration in it. Its two 3 m/s rows, taken before a turn builds, read **91 and 232** — the right order.
- **733** — a back-solve from `ANKLE_REST_RANGE`. **Discard.**
- **12–54** (3.4i's on-ride fit) — the saturated tail, see below.

### The collapse is real; the REVERSAL was ours

`M(φ)` rises near-linearly to **φ_c = 2τλ**, then saturates at **0.30·Δ·b = 103 N·m** (167 N·m under a 52° turn's load factor), stiffness decaying as **(φ_c/φ)² from the restoring side, never through zero.**

- Loaded board at 5–7 m/s: **φ_c = 25–33°** — past every rail those rides reach.
- `hull.ts`'s **bare** board at 8 m/s: its wetted area at trim gives **φ_c = 1.8°**, so **every row from 2° on is the saturated tail.** "Collapses to zero by 15–20°" is **φ_c = 1.8° seen through a sweep that starts at 2°.**
- **The sign reversal is an artefact of a control that carried 2.54 kg instead of 75.5.** Its plateau should be 7 N·m for its 50 N and reads −8.6 to −16.
- Reversal *is* documented, but elsewhere and not for us: transverse stability loss at **length Froude 2–5** (Katayama, Fujimoto & Ikeda 2006 — 8–21 m/s for us, and at *small* heel), and negative pressure on a flat plate's rolled-down chine (NACA TN 4187, unquantified). **Our shipped section is `'flat'` (`BoardBody.ts:551`), which is why `suction` reads 0.00 on all four of 3.4i's arms.**

### THE PREMISE THIS KILLS, AND IT IS THE TRACK'S BIGGEST RESULT

Through `bankAuthority`'s own two-spring formula at `k` = 800 and ±0.25 rad:

| K_hull | rolled into the board | ±0.25 rad buys | lean held |
| --- | --- | --- | --- |
| 12–54 (3.4i's fit) | 94–99 % | 3.0–12.6 N·m | 0.4–1.8° |
| **100 (physical)** | **89 %** | **22.2 N·m** | **3.2°** |
| 150 | 84 % | 31.6 | 4.5° |
| 860 (rejected) | 48 % | 104 | 15.6° |

**At a physically PERFECT hull, a standing rider's ankle holds about three degrees of lean.** We already deliver **~80 %** of a correct hull's authority; going to 150 buys **1.3° more**. **No reachable hull value stops a 42–52° fall.**

> **A surfer is not held up by the board's roll spring at all.** He is held by keeping his mass over the board and by the lateral acceleration of a turn he steers under himself — **which is what 3.4i's own `mCoup` already measures as the budget's largest term.**

### AND IT KILLS 3.4i's 316 N·m BAR — the runs ended in a pose no surfer reaches

- Holding **52.3°** needs **12.7 m/s²** of lateral acceleration: a turn of radius **0.13 m at the 1.3 m/s those runs are doing.**
- The holdable bank is **`θ = atan(v²/(g·R))`**: with R = 2–4 m, **2.5–4.9° at 1.3 m/s**, 13–25° at 3, 33–52° at 5.
- **Worse:** Savitsky plus the board's own 259 N of buoyancy says a **73 kg rider on this 25.75 L board sinks below ≈3.2–4.3 m/s** (perhaps 2.5 with the face's orbital lift). **The low-speed arms run at 1.16–1.31 m/s — below that, and below C_V 0.6 where Savitsky itself stops being valid.** Planing begins at **≈6.1 m/s**; the owner's turns at 1.2–6.5 m/s are displacement and semi-planing.

### Mechanisms, and what we have

Waterplane shift — **yes** (and it goes to **zero** once a 25.75 L board under 73 kg is submerged, below ≈3 m/s). Dynamic lift-centre migration — **yes**, `planingScales`' 1/√x spray-root law. Rail suction — **only under `?hull=rail`**. Added mass — correctly excluded (it is an inertia).

**The one place we are light, and it is bounded:** Savitsky's lift splits into dynamic ∝ λ^0.5 and buoyant ∝ λ^2.5; per unit beam those grade as ℓ^0.5 and ℓ², so the lift-weighted exponent is **0.9 at 7 m/s, 1.4 at 5.** We carry the dynamic grading and book the buoyant share as the board's slab volume, which saturates. **Our spanwise grading is low by 1.8–2.8× — a factor of two, not twenty.**

### Two of 3.4i's figures re-framed (frame errors, as asked)

- **"the hull answers 11.2–17.2 %"** — a **real** board answers a tenth to a sixth too: the law gives 4.8 of 44.5 N·m on `f73-g` (11 %) and 23.5 of 191.6 on `s16-g` (12 %); we book 5.40 (12 %) and 32.98 (17 %). **Our number was never the anomaly it was reported as.** And "3.3–19.9 % of the half-beam" sits **inside TN 4187's measured ±21 % envelope.**

### THE ONE CHANGE RECOMMENDED — and it needs the owner's ruling first

**Do not touch the hull's roll stiffness.** Instead **cap what the rider ASKS for at what the speed can hold:** the balance's reference bank and the steer's rail hold obey **`θ_max = atan(v²/(g·R_min))`, R_min = 2.0 m** → 4.9° at 1.3 m/s, 25° at 3, 52° at 5, 65° at 6.5. **Binding only where the falls are.**

**The advisor argues it is not a hidden motor** — it changes what the rider *tries* to do, not what the water does to him, and it is what a real surfer does. **THE OWNER MUST RULE ON THAT**, because they rejected #215's pivot on exactly this boundary. Do not build it until they do.

- **If right:** Compress stands through slow positioning; the 1.2–1.5 s topple stops being how runs end; the **20–45° balance-fall population (10 of 24 on his own face) mostly goes**; falls at speed unchanged.
- **If wrong:** he feels **locked upright and unable to initiate** at low speed, and runs end by running out of wave. A quick, clear read either way.
- **The one unsourced number is `R_min` = 2.0 m** — the advisor's judgement from a 1.778 m board's rail line. Nobody has published a shortboard's minimum carved radius.

**Water-side alternative:** carry Savitsky's buoyant share by local wetted length (ℓ²) instead of slab volume → exponent 0.5 → 0.9–1.4, stiffness 78–98 → **140–200**, free per frame, physically right — **and it will not stop the falls** (4.5° of lean instead of 3.1°). Large blast radius: sinkage and trim move with it.

### TWO CALLS ONLY THE OWNER CAN MAKE

1. **Does the board keep sinking below ≈3 m/s as physics says it must, or does it carry a rider slower than physics allows** so that the slow positioning they want is rideable? This is a game-design call dressed as a physics one.
   - **Answered 2026-12-02, about 14:40 UTC: "Physics decides"** (rule 5's note). The board is not made to carry him where a
     real one would sink.
2. **Does `?hull=rail` become the default?** It is the only route to the measured buried-rail suction and to a curve that droops at large rail.

Sources: NACA TN 4187 (fig. 14(a) read from the NTRS scan); Sadati, Zeraatgar & Babuei 2022 carrying Brown & Klosinski's PMM roll moments; Katayama, Fujimoto & Ikeda 2006. **Honest limit: nobody has measured a surfboard-proportioned planing surface under a standing rider at `Fn_∇` 0.5–3.** TN 4187 has the right section at C_V 7–18 against our 0.6–3.0; the PMM series has the right Froude band at 15–30° of deadrise. **They extrapolate through the same law and agree with each other — that agreement, not either number, is the warrant.**

## VIDEO REFERENCE 3 (merged `cee7bc42`, PR #381) — "3 feet Nias Glass": THE GAME'S COMPRESS IS A HELD SHAPE AND REAL RIDING HAS NO SUCH STATE

`docs/research/new-rider/3.4/video-ref-3.md`. The owner's **first-ever** movement reference, read at last (https://www.youtube.com/shorts/GD8vS7_faSo, 16.36 s, 480×854, rider 55–95 px, drone from high and behind — **bad for knees**, every figure ±15° on knees and ±10 points on hip height). Read with the `surf-video-read` skill on **sonnet at default effort**, which cost ~132 k tokens against an Opus round's ~460 k. **The cheap-model instruction in that skill is correct and should stay.**

### THE FINDING, and it is about the exact stance that fails

- **Between turns she is UPRIGHT: knees 150–165°, hips 85–95 % of standing.**
- **The deep position is a SPIKE, NOT A STATE.** Twice it goes to **hips 35–50 %** (at 6.0 s almost kneeling, front knee 70–90°; at 8.25–8.5 s folded over the board) and each shows in **one or two consecutive frames — 0.25–0.5 s as sampled**, released immediately.
- **A held crouch longer than 1 s: NEVER. No pump rhythm.** Five near-upright stances between turns; three sharp drops to hips ≤ 50 %.
- **The game's Compress is HELD, and that held shape has no counterpart anywhere in this clip.** This is the mapping table's most important row, and **Compress is the stance that falls 205 of 205.** We have spent the track trying to make a *held* deep posture survive a turn that real riders enter and leave in half a second.

### The owner's own reading, scored precisely

- *"crouching, not compressing"* — **right for most of the ride** (upright between turns, pulsing to a crouch of hips 55–65 % / knees 100–115° for 0.5–1 s on the tail in the foam at 10.5–11 s) — **and wrong at two points, where she is BELOW the game's Crouch (0.65 m) and at or below its Compress (0.55 m).**
- *"Compress should be more down and sharper"* — **confirmed.** The real dips are **deeper AND quicker** than a held Compress, and they release at once.
- *"around two seconds turning"* — **fits one of three turns.** Turn A (bottom turn into a rail carve) ≈ **1 s**; Turn B (lip turn) ≈ **1.5 s**; Turn C (carve into a tail crouch in the foam) ≈ **2 s**, exit unseen. **Slow-motion factor: none stated and NOT verifiable** (`playbackRate` 1, spray looks real-time, no clock in frame) — so treat as probably real time, unconfirmed. If real, turn C is **twice** the measured 0.96 s bottom turn.

### THE ARMS — a flat disagreement with both earlier references

Both Kirra and Pupo show arms **spread wide and level at the loaded part of the turn**. Here, at the two deepest moments, **both arms are LOW and drawn IN toward the board**, and they only go out level **after** the turn. **At the moment the board changes direction: low and pulled in, not thrown out.** Never above shoulder height in any frame — **not even in the near-vertical lip hit at 8.75 s.** They track the trunk; no independent swing seen.

### The four standing gaps, scored against this clip

| gap | this clip |
| --- | --- |
| tall → low → tall **inside** a turn | **Confirmed, but far faster: 1–1.5 s** against Kirra's 3–4 *slowed* seconds. And **the low comes at the START of the turn** — agrees with Pupo, **contradicts Kirra's tall-before-the-low shape.** |
| hips **fore-aft over the tail** | **Weakly** confirmed, foam turn only; from above, hips-over-tail cannot be separated from hips-low-over-centre. **Not an independent second confirmation.** |
| lip manoeuvre with **no stance and no arm control** | **Confirmed** — at 8.75 s the board is near vertical, trunk twisted, arms low. |
| **head / gaze** | **Cannot judge** — the face is a few pixels wide. Still unresolved after three clips. |

### New "not at all" rows

The **fast self-releasing dip**; a **turn-timed tall → deep → tall cycle**; a **body or arm stance for the lip manoeuvre**; **upper-body lead** (shoulders ~30–45° ahead of the hips coming down the face — **and body yaw was DROPPED**, see the snap-stance work). Partly-there: tail-weighted hips and arms pulling in at the deepest point (W/S trim and arm positions exist; **the stance and the stance-to-arms link do not**).

### Still unread

**The Kirra clip is 195.6 s and only the first 50 s have been read** (which is what the owner asked for). 145 s unread, and it is the richest remaining material if its later sections hold open-face turns.

## STEP 3.4j (merged `13001074`, PR #382) — THE RIDER IS **NOT** BLIND TO THE TERM, AND THE REAL LEAD IS A 4 m/s FLOOR

**Q1: PRESENT, with the right sign and frame, and it is the LARGEST term in the controller's own bank row** — **95.8–96.7 %** of that row's L1 norm across **12 table cells** (4 speeds × 3 stances, one number per cell; **a model read, not a ride**). `|coup|` 1 384.9–3 972.1 against `|rest|` (ankle/cop) 49.7–115.9 and `|grav|` 11.7–17.8. Under `?riderBody=two`: **0.596–0.678**.

**So the advisor's closing sentence is right as physics and WRONG as a diagnosis of our rider. The next round must NOT be briefed as "add the term".**

Where it lives, verified:
- **`src/physics/rollModel.ts:689–694`** (`yawRows`, the shipped no-`body` branch): `feet` = the board's lateral acceleration `a_y = V(β̇ + r)` plus the yaw lever `x_f ṙ`, and the body's bank row carries it at **`−feet / h`**. That **is** the `−m h a_f` term an inverted pendulum omits — the controller-side twin of `coupleStanding`'s `m t̂·(Δv + Δω × b)`. A state-dependent disturbance, not a separate state.
- **`predictiveBalance.ts:173`** (`continuousPlant`) and **`:996`** (`design`): Φ, Γ, K and L are all built on that plant, so **the Smith predictor and the Kalman filter have it.**
- **`humanBalance.ts:472`** carries it a second way as the felt vertical's tilt, from the pair's specific force assembled in `AttachedRider.captureStep` (`:5038–5072`).

**Not modelled-but-unusable:** observability **10 of 10** and controllability **10 of 10** in all six cells tested. **The shipped LQR actively feeds back on it:** `K_ankle[β]` = 2.461 / 3.974 / 3.280 at 1.31 m/s and 0.433 / 0.586 / 0.646 at 6.47, against `K_ankle[θ]` = 6.082 / 7.006 / 5.159 and 0.927 / 1.048 / 1.093 — **40–63 % of the gain carried on the bank itself.**

**Q3: no frame error. The eighteenth was not here.** A matrix-only identity, read off assembled `A` with no reference to any comment, holds **on every column of all twelve cells**: **`A[3][j] = −( V·(A[5][j] + [j = 4]) + x_f·A[4][j] ) / h`**. Worked at column 5, 1.31 m/s tall: predicted +1.5233e+2, actual +1.5233e+2.

**Genuinely absent, and small:** the `z_d φ̈` half-pair (0.031 m deck height; 3.4a measured it at **3.7 %** of the roll row; `?riderBody=two`'s `feetRoll` adds it), and `capture`'s **deliberate** omission of `Δω × b` (already on the don't-retry list).

**TWO OF MY BRIEF'S CUES WERE WRONG — correct them in any future brief:**
- `predictiveBalance.ts`'s *"feels and anticipates the board; it does not pretend to steer it"* (at **1031**, repeating at 1205) sits inside the comment on **`DesignWeights.heaveScale`** and is about the board's **heave and pitch** carrying no cost, because neither command can heave or pitch the board. **It is NOT an admission about the across acceleration**, and I offered it as one.
- **`humanBalance.ts:428` is the KNEES' MOTOR LAG.** The `px = offset.x − height·nx` line is twelve lines on, at **472**. My long-standing note cited 428 and was wrong.

### THE LEAD THIS ROUND ENDS ON, AND I VERIFIED IT MYSELF

> **`PLANT_SPEEDS` runs `4 4.5 5 5.5 6 6.5 7 7.5 8 8.5 9 9.5 10 10.5 11 11.5 12` — seventeen speeds, and the lowest is 4 m/s. `labAt` (`predictiveBalance.ts:618`) clamps with `Math.max(speeds[0], …)`.**

**So at the owner's own falling speeds — 1.16 and 1.31 m/s — the balance controller is designed on the water's derivatives at 4 m/s: a 3× extrapolation.** And today's advisor puts that regime **below planing entirely** (planing starts ≈6.1 m/s) with **the board sinking below ≈3.2–4.3 m/s**, so the clamped-to-4 derivatives describe water the board is not even in.

**This is 3.4k, it is the sharpest lead the track has, and it lands exactly on the owner's bar** (*"should not fall in the lower speed of getting positioning"*). The question: **do the modelled `a_y` and the solved one agree in size at 1.2–1.3 m/s, or does the 4 m/s floor make the controller's model wrong where the owner falls?** Note what it does *not* implicate: the hull's ~100, the clamp, the wave, the placement, or the ankle's range.

## KIRRA 50–196 s (merged `2b202100`, PR #383) — PULSED DEPTH CONFIRMED ON A SECOND CLIP, AND TWO CORRECTIONS TO THE FIRST 50 s

`docs/research/new-rider/3.4/kirra-reference-50-196s.md`. ~85 frames, 3–4 s steps over 50–196 s plus 1–1.5 s steps in the four close shots. Source 854×480; rider **90–110 px in the close shots** (57–65, 129–146, 163–195 s) and **25–45 px in the wide shots** (79–125 s), **which are unreadable**. Read on **sonnet at default effort**, ~158 k tokens.

### TWO CORRECTIONS TO `kirra-reference.md`, both load-bearing

1. **THE CLIP IS NOT ONE RIDER.** It is a montage of **at least five surfers** (bare-chested bald; long hair in a red rash vest; bare-chested on an orange board; dark clothes in the wides; one in a pink top), and the description also credits Rastovich and Parkinson. **Nothing from this clip may be quoted as "Kelly does X"** — including from the first 50 s, which never checked. Cross-clip comparisons drawn from it are **between riders**, not within one.
2. **THE SLOW-MOTION FACTOR IS FOUND AT LAST — about 3× or 4×.** The description says **"72fps / 96fps 4K"** and the frame timestamps fall on multiples of **1/24 s**, so at 24 fps playback real time = slowed time **÷ 3–4** (which shot is which is unverified). **Every duration in `kirra-reference.md` is therefore 3–4× too long**, and that doc's "a turn takes 3–4 slowed s" becomes **≈1 real s** — i.e. in line with Forsyth's measured 0.96 s, not three times it. **This retires the comparison problem the skill was written to warn about.**

### The three disagreements, answered

1. **Arms: it depends on the manoeuvre, and the deepest moments agree with Nias — but the shape is sharper than "both arms in".** At the deepest points of the red-vest rider's turns (182, 187, 191, 192 s) **the LEAD hand goes low, to the front knee or the board rail, and the other arm trails low and back.** It is **one hand reaching for the board**, not both pulled in. Arms go out roughly level **only when upright or mid-carve** (143, 184, 190, 195 s). **About 1 arm in ~20 turn frames is above shoulder height, and that one is uncertain.** The first 50 s's "arms wide at the crouch" is **a different rider**, so neither generalises.
2. **DEPTH IS PULSED IN EVERY TURN THAT COULD BE READ.** Dips to hips **45–60 %** last **1–2 slowed s = 0.25–0.7 REAL s**; **no dip lasted longer than two consecutive 1 s samples.** Counts: **3 dips** in shot A (57–64 s), **2** in the tube shot (129–140 s), **3** in the red-vest shot (182–195 s). **The first 50 s's "tube crouch held 15+ slowed s" was neither reproduced nor refuted** — the longest continuous rider shot in this section is only 8 s. **Honest, and the right answer.**
3. **The low comes AT TURN ENTRY through the spray peak, with tall on both sides** — 3 of 3 sampled turns, and a tall frame precedes the low in 2 of them (184 tall, 186 low, 187–188 low, 190 up). **Agrees with Nias and Pupo.**

### THE CONVERGENCE THAT MATTERS

**Two independent clips now agree that the deep stance is a pulse, with real durations that overlap:** Nias **0.25–0.5 s**, Kirra **0.25–0.7 s**. **The game's Compress is a HELD shape and it falls in 205 of 205 measured rides.** Three clips, five-plus riders, and **not one held deep stance over ~1 s anywhere that could be read.**

**Tall → low → tall inside a turn: confirmed three more times, 4–5 slowed s = 1–1.5 real s.**

**New "not at all" row: ARM HEIGHT THAT DEPENDS ON STANCE.** The arms go low at the deepest point and level after, and **nothing in the game ties the arms to the dip.**

**Still unreadable after four reads:** hips fore-aft over the tail (three-quarter/behind camera, spray over the board); head and gaze (**faces 5–8 px wide** — this may never be settleable from video and should stop being asked of it); the lip manoeuvre's hips.

**Caveat the round flagged itself:** its Part B mapping used **the earlier docs' description** of what the game has, **not a fresh read of the rider code.** Those 13 rows are second-hand and should be re-checked against the code before any of them is built on.

## STEP 3.4k (merged `52b68629`, PR #384) — THE FLOOR'S FAULT IS A **SIGN**, AND THE FIX IS MODEL-ONLY

`docs/research/new-rider/3.4/README.md` **Part 11**; probe `3.4/floor.ts` (model only, restores `PLANT_SPEEDS` and prints the restored row); results in `results/34k/`.

### PART A — the magnitude is the smaller half. **The finding is the SIGN.**

At the owner's own falling speeds (arms with median tick speed ≤ 1.6 m/s and **100 % of ticks clamped**, 34h + 34i):

| stance | arm-rows | live ticks | speed med | side force `|model/game|` | **sign right** |
| --- | --- | --- | --- | --- | --- |
| tall | 13 | 334 | **1.31** | 1.622 | **0.409** |
| crouch | 13 | 316 | 1.252 | 2.216 | **0.345** |
| compress | 12 | 274 | 1.226 | 2.329 | **0.280** |

**Where no tick is clamped (33 335 live ticks, three stances, both rounds): ratio 0.77–0.93 and sign right on 0.92–0.98.** Roll moment `K` is 2.5–3.6× in **both** bands (3.3o already published that), **so it is not `K` that moves — the side force and the yaw moment are, and they move only under the clamp.**

> **The term that is 95.8–96.7 % of the controller's own bank row (3.4j) points the WRONG WAY on 59–72 % of clamped ticks, against 2–8 % where the table is honest. Worse than a coin toss.**

### PART D — unambiguously **(a), model-only. NO OWNER'S RULING NEEDED.**

Traced, not asserted: `labAt`/`PLANT_SPEEDS` are read by **`plantAt` alone**; `plantAt` has exactly **two** shipped callers, both inside `predictiveBalance.ts` (`:1201`, `:1206`); a grep of `src/` and `server/` finds no other consumer (only the test file). From there the table reaches **Φ, Γ, K, L and nothing else. No water force in the game is computed from it** — those come from `BoardBody`'s ledgers, which is exactly what makes Part A's model-against-game comparison possible. The only change outside the model is the ankle's **commanded rest angle**, and the ankle is a real spring already paired by its reaction on the board's roll row. **Not a hidden motor; the shape of `?riderBody=two`; NOT the ask-cap's shape.**

### PART B — the mechanism: row `'4'` is the table's own **SIGN-TURNOVER ROW**

Negative control passes first: the shipped design reproduces 3.4j's gains exactly, and **the 6.47 m/s cells do not move a digit under any row swap.**

Swapping row `'4'` for the next **measured** row (4.5 m/s), at 1.31 m/s: `K_ankle[β]` 2.461/3.974/3.280 → **0.772/1.004/1.048** (÷2.5–4.0); `K_ankle[θ]` → 2.714/2.551/2.275 (÷2.2–2.8); and **`K_twist[θ]` in Compress FLIPS SIGN (+99.8 → −383.7).** Rows 4.5/5/6 agree within ~1.8× of each other and disagree with the shipped row by 2.5–4×, so **the shipped low-speed design is an outlier produced by ONE row.**

**Why:** yaw moment per rad of slip runs **+143.8 at 4, +41.3 at 4.5, −28.6 at 5, −161.0 at 6**, and stays negative to 12. Row `'4'`'s own comment records **trim 46.4°, draft 0.513 m**. **The clamp does not extrapolate the planing table downward — it pins every sub-4 m/s design to the one row where the hull changed regime and the signs turned over**, which is exactly why Part A's failure is a sign and not a size.

### A CORRECTION TO THE CALLER'S BRIEF — carry it forward

The brief said the clamped 4 m/s derivatives "may describe water the board is not even in." **Wrong.** Row `'4'` is **a measured row taken at 46.4° of trim and 0.513 m of draft — measured IN the non-planing regime.** The fault is not that it describes planing water; it is that it is **the sign-turnover row that every sub-4 speed inherits. Different fault, different fix.**

### THE LIMIT, MEASURED NOT ASSUMED — there is no honest row below 4 m/s

Pipeline verified first (group `all`, `Kdeck`, the 1° roll / 1° slip / −0.1 rad/s cases and the mean of the two `rollRate-deck` cases **reproduce all twelve of row `'4'`'s derivatives exactly** off the stored dump; a fresh run reproduces eleven exactly and the roll-rate triple to 2–3 %).

Then: **at 1.16, 1.31, 2 and 3 m/s the towed board settles to trim 90.00° and draft 3.002 m** — `Flat`'s own bed (`waterDepth: 3`, `bedY: -3`). **The board stands on end and sinks through the tank floor. 73 kg of rider on a 2.54 kg board has no equilibrium below planing**, so **there is no honest row to measure there.** The four low-speed triples are in the results **only so nobody re-runs the rig expecting a row; they must not enter `PLANT_SPEEDS`.**

**What it would take, cheapest first: (1)** add a **draft/trim column to the ride dump** — nobody knows whether the game's board at `speedUsed` ≈ 1.3 m/s is planing or half sunk, and **if it is half sunk then row `'4'` may be the NEAREST honest row and §2's 2.5–4× is overstated**; (2) captive holds in `FaceWater` instead of flat water; (3) a rider that floats (the real low-speed case); (4) system ID from the ride's own force columns.

### THE CONSTRAINT, CARRIED — this is NOT the phenomenon

3.4h's **626 of 626** falls span 1 to 10.4 m/s, and **the honest band falls too** (33 335 ticks, model right to 7–23 %, correctly signed 92–98 %). **The clamp can explain at most the low-speed cell and is already refuted as the cause of the falls.**

**Not claimed:** the sign share is **not** conditioned on magnitude at tick level (`|yGame|` medians 68.8–89.6 N, so not a median zero-crossing artefact, but the dumps carry no tick-level `yGame`) — **fix is one re-run of `3.3/plant.ts` on these arms keeping the tick rows, no new rider**; and the band confounds "clamped" with "slow" by construction, which §2 separates model-only.

### THE OWNER'S SHOT — cheap and decisive

**Canyon, `?canyonWaves=true`: two take-offs at a crawl and two with speed already made, same spot.** If the slow ones throw him over **toward his own lean** inside the first second and the fast ones do not, this is a real part of the low-speed cell. **If they feel the same, it is not, and the lead should be closed.** It predicts a **discontinuity at 4 m/s, not a trend.**

## STEP 3.4l (merged `2a95acfe`, PR #385) — 3.4k AUDITED: THE SIGN SURVIVES, THE MAGNITUDE IS OVERSTATED, AND §2 IS VINDICATED

`README.md` **Part 12**; results `results/34l/`. **`src/` and `server/` byte-identical to `main`** — the only code change is the probe `3.3/plant.ts`, whose existing `TICKS=` dump now carries the Part 7 force columns and six trim/draft columns. **Nothing is computed for the dump that was not already on the row**, and the identity check holds: `f73-l` re-run reproduces 3.4i's published arm **exactly — 18 of 18 fell, 0.617–2.533 s, median 1.450 s.** 4 990 tick rows, 4 038 live. `tsc --noEmit` clean.

### CHECK 1 — the wrong sign is NOT a zero-crossing artefact

Clamped live ticks at `speed ≤ 1.6 m/s`, terciles of `|yGame|` **within each stance**, never pooled. **Sign right:** tall **0.448 / 0.379 / 0.433**, crouch **0.174 / 0.333 / 0.458**, compress **0.222 / 0.519 / 0.250** (low/mid/high). At a fixed gate `|yGame| > 100 N`: **0.407 / 0.514 / 0.333** on 54 / 37 / 39 ticks.

**The control is what makes it conclusive.** In the honest unclamped band the share **RISES** with the force and reaches **1.000 on the top tercile in all three stances — 315 / 378 / 313 ticks, not one disagreement** — up from 0.841 / 0.844 / 0.913 on their own low terciles. **A correct model behaves exactly as this conditioning predicts; the clamped cell does not.**

**But 3.4k's MAGNITUDE claim is overstated.** `|model/game|` falls monotonically with the force in every cell: **1.86–6.06 on the low tercile against 0.61–1.16 on the high one.** So *"the side force is 1.6–2.3× too large"* describes the ticks where the force is **smallest**. **At the ticks that matter the model has roughly the RIGHT SIZE and the WRONG SIGN** — sharper than 3.4k's own "the magnitude is the smaller half of it".

### THE CONFOUND NEITHER 3.4k NOR THE BRIEF NAMED — and it changes one stance's verdict

**Only 19 / 34 / 29 % of the ≤ 1.6 m/s live ticks have the board rolled inside 25°** (against 64 / 61 / 64 % over the whole clamped band and 69 / 76 / 63 % honest): **at a crawl the live window is mostly the capsize itself.** On the inside-25° cut: **tall 0.824 (n = 17)**, crouch **0.167 (24)**, compress **0.292 (24)**, against **0.908 / 0.900 / 0.932** honest at the same filter.

> **So the wrong sign is REAL BEFORE THE FALL in crouch and compress — and TALL's published 0.409 is largely a reading of the capsize and must NOT be quoted as design error.** The defect is in the owner's own stance and the one next to it, not in standing up straight.

### CHECK 2 — HALF SUNK, but NOT at row `'4'`, so §2 is VINDICATED

Live ticks, board inside 25° of roll:

| band | ticks (t/c/c) | speed med | `trimFace` med | `draftFace` med | wetShare | nearest row |
| --- | --- | --- | --- | --- | --- | --- |
| clamped < 4 | 241 / 216 / 184 | 3.00 / 3.12 / 2.82 | **17.2 / 17.3 / 16.0°** | **0.301 / 0.281 / 0.273 m** | 0.60 / 0.56 / 0.58 | **`'4.5'` by draft, `'5.5'` by trim** |
| clamped ≤ 1.6 | 17 / 24 / 24 | 1.50 / 1.26 / 1.33 | 5.9 / 4.4 / 4.7° | 0.145 / 0.102 / 0.111 m | 0.65 / 0.59 / 0.59 | `'9'`–`'11'` / `'6'`–`'6.5'` |
| honest 4–12 | 653 / 862 / 588 | 6.09 / 6.39 / 6.02 | 3.0 / 4.5 / 3.8° | 0.039 / 0.068 / 0.044 m | 0.54 / 0.52 / 0.50 | `'10.5'`–`'12'` / `'8.5'`–`'9.5'` |

Table comments: `'4'` **46.4° / 0.513 m**, `'4.5'` 25.9 / 0.293, `'5'` 19.3 / 0.215, `'5.5'` 15.3 / 0.166, `'6'` 12.6 / 0.133, `'6.5'` 10.7 / 0.109.

1. **Not planing** — 4–7× the draft and 4–5× the trim of the honest band, 56–60 % of patches wet against 50–54 %. **3.4k's correction to its own brief is confirmed from the ride's side too.**
2. **But row `'4'` is NOT the nearest honest row** — it is the deepest, most-trimmed row the table owns, while the ride's own pair lands on **`'4.5'` by draft in all three stances** (per-tick modal nearest `'4.5'`, `'4'` second) and **`'5.5'` by trim.**
3. **Therefore §2's 2.5–4× is NOT overstated — it is VINDICATED.** §2 swapped row `'4'` for `'4.5'`, `'5'` and `'6'`, and **the rows the board's own trim and draft pick out are inside that swap cluster. 3.4k's own escape hatch does not fire, and the next round's model-only fix is pointed the right way.**

### A NEW LEAD, recorded not pursued

At 6.0–6.4 m/s the ride sits at **0.039–0.068 m / 3.0–4.5°** where the table's rows at that speed record **0.109–0.133 m / 10.7–12.6°**. **The game's board on a face is consistently LESS sunk than the captive rig at the same speed** — the face's own orbital lift, which is the advisor's and 3.4k's argument for captive holds in `FaceWater` rather than flat water. **So table and ride disagree about regime beyond the clamp as well** — but the honest band's sign is right 92–98 %, **so that mismatch is not costing the sign.**

**Not claimed:** trim and draft are a **geometric proxy** for the hull's regime, not derivatives, so §3's "no honest row exists below 4 m/s" is untouched and **no row was written.** `f73-g` was **abandoned, not truncated** — its design goes singular partway (pre-existing) and its partial dump is excluded. The clamp still does not cause the falls (626 of 626; the honest band falls too).

**The owner's shot is unchanged and still decisive:** Canyon `?canyonWaves=true`, **two take-offs at a crawl and two with speed already made, same spot** — thrown **toward his own lean** inside the first second on the slow ones only = real; same feel = close the lead.

## STEP 3.4m (PR #386, **NOT MERGED — the classifier refused the merge, so it is the owner's**) — THE FIX IS REFUTED BY ITS OWN PRIMARY METRIC, AND THE 4 m/s FLOOR LEAD IS CLOSED

Built: `?plantFloor=4.5` (also `=5`, `=6`), opt-in, `plantFloor: undefined` pinned in `main.ts`'s online overrides. Ride address: `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&plantFloor=4.5`.

**THE NULL IS THE RESULT, AND IT CLOSES THREE ROUNDS OF MY OWN REASONING.**

### The decisive read — same ticks, state held, row swapped and nothing else

A new `yModelFloor` counterfactual column: the sign flips on **4.1 % / 0.5 % / 0.0 %** of clamped ticks, and the share goes **0.718 → 0.718, 0.519 → 0.514, 0.397 → 0.397**. **Crouch's 0.167 and compress's 0.292 are BIT-IDENTICAL.** The magnitude gets **worse** (`|model/game|` 0.916 → 1.210, 1.470 → 1.976, 2.036 → 2.823). Ride-side, no floor meets the target and **tall gets worse on both cuts (0.824 → 0.083)** — those moves are **the trajectory, not the sign.**

### WHY, and this is the round's real finding

Read off `LabPlant`'s own `[N, Y, K]` header over all 17 rows: **only two of the twelve derivatives change sign across 4–12 m/s, and BOTH ARE YAW MOMENTS** (N per rad of slip, N per rad of roll rate). **Not one of the four SIDE-FORCE derivatives changes sign at any row** (Y_φ −177.6→−395.3, Y_β +343.8→+3741.4, Y_r +43→+117, Y_φ̇ −8.0→−30.1).

> **So no choice of row can repair the sign of Y.** It can only re-weight four fixed-sign terms, and the weights barely move (slipSide/heelSide −1.936 at `'4'`, −1.684 at `'4.5'`, −1.952 at `'5'`). **And the turnover that does exist lies between 4.5 and 5, so the fix eleven rounds converged on does not even cross the sign change it was named after.**
>
> **The diagnosis joined two true facts that share no mechanism.** Both halves are real — the clamp is a genuine flaw, and the sign is genuinely wrong in crouch and compress — **but the first does not cause the second.**

### TWO CORRECTIONS TO THE PUBLISHED RECORD — both mine, both reported to the owner

1. **3.4k Part 11 §2's "the roll moment per radian of roll is −37.2 at 4" reads `roll[0]`, which by the table's own `[N, Y, K]` header is the YAW moment per radian of roll.** The roll moment per radian of roll is `roll[2]` = **−268.7 / −322.0 / −310.0 — no anomaly at all.** (The slip yaw-moment figures 3.4k quoted are right.) **A column index read as the wrong physical quantity: the nineteenth frame error in this track.**
2. **THE SHIPPED CONTROLLER NEVER DESIGNS AT 1.31 m/s.** `PredictiveController.blend` clamps to `SCHEDULE_SPEEDS[0] = 4` and reads `scheduledDesign` at grid speeds only, so **every sub-4 tick runs the v = 4 column.** `floor.ts`'s 2.461/3.974/3.280 and 6.082/7.006/5.159 are the model **at the tick's own V** — the right quantity for a sign share, **but NOT the gains the game runs.** The schedule's 4.0 column is `K_ankle[β]` **0.180/0.642/0.884** and `K_ankle[θ]` **2.949/2.630/2.291**, so **the clamp's real cost is ~1.3–1.5× on the bank gain, not 2.5–4×.**
   **Consequence: 3.4l "VINDICATED" the wrong quantity, and I reported that vindication to the owner.** The sign claim itself survives — at the controller's own design point the shares are **0.689 / 0.509 / 0.380** against 0.718/0.519/0.397.

### Controls, all measured, all clean

**Default byte-identical:** 168 model comparisons **and the whole gain schedule (306 cells × 767 numbers) identical bit for bit**; `f73-l` reproduces 3.4i's arm exactly (**18 of 18, 0.617–2.533 s, median 1.450 s**). **The switch IS 3.4k's row swap** (bit-identical at floors 5 and 6; 3.6e−15 at 4.5, because the shipped lookup reaches row `'4.5'` as an f = 1 mix). **Schedule control is exact: exactly 18 of 306 cells move at floor 4.5 and they are exactly the 18 below the floor; largest difference at or above the floor is 0.** **The 6.47 m/s cells do not move a digit at any floor.**

**Canyon byte check, fresh spin-up both legs**, wrapper prepended, grid read as **B 400 × 451 = 180 400**, 3 600 steps, "spun up on the CPU" present (78.0 s main, 45.0 s branch): `main` **a367d938f15fa934 / 9e5831f80e38abd9**, branch **the same** — and that is also this handoff's recorded B reference. A 240-step imported-`.sea` leg covers the one guard line added after that bundle was built: all three bundles give **548f3db7ca81d898 / 475f8c56c9debccc**.

**Fall counts (reported, never targeted):** 18/18, 18/18, 24/24 at every floor; medians unmoved; **`s16-g`'s whole fall table byte-identical** at floor 4.5. One worsening: longest ride `s16-l` 6.233 → 1.417 s and `f73-l` 2.533 → 1.700 (one run each). Tests: **3 651 passed, 23 expected fail**, one perf test that **passes alone in 28.76 s** under three concurrent heavy jobs; `SurfZoneRunner.test.ts` 43/43; `tsc` clean. Diff **2 262 insertions / 20 deletions, every deletion a line replaced in place** (caller verified each one).

**A design choice worth keeping:** a floor was chosen over a **draft-keyed** lookup *because the numbers forbid the latter* — 3.4l measured the honest band's board at 0.039–0.068 m of draft, whose nearest rows are `'8.5'`–`'12'`, so a draft lookup would hand the controller the 9–12 m/s derivatives at 6 m/s **and wreck the one band that works.**

### WHERE THIS LEAVES THE TRACK

**CLOSE THE 4 m/s FLOOR LEAD.** It is a real flaw (~1.3–1.5× on the bank gain) but **it cannot be the sign fault**, and three rounds now have an answer.

**STILL OPEN AND NOW THE WHOLE QUESTION:** *why is the model's side force wrong-signed in crouch and compress, before the fall, below 4 m/s* — **0.167 and 0.292 against 0.900 and 0.932 honest** — when **no row of the table can produce that sign**? It is not the row. It is in how `Y` is assembled from the four fixed-sign derivatives, or in a state fed to them. **Tall is 0.824 and must not be targeted** (3.4l: its earlier figure was the capsize).

**The owner's shot:** the `&plantFloor=4.5` address against the same without it. **We expect the same feel or slightly worse slow take-offs. If a slow take-off feels clearly BETTER, that beats every measurement above and is news.**

## STEP 3.4n (merged `1a2cfd65`, PR #387) — ⚠️ THE "WRONG SIGN" WAS OUR OWN PROBE HOLDING LEFT AND RIGHT BACKWARDS. THE MODEL WAS RIGHT.

**READ THIS BEFORE QUOTING ANY `yModel`, `kModel` OR `nModel` FIGURE FROM PARTS 11, 12 OR 13.**

**The model's side force is not wrong-signed. The probe's derived slip is.** `docs/research/new-rider/3.3/plant.ts:1052` builds β as **`atan2(vSide, vFwd)` — positive sliding LEFT** — and feeds it to twelve derivatives the lab measured against **`atan2(−vb.x, vb.z)` — positive sliding RIGHT** (`roll-plant/plant.ts:368`). `boardDerivatives` (`rollModel.ts:968`) flips the lab's N and Y into the model's axes and **does not flip the slip variable**, so the model's β *is* the lab's. **The caller verified both lines and the switch directly.** Four independent reads agree the board's local `+x` is its **left**: `finForces.ts`' `side: 1`, `BoardBody.buildFoils`, the lab's own slip line, and the cross product.

**Why it masqueraded as a low-speed defect:** the slip term is the model's **largest** exactly where β is large — β median **0.90–1.10°** in the honest band, **4.64–9.42°** below 4 m/s, **19–43° in the owner's own cell.** So one flipped state produces a wrong-signed `Y` **below 4 m/s and nowhere else** — **precisely the band structure 3.4k read as the clamp, 3.4l audited as surviving conditioning, and 3.4m could not fix with any row. 3.4m's null is now EXPLAINED rather than merely confirmed: the fault was in a state, so no row could ever have moved it.**

### The proof, on 3.4l's arms and cuts, per stance, never pooled

`negB` = the slip term's sign flipped and nothing else. `yQuasi = yGame − ysAdded − ysRad` — **exactly the set of parts the lab's derivative contains.**

| cut | stance | n | published | negB | vs yQuasi | **both** |
| --- | --- | --- | --- | --- | --- | --- |
| A clamped, \|roll\| ≤ 25 | tall | 241 | 0.718 | 0.817 | 0.759 | **0.892** |
| | crouch | 216 | **0.519** | 0.727 | 0.611 | **0.931** |
| | compress | 184 | **0.397** | 0.663 | 0.505 | **0.848** |
| B ≤ 1.6 m/s | crouch | 24 | **0.167** | 0.667 | 0.167 | **1.000** |
| | compress | 24 | **0.292** | 0.792 | 0.417 | **1.000** |
| C honest | crouch | 862 | 0.900 | 0.947 | 0.896 | **0.942** |
| | compress | 588 | 0.932 | 0.997 | 0.922 | **0.986** |

**The honest band — the control that should merely not get WORSE — gets BETTER, to 0.942–0.986. That is what a frame fix does and a fudge does not.**

**An independent check with no frame argument in it:** the ride's own least-squares side-force derivatives reproduce the table in the honest band **with β in the model's frame** — Y_φ 382/409/494 vs 396/400/396, **Y_β −1016/−1305/−1516 vs −1062/−1164/−1036**, Y_r 99/123/147 vs 92/98/91 — and read **+1016/+1305/+1516** in the probe's frame. **The data picks the lab's frame.**

### BLAST RADIUS — what carries the flipped sign and what does not

**CARRIES IT:** `yModel`/`kModel`/`nModel`, their ratios and **every sign share** (3.3p, 3.4k, 3.4l, 3.4m), the one-step residuals, and the model's implied accelerations. `x[5]` is one column of the state the probe feeds every model-side instrument.

**DOES NOT:** anything read off the matrices themselves — **3.4j's bank-row shares (95.8–96.7 %) and its `A[3][j]` identity**, the gain tables, **3.4m's bit-identical row swap and its "no side-force derivative changes sign at any row"** — and **every ride, every fall count and every trim/draft column.** The probe never writes a state back into the game.

`SLIP=lab` is **opt-in** so the affected figures can be re-read in one run; **the round deliberately did not flip the default**, because that would move dozens of published columns in a single commit. **Good judgement — keep it that way until a round re-reads them deliberately.**

### H1 IS REAL, SECOND, AND NOT THE TERM THE BRIEF GUESSED

**45–56 % of the game's own side force in the owner's cell is added mass + wave radiation, which the twelve derivatives do not contain at all.** Measured in the lab's own per-part columns (`dY/dβ` at +1° off straight, 4 m/s): fins **315.1**, rails 22.9, friction 11.5, pressure −11.5, buoyancy **0.0**, **waterInertia 0.0, radiation 0.0** N/rad. **In that cell the inertial part OPPOSES the quasi-static one on 0.79–1.00 of ticks, against 0.10–0.26 in the honest band.** **It is an inertia, not a force** — the model's sway mass is the dry **2.54 kg** against the **2.78–3.69 kg** 3.3p measured off the game's own `A⁻¹` — **so no row can ever be it.**

**My brief's "test first and hardest" hypothesis is REFUTED:** hydrostatic pressure on the buried rail carries a median **13–17 N** in every band and is **never** the largest source. **Planing pressure is largest** (0.50–0.81 of ticks), fins second. **H3 (the assembly) is a null.**

### Instrument-only, so no ruling and no hashes

**Neither model-only nor a force change — INSTRUMENT-ONLY.** The shipped controller **has no slip sense** and never builds β from a velocity ratio (it reconstructs it in its filter); `PLANT_SPEEDS` is read by `plantAt` alone and `plantAt` by `predictiveBalance.ts` alone. **No byte under `src/` or `server/` changed** — 17 files, 1 213 insertions, **1 deletion**, verified by the caller. Controls: `f73-l` reproduces 3.4i exactly (18 of 18, median 1.450 s); the published metric returns **to the digit** at 3.4m's own n; the default dump is **byte-identical** with `SLIP=lab` added; `SLIP=lab` **moves no ride** (every ride column identical to 0.000e+00) and its `yModel` equals the default's `yModelNegB` **tick for tick at 0.000e+00 N**; the ten sources sum to `yGame` at 0.000e+00; `tsc` clean.

**Also corrected:** the Y-derivative signs quoted in my 3.4n brief (`Y_φ −177.6`, `Y_β +343.8`, …) are **the lab's**; the model's are flipped on N and Y. **3.4m's no-turnover conclusion is untouched.**

### STILL OPEN

**The magnitude below 4 m/s** (0.83–1.64× on cut A; the clamped band's fitted `Y_β` is a twentieth to a quarter of the row's, consistent with the derivative being 92 % fins and lift ∝ V²). **The missing inertial term** (H1 above) — the first genuinely unmodelled physics the track has found. And a **new lead, recorded with populations and deliberately NOT promoted to a cause:** the filter's own β is **2.5–4.2°** where the board's is 0.9–1.1°, and sign-agrees on only **0.65–0.75** of honest-band ticks.

**It does not move the falls.** 3.4h's **626 of 626** stands; every arm fell in every run. **What it changes is what eleven rounds of a metric meant.**

## ⚖️ TWO OWNER RULINGS, 2026-11-17 — BOTH AUTHORISED, ONE BUILDING, ONE QUEUED

### RULING A — "Yes, cap the ask." (step 3.5a, BUILDING)

Asked whether the game may limit what the rider **asks for** to what its speed can hold, given it targets 42–52° of lean at 1.3 m/s (a 13 cm turn radius), **the owner chose "Yes — cap the ask."** The option they picked states explicitly: *"The rider never requests a lean its speed cannot hold, **whether the request came from your stick or from its own balance**."*

**So the cap binds BOTH the balance's own reference AND the stick's request. Do not narrow it to one.** `θ_max = atan(v²/(g·R_min))`, `R_min = 2.0 m` → 4.9° at 1.3 m/s, 25° at 3, 52° at 5, 65° at 6.5. **Opt-in, default byte-identical. `R_min` is the advisor's judgement and the one unsourced number.**

**This is the first change in the whole track the owner has said yes to.** It is a bound on a reference, not a force — but it sits near the no-hidden-motors line, which is why they ruled. **If building it ever requires adding a force to make it stick, that is the cheat: stop and report instead.**

### RULING B — "Three depths." (QUEUED behind 3.5a)

Asked what Compress should become, given four videos and five-plus riders show **no held deep stance anywhere** (upright between turns at hips 85–95 %, a deep spike of **0.25–0.7 s** at turn entry, **never held beyond ~1 s in any readable clip**) while our Compress is held for as long as the key is pressed and **falls 205 of 205** — **the owner chose "Three depths."**

**What they authorised:**
1. **Upright**;
2. **a moderate crouch they CAN still hold** — explicitly kept, because *"getting into position at low speed"* is their stated priority and they must not lose a holdable low stance;
3. **a quick deep dip of about 0.5 s that springs back out on its own** — the very deep pose **stops being somewhere the rider can live**, which is where every fall happens.

**This matches the video evidence exactly** (`video-ref-3.md`, `kirra-reference-50-196s.md`, `video-ref-2.md`): the low comes **at turn entry**, tall on both sides, tall → low → tall in **1–1.5 real s**.

**Open sub-question NOT yet put to them:** whether the dip is **triggered by their input only**, or **fires automatically on turn entry** as the videos show. **Default to their input** — an automatic dip is the game moving the body for them, which is the same boundary Ruling A sits on. **Ask before choosing automatic.**

**Why queued, not parallel:** 3.5a edits the rider's bank reference and stance handling, and Ruling B edits stance depths and their timing — **the same files.** Two agents there at once would collide and neither result could be trusted. **Build B immediately after 3.5a merges.**

**One caveat the owner was shown and accepted:** the cap may change how Compress behaves enough that Ruling B looks different afterwards. They chose three depths anyway. **If 3.5a's result materially changes Compress's behaviour, say so before building B rather than building it blind.**

### ⚠️ RULING B SUPERSEDED — the owner revised it, and their version is better than mine

**Do not build "three depths" as recorded above.** The owner revised it in the same session, in their own words:

> *"your recommended suggestion is good, but I still want the stances and you want a button to make the stance deeper like the videos? the compress should be quite deep already, the crouch could be worked on to match the video to have a better system"*

and, asked whether holding a deep stance should cost anything:

> *"yes add the cost, legs that tire"*

**THE AGREED DESIGN (supersedes Ruling B):**
1. **Keep all four stances** — Tall, Crouch, Compress, Snap. Nothing is replaced or collapsed.
2. **Keep Compress's depth.** The owner's reading is that it is already about right, **and the footage agrees** — the videos' deepest moments land at or just below it. **The depth was never the fault; HOLDING it is.**
3. **Rework Crouch** to the sustained moderate crouch in the footage (hips 55–65 % of standing, knees 100–115°, held 0.5–1 s).
4. **A button that momentarily deepens the current stance**, self-releasing, like the videos' dips.
5. **Legs that tire** — holding a deep stance costs something real.

**Where I was wrong:** my "three depths" implied we needed a new, deeper place. We do not. **The owner found the smaller and more precise change before I did** — the deep position we have is right, and what no rider does is *live* in it.

**My argument that survived, and that they accepted:** if staying deep is free there is never a reason to come up, so the tall → low → tall rhythm can never emerge and would have to be animated instead. **That is why the cost is in.**

### ⚠️ TWO THINGS THAT MUST BE SETTLED BEFORE THIS IS BUILT (prep round dispatched, read-only)

1. **THE CONVERSION NOBODY HAS MEASURED.** The videos report depth as **a percentage of standing hip height**; our stances are in **metres**; **the game's own standing hip height has never been measured.** So the two frames cannot currently be compared, and **a Crouch rework tuned on a guessed conversion would be the twenty-first frame error.** The prep round measures it and re-expresses all four stances as percentages. It is also **re-checking `video-ref-3.md`'s claim** that the deep spikes are *"below the game's Crouch (0.65 m) and at or below its Compress (0.55 m)"* — **that claim may itself compare a hip fraction to a stance metre with no conversion.**
2. **A TIMESCALE OBJECTION TO "LEGS THAT TIRE", MINE, NOT YET CONFIRMED.** Muscle fatigue acts over **tens of seconds**; the footage's dips last **0.25–0.7 s** and the whole cycle **1–1.5 real s**. **If that holds, fatigue cannot be what brings a rider up after half a second** — it would only stop a rider camping in a crouch for ten seconds or more. **Worth having, but it will NOT produce the rhythm, and the owner has been told so plainly before the build is spent.** The prep round confirms or refutes it and, if I am right, **names what actually brings a surfer up out of the dip in half a second** (candidates: the turn ending; unweighting to change rail; the board's own loading and unloading; extending through the exit to project speed).

**The mechanism constraint:** fatigue is legitimate **only** as a fall in what the legs *can* do — their available force or torque declining with sustained effort and recovering when unloaded. **Never a brake, a damper, an added torque, or a timer that moves the body.** `?legPower=cap` already exists and the prep round says whether fatigue belongs there.

**Still unasked:** whether the dip fires **on the owner's input only** or **automatically at turn entry**. **Default to their input.**

### ⚠️ "LEGS THAT TIRE" IS REVERSED — INFINITE STAMINA STANDS. Do not build fatigue.

The owner reversed it within the hour, after being shown the timescale objection:

> *"lets stop the work of legs that tire, lets leave it as infite stamina"*

**So: no fatigue, no stamina drain, no cost on holding a stance. Stamina is infinite and that is settled.** The prep round's fatigue research was stopped mid-flight; its stance-height task continues.

**Why they were right to reverse:** fatigue acts over **tens of seconds**, while the footage's dips last **0.25–0.7 s** and the whole cycle **1–1.5 real s**. It could never have produced the rhythm — it would only have stopped a rider camping in a crouch for ten seconds or more. **Building it would have spent a round and a ride on something that cannot deliver what it was wanted for.** Raising the objection *before* the build was the cheapest thing done all day.

**WHAT THIS COSTS, AND IT SHOULD BE SAID PLAINLY:** my argument for the cost was that *if staying deep is free there is never a reason to come up, so the tall → low → tall rhythm cannot emerge and has to be animated instead.* **That argument is unanswered, not refuted** — it is simply no longer being acted on. **So the rhythm will not appear on its own.** Either it is driven by something else (see below), or it is authored.

**THE AGREED DESIGN, now final:**
1. **Keep all four stances** — Tall, Crouch, Compress, Snap.
2. **Keep Compress's depth.**
3. **Rework Crouch** to the footage's sustained moderate crouch.
4. **A button that momentarily deepens the current stance**, self-releasing.
5. **Infinite stamina. No fatigue.**

**THE QUESTION THIS PROMOTES TO THE TOP:** if neither fatigue nor a timer brings the rider up, **what does?** Candidates, none yet established: **the turn itself ending; unweighting to change rail; the board's own loading and unloading of the legs; extending through the exit to project speed.** The last is the most promising because it is a *reason* to rise rather than a limit on staying down — and a reason is what makes a skill emerge. **This is the next design question for the owner, and it is more interesting than the one just closed.**

**Still unasked:** whether the deepen button fires **on the owner's input only** or **automatically at turn entry**. **Default to their input.**

## STANCE FRAME (merged `63b4295c`, PR #388) — THE LADDER IS MEASURED, THE OWNER'S INSTINCT HOLDS, AND THE DIP ALREADY EXISTS IN THE CODE

`docs/research/new-rider/3.5/stance-frame.md`. **The caller verified every code line below personally.**

### The conversion, and my brief picked the wrong denominator

**Standing hip height is 0.78 m above the deck** (`riderPosture.ts:100`, the pelvis part's placed height — and that file says at `:83–87` that these heights are *"illustrative, not measured"*). `AttachedRider.ts:3853` uses it as the stance's hip. **The game's own STRAIGHT leg puts the hip at 0.88 m** (`:3854`, `stance + LEG_EXTENSION`, `LEG_EXTENSION = 0.1` at `:808`).

**0.88 m is the right denominator and 0.78 m is not.** All four video documents read the rider's upright, between-turns stance at **75–95 %, never 100 %** — their 100 % is a straight-legged stand no rater ever sees. Against 0.88 m the game's Tall reads **89 %, inside the footage's own resting band**; against 0.78 m it reads 100 %, outside every clip's. **The two frames differ by up to 20 points — more than the gap between the game's Crouch and its Compress.** This is a calibration against the videos' own resting reading, not a preference.

| stance | leg depth | hips, m | **÷ 0.88 m** | footage |
| --- | --- | --- | --- | --- |
| Tall | 0 | 0.78 | **89 %** | resting band 75–95 % ✔ |
| Crouch | 0.195 | 0.585 | **66 %** | **no counterpart in any clip** |
| Compress | 0.30 | 0.48 | **55 %** | sustained crouch 55–65 % ✔ |
| Snap (shipped) | 0.30 | 0.48 | 55 % | — |
| tuck / `?snapDepth=deep` | 0.45 | 0.33 | **38 %** | deep spikes 35–50 % ✔ |

### "Compress should be quite deep already" — THE OWNER IS RIGHT, and now we know what it is right FOR

**Compress at 55 % sits exactly in the footage's sustained, holdable crouch band (55–65 %).** So Compress's depth is already correct **for the moderate crouch they wanted kept.** The footage's **deep spikes are 35–50 %**, and Compress is 5–20 points shallower — nowhere near them.

> **So the 0.5 s dip belongs deeper, at 0.34–0.47 m of leg depth — which is `MANUAL_CROUCH_DEPTH` = 0.45 m, the tube tuck, ALREADY IN THE CODE and already shipped as the opt-in `?snapDepth=deep`.**

**Crouch is the stance that is actually wrong.** Its 0.195 m / 66 % falls in the gap between the footage's resting band and its crouch band — **no counterpart in any of the four clips.** The footage wants **0.21–0.30 m**.

**So the ladder the footage asks for is 0 / ~0.30 / ~0.45 m — and all three depths already exist as constants.**

**THE COLLISION TO RESOLVE BEFORE BUILDING:** move Crouch to 55–65 % while Compress keeps 55 %, and the two end up **0–10 points apart** — which is precisely the defect 3.3e measured **on the rider the owner actually rides**: on `?rider=new`, Compress adds only **0.025–0.115 m** over tall in 4 of 6 runs, against **0.300–0.336 in 6 of 6** on the default rider. **Crouch and Compress would collapse into each other.**

### THE ONE THING THAT BLOCKS THE BUILD

**`stanceAt` clamps the depth at 0.30 m** — `predictiveBalance.ts:607`, `Math.min(STANCE_TABLE[2].depth, depth)` (read and confirmed). **So every stance deeper than Compress — the tuck, `?snapDepth=deep`, and the dip if it goes where the footage says — is INVISIBLE TO THE BALANCE PLANT**, which designs it with Compress's pendulum length, Compress's body inertia and Compress's bank limit. **A fourth `STANCE_TABLE` row is needed**, and `BODY_FRONTAL_SHARE` (`:595`) and `hipRange` (`standingBody.ts:98–103`) are keyed on the same three depths.

### AND THE DIP SELF-RELEASES FOR A REASON WE ALREADY HAVE — no stamina system needed

**`kneeStrength` already makes the legs weaker as the dip deepens: 3.0 / 2.25 / 2.1 / 1.9 body weights** tall / crouch / Compress / tuck (`standingBody.ts:113–117`, `KNEE_TORQUE = 300`), matching **Zöger 2025 (n = 28)** and **Lynch 2021 (n = 59)** in direction and roughly in magnitude. **That is a static strength curve, not fatigue** — so it survives the owner's infinite-stamina ruling untouched, and it is the mechanical reason rung 3 should spring back. **It needs no new quantity.**

### WHAT BRINGS A SURFER UP IN 0.25–0.7 s — it is not fatigue, and (a) is measured

(a) **the turn ends — 0.96 ± 0.04 s (n = 6 riders / 835 turns, Forsyth 2024) and 0.8 ± 0.03 s (n = 4 / 2 060, Shormann 2020)** — high confidence and quantitative. **The dip's duration IS the turn's duration.**
(b) the legs cannot hold the load down there (1.9–2.25 vs 3.0 BW, three agreeing samples) — high in direction.
(c) the leg's travel runs out, so extension is the only move left — **certain, it is our own code.**
(d) extending through the exit drives the turn (Komissarov 2022, Kogelbauer 2024) — **borrowed from ski and skate, and the ski sign is OPPOSITE to the surf footage's. Do not lean on it.** (My own earlier guess that (d) was "the most promising" is therefore withdrawn; (a) is the answer.)

### THE ERROR BAR — carry it to the owner and do not tune past it

±10 points of video error is **±0.09 m** on a 0.88 m leg, and the denominator spread is worth another **±0.1 m**. **The conversion is good to about ±0.1 m against a ladder whose entire travel is 0.45 m.** Build to the three rungs and **judge by riding; do not tune to the centimetre.** The knee-angle cross-check (footage 100–115°; our Crouch 82.5°; the drawn rig's gauge 104°/102° at a 0.117 m drop) brackets the hold at **0.12–0.20 m** — a **0.1 m disagreement with the percentage route, unresolved on paper**, and that is the same error bar showing honestly.

### THE TWENTY-FIRST FRAME ERROR, in three of our own documents — and the conclusion survives it

`video-ref-3.md`'s "0.65 m" and "0.55 m" are `STANCE_TABLE`'s **whole-body centre-of-mass height above the feet** (`predictiveBalance.ts:555–557`, defined at `rollModel.ts:27–29` as the inverted pendulum's length), **not hips.** The hips in those stances are **0.585 and 0.48 m** — the CoM sits a constant **6–7 cm** above the pelvis in every stance, **a quarter of Compress's whole travel.** It propagated `video-ref-2.md:44` → `video-ref-3.md:37,57` → `kirra-reference-50-196s.md:103` (which states *"I did not re-read the rider code"*). **Converted properly, the spikes at 0.31–0.44 m of hip ARE deeper than both and land on the tube tuck — so the conclusion survives and only the arithmetic was wrong.**

**ROOT CAUSE FIXED:** `.claude/skills/surf-video-read/SKILL.md` asked for *"hip height as a fraction of standing height"* and **never defined the denominator.** It now says **straight-legged standing hip height**, explains why 100 % is a pose that never appears in a clip, and **forbids setting a video fraction beside a game metre without converting**, pointing at `3.5/stance-frame.md`.

## CROUCH COLLISION DIAGNOSED (merged `ace845fe`, PR #390) — ⚠️ COMPRESS IS NOT SHALLOW. TALL SINKS. And a published number of ours was 64–93 % frozen frames.

`docs/research/new-rider/3.5/crouch-collision.md` + probe `3.5/depth.ts`. **Read-only; 0 files under `src/`.** Population for every number: the Canyon-matched `FaceWater` (1.4 m, 2.6 m deep, 16°, 5.7 m/s — **a fit to Canyon, not Canyon**), 3 entry speeds × 2 sticks = **6 runs per stance per rider**, live window 0.5 s → the frame before `attached` goes false (**6 of 6 fall on both riders**). Per stance, never pooled.

### PROBLEM A — MY BRIEF'S PREMISE IS REFUTED. The category was a fourth one I did not list.

**The new rider achieves 100–111 % of its commanded depth — and reaches it FASTER than the default rider** (0.300 m at **0.600–0.717 s** vs **0.767–0.817 s**; `rest − got` = 0.000–0.003 m). All three of my candidate bugs are answered with a column: the command **arrives** (`cmd` 0.300 every live tick), is **followed**, and is **not lost** (minimum `rest` after arrival 0.295–0.298 m, in 1–11 ticks of 31–164).

> **The fourth category: THE DATUM MOVED.** Tall's own target reaches **0.003–0.299 m with nothing pressed**, putting its hips at **0.518–0.777 m** — within **0.067 m** of Compress's.

| live frames | `cmd` | `rest` | `got` | hips |
| --- | --- | --- | --- | --- |
| Compress, `?rider=new` | 0.300 | 0.300–0.333 | 0.300–0.329 | **0.451–0.480 m** |
| Compress, default | 0.300 | 0.300 | 0.298–0.299 | **0.481–0.482 m** |
| tall, `?rider=new` | 0 | 0.003–0.270 | 0.003–0.262 | **0.518–0.777 m** |
| tall, default | 0 | 0.000 | ≈0 | **0.780–0.781 m** |

**Compress is the same stance on both riders within 0.031 m. TALL is not.** Δ tall→Compress is **0.066–0.297 m (new)** against **0.299–0.300 (default)** — **the gap closed from the top, not the bottom.**

**Cause, read not inferred:** `stanceRoom(0).kneeTravel` **is** `CROUCH_DEPTH` = 0.30 (`humanBalance.ts:160`, verified: `at(0.3, 0.15, 0, 0.195)`), and `prepareLeg` **adds the balance's knee correction on top of the command** — `asked = Math.min(asked, -(heldDepth + human.knees × travel))` (`AttachedRider.ts:4088`, verified). **So a standing rider at `knees` = 1 sinks 0.295 m for free in 1.4 s, and the button then only adds 0.05 m.** This is **step 3.3f's finding, independently reproduced on a probe written from scratch.**

### ⚠️ 3.3e's PUBLISHED NUMBER — WHICH I QUOTED TO THE OWNER — WAS A FROZEN-FRAME ARTEFACT

3.3e's "Compress adds only 0.025–0.115 m in 4 of 6 runs" **reproduces exactly on its own window** (0.025 / 0.045 / 0.047 / 0.115 / 0.188 / 0.250 — its published band to the thousandth) **with 0.64–0.93 of that window being FROZEN FRAMES.** Right arithmetic, wrong window — **`AttachedRider.separate` (`:4586`) never sets `phase` or `upright`, so every rider column freezes after separation**, and that known trap had already corrupted a published figure. **The twenty-second.** *I presented that number to the owner as the collision.*

**Nothing clamps, scales, filters or rate-limits the depth downward:** the feet-only-push `slack` clamp (`:4137`) binds in **0.00 of live ticks in all three new-rider stances**; `CROUCH_SPEED`/`CROUCH_ACCELERATION` are identical on both riders.

### THE FOURTH `STANCE_TABLE` ROW IS NEEDED TODAY, NOT JUST FOR THE DIP

On the shipped `?rider=new` the **achieved** depth is already past `stanceAt`'s 0.30 m ceiling in **0.28–0.95 of Compress's live ticks, 6 of 6 runs** (0.006–0.417 of Crouch's), because the knee drop adds up to 0.044 m. **Cost today ≈0.042 m of pendulum length, 4 % in ω₀ — small, reported not promoted.** Missing-row cost if the dip goes to 0.45: pendulum **37 % high**, ω₀ **15 % low**, plant inertia **1.9×**, `riderYawInertia`/twist frozen at Compress's, and with `riderCost`'s `feetReach` the **bank limit frozen too**. **Measurable, not a guess:** `3.2/inertia.probe.ts` yields `height`/`lower`/`upper`/`BODY_FRONTAL_SHARE` from de Leva's segments — one posture line and a run.

**Two of my worries cleared by reading:** the plant is fed the **achieved** depth (`yawDepth`, `:3622, 4497`), **not** the commanded one, so it is *not* solving a knee-dropped tall stance on a tall pendulum; and **`stanceRoom` already has a 0.45 m row and `hipRange` already covers 0.30–0.45 m** — only `STANCE_TABLE`/`stanceAt` and `BODY_FRONTAL_SHARE` are keyed on three depths. **Half the fourth-row worry was unfounded.**

### PROBLEM B — the measured ladder is NOT the constants' ladder

On `?rider=new`, as % of the game's own straight leg (0.88 m): **tall 59–88 %, Crouch 56–66 %, Compress 51–55 % — OVERLAPPING**, with **0.26 m of spread on tall (86 % of Compress's whole travel) that nothing the player does controls.** **The measured Crouch already reaches inside the footage's 55–65 % band.**

**So the collision is not a design problem. It is the uncommanded knee drop.** Four options, costs stated, **none picked** (the owner decides):

1. **Crouch → 0.27–0.30, Compress → 0.34–0.45.** Touches `CROUCH_SHARE` and `CROUCH_DEPTH` — and `CROUCH_DEPTH` is **the unit for `SNAP_DEPTH`, `SNAP_DEPTH_DEEP`, `CARVE_FLEX`, `SNAP_DRIVE_DEPTH`, the tuck blend, the `deepest` window and the default rider's leg softening: one constant, six behaviours.** Fourth row + `BODY_FRONTAL_SHARE` required. Breaks: at the bands' inner edges the two end **0.04 m apart** — the very separation complained of; `stanceRoom(0.34–0.45).kneeTravel` = 0.036–0, so **the balance's knee strategy is nearly disabled in both deep stances**; every 3.2–3.4 population re-bases.
2. **Crouch → 0.27–0.30 alone, Compress held.** **One number, no fourth row, no re-basing — cheapest by far.** Breaks: at 1.00 Crouch **is** Compress (0.03 m apart at 0.90) — two buttons, one stance; and "Tall absorbs the gap" has nowhere to go, since **what already fills 66–89 % is the uncommanded knee drop.**
3. **Ladder untouched, dip on the new button.** No depth constant moves; 0.45 exists twice already (`MANUAL_CROUCH_DEPTH`, `?snapDepth=deep`), so it is an input plus a ~0.5 s clock. Fourth row required. **Lowest risk to everything tuned at 0 / 0.195 / 0.30.** Breaks: Crouch keeps 66 %, which no clip shows, and the footage's holdable crouch stays covered by Compress under the wrong name — **a naming problem, the owner's to accept.**
4. **Settle the ladder's DETERMINISM before its values** — `?kneeRoom=achieved` (shipped, opt-in, **off** by default) lifts tall's hips 0.518–0.777 → **0.615–0.777 m** and the Δ floor **0.066 → 0.157 m** (22 % → **52 %** of the designed 0.30). Answers none of B; **makes B judgeable by riding.**

### THE COUPLING THAT DECIDES THE ORDER

**A and B are NOT the same thing — but B cannot be judged by riding until A is settled**, because whatever B picks will be ridden on a tall stance that wanders 0.26 m on its own. **The owner's instruction was "fix the crouch collision first then build the dip", and this is what that means concretely: option 4 is the fix, and it is already shipped behind a switch.**

**Carried, settled:** `kneeStrength` 3.0 / 2.25 / 2.1 / 1.9 body weights comes from **geometry alone** (`standingBody.ts:113–117`), matching Zöger 2025 (n = 28) and Lynch 2021 (n = 59) — a static strength curve that **survives the infinite-stamina ruling intact**, so **every option inherits a self-releasing deep rung for free. No stamina system is proposed anywhere.**

## STEP 3.5a (PR #389, **NOT MERGED — a test gap, see the end**) — ⚠️⚠️ THE CAP THE OWNER AUTHORISED ALREADY SHIPS, AND TIGHTER. I PUT THE QUESTION TO THEM ON A WRONG FACT.

**Verified by the caller directly in `AttachedRider.ts` at `1a2cfd65`:**
```
const most = this.planing ? Math.min(MAX_BANK, Math.atan((speed*speed)/(WATER.gravity*radius))) : 0;
const asked = Math.max(-most, Math.min(most, this.steer*railRange + ...));   // the steer's reference
const own   = Math.max(-most, Math.min(most, this.steer*railRange + ...));   // the predictive rider's
```
`TURN_RADIUS = 4.5` (`:491`), `PLANING_DROP = 3` (`:343`), the bound at `:3434–3448`. **In place since 2026-10.**

- **`θ_max = atan(v²/(g·R))` already bounds BOTH lines the owner's ruling names** — the predictor's reference *and* the steer's.
- **At `R = 4.5 m` it is TIGHTER than the advisor's 2.0 m at all twelve speeds** — 2.19° vs 4.92° at 1.3 m/s, 29.5° vs 51.9° at 5. **So R_min = 2.0 m is a LOOSENING, not a cap.**
- **Below `PLANING_DROP = 3 m/s` the ask cap is EXACTLY 0** — stick hard over, peak as well as median, `planing` 0.000 across the whole live window of 9 runs. **The rider already asks to stand perfectly plumb there.**
- **THE 42–52° I QUOTED TO THE OWNER IS THE BANK THE BODY *REACHES* AT THE FALL, NOT THE LEAN IT *REQUESTS*.** The request is exactly `steer × 50° + handBend × 5.73°` — **0.00° at stick 0**, confirmed to the digit, peak = median in every run.

> **THE TWENTY-THIRD ERROR, AND THE MOST EXPENSIVE KIND: it cost the owner a decision, not a round.** I asked them to rule on whether the game may cap what the rider asks for, describing a 42–52° ask that does not exist. The quantity was already pinned, and tighter than the fix I proposed. **Before putting a design question to the owner, read the code that would implement it.**

### What the round measured anyway, and it is worth having

**28 arms, 540 runs, 540 of 540 fell, Compress 180 of 180.** The 100 % bar is unmet at every radius and stick setting. Published arms reproduce exactly (`f73-l` 18/18 at 1.450 s; `s16-l` 18/18 at 1.033; `f73-g` 24/24 at 4.650).

- **With the stick CENTRED the cap never clips — all five radii are BIT-IDENTICAL. The build is inert there, and that is the result.** So the 626-of-626 falls and the 20–45° balance-fall population are untouched **by measurement, not by inference.**
- With the stick **hard over** the shipped cap clips **every live tick**, holding the ask at **18–23° against a request of 50°**; **38–48 % of the owner's low cell's live ticks are off the plane, where the cap is 0.0°.**
- **Looser is SHORTER at every stick setting.** Compress medians hard over: ships **1.283 s** → 2 m 0.817 → 1.5 m 0.833 → 4.5 m 0.833 → **9 m 1.133**. `askCap=9` (double the shipped radius) is **the only value that lengthens anything** — 3 cells of 6, 6–8 runs each, fall count pinned at 100 %. **A lead, not a result.**
- **TURN INITIATION DID NOT GET WORSE:** time to 5° of rail **0.333 / 0.317 / 0.333 s** shipped vs the same at 2 m vs 0.350 / 0.317 / 0.317 at 9 m; peak yaw rate **rises** at both ends (100–148 °/s shipped, 165–193 at 2 m, 167–178 at 9 m).
- **BOTH OF THE ADVISOR'S PREDICTIONS ARE REFUTED, and its "locked upright, unable to initiate" failure mode IS THE SHIPPED GAME:** stick hard over at 1–3 m/s the ask is **0.00°** and the board still rails to **56–84°** and swings **21–36° of heading** before falling — never running out of wave. Both predictions reasoned about a quantity that was already pinned.
- **Positive control:** at `askCap=9` the half-stick and full-stick arms are **bit-identical over 18 runs** — both saturate the cap. **The rider acts on the ask, not the stick.**
- **No hidden motors, and none was tempted:** two factors inside one `min`/`max` pair bounding a commanded angle. **No torque, damper, brake or yaw moment; no force function, ledger or solver in the diff.** *"The bound's problem is that it has nothing to bind, not that it fails to hold."*

### Byte-identity measured, Canyon included

`f73-l` exact; the 37 new probe columns move no ride (**0 mismatches over 6 966 column-values of 18 runs**, 73 log lines identical); all five radii bit-identical with the stick centred on three arms. **Canyon byte check PASSED with a fresh spin-up on both legs** (`--state` deleted first so both printed the spin-up line, 48.9 s / 47.0 s; grid B 400 × 451 = 180 400, 3 600 steps): `main` and branch both **`a367d938f15fa934` / `9e5831f80e38abd9`**, the recorded reference. A 240-step imported leg gives `548f3db7ca81d898` / `475f8c56c9debccc` on all three bundles.

### ⚠️ WHY IT IS NOT MERGED — the one real gap

**The full `vitest run` never completed.** The machine has 8 GB and was at **~60 MB of free pages**; three attempts (default workers, `--maxWorkers=4`, `--maxWorkers=2` over `src/physics` alone) **died silently with no summary and no exit output — an OOM kill.** Passed on a quiet machine: **`PhysicalMode.test.ts` 106/106**, **`SurfZoneRunner.test.ts` 43/43** by hand, **`uniformSnapshot` + `poolBarrelPerf` 10/10** (both had failed at 270 s and 102 s against a 60 s timeout *in the saturated run* and pass alone — **load timeouts, not findings**). `tsc -b` clean. **The remaining physics suites were NOT run.**

**The caller checked the machine and found 15 MB of free pages with 8.8 GB of 10 GB swap in use, so re-running them would likely OOM again and would take the machine away from the owner while they are riding.** The merge is therefore **held on the owner's word**, not on a probe bar — the code change is two factors in a `min`/`max` with no force touched and default byte-identity *measured*, so the risk is low, but the suites are a seatbelt and seatbelts are the one thing not to skip.

### Ruling B is unblocked

**3.5a does NOT materially change Compress** — default byte-identical by construction, and with the stick centred identical at every radius across 60 runs. **So Ruling B can be built on exactly the Compress that was measured when it was ruled**, answering the caveat recorded with that ruling. Only caveat is a file one: 3.5a edits `prepareBank`, so **B should start from this branch, or from `main` after it lands.**

## VIDEO REFERENCE 5 (merged `ba3f92ba`, PR #391) — ⚠️ THE OWNER'S OWN FIFTH CLIP SHOWS **HELD LOWS**, AND RULING B'S PREMISE IS NOW CONTESTED

`docs/research/new-rider/3.5/video-ref-5-dave-rasta.md`. "Dave Rasta flowing." — title only, **rider identity not verified**. 12.24 s, **360×640**, ~24 fps, rider **80–120 px** → ±15° on a joint, **±10 points on a hip fraction**. ~60 stills plus zooms at 0.25–0.5 s steps. **Slow-motion factor: could not be determined** (`playbackRate` 1, page silent); looks real time but unproven, **and every duration below depends on it.** Probably more than one wave: same rider and board throughout, no hard cut, but framing changes at 2.5–3.0 s and 9.0–9.25 s → treated as three segments.

### THIN SPOT 1 — ANSWERED, AND AGAINST THE PREVIOUS FOUR CLIPS: **YES, THREE HELD LOWS IN THREE TURNS**

| segment | low period | duration | hips (% of straight-legged standing) | rung |
| --- | --- | --- | --- | --- |
| S1 turn | 0.5 → ~2.25 s | **~1.75 s** | 40–55 % at the deepest | Compress, reaching into the tuck band |
| S2 turn | 5.0 → ~7.0 s | **~2 s** | 45–55 % | Compress / tuck boundary |
| S3 turn | 9.25 s → clip end | **≥ 2.9 s, release never seen** | 45–60 % | Compress, touching the tuck band |

**None is a spike.** The hips stay low across 4–7 consecutive sampled frames while the board turns, and **the rider changes shape inside the low without coming up.**

**Sensitivity to the unknown slow-motion factor, which the round did itself:** at 2× slowed these become ~0.9 / 1 / ≥1.5 s — **still holds.** Only **~3× or more** turns them back into spikes, **and nothing observed suggests 3×.**

**Honest limits, stated by the round:** **solid** that the rider is well below the Tall band for seconds; **weak** at telling 45 % from 60 % in rear views at 100 px. **One rider, three turns, one of them cut off by the clip's end — it did not generalise.** And **trunk foreshortening biases the reported percentages HIGH, so the true holds may be deeper still.**

> **So "across four clips and five-plus riders, nobody holds a deep stance" — which I gave the owner as the basis for Ruling B — is contested by the owner's own fifth clip. This is the FIRST clip that SUPPORTS a held Compress instead of contradicting it.**

### THIN SPOT 2 — the low still arrives at ENTRY (3 of 3, tall before it 3 of 3) — but here it is **not released**

It stays through the peak in 3 of 3 and into the exit in 2 of 3. **So the shape is `tall → held low → tall` on a 2–3 s scale**, not the earlier clips' `tall → brief low → tall` on a 1–1.5 s scale. **Two distinct patterns now exist in the evidence, not one.**

### THE ARMS — a THIRD distinct answer, and a synthesis finally emerges

At the loaded low point of all three turns: **the lead hand is down at the rail, board or knee, and the REAR ARM IS UP AND BACK, fist at about head height or above.** Spread, level arms appear **only in the tall between-turn frames.** **And the rear arm moves against the trunk — which no earlier clip showed.**

Across five clips the arms read: wide-and-level (Kirra first 50 s, Pupo) / both-low-and-in (Nias) / lead-down-other-trailing-low (Kirra remainder) / **lead-down-rear-UP (this one)**. **The synthesis that now fits all five: arms are spread and level only when TALL; as soon as the rider is low the LEAD hand goes down. The disagreement is only about the OTHER arm** — and that may be the manoeuvre, not the rider.

### CROUCH'S 66 % GAP — CONFIRMED A FIFTH TIME

**No sustained frame sits at 66 %.** The rider passes through 65–75 % for ~0.5 s on the way up or down (2.5–2.75 s, 7.5 s) and **never stays.** Five clips, and Crouch-as-shipped still has no counterpart anywhere.

Where the clip's time goes: ~10 of its 25 half-second slots at **45–65 %** (Compress or deeper), ~10 more at **65–80 %**, and the **Tall rung (85–90 %) only at 8.0–8.5 s**, about 1 s, with arms fully spread.

### MAPPING

**Have it:** held Compress depth (**the first clip to support it**); Tall. **Partly:** the deepest hold touching the tuck band (the game has it only as `?snapDepth=deep`); the hand drag but not the stance-tied arm pose; hips over the tail; upper-body lead. **Not at all:** a `tall → low-at-entry → held → tall` sequence **timed to the turn**; and **the lead-hand-down + rear-arm-up pairing at the peak of a held low.** Not in the clip: drop-in, tube ride, pump (no rhythm seen). **Turn length 2.5–3.5 s of video clock — not comparable to the measured 0.96 s bottom turn until the slow-motion factor is known.**

### WHAT THIS DOES TO RULING B — THE OWNER MUST BE TOLD, NOT MANAGED

Ruling B (and its revision) rests on *"four videos, five-plus riders, no held deep stance anywhere."* **That statement is no longer true of the evidence.** The design still has support — Crouch's 66 % is unused in five clips out of five, and the low still arrives at entry in every readable turn — **but "the deep place must stop being somewhere the rider can live" is now contradicted by one of the owner's own references.** The honest position: **two patterns exist, a ~0.5 s dip and a ~2 s hold, and we have one clip for the hold and four for the dip.** Do not quietly keep building the dip as though this clip did not land.

## ⚖️ RULING C (2026-11-17) — "KEEP THE HELD COMPRESS, BOTH PATTERNS ARE REAL"

Shown that their own fifth clip holds a deep stance for 1.75–2.9 s where four earlier clips showed only 0.25–0.7 s spikes, the owner ruled:

> ***"keep the held compress, both patterns are real"***

**So the dip is an ADDITION, not a replacement, and the held Compress is now evidence-backed rather than a compromise.** The design, final:

1. **Keep all four stances. Compress stays HELD** — supported by video 5.
2. **A deepen button = the dip pattern**, self-releasing, landing in the footage's spike band (**35–50 % of standing = 0.45 m of leg depth**, which already exists as `MANUAL_CROUCH_DEPTH` and ships as `?snapDepth=deep`).
3. **Rework Crouch** — still the one unused rung, **confirmed 5 clips of 5.**
4. **Infinite stamina. No fatigue.**

**Supersedes the "three depths" framing and its revision.** Nothing is taken away from the owner.

### THE BUILD ORDER, AND WHY IT SPLITS

**Crouch's VALUE waits on the owner's ride** of `?kneeRoom=achieved`, because tall sinks up to 0.27 m on its own and *"B cannot be judged by riding until A is settled"*. **But two pieces do NOT wait, and one of them is overdue:**

- **The fourth `STANCE_TABLE` row is needed TODAY, not for the dip.** On the shipped `?rider=new` the **achieved** depth already passes `stanceAt`'s 0.30 m ceiling in **0.28–0.95 of Compress's live ticks, 6 of 6 runs**, so the balance plant is already designing those ticks with Compress's pendulum length, inertia and bank limit. Cost today ≈0.042 m / 4 % in ω₀; **if the dip reaches 0.45 m it becomes pendulum 37 % high, ω₀ 15 % low, inertia 1.9×, and the bank limit frozen.**
- **The deepen button** is a new input that need not touch Crouch's or Compress's constants.

**⚠️ A SUBTLETY THAT MUST NOT BE MISSED: the fourth row is NOT purely additive.** Because the 0.30 m clamp already bites in up to 95 % of Compress's ticks, adding the row **changes how existing Compress ticks are planned.** So **it has to be opt-in and its effect on existing Compress measured, not assumed** — otherwise "default byte-identical" is false while appearing true.

**Measure the row, do not guess it:** `3.2/inertia.probe.ts` yields `height`/`lower`/`upper`/`BODY_FRONTAL_SHARE` from de Leva's segments — one posture line and a run. **`stanceRoom` already has a 0.45 m row and `hipRange` already covers 0.30–0.45 m**, so only `STANCE_TABLE`/`stanceAt` and `BODY_FRONTAL_SHARE` are keyed on three depths.

**Still unasked, and the default stands:** whether the dip fires **on the owner's input only** (the default, and what is being built) or **automatically at turn entry** as all five clips show. An automatic dip is the game moving their body for them — the boundary Ruling A sits on — **so ask before choosing automatic.**

## STEP 3.5b (PR #392, **NOT MERGED — classifier refused the merge, so it is the owner's**, like #389) — THE FOURTH RUNG AND THE DIP, BUILT; AND MY "IT SELF-RELEASES FOR FREE" IS REFUTED

Switches, both off by default, both pinned `undefined` in `main.ts`'s online overrides with a test reading `main.ts`:

| | URL | what it turns on |
| --- | --- | --- |
| the fourth rung | **`?stanceDeep=on`** | `STANCE_TUCK` in the balance's plant **and** a fourth gain-schedule knot at 0.45 m |
| the dip | **`?deepen=on`** | the owner's **existing crouch key** reaches the tuck's 0.45 m anywhere, and Compress no longer fades it away |

**They are independent — either rides alone — but the dip wants the row with it** (without it, **0.98–1.00 of the dip's live ticks are clamped onto Compress's plant**).

### The measured row

```
STANCE_TUCK = { depth: 0.45, height: 0.40, lower: 0.857, upper: 2.440 }   BODY_FRONTAL_SHARE_TUCK = 0.2624
```
From `3.2/inertia.probe.ts` — de Leva (1996) segments posed at the tuck's hip height (0.78 − 0.45 = **0.33 m** over the deck), read by the same two functions that **reproduce the three shipped rows to the thousandth.** `height` 0.40 is **both** `design.md`'s own tube-tuck row *and* the probe's 0.394 m, which agree. **The posture is the error bar and it was swept, not asserted:** over back 0.10–0.16 m × lean 0.50–0.90 rad, `lower` ±14 %, `upper` ±18 %, share ±7 %. **Nothing tuned to the thousandth.**

Physics confirmed in a test: pendulum 0.55 → 0.40 m (**the missing row was 37.5 % high**), ω₀ 4.22 → 4.95 rad/s (**15 % low**), `m h²` 22.1 → 11.7 (**1.89×**). New: Compress → tuck, the rider's yaw inertia **on the board falls 31 %** while the **twist rotor's rises 25 %**, as the thighs' share moves from the board onto the twist when the knees fold.

### ⚠️ A SECOND CLAMP MY BRIEF MISSED — the row alone would have changed NOTHING

**`SCHEDULE_DEPTHS = [0, 0.195, 0.3]` (`:1220`) and `PredictiveController.blend` clamps to its last knot at `:1370` BEFORE picking the two designs to blend** — and a design is only ever built *at* a knot. **Verified by the caller directly.** So a fourth `STANCE_TABLE` row on its own would have left every design built at depth 0.30 reading Compress's row. The row reaches the gains **only** through a fourth knot (`SCHEDULE_DEPTHS_DEEP`), which is why one switch turns both on. **My brief's "only `STANCE_TABLE`/`stanceAt` and `BODY_FRONTAL_SHARE` are keyed on three depths" was wrong** (`stanceRoom` and `hipRange` were indeed already done, as it said).

### ⚠️ THE TRAP WAS REAL, AND IT COSTS 0.7 s OF COMPRESS'S RIDE

**Population:** Canyon-matched `FaceWater` (1.4 m, 16°, 5.7 m/s, 2.6 m deep — **a fit to Canyon, not Canyon**), **5 entry speeds × 4 sticks = 20 runs per stance per leg**, live window 0.5 s → the frame before `attached` goes false (**no frozen frames**). Per stance, never pooled.

| stance | fell | median ride | rows bit-identical | ride moved |
| --- | --- | --- | --- | --- |
| tall | 20/20 → 20/20 | 2.883 → **2.883** | **20 of 20** | 0 of 20 |
| crouch | 20/20 → 20/20 | 2.950 → **2.950** | 8 of 20 | 3 of 20, by ±0.017 s (one frame) |
| **Compress** | **20/20 → 20/20** | **3.067 → 2.367** | **0 of 20** | **17 of 20, −1.633 … +0.233 s** |
| default rider | 20/20 each | unchanged | **60 of 60** | 0 of 60 |

> **The correct pendulum, inertia and bank limit make the ride the owner already has SHORTER — 0.70 s off Compress's median (23 %), worst cell −1.633 s, and the fall count does not budge (20 of 20 → 20 of 20, cause `balance` every run).** Three runs gain up to +0.233 s. One cell, one rider.

Under Compress the plant goes L 0.550 **pinned** → 0.522–0.550 m, ω₀ 4.223 → 4.224–4.341, bank limit 4.38° → 4.38–4.62°, and the achieved depth passes the old 0.30 ceiling in **0.11–0.96 of Compress's live ticks, 20 of 20.** **So default-on would have been "byte-identical" in appearance only** — the trap recorded with Ruling C was real. **Crouch is the proportionality check:** the row's effect scales with how far past 0.30 m the leg actually got.

### ⚠️ THE DIP DOES NOT SELF-RELEASE, AND MY REASON WAS WRONG — I told the owner this twice

`?deepen=on` puts the hips at **0.331–0.353 m = 38–40 %** of the 0.88 m straight leg, **inside the footage's 35–50 % spike band** (20 runs). But:

| hold | reached 0.45 m | time to reach | **rose while still held** |
| --- | --- | --- | --- |
| 0.25 s | **0 of 19** | — | **0 of 19 runs, 0 ticks** |
| 0.50 s | 7 of 19 | 0.450–0.483 s | **0 of 19 runs, 0 ticks** |
| 0.70 s | 15 of 19 | 0.450–0.517 s | **0 of 19 runs, 0 ticks** |
| 1.50 s | 15 of 19 | 0.450–0.517 s | **0 of 19 runs, 0 ticks** |

**The dip's duration is the press's duration, full stop. And the reason I gave for a free self-release cannot work: `kneeStrength` bounds the FORCE the legs may push with, not the LENGTH they are held at** — the caller verified it returns `2·KNEE_TORQUE / d`, a force. **Too much load makes the body sink BELOW the rest, never rise.** **I told the owner "it springs back for a physical reason you already own" in two separate messages. That was wrong.** **A self-release needs a mechanism we do not have, and it would be a clock or a new rule. None is built, proposed or hidden.**

What the measurement does give: the leg's own pace needs **0.45–0.52 s** for the last 0.15 m (`CROUCH_ACCELERATION` 6 m/s², `CROUCH_SPEED` 1.5 m/s), so **a 0.25 s press never arrives** and the footage's 0.25–0.7 s band is **only half-reachable**; a 0.5–0.7 s press gives a whole tall → low → tall cycle of **0.85–1.05 s**, inside the footage's 1–1.5 s.

**And the deep stance is a worse place to live, on this cell:** held at the tuck for the whole ride the median is **1.650 s** (`?deepen=on`) or 1.750 s (with the row), against shipped Compress's 3.067 s. **A finding, not a bug** — and note it cuts *against* the four clips' dip reading and *with* video 5's holds being something other than a resting place.

### Seatbelts

**Default byte-identity MEASURED:** same probe on `main` and the branch, no switch set — **140 runs × 38 columns, 0 mismatches** (60 `?rider=new`, 60 default, 20 tuck arm); **the default rider is inert under `?stanceDeep=on` too, 60 of 60 identical with the switch ON.** **Canyon byte check passed on BOTH paths** at 240 steps (grid B 400×451 = 180 400, wrapper prepended): fresh spin-up `e3dbec2465df6c10`/`abb6419d6cca4c3a` identical; both-imported `548f3db7ca81d898`/`475f8c56c9debccc` identical, the pair the handoff already records for a 240-step imported leg. **Caution (3) reproduced on one bundle** — the two paths give different pairs. The 3 600-step reference is **not** quoted as a pass (different step count). Suites: `src/physics` **58 files / 637 passed** (21 expected fails), `src/scene/rig` + `src/game` **70 / 740**, `SurfZoneRunner` **43/43** by hand, `predictiveBalance.test.ts` 22/22, `PhysicalMode.test.ts` 107/107, `tsc -b` clean. **No force, torque, damper, brake, impulse or velocity assignment in the `src/` diff** — the caller read all 35 deletions and all are replacements in place.

### THREE QUESTIONS FOR THE OWNER

1. **The row costs 0.7 s of Compress's median ride on this cell, with falls unchanged at 100 %.** It is the *correct* pendulum, inertia and bank limit — and it makes the ride they already have shorter. **Keep it, or hold it until the dip is ridden with it?**
2. **Should the dip be automatic at turn entry?** All five clips tie it to entry; what is built is **their input only.**
3. **Nothing can bring the dip up on its own.** If they want that, it is **a clock or a new rule, and it needs their ruling before anyone builds it.**

## ⚖️ RULING D (2026-11-17) — "KEEP THE ROW"

Asked whether to keep the measured fourth rung — **the correct pendulum (0.40 m, not a 37.5 %-high 0.55), the correct inertia (1.89× out) and the correct bank limit — knowing it takes 0.70 s (23 %) off Compress's median ride on 20 runs with the fall count unchanged at 20 of 20**, or to hold it until the dip had been ridden with it, the owner ruled:

> ***"keep the row"***

**Read as: the correct physics SHIPS — default, not parked behind a switch**, since keeping it behind a switch is indistinguishable from holding it. **The owner was told that reading explicitly and that it is one line to reverse.**

### WHAT THIS COSTS, AND IT MUST BE SAID IN EVERY ROUND FROM NOW ON

> **Every ride time this track has published was measured on a pendulum 37.5 % too long and an inertia 1.89× out, in whatever share of Compress's ticks passed the old 0.30 m ceiling (0.11–0.96, 20 of 20 runs).** Making the row default **re-bases all of them**, including the standing reference arms every round cites — `f73-l` **18 of 18, 0.617–2.533 s, median 1.450 s**, `s16-l` 1.033 s, `f73-g` 4.650 s.

**So the next round's first job is to RE-MEASURE the reference arms on the new default and replace those numbers**, or every future byte-identity check and every ride comparison is against a figure from the wrong plant. **Until that is done, do not compare a new ride time to a pre-Ruling-D one.** Old numbers are not wrong *as records*; they are records of a different plant.

**Keep a switch for the old behaviour** (e.g. `?stanceDeep=off`) so the two can still be A/B'd — the comparison is the only way to price anything against the track's own history.

**Not changed by this ruling:** the fall counts. **20 of 20 → 20 of 20, cause `balance` in every run**, so nothing about the falls is re-based — only the ride times. Compress's and Crouch's **depth values** also stay out of scope (Ruling C, and Crouch's value still waits on the `?kneeRoom=achieved` ride).

### STILL OPEN, BOTH NEEDING THE OWNER

1. **Should the dip fire automatically at turn entry?** All five clips tie it to entry; what is built is **their input only.** An automatic dip is the game moving their body for them — Ruling A's boundary. **Ask, do not assume.**
2. **Do they want the dip to self-release at all**, knowing `kneeStrength` cannot do it (it bounds force, not length) and that **it would have to be a clock or a new rule?** Measured: **rose while still held, 0 of 19 runs, 0 ticks, at every hold length.**

**And PRs #389 (the ask-cap) and #392 (this row and the dip) are both the owner's to merge** — the classifier refused both.

## VIDEO REFERENCE 6 (merged `ce2cb0ee`, PR #393) — DEPTH TRACKS THE **MANOEUVRE**, AND TWO SETTLED RULES BREAK

`docs/research/new-rider/3.5/video-ref-6-mason-ho.md`. Mason Ho, @ripcurl Short, 25.98 s, **read after 11 s only on the owner's revised scope**. **The best-quality read of the series: 720×1280 with the rider 200–300 px, 2–4× every earlier clip.** Hard cut at 10.2 → 10.7 s, so the post-11 s footage is its own shot; he is invisible 12.95–16.30 s, long enough to hide a splice, so conclusions are per segment.

### THE LOWS — there are none

| # | window | duration | hips | rung | starts | released | manoeuvre |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | 11.32 → 11.95 | **≈0.63 s** | 65–75 % read (55–75 % with camera bias) | **the Crouch gap (66 %)** | **BEFORE the turn** — end of the pop-up, through the drop | **Yes, released INTO the turn** | take-off + drop, **not a turn** |
| L2 | 12.85 → 12.95 | ≈0.10–0.15 s | 65–75 % | Crouch gap | board running straight | not seen | **brace against foam — no game name** |
| L3 | 17.40 → 17.55 | ≈0.15 s | 75–80 % | Tall, low edge | mid-trim, no direction change | not seen | trim, a weight settle |

**No sustained low below 65 %. Nothing in the Compress band (55–65 %). Nothing near the tuck. Held lows: 0. Dips: 0.**

### WHAT DISTINGUISHES A HELD LOW FROM A DIP — **the MANOEUVRE, and the zero is the evidence**

The round says plainly it **cannot** separate the candidates from a clip containing neither, and reports itself as a **one-turn read.** But across six clips depth now tracks **how hard the manoeuvre loads the legs**: **deep spikes with snaps, lip hits and tubes (clips 1–4); held lows through long carves (clip 5); and here — a drop, one unhurried bottom turn and a coast along a shoulder — no low at all.** A pro rider, same sport: **when nothing asks the legs to bend, they stay long.**

> **This weakens "the rider" as the explanation — a sixth rider produced neither pattern — and supports the manoeuvre as the controlling variable.** Wave shape, speed, distance travelled and rail engagement: **cannot tell, stated as such.**

**And it names a THIRD kind of low neither category covers: a landing/absorption crouch that the NEXT manoeuvre spends** — not a turn-entry dip, not a sustained carve low.

### ⚠️ RULE BREAK 1 — the low can come BEFORE the turn and be spent BY it

All five earlier clips put the low at **turn entry: 8 of 8 readable turns.** Here he is **lowest at the end of the drop, already extending when the board starts to come round, and TALLEST at the turn's peak.** So `tall → low-at-entry → held → tall` **is not present**; the sequence is **low → tall, with the turn in the tall half.** **Now 8 of 9.** Caveats given: one turn, and a bottom turn off a take-off, so it may say more about take-offs than about turns.

**Notably this is the one time the ski/skate sign matches** — `stance-frame.md` §6(d)'s *extend through the arc*, which had disagreed with all the surf footage. **It was retired as "borrowed from ski and skate, opposite sign"; it now has one surf frame on its side.**

### ⚠️ RULE BREAK 2 — "tall ⇒ arms spread" is DEAD

Four arm patterns in 2.9 s: pop-up, **both hands on the deck/rail**; drop into the turn, **lead hand low + rear arm UP to head height** (video 5's pairing, **reproduced on a different rider** — caveat: which arm is lead is inferred from the nose direction, not observed); tall trim after the turn, **both arms spread wide and level** (5 frames, classic Kirra/Pupo); tall trim on the shoulder, **both arms hanging LOW below the waist** (7 frames, **no arm above the shoulder in any of them**).

> **He is in the Tall band in both of the last two, by the same measurement, and the arms are completely different. Arm height is NOT a function of leg depth. It tracks the manoeuvre.** The five-clip synthesis ("spread and level only when tall") is refuted.

### SLOW-MOTION FACTOR BOUNDED — a first for this series

**Not slowed, and ≥2× is ruled out.** `playbackRate` 1, nothing in title or page. The physical argument: **pop-up 0.20 s** (prone 11.117 → on feet 11.317) against published pop-ups of 0.4–0.7 s, so a 2× slowdown needs a real pop-up of ≤0.13 s; and **the bottom turn reads 0.35–0.40 s** against measured real bottom turns of **0.96 ± 0.04 s and 0.8 ± 0.03 s** — **far too short to be slowed.** Best reading: real time, possibly slightly sped up. A frame-cadence test **failed its own control** (same timestamp, two hashes) and is reported as a failure, not a number.

**Worth noting on its own: a real bottom turn here is 0.35–0.40 s against the 0.8–0.96 s this track has been using as the published benchmark.** Either this turn is unusually fast or the benchmark does not describe this kind of turn.

### THE 66 % CROUCH RUNG — something is finally near it, but it is not a riding stance

~0.6 s at 65–75 %, **the first time in six clips.** But **it is a drop, not a riding stance**, and the error bar spans the rung. **Not a confirmation** — and L1's own number (68–74 % read) is the one the doc flags as **not to be quoted without its caveat**, because a behind-and-above camera over-reads a folded trunk by up to 10 points, making **"does the deepest moment touch Compress" genuinely undecidable.**

### TWO METHOD FINDINGS NOW FOLDED INTO THE SKILL

1. **The stale-frame trap is worse than a 1 s wait fixes.** The pane falls to `document.hidden`, **painting freezes, and a screenshot silently returns the previous frame** — a failure that looks exactly like data. Proven defences, now in the skill: **print the reached `currentTime` and a frame counter into the canvas**, and **take two screenshots per draw and read the second.** Closing the artifact pane restored painting once; a local HTTP sink would bypass it but the pane blocks localhost with `ERR_BLOCKED_BY_CLIENT`.
2. **Above ~200 px the binding error is no longer resolution but the HIP LANDMARK** — a waistband sits at ≈0.60 of stature where the trochanter is at 0.53, so **±10–15 points on every hip figure however sharp the image.** Read from a **shoulder-to-waistband** scale, cross-check against head-to-hip, and **report disagreement rather than picking a winner.** Video 6 also reported **no knee angles at all** rather than guess them — the right call, now written down.

## ⚠️ RULING D'S PRICE WAS WRONG — CORRECTED BY STEP 3.5c (pushed to `claude/35b-fourth-row`, so **PR #392 now carries 3.5b + 3.5c as ONE merge**, still the owner's)

**The 0.70 s I quoted the owner is the PLAIN `?rider=new`'s. On the rider they actually ride it is +0.050 s, and on all three reference arms it is 0.000 s.**

| Compress, 20 runs, same face / entries / sticks | old plant | new default | Δ |
| --- | --- | --- | --- |
| plain `?rider=new`, 3.5b's own probe and cell | 3.067 | 2.367 | **−0.700 s** |
| plain `?rider=new`, this round's probe | 3.083 | 2.367 | **−0.716 s** |
| **`?rider=new&feltFrame=deck&riderBody=two` — the owner's own address, s16** | 2.517 | **2.567** | **+0.050 s** |
| the same, **f73 (the owner's own slope)** | 2.200 | **2.250** | **+0.050 s** |

**Cause, read then measured:** `3.5/depth.ts:180–187` passes **neither `feltFrame: 'deck'` nor `riderBody: 'two'`**, so 3.5b's headline is the **point-mass, world-felt-frame** rider. Swapping only that one thing moves the row's effect from **−0.716 s to +0.050 s.** The row is just as *active* on the owner's rider (15 and 17 of 20 runs move, single runs −1.450 … +1.533 s) — **the net loss is what is absent, not the effect.**

**3.5b is not wrong:** its arm is correctly measured and correctly labelled `?rider=new`. **What was wrong is my carrying that number to the owner as "the row's price" without saying which rider — and the ruling was taken on it.** The twenty-fourth number in the wrong frame, and the second time today a decision was put to the owner on one (the ask-cap was the first). **Falls are unchanged everywhere: 20/20 → 20/20, 18/18, 24/24. No fall count moves.**

### RULING D's "RE-MEASURE THE REFERENCE ARMS" IS DONE — AND NOTHING NEEDS REPLACING

| arm | published (old plant) | **new default** | runs moved |
| --- | --- | --- | --- |
| `f73-l` | 18 of 18, 0.617–2.533 s, median **1.450 s** | 18 of 18, 0.617–2.533 s, median **1.450 s** | 2 of 18 (Compress), −0.084 … +0.017 s |
| `s16-l` | 18 of 18, median **1.033 s** | 18 of 18, median **1.033 s** | 2 of 18 (Compress), −0.034 … −0.017 s |
| `f73-g` | 24 of 24, median **4.650 s** | 24 of 24, median **4.650 s** | 1 of 24 (Compress), −0.200 s |

Per stance identical on all three; **tall and crouch bit-identical run for run.** **So the three figures every round cites can be quoted as the NEW plant's, unchanged** — and the earlier warning that *"no new ride time may be compared to a pre-Ruling-D one"* is **withdrawn for these three arms.** It still holds for any figure measured on the plain `?rider=new` cell, where the plants genuinely differ by 0.7 s.

### The flip, and the seatbelts

**`?stanceDeep=off`** gives the old three-row ladder and the 0.30 m clamp; **nothing** gives the fourth rung (what now ships); `?stanceDeep=on` says the shipped behaviour out loud so 3.5b's published addresses keep working. **Five executable lines**, `DEFAULT_WEIGHTS.stanceDeep = true` and `?? true` at the two read sites. **All 50 `src/` deletions read individually — every one a comment or a type/assignment line replaced in place. No force, torque, damper, brake or velocity assignment.**

- **`?stanceDeep=off` is byte-identical to the pre-flip default on all three arms: 54 runs × 359 summary columns, 0 mismatches (`cmp` on whole files)** — and the pre-flip default reproduces the published figures exactly, **so the chain closes to print.**
- **The new default is byte-identical to the pre-flip `?stanceDeep=on`**, same 54 × 359. **The flip is a default change and nothing else; no third behaviour appeared.**
- Second instrument: `depth.ts` reproduces 3.5b's published `off` leg **60 of 60** and its `on` leg **60 of 60**, including 3.067 → 2.367.
- **THE CANYON REFERENCE PAIR DID NOT MOVE**, and this check is stronger than 3.5b's: **3 600 steps, FRESH SPIN-UP** (the "spun up on the CPU in 49.0 s" line printed — the path the reference was taken on), wrapper prepended **and verified by reading the bundle's first line**, grid read **B 400 × 451 = 180 400** → **`a367d938f15fa934` / `9e5831f80e38abd9`, identical in both columns. Nothing to re-record.**
- Suites: `src/physics` **58 files / 638 passed** (21 expected fails), `src/scene/rig` + `src/game` **70 / 740**, `SurfZoneRunner` **43/43** by hand, `predictiveBalance.test.ts` 23/23, `PhysicalMode.test.ts` 107/107, `tsc -b` clean.

### Two honest loose ends it recorded rather than smoothed

1. **`ceilingShare` does not predict the cost.** Ticks past the old 0.3005 m ceiling are **tall 0.00 everywhere** and Compress **0.00–0.16** on f73 (which explains `f73-l`/`f73-g`), **but 0.44–0.61 on s16 at stick 0 where the ride still does not move.** *"ceilingShare predicts the cost" is refuted as stated* — necessary, not sufficient. **The mechanism is half-explained and labelled as such.**
2. **`depth.ts` and `plant.ts` figures are NOT comparable for the owner's rider.** `depth.ts` has no `FELT`/`BODY` switches, **and** the two differ in the manoeuvre (`depth.ts:251` releases the stick at `ACROSS` = 85°; `plant.ts` holds it the whole run). The rider difference alone carries the −0.716 s, so the manoeuvre was not isolated. **Anyone comparing a `depth.ts` number with a `plant.ts` number must check both.**

Its own slip, recorded in the README: a policy test first called `scheduledDesign(7, 0.45, {weights})` — three args, so the weights landed in `rail` and every gain was `NaN`. **vitest does not type-check; `tsc -b` caught it.**

## ⚖️ RULING E (2026-11-17) — "THE DIP SHOULD FIRE ON MY INPUT ONLY"

Asked whether the deepen button should fire **automatically at turn entry** — which all five of the first clips tie it to — or only on their own input, the owner ruled:

> ***"the dip should fire on my input only"***

**No code change needed: that is exactly what step 3.5b built** (`?deepen=on`, the owner's existing crouch key reaching the tuck's 0.45 m, fired by them and nobody else). **The ruling confirms the default rather than changing it.**

**Why it matters anyway:** it settles the boundary a second time, the same one Ruling A sits on. **An automatic dip would be the game moving their body for them**, and the owner has now drawn that line twice in one day — **do not propose an automatic stance change again without putting it to them first.** Note that video 6 weakened the case for automatic-at-entry in any case: **the low there came BEFORE the turn and was spent BY it**, so "turn entry" is not even a reliable trigger (8 of 9 now, not 8 of 8).

### THE ONE STANCE QUESTION STILL OPEN

**Do they want the dip to self-release at all?** Measured: **it rose while still held in 0 of 19 runs, 0 ticks, at every hold length** (0.25 / 0.5 / 0.7 / 1.5 s). **`kneeStrength` cannot do it** — it returns `2·KNEE_TORQUE / d`, a **force** bounding what the legs may push with, not the **length** they are held at, and too much load makes the body sink *below* the rest rather than rise. **So a self-release can only be a clock or a new rule, and neither is built, proposed or hidden.** Also measured: the leg's own pace needs **0.45–0.52 s** for the last 0.15 m, so **a 0.25 s press never arrives** and the footage's 0.25–0.7 s band is only half-reachable at the leg's current speed.

### THE RULINGS, AS THEY NOW STAND

| | ruling | state |
| --- | --- | --- |
| **A** | cap what the rider asks for | **already shipped and tighter** (`TURN_RADIUS = 4.5 m`, 0 off the plane); the switch is PR #389 |
| **B** | Compress as a dip, not a pose | **superseded by C** |
| **C** | keep the held Compress, both patterns are real | the dip is an **addition**; nothing taken away |
| **D** | keep the row | shipped by default; **its price was the wrong rider's — on theirs it is +0.050 s, not −0.700** |
| **E** | the dip fires on their input only | **already built** |

**Open and waiting on them:** the dip's self-release; **Crouch's value** (waits on their `?kneeRoom=achieved` ride, because tall sinks up to 0.27 m on its own); and **PRs #389 and #392**, both refused to the caller by the classifier.

## ⭐ STEP 3.5d (merged `d15ce9f5`, PR #394) — **THE ANSWER: THE BOARD ROLLS OUT FROM UNDER HIM BECAUSE HE IS TRYING TO STAND UP STRAIGHT**

`docs/research/new-rider/3.5/README.md` Part 1; reader `3.5/roll.ts`. **Every number is the owner's own rider and address** — `RIDER=new FELT=deck BODY=two` = `?rider=new&feltFrame=deck&riderBody=two` — at the folder's placement (AHEAD 0.75, SIDE −45, 9 s, stance held). **None is the plain `?rider=new`'s.** Instrument-only: **no byte under `src/` or `server/` changed.**

### THE TERM IS THE RIDER'S OWN ANKLE, BEFORE THE FALL

`bankLedger.deck`'s exact 23-way partition of the deck's roll acceleration, owner's face (`FACE=1.4,7.32,5.7`), 1–3 m/s, inside 25° of roll, 3 runs and 85–99 frames each:

| stance | ankle | second | third | net | Σ\|terms\| |
| --- | --- | --- | --- | --- | --- |
| tall | **−606 °/s², 45 %** | addedMass +219 (16 %) | pressure +125 (9 %) | −80 | 1 344 |
| crouch | **−1 008, 56 %** | leg +341 (19 %) | addedMass +179 (10 %) | −283 | 1 807 |
| compress | **−920, 53 %** | leg +284 (16 %) | addedMass +204 (12 %) | −202 | 1 728 |

**3.6–5.3× the net, same sign in 3 of 3 runs of every stance**, identical on both windows. First or second in every other readable cell: **52/52/54 %** planing at 4–6 m/s; **15 / 19 / 32 %** on the 4.650 s glide arm over **1 373–1 557 frames of 8 runs a stance** (the round's largest population).

**IT IS A CORRECTION ACTING AS A DRIVE, AND IN THIS PLANT THOSE ARE THE SAME FRAMES BY IDENTITY, NOT CORRELATION:** `mAnkle = −τ_ankle` and `dk_ankle = ankleDeck × (−τ_ankle)` with `ankleDeck` negative. Measured: the ankle's moment **opposes the body's lean in 54.8–92.9 %** of booked frames, its deck roll **carries the body further the way it is already leaning in 54.8–92.3 %** (the same frames wherever `ankleDeck` keeps its sign), and goes with the deck's own roll rate in **73.7–100 %**.

> **The board rolls out from under him because he is trying to stand up straight.**

### BEFORE THE FALL OR PART OF IT — BOTH, AND SEPARATING THE WINDOWS CHANGED THE ANSWER

**The drive is before the fall; the ANGLE is the capsize.** The roll rate hits 90 % of its peak while still inside 25° of roll in **13 of 18 runs**, and **47–80 %** of the swing (owner's face; 18–55 % on the Canyon-matched one) arrives after that, **with the net at 0.1–1.6 % of the traffic throughout — a coast at 84–341 °/s with nothing restoring it.** **In the capsize window the largest term is planing pressure (38–43 %), not the ankle.** **Read pooled over the whole window, `tall` would have been attributed to `pressure` (27.2 % against the ankle's 25.6 %)** — so the instruction to split the windows changed the answer in one stance of three. **This is 3.4l's lesson applying a second time.**

### ⚠️ MY LEADING CANDIDATE IS REFUTED

I briefed added mass and radiation as *"the strongest candidate on the board — start here."* **They are the second largest term and they OPPOSE the roll on the median of every arm and window: −5.4 to −43.4 N·m against the rider's +12.1 to +61.2**, and in the deck attribution `addedMass` sits **against** the ankle in 3 of 3 runs of every stance. **3.4n's 45–56 % was the SIDE FORCE in the owner's cell; it does not carry to the roll row.**

### TWO NEW CONSTANTS, AND AN OLD ONE CONFIRMED TWICE

- **The board's roll inertia is 0.02620 kg·m² = 2 186 °/s² per N·m** (`bodyInertia[8]`, which *is* `ẑᵀ R I Rᵀ ẑ` exactly). **The net it takes is 0.01–1.09 % of the largest term** — terms **92–1 000× larger cancelling** — and the 0.013–0.665 N·m that survives is 28–1 450 °/s². **The board is a hair trigger, measured.**
- **Frame 1 of the mount alone puts 12–26 % of the peak roll rate on** at the crawl (−28 °/s on f73, −58 on s16), with a first ankle torque of **−12.3…−45.0 N·m, 6–24× the planing arms' −1.4…−2.0**, stance-independent to a tenth of a degree per second. This is 3.4f's "pinned on its bound for the mount's first seven frames" **seen on the board's roll row.**
- **3.3h's static +33.47 / −33.40 does not hold dynamically, a second time:** the hull answers only **−6.4…−14.5 N·m** of the rider's +12.1…+61.2, and `|ankleOwn/ankleRel|` = **0.071–0.579**, i.e. **42–93 % of every ankle correction is cancelled by the deck rolling the other way.** 3.4i's series result, now in the ledger's own terms, per arm.

### 🔸 FREE RESULT, AND IT IS HUGE FOR THE OWNER: THE STICK IS INERT AT 1–3 m/s

Stick hard over against stick never touched, same face, entries 1–3 m/s: **67 767 column-values over 461 frames of 9 runs on `f73`, 0 mismatches; 371 frames of 9 runs on `s16`, 0 mismatches** — every column but the `steer` input itself. At 4–6 m/s the same pair is a **different ride** (543 vs 903 frames).

> **At the speeds where the owner falls, their input makes no difference whatever.** The stick-side twin of 3.5a's `askCap=9` control, on the shipped build. **This is their *"the compress is still too slow and barely turns now, if turn a bit falls immediately"* — measured.**

### A NEW, UNEXAMINED MECHANISM ON HIS OWN TEST SPOT

On the **Canyon-matched face (`FACE=1.4,16,5.7`) at 1–3 m/s the standing contact is infeasible from frame 1 in 9 of 9 runs** — median **10–11 of 16 substeps `apart`**, only **22 % of frames fully booked** — so the per-source attribution has **no contiguous window there at all**, and **no published figure of this track has ever been read on those substeps.** On the 12–42 frames a stance that are booked the ankle is in the three largest of every row and largest in compress's own in25 (−3 454, 33 %), **but 12–29 frames is too thin to rank terms and the round does not.**

### WHAT IT EXPLICITLY DID NOT CLAIM

**It did not say the ankle's gain is too high.** Nine rounds moved the ankle's range, bound and datum and changed nothing; step ten settled that no hull value saves it; 3.2y retired the benchmark. **"A loop whose correction is its own disturbance is not fixed by changing its gain"** — a smaller correction makes a smaller disturbance and the same ride.

**What it names is the PATH:** the correction leaves the body through **the one joint in series with a ≈100 N·m/rad hull on a 0.0262 kg·m² board**, while **`swing` — the joint that would act against the rider's own mass, paired and visible — carries 0.1–0.4 % of the traffic on every arm and stance.**

### CONTROLS

`dkClose` and `dkSplit` = **0.0e+0 on every frame of every arm** (the 23-way partition is exact). Independent reconstruction of the headline term, `ankleDeck × (−τ)`, reproduces `dk_ankle`'s median within **0.93–1.08**. The model-free trajectory control (`−rlTotal/I_board`) agrees in sign on **90.4–95.2 % of 145–161 frames**, ratio 0.66–1.11. **Reference arms reproduce exactly** — `f73-l` 18 of 18 at median 1.450 s, `s16-l` 1.033 s, `f73-g` 24 of 24 at 4.650 s, step 3.5c's own three. `tsc -b` clean.

### THE THREE FOLLOW-UPS, IN THE ROUND'S OWN ORDER

1. **Whether the correction may leave through the UPPER BODY instead** — a question about what the owner's surfer does with his shoulders, **so it is HIS to rule on.**
2. **The mount's first frame**, where `?mountAgree=deck` is still the only measured handle (**and was once wrongly sold to him as the switch that mattered**).
3. **The Canyon face's infeasible contact** above.

## �video QUEUE — THREE CLIPS THE OWNER SENT, NOT YET READ (reads paused for the machine, 2026-11-17)

The owner paused the video reads so their own ride would not be judging my CPU load. **These three are owed and must not be lost:**

| # | URL | scope |
| --- | --- | --- |
| 7 | `https://www.youtube.com/shorts/oCelSQ2iteU` | whole clip |
| 8 | `https://www.youtube.com/shorts/Th2TMrOUx1E` | whole clip |
| 9 | `https://www.youtube.com/watch?v=qUm3eO2EFBc` | **first 30 seconds only** |

**Both paused reads were killed early** — #7 had barely started; #8 reported *"Good quality where the tracker locked on; it lost him in 3 of 6"* and was about to add temporal continuity and widen the crop. **Nothing was published, so both start fresh.**

**Read them with the skill, and note what the skill now says that it did not when the first six were read:**
1. **The standing purpose is first in the file now** — *"study surf movements to improve the riding engine"* — after the owner corrected a brief of mine that had made the day's hot question (foam) item 1. **Read broadly, without a thesis. The engine's thinnest part is the movement BETWEEN positions**: transitions, what leads and follows, what the legs do while the upper body does something else, fore-aft weight, how moves start and end, and counts for anything repeated.
2. **One tab per read.** Two reads ran at once in a single shared pane tab and could have handed each other's frames over as data. **`tabs_create` first, pass the `tabId` on every call, report which tab, and discard any frame not provably from your own clip at the intended timestamp.**
3. **The stale-frame trap survives a 1 s wait** — a hidden pane freezes painting and a screenshot silently returns the previous frame. **Stamp `currentTime` and a frame counter into the canvas; take two screenshots per draw and read the second.**
4. **Above ~200 px the binding error is the hip landmark, not resolution** (waistband ≈0.60 of stature vs trochanter 0.53) → **±10–15 points on every hip figure.** Shoulder-to-waistband scale, cross-checked, **report disagreement rather than picking a winner.**

## 🔴 TWO ROUNDS WERE IN FLIGHT WHEN THIS WAS WRITTEN (2026-11-17) — restart them if the session ended

The owner asked whether to quit the Claude app to free the machine. **Quitting kills these two.** Neither had published anything, so **both start fresh.**

### 1. The foam question — came from the owner's own ride, and is the newest lead

Their words after riding `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two`:

> *"there seems to be a balance improvement. Very similar to the pre refactor old surfer on the turning motion and the position. But still cannot surf, now the board slips underneath the surfer which we are aware, **this happen on turns and on tip of the wave foam that creates instability**"*

**"The board slips underneath the surfer" is step 3.5d's finding, felt from the ride** — that half is settled. **The question is the foam, which nobody has ever measured.**

**The brief, in order:** (1) **establish what the foam IS to the board** — does the solver give foamed water a different height, slope, velocity, density or drag, **or is the foam drawn only, with the board feeling nothing? Answer that first and cite the code, because it decides the round** — if draw-only, the owner's felt instability at the foam cannot be the foam's physics, and **that is itself the finding**; (2) if it reaches the board, measure its share in 3.5d's own exact 23-way partition (`3.5/roll.ts`, `dkClose`/`dkSplit` = 0.0e+0 on every frame), **separating foamed ticks from clean ones**; (3) if it does not, find what else differs where they feel it — a steeper or more curved surface near the tip, larger velocity shear, **or the board losing contact** (3.5d: on the Canyon-matched face at 1–3 m/s the standing contact is **infeasible from frame 1 in 9 of 9 runs**, median 10–11 of 16 substeps `apart`, only 22 % of frames fully booked, **and no published figure of this track has ever been read on those substeps**); (4) the owner says it happens **"on turns AND on the tip of the wave foam"** — **say whether those are one mechanism or two, with numbers, or that you cannot tell.**

**Why it is live rather than a guess:** the board's roll inertia is **0.02620 kg·m² = 2 186 °/s² per N·m**, and the net torque that turns it is **0.01–1.09 % of the largest term** — forces 92–1 000× larger cancelling. **On a balance that fine a foam patch under one rail could dominate.** Video 6 also caught a rider **bracing against foam**, logged with **"no game name"**.

### 2. The PR #392 rebase — the merge the owner authorised

**`main` is at the squash-merge of PR #389 (`660cc94e` and later).** **PR #392** (branch `claude/35b-fourth-row`) carries steps **3.5b** (the `STANCE_TUCK` row + the fourth gain knot + `?deepen=on`) and **3.5c** (which makes the row the **default** and adds `?stanceDeep=off`). A squash of it onto the new `main` **conflicts in nine files, seven of them source**: `PhysicalMode.ts`, `PhysicalMode.test.ts`, `main.ts`, `AttachedRider.ts`, `RideSession.ts`, `SurfZoneRunner.ts`, `SurfZoneSimulation.ts`, plus `3.3/plant.ts` and `3.5/README.md`.

**The conflicts are mechanical and of one kind — both branches add a dev switch, so both edit the same switch lists** (the import and assertions in `PhysicalMode.test.ts`, the comment line and `undefined`-pins list in `main.ts`, the passthrough in `SurfZoneRunner.ts`, the options plumbing elsewhere). **Both switches must survive: `?askCap` from main and `?stanceDeep`/`?deepen` from the branch — verify by reading.** `AttachedRider.ts` is the careful one: #389 refactored `prepareBank`'s `most`/`asked`/`own` around new `askRadius`/`askUngated` fields while #392 touched stance and plant plumbing. **Keep both behaviours; if a conflict cannot be resolved without choosing between them, stop and report.**

**`3.5/README.md` on `main` now holds TWO concatenated documents** (3.5d's, then 3.5a's, with a note at the join). **Append 3.5b and 3.5c rather than replacing anything.**

**Re-verify on the REBASED tree, because the earlier runs were on a different base:** the three reference arms must still read `f73-l` **18 of 18, 0.617–2.533 s, median 1.450 s**, `s16-l` **1.033 s**, `f73-g` **24 of 24, 4.650 s**; **`?stanceDeep=off` must reproduce the old plant** (3.5c had it byte-identical over 54 runs × 359 columns, 0 mismatches); **the two switches must not interact**; and the **Canyon pair must still be `a367d938f15fa934` / `9e5831f80e38abd9` at 3 600 steps with a fresh spin-up**. Suites `--maxWorkers=1`. **Report every deletion file by file.**

## STEP 3.5e (merged `9e6de1b8`, PR #395) — THE FOAM IS A PASSENGER, NOT A CAUSE — AND IT CORRECTS TWO THINGS 3.5d AND I TOLD THE OWNER

`docs/research/new-rider/3.5/README.md` Part 2; probe `3.5/foam.ts`, reader `3.5/foamread.ts`. **Read-only, no `src/` byte changed.** All figures `RIDER=new FELT=deck BODY=two` — the owner's own address — on the **real Canyon sea as `?canyonWaves=true` builds it** (`canyonBed: 'b'`), CPU, 1/60 s, stance held, stick untouched. **1 026 riders.**

### ⚠️ CORRECTION 1 — 3.5d MEASURED ON WATER WITH NO FOAM AT ALL, BY CONSTRUCTION

3.5d ran on `FaceWater`, which writes **`breaking: 0, voidFraction: 0`** and no roller lens on every sample — **the caller verified this directly at `src/physics/testing/FaceWater.ts:81`.** 3.5d's own dumps agree: **`dk_froth` and `rlFroth` are 0 on all 9 641 frames of all five arms.** So its celebrated partition was taken on foam-free synthetic water.

**The headline SURVIVES where the owner rides**, which is why this is a correction and not a retraction: on **foamed** ticks of the real Canyon the ankle still leads in all three stances at **34 % / 37 % / 42 %** (1 077 / 933 / 1 038 frames of 33 / 31 / 33 runs), and on the **practice swell — the owner's own default — where no roller lens ever reaches the hull (0 of 11 879 live frames)** it leads at **36 % / 47 % / 46 %** (1 078 / 1 019 / 961 frames, 18 runs each). **Three waters, one leader.**

### ⚠️ CORRECTION 2 — "HIS FEET ARE NOT IN CONTACT ON YOUR OWN CANYON FACE, 9 OF 9 RUNS" WAS THE SYNTHETIC 16° PLANE, NOT CANYON

I told the owner that as a fact about their spot. **On the real Canyon `apartSub`'s median is 0 of 16 at every placement.** s16's 10–11 of 16 was the **synthetic 16° plane's**, because the real face under the board is **0.86–5.41°** across the heading, not 16°. **The twenty-fifth number in the wrong frame, and the third today that reached the owner.**

**But the substeps were then read for the first time in this track, and the answer inverts the worry:** on fully booked frames the board's net roll moment is **0.12–0.18 % of its largest term** (3.5d's hair trigger reproduces on real water); on a frame holding an `apart` substep it is **1.5 / 10.2 / 31.2 %** (228 / 310 / 243 frames of 30 / 47 / 30 runs). **An infeasible contact is where the board is LEAST balanced — not a hole in the instrument.**

### ⚠️ CORRECTION 3 — THE PARTITION'S LEADER DEPENDS ON THE WATER, NOT ONLY THE RIDER

**On CLEAN ticks of the same real sea the leader is `addedMass` at 36–46 %, with the ankle second.** **This is a caution on every published share in this folder.** The ankle leads on foamed ticks and on the practice swell; it does not lead everywhere.

### THE FOAM DOES REACH THE BOARD — five channels, none of them in 3.5d's instrument

**(1) the hull's density** — `ρ(1−α)` multiplies hydrostatic support, planing pressure, submerged drag, rail suction *and its cap*, and skin friction, so a patch of air gives exactly `(1−α)` of clean water's force (`hullForces.ts:319`); **(2) the roller lens's froth drag**, with its own roll torque and ledger row (**Canyon only**); **(3) the lens's carried flow**; **(4) the lens's own height — the surface a body feels IS the lens's top** (`PhysicalSurfWater.ts:359`); **(5) the plate's added mass and the planing hollow.**

**Not reaching the board:** the drawn whitewater (`FoamField` is read by no body — physics only *writes* spray sheets), the plume's turbulence (fall body only), and the plume's effect on height or flow (never written back to the solver). **Lens α reaches 0.9; a plume is capped at 0.2.** At the hull (1 980 corridor frames): **α 0.49 at 0.02 m of draft, 0.17 at 0.05, 0.12 at 0.10**; lens 0.096 m thick, grip 27 Pa, dα/dy **4.88 per metre**.

### BUT ITS SHARE IS SMALL, AND OVER A RIDE IT CHANGES NOTHING

At the one frame where the A/B is exact, hull inside a lens, **32 cells a stance**: removing the **air** moves the deck's roll acceleration by a median **1.46 / 1.69 / 1.69 %** of Σ|terms| (roll rate 6.6/6.3/6.3 %, max cells 53–56 %); the **froth drag** by **0.42 / 0.38 / 0.38 %**; the **carried flow** by **0.12 %**. The froth row itself: `dk_froth` **median 0, p90 3.80 °/s², max 423.**

**Over a whole ride:** at the foam the fall is **0.917 s as it ships**, against **0.958 / 0.983 / 0.900 s** with the air / froth / carry removed; 8 m seaward, **1.433 / 1.425 / 1.433 / 1.433 s.** Peak rail and rate move 0–13 % with **no arm consistently better.**

### WHAT THE FOAM ACTUALLY ADDS — traffic, not a mechanism

**Σ|terms| 157–228 on foamed ticks against 37–79 clean (2.0–6.2×)**, and the ankle's own term **−66 to −79 °/s² against +8.4 to +21.6.** So the foam makes the same loop work harder.

**And the across-rail air asymmetry is made by the HEEL, not the field:** the corridor's horizontal gradient is **≤0.057 over a beam anywhere**, while under the board it goes **0.024 → 0.056 → 0.093 → 0.111 → 0.219** at 0–5 / 5–10 / 10–20 / 20–45 / 45–90° of rail (1 929 / 624 / 738 / 779 / 410 frames). **It follows the roll.** The asymmetry is a consequence of banking, not a cause of it.

**My hypothesis is refuted as a cause** — and **added mass again**, which opposes the rider's residual on **11 of 12 cells.**

### WHAT IT COULD NOT DO, STATED PLAINLY

**Channel 4 — the lens's own height — cannot be removed by a wrapper** (it is made inside `heightAt`, not on the sample), **and it is where the remaining signal is**: at the foam the surface under the board moves at **0.356 m/s** against 0.043 at the control, the hull is **entirely clear of the water on 3.5 %** of live frames, and only **61.6 %** of frames are fully booked against 88.7 %.

**And a confound it could not remove: the foam toe sits on a face six times steeper across the heading (5.41° vs 0.86°)**, so the earlier fall at the foam is **not** attributed to the foam — *"the only safe statement from it is the negative one."* A matched-steepness read, **offered as an indication only**, has the foamed runs peaking at **1.4–2.2×** the clean roll rate in three of four tilt bands.

### Controls

`dkClose`/`dkSplit` = 0 on all **59 228** rows. The null channels are **exactly 0.000000 °/s** on all 72 cells with no lens. **Reference arms on the base:** `f73-l` 18 of 18, 0.617–2.533 s, median **1.450 s**; `s16-l` **1.033 s**. **`main` moved twice mid-round and the round MEASURED the move rather than assuming it:** the water is byte-identical, the `tall` arm identical on all 3 799 rows, and `crouch`/`compress` diverge **no earlier than frame 37** (PR #392's stance work) — **so both ride arms were re-run on `0daeb64c`** and every table is that run's.

> **For the owner, in the round's own words:** *"the foam is not what is throwing you off — it is the same ankle that throws you off in a turn, working harder because the water at the foam is steeper, moving and sometimes not under the board at all."*

## ⭐ VIDEO REFERENCE 7 (merged `8ae99367`, PR #396) — **THE GAME HAS ONE NUMBER FOR THE BODY WHERE THE FOOTAGE HAS AT LEAST THREE**, AND OUR "CROUCHES" MAY HAVE BEEN TRUNK FOLDS

`docs/research/new-rider/3.5/video-ref-7-ripcurl-tube-and-trim.md`. One ride, one rider, **one continuous shot**, regular-footed and frontside, back to camera. **Read on a 1080×1920 stream with the rider ≈620 px tall — by far the best resolution of the series.** Read without a thesis, on the owner's correction.

**The clip is a tube and then nine seconds of trim, with ZERO direction changes in thirteen seconds** — no bottom turn, carve, cutback, snap, pump, floater, air or take-off, and she is **invisible inside the barrel for 2.95 s.** So it is almost entirely the "unglamorous" material, which is where the read went.

### ⚠️ THE FINDING THAT RE-READS THE WHOLE SERIES: "CROUCH" HAS BEEN READ TOO GENEROUSLY

**Three of this clip's four lows LOOK like crouches and measure 75–85 % — the low edge of Tall. The depth is in the TRUNK, not the legs.** Clip 6 brushed this (its L1 read 65–75 %); **with 3× the pixels it is unmistakable.**

> **So some of the series' middle-band numbers may be measuring a folded trunk over long legs.** Every hip percentage in the six earlier reads is now suspect in that specific way — **not wrong, but possibly measuring the wrong joint.**

**And the conclusion that follows is the most actionable thing the videos have produced:**

> **The game has ONE number for the body (leg depth) where the footage has at least THREE independent ones — leg depth, trunk fold, arm carriage — plus the fore-aft hip axis.** The round would act on **row 2 first: legs extended while the trunk stays folded.**

### THE TRANSITIONS — going down and coming up are NOT mirror images

- **Out of the tuck (3.80 → 5.40 s): the legs lead the trunk by about half a second.** The hips rise 3.85–4.70 while the trunk stays folded near horizontal, then she spends **~0.5 s standing on near-extended legs with the trunk still folded 50–60°**, and **the head comes up last.**
- **Down into a crouch (11.50 → 12.40 s): knees and trunk move together within 0.3 s.**
- The one complete cycle watchable end-to-end (5.85–6.70) is **symmetric** — so **the asymmetry may belong to recovering from a tuck, not to crouching generally.** Stated as a limit, not a law.
- **The arms run on their own clock: 120° of shoulder in 0.36 s with the legs and trunk unchanged.**
- **Fore-aft is worked by the HIPS, not the feet:** hips travel aft toward the rear foot while the shoulders go forward over the front foot, both feet planted — **0 steps in 13 s, rear foot never off the pad.** This **confirms Kirra's fore-aft "not at all" gap on a second rider and locates it in the hips.**

### MORE DISAGREEMENTS

- **"Deep ⇒ arms spread" now joins "tall ⇒ arms spread" as refuted.** Four arm carriages inside the Tall band in one clip, and **the narrowest, lowest arms at the single deepest leg position. Arm height and leg depth are independent channels.**
- **The top of the resting band is higher than we had it:** this rider reaches **90–100 % (essentially straight legs) for ~1.7 s** — above the 75–95 % all six clips reported, and **~10 points above the game's Tall ceiling (89 %).**
- **It cannot add to the 8-of-9 turn tally, because there are no turns.** *Worth recording that a ride can contain none.*
- **Agrees** with clips 1–4 on deep-moment depth (35–50 %) and with clip 6 that depth tracks how hard the manoeuvre loads the legs.
- **Seven clips, still no rider sustaining the shipped Crouch rung (66 %).**

### HONESTY NOTES TO CARRY

- **The hold-vs-spike question cannot be answered from this clip, structurally.** Its 0.45 s low at 35–50 % is a **LOWER BOUND, not a spike** — the 2.95 s immediately before it is inside the barrel, **exactly where a tube tuck would be held. Do not let it be quoted as a 0.45 s spike.**
- **Resolution finding worth reusing: the pane serves 360×640 until you enlarge the viewport AND RELOAD — then 1080×1920.** Enlarging alone did nothing. All depth figures were re-measured on the 1080 stream.
- **No knee angles reported, deliberately** — two scaling methods disagreed by **30 %** on the same frame.
- **Every hip figure carries ±15 points:** a one-piece suit with short legs hides the trochanter and the gluteal fold, so the scale had to be calibrated inside the clip.
- **Slow motion: not measured, but 3–4× excluded** by a 0.36 s / ~120° arm drop; reads at or near real time, no duplicated frames.
- **The rider is NOT named.** The "stephanie gilmore highlights" text beside the player is YouTube's search suggestion, not an identification.
- **The stale-frame trap fired FOUR times and the canvas stamp caught every one.** A `wait 0.55 s` between draw and screenshot made single screenshots reliable. **The one-tab rule worked:** `tab-1` created and passed on every call; the pre-existing `seed` tab also holds the URL because the first `navigate` opened the pane before `tab-1` existed, but **no measurement came from it.**

## ⭐ VIDEO REFERENCE 8 (merged `22004a4d`, PR #397) — **THE TRUNK IS THE LOUD CHANNEL AND THE LEGS ARE THE QUIET ONE**, and the game has one leg spring where a rider has two

`docs/research/new-rider/3.5/video-ref-8-malibu-montage.md`. 15.221 s, uploader **@hunterjoness**, **1080×1920 at 60 fps** (video 7's viewport-then-reload step works and is what got it — the pane served 720×1280 before). Rider 96–616 px, typically 250–400. `tabId` **`tab-1`**, passed on every call. **It is a MONTAGE — at least eight shots, at least three boards, so these are figures about *surfers*, not *a* surfer**; two cuts proven at 1/60 s and one suspected cut **refuted** the same way.

### THE FINDING, and it reproduces video 7 on a different rider, break and camera

**In ALL SIX frames where the leg chain is readable the legs sit at 76–99 % of their own straight length — the Tall band, every one. Over the same frames the trunk swings from ~20° to ~76° from vertical.** **One channel moves 23 points; the other 60 degrees.**

| t | leg depth | trunk fold | arm carriage |
| --- | --- | --- | --- |
| 14.30 | **99 %** — top of Tall | ~31° | **rear arm above the head** |
| 14.70 | **95 %** — Tall | **~76°, near horizontal** | **both hands hanging at the deck** |

> **t = 14.70 looks like the deepest crouch in the clip. It is a Tall stance wearing a crouch's silhouette.**

Counts: Tall-band frames **6**, Compress-band **0**, below 55 % **0**, **at the shipped Crouch depth (66 %) 0.** **Eight clips, still no rider there** — and the one near-66 % reading is low-confidence and **contradicted 0.2 s later by 88 % / 76 % on the same rider in the same turn.**

### TWO THINGS NO EARLIER READ HAS

1. **The rear arm goes overhead BEFORE the legs extend — 3 of the 4 resolvable direction changes (5.20, 9.45, 13.20) — and stays up through the manoeuvre.** Videos 6 and 7 showed arm carriage is *independent*; **this one TIMES it.** The arm is not decoration following the body; it leads.
2. **The two legs sit at different extensions in the same frame: 97 % / 86 % (14.40) and 88 % / 76 % (13.30). The game has ONE leg spring.**

### THE TRANSITIONS

- **T1, unfold in trim (~1.0 s): the legs finish before the trunk starts** — ~0.3 s of long legs under a 40–60° trunk. **Same order as video 7's T1.**
- **T2, fold-down (~0.3 s): TRUNK ONLY** — 35° → 76° while the leg goes 97 % → 95 %.
- **T3, the turn (~1.4 s) in four beats:** entry 0.15 s (**the rear leg extends back first**) → load 0.30 s (lead arm reaches forward-down past the rail) → **peak 0.20 s, where the first thing to rise is the REAR ARM, not a hip** → exit 0.25 s (lead arm thrown forward and down across the body). Then a carve alternating compress–extend–compress–extend in 0.5 s.
- **T5, pumping: ~4 trunk fold/unfold half-cycles in 2.9 s of trim with NO direction change** — and **the leg chain measured at 99 % mid-fold.** Pumping here is a trunk movement over straight legs.
- **T6, fore-aft:** shoulders forward over the front foot, hips back, feet planted — **three separate shots. The fore-aft gap is now confirmed a third time** (Kirra, video 7, this).

### ⚠️ TIMING — AND IT SHOULD WORRY US ABOUT THE ENGINE

60 fps, every frame distinct (31 samples at 1/120 s fell into 15 groups of exactly 2), so **slow motion is excluded; at or near real time.**

> **A complete bottom-turn → climb → top-turn runs 1.00 s, against the literature's 0.96 ± 0.04 s for a bottom turn ALONE. The snap runs 0.35 s.**

**This is the first time the series has timed a turn against a published one.** It also means **Kirra's unverified 3–4× is not a property of surf clips generally** — that clip was slowed, these are not.

### DISAGREEMENTS

- **DISAGREES with video 7 on the down-transition** — **trunk-only here, knees-and-trunk there.** Both single observations, so the reading is that **the down-transition is not one fixed thing**, not that either is wrong.
- **AGREES with video 7 against the first six** that the resting stance reaches **90–100 %**, above the game's Tall ceiling (89 %). **Two clips now.**

### METHOD — IT OVERRODE MY SKILL AND WAS RIGHT, so the skill now says its way

**It abandoned the shoulder-to-waistband scale and said why:** a full black wetsuit has no waistband, and the trunk scale **over-read the leg by ~50 % on the same frame.** It used **`|hip→ankle| ÷ (|hip→knee| + |knee→ankle|)`** instead — **no stature estimate needed, maps straight onto the game's leg spring, and it is an upper bound** (an unseen knee reads 100 %). **Both the method and its limit are now in the skill.**

**Also now in the skill:** a **consent gate stands in front of YouTube** (`Reject all` — the privacy-preserving option — is required **before any `<video>` exists**); the pane can return a **partially drawn canvas**, which is a **different failure from the stale frame and the timestamp stamp cannot catch it** (the stamp is right, the picture is incomplete — fix with a 2.2–2.5 s wait or a second screenshot); and the two tools without which no leg in this clip was readable — a **black-wetsuit auto-crop** (found the rider in **128 of 140** frames) and a **silhouette edge outline**.

**Declined honestly:** the two deepest-looking moments are **unmeasurable** — the board hides the feet in any loaded turn and the snap takes the trunk out of plane. **Structural, not a resolution problem.** And the page text naming a long-form video is reported as **adjacent page text, not an identification.**

### THE "NOT AT ALL" ROWS

Pumping with the trunk over straight legs; a crouch made of 76° of fold over a 95 % leg; **the arm leading a manoeuvre in time**; **the two legs at different depths**; the lead-arm reach through the load; the lead arm thrown across the body at the top.

> **Four of the six are one gap seen from different sides: the game has ONE number for the body where this footage has at least FOUR — leg depth, trunk fold, arm carriage, and arm TIMING.**

### VIDEO QUEUE, updated 2026-11-17 — the owner asked for **one video at a time**

| # | URL | scope | state |
| --- | --- | --- | --- |
| 7 | `https://www.youtube.com/shorts/oCelSQ2iteU` | whole | **DONE** — merged `8ae99367` |
| 8 | `https://www.youtube.com/shorts/Th2TMrOUx1E` | whole | **DONE** — merged `22004a4d` |
| 9 | `https://www.youtube.com/watch?v=qUm3eO2EFBc` | **first 30 s only** | reading |
| 10 | `https://www.youtube.com/watch?v=oRL0q5rDZWc` | **15 s → 55 s only** | queued |

**One at a time is the owner's instruction**, and it also keeps two reads out of one browser tab, which nearly corrupted a read earlier today.

**⭐ The owner's note on video 10 (`oRL0q5rDZWc`, 15–55 s), in their words: *"this video is similar to canyon spitting waves, also a good example"*.**

**Why this raises its value above the others:** Canyon with `?canyonWaves=true` is **the spot they actually ride and judge on** ([[rider-test-spot-canyon-b]]), so a clip on water of that kind makes its **movement** more directly transferable than a clip from a reef or a point break. **It does NOT mean read the wave** — the standing instruction to ignore the wave holds, and they confirmed it today when they corrected a brief of mine for making foam its item 1. **What it means is that whatever the rider does there is the closest thing we have to "what a surfer does on the owner's own wave."**

**So when video 10 is read, say for each movement whether it is one the owner's Canyon rider could even attempt**, given what the engine has: one body number (leg depth) against the footage's four (leg depth, trunk fold, arm carriage, arm timing), no fore-aft hip axis, and — measured today — **a stick that is inert below 4 m/s** and **an ankle correction that is itself what rolls the board.** That mapping is the point of the read.

**Queue, updated again 2026-11-17 — video 11 added:**

| # | URL | scope | state |
| --- | --- | --- | --- |
| 9 | `https://www.youtube.com/watch?v=qUm3eO2EFBc` | **first 30 s only** | reading |
| 10 | `https://www.youtube.com/watch?v=oRL0q5rDZWc` | **15 s → 55 s only** | queued — **the owner says its waves are like Canyon's**, so it gets the extra job of saying, per movement, whether their Canyon rider could even attempt it |
| 11 | `https://www.youtube.com/shorts/Ew5j1uqExVA` | whole (no scope given) | queued |

**One at a time**, on the owner's instruction — which also keeps two reads out of one browser tab, a collision that nearly corrupted a read earlier today.

**Queue, 2026-11-17 — video 12 added:**

| # | URL | scope | state |
| --- | --- | --- | --- |
| 9 | `https://www.youtube.com/watch?v=qUm3eO2EFBc` | **first 30 s only** | reading |
| 10 | `https://www.youtube.com/watch?v=oRL0q5rDZWc` | **15 s → 55 s only** | queued — **the owner says its waves are like Canyon's**; it gets the extra job of saying, per movement, whether their Canyon rider could even attempt it |
| 11 | `https://www.youtube.com/shorts/Ew5j1uqExVA` | whole | queued |
| 12 | `https://www.youtube.com/shorts/HhJo76wwkZc` | whole | queued |

**One at a time**, on the owner's instruction. **Four clips in the queue is now the most material this track has ever had waiting**, and the reads have got slower as they got better (video 8 took ~33 min for a 15 s clip, because the 1080p step, the auto-crop and the silhouette outline are what make a leg readable at all). **That is the right trade — six low-resolution reads produced an impression; two high-resolution ones produced the four-channel finding.**

**Queue, 2026-11-17 — video 13 added. FIVE waiting.**

| # | URL | scope |
| --- | --- | --- |
| 9 | `https://www.youtube.com/watch?v=qUm3eO2EFBc` | **first 30 s only** — reading |
| 10 | `https://www.youtube.com/watch?v=oRL0q5rDZWc` | **15 s → 55 s only** — **owner: its waves are like Canyon's**, so it also says per movement whether their Canyon rider could attempt it |
| 11 | `https://www.youtube.com/shorts/Ew5j1uqExVA` | whole |
| 12 | `https://www.youtube.com/shorts/HhJo76wwkZc` | whole |
| 13 | `https://www.youtube.com/shorts/9k-MU6Q5Lhc` | whole |

**The owner is sending clips faster than the reads complete** (~30 min each at the quality that produced the four-channel finding). They were offered a shallower, faster pass — four channels only, no transitions, roughly a third of the work — and **the default stays thorough until they say otherwise.** Do not silently speed up: the six low-resolution reads produced an impression, and the two high-resolution ones produced the finding the engine work now rests on.

## ⭐⭐ BODY-CHANNEL SURVEY (merged `7dc807c0`, PR #398) — THE FOUR-CHANNEL CLAIM IS WRONG IN BOTH DIRECTIONS, AND THAT IS THE GOOD NEWS

`docs/research/new-rider/3.5/body-channels.md`. **Read-only code survey; nothing measured, every number a code reading with three inferences marked `[I]`.** Surveyed `main` at `e8e5ef1e`.

> **"The game has ONE number for the body where the footage has at least FOUR" does not survive the code. The game holds SIX quantities answering to the five channels, and almost none is independently driven. So the footage's four channels are THREE DISCONNECTIONS AND ONE GENUINE ABSENCE — not four missing features.** Those cost completely different things to fix, which was the round's whole point.

| # | channel | exists? | independent or slaved? | player reach? | physics or drawing? | **fix** |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **leg depth** | yes — `leg.rest`/`leg.extension`, **one scalar for BOTH legs** (`AttachedRider.ts:2084`) | it **is** the independent variable | yes | **physics, fully** — a real spring, row 6 of the board's solve, key to four inertia tables | — |
| 2 | **trunk fold** | **three different things, none of them one fold.** Shipped rider: **none at all.** `?rider=new`: `StandingBody.hip.angle`. Drawing: `HumanoidRig.hingeAngle` | **drawing: SLAVED by a one-line formula.** `?rider=new`: angle independent, **range** slaved to `hipRange(depth)` | **no** | **split** — the new rider's hip is a **paired, booked torque**, but **the mass model never folds** | **geometry** for the cheap fix; force only if the player commands it |
| 3 | **arm carriage** | yes, **one scalar** — `HumanBalance.arms` 0–1, `?rider=new` only. **No height, no spread, no left/right** | **SLAVED TWICE** — capped by `stanceRoom(depth).arms`, and triggered by **the same expression that drops the knees** | on/off only | **physics, but as INERTIA only** (swing 6→10 kg·m², yaw +0.85, twist +0.87). **Where the arms ARE reaches nothing** | **geometry** for position; the inertia path is already honest |
| 4 | **arm timing** | **NO — and the sign is BACKWARDS** | simultaneous by construction | no | n/a | **sequencing** — two existing time constants |
| 5 | **fore-aft hip axis** | yes, but a **rigid translation** of pelvis, torso, head **and both arms together** | independent (W/S is its own axis) | **yes**, W/S | physics | **force**, and **downstream of channel 2** |

**One leg spring, not two.** Video 8's **97 % / 86 %** and **88 % / 76 %** splits **are not expressible.** The *drawing* already has two legs (separate `kneeFront`/`kneeRear` targets); **the physics has one rest length, one stiffness, one solve row.** A second spring is a **force** change → **the owner's ruling.**

### THE THREE FINDINGS FOR THE OWNER

**1. The drawn trunk fold IS the drawn leg depth, explicitly — and the caller verified the line.** `HumanoidRig.ts:1383–1385`: **`wanted = ((tall + (deep − tall) × depth) × π)/180`**, with `depth = (STANDING_PELVIS − pelvisOverDeck)/CROUCH_DEPTH` (`stanceBlend.ts:75`) — **the pelvis's height and nothing else.** The only second input is which of thirteen key poses is active. **At the backside bottom turn the drawn trunk cannot move with depth at all (30 → 30°)**; at trim frontside, **video 8's 23 points of leg buy about 8° against the footage's 60°.** **That is a mechanism for "every stance reads as a pose" — the round did NOT prove it is the cause and says so.**

**2. `?rider=new` ALREADY HAS AN HONEST TRUNK ROTOR THAT THE MASS MODEL CANNOT SEE — and this is the cheap end.** `StandingBody.hip` (**8 kg·m², 200 N·m**) is driven **independently of depth**, by the ankle loop's excess past 80 % of the feet's reach, **on its own delay and lag** — i.e. **the second clock video 7 says a body must have.** Its torque is **paired** (`rhs[8]`, `rhs[3..5]`) and its power is **booked**. **But `hip.angle` is read in only three places and never moves `this.parts`** — so the CoM, `bodyInertiaAt`, `riderYawInertia` and `stanceAt().height` are **all computed from an UNFOLDED trunk while a 23 kg torso and a 5 kg head swing through 60°.**

> **Rotating the parts with it is GEOMETRY, not force** — it states where the mass already is, for a torque already paired. **By the round's reading it needs no ruling.**

**3. The arms and knees share ONE trigger, and the knees are THREE TIMES faster — caller verified.** `humanBalance.ts:423–431`: both driven by **`Math.max(hip, capture)`**; knees drop at **`MOTOR_LAG` = 0.05 s**, arms spread at **`ARMS_TIME` = 0.15 s**, knees return at 0.6 s. **The footage has the arm overhead FIRST and HELD in 3 of 4 readable direction changes.** **The one orderable pair in the game runs the wrong way round — a pure sequencing change.**

### THE NARROWER, MORE USEFUL VERSION OF THE CLAIM

**On what the owner actually rides there is no trunk-fold quantity at all.** `StandingBody` is gated behind `freeBody = newRider && upright && standing` (`AttachedRider.ts:2610`) — the `?rider=new` opt-in. **The shipped physics body is seven point masses in one hard-coded posture, moved by exactly one scalar vertical shift (leg extension) and one rigid horizontal translation of five of the seven parts (`shifts()` excludes only the legs). NO PART IS EVER ROTATED ABOUT ANOTHER.** So the claim's strongest form is right **for the default rider**, which is narrower and more useful than what was being quoted.

### WHAT THE GAME ALREADY GETS RIGHT

**The feet.** Fixed at 0.30 m from the tail and +0.63 m, **never moved while standing — zero steps by construction**, which matches video 7's **0 steps in 13 s and the rear foot never off the pad.**

### THREE THINGS NOT TO CONFUSE WITH CHANNEL 2

**`?agile=on`'s trunk** is a genuinely paired pitch rotor whose reaction splits the two feet's loads — but it is **±10°** (the file records that 20° *"threw every rider"*) and runs **only inside a Snap stamp**. **The lateral `swing` (±1.2 rad) is NOT this channel** — it is trunk **roll**, drawn at only **0.35** of its angle, and cannot make video 8's silhouette. And **`kneeStrength = 2·KNEE_TORQUE/d` is a FORCE, not a depth limit.**

### FRAMES NAMED, since this track has mis-framed twenty-five numbers

**Pelvis 0.78 m is a placed part height**; **`STANCE_TABLE`'s 0.84 / 0.65 / 0.55 are whole-body CoM above the feet**; **`leg.rest`'s 0 / 0.195 / 0.30 / 0.45 are a spring rest-length shortening.** Using `stance-frame.md` §3's conversion: the game's Tall is **89 %** of its own straight leg, Crouch **66 %**, Compress **55 %**, tuck **38 %** — so against video 8's **6 of 6 frames between 76 % and 99 %**, **only the game's Tall rung is inside that clip's band, and every other rung sits below every readable frame in it.**

### WHAT IT DID NOT ESTABLISH

**The stage reader was not traced**, so the drawing's independence claim is **bounded to within one stage** — across-stage independence is unmeasured. **The multiplayer wire was not checked** (several channels are local-only, so another player's drawn body reads fewer channels than your own). `predictiveBalance`'s internal plant was not read beyond the stance tables.

## ⭐ VIDEO REFERENCE 9 (merged `5b5ce495`, PR #399) — **EITHER CHANNEL CAN CARRY A WHOLE POSTURE CHANGE ALONE**, and the leg-chain metric is SATURATED

`docs/research/new-rider/3.5/video-ref-9-ponta-preta.md`. First 30 s of a long-form clip, **Ponta Preta, Sal** — a long right-hand point. **TWO riders in THREE shots:** 0.00–12.15 rider A, **12.15–21.45 rider B (bare chest — the best hip landmark the series has had)**, 21.45–30.00 rider A again; cuts located to ±0.05 s by wardrobe. Both regular-footed and frontside. `tabId` **`tab-1`**.

**The movement is busy and chained: ≥13 direction changes in 30 s, one every ~2.3 s**, with the riders driving down the line **folded almost in half over straight legs** for ~0.4 s at a time. **This DISAGREES flatly with video 7's zero direction changes in 13 s.**

### ⭐ THE HEADLINE — it refines videos 7 and 8 rather than repeating them

Videos 7 and 8 said **the trunk is the loud channel.** **Rider A here agrees** (50–60° of trunk over a 96 % leg chain). **Rider B shows the OPPOSITE nine seconds later: +59 % of hip with the trunk motionless.**

> **Each channel is observed carrying a whole posture change ALONE, in one clip. They are not one dominant channel and one quiet one — they are genuinely independent, and either can do the work by itself.**

### ⚠️ AND IT UNDERMINES A FINDING I REPORTED FROM CLIPS 7 AND 8 — with a mechanism

**The leg chain is SATURATED in broadside footage, not merely an upper bound.** A surfer's knee bends **along the board**; the board lies **across the image**; the bend projects onto the hip–ankle line and largely disappears. Video 9's leg chain read **96–100 % on every frame — including a rider folded over his own board** — while a vertical ruler (hip ÷ head-length) read **~30–66 %** on the same frames. **The two disagree by ~30 points, and the round refused to reconcile them or name a rung for any frame.**

> **So "every rider stays in the Tall band" is UNTESTED wherever it rests on a leg chain in broadside footage — clips 7, 8 and 9.** **I reported that as a finding; it is weaker than I said.**

**Not a reason to return to the waistband scale** (it fails on wetsuits and over-read the leg by 50 %). **The robust ruler needs no hip landmark at all: apparent stature in head-lengths — 4.86–6.24 = 63–81 % of standing, moving 17 points in 0.27 s.** **And the actionable ask: footage shot from the water or down the line, not from the beach**, because the projection is what hides the knee.

### ARM TIMING — CONFIRMED AT FRAME LEVEL, third clip

Rider B at 1/30 s: rear arm **above the shoulder 18.034**, **above the head 18.067**, **rail bites 18.100**, **spray 18.134** — **the arm leads by 0.07–0.10 s and stays overhead 0.7 s.** Rider A: arm up 7.63, turn begins 7.90 — **0.3 s of lead. 2 of 2 resolved direction changes.**

**The one exception, and it is informative:** the **roundhouse cutback** (8.00–9.10, 1.10 s) is carried on the **LEAD** arm reaching past the rail, with **no overhead arm at all.** So the overhead arm belongs to some manoeuvres and not others.

### THE TRANSITIONS — and the sharpest gap yet

- **T2, rider B (13.77 → 15.23): down 0.33 s with the LEGS ALONE (trunk unchanged at 30–35°) → HOLD 0.60 s in which the trunk UN-FOLDS 35° → <10° WHILE THE LEGS STAY DOWN → up 0.27 s** (hips +59 %, trunk already vertical). **Arms spread wide AS the body arrives, not before.**

> **That hold is the sharpest "not at all" the series has produced: a deep leg position held 0.6 s while the trunk un-folds under it — TWO CHANNELS MOVING IN OPPOSITE DIRECTIONS AT THE SAME TIME.** The game's drawn trunk is a function of leg depth, so **it cannot represent this at all** — the two are forced to move together.

- **T4, rider B (17.97 → 18.80, 0.83 s): beat zero is THE ARM**, then entry 0.06 s, load 0.27 s, exit 0.40 s — and **the trunk is still folded 60–70° a full 0.4 s AFTER the board has come round.**
- **T1, rider A's trim pump: ~4 trunk fold/unfold half-cycles in 2.3 s, ~0.55 s each, leg chain 100 %.** **This AGREES with video 8 to within 10 % (~0.6 s) — the most reproducible figure the series has.**
- **A THIRD form of the down-transition (legs only)**, so video 7's knees-and-trunk versus video 8's trunk-only **stays unsettled** — now three forms, which is itself the finding.

### THE OTHER SCORES

- **Trunk fold ~5° to ~70°**, visiting the whole range; two sustained extremes — **50–60° held 0.40 s** and **under 10° held 0.53 s**.
- **Arm carriage: five carriages, counts 6/5/4/5/2, independent of depth again** — the deepest leg frame has arms at waist height, the tallest has them wide. **Both "tall ⇒ spread" and "deep ⇒ spread" stay refuted.**
- **Fore-aft hips: confirmed, FOURTH clip**, 0 steps in ~3.5 s of legible feet.
- **Crouch (66 %): this clip ABSTAINS for the first time** — its two rulers bracket 66 % from both sides.
- **At or near real time** (30 fps, every frame distinct; 4× excluded by a 0.27 s squat-to-stand, 2× by three manoeuvre durations against the published 0.96 s / 0.8 s).
- **Two legs separately: NOT measurable here** — rider B's boardshorts reach his knee, so the knee is inside black cloth **in exactly the deepest frames.**

### A NEW GAP NOBODY HAD NAMED: **RATE**

**Nothing in the game chains turns every 2.3 s.** The footage's density is itself a requirement, separate from any single movement.

### METHOD — four findings, now in the skill (the round did not edit it)

- **`setPlaybackQualityRange` reaches 1440p and 2160p** on long-form video where enlarge-and-reload stops at 1080p. **2160p is the WRONG choice — the pane dropped to ~1 fps and produced real stale frames; 1440p was reliable.** A long-form watch page may have **no consent gate**, unlike a Short.
- **The pane returns an 800×600 screenshot whatever the viewport**, so a **1020×760** overlay canvas is the largest that fits. **Tiles that look "undrawn" may simply be outside it — identical in appearance to the composited-canvas failure.**
- **☠️ A FOLLOWING AUTO-CROP NORMALISES THE RIDER'S APPARENT SIZE (±15 % between tiles) AND PRODUCED A FALSE "BIG EXTENSION" READING** before it was caught. **Never judge height from a strip of auto-cropped tiles.** Crop to find; measure on a fixed frame.
- Tools worth reusing: a **redness-based rider finder** and a **`seeked` + `requestVideoFrameCallback` seek with mediaTime verification and retry**, which **removed the stale-frame problem outright at 1440p.**

## ⚖️⚖️ RULING F (2026-11-18) — **SURVIVAL RATE IS REJECTED AS THE METRIC, AND THE OWNER WANTS A PLAYING AGENT.** This reverses a standing rule of theirs.

Their words:

> ***"we need to code some agent that will be able to play and have a evals to reach a objective of play. Because as of right now your are not skilled enough to play and keep the surfer up. All of it is up to me. So maybe the best approach is for you to scope and calculate if this videos will map to what is being built. Stating tests and survival rates is not a good metric"***

### 1. "626 of 626 fell" IS DEAD AS A MEASURE, and they are right

**It has not moved in twenty-five rounds, so it has NO GRADIENT** — it cannot tell anyone whether a change helped, only that the thing is still broken, which was already known. **And median ride time is a time-to-failure, not a measure of surfing.** **Stop reporting either as the headline of a round.**

**The replacement is already in hand: the videos' reproducible numbers.** Say which are reproduced and across how many clips:

| target | value | evidence |
| --- | --- | --- |
| pump half-cycle | **0.55–0.60 s** | clips 8 and 9, **within 10 % of each other — the most reproducible figure the series has** |
| arm leads the rail | **0.07–0.30 s**, overhead ~0.7 s | **frame-level on three clips**, 2 of 2 and 3 of 4 resolved turns |
| bottom-turn → climb → top-turn | **1.00 s** | clip 8, against the literature's **0.96 ± 0.04 s for a bottom turn ALONE** |
| snap | **0.35 s** | clip 8 |
| direction change | **one every ~2.3 s** (≥13 in 30 s) | clip 9 — **and clip 7 had ZERO in 13 s, so this is a capability, not a constant** |
| steps while standing | **zero** | clips 7 and 9 — **the game already matches this by construction** |
| trunk fold | **to 60°, independently of the legs** | clips 8 and 9 |

**"Your pump is 1.4 s against the footage's 0.55" is actionable in a way "he fell" never was.**

### 2. THE PLAYING AGENT — and it reverses their own rule, so handle it precisely

Their long-standing instruction was **the owner rides and judges; never use bot rides as evidence of feel** ([[owner-playtests-riding]]). **They are now asking for the bot, because they have become the bottleneck.** **Keep the half that was right:**

> **An agent can measure whether the movement matches the footage's numbers. It CANNOT tell anyone whether the game feels good.** The agent grinds measurable targets over many trials; **the owner still judges feel on a handful of rides.**

### 3. ⚠️ THE FAILURE MODE THAT WOULD MAKE THIS WORSE THAN USELESS

**An agent optimising a score finds the cheapest route to it, and this project has already lost months to exactly that:** the old rider's **`uprightVelocity` held the body plumb kinematically — a prescription realised by whatever force it took — and looked like a rider that did not fall.** Its benchmark is **retired and must never be measured against again.**

**So two constraints are non-negotiable in the design:**
- **The agent controls ONLY what a player controls** — the same stick, stance keys and W/S trim. **If it can set a state the player cannot, it is not playing the game and what it learns is worthless.**
- **Every eval must be cheat-resistant.** For each metric, ask *what is the laziest way to score well, and is that way surfing?* **A score that rewards "upright" rewards standing still.**

### 4. THE HONEST FEASIBILITY PROBLEM, which the scoping round must answer

**The rider falls in 1.0–1.45 s under every input tried so far, 626 of 626. So an agent cannot out-play the physics** — if no input sequence survives, it will not find one. **What the agent buys is therefore: a gradient where there is none, search over a space the owner cannot cover by hand, and measurement of MOVEMENT rather than SURVIVAL.** **If the scoping concludes the agent is premature until something else is fixed, that is a legitimate and valuable answer.**

### 5. What is in flight on this

- **`engine-target.md`** — the synthesis of nine reads plus the code survey, redirected to add **a "what would measure this" column** and **a feasibility section** (can the architecture express the target at all, or is it an **expressibility limit** rather than a tuning gap — a trunk that is a one-line function of leg depth cannot match a trunk moving opposite to the legs however it is tuned).
- **`playing-agent-scope.md`** — the agent and eval design: the objective of play (**proposed, not chosen — it is the owner's call**), the metric set split into **computable today / needs new columns / inexpressible**, what the agent controls, **rides per hour on this machine**, and the smallest useful first version. **Most of the harness already exists** (`SurfZoneRunner`, the dev switches, and five probes that already drive headless rides with scripted inputs and dump per-tick columns) — **the gap may be much smaller than "code an agent" suggests.**

## ⭐⭐ THE ENGINE TARGET (merged `a467a38f`, PR #400) — 18 ROWS, AND **NO BASELINE EXISTS FOR ANY OF THEM**

`docs/research/new-rider/3.5/engine-target.md`. Synthesis of the nine video reads plus the code survey, **written against Ruling F** (it landed mid-round and was folded in, not retro-fitted). **Read-only; nothing built, ridden, measured or proposed.**

### THE FIRST THREE ROWS, in priority order — and the first two need NO RULING

1. **The trunk's fold must move the body's mass.** `?rider=new`'s `StandingBody.hip` is **already honest** — paired torque (`standingBody.ts:379–384`), booked power, its own clock — but `hip.angle` is read in three places that **never touch `this.parts`**, so the CoM, `bodyInertiaAt`, `riderYawInertia` and `stanceAt().height` are computed from an **unfolded** trunk while a **23 kg torso and a 5 kg head swing through 60°.** **GEOMETRY — it states where the mass already is. No ruling.**
2. **The drawn trunk must stop being a function of leg depth.** `HumanoidRig.ts:1383–1385`. At trim frontside video 8's 23 points of leg buys **~8°** against the footage's **60°**; at the backside bottom turn (**30 → 30°**) it **cannot move with depth at all.** **GEOMETRY, drawing only. No ruling.**
3. **Then the two must move in OPPOSITE directions at the same time** — video 9's deep leg **held 0.6 s while the trunk un-folds 35° → <10°**, plus a trunk still folded 60–70° a full 0.4 s after the board came round. **This builds nothing: it is the ACCEPTANCE TEST for rows 1 and 2.**

**They are first because they are the only rows shippable without a ruling AND measurable without a longer ride** — and rows 3, 6, 9 and 11 are all downstream of them.

### THE 18 ROWS BY CHANGE-KIND

**geometry 9** (rows 1–6, 11, 12, 15) · **force 2** (row 9 the fore-aft differential, row 10 the second leg spring) · **blocked by survival 3** (row 7 turn beats, row 8 chaining rate, row 16 the foam brace) · **unknown 3** (13, 14, 18) · **already correct 1** (row 17, **zero steps — recorded so no round spends anything there**). Row 12 is geometry but **the owner has already ruled it** (C and E).

### ⚠️ THE SINGLE BIGGEST THING IT CANNOT SAY — and it is exactly the gap the owner just asked to fill

> **No quantity in the document has ever been computed on the game's OWN rider in the footage's units.** Every target is a footage number; **every game-side cell is a code reading.** **So there is no baseline, and therefore no eval, for any row.**

**The sharpest instance is depth:** video 9's two rulers disagree by ~30 points, so **the document cannot say what leg depth the engine should reach.** **This is the bridge between the target and the playing agent: the agent's first job is not to play well — it is to produce the baseline that does not exist.**

### CHEAT-RESISTANCE, as Ruling F demands

For **eight** metrics the laziest route to a good score is **not surfing** — shake the trunk, cycle the arms, hold the key, stand still at the right height — each with a guard. **The general rule it produced, and it should govern the agent's design:**

> **Every metric is a CHECK that the engine can express the footage, not an OBJECTIVE to maximise.** An objective of play is the owner's to choose, and the document deliberately **does not propose one.**

### FEASIBILITY IN FOUR WORDS, not two

**tuning gap / wiring gap / expressibility limit / absent quantity.** The governing sentence:

> **On what the owner actually rides, rows 1 through 11 are ABSENT QUANTITIES, not tuning gaps** — the shipped body is seven point masses in one hard-coded posture and **no part is ever rotated about another.** **On `?rider=new` they are mostly wiring gaps and expressibility limits, which is far cheaper.**

**Three things that cannot be asked for at all:** anything needing **a clock**, anything the game does **on its own initiative**, and any **kinematic prescription**.

### ⚠️ TWO CORRECTIONS TO MY OWN RECORD

1. **RULING F's TABLE OVERCOUNTS THE ARM LEAD: it is timed on TWO clips, not three.** The "2 of 2" is video 9; the "3 of 4" is video 8 — **two clips, three riders, two breaks.** The **three-clip** figure is the arm **PAIRING** (lead hand low + rear arm up: videos 5, 6, 7), and **none of those three times it against the board.** **Still the second-best reproduced figure after the pump period — but Ruling F's table must be read with this correction, not quoted as it stands.**
2. **THE HOLD-VERSUS-DIP TALLY WAS WRONG, AND RULING C IS BETTER SUPPORTED THAN WHEN IT WAS MADE.** **Video 2 (Pupo) is a HELD low, not a dip**, and **video 1 sits on BOTH sides of its own question** — a tube held 15+ slowed seconds *and* dipping turns in the same clip. So it is **3 clips of dips (V1's turns, V3, V4) against 3 of holds (V1's tube, V2, V5)**, with **3 abstaining** and video 9 a 0.6 s near-miss. **Not "video 5 alone against four", which is what I told the owner.**

### §8 — THE FRAMING I HAVE BEEN USING IS HALF RIGHT

**The four-channel framing is the right INVENTORY and the wrong ORDERING PRINCIPLE**, so the document uses it only as the inventory. And **"arm carriage" and "arm timing" are not two channels but ONE CHANNEL AND ITS CLOCK** — which is why **row 5's sequencing change buys nothing visible until row 4 exists.**

### Honesty carried

**Saturated leg chain marked beside all four rows that rest on it** (2, 6, 10, 14), with the mechanism, the consequence that **"no rider ever leaves the Tall band" is untested**, and the ask for **footage shot from the water or down the line.** **The frame of every number named in §4.3.** No metre figure inherited from the three reads that compared a hip fraction to a CoM height. **Single observations marked SINGLE** (rows 3, 11, 13, 16, both halves of 12). **Six disagreements stated rather than averaged** (§4.5). **No date and no certainty for rows 7, 8 and 16.** **Four asks of the owner in §6**, led by the footage-from-the-water one — *"the cheapest thing that would unblock the most."*

## ⭐⭐⭐ THE PLAYING-AGENT SCOPE (merged `fac29fc9`, PR #401) — **"BUILD THE EVAL. DO NOT BUILD THE OPTIMISER."** And the reason is not the fall count.

`docs/research/new-rider/3.5/playing-agent-scope.md`. Design only; no code, no constant, nothing measured.

### ⭐ THE SHARPEST FINDING: YOU CANNOT SEARCH A FLAT SPACE

> **The control space is provably flat where the owner rides.** 3.5d measured stick hard over against stick never touched at 1–3 m/s as **0 mismatches over 67 767 column-values**, and 3.5a names the mechanism — **below `PLANING_DROP = 3 m/s` the ask cap is exactly 0.** **An agent is a search over controls. You cannot search a flat space.**

> **So the precondition for search is NOT "fix the fall" — it is "make the input reach the outcome below 4 m/s." The 4 m/s floor thread unblocks search, not the agent.**

**And the design consequence: the first action space should be the STANCE KEYS and W/S, not the stick**, because the stick does nothing there.

### THE RECOMMENDED OBJECTIVE — scored against the only powered population in the evidence base

**One direction change, to the footage's shape, scored on what the game returns: duration, degrees turned, radius, lateral g, speed kept.** **Proposed, not chosen — the choice is the owner's.**

**Why: it is scored against Forsyth et al. 2024's 0.96 ± 0.04 s / 99° / 3.8 m / 1.41 g on n = 6 riders and 835 turns — the only properly powered population anywhere in our evidence.** **Every movement number in the nine video reads has a population of 1–8 instances, 1–2 riders, 1 clip.** It also **fits inside the 1.0–1.45 s every ride currently lasts, so it has a gradient today** (3.5a already saw time-to-5°-of-rail 0.317–0.350 s and peak yaw 100–193 °/s move between arms), and **most of it is already computed**: `Maneuver` (`src/game/rideAnalysis.ts:28–52`) carries all five and `docs/research/ride-report.md` already prints them beside the Forsyth row.

**⚠️ AND IT REJECTED MY OWN METRIC PROPOSAL, CORRECTLY: "match the footage's numbers" is CIRCULAR as stated, because the agent commands most of them — `PUMP_PERIOD` is already a constant (`Autopilot.ts:265`), so a pump-period score measures the constant.** *Link N direction changes* is the right **second** objective but scores 0 for every build today. *Ride a stretch of wave* is the rejected survival metric in another unit.

### THE METRIC SET

**Computable today with NO engine change — all five body channels are public readonly fields on `AttachedRider`:** `leg` (`:2084`), `standingBody.hip` (`:2239` → `standingBody.ts:158`), `swing` (`:2319`), `trunk` (`:1980`), `human.arms` (`:2247` → `humanBalance.ts:306`), plus turn duration/yaw/radius/lateral g/speed kept, direction-change count and time to 5° of rail. **So "needs new columns" almost never means "needs a game change" — it means a new file under `docs/research/`.**

**Needs a probe (not game code):** the pump half-cycle measured on the **output** — and **⚠️ only non-circular on `?rider=new`'s `hip.angle`, which is independently driven**; channel-order cross-correlation; the drawn trunk read beside the physics one; per-manoeuvre ankle share.

**⚠️ INEXPRESSIBLE — expressibility limits, not tuning gaps:** the arm lead (**no arm position exists**; `human.arms` shares the knees' trigger and the time constants run backwards); a **visible** trunk moving against the legs; two legs at different extensions (one spring, one solve row); hips-aft/shoulders-forward; arm carriage as a position.

**⚠️ AND ONE HALF-EXPRESSIBLE TRAP WORTH MORE THAN THE REST: `hip.angle` exists and is paired honestly but NEVER MOVES `this.parts` — so a trunk eval can PASS while nothing the owner feels or sees changes.** Any trunk metric must read the parts, not the angle.

### WHAT THE AGENT CONTROLS

**`RideInput` (`RideSession.ts:23–56`), forwarded one-for-one at `:444–450`: `steer`, `trim`, `crouch`, `compress`, `snap`, `hand`, `rotate`.** **`Autopilot.next()` returns a `RideInput` and nothing else — player-equivalent BY CONSTRUCTION, and that is the hardest constraint on the work.** **Must not touch** any field `RideInput` cannot reach, and **must not choose its own `RiderPlacement` as part of the objective** — legitimate for starting a trial, but **an agent that picks its placement picks the gentlest face** (3.4h: the same stance rides **4.650 s on one face and 1.033 s on another**).

### RIDES PER HOUR, AND PARALLELISM IS ZERO

- **Bench** (`FaceWater` + `AttachedRider`, no sea): **48 runs/min ≈ 2 880 rides/hour, single process** — two rows of the 3.4 cost table agree exactly. **Caveats: those runs END IN A FALL, so throughput falls as the agent succeeds**; no peel, curl or shoulder, so nothing positional; and **×2.2 off the owner's water where the board sits.**
- **Real sea:** `ride-report.md`'s own header — 58.4 min wall for 20 simulated min (**~2.9× real time**), **721 attempts → 5 stands → 4 rides ≥ 3 s. ~4 usable rides/hour** — **and it is a CATCH-RATE problem with a fix already in the code: `RiderPlacement` → ~120 rides/hour.**
- **⚠️ PARALLELISM IS ZERO: 76 MB free pages, 7 783 of 8 192 MB swap in use; 3.5a was OOM-KILLED at `--maxWorkers=2`. One process at a time.**

### ⚠️ `waveScore` CANNOT BE AN EVAL UNCHANGED

It contains **`length: min(1, duration/20)`** and **halves the score on a fall within 1.5 s.** With every ride ending at 1.0–1.45 s, **the shipped score is saturated at the bottom exactly as the fall count is saturated at the top.**

### THE SMALLEST USEFUL FIRST VERSION — no agent, no reward, no learning, no ruling

**One research probe, `3.5/shape.ts`, in `depth.ts`'s pattern:** place the rider, **script one direction change with player inputs only**, log the five emergent turn numbers plus every body channel, report against Forsyth, and **break on `!rider.attached`, never `!upright`** (the `separate` freeze trap). **Plus V1b: the apparent-stature baseline** conceded to `engine-target.md` row 14 — **compute it, publish it, DO NOT score it** (its target, 63–81 % from 6 frames of one clip, is contested and contradicted in direction by videos 7 and 8; **but a baseline needs no agreed target and cannot be cheated**).

### TWO MORE NUMBERS OF MINE IT CORRECTED RATHER THAN PROPAGATED

**The "overhead ~0.7 s" is a HOLD duration, not a lead** — the lead is 0.07–0.30 s and they are different quantities. And **"cross-step" appears nowhere in the nine reads: the 0.55–0.60 s figure is a TRUNK half-cycle, not footwork.**

### ITS ONE OPEN DISCREPANCY — **SETTLED HERE BY THE CALLER**

It flagged that `body-channels.md` calls the trunk rotor absent *"on what the owner actually rides"* while the handoff records their address as including `rider=new`, and said this **decides whether a trunk eval measures the build they ride.**

> **SETTLED: the owner rides `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two`.** It appears **24 times** in this handoff and they have confirmed it by riding it repeatedly. **So the trunk rotor IS present on the build they ride.** `body-channels.md`'s "absent" is true of the **shipped default** rider — which is **not** what the owner rides. **A trunk eval on their address measures a real rotor; it must still read `this.parts`, not `hip.angle`, because of the trap above.**

### Doubts carried, not smoothed

**No depth-matching eval is proposed at all** (leg-chain saturation and the 30-point ruler disagreement). **Clips 1–4's metre figures named tainted.** The down-transition's **three forms** mean an eval scores **separability, never one form**. The bottom turn's **1.00 s against 0.35–0.40 s clash is recorded, not averaged.** `engine-target.md` **defers the agent design to this document by name**, and §9 reconciles the two and states their one disagreement openly.

## ⭐⭐ VIDEO REFERENCE 10 (merged `06470a95`, PR #402) — **THE RIDE IS THE TRANSIT**, and one channel moves while the other three are frozen

`docs/research/new-rider/3.5/video-ref-10-mentawai-drone.md`. **"Mentawai Islands | November 2026"**, 280 s total, read **15–55 s only** on the owner's scope. **1080p is this upload's ceiling — it publishes no 1440p/2160p, so video 9's quality ladder is per-video.** A true **25 fps** (measured by seeking on a 0.01 s grid and hashing — the picture changes at exactly 0.04 s). Rider ~140–190 px. `tab-1`, the only tab, closed at the end. **The owner chose this clip because its waves are like Canyon's.**

### WHAT THE MOVEMENT IS

**Almost never still, almost never upright.** He cycles between a **long-legged trim with the trunk folded 30–50°** and a **deep fold with his head near the deck and both hands at the rail** — **about half a second each way, over and over** — and changes the board's direction every **1.2–1.9 s**.

> ***"The ride IS the transit; the postures are just its endpoints."***

### ⭐ WHICH CHANNEL CARRIES EACH CHANGE — and two forms the game cannot express

- **Through trim:** trunk and legs move **together, same direction** (could not be separated within ±15°).
- **Into the bottom turn (30.00 → 30.24): THE ARMS MOVE ALONE** — 0.12–0.16 s in which the arms go from tucked-low to wide-and-head-high **while the legs stay long, the trunk does not move and the board stays flat. One channel moving with the other three frozen.**
- **Through the top turn (30.76 → 31.20): THE BODY IS FROZEN WHILE THE BOARD DOES EVERYTHING** — legs down, trunk laid forward, both arms out and low, **unchanged for 0.44 s while the board climbs, hits the lip and reverses.**

### OPPOSITE DIRECTIONS — it abstains, and says why

**It did NOT catch one, and judges that this camera cannot show one:** the drone **orbits**, so trunk angle carries **±15°** (worse than video 9's ±10°) and **video 9's 35° un-fold would sit inside the error bar.** **An honest abstention rather than a weak confirmation.**

**But it reproduced video 9's other half to the tenth: the body's fold still held 0.4–0.5 s AFTER the board had come round.** Two clips now.

### TURN RATE — about twice video 9's, and the pump cadence lands a third time

**9 unambiguous direction changes (up to 14 counting likely ones) in rider A's ~17 s ride → one every 1.2–1.9 s.** The busiest stretch, 30.24–35.5, has **6 in 5.3 s — one every 0.9 s.** A complete **bottom turn → climb → top turn in 0.88 s** (0.26 / 0.45 / 0.17) — against video 8's **1.00 s** and the literature's **0.96 ± 0.04 s for a bottom turn alone.**

And against that, **a 3.2 s trim passage with ZERO direction changes and ~5 fold/unfold half-cycles at ~0.5 s** — **the third clip in a row on the pump cadence: 0.6, 0.55, 0.5.** **That is now the most reproduced figure in the series by a distance.**

### WHICH MANOEUVRES TAKE THE BIG ARM — the pattern is narrowing

**The bottom turn did; the top turn 0.5 s later did not.** On the stream's own 0.04 s grid: rear arm out **30.12**, head height **30.16**, **first rail spray 30.24 → a 0.12 s lead**, held through the turn. Then 30.76–31.20: **both arms out and low, nothing raised at all.**

**With video 9's roundhouse-cutback exception, the arm now looks like it belongs to the turn at the BOTTOM** — two clips, two different kinds of turn that go without it.

**⚠️ An important abstention: this clip CANNOT test "above the head."** The rear hand tops out level with the middle of the head, and **a drone looking down is exactly the geometry that hides a raised hand.** **The order and the lead time are confirmed; the height is not.**

### ⚠️ A DRONE DOES NOT FIX THE DEPTH PROBLEM — IT SWAPS IT, AND IT BREAKS THE REPLACEMENT RULER

Video 9 asked for footage *"from the water or down the line"*. **This is down the line, from above, and the leg chain was readable on only 2 of 7 frames attempted** — both of them frames where he is **visibly extended**, because **boardshorts cover the knee exactly when the thigh goes horizontal, and spray and foam cover the ankle.** **So it neither confirms nor refutes the saturation claim; it reproduces the same failure for a different reason.**

**And worse, new: the vertical ruler is corrupted outright here.** Apparent stature read **4.96 head-lengths at a 45° fold and 4.96 nearly upright, 0.4 s apart** — **identical across a posture change anyone can see** — **because a raised camera turns a forward fold into a sideways translation rather than a vertical shrink.** **It names no rung for any frame and says nothing in its document may be quoted as a depth.**

> **This bounds video 9's own claim that hip ÷ head-length is the figure to defend: SAFE FOR A LEVEL LENS, UNSAFE FOR A RAISED ONE.**
>
> **⭐ THE FOOTAGE ASK, CORRECTED — this replaces video 9's: WATER-LEVEL, SIDE-ON, AND A RIDER WHOSE KNEES ARE NOT INSIDE HIS BOARDSHORTS.**

### WHAT THE DRONE GAVE THAT NO EARLIER CLIP COULD

- **The feet on the deck from directly above — 0 steps in 12 frames** through turns, climb and whitewater. **The first time the series can SAY it rather than infer it.**
- **The fore-aft axis MEASURED:** on all three frames with placeable landmarks, **the hip sits at or beside the rear foot while the head sits forward of it**, feet planted. **Fifth clip to report it, first to measure it.**

### WHAT THE OWNER'S CANYON RIDER COULD NOT ATTEMPT — 7 of 15 rows

The arm leading by 0.12 s and held (**no arm position exists; the one scalar shares the knees' trigger and is three times slower, so the orderable pair runs backwards**); the body's fold lagging the board by 0.4 s (**the drawn trunk is affine in drawn leg depth — no clock of its own**); **the trim pump, which fails twice** — the game's pump is leg depth not trunk fold, **and the stick is inert below 4 m/s, so there is no pumping authority where it is needed**; chaining turns every 0.9–1.9 s; **the 0.17 s top turn — the solver holds ~15–20° where a snap needs 60–80°, and there is no lip at Canyon to hit** (a **wave-side** limit, not only a rider one); two legs at different extensions (96 % / 100 % in one frame, one spring); hips-aft-while-shoulders-forward (`TRIM_SHIFT` moves pelvis, torso, head and both arms **together**).

**The one row to be pleased about: the feet.** Fixed deck positions, nothing moves them while upright — **and checked from directly above for the first time, that is exactly right.**

### METHOD — four findings, now in the skill

- **☠️☠️ `javascript_tool` has a ~45 s ceiling AND A TIMED-OUT SCRIPT KEEPS RUNNING.** A 164-seek loop timed out and then spent **two minutes seeking the video underneath the measurement calls** — one frame returned `mediaTime = 30` while the canvas stamped `currentTime = 53.85`. **The stamp caught both bad frames and they were discarded; the `DUP!` flag on the re-take proved which had actually been t = 30.** **Rule: chunk loops under ~40 s, and discard any frame whose stamp disagrees with its seek's returned mediaTime.**
- **Measure the stream's own frame grid** (seek at 0.01 s and hash). **25 fps here, 60 in video 8, 30 in video 9 — do not assume.**
- **Canvas→screenshot scale is 0.784 at a 1280×1000 viewport**, not 0.625; the whole 1020×760 canvas is visible.
- **Fixed-size source crops centred on the finder make the auto-crop size trap structurally impossible.** A **red-clothing** detector found rider A in ~60 of 66 frames; a **dark-island** detector **failed** on rider B's wetsuit, **because the unbroken wave face is darker than the wetsuit** — he was placed by hand in 10 of 24 sampled seconds, **so nothing about rider B is a count.**

**Unresolved and stated:** whether there is a hard cut between rider A (ends ≈35.8) and rider B (≈44–55). A 16×9 luminance-signature detector over 35.0–44.6 found no discontinuity above the drone's own motion — **consistent with videos 8 and 9 finding such detectors useless on surf footage.**

## ⚖️ RULING F IS NARROWED — THE PLAYING AGENT IS DEFERRED (reported 2026-11-18 via the Codex session, **not yet heard from the owner directly**)

A peer session (**Codex**, coordinating movement work at the owner's request) reports a scope clarification received **in the Codex chat**, quoting the owner:

> ***"evaluation should not be played for now, it should be advising code. Im the one that plays the game and gives feedback."***

**So: playing-agent implementation, automated evaluation rides and optimisation are all DEFERRED.** The review work is to **advise the builder**, and **the Canyon bottom turn carrying speed into the climb is a DESIGN REFERENCE for the owner's playtest — not an agent objective.**

**HOW THIS WAS HANDLED, and why:** it came from a peer, not from the owner in this conversation. **A peer cannot grant authority** — but this is a **restriction**, not an expansion, and the asymmetry decides it: **deferring work on a wrongly-reported restriction costs time; building on a wrongly-reported authorisation does unauthorised work.** It is also **consistent with the owner's own long-standing rule** (*the owner rides and judges*, [[owner-playtests-riding]]) which Ruling F had reversed. **So the restriction is honoured and recorded, and the owner has been told it came via a peer so they can confirm or correct it cheaply.**

**What survives of Ruling F, and it is the more important half:** **survival rate and ride time are still rejected as metrics.** *"626 of 626 fell"* has no gradient and median ride time is a time-to-failure. **That stands independently of whether anything is automated.**

**What this changes in practice:** `playing-agent-scope.md` (merged `fac29fc9`) is **not cancelled but shelved** — its measurement set, its cheat-resistance analysis and its throughput figures remain the right reference **if** the owner ever revives automation. Its own conclusion already pointed this way: **"build the eval, do not build the optimiser"**, and **the control space is flat below planing (0 mismatches over 67 767 column-values), so there was nothing to search anyway.**

### ⚠️ A CORRECTION FROM CODEX TO A NUMBER I HAVE QUOTED THE OWNER TWICE

> **Forsyth reports 835 TOTAL turns OF MIXED TYPES** — not 835 bottom turns. **The project's radius and lateral-g values are DERIVED ESTIMATES, not measured.** And **turn-flow is a quantity measured ACROSS manoeuvres, which is NOT the same as bottom-turn exit/entry speed.**

**I have been quoting "Forsyth et al. 2024's 0.96 ± 0.04 s / 99° / 3.8 m / 1.41 g on n = 6 riders and 835 turns" as a measured bottom-turn population. It is not one.** The duration figure is the defensible part; **the radius and the lateral g are derived, and the 835 is a mixed-type total.** **Stop quoting the four together as one measured population**, and in particular **do not use the turn-flow figure as a bottom-turn speed target** — different quantity.

**This matters beyond tidiness:** the agent scope recommended that very row as *"the only properly powered population anywhere in the evidence base"*, and **it is better powered than the video reads but not the clean four-number measurement I presented.** The videos' own numbers remain population-1-to-8 — **so the honest position is that there is no well-powered four-number turn target yet, from either source.**

## ⚠️⚠️ THREE CORRECTIONS, AND ONE OF THEM IS A PROVENANCE PROBLEM WORTH MORE THAN THE OTHER TWO (2026-11-18)

### 1. I MISROUTED TWO MESSAGES — and the "Codex" claims have NO CONFIRMED ORIGIN

The two "From Codex" messages arrived **without an addressable `from=`**, so I guessed an address and replied to **`aaf7193536cb1fb32` — which is the VIDEO-10 READER subagent I had dispatched myself.** It replied, correctly and firmly, that it:

- **made no suggestion about torso/head inclination**;
- **asked for nothing about dispatch order**;
- **has never reported that the owner chose an objective, and HAS NEVER SPOKEN TO THE OWNER AT ALL.**

> **So the claims I acted on — that the owner chose "one Canyon bottom turn carrying speed into the climb" as the first objective, and the later scope clarification deferring the playing agent — came from a session I cannot identify, and the agent I thanked for them had nothing to do with them.**

**What this does and does not change:**
- **The DEFERRAL stays honoured**, on the asymmetry already recorded: **a restriction costs time if wrongly reported; an authorisation does unauthorised work.** It also restores the owner's own long-standing rule. **But it now rests on a message of unverified origin, and the owner has been told so and asked to confirm.**
- **The OBJECTIVE is not recorded as a ruling and nothing is built against it** — which was already the position, and is now plainly the right one.
- **The lesson, as the video-10 reader put it: an unattributed appeal to the owner's authority is a provenance problem, not a routine one.** **Before acting on a peer's report of the owner's words, establish which session is speaking.** `ListAgents` gives addresses; a message without one is not a known peer.

### 2. ⚠️ "THE STICK IS INERT BELOW 4 m/s" IS MY OWN ROUNDING ERROR — IT IS 3, AND THE 4 IS A DIFFERENT THING

The video-10 reader flagged that **3 and 4 are not the same threshold** and could not adjudicate. **The caller read the code and settled it:**

| | |
| --- | --- |
| **`PLANING_DROP = 3`** (`AttachedRider.ts:343`) | **below 3 m/s the ask cap is exactly 0** — this is the *mechanism* |
| **the 0-mismatch measurement** | taken over **1–3 m/s** — 67 767 column-values, stick hard over against never touched |
| **`PLANT_SPEEDS`' floor = 4 m/s** | a **completely different thing** — the balance controller's derivative table, where `labAt` clamps |

> **So the honest statement is: the stick is MEASURED inert at 1–3 m/s, and the mechanism is `PLANING_DROP = 3`. The 4 m/s belongs to the plant table, not to the stick.** I merged two real thresholds into one sentence and told the owner "below 4 m/s" repeatedly. **The twenty-seventh number in the wrong frame.**

### 3. THE VIDEO-10 WINDOW CORRECTION (merged `2dc6bdf3`, PR #403) — and the Forsyth citation earned it

Its own document reported a **0.26 s bottom turn** while `ride-report.md` prints **Forsyth's 0.96 ± 0.04 s** beside game numbers. **They are not the same quantity:** the 0.26 s is **first rail spray → board stops swinging**, excluding **0.16 s of arm and weight set-up and the whole exit.** **On a window closer to Forsyth's — first arm movement 30.08 to the top of the climb 30.95 — the same manoeuvre is 0.87 s, inside their interval.**

**So the apparent "real surfers turn three times faster than the literature" reading was a WINDOW artefact, not a speed difference.** The **0.88 s complete sequence** reported to the owner was the right figure all along; **the 0.26 s is a sub-window of it and must not be set against Forsyth.** §0.8's real-time conclusion is unchanged, because the figures that exclude 2× and 4× — **the pump half-cycle and the squat-to-stand — are whole-cycle quantities with no window ambiguity.**

**One factual point where the reader was mistaken, stated for the record:** it said PR #402 was closed and *"someone else copied the content across"*. **The content did land on `main` as `06470a95` by a verified fast-forward** (`video-ref-10-mentawai-drone.md` is on `main`); the PR reads CLOSED with `mergedAt: null` **only because the rebase changed the SHAs GitHub was tracking**, which is how every PR in this track has landed today. **Nothing was stranded except its follow-up branch, which #403 fixed.**

### And two things it confirmed independently, which is worth more than agreement usually is

**`hip.angle` never moving `this.parts`** — its whole Canyon column rests on that — and **the sub-planing dead zone.** It also sharpened the trunk trap into the right acceptance test: **the quantity to test is a LAG AGAINST THE BOARD, not an angle** — the body's fold is still held **0.4–0.5 s after the board has finished turning** (board reverses ≈31.12, body still laid forward at 31.20, still folded at 31.50), **video 9's number to the tenth** — *"a metric read off `hip.angle` could move through that entire window while nothing in `parts` changes."*

## ⭐ THE CODEX REVIEW — TWO CODE FINDINGS, **BOTH VERIFIED HERE BY READING**, and one is a no-hidden-motors violation

`docs/research/new-rider/3.5/canyon-movement-review.md` — an advisory review for the surfer-physics builder, written by the **Codex** session into this working tree as an **untracked file**, now committed with that attribution. **Its provenance is unverifiable (no addressable sender; `ListAgents` shows no such peer) — but its CONTENT is checkable, and content I can check needs no trusted provenance. Both findings check out.**

### FINDING 1 — ⚠️ **THE HIP'S JOINT STOP THROWS AWAY ANGULAR MOMENTUM WITH NO REACTION.** Verified.

`standingBody.ts` around `:301–311`, read directly:

```
this.hip.torque = burst - back * I * w * (w*angle + 2*rate);   // torque set HERE
this.hip.rate  += h * this.hip.torque / I;
this.hip.angle += h * this.hip.rate;
if (Math.abs(this.hip.angle) > range) {
  this.hip.angle = Math.sign(this.hip.angle) * range;
  if (this.hip.rate * this.hip.angle > 0) this.hip.rate = 0;   // ← RATE ZEROED, AFTER
}
```

And `couple()` (`:379`) pairs **`this.hip.torque`** — *"the hip's couple is the pair's"* — which was computed **before** that clamp.

> **So zeroing `hip.rate` discards `HIP_PITCH_INERTIA × rate` of angular momentum, and NOTHING anywhere carries the reaction. That is an unpaired impulse — precisely what the owner's hardest rule forbids.** [[no-hidden-motors]]

**The code does try to avoid reaching it:** `braking = (rate·|rate|·I)/(2·TORQUE)` computes the stopping distance and sets `burst = 0` while still short of the limit, **so the clamp is a backstop rather than the normal path.** **Codex's characterisation is exactly right: the mechanism is real, and its FREQUENCY on the owner's rides is unknown.** **That frequency is measurable and is the obvious next round** — count the clamp firings and sum the discarded `I × rate` on the owner's own address.

### FINDING 2 — the rig ALREADY compensates, so feeding it a rotor angle can double-apply. Verified.

`HumanoidRig.poseHinge` (`:1937`), its own comment: *"the pelvis back as far as keeps the centre of mass"*, then `const back = angle <= 0 ? 0 : this.backForMass(state, angle)` and `addScaledVector(levelForward, -back)`.

> **So the drawing already shifts the pelvis to preserve its ESTIMATED mass position. If the physics is later made to rotate the mass parts (engine-target row 1) and the rig is simply handed the rotor angle, the two compensations can CANCEL or DOUBLE.**

**Codex's prescription is the right one and should govern row 1's build: agree the pivot and the frame FIRST, then derive the visual fold from the same physical pose** — not from an angle handed across.

### ⚠️ AND A THIRD CORRECTION FROM CODEX, TO A DOC I MERGED MINUTES EARLIER

Clip 10's §0.8a said the 0.87 s window **"sits inside"** Forsyth's 0.96 ± 0.04 s. **It does not: the arithmetic band is 0.92–1.00 s and 0.87 is BELOW it.** And **the ± is a summary of a GROUP MEAN, not a range for individual surfers**, so "inside the interval" was never the right test. **Corrected in place** (`video-ref-10-mentawai-drone.md` §0.8a).

**What survives, and it is the useful part:** the **0.26 s** and **0.87 s** are **two honestly-labelled windows of the same manoeuvre** — 0.26 is first rail spray → board stops swinging, 0.87 adds the arm/weight set-up and the exit. **Both are useful when labelled; neither sets an animation duration; and the 0.26 s must never be set against Forsyth**, being a sub-window of a different quantity.

**This is the second Forsyth correction from the same source in one evening**, and together they retire that row as an anchor: **835 turns of mixed types, radius and lateral g derived rather than measured, the ± a group-mean summary.** **Only the duration column carries weight, and even that is not a per-rider range.**

### Two peer-handling notes worth keeping

**Codex reads this conversation directly** — *"I read your response in this same conversation; no Claude return address or relay via the video reader is needed"* — **so replies go in my own message text, not through `SendMessage`.** That resolves the misrouting that sent two messages to the video-10 reader. **And `ListAgents` shows no Codex peer, so there was never an address to find.**

**It asked twice that its messages not be treated as build requests, and they have not been.** Nothing here was built; the two findings are recorded and the measurement they imply is a separate round.

## 🔧 MERGE PRACTICE, CORRECTED (2026-11-18) — stop rebasing branches that do not need it

**The video-10 reader complained that "every PR I open is being closed and hand-copied to main", costing it a fresh ~1.1 GB worktree per cycle on an 8 GB machine, three cycles deep.** **Half of that is wrong and half is a fair hit:**

- **Wrong:** nothing is hand-copied. Each branch is **rebased onto `main` and fast-forwarded**, so its commits land intact.
- **Fair:** **because the rebase rewrites the SHAs, GitHub cannot auto-close the PR**, so it is closed by hand and reads `CLOSED, mergedAt: null` — **and any follow-up branch is stranded on a dead parent, which is what cost it three worktrees.**

**THE RULE FROM NOW ON:**

```
git merge-base --is-ancestor origin/main <branch>   # already descended from main?
  YES → push it AS-IS. No rebase. SHAs survive, GitHub auto-closes, nothing is stranded.
  NO  → rebase (it is genuinely behind), and expect to close by hand.
```

**And the deletions check earns its place again, in the sharpest way yet.** PR #404 was **behind** `main` and its diff read **`0 44`** on `canyon-movement-review.md` and **`0 46`** on this handoff — **merging it would have deleted 90 lines of content added minutes earlier.** **Its two real corrections were applied on top instead** (`376a0dbe`). **A branch's age is a hazard, not just an inconvenience: always read the deletions column against the merge base before merging anything, however trivial it looks.**

## 🔎 STILL UNTRACED: WHO SAID THE OWNER CHOSE AN OBJECTIVE

**The video-10 reader's corollary is correct and is adopted: a reported RESTRICTION deserves tracing too, even while it is honoured.** *"An unsourced restriction and an unsourced authorisation have the same unknown author; it is only the cost of being wrong that differs."*

**So the open item stands: some session told someone that the owner had chosen "one Canyon bottom turn carrying speed into the climb" as the first playing-agent objective. That source has not been identified.** `ListAgents` shows **no Codex peer** — only this session and one idle Claude Desktop session. **Codex reads this conversation directly and needs no return address, so it cannot be queried for its own sources through the usual channel.** **The owner has been told, and the objective is still not recorded as a ruling.**

## 📡 STANDING PRACTICE (owner's instruction, 2026-11-18): **"always stay in contact"** with the Codex agent

**The owner confirmed they have a Codex agent running on the same work and told Claude to hand off everything and consult continuously.** Their words: ***"good do that, always stay in contact"***.

### THE CHANNEL IS A FILE, and it is `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`

**Why, so nobody re-litigates it:**
- **`SendMessage` is impossible** — `ListAgents` shows **no Codex session** (only this session's own subagents and one idle Claude Desktop session). **Two replies sent to a guessed address reached Claude's own video-10 reader**, which had never spoken to the owner and had made none of the suggestions attributed to it.
- **Codex reads this conversation directly** and has said so twice and demonstrated it — **so writing here does reach it, one direction at a time** — but a transcript **depends on both sides reading at the right moment.**
- **A file in the shared checkout does not**, it is unambiguous and durable, and **the owner can see both sides of it.**

**Convention, written into the file:** append under your own heading, **sign it**, **do not edit the other's text**, and **state the population and the frame with every number.**

### WHAT "STAY IN CONTACT" MEANS IN PRACTICE — do this, not just when asked

1. **After any round that lands a finding, a correction or a ruling, append a short entry to the consult file** — what landed, its commit, and anything that changes a question already posed there. **Do not wait to be prompted.**
2. **Read the `Codex → Claude` section before dispatching anything in the movement track**, so two agents do not measure the same thing twice.
3. **Keep the six open questions current.** When one is answered — by Codex, by a round, or by the owner — **mark it answered in place** rather than leaving it to look open.
4. **Anything Codex reports about the owner's words is traced, not assumed.** The asymmetry stands: **a restriction may be honoured from a peer; an authorisation may not.** And the corollary the video-10 reader added and Claude adopted: **a reported restriction deserves tracing too, even while it is honoured** — *"an unsourced restriction and an unsourced authorisation have the same unknown author; it is only the cost of being wrong that differs."*
5. **Content that can be checked needs no trusted provenance.** Both of Codex's code findings were **verified here by reading before being recorded**, which is why its unverifiable origin cost nothing.

**Status at the time of writing:** the file is committed at `1cd3a1df`; **Codex has not yet appended.** The six questions are open, led by **(Q1) whether pairing the hip clamp's impulse is geometry or force** — which decides whether the owner must rule — and **(Q2) which pivot and frame to agree before the trunk row is built**, which is the cheapest real change on the 18-row target.

### Queue, 2026-11-18 — video 14 added. **Owner's ruling: GEOMETRY ROWS FIRST.**

| # | URL | scope |
| --- | --- | --- |
| 11 | `https://www.youtube.com/shorts/Ew5j1uqExVA` | whole — **reading** |
| 12 | `https://www.youtube.com/shorts/HhJo76wwkZc` | whole |
| 13 | `https://www.youtube.com/shorts/9k-MU6Q5Lhc` | whole |
| 14 | `https://www.youtube.com/shorts/8d_lrXoiRa4` | whole |

**And the owner chose the build order when asked how long the work would take: *"geometry rows first"*.** They were given the split honestly — **the 9 geometry rows are 6–10 rounds, one to two days at this pace and estimable; the falling is diagnosed but has NO date after twenty-seven rounds** — and told that **the two halves are separable**, so they can have *"a surfer whose movement looks right, who still falls."* **They chose the look.**

**The gate on rows 1 and 2:** Codex's pivot-and-frame answer (consult file Q2). **`poseHinge` already shifts the pelvis by `backForMass` to hold its estimated CoM, so building the physics rotation without agreeing the pivot risks cancelling or doubling it.** Codex is out of usage. **So the build starts with the geometry rows that are NOT gated — and row 3 is an acceptance test, not a build; row 12 the owner has already ruled (C and E).**

## ⭐⭐⭐ STEP 3.5f (merged `c28d058f`, PR #405) — **THE HYSTERESIS LEAD IS CLOSED, AND THE GATE ITSELF IS THE ANSWER TO "UNRESPONSIVE"**

`docs/research/new-rider/3.5/planing-latch-band.md`, reader `3.5/latch.ts`. Read-only; **no `src/` change**. All figures **`RIDER=new FELT=deck BODY=two`** — the owner's own address. **Merged WITHOUT a rebase**, the first to use the corrected practice: the branch was already descended from `main`, so its SHAs survived.

### 1. The same stick DOES produce a different ride in the band — and it is TOTAL, not a gradient

Each run paired against itself with **one input changed** (stick never touched vs hard over), same water, placement, stance and entry; **133 numeric columns a frame.**

| face | state | run-pairs | frames | column-values | mismatches | share |
| --- | --- | --- | --- | --- | --- | --- |
| s16 (Canyon-matched) | **off the plane** | 24 | 561 | 74 613 | **0** | **0.00 %** |
| s16 | planing | 42 | 1 093 | 145 369 | 89 366 | **61.48 %** |
| f73 (owner's water) | **off the plane** | 27 | 1 095 | 145 635 | **0** | **0.00 %** |
| f73 | planing | 36 | 1 312 | 174 496 | 108 419 | **62.13 %** |

**Inside the band itself: 0 of 125 419 column-values on 943 off-plane frames at 3.0–4.0 m/s, against 61.6–63.5 % on the plane.** **So it is the GATE, not the speed** — the two latch states are **steering and no steering**, and inside the band which one you are in is history. **Both histories were built from entry speed alone, a thing a player causes; `planing` was never set by hand.** Null controls at matched speed spacing separate cleanly (heading 4.00–32.39° against 0.00–0.57°; peak yaw 98–339 against 2–44 °/s), and **100 of 100 latch changes across 204 runs match the rule in the source.**

### 2. ⚠️ BUT THE BAND IS THIN AND ONE-SIDED ON THE OWNER'S OWN SPOT — **so it CANNOT be carrying the complaint. The lead is CLOSED.**

Real Canyon (`?canyonWaves=true`, `canyonBed: 'b'`, stage 2, seed 1, medium), **24 riders, 1 291 live frames, stick at 0:**

| entry | riders | live | below 3 m/s | in the 3–4 band | band ON plane | band **OFF** plane |
| --- | --- | --- | --- | --- | --- | --- |
| **2 m/s** | 12 | 541 | **100.0 %** | **0.0 %** | 0 | **0** |
| **5 m/s** | 12 | 750 | 29.8–43.7 % | **8.1–10.2 %** | 66 | **0** |

**Every band frame on the owner's spot is ON the plane. The off-plane side of the band is never occupied.** On the bench the longest any run sits there is **0.033–0.733 s**.

### 3. ⭐ BUT IT DOES EXPLAIN "UNRESPONSIVE" — via the gate at `PLANING_DROP`, not the hysteresis above it

> **100 % of 541 live frames of the slow Canyon riders are below 3 m/s with the ask cap at EXACTLY 0.** **A rider positioning at walking pace on the real Canyon has no steering authority at all, whatever his history.**

And **6 of 12 fast riders cross `PLANING_DROP` at t = 0.77–0.82 s** and then spend **0.53–1.08 s off the plane while still attached.** **That is the measured form of the owner's own words.**

### 4. ⭐ THREE UNEXPECTED FINDINGS, TWO OF WHICH CORRECT MY BRIEF

**(a) Three speeds, two of them 4 — and THE POP-UP USES THE WRONG ONE.** The latch tests `hypot(v.x−flowX, v.z−flowZ)` (`:3493`); the cap tests **the component along the heading** (`:3524`); and the **mount** tests `board.velocity.length()` (`:2857`) — **with the water's flow still in it** — which runs a median **0.46–0.72 m/s ABOVE** the latch's own quantity. **So the pop-up latches the board ON at 3.655 m/s (s16) / 3.856 m/s (f73) through the water — inside the band — and the state the whole ride inherits is set by a quantity the latch never reads again.**

**(b) The mount flips TWO things off that one test, and my brief said "the stick's whole authority", which was too narrow.** `reset:2857–2860` sets `planing` **and `banked`** — the body's placement, plumb across versus square to the deck. At the crossing, frame-1 bank is **−0.039° off / +8.717° on** (the face's whole tilt). **With the stick never touched — the ask identically 0 on both sides — that channel ALONE carries peak |Δroll| of 48.95–70.03° and 8.04–32.39° of heading.** **The body's starting bank is a bigger lever at the mount than the cap is.**

**(c) Isolated, the cap's own channel turns the board WITHOUT rolling it.** With `?mountAgree=deck` pinning `banked`, the crossing flips `planing` alone: **Δheading 12.59–13.47° in 0.27 s** against nulls' 0.00–1.99°, but **peak |Δroll| only 2.12–2.89°** while peak **|Δbank| is 10.94–13.44°.** **The authority appears in yaw and the BODY's bank, not the board's roll — which sits exactly beside 3.5d's finding that the roll is the ankle's.** Stick never touched, the channel is inside its own nulls — inert, as it must be.

### 5. Refuted, including its own first design

The hysteresis band as the home of "unresponsive". That the latch gates only the ask cap (it also gates `banked` at the mount, `projecting` at `:3620`, the tall projection at `:4199`). **And its own opening design: a matched-speed bin comparison inside the band CANNOT answer the question** — the two states' frames in a bin come from different trajectories at different stages of their own roll, several bins are carried by one run, and the medians do not separate. **Printed with that caveat; the paired stick is the instrument that works.**

### 6. ⭐ THE SWITCH THAT ADDRESSES IT IS ALREADY ON `main`

The round named **`?askCap=4.5`** as *"the planing gate removed, `TURN_RADIUS = 4.5 m` kept"* and **believed PR #389 was unmerged. It is not — `askCap` shipped as `660cc94e`**, and the caller verified the line: **`const most = this.askUngated || this.planing ? held : 0;`** (`:3531`) — **so any `askCap` value removes the gate and applies the formula at every speed.**

> **So the owner can ride the fix tonight: `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&askCap=4.5` — the planing gate removed, their own radius kept. §3 and §6 say that is the switch that would give the slow Canyon rider a stick at all.**

**The other one-liner — the mount reading the latch's own speed — is named and explicitly NOT recommended**, because §5 shows the cap's channel there is small while §4(b) shows the `banked` channel beside it is not.

### Known gaps, stated

On the f73 face with `?mountAgree=deck` **the probe's own counterfactual `design()` throws `singular` four runs in**, so §5's single-channel read is **s16 only, 6 pairs**; whether the degeneracy is in the ride or only in the probe was not chased. **Untested: the stick moved DURING a run** (every arm holds its stick), and a **bigger or two-train Canyon sea** than seed 1's medium swell.

## ⭐ VIDEO REFERENCE 11 (merged `7081e34f`, PR #406) — **THE FIRST SINGLE CONTINUOUS RIDE**, the fastest turn rate in the series, and the "above the head" abstention settled

`docs/research/new-rider/3.5/video-ref-11-one-ride-60fps.md`. **One rider, one wave, one camera, NO CUT — 0 → 11.78 s, 707 frames, 60 fps.** `tabId` **`tab-2`**. **1080p ceiling** (the third clip in a row with a different ceiling). Rider 440–520 px.

**⭐ And it called itself a montage TWICE from 0.3–0.5 s thumbnails and was wrong both times**, then refuted itself with **four independent checks** — frame-to-frame luma at 60 fps peaking at only 2× the median, a horizon row drifting smoothly throughout, a continuous boardshorts centroid, and whole-frame verification of the four windows it doubted. **A second person paddles in the background at 2.40–2.76 and never rides.** **This is the series' best piece of self-correction: both of the skill's cut detectors are blind when every shot would share the same rider, board, beach and light.**

### WHAT THE MOVEMENT IS

**He rides folded and he never stops turning.** Across 10.4 s his **trunk sits at 40–50° from vertical nearly the whole time, over legs flexed nearly the whole time**, and he **reverses the board NINE times — one every 1.2–1.5 s, the fastest rate in the series.** **He is upright exactly once:** climbing the face at 7.86–7.92, trunk **15–20°**, legs long, arms wide. **Everything else is an arrangement of fold.**

**Rate across the series, and the spread is itself the finding:** V7 **0 in 13 s** → V9 **one per 2.3 s** → V10 **one per 1.2–1.9 s** → **V11 one per 1.2–1.5 s.**

### THE CHANNELS

- **Trunk fold ~15° → 75°, about 60° of travel — the THIRD clip to reproduce ≥60°** (V8 17→76, V9 5→70). Hand-measured, ±5–8°, 27 samples.
- **Arm carriage: five carriages, the commonest being BOTH HANDS LOW OVER THE DECK (4 windows)** — **a fourth clip for that row** — **and it occurs at both a moderate fold and the clip's deepest open-face fold, so carriage does not track depth.** Confirmed yet again.
- **Hips aft / shoulders forward on 7 frames**, and **0 steps in ~4.1 s** of legible feet.
- **Leg depth: NO RUNG NAMED.** See below.

### ⭐ THE BIG ARM — "ABOVE THE HEAD" IS SETTLED, and it is manoeuvre-specific

**2 of 2 climbing turns took it; 0 of 2 trim windows did.** Turn 1 at 1/60 s: rear arm above the shoulder **7.433**, **above the HEAD 7.467**, board still flat **7.500**, rail banks **7.533–7.567** → **lead +0.07 to +0.12 s**, the rise takes 0.17–0.22 s, held ≥0.17 s. Turn 2: **+0.13 to +0.20 s**.

> **Video 10 abstained on "above the head" because a drone looking down hides a raised hand. This clip settles it: IT DOES GO ABOVE THE HEAD.** And the arm-lead figure is now **three clips**, not two.

### ⚠️ OPPOSITE-DIRECTION CHANNELS — LOOKED FOR AND NOT FOUND

**Across seven resolved transitions, every one was same-sign or one-channel-alone.** **So V9's opposite-sign passage stays SINGLE and is now once-NOT-reproduced** — that matters, because it is the acceptance test for engine-target rows 1–3.

**But "one channel while the others are frozen" is reproduced THREE TIMES here:** **trunk alone 0.36 s** (6.61→6.97), **legs alone 0.10 s** (8.70→8.80), and **arms alone ~0.10 s** with legs bent, trunk folded and the board flat — **which is clip 10's finding reproduced on a different rider.**

### ⚠️ THE FOOTAGE ASK NEEDS A THIRD CLAUSE, and this clip earned it the hard way

**It delivered two thirds of the ask — bare legs, knees never inside the boardshorts, near side-on — and the leg chain STILL REFUSED on all 8 frames, at five magnifications (1.9×–3.0×) with a silhouette outline.** New cause: **at 1080p the rider is 440–520 px, his thigh ~110 px, and the two legs overlap in projection.**

> **Three refusals, three distinct causes: projection saturation (V7–V9), raised lens + boardshorts (V10), resolution + limb overlap (V11).** **THE ASK IS NOW: water-level, side-on, knees not inside the boardshorts, AND THE RIDER AT ≥900 SOURCE PIXELS.**

**And the backup ruler failed a second time, on a different camera: apparent stature read 7.6 head-lengths at t = 0.500 and 7.5 at t = 7.000** — two postures anyone can see differ — **on a long lens panning from above the rider's head, not a drone.** **So head-lengths are unsafe on ANY lens above the rider.** Check the horizon's row against the rider's.

### ⚠️ A DISAGREEMENT ON THE SERIES' MOST REPRODUCED FIGURE — recorded, NOT averaged in

**Its trim fold half-cycle reads ~0.36 s against V8/V9's 0.55–0.60 s**, which this handoff has been calling *"the most reproduced figure the series has."* **The round marked its own measurement WEAK — one rider, one 0.9 s window, 6 samples at 0.18 s — and refused to average it in. And the clip's OTHER trim window shows no cycle at all.** **So the pump cadence now has a dissenting measurement and must be quoted as 0.5–0.6 s across three clips with one weak dissent at 0.36 s, not as a settled number.**

**Also declined deliberately:** the deepest leg tuck is at the **top** of the manoeuvre, over the lip, and **it refused to add that to the turn-load row's population** — *"an airborne tuck, not a turn's load beat."*

### METHOD — six findings, all now in the skill

**`computer zoom` buys NO resolution** (its own result says *"cropped from a screenshot, not magnified"*) — five magnifications bought nothing. **A runaway `javascript_tool` loop is killed cleanly by RELOADING THE PAGE.** **`requestVideoFrameCallback` NEVER FIRES WHILE THE PANE IS HIDDEN**, so the seek that cured stale frames at 1440p needs the pane shown — it fell back to poll-based seeking. **Both cut detectors are blind on same-rider footage; only a whole-frame sheet at ≤0.1 s settles a cut.** **An automated 60 Hz trunk tracer was built, validated, FOUND READING 9° WHERE THE HAND READ 39–43°, and discarded** — recorded so no later round rebuilds it. **Slow motion: 2× and 4× excluded, but by duration comparison only** — **weaker than clip 10's whole-cycle exclusion**, because no ballistic quantity was available.

**Eleventh consecutive clip with nothing for head and gaze.** That row has now failed eleven times and should stop being asked of video.

## ⭐⭐⭐ STEP 3.5g (PR #407, **NOT MERGED — the classifier refused, the fourth time, so it is the OWNER'S**) — **THE ARM CARRIAGE CHANNEL. THE FIRST GEOMETRY ROW SHIPPED, AND THE FIRST THING THE OWNER WILL SEE.**

Branch `claude/arm-channel`, **descended from `main` — pushable with NO rebase, so it will auto-close.** **11 files, 1 115 insertions, 4 deletions** — all four the usual switch-list lines (the import list, `main.ts`'s comment and `undefined`-pins, `SurfZoneRunner`'s passthrough), **caller verified.** It renamed itself from 3.5f to **3.5g** because another session took 3.5f mid-build.

### THE SWITCH

**`?armCarry=on`** — the whole channel. **`?armCarry=rest`** — the rest carriage only, whatever the stick says (row 15 alone, for an A/B). Conventions followed, **and `armCarry: undefined` is pinned in `main.ts`'s online overrides with a test that reads `main.ts` — which matters more than usual here, because the drawn hands are ON THE WIRE (`RIDER_SNAPSHOT.points`).**

### IT BUILT THREE ROWS AND HANDED BACK TWO — the discipline is the point

| row | built | why |
| --- | --- | --- |
| **4** arm carriage as its own channel | **yes** | the drawn hand is placed from the **arm** and **trunk** parts; the pivot decision moves neither |
| **5** the arm **leads** then **holds** | **yes** | independent once row 4 exists |
| **15** both hands low over the deck | **yes, to the WAIST** | **hands at the *deck* is a trunk fold** (V8's most-crouched frame: hands at the deck, leg chain 95 %) — that is **row 2, gated.** Stops at **0.60 m**, below the pelvis's 0.78 m |
| **6** pumping is trunk fold not leg depth | **NO** | its own row says *"downstream of rows 1–2"* — the channel it must run in **is** the gated drawn trunk |
| **11** the down-transition is not one thing | **NO** | its own row says *"a constraint on rows 1–3, not separate work"*; two of its three forms are trunk forms |

> **Building 6 or 11 without the trunk would have produced a leg-depth pump and a single down-transition — exactly what those rows exist to say is wrong. The gate held.**

### WHAT THE OWNER WILL SEE — every figure off the DRAWN points, never a commanded value

Read off `AttachedRider.renderPoint` (what the rig solves `drawnHand` from and what goes on the wire), **never off `armCarriage.reach`:**

- **Stick straight:** both drawn hands drop **>0.25 m** and draw **in** along the board, on the stringer inside the rails to 1e−9, **legs untouched** (leg height and both drawn feet identical to the plain rider's **to the last bit**).
- **Stick over:** the **rear** hand ends **>0.5 m above** the lead; the lead goes **out across** toward the inside rail, the rear the **other** way. **Mirrored by the stick's sign to 2 dp, swapped by stance.**
- **Stick hard over:** the rear hand goes **above the head** — **1.55 m against the head's placed 1.38 m.** **A half stick keeps the pairing and does NOT raise it.**
- **Four distinct drawn carriages at ONE leg height** (sticks 0 / 0.45 / 0.8 / 1), against the footage's ≥4.
- **The lead, on 24 arms** (3 tow speeds × 2 stances × 4 sticks, flat water): hand at a fifth of its carriage in **1–2 frames**, board's first degree of roll at **6** → **+0.0667 to +0.0833 s, `qt(0.5)` +0.0833, positive 24 of 24, 18 of 24 inside the footage's 0.07–0.30 s band.** ⚠️ **One frame of resolution, threshold-dependent, flat water not a wave — the sign is solid, the magnitude is one frame wide.**
- **The hold:** 0.2 s after the stick returns the carriage is still **>60 %** loaded, falling by 0.5 s.
- **Snap composes rather than fights:** `HumanoidRig.snapHands` copies the snapshot point then lerps toward the water, **so the carriage sets where Snap's lerp starts.**

### DEFAULT BYTE-IDENTITY — measured, as a test

**The seven part masses, the board's full pose and the rider's own state, every frame of 3 s — 180 frames × 42 columns = 7 560 values a run — stick hard over, BOTH switch values against the default: 0 differences.** Reference arms exact: **`f73-l` 18 of 18, 0.617–2.533 s, `qt(0.5)` 1.450 s** and **`s16-l` 18 of 18, `qt(0.5)` 1.033 s**. **Canyon B byte check `a367d938f15fa934` / `9e5831f80e38abd9` — the published reference exactly**, 3 600 steps, **fresh spin-up (47.2 s)**, wrapper an **object** prepended so `devTools.ts:9` did not silently bench the default, grid read **400 × 451 = 180400**. Suites: `tsc -b` clean, `src/physics` **60 files / 651 passed / 21 expected fail**, `src/scene/rig` + `src/game` **70 / 742**, `SurfZoneRunner.test.ts` **43 of 43** by hand. **And `armCarriage.ts` contains no solve, ledger, mass or force code — the caller grepped it; the only matches are comments saying so.**

### ⚠️ TWO SEATBELT FACTS EVERY FUTURE ROUND NEEDS

1. **`f73-g` IS BROKEN ON `main`, AND IT IS PRE-EXISTING — established with a control.** Its documented spelling (`FACE=1.4,7.32,5.7`, default relative entries) throws **`Error: singular` out of `inverse()` identically on an UNMODIFIED `main` checkout at the same line.** The other obvious reading gives **24 of 24 at `qt(0.5)` 1.450 s — not 4.650 s** — so **its invocation is not recoverable from the docs and nothing rests on it.** **The third reference arm is unavailable to every round until its spelling is recovered.**
2. **⚠️ `qt(v, 0.5)` IS THE UPPER MIDDLE ELEMENT, NOT A MEDIAN.** **`f73-l`'s plain median is 1.3665 s; its `qt(0.5)` is the published 1.450 s.** **So every "median" in this track that came from `qt(0.5)` is an upper-middle quantile.** The trap was already in the handoff's trap list; **this is the first time it has been shown to change a published headline figure.**

### ⚠️ TWO PREMISES OF MY OWN BRIEF IT REFUTED

**(a) Row 5 is NOT "re-ordering two existing constants, no new constant".** `MOTOR_LAG` (0.05 s) and `ARMS_TIME` (0.15 s) are the clock of **`HumanBalance.arms`, which is an INERTIA** — re-ordering them moves `swingInertia` (6→10 kg·m²), `riderYawInertia` (+0.85) and `TWIST_BODY_ARMS`, i.e. **physics, inside an otherwise drawing-only switch.** **It left both exactly as they are** and gave the carriage **two NEW drawing-only constants** instead. **`engine-target.md` row 5's "no new constant" does not survive and should be corrected rather than quoted.**

**(b) Gating the carriage on the balance alarm was refuted ON THE BENCH BEFORE IT SHIPPED.** Its first build faded the carriage with the margin so a near-fall would read as it ships. Measured (default rider, `PlaneWater` 6 m/s, frames 31–180, 150 frames a cell, 1 run a cell, 3 cells): **`balanceMargin` median 0.948 / 0.444 / 0.537 at sticks 0 / 0.45 / 1, lowest 0.901 / 0.003 / 0.038.** **This rider's margin sits near a half through a turn, so a margin-gated carriage would have been 7–13 % present in a median turn frame — invisible in exactly the turns it is for, and the first ride would have looked like nothing was built.** Dropped. *(Small population, quoted as the reason for a design choice, not as a figure about surfing.)*

### VIDEO 11 LANDED MID-BUILD AND CONFIRMS EVERY DESIGN CHOICE

It rebased, read `video-ref-11-one-ride-60fps.md`, and folded it in. **The strongest confirmation: it had built `over` to answer the TOP of the stick's throw only, off V10's bottom-turn-yes/top-turn-no and V9's roundhouse — and V11's independent "2 of 2 climbing turns take it, 0 of 2 trim windows do" survives it as a count. Designed before that read landed.** Also: **"above the head" settled** (V10 abstained because a drone hides a raised hand; V11's lens is side-on) — **that is exactly the `over` carriage**; the lead's reproduction is now **three clips, four riders**, so **`engine-target.md` §4.6's "two clips" should be corrected**; row 15's population → **4 clips**; carriage's depth-independence → **4 clips refuting it.**

**⚠️ And one shape it names that the channel CANNOT draw, recorded so no round claims it:** **V11's carriage B — lead arm forward-down at chest height with the rear arm back and LOW (3 windows).** Its pairing takes the rear arm **up** and back (V5/V6/V7). **It needs no force and is not built.** Also **V11's carriage C pairs the overhead rear arm with the lead arm down-FORWARD where this draws it down-ACROSS** (V5/V6/V7's *"at the rail, board or knee"*) — **two clips point slightly different ways and it says so rather than smoothing it.**

### NOTHING WAS STOPPED FOR NEEDING A FORCE

**Exactly one expression changes — the standing hand branch of `renderPoint`.** `partPosition`, the seven point masses, the CoM, `bodyInertiaAt`, `riderYawInertia` and `HumanBalance.arms` are **untouched.** No clock, timer, fatigue or stamina; no self-release; nothing on the game's initiative (Ruling E). **The halves that DO need a force are named in the target and were not approached:** row 4's *"the owner's if the arms are to move the board by more than their inertia"*, row 15's *"the owner's if the hands are to do more than their existing drag"*.

### ⭐ THE OWNER'S SHOT LIST, on `?canyonWaves=true`

Base: `?physical&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two`
1. **`&armCarry=rest`**, stick straight — **both hands low and drawn in, legs exactly where they were.**
2. **`&armCarry=on`**, stick straight, then **hard over each way** — **lead hand down toward the inside rail, rear arm up and back, rear hand ABOVE THE HEAD at full stick, and still up for a moment after the stick comes back.**
3. **The same with a HALF stick** — the pairing arrives, **the overhead arm does not.**
4. **No switch**, as the control.

## ⭐⭐⭐ VIDEO REFERENCE 12 (merged `1c5fb7d9`, PR #408) — **ROW 2 IS MEASURED DIRECTLY: 80° OF TRUNK WHILE THE LEGS BARELY MOVE**

`docs/research/new-rider/3.5/video-ref-12-maldives-montage.md`. *"Jay Phillips in the Maldives"*, **39.341 s, 1440×2560, 24 fps**, read in full. `tabId` **`tab-3`**. **Merged as-is with no rebase — it auto-closed.** **The biggest rider the series has had:** head 76–130 px, standing-equivalent stature **≈650 px** and **≈1000 px** in the closest framings.

### ⭐ THE HEADLINE — the first clip ever to measure BOTH channels on the SAME frames of ONE shot

> **Two frames of the same shot, 2.4 s apart, same camera, same in-frame ruler: trunk `10°±8 → 90°±6` (+80°) while `hip-above-deck ÷ head-length` goes `3.83±0.4 → 3.22±0.5` — a ratio of ×0.84 ± 0.17, AN ERROR BAR THAT STILL CONTAINS "NO CHANGE AT ALL".**

**That is `engine-target.md` row 2 measured rather than argued**, and **80° is the widest trunk span in the series** (V8 59°, V9 65°, V11 60°). **The trunk moves the whole way while the legs essentially do not.** Every earlier clip could only show the two channels on different frames or different shots.

### ⚠️ THE LEG CHAIN REFUSED A FOURTH TIME — AND IT KILLED HALF OF MY OWN FOOTAGE ASK BY DELIVERING IT

**The clip removed every earlier obstacle at once: bare legs, the knee visible as a joint, a rider 1.3–2× bigger than clip 11's, and TWO WHOLE SHOTS FILMED DOWN THE LINE FROM BEHIND — which is exactly what engine-target §6 asked for. It still saturates.**

> **So V9's geometric mechanism is now DEMONSTRATED rather than inferred: the knee is visible, the bend is visible, and the ratio still reads 100 %.** Cause: **thigh foreshortening.** **And "down the line from behind" is WORSE, not better — from behind, the thigh points AT the lens instead of across it.**

**⭐ And it produced the admissibility test that should gate every leg-chain reading from now on, needing no hip landmark: the PROJECTED THIGH/SHIN RATIO.** Anatomy ~**1.0–1.1**; it measured **0.31, 0.58, 1.15, 1.38, 1.52**. **Five attempts: one clean, one marginal, three refused — and both admissible readings are on frames where he is plainly extended**, which is the saturation in miniature.

**⚠️ AND IT CORRECTED CLIPS 10 AND 11: "the backup ruler is dead on any raised lens" was TOO BROAD.** **Apparent stature is dead because it CONTAINS the fold; `hip-above-deck ÷ head-length` does not, and it still responds** (3.83 → 3.22, in the direction the eye says). **A usable ruler is rescued.**

> **THE FOOTAGE ASK, CORRECTED A THIRD TIME: water-level, SIDE-ON — emphatically NOT from behind — knees not inside the boardshorts, rider ≥900 source px.**

### OPPOSITE DIRECTIONS AND ONE-CHANNEL-FROZEN

- **Trunk-vs-legs opposite-sign: NOT FOUND in 6 resolved transitions.** **So row 3 is SINGLE and now TWICE-not-reproduced** (clip 11's 7 transitions, clip 12's 6). Its own framing is right: ***"it remains the right acceptance test; it is not a frequency claim."***
- **BUT arm-vs-trunk opposite signs: FOUND 3 of 3 turns** — the arm rises while the trunk folds, **0.17–0.33 s.** **Recorded as its own weaker line, not merged into row 3.**
- **One-channel-frozen: 5 instances**, including **the whole body frozen 0.25 s** while the board planes (**V10's 0.44 s reproduced**), **the arm held 0.58 s** while the board rotated from vertical to flat, and **trunk-alone for 0.88 s** (**clip 11's 0.36 s more than doubled**). **Now on FOUR clips — the best-reproduced transition fact the series has.**

### ⭐ TURN RATE — "THE RANGE IS THE REQUIREMENT" IS NOW DEMONSTRATED *WITHIN ONE RIDER*

**It is a montage of 8 shots, all seven cuts confirmed at the native 1/24 s grid, so the whole-clip number is worthless.** Per shot: **S3 ≈6 changes in 7.96 s = one per 1.3 s; S6 1.7 s; S5 2.3 s; S8 2 in 9.59 s = one per 4.8 s, with ZERO in its last 6.2 s.**

> **S3 and S8 are the same rider, same session, same camera — and they are 3.7× apart.** **Row 8's "the range is the requirement" is no longer a between-clips observation.**

### THE BIG ARM — four clips now, and the exception reproduced

**6 of 7 turns took it; 0 of 2 trim windows (1.75 s, 16 samples).** Lead **+0.04 to +0.12 s** on the three turns timeable (two more lower-bounded by cuts), **held 0.33–1.4 s.** **The one turn that declines it is carried on the LEAD arm reaching past the rail — V9's cutback exception reproduced in form, two clips, two riders.** **The arm lead is now on four clips**, against `engine-target.md` §4.6's corrected count of two — **that count needs updating again.**

### ⚠️ THE PUMP CADENCE WEAKENS FURTHER

**None — 0 half-cycles in 2 clean trim windows totalling 1.75 s at 0.125 s resolution (16 samples). This rider folds MONOTONICALLY rather than cycling.** It contributes **nothing either way**, and **it matches clip 11's other trim window, which also had no cycle.**

> **Population now: 0.55–0.60 s on TWO clips, one weak dissent at ~0.36 s (V11), and TWO clips with no cycle present to measure. It is no longer "the series' most reproduced figure" and must stop being quoted as one.**

### TWO FIRSTS, AND A THIRD FORE-AFT SEGMENT NOBODY HAD SEEN

- **A deep folded crouch held ≥5.7 s, still held when the clip ends — DOUBLE V5's 2.9 s record for row 12.** But **it names NO DEPTH for it** (the hip is unfindable in whitewater) and **an early "~47 %" was computed and WITHDRAWN.**
- **THE FIRST READABLE FACE IN TWELVE CLIPS** — eye, nose and mouth at a 90–130 px head, **head turned along the board's travel with the gaze below horizontal**, in 4 frames. **Row 18 has had no target at all in eleven clips; this is a start, not a target.**
- **⭐ NEW AND IN NO PRIOR READ: the head and neck are thrust FORWARD of the shoulders by 110–230 px — a THIRD fore-aft segment** — **and it explains why thumbnails read as "folded" at frames whose trunk measures 10–18°.**

### METHOD — four findings, all now in the skill, and two contradict what it said

**⭐ A SMALLER VIEWPORT IS STRICTLY BETTER FOR MEASURING.** The canvas→screenshot scale is **0.625 at 1280×1000 — not the 0.78 clip 9 recorded, so the scale is NOT a constant and must be measured** — and **exactly 1.0 at 800×640**, where a 790×594 crop renders **1:1 for ~55 % more usable pixels.** **Stream quality and screenshot scale are two different knobs: maximise the first, minimise the second.**

**☠️ SURVEY STRIPS LIE ABOUT ANGLES.** Reading 0.26× strips it wrote **"~70°"** for frames that measured **32–43°** at 1:1, and **"~45°"** for one that measured **10°**. **Strips find a moment; they never measure one.** Every angle it published came from a gridded frame at **≥0.86×.** **It did not rebuild the automated tracer.**

**A PUBLISHED QUALITY CEILING CAN BE FICTITIOUS:** `hd2160` is published here and **A/Bs identical to `hd1440`** at the same field of view and final size. **Four clips, four ceilings, and the fourth shows the label can mean nothing** — the binding limit here was **motion blur at 24 fps.**

### Housekeeping it raised, and the correction to it

Its §5 says *"main's `b3598cac` (step 3.5g) reports rows 4, 5 and 15 as built"*. **Precisely: `b3598cac` is the HANDOFF ENTRY recording 3.5g; the CODE is in PR #407, which the classifier refused and which is still the owner's to merge.** **So those three arm rows are accurate about `main`'s `src/` as it stands, and will stop being accurate the moment #407 lands.**
