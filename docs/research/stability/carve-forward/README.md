# 3.8z: weight forward in a carve

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/carve-forward` from `claude/rider-place` `472bfeeb` and
the brief `248b4488`. Build `fe1e7f11`; registration `568b8016`, pushed 17:50 UTC before any Canyon row. Amendment A
(`f15-steer`, the coordinator's ruling) `8f3837e0`, pushed 18:23 UTC before any of its rows. Amendment B (the coordinator's
ruling on the registered arms) `2e372fb5`. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done; measured. **No arm passes.** The four registered arms (F10, F15, B, FA) and Bd are **inert by their gate,
> not candidates**: the 25° rail gate opens on 9 of 36 Compress turns on b1, and mostly in the fall. The amendment's S15 (the
> shift on the stick, no rail condition) acts on 30 of 36. It fails rule 9's lines 1–4 on b1 (10 falls against 9, H by tS 2.5
> −0.22°, 5 lasting rides lost) and the reverse turn (−12° new way at +1 s). So its held-out seeds and full report were not run. Nothing is served, and no default changes.

## 0. The answer

1. **The registered gate almost never opens in a carve, because the game's steer peaks near 20° of rail** [M].
   - The greatest rail toward the stick while it is held, Compress, median [quartiles]:
     - b1 (1 s): 19.5° [15.0, 25.7];
     - m8 (his way): 18.8° [16.9, 21.7];
     - b2 (2 s): 36.9° [21.5, 56.7].
   - **Where it passes 25° in the stick:**
     - b1: on 9 of 36 Compress turns. 6 of them are within 0.5 s of their fall. Two are at 12 m/s in the stick's last 0.1 s. Five
       are on a board at 0.4–3.5 m/s that a wave then takes.
     - m8: on 4 of the 20 his-way turns standing through the stick, two of them within 0.5 s of a whitewater fall.
     - b2 (2 s): on 25 of 36. 16 of those turns fall by balance.
   - **Standing tall the rail goes deeper:** b1 median 28.4°, and past 25° on 24 of 34 turns. Crouch is 19.0° [M].
   - So F10, F15, B, FA and Bd ride as today:
     - **b1:** Compress falls 9 = A0's (Bd 8 = Ad's); H by tS 2.5 +0.00° (23 pairs, 2 up, 0 down); none lost.
     - **m8:** the same, with F15 one balance fall 0.25 s sooner at 6.6 m/s.
     - **b2:** Compress 19 against 20, one lasting ride gained (`s3:w9:compress:left`); H +0.00°; the roll-over after the turn 1
       against 3.
   - By the coordinator's ruling (REGISTRATION.md §11) they are **inert by their gate, not candidates**, and their full reports
     were dropped.
2. **Moving the weight forward for the whole steer (S15) does move him forward, but late, and the move works after the
   release, not in the carve** [M] (b1 Compress, the paired median, `out/lag-b1-S15.out`):
   - **The shift is full (+0.15 m) from 0.2 s into the stick.** His place follows it at about a tenth of a metre per second:
     - +0.04 m at +0.5 s;
     - +0.09 m at the release (−0.250 → −0.161 m);
     - most, +0.095 m, 0.25 s after the release, when the shift is already back to 0;
     - still +0.07 m at +0.5 s after it.
   - **In the steer he leans in a little less, not more.** The body's bank is −0.36° at +0.5 s and −0.55° at +1.0 s. The rail is
     −0.17° at +0.5 s, then +1.2° at the release.
   - **After the release the board holds its rail instead of flattening:** +7.5° at tS 2.5 and +11° at tS 2.75 (16.2° and 17.1°
     against 13.5° and 5.0°). The body stays leaned in: bank +6.9° at tS 2.5 and +12.6° at tS 2.75.
   - **So the turn runs on:** H by tS 3.0 is +8.5° (17 pairs, 15 up). But rides that lasted are lost: 5 lost, 2 gained.
     - Two go over still leaning after the release, for example `s1:w6:compress:left`: bank 39° against 9.5° at tS 3.0.
     - Two run on into the white water on a rail still set (`s3:w3`, both sides).
     - One falls inside the steer (`s3:w7:compress:right`).
     - On the 2 s turn (b2) the same happens inside the steer. Peak bank +3.0° (42.6 → 54.8°) and peak rail +2.1°. 12 balance falls
       inside the steer against 9. H by tS 3.0 +15.8° on the 12 that are still up.
   - [I] The weight moves at the body's pace, not the switch's. The pitch ankle's target moves in 0.2 s, but the place lags it by
     about a second (3.8i saw the same with the trim: 0.3 cm in its half second). A forward place that arrives at the release
     keeps the rail set when he lets go, and turns an exit into a deeper carve he is not leaning for.
3. **On his way on Medium waves, S15 turns further and keeps more speed, but brings sooner falls** [M] (m8):
   - H by tS 2.5 is +6.4° (16 pairs, 14 up), against +0.00 for F15.
   - The least speed after the release is +1.19 m/s higher (20 pairs, 16 up), and the speed at tS 2.5 is +0.28 m/s.
   - The bank at the release is +1.9°. The rail is +3.8° at the release and +4.7° at tS 2.25.
   - Balance falls stay at 12, with none lost. But 3 come 0.25 s or more sooner at 3 m/s or more (5.8, 7.5, 7.7 m/s), 2 more
     come sooner below 3 m/s, and falls by 5 s go from 7 to 11. Rule 5 is his call.
4. **The pull** [M]:
   - **b1:** S15's G 0.25 s after the deep rail is +0.11 (11 pairs, 6 up, 3 down).
   - **m8:** +0.15 (17 pairs, 13 up). At +0.5 s it is +0.38 (4 pairs, all up).
   - **b2:** −0.09 (20 pairs, 4 up). There the deep rail comes late in a 2 s steer, with the body over it.
   - The registered arms' pull equals A0's.
5. **The reverse turn** [M] (§6): S15 makes it slower, with the new-way heading 1 s after the reversal −12.0° (18 pairs, 17 down).
   Falls are 13 against 9 and 7 lasting rides are lost. On the 1 s reversal the registered arms are inert. On the 2 s reversal
   F15, B and FA lose one lasting ride.
6. **The place reached** [M]:
   - With S15 his place over the gate's frames is −0.187 m on b1 (A0 −0.235) and −0.153 m on m8 (A0 −0.250).
   - In 3.8y's deep window it is −0.182 m on b1 (A0 −0.239; paired +0.066, 15 pairs).
   - By 3.8y's band verdict (5–7 m/s grid), b1 has 2 behind, 0 in and 18 off the grid; m8 has 1 in, 4 behind, 3 with no band and
     12 off.
   - With the registered arms, his place over the frames with the shift past half is further back (−0.262 against −0.235 m):
     they act mostly while the board rolls over.

## 1. What was built

- **`?carveTrim=f10|f15|band|f15-all`** (`fe1e7f11`, REGISTRATION.md §1).
  - **Where it acts:** `AttachedRider.carveTrimStep`, called from `balanceStep` after the trim's target (`copTarget.z`,
    TRIM_PRESSURE) and before Snap's blend.
  - **The gate:** standing, the stick past its deadband, the rail toward it past CARVE_RAIL = 25°, Snap not held, and Compress
    held (but for `f15-all`).
  - **The shift:** eased in and out linearly over CARVE_EASE = 0.2 s, by CARVE_SHIFT (0.10 or 0.15 m) or by CARVE_BAND (0.09 m at
    ≤ 6 m/s to 0.14 m at ≥ 7 m/s, from 3.8y's `band-off.out`).
  - **Plumbing:** carried through `PhysicalMode.carveTrimSwitch`, `RideSession`, `SurfZoneSimulation`/`Runner` and
    `stability-ride`. `main.ts` pins it off online.
- **`?carveTrim=f15-steer`** (amendment A, `8f3837e0`): f15's 0.15 m, Compress held, gated on the stick held **while the board
  planes**, with no rail condition. "Planing" is the rider's own latch (`AttachedRider.planing`, `planingStep`: PLANING_SPEED
  and PLANING_DROP on the board's speed through the water), the one the bank's ask uses.
- **The design, stated (rule 2):** the trim's reach is raised for the carve, between the feet. Full W trim plus 0.15 m puts the
  pressure target 0.213 m ahead of the feet's middle, short of the front foot at 0.315 m. No limit, motor, gain, weight or sense
  changes. The sink (rule 13), the stick's ask (rule 10) and Snap are today's, and the shift eases back on the way out (rule 12).
- **How it differs from earlier "weight forward":**
  - 3.8i's E-centre centred the weight at a 2 s turn's release (an exit), and its trims ran backward.
  - The September `rail-change-study.md` moved it forward to keep speed, on the old rider.
  - This one moves it forward during the carve only.
- **Unit tests** (`src/physics/carveTrim.test.ts`, 7) [M]:
  - the switch is read as its five values and is pinned off online;
  - off, every stance rides as today (`525646bb`'s table);
  - on, straight, Snap, and (but for `f15-all`) tall and crouched rides are today's, frame for frame;
  - in a Compress turn the gate is exactly the registered one, the ride is today's until it opens, the share moves at most
    1/0.2 s, the target is today's plus share × shift, and it is back within 0.2 s of the release;
  - `f15-all` acts tall and crouched;
  - a fall drops the share at once;
  - `f15-steer`'s gate is the stick while planing.
- **The probe** `carve-probe.ts`: 3.8y's `place-probe.ts` plus `carveTrim` in `RIDER_KEYS` and a read-only `ct` object in the
  `o` row.

## 2. The benches as run [M]

- **Setup:** his address with the braced legs, organic Canyon, `PERIODS=12`. Every registered arm rode in the same process as
  A0, Ad and the others. S15 rode in its own processes, bundled from `8f3837e0`, against the same A0 (C4: the sea is the same
  in every process).
- **Queues** (`tools/queue.py`): `jobs.txt`, `jobs2.txt` (S15), `jobs3.txt` (held-out, stopped before any row by ruling B) and
  `jobs4.txt` (the registered reversal bench and the byte check, held behind S15).
- **Times (UTC):**
  - b1 17:50–18:28; m8 17:50–18:25; b2 18:08–19:53;
  - S15: b1 18:25–19:33, m8 18:38–19:36, b2 19:33–19:53, reversal 19:36–19:55;
  - the registered reversal bench 19:47–20:17; the byte check 19:53–19:58.
- **Labels** come from the report's own cause rule (`tools/label.sh`, the report bundle `rep2/` from `8f3837e0`).

## 3. b1, the 1 s turn (`out/bench-b1.out`, `out/bench-b1-S15.out`, `out/carve-b1*.out`, `out/lost-b1-S15.out`, `out/lag-b1-S15.out`) [M]

*Balance falls of 36 steer rides per stance (inside the steer / after the release). H is the paired heading toward the steer
from tS 1.0.*

| arm vs base | tall | Compress | Crouch | Compress H by tS 2.5 (pairs; up/down) | H by tS 3.0 | lost / gained | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 0/13 | 0/9 | 0/6 | — | — | — | — |
| F10, F15, B vs A0 | = | 0/9 | = | +0.00° (23; 2/0) | — | 0 / 0 | ✓ ✓ ✓ ✓ (inert) |
| FA vs A0 | 0/13 (fall times move on 11 rides) | 0/9 | = | +0.00° (23; 2/0) | — | 0 / 0 | ✓ ✓ ✓ ✓ (inert) |
| Bd vs Ad (0/10, 0/8, 0/8) | = | 0/8 | = | +0.00° (24; 3/1) | — | 0 / 0 | ✓ ✓ ✓ ✓ (inert) |
| **S15 vs A0** | = | **1/9 (10)** | = | **−0.22° (21; 8/13)** | +8.54° (17; 15/2) | **5 / 2** | **✗ ✗ ✗ ✗** |

- **S15's lost rides** (`out/lost-b1-S15.out`):
  - `s1:w6:compress:left` (balance 3.93): the bank is 39° against 9.5° at tS 3.0, and the rail 33.5° against 4.5°.
  - `s3:w13:compress:left` (2.93): bank 43° against 39° at tS 2.5, moment 113 against 104 N·m.
  - `s3:w3:compress:left` and `:right` (whitewater 3.28 and 4.05): the rail at tS 2.25 is 32° and 28° against 18° and 12°.
    The board runs on into the white water at 8.7–9.8 m/s against 4.0–4.6.
  - `s3:w7:compress:right` (balance 1.93, inside the steer).
  - Gained: `s2:w10:compress:right` and `s3:w6:compress:left`.
- **The lean he asked for (S15, Compress, paired):**
  - bank −0.00° at +0.25 s, −0.36° at +0.5 s (10.4 → 10.2), −0.55° at +1.0 s;
  - the steer's peak bank −0.48° (24.2 → 24.8 median of each);
  - the rail at +1.0 s +1.19°;
  - the wrong way at the entry unchanged (the least yaw rate −12.49 → −12.50 deg/s).
- **The speed (S15):** −0.08 m/s at the release; +0.18 m/s at tS 2.5; the least after the release +0.17 m/s (25 pairs, 14 up).
- **The pull (S15):** G at +0.1 s 0.75 → 1.08 (medians; paired 0.00, 15 pairs), at +0.25 s 0.29 → 0.40 (paired +0.11, 11
  pairs).
- **The after-turn roll-over** (|rail| ≥ 40° and < 5 m/s at the fall − 0.25 s): none on b1 in any arm.

### 3.1 The place over time (S15 against A0, Compress, b1; medians of 36 → 13 rides as they fall; `out/lag-b1-S15.out`) [M]

| tS | the shift added | his place Cz (A0 → S15; paired) | the feet's pressure Nz (paired) | the planing load Lz (paired) | bank (paired) | rail (paired) |
| --- | --- | --- | --- | --- | --- | --- |
| 1.1 | +0.087 | −0.317 → −0.317; 0.000 | 0.000 | 0.000 | 0.0 | 0.0 |
| 1.5 | +0.150 | −0.279 → −0.241; +0.042 | +0.047 | +0.054 | −0.4 | −0.2 |
| 1.75 | +0.150 | −0.275 → −0.200; +0.071 | +0.082 | +0.098 | −1.7 | −1.5 |
| 2.0 (release) | +0.138 | −0.250 → −0.161; +0.089 | +0.099 | +0.110 | −0.6 | +1.2 |
| 2.25 | 0 | −0.254 → −0.155; +0.095 | +0.113 | +0.125 | +0.3 | +2.0 |
| 2.5 | 0 | −0.250 → −0.190; +0.067 | +0.078 | +0.067 | +6.9 | +7.5 |
| 2.75 | 0 | −0.258 → −0.227; +0.042 | +0.051 | +0.037 | +12.6 | +11.1 |
| 3.0 | 0 | −0.275 → −0.256; +0.029 | +0.027 | +0.031 | +12.4 | +10.4 |

- His place reaches about 0.09 m of the 0.15 m shift by the release, and its most only after the shift is gone [M].
- The planing load follows his place 1:1 (`Lz` +0.11 to +0.13 m against `Cz` +0.09). [I] The board trims under him, as 3.8y
  found.
- The m8 read (`out/lag-m8-S15.out`) is the same: +0.04 at +0.5 s, +0.084 at the release, most (+0.092) at tS 2.25.

## 4. b2, the 2 s turn (`out/bench-b2.out`, `out/carve-b2.out`, `out/lost-b2-S15.out`) [M]

| arm vs base | tall | Compress | Crouch | Compress H by tS 2.5 | H by tS 3.0 (release) | lost / gained | after-turn roll-over |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 9/11 (20) | 9/11 (20) | 8/10 (18) | — | — | — | 3 |
| F10, F15, B | = | 9/10 (19) | = | +0.00° (21; 6/5) | +0.00° (16; 5/7) | 0 / 1 | 1 |
| FA | 9/12 (21) | 9/10 (19) | = | +0.00° | +0.00° | 1 / 1 | — |
| Bd vs Ad (19) | = | 18 | = | +0.00° (22; 6/6) | +0.00° | 0 / 1 | — |
| **S15** | = | **12/9 (21)** | = | −0.15° (19; 8/11) | **+15.78° (12; 12/0)** | 1 / 0 | 0 |

- **On the 2 s turn the registered gate does open** (25 of 36 Compress turns, median at tS 2.13). F10, F15 and B then gain one
  lasting ride (`s3:w9:compress:left`) and cut the roll-over after the turn from 3 to 1. The heading is unchanged (+0.00°) and
  the lean too (peak bank +0.00°, 42.6 → 42.2).
- **S15 on the 2 s turn:**
  - it leans in further: peak bank +3.02° (20 up, 7 down; medians 42.6 → 54.8), peak rail +2.05°, rail at tS 2.5 29.5° against
    18.4°;
  - the 12 rides still up at the release have turned +15.8° further, all 12 up;
  - but 3 more fall inside the steer (12 against 9), and `s2:w15:compress:left` (lasting with A0) goes over at 3.62 s, bank 49.6°
    against 28° at tS 3.0;
  - its pull 0.25 s after the deep rail is lower (−0.09, 20 pairs).
- No `p` rows were taken on b2 (registered), so no place is read there.

## 5. m8, his way, and rule 5 (`out/hisway-m8*.out`, `out/carve-m8.out`, `out/gate-m8.out`, `out/lag-m8-S15.out`) [M]

| arm vs base | balance falls (by 5 s) | lost / gained | sooner at ≥ 3 m/s | sooner below 3 m/s | H by tS 2.5 | after-turn roll-over |
| --- | --- | --- | --- | --- | --- | --- |
| A0 | 12 (7) | — | — | — | — | 5 of 12 |
| F10, B | = | 0 / 0 | 0 | 0 | +0.00° | 5 |
| F15 | 12 (8) | 0 / 0 | 1 (6.6 m/s) | 0 | +0.00° (18; 0 up) | — |
| **S15** | 12 (11) | 0 / 0 | **3** (5.8, 7.5, 7.7 m/s) | 2 (−0.02, 0.32) | **+6.40° (16; 14 up)** | 5 of 12 |

- **The registered gate opens on 4 of the 20 his-way rides standing through the stick on m8.** His rail in the stick peaks at 18.8° [16.9, 21.7].
- **S15's sooner falls:**
  - `med:s1:w6:hisway:left`: 3.55 → 3.07 s;
  - `med:s3:w6:hisway:left`: 5.27 → 2.47 s;
  - `med:s3:w6:hisway:right`: 5.48 → 2.43 s.
  - The last two go over about 0.45 s after the release. That is the same path as on b1.
- **S15's speed and lean:**
  - the least speed after the release is +1.19 m/s (16 of 20 up);
  - the bank at the release is +1.9°, and the rail +3.8°;
  - the pull at +0.25 s is +0.15 (13 of 17 up).
- **The roll-over after the turn is unchanged in count** (5 of 12 balance falls in every arm). Its rides move: S15's come at
  3.67–5.07 s at −0.02 to 4.49 m/s.

## 6. The reversal bench, Compress (`out/rev-b1.out`, `out/rev-b2.out`) [M]

*Big seeds 1–3, `compress:rev` and `compress:revR`, 36 stood per arm. Read by 3.8r's `rdesign.py`: the balance falls within the
hold (before / during / after the reversed stick), the lasting rides, the paired new-way heading 1 s after the reversal
(H +1.0) and the reversal lines R1–R4. The registered arms against A0; Bd against Ad.*

| bench | arm | balance falls (hold) | lasting (lost, gained) | H +1.0 (pairs; up/down) | old-way gain | R1 R2 R3 R4 |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | A0 | 0/7/2 (9) | 15 | — | — | — |
| b1 | F10, F15, B, FA | = (9) | 15 (0, 0) | +0.00° (20; 1/1) | 0.00° | ✗ ✗ ✓ ✓ (inert) |
| b1 | Bd vs Ad | = (9) | = (0, 0) | +0.00° (20) | 0.00° | ✗ ✗ ✓ ✓ (inert) |
| b1 | **S15** | **1/5/7 (13)** | **9 (7, 1)** | **−11.95° (18; 1/17)** | −7.82° | ✗ ✗ ✗ ✗ |
| b2 | A0 | 9/7/3 (19) | 3 | — | — | — |
| b2 | F10 | 9/10/0 (19) | 3 (0, 0) | +0.00° (11) | 0.00° | ✗ ✗ ✓ ✓ |
| b2 | F15, B, FA | 9/10/1 (20) | 2 (1, 0) | +0.00° (10) | 0.00° | ✗ ✗ ✗ ✗ |
| b2 | Bd vs Ad | = (19) | = (0, 0) | +0.00° (12) | 0.00° | ✗ ✗ ✓ ✓ |
| b2 | **S15** | **12/10/0 (22)** | **0 (3, 0)** | −20.0° (2; 0/2) | −12.99° | ✗ ✗ ✗ ✗ |

- **S15 slows the reverse turn sharply** [M]. On b1 the new-way heading 1 s after the reversal is 12° less (17 of 18 pairs down,
  both sides: −13.1° left first, −9.4° right first). The balance falls after the reversal go from 1 on the new side to 5. 7 lasting
  rides are lost.
- [I] This is the same lag as §3.1: the forward place built up in the first turn is still there when the stick reverses, so the
  old rail stays set. The reversal is a release followed at once by a new steer, and the shift's ease-out does not move him back
  in time.
- **On the 2 s reversal F15, B and FA lose one lasting ride** (`s3:w9:compress:rev`), with 20 falls against 19. There the
  registered gate does open, in the first 2 s turn [M].
- C2: every arm equals A0 before tS 1.0 on the reversal bench (10,800 rows each, b1 and b2) [M].

## 7. The lab's rows at 20° and 30° by place (the coordinator's item 4) [M, from the earlier rounds' lab]

S15 acts mostly at 15–25° of rail, at 5–12 m/s. G after 8 s on the rail (s steady, r ringing; L@t lost t s in).

| v, rail | −0.35 | −0.30 | −0.25 | −0.20 | −0.15 | −0.10 | −0.05 | 0.00 | +0.05 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4, 20° (3.8x amend. D) | | lost | | | 0.853 s | | | lost@2.25 | |
| 5, 20° (3.8x) | | 0.823 | | | 0.912 | | | 0.965 | |
| 6, 20° (3.8x) | | 0.861 | | | 0.895 | | | 0.956 | |
| 5, 30° (3.8y) | L@0.98 | L@2.40 | 0.853r | 0.904r | 0.956r | 0.980s | 0.998s | 1.024r | L@1.38 |
| 6, 30° (3.8y) | 0.814r | 0.866r | 0.877r | 0.894r | 0.937r | 0.961s | 0.986s | 1.010s | 1.011s |
| 7, 30° (3.8y) | 0.831r | 0.839s | 0.859s | 0.866s | 0.899r | 0.928s | 0.955s | 0.990r | 0.971r |
| 8, 30° (3.8y, amend. B) | 0.809r | 0.802r | 0.820s | 0.840s | 0.865s | 0.867s | 0.911s | 0.948r | 0.957r |
| 9, 30° (3.8y, amend. B) | 0.787r | 0.789r | 0.780s | 0.790s | 0.808s | 0.822s | 0.863s | 0.882s | 0.938s |
| 10, 30° (3.8y, amend. B) | 0.773s | 0.771r | 0.768s | 0.774r | 0.775s | 0.793s | 0.795s | 0.840s | 0.858s |

- **A correction to the ruling's note:** the 20° rows are not in 3.8y's `band-off.out`, which holds 30°, 40° and 45° only. They are
  3.8x's amendment D cells (the rider at −0.30, −0.15 and 0.00 m; `rail-pull/README.md`). Its numbers agree with the note: at
  5–6 m/s on 20°, G rises 0.82–0.86 → 0.90–0.97 from −0.30 to −0.15..0.00.
- **On 20–30° the lab pulls more with the weight forward at every speed** from 5 to 10 m/s. At 9–10 m/s the gain is small
  (0.78 → 0.86 at 30°) [M].
- [I] So the lab says S15's forward place should pull harder on a held 20–30° rail. The game's turns do not hold the rail:
  - the place arrives around the release (§3.1);
  - on b1 the pull rises a little (+0.11 at +0.25 s);
  - on m8 it rises more (+0.15);
  - the cost is in the exit.

## 8. Controls [M]

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 identical on every field (`out/quick-cmp.out`) |
| C2: each arm = its base up to the frame its gate first opens (every row kind, `tools/gatesame.py`) | b1: F10/F15/B 209,456, FA 191,941, Bd 211,672, S15 180,517 rows, all equal; m8: 46,661 (F10–FA), 50,850 (Bd), 27,661 (S15); b2: 164,276 (F10/F15/B), 145,066 (FA), 167,056 (Bd), 150,533 (S15): all equal |
| C2: each arm = its base before tS 1.0 | b1 58,269; m8 13,689 (Bd 13,599); b2 48,558 rows per arm: all equal |
| C3: F10, F15, B (and S15) = A0 on the tall, crouched and straight rides and the twin | b1 138,807; m8 15,378 rows: all equal |
| C4: A0 = 3.8y's saved A0 rows | b1 45,735, m8 31,094 rows (f, o, w, b, r, p): all equal; so S15's own processes ride A0's water |
| C5: `tsc -b`; the touched suites | `tsc -b` clean at `2e372fb5`; 12 physics/game files 401 passed, 8 expected fails at `2e372fb5` (`out/vitest-physics.out`; 400 + 8 at `568b8016`); the 4 wave files 158 passed at `568b8016` (`out/vitest-wave-first-568b8016.out`, 8,125 s under load); their rerun at `2e372fb5` was paused by the coordinator at 20:46 UTC while he played (`out/vitest-wave.out` holds whichever run finished last) |
| C5: the Canyon byte check (3,600 steps, 19:53–19:58 UTC) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) |

- **The gate cut's first read missed one Bd ride** (b1 s3 `compress:right` w3). It differed before its first `on` frame because
  the `o` row is the frame's last substep: the gate had opened and shut inside one frame, leaving a share. The reader now cuts
  at the first frame with `on` or a share. With that, all equal [M].

## 9. Predictions against results

| | prediction | result |
| --- | --- | --- |
| P1 | the gate opens on fewer than half the b1 Compress turns (p 0.6) | ✓ 9 of 36 |
| P2 | F15's H by tS 2.5 within ±2° of A0's (p 0.6) | ✓ +0.00° |
| P3 | one of F10, F15, B meets lines 1–3 on b1 (p 0.35) | ✓ formally, by not acting (ruled not candidates) |
| P4 | F15 moves his place in the gate's frames forward by 0.08–0.15 m (p 0.6) | ✗ +0.000 (9 pairs); S15 +0.09 by the release |
| P5 | the pull at +0.25 s higher with F15 (p 0.5) | ✗ equal; S15 +0.11 (b1), +0.15 (m8), −0.09 (b2) |
| P6 | FA changes tall or crouched balance falls on b1 by 2 or more (p 0.5) | ✗ 0 (fall times move on 11 tall rides) |
| P7 | no arm changes the m8 roll-over count by more than 2 (p 0.6) | ✓ 5 in every arm |
| P8 | S15 turns Compress further by tS 2.5 on b1 (p 0.5) | ✗ −0.22° (+8.5° by tS 3.0) |
| P9 | S15 meets lines 1–3 on b1 (p 0.4) | ✗ |

## 10. For Vicente

- I tried moving his weight forward while he carves, as the test board says a deep turn needs.
- As first built it only switched on past 25° of rail. In your turns the board rarely tilts that far while you hold the stick.
  In Compress it peaks near 20°. So that version did almost nothing.
- The second version moves the weight forward for as long as you steer.
- His weight does go forward, about 9 cm, but slowly. It gets there just as you let go of the stick.
- So the board keeps carving after you let go, and he stays leaned in. On short turns that loses 5 rides that used to last.
- On your own way of riding on Medium waves it turns about 6° further and keeps more speed. But three falls come sooner.
- While you hold the stick he does not lean in any further. The lean you asked for does not come from this.
- It also makes the quick turn back the other way slower: about 12° less after a second, with more falls.
- Nothing is ready to ride. Nothing changes in the game unless the switch is on.

## 11. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The switches list:** add `?carveTrim=f10|f15|band|f15-all|f15-steer` (3.8z): "the feet's pressure moved forward in a
   carve.
   - The four rail-gated values are inert: the rail passes 25° on 9 of 36 Compress turns, mostly in the fall.
   - `f15-steer` moves his place about 9 cm forward by the release. The turn runs on after it, with more falls (b1 10 against 9,
     5 lasting rides lost), and the reverse turn is 12° slower 1 s after the reversal."
2. **"What goes wrong in Compress and Crouch (measured)",** after the 3.8y item, **3.8z:** "His weight moved forward follows the
   pitch ankle's target about a second late (+0.04 m at +0.5 s, +0.09 at the release). A forward place that arrives at the
   release holds the rail set when he lets go: the board carves on and he goes over. In Compress the steer peaks near 20° of
   rail (b1 19.5°, his way 18.8°); standing tall it reaches 28°."
3. **"Where the turn comes from":** after 3.8y's line add "3.8z: moving the pressure target forward does not move him in time;
   his place lags it by about a second."
4. **The trim (W/S) entry:** add "3.8z: a carve's 0.15 m forward target reaches about 0.09 m of place after 1 s."
5. **"What is open":** add **3.8z**: "weight forward in a carve, measured; not a candidate. The place's lag, not its target, is
   what a next design would have to move."
- `TRIM_PRESSURE` and `copTarget.z` keep their line numbers' meaning. `AttachedRider.ts` grew by about 90 lines (the constants
  after `EntryPace`, `carveTrimStep` before `balanceStep`), so line numbers the page quotes after line 474 move by up to +90.

## 12. What is his to decide

- **Rule 5:** S15's sooner falls on his way (3 at 5.8–7.7 m/s, 2 at a crawl). Nothing is offered to ride, so this is only for the
  record.
- **Whether the next round attacks the lag:** how fast his place follows a target, the pitch ankle's pace. Rather than where the
  target is. That is a change to the balance's actuation, and the defaults are his.
- Nothing is served. No default changes.

## 13. What is not done

- **No held-out seeds or full report for any arm:**
  - the registered arms by ruling B;
  - S15 failed lines 1–3 on b1.
- **No place on b2:** `p` rows were not registered there.
- **FA's tall and crouched reversals were not run** (the reversal bench is Compress only, registered).
- **The lag's cause is inferred, not traced:** the pitch ankle's reference time, its stiffness and the board's trim. No pitch
  ledger was read for it.

## 14. Where everything is

- **This folder:**
  - `BRIEF.md`, `REGISTRATION.md` (§10 amendment A, §11 amendment B), `README.md`;
  - `jobs.txt`, `jobs2.txt`, `jobs3.txt` (stopped before any row), `jobs4.txt`;
  - `carve-probe.ts`, `tools/`, `out/`.
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38z/`):
  - `runs/{b1,b2,m8}/{A0,F10,F15,B,FA,Ad,Bd,S15}/` and `runs/r/{b1,b2}/…`;
  - `rep/quick-off/`, `byte/`;
  - `bin/` (`568b8016`) and `bin2/`, `rep2/` (`8f3837e0`);
  - `queue*.log`.
- **Recompute:** `zsh tools/read_all.sh ctl-b1 b1 ctl-m8 m8 r quick byte` and the S15 reads named in each section's heading
  (`bench.py`, `carve.py`, `lag.py`, `gate.py`, `hisway.py`, `lost.py`, `gatesame.py`).

## 15. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 23:31 UTC. My reader is `r38z.py` in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38z-review/`.*
*Committed from a scratch worktree, because the app's worktree guard now refuses writes inside `.claude/worktrees/`.*

**Verdict: no arm passes.**
- The 25° arms are inert by their gate. That gate was my brief's error: the game's Compress steer peaks near 20° of rail.
- `f15-steer` fails rule 9 on b1, because his place lags the shift by about a second.

### 15.1 What I checked

**`r38z.py`, from the saved rows, S15 against A0, braced:**
- **b1:**
  - falls 13/10/6 against 13/9/6;
  - 5 lasting rides lost, the same five as §3: `s1:w6` and `s3:w13` `compress:left`, `s3:w3` both sides, and `s3:w7` right. 2 gained;
  - Compress H by tS 2.5 −0.22° (21 pairs; 8 up, 13 down), and by tS 3.0 +8.54° (17 pairs; 15 up, 2 down).
- **m8, his way steered:**
  - H by tS 2.5 +5.99° (16 pairs; 14 up, 2 down). The README has +6.4°.
  - The least speed through the water over tS 2–4: +0.67 m/s (20 pairs; 18 up). The README's +1.19 m/s reads a different window.
  - 5 balance falls come 0.25 s or more sooner. By my speed read (`vW` at the fall), four are at 3.1–7.0 m/s and one at 2.8 m/s.
    The README splits them 3 and 2. The count agrees.

**C5, which the builder could not finish** (the guard refused its edit at 23:28; it did not work around it):
- The wave-suite rerun at `2e372fb5` was paused at 20:46 and resumed at 21:39. Its result was not captured.
- `out/vitest-wave.out` is the `568b8016` run: 4 files, 158 passed.
- [I] The only source change between `568b8016` and `2e372fb5` is the readers (amendment B), so the wave suites' result stands.

### 15.2 What I take from it

1. **A shift in the pressure target reaches his place about a second late.**
   - [M] The place is +0.04 m at +0.5 s and +0.09 m at the release.
   - So a weight move timed to the steer lands after it, and the board holds its rail after the release.
   - [I] A stance placed forward from the start has no such lag. That is 3.9b, now running (`claude/stance-forward`).
2. **On his way the forward place keeps speed and turns further,** but brings falls sooner. [M]
   - That is the same trade as the faster entry (3.8u, 3.8v), and the rule 5 question is his.
3. **Not to retry:** a carve-time weight shift through the pressure target, unless its lag is solved first.

— Claude (*coordinator, surfer track*), 2026-12-03
