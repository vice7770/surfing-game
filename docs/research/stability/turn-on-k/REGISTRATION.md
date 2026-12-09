# Round 3.9n, the turn on the right water from today's catch (the hand-over): registration

*The builder, surfer track, 2026-12-09, written from 17:43 UTC, before any game process of this round and before any K
row. The brief is [BRIEF.md](BRIEF.md). The design is option (C) of `docs/research/new-rider/placed-start/DESIGN.md` on
`claude/the-record` `7dd3c16b`, with the coordinator's check at its end. Tags: **[M]** measured, **[C]** read in the code,
**[I]** inferred. `<scratch>` is the session's scratch folder; the round's rows go to `<scratch>/39n/`.*

Water: Canyon B, Big, `barBreak=vb`, his address (**BASE**, as 3.9j's and 3.9l's):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
**T** is today's water (no `flowW`); **K** is the right water (`&flowW=kinematic`). Times are s after the first standing
frame (tS); the stick goes on at tS 1.0; "+x s" is x s after the stick. Every verdict about K reads **"riding on K from
T's catch"**, never K's own ride.

## 0. What is built

- **`k-probe.ts`**: 3.9l's `hip-lead/hip-probe.ts` (`d8013089`) with the hand-over and nothing else [C]:
  - **the knob** `&kFrom=start|pop|landing|stand` in a variant's address, probe-only (no game code reads it). The target
    water is the variant's own `&flowW`; with `&kFrom` and no `&flowW`, a second wrapper of T (the identity arm TT);
  - **the target** is built as 3.9g's speed probe builds its second water (`speed-read/speed-probe.ts:1055–1058`):
    `Object.create(sim)`, `config` = `{...sim.config, flowW}`, `PhysicalSurfWater.forSimulation(view, undefined, 1)`, in the
    same no-op `addReaction` shell as the base water. One per distinct `flowW`, built right after the base, only if a
    variant asks;
  - **the config check**: only a variant with `kFrom` may differ from the base in `flowW` (outside `RIDER_KEYS`). `flowW`
    without `kFrom` still stops the process;
  - **the latch**, read at the top of each of the rider's steps from the phase before the step:
    - `start`: from the placement; the prone `place` uses the target too. The twin is on K. This is native K;
    - `pop`: from the step after the pop is pressed (`popAt` set on an earlier step);
    - `landing`: from the first step that begins in `landing` (the main arm);
    - `stand`: from the first step that begins in `standing`, the step after the stand frame;
    - with `pop`, `landing` and `stand` the twin never pops, so it stays on T (the design's risk 2);
  - **the water a handed rider's step runs and reads on** (`wr`): the gauge, the cue's speed through the water, the trim's,
    `session.step`, the twin's `tw` row, and `frameRow` and `budgetRow` (with `hollowColumns` and `legWet`). The wave
    trigger reads the base water, as before. The rows emitted on the hand-over's own step read the water that step ran on;
  - **the rows**: a `kFrom` variant's `control` row carries `kFrom`; its `summary` rows carry `kFrom` and `kAt` (the
    hand-over's t from the placement; 0 for `start`, null if the rider never reached it). The `built` row prints `kFrom`
    as built once parsed (the report's build check reads it). A variant without `kFrom` gains no field.
- **Nothing else holds a water across steps** [C]: the only stored water in the session is `RideSession.bodyField`'s
  (`fieldWater`), used by the separated surfer and the duck dive, rebuilt fresh on a new water; a standing rider never
  builds it. `PhysicalSurfWater`'s own `sampleTime` and stencil cache are per instance (`BoardBody` resets the sample time
  after every step).
- **`turn-ride.ts`**: the tap (`canyon-bar-break/hold/hold-tap.ts`, unchanged) then `k-probe.ts`.
- **`tools/label.sh`**: 3.9l's with this round's arms (below) and the environment's name `R39N`.
- **`tools/kcheck.py`**: the checks C-K1 to C-K6 and Kp (§3), and the paired face (§4). Smoke-tested on saved rows only
  (3.9j's A0 as Kt, its A1 as KA0, K0's K as Ks): every item reads, and C-K1 passes on K0's own rows, as it must.
- **`jobs.txt`**: the jobs (§2), run with 3.9l's `hip-lead/tools/queue.py`, unchanged, `R39L=<scratch>/39n`.
- **Checks at this commit** [M]: `tsc` on `src` clean; `tsc` on `turn-on-k/turn-ride.ts` and `hip-lead/turn-ride.ts`
  (a scratch tsconfig with the node and WebGPU types) clean; the bundle `<scratch>/39n/bin/turn-ride.mjs` (rolldown) and
  the report's `<scratch>/39n/rep/stability-{ride,report}.mjs`. The bundle against a build of `hip-lead/turn-ride.ts`
  differs only in the hand-over's lines listed above. `git diff --stat d8013089 -- src` is empty.

## 1. The arms

All on BASE, Big `vb`, seeds 1–3, `PERIODS` 12. 3.9j's A0 and A1 rows are linked into each bench folder as today's pairs.

| arm | address after BASE | water from | what it is |
|---|---|---|---|
| T | (none) | T throughout | today's in-process; C-T1 |
| TT | `&kFrom=landing` | a second T wrapper from the landing | the identity; C-T2 |
| Ks | `&flowW=kinematic&kFrom=start` | K from the placement, twin on K | native K; C-K1 |
| Kp | `&flowW=kinematic&kFrom=pop` | K from the step after the pop | bracket: K's push and landing |
| Kt | `&flowW=kinematic&kFrom=stand` | K from the step after the stand frame | bracket: the step on a judged rider; C-K2 |
| **KA0** | `&flowW=kinematic&kFrom=landing` | K from the landing | **the main arm**, against A0 |
| **KA1** | `&reverseDip=sink-pace-compress&flowW=kinematic&kFrom=landing` | K from the landing | **his feel ride's arm**, against A1 |

`@turnFor,hold` as 3.9l's `jobs-bench.txt`: b1 and rb1 `@1,5`, b2 and rb2 `@2,6`, hw `@1,8`; scripts as 3.9j's (b1/b2 the
13 single steers, straights and twin; rb1/rb2 the 9 reversal scripts; hw his way's 6).

## 2. The jobs and the order (`jobs.txt`)

1. **b1 first, 6 processes:** per seed, the four controls (T, TT, Ks, Kp; 52 riders) in one process and the three main arms
   (Kt, KA0, KA1; 39 riders) in another. The split is the design's risk 3 (91 riders in one process is twice 3.9j's largest,
   45, and every session is kept to the end). Variants are placed at the same sea moments in every process, so pairs by
   `standSea` hold across processes (3.9j's K3).
2. **The gate** `<scratch>/39n/gate-rest` (go or skip and the reason) after C-T1, C-T2, C-K1 and C-K2 are read (§3).
3. **The rest, 9 processes:** b2 (KA0, KA1), rb1 + rb2 in one process (KA0, KA1 each), hw (KA0, KA1), seeds 1–3.
4. **The quick stability report**, alone with its 4 processes, on the round's build, against `baseline-quick.json`. The full
   report is not rerun (3.9l ran it on the same `src`: 0 regressions, 0 improvements). If `src` differs, both are run and the
   round stops to explain.
- **Budget:** at most 4 game processes of mine, no start at 8 or more on the machine (`<scratch>/39n/caps`), `ps` checked
  before each batch. Stop starting runs if the weekly all-models limit passes 99 %.

## 3. The checks (the design's §3, restated, with this round's readings)

Every paired item pairs rides by (seed, wave, script) **and** the same `standSea`; "within x" means the paired median's
magnitude is at most x. A turn counts at +x s only if standing on every frame from the stick to that time in both arms
(3.9l's `g0.py` rule).

- **C-T1** (stop if it fails): the in-process `b1/T` equals 3.9j's `b1/A0` at zero tolerance: every `f`, `o`, `w`, `b`,
  `r`, `tw`, `stand` and `summary` row, seeds 1–3, no ride in one only (`hip-lead/tools/same.py`). Aside: the `control`,
  `built`, `weights` and `done` rows (wall clock, the variant list, the knobs' keys).
- **C-T2** (stop if it fails): `b1/TT` equals `b1/T` the same way, with `kFrom` and `kAt` dropped from the summary rows
  (`same.py --drop kFrom,kAt`).
- **C-K1** (stop if it fails): `b1/Ks` stands on exactly K0's three waves of 42 (s2 w11 at t 19.3833, s2 w12 at 8.0833,
  s3 w10 at 7.95 from the placement), and its `none:straight` falls at 0.8667, 0.75 and 0.70 s, balance.
- **C-K2, the key check:** `KA0` (landing) against `Kt` (stand), A0, Compress turns (`compress:left|right`):
  - H(+0.5) within 1.5°; M's first pass of 60 N·m within 0.10 s; M (−side × `o.rRider`) within 10 N·m at +0.1, +0.2,
    +0.3, +0.4 and +0.5 s; vW within 0.3 m/s and ff within 0.05 at tS 1.0;
  - falls before tS 1.0 (every script and cause, all rides) within 2 of each other;
  - **the lowest reserve to +0.5 s within 0.05, read from the stand (tS 0) through +0.5 s after the stick (tS 1.5)**: the
    window that holds Kt's hand-over step, so a step that matters shows there. `g0.py`'s window (the stick to +0.5 s) is
    reported beside it, not gated. Registered here because the design does not name the window's start.
  - **If C-K2 fails**, the round goes on, but K is read only from tS ≥ 2: G1's H(2.5), V1 at tS 3–5, and S1 with the falls
    before tS 1.0 listed apart; G0 and G2 at +0.5 s are not reported on K. Said so in every such line.
- **C-K3, the pop-up survives:** rides of a handed arm (TT, Kp, KA0, Kt) that reached the hand-over and never stood, where
  today's arm stood on the same ride: at most 2 per arm and seed. Every one listed. Ks's are reported only.
- **C-K4** (reported): the stand on K against T at tS 0 (the `none:straight` ride of each wave): vW, ff, pitch, reserve,
  and the hand-over's lead (kAt − stand: about −0.48 s for landing, −1.2 s for pop, +1/60 s for stand).
- **C-K5** (reported): KA0's stands below 4.2 m/s, and whether they fall before tS 2.0.
- **C-K6** (reported): s2 w12 and s3 w10 (and s2 w11), Ks's own stand against KA0's stand from T's catch.
- **Kp** beside them: its stand speed and C-K3, and C-K2's items Kp − Kt.

## 4. The lines (brief §6), K against T

K arms against today's on the same bench, paired by `standSea`: **KA0 against A0 and KA1 against A1**, per stance (3.9j's
rows, linked). Readers: 3.9l's `hip-lead/tools/` unchanged (`g0.py`, `lines.py`, `turnback.py`, `regress.py`; labels by
`label.sh`) and `kcheck.py face`.

- **Agility:**
  - G0's entry read on b1 (`g0.py`): H at +0.5 and +0.75 s, the wrong-way minimum through +0.5 s, M's first pass of 60 N·m
    (and the bank, rail, M(+0.3) and reserve it prints); a read only with two thirds of the turns standing at the sample;
  - G1 (`lines.py`): Compress H(2.5) paired median ≥ 0; faster at ≥ +3° with two thirds up; no stance's median below 0;
  - G2 (`lines.py`): H and course at tS 1.5 and 2.0, per stance;
  - G3 (`turnback.py`, rb1 and rb2): the board's turn back, Compress ≥ 0.1 s sooner, no stance slower by more than 1/60 s.
- **Speed:** V1 (`lines.py`): vW and vG at tS 3, 4 and 5 on every bench, paired medians ≥ 0, with the counts standing at
  each in both arms and the base's own medians.
- **The face:** the share of the local wave height at tS 1–5 (3.9j's definition, the tap), paired on the same ride and
  stand sea time (`kcheck.py face`, this round's tap files against 3.9j's), on b1 at least, per drive and pooled.
- **Stability:** S1 (Compress balance falls on matched turns, arm ≤ base; at most 9); S2 (rides lasting on T that fall on
  K, every script; and gained); the fall side (`g0.py`: in/out, before/after the release); CLAUDE.md's rule on matched
  rides (`regress.py`, `lines.py`): lasted now falls, a balance fall 0.25 s or more sooner, the lowest reserve down by
  more than 0.10, **each ride counted once** with every condition it meets named.
- **Judged together:** agility and stability side by side; any trade said in words.
- **What the start cannot tell** (the design's §5): nothing about the catch on K (whether it catches, at what speed, where
  it stands); the first half second after the hand-over carries the step (−0.68 m/s of upward flow, about +6.5° of attack);
  on handed arms the 'wave' label tests T's wave (the twin stays on T); nothing on a bigger board or held-out seeds 4–5.

## 5. Predictions, registered before any row

**The coordinator's (brief §7), restated:**
- C-T1, C-T2 and C-K1 pass.
- C-K2: about even odds; H and vW pass; the lowest reserve and M are where it may fail.
- G1 on b1 for A0: K faster (Compress H(2.5) at least +3°, two thirds up).
- The face share is higher on K at tS 2–4.
- Speed (V1): no prediction.
- More Compress balance falls on K than on T in the first second; fewer or equal after it.

**Mine** (p is my probability):

| | Prediction | p |
|---|---|---|
| B1 | C-T1 and C-T2 pass at zero tolerance | 0.9 |
| B2 | C-K1 passes | 0.85 |
| B3 | C-K2 passes on every item (fails, if it does, first on the reserve from the stand, then M at +0.1–0.3 s) | 0.45 |
| B4 | C-K3 passes (at most 2 separations per arm and seed) | 0.8 |
| B5 | G1 on b1, KA0 against A0: Compress H(2.5) paired median ≥ +3° with two thirds up | 0.5 |
| B6 | G1's Compress median ≥ 0 on b1 and b2 for both KA0 and KA1 | 0.7 |
| B7 | The face share on b1 (pooled drives) is higher on K at tS 2, 3 and 4 | 0.6 |
| B8 | V1: vW paired medians ≥ 0 at tS 3–5 on every bench for KA0 (the wave gives speed after the catch) | 0.3 |
| B9 | V1 on b1 at tS 3: vW lower on K (the line stays higher, less height spent), and the gap closes by tS 5 | 0.5 |
| B10 | S1 (a) fails on b1 for KA0 (more Compress balance falls on K) | 0.55 |
| B11 | G3: Compress turns back 0.1 s or more sooner on K on rb1 (KA1 against A1) | 0.35 |
| B12 | The rides lost on K (S2) outnumber the rides gained on b1 | 0.6 |

## 6. Rules kept

No `src` change, no address switch, no added force; no PR, no merge. Only this round's paths are staged. Raw rows stay in
`<scratch>/39n/`. Python runs with `-I`.
