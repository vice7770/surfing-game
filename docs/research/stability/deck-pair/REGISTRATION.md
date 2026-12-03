# 3.9c registration: the deck dry, and the deck dry with the support on the hull, measured in the game

*The builder (Claude Opus 5.5), surfer track, written from 23:57 UTC on 2026-12-03, before any game process of this round and
before any row it judges exists. Branch `claude/deck-pair` from `claude/speed-read` `63d3d1e1` + the brief (`0ccdb2d2`).
A measurement: both switches exist; no game code changes (`git diff 472bfeeb -- src scripts` is empty, checked at 23:54).*

**Read before writing this:** the brief; 3.9a's README with the coordinator's §13, its registration, `speed-probe.ts` header,
`tools/` (`budget.py`, `rows.py`, `q3.py`, `queue.py`, `same.py`, `check.py`); the advisor's consult-log row (`6e739c74`) and
its lab (`<scratch>/advisor-fric/fric-lab.ts`, the first rows of `out.jsonl`); 3.8j's README §1–§6 (`claude/dry-legs`);
`hullForces.ts` `patchForce` (the friction line, the 3.3d block and its `(1 − deck)` gate) and `BoardBody.ts` (`deckWet`,
`placeHollow`); 3.8v's registration, `jobs.txt`, `read_all.sh` and tools (`bench.py`, `label.sh`, `label_py.py`,
`controls.sh`, `same.py`, `hisway.py`, `rdesign.py`, `quickcmp.py`); the handoff's rules 5 and 9 with ruling 4. **Rows seen:**
none of this round. Of earlier rounds only the first `s` and `control` rows of 3.9a's `b1/N/big_s1.jsonl` (the format) and
the first row of 3.8j's `full-dry/rides.jsonl`.

## 1. The arms

His address with the braced legs (3.9a's N, 3.8u's A0):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

| arm | added | what it changes |
| --- | --- | --- |
| **A0** | nothing | today: the deck under the flat surface line counts wet (friction over bottom + deck); the slab's support vertical |
| **D** | `&deckHollow=dry` | 3.8j's dry legs: the deck in the open hollow (and behind the tail's air path) is dry, so its friction and deck-face pressure go; the support stays vertical |
| **DH** | `&deckHollow=dry&buoyFrame=hull` | D, plus 3.3d's support turned onto the hull's normal where the deck is dry and the patch planes (`(1 − deck) × F_d²/(1 + F_d²)`) |

**The probe:** 3.9a's `speed-probe.ts`, unchanged, bundled from this branch (`tools/build.sh`, built from `0ccdb2d2` at
23:54:50). `deckHollow` and `buoyFrame` are both in its `RIDER_KEYS`. No `PITCH`/`PLACE` (the `p` row is not read). The
report's bundles from the same commit. Queue `tools/queue.py` (3.9a's, at most 3 of mine, none started that would take the
machine above 8; a stability report holds as many slots as its `--jobs`).

## 2. The benches (Canyon, organic, `PERIODS=12`; `jobs.txt`, in its order)

| bench | sea, seeds | stick, hold | scripts | arms run |
| --- | --- | --- | --- | --- |
| **b1** | Big 1–3 | 1 s, 5 s | tall/Compress/Crouch × left/right/straight, twin, `hisway` | A0 seed 1 (control); D, DH seeds 1–3 |
| **m8** | Medium 1–3 | 1 s, 8 s | `hisway:left|right`, twin, `hisway`, `compress:straight`, `none:straight` | A0 seed 1 (control); D, DH seeds 1–3 |
| **r** (reversal, Compress) | Big 1–3 | b1: 1 s each way, hold 5; b2: 2 s, hold 6 | `compress:rev`, `compress:revR`, `compress:left`, twin | A0, D seed 1 (controls); DH seeds 1–3 |
| **b2** | Big 1–3 | 2 s, 6 s | as b1 without `hisway` | A0, D seed 1 (controls); DH seeds 1–3 |
| **held-out** (gated, §6) | Big 4–5 | b1 and b2 | as b1 / b2 | each arm that meets lines 1–3 on b1; A0 seed 4 (control) |

**The reused rows, each only after its control on the named seed is equal** (`tools/same.py`: every `f`, `o`, `w`, `b`, `r`
row of the run matched to the reference's of the same kind, script, wave and tS, on every field but the `o` row's read-outs
`ep`, `bf`, `rv`):

| arm, bench | reference rows | control |
| --- | --- | --- |
| A0 b1 (rule 9, every stance) | 3.8u's A0 (`38u/runs/b1/A0`, seeds 1–3) | my A0 seed 1 |
| A0 b1 and m8 (forces and speeds: the `s` rows) | 3.9a's N (`39a/runs/{b1,m8}/N`, seeds 1–3) | my A0 seed 1, the `s` rows too |
| A0 m8 (labels, rule 5) | 3.9a's N | my A0 seed 1 |
| A0, D b2 | 3.8u's A0, A0d (`38u/runs/b2/{A0,A0d}`) | my A0, D seed 1 |
| D b1, m8 (beside my own D rows, as a check) | 3.8u's A0d | my D seed 1 |
| A0, D reversal bench | 3.8o's `braced`, `dry` (`38o/runs/{b1,b2}/...`) | my A0, D seed 1 |
| A0 held-out | 3.8v's `h/{b1,b2}/A0` (seeds 4–5) | my A0 seed 4 |
| D's full report | 3.8j's `full-dry` | (a) my D's report job `big:s1` alone (`--only big:s1`) equals full-dry's `big_s1.jsonl` on its `f`, `tw`, `stand` and `summary` rows in order; and (b) D's quick report's 26 test-wave rides equal full-dry's on every field of `rides.jsonl` |

**Stop rule:** if my A0 seed 1 differs from 3.8u's A0 or 3.9a's N on b1, I stop and report before reading anything else. A
D control that differs drops that reference: D is then run on the remaining seeds of that bench (b2, the reversal bench), or
D's full report is run if time allows.

## 3. Q1: the forces (3.9a's level budget, `budget.py`, on the `s` rows)

**Groups and windows** (tS; standing frames, to 0.25 s before a fall; per ride the window's mean, then the median over rides):
- b1 Compress turns (`compress:left|right`): **through the turn** 1.0–2.0 and **after the release** 2.0–5.0;
- m8 his-way turns (`hisway:left|right`): 1.0–2.0 and 2.0–5.0;
- **the straight rides:** b1 `compress:straight` + `hisway`, m8 `hisway` + `compress:straight`, 2.0–5.0 (3.9a's) and 1.0–2.0.
A0's from 3.9a's N rows (after C1), D's and DH's from this round's.

**The two registered ratios** (3.9a's `frame_ref`, per frame):
1. **F = friction ÷ ITTC 1957 on the bottom's own wetted area** (`A` = Σ area × bottom), Re on the wetted length `Lw`, at the
   speed through the water. **Band 1.00–1.15** (the advisor: the bottom alone, no form factor, × up to 1.15 for a soft rail).
2. **P = (hull pressure + buoyancy) along the surface's track ÷ (load × tan atk)**, load = L + B (the hull's pressure and
   buoyancy loads), atk the pressure-weighted local attack. **Band 0.95–1.05** (the advisor's W tan α; at a steady state the
   load is the weight's share the hull carries). Beside it, not a line: ÷ (M g tan atk) with M the pair's mass, on frames with
   load 0.85–1.15 M g.

**Registered reading:** a ratio is **in its band** in a group and window when the median over rides lies in it. The
straight rides are the test the advisor's lab answers (flat, straight); the turn windows are read the same way and
reported. Beside them (descriptive): the deck's wet share (the `b` row's `dW / dA`), the buoyancy's along-track push (N), the
hull's total ÷ load at vW 5.5–6.5 m/s against D'Ambrosio's 0.18–0.21, and the budget's closure per arm (|R|/Mg median, the
per-ride residual), as 3.9a's C3.

## 4. Q2: the ride

**Labels** by the report's own cause rule (`tools/label.sh`: `stability-report --mode full --only big|med --reuse` with each
arm's `--extra`); seeds 4–5 by `label_py.py` (3.8v's), checked first against the report's labels on seeds 1–3.

**Rule 9 against A0 (braced), on b1** (`bench.py`, 3.8v's):
1. at most 9 balance falls on the 36 Big Compress turns;
2. the paired Compress heading change toward the steer by tS 2.5, median ≥ 0;
3. no ride lasting with A0 falls with the arm, any stance;
4. no group worse: the bench's stance groups and straight rides; and the arm's full report against the braced baseline
   (`baseline-full.json`), no group with more balance falls.
**b2** by the same four lines (line 1's bar 9; H by tS 2.5 and 3.0 side by side). DH against D on b1 and b2 by the same
reader, reported (not a line).

**Rule 5 under ruling 4** (`rule5.py`, 3.8u's `hisway.py` with the two speeds): on m8's steered his-way rides, and on b1's
and b2's Compress turns, every balance fall **0.25 s or more sooner** than A0's on the same ride (inclusive), or on a ride
that lasts with A0, with the board's speed through the water `o.vS` 0.25 s before it. **Rule 5 is broken by those at
3.5 m/s or more** (the boundary's low end); also counted at 4 m/s or more, and below 3.5 m/s ("physics"). The later falls
are counted.

**The speed** (`speeds.py`, the `s` rows): over the ground (vG, the HUD's) and through the water (vW), at tS 1, 2, 3, 4, 5:
medians over the rides up at that time, and the paired arm − A0 median with n and how many up; on b1 Compress turns, b1
straight rides (`compress:straight`, `hisway`, `none:straight`), m8 his-way turns and m8 straight rides. **The loss after a
turn:** vW(tS 2.0) − vW(tS 3.0) and − vW(tS 4.0), per ride up at both, paired. b2 from `o.vS` (through the water) at tS 1–6,
descriptive. km/h = m/s × 3.6.

**The roll after the release** (`roll.py`, the `o` rows): per steered ride, the board's greatest rail toward the steer
(`side × o.rail`) over REL to REL + 1.0 s (b1 REL 2.0, b2 3.0), paired; **"over at the release"** = a balance fall from
REL + 0.3 to REL + 1.0 s with that greatest rail ≥ 45°. Counted per arm and stance; and 3.8j's seven named rides, those the
bench holds (`big:s3:w13:crouch:left|right`, `big:s3:w13:compress:right`, `big:s2:w10:compress:left`,
`big:s2:w10:crouch:left`), listed per arm with their fate and greatest rail.

**The turn:** the paired heading by tS 1.5, 2.0, 2.5, 3.0 (and REL + 0.5, REL + 1.0) per stance, from `bench.py`.

**The reversal bench, Compress** (`rdesign.py`, 3.8s/3.8v's), b1 and b2, each arm against A0: **R1** the new-way heading at
+1.0 s after the reversal, paired median ≥ 0; **R2** balance falls within the hold ≤ A0's; **R3** no ride lasting with A0
falls. DH against D the same way (reported).

**Which rides each arm loses, and why** (`lost.py` and `roll.py`): for every ride lasting with A0 that falls with the arm:
its cause and time, the board's speed 0.25 s before, the greatest rail after the release, whether it is one of 3.8j's.

## 5. Q3: DH in place of D, or neither

- **Physically consistent:** DH's F and P both in their bands on both straight groups (b1, m8, 2.0–5.0).
- **Rides no worse than D:** on b1 and b2 DH's Compress balance falls ≤ D's and its lasting rides lost against A0 ≤ D's; on
  m8 its rule-5 sooner falls at ≥ 3.5 m/s ≤ D's; on the reversal bench its balance falls ≤ D's (b1 and b2).
- **Registered reading:** DH is **a candidate in place of D** if both hold. Physically consistent but riding worse than D:
  **a trade, his call**, with the rides named. Neither consistent nor better: **neither**. Whether either becomes normal is
  his (rule 8); I report rule 9's lines and rule 5 for each, and which rides each loses and why.

## 6. Held-out seeds 4–5

For each arm that meets lines 1–3 on b1 against A0 (gate files `<scratch>/39c/gate-D`, `gate-DH`, `gate-A0`, written once b1
is read: `go` or `skip` alone on the first line, the reason after): b1 and b2 single turns, seeds 4–5, lines 1–3 against A0
(3.8v's held-out A0 rows, after my A0 seed 4 control), line 1's bar scaled to a quarter of the Compress turns stood.

## 7. The full reports

- **DH:** `stability-report --mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry&buoyFrame=hull'`,
  from this worktree, against its braced baseline: rule 9's line 4 (no group with more balance falls) and every regression
  line, each explained.
- **D:** 3.8j's full-dry after control (a) and (b) of §2; else D's own full report if time allows.

## 8. Controls

- **C1** A0 seed 1 equals its references (§2): b1 (3.8u's A0, every stance; 3.9a's N with its `s` rows), m8 (3.9a's N),
  b2 (3.8u's A0), the reversal bench (3.8o's braced). Stop rule as §2.
- **C2** D seed 1 equals 3.8u's A0d (b1, b2, m8) and 3.8o's dry (reversal); D's full-report controls (§2).
- **C3** D and DH against A0 before the stand (tS < 0 has no `o` rows; I compare the `s` rows from the cue to the stand and
  the `sx` take-off times, and the `f` rows before tS 1.0). D needs an upright rider for the hollow, so D = A0 before the
  stand is expected; **DH's support turns wherever the deck is dry and the patch planes, so it may change the paddle and the
  take-off**: reported, not a stop.
- **C4** no game code changed: `git diff 472bfeeb -- src scripts` empty.
- **C5** the budget closes on each arm (|R|/Mg median and q90, the per-step residual).
- **C6** the held-out A0 seed 4 control (§6).

## 9. Predictions (p = my probability)

1. Straight rides: A0 F 1.4–1.6 and P 0.70–0.85 (3.9a's) (0.8). D: F 1.05–1.30, not all in the band, because the deck's dry
   share on a straight run is 0.6–0.75 (3.8j) (0.6); P within ±0.05 of A0's (0.7). DH: F within ±0.05 of D's (0.8); P up by
   0.08–0.20 on D's, inside 0.95–1.05 on both straight groups (0.35; the game's P ran lower than the lab's).
2. b1, D: = 3.8u's A0d, so lines 1, 2 met and line 3 missed by `big:s3:w13:crouch:left|right` (0.8). DH: line 1 met (0.6),
   line 3 missed (0.65).
3. The roll after the release: DH sends at least as many rides over as D (0.55).
4. The speed: D faster than A0 through the water at tS 3 by +0.1 to +0.5 m/s on b1 Compress turns (0.65); DH within
   ±0.2 m/s of A0 there (0.5), and slower than D (0.7).
5. Rule 5 on m8: D 1–3 sooner balance falls at ≥ 3.5 m/s (0.5); DH no fewer than D (0.5).
6. DH differs from A0 before the stand on some rides (0.6).
7. DH a candidate in place of D by §5 (0.25).

## 10. Stop rules and amendments

- C1 fails: stop, report, read nothing further.
- A tool call refused by a hook or guard: stop and tell the coordinator.
- Any change after a judged row is read is written below with its time and marked descriptive.
