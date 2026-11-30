# 3.7c: the same reflex, with agility required

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-30. Branch `claude/reflex-turn`, from `claude/reflex`
`5ea4b5fc` (3.7b closed). The work order is the coordinator's message of about 17:10 UTC (its clock; 17:03 UTC here),
quoted in §0.1; everything not named there is 3.7b's (`../reflex/README.md` §0, amendments 1–3, and `../reflex/BRIEF.md`).*

## 0. Pre-registration (committed before any 3.7c search number exists)

### 0.1 Why, and what changes

**3.7b's fold A** met its registered promise line on seed 3 (0 balance falls of 8, no lasting ride lost) by refusing the
turn: H by tS 2.5 −3.8° to 7.7° on the rides it kept up, a paired median −10.4° (in sample −16.5°), its lean part −42° at
tS 1.8 against the stick. The coordinator stopped 3.7b: that fails Vicente's objective ("dont forget the main objective
is more stability and agility for the surfer") and rule 10 ("His stick says where and how hard to turn; a planner may
decide how the body leans and twists to make that turn"); "the fault is my brief's: its score and promise line did not
require the turn".

**Changed, and only these:** the score (§0.2), rule 10's bound on the lean channel (§0.3), the promise line (§0.4).
**Kept from 3.7b:** the six channels and the 48-value form (amendment 1), the six inputs and their scaling rule, the
window, the folds (A trains on seeds 1 and 2 and is tested on seed 3; B on 1 and 3, tested on 2; C on 2 and 3, tested on
1) and their processes, CMA-ES with λ 16, σ₀ 0.3 and 40 generations (3.7b's amendment 3; no new pilot pause), the
generator seeds (A 1, B 2, C 3), the machinery (amendment 2), the fresh tests, the controls and the decision (rule 9's
first three lines on the 36 turns out of sample). `src` is 3.7b's (`git diff e0947722 -- src` is amendment 1's hook
only); the report and bench bundles are byte-identical to 3.7b's, so 3.7b's start controls stand (quick 26 of 26, the
byte check at the reference); the full report runs before the hand-back.

### 0.2 The score (`scoreTurn` in `search.ts`; `score.py` the same in Python)

For each case, **the turn it asks for**, Hreq: today's H by tS 2.5 where today is up at tS 2.5 (3.6j's label); else
half of the case's target (tall's H on that wave, or tall's Big median 35.36°; `coordinator-cases.json`).

| the ride | score |
| --- | --- |
| never stood | −1 |
| falls at tS T (any cause) | 100 T + R (3.6x's tier, unchanged) |
| lasts, and H ≥ Hreq (q = 1) | 3.6x's lasting tier: 4000 + H + 0.001 R if V ≥ the case's guard, else 2000 + H + 0.001 R |
| lasts, with q = clamp(H / Hreq, 0, 1) < 1 | 100 (1 + 4q) + R: **as a fall at tS 1 + 4q** |

**Why.** A ride scores fully only if it lasts *and* turns at least as far as today does (or, where today falls before
tS 2.5, half as far as standing tall). Between, partial credit: the share of the turn made counts as the share of the hold
survived, from the stick (tS 1) to the hold (tS 5). **A ride that lasts but does not turn (q = 0) scores 100 + R ≤ 101,
as a fall at the stick, below today's ride on every case** (today's lowest score on any of the 36 is 123.3, the wave fall
of s3 w10 at tS 1.23). A ride that turns as today and lasts scores above any fall, as in 3.6x.

**Checked on 3.7b's fold A rows (already read; `score.py`, `results/check-37b-A.txt`):**
- on fold A's 24 training rides (its search rides), today's game scores **17,431** and 3.7b's reflex **5,816** (the reflex
  below today on 13 of 24 cases, among them all three rides that last today);
- on seed 3's 12 fresh test rides, today **5,828**, 3.7b's reflex **2,154** (below today on 7 of 12; s3 w3 left 2,011
  → 100, its H −0.8° against 10.6°).
So under this score today's game outscores 3.7b's stable-by-not-turning reflex, in sample and out.

### 0.3 Rule 10's bound on the lean channel (`RX_LEAN_FLOOR` in `search.ts`)

While the stick is held (|steer| > the deadband 0.05), the lean part may take the total lean asked toward the steer no
lower than **70 %** of the stick's own ask: part_lean ≥ min(0, −0.3 · s · leanAsked) (s the side latched at the stick;
`leanAsked` the rider's own ask, eased as today). Applied after the channel's own clamp, before the rider's clamps (which
bind the total's upper side as before). So the reflex may shape the lean (more of it, or up to 30 % less) but not cancel
the stick; after the release there is no floor (the stick asks nothing). The `min(0, …)` keeps a zero reflex exactly
today's (control 5). The reflex counts the ticks on which the floor binds (`leanFloor`). The other channels are as 3.7b's.

### 0.4 The promise line (fold A, the pilot fold, on its held-out seed 3)

All three of rule 9's first lines on seed 3's 12 fresh test rides: **balance falls ≤ 4** (half of today's 8), **the
paired heading change by tS 2.5 a median ≥ 0** (over the rides up at tS 2.5 in both; no pair fails it), and **no ride
that lasts today falls** (s3 w3 left and right). If fold A meets it, folds B and C run; if not, stop: "not with this
reflex".

### 0.5 Predictions (before any 3.7c search number; low confidence)

1. The controls hold (p 0.9): the machinery is 3.7b's.
2. In sample, fold A keeps 3 lasting rides turning and makes 3–5 of the 11 training balance falls last with the turn
   (the late ones: s1 w6, s1 w11 left, s2 w6 left, s2 w15 left); the early falls stay or last only partly turned.
3. **The promise line: p 0.15.** Line 2 (median ≥ 0 over few pairs) p 0.45; line 1 (≤ 4 of 8 on seed 3, whose falls are
   early) p 0.25; line 3 p 0.6.
4. The decision "A reflex carries" p 0.05.
5. The lean floor binds on a fifth or more of the stick's ticks.

### 0.6 Amendment 1 (2026-11-30, about 19:30 UTC; machinery only): at most 4 processes

The coordinator's message: from 19:30 UTC this round uses at most 4 game processes and keeps fewer than 8 machine-wide; a
physics round (3.8a, `claude/lower-stance`) runs beside it with the other 4 and has priority. Fold A's six search
processes (started 17:07, before the message) finish as they are; everything after runs within 4: `run.sh` starts a
process only while this round has fewer than 4 and the machine fewer than 7 (so at most 7 after the start); the full
report (3 jobs) only while this round has at most 1 and the machine at most 4. **Folds B and C, if they run, use 4
processes:** seed 1 (B) all six waves in one process, seed 2 (C) all six in one, seed 3 (B and C) in two of three waves
each (`folds.sh BC`), so a generation takes about 10 min instead of 7. No rule, score, line or setting changes.

## 1. The controls

- **Machinery (3.7b's):** fold A's pass `rec` 24 controls frame-identical to 3.6j's off rows, its 24 zero reflexes as the
  controls with every part 0 (the lean floor's `min(0, …)` keeps them today's), every generation's controls identical to
  pass `rec`'s (960 of 960; 1,008 of 1,008 in all, `results/fold-ident-A.txt`); the six processes asked the same 640
  candidates with the same summed scores (0 disagreements); the probe's `scoreTurn` equals `score.py` on every ride row
  checked (320 of 320 at generation 0).
- **The fresh tests:** the three no-plan controls of each of seed 3's six processes frame-identical to 3.6j (18 of 18), and
  Compress straight with the reflex frame-identical to 3.6j's straight ride, the reflex never ticking (6 of 6;
  `results/ident-A.txt`). **Control 4:** the reflex fresh on s2 w5 is frame-identical to its search rides (2 of 2,
  `results/replay-A.txt`).
- **The build:** `src` is 3.7b's (`git diff e0947722 -- src` is 3.7b amendment 1's hook only), `npx tsc -b` clean; the
  report, ride and bench bundles are 3.7b's (`results/bundles-sha1.txt`); the full report is §4.

## 2. Fold A, the pilot fold (trained on seeds 1 and 2; 17:07–19:47 UTC; `results/train-A.txt`)

*Input: as 3.7b §3.1 with 3.7c's score and lean floor; λ 16, σ₀ 0.3, 40 generations, generator seed 1; the 24 training
turns in six processes. H toward the steer, tS 1.0 → 2.5, world frame.*

- **The search:** the best summed score at generation 0 / 9 / 19 / 29 / 39: 17,666 / 21,672 / 29,247 / 29,247 / 32,607
  (σ 0.284 → 0.174). **Fold A's reflex:** generation 32, candidate 12 (`results/best-A.json`).
- **In sample** (its 24 search rides): balance falls **5** (today 11), lasting rides lost **0** (9 last, today 3), the
  paired H median **−1.4°** over 11 pairs (5 up, 6 down). Unlike 3.7b's it turns: s1 w9 left and right, which fall at tS
  1.55 and 1.95 today, last with 19.2° and 19.2°; s2 w15 right 14.2 → 20.3°; s2 w6 right 23.0 → 28.9°; s1 w11 right 25.5
  → 27.7°; but s2 w6 left 48.5 → 28.9° and s1 w11 left 52.8 → 28.1° (and falls at 4.82).
- **Its values** (`rx.py compare`; knots tS 1.4 / 1.8 / 2.2 / 2.6, toward the steer): the lean part +27°, +8°, +11°, −16°
  (more lean at the entry, less at the end); the twist's command part +64, +4, +53, +29 N·m; the depth part +0.10,
  +0.04, −0.09, −0.07 m (deeper at the entry, then up); the fore-aft part +0.70, −0.32, −0.71, −0.20 of the trim's range
  (forward at the entry, then back over the tail).
- **Under 3.7c's score** (`results/score-37c-A.txt`): the reflex scores 32,607 on the training rides against today's
  17,431, and 14,119 on seed 3 against 5,828.

## 3. The test: seed 3, fresh (19:47–20:12 UTC; `results/test-A.txt`)

| case | today | fold A's reflex | H today → reflex |
| --- | --- | --- | --- |
| s3 w3 left | lasts | lasts | 10.6 → 5.8 |
| s3 w3 right | lasts | lasts | 15.8 → 12.4 |
| s3 w6 left | balance at 2.65 | lasts | 22.4 → 1.8 |
| s3 w6 right | balance at 2.65 | lasts | 5.5 → −0.1 |
| s3 w7 left | balance at 1.83 | lasts | - → 18.5 |
| s3 w7 right | balance at 1.55 | balance at 3.22 | - → 13.2 |
| s3 w9 left | balance at 1.55 | lasts | - → 22.3 |
| s3 w9 right | balance at 1.83 | lasts | - → 23.0 |
| s3 w10 left | wave at 1.23 | wave at 1.10 | - |
| s3 w10 right | wave at 1.23 | wave at 1.23 | - |
| s3 w13 left | balance at 1.58 | balance at 2.80 | - → 27.6 |
| s3 w13 right | balance at 1.90 | balance at 2.52 | - → 24.6 |

**The registered promise line is not met:**
1. balance falls **3** (line ≤ 4; today 8): passes;
2. the paired H median **−5.2°** over the **4** pairs up at tS 2.5 in both (s3 w3 left and right, s3 w6 left and right),
   all 4 down: **fails**;
3. no lasting ride lost (s3 w3 left and right last): passes.

**The decision (registered): stop, "not with this reflex".** Folds B and C are not run.

**What the line leaves out** (beside, deciding nothing): today's six balance falls before tS 2.5 on seed 3 (w7, w9 and
w13, both sides) are all up at tS 2.5 under the reflex and turning 13.2–27.6°; three of them last (w7 left, w9 left and
right) and three fall later (w7 right 1.55 → 3.22 s, w13 left 1.58 → 2.80 s, w13 right 1.90 → 2.52 s). Line 2 counts
only the four rides today keeps up to tS 2.5, and on all four the reflex turns less than today (by 3.4–20.6°). The lean
floor binds on 6.9 % of the test windows' ticks; the rider's clamp on the total lean on 16.8 %; the reflex's own channel
clamps on 2.7 % (lean) and 11.8 % (fore-aft); the leg's rest sits at a stop on 36 % of the ticks the depth part acts.

**The test wave (beside;** fold A's reflex, 3.6y's test-wave drive, the report's own `measure`; `results/tw-A-rides.jsonl`**):**
all four still fall by balance: catch left 3.65 → 3.53 s, catch right 3.10 → 3.50 s, ride left 1.70 → 3.80 s, ride right
1.48 → 1.82 s.

## 4. The full report before the hand-back

`--mode full --jobs 3`, 20:12–20:55 UTC (43.3 min, beside 3.8a's processes; amendment 1's hook present, no plan): exit 0,
0 regressions, 0 improvements, **227 of 227 ride lines identical** to `baseline-full.json` (`results/full-same.txt`).

## 5. For Vicente

- **What we tried.** The same learned reflex as this morning's round (small corrections during the turn on the ankle,
  the lean and twist, and your centre of gravity: the legs' depth and the hips' fore-aft), but now it only counts as good
  if the board also turns as far as today's, and it may never cut your stick's lean by more than 30 %.
- **What it does:** it now turns. On the waves it never trained on, the bot Compress turns that fall early today (within
  0.5–0.9 s of your stick) stay up and turn 13–28° in the first 1.5 s; three of them last the whole ride, and the other
  three fall 0.6–1.7 s later than today. Balance falls go from 8 to 3 on those waves, and the two rides that last today
  still last.
- **Why it still fails the bar:** the bar compares the turn only on the rides that are up 1.5 s after the stick in both
  today's game and the new one. There are four of those, and the reflex turns all four less than today (5.8° against
  10.6°, 12.4 against 15.8, 1.8 against 22.4, and about 0 against 5.5). So it trades agility for stability on the turns
  that already work, and it is stopped as registered. Nothing in your game changed.

## 6. Findings for the coordinator

1. **"Not with this reflex"** (§3): fold A on seed 3, fresh: balance falls 3 (≤ 4, passes), paired H median −5.2° over 4
   pairs, all down (fails), no lasting ride lost (passes). Folds B and C not run.
2. **The required turn changed what was learned** (against 3.7b): the lean part now leans *into* the turn at the entry
   (+27° at tS 1.4) and the floor binds on only 7 % of the ticks; in sample 5 balance falls of 11 and a paired median
   −1.4° (5 up, 6 down), against 3.7b's 2 and −16.5°.
3. **The trade moved, not vanished:** today's early falls are now up and turning (six of six on seed 3 at tS 2.5, 13–28°),
   but the rides today already makes (s3 w3, s3 w6) turn less. Line 2's pairing sees only the latter. The score
   (partial credit 100 (1 + 4q) far below the lasting tier) rewards making a fall last with any turn more than keeping
   today's full turn on a ride that lasts at q just under 1; a line-2-shaped score would have to weigh the pairs.
4. **The test wave (beside):** all four still fall; ride left 1.70 → 3.80 s, catch right 3.10 → 3.50 s, ride right
   1.48 → 1.82 s, catch left 3.65 → 3.53 s.
5. **The machinery and controls** all hold (§1), within 4 processes from 19:30 UTC (amendment 1).

## 7. Predictions (§0.5) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold (p 0.9) | **right** |
| 2 | in sample 3 lasting rides kept, 3–5 of 11 falls made to last with the turn | **right in kind**: 3 kept, 6 of 11 balance falls made to last (s1 w5 and s1 w6 right, s1 w11 left and s2 w10 left still fall), the paired median −1.4° |
| 3 | promise line p 0.15; line 2 p 0.45, line 1 p 0.25, line 3 p 0.6 | **not met**: line 1 and line 3 pass, line 2 fails |
| 4 | "A reflex carries" p 0.05 | stopped at stage 1 |
| 5 | the lean floor binds on a fifth or more of the stick's ticks | **wrong**: 6.9 % of the window's ticks |

## 8. Edits How the Surfer Moves needs (for the coordinator; not made here)

Under option D / "a learned reflex", after 3.7b's line: "3.7c, the same reflex with the turn required (a ride that
lasts without turning scores below today's; the lean kept at 70 % of the stick's ask): on seed 3 it keeps 5 of today's 8
balance falls up longer and turning (3 falls left, none lost), but turns the four rides today already makes less (paired
−5.2°), so it fails rule 9's second line." No `src` change beyond 3.7b's amendment 1 hook.

## 9. What is not done

- Folds B and C (stage 2) and so the 36-turn lines: stopped by the registered promise line.
- 3.7b's own folds B and C were stopped by the coordinator (they count for nothing).
- No exploratory score or chooser was tried after the stop; §6.3 is a reading, not a test.

## 10. Where everything is

- **This folder** (`claude/reflex-turn`): `README.md`; `search.ts` (3.7b's probe with `scoreTurn` and `RX_LEAN_FLOOR`),
  `score.py`, `rx.py`, `restore.ts`, `ident.py`, `twident.py`; `run.sh`, `folds.sh`, `tests.sh`, `tw.sh`, `full.sh`,
  `controls.sh`, `autoA.sh`, `autoBC.sh`; `results/` (`check-37b-A.txt`, `score-37c-A.txt`, `train-A.txt`, `best-A.json`,
  `test-A.txt`, `ident-A.txt`, `fold-ident-A.txt`, `replay-A.txt`, `tw-A-rides.jsonl`, `bundles-sha1.txt`, the cases).
- **3.7b** is `../reflex/` on `claude/reflex` (closed, `5ea4b5fc`).
- **Raw rows** (`<scratch>/37c/`): `fA/` (six processes, `best-A.json`), `testA/`, `tw/`, `twm/`, `full/`, `runs.log`.

## 11. The coordinator's review of 3.7b and 3.7c (Claude Opus 5.5, 2026-11-30, about 21:00 UTC)

*Checked with my own code, from the raw rows (`<scratch>/review36y/p5.py`, on my 3.6y reader `p3.py`). It reads
fold A's fresh test on seed 3 (`<scratch>/37c/testA/`, ride tags `A@compress:<side>`), paired with 3.6j's labels and
my cases table. H is the board's heading change toward the steer, tS 1.0 → 2.5 (world frame).*

### Confirmed

- **3.7c, fold A on seed 3, fresh:**
  - 3 balance falls of the 10 cases the wave does not take (today 8): s3 w13 left at 2.80, s3 w13 right at 2.52 and
    s3 w7 right at 3.22;
  - no lasting ride is lost;
  - the paired heading median is −5.19° over 4 pairs, all down.
- **The decision holds: "not with this reflex".** The promise line fails line 2.
- **3.7b's closing** is as reported. I checked its fold A test earlier this evening; its pick stays up by refusing the
  turn.

### Added by the coordinator

1. **3.7c's reflex does two different things.**
   - **On the rides that fall early today, it rescues them with a real turn:**

     | ride | with the reflex |
     | --- | --- |
     | s3 w7 left | lasts, 18.5° |
     | s3 w9 left | lasts, 22.3° |
     | s3 w9 right | lasts, 23.0° |
     | s3 w13 left | falls later, 27.6° |
     | s3 w13 right | falls later, 24.6° |
     | s3 w7 right | falls later, 13.2° |

   - **On the rides that already turn today, it turns less.** On s3 w3, left goes 10.6 → 5.8° and right 15.8 → 12.4°.
     On s3 w6 it keeps both up, but at about 0°.
   - Line 2 pairs only rides up at tS 2.5 in both runs, so it sees only the second effect, as registered.
2. **So it trades agility on the good rides for stability on the bad ones.** That is still not "more stability and
   agility", his objective.
3. **Its place.** In Vicente's words, the reflex's moves are "more for realism and physics help", not the fix. The main
   line is 3.8a, the physics of why a lower stance falls more. No further reflex round starts unless 3.8a's physics fix
   needs one.

### Verdict

**3.7b: closed after stage 1. 3.7c: "not with this reflex", as registered.** Nothing is served. The `src` change (the
hook's two posture channels) is probe-only and inert when off, so the game is unchanged: 227 of 227 identical.
