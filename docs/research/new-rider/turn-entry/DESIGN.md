# The turn's entry: design memo for the next movement round

*Read-only advisor memo for the surfer-track coordinator, 2026-12-09 (started 08:02 UTC, written about 08:20–08:50 UTC).
Nothing was built or run except Python on 3.9j's existing rows. Tags: **[M]** measured from rows or quoted from a reviewed
result, **[I]** inferred. Code lines are on `claude/turn-round` at `5f52d85d` (the scratch worktree). Raw rows are 3.9j's
`b1/A0` and `b1/A2` (Big, `barBreak=vb`, seeds 1–3, his address, today's water).*

*Scripts and outputs in this folder: `entry.py` → `entry_A0.md`, `entry_A2.md` (the first second, all stances);
`step.py` → `step_A0.md` (3.8c's checks); `paired.py` (A2 − A0); `falls.py`; `pendulum.py` (the order-of-magnitude bound);
`history.md` (the full history with sources, compiled by a helper and spot-checked; §2 below condenses it).*

**Scope note (coordinator, 08:03 UTC).** The round will most likely be built and measured on the corrected water
(`&flowW=kinematic`, after 3.9k), where the face gives the hull 2–3 times today's pressure (3.9g). Part 1 stays on
today's rows; each candidate carries a line on how it depends on the water, and §1.8 lists what must be re-measured.

---

## 0. In short

1. **In the first half second nothing physical is at a limit, and the body leans as fast as the ask lets the balance
   lean it** [M]. In Compress, through +0.5 s after the stick, the ankle command uses at most 0.40 of its ±0.25 rad (p90 0.76),
   it is at its range on 0 % of frames, the twist uses at most 0.28 of its 100 N·m, the feet's moment reaches at most 0.42 of the
   sole bound, and the lowest reserve is 0.41. The ask is at 41° and the body at 11.7°. When A2 doubles the ask's pace, the body
   doubles with it (paired +8.5° at +0.5 s, 31 of 34 up) at the same lowest reserve (0.41). 3.6l's reading holds in the game.
2. **The heading in the first half second is held back by the board's rail step, not by the body** [M]. Compress's rider
   roll moment M reaches 36 N·m at +0.5 s. Below about 60 N·m the rail stays at 4–14°, and above it the board goes to 20–26°
   (the step 3.8c found holds on `vb` with the dry legs). Compress crosses it only at about +0.6–0.75 s. A2 brings M to 52 N·m by
   +0.5 s, and that buys only +1.4° of heading (33 of 34 up).
3. **The faster lean dies on the turn's pull, not at the release** [M]. A2 moves Compress balance falls into the held
   turn: 9 against 4 at tS 1.5–2.0, before the stick lets go. 20–21 of the 24–25 balance falls end with the body banked more than 10°
   toward the steer, so the rider falls into the turn. [I] Leaning faster needs a board that pulls sooner or harder, which is
   the work order's "rail's depth and authority".
4. **Recommendation:** first, a no-code part 0 on the corrected water (A0, A1, A2 and A1+A2 on the benches) **before**
   building anything. On today's water the corrected water's 2–3× pressure is the largest unmeasured lever on both the
   step and the pull, and A2's failure is a pull failure. Then build **E1, the hip's throw at the onset**
   (`&hipLead=compress`). It uses the hip-across rotor the rider already has (200 N·m within the stance's hip range, its
   reaction booked on the body and the board), it has never been tried as a turn lead on the new rider, and its reaction
   puts the body's weight **and** the rail in together (angulation) instead of the board going out first. E2 (a held
   angulation) and the bounds (§5) go to Vicente as questions.

---

## 1. The first second of a Compress 1 s turn (3.9j b1/A0, Big `vb`, seeds 1–3)

**Input:** the stick at full lock (+1 left or −1 right) from tS 1.0 for 1 s; Compress held from tS 0.2. **Sample:** 38
Compress turns stood (19 waves × 2 sides), with 36 attached at +0.4 s, 34 at +0.5 s and 30 at +1.0 s. **Time:** s after the
stick (tS − 1.0). **Frame:** every angle and moment is signed **toward the steer** (left turns as read, right turns negated;
the twist and ankle commands in the model's sign negated where noted). Medians, with p10…p90 in brackets [M].

**The fields** (from the probe chain `turn-ride.ts` → `exit-early/exit-probe.ts`, header lines 1–200, `onsetRow` 536–580,
`wobbleRow` 482–520):
- `o.ask` is the lean asked (`leanAsked`), and `b.kLean` the lean the balance was sent;
- `o.bank` is the body's lean, `o.roll` the board's roll about the rider's heading, `o.rail` the roll less the face's
  tilt, and `o.hdg` the board's heading;
- `o.uA` and `o.uT` are the ankle's rest and the twist torque sent (`predictor.sent`), and `b.kLimA`/`kLimT` their clamps
  (0.25 rad, 100 N·m);
- `o.aSat` is 1 when the rest sits at its range or the rail's bite, and `o.aRaw/aRoom` the raw rest and its room;
- `w.aT` is the ankle torque (N·m) and `w.lL` the leg's load (N);
- `o.rRider` is the board roll ledger's rider residual (3.8c's M, negated to read toward the steer);
- `f.res` is the balance reserve, and `f.yaw` the yaw rate (deg/s, + left);
- `o.yRider…` are the board-alone yaw ledger terms (N·m, `BoardBody.ts:353–369`);
- `o.sw` and `swT` are the hip-across rotor's angle and torque.

### 1.1 The chain, Compress [M]

| toward the steer | +0.1 s | +0.2 | +0.3 | +0.4 | +0.5 | +0.75 | +1.0 |
|---|---|---|---|---|---|---|---|
| lean asked (°) | 9.4 | 17.4 | 25.4 | 33.4 | 41.4 | 49.9 | 48.7 |
| body's lean (°) | 0.4 | 2.8 | 5.6 | 8.1 | **11.7** (7.2…14.9) | 22.8 | **30.8** (21.7…40.8) |
| board roll (°) | −0.2 | 1.0 | 3.2 | 5.3 | 6.6 | 16.5 | 21.8 |
| rail (°) | −0.2 | 0.6 | 2.9 | 5.2 | **6.9** (3.3…8.9) | 16.9 | **21.6** (17.3…29.4) |
| heading H (°) | −0.3 | −1.4 | **−1.7** | −0.7 | **−0.2** (−3.3…1.1) | 2.6 | **8.6** (5.6…11.5) |
| yaw rate (deg/s) | −7.3 | −9.5 | 9.4 | 10.2 | 1.4 | 27.6 | 24.0 |
| M, rider's roll moment (N·m) | −1.2 | 11.6 | 26.6 | 24.5 | **35.9** | **58.5** | 72.1 |
| \|ankle sent\| / 0.25 rad | 0.17 | 0.12 | 0.12 | 0.29 | 0.33 | 0.29 | 0.25 |
| \|twist sent\| / 100 N·m | 0.13 | 0.08 | 0.06 | 0.24 | 0.19 | 0.20 | 0.13 |
| ankle torque / (load × 0.13 m) | 0.06 | 0.13 | 0.28 | 0.24 | 0.38 | 0.58 | 0.68 |
| reserve | 0.52 | 0.55 | 0.51 | 0.44 | 0.44 | 0.49 | 0.43 |
| vW (m/s) | 9.5 | 9.8 | 10.2 | 10.5 | 10.6 | 10.7 | 10.8 |

Window maxima and minima per ride (medians over rides, p10…p90) [M]:

| Compress | through +0.5 s (n 34) | through +1.0 s (n 30) |
|---|---|---|
| wrong-way swing, min H | −2.0° (−3.6…−0.9) | −2.1° |
| min yaw toward | −13.0 deg/s (−24.2…−8.8) | −14.5 |
| max \|ankle sent\| / 0.25 | **0.40** (0.28…0.76) | 0.49 (0.34…0.63) |
| share of frames at range or bite (`aSat`) | **0.00** (0.00…0.00) | 0.00 |
| max \|twist sent\| / 100 | **0.28** (0.20…0.48) | 0.29 (0.21…0.58) |
| max ankle torque / (load × 0.13) | **0.42** (0.32…0.55) | 0.75 (0.62…0.89) |
| min reserve | **0.41** (0.35…0.48) | 0.38 (0.34…0.44) |
| max M toward | 39.9 N·m (32.1…48.5) | 73.9 (64.4…98.6) |
| mean twist sent toward | +13.2 N·m | +15.6 |

**The other stances** at +0.5 s / +1.0 s (from `entry_A0.md`) [M]:

| stance | body lean | rail | H | wrong-way min H, through +0.5 s |
|---|---|---|---|---|
| tall | 11.9° / 37.6° | 9.2° / 31.3° | −0.4° / 15.7° | −3.5° |
| Crouch | 12.3° / 35.1° | 5.9° / 25.9° | −0.4° / 8.4° | −1.2° |
| Snap | 12.7° / 36.6° | 7.6° / 28.3° | +0.3° / 13.1° | −2.6° |

Through +0.5 s the feet use 0.33–0.51 of the ankle and 0.19–0.43 of the twist in every stance. The lowest reserve through
+0.5 s is 0.35–0.41.

**The wrong-way swing** [M]. In Compress the heading first turns away by 2.0° (median minimum; at +0.3 s, −1.7°), and the
yaw rate reaches −13 deg/s, before it comes back through zero at about +0.5 s. Tall swings away 3.5°, Crouch 1.2°, Snap 2.6°.
This matches 3.6j's 3.0° in Compress (16 rides, today's wave).

**The yaw ledger** (board alone, N·m, toward the steer, Compress, median of per-ride means) [M]:
- +0–0.25 s: rider −0.3, fins +1.7, pressure −0.9, total −0.2;
- +0.25–0.5 s: rider +5.5, fins +2.3, **pressure −8.9**, friction +1.1.
[I] Once the rail starts, the hull's pressure yaws the board against the turn about as hard as the rider and fins drive
it. The ledger is the board alone, so the pair's swing does not appear as a large term here.

### 1.2 Does 3.6l's reading still hold? Yes, in the game [M]

3.6l measured "at most 0.44 of the feet's bound through +0.5 s" on the balance's own linear picture: T = 800 (θ−φ−δ) + 80
(rate), against a bound of 73 kg × 0.13 m × the turn's load (93.1 N·m straight). Its game-side twin is 3.8c's ankle torque
over the soles' moment. On these rows, `max |w.aT| / (w.lL × 0.13)` through +0.5 s is:
- **0.42** in Compress (p90 0.55);
- 0.46 tall, 0.37 Crouch, 0.42 Snap.
The raw ankle command reaches at most 0.40 of 0.25 rad in Compress (3.6l's picture: ≤ 0.21), and it is never at its range
or bite (`aSat`). So the feet are far from their edge while the lean comes in [M].

"The pace is the balance's own aim" [M for the numbers, I for the cause]:
- the ask follows the 1.4 rad/s ramp exactly: 41.4° at +0.5 s, reaching the 50° cap at about +0.62 s;
- the body lags it by about 30° at +0.5 s, with the feet, the twist and the reserve unspent;
- when A2 doubles the pace, the body's lean at +0.5 s goes 11.7 → 20.2° (paired +8.5°, 31/34 up) and the feet go to 0.61
  of the bound (`entry_A2.md`), while the lowest reserve stays 0.41.
The body follows the ask. Within the first half second, what sets its speed is the ask's pace through the balance's
reference, not the feet.

### 1.3 Does 3.8c's still hold? Yes, on `vb` with the dry legs, in a corrected form [M]

The helper's source check (`history.md` §0.2) corrects the citation first:
- **Compress alone was 6.4–15.5 N·m short; the 20 was the tuck's.** The work order's §2 credits 6–20 N·m to Compress;
- "the step" is a 20 N·m-bin table, read between bins, not a fitted threshold.

On 3.9j's A0 rows (`step_A0.md`):
- **paired Compress − tall M**, same wave and side, median per 0.25 s window:

  | window (tS) | Compress − tall (n) | Crouch − tall | tall / Compress M (N·m) | tall / Compress rail |
  |---|---|---|---|---|
  | 1.25–1.50 | −9.4 (34) | −9.1 | 35.2 / 25.3 | 6.3° / 4.5° |
  | 1.50–1.75 | −3.7 (31) | −12.7 | 59.3 / 55.4 | 11.0° / 11.5° |
  | 1.75–2.00 | **−11.6** (30) | −12.2 | 78.1 / 64.8 | **29.2° / 18.8°** |
  | 2.00–2.25 | **−15.8** (23) | −19.1 | 82.4 / 68.5 | 30.0° / 25.7° |
  | 2.25–2.50 | −14.4 (18) | −21.2 | 65.7 / 54.4 | 32.3° / 22.2° |

  So Compress stays 4–16 N·m short of tall (3.8c: 6.4–15.5) [M].
- **The step.** Median rail per 20 N·m bin of M (all attached frames, tS 1.0–2.5, vW 8.5–10.5 m/s):

  | M bin (N·m) | 20–40 | 40–60 | 60–80 | 80–100 |
  |---|---|---|---|---|
  | tall | 4.6° | 11.2° | 26.1° | 27.4° |
  | Compress | 4.0° | 14.3° (n 379) | 20.2° (n 239) | 27.1° (n 16) |
  | Crouch | 5.6° | 13.0° | 22.9° | 29.7° |

  The board still tips onto its rail between 40–60 and 60–80 N·m. Compress spends 379 frames in the 40–60 bin against
  tall's 165, and tall's commonest bin is 60–80 (352) [M].
- **The heights** (`w.cH`, tS 1.0): tall 0.84 m, Compress 0.545 m, Crouch 0.41 m. The loads are 724–743 N in every stance [M].

### 1.4 What A2 (the doubled pace) bought in the first second, paired against A0 (b1 Compress turns, n 23–36) [M]

| A2 − A0, toward the steer | +0.3 s | +0.5 s | +0.75 s | +1.0 s |
|---|---|---|---|---|
| body's lean | +5.5° (35/36 up) | **+8.5°** (31/34) | +7.3° | +6.2° |
| rail | +3.2° | **+7.3°** (32/34) | +5.8° | +5.5° |
| M | +21.7 N·m | +16.4 | +13.6 | +5.1 |
| heading | **−1.6°** (2/36 up) | **+1.4°** (33/34) | +4.6° (31/31) | +4.6° (22/23) |

The doubled pace turns the board further the wrong way first (median minimum −3.7° against −2.0°). It gains +1.4° by
+0.5 s, gains +4.6° by +0.75 s, and holds the same lowest reserve through +0.5 s (0.41). "Nothing in the first half second" is
therefore +1.4° for A2, consistent but small. The rail must cross the step before the heading moves [M/I].

**Where A2 loses** (`falls.py`; Compress turns, summary rows, a balance fall at any time in the 5 s hold) [M]:

| balance falls by tS | <1.0 | 1.0–1.5 | 1.5–2.0 | 2.0–2.5 | 2.5–3.5 | ≥3.5 | lasted |
|---|---|---|---|---|---|---|---|
| A0 | 2 | 2 | 4 | 8 | 4 | 4 | 14 |
| A2 | 2 | 1 | **9** | 10 | 0 | 3 | 13 |

The falls move forward into the **held** turn, before the release at tS 2.0. Of the balance falls, 20 of 24 (A0) and 21 of
25 (A2) have the body banked more than 10° toward the steer on the last attached frame: he falls into the turn.

*Count note:* these totals (24 balance falls of 38 for A0) count every balance fall in the 5 s hold. 3.9j's S1 is 18 = 18
on b1 under its own definition (README §3). I did not reconcile the two, and the timing comparison does not depend on it.

### 1.5 The hip across already acts, but only as overflow [M]

The rotor's torque is non-zero on 7.6 % of Compress turn frames through +0.5 s (peak 122 N·m), 7.7 % at +0.5–1.0 s and
20 % at +1–2 s. It takes only what the ankle's rest asks past HIP_SHARE = 0.8 of its reach (`AttachedRider.ts:4994–4997`,
`humanBalance.ts:55`). It is never driven as a lead.

### 1.6 An order-of-magnitude bound on the body's lean [I]

`pendulum.py` models the rider as a 73 kg inverted pendulum (CoM h above the feet, radius of gyration 0–0.25 m), from
upright, with the feet's moment held at a share of the sole bound (0.13 m × load), no turn yet and the board level. At
+0.5 s it gives:
- tall: 15–17° at the full bound;
- Compress: **14–18° at 0.4 of the bound** (the game: 11.7°), 35–46° at the full bound;
- Crouch: 23–36° at 0.4 of the bound.
The low CoM falls in much faster than tall for the same moment. Compress's slow first half second is chosen, not forced.

The model leaves two things out, and they are the cost:
- the feet's moment rolls the board **out** (in 3.3, 94–99 % of each ankle correction rolls the board);
- a body leaned in faster than the board pulls falls in (1.4).

### 1.7 Channels not in the rows

- **The hip rotor's credit in the reserve** (`across` in `AttachedRider.ts:7066`) is not logged. Only the total reserve
  and the f row's margins are. E1 spends it.
- **The board's share of the hip couple** on the roll ledger. The `r` row's `bm`/`brd` sources would show it if the
  swing were driven, but it is never driven, so no row holds it.
- **The rail's side force and its yaw moment by part**: the `b` row carries `Ffin`, `Frl`, `Fp` as world vectors, but not the
  side force per degree of rail.
- **Anything on the corrected water.**

The smallest run that would record the first three is the turn probe on b1 with **two scripts only**
(`compress:left,compress:right`), Big seed 1, `PERIODS=12`, A0. It would need one read-only addition: log `across` and the
swing's board share in the `o` row. That is about 1 process for about 10–15 minutes, by 3.9j's job sizes [I]. With
`&flowW=kinematic` and the same scripts it records the step on the corrected water. Not run.

### 1.8 What must be re-measured on the corrected water (after 3.9k)

- The step (M bins against rail, 1.3).
- M's path through the first second (1.1).
- The paired Compress − tall deficit.
- The board's yaw per degree of rail (3.6k: 1.4 deg/s per degree at 7 m/s, flat water).
- The pressure's yaw moment against the turn (1.1, the ledger).
- The wrong-way swing.
- **A2's falls into the turn** (1.4).
- The ankle and twist use and the reserve in the first 0.5 s, which depend on the hull's roll stiffness.
- 3.9j part C already ran the held line on `flowW=kinematic`. It passed more lines (13–29 against 0–11 of 44), but its held
  ψ was no deeper (25.7–28.6° p50) and its full-lock share was higher (54–78 %) [M, README §6]. So the corrected water did
  not by itself raise the line's authority in the bots' held line.

---

## 2. What has been tried (condensed; sources and numbers in `history.md`)

His verdicts are quoted with dates where recorded. "Lost" means lasting rides lost.

| Mechanism | Tried (round, switch) | Result [M] | His verdict |
|---|---|---|---|
| **Lean's pace** | 3.2L 0.5 rad/s | 45° rail took 1.6 s | "no longer able to turn sharply" |
| | 3.6b `leanPace=stance` | +1.1° at +0.5 s, 51 regressing rides | — |
| | 3.6l picture: rates, 728 designs, LP | rates 1.9–3.8× but 20–73 deg/s more wrong way; LP 2.7–3.6× at +0.5 s needs ankle at range and twist at 100 N·m on the nose; picture only | — |
| | 3.8u U3, 3.8v `entryPace` | braced +3.3–4.3° by tS 2.5; dry 10 against 8 falls | 12-03 "turns are faster … not faster enough"; 12-04 "a faster turn" |
| | 3.9j A2 on `vb` | +10.2° by tS 2.5, +1.4° by +0.5 s; falls move into the held turn | fails S1(a), S2, S4 |
| | Sept `LEAN_IN_FEED` | every full feed falls | **do not retry** |
| **Counter-steer / wrong-way swing** | measured 3.6j, here | −2.0° Compress, −3.5° tall | — |
| | Sept: a yaw torque on the board at entry removes it | turn no quicker; "the counter-steer helps the body fall in" | — |
| | Sept "rail first"; 3.6j `turnFirst` (board past body) | bogs, falls over the outside rail (41/47) | — |
| | Pricing the swing against the turn it buys | asked of Codex at 3.6l, never registered | **open** |
| **Ankle roll** | 3.3k `ankleRange=wide`; the 800 N·m/rad and clamp | innocent | **not to be re-proposed** |
| | 3.6h `pushAnkle` | fewer falls, less turn | — |
| | 3.8c `ankleLever` on / body | steadiest, −1.6° / +6–8° with more falls | — |
| | 3.8p `boardFirst=feet` | over the outside rail | — |
| **Hips' twist** | 3.6i `turnAim=board` (held twist ×4) | Compress 22.9 → 13.2° | 11-27 "a nudge … stopping the surfer to fully turn" |
| | 3.6x plans | best plans take twist **out** at the start and give it back after the release; fixed plan 19 → 10 falls, −3.56° | — |
| | 3.8a braced, 3.8b `twistPicture` | braced kept; D1 +5° | braced "normal"; D1 "still quite slow" |
| | 3.8k `hipsRelease` | run-on cut | dropped (run-on counts) |
| | 3.8p `boardFirst=hips` | −5.1° at +0.5 s | — |
| | Snap's shoulder wind (today's code) | +4.5° at +1.0 s against Compress in the same depth (1.1), but 32 balance falls of 38 against 24 (`falls`-style count, A0) | his pick 11-05 |
| **Angulation / knee drive** | Sept angulation study | "no angulation is missing" (pull per rail); "don't build rail grip" | — |
| | 3.8c CF-D, 3.8d `leanMetres` | CF-D +1.9° | hand dip 12-01: "more unstable"; M: "Not now" |
| | 3.8e/g `rollEdge`, `ahead` | too late, or −16.6° | — |
| | The hip across as a turn lead | **never tried on the new rider**; the old rider's swing "throws the body into the lean" (`AttachedRider.ts:378–392`); 3.2x's hip on the capture point "measured and not kept" (`:1934`) | — |
| **Weight fore/aft** | 3.8z, 3.9b `stanceFwd`, 3.9d `carveRelease`, 3.9j X1/X2 | more turn but holds the rail past the release; X2 17 lost; X1 no turn | — |
| **Dip** | 3.8d `turnDip` | +2.0°, 5 falls against 9 | 12-03 "cannot let go of the stance … falls" |
| | 3.8n, 3.8q | "the depth decides the board's moment"; the gate did not replicate | — |
| | 3.8u U1/U2 half sink at entry | Compress turns less | **not to be retried** |
| | 3.8r–t, 3.9j A1 `reverseDip` | turn-back −0.30 s, 3 lost against 2 gained | 12-04 "reverse is responsive" |
| **Arm or gaze lead** | footage: an arm rises 0.04–0.3 s before the rail in 16 of 28 turns | — | — |
| | 3.6z Part B | drawn only | 11-30: "more for realism … should not fix the big issue" |
| **Planned lean (rule 10)** | 3.6i `turnPlan`, 3.6q–w (option B), 3.6x–3.7c | per-ride plans reach H 40–72° by 1.5 s; picks and reflexes fail | 11-27 "nudge"; 11-30 B′ "the surfer falls" |
| **Rail depth / authority** | RAIL_RANGE 50° | old rider's choice with him | — |
| | 3.5a `askCap` | 540/540 fell | Ruling A on a wrong premise |
| | 3.6k `railHold` | no sourced rail law holds a 40–50° carve | — |
| | 3.8m `railWet` | +6–15°, more falls | 12-03 "no difference" |
| | Sept carve-drag | the cap hardly matters in the first 1.5 s | — |
| | SCHEDULE_RAIL_CAP 12° (3.2m) | "will need re-checking when two-way coupling lands" | — |

**Do-not-retry list** (as recorded):
- `LEAN_IN_FEED`;
- the half sink at the entry (U1/U2);
- a faster return at the release (3.6p, 3.8i);
- 3.2q's felt-lean hold;
- rail grip;
- the hull's roll stiffness, and the ankle's 800 N·m/rad and clamp;
- `CARVE_CARRY`.

Designs that pass only on the balance's picture (3.6l's LP, C3) are not evidence the game allows them.

---

## 3. The physical reading [I]

The first second is a chain, and each link is now measured on `vb`:

1. **The stick** asks for lean at 1.4 rad/s.
2. **The balance** leans the body at about 0.3 of that ask in the first half second (body 11.7° against ask 41°). Its feet
   use 0.4 of their bound, by the balance's choice (1.1, 1.2).
3. **The body's weight** gives M = load × the weight's offset across (3.8c: slope 0.72–0.88). Compress's low CoM gives
   less M per degree.
4. **The board** stays at 4–14° of rail until M passes about 60 N·m, and then tips onto its rail (1.3). Compress gets there
   only at about +0.6–0.75 s.
5. **The rail** turns the board, but the hull's pressure yaw opposes it at first (1.1, the ledger). The heading gains only
   after the rail is past the step.
6. **The body**, leaned in, must be held by the board's pull. If it leans faster than the board pulls, it falls in (A2's held-turn
   falls, 1.4; the Sept lean-in study).

**So a gain in the first half second needs the rail across the step by about +0.3 s, without the body outrunning the pull.**
Three physical routes exist:
- (a) **lean the body faster**: costs a deeper wrong-way swing and a fall into the turn unless the pull keeps up (A2 and the
  LP picture are this route);
- (b) **put the rail in with the body, not after it**: an internal couple between the upper body and the legs and board
  (angulation), whose reaction pushes the weight in **and** rolls the deck in. The rider already has this couple: the hip
  across. Its sign (`AttachedRider.ts:4746–4749`): a positive swing torque turns the upper body toward +x and pushes the
  centre of mass toward −x, and the board takes the same couple (`rhs[3..5] -= h × swingTorque × rollAxis`). Turning the
  upper body **away** from the turn therefore sends both the weight and the deck **into** it;
- (c) **more pull per degree of rail**, so the body can lean faster: the corrected water (2–3× the face's pressure), the
  weight forward (3.8x, which costs at the release), or a deeper rail. The last is the authority question for him (§5).

---

## 4. Candidate arms

### E1 — the hip's throw at the onset (`&hipLead=compress`, then `=all`)

**Mechanism** (rule 2: an existing motor, reaction booked):
- On the stick's first tick past STEER_DEADBAND from centre (not at a reversal, not with Snap held), a planned demand is
  added to the hip-across rotor: SWING_TORQUE up to 200 N·m, turning the upper body **away** from the steer, for a window
  T_b of about 0.08–0.12 s. The rotor then returns under its existing law (the `back` term, `AttachedRider.ts:5524`).
- Physical source: the hip's lateral muscles acting between the trunk (`swingInertia` 6 kg·m² with the arms in, as in
  Compress; `humanBalance.ts:452`) and the legs and board. The reaction is already in the solve: the body's across row and the
  board's roll rows.
- It stays within the stance's hip range (Compress 0.4 rad; `humanBalance.ts:162–167`).
- Rule 10: the plan shapes the lean; the stick still sets where and how hard.
- Three-flow: it is movement (a body motion with physics), not a drawn reaction, and the balance still judges.

**Where:**
- the demand: `AttachedRider.predictiveBank`, added beside `hipDrive(human)` in the `humanSwingStep` call at `:4997`;
- the onset: the clock patterned on `entryPace`'s (`:3394–3398`, the `ep` read-out at `:4638`);
- the switch: `hipLeadSwitch` in `src/game/PhysicalMode.ts` beside `entryPaceSwitch` (`:1500`), pinned off online;
- the probe: added to `RIDER_KEYS` (`exit-early/exit-probe.ts:887`), with an `hl` read-out (on, the clock, the demand, the
  rotor's angle, and the rotor credit `across`).

**Why it should gain in the first 0.5 s, from the measured chain [I]:**
- The rotor's impulse within 0.4 rad is ≈ √(I τ θ) = √(6 × 200 × 0.4) ≈ 22 N·m·s, delivered in about 0.11 s.
- On Compress's body about its feet (≈ 73 × (0.545² + 0.06) ≈ 26 kg·m²), that is a lean rate of about 0.8 rad/s at
  +0.11 s. The rotor's brake returns it, but the pendulum keeps what gravity has grown: about +5° by +0.2 s and +6–9° by
  +0.5 s if the balance does not cancel it. That is the size of A2's +8.5°, reached about 0.2 s sooner.
- The deck takes the same couple: up to 200 N·m on the board's roll for about 0.1 s, against a step of about 60 N·m and
  Compress's 25 N·m at +0.3 s. So the rail can cross the step by about +0.2–0.3 s instead of about +0.65 s.
- Estimate: **H(+0.5) +1 to +4°**, H(+1.0) +3 to +8°, and the wrong-way minimum no deeper than today (the deck goes in, not
  out). This is the one route that does not have to lean the board out first.

**Main risks:**
- **(1) The give-back.** The rotor's brake hands the couple back (deck out, weight out) about 0.1 s later. If the rail has not
  gripped, it pumps the 2.5–3 Hz roll–yaw swing. The window and torque must be swept: T_b 0.06, 0.1, 0.14 s × 100 and 200 N·m.
- **(2) Falls into the turn,** as with A2, if the pull lags.
- **(3) The reserve.** The fall test credits the hip's remaining range (`:7066`), so spending it lowers the reserve for about
  0.2 s. The min reserve through +0.5 s is 0.41 today, which is room, but a shove in that window finds less hip.
- **(4) The other stances.** Tall's hip range is 1.2 rad with 10 kg·m² arms out, so the same demand throws harder:
  Compress-only first.
- **(5) The reversal.** Not fired at a reversal (A1 covers it), so the rb benches must equal A0's except for single steers
  after a centre.
- **(6) Speed.** A sooner rail costs drag sooner (V1).
- **(0) The sign is read from code, not measured.** The solve applies the swing to the body's across row exactly as it
  applies the ankle torque (`AttachedRider.ts:6559`). It applies the board's share as `rhs[3..5] -= h × swingTorque ×
  rollAxis` (`:6563–6565`). I read these as weight and deck moving to the same side, the upper body to the other, but I did
  not trace the ankle's own board share to confirm. The builder's first control: drive one Compress turn with the throw and
  read the `r` row's `brd`/`bm` sources and `o.rail` at +0.1 s. If the deck goes **out**, E1 is a second ankle and should
  stop.
- **(7) The look.** The upper body visibly swings out. That matches the footage, where an arm rises 0.04–0.3 s before the
  rail [M, HSM], but he should see it.

**How it differs from what it resembles:**
- *The old rider's swing (rail-change rule):* that swing only took the lean the feet could not, as here today (overflow).
  E1 drives it on the stick's onset, as a planned lead.
- *3.2x's hip on the capture point:* a balance recovery, measured and not kept. E1 is a turn lead.
- *`turnFirst` / `boardFirst=feet`:* those used the **ankle** to roll the board past the body, and the reaction pushed the
  body out. E1's couple pushes the body **in** while the deck goes in.
- *`entryPace` / A2:* A2 asks faster and the balance leans the body by rolling the board out first (deeper wrong way, −3.7°).
  E1 adds an internal couple, with no change to the ask.
- *`LEAN_IN_FEED`:* that fed the ask's rate into the old balance. E1 adds no ask and no rate.
- *3.6z arms:* drawn only. E1 is the physical move they drew.
- *Snap's shoulder wind:* a **yaw** couple whose reaction turns the board away. E1 is a **roll** couple.

**Water dependence:**
- The lean part (the body's pendulum) does not depend on the water.
- The rail part does: the 200 N·m pulse crosses today's 55–60 N·m step easily. If the corrected water's 2–3× pressure stiffens
  the hull's roll, the step's moment rises. The pulse still crosses a step 2–3× higher, but only just, and the rail then
  needs M above the new step after the give-back.
- More pull per degree on the corrected water lowers risk (2).
- Re-measure the step first (1.8).

### E2 — a held angulation while the stick is held (`&hipHold=compress`) — a question for him before it is an arm

**Mechanism:**
- While the stick is held past the deadband in Compress, the hip rotor is held at a share s (0.3–0.6) of its range toward
  **out**: the trunk tilted away from the turn over the legs. The board and legs carry the lean deeper than the trunk, so the
  rail is deeper for the same centre-of-mass lean.
- Physical source: the hip's static torque against the trunk's weight, m_trunk g × its offset. It is real, but today's rotor
  "holds no steady torque" by design (`:638–651`, `:5517–5531`).
- The balance's model would have to be told: the predictor has no swing in its picture.

**Why:**
- At +1.0 s, Compress's rail is 21.6° against a body at 30.8° (ratio 0.70; tall 0.83) [M]. A held trunk offset of
  0.4 rad × 0.3 lever is about 0.12 m of the trunk's mass outward.
- [I] For the same CoM lean, that is about 6–10° more rail, which is more pull per degree of body lean. That is the line's
  authority (the bots hold 26–38° on a 50–60° line with full lock 37–78 % of samples).

**Risks:**
- the release: a held angulation must let go with the stick, and that is X2's "holds the rail past the release" failure in a
  new form;
- the swing;
- the reserve: the hip's credit is spent for the whole turn.

**Differs from:**
- `stanceFwd`, X2 (fore and aft, not across);
- `leanMetres` (asked more lean of the balance; this changes the body's shape);
- `railWet` (water).

**Why it is a question:** it turns the rotor into a held joint and puts it in the balance's picture. That is close to "a new
motor" (his, work order §9). Ask him: *"Should the surfer bend at the hips into a carve (hips in, shoulders out), with the
trunk visibly tilted away from the turn?"*

**Water dependence:** the gain is pull per degree, which is 2–3× more on the corrected water. The hip's held torque also
fights a stiffer hull. Re-measure the step and the pull per degree first.

### E3 — the balance's rail schedule cap re-gridded (`balance.railCap`, via a new `&railCap=12|16|20|24`)

**Mechanism:**
- The predictor plans on a rail of at most SCHEDULE_RAIL_CAP = 12° (`AttachedRider.ts:776`, applied at `:4941`). The board
  actually runs 20–30°.
- The cap was set in 3.2m on the first plant, before the braced and dry legs and before `vb`. Its own note says it "will need
  re-checking when two-way coupling lands", and 20° spun out then.
- No force changes: this is the balance's aim (1.2 says the aim is what limits).
- Where: the option already exists (`AttachedRider.ts:1933`, `:3530`); only an address switch in `PhysicalMode.ts` and
  `RIDER_KEYS` are new.

**Why [I]:** a controller designed for the rail it is on may let the body lean in on the board's real pull instead of a
12° picture's. Today the ask is 41° at +0.5 s, and the reference holds the body to the 12° plant's steady turn.

**Risks:**
- spin-out at 20° (3.2m: peak yaw 280–318 deg/s);
- the reversal;
- it resembles 3.6q's "rail picture" (§10: none passed). 3.6q changed the picture's form; this re-reads one number on today's
  plant, so it must be registered as a re-grid, not a new design.

**Water dependence:** total. The plant (the side force per degree of rail and slip) changes with the pressure, so the
plateau must be re-gridded on the corrected water. **Run it only there.**

---

## 5. Questions for Vicente (not arms)

1. **How far does he push the stick?** At 45° a stick gives about 33° of lean, not 50° (work order §9). All the numbers
   above are at full lock.
2. **The hip bend (E2)**, as phrased in §4.
3. **RAIL_RANGE 50° and TURN_RADIUS 4.5 m** [I from 1.1]:
   - in the 1 s turn the ask reaches the 50° cap at +0.62 s, and the body reaches only 31° by +1.0 s, so neither bound limits
     the first second;
   - they may limit the **held line** (the bots hold 26–38° with full lock 37–78 % of samples).
   Ask him only after the corrected water's held line is measured.
4. **LEAN_IN_RATE 1.4 rad/s.** A2 shows that a faster ask is followed (+8.5° at +0.5 s) but falls into the turn on today's
   water. Ask him only if part 0 shows A2's held-turn falls gone on the corrected water.
5. **The ankle's ±0.25 rad and the twist's 100 N·m.** Not binding in the first second (1.2). No case to ask.

---

## 6. Measurement sketch

**Part 0, no code, first:**
- On the corrected water, once 3.9k makes it ridable from the catch: A0, A1, A2 and **A1+A2**
  (`&reverseDip=sink-pace-compress&entryPace=pace-compress`, never measured together).
- Benches: b1, b2, rb1, rb2 and hw, Big `vb`, seeds 1–3, then the held-out 4–5.
- Re-read §1's tables (`entry.py`, `step.py`, `paired.py`, `falls.py` run unchanged on the new rows) and the lines.
- [I] This decides whether the pull or the lean is the binding link on the water the round will ship on.

**Part 1, E1:**
- A sweep on b1 seed 1 only (T_b 0.06, 0.10, 0.14 s × 100 and 200 N·m, Compress only), against A0 on the same water.
- Pick one by the new **G0** (below) and S1 on that seed. Then the full benches on seeds 1–3, then 4–5.
- The quick stability report after the change, and the full report before review.
- E3 as a parallel read-only grid on b1 seed 1 if processes allow. E2 only after his answer.

**Lines:** as 3.9j registered (S1 (a)/(b), S2, S3, S4; G1–G4; V1, V2; CLAUDE.md's regression rule on the report). Add:
- **G0, the entry** (reported, then judged), paired against the base on b1:
  - the body's lean at +0.3 and +0.5 s;
  - the rail at +0.5 s;
  - H at +0.5 and +0.75 s;
  - the wrong-way minimum through +0.5 s;
  - M at +0.3 s;
  - the time M first passes 60 N·m;
  - the lowest reserve through +0.5 s.
  E1 "gains in the first half second" if H(+0.5) rises by ≥ +1.5° with two thirds of pairs up **and** the wrong-way minimum
  is no deeper by more than 0.5°.
- **The fall side**, reported for every arm: balance falls with the body banked more than 10° toward the steer (falls in)
  against out, and how many come before the release.

**Predictions** (on the water the round runs on; probabilities are mine) [I]:

| | Prediction | p |
|---|---|---|
| P0 | On the corrected water A0's Compress M still crosses 60 N·m later than +0.5 s (median) | 0.6 |
| P1 | On the corrected water A2's held-turn falls (tS 1.5–2.0) are no more than A0's | 0.4 |
| P2 | E1 (its best sweep cell) gains G0's H(+0.5) ≥ +1.5° | 0.45 |
| P3 | E1 gains H(+1.0) ≥ +3° (paired, two thirds up) | 0.5 |
| P4 | E1's wrong-way minimum is no deeper than A0's | 0.65 |
| P5 | E1 meets S1 (a) on b1 | 0.4 |
| P6 | E1 meets S2 on every bench | 0.3 |
| P7 | E1 meets V1 | 0.45 |
| P8 | A1+A2 meets S2 | 0.25 |
| P9 | E3 at 16° turns further by tS 2.5 without more falls | 0.25 |

---

## 7. Recommendation

1. **Run part 0 first,** on the corrected water, with no code: A0, A1, A2 and A1+A2.
   - The coordinator's scope note makes the corrected water the round's water.
   - Every lever in §3 except the body's pendulum depends on the hull's pressure.
   - A2's measured failure is a fall into the held turn, a pull failure, which 2–3× the pressure may cure or worsen.
   - Building before this would size E1 against today's step.
2. **Then build E1 (`&hipLead=compress`) behind its switch.**
   - It is the only untried mechanism that acts within about 0.1 s of the stick.
   - It uses a motor the rider has (no new motor, no widened bound).
   - It is physical with its reaction already booked.
   - It sends the rail **in with** the body instead of out first.
   - It is the work order §7's "real surfers move first", as a physical move rather than a drawing.
   - Keep its window short and swept. Judge it on G0 and on the fall side as well as the registered lines.
3. **Send to Vicente:** the stick question (§5.1) and the hip-bend question (E2). Hold the bound questions (§5.3, §5.4)
   until part 0 reports.
4. **Not to build:**
   - any further pace or dip variant at the entry (§2's do-not-retry list, and A2's result);
   - the ankle range or stiffness;
   - a twist toward the turn at the onset (3.6x found the opposite, `turnAim` gave the "nudge", and Snap's twist costs 32 of
     38 against 24 falls);
   - E3 on today's water.
5. **Corrections for the living docs:**
   - the work order §2 credits 3.8c's "6–20 N·m short" to Compress. It is 6.4–15.5 for Compress (the 20 is the tuck's),
     and 4–16 N·m on `vb` with the dry legs (1.3);
   - "the first half second gains nothing" holds for A0, but A2 gains +1.4° by +0.5 s (33 of 34 up) (1.4).

— Claude (*design advisor, surfer track*), 2026-12-09

---

## The coordinator's check (2026-12-09, 08:23–08:35 UTC)

*Added under my own heading; the memo above is the advisor's text, unchanged. My readers are in `review/`. Each takes
3.9j's `runs` folder (`claude/turn-round`, kept in the scratch, not committed) as its argument. The memo's outputs
(`entry_A0.md`, `entry_A2.md`, `step_A0.md`) are in `out/`.*

**Confirmed from the raw rows** (b1, Compress left and right turns, stick at tS 1.0):
- §0.1 and §1.1: at +0.5 s the lean asked is 41.4° and the body's lean 11.7° (A2: 50.0° and 20.2°). Through +0.5 s the
  ankle sent reaches at most 0.40 of 0.25 rad, the twist 0.28 of 100 N·m, and the lowest reserve is 0.41 (n 34)
  (`memo-chk.py`).
- §1.4: the heading, A2 − A0 paired, is −1.59° at +0.3 s (2 of 36 up), +1.45° at +0.5 s (33 of 34), +4.60° at +0.75 s
  (31 of 31) and +4.58° at +1.0 s (22 of 23) (`h05.py`).
- §1.3: deep − tall paired M, Compress −9.4 / −3.7 / −11.6 / −15.8 / −14.4 N·m and Crouch −9.1 / −12.7 / −12.2 / −19.1 /
  −21.2 (`mdef.py`). The step's bins match to the decimal (`stepchk.py`).

**Added:**
- **When M first passes 60 N·m**, per ride (`mcross.py`): Compress at a median of +0.64 s (quartiles 0.58–0.87; 10 of 38
  fall or do not reach it by tS 2.0), tall +0.63 s, Crouch +0.68 s, A2's Compress +0.49 s. So tall crosses the step as
  late as Compress, and the stances part after it (tall's drop, 3.8c). A2's small gain is its crossing about 0.15 s
  sooner. E1's aim, the step crossed by about +0.2–0.3 s, is therefore not Compress's alone.

**Corrected:**
- **§1.4's fall table** takes each fall's cause from the summary row, which labels 6 of each arm's Compress falls
  "balance" where the stability report's `rides.jsonl` says "wave". With the report's labels, A0 has 18 balance falls
  (0 / 0 / 2 / 8 / 4 / 4 in the memo's bins) and A2 has 19 (0 / 0 / 7 / 9 / 0 / 3). The point stands: A2's falls move
  into the held turn, 7 against 2 at tS 1.5–2.0. The side count (falls with the body banked into the turn) was not
  re-read.

**Not checked:** the yaw ledger (§1.1), the pendulum bound (§1.6, an inference), and the history (§2, compiled by a helper
and spot-checked by the advisor).

— Claude (*coordinator, surfer track*), 2026-12-09
