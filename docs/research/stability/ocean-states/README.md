# 3.9k part 4: the ocean states, measured

*The builder (Claude Opus 5.5), surfer track, 2026-12-11. Branch `claude/ocean-states` from e56363a7 (his ride build a8cabeee
with `claude/one-physics` 68d9ab0c). The plan is `docs/research/new-rider/ocean-states/INVENTORY.md` on `claude/the-record`
7c43c4b3; the registration, its amendments A1–A3 and the jobs are in this folder. This is a measurement only: no `src` line,
no default and no fix changed. It recommends no fix.*

[M] is read from code or rows, [I] is inferred. T is today's water; K is the same address with `&flowW=kinematic`. Every
number below comes from a file in `out/`.

## In plain words

This round measured what the surfer and the board do outside a ride, on today's water and on the corrected water. The game
was not changed.

- **Lying and paddling** are exactly as the last paddling measurement found them. Lying still, the board points 6° nose-up with its tail
  26 cm under water. Paddling, the nose rides 14–19 cm out of the water.
- **After a fall from a ride,** a rider who swims and pulls the leash is lying on the board again within 1.8–3.3 s. Nobody ran
  out of breath, no leash broke and the game never had to rescue anyone.
- **The empty board** settles back within a second when it is tipped on flat water. On the swell, free on its leash, it rises
  and falls with the water closely; on the corrected water about twice as closely.
- **The duck dive on flat water** is unchanged since October: it keeps the board every time, but the board still rattles from
  side to side 17–26 times a second while pushed under, keeps sinking for about a second after letting go, and meets the
  swimmer with a bump.
- **The duck dive on the big waves** gave rows that cannot be trusted yet. The check against October's measurement no longer
  matches. The game itself changed somewhere between 1 November and the one-physics work; this round's tools give the same
  numbers as the unchanged report. Those rows are kept but not read.
- **Today's water and the corrected water** behave the same on flat water. On the waves they differ most in how closely the
  empty board follows the water, and in how soon a fallen rider's hand reaches the board (later on the corrected water,
  though the rider lies down again at the same time).

## 1. Step 0: the plan against this base

The plan's premises hold. Its line numbers in five files moved, and two of its harness designs could not run as written.
The registration's §0 has the full table; the inventory edits are in §8.

- **What moved since the plan** (68d9ab0c → e56363a7), read at code level [M]: the front pump and hip lead plumbing
  (`RideSession`), the front pump's push (`BoardBody`), the thrown lip's `struckMass` (`DetachedSurfer`, `strikeBy`), the
  front pump, legs press and hip lead in `AttachedRider` (+407 lines), seven new wobble knobs at identity, and the wave code's
  thrown lip, crash-curve case frame and swept crash. Every branch is behind a switch that is off under his address, or needs
  the pool's thrown lip. None acts on a lying, paddling, ducking or swimming body or a riderless board. C1 and C3 confirm
  it on rows, and C4's reruns find the same duck report on 68d9ab0c and e56363a7 (§2).
- **Premises.** All five hold. The sit is drawn only. K reaches every state through one water sample. K equals T on flat
  water: C2 found 7,663 of 7,663 rows equal. Main still lacks `flowW`. Today's lying, ducking and swimming bodies are shared
  with the old rider: his rider's flat dives match the old rider's 2026-10-31 numbers to the centimetre.
  - The one exception the plan named, main's `struckMass`, is now on this base too, and acts only on a thrown-lip strike.
- **Corrections.**
  - The line references moved in `RideSession`, `AttachedRider`, `SurfZoneRunner` and `DetachedSurfer`.
  - `SIT.hipsOver` is `stagePoses.ts:552`, not `:530`.
  - The `BARE` refusal is `speed-probe.ts:1268`.
  - **H2 cannot carry T and K in one process.** `flowW` is a sea option, so a K variant stops the organic drive
    (`:1296–1299`). T and K ran as separate processes on the same seeds, as K0 did. The bodies are ghosts, so the waves
    still match.
  - **H3 is a copy, not a flag.** The duck report runs the practice swell with the old rider's defaults. H3 is a copy in this
    folder with an opt-in `--ocean`; the report is untouched.
  - **The harness additions are larger than planned:** about 270 lines in the probe and about 200 in the copy, against
    about 130.
  - **Two facts the Canyon rows inherit:** the organic drive never strikes its riders with the lip and never holds them
    inside the bounds. The duck report does strike them with the lip.
- **His ride address** adds `&barBreak=vb`, used here on the Canyon. It also adds `&frontPump=legs` and
  `&reverseDip=sink-pace-compress`, both of which act only standing (`AttachedRider.ts:4633–4645`), and look switches. None
  reaches these states.

## 2. The controls

| control | what | result |
| --- | --- | --- |
| C1 | H1's bundle with `FLAT_SEQ` unset against 3.9i's flat rows | **pass**, 262 of 262 rows equal |
| C2 | every H1 row on K against T (flat water) | **pass**, 7,663 of 7,663 |
| C3 | H2's bundle with `TAIL` unset, K, s1–3, against 3.9k's K0 | **pass**, 17,568 of 17,568 (4,846, 7,837, 4,885) |
| C3b | H2's `both` runs, their swim rows left out, against K0's T and K | **pass**, 63,971 of 63,971 (T 46,403; K 17,568) |
| C4 | the duck report's copy without `--ocean`, seed 2, 3 min, against 2026-10-31's `final-seed2.json` | **fail**: 8 episodes against 7, 55 results against 44, all six cases differ |
| C5 | `duck-probe.ts` (old rider) against its 2026-10-31 output | **pass**, 16 of 16 lines |

**C4, rerun as registered (amendment A3).** The unchanged `scripts/duck-dive-report.ts`, run with the same command at
68d9ab0c and at e56363a7, gives JSON byte-equal on the two, and byte-equal to this round's copy without `--ocean`
(`out/controls-C.out`). So:
- the copy is faithful to the report, and the ride build's changes since 68d9ab0c move nothing here [M];
- the change that moved C4 lies between the reference's base 02ae066e (2026-10-31) and 68d9ab0c (2026-12-09): 275 commits
  touch `src` there, 145 of them touch `Bathymetry`, `SurfZoneSimulation`, `BoussinesqSolver`, `PhysicalSurfWater` or
  `PhysicalMode`. It was not bisected in this round [M];
- the measured-episode count changes (7 to 8) on the same seed, so the sea's broken water reaches the paddlers at different
  times. That points to the sea, not only the riders [I].

**Held, as registered:** D2's and D5's Canyon rows, the two C4 anchors. The reruns clear the harness: the copy reproduces
the report, and the report moved before this round's base. What moved it is not found. The rows are shown in §5 marked held,
with what they show but no conclusion; whether the reruns release them is the coordinator's call.

## 3. What ran

- **The address:** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`
  (3.9i's). On the Canyon, Big, `&barBreak=vb` is added. K adds `&flowW=kinematic`.
- **H1** (`FLAT_SEQ`, flat water): the bare board, two duck dives from rest and from cruising, and two falls with five swim
  scripts each, on T and K.
- **H2** (`TAIL`, the Canyon): K0's rides (seeds 1–3), followed by 20 s of the swim back after each fall (`both`), and again with
  nobody swimming (`idle`, A2) for the free board. T and K run as separate processes.
- **H3** (`duck-ocean.ts --ocean`, the Canyon): the duck report's six meetings with his rider and the swim back, plus nine idle
  riders per seed at the lineup, seeds 1–3, T and K.
- 26 registered jobs, the smoke runs before them (§6 of the registration) and the two C4 reruns; at most 3 of this round's
  processes at once and 8 on the machine. The runs took from about 11:05 to 13:36 UTC.

## 4. Flat water (H1 on `PlaneWater`, 20 m deep; T and K equal, C2)

### Today's paddling (C1's rows, which are 3.9i's to the digit) [M]

Each value is the median over the second half of the segment.

| | ground speed | pitch, nose up | nose bottom over the surface | tail bottom |
| --- | --- | --- | --- | --- |
| lying (4–8 s) | 0.02 m/s | +6.3° (6.3 to 6.5) | +1.6 cm (1.5 to 1.8) | −26.2 cm |
| cruising (14–20 s) | 1.60 m/s (5.8 km/h) | +10.9° (10.1 to 11.6) | +14.4 cm (13.0 to 15.7) | −26.8 cm |
| sprinting (23–26 s) | 2.09 m/s (7.5 km/h) | +11.5° (10.8 to 12.0) | +18.6 cm (17.3 to 19.6) | −24.3 cm |

Nothing moved since 3.9i. The coaching's level board with 2–3 cm of nose out is still not met: lying, the board sits 6° nose-up
with its tail 26 cm under. Paddling, the nose rides 14–19 cm out.

### D4 flat: the board with nobody on it [M]

- **Settled:** pitch −0.75°, the nose's bottom 9.6 cm over the surface, the middle 1.1 cm under, the tail 3.3 cm over. The
  board floats nearly on its rocker's lowest point.
- **Released** from 15° of roll, 10° nose-up and 5 cm down, it comes back with a single small overshoot and no second swing:

| release | to 1/e | first overshoot | damping ratio (from it) | natural period |
| --- | --- | --- | --- | --- |
| roll 15° | 0.23 s | 8.5 % | 0.62 | 0.89 s |
| pitch 10° | 0.38 s | 4.8 % | 0.69 | 1.10 s |
| heave 5 cm | 0.28 s | 12.0 % | 0.56 | 0.97 s |

- The empty board is close to critically damped: back within a second, with no second swing [M]. Its mass is 2.54 kg (its
  settled water force, 24.9 N, is its weight). These rows do not say which of the hull law's terms (radiation, added mass,
  pressure) does the damping, and no source for a real board's roll decay was checked in this round [I].

### D2 flat: the duck dive, his rider [M]

| case | before | pitch 0 → 0.3 s | deck / nose / tail deepest, m | roll most | roll-rate flips per s of press | end after letting go | lying after letting go | join speed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.5 s from rest | 0.03 m/s | +9.0° → −4.5° | 0.61 / 0.97 / 0.82 | 21° | 26 | hand-back 1.98 s | 3.20 s | 1.54 m/s |
| 3 s from rest | 0.03 m/s | +9.0° → −4.5° | 0.62 / 0.92 / 0.74 | 44° | 20 | hand-back 1.60 s | 2.82 s | 1.12 m/s |
| 1.5 s from cruising | 1.62 m/s | +11.4° → −1.1° | 0.79 / 1.25 / 0.98 | 45° | 26 | hand-back 4.08 s | 5.30 s | 1.44 m/s |
| 3 s from cruising | 1.62 m/s | +11.4° → −1.1° | 0.75 / 1.29 / 0.90 | 37° | 17 | hand-back 3.03 s | 4.25 s | 1.12 m/s |

- His rider's dive is the old rider's to the centimetre: C5 reproduced the 2026-10-31 table exactly, and these rows equal it.
  The lying and ducking bodies are shared (premise 5).
- Every dive kept the board and ended in a hand-back. None timed out and none lost the grip.
- **The rattle (open item 2) is still there:** the board's roll rate changes sign 17–26 times a second through the press.
  Nearly all of these flips are large, over 0.5 rad/s on both sides.
- Breath is never short: its lowest is 0.77–0.93 of full.

### D3 flat: coming back up [M]

- **After letting go the board goes on sinking for about a second.** The deck's middle is 0.38–0.48 m under at the let-go and
  0.55–0.72 m at +1 s. It comes back to 0.34–0.47 m at +2 s. The nose swings from 18–48° down to 17–32° up in that time.
- **The water's net lift on the board** from the let-go to the hand-back is only 26–27 N (median; range −16 to 41 N). The
  board's own buoyancy fully under is 259 N (2026-10-31's figure). As that study found, the plate's drag and added mass take most of it back
  each step.
- **The hand-back is a stop:** the swimmer's centre of mass meets the board at 1.1–1.5 m/s (open item 3).

### D1 flat: the swim back [M]

The rider is let go after 0.5 s: prone at 4 m/s, with the chest 0.20 m from the board's centre, or standing at 5 m/s, with the
chest 1.06 m away. Times are from the separation.

| fall | script | grab | climb on | lying | re-falls | leash peak |
| --- | --- | --- | --- | --- | --- | --- |
| prone 4 m/s | swim | 0.87 s | 2.23 s | 3.45 s | 0 | 0 N |
| prone 4 m/s | reel | 0.40 | 0.43 | 1.65 | 0 | 40 N |
| prone 4 m/s | both | 0.40 | 0.43 | 1.65 | 0 | 46 N |
| standing 5 m/s | swim | 2.88 | 3.83 | 5.05 | 0 | 54 N |
| standing 5 m/s | reel | 0.80 | 3.02 | 4.23 | 1 | 173 N |
| standing 5 m/s | both | 0.80 | 1.97 | 3.18 | 1 | 173 N |
| either | idle, away | never | | | 0 | 4–54 N |

- **The swimmer swims** at 1.00 m/s through the water (`away`, median over 2–20 s), and at 0.79–0.91 m/s while steering
  to the board. The 2026-10-29 study measured 0.92–0.95.
- **Left alone (`idle`)** the swimmer floats with its centre of mass 0.11–0.15 m under the surface. It is under water
  7–11 % of the time and never reaches the board.
- **After a standing fall with the reel held,** the first climb falls back once (1 re-fall) before the second lies on. Swimming
  and reeling together, the rider lies on again 3.2 s after the fall; the 2026-10-29 study measured 2.1–5.5 s.
- Breath stays at 0.76 of full or more.

## 5. The Canyon (Big, `&barBreak=vb`; T and K as separate processes on the same seeds)

### D1 Canyon: falls from a ride, swimming and reeling back (H2, `both`) [M]

These are the K0 rides of 3.9k (seeds 1–3, `none:straight`), with the swim back added after each fall. Times are in seconds
from the separation (`out/falls-both.out`).

| water | fall type | n | grab, median (range) | back on | lying | re-falls | leash peak | breath low |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T | after standing (balance) | 4 | 0.43 (0.37 to 0.48) | 1.21 (0.92 to 1.95) | 2.42 (2.13 to 3.17) | 1 in 4 | 27 N | 0.94 |
| K | after standing (balance) | 3 | 0.87 (0.70 to 1.00) | 1.15 (0.93 to 1.18) | 2.37 (2.15 to 2.40) | 2 in 3 (one 3 times) | 51 N | 0.92 |
| T | prone knock-off (lost board) | 1 | 1.03 | 2.08 | 3.30 | 0 | 70 N | 0.96 |
| K | prone knock-off (foot slip) | 1 | 0.32 | 0.57 | 1.78 | 0 | 25 N | 0.98 |

- Every fall lay on the board again within 1.8–3.3 s. No breath ran out, no leash snapped, and the game's rescue never came.
- After standing, the chest lands 0.92–1.01 m from the board's centre.
- **Only one fall matches across the waters:** seed 3, wave 12, a prone knock-off on both. On T the board was lost and the
  rider lay on again at 3.30 s; on K the foot slipped and the rider lay on at 1.78 s. The other falls come on different waves:
  T falls on seed 1 (waves 6, 8, 13), K does not.
- **T and K part on the grab after standing:** on K the hand reaches the board about 0.4 s later (median 0.87 against 0.43 s).
  They meet again by the time the rider lies down (2.37 against 2.42 s). These are 4 and 3 falls on different waves.

### D1 Canyon: knocked off while paddling or diving (H3, `both`) [M]

| water | n off | causes | grab, median (range) | lying, median (range) | re-falls | leash peak, most |
| --- | --- | --- | --- | --- | --- | --- |
| T | 9 | balance 6, lost board 3 | 0.08 (0.00 to 8.70) | 2.05 (1.28 to 10.65) | 0 | 108 N |
| K | 6 | balance 4, lost board 1, foot slip 1 | 0.01 (0.00 to 1.32) | 3.36 (1.28 to 5.43) | 2 | 128 N |

- A balance fall in a dive leaves the hand on the board (grab 0–0.4 s). Losing the board on top of the whitewater leaves the
  swimmer up to 8.7 s from it (T, `dive late`).
- These counts include the episodes whose D2 rows are held (below); the swim back itself is not anchored by C4.

### D4 Canyon: the board free on its leash (H2 with nobody swimming, amendment A2) [M]

The board was left free for 20 s after each ride's fall (`out/free-board-idle.out`). The `both` runs could not show it: the
swimmer grabs the board 0.4–1.0 s after the fall.

| water | falls | board's rise less the surface's rise, its size | drift against the flow | spin | middle bottom | roll size |
| --- | --- | --- | --- | --- | --- | --- |
| T | 5 | 3.2 cm/s (2.3 to 5.3) | 0.19 m/s | 0.21 rad/s | 1.3 cm under | 2.4° |
| K | 4 | 1.4 cm/s (1.0 to 2.1) | 0.22 m/s | 0.18 rad/s | 1.4 cm under | 2.3° |

- The empty board rides the swell closely on both waters: it rises and falls with the surface to within a few centimetres a
  second and sits 1.3–1.4 cm deep at its middle.
- **This is where T and K part most:** on K the board follows the surface about twice as closely. On the one matched fall
  (seed 3, wave 12) the size is 5.3 cm/s on T and 2.1 cm/s on K. Its drift, spin, depth and roll are the same on both.

### D5: lying idle at the lineup, 20 s each (H3) [M] — held (C4)

Nine idle riders per seed, three seeds per water (`out/duck-canyon.out`).

| water | idles | pitch, median | nose bottom | tail bottom | drift | knocked off |
| --- | --- | --- | --- | --- | --- | --- |
| T | 27 (26 full) | 7.2° | 0.1 cm under | 28.5 cm under | 0.08 m/s | 1 |
| K | 27 | 8.6° | 2.4 cm out | 30.1 cm under | 0.09 m/s | 0 |

- **On the swell, lying still**, the board sits 1–2° more nose-up than on flat water (6.3°), and the tail sinks 2–4 cm deeper.
  Within each 20 s the pitch swings through 11–40° and the nose by up to 56 cm under and 55 cm out.
- **Matched by seed and rider (26 pairs):** K sits 1.6° more nose-up (−0.1 to 4.4°), its nose 2.6 cm higher and its tail 1.2 cm
  deeper. The drift is the same.
- **The one knock-off** (T, seed 3, rider 8) is a wave that picked the idle rider up: the board moved at up to 8 m/s
  against the water's flow, broken water passed under it at 3.7–5 s, and the rider came off at 12.9 s. The same rider on K stayed on.

### D2 Canyon: the duck dive on the Canyon (H3) — held

C4 failed (§2), so these rows are reported but not read. In three minutes per seed only one far-out episode was measured on each
water (four abandoned per seed). The rows are therefore thin: one meeting per far-out case and four per inside case.

| water | way | n | setback, median (range) | depth diving | pitch at 0.3 s | roll most | roll flips/s | end |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T | on top | 1 | 50.3 m | – | – | – | – | – |
| T | dive on time (2.5 m) | 1 | 10.0 m | 0.62 m | +47° | 63° | 23 | grip lost |
| T | dive early (9 m) | 1 | 13.4 m | 0.61 m | +48° | 63° | 23 | time-out |
| T | dive late (0.3 m) | 1 | 38.2 m | – | −19° | 9° | 3 | no dive |
| T | on top, 15 m inside | 4 | 8.1 m (6.2 to 24.0) | – | – | – | – | – |
| T | dive on time, 15 m inside | 4 | 5.5 m (3.8 to 25.2) | 0.92 m | +28° | 48° | 17 | grip lost 2, time-out 2 |
| K | on top | 1 | 38.7 m | – | – | – | – | – |
| K | dive on time (2.5 m) | 1 | 9.5 m | 0.67 m | +43° | 49° | 25 | time-out |
| K | dive early (9 m) | 1 | 10.7 m | 0.66 m | +46° | 86° | 26 | time-out |
| K | dive late (0.3 m) | 1 | 37.4 m | – | −20° | 50° | 11 | no dive |
| K | on top, 15 m inside | 4 | 6.5 m (5.8 to 25.0) | – | – | – | – | – |
| K | dive on time, 15 m inside | 4 | 4.7 m (1.4 to 23.1) | 1.04 m | +25° | 49° | 13 | hand-back 2, grip lost 1, time-out 1 |

The full columns (nose and tail depth, join speed, breath, the report's own "kept") are in `out/duck-canyon.out`. On flat
water every dive pitched 1–5° nose-down by 0.3 s and ended in a hand-back. On the Canyon the far-out dives pitched 43–48°
nose-up and none ended in a hand-back. This is a difference in the rows; with C4 failing and one meeting per case it is not
read further here.

## 6. Where T and K part

| where | T | K | how far apart |
| --- | --- | --- | --- |
| flat water, every row (C2) | | | equal, 7,663 of 7,663 |
| the free board on its leash: rise less the surface's, its size | 3.2 cm/s | 1.4 cm/s | K follows the surface about twice as closely; matched fall 5.3 against 2.1 cm/s |
| the free board's drift, spin, depth and roll | 0.19 m/s, 0.21 rad/s, 1.3 cm, 2.4° | 0.22 m/s, 0.18 rad/s, 1.4 cm, 2.3° | about the same |
| after a standing fall: to the grab | 0.43 s (4 falls) | 0.87 s (3 falls) | K about 0.4 s later; different waves |
| after a standing fall: lying again | 2.42 s | 2.37 s | the same |
| which rides fall (H2) | 5 falls, seeds 1–3 | 4 falls, seeds 2–3 | one wave falls on both (seed 3, wave 12) |
| lying idle at the lineup (held, C4), 26 matched pairs | 7.2°, nose 0.1 cm under | 8.6°, nose 2.4 cm out | K 1.6° more nose-up (−0.1 to 4.4°), nose 2.6 cm higher, tail 1.2 cm deeper |
| duck dive on the Canyon (held, C4) | | | not read |

The falls are few: 9 from rides and 15 knock-offs in all. The T–K differences in the swim back come from different waves
except for the one matched fall, and are not tested beyond their medians.

## 7. The inventory's one-physics gaps (§2): what the rows show

These are the rows only. No fix is proposed.

| state | the gap the inventory names | what this round's rows show |
| --- | --- | --- |
| 1 lying still | volume, not water | On flat water the lying board sits 6.3° nose-up with its tail 26 cm under and its nose 1.6 cm out. On the Canyon's swell, idle at the lineup (rows held, C4), the median pitch is 7.2° on T and 8.6° on K. Within each 20 s the nose swings by up to 56 cm under and 55 cm out. One idle rider of 27 on T was knocked off in its 20 s, by a wave that picked it up; none on K [M]. |
| 2 paddling | parts 1–3 | Cruising at 1.60 m/s the nose rides 14 cm out at 10.9°; sprinting at 2.09 m/s, 19 cm out at 11.5°. These numbers equal 3.9i's to the digit [M]. |
| 3 separation | none | The chest is 0.92–1.01 m from the board's centre after a standing fall on the Canyon, and 0.23–0.65 m after a prone knock-off there (0.20 m on flat water, where it is set) [M]. |
| 4 in the water | the swimmer's water is not the lying body's water law | Left alone on flat water the swimmer floats with its centre of mass 11–15 cm under, and is under water 7–11 % of the time [M]. Whether the two laws would float the same body differently was not measured here. |
| 5 swim and reel | as 4 | The swimmer swims at 1.00 m/s through flat water, 0.79–0.91 m/s while steering to the board. 2026-10-29 measured 0.92–0.95 m/s [M]. On the Canyon, swimming and reeling together, every rider lay on the board again within 1.8–3.3 s of the fall [M]. |
| 6 hold and climb | plate withheld; scripted climb | From the grab to back on the board takes 0.2–1.5 s on the Canyon. On flat water it takes up to 2.2 s, the longest when the first climb falls back. On the Canyon 3 of 9 falls re-fell after a climb, one of them three times [M]. |
| 7 duck dive | impulses after the board's step | On flat water the board's roll rate changes sign 17–26 times a second through the press (open item 2). After letting go the board sinks for about a second more, and the swimmer meets it at 1.1–1.5 m/s at the hand-back (open item 3). The Canyon dive rows are held (C4, §2) [M]. |
| 8 riderless board | plate law only while ducking | On flat water the empty board settles back from a roll, pitch or heave within a second with one small overshoot. On the Canyon, free on its leash for 20 s, it follows the surface to within a few centimetres a second (median 3.2 cm/s on T, 1.4 cm/s on K) and rolls about 2.4° [M]. |
| 9 rescue and retry | teleport | No row reached it: no breath ran out and no leash snapped [M]. |

## 8. The inventory edits (for `INVENTORY.md` on `claude/the-record`)

1. **§3 line references:** replace them with this base's, as in the registration's §0 table: `RideSession` (`place` :510 …
   `climbOn` :747–769), `AttachedRider` (`CLIMB_TIME` :2295, `climbFrom` :3751, `release` :4123, `handLocal` :4287–4311,
   `waterForces` :6462–6511, `onDeck` :6484, `updatePosture` :7763–7815), `SurfZoneRunner` (`seat` :606, retry :809,
   held down :845, `launchRide` :941), `DetachedSurfer` (`WATER_DENSITY` :143, `SHAPE_TIME` :259, ease :482–489,
   `step` :647–744). `BoardBody.step` stays :961.
2. **§0 premise 1:** `SIT.hipsOver` is `stagePoses.ts:552`, not `:530`.
3. **§0 premise 4:** the `struckMass` exception is gone; this base carries it, as main does.
4. **§0 premise 5:** the `rider=new` gates are `AttachedRider.ts:3690`, `:3930`, `:4636`, `:6019`, `:7355`.
5. **§3 harness:** the `BARE` refusal is `speed-probe.ts:1268`.
6. **H2:** T and K cannot share a process (`flowW` is a sea option, `:1296–1299`); they run as separate processes on the
   same seeds. D4's Canyon window is the free board with nobody swimming (`TAIL=idle:20`), since the swimmer grabs the
   board within a second.
7. **H3:** a copy (`docs/research/stability/ocean-states/duck-ocean.ts`) with an opt-in `--ocean`, not a flag on the report.
8. **Sizes:** the additions are about 270 lines in the probe and 200 in the copy, not about 130.
9. **D4 flat (A1):** the board is near-critically damped, so ζ and the period are read from the first overshoot.
10. **Two facts for §1:** the organic drive never strikes its riders with the lip and never holds them inside; the duck
    report strikes its paddlers and does not hold them inside.
11. **C4's reference** (2026-10-31 `final-seed2.json`) no longer reproduces on 68d9ab0c or later; the change lies between
    02ae066e and 68d9ab0c.
12. **Results to point at:** this README, for §2's gaps (§7 here) and the §1 states' numbers.

## 9. Files

- `REGISTRATION.md`: the plan of record, amendments A1 (decay from the overshoot), A2 (the idle tail) and A3 (C4's reruns).
- `jobs.txt`, `tools/queue.py`, `tools/build.sh`: the jobs and how they ran (paths under `<scratch>/39k4/`).
- `tools/controls.py`, `tools/flat.py`, `tools/canyon.py`: the controls and readers.
- `duck-ocean.ts`: H3. `speed-probe.ts` (in `../speed-read/`) carries H1 and H2.
- `out/`: `controls-A/B/C.out`, `flat.out`, `falls-both.out`, `free-board-idle.out`, `duck-canyon.out`.
