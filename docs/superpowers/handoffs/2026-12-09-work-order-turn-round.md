# Work order: the turn round (3.9j), a quicker turn and turn back that keep his speed

*Claude coordinator (Opus 5.5), surfer track, 2026-12-09, written from 01:17 UTC. Prepared read-only on his "Yes, prepare
it" (about 01:03 UTC, relayed by the orchestration session). No code, build or game process runs until W1b has reported
and been checked. Then the round starts on his overnight words (§1), behind switches that are off by default, Big waves
first, with the stability report.*

## 1. His words (2026-12-09, relayed by the orchestration session)

- After riding `claude/wave-ride` `90ce1544` on port 5193 with `?barBreak=kennedy` and `vb`, shortly before 00:47 UTC:
  "I tested, kennedy is has more wave space it seems better to test but its unrealistic. No wave lasts that long without
  breaking. I prefer vb wave, just because it is a bit more realistic, but the angle and speed are still there. Now the
  problems that i was complaining are still there in this waves. The surfer just cannot gain speed after a turn. 1. turn
  is too slow, lacks agility 2. the wave doesnt provide speed besides the initial catch 3. needs to turn faster in
  compress, and turn back to the other direction or no wave will be ridable. Problem: speed gain, example in realwaves
  the surfer still can keep surfer the wave if placed the right angle and position the wave will keep him in speed. The
  pump will increase the surfer speed but the baseline is kept by the wave the surfer stays in the wave. Right the
  surfer loses all speed and cannot keep it, either because the turn is to slow or the board physics takes to much
  speed from drag"
- About 00:52 UTC, asked when the turn work should start: "After the result" (W1b's).
- About 00:58 UTC: "just test big waves ignore medium for now. he wont fall more on the newer waves, test all movement".
- About 01:03 UTC, asked whether the surfer track should prepare the turn work now without changing code: "Yes, prepare it".
- About 01:08 UTC, going to bed: "im going to bed can you do this tests and the changes that need to be made".
- About 01:10 UTC: "after step 3. can you do the 4. each is fixes you dont need my feedback".
- About 01:16 UTC: "what about the paddeling physics for the water, like the laying on the board has different physicss. Can
  we have the same physics for riding and paddleing". The orchestration queued it after this round, "unless the plan
  shows it must come first". §4 and §7 say when it must.

## 2. What is already measured

Each claim is [M] measured or [I] inferred. Unless a line says otherwise, the bench is the bots' turn on Canyon Big,
today's wave, seeds 1–3: a full stick for 1 s from 1.0 s after the stand (tS 1.0). vW is the speed through the water.
The HUD shows the speed over the ground.

### His point 1: the turn is too slow

- **How slow** [M]. The braced baseline (`docs/research/stability/baseline-full.json`, build
  `&cueLater=on&plantFloor=6&legTwist=braced`, 18 rides a side in each stance). Medians of the course over the ground,
  toward the steer:
  - at +0.5 s, between −1.8° and +0.7° in every stance. The first half second gains nothing;
  - at +1.0 s, standing tall 8.9–10.1°, Compress 4.3–5.7°, Crouch 4.1–4.6°, Snap 9.4–10.3°;
  - the peak yaw rate: tall 71–89°/s, Compress 45–47°/s, Crouch 41–42°/s, Snap 90–101°/s. The peak includes the deep
    stances' 2.5–3 Hz swing, so it overstates the turn.
- **Real references** [M, sourced]:
  - a bottom turn comes round 99° in 0.96 s (Forsyth et al. 2024, as cited at `LEAN_IN_RATE`);
  - his own recording of 3.8b's build (2026-12-01), in Compress: about 90° in 1.8 s, and a wipe-out about 1 s after;
  - in the video reads, the gaps between turns are about 0.4–0.5 s, and no read shows a reversal as quick as 0.1 s
    (3.8o's compilation). In V10 a top turn takes 0.17 s.
- **Why, step by step** [M, from the reviewed rounds]:
  1. *The lean arrives late.* The stick asks for its lean at 1.4 rad/s (`LEAN_IN_RATE`, `AttachedRider.ts:701` on the
     ride build). That is the pace of a real rail set: 0.7 rad in 0.5 s. By +0.5 s the lean asked is 30–37°, but the
     body leans only 11–12° and the rail 8–11° (How the Surfer Moves, from 3.6l). On the balance's own picture, the feet
     use at most 0.44 of their bound through +0.5 s. So nothing physical is at a limit: the pace is the balance's own
     aim (3.6l).
  2. *The first push goes the wrong way.* To lean in, the feet must push the board out first, as a bicycle
     counter-steers. In 3.6j's bench turns the heading first swings away from the steer, by 4.6° standing tall (20 of
     20 rides), 3.0° in Compress (15 of 16) and 1.7° in Crouch (9 of 11) (read at the 3.6l review). The September entry
     study found the same on the old rider. Every faster lean of the same kind swings the board further the wrong way
     (3.6l). The doubled pace alone, on the dry legs, turns 0.9° the wrong way at +0.5 s (3.8r).
  3. *The board follows late.* The rail follows the body about 0.25 s later (3.8e). The board tips onto its rail only
     once his push passes about 55–60 N·m (3.8c). When the 1 s steer ends, the rail is at 28° standing tall, 20° in
     Compress and 19° in Crouch.
  4. *The water is not what holds it back.* With the rail held on flat water, the board turns about 1.4°/s for each
     degree of rail at 7 m/s, about 55°/s at 40° (3.6k). So the turn is slow because the rail comes in slowly and stays
     shallow.
  5. *His weight sits too far back for a deep rail.* He stands about 0.24 m behind the board's middle (3.8y). In the
     test tank a 40–45° rail at 5–7 m/s pulls like a real cutback only with the weight 0.05–0.25 m further forward (3.8x).
     Standing 10 cm forward (`?stanceFwd=10`, 3.9b) gives about 5° more lean and 5.6° more turn, with no lag. But the
     board then keeps its rail after he lets go, and he goes over: 15 falls of 36 against 9, and 19 lasting rides lost.

### His point 3: Compress turns slower, and so does the turn back

- **Compress turns about half as far as standing tall** in the first second (above) [M]. The reasons (3.8c) [M]:
  - the low body leans as far in angle, or further, but it sits lower, so before tS 1.75 its weight goes 0.7–2.7 cm
    less far in. Its moment stays 6–16 N·m short of tall's, so it reaches the board's step later, its rail is 11–14°
    short, and its turn 13° short by tS 2.5 (corrected 2026-12-09: 3.8c measured Compress 6.4–15.5 N·m short of tall,
    not of the step, and the 20 was Crouch's; on `vb`, 3.9j's rows give 4–16);
  - standing tall drops 0.27 m into the turn. The catch puts 70–110 N more on its feet while its weight is inside, and
    its board goes over the step;
  - the ankle holds a low body square to its board. Its spring is 2.07 times the body's toppling stiffness in Compress,
    against 1.32 standing tall.
- **The turn back** [M] (3.8o, Big, braced legs):
  - For about 0.6 s after the stick reverses, the game does what it does when you let go. The lean asked must cross
    100° at 1.4 rad/s, so it crosses upright about 0.63 s after the reversal.
  - Meanwhile the board keeps turning the old way, 17–33° further in Compress. One second after the reversal it still
    points 15–19° the old way.
- **Two fixes are built and sit in the ride build, both off** [M]:
  - `?reverseDip=sink-pace-compress` (3.8r–3.8t). When the stick reverses with Compress held, he sinks half a rung and
    the lean asked moves twice as fast. With the dry legs, one second after the reversal the board points 15.1° and
    21.2° further the new way (the reversal bench's b1 and b2, 36 Compress reversals each). Falls go 21 → 18 and
    33 → 32, and no lasting ride is lost (3.8r). The sink is what makes the faster lean safe. He rode it on 2026-12-04: "the faster reverse turn responsive".
  - `?entryPace=pace-compress` (3.8u's U3 pace, in Compress only; 3.8v). When a Compress turn starts, the lean asked
    moves twice as fast until it reaches the stick's, about 0.3 s. With the braced legs Compress turns 3.3–4.3° further
    by tS 2.5 (seeds 1–3 and 4–5). With the dry legs it falls 10 times of 36 against 8, and loses two left turns. He rode
    it on 2026-12-04 and called it "a faster turn".
  - The address recorded for his 12-09 ride carries neither, and neither does W1b's.

### His point 2: the wave gives no speed after the catch

- **The drag is not too big** [M] (3.9f: today's wave, dry legs, seeds 1–3, through the water).
  - The water's drag takes 5–7 km/h each second at every height on the face. After a turn, hull pressure takes 4.0–5.5,
    friction 1.3–1.9 and the fins 0.4–0.7 km/h each second.
  - Friction is in the real band (1.08–1.15 times ITTC on Big). The hull's pressure is short of the textbook's in every
    phase (0.41–0.83 of it), shortest on the face. At 6 m/s the hull's total is inside the CFD band at the foot and
    below it on the face.
  - Lowering it would be a fake. The old rider's `CARVE_CARRY` gave +5 km/h per Compress turn with no source, and was
    removed (3.9a).
- **The push is what changes** [M]. The wave pushes +8 to +9 km/h each second above 0.2 of the face, and +2.7 below
  0.1. By tS 2 he is at 0.07–0.16 of the face on every bench, and he stays there. Every net loss on Big happens below
  0.2 of the face.
- **The turn itself does not lose the speed; the foot does** [M]. In the bench's 1 s Compress turn he gains 4.5 km/h
  each second (28 → 36 km/h through the water), because he turns while going down the face. In the 3 s after it he loses
  6.1 km/h each second (36 → 23), at the foot.
- **The HUD** [M, 3.9a]. High on the face the water carries him toward the shore, so the HUD reads 35–50 % above his
  speed through the water. At the foot the two agree. So leaving the upper face also takes the water's share off the HUD.
- **Today's water helps him high on the face** [M, 3.9f and 3.9g]. The water under the board rises 0.5–0.7 m/s too fast
  at the stand (3.9f). On the face, the hull's pressure drag over its textbook value is 0.30–0.60 on today's water and
  0.93–1.14 on the right water (`?flowW=kinematic`; 2 rides per bench; the lab gives 1.00) (3.9g). The right water breaks
  the catch: 2 of 42 Big waves stand, against 18, and every stand falls within 0.6–1.2 s (3.9g). Lying down, his weight
  sits about 32 cm behind the board's balance point, which the wrong water hid (3.9i). So any speed held high on the
  face, on today's water, may be held partly by this error.
- **His idea is physics** [I, W1's own estimate].
  - A face of slope θ keeps a board's speed when gravity along its line, g sin θ cos ψ (ψ the angle off the fall line),
    matches the drag. W1 writes it as ψ_max = acos(k / sin θ), with k, the drag over the load, at 0.17–0.22 from 3.9f's
    rows.
  - W1's held faces on Big (2 m chord, 0.5–2 s after the curl's onset, p50): today 17.0°, `vb` 20.4°, `kennedy` 22.0°.
    So the held line keeps its speed within about 41–54° of the fall line today, 51–61° on `vb` and 54–63° on `kennedy`
    (my arithmetic from W1's faces). W1's held ground speeds on Big are 7.5–9.0 m/s today and 8.2–10.0 m/s on `vb`.
  - So ψ 50–60° is at the edge of what `vb` keeps. W1b's part 4 measures it with his rider. The k above is today's
    water; on the right water the face's hull pressure is two to three times as large, so k rises.
- **September found the same** [M]. The old rider's carve-drag study (`docs/research/carve-drag-study.md`): "speed is
  kept by a quicker, tighter turn made higher on the wave, not by less drag". Its turns lost speed because they were
  "2.5 s arcs down onto the flats".

## 3. The reading [I]

- His three points are one chain:
  - the turn starts late and stays shallow, most in Compress;
  - so each turn carries him down to the foot of the face, where the wave pushes about a third as hard;
  - the turn back takes over a second, so he cannot climb back to where the wave would carry him.
- The drag is not too big. If anything it is too small on the face, because of the upward-flow error.
- A quicker turn and a quicker turn back are needed whatever W1b finds. W1b decides whether the new face can then hold
  his speed.

## 4. How W1b's result sets the order (registered before W1b reports)

- **Case H, the line holds.** On `vb` Big, ψ 50° or 60° passes W1's line (at least 2 s on the face at 0.3 H or more,
  at 6 m/s or more over the ground) in at least half its runs, standing tall or in Compress.
  - The wave keeps his speed where he is placed right. The loss is getting there and back.
  - Run parts A, B and C in that order.
- **Case D, the drag is wrong.** The line fails, and the hull's drag over its load on the held line is more than 1.25
  times 3.9a's Savitsky reference at the same speed through the water.
  - The water-physics advisor checks the drag first (part D, read-only).
  - Parts A and B still run; their speed lines are read as provisional.
- **Case W, the face is too gentle.** The line fails, the drag is within that band, and gravity along the held line is
  below the drag.
  - The face where he rides cannot hold ψ 50–60°. That goes back to the wave track and to him: the face is his call.
  - Parts A, B and C still run, so the morning note can say how close quicker turns get on this face.
- If W1b's rows do not carry the force terms, only H against not-H is read. Part D then runs 3.9f's budget readers on
  the held line's rows, with at most 2 processes.
- **Case H is trusted only if the line also holds on the right water.** Part C1 runs the held line again with
  `&flowW=kinematic`. The rider is placed standing, so the broken catch should not matter there. If he cannot stay up
  there either, that is reported as its own finding. If the line holds only on today's water, today's upward-flow error
  is holding his speed, and the one-physics round (§7) comes before any speed verdict.
- **W1b's interim, on today's wave** (Big; `claude/wave-hold` `355b78df`, `docs/research/canyon-bar-break/hold/runs/`;
  checked by the orchestration session and against the tables by me):
  - The line fails: the passes are tall 3 and 1, and Compress 2 and 8, of 17 at ψ 50° and 60° (seed 1, gain 2.5).
  - The drag over the load is 0.04–0.15 on the held lines, 0.15–0.66 of the Savitsky reference. So it is not case D.
  - Gravity falls below the drag in the third second. That is case W's pattern, with a confound: the held ψ is 29–42°
    against the 50–60° asked, with the stick at full lock on 39–57 % of samples. A gain of 5 does not change it.
  - [I] So holding a line across the face is part of the turn problem. G4 (§6) reports it per arm. The case is read on
    `vb` when W1b's `vb` runs end.
  - The round started on this result, under his "After the result": `claude/turn-round` `fc29f773`, from `355b78df`.

## 5. The round

"Today" means his address plus `&barBreak=vb`, on Canyon Big. W1b's rows on the same drives are its reference, and today
is re-run as the control in each process.

### Part A: what is built, on the new wave (no code change)

- **The arms:** A0 today; A1 `&reverseDip=sink-pace-compress`; A2 `&entryPace=pace-compress`. Not together: 3.8v found
  them worse together on the dry legs.
- **The benches,** seeds 1–3:
  - the 1 s turn, in each stance, left and right, with straight twins;
  - the reversal bench, W1b's: 1 s one way, then 1 s the other, both orders, in each stance;
  - his way (Compress from 0.2 s, trim forward until 4.4 m/s) with a 1 s turn, and with a reversal if W1b's reversal
    drive takes his way.
- **Why first:** both arms are reviewed, he liked both on 12-04, and his address lacks them. If either holds on the new
  wave, his next ride can carry it at once.

### Part B: the forward stance with the early exit (3.9b and 3.9e, his rule 14)

- **The port.** Bring `claude/exit-early` `ee08b86c` onto the round's branch. Its code is `fc2541b5`: `?stanceFwd`,
  `?carveRelease` and `?exitEarly`.
  - A trial merge onto `claude/wave-ride` conflicts only in `src/main.ts`, the online pin list [M, `git merge-tree`,
    about 01:13 UTC].
  - Then `tsc`, the touched tests, and the byte check with every new switch off, against the ride build.
- **Re-register 3.9e's arms** on the dry legs and `vb`. It was registered on the braced legs and today's wave, and never
  run. Its eased release is the bench (0.3 s, centred on the release):
  - X0 today, eased;
  - X2 `&exitEarly=x2`: the stance 10 cm forward, and the exit starts as the stick eases below 0.7 of its peak;
  - X2r: X2 plus `&reverseDip=sink-pace-compress`;
  - X1 (today's stance, early exit) only if X2 fails, to tell the stance from the exit.
- **Why:** the forward stance is the only change so far that gave more lean, a faster Compress turn and more speed after
  the turn together, with no lag (3.9b). It failed only at the exit. Rule 14's early exit was built for exactly that.

### Part C: the line on the face (3.9h, his "Yes" of 2026-12-04)

- **The drives,** for today and for each arm that passes part A's or B's stability lines:
  - C1, the held line: W1b's part 4 probe, ψ 50° and 60° for 3 s, standing tall and in Compress. Run it on today's
    water and again with `&flowW=kinematic` (the control in §4).
  - C2, the S-line: the dev autopilot's `turns` style (`src/dev/Autopilot.ts`, `scripts/ride-report.ts`), if it drives
    the new rider. If it does not, a bench script: along the open face at ψ 50°; below 0.2 of the face, a full-stick
    turn up it; above 0.6 of the face, or after 1.2 s, a full-stick turn back down; Compress held, and the stick
    released between turns, as his recordings show; to tS 8. Run it from a real catch, and also placed standing as C1
    is, on both waters.
- **Per ride,** over the ground and through the water:
  - the speed at tS 1–8;
  - the share of time above 0.3 of the face;
  - each turn's heading change, its time, and the share of speed kept through it (the September carve-drag study's
    free rider keeps 52–74 % through a 1.5 s full-stick turn on flat water);
  - how the ride ends.
- **Why:** this is his "no wave will be ridable", as a measurement. Can quicker turns hold his speed on the new wave?

### Part D (Case D only): the drag check

- The water-physics advisor (Opus, high effort, read-only) reads the force terms of W1b and part C, on the held line
  and through the turns:
  - hull pressure and friction over the load, against Savitsky at the same speed. A banked board carries 1/cos of its
    load;
  - the fins' drag at their measured attack.
- No change before its answer.

## 6. The lines (registered now, before any row)

Every arm is judged on both stability and agility (his main objective), then on speed. Seeds 1–3 first. An arm that
passes is run again on the held-out seeds 4–5.

- **Stability** (rule 9 on `vb` Big, with W1b's rows as today; `CLAUDE.md`'s regression rule on the report):
  - S1: on the 36 Big Compress 1 s turns, no more balance falls than today, and at most 9.
    - **On `vb`, today itself fails the cap** (noted at about 01:55 UTC on 2026-12-09, before any row of this round). The
      count is from W1b's `vb` report, the Big group's Compress 1 s turns [M]:
      - on `vb`: 38 turns (19 waves stood), 18 balance falls, 6 wave falls, 14 lasted;
      - on today's wave without `vb`: 36 turns, 8 balance falls, 12 wave falls, 16 lasted.
    - The cap is rule 9's line 1, his standing rule, so it stays. S1 is read in two parts:
      - (a) no more balance falls than today on `vb`;
      - (b) the cap of 9.
    - An arm that meets (a) only is "no worse than `vb`", not "ready by rule 9".
  - S2: no ride that lasts today falls, in any stance, straight rides included.
  - S3: no group of the stability report has more balance falls than today. That means the full report on `vb`, against
    W1b's run as a scratch baseline, and on the project's default build against the project's baseline. Each regression
    is listed and explained.
  - S4 (rule 5): Compress falls count at 3.5–4 m/s or more; below that, physics decides.
  - With the switch off, the ride build frame for frame (the byte check), `tsc` clean and the touched tests passing.
- **Agility:**
  - G1 (rule 9's line 2): the paired Compress heading toward the steer by tS 2.5, run-on counted, has a median ≥ 0. It
    counts as a faster turn at +3° or more, with two thirds of the pairs up. No stance's median goes below 0.
  - G2: the heading at +0.5 s and +1.0 s after the stick (paired), to show where any gain comes from.
  - G3, the turn back: on the reversal bench, the time from the reversal until the board turns the new way, and the
    heading the new way at +0.5 s and +1.0 s. Use W1b's measure of the time, or the yaw rate crossing to the new side and
    staying there for 0.1 s. Faster means Compress at least 0.1 s sooner on the median, with no stance slower.
    Reference: 0.4–0.5 s in the clips.
  - G4, the line on the face, reported. Added at about 01:50 UTC on 2026-12-09, before any row of this round, from W1b's
    interim: for each arm, the held line's ψ (p50, p10–p90), its share of samples at full lock, and W1's pass counts.
  - The peak yaw rate is reported, not judged, because it carries the swing.
- **Speed:**
  - V1: on every bench, the paired speed through the water and over the ground at tS 3, 4 and 5, with the median no
    lower than today.
  - V2 (part C): the S-line's speed over the ground at tS 5 and tS 8, and its time above 0.3 of the face, higher than
    today's on the median. A reference, not a line: Shormann & in het Panhuis 2020, on 1.3–1.4 m waves, give 6.2 m/s into
    a bottom turn, 5.7 m/s in a cutback and 7.3 m/s as the mean top speed.
- **Ready for his ride:** S1–S4, G1 and V1, on seeds 1–3 and on seeds 4–5.

## 7. After this round (his step 4: the next fixes, without his feedback)

The measurements pick the next round. Check §10 before each one.

- **The first half second still gains nothing:** the next round designs the body's move into the turn.
  - *3.9j (2026-12-09): A0, A1 and the X arms gain nothing there; A2 gains about 1.5° at +0.5 s (33 of 34 pairs), so
    the trigger holds. The read-only design study recommends E1, a throw of the hips at the onset
    (`&hipLead=compress`), after a part 0 on the right water (below).*
  - Real surfers move first: in the video reads an arm leads the rail by 0.04–0.3 s in 16 of 28 turns, and the gaze
    leads (as the 3.6z brief cites them).
  - Rule 10 lets a plan shape the lean and the twist.
  - 3.6x found moves that turn Compress 40–72° in 1.5 s without a fall. Its pick at the stick was not good enough yet
    (3.6y, 3.7a).
- **The turn back still starts the new way later than about 0.6 s with A1:** the next step is how the lean crosses over.
  3.8p showed the board cannot go first while he still leans the old way. The old rider's rail-change study
  (`docs/research/rail-change-study.md`) started from his direction that the upper body starts the new lean. It proposed
  a cross-under (the legs push the board across under the body) and built a rule that the feet never roll the board
  away from the lean asked. Read how that ended before designing.
- **The S-line keeps his speed only with an arm:** that arm goes to him for his ride.
- **The S-line cannot keep his speed even with quick turns, and the held line fails (Case W):** the face goes back to
  him through the wave track.
- **One physics for paddling and riding** (his 01:16 question, and "being in the ocean" from his 01:25 list): round
  3.9k, §11. It comes after the turn round and the turn fixes. It moves up to right after parts A and B if C1 holds his
  speed only on today's water.
  - **Amended 2026-12-09, 08:03 UTC (the coordinator, on the orchestration session's advice): 3.9k runs next, before
    the turn's entry.** C1 found that on today's water the held line reaches the wave's foot within about 2 s, while
    on the right water it stays higher on the face and passes 81 of 176 held lines against 12 (29 against 11 in Compress
    at ψ 60; corrected 2026-12-09 from "two to three times", which fits that cell only), though slower over the ground in
    the first 3 s. So speed and line verdicts
    on today's water are suspect, and so is any turn design judged by them. 3.9k's part 3 also runs the turn entry's
    part 0: A0, A1, A2 and A1+A2 on b1, b2, rb1, rb2 and his way, on the right water.
  - **Amended 2026-12-09, 09:40 UTC (the coordinator): 3.9k closed after its phase 1, with no arm and no `src`
    change** (`claude/one-physics` `68d9ab0c`).
    - On `vb` with the right water the catch stands 3 of 42, against 19 on today's water. Every lever of the
      lying body together gives back about 30 of the 45–135 N·m the hull loses. The face where he catches is
      about 17° on both waves.
    - So the right water cannot be his until the catch works on it. That needs a steeper face where he catches
      (the wave track), the hull's lift as he catches (not traced), or a different board or body (his).
    - The turn entry's part 0 moves into the turn-entry round. It starts standing on the right water (C2b's bot
      probe), and the first second is judged on his water too.
    - The ocean (3.9k's part 4, measured first) is queued after the turn-entry round.
- **Medium** (rule 15) comes after Big passes.
- **Each round is logged** in the pickup for his morning note:
  - what changed, and its switch;
  - the measured effect on speed, turn rate, the time to turn back, and falls;
  - the address to ride.

## 8. Branch, builder and budget

- **The branch** is `claude/turn-round`, from `claude/wave-hold` at W1b's final checked head. That is the ride build
  `90ce1544` plus W1b's tools, with no `src` change. Work in a scratch worktree under the session scratchpad (detached,
  pushed with `HEAD:refs/heads/claude/turn-round`). The app refuses writes in `.claude/worktrees/`.
- **One builder, Opus at high effort,** because this is an implementation with open causes (`CLAUDE.md`).
  - Parts A, B and C, in that order.
  - A registration before any Canyon row. Commit and push after each part.
- **Big first:** Canyon B Big under `?barBreak=vb`, seeds 1–3 × 12 periods, then the held-out seeds 4–5. `kennedy` and
  today's wave only as a check on arms that pass. Medium later (his 00:58 word; rule 15 stands).
- **The stability report:** the quick run after each code change, and the full run before review for arms that pass the
  Big lines. Never write or move the project's `baseline-*.json`.
- **Processes:** at most 4 game processes. The machine's 8 are shared with the wave track, and G1 keeps one browser game.
  - Start no game process until the orchestration session says W1b's runs are done.
  - The stability report runs alone with its 4: nothing else of this track runs beside it.
- **One builder at a time on this track.** The fix rounds after this one queue behind it.
- **Between tracks:** if the speed is lost even where he is placed right, the face is the wave track's, and the board's
  drag is this track's (as in 3.9a–3.9f). The plan for either goes to the orchestration session before anything is built.
- **Usage:** start nothing new once the weekly all-models limit passes 99 % (it was 7–8 % at about 01:05 UTC).
- **The usual rules:**
  - raw rows stay in the session scratchpad;
  - committed text has no local paths, names or e-mail addresses;
  - stage your own paths only, never `git add -A`, never `node_modules`;
  - commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - push, then check with `git ls-remote`.

## 9. What stays his

- His feel ride (rule 3). Arms that pass stay behind their switches, off by default. They are served on port 5193 only on
  his direct word.
- Making any switch normal; `vb` as the base; the baseline, the dry legs' included; merges; widened bounds (`RAIL_RANGE`
  50°, `TURN_RADIUS` 4.5 m, `LEAN_IN_RATE` 1.4 rad/s, the ankle's ±0.25 rad, the twist's 100 N·m); new motors.
- **One fact only he has.** The pad steers with the left stick's sideways axis alone, past a 0.15 dead zone (`padSticks`
  and `shapeAxis` in `src/game/Sticks.ts`). A stick pushed at 45° gives about two thirds of the steer: about 33° of lean
  asked instead of 50°. The bots always send a full steer. Ask him, at his next ride, how far to the side he pushes.

## 10. Already tried (do not rebuild)

| Design | Round | What happened |
| --- | --- | --- |
| The lean at 0.5 rad/s | 3.2L | Too stiff. He: "the surfer is no longer able to turn sharply". It has been 1.4 rad/s since |
| The felt-lean loop | 3.2q | He: "the compress is still to slow and barely turns now". Removed |
| The lean's rate fed forward (`LEAN_IN_FEED`) | September lean-in study | Fell. Do not retry |
| The board aim (`turnAim=board`) | 3.6i | He felt "a nudge while turning". The saved rides show it holds the turn back |
| The balance's picture and aims: a rail picture, the slip in the aim, a calm entry, the slip share, a shorter stick | 3.6q–3.6w | None passed. The faster deep turn (3.6u) goes over after the release |
| Planned turns, picked at the stick | 3.6x–3.7a | The moves exist; the pick is not good enough yet |
| The braced twist in the balance's picture (D1) | 3.8b | He: "the turn is still quite slow" |
| Lean in metres, ankle lever, roll edge, edge ahead | 3.8c–3.8g | Trades; none passed |
| Hips let go at the release | 3.8k | Cuts the run-on, which counts as turn (his ruling). Dropped |
| A faster return at the release | 3.6p, 3.8i (E-pace2, E-pace4) | Cuts the run-on and saves no falls. Not to be retried |
| The wet rail (`railWet`) | 3.8m | More turn after the release, and more falls. Kept off |
| The board first at the reversal | 3.8p | Fails: he still leans the old way |
| A dip into each turn (`turnDip`) | 3.8d, 3.8n–3.8q | 3.8d's was a diagnostic, never served. After rule 13 (he sinks into each turn on his own): the timing is right but the low is flat (3.8n); the depth decides the board's moment, and the gated dip did not replicate (3.8q) |
| The half sink at the entry | 3.8u (U1, U2) | Not to be retried. The pace alone (U3) became `entryPace` |
| The weight forward while carving | 3.8z | His weight followed about 1 s late, through the ankle's passive damping (3.9d) |
| The weight back at the release (`carveRelease`) | 3.9d | A steadier 1 s turn, but it costs on the reversal and on new waves |
| `CARVE_CARRY` | the old rider | A push with no source. Removed |
| A higher lean cap, a smaller turn radius | September carve-drag study | The cap hardly matters in a turn's first 1.5 s |
| A body that leans faster than its turn pulls | September lean-in study | It falls in |

## 11. His paddling question: one physics for lying and riding (round 3.9k)

*His words, about 01:16 UTC (§1), and "physics on paddleling and being in the ocean" from his list of about 01:25 UTC. Line
numbers are on the ride build `claude/wave-ride` `90ce1544`.*

### The answer, in plain words

- The water and the board are already one physics. The board feels the same water, and keeps the same hull law, whether
  he lies on it, climbs on or stands. After a fall, the swimmer feels the same water too.
- What changes is his body, as in real surfing: where his weight sits, how he holds the board, the water on his body,
  what moves him, and how he balances. A lying body is in the water; a standing one mostly is not.
- The problem is that the lying part was tuned on the old water.
  - Today's water rises too fast under the board: 0.5–0.7 m/s at the stand (3.9f).
  - That tipped the lying board's nose down, and so it hid that he lies about 32 cm too far back (3.9i).
  - Turn the right water on (`?flowW=kinematic`) and the catch breaks: 2 of 42 Big waves stand, against 18 (3.9g).
- So one physics means the right water for everything, with the lying body set so that the catch works on that water:
  where he lies, how deep he and the board float, and his strokes' push, sized together. Using the right water only once
  he stands would run two waters. The advisor found no physical case for that.

### What is already the same [code]

- **The water:** one sample for the board, the rider and the swimmer (`SurfWaterBodyField.ts:6–8`: "so the surfer and the
  board sample the same water"). The upward flow is set at `PhysicalSurfWater.ts:721–730`, the same in every state, with
  or without `?flowW=kinematic`.
- **The board's hull law,** lying, climbing on and standing alike (`BoardBody.ts:1452–1455`).

### What differs between lying and riding [code]

| | Lying and paddling | Standing | Physical? |
| --- | --- | --- | --- |
| Where his weight sits | The prone places (`riderPosture.ts:116–121`): "lying far enough back that the nose just clears the water", tuned on the old water. His centre of mass is 0.32 m behind the board's (3.9i) | The stance and the trim | Yes, but the lying place is too far back for the right water |
| How he holds the board | The body on the deck: friction 0.7, and a grip of 0.6 body weights with both hands on the rails (`AttachedRider.ts:31, 39`; used at `:7063–7088`) | The feet: friction 0.9 (`:30`), and the legs' power cap (`:47`) | Yes |
| The water on his body | His body is in the water: each part's drag (`PART_DRAG` 0.9, `:58`), sheltered along the body (`ALONG_BODY_SHELTER` 0.1, `:65`), and his own buoyancy | Only what stays wet. With `?deckHollow=dry`, a standing rider's legs stay dry (`BoardBody.ts:76–83`) | Yes |
| What moves him | His arms: at most 0.4 body weights cruising and 0.8 sprinting (`AttachedRider.ts:208, 142`; used at `:6049–6050`) | The wave, and his legs | Yes |
| How he balances | The hips shift sideways up to 0.1 m to level the board's roll, never fore and aft (`PRONE_SHIFT`, `:285`; `:307–308`) | The predictive balance, through the feet, the ankles and the hips | Partly. Real paddlers shift 2–3 cm forward into the catch (the 3.9g advisor) |
| How the solver joins them | Rigid on the deck, 4 substeps a frame (`BoardBody.ts:655`) | A free body in a 9 × 9 solve, 16 substeps (`AttachedRider.ts:53`; `BoardBody.ts:965`) | Numerics only |
| A standing-only knob | None | `buoyColumn`, off by default (`BoardBody.ts:1526`) | Off |

### Being in the ocean [code]

- After a fall, the swimmer is his own body: seven parts, with their masses, buoyancy and drag (`DetachedSurfer`), in the
  same water.
- The swim back turns the board deck-up, and he climbs on from where his body is (`BoardRecovery`).
- In the duck dive he is the swimmer's body, and the board meets the water as a submerged plate (`duckingBody`,
  `BoardBody`'s `SUBMERGED`).
- I found no sitting state in the game.
- So these already share the water. How they behave on the right water has not been measured.

### The round (3.9k), queued after the turn work

- **Part 1, the lying body.** One switch, off by default, sets three things together: where he lies (the prone places,
  `riderPosture.ts:116–121`), how deep he and the board float, and the stroke's moment on the board. It adds no force
  (rule 2) and uses one water.
  - **Size it on flat water first, against the sources' checks.** Lying still, the board is level and the nose clears
    2–3 cm (the coaching's figure for a shortboard). Then a glide check while paddling.
  - **Not 12 cm by itself.** 3.9i's what-if found that 12 cm forward gives the 2–3 cm while paddling. My review of it
    (§11 there) found the coaching's figure is set lying still with the board level, and that no place alone gives that
    picture. At today's place the board rests 6.3° nose-up with its tail 26 cm under. With 12 cm forward, the nose sits
    about 20 cm under at rest. So the place, the float depth and the stroke's moment go together.
- **Part 2, the catch on the right water.** `&flowW=kinematic` with the new place, on Big seeds 1–3 (b1).
  - The stands, against today's water (18 of 42) and the advisor's prediction for a pitch fix: at least 12 of 42, standing
    at 15–19 km/h through the water.
  - The paddling speed on flat water no lower than today's (5.6 km/h cruising, 7.5 sprinting; 3.9i).
- **Part 3, riding on the right water.** The stability report and the turn benches, with both switches on.
  - The right water raises the hull's pressure on the face from 0.30–0.60 to 0.93–1.14 of the textbook's (3.9g), so §6's
    speed lines are read again here.
  - Each regression is explained.
- **Part 4, being in the ocean, measured first,** on both waters:
  - after a fall, the swim back's time to the board;
  - the duck dive's depth, and how the board comes back up;
  - the board floating with nobody on it.
  - No change before these are measured.
- **When:** after the turn round and the turn fixes of his step 4. It moves up to right after parts A and B if C1 shows
  his speed holds only on today's water (§4). *Amended 2026-12-09: next, before the turn's entry (§7).*
- **The limits** are §8's and §9's: switches off by default; the stability report; agility and stability both; no merges,
  defaults or baseline moves; one builder at a time; no game process until W1b's runs end; the 99 % stop. Each part is
  logged for his morning note.

— Claude (*coordinator, surfer track*), 2026-12-09
