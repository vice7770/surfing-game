# 3.9k part 5: the re-fall after climbing back on

*Surfer-track builder, Claude Fable 5.2, xhigh effort, 2026-12-11. Branch `claude/climb-hold`, from `claude/ocean-states`
`d1a8471f` (part 4, the ocean states). The registration, its amendments A1–A4 and the jobs are in this folder. Phase 1 (the
diagnosis) is answered. Phase 2 (a fix behind a switch) was tried with one switch, which failed its line on the waves and
was taken out again, as amendment A3 registered. **No `src` or `scripts` line differs from the base at this head.** The
options go back with their costs (§5).*

[M] is read from code or rows. [I] is inferred. T is today's water; K is the same address with `&flowW=kinematic`. Flat is
`PlaneWater`. Every number below comes from a file in `out/`. Times are seconds from the fall unless said.

## In plain words

- **What the re-fall is.** The board rolls over under him while he climbs on. When he "lies down" the board is already on
  its edge or upside down. He hangs under it for a moment and the game lets him go. All five traced re-falls are this.
- **Why it rolls.** He climbs from beside the board, 0.4–0.75 m from its middle. Coming across and putting his weight on
  rolls the deck toward him: by 10–30° on flat water, more on waves. Once lying he can bring the board back only from
  about 30–40°. So on flat water it holds only if the deck starts nearly level. On the Canyon three of the eight first
  climbs from beside the board went over.
- **Why it showed with the leash pull.** The pull brings the board to him 0.3–1.0 s after the fall, still tumbling. He
  holds it beside him and climbs the moment the hands have it nearly flat. Swimming to it instead, he arrived over its
  middle.
- **What was tried.** One small change: wait until the deck is level before climbing. It cures both flat cases. On the
  Canyon it does not: it has as many roll-overs as today, on other falls, and he lies down up to 1.9 s later. It is out of
  the game again. Nothing is changed.
- **What is left is a design choice** (§5): how he gets onto the board. The smallest candidate is to pull the board under
  his chest before he puts weight on it. The fullest is a climb where the body and the board move separately, as the duck
  dive does. I recommend a bench of many climbs first, because one case flips with a tenth of a second.

## 1. What ran, and when

One bundle made every registered row: `speed-probe.mjs` built at 15:03:02 UTC from commit `310cc3e1` (amendment A2).
One game process of mine at a time until the RESUME of 16:44 UTC, up to three after it.

| Commit | Time (UTC) | What | First run it governs |
| --- | --- | --- | --- |
| `a862b002` | 14:58:10 | The registration and the switch | 14:58:29: two flat jobs. Deleted unread at A1 |
| `ef365827` | 14:59:49 | A1: three read-only fields in the climb rows | 15:00:08: three flat jobs. `off-T`'s climb table was read to test the reader (disclosed in A2). All deleted at A2 |
| `310cc3e1` | 15:02:37 | A2: the third arm, `rail` | 15:03:26–15:06:06: the 26 flat jobs. 15:06:06 on: the Canyon seas, four riders each |
| `bd929933` | 15:35:58 | A3: Phase 2 stops; the readers | After T seed 2 and K seed 2 were read. K seed 3 had started at 15:34:56; none of its rows had been read |
| `749d39a4` | 15:51:17 | The switch out of `src` | |
| `7dafa05d` | 16:28:04 | A4: the HOLD, the control on the head | 16:45:36: C-head. 16:45:47: the quick stability report |

The Canyon seas, each about 14 min: T seed 2 (15:06:06), K seed 2 (15:20:55), K seed 3 (15:34:56), T seed 1 (15:48:50),
T seed 3 (16:02:43–16:16:30), K seed 1 (16:44:50, after the HOLD).

**Disclosed:**
- The smoke runs before the registration (14:26–14:55 UTC, flat water only) are in the registration's §7.
- `tools/queue.py`'s polling waits were shortened (10 s to 3 s) before the 15:03 start and committed only in `bd929933`.
  The queue starts jobs; no row depends on it.
- The coordinator's HOLD came at about 16:02:50 UTC. The sea that had started at 16:02:43 finished; nothing started until
  RESUME at about 16:44 UTC, which also raised my cap to three processes.
- The first lie is read from the climb rows (the first step with the climb done). Part 4 read it from its fall rows, so
  the flat cases differ by up to 0.06 s from the brief's times (4.23 against 4.28 s; 7.35 against 7.38 s).

## 2. The controls

All pass. [M] `out/controls-flat.txt`, `out/controls-canyon.txt`.

- **C-off, the switch off is today's game.**
  - Flat: `off-T` and `off-K` against part 4's `h1-T` and `h1-K`, 7,661 of 7,661 rows each; `c1-off` against part 4's
    `c1`, 260 of 260.
  - Canyon: each sea's `off` file against part 4's: T seed 2 18,392 of 18,392; K seed 2 8,236 of 8,236; K seed 3 5,284 of
    5,284; T seed 1 13,476 of 13,476; T seed 3 15,531 of 15,531; K seed 1 4,843 of 4,843. So the climb rows and the three
    more riders on the sea change nothing.
- **C-on, the switch changes only the wait before the climb.**
  - Flat: the lie, cruise, sprint and duck dive rows of each arm equal `off`'s: 5,651 of 5,651 on T and on K, 260 of 260
    on C1, for `world`, `water` and `rail`.
  - Canyon: every row of each arm that is not a fall's row equals `off`'s, and the falls' rows are equal up to the first
    climb. All six seas, all three arms.
- **C-head, the game at the hand-back is the game part 4 measured (A4).** `git diff d1a8471f -- src scripts` is empty
  since `749d39a4`. A probe bundle built from the head (`7dafa05d`, 16:45:26 UTC) ran the flat `off-T` job: 14,502 of
  14,502 rows equal the registered `off-T` file's, the climb rows included (`out/controls-head.txt`).
- **The tests.** With the switch in: `climbLevel.test.ts` (6), `BoardRecovery.test.ts`, `swimBack.test.ts`. At the head:
  the suite in four quarters (17:05–17:26 UTC), 0 failed: 4,079 tests passed, 23 expected fails, 43 skipped (the split
  counts one file twice). One file is left out: `src/wave/SurfZoneSimulation.test.ts`, the wave solver's long runs
  (1–2 h; the project runs it only when the solver changes). A first try ran 22 min inside it and was stopped.
- **The stability report** (`out/stability-quick.md`). Quick, on the head, two processes at once (16:45:47–17:05:38 UTC):
  26 rides, 0 regressions, 0 improvements. Both ride tables equal `baseline-quick.md` line for line. The full run and the
  runs with the switch were not made: no `src` or `scripts` line differs from the base, and the switch is not in the game
  (A3).

## 3. Phase 1: why he comes off again

### 3.1 The five re-falls are roll-overs [M]

`out/climbs-flat-T.txt`, `out/climbs-canyon-*.txt`, `out/states-*.txt`, `out/traces-refalls.txt`.

The body's place is in the board's own frame: across from the stringer (the rail is at 0.23 m), up from the board's
centre, along from mid-length (the tail is at −0.89 m). Roll is positive toward the side he climbs from.

| Case | Climb starts (hands had it for) | Body: across, up, along (m) | Deck toward him | Board under water | Roll when across, largest | Off after the lie | First lie, lie that held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Flat `standing5:reel` | 3.02 (2.22) | 0.49, −0.03, +0.17 | 14° | at the surface | 52°, 171° | 0.27 s | 4.23, 7.35 |
| Flat `standing5:both` | 1.97 (1.17) | 0.55, +0.13, −0.82 | 11° | 0.40 m | 39°, 170° | 0.68 s | 3.18, 6.42 |
| Canyon T seed 2 wave 9 | 1.95 (1.47) | 0.74, +0.28, −0.82 | −1° | 0.51 m | 44°, 176° | 0.63 s | 3.17, 6.35 |
| Canyon K seed 2 wave 12 | 0.93 (0.23) | 0.39, −0.05, −1.18 | 4° (water slope 16°) | at the surface | 4°, −174° (over the far side) | 0.97 s | 2.15, 6.65 |
| Canyon K seed 3 wave 10 | 1.18 (0.18) | 0.48, +0.04, −1.21 | 7° (water slope 15°) | at the surface | 46°, 141° | 0.07 s | 2.40, 5.15 |

- In all five the deck's normal passes 60° from the vertical before or just after the lie, and the board ends upside
  down. In four it rolls toward him. In one (K seed 2) it rolls 19° toward him, swings back and goes over the far side
  as his weight comes on.
- Each re-fall costs 2.8–4.5 s: he is released, grabs again and climbs a second time.
- The linear momentum of the pair is the same before and after each join, to the digit. Nothing is added at the join.

### 3.2 The code path that lets him go [M]

- Upside down, he hangs under the board. The water carries 0.2–0.4 of his weight there. The rest must hang from the
  deck.
- `AttachedRider.projectHold` (`AttachedRider.ts:7712`): `if (j.y < -grip) { this.limit = 'flight'; ... }`. The grip lying
  is 0.6 of his weight (`PRONE_GRIP`, `:40`). Past it the contact carries nothing.
- He then leaves his place on the deck. When the posture error passes 0.25 m (`RECOVERABLE_ERROR`, `:52`) with a limit
  acting, `finish` (`:7395`) separates him: `this.fallTest = 'posture'; this.separate(SEPARATION[this.dominantLimit()])`.
  The `flight` limit names the cause `lost board` (`SEPARATION`, `:2377`).
- All five: cause `lost board`, test `posture`, limit `flight`, 0.18–0.19 s after the contact stops carrying.
- So the release is right for what the body is doing. The fault is the roll-over before it.

### 3.3 How much roll he can bring back [M, then I]

- Lying, he levels the board by shifting across it: `PRONE_ROLL_SHIFT` × roll + `PRONE_ROLL_DAMPING` × roll rate, held
  within `PRONE_SHIFT.x` = 0.10 m (`AttachedRider.ts:7952`, `:286`, `:308–309`). The shift is full at 14° of roll.
  The balance acts through the climb too: in each of the five it is at 0.07–0.09 m by halfway and at 0.08–0.10 m at the
  lie (`out/ledger.txt`).
- His centre lies 0.19 m above the board's centre. [I] With the full shift, his weight stays on the high side of the
  board's centre line up to atan(0.10 / 0.19) = 28°. Past that, a board under water has nothing to right it.
- [M] Every climb that stayed up peaked at 33° or less on flat water (33 climbs) and 42° or less on the Canyon
  (30 climbs). Every climb that went over reached 110° or more. No climb's largest roll lies between
  (`out/peaks.txt`). Past about 45° the pair goes over.

### 3.4 What the climb does to the roll [M, I where marked]

The climb is a scripted path in the board's frame over 1.2 s (`CLIMB_TIME`): across and along over the first 55 %, rising
from 15 % (`AttachedRider.ts:7767–7775`). The pair is one rigid body in the solve while it runs. Nothing but the prone
balance keeps the board level; the hands' couple (`BoardRecovery.align`) ends at the join.

**On flat water the starting tilt decides, cleanly.** The same fall, the climb started at a different tilt by the level
gate of §4 (`out/sweep-flat.txt`, `out/climbs-flat-sweep.txt`):

| Fall, body at the join | Deck toward him at the join | Largest roll | Outcome |
| --- | --- | --- | --- |
| `standing5:reel`, 0.49–0.51 m off the stringer, board at the surface | 3.8° | 17° | held |
| | 5.6° | 26° | held |
| | 7.6° | 32° | held |
| | 14.0° (today) | 171° | over |
| `standing5:both`, 0.55–0.56 m off, board 0.17–0.40 m under | −1.9° | 20° | held |
| | 6.4° | 168° | over |
| | 8.6° | 170° | over |
| | 10.8° (today) | 170° | over |

- From beside the board the climb adds 10–30° of roll toward him on flat water: 13°, 20° and 24° in the `reel` rows, 22°
  in `both`, 24° and 30° in the two other climbs from beside that hold today.
- With 33° as the most a flat climb survived, the deck has to start within about 8° of level when the board is at the
  surface. With the board under water the margin is smaller: 6° already goes over.

**Where the push comes from** (`out/lift.txt`, `out/ledger.txt`, `out/traces-refalls.txt`, `out/traces-holds.txt`):
- [M] **The roll follows the board's lift beside his weight.** Through the across, the board's roll acceleration follows
  the board's net lift times its level distance to the side of his centre: r = 0.86–0.99 in each of the twelve flat
  climbs read, with moments up to 97 N·m. The pair shows 2–10 kg·m² of roll inertia, so such a moment swings it fast.
- [M] The same push seen from the board is the deck's load times his distance from the stringer. The board's roll ledger
  carries it as the rider's term: 5–33 N·m toward him on T seed 2 wave 9, 1–23 N·m on K seed 3 wave 10 (r = 0.66 over
  1,152 steps).
- [M] The weight comes on before he is across. In the five re-falls, at a third of the climb the body is still
  0.05–0.17 m off the stringer and the deck already carries 0.25–0.84 of his weight.
- [I] So the push is the board's own lift. The pair is rigid, his weight is at his centre, and the board pushes up 0.4–0.75 m
  to the side of it: with up to about 260 N when it is under water, and with his weight as it comes onto the deck. T seed 2
  wave 9 is the plainest case: a level deck, the board 0.51 m under, the body 0.74 m beside and 0.28 m above it; 44° by
  the time he is across.
- [M] **A start tilted away takes the same push and holds.** Flat `standing5:swim` gets the largest moment of all
  (97 N·m) and swings 47°, from 29° away from him to 18° toward him. T seed 1 wave 6 first rolls 13° away, so the push that
  follows ends at 10°. [I] There the body starts lower than the deck and floats up against it.
- [M] **On the waves something more acts.** In the Canyon climbs that hold from beside the board the roll follows the
  lift as on flat water (r = 0.69–0.97, five climbs). In the three Canyon re-falls it follows it less
  (0.45–0.54). [I] There the wave adds a push that these readings do not carry.
- [I] **What a real climb has that this one lacks.** A real swimmer's body hangs in the water on its own float while the
  hands bring the board under the chest, and the far hand holds the far rail down. Here the body is carried in the board's
  frame from the join (`RideSession.climbOn`, `RideSession.ts:747–769`; the hands let go at `:767`). Whatever tips the
  board tips him with it, and past the balance's reach his weight helps the roll.

### 3.5 Today's climbs side by side [M]

`out/today.txt` lists all 22 climbs of today's game in these runs.

| Joined from | Climbs | Went over |
| --- | --- | --- |
| Beside the deck (the body's centre past the rail) | 15 | 5 |
| Inside the rails (over the deck, or under it: §3.8) | 7 | 0 |

Counting every different climb in the runs, the arms' too (`out/peaks.txt`): from beside the deck 54 climbs,
14 went over; from inside the rails 26 climbs, 2 went over (both on K seed 2 wave 11).

- **The falls that hold on flat water** start over the deck (`standing5:swim`, 0.08 m off; `prone-fling4:reel` and
  `:both`, 0.17–0.18 m), or beside it with the deck tilted away (`prone-fling4:swim`, 0.39 m off, 3° away: 21°, held).
- **The Canyon falls that hold** are not told apart by the join. K seed 2 wave 11 starts over the deck. The others start
  beside it like the re-falls do: T seed 1 waves 6, 8, 13 (0.39–0.51 m off) and T seed 3 wave 12 (0.45 m off, 8° toward
  him) held with 17° or less; K seed 3 wave 12 (0.25 m) held with 18°.
- **Two joins that match and end apart:** K seed 3 wave 10 (0.48 m off, 7° toward, slope 15°, board at the surface)
  went over. T seed 1 wave 8 (0.39 m off, 4° toward, slope 16°, board at the surface) held with 12°.
- **A tenth of a second flips a case.** K seed 2 wave 11 holds today from a join at 1.150 s. Joined at 1.217 s (the
  `water` arm) the board went to 110° and he came off 2.4 s after lying. Joined at 1.333 s (`world`) it went over twice.
- **No single reading at the join separates the Canyon climbs** (`out/separates.txt`, a look made after the rows were
  read). On flat water the tilt toward him and the distance from the stringer each separate the roll-overs from the holds
  (0.86–0.88 on a scale where 0.5 says nothing). On the Canyon the best reading reaches 0.69.

So the registered predictions P2 and P3 (a tilt of 8° and 0.3 m off the stringer) hold on flat water and fail on the
Canyon. What the climbs share is the small room of §3.3. What fills it differs: the tilt on flat water, the board's depth
and his distance on T seed 2, the wave on the K seas.

### 3.6 Why it came with the reel [M, then I]

`out/holds.txt` follows the body beside the board from the grab to the join.

- [M] **After a standing fall with the reel in, the board is in his hand at 0.3–1.0 s, still tumbling:** pitched up to
  66°, turning at 3–6.5 rad/s. The hands right it in 0.2–2.2 s. The hold keeps his chest beside the rail and pulls it in
  only from more than 0.35 m out (`HOLD_GAP`, `BoardRecovery.ts:53`). The climb starts at the first step the gate
  passes: the deck up within 32°, the board under 1.5 rad/s, the chest in reach (`BoardRecovery.ts:146`). In 10
  of the 11 first climbs after a fall from a ride with the reel in, his centre is past the rail (0.25–0.74 m off the
  stringer). Five of the ten went over.
- [M] **Swimming to it on flat water** he reached it at 2.9 s and his own speed carried his chest over the deck while the
  hands were still righting it. The climb started from 0.08 m off the stringer and held.
- [M] **After a prone fall with the reel in** he never leaves the deck. The grab comes at 0.4 s with the chest still over
  it. Swimming after a prone fall he climbed from beside it (0.39 m off) with the deck 3° away from him, and held at 21°.
- [I] So the reel is not the cause by itself. It is how he comes to climb from beside a board that is not yet still. The
  flat table has one fall of each kind, so the link to the reel itself rests on two cases.

### 3.7 K seed 3 wave 10: the later releases are the next wave [M]

Part 4 saw this rider off again at 16.4 and 17.6 s. The first is not a re-fall after a climb: he had lain for 11.2 s when
the next wave's white water reached him at 15.3 s (the flow at the board jumps from 1.1 to 6–7 m/s, and the board rolls at
up to 400°/s). He is released at 16.32 s. The second is a climb in the same white water, released 0.33 s in as
`foot slip`. The fourth climb holds (`out/window-K-s3-w10-later.txt`, `out/climbs-canyon-K-s3.txt`).

### 3.8 What this does not show

- **The counts are small.** One fall of each kind on flat water, and 9 falls on the Canyon. The shares above
  are not rates.
- **The wave's part is not taken apart.** The board's lift explains the flat climbs. In the three Canyon re-falls the
  roll follows it only loosely (r = 0.45–0.54); the rest is not read.
- **No way onto the board in §5 was run,** but the level gate. The smoke runs behind options 4 and 5 are flat water only
  and were made before the registration.
- **The duck dive's hand-back** uses the same climb from over the deck. It was not run here.
- **The drawn climb** was not looked at.
- **Seen in passing, not looked into:** 3 of today's 22 climbs start with the body's centre inside the
  rails and 0.22–0.49 m below the board's plane (he is under a tilted board). The scripted path then takes him through
  that plane. All held. Flat `standing5:swim` is one: it takes a 97 N·m push from there.

### 3.9 The predictions (registration §3, A2)

| | Prediction | Result |
| --- | --- | --- |
| P1 | Each Canyon re-fall is a roll-over that starts in the climb, released as `lost board` by the posture test | **Held, 3 of 3** |
| P2 | At each Canyon re-fall's join the body is 0.3 m or more off the stringer and the deck 8° or more toward him | **Failed.** The distance held (0.39–0.74 m). The tilt was −1°, 4° and 7° |
| P3 | The Canyon climbs that hold start within 8° of level, tilted away, or within 0.3 m of the stringer | **Held but for one, and says nothing.** The climbs that hold meet it, but for T seed 3 wave 12 (0.45 m off, 8.1° toward him, held at 17°). The three re-falls meet it too (P2) |
| P4 | K seed 3 wave 10 may be something else (not predicted) | Its first re-fall is the same roll-over; its later releases are the next wave (§3.7) |
| P5 | The level gate passes L1 on the flat and on the Canyon | **Flat held. Canyon failed** (§4) |
| P6 | L2's first clause fails on flat `standing5:both` (+0.60 s) | **Held** |
| P7 | `rail` holds all six flat climbs | **Failed:** `standing5:both` goes over twice |

## 4. Phase 2: the switch that was tried, `?climbLevel=world|water|rail`

Built at `310cc3e1`, off by default, taken out at `749d39a4`. With it the swimmer waits to climb until the deck is within
8° of level: the world's level (`world`), the water's surface under the board (`water`), or only the rail on his side not
more than 8° down from the water's level (`rail`). Nothing else changed: no force, gain, script or contact.

### 4.1 Flat water (T and K give the same rows) [M]

`out/lines-flat.txt`.

| Fall | Today: first lie, lie that held | `world` and `water` | `rail` |
| --- | --- | --- | --- |
| `prone-fling4:swim` | 3.45, 3.45 | 3.45 (+0.00), held | 3.45, held |
| `prone-fling4:reel` | 1.65, 1.65 | 1.75 (+0.10), held | 1.65, held |
| `prone-fling4:both` | 1.65, 1.65 | 1.80 (+0.15), held | 1.65, held |
| `standing5:swim` | 5.05, 5.05 | 5.37 (+0.32), held | 5.05, held |
| `standing5:reel` | 4.23, 7.35 (over) | 4.37 (+0.13), held | 4.37, held |
| `standing5:both` | 3.18, 6.42 (over) | 3.78 (+0.60), held | 3.25, **over twice**, held at 10.43 |

- `world` and `water`: L1 6 of 6, L1b 6 of 6, L3 6 of 6. L2: the lie that holds comes 3.0 and 2.6 s sooner on the two
  re-fall cases; the first lie is 0.60 s later on `standing5:both`, which fails L2's first clause (0.5 s) as P6 said.
- `rail`: L1 5 of 6.
- **The angle** (`out/sweep-flat.txt`): `water` holds all six at 4, 6, 8, 10 and 12°. At 14° `standing5:reel` goes over;
  at 16 and 20° `standing5:both` does too. At 4 and 6° `standing5:swim`'s first lie comes 1.55 and 1.43 s later.
  `rail` holds all six only at 4 and 6°.

### 4.2 The Canyon (Big `vb`, `both`, four riders on each sea) [M]

`out/lines-canyon.txt`. Lies are first lie (against today), then the lie that held when it differs.

| Fall | Today | `world` | `water` | `rail` |
| --- | --- | --- | --- | --- |
| T seed 2 wave 9 | 3.17, **over**, 6.35 | 3.17, **over**, 6.57 | 3.17, **over**, 6.45 | 3.17, **over**, 6.35 |
| K seed 2 wave 12 | 2.15, **over**, 6.65 | 2.40, **over**, 6.32 | 3.82 (+1.67), held | 3.30 (+1.15), held |
| K seed 2 wave 11 | 2.37, held | 2.55, **over twice**, 11.00 | 2.43, **over** (off 2.4 s after the lie) | 2.37, held |
| K seed 3 wave 10 | 2.40, **over**, 5.15 | 2.58 (+0.18), held | 3.60 (+1.20), **over**, 7.67 | 3.53 (+1.13), **over**, 6.52 |
| K seed 3 wave 12 | 1.78, held | 2.03 (+0.25), held | 2.70 (+0.92), held | 1.78, held |
| T seed 1 wave 6 | 2.33, held | 2.33, held | 2.78 (+0.45), held | 2.33, held |
| T seed 1 wave 8 | 2.52, held | 2.68 (+0.17), held | 4.40 (+1.88), held | 4.23 (+1.72), held |
| T seed 1 wave 13 | 2.13, held | 2.20 (+0.07), held | 3.03 (+0.90), held | 3.03 (+0.90), held |
| T seed 3 wave 12 | 3.30, held | 3.32 (+0.02), held | 3.30, held | 3.30, held |
| K seed 1 | no fall from a ride on this sea | | | |

| | Today | `world` | `water` | `rail` |
| --- | --- | --- | --- | --- |
| Falls with a roll-over, of 9 | 3 | 3 | 3 | 2 |
| L1 (no one off within 2 s of a lie) | 6 of 9 | 6 of 9, **fail** | 7 of 9, **fail** (a third rolls over and comes off at 2.4 s) | 7 of 9, **fail** |
| L2, first lie no more than 0.5 s later | | 9 of 9 (latest +0.25 s) | 4 of 9 (latest +1.88 s) | 5 of 9 (latest +1.72 s) |
| L3, nothing new fails (rescue, leash, lost board) | | pass | pass | pass |

- **No arm passes L1.** Each has about as many roll-overs as today, on other falls.
- **T seed 2 wave 9 is untouched:** its deck is 2° from level when today's climb starts, so every arm climbs at the same
  instant.
- **Waiting moves him further out.** While he waits the hold keeps him at the gap and the hands swing the board. On K seed
  3 wave 10 he climbed today from 0.48 m off the stringer and under `water` and `rail` from 0.76 m, off a level deck, and
  went over. On K seed 2 wave 12 he climbed from 0.83 m and held at 32°.
- **Waiting moves the join onto another part of the wave.** K seed 2 wave 11 holds today and goes over under `world` and
  `water`.

### 4.3 Why Phase 2 stopped

The registration's §4 named the rule: if no arm passes L1 on the Canyon, Phase 2 stops and the options go back. A3 records
it, written after two seas and before the third was read. The gate answers the flat cases (the tilt) and not the Canyon's
(the distance, the board's depth, the wave). The other small changes tried in the smoke runs were not robust on flat water
(registration §7). What is left changes how he climbs, which is a design choice.

The switch is in the history at `310cc3e1` (`src/physics/BoardRecovery.ts` `level`, six tests). It is not in `src` now.

## 5. The options, each with its cost

None is built. The first is method; the rest are ways onto the board.

0. **A climb bench first (recommended before any of them).** Thirty or more falls from a ride per water, on flat water
   and on the Canyon, read with this round's climb rows. One case flips with 0.07 s of timing (§3.5), so a fix has to be
   judged on the share of climbs that go over. Today's share in these runs: 5 of the 10 first climbs from beside the
   board after a fall from a ride (2 of 2 on flat water, 3 of 8 on the Canyon). Cost: a harness round, no `src` line;
   the probe's rows and readers exist.
1. **Pull the board under his chest, then climb** (the smallest physical candidate). The hands bring the board under him
   until his chest is over the deck; only then does he join it. A real swimmer does this: the board weighs 2.5 kg and
   he weighs 73.
   - Today the climb asks only that the chest is within 1 m of the board (`inReach`, `BoardRecovery.ts:110`), and the
     hold keeps it 0.35 m from the board's nearest point (`HOLD_GAP`, `:53`, `:278`). The duck dive's hand-back already
     asks for more: the chest above the deck and within the rails, the deck within 0.45 m of the surface
     (`RideSession.backOver`, `RideSession.ts:698`).
   - For it: joins from inside the rails went over 2 times in 26, against 14 in
     54 from beside the deck (§3.5). In the three of today's that start above the deck the largest push is
     9–21 N·m, against 32–97 N·m from beside (`out/lift.txt`). Until the join the two are separate bodies, so the
     board's lift is in his hands and not under a rigid body.
   - Cost: the hold and the climb gate change (`BoardRecovery`). A stricter gate alone is known to wait too long: the
     2026-10-29 gate (deck within 18°, hands and chest in place) "waited 2–16 s, or never came". So the hands have to do
     the bringing, with their reaction on him, and the time to the first lie has to be benched. It does not answer the
     two roll-overs that started over the deck (K seed 2 wave 11 under `world` and `water`).
2. **A climb that comes on over the tail.** He goes to the tail and slides up along the stringer, so his weight never
   comes on beside the board. Cost: a new climb path and a new place to swim to; the drawn climb changes, which he judges
   by eye; the board pitches nose-up under a weight on the tail, which has to be measured.
3. **A two-body climb** (the fullest). The body floats on its own and the hands keep the board level under it until he is
   over it, as the duck dive's two bodies do. It answers §3.4's root: today the rider is rigid on the board from the join.
   Cost: the largest build of the list (the duck dive's was a study of its own); every climb and its drawing change. It is
   also what the duck study's open item 5 waits for before the plate law can be used for climbs.
4. **A wider or stronger lying balance while he settles.** Cost: it changes the prone balance's design. In the smoke runs
   a reach of 0.20 m held all six flat climbs and 0.15, 0.25 and 0.30 m each lost one. Not robust as tried.
5. **A slower or later weight in today's path.** In the smoke runs each later start of the rise saved one flat case and
   lost the other. Not robust as tried.
6. **The plate law for climbs.** Not tested, by the brief: it is his call (duck study, open item 5). It changes the water
   on every submerged board, so falls, holds and climbs all move.
7. **Waiting for a level deck** (this round's switch). Cures the two flat cases, first lies 0–0.6 s later. No gain on the
   Canyon and first lies up to 1.9 s later. Not recommended.
8. **Letting go sooner.** He lets go when the roll passes about 45° and not when he hangs under the board. It prevents
   nothing; it would shorten the 2.8–4.5 s a roll-over costs by an amount not measured. A rule, where the others are
   physics.

## 6. The docs this concerns

- **`docs/research/new-rider/ocean-states/INVENTORY.md` on `claude/the-record`, state 6.** Edits needed:
  1. Under **Ends**, replace "Re-fall: the climb's contact fails." with: "Re-fall: the pair rolls over during the climb
     or in the second after it. He hangs under the board, the pull passes the lying grip (`AttachedRider.ts:7712`) and
     the posture test releases him as `lost board` (`:7395`)."
  2. Under **What moves it**, add: "Through the climb the pair is one rigid body and only the prone balance levels the
     board (0.10 m of shift, full at 14° of roll); the hands' couple ends at the join. From beside the board the climb
     adds 10–30° of roll toward him on flat water. No climb that passed 42° stayed up (3.9k part 5)."
  3. Under **Found before**, add: "3.9k part 5: all five traced re-falls are roll-overs. They start beside the board
     (0.39–0.74 m off the stringer). On flat water the deck's tilt toward him at the join decides (board at the surface:
     8° holds, 14° goes over; board under water: 6° goes over). On the Canyon no reading at the join decides and a
     case flips with 0.07 s of timing. A wait for a level deck
     (`?climbLevel`, built at `claude/climb-hold` 310cc3e1, not kept) cures the flat cases only."
  4. In **§4's table, row 6**, replace "The cause is not read." with: "The cause is read (3.9k part 5): the board rolls
     over under the climb. The later releases at 16–18 s on K seed 3 are the next wave's white water, not the climb."
  5. In **§2's table, row 6** ("scripted climb"), add: "the climb rests a rigid rider beside a board that nothing holds
     level; the fix is a design choice (part 5's options)."
- **How the Surfer Moves:** not concerned. It describes the riding chain; no function it names changed.
- **`docs/research/stability/README.md` and the baselines:** not concerned. No ride, rule or baseline changed.

## 7. Files

- `REGISTRATION.md`: the registration, the smoke runs (§7) and amendments A1–A4. `jobs.txt`: the jobs.
- `tools/`: `build.sh`, `queue.py` (the runs); `climbs.py` (every climb, and the `--json` the others read), `controls.py`,
  `same.py`, `lines.py`, `sweep.py`, `today.py`, `peaks.py`, `separates.py`, `states.py`, `holds.py`, `ledger.py`,
  `lift.py`, `trace.py`, `window.py`; `make-out.sh` writes all of `out/` from the runs.
- `out/`: `controls-*.txt`; `climbs-*.txt`; `lines-*.txt`; `sweep-flat.txt`; `today.txt`; `peaks.txt`; `separates.txt`;
  `states-*.txt`; `holds.txt`; `ledger.txt`; `lift.txt`; `traces-refalls.txt`; `traces-holds.txt`;
  `window-K-s3-w10-later.txt`; `stability-quick.md`.
- `../speed-read/speed-probe.ts`: the read-only climb rows (`CLIMB_DIAG=on`).
- The runs are under `<scratch>/39k5/runs` (not committed; about 0.4 GB).
