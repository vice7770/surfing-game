# Round B, the deep turn that runs away: checkpoint 1

*Builder: Claude (Fable 5.2), xhigh. 2026-12-15, written 18:06 to 20:03 UTC, on `claude/deep-turn`. Phase 1 only: nothing
under `src` changed, nothing in Vicente's build or address, no server, no browser. Work order: [BRIEF.md](BRIEF.md)
(2b1e0288, with its §8). Registration: [REGISTRATION.md](REGISTRATION.md), with amendments A1 to A4. No design is
built. Marks: [M] measured on rows, [C] computed from the code or from measured numbers, [I] inferred.*

**Input everywhere,** unless said: the Canyon, Big waves, Vicente's address with `fastRail=on`, the new surfer, Compress
held from 0.2 s after the stand. T2 is full stick for 2 s from tS 1.0 (`hisway:left`, `:right`); C is the two climb
drives (`hisway:climb`, `:climb1`). 8 s rides. tS is the time since the stand. Leans and the deck's roll are from the
world's vertical, toward the turn. z is the step at which the deck first passes 30° toward the lean.

## 0. The answers

1. **What keeps the deck rolling past 45°.** Past about 30° of rail the hull has no more righting to give for more
   roll: its centre of pressure has gone as far toward the rail as it goes, 0.10 to 0.11 m from the centre line [M].
   The rider's push and the hull's righting are both a load times a lever, so the turn's growing load raises them alike
   and cannot stop the roll [M]. From there the deck follows the body, held to it by the ankle [M]. The balance aims at
   a turn that needs 0.14 to 0.15 m of lever, because the board in its picture keeps righting itself as it rolls [C]. So
   every hard turn at these speeds sits on the hull's limit, and what decides is how fast the lean gets there. At 26 to
   31°/s the turn the rail makes catches the body: the leans that come back. At 47 to 54°/s nothing takes the rate out,
   and 0.6 s later the body is at its 70° stop [M]. The fast arrivals are the fast boards, whose lean takes off as the
   load comes off the board at the foot of the wave [M, an association]. Through
   the run-away the balance's ankle command hardly moves: its answer to the body passing the lean asked is cancelled
   by its answer to the deck passing the roll it aims for [M].
2. **The sign.** Read at the 30° crossing or 0.1 s later, nothing tells the 21 from the 28 well: the best sign the
   balance can sense catches 12 of 21 and wrongly flags 2 of 28, and the lean's rate (the brief's candidate) catches 20
   and flags 16 [M]. What happens to the stick afterwards decides part of it. On the leans whose stick stays held, the
   lean's rate at 28.6°/s or more with the board at 10.2 m/s or more catches 14 of 15 and flags 2 of 15 [M].
   **On seeds 6 to 10 neither sign holds** by the line I registered. The first catches 7 of 27 and flags 1 of 28 (J
   +0.22 against +0.50). The held sign catches 12 of 18 and flags 6 of 23 (J +0.41 against +0.80). The lean's rate
   alone is the steadiest: 25 of 27 and 14 of 28 there. So a run-away can be caught at the crossing, but it cannot be
   told from a lean that comes back: a third to a half of those are flagged with it [M].
3. **What stops it without giving back the turn.** Two things in the rows bring these leans back. The stick let go
   within 0.3 s of the crossing: 10 of 13 flagged leans come back, against 2 of 16 held, and the board turns as far in
   the next half second either way [M]. When the bot lets go of the
   stick as the sign fires (probe P1, the climbs of seeds 3 to 5), 6 of 7 leans that fall today come back, and the
   heading half a second later is the same within 0.5° [M]. The rides then go on 1 to 3 s and mostly stall. And the
   measured rail rows in the balance's picture from 10.5
   m/s (`fastRail=early`, already in `src`): T2's run-aways go from 7 to 1, but the heading a second after the release
   is 4.9° lower [M, 3.9v's rows]. Three candidate designs follow from them (§5.3): **A,** the lean asked is let go
   when a fast deep lean starts; **B,** the measured rows only once the board is deep on its rail; **C,** the legs
   carry the load through the foot of the wave. On seeds 6 to 10 the stick table is much weaker (3 of 7 against 6 of
   18), and A's key flags good leans too, so I would build A and B side by side.
4. **The brief's numbers hold:** 42 balance falls, 21 with a deep lean, 49 leans (21 and 28), and the table of the
   climbs. By the wording I registered, the run-aways are 19, not 21 (§2).
5. **What failed or surprised.**
   - **M4 failed:** the ankle's rest against the load does not tell the groups apart (§3.7). I had expected it to.
   - **M2 fails its slope line under 9 m/s** and sits on it at 10.5 m/s and more (§3.2).
   - **The picture read at the board's own rail would make it worse** [C]: it asks the ankle far the other way (§3.6).
     That fits the raised rail caps falling more in 3.9q.
   - **The inside hand carries nothing** through a deep lean today (§3.6).
   - **A lean that comes back is not a ride that lasts:** 4 of 120 rides reach 8 s (§2).
   - **Neither sign holds on seeds 6 to 10,** and the stick table is much weaker there (§4.3).
   - **My own slips:** `LQTAP` wrote no row on these drives (A1), and I quoted 21 for a count my wording makes 19 (A3).

## 1. What was read, and the controls

- **Seeds 1 to 5:** 3.9z phase 2's saved control rows (`<scratch>/39z/p2/runs`: C, T1, T2), read only.
- **This round's rows** (`<scratch>/dt1/runs`, [jobs-p1.txt](jobs-p1.txt)), the same address, drives and env keys:
  - `C`, `T`: the plain control, seed 1 (R0) and seeds 6 to 10 (the sign's test), on a bundle byte-equal to 3.9z phase
    2's;
  - `L`: the climbs of seeds 1 to 5 with the read-only key `LQALL=on` (the `lq` row: the balance's reference, estimate,
    gains, bias, commands and clamps on every standing step), from this round's own probe copy
    ([`carve-probe-dt.ts`](carve-probe-dt.ts); the shared bench is untouched);
  - probe P1's `:lg` drives (amendment A4), in `L` on seeds 3 to 5, and in `P` and `PT`.
- **R0, the bench is today's** [M]: on seed 1 every row of all 8 drives equals 3.9z phase 2's as text
  ([out/r0-s1.txt](out/r0-s1.txt)). On the probe copy, every row but `lq` equals them on the climbs of seeds 1 and 2 (4
  of 4, [out/r0-L.txt](out/r0-L.txt)) and, with the `:lg` drives riding beside, on the climbs of seeds 3 and 4 (4 of 4,
  [out/r0-G.txt](out/r0-G.txt)).
- **A second reader** ([`tools/second.py`](tools/second.py), its own loader and episode code) gives the same falls by
  class, the same 49 deep leans (21 and 28), the same 30 held leans (15 and 15), the same hits of both signs, and the
  same run-aways by the registered wording ([out/second-s1-5.txt](out/second-s1-5.txt)).
- **What was not registered** is named where it is used: the lead-up table, the stick after z, `fastRail=early` on
  3.9v's rows, the balance's aim, the replay and the sign on the balance's own estimate (amendments A3 and A5).
- **One slip of mine** (amendment A1): the first two jobs ran with `LQTAP=on`, which writes no row on these drives. They
  are R0's rows and nothing else. I stopped the queue two minutes into the next two and made the probe copy.

## 2. The recount of the brief's §1

By my own code ([`tools/recount.py`](tools/recount.py), [out/recount-s1-5.txt](out/recount-s1-5.txt)), seeds 1 to 5 [M]:

| | T2 (60 rides) | C (60 rides) | together |
| --- | --- | --- | --- |
| balance falls | 18 | 24 | **42** |
| take-off, stall, lasting | 14, 25, 3 | 12, 23, 1 | |
| balance falls with the lean at 35° or more half a second before (the coordinator's rule) | 7 | 14 | **21** |
| the same by the registered wording (R1: toward the side of the last standing step) | 7 | 12 | **19** |
| leans of 45° or more: fell first, came back | 9, 17 | 12, 11 | **21, 28** |

- **The brief's counts hold:** 42, 21, and 49 leans (21 and 28).
- **The two 21s are not the same rides.** 19 of the leans that fell first end in one of the 21 deep balance falls. 2 are
  on stall-class rides (T2, the board at 4.5 and 5.0 m/s, the stick centred). 2 deep balance falls have no lean of 45°
  by the episode rule.
- **R1 is 19, not 21** (amendment A3). The two left out: one ride at 34.9° on the step the wording reads (35.2° a step
  later), and one that leans 53.6° one way half a second before and falls on the other side.
- **The brief's table of the climbs holds** within the rate's window. Mine, falls / come-backs (12 and 11 leans; 11
  falls at +0.6 s) [M]:

  | After z | Deck | Body's lean | Lean rate | Yaw rate | Rider's push |
  | --- | --- | --- | --- | --- | --- |
  | 0.0 s | 30.4° / 30.3° | 38.9° / 38.6° | 54 / 31°/s | 28 / 31°/s | 84 / 84 N·m |
  | 0.2 s | 42.7° / 38.9° | 51.5° / 44.5° | 55 / 28°/s | 61 / 48°/s | 101 / 93 |
  | 0.4 s | 51.2° / 42.4° | 62.5° / 50.6° | 56 / 25°/s | 79 / 62°/s | 122 / 95 |
  | 0.6 s | 63.6° / 50.9° | 70.0° / 53.8° | at the 70° stop / 8°/s | 127 / 66°/s | 120 / 91 |

- **Twins.** `hisway:climb1` is the plain turn of the same wave until the climb's own stick differs. Of the 49 leans, 3
  pairs are one ride up to z with one outcome, and 1 pair is **split**: seed 4 wave 11 comes back on T2, where the stick
  is let go 0.12 s after z, and falls on the climb, where it is held 0.63 s. So the leans are 45 different rides up to
  z, and no sign read at z can be right on both of that pair.
- **Almost no ride lasts on these benches.** 4 of 120 reach 8 s. A lean that "comes back" belongs to a ride that then
  stalls (all 11 on the climbs) or falls later. "Comes back" is not "the ride is saved".

## 3. What keeps the deck rolling (the brief's question 1)

The ledger is [`tools/ledger.py`](tools/ledger.py), aligned on z ([out/ledger-s1-5.txt](out/ledger-s1-5.txt), the
command's parts in [out/ledger-lq.txt](out/ledger-lq.txt)); the lever is [`tools/lever.py`](tools/lever.py)
([out/lever-s1-5.txt](out/lever-s1-5.txt)). Of the five registered checks, M1 and M3 hold, M2 holds at speed and fails
one of its two lines under 9 m/s, M4 fails, and M5 carried no expectation.

### 3.1 The board is in balance in roll at every step (M1, holds) [M]

- The rider's push on the rail equals the water's righting within 5 N·m on 99.7 % of the 3,637 steps from z − 0.3 s to
  the end of the lean (median gap 0.08 N·m, 90th percentile 0.35). The board's own roll inertia takes nothing.
- The water's righting is the planing pressure's: 79 to 117 N·m of the 84 to 122 N·m from z to z + 0.4 s on the climbs'
  falls. Buoyancy gives 3 to 4. The fins, the rail faces, the added mass and the radiation give under 1 N·m each.
- The rider's push is the ankle's torque (2.6 N·m more at the median), and it is the feet's load times their centre of
  pressure across the deck (0.8 N·m more).
- **So both sides are a load times a lever.** The push is the feet's load × the feet's centre of pressure. The righting
  is the water's load × the hull's lever. The water's load is the feet's plus 1 to 12 %, so the roll balance is a
  balance of levers, and the load cancels: **a harder turn's load raises the push and the righting alike.** That is
  the answer to "does the hull's righting grow as fast": yes, exactly as fast, and for that reason the load cannot stop
  the roll.

### 3.2 The hull's lever has a ceiling (M2: holds at speed, fails under 9 m/s) [M]

Every standing step from tS 1.0 of T2 and C (19,508 steps; 218 with a load under 200 N left out, a guard added after the
registration; without it no median below moves by more than 0.002 m):

| Rail | under 9 m/s | 9 to 10.5 m/s | 10.5 m/s and more |
| --- | --- | --- | --- |
| 0–5° | 0.016 m | 0.039 | 0.031 |
| 10–15° | 0.029 | 0.069 | 0.070 |
| 20–25° | 0.043 | 0.083 | 0.086 |
| 25–30° | 0.050 | 0.090 | 0.105 |
| 30–35° | 0.053 | 0.094 | 0.107 |
| 40–45° | 0.060 | 0.098 | 0.115 |
| 50–55° | 0.055 | 0.101 | 0.112 (3 steps) |
| 60–65° | 0.055 | 0.103 | – |
| **the ceiling** (median at 30–45°) | **0.058** | **0.097** | **0.111** |
| the same at 45° and more | 0.055 | 0.101 | 0.109 |
| slope at 30–45° over slope at 5–20° | 0.50 | 0.21 | 0.25 |

- **The hull's centre of pressure moves toward the inside rail as the board rolls, to about 25 to 30° of rail, and
  then stops:** 0.097 m from the centre line at 9 to 10.5 m/s, 0.111 m at 10.5 m/s and more. From there to 65° of rail
  it moves by under 0.01 m.
- **By the registered lines:** the ceiling line holds in all three bands (within 0.015 m). The slope line (under a
  quarter) holds at 9 to 10.5 m/s (0.21), sits on the line at 10.5 m/s and more (0.249), and **fails under 9 m/s**
  (0.50), where the lever is small at every rail and still creeping.
- **It is not the feet's own edge.** The feet's support is 0.130 m to each side. The contact's centre of pressure is
  wanted at or past it on 8 % of the steps with the rail at 30° or more (411 of 5,165), and in the leans, from z − 0.3 s
  to z + 0.6 s, on 0 to 2 of the 21 falls and on none of the 28 come-backs (a control added after the registration).
- **Why I read the curve as the hull's own:** the board is in balance at every step (§3.1), so each step's rail and
  lever is a point of the hull's own answer at that speed. The medians trace it. [I] for the word "ceiling"; a held
  board in the lab would measure it directly.
- **So past about 30° of rail the board has no more righting to give for more roll.** Its righting is then the load ×
  0.10 to 0.11 m and nothing else. A deck at 35° and a deck at 60° push back the same for the same load.
- The balance's own rail table says the same thing by another road: its 9 m/s rows have the righting per radian of
  roll at −285, −146, −85, +21, +77 and +47 N·m/rad at 0, 10, 15, 20, 30 and 40° of rail (`RAIL_PLANT`,
  predictiveBalance.ts:270). Its schedule never reads past 12° (`SCHEDULE_RAIL_CAP`).

### 3.3 Past the ceiling the deck follows the body (M3, holds) [M]

- On the 2,741 steps of the deep leans with the rail at 30° or more, the lean less the deck equals the ankle's rest +
  the ankle's torque / 800 N·m/rad within +0.33° at the median (10th to 90th percentile −1.8 to +3.9°). The damper
  carries −4 % of the torque at the median.
- The body rides 8 to 10° further over than the deck in both groups, from z − 0.3 s to z + 0.4 s (medians 7.7 to
  10.4°).
- **So from z on, the deck and the body roll together.** The water does not hold the deck (§3.2). The ankle's spring
  holds the deck to the body. What the body does, the deck does.

### 3.4 Both groups go there. The falls arrive faster, and the rate stays [M]

The climbs alone, where the stick is at full in every lean (12 falls, 11 come-backs; medians):

| | z − 0.2 s | z | z + 0.2 s | z + 0.4 s | z + 0.6 s |
| --- | --- | --- | --- | --- | --- |
| lean rate, falls / come-backs | 29 / 31°/s | **54 / 31** | 55 / 28 | 56 / 25 | (70° stop) / 8 |
| deck rate | 28 / 31°/s | **63 / 36** | 43 / 32 | 64 / 22 | 45 / 13 |
| rail | 21 / 24° | 31 / 31 | 43 / 36 | 53 / 42 | 64 / 49 |
| feet's load, body weights | 1.03 / 1.18 | 1.01 / 1.10 | 1.25 / 1.27 | 1.58 / 1.34 | 1.72 / 1.38 |
| push's lever, m | 0.101 / 0.095 | 0.115 / 0.106 | 0.115 / 0.103 | 0.109 / 0.099 | 0.108 / 0.097 |
| weight line less the feet's centre of pressure, m | −0.006 / −0.004 | −0.009 / −0.007 | 0.000 / 0.000 | +0.001 / 0.000 | +0.001 / −0.001 |

- **The come-backs' decks pass 40 to 50° too.** The hull has no righting for them either. They come back because they
  roll in at 22 to 36°/s, and the turn that the rail makes (yaw 48 to 66°/s) catches the body at about 51 to 54° of
  lean, 1.3 to 1.4 body weights.
- **The falls come through z at 54°/s of lean and 63°/s of deck, and nothing takes the rate out:** 55 and 56°/s at
  0.2 and 0.4 s. The body passes the 50° asked 0.2 s after z and reaches its 70° stop (`MAX_BANK`) at 0.6 s. By then the
  load is 1.7 body weights, the yaw 127°/s, and the ankle's bite has shut (rail past 48°, AttachedRider.ts:645): the
  ankle is at its range on half the falls at z + 0.4 s and on all of them at z + 0.6 s.
- **The weight line sits on the feet's centre of pressure, which is the hull's (§3.1), to the centimetre,** in both
  groups: there is no lever left over to slow the lean with.

### 3.5 Before z: the falls are the fast boards, and they take off as the load comes off [M, not registered]

The leans whose stick is still held 0.3 s after z (15 falls, 15 come-backs), [`tools/leadup.py`](tools/leadup.py),
[out/leadup-held-s1-5.txt](out/leadup-held-s1-5.txt):

| | z − 0.6 s | − 0.4 | − 0.3 | − 0.2 | − 0.1 | z |
| --- | --- | --- | --- | --- | --- | --- |
| speed through the water, falls / come-backs, m/s | 11.3 / 10.6 | 11.1 / 10.8 | 11.0 / 10.7 | 10.9 / 10.5 | 10.7 / 10.4 | 10.7 / 10.4 |
| feet's load, body weights | 1.26 / 1.10 | 1.12 / 1.16 | **1.01** / 1.17 | 1.05 / 1.17 | 1.04 / 1.12 | 1.01 / 1.12 |
| lean rate, °/s | 14 / 26 | 10 / 24 | 24 / 30 | 27 / 31 | 34 / 30 | **47 / 26** |
| deck rate, °/s | 8 / 20 | 4 / 14 | 13 / 26 | 29 / 39 | 46 / 33 | 51 / 24 |
| yaw rate, °/s | 20 / 22 | 14 / 21 | 20 / 19 | 12 / 24 | 15 / 30 | 27 / 35 |
| push's lever, m | 0.074 / 0.077 | 0.085 / 0.085 | 0.094 / 0.087 | 0.101 / 0.096 | 0.109 / 0.102 | 0.114 / 0.104 |

- **Where:** both groups are at the wave's foot (0.01 to 0.07 of the face's height, 8 to 11 m ahead of the crest), as
  the water under the board flattens from 5° of slope to level. This is the bottom of the turn, not the top.
- **The come-backs lean in at a steady 22 to 31°/s.** Their median load at each offset is steady (1.10 to 1.17 body
  weights), but only because their swings do not line up with z (see the ring, below).
- **The falls are 0.3 to 0.7 m/s faster. Their lean waits** (10 to 14°/s at a lean of 27 to 30°) while the load is
  high (1.26 body weights at z − 0.6 s), **and takes off as the load comes off** (1.01 by z − 0.3 s): 24, 27, 34 and
  47°/s. The turn sags with it (yaw 12°/s at z − 0.2 s, against 24).
- **Why the load matters** [C]: the push is the ankle's torque, set by the ankle's angle and rest, and it stays at 67
  to 83 N·m through these 0.6 s. The righting the hull can give is the load × its lever. At 1.26 body weights a push
  of 67 N·m needs 0.074 m of lever. At 1.01 the same push needs 0.094 m, and 83 N·m needs 0.114 m: the ceiling. The
  deck rolls to find the lever, and there is none past 30°.
- **Both groups ring** [M]. Each lean's own load swings in the 0.8 s before z: by 0.43 body weights on the held falls
  (1.34 down to 0.94) and by 0.31 on the held come-backs (1.29 down to 1.00), and the yaw rate swings by 36 to 40°/s,
  down to about nothing, in both. What differs is when: **on the falls the load's low comes 0.22 s before z, on the
  come-backs 0.53 s before.** So the falls are the leans that reach the hull's limit just as the load is at its least.
  3.6k's lab found that at depth the board rings in yaw, skid and heave at about 1.4 Hz (consult log, 2026-11-27). The
  period fits; I did not test that it is that mode [I].
- **This table is an association.** Speed, the light load and the lean's rate go together on these leans. The rows
  do not say which of them is the cause.

### 3.6 What the balance does, and what its picture says

**Its aim** [C] ([`aim.ts`](aim.ts), [out/aim.jsonl](out/aim.jsonl); the balance's own steady turn for the 50° the full
stick asks, in Compress, with this address's weights and the picture's rail at the 12° the schedule holds it at; no
ride):

| Speed | Deck's roll in the aim | Yaw rate | Rider's push the aim holds | Lean past the turn's own | Lever the aim asks | The picture's righting per rad of roll | The hull's ceiling (§3.2) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9.5 m/s | 40.1° | 45°/s | 123 N·m | 12.6° | **0.137 m** | −155 N·m/rad | 0.097 m |
| 10.0 | 41.4° | 50°/s | 88 | 8.4° | 0.092 | −120 | 0.097 |
| 10.5 | 38.1° | 39°/s | 132 | 13.7° | **0.148** | −187 | 0.111 |
| 10.7 | 37.5° | 39°/s | 130 | 13.5° | **0.146** | −190 | 0.111 |
| 11.0 | 36.6° | 38°/s | 129 | 13.3° | **0.144** | −194 | 0.111 |

- **In the picture the board rights itself in proportion to its roll, with no ceiling:** −155 to −194 N·m per radian
  at 9.5 to 11 m/s. At the 37 to 40° its aim holds, that is 108 to 124 N·m of righting, which the rider's push must
  meet. On the water the hull can give the load × 0.097 to 0.111 m: 87 to 99 N·m at the aim's own load (1.24 to 1.26
  body weights).
- **So at full stick the balance steers toward a turn that needs more lever than the hull has** (0.137 to 0.148 m
  against 0.097 to 0.111), at every speed here but one. The 10.0 m/s row of the straight-running table is a fifth softer
  than its neighbours (−283 N·m/rad at no rail, against −318 and −350; `PLANT_SPEEDS`, predictiveBalance.ts:207), and
  there the aim asks 0.092 m.
- This is 3.8d's table again on today's address ("the ankle torque the aim holds", 108.5 N·m in Compress at 9.5 m/s
  with the rail at 20°). What is new is the hull's ceiling beside it.

**Its command as the lean runs** [M] (M5; the `lq` rows of the climbs, 12 falls and 11 come-backs;
[out/ledger-lq.txt](out/ledger-lq.txt)). The rest the balance asks of the ankle is the sum of its parts, to 0.0005 rad.
A lower rest presses the inside rail and stands the body up against the deck. The change of each part from z − 0.1 s:

| Part of the rest asked, rad | Falls, by z + 0.2 s | by z + 0.4 s | Come-backs, by z + 0.2 s | by z + 0.4 s |
| --- | --- | --- | --- | --- |
| the body's bank and its rate ("the body is past the lean asked: stand it up") | −0.267 | **−0.506** | −0.215 | −0.225 |
| the board's roll and its rate ("the deck is past the aim's 37°: flatten it") | +0.187 | **+0.379** | +0.141 | +0.198 |
| the turn's rate and slip ("it turns faster than the aim's 38°/s") | +0.035 | +0.064 | +0.022 | +0.031 |
| the bias | +0.019 | +0.033 | +0.012 | +0.012 |
| the steady turn's own rest, and the rest | +0.010 | −0.010 | −0.015 | −0.030 |
| **the rest asked, in all** | **+0.023** | **−0.042** | −0.013 | −0.025 |

*Each cell is a median over the leans, so a column's parts need not add up to its last line.*

- **Through the run-away the ankle's command hardly moves:** +0.02 rad by z + 0.2 s (the wrong way), −0.04 rad by
  z + 0.4 s, while by its own estimate the body goes from 34° to 60° against the 50° asked, and the deck from 23° to 51°
  against the 37° of the aim.
- **Two answers cancel.** As the body passes the lean asked, the balance asks the ankle to stand it up (−0.51 rad). As
  the deck passes the roll it aims for and the board turns faster than it aims for, it asks the ankle to flatten the
  board (+0.38 and +0.06 rad). Easing the push flattens a board that rights itself. Past the ceiling the board does
  not (§3.2), and the eased push only leaves the body to lean on.
- The clamps are not in it: the rest asked stays within ±0.1 rad of a ±0.25 range until the bite shuts.

**The same estimates under other pictures** [C] ([`replay.ts`](replay.ts), [out/replay-s1-5.txt](out/replay-s1-5.txt);
the command law redone at the logged estimates, z − 0.4 s to z + 0.4 s; today's picture gives back the logged command
within 0.0004 rad on all 207 records). It says what each picture would ask on that tick, not how the ride would go on.
- **`fastRail=early`'s picture** asks 0.04 to 0.07 rad less rest than today's on the falls from z − 0.4 s to z + 0.1 s
  (the medians of the differences: −0.054, −0.073, −0.066, −0.057, −0.043, −0.041), and the same from z + 0.2 s, when
  the board is under 10.5 m/s. That is 2.5 to 4° more of the ankle against the lean through the half second in which
  it takes off. On the come-backs it asks 0.04 to 0.05 less at z − 0.4 and − 0.3 s and the same after.
- **The picture read at the board's own rail** (no 12° cap) asks +0.2 to +1.4 rad, far past the ankle's range, the
  other way: its aim has the deck at 24 to 31°, flatter than the deck is, and it eases the push to get there. That is
  the raised rail caps of 3.9q phase 3 again, which fell more.

**Its forward run** [M]: 0.25 s ahead it expects the deck 8 to 19° flatter than the deck then is on the falls (z − 0.1 s
to z + 0.4 s: −7.7, −9.7, −11.4, −14.3, −18.4, −18.1°), and 2 to 6° on the come-backs. 3.9q phase 2 found the same
under-read at 11.5 to 13 m/s before `fastRail`. With it, it is at 10.4 to 11.0 m/s.

**The ankle, the twist and the hand** [M]:
- The ankle's rest falls from 0.09 to 0.03 rad in the 0.3 s before z on the falls (0.07 to 0.035 on the come-backs),
  then stays at 0.03 to 0.04 rad to z + 0.2 s in both (0.025 and 0.012 at z + 0.3 s). It is nowhere near its range
  (0.25 rad) until the bite shuts.
- The upper body's twist is 41 to 42° into the turn from z − 0.3 s on the held falls (the stop is 50°), against 23 to
  24° on the held come-backs. On the climbs' falls it sits at 50°, the stop. The twist joint's own moment on the board
  is under 5 N·m: the balance's second command is spent and does nothing to the board.
- The inside hand, which already reaches for the water in a Compress lean (`standingHand`, AttachedRider.ts:6567),
  carries 0 N at the median from z − 0.3 s to z + 0.4 s in both groups, and 19 N at z + 0.6 s on the falls. It first
  touches at about 70° of lean.

### 3.7 M4 fails: the ankle's rest against the load does not tell the groups apart [M]

After two traces I expected the falls to hold the ankle's rest too far toward the turn for the load they carry. They do
not. The rest less the rest at which the weight line lies on the hull's centre of pressure, over z to z + 0.3 s: −0.051
rad on the climbs' falls and −0.047 on their come-backs (5 of 12 falls above the come-backs' median); −0.050 and −0.050
on T2 and C together (11 of 21). The two groups hold the ankle alike. What differs is how fast they arrive (§3.4).

### 3.8 The cause, in one chain

1. [M] Past about 30° of rail the hull has no more righting for more roll (a lever of 0.10 to 0.11 m and no more). The
   load cannot stop the roll, because it raises the push and the righting alike. The deck follows the body.
2. [C] At full stick the balance aims at a turn that needs 0.14 to 0.15 m of that lever, because its picture's board
   keeps righting itself as it rolls. So in every hard turn at these speeds the push sits at the hull's ceiling, with
   nothing in hand.
3. [M] A lean that arrives at z at 26 to 31°/s is caught by the turn its own rail makes. A lean that arrives at
   47 to 54°/s is not: nothing takes the rate out, and 0.6 s later the body is at its 70° stop.
4. [M] The fast arrivals are the fast boards (10.9 to 11.3 m/s in the half second before), whose lean takes off as the
   load comes off the board at the foot of the wave. Every board rings there in load and yaw; on the falls the load's
   low comes 0.2 s before z.
5. [M] Through the run-away the balance's ankle command hardly moves (+0.02 to −0.04 rad in half a second): its answer
   to the body passing the lean asked is cancelled by its answer to the deck passing the roll it aims for. The second
   belongs to a board that rights itself when the push is eased.
6. [M] Two things in the rows bring these leans back: the stick let go within 0.3 s of z (§4.4; clear on seeds 1 to 5
   and in the probe, weak on seeds 6 to 10), and the measured rail rows in the picture from 10.5 m/s (§5.1).

## 4. The sign (the brief's question 2)

[`tools/sign.py`](tools/sign.py); the scan on seeds 1 to 5 is [out/sign-s1-5.txt](out/sign-s1-5.txt), the leans one per
line in [out/leans-s1-5.jsonl](out/leans-s1-5.jsonl).

### 4.1 Read at z or 0.1 s later, nothing tells the 21 from the 28 well [M]

22 registered candidates, two read times, both directions, every threshold. The score J is the share of the 21 flagged
less the share of the 28 flagged.

| Sign (seeds 1 to 5) | Catches, of 21 | Wrongly flags, of 28 | J |
| --- | --- | --- | --- |
| **the chosen one by the rule:** the lean at 44.5° or more, 0.1 s after z | 12 | 2 | +0.50 |
| the balance's own forward run: bank 0.25 s ahead at 45.7° or more, 0.1 s after z | 18 | 10 | +0.50 |
| the feet's centre of pressure at 0.110 m or more, 0.1 s after z (not one of the balance's senses) | 13 | 3 | +0.51 |
| the weight line's point at 0.104 m or more, 0.1 s after z (not sensed) | 16 | 7 | +0.51 |
| the deck's roll rate at 59.7°/s or more, 0.1 s after z | 10 | 1 | +0.44 |
| **the brief's first candidate:** the lean's rate at z at 28.6°/s or more | 20 | 16 | +0.38 |
| the speed through the water at 10.63 m/s or more, at z | 11 | 4 | +0.38 |

- **The lean's rate at z catches the falls and flags most of the rest:** 20 of 21, and 16 of 28. It also flags 14 of
  the 40 shallow crossings and 50 of the 54 leans of 45° that the episode rule leaves out.
- **The chosen sign** catches 12 of 21 with 2 wrong (10 of 18 and 2 of 26 with each twin pair once; 7 of 12 and 0 of 11
  on the climbs). It flags none of the 40 shallow crossings, and 9 of the 54 left-out leans of 45° (5 on balance falls,
  4 on stalls).
- **Why nothing does better:** what happens after z decides part of it. On T2 many leans come back because the stick is
  let go at tS 3.0, within 0.1 s of z (§4.4).

### 4.2 On the leans whose stick stays held, the lean's rate with the speed tells them (A2) [M]

The held leans: the stick at 0.95 of full or more from z to z + 0.3 s. 15 that fell first, 15 that came back.

| Sign (seeds 1 to 5, held leans) | Catches, of 15 | Wrongly flags, of 15 | J |
| --- | --- | --- | --- |
| **the chosen one:** at z, the lean's rate at 28.6°/s or more **and** the speed through the water at 10.23 m/s or more | **14** | **2** | **+0.80** |
| the speed at 10.81 m/s or more, 0.2 s before z | 11 | 0 | +0.73 |
| the lean's rate at 28.6°/s or more, at z | 15 | 4 | +0.73 |
| the feet's load at 1.05 body weights or less, at z (the balance does not read it today) | 11 | 1 | +0.67 |

- **All three parts are things the balance has:** the deck's roll and the lean's rate are in its own estimate, and the
  speed is given to it.
- On every deep lean, held or not, the same sign flags 17 of 21 and 12 of 28. The 12 are leans that the stick's own
  release then brings back.
- It flags none of the 22 shallow crossings with the stick held, and 2 of the 20 held leans of 45° that the episode
  rule leaves out. Both are balance falls: run-aways that fell within 0.4 s.
- **Of today's 19 run-aways (R1), 16 pass the sign at their last crossing with the stick at full** (T2 6 of 7, the
  climbs 10 of 12). The 3 it does not reach are at 9.7, 9.2 and 6.3 m/s ([out/after-s1-5.txt](out/after-s1-5.txt), not
  registered).
- Two thresholds on 30 leans can fit by luck. Seeds 6 to 10 are the check.

### 4.3 The test on seeds 6 to 10 [M]

**Neither sign holds.** [`tools/sign.py`](tools/sign.py) `test`, nothing re-chosen: [out/sign-s6-10.txt](out/sign-s6-10.txt),
[out/leans-s6-10.jsonl](out/leans-s6-10.jsonl); the second reader agrees on every count
([out/second-s6-10.txt](out/second-s6-10.txt)). Seeds 6 to 10 have 55 deep leans on T2 and C: 27 that fell first and 28
that came back; 41 are held (18 and 23). The run-aways (R1) are 19 again (T2 5, the climbs 14).

| Sign, unchanged | Seeds 1 to 5 | Seeds 6 to 10 | Holds (J no more than 0.20 under)? |
| --- | --- | --- | --- |
| §4.1's: the lean at 44.5° or more, 0.1 s after z | 12 of 21, 2 of 28 (J +0.50) | 7 of 27, 1 of 28 (J +0.22) | **no** |
| §4.2's, on the held leans: lean rate 28.6°/s or more and 10.23 m/s or more, at z | 14 of 15, 2 of 15 (J +0.80) | 12 of 18, 6 of 23 (J +0.41) | **no** |
| the same on every deep lean | 17 of 21, 12 of 28 | 16 of 27, 9 of 28 | |
| the brief's: the lean's rate at 28.6°/s or more, at z | 20 of 21, 16 of 28 (J +0.38) | 25 of 27, 14 of 28 (J +0.43) | (not the chosen one) |
| the feet's centre of pressure at 0.110 m or more, 0.1 s after z (not sensed) | 13 of 21, 3 of 28 | 12 of 27, 1 of 28 | |

- **The speed does not carry over.** On the climbs of seeds 6 to 10 the held come-backs cross at 10.0 to 10.8 m/s and
  the held falls at 10.1 to 11.0: the same boards. On seeds 1 to 5 the falls were the faster ones.
- **The lean's rate does, in part:** it catches nearly every run-away on both sets (20 of 21, 25 of 27) and flags half
  of the leans that come back (16 and 14 of 28). On the shallow crossings it flags 14 of 40 and 13 of 30.
- **The stick after z does not repeat cleanly either** ([out/stick-s6-10.txt](out/stick-s6-10.txt)): of the leans the
  held sign flags, 3 of 7 come back when the stick is let go before z + 0.3 s, and 6 of 18 when it is held. On seeds 1
  to 5 it was 10 of 13 against 2 of 16 (§4.4). Together: 13 of 20 against 8 of 34.
- **The mechanism's checks repeat** ([out/lever-s6-10.txt](out/lever-s6-10.txt),
  [out/ledger-s6-10.txt](out/ledger-s6-10.txt)): the lever's ceiling is 0.063, 0.100 and 0.109 m in the three speed
  bands (0.058, 0.097, 0.111 on seeds 1 to 5); M3's residual is +0.39°; and M4 fails again (the rest less δ\*: −0.048
  on the falls, −0.045 on the come-backs; 12 of 27 above the come-backs' median).
- **So the answer to the brief's question 2 is: not yet.** At the crossing the balance can know that a lean is coming
  in fast. It cannot know, from what I tried, whether that lean will come back.

### 4.4 The stick after z [M, not registered]

[`tools/stick.py`](tools/stick.py), [out/stick-s1-5.txt](out/stick-s1-5.txt). The leans the held sign flags (the lean's
rate at 28.6°/s or more and 10.23 m/s or more at z), by when the stick is let go:

| The stick after z | Flagged leans | Fell first | Came back |
| --- | --- | --- | --- |
| already off at z | 4 | 0 | 4 |
| let go within 0.15 s | 6 | 2 | 4 |
| let go 0.15 to 0.3 s after | 3 | 1 | 2 |
| **let go before z + 0.3 s, in all** | **13** | **3** | **10** |
| **held 0.3 s or more** | **16** | **14** | **2** |

- **The same kind of lean comes back 10 times in 13 when the stick is let go, and 2 times in 16 when it is held.** On
  seeds 6 to 10 it is 3 of 7 against 6 of 18: much weaker (§4.3).
- The let-go here is T2's own release at tS 3.0, or the climb drive easing its stick. It is not chosen by the sign.
  Probe P1 (§5.2) lets the stick go when the sign fires.
- The 3 that still fall: two come in at 70 and 72°/s (seed 3 wave 3, both sides; let go 0.08 and 0.12 s after z).
- **The turn is not given back in the next half second** [M] ([`tools/after.py`](tools/after.py),
  [out/after-s1-5.txt](out/after-s1-5.txt)): from z to z + 0.5 s the board turns 33.5° on the 10 leans
  let go that come back, and 33.7° on the 14 held that fall. By z + 1.0 s the first have turned 44°, with the speed
  at 7.7 m/s. Their rides end 2.3 s after z (median); the held falls' end 1.0 s after z.

## 5. What stops the run-away without giving back the turn (the brief's question 3)

### 5.1 A yardstick that already exists: `fastRail=early` [M, not registered]

`fastRail=early` gives the balance the measured rail rows from 10.5 m/s, where `fastRail=on` (Vicente's address) gives
them from 11.0. It is in `src` since 3.9v. I read 3.9v phase 2's saved rows of both with this round's classes
([`tools/early39v.py`](tools/early39v.py), [out/early-39v.txt](out/early-39v.txt); T1 and T2, seeds 1 to 5; there are no
climb rows with `early`):

| | `on` (today) | `early` |
| --- | --- | --- |
| T2: balance falls, of 60 | 18 | **9** |
| T2: run-aways (R1) | 7 | **1** |
| T2: stalls | 25 | 35 (10 of them rides `on` lost to the balance: postponed) |
| T1 (five drives): balance falls, of 150 | 4 | 6 (2 rides `on` lost at the stand) |
| T2, paired, standing in both: heading 1.5 s after the press | 20.5° | 18.4° (median difference −0.4°, 41 pairs) |
| T2: heading 1 s after the release | 66.4° | 52.8° (**−4.9°**, 35 pairs; lower on 29) |
| T2: peak yaw rate | 98.5°/s | 84.3°/s (−1.3°/s, 35 pairs) |
| T1: the same three, median differences | | −0.05°, −0.01°, 0.00°/s |

- **The picture's rail rows at 10.5 to 11 m/s are part of the cause:** with the measured rows there, 6 of T2's 7
  run-aways are gone. At the same estimate its picture asks 2.5 to 4° more of the ankle against the lean through the
  half second in which it takes off (§3.6). 3.9q phase 4 had measured the board at 11 m/s righting itself a fifth less
  than today's picture has it (−154 against −194 N·m/rad; How the Surfer Moves, step 6a).
- **It gives back turn:** 4.9° of heading a second after a 2 s turn. That is 3.9v's known trade ("below 11 m/s,
  slower turns"), read on this round's lines. It leans the rider in more gently on every turn above 10.5 m/s, the good
  ones too.
- **Run it beside every arm in phase 2.** It costs no build. An arm earns its place only if it stops as many
  run-aways with less turn given back.

### 5.2 Probe P1: the bot lets go of the stick when the sign fires (A4) [M]

[`tools/letgo.py`](tools/letgo.py), [out/letgo-L.txt](out/letgo-L.txt). The climbs of seeds 3 to 5: 34 twin pairs, each
`:lg` ride beside its plain drive on the same wave in the same process. The bot sends no steer from 4 steps (0.067 s)
after z, when the held sign fires, until the lean is back under 30°. Only the bot's stick changes.

- **The zero dose holds:** the plain drives' rows equal 3.9z phase 2's (§1), and all 23 `:lg` rides with no let-go
  equal their plain twin row for row.
- **11 rides had a let-go.** Their plain twins: 7 leans that fell first, 3 that came back, and 1 quick fall the episode
  rule leaves out.

| What I expected (A4) | Result |
| --- | --- |
| 1. of the plain twins' leans that fell first, at least two thirds come back | **holds: 6 of 7** |
| 2. the run-aways (R1) on the `:lg` rides at most half of the plain rides' | **does not hold: 5 against 8** |
| 3. the heading gained by z + 0.5 s within 5° of the plain twin's | **holds: +0.5°** (38.1° against 37.1°, 10 pairs) |
| 4. at most 1 `:lg` ride in 10 ends 0.25 s or more sooner | **holds: none of 34** |

- **Let go, the lean stops at 47 to 63° and is back under 30° after 0.7 to 1.2 s.** The falls by class go from 16
  balance and 10 stalls to 12 and 14: four balance falls become stalls.
- **Why R1 only goes from 8 to 5.** Of the 6 plain run-aways that were let go, 4 are gone. 1 does not come back (seed 4
  wave 8): its lean hangs at 46 to 63° while the board slows to 6.5 m/s, and it rolls over 0.5 s later than its plain
  twin. 1 comes back and goes over again 2.2 s later. One more is new: a ride that came back and fell at 5.2 s, where
  its plain twin fell at 3.95 s on the other side. In both later falls the stick's ask has come back to full with the
  board at 6 to 7 m/s. They are the slow board's roll-over, not the fast run-away, but R1 counts them. 2 of the 8 were
  never flagged (one at 9.2 m/s, one at 6.3 m/s).
- **The 6 rides it saves go on 1.1 to 3.3 s longer** and end as stalls (4) or in that later fall (2).
- **What it does not show:** the sign's thresholds were chosen on these seeds, so this is not an out-of-sample test.
  The bot reads the true state 0.067 s late; a rule in the rider would read the balance's estimate. Seeds 1 and 2 and
  T2's `:lg` drives were registered and are not run: I stopped the queue when seeds 6 to 10 were in (20:01 UTC). The
  probe was not run on seeds 6 to 10, where the stick table is weaker.

### 5.3 Three candidate designs

Each acts only through the rider's own body, inside limits the code already has, behind its own off-by-default switch.
None is built. The switch names are proposals.

**A. The let-go: the lean asked is let go when a fast deep lean starts at speed** (`?runAway=letgo`).
- **What it does.** With Compress and the stick held: on the tick the deck passes 30° toward the stick, if the body's
  lean is coming in at 28.6°/s or more and the board is at 10.2 m/s or more through the water, the lean handed to the
  balance goes to nothing at the lean's own pace (1.4 rad/s), as when the stick is let go. Once the body's lean is back
  under 30°, the stick's own ask returns at the same pace.
- **Where.** `AttachedRider.predictiveBank`, on the lean handed to `PredictiveController.tick`, where `leanMetres` and
  `rollEdge` acted. It reads the balance's own estimate of the deck's roll and of the bank's rate, and the speed it is
  given. No motor, gain, sense or contact changes.
- **Why it could work.** The stick's own release is the one thing the rows show bringing these leans back: 10 of 13
  against 2 of 16 (§4.4), and 6 of 7 when the bot lets go as the sign fires (§5.2). The board turns as far in the next
  half second either way.
- **The nearest earlier arms** are `rollEdge=keep` and `=ahead` (3.8e, 3.8g). Two things differ.
  - *The key.* Theirs was a level of roll and moment, which every deep turn passes: 3.8g's "flags about half the rides
    that would have lasted". This one is a rate at depth with a speed. On the held leans it flags
    14 of 15 falls and 2 of 15 come-backs on seeds 1 to 5, but 12 of 18 and 6 of 23 on seeds 6 to 10: **it does not
    hold** (§4.3). The lean's rate alone flags 25 of 27 and 14 of 28 there, so this arm would let go on half of the
    good deep leans too.
  - *The action.* Theirs cut the lean toward the body's own lean. This one lets it go whole, which is what the release
    does.
  - `upTurn=rail` (3.9q phase 2) also answered a fast lean-in, by capping the ankle's command, and never acted.
- **What it will cost.** The saved lean is a ride that mostly stalls 1 to 3 s later: postponed (the brief's §8). 3 of
  13 leans let go still fell in the rows, and 1 of 7 in the probe. When the stick's ask comes back on a board at 6 to
  7 m/s, the rider can roll over again (2 of the 6 saved in the probe): how the ask returns needs its own care. On a
  climb the turn up is cut short on the flagged rides, which today fall.
- **A detail for the build:** read with the game's own bank rate at z in place of the six-step difference, the sign
  flags the same 14 and 2 held leans. Read on the balance's own estimate (the tick its estimate of the deck passes 30°,
  0.03 s after the deck does, and its estimate of the bank's rate), it is weaker: on the climbs' 19 held leans it flags
  9 of 11 falls and 3 of 8 come-backs, where the true rate flags 10 and 1
  ([out/estsign-s1-5.txt](out/estsign-s1-5.txt)).
- **Against what is closed.** It uses today's release as it is and acts only while the stick is held. It does not
  change how a leaned rider is stood back up after the stick is let go, which the first turn's "Stop here" closed. If
  "its release" is read to cover any use of it, this arm is Vicente's call.

**B. The measured rows, deep on the rail** (`?fastRail=deep`).
- **What it does.** The balance's rail table is today's (`fastRail=on`) while the board is near flat, and
  `fastRail=early`'s (the measured rows from 10.5 m/s) once it is deep on its rail: the two designs mixed by the
  board's own roll as the balance estimates it, from 15° to 25°. Under 10.5 m/s and from 11.5 m/s the two tables are
  one, and nothing changes.
- **Where.** `PredictiveController.blend` (predictiveBalance.ts:2151) mixes 8 designs by speed, depth and rail; this
  adds the second table's 8, weighted by the roll. The schedule's rail stays at its 12° cap.
- **Why it could work.** `early` itself takes T2's run-aways from 7 to 1 (§5.1). Its cost comes from leaning the rider
  in more gently on every turn above 10.5 m/s, from the first degree. On 3 of the 6 run-aways it saves (seed 1 wave 6,
  and seed 3 wave 3 on both sides) the two rides are within 2.3° of lean until 0.2 s before z, with the deck at 17 to
  21°; at z `early`'s lean is 5 to 6° behind, and 0.2 s later 8 to 21° behind [M]. So about half of the saving is made
  deep, where this arm keeps it. Recomputed at the logged estimates (§3.6) [C], this arm
  asks 0.02 to 0.04 rad less rest than today's on the falls from z − 0.4 s to z + 0.1 s: about half of `early`'s
  difference before z − 0.1 s and all of it from there. On the come-backs it asks 0.01 to 0.02 less at z − 0.4 and
  − 0.3 s, where `early` asks 0.04 to 0.05 less: it touches the good turns less.
- **The nearest earlier arms:** `fastRail=early` (3.9v: the same rows, by speed alone) and `railCap` 16 and 20 (3.9q
  phase 3: the picture tilted by the lean asked, from the start of the turn). New here: the picture changes with the
  board's own rail, so the lean-in keeps today's pace. It is the brief's "measured rows used by rail rather than by
  speed".
- **What I don't know.** On the other 3 saved run-aways the two rides are already 6 to 13° of lean apart 0.4 s before z:
  there the gentler start made the saving, and this arm would not. A picture that changes with a fast state can ring;
  3.9v §10.5 found no kick when it changed with the speed.

**C. The legs carry the load through the foot of the wave** (`?legs=load`).
- **What it does.** With Compress held and a lean on, the stance gives a few centimetres as the feet's load rises
  above its own slow mean, and takes them back as it falls: a soft leg around the Compress depth for swings of about a
  second. Today the leg's length stays at 0.54 m through the whole lead-up [M].
- **Where.** `AttachedRider.prepareLeg` (the stance's depth asked), reading the load the feet already sense
  (`loadSense`), inside the legs' own travel and rate.
- **Why it could work.** The falls' lean takes off as the load comes off the board (1.26 to 1.01 body weights in
  0.3 s), and the hull's righting is the load × its lever (§3.5). Every lean's load swings by 0.3 to 0.4 body weights
  in the 0.8 s before z; the falls are the ones whose low comes just before z. A load held nearer its mean takes that
  low out. The movement map has real surfers "extend through the load instead of collapsing into it" in the bottom
  turn.
- **The nearest earlier arms:** `frontPump=legs` (a pressed dip), `reverseDip` and `turnDip` (a dip on a clock), and
  3.9v's `kneeK` and `kneeY` (stronger or yielding knees, which changed no fall). None follows the load.
- **What I don't know.** This rests on an association only (§3.5). The load's swing may be the board's own ring, which
  the legs may not be able to take out. It is the weakest of the three.

**My order, after seeds 6 to 10:** A and B together, C only if a third is wanted, and `fastRail=early` beside them
(§5.1). A's action has the one direct test (the probe: 6 of 7), but its key did not hold on new seeds and the stick
table did not repeat there, so it may let go on good turns. B needs no key. I had put A first before seeds 6 to 10
were read.

### 5.4 Weighed and left out

- **An inside hand that presses on the water** (the brief's idea). The hand already reaches for the water in a Compress
  lean and may carry up to 0.4 body weights (`HAND_FORCE_LIMIT`), but it is made to touch, not to press (`REACH_DIP`,
  3 cm), and with today's arm it first meets the water at about 70° of lean: 0 N at the median through the run-away
  (§3.6). A hand that takes weight at 45 to 60° needs a longer reach and a press. It is a contact made to carry load,
  so it is Vicente's call, and I do not count it among the three. The movement map has real surfers with a hand on the
  face in deep turns (clips 27 and 37).
- **Less lean asked at speed** (a lower stick range, or a cap from the hull's lever): it is `upTurn=ceiling` and
  `upTurn=speed` again (3.9q phase 2, the consult log's count: 18 and 18 first up turns of 42 fall against 21, 0.2 and
  0.5 s later, with 3.8 and 2.4° less heading by 1.2 s).
- **The lean cut toward the body's own lean at a level of roll and moment:** `rollEdge=keep|ahead` (3.8e, 3.8g). The
  level (22° and 65 N·m, or 27° and 60 N·m ahead) is close to the hull's ceiling at one body weight, which every deep
  turn reaches (§3.2), so it could not tell the turns apart.
- **The hip thrown from the capture point:** tried three times and left at 0 (`HIP_CAPTURE_GAIN`, 3.2x and 3.5i: the
  more the hip throws, the sooner the rider falls).
- **The ankle** (its rest, its spring, its bite at 48° of rail): closed by Vicente's ruling. Two findings touch it and I
  stop at reporting them: the balance's two big ankle terms cancel through the run-away (§3.6), and the bite shuts the
  ankle from z + 0.4 s, when the rail passes 48°.
- **A raised rail cap** (`railCap` 16, 20; 3.9q phase 3): fell more. It tilts the picture with the lean asked, from the
  start of every turn.

## 6. Notes on the pass lines, for the coordinator

- **B1's count.** By the registered wording today's run-aways are 19 (T2 7, C 12), so half is 9. By the coordinator's
  rule they are 21.
- **B1 and the later roll-over.** A saved lean whose rider rolls over 2 s later, on a board at 6 to 7 m/s, is a
  run-away again by R1: 2 of the probe's 5 (§5.2). If B1 is meant for the fast run-away, read it with the speed at the
  crossing as well (16 of today's 19 pass 10.2 m/s there).
- **B3's peak turn rate.** A run-away's last half second is the fastest turn of the ride (yaw 127°/s at z + 0.6 s on
  the falls, against 66 on the come-backs). An arm that stops it lowers that ride's peak by doing its job. Read on the
  rides standing in both arms 1 s after the release, this drops out; read on every ride, it will count against the arm.
- **B4** counts today's 28 leans that come back. 17 of them are on T2 and 12 of the 28 carry the held sign; the stick's
  own release is what brings those back today. An arm that lets the lean go at z acts on them up to 0.3 s before the
  player does.
- **Twins:** T2's and the climbs' leans are not all different rides (§2). Count each twin pair once in any paired test.
- **"Comes back" is not "lasts":** §2. A saved lean will mostly show as a later stall, which §8 of the brief already
  allows for.

## 7. What I did not check

- **No hand in the solve was used.** The cause rests on rows, on the design code (the aim), and on two natural
  experiments (the stick after z; `fastRail=early` on 3.9v's rows). Probe P1 changes only the bot's stick.
- **Which of speed, the light load and the lean's rate is the cause** (§3.5): they go together on these leans.
- **Whether the load's and the yaw rate's swing is 3.6k's 1.4 Hz ring.** The period fits. Nothing else was tested.
- **Why the lean's rate grows before z.** The roll moments alone do not rebuild the body's lean acceleration step by
  step (a correlation of 0.30 in a first try, not kept): the board's path under the body is in it too. 3.9z phase 2
  §10.4 split that; I did not join the two.
- **M2 under 9 m/s** fails its slope line. The lever there is small (0.02 to 0.06 m) and I did not look into why.
- **The lever's ceiling is read from rides,** where the rider's push sets what lever is asked. Past 30° of rail the
  rides ask for all of it, so I read it as the hull's limit. A held board in the lab would measure it directly.
- **`fastRail=early` on the climbs:** no rows exist. Its 7 → 1 is T2's alone, by one reader.
- **The hand's reach:** I read its force, not its place over the water.
- **The crouch, standing tall, Snap, Medium waves, other seeds' seas:** not read. T1 has 5 deep leans, all on
  stall-class rides; I did not read them further.
- **The twist at its stop:** reported, not followed.
- **The signs' thresholds** come from 49 and 30 leans. The held sign has two thresholds.
- **How the Surfer Moves:** the edits are listed below and not made.

## 8. The edits How the Surfer Moves will need (listed, not made)

- **Step 4 (fins and rails) or step 3 (the water on the hull), a new note:** the hull's righting is the load times a
  lever, and the lever has a ceiling: it grows to about 25 to 30° of rail and stops at 0.097 m (9 to 10.5 m/s) and
  0.111 m (10.5 m/s and more). Past it the board gives no more righting for more roll; the board's roll is in balance
  with the rider's push at every step (§3.1, §3.2).
- **Step 5f (the balance), the line "Late in the turn the lean runs on past the 50° asked":** with `fastRail=on`, 21 of
  49 leans of 45° on the 2 s turn and the climbs fall first. The come-backs' decks pass 40 to 50° too; the falls arrive
  at 30° of deck at 47 to 54°/s against 26 to 31, and the rate stays (§3.4). On the leans whose stick stays held, the
  lean's rate at 28.6°/s or more with 10.2 m/s or more tells them (the counts of §4.2 and §4.3).
- **Step 6a (its picture of the board):** in the picture the board rights itself in proportion to its roll with no
  ceiling (−155 to −194 N·m/rad at 9.5 to 11 m/s at the 12° it reads; −120 at 10.0 m/s, where the straight table's row
  is a fifth softer). Its forward run expects the deck 8 to 19° flatter than it is 0.25 s later on the falls.
- **Step 6d (the steady turn):** at full stick in Compress the aim holds 123 to 132 N·m of push (88 at 10.0 m/s), 12.6
  to 13.7° of lean past the turn's own: a lever of 0.137 to 0.148 m, against the hull's 0.097 to 0.111 (§3.6).
- **Step 6e (the feedback):** through a run-away the ankle's command hardly moves, because the answer to the body
  past the lean asked and the answer to the deck past the aim's roll cancel (the numbers of §3.6).
- **The `fastRail` note under 6a:** `fastRail=early` on the 2 s turn (3.9v's rows): balance falls 18 → 9, run-aways
  7 → 1, heading a second after the release 4.9° lower (§5.1).
- **Step 5d (the twist):** in the half second before a run-away the upper body is 41 to 50° into the turn, at or near
  its 50° stop, and the twist joint's moment on the board is under 5 N·m.
- **The hand** (`standingHand`): through a deep lean the reaching hand carries 0 N at the median and first touches at
  about 70° of lean.
- **"What goes wrong in Compress and Crouch (measured)":** an item for this round, with §3.8's chain and the stick
  after z (§4.4: 10 of 13 flagged leans come back when the stick is let go within 0.3 s, 2 of 16 when it is held).

## 9. Files

- [REGISTRATION.md](REGISTRATION.md): the definitions, the checks M1 to M5, the 22 candidates, amendments A1 to A4.
- [jobs-p1.txt](jobs-p1.txt), [`carve-probe-dt.ts`](carve-probe-dt.ts), [`aim.ts`](aim.ts), `tools/`: `load.py`,
  `episodes.py`, `recount.py`, `lever.py`, `ledger.py`, `leadup.py`, `sign.py`, `stick.py`, `second.py`, `letgo.py`,
  `early39v.py`, `trace.py`, `build.sh`, `r0.sh`.
- `out/`: every table above, the chosen signs (`sign-chosen.json`), and one line per lean (`leans-*.jsonl`).
- The raw rows stay in `<scratch>/dt1`.
