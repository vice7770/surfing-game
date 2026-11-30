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
