# 3.9v: the sharp turn that holds (balance with Compress): work order

**Written by** the coordinator (Claude, surfer track), 2026-12-13, about 19:15 UTC.

## The owner's words

- **Rule 20** (2026-12-13, about 18:51 and 18:54 UTC): "I just want the surf balance work, it should be the priority
  for you. nothing else should be worked on", then "not just balance, the sharp turn and the work you have been doing is
  the priority. Balance with compress turns, speed loss. This needs to be solved and tested by you and me".
- **Then, in the coordinator's session**, after seeing 3.9u's closing picture: "I really like what you do here, the
  image really illustrates why the direction it needs to go. What is the nextdirection?"
- **The direction this round serves.** 3.9u showed that speed is kept only in the part of the wave that pushes, 2–6 m
  ahead of the crest. A real surfer turns back into that part with quick, sharp turns. Today's rider cannot.
  - The sharp turn falls at speed.
  - It also comes round late.
- **This round makes the sharp turn hold.** Making it come round sooner is the next round. Holding comes first because
  the faster turns in the record fell more (3.6u, 3.8d–g, 3.9s).

## Model, start and bench

- **Model and effort: Fable at xhigh** (rule 19). The cause is open, and a wrong cause sends the fix the wrong way, as
  in 3.6m–3.6w.
- **Branch `claude/carve-falls`,** made from his build `e95c2659` (`claude/ride-look-legs`).
  - His build's riding physics equal 8f7c26f4's: the difference outside `src/scene` is only `src/main.ts` wiring.
  - So 3.9u's rows stand for his ride.
  - `main` differs in physics and lacks his ride switches. Do not bench on it.
- **His address of today:** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth`
- **The bench:**
  - The Canyon, Big waves on `vb`, seeds 1–5, as 3.9u ran it.
  - The probe is 3.9u's `docs/research/stability/after-turn/turn-probe.ts` (on `claude/turn-speed`); copy it here.
  - Every drive that measures falls rides his way:
    - Compress held from 0.1–0.3 s after the stand;
    - trim forward at the stand, released once moving;
    - the stick centred after turns.
- **Processes:** Node probes under `nice -n 15`, at most 4 at once. No browser, no dev server, and nothing on port 5193.

## What the coordinator found (first sort of 3.9u's rows)

The readers and their output are in this folder: [falls_classify.py](falls_classify.py), [falls_when.py](falls_when.py),
[first-sort.txt](first-sort.txt).
- **The raw rows** are at `<scratch>/39u/runs/p1/{T1,T2,TA}/big_s{1-5}.jsonl`. The coordinator gives you the full
  path. Do not copy them into the repository.
- **The classes** (fall time is from the stand; v0 is the speed through the water 0.25 s before the fall):
  - early: t < 2 s;
  - turn: the stick is on, or was released within 1 s;
  - slow: v0 < 4 m/s;
  - mid: 4–6 m/s;
  - fast: 6 m/s or more.

| ride (stands) | early | turn | slow | mid | fast | still riding at 8 s |
|---|---|---|---|---|---|---|
| straight, `hisway` (30) | 7 | 0 | 18 | 0 | 0 | 5 |
| quick sharp turn, 1 s at full lock, T1 left + right (60) | 15 | 12 | 24 | 2 | 0 | 7 |
| held sharp turn, 2 s at full lock, T2 left + right (60) | 15 | 24 | 8 | 7 | 3 | 3 |
| turn and reverse, `rev` + `revR` (60) | 15 | 14 | 25 | 1 | 1 | 4 |

- **The sharp turn at speed is this round's target.**
  - The counts at v0 of 6 m/s or more:
    - T2: 21 of 60 (20 while the stick is on);
    - T1: 11 of 60;
    - the reverse turn: 12 of 60.
  - The speed 0.25 s before the fall is 9–12 m/s (p50 by drive). The rail is at 35–43° on T1 and T2, and 21–32° on the
    reverse turn.
  - **T1's falls come 0.25–0.4 s after the stick centres** (p50 by side), at the turn's deepest rail. The apex comes up
    to 0.5 s after the release.
  - **The nearest limit over the last 0.25 s** (the `lim` field) on the 32 T1 and T2 falls at speed: **the knees on 25**
    and the capture margin on 7. The fall test is `capture` on 86 of all 93 turn falls.
  - *Read with care:* the nearest limit is not yet the cause. Ranking the cause is your phase 1.
- **The stand: 7–8 of 30 on every drive.** They are the same waves on every drive.
  - On `hisway` all 7 stand slowly, at 1.42–4.62 m/s.
  - On 4 of the 7 the board has rolled to 58–105° of rail at the fall. The capture margin is the nearest limit.
  - Two of the 7 stand at 1.4 and 2.5 m/s, on a board that is hardly moving.
- **The stall at the end: 18 of 30 on the straight ride.** Over every drive's 75 such falls the p50 is 2.7 m/s, with 68°
  of rail. It comes from the speed loss that 3.9u measured, and it is not this round's.
- **The legs in the code** (`src/physics/standingBody.ts`):
  - `KNEE_TORQUE` = 300 N·m per knee (line 33), marked "the design's about 300 per leg, provisional".
  - `kneeStrength` (lines 114–122) gives standing tall 3.0 body weights, the pumping crouch 2.25, Compress 2.1 and the
    tuck 1.9.
  - Past that, "the knees yield and spend their travel" (§1, lines 21–23).

## The question

Why does the rider fall at the deepest point of a sharp turn at 9–12 m/s in Compress? What physically sound change lets
that turn hold without a slower turn or more speed lost?

## Phase 1: measurement only (runs now; his build untouched)

1. **Check the coordinator's sort** with your own reader of the raw rows, and correct it where it is wrong.
2. **At the apex of every sharp turn,** fallen and held, measure:
   - the legs' push along the leg, in body weights, against `kneeStrength` at that depth;
   - when the knees' reserve reaches zero, against when the capture margin goes;
   - the turn's radius and the board's sideways acceleration;
   - the rail, the slip, and the speed through the water;
   - the body's lean against the board's.

   Then set the fallen turns beside the held ones.
3. **Rank the causes with counterfactual arms inside the solve.**
   - The arms are probe-only, off by default, and shown to be inert.
   - Each arm should be one that, if it holds the turn, is itself a candidate fix.
   - Suspects from the record and the rows:
     - **The legs' strength at depth:**
       - the 300 N·m cap, and what the model does past it (the yield and the travel);
       - whether a yielding (lengthening) leg holds more than the static cap: the force–velocity relation, eccentric
         strength, and the hips' share of a deep leg push. Literature with sources.
     - **The balance's picture at 9–12 m/s.** The plant is locked at 5–8 m/s.
       - 3.9q phase 4 found that at 11–13 m/s it is the 9 m/s board, more than 15 % off.
       - Phase 5's measured rows saved first turns but slowed every turn.
       - Read those; do not repeat them.
     - **The board's grip at the apex.** A tighter turn than a real board makes at that rail and speed means more load.
     - **Anything else the rows point to.**
   - **Each arm reports:**
     - falls by class and by drive;
     - the turn's numbers: the heading at +0.5, +1 and +1.5 s after the stick, and the peak yaw rate;
     - the speed through the water 1 s and 2 s after the turn;
     - the lowest reserve.
4. **The stand: a short read, no arms.** How many of the early falls come on a board too slow to carry rider and board at
   that depth, and how many on a board that is riding?
5. **Literature.** Real surfers' leg loads in turns, if any is published, and leg extension strength at depth (static
   and yielding), each with its source. Mark every number [M] measured, [C] computed or [L] literature.

**Checkpoint.** A README in this folder gives:
- the numbers;
- the ranking;
- one to three candidate fixes, each with its predicted falls, turn and speed, and its cost.

**Stop there and hand back.** Nothing is built in phase 1.

## Phase 2: only after the checkpoint and his word

- **Before any build,** register the pass lines with the coordinator. The coordinator sends them for approval.
  - Falls in the sharp turn at speed drop clearly, by at least a third.
  - The turn is no slower and the speed kept is no lower, within the noise.
  - There are no more stand falls and no more stalls.
  - The stability report has no unexplained regression (CLAUDE.md's rules).
- **Build the chosen fix behind an off-by-default switch.**
  - Run the quick `npm run report:stability` after each `src` change, and the full one before review.
- **The coordinator serves it on 5193, on his build, at his word,** for him to ride.

## Closed: do not reopen (his rulings)

- **The pivot** (3.9r, 3.9s).
- **The held line** (3.9t), closed for good.
- **The first turn's "Stop here"** (3.9s, 2026-12-12):
  - no round on the first turn's timing;
  - no round on the face's slope in the balance;
  - no round on the release as standing a leaned rider back up.
  - T1's falls just after the stick centres are measured here as the turn's load at its apex. Whether a fix may aim at
    them is asked of him now; until his answer, report them but aim no fix at the stand-up after the release.
- **The ankle tests** (ended by his ruling of 2026-12-11, 11:05) and P2.
- **Lowering a right drag.**
- **The friction:** `deckHollow=dry` answered it.
- **Reopened by rule 20:** the turn and the speed lost through it (3.9u's close).

## Read first (prior attempts)

- **3.6t–3.6w** (card B: the calm board, the measured slip). In 3.6w, on a quarter to a third of the falls after the turn,
  "the bot's knees have nothing left at the moment you let go".
- **3.8a** ruled out the knees' strength and stroke, for "lower falls more" on the test wave (2026-11-30). Check
  whether that holds at 9–12 m/s on the Canyon.
- **3.9j's entry study** (2026-12-09).
- **3.9q:**
  - phase 1: the up turn pressed at 10.7 m/s or more falls 20 of 21; the rail lags a fast lean;
  - phases 2–5: `?upTurn`, `railCap` and the measured rows;
  - phase 6: the face's grip is half the picture's.
- **3.9s** (the ankle's lag; found, then closed).
- **3.9u's README** on `claude/turn-speed`: the turn's pace, the price of the rail, and the place on the wave.
- **The pump rounds:** "the knee limit cannot end a ride; the next drop does".
- **`standingBody.ts` §1** and the pitch model (`docs/research/new-rider/3.1/pitchModel.ts`).
- **Where:** the consult log is `docs/research/new-rider/3.5/consult-codex-2026-11-18.md` on `claude/the-record`.
  How the Surfer Moves is `docs/research/new-rider/how-the-surfer-moves.html` on `claude/ride-everything`.

## Rules

- **Probe hands act inside the solve, never through `applyImpulse`.**
- **No `src` change in phase 1** except probe-only hooks behind off-by-default switches.
  - Show them inert: the quick stability report identical to its baseline.
  - The stability report is required whenever `src` changes.
- **Never write inside `.claude/worktrees/`.** Work in this worktree only.
- **Run Python with `-I`.**
- **Commits:**
  - Stage only your own paths. Never `git add -A`, never node_modules, never a bare `git stash`.
  - End each with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
  - Before each commit, run the privacy grep the coordinator gives you on the staged text. It must find nothing.
  - Committed text holds no local paths: write `<scratch>`.
- **Push** with `git push origin "HEAD:refs/heads/claude/carve-falls"`, and verify with `git ls-remote`.
- **Living docs.** Do not edit docs on other branches. List the How the Surfer Moves edits your findings need in the
  hand-back.
- **Run time.** Run long benches in the background, and report the wall time and processes used.
