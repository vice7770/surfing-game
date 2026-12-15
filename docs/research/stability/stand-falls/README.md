# 3.9x phase 1: the falls just after a slow stand. Do they come from the catch or from the balance?

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-14, about 17:05 UTC. Branch `claude/stand-falls`, from his
build `28d77bf7`. Measurement only: nothing in `src`, no probe, no design. The registration
([REGISTRATION.md](REGISTRATION.md), `c7dd75a3`) was pushed at 15:49 UTC; the first run started at 15:50:21 UTC.*

**The water and the rides.** The Canyon, Big waves on `vb`, his full address of today plus `&fastRail=on` (3.9w's
on arm), 12 periods a seed, seeds 1–20, 8 s rides. Speeds are through the water, m/s. Times are seconds after the
stand (tS). Three drives on every wave, all with the stick centred:
- `hisway`: Compress from 0.2 s, and the trim forward from the stand until 4.4 m/s;
- `compress:straight`: Compress from 0.2 s and no trim;
- `none:straight`: neither.

Each wave also carries one prone `twin`, the same rider kept lying on the board.

Tags: [M] measured, [C] computed from measured rows, [L] literature or earlier rounds, [I] inferred.

## 1. The answer

**On his way, the falls just after a slow stand come mostly from the catch [M].** The registered reading
(§4.4, `hisway`, seeds 1–20, threshold 3.6 m/s) gives:
- **W 16 of 22** falls (0.73, at least two thirds);
- **B 0**;
- D 1;
- X 5.

So the reading is **"mostly the catch"**. The reading is the same at 4.2 m/s. At 3.0 m/s it is "both" (W 13, B 3).

- **The twin test splits the stands cleanly [M].** Every `hisway` stand whose twin keeps 3.6 m/s through +0.7 s lasts
  2 s: 80 of 80. Of the 20 stands whose twin is under 3.6 m/s at +0.7 s, 16 fall before 2 s. Three of the other four
  fall later, at 2.0–4.9 s.
- **The speed at the stand says the same thing [M].**
  - Under 4 m/s, 16 of 17 stands fall before 2 s.
  - At 4–5 m/s, 6 of 37 fall.
  - At 5 m/s or more, 0 of 55 fall.
- **Compress makes no difference here, and the trim adds nothing on top [M].**
  - Compress alone: 23 falls against 22, with a paired median change of 0.00 s.
  - The trim on top: 22 against 23, also 0.00 s.
- **The balance's own loop (3.5v's sign) is absent [M].** It appears on 0 of 109 stands.
- **[I] The pattern is 3.5t's and 3.5z's, measured again on today's build.**
  - The falling stands are nose-up, tail-deep and high on a flat part of the face.
  - The board slows while the crest closes on it.
  - Then the rider goes over sideways, at a median 71° of rail.

## 2. Controls

| control | result |
| --- | --- |
| **R0:** seeds 1–5, `hisway`, against 3.9w's on arm (`<scratch>/39w/runs/on/`, built from `1834de33`), step for step | **PASS** [M]. 79,796 of 79,796 `hisway` rows are byte-identical (f, o, w, b, kv, p, r, lc, stand, summary): 10,071, 23,974, 21,304, 13,770 and 10,677. `built` and `weights` are identical. `control` differs only in `scripts`, `variants` and `spinUp`, and `done` only in `seconds`. These are expected: the scripts and variants differ by construction, and `spinUp` is the orchestration's known field ([out/r0.txt](out/r0.txt)) |
| **R1:** a second reader ([tools/r1.py](tools/r1.py)) recounts the classes at 3.0, 3.6 and 4.2 m/s and the speed bands from the raw rows | **Matches** [M] every cell of [out/tables.md](out/tables.md), for all three scripts, falls and lasting stands. The check is mechanical ([out/r1.txt](out/r1.txt)) |
| **R2:** the twin is the same on every script of a wave | **Holds by construction, and shown** [M]. There is one `twin` per wave: 290 waves, none with two. The bench places every rider of a wave at the same point and time, and the riders never push the water. On 290 of 290 waves, every script's cue time equals the twin's, and the three scripts pop and stand at the same time. So the twin is the same rider on the same path up to the pop |
| The new key's rows | The twin's new `tx` rows give the same speed as the bench's own `tw` rows on 71,359 of 71,359 steps [M] |
| No game code | `git diff 28d77bf7 -- src scripts` is empty |

**Two notes on the controls:**
- **My first R0 comparator counted the key's new `sx` rows as `hisway` rows** and so reported a false difference.
  Seeing it showed me the first `sx` row of five stands. I fixed the tool to leave out the two new row kinds, as the
  registration describes them (§B), and reran it. Both outputs are in the rows folder.
- **The twin's rows run from the stand to +1.0 s on 16 of the 22 `hisway` falls** [M]. On the other six:
  - the five X falls have no row at +0.7 s;
  - on s11w7 the twin's last row comes between +0.7 and +1.0 s.

## 3. The counts by class (§4.3, with the coordinator's accepted change A.1)

Falls before tS 2.0 and lasting stands, by the twin test. Shares are of all falls in the row.

| script | group | n | 3.0 m/s: W / B / D / X | 3.6 m/s: W / B / D / X | 4.2 m/s: W / B / D / X |
| --- | --- | --- | --- | --- | --- |
| `hisway` | falls | 22 | 13 / 3 / 1 / 5 | **16 / 0 / 1 / 5** | 16 / 0 / 1 / 5 |
| `hisway` | lasting | 87 | 0 / 84 / 0 / 3 | 4 / 80 / 0 / 3 | 7 / 74 / 3 / 3 |
| `compress:straight` | falls | 23 | 13 / 4 / 1 / 5 | 17 / 0 / 1 / 5 | 17 / 0 / 1 / 5 |
| `compress:straight` | lasting | 86 | 0 / 83 / 0 / 3 | 3 / 80 / 0 / 3 | 6 / 74 / 3 / 3 |
| `none:straight` | falls | 22 | 13 / 3 / 1 / 5 | 15 / 1 / 1 / 5 | 15 / 1 / 1 / 5 |
| `none:straight` | lasting | 87 | 0 / 84 / 0 / 3 | 5 / 79 / 0 / 3 | 8 / 73 / 3 / 3 |

There are 109 stands per script; 181 waves per script had no stand. The three scripts stand on the same 109 waves.

**The twin's speeds** [M], `hisway`, medians at the stand's sea time, +0.7 s and +1.0 s:
- **W falls (16):** the twin is at 3.48, 2.57 and 2.24 m/s; the riders themselves stand at 3.82;
- **lasting stands (87):** the twin is at 5.16, 6.16 and 6.71 m/s; the riders stand at 5.83.

On the W waves, the wave is already losing the prone board as the rider stands. On the lasting waves it is carrying the
board faster. Every twin speed is in the per-fall table in [out/tables.md](out/tables.md).

**The X falls** (5; the same five waves on every script) [M]:
- s5w5, s13w7, s17w7: the twin itself had fallen off. On s5w5 it fell 0.77 s before the stand, at 1.69 m/s. On the
  other two it fell 0.08–0.25 s after the stand, at 1.3–1.5 m/s.
- s6w9: the crest had passed the twin, which was at 1.55 m/s, so the bench stopped stepping it 1 s later. The rider
  also stood 2.3 m behind the crest.
- s2w11: the bench's 20 s trial dropped the twin at 19 s, 0.28 s after a late stand, at 3.38 m/s.

[I] So four of the five also point to the catch. They are counted as registered: in the denominator, and in neither
W nor B. Counted the hard way, with all five X falls and the D fall as "not catch", W is still 16 of 22.

**The D fall** (s3w12, the same on every script) [M]:
- The twin dips from 3.86 to 2.15 m/s inside the window, is back at 5.16 at +0.7 s, and is at 1.93 by +1.0 s.
- The rider stands at 4.62 m/s, 3.9 m ahead of the crest, on a 20° slope.
- The rider falls at 0.45 s with the capture point past the nose: 3.5z's N, the whitewater at the foot.

**The B falls:**
- On `hisway` there are none at 3.6 m/s.
- At 3.0 m/s there are three: s1w8, s1w13 and s7w4. Their twins are at 3.09–3.49 m/s at +0.7 s, so they sit on the
  threshold.
- The only B fall at 3.6 m/s on any script is `none:straight` s9w5, a 5.18 m/s stand that falls at 0.75 s. On the same
  wave, Compress carries the rider to 6.6 s.

## 4. The reading (§4.4) with its sensitivity, the speed bands and Compress

### 4.1 The reading, `hisway`, seeds 1–20 [C]

| threshold | W | B | D | X | W share | B share | reading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3.0 m/s | 13 | 3 | 1 | 5 | 0.59 | 0.14 | both |
| **3.6 m/s (registered)** | **16** | **0** | **1** | **5** | **0.73** | **0.00** | **mostly the catch** |
| 4.2 m/s | 16 | 0 | 1 | 5 | 0.73 | 0.00 | mostly the catch |

### 4.2 The fall rate by the speed at the stand [M]

| band (m/s) | `hisway`: falls / lasting | `compress:straight` | `none:straight` |
| --- | --- | --- | --- |
| under 2 | 3 / 0 | 3 / 0 | 3 / 0 |
| 2–3 | 3 / 0 | 3 / 0 | 3 / 0 |
| 3–4 | 10 / 1 | 11 / 0 | 9 / 2 |
| 4–5 | 6 / 31 | 6 / 31 | 6 / 31 |
| 5 or more | 0 / 55 | 0 / 55 | 1 / 54 |

### 4.3 Compress, and the trim on top, paired on the same waves [M]

109 waves stood on every script. Paired fall times are censored at the 8 s hold.

| comparison | falls before 2 s | waves where either falls | paired fall time, median | later / sooner / same | rescued / lost |
| --- | --- | --- | --- | --- | --- |
| **Compress alone** (`compress:straight` against `none:straight`) | 23 against 22 | 24 | 0.00 s | 10 / 11 / 3 | 1 (s9w5) / 2 (s1w13, s20w1) |
| **The trim on top** (`hisway` against `compress:straight`) | 22 against 23 | 23 | 0.00 s | 10 / 4 / 9 | 1 (s20w1, 1.90 → 2.68 s; it still falls) / 0 |

The pair-by-pair times are in [out/tables.md](out/tables.md). Most pairs differ by under 0.25 s.

- **The falls' timing against Compress** [M]: no fall on any script comes before 0.2 s, when Compress begins. Every
  fall comes during it, at a median 1.16 s (`hisway`), 1.18 s (`compress:straight`) and 1.05 s (`none:straight`).
- **The same waves fall on every drive** [M]: the 22–23 falls of each script lie on the same waves, with one or two
  exceptions.

## 5. The mechanism, as the rows show it

### 5.1 At the stand and after [M]

Medians for `hisway`, W falls (n = 16; n = 12 at 1.0 s, since 4 fell before it) against the lasting stands (n = 87):

| | vW | metres ahead of crest | face fraction | slope under board | pitch (+ nose up) | tail under (m) | rail |
| --- | --- | --- | --- | --- | --- | --- | --- |
| W, tS 0 | 3.82 | 2.02 | 0.94 | 8.0° | +6.7° | 0.17 | −0.2° |
| W, 0.25 | 3.55 | 2.10 | 0.95 | 7.2° | +5.2° | 0.17 | +0.9° |
| W, 0.5 | 2.85 | 1.19 | 0.95 | 6.1° | +12.8° | 0.20 | +1.4° |
| W, 1.0 | 1.58 | 0.00 | 0.99 | 4.0° | +22.5° | 0.33 | +1.2° |
| lasting, tS 0 | 5.83 | 2.79 | 0.79 | 18.0° | −15.5° | −0.01 | 0.0° |
| lasting, 0.5 | 6.93 | 3.69 | 0.67 | 18.3° | −16.0° | −0.01 | 0.0° |
| lasting, 1.0 | 8.93 | 5.35 | 0.44 | 16.4° | −12.7° | 0.03 | −0.1° |

The tail is 3.5z's measure: the bottom 5 cm in from the tail on the centre line, metres under the surface.

- **[I] What the table shows:**
  - The W stands are near the top of the face (0.94), on a slope less than half as steep, nose up, with the tail
    0.17 m under.
  - The board slows, the nose rises, and the crest closes from about 2 m to 0 m by 1 s.
  - The lasting stands are lower (0.79), on an 18° slope, nose down by 15°, and they run away from the crest.
- **The same contrast at the stand on 3.5z's build** [L]: tail 0.376 m against 0.022 m, and twin 2.4 against 4.9 m/s.

### 5.2 The fall [M] (`hisway`, 22 falls)

- **The fall test:** capture 13, posture 9.
- **The nearest limit on the last attached step:** the capture margin 16, posture 6.
- **The rail at the fall:** a median |71°|.
- **Roll:** into the face 10, out 12.
- **The capture point's side:** left or right 15, nose 4, tail 3.
- **The nose relative to the stand:** up on 17 of 22.

### 5.3 Within W: 3.5z's subclasses [M, the classes as registered]

| subclass | count | how read |
| --- | --- | --- |
| T, the tail stall (pitch ≥ +15° and vW < 3.0 while more than 0.5 m ahead of the crest) | 3 | s5w6, s7w4, s11w14 |
| N, the whitewater at the foot (froth ≤ −0.05 W, capture point past the nose) | 3 | s5w4, s6w10, s13w11 |
| L (froth, capture point past the side) | 2 | s6w4, s11w7 |
| other | 8 | see below |

**The eight "other"** (s1w8, s1w13, s9w3, s13w9, s14w2, s15w7, s16w2, s18w17) [M]:
- They stand 0.6–1.6 m ahead of the crest. s13w9 stands 3.3 m ahead, with the crest past it by 0.5 s.
- By 0.5 s they are 0.2–1.5 m ahead, at 2.7–3.6 m/s.
- The nose rises 7–35° by the fall.

[I] So the T mark does not fire, because the crest reaches the board before the speed drops under 3.0 m/s. This is
3.5t's "stall over the crest": the board stands at the very top of the face and the crest passes under it.

The tail at the stand is 0.17 m (median, W). Over all six W subclasses the fall is a stall of a board the wave is
leaving. The difference is whether the crest or the whitewater reaches it first.

### 5.4 "What goes first" (registered for B; there are no `hisway` B falls, so it is shown for every fall) [M]

| | roll (rail ≥ 15° held to the fall) | pitch (+10° held to the fall) | legs (reserve ≤ 0.10) |
| --- | --- | --- | --- |
| W falls (16) | 4 | 10 | 2 |
| X falls (5) | 3 | 2 | 0 |
| D fall (1) | 0 | 0 | 1 |

[Sensitivity](out/tables.md), with rail 10°/25° and pitch 7°/15°: on the W falls the pitch-first count runs 5–10, the
roll-first 4–9, and the legs 2 at every threshold.

### 5.5 The balance [M]

- **The lowest reserve over [0, min(2 s, the fall)]:**
  - falls: 0.00 at a median tS 1.02 (22);
  - lasting: 0.34 at tS 0.20 (87).
- **The schedule:**
  - The speed the balance's tick is handed (`kSp`) at the stand is a median 3.35 on the falls (vW 3.73) and 5.61 on
    the lasting stands (vW 5.83).
  - With `plantFloor=6`, the design row it reads is 6 for every fall (kSp at most 5.21) [C].
- **3.5v's sign** (the largest |raw ankle command| in +0.1–0.2, +0.2–0.3 and +0.3–0.4 s, rising window on window and
  past the ankle's room) **is present on 0 of 109 `hisway` stands**:
  - The falls' maxima *fall*: 6.1°, 3.9° and 2.1° (medians), against 2.8°, 1.7° and 0.8° on the lasting stands.
  - The rail's peak-to-peak by window is 2.2°, 1.0° and 0.8° on the falls.
  - Only the X falls start larger: 18.9° in the first window, falling to 2.4°.

  [I] The roll loop that 3.5v found below a 4.5 m/s schedule does not run here. The floor holds the design at 6 m/s,
  as 3.5v's arm intended.

### 5.6 The stand itself [M]

- **The cue to the stand is 1.20 s on every stand.** The cue and the pop are the same frame, and the pop-up is the
  game's 1.2 s.
- **The pop-up's report does not separate the falls from the lasting stands:**
  - `frontShare` 0.79 against 0.79;
  - `landingPeak` 1.83 against 1.67 body weights.
- **The game's own stand check** (`standRefusal`, "the rider stands anyway"):
  - falls: `sinking` 10, `feet under water` 6, `strained` 1, none 5;
  - lasting: `sinking` 55, `strained` 28, none 4.

  So `sinking` does not separate them. `feet under water` comes on 6 of 22 falls and on none of the 87 lasting stands.

## 6. Reports beside the reading (§5 of the brief)

- **Where the rider stands** [M]: `hisway` falls stand a median 2.44 m ahead of the crest (range −2.3 to 6.5) at
  3.73 m/s (13 km/h), at face fraction 0.90. Lasting stands are 2.79 m ahead (1.1 to 5.4) at 5.83 m/s (21 km/h), at
  0.79.
  - **Against 3.9u's "2.7 m ahead of the crest, at about 18 km/h"** [L]: the place is the same. The speed is the
    mixture of the two groups: falls at 13 km/h and lasting stands at 21.
  - The metres ahead do not separate the groups; the speed, the face fraction and the slope do.
- **Fall timing against Compress** [M]: no fall comes before Compress begins at 0.2 s (0 of 22, 23 and 22). Every fall
  comes during it.
- **Real take-offs** [L] (movement map on `claude/the-record`, "Paddle and pop-up"; clips 28, 29, 30a, 6, 16 and 30b;
  no new reads):
  - Real pop-ups are shorter than the game's 1.2 s: in clip 28 (Medina, the one measured slow-motion factor), hands
    planted to standing takes 0.81 ± 0.10 s.
  - The rider lands low and folded forward.
  - In clip 30a the board swings from pointing down the face to along the wave while the rider rises.
  - No clip shows the catch's speed, so the footage cannot say how fast a real board is going when the rider stands.

## 7. Prior attempts found

| round | what it tried | what came of it |
| --- | --- | --- |
| 3.5t (2026-11-23) | Diagnosed the slow take-off falls | A stall after the crest passes, not a balance fault. The cue lit before the board could carry a stand |
| 3.5u | `?cueLater=on`: the cue waits for 3.6 m/s through the water | In his address. Here the cue and the stand are 1.2 s apart, and the falls stand at a median 3.7 m/s |
| 3.5v | Low-speed balance loop; `plantFloor=4.5/6`, `faceTrim` | `plantFloor=6` in his address; its loop sign is absent here (§5.5) |
| 3.5w / 3.5y | `?plantSpeed=face`, `taper`, `taper6` (equivalent-speed tables) | Taper lost to `plantFloor=6` his way (3.5y); not in his address |
| 3.5x | What fails first: a fore/aft pitch-up on the slowest landings | The same nose-up stalls appear here (§5.1) |
| 3.5z | Take-off falls: the prone twin, forward trim (`cueT`…`cueCTv`), the `feltOff` patch | Most falls were the wave's. Trim rescued none; `feltOff` rescued none and dropped lasting stands. Today's build gives the same answer |
| 3.6a part 2 | Identify the slow board's plant | No plant passed its controls; the gain lock stays at 5–8 m/s |
| 3.4d / 3.4e | `?mountAgree=deck/felt/both`: the stand's mount made to agree with itself | Code note in `PhysicalMode.ts`; not in his address |
| 3.9b | `?stanceFwd=5/10/15`, the stance forward | No arm passed (the exit fails); D2 added Compress falls in 3.9q |
| 3.9k–3.9n | The catch on the right water | 3 of 42 catches; a 17° face at the catch; context only |
| 3.9v | "The stand: a short read, no arms", planned | Never run; this round is that read |

I found no `*-study.md` on the take-off or the stand. The live passages of How the Surfer Moves on the stand are the 3.9x
entry and the "7–8 of every 30" line.

## 8. Candidate next steps, by class (none run)

**W, the catch (16 of 22):**
1. **A cue that waits for a stand the board can carry.**
   - *Mechanism:* in every speed band at the stand under 4 m/s, 16 of 17 fall; at 5 m/s or more, 0 of 55. Today the
     cue waits for 3.6 m/s, and the stand comes 1.2 s later on a board the wave may be leaving.
   - *Probe:* on the same 20 seeds, shift the cue's speed (4.0, 4.4, 5.0 m/s) or gate it on the face (slope, face
     fraction), and count falls before 2 s and waves lost to no stand.
   - *Cost:* one bench round, about 1 h of machine time, with a bench-only cue key. A build is a `src` switch, so
     Vicente's word comes first. This fits his 2026-11-23 ruling that the cue should wait until the board can carry
     him standing.
2. **The pop-up's length.**
   - *Mechanism:* the game's pop-up takes 1.2 s; real ones take about 0.8 s (clip 28). On the W waves the prone twin
     loses about 0.9 m/s over the 0.7 s after the stand.
   - *Probe:* `PUSH_TIME` and `LANDING_TIME` as bench knobs (0.8–1.2 s), counting falls and stand speeds.
   - *Cost:* the bench plus a probe-only knob. The pop-up is the catch's code, which is out of this round's scope.
3. **The game's own check as a sign.**
   - `feet under water` flags 6 of 22 falls and none of the 87 lasting stands.
   - *Probe:* none needed to read it; a read of the rows only.
   - It is a diagnostic, not a fix: the playtest ruling says the rider stands anyway.

**D (1) and the whitewater subclasses (N/L, 5 of the W falls):** 3.5z's candidate 5, how far the roller's froth
reaches, as a question for the water-physics advisor. Its cost is an advisor read.

**X (5):** a measurement fix, not a game change. Let the twin ride past the trial's 19 s, and record where a prone twin
falls off. *Cost:* one bench-only key and a rerun of 5 waves.

**B (0 on his way):** nothing to probe at 3.6 m/s. At 3.0 m/s, three threshold falls (twins at 3.1–3.5 m/s at
+0.7 s) could take 3.5z's candidate 2, a landing that answers a sinking tail. They are on the edge of the catch.

**The balance:** no lead from these rows. 3.5v's sign is absent, and the floor designs at 6 m/s. A slow-board picture
stays 3.6a's open problem.

## 9. The rows, tools and outputs

- **Rows:** `<scratch>/39x/runs/on/big_s1.jsonl` … `big_s20.jsonl`, with logs in `<scratch>/39x/logs/`.
- **Per-stand records:** `<scratch>/39x/records.json`.
- **The bundle:** `<scratch>/39x/bin/carve-probe-39x.mjs`, built from `c7dd75a3`.
- **Jobs:** [jobs.txt](jobs.txt). Run by `../carve-falls/tools/queue.py` and built by `../carve-falls/tools/build.sh`,
  both unchanged.
- **The bench:** `../carve-falls/carve-probe.ts`, with the one key `STANDROW=on` (its header).
- **Tools:**
  - [tools/stand.py](tools/stand.py): the records;
  - [tools/tables.py](tools/tables.py): [out/tables.md](out/tables.md);
  - [tools/r0.py](tools/r0.py): [out/r0.txt](out/r0.txt);
  - [tools/r1.py](tools/r1.py): [out/r1.txt](out/r1.txt).

  Run from `tools/` with `python3 -I`.

## 10. What I did not check

- **Whether a standing board at its best trim would be carried where the prone twin is not.** The twin is prone. This
  is the open question the coordinator asked Codex after 3.5z.
- **The along-track force budget and the pitch ledger over the window.** The rows have them (`b`, `p`); I did not read
  them.
- **The landing phase (before tS 0):** no rows exist for it on this bench.
- **The nearest-limit and fall-direction reads** come from the last attached step only.
- **The roll in or out** uses the horizontal uphill direction against the board's left. I did not check it against a
  drawn ride.
- **The 181 waves per script with no stand.** I counted them but did not classify them.
- **The three later falls** (2.0–4.9 s) among the lasting stands whose twin was under 3.6 m/s.
- **The stability report:** not needed in phase 1, since nothing in `src` changed.

## 11. Edits How the Surfer Moves will need (on `claude/ride-everything`; listed, not made)

1. **The 3.9x entry** ("started 2026-12-14 … measuring only"): give the result. On his way, 22 of 109 stands fall
   within 2 s, and by 3.5z's twin test 16 of them come on waves already leaving the board (W), 0 on boards the wave
   could carry (B). Compress and the forward trim change neither the count nor the timing.
2. **The line "7–8 of every 30 rides fall within 2 s of the stand, all from slow stands"**: measured again on seeds
   1–20, 22 of 109 on `hisway`. Every stand under 4 m/s falls but one, and none at 5 m/s or more falls.
3. **Where the stand is described:**
   - the falling stands are nose-up (+6.7°) on a flat part of the face (8°), 0.94 of the way up, tail 0.17 m under;
   - the lasting ones are nose-down 15° on an 18° slope.
4. **The balance's take-off loop (3.5v):** today, with `plantFloor=6`, its sign is absent on 109 of 109 stands.
