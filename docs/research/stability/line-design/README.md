# 3.9t: a line the rider can hold, phase 1: the design (checkpoint)

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-12, 13:58 UTC.**

Design only. No game ran, nothing under `src/` or `scripts/` changed, and no probe ran. The work order is
[BRIEF.md](BRIEF.md) (fca11b80). The pass lines for phase 2 are frozen in [REGISTRATION.md](REGISTRATION.md). The
arithmetic is in [tools/line_numbers.py](tools/line_numbers.py), and its output is
[out/line-numbers.md](out/line-numbers.md).

**How to read the numbers.**
- **[M]** measured: from a saved row, with its source.
- **[C]** computed: from the game's constants or from measured rows.
- **[E]** estimated.
- **HL** is `claude/held-line` 31718979, `docs/research/stability/held-line/README.md`, cited by its phase and
  section title.
- **The bank** is the board's deck turned toward the top of the face, about the level line that runs along the wave. It
  is measured from the face, and the wave-side rail is the one that is down.
- **The lean** is the rider's leg line, feet to centre of mass, measured from the plumb line toward the wave, across
  his heading (world frame).
- **Ahead of the crest** is the level distance from the crest toward the beach.
- **The bench** is HL's U.7: his address on the Canyon with `vb`, Big seeds 1–4, A0, 8 s, 15 boards placed on the line
  at the stand.

## The verdict

**On paper the line can be had, and the design below says how. Two things it rests on are in no saved row, so it is
not yet shown.** Phase 2's first two gates measure exactly those two, without a build, in 150 rides. If either
fails, that is the evidence that the line cannot be had without falls, and the round ends under his rule of
November 5.

What the design needs:

1. **The aim is a balance of forces, not an angle.** The board holds its height where the water's push up the face
   equals the face's pull. On the band that is a bank of 15–17° [C], not 20°, and it follows the face's slope: about
   10° at 2 m ahead of the crest and 11° at 6 m [C]. A fixed 20° is too much near the crest, and that is why the
   hands' line climbed and 10 of 15 fell there.
2. **The rider makes the bank's moment with his weight toward the wave-side rail.** It is 65–71 N·m [M], which puts
   his weight 0.09–0.10 m off the board's centre line [C]: 69–76 % of what his feet can pass [C]. His feet already
   carry about that much in today's turns [C from M].
3. **The balance must be told.** Its aim becomes that equilibrium: the board's bank, the lean that carries the moment,
   and no turn. Its picture gets the face and the moment. Every earlier attempt changed one of these and left the
   others on flat water.
4. **The stick steers the height through the bank.** The height is neutral on its own: nothing holds it. A loop from
   the rider's height on the face to a few degrees of bank holds the band, and the stick moves the height asked.

The two things not shown:

- **Gate A, the board.** No saved row has a bank that follows the height. In a reduced model fitted to phase 16's
  medians it stays on the band in every case tried [C]. The test hands measure it: 90 rides.
- **Gate B, the body.** No saved row has a rider holding 0.09–0.10 m of weight toward the rail for more than half a
  second without a turn. The stand's settling holds 53 N·m for half a second [M], and turns hold about 66–80 N·m
  with a turn's pull [C from M]. A balance re-aimed from the probe measures it: 60 rides.

One limit is known already: **on his own rides the line starts late.** His board is at the foot of the wave 2 s after
the stand, before any aim can act (HL phase 7 [M]). The line holds him from his first climb on, about 4–6 s after the
stand [E]. Open choice 2 is about that.

## D1. The aim

**What the rows say holds the height.**
- On the bench, the hands' three banks give these pushes along the face over tS 1–3 s (p50; + is up the face) [M, HL
  phase 16, "On the face"]: −18 N at 15°, +35 N at 20°, +54 N at 25°.
- **So the push is zero at 16.7°** over tS 1–3 s [C]. Over tS 0.25–3 s it is zero at 19.6° [C], because the board
  is still dropping in its first second (−89 N at 20° over tS 0.25–1 s [M]).
- **Each degree of bank is worth 10.6 N up the face** between 15° and 20° [C], which is 0.14 m/s². A hull whose push
  is its lift tilted gives 12.3 N per degree [C], so the rows fit that picture. The water-physics advisor read the
  same from NACA TN 4187: a flat planing bottom has no side grip of its own, and its side force is its lift tilted by
  the roll (`claude/side-grip-read` 015ff42f).
- **The slope where the board rides is 18.2–19.0°** [M, HL phase 8, the bands 2–6 m ahead of the crest]. So the
  holding bank sits 2–3.5° under the slope [C]: the board is close to level across the wave's travel, in the world.
  Friction and the rising water carry the rest.

**So the aim is this state, when the board runs along the wave:**

| part | the aim | frame | source |
|---|---|---|---|
| the bank | the holding bank: the face's slope under the board less 2–3.5°. On the band that is 15–17° | from the face, wave-side rail down | [C] from [M] |
| how the bank splits | at 20°: the rail 21.1° and the nose up 6.1°, on a board 39–52° off straight down. At the holding bank the rail is about 17.5° | from the face | [M] HL phase 16; 17.5° [C] |
| the board's roll as the balance senses it | about 4–8° with the wave-side rail down. The balance's own estimate read +7.5° at 20° | world, about the heading | [M] HL phase 19, "The ankle's command"; 4° [C] |
| the lean | 9–10° toward the wave in Compress, 6–7° standing tall, with the force line plumb | world | [C]: asin(M / (716 N × h)), h 0.575 and 0.84 m |
| his weight | 0.09–0.10 m toward the wave-side rail from the board's centre line | across the deck | [C]: 65–71 N·m / 716 N |
| the heading | on the board's own path, a slide of 1–2° | along the ground path | [M] HL phase 13, U.7's hold |
| the course | 42–48° from the wave's travel at 9–10 m/s | world, level | [C]: acos(6.7 / v); the crest at 6.7 m/s [M] HL phase 14 |
| the turn | none: the path is straight over the ground | world | [C] |

**Why 20° held the line for the hands, and why the aim is not 20°.**
- 20° is right for the first second, when the board is dropping, and too much afterwards.
- The holding bank follows the slope, and the slope falls from 19° to 7° over the top 2 m [M]. A board held at 20°
  near the crest is pushed up it. In the reduced model a fixed 20° reaches the crest between 6 and 8 s; the hands'
  riders were 1.8 m ahead of it at 8 s, and 10 of 15 fell there [C against M].
- A fixed 15° drops off the band and comes back: 7.5 m ahead at 3 s, 4.5 m at 6 s, 3.2 m at 8 s, with 11 of 15 still
  on the face at 8.5 m/s [M]. The model follows it within 1 m [C].
- So the bank must follow the height. That is D4.

**The speed this line keeps:** 9.4–9.9 m/s from 2 s to 8 s at 20° [M]; 8.1–10.5 m/s at 15° [M]. Phase 8's energy
balance gives 9–10 m/s on this band with the water's known error taken off [M rows, C].

## D2. Who makes the moment

**The size.** The water rolls a banked board back out of the face: 65 N·m at 15°, 71 at 20°, 75 at 25°, 71 at 35°
(means, tS 0.25–3 s) [M, HL phase 16, "The water's roll by part"]. 3.9s read the same curve from other rides: about
50 N·m at 12°, 70 at 20°, and flat at 66–80 from 24° to 51° [M, `claude/snap-pivot` 545b1a5c, README §4.1]. In phase
16 the hand gave 40 of it and the rider 31.

**Where it comes from: his weight over the wave-side rail, passed through the soles.**
- The two feet stand on the board's centre line, one behind the other (HL phase 19: the centre of mass less the
  board's centre reads the same as less the feet, to 0.001 m [M]). So the legs cannot roll the board by loading one
  foot more. The roll moment goes through the soles: toes on a line that faces the wave, heels on one that backs it.
- **71 N·m is his 716 N standing 0.099 m off the centre line** [C]. The feet's contact reaches 0.13 m, so it can
  pass 93 N·m [C]; 3.9s measured 87–94 N·m [M]. The line takes 69–76 % of that [C], and leaves 22–28 N·m toward the
  wave.
- **The body's angle for it** is 9–10° off its own force line in Compress (h 0.575 m) and 6–7° standing tall [C]. HL
  phase 19 puts the room at 13.5° [M].
- **The ankle's command for it** is small: the ankle's spring is 800 N·m/rad, so 71 N·m is 5.1° of stretch [C],
  against a rest range of 14.3° of which the hip takes what is asked past 11.5° [C]. The ankle does not run out.
- **The hips** do not make the moment. They are the reserve: the hip's swing is what the fall test credits past the
  feet's edge, 0.33–0.40 m [C].

**Why I think the body can do it.**
- **It already does, in turns** [C from M]. 3.9s checked, with nothing fitted, that the side force a leaning rider
  passes to the board is W·tan(lean) − M/h, with M the water's righting moment at the rail (§4.1). The recorded
  force matched at 7.0 m/s, and at 11.4 m/s from +0.7 s; at 9.4 m/s it did not from +0.8 s, where the body was being
  stood back up. So in today's turns at 20° of rail and more his feet carry about the same 66–80 N·m, with the
  turn's pull beside it.
- **It does for half a second on this very line.** The stand's settling holds 53 N·m (p90 76) at a lever of 0.090 m
  on every arm [M, HL phase 19, "The feet and the moment"].
- **The bar stays out of the red.** With his weight 0.098 m toward the wave and at rest, the fall test's margin
  across is 0.79–0.81 [C]. Each ride's lowest reserve on the hands' line was 0.295 (p50), with the crest falls in it
  [M, HL phase 17, "The reserve"].

**What is not shown.** No row has the body at that offset for seconds without a turn's pull. In phase 21 it reached 5°
and 34 N·m [M], with a balance that was undoing the ask. Gate B measures it.

**What I weighed and did not lead with.**
- **Less bank.** The moment is nearly flat from 15° to 35°, so a few degrees less saves 5 N·m, and under 15° the line
  is lost.
- **The rail's suction.** The advisor's read says a real board's buried rail grips by suction near the feet, and the
  game's is zero by construction. It would lower the moment, but its size has no source. `?hull=rail` moved the grip
  to the feet and fell far more (HL phase 13 [M]). Not part of this design.
- **Moving the feet toward the rail.** Real riders' feet do not step: they stay planted in every clip read (the
  movement map, "Trim and drive", step 1). Not part of this design.

## D3. What the balance must know

**Both: the aim as an equilibrium with its feed-forward, and the face in the picture.** Either alone leaves the
balance fighting itself.

**Why each earlier piece fell short.**

| piece | what it did | why it fell short |
|---|---|---|
| Phase 19's flat picture | The aim for a lean is `steadyTurn`: a flat-water turn with the board rolled 8° and turning 7°/s toward the face for a 10° lean [M] | On the line the board must not turn. So the aim is not a state the board can be in, and the feedback settles between its parts: the push to roll the board undoes four-fifths of the push to lean the body [M] |
| Phase 20, the roll term held off | Took one term out of the command | The aim was still a lean from the plumb line. The bias, the yaw, the twist and the lags took back about 95 % [M] |
| Phase 21's 90 % taken back | Added a push for the offset after the balance's tick | The balance's aim still said 10° from the plumb line. Past that its own push turned back, and the hips' twist took the rest [M]. The push had no leak, so it wound up and tipped riders at the foot |
| P2's picture alone | Scaled the picture's righting and grip at speed | It changed the gains, not the aim. A lean asked puts the picture at its 12° rail, where P2 moves the ankle's rest by at most 0.28° [M] |
| 3.9s's flat balance line | Law E took over the roll and twist channels and paced the lean | Its balance line was flat water's: it read the water's tilt only to place the ankle's rest. On the face the side force of a rail is not what that line says, and E-a fell 113 times of 117 against 78 [M] |

**What the design puts in their place.**

1. **The aim is the equilibrium of D1,** built where today's aim is built (`steadyTurn`, `predictiveBalance.ts:1707`,
   called at `:2302`). `steadyTurnHeld` (`:1744`, from 3.6s) already solves an equilibrium with states held and a
   known input on its right-hand side. The line's aim holds two states and sets the body's:
   - the board's roll, at the roll the bank asked needs (D4);
   - the turn rate, at none, plus the small turn of a climb or a drop when the height changes;
   - the body's bank, at the felt vertical's tilt plus the offset that carries the moment (9–10° in Compress).
     The felt vertical is the one the fall test already reads (`captureStep`, `AttachedRider.ts:7407`).
   The solve returns the ankle's rest and the twist as the feed-forward. At the aim every feedback term is zero, so
   nothing cancels anything.
2. **The face is a sensed input in the picture,** as 3.5r built it and left in the code (`faceColumn`, `:1327`; the
   filter's `predF`, `:2273`): the face's tilt under the board, 0.1 s late like every sense, with the water's support
   turned through it.
3. **The righting moment enters at its measured size.** The picture's righting is a flat-water slope times the bank.
   The real one is flat past 15° (65–75 N·m [M]). Fed the slope, the aim would ask for more than the feet can pass:
   3.5r computed 115 N·m that way. So the input carries the table of D2, by bank, and gate A's rows extend it by
   speed. With it in both the aim and the filter, the filter's bias has nothing left to explain. That bias took 1.8–2.8°
   in phases 19 and 20 [M].
4. **The gains stay today's.** The feedback, the limits, the fall test, the water and the board are untouched. Near the
   aim the board behaves as in a steady turn at the same rail, where the balance already works: a lean too far in
   rolls the rail in, the board is pushed toward the face, and that stands him back up.

**What it senses that it does not sense today:**
- the face's tilt under the board, both across and along his heading (the water's normal, already computed as
  `waterUp`);
- his height on the face, and whether the crest is breaking (the game's wave frame already carries his share of the
  face and the crest's breaking: `WaveFrame`, read at `rideAnalysis.ts:245`; D4);
- his course against the wave's travel (the same frame's direction, and the pair's ground velocity).

## D4. The height

**The height is neutral.** In the reduced model, a board held exactly at the holding bank with no steer drifts off the
band at whatever speed it had: 12 m ahead by 8 s [C]. Nothing in the water brings it back to a height, so something
must steer it.

**The loop.** The bank asked = the holding bank + 4° for each metre he is below the height asked + 9° for each m/s he
is dropping away from the crest. It is kept within 8° under and 10° over the holding bank, never over 25°, and it
moves at most 25°/s.
- **In the reduced model it holds the band in every case tried** [C, out/line-numbers.md part 3]: 4.0–4.8 m ahead
  from 2 s to 8 s at a height asked of 4 m. It also holds with the rider's sense of level off by 2° either way
  (3.5–4.5 m), and with the push 30 % weaker or stronger than fitted (3.9–5.4 m). It never reaches the crest.
- **The bank it uses** is 13–25° while it holds 4 m [C], inside what the hands held: 15° dropped 1 of 15 within
  4 s, 20° dropped 1, and 25° dropped 6 [M].
- **The model is one coordinate fitted to 15 medians,** with an error of 1.0 m [C]. It is a check on the reasoning,
  not a prediction. Gate A measures it.

**The stick.** Inside a trim zone (a third of the stick's travel), the stick moves the height asked: toward the wave
is higher, toward the beach is lower.
- **The range:** 3–5 m ahead of the crest, about 0.45–0.7 of the face [E from HL phase 8's 0.35–0.8 for 2–6 m].
- **Why not higher:** the top 2 m has 7° of slope and 0.9 m/s of rise [M], and the hands' riders fell 0.5–1.0 m ahead
  of the crest [M].
- **How fast it answers:** a step of 1 m takes about 2.5–3 s in the model [C]. That is a gentle steer. A quick change
  of height is a turn: push the stick past the zone.

**The stick still.** The height asked stays at the middle of the band, 4 m ahead of the crest, and the loop holds it.

**What the rider senses to do it:**
- his height on the face, by eye: how far the crest is above him and the foot below. Real riders hold the head up and
  along the line in 50 of 50 and 8 of 8 frames (the movement map, "Trim and drive", step 3);
- whether he is gaining on the crest or dropping from it, by eye and through his feet;
- the board's bank against the water and the face's slope.

All arrive 0.1 s late, as his other senses do.

**The limits:**
- the bank asked never passes 25°, and never moves faster than 25°/s;
- the aim lets go under 6.5 m/s, off the face, on broken water, in the air, and when the stick leaves the zone. Phase
  21's push had no leak and tipped riders into the face as the board slowed [M]; this aim has no memory to wind up;
- the height asked never goes above 3 m ahead of the crest.

## D5. Entry, exit and turns

**"Along the wave".** The board runs along the wave when its course over the ground is 30–70° from the wave's travel
toward the beach, on either side. Once on, the aim stays on down to 20°. The keep-pace course is 33° at 8 m/s,
45° at 9.5 and 52° at 11 [C]. The wave's travel is the wave frame's own direction, which the ride analysis already
reads.

**The aim is on when all of these hold:**
- standing and attached, planing, 7.5 m/s or more over the ground (it lets go under 6.5);
- on unbroken face, between about 0.15 and 0.9 of its height;
- the course along the wave, as above;
- the stick inside the trim zone (open choice 1 says which zone);
- no Snap, no front pump, no hand in use.

**Entry.**
- **From a turn.** The stick turns the board as today. When the course is along the wave and the stick comes back
  into the zone, the aim moves from the turn's to the line's over about 0.4 s, at no more than 25°/s of bank. The
  body arrives already leaning toward the wave.
- **From the stand, on the bench.** The placed boards start on the course. The bank comes in from 0.25 s. The hands
  show the first second needs more than the holding bank: the board is dropping, and even at 25° the push is 34 N
  down the face over tS 0.25–1 s [M]. The loop's term on the drop gives that: it asks the top of its range first.
- **From the stand, his way.** He holds Compress from 0.1–0.3 s after the stand and trims forward. The offset is
  computed at his stance's height, so in Compress it is the 9–10° above. His trim forward moves the load along the
  board and does not change the roll moment.
- **The known limit.** On his own rides the board points within 3° of the beach until 1.5 s and is at the foot by 2 s,
  about 10 m ahead of the crest [M, HL phase 7]. Full lock from half a second after the stand turns it only 7–8° in
  that second [M, HL phase 8]. Pointing at the beach, a bank does nothing for the height: only the nose's angle counts
  there, and 40 N·m lifts the nose 0.4° [M]. So no aim can hold his board on the band before its first turn. The line
  starts when his first climb brings him back on course on the face, about 4–6 s after the stand [E]. In the model, a
  board that joins low (8 m ahead, still dropping at 2 m/s) is back within the band about 4 s later [C]. Today's
  bench rider is under 6 m/s at about 4.8 s [M].

**Exit into turns.** Past the trim zone the stick asks today's lean, by today's law, with today's limits.
- **The first turn up the face** is at full lock, so the switch does not act in it. Its 2.20 s (3.9s, T1 [M]) is
  unchanged by construction, and the check is that its rows are equal to today's up to the release.
- **A turn up out of the line** starts from 9–10° of lean and 17–21° of rail toward the wave. Today's first second at
  full lock spends 0.30 s on the ask's ramp and 0.35 s on the body's lean, and reaches 27° of rail only when the
  heading has turned 15° [M, HL phase 8 (c)]. I expect it no slower [E].
- **A turn down out of the line** must bring the body back through the plumb line: 10° at the ask's pace of 80°/s is
  about 0.13 s [C]. The water turns a board's nose down the face by itself (HL phase 12 [M]). I expect it within
  0.15 s of today's [E]. L4 judges it.
- **When the aim lets go for any other reason,** the balance's aim goes back to today's over the same 0.4 s.

## D6. Falls

- **Unchanged:** the fall test, the water, the board, the limits of the ankle and the twist, and the gains.
- **The switch:** `?lineAim=on`, off by default and pinned off in the online rooms. With it off no new code runs, and
  the stability report's rides must be equal to the baseline (L6).
- **Which rides it touches when on.** Only ticks where every condition of D5 holds. On the stability report:
  - **not touched:** the straight rides, his way and the prone twin (their course is toward the beach), anything under
    7.5 m/s, and every tick with the stick at full lock;
  - **touched, with the centred stick holding the line (choice 1, A):** the steer rides after the stick is let go at
    +2.0 s, when the board is along the wave on the face at 7.5 m/s or more;
  - **touched, with the stick held toward the wave (choice 1, B):** none of the report's rides, because their stick is
    at full lock or centred.
- **Where I expect falls, and what answers them:**
  - **at the entry,** if the bank comes in faster than the body: 25° at once dropped 5 of 15 within 1.2 s [M]. The
    aim moves at 25°/s and the offset is in the aim from the first tick;
  - **toward the wave,** where 22–28 N·m of the feet's reach is left. The hip's swing and the board's own turn up the
    face answer it, as in turns;
  - **at the crest,** if the height loop fails. L2 counts them;
  - **at the foot,** if the aim held on as the board slowed. It lets go under 6.5 m/s.

## D7. What he sees and feels

- **The rider** leans toward the wave: 9–10° from the plumb line in Compress, 6–7° standing tall [C]. Against the
  face that reads as much more: the hands' riders stood 19.9° from the face's normal, with the centre of mass 0.18 m
  up the face from the feet [M, HL phase 17, "The body"].
- **The board** is banked 15–17° into the face with its wave-side rail in the water [C]. Seen level, it rides nearly
  flat across the wave's travel, rolled 4–8° toward the wave.
- **The speed** stays near 9–9.5 m/s (32–34 km/h) while he is on the band [M at 20°].
- **The stick:** a little toward the wave and he rides higher; a little toward the beach and he rides lower; past the
  zone he turns.
- **The balance bar** is the least of three margins. The one that moves is the weight over the feet: it sits near
  0.8 on the line at rest [C], not 1.0, because his weight is off the centre of his feet. It dips as he steers the
  height.
- **Against his three flows:**
  - **Flow 1, movement follows the stick.** The lean and the height follow the stick inside the zone. With the centred
    stick holding the line, the lean is held without a stick input; that follows his ruling of 2026-11-23, "Hold the
    line", and choice 1 puts it to him again.
  - **Flow 2, the balance only judges.** The fall test is untouched. What changes is the aim the movement goes to.
  - **Flow 3, drawn reactions on top.** Unchanged. The lead hand already reaches for the water when the chest is within
    an arm of it, and the head already looks along the line (`flows=three`).
- **What the footage gives:** real riders trim in a medium crouch with the trunk folded, hands low, feet still and the
  head along the line. No clip gives a bank or a lean angle on a held line (the movement map, "Trim and drive"). So
  the lean's size comes from the game's own moment, not from footage.

## D8. Phase 2, at his word only

Four stages. Each stops the round if its gate fails. A–C change nothing under `src/`; D is the build. Every test hand
acts inside the solve (`HANDS=`, HL phase 16's fix), never by `applyImpulse`. The lines are in
[REGISTRATION.md](REGISTRATION.md).

| stage | question | arms × rides | what it needs |
|---|---|---|---|
| A, the board | Does a bank that follows the height keep the band, with hands? Does the banked board keep its heading without the yaw hand? What is the water's moment by bank and speed? | 6 × 15 = 90 | HL's `sline-probe` with the bank hand's target made a function of the height |
| B, the body | Does the rider make the moment and hold the line with no bank hand, when the balance's aim is the line's? | 4 × 15 = 60 | a probe that re-aims the balance each tick (the exact change of command for a change of aim, from the tick's own gains through `keepDesign`); `faceTrim=model` for the filter |
| C, his way | From his own catch, does the line hold him after the first turn? | 4 × 22 = 88 | B's probe on `hisway` with a stick script |
| D, the build | The same lines on the built switch, turns, and the stability report | 2 × 15 + 2 × 22 + 2 × 42 + 4 × 15 = 218, and the reports | `?lineAim=on` in `predictiveBalance.ts` and `AttachedRider.ts` |

**Total: 456 rides of 8 s, one full stability report and a quick one after each change.** A and B alone are 150
rides.

**The arms.**
- **A:** `slip0` and `bank20` again (controls; they must reproduce HL phase 16); the bank following the height with
  the gentle loop (2°/m, 6° per m/s) and the firm one (4, 9); the firm loop with no yaw hand; the firm loop with the
  height asked stepped from 4 m to 3 m at 3 s and to 5 m at 5.5 s.
- **B:** today's balance on the same placed rides (control); the hand handing over, its share going from all to none
  over tS 1–3 s while the re-aim is on; the re-aim alone from 0.25 s; the re-aim alone with the height stepped.
- **C:** his way with a stick script and no aim (control); the same with the aim; his way with a full-lock turn up at
  the foot and no aim (control); the same with the aim.
- **D:** the bench off and on; his way off and on; the first turn up from his catch off and on (HL phase 1a's 42
  turns, seeds 1–5); turns up and down out of the line, off and on.

**The stop rules** are in the registration. In short: gate A fails, stop; gate B's handover fails, stop; one
amendment a gate, registered before its rows.

**The cost.** Stages A–C need probe work only. I would run the probes' builder on Opus at high, since each arm is
specified, and keep Fable for the build of stage D and for the reviews. The split is the coordinator's.

## The prior attempts, and how this design differs

| attempt | what it did | how this differs |
|---|---|---|
| 3.3p `?waterHeel` | Fed the face's tilt to the picture as a datum for the heel. Ridden, it traded; 3.5q closed it on his water | 3.5r showed its side force had the wrong sign: it left out the support turned through the face. This design uses 3.5r's column, which has it |
| 3.5r `?faceTrim=on\|model` | The face in the picture, and the aim at the neutral trim: body plumb, 7.6° of rail, 4.9° of slip, no ankle moment | The neutral trim needs a slide to carry the line, and the game's board weathervanes when it slides (HL phase 12 [M]). This aim is the family's other end, which 3.5r described and did not build: the rail carries the line and the ankle carries the moment. 3.5r put that end past the feet (115 N·m) from the flat-water table; in the solve it is 65–71 N·m. 3.5r also ran at 6.5–7 m/s with no speed floor, and its falls became stalls; this aim lets go under 6.5 m/s |
| 3.5s `?holdLine=ref` | A heading hold that asks the lean of a turn back to the line | The lean went through the flat-water aim, and the body stayed 11.7° short [M]: phase 19's finding, four weeks early. Here the height is held by the bank, not the heading, and the lean is the aim's own |
| 3.2 `?hull=rail` | The rail's suction; it needs 15–18° of slide | No change to the water or the board here |
| 3.2e, the old rider's `holdLine` as the aim | The yaw rang and grew | No heading loop here. The heading follows the path |
| 3.9q phases 8–18 | Hands and pushes from outside the balance | Nothing acts from outside. The hands' rows are this design's targets |
| 3.9q phases 19–21 | One term taken out; a push added after the tick | The whole aim moves, inside the balance, with its feed-forward |
| 3.9q phase 22, P2 | The face's gains in the picture | The aim and the datum change, not the gains |
| 3.9q phases 3 and 5 | The rail cap raised; measured rows in the picture | Not reopened. The picture's cap stays at 12° |
| 3.9s's entry law E | Took over the roll and twist channels for the entry, with a flat-water balance line | The balance keeps both channels. Its aim is the face's own |
| 3.6s `?slipAim=game` | Held states of the steady turn with `steadyTurnHeld` | The same tool, used for the roll and the turn rate |
| 3.6x planned turn, 3.6z plans | An open-loop plan added to the lean and the commands | Nothing is planned in time |
| The September studies (lean-in, body-lean, rail-control, angulation) | The body leans along its own force line; a planing hull gives no grip along its beam; the feet's contact caps the moment at 0.13 m | All three are premises here |
| The advisor's side-grip read | Bank first, then the rail's suction, then the fins | Bank only. The suction is weighed in D2 and left out |

## The numbers, each marked and sourced

| number | value | mark | source |
|---|---|---|---|
| Drag everywhere on the face | 5–7 km/h each second | M | `claude/speed-budget` 411e1b93, README §0.1 |
| Push above 0.2 of the face; below 0.1 | +8 to +9; +2.7 km/h each second | M | the same |
| His board at the foot | by 2 s, about 10 m ahead of the crest, pointing within 3° of the beach until 1.5 s | M | HL, the summary's line 8 (phase 7) |
| Bench rider under 6 m/s | at about 4.8 s | M | HL phase 7 |
| The band | 2–6 m ahead of the crest; slope 19.0° and 18.2°; rise 2.23 and 2.19 m/s | M | HL phase 8, the table by distance ahead |
| The top 2 m; 6–9 m ahead | 7° and 0.9 m/s; 9.5° and 1.08 m/s | M | the same |
| The crest's speed | 6.7 m/s | M | HL phase 14, "The crest" |
| Hands' `bank20`: p50 ground speed at 1, 2, 3, 4, 6, 8 s | 9.1, 9.9, 9.7, 9.5, 9.4, 9.4 m/s | M | HL phase 16, "The ride" |
| `bank20`: riders on the face, of 15 (the chart's count) | 15, 15, 14, 13, 12, 5 | M | the same |
| `bank20`: on the face at 8 m/s or more at 4 s (the other count) | 12 of 15 | M | HL phase 16, V.7 |
| `bank20`: ahead of the crest | 3.5, 4.7, 5.9, 5.9, 3.4, 1.8 m | M | HL phase 16, "The ride" |
| `bank20`: falls | 0 within 2 s, 1 within 4 s, 10 by 8 s, all at the crest | M | HL phase 16, "The reruns" |
| `bank15`: ahead; on the face at 8 s | 3.7, 5.8, 7.5, 7.4, 4.5, 3.2 m; 11 of 15 at 8.5 m/s | M | the same |
| `bank25`: falls | 5 within 2 s, 6 within 4 s, 13 by 8 s | M | the same |
| Push up the face, tS 1–3 s, at 15, 20, 25° | −18, +35, +54 N | M | HL phase 16, "On the face" |
| The bank of zero push | 16.7° (tS 1–3 s); 19.6° (tS 0.25–3 s) | C | out/line-numbers.md part 1 |
| Push per degree of bank | 10.6 N (15–20°); lift tilted 12.3 N | C | the same |
| Reduced model's fit | holding bank = slope − 3.5°; 0.12 m/s² per degree; error 1.0 m on 15 medians | C | part 2 |
| The water's roll on the board at 15, 20, 25, 35° | −65, −71, −75, −71 N·m | M | HL phase 16, "The water's roll by part" |
| The hand's and the rider's share at 20° | 40 (p25–p75 19–61) and 31 N·m | M | HL phase 16, "The tilt, the moments and the water" |
| The yaw hand | 6.9 N·m toward the low side at 20° | M | the same |
| Righting from 3.9h's rows | 50 N·m at 12°, 70 at 20°, 66–80 from 24° to 51° | M | `claude/snap-pivot` 545b1a5c, README §4.1 |
| The feet's reach and what they pass | 0.13 m; 93 N·m; 87–94 N·m measured | C; M | `AttachedRider.ts:538`; snap-pivot README §14.3 |
| His weight's lever for 65–71 N·m | 0.090–0.099 m; 69–76 % of the feet | C | part 1 |
| The lean for it | 9.0–9.9° in Compress; 6.2–6.7° tall | C | part 1 |
| The stand's settling | 53 N·m (p90 76) at 0.090 m, tS 0.5–1 s | M | HL phase 19, "The feet and the moment" |
| Whole reaction on the body, balance not told | 15 of 15 fall within 1 s | M | HL phase 17 |
| The stick's lean alone | 1.5–2° more bank; the body 12–15° short | M | HL phase 18 |
| The roll term against the bank term | about four-fifths | M | HL phase 19, "The ankle's command" |
| With the roll aim held | 30–43 N·m | M | HL phase 20 |
| The ankle aimed at the offset | 5° off the line, 34 N·m; nine-tenths undone; 12 of 15 fall by 8 s against 9 | M | HL phase 21 |
| P2 on the line | the ankle's rest moves 0.28° at most | M | HL phase 22, "What it means" |
| Law E on the face | 113 falls of 117 against 78 | M | snap-pivot README §14.7 |
| The first turn up | 2.20 s, the lock to on course | M | snap-pivot README §14.6, T1 |
| Bar on the line at rest | 0.79–0.81 | C | part 1 |
| Lowest reserve on the hands' line | 0.295 (p10 0.087, p90 0.332); 8 of 15 under 0.3 | M | HL phase 17, "The reserve" |
| Keep-pace course | 33°, 42°, 45°, 48°, 52° at 8, 9, 9.5, 10, 11 m/s | C | part 1 |
| The loop on the band | 4.0–4.8 m ahead from 2 s to 8 s; bank 13–25°; a 1 m step in 2.5–3 s | C | part 3 |
| His rides back on the band | 4–6 s after the stand | E | D5 |

## Open choices for Vicente (three)

**1. What the stick does on the line.**
- **A. The centred stick holds the line (recommended).** Once the board runs along the wave, letting the stick go
  holds the middle of the band. A third of the stick either way moves him between 3 m and 5 m ahead of the crest.
  Past that he turns. It is his ruling of 2026-11-23, "Hold the line". It works on the keyboard, which has no half
  stick: there the line holds the middle of the band, and the height is not steered. It touches the stability
  report's steer rides after the release.
- **B. The line only while the stick is held toward the wave.** Half-held holds the middle; less is lower, more is
  higher, full is a turn up. Letting go drops him down the face as today. It touches none of the stability report's
  rides. It cannot be held on the keyboard.
- **The numbers for a picture:** the stick's travel from −1 to +1; A's zone −0.3 to +0.3 with 4 m at 0; B's zone
  +0.05 to +0.45 with 4 m at +0.25; heights 5 m, 4 m, 3 m ahead of the crest across each zone; the band 2–6 m.

**2. Where the line starts on his own rides.**
- **A. From today's take-off (recommended first).** His board is at the foot by 2 s. The line holds him from his
  first climb, about 4–6 s after the stand [E], at 9–9.5 m/s [M at 20°]. Stage C measures it.
- **B. An angled take-off first, as its own round.** A board that stands already pointing 40° along the wave is on
  the band from the first second: the placed boards rode 3.5–5.9 m ahead at 9.1–9.9 m/s from 1 s on [M]. That is a
  change to the pop-up, not to the balance, and not in this design.
- **The numbers for a picture** (metres ahead of the crest at 1, 2, 3, 4, 6 s):
  - his own rides today: about 10 m ahead by 2 s, and under 6 m/s at about 4.8 s [M, HL phase 7];
  - a board placed on the line with its heading held and no bank (`slip0`): 3.7, 6.1, 10.2, 13.1, 15.3, at 9.3, 11.2,
    10.8, 8.9, 5.2 m/s [M];
  - the same board with the hands' 20° bank: 3.5, 4.7, 5.9, 5.9, 3.4, at 9.1, 9.9, 9.7, 9.5, 9.4 m/s [M];
  - the band, 2–6 m.

**3. How far phase 2 goes at his first word.**
- **A. The two gates only (recommended): 150 rides, no build.** It answers whether the line can be had: the board
  with hands, then the body with the balance re-aimed.
- **B. Through his way: 238 rides, no build.**
- **C. All of it: 456 rides, the build behind `?lineAim=on`, and the stability reports.**
- **The numbers for a picture:** 90, 60, 88 and 218 rides for stages A, B, C and D; gates after A and B.

## Edits the living docs need

- **How the Surfer Moves** (`claude/ride-everything`, v106): a card under "What to change" for 3.9t. It should say
  the design exists, nothing is built, and give the verdict's four needs and two gates. No behaviour it describes
  changes. Its 3.9q text can gain one line: the bank that holds the height is 15–17° on the band and follows the
  slope, so the hands' fixed 20° climbed [C].
- **The pickup:** the round's state and the three choices.
- **The stability README and baselines:** no change.

## Limits of this design

- **Nothing here was run.** The reduced model has one coordinate and is fitted to 15 medians of the riders still
  standing; `bank25`'s late medians rest on 5 and 2 riders.
- **The moment by speed is known only near 9–10 m/s** (the hands' rides). Gate A's rows extend it.
- **The hands held the heading too.** No row has a banked board with a free heading. Gate A has that arm.
- **The picture's rail cap stays at 12°** while the line's rail is 17–21°. Today's turns live with the same gap.
- **Bench rides are placed boards,** a test device. Stage C is the first test from his own catch.
- **Feel is not measured.** A bot's ride is not evidence of feel.

## The coordinator's review (Claude Opus 5.5, coordinator), 2026-12-12, about 14:03 UTC

**Verdict: accepted as the checkpoint for his decision.** The design is consistent with the saved rows and the code, and its two gates measure exactly what it does not show. Nothing above is changed; the corrections below stand beside it.

**Checked against the sources:**
- **HL at 31718979:**
  - **Phase 16:**
    - The falls by arm: `bank15` 1 / 1 / 5, `bank20` 0 / 1 / 10 and `bank25` 5 / 6 / 13.
    - The ride table: `bank20` 3.5, 4.7, 5.9, 5.9, 3.4 and 1.8 m ahead, with 15, 15, 14, 13, 12 and 5 on the face; `bank15` 3.7, 5.8, 7.5, 7.4, 4.5 and 3.2 m, with 11 on the face at 8 s at 8.5 m/s; `slip0` 3.7, 6.1, 10.2, 13.1 and 15.3 m.
    - The push up the face over tS 1–3 s: −18, +35 and +54 N.
    - The water's roll over tS 0.25–3 s: −64.6, −70.7, −75.0 and −71.4 N·m (`rail40` at a 34.5° bank).
    - The hands' 40 and 38 N·m.
  - **Phase 8:** the 2–4 m band's 19.0° and 2.23 m/s.
  - **Phase 17:** the lowest reserve, 0.295 (0.087 / 0.332), with 8 of 15 under 0.3.
  - **Phase 19:** the stand's settling.
- **The code at 7ab2d09a:**
  - `predictiveBalance.ts`: `steadyTurn` at 1707, its call at 2302, `steadyTurnHeld` at 1744, `faceColumn` at 1327 and `predF` at 2273.
  - `AttachedRider.ts`: the feet's 0.13 m at 538, 716 N at 73 kg and 93 N·m, and `captureStep` at 7407.
  - `rideAnalysis.ts` 245: the wave frame's `faceFraction` and `crestBreaking`.
- **His ruling of 2026-11-23,** "Hold the line": "With the stick centred, the balance holds the line across the face." It is in the pickup's rulings table.
- **`out/line-numbers.md`:**
  - the zero push at 16.7° and 10.6 N per degree;
  - the slope by height, interpolated between phase 8's bands;
  - the lean from asin(M / (716 N × h));
  - the keep-pace course from acos(6.7 / v).

**Corrections:**
1. **The holding bank by height** (the verdict, item 1). The holding bank is 15–17° in the middle of the band: the rows give 16.7°, and the model 14.7–15.5° at 3–5 m ahead. It falls to about 9.5–11° at the band's edges (2 and 6 m ahead), where the face's slope eases [C, `out/line-numbers.md` part 2]. "On the band, 15–17°" and "about 10° at 2 m and 11° at 6 m" describe the middle and the edges.
2. **The stand's settling** (the verdict and D2). HL phase 19 gives 53 N·m (p90 76) at a lever of 0.090 m on `lean10`, and 42–53 N·m on every arm. It is not 53 N·m on every arm.

**For the record:**
- The hands' 15° bank kept more riders on the face at 8 s than the 20° (11 against 5 of 15), slower (8.5 against 9.4 m/s), with fewer falls (5 against 10).
- The picture sent to Vicente at 13:11 showed only 20° and `slip0`. The design's L1 uses the 15° count for its 8 s mark.

**Phase 2's builders and cost** (the coordinator's split, which the designer left open):
- **Stage A** uses specified hand arms on HL's existing `sline-probe`, so it goes on Opus at high, at no Fable cost.
- **Stage B's** probe re-aims the balance itself (D3), the design's core. By rule 19 it goes on Fable at xhigh.
- Stage C reuses B's probe on Opus.
- Stage D, the build, goes on Fable at xhigh.
- The design itself used about 2 points of the weekly Fable limit (79 → 81 %, 13:16 → 14:00 UTC), so the stage estimates in the hand-back to the orchestration are scaled from that.

— Claude (*coordinator, surfer track*), 2026-12-12

## Phase 2, gate A: the board with test hands

**Claude (Opus 5.5), gate A's builder. 2026-12-12, 17:56 UTC.** Opus at high, by Vicente's pick. Probe-only: nothing
under `src/` or `scripts/` changed. [M] measured, [C] computed, [I] inferred.

### 1. The verdict: gate A fails on both loops

- **A2 (gentle) and A3 (firm) both fail.**
  - 10 of 15 riders fall within 2 s on each, against 0 on `bank20` (A.5). Most fall 0.37–0.45 s after the stand.
  - So only 5 of 15 are on the face at 4, 6 and 8 s (A.1).
- **The 5 riders who survive the entry hold the band, fast, with no crest fall** [M].
  - A3: 5.2–5.6 m ahead of the crest from 3 s to 8 s, at 9.6–10.2 m/s, with lowest reserves of 0.37–0.44 from 2 s.
  - The loop itself does what D4 says, on those 5 rides.
- **By the registration this is a failed gate** (§3, §8.1, his rule of November 5). §8.3's stop rule is also met on
  every line arm at the first seed pair (7 falls within 2 s against `bank20`'s 0 on seeds 1–2).
- **[I] The cause is the entry, not the hold.**
  - The registered 25°/s rate limit makes the target climb from the placement's β to only 10° by tS 0.4 s.
  - The board rolls up faster on its own, so the hand pushes it back down: −104 N·m mean over tS 0–0.4 s, against −7
    on `bank20`, whose fixed arm ramps to 20° in 0.25 s. This is p50 over every placed standing ride of the four
    seeds (23 per arm, before U.7's tilt filter), post hoc.
  - The ankle's |aT| over tS 0–0.5 s is p50 92 / p90 459 N·m on the line arms, against 39 / 120 on `bank20`.
  - Every fall is the balance's, to the same side (`p14falls.py`).
  - On 2 seed-1 rides placed 1.3–1.4 m ahead of the crest, the loop asks for −1° to −4° and the hand pushes 400–600
    N·m down the face.
  - A2 and A3 drop the same 10 rides, 8 of them at the same step, because their targets are identical while
    rate-limited. That points at the entry too.
  - The design's reduced model started at tS 1 s (`tools/line_numbers.py` part 3), so it never saw the entry.
  - Not tested: any fix (a faster entry ramp, or entering as `bank20` and handing over later) is a new arm, so it needs
    Vicente's word (§8.5).

### 2. The controls: the arms ran on phase 16's address under Amendment A1

**Control 1** (§2.1): `slip0` and `bank20` on the two addresses Amendment A1 names. Each cell gives the rides standing,
on the face, the distance ahead of the crest p50 in m and the ground speed p50 in m/s [M]. Sources:
`out/gateA-c1a.md`, `out/gateA-c1b.md`.

| arm | address | rides | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s | falls 2 / 4 / 8 s |
|---|---|---|---|---|---|---|---|---|---|
| `slip0` | phase 16 (HL README) | 15 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 | 0 / 0 / 8 |
| `slip0` | (a) phase 16's | 15 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 | 0 / 0 / 8 |
| `slip0` | (b) the brief's | 14 | 14, 14, 3.3, 9.1 | 14, 10, 5.9, 10.8 | 14, 4, 10.0, 10.4 | 14, 3, 12.8, 8.7 | 14, 0, 15.1, 5.3 | 6, 0, 11.8, 4.0 | 0 / 0 / 8 |
| `bank20` | phase 16 (HL README) | 15 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 | 0 / 1 / 10 |
| `bank20` | (a) phase 16's | 15 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 | 0 / 1 / 10 |
| `bank20` | (b) the brief's | 14 | 14, 14, 3.4, 8.8 | 13, 13, 4.6, 9.5 | 13, 13, 5.3, 9.5 | 11, 10, 5.4, 9.4 | 10, 10, 3.4, 9.3 | 5, 5, 1.8, 8.7 | 1 / 3 / 9 |

- **(a), phase 16's address**, as `jobs-p16h.txt` ran it (`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&
  stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`).
  - It **meets control 1 exactly**: every count, distance and speed equals phase 16's.
  - `bank20`'s 10 falls are all at the crest again, 0.5–1.0 m ahead of it.
- **(b), the brief's address** (his address today, with `canyonMiddle=shifted`, `bandReach=lens` and `climbUnder=on`)
  **misses control 1.**
  - Only 14 rides qualify, against 15.
  - The counts differ from 2 s on, for example `bank20` has 11 standing at 4 s against 14.
  - `bank20`'s p50 speed is 0.3 m/s lower at 1 s.
  - [I] `canyonMiddle=shifted` moves the sea, as Amendment A1 foresaw.
- **So the arms ran on (a), phase 16's address,** by Amendment A1.
  - Their rows are of phase 16's sea, not of his address today.
  - `frontPump` and `climbUnder` are not in the probe's `RIDER_KEYS`, so on (b) they never reached the rider. Both are
    inert on these rides anyway: no pump button is pressed, and `climbUnder` acts only after a fall.

**Control 2** (§2.2, inert) [M]: on the arms' run, every `slip0` and `bank20` row equals control (a)'s byte for byte, on
all four seeds. The line arms beside them change nothing.

**Control 3** (§2.3) [M]: the ledgers close on every arm, with each hand inside them. Roll qAct on qTot: slope
0.9986–1.0001. Pitch: 0.9980–0.9989. Yaw: 1.0009–1.0026. Along s: 1.0000, residual 0.13–0.14 N.
Source: `out/gateA-arms-p16h.md`.

### 3. The arms' ride table

Each cell gives the rides standing, on the face, the distance ahead of the crest p50 in m and the ground speed p50 in m/s
[M]. Source: `out/gateA-arms.md`.

| arm | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|
| A0 `slip0` | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| A1 `bank20` | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| A2 `lineA2` | 8, 8, 3.8, 9.0 | 5, 5, 5.0, 9.8 | 5, 5, 5.7, 10.3 | 5, 5, 6.0, 9.8 | 5, 5, 6.1, 10.0 | 5, 5, 6.5, 9.6 |
| A3 `lineA3` | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.3, 9.9 | 5, 5, 5.2, 10.2 | 5, 5, 5.6, 9.6 |
| A4 `lineA4` | 4, 4, 4.0, 9.4 | 1, 1, 5.1, 8.9 | 0 | 0 | 0 | 0 |
| A5 `lineA5` | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.2, 9.7 | 5, 5, 4.7, 10.4 | 5, 5, 6.0, 9.8 |

**The bank's target against the bank reached** (β), p50, in degrees [M]:

| arm | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s | \|β − target\| p50 / p90 | the holding bank p50 (p10 / p90) |
|---|---|---|---|---|---|---|---|---|
| A1 | 20.0, 19.8 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 20.0 | 20.0, 20.0 | 0.21 / 0.74 | – |
| A2 | 24.6, 25.6 | 19.8, 19.1 | 18.4, 18.6 | 15.2, 16.1 | 13.6, 14.6 | 11.2, 12.0 | 0.66 / 1.32 | 11.8 (7.6 / 17.2) |
| A3 | 23.8, 24.8 | 21.3, 20.4 | 20.3, 20.4 | 16.1, 16.3 | 14.3, 13.2 | 12.6, 12.9 | 0.55 / 1.21 | 12.2 (8.8 / 17.2) |
| A4 | 24.9, 24.1 | 22.3, 22.8 | – | – | – | – | 0.79 / 2.06 | 16.2 (11.5 / 18.4) |
| A5 | 23.8, 24.8 | 21.3, 20.4 | 20.3, 20.4 | 17.2, 17.3 | 10.3, 9.6 | 13.1, 13.4 | 0.56 / 1.28 | 12.3 (8.9 / 17.2) |

- The hand reaches its target within about 1°.
- On A3 the ask sits at its +10° clamp on 12 % of steps and at 25° on 17 %, mostly in the first second.
- The wave frame was valid on every line step.

**How the loop reads the height** (`sline-probe.ts` `lineTarget`):
- **The height:** the rider's own wave frame for the step (`WaveFrameGauge.update` at the step's start). It is the frame
  the `b` row prints, from which phase 16's reader takes `aoc`.
- **The speed away from the crest:** `speedShoreward − crestSpeed`, the `b` row's `vSh − cs`, + when dropping away.
- **The holding bank:** acos of n_y of the water's normal at the board after the step, less 3°. These are the same axes
  the bank hand turns about.
- **The target:** starts at the placement's β and moves at most 25°/s from there. That limit is the line arms' only
  ramp-in.
- The registration's let-go (D4: under 6.5 m/s, off the face, broken water) is not part of §3, so it is not in the arms.

### 4. Falls

Where each fell is read 0.25 s before the fall [M]. Sources: `out/gateA-arms.md`, `tools/p14falls.py`.

| arm | within 2 s / 4 s / by 8 s | crest falls | fall time p50 (p25–p75), s | where |
|---|---|---|---|---|
| A0 | 0 / 0 / 8 | 0 | 7.52 (7.35–7.76) | off the face, 7–12 m ahead, at 0.5–2.3 m/s |
| A1 | 0 / 1 / 10 | 10 | 6.66 (5.56–7.33) | all 10 at the crest, 0.5–1.0 m ahead, at 6.8–8.4 m/s |
| A2 | 10 / 10 / 10 | 0 | 0.45 (0.43–1.10) | on the face, 2.4–4.4 m ahead, at 7.3–9.9 m/s; every fall the balance's |
| A3 | 10 / 10 / 10 | 0 | 0.45 (0.43–1.10) | the same 10 rides as A2, within 0.5 s of A2's times |
| A4 | 14 / 15 / 15 | 0 | 0.93 (0.88–1.06) | on the face, 2.5–5.1 m ahead; 14 the balance's, 1 lost board |
| A5 | 10 / 10 / 10 | 0 | 0.45 (0.43–1.10) | as A3: its step comes after every fall |

### 5. The gate's lines (§3)

| line | A2 | A3 |
|---|---|---|
| A.1 on the face at 4 / 6 / 8 s (13 / 12 / 11) | 5 / 5 / 5: **missed** | 5 / 5 / 5: **missed** |
| A.2 ground speed p50 at 4 / 6 / 8 s (9.0 / 9.0 / 8.5) | 9.78 / 10.00 / 9.58: met | 9.89 / 10.17 / 9.65: met |
| A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s (2–6 m) | 5.01 / 5.75 / 5.95 / 6.14 / 6.49: **missed** at 6 and 8 s | 4.93 / 5.25 / 5.25 / 5.22 / 5.63: met |
| A.4 crest falls (at most 1) | 0: met | 0: met |
| A.5 falls within 2 s (no more than A1's 0) | 10: **missed** | 10: **missed** |
| **all five** | **fail** | **fail** |

A.2 and A.3 are medians of the 5 survivors.

**The designer's predictions, scored:**
- "A3 passes A.1–A.5": no.
- "A2 passes all but A.3 at 3 s": no.
- "A1 reproduces its 10 crest falls": yes.
- "A3 has 0 or 1 crest falls": yes (0).

### 6. The reads beside the gate

**A4 against A3: the banked board with no yaw hand** [M]:
- **It does not keep its heading.** All 15 riders fall by 2.3 s, 14 within 2 s, at 0.93 s p50.
- Its slide is |slip| p50 5.7°, p90 12.6° over tS 0.25 s to the fall, against A3's 1.6° and 4.1°.
- The heading from the wave's travel goes 39.9° at 1 s and 50.8° at 2 s (1 ride). A3 goes 34.0° and 46.9°.
- [I] Its entry carries A3's entry problem plus the slide. So this run cannot tell whether a banked board that survives
  the entry would keep its heading.
- The prediction, "A4 keeps the line on at least 10 of 15 rides to 6 s", is not met (0 of 15).

**A5's steps** [M]:
- Every A5 fall comes before tS 3 s, so only 5 rides see the steps.
- The step to 3 m: none of the 5 came within 0.5 m of it by 5.5 s.
  - Ahead of the crest was p50 4.9 m over tS 4.5–5.5 s, against 5.2 m over tS 2–3 s under H 4 m.
  - So the height followed the ask by about 0.3 m of the 1 m asked.
- At the 5 m step, all 5 were already within 0.5 m. Over tS 7–8 s they sat 5.5 m ahead, at 10.3 m/s.
- The prediction, "1 m steps take 2–3.5 s", is not confirmed. The loop's steady height sits about 1.2 m below the ask
  (A3: 5.2–5.6 m against 4 m), and a 1 m step lower moved it little in 2.5 s.

**The water's roll by bank and by ground speed** (D2's table extended) [M]:
- Every arm is pooled, standing on the face, tS 0.25 s to the fall or 8 s.
- Each cell is the mean in N·m, + into the face, with its step count. Cells under 30 steps show only the count.

| β, ° | 6–7 m/s | 7–8 | 8–9 | 9–10 | 10–11 | 11–13 |
|---|---|---|---|---|---|---|
| 0–5 | (5) | −6 (47) | −11 (113) | +7 (347) | +10 (526) | +22 (258) |
| 5–10 | +1 (56) | −24 (206) | −32 (454) | −49 (316) | −47 (140) | – |
| 10–15 | −2 (96) | −15 (111) | −42 (375) | −55 (1215) | −66 (558) | −83 (57) |
| 15–20 | −25 (63) | −38 (384) | −56 (1203) | −70 (2503) | −79 (1680) | −86 (329) |
| 20–25 | −35 (65) | −46 (317) | −64 (1050) | −77 (2034) | −84 (1118) | −86 (152) |
| 25–30 | (7) | −41 (31) | −66 (107) | −86 (329) | −93 (76) | – |

- The moment grows with both bank and speed.
- At the holding bank's 12–17° and 9–10 m/s it is 55–70 N·m out of the face, so the designer's "60–70 N·m at 9–10 m/s"
  holds [M].
- Below 8 m/s it falls to 15–40 N·m.

**The hand's and the rider's moments by arm**: p50 (p25 / p75) in N·m, + toward the top of the face, standing [M].
Sources: `out/gateA-arms.md` (tS 0.25 s to the fall or 8 s) and `out/gateA-arms-p16h.md` (tS 0.25–3 s).

| arm | the hand about t | the hand about the long axis | the rider's coupling about the long axis | the water about the long axis | ankle \|aT\| p50 / p90, tS 0–0.5 s |
|---|---|---|---|---|---|
| A1 | 54.9 (37.4 / 74.9) | 46.2 (30.6 / 59.9) | 26.4 (11.9 / 37.5) | −72.9 (−79.7 / −63.1) | 39 / 120 |
| A2 | 52.1 (11.8 / 96.2) | 36.0 (8.6 / 67.8) | 24.0 (−5.7 / 56.4) | −65.8 (−76.9 / −51.7) | 92 / 459 |
| A3 | 55.3 (16.7 / 91.6) | 39.5 (12.2 / 66.2) | 27.3 (0.3 / 53.8) | −70.1 (−82.2 / −58.0) | 92 / 459 |
| A4 | 76.5 (11.6 / 131.4) | 36.9 (5.3 / 69.2) | −9.6 (−42.7 / 39.8) | −39.5 (−56.6 / −18.5) | 63 / 303 |
| A5 | 55.9 (16.8 / 93.7) | 40.6 (12.3 / 67.1) | 26.3 (−1.7 / 54.2) | −70.3 (−82.4 / −57.7) | 92 / 459 |

What gate B's rider would have to make, on the survivors' line: about 40 N·m about the long axis (p25–p75 12–66), on top
of the 27 N·m he already gives. That is close to `bank20`'s 46 + 26.

**Each ride's lowest reserve** (`f.res`, standing) [M]:

| arm | from tS 0: p50 (p10 / p90), under 0.3 | from tS 2 s: p50, under 0.3 |
|---|---|---|
| A0 | 0.021 (0.000 / 0.349), 10 of 15 | 0.021, 10 of 15 |
| A1 | 0.295 (0.087 / 0.332), 8 of 15 | 0.414, 7 of 15 |
| A2 | 0.072 (0.000 / 0.339), 11 of 15 | 0.412, 0 of 5 |
| A3 | 0.072 (0.000 / 0.339), 11 of 15 | 0.443, 0 of 5 |
| A4 | 0.012 (0.000 / 0.076), 15 of 15 | 0.055, 1 of 1 |
| A5 | 0.072 (0.000 / 0.339), 11 of 15 | 0.435, 0 of 5 |

### 7. Stability and agility side by side

- **Stability:** falls within 2 s / 4 s / by 8 s:
  - A0: 0 / 0 / 8;
  - A1: 0 / 1 / 10;
  - A2: 10 / 10 / 10;
  - A3: 10 / 10 / 10;
  - A4: 14 / 15 / 15;
  - A5: 10 / 10 / 10.
  - The line arms trade A1's late crest falls (10) for early entry falls (10). Their survivors never fall.
- **Agility:** not measured in gate A, which has no turns.

### 8. Wall time and bench processes

| run | contents | when (UTC) |
|---|---|---|
| control 1 | 8 processes (4 seeds × 2 addresses), `slip0` and `bank20` | 17:06–17:35 |
| the arms | 4 processes (seeds 1–4), six arms each | 17:38–17:54 |

- 12 processes in all, at most 4 at once, each under `nice` (15 to 20).
- No browser, no server, nothing on 5193.
- About 12–16 min per process.
- The jobs are in `jobs-c1.txt` and `jobs-arms.txt`, and the bundle `line-probe.mjs` was built by `tools/build.sh` from
  4cd3f9aa.
- Raw rows stay in `<scratch>/39t/runs/`. The summaries are in `out/gateA-*.md`.

### The coordinator's review of gate A (Claude Opus 5.5, coordinator), 2026-12-12, about 18:03 UTC

**Checked.** I re-ran `tools/gatea.py` on the saved rows (`<scratch>/39t/runs`, `armsa/A0`, seeds 1–4). It reproduces section 5's lines exactly:
- A2 at 9.78, 10.00 and 9.58 m/s; A3 at 9.89, 10.17 and 9.65 m/s;
- A.3's distances;
- every fall time and place in section 4;
- §8.3's counts.

On the line arms, 6 of the 10 falls come at 0.37–0.45 s and 4 at 0.98–1.67 s. All are on the face, 2.4–4.4 m ahead of the crest, at 7.3–9.9 m/s. None is a crest fall or a stall.

**The verdict stands: gate A fails as registered**, on A.1 and A.5, on both loops. By §8.1 the round stops here unless Vicente gives his word for a new arm (§8.5). Amendment A1 was this gate's one amendment.

**What the rows say, as distinct from the verdict:**
- **The falls belong to the registered entry, not to the hold** [I, from section 1's moments]. The target started at the placement's bank and was capped at 25°/s. So the hand held the board back while it rolled in on its own: −104 N·m over tS 0–0.4 s, with the ankle at p90 459 N·m against `bank20`'s 120.
- **The 5 rides that got past the entry did what the design claims.**
  - They held the band on A3, 5.2–5.6 m ahead, at 9.6–10.2 m/s, to 8 s.
  - They had no crest fall, against `bank20`'s 10.
  - Their lowest reserves from 2 s were 0.37–0.44.
- **Two limits on the hold:**
  - The steady height sits about 1.2 m below the height asked.
  - A step of 1 m moved it about 0.3 m in 2.5 s.
- **So the rows neither show the line nor show that it cannot be had.** The registered entry decides them.

**Procedure:**
- §8.3 asks for a stop at the first seed pair. With one process per seed, all four seeds ran at once, so the rule could only be read afterwards. No ride ran beyond the registered 90.
- The arms ran on phase 16's sea, not on his address of today, because Amendment A1 required it. Any stage on his own rides (C) must first settle what `canyonMiddle=shifted` changes.

**Fable used by gate A:** none. The builder and this review ran on Opus.

— Claude (*coordinator, surfer track*), 2026-12-12

### The coordinator's answer on A5 (Claude Opus 5.5, coordinator), 2026-12-12, 19:12 UTC

**The question.** The orchestration asked at about 18:25 UTC: in `out/gateA-arms-p16h.md`, `hisway:lineA5`'s rows match `hisway:lineA3`'s in every table (tilt, moments, counts). Is A5 meant to replay A3 byte for byte, or did its difference never take effect?

**The answer: A5 works as registered on both counts.** A5 is A3 with the height asked stepped at tS 3 s and 5.5 s (`lineTarget`'s `H`). So it is meant to replay A3 byte for byte until its first step, and it does.
- **The method:** I compared the raw rows (`<scratch>/39t/runs/armsa/A0`, seeds 1–4) ride by ride, after normalising the arm's name.
- **Before 3 s:** every A5 row before tS 2.98 s equals A3's.
- **The 10 riders who fell** did so before 3 s, so their rides are identical in full.
- **The 5 survivors** (seed 2 rides 6, 10 and 15; seed 3 rides 9 and 13):
  - The rows part at the `bk` row of tS 2.98–3.00 s, which is the step whose next target takes the 3 m height.
  - After it, about 3,300 rows per ride differ.
- **Which file shows the step:**
  - `out/gateA-arms-p16h.md` reads tS 0.25–3 s (its header), so it cannot show it.
  - `out/gateA-arms.md` does. At 6 s, A5's bank is 10.3° against A3's 14.3°, and A5 sits 4.7 m ahead of the crest against 5.2 m.

— Claude (*coordinator, surfer track*), 2026-12-12

## Phase 2, gate A: the entry re-run (Amendment A2)

**Claude (Opus 5.5), gate A's builder. 2026-12-12, 19:33 UTC.** Opus at high, by Vicente's word ("Re-run the entry
(Recommended)"). The spec is REGISTRATION.md §10, Amendment A2, followed as written. Probe-only: nothing under `src/` or
`scripts/` changed. [M] measured, [C] computed, [I] inferred.

### 1. The verdict: A3e fails A.5 by one ride, so gate A fails

- **A3e meets A.1–A.4** [M]:
  - 13 of 15 riders on the face at 4, 6 and 8 s;
  - 10.09 / 10.15 / 9.64 m/s;
  - 4.4–5.2 m ahead of the crest from 2 s to 8 s;
  - no crest fall.
- **It misses A.5 by one ride:** 1 fall within 2 s, against `bank20`'s 0 in the same run.
- **By Amendment A2's stop, gate A fails** and the round stops ("If A3e fails any line, gate A fails for good").
- **The miss is one ride, at the hand-over** [M]:
  - A seed-4 rider falls at 1.38 s, 2.7 m ahead of the crest, at 7.5 m/s. `bank20` stands to 8 s on that wave.
  - At the hand-over the loop asks for 12–14°, the holding bank there being about 14°. So the target falls from 20° at
    25°/s.
  - The ankle's torque on that ride swings to −300 to −900 N·m over tS 1.1–1.35 s, and the balance drops the rider.
  - The coordinator's expectation named the hand-over as the risk. Here it came from the ask falling, not climbing.
- **Over the whole run A3e falls 1 / 2 / 2** (within 2 s, within 4 s, by 8 s), against `bank20`'s 0 / 1 / 10.
  - A3e has no crest fall; `bank20`'s 10 falls are all at the crest.
  - The lowest reserve from 2 s is p50 0.39, with 1 of 14 rides under 0.3.
- **A4e,** which drops the yaw hand at the hand-over, loses 14 of 15 riders by 4 s. The banked board does not keep its
  heading on its own.

### 2. The controls [M]

1. **Reproduce and inert** (§2.1–2.2): `slip0` and `bank20` equal gate A's arms run (`armsa`) byte for byte, on all four
   seeds, in the variant files and the fin files. **Holds.**
2. **The entry is A1's** (`tools/entryctl.py`, `out/gateA2-entryctl.md`). **Holds.**
   - On 21 rides, every A3e and A4e row equals `bank20`'s up to the hand-over, script name apart, and the first
     difference is at tS 0.983–1.000 s.
   - The other 2 rides never differ. Their riders fell at 0.7 and 0.9 s on every arm, before the hand-over. They are
     outside U.7's 15.
3. **The ledgers close** (`out/gateA2-armse-p16h.md`). **Holds.**
   - Roll qAct on qTot: 0.9983–1.0001.
   - Pitch: 0.9952–0.9989.
   - Yaw: 1.0013–1.0023.
   - Along s: 1.0000, residual 0.13–0.14 N.

### 3. The ride

Each cell gives the rides standing, on the face, the distance ahead of the crest p50 in m and the ground speed p50 in m/s
[M]. Source: `out/gateA2-armse.md`.

| arm | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|
| A0 `slip0` | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| A1 `bank20` | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| A3e `lineA3e` | 15, 15, 3.5, 9.1 | 14, 14, 4.4, 9.8 | 14, 14, 5.0, 10.0 | 13, 13, 5.1, 10.1 | 13, 13, 4.8, 10.1 | 13, 13, 5.2, 9.6 |
| A4e `lineA4e` | 15, 15, 3.5, 9.1 | 8, 8, 4.6, 9.4 | 2, 2, 4.3, 9.3 | 1, 1, 4.5, 9.8 | 1, 1, 4.6, 9.2 | 1, 1, 4.2, 8.2 |

**The bank's target against the bank reached** (β), p50, in degrees [M]:

| arm | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s | \|β − target\| p50 / p90 | the holding bank p50 (p10 / p90) |
|---|---|---|---|---|---|---|---|---|
| A1 | 20.0, 19.8 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 20.0 | 20.0, 20.0 | 0.21 / 0.74 | – |
| A3e | 20.0, 19.9 | 24.0, 24.1 | 19.8, 19.7 | 18.7, 19.4 | 14.7, 14.7 | 6.9, 6.9 | 0.51 / 1.09 | 13.4 (6.5 / 16.6) |
| A4e | 20.0, 19.9 | 19.4, 19.4 | 14.4, 15.9 | 13.2, 12.7 | 14.9, 16.1 | −0.7, 2.1 | 0.62 / 1.68 | 13.3 (8.9 / 17.7) |

- A3e's bank climbs to 24° by 2 s, then eases to 15° at 6 s and 7° at 8 s as it holds the band.
- On A3e, the ask sits at its +10° clamp on 9 % of steps and at 25° on 12 %.

### 4. Falls

Where each fell is read 0.25 s before the fall [M]:

| arm | within 2 s / 4 s / by 8 s | crest falls | fall time p50 (p25–p75), s | where |
|---|---|---|---|---|
| A0 | 0 / 0 / 8 | 0 | 7.52 (7.35–7.76) | off the face, 7–12 m ahead, at 0.5–2.3 m/s |
| A1 | 0 / 1 / 10 | 10 | 6.66 (5.56–7.33) | all 10 at the crest, 0.5–1.0 m ahead |
| A3e | 1 / 2 / 2 | 0 | 2.38 (1.88–2.88) | 1.38 s, 2.7 m ahead, 7.5 m/s; 3.38 s, 6.0 m ahead, 11.0 m/s; both on the face, both the balance's |
| A4e | 7 / 14 / 14 | 0 | 1.99 (1.50–2.45) | on the face, 2.7–5.7 m ahead, at 7.5–11.0 m/s, 1.35–3.98 s; every fall the balance's, toward the same side |

**§8.3 by seed pair:**
- A3e: 0 falls within 2 s on seeds 1–2 and 1 on seeds 3–4, against `bank20`'s 0 and 0. No stop.
- A4e: 4 and 3. Its stop rule is met at the first pair.

### 5. The gate's lines (§3, A1 of the same run as A.5's control)

| line | A3e |
|---|---|
| A.1 on the face at 4 / 6 / 8 s (13 / 12 / 11) | 13 / 13 / 13: met |
| A.2 ground speed p50 at 4 / 6 / 8 s (9.0 / 9.0 / 8.5) | 10.09 / 10.15 / 9.64: met |
| A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s (2–6 m) | 4.38 / 5.01 / 5.11 / 4.85 / 5.20: met |
| A.4 crest falls (at most 1) | 0: met |
| A.5 falls within 2 s (no more than A1's 0) | 1: **missed** |
| **all five** | **fail** |

A4e, read beside the gate, misses A.1 (1 / 1 / 1), A.2 (9.80 / 9.16 / 8.18) and A.5 (7).

### 6. The reads beside the gate (Amendment A2)

**A4e against A3e after the hand-over: the slide and the heading** [M]:
- Each cell is p50 (p10 / p90). The slide is in degrees, + toward the low side; the heading is from the wave's travel,
  in degrees.

| arm | 1 s | 1.5 s | 2 s | 3 s | 4 s | 6 s | 8 s | \|slide\| from 1 s, p50 / p90 |
|---|---|---|---|---|---|---|---|---|
| A3e | 1.9 (0.3 / 3.5); 43.4 | 2.2 (−0.3 / 3.2); 46.4 | 1.8 (−1.4 / 3.6); 49.4 | 1.9 (−0.5 / 2.8); 54.2 | 0.8; 56.4 | 0.2; 58.4 | 0.9; 57.8 | 1.3 / 3.0 |
| A4e | 1.9 (0.3 / 3.5); 43.4 | 1.5 (−3.6 / 5.8); 48.0 | 0.2 (−7.0 / 5.5); 45.3 | −3.9 (−5.2 / −2.5); 45.6 | 1.4 (1 ride); 57.5 | −1.5 (1); 51.9 | −1.5 (1); 54.3 | 2.7 / 7.2 |

- Without the yaw hand the slide spreads to ±5–7° within 1 s.
- A4e's heading stops turning toward the wave's line (45° at 2–3 s, against A3e's 49–54°), and 14 of 15 riders fall by
  4 s.
- So, past the entry, the banked board does not keep its heading without the hand. Gate A's open question is answered
  no.

**The ankle's |aT|**, p50 / p90 in N·m, standing [M]:

| arm | tS 0–0.5 s | tS 0.9–1.5 s |
|---|---|---|
| A0 | 41 / 61 | 17 / 50 |
| A1 | 39 / 120 | 33 / 95 |
| A3e | 39 / 120 | 36 / 109 |
| A4e | 39 / 120 | 50 / 263 |

- The entry is now A1's exactly: gate A's A3 had 92 / 459 over tS 0–0.5 s.
- Over the hand-over A3e's ankle is close to A1's in the median, with a longer tail. The tail includes the one early
  fall.

**The moments**, p50 (p25 / p75) in N·m, + toward the top of the face, standing [M]:

| arm | window | the hand about t | the hand about the long axis | the rider's coupling about the long axis | the water about the long axis (+ into the face) |
|---|---|---|---|---|---|
| A1 | tS 0.9–1.5 s | 55.0 (22.1 / 82.1) | 37.5 (15.3 / 56.5) | 34.4 (15.3 / 58.4) | −74.7 (−83.7 / −63.1) |
| A3e | tS 0.9–1.5 s | 54.3 (16.2 / 89.8) | 37.8 (11.5 / 62.4) | 39.1 (14.5 / 59.6) | −73.2 (−85.6 / −60.9) |
| A4e | tS 0.9–1.5 s | 32.8 (2.8 / 89.5) | 23.0 (1.8 / 61.2) | 37.0 (5.4 / 67.7) | −70.2 (−83.4 / −52.1) |
| A1 | tS 0.25 s to the fall or 8 s | 54.9 (37.4 / 74.9) | 46.2 (30.6 / 59.9) | 26.4 (11.9 / 37.5) | −72.9 (−79.7 / −63.1) |
| A3e | tS 0.25 s to the fall or 8 s | 48.3 (15.7 / 84.0) | 37.2 (12.4 / 66.6) | 28.5 (3.2 / 51.8) | −70.8 (−83.5 / −57.3) |
| A4e | tS 0.25 s to the fall or 8 s | 27.8 (−2.0 / 78.1) | 19.2 (−1.3 / 54.8) | 35.2 (0.2 / 65.8) | −59.7 (−75.9 / −46.1) |

On A3e's held line the hand gives about 37 N·m about the long axis, beside the rider's 28. That is what a gate B rider
would have had to make.

**Each ride's lowest reserve** (`f.res`, standing) [M]:

| arm | from tS 0: p50 (p10 / p90), under 0.3 | from tS 2 s: p50 (p10 / p90), under 0.3 |
|---|---|---|
| A1 | 0.295 (0.087 / 0.332), 8 of 15 | 0.414 (0.087 / 0.459), 7 of 15 |
| A3e | 0.318 (0.132 / 0.331), 5 of 15 | 0.390 (0.338 / 0.436), 1 of 14 |
| A4e | 0.032 (0.001 / 0.160), 15 of 15 | 0.043 (0.012 / 0.229), 8 of 8 |

**The water's roll by bank and speed** is in `out/gateA2-armse.md`. It repeats gate A's table within a few N·m.

### 7. Stability and agility side by side

- **Stability:** falls within 2 s / 4 s / by 8 s:
  - A0: 0 / 0 / 8;
  - A1: 0 / 1 / 10;
  - A3e: 1 / 2 / 2;
  - A4e: 7 / 14 / 14.
  - A3e has 1 more early fall than A1 and 8 fewer by 8 s. A1's 10 late falls are all at the crest.
- **Agility:** not measured, because gate A has no turns.

### 8. Wall time and bench processes

- 4 processes (seeds 1–4) ran from 19:14 to 19:30 UTC, about 13–16 min each.
- All four ran at once, under `nice` (15 to 20).
- No browser, no server, nothing on 5193.
- The bundle is `line-probe-e.mjs`, from 4b784084 (`tools/build.sh e`), and the job is `jobs-armse.txt`.
- The raw rows are in `<scratch>/39t/runs/armse/`, and the summaries in `out/gateA2-*.md`.

### The coordinator's review of the entry re-run (Claude Opus 5.5, coordinator), 2026-12-12, about 19:36 UTC

**What I checked independently:**
- **The reader:** I re-ran `tools/gatea.py` on the saved rows (`<scratch>/39t/runs`, `armse/A0`, seeds 1–4). Its output equals `out/gateA2-armse.md` exactly.
- **Control 1:** with my own script, the `slip0` and `bank20` rows equal gate A's arms run (`armsa`) byte for byte, on all four seeds, in both the variant and the fin files.
- **Control 2:** with my own script, no time-stamped A3e or A4e row differs from `bank20`'s up to tS 0.95 s, on any ride.
  - On 21 rides the first difference is at tS 0.983–1.000 s, which is the hand-over step.
  - The other 2 rides ended before 1 s on every arm (at 0.7 and 0.9 s).
  - The only rows that differ earlier are each ride's `summary` row, which records the ride's outcome.

**The verdict stands: gate A fails, and by Amendment A2 the round stops for good.**
- **A3e meets A.1–A.4:**
  - 13 of 15 on the face at 4, 6 and 8 s;
  - p50 ground speed 10.09, 10.15 and 9.64 m/s;
  - 4.4–5.2 m ahead of the crest;
  - no crest fall.
- **It misses A.5 by one ride:**
  - 1 fall within 2 s, against `bank20`'s 0 in the same run.
  - That rider fell at tS 1.38 s, 2.7 m ahead of the crest, at 7.5 m/s, 0.4 s after the loop took over and asked for 12–14° where the 20° test held 20°.
- **His word set the stop before any row:** "if it fails, the round stops for good". The registration (§8.1) agrees.

**Stability, as rule 19 asks** (falls within 2 s, within 4 s and by 8 s):
- `bank20`: 0, 1 and 10, all 10 at the crest.
- A3e: 1, 2 and 2, none at the crest.
- So the loop trades one more early fall for eight fewer late ones. The registered line counts only the early one.

**Agility:** not measured, because gate A has no turns.

**The heading** (A4e): it is not kept. Without the yaw hand after 1 s, 14 of 15 riders fell by 4 s, so a banked board on this face needs the rider to hold its heading.

**What the round leaves on record** (the rows, not a claim about the game):
- With test hands and an entry known to stand, a bank that follows the height kept 13 of 15 boards in the band at about 10 m/s to 8 s on phase 16's sea.
- No rider made that bank. Gate B, the rider's own balance aimed at it, was never run.
- Today's game keeps the speed loss Vicente reported.

**Fable used by gate A, both runs:** none. The builder and the reviews ran on Opus.

— Claude (*coordinator, surfer track*), 2026-12-12
