# 3.8s: checking the reverse-turn candidate (V2)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/reverse-check` from `claude/reverse-dip` `d6679ffd`.
Brief: `BRIEF.md` (`f16479c5`). Registration: `REGISTRATION.md`, pushed at 07:02 UTC (`cc5ce087`) before any Canyon row;
amendment A1 pushed at 07:52 UTC (`78758eaa`) before its rows. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 08:49 UTC. Measured. Every bench is read and every control is met (§7). Nothing is served,
> and no default changes. `src` and `scripts` are not changed: D1 (`?turnDip=on`) was already on this branch (§1).

## 0. The answer

1. **Held-out seeds: V2's turn holds up, and its falls are close.** [M] On Canyon Big seeds 4–5 in Compress, V2d (the dry legs)
   turns +14.3° further the new way at +1.0 s on the 1 s turn (8 of 8 rides up) and +21.7° on the 2 s turn (5 of 5). It meets all
   four lines on the 1 s turn (4 falls against 4, none lost). It misses the 2 s turn's lines 3 and 4 by one ride: one ride that
   lasts with A0d falls at 5.75 s, 2.75 s after the reversal. V2 on the braced legs is the mirror image: it passes the 2 s turn
   and misses the 1 s turn by one ride (3 falls against 2, one lost). Tall loses 3–4 lasting rides on the 1 s turn, as it did
   on seeds 1–3.
2. **His way reversed: V2d turns much further, but on the 2 s stick its falls come sooner.** [M] At +1.0 s, V2d turns +15° to +32°
   further on all four reads (19 of 19, 17 of 17, 14 of 14 and 8 of 8 rides up). Almost every ride falls on both arms by 8 s,
   most below 5 m/s (A0d: 26 of 26 on Medium with either stick, 33 and 34 of 36 on Big). On the 1 s stick, balance falls 0.25 s
   or more sooner and later balance each other: 4 sooner against 4 later on Medium, 6 against 5 on Big. On the 2 s stick
   they all go one way: 5 sooner and 0 later on Medium, 9 and 0 on Big. Big also loses its 2 lasting rides (20 → 22 balance
   falls). Of those 14 sooner falls, 5 come at 3–5 m/s and 3 below 3 m/s (§4). **Rule 5 is not met on the 2 s stick.**
3. **With D1 (the entry dip), the pair gives less than either alone in Compress on the 1 s reversal.** [M] Against A0d, b1 balance
   falls are V2d 6, D1d 7 (amendment A1) and V2d+D1 8, from A0d's 9. V2d+D1 loses one lasting ride and gains two. Its old-way
   gain is 0.0°, so line 2 misses. On the 2 s turn it turns +26° further, with 19 falls against 19, but loses one ride and gains
   one. The two never act at once. D1 fires only at the first stick's onset, never at the reversal (27 of 27 Compress rides),
   and never while V2's sink runs. [I] So the overlap is through the board's state at the reversal: D1's entry changes the
   first turn, and with it which rides V2 then saves.
4. **On single turns V2 is inert, and D1 on the dry legs is not D1 on the braced legs.** [M] V2d+D1 equals D1d row for row
   (179,269 rows; V2 never fires). Against A0d, Compress balance falls 8 → 8 (line 1, half, misses) and the turn +2.4° by tS 2.5
   (13 up, 8 down; line 2 met). It loses 3 lasting rides and gains 3 (line 3 misses); the other groups are equal (line 4 met).
   On the braced legs D1 gave 9 → 5 (3.8q).
5. **So V2d is still the reverse-turn candidate for the 1 s reversal. It is not yet clean for his way on long reversals, and
   not yet compatible with D1.** [I] For the feel ride, V2d without D1 is the version these benches support.

## 1. The port: D1 was already here

- [M] D1 is 3.8d's `?turnDip=on`, and it is on this branch, line for line as on `claude/dip-order` (`TURN_DIP_RISE`, `dipOn`,
  `dipClock`, the onset in the bank's step, the let-go in `compressAsked`). The plumbing to `leanMetresSwitch`,
  `SurfZoneSimulation`, `SurfZoneRunner`, `RideSession`, `main.ts` (pinned off online), `scripts/stability-ride.ts` and the
  probe's `RIDER_KEYS` is there too. 3.8q's branch only generalised it (E1–E3); its onset adds `speed >= dipGate` with `−∞`
  for `'on'`.
- [M] So `src` and `scripts` are unchanged, and the Canyon byte check is not needed. The probe and report bundles built from
  `f16479c5` are byte-identical to 3.8r's (`cmp`).
- [M] The port control: D1 braced, seed 1, b1 single turns, equals 3.8q's D1 rows and 3.8n's, 42,553 of 42,553 rows (§7).

## 2. The benches (REGISTRATION.md §3)

His address with the braced legs, organic Canyon, `PERIODS=12`. Probe: 3.8r's `../reverse-dip/dip-probe.ts` (bundle
`<scratch>/38s/bin/`). Runs: 07:02–08:25 UTC, plus the quick report from 08:11 UTC. Rows are in `<scratch>/38s/runs/{h,t,s,w}/`
and reader outputs in `out/` (copies of `<scratch>/38s/out/`). Readers: `tools/design.py`, `lost.py` (3.8r's, with `SEEDS`),
`hisway.py`, `hisway_sym.py`, `single.py`, `d1fires.py` (new), `same.py`, `quickcmp.py`; `tools/read_all.sh` reruns them all.
`single.py` reproduces 3.8q's D1 table from 3.8n's rows: Compress 9 → 5, +2.00° (21; 11 up, 10 down), 1 lost.

## 3. Held-out: Big seeds 4–5 (`out/held-*.out`, `held-*-lost.out`) [M]

Compress, 14 reversal rides stood per arm (`:rev` and `:revR` on seven waves):

| bench | pair | balance falls | lasting (lost, gained) | H +0.5 | H +1.0 (n; up) | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| b1 | V2 − A0 | 2 → 3 | 10 → 9 (1, 0) | +0.6° | +12.6° (10; 10) | +2.6° | ✓ ✓ ✗ ✗ |
| b1 | **V2d − A0d** | **4 → 4** | **8 → 8 (0, 0)** | +0.9° | **+14.3° (8; 8)** | +2.8° | **✓ ✓ ✓ ✓** |
| b2 | V2 − A0 | 11 → 11 | 1 → 1 (0, 0) | −0.9° | +22.7° (5; 5) | +5.5° | ✓ ✓ ✓ ✓ |
| b2 | V2d − A0d | 11 → 12 | 1 → 0 (1, 0) | +0.6° | +21.7° (5; 5) | +3.4° | ✓ ✓ ✗ ✗ |

- V2d's b2 loss is `big:s4:w1:compress:revR`: it lasts with A0d and falls (balance) at 5.75 s, +2.75 s after the reversal.
  V2's b1 loss is `big:s4:w3:compress:rev`: it falls at 3.52 s, +1.52 s after.
- **Tall:** V2 loses 4 lasting rides on b1 (0 → 4 balance falls) and V2d loses 3 (1 → 4), both during or after the reversed
  stick. On b2 they are within a ride. **Crouch:** V2 and V2d meet all four lines on b1 (+7.9° and +7.6°). On b2 V2 meets
  them and V2d misses line 2 (−2.1°, 3 pairs).
- Seeds 4–5 are a smaller sample than 1–3 (14 rides against 36), so one ride is a line.
- For scale, A0d − A0 on these seeds: b1 Compress balance falls 2 → 4, two lasting rides lost. b2 equal.

## 4. His way reversed (`out/hisway-*.out`, `hisway-sym.out`) [M]

`hisway:rev` and `:revR` (Compress from 0.2 s, the trim released at 4.4 m/s), the stick 1 s each way (hw1) or 2 s (hw2),
hold 8 s, V2d − A0d:

| sea, stick | rides | balance falls | lasting (lost, gained) | H +1.0 (n; up) | sooner / later balance falls (0.25 s) | sooner at 3–5 m/s, < 3 m/s |
| --- | --- | --- | --- | --- | --- | --- |
| Medium, 1 s | 26 | 14 → 14 | 0 → 0 | +18.3° (17; 17) | 4 / 4 | 3, 0 |
| Medium, 2 s | 26 | 14 → 14 | 0 → 0 | +32.1° (8; 8) | 5 / 0 | 2, 1 |
| Big, 1 s | 36 | 19 → 19 | 3 → 3 (1, 1) | +15.1° (19; 19) | 6 / 5 | 1, 4 |
| Big, 2 s | 36 | 20 → 22 | 2 → 0 (2, 0) | +20.7° (14; 14) | 9 / 0 | 3, 2 |

- [M] Almost every ride falls on both arms, on a slowing board: the median speed at the fall is 1.8–4.3 m/s, the same on
  both arms. Many falls are wave or whitewater falls (`hisway-*.out`).
- [M] On the 1 s stick V2d changes when he falls in both directions about equally. On the 2 s stick all 14 changed balance
  falls come sooner: 12 by 0.33–1.30 s, and 2 are Big's lasting rides, which now fall (at 7.30 and 7.97 s). 8 of those 14 come below 5 m/s: 5 at 3–5 m/s, above
  rule 5's crawl, and 3 below 3 m/s.
- [I] The likely cause is that V2d turns the board 20–32° further by +1.0 s, so the long reversed turn reaches the slow flats
  sooner, as 3.8h's slow end does after a long turn. The speed at the fall is the same on both arms. This is not measured
  here (no speed ledger was read).
- The read counts a low-speed fall as "new" when A0d has no fall at low speed within 0.25 s of it (`hisway.py`). The
  symmetric count (`hisway_sym.py`) is the one the table uses.

## 5. Together with D1 on the reversal bench (`out/together-*.out`, `a1-*.out`, `together-d1fires.out`) [M]

Compress, seeds 1–3, 36 reversal rides per arm. A0d and V2d are 3.8o's and 3.8r's dry rows, and D1d is amendment A1's:

| bench | pair | balance falls | lasting (lost, gained) | H +1.0 (n; up) | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | V2d − A0d (3.8r) | 9 → 6 | 15 → 18 (0, 3) | +15.1° (19; 19) | +0.9° | ✓ ✓ ✓ ✓ |
| b1 | D1d − A0d (A1) | 9 → 7 | 15 → 17 (0, 2) | +2.0° (19; 11) | −2.0° | ✓ ✗ ✓ ✓ |
| b1 | V2d+D1 − A0d | 9 → 8 | 15 → 16 (1, 2) | +13.8° (18; 16) | 0.0° | ✓ ✗ ✓ ✗ |
| b1 | V2d+D1 − V2d | 6 → 8 | 18 → 16 (3, 1) | +1.8° (17; 12) | −1.9° | ✓ ✗ ✗ ✗ |
| b1 | V2d+D1 − D1d | 7 → 8 | 17 → 16 (1, 0) | +11.5° (19; 17) | 0.0° | ✓ ✗ ✗ ✗ |
| b2 | V2d − A0d (3.8r) | 19 → 19 | 3 → 3 (0, 0) | +20.7° (14; 14) | +2.2° | ✓ ✓ ✓ ✓ |
| b2 | D1d − A0d (A1) | 19 → 18 | 3 → 4 (1, 2) | +3.2° (11; 10) | +2.8° | ✓ ✓ ✓ ✗ |
| b2 | V2d+D1 − A0d | 19 → 19 | 3 → 3 (1, 1) | +26.4° (10; 10) | +5.9° | ✓ ✓ ✓ ✗ |
| b2 | V2d+D1 − V2d | 19 → 19 | 3 → 3 (1, 1) | +4.0° (10; 8) | +2.8° | ✓ ✓ ✓ ✗ |

- [M] **When each acts** (`d1fires.py`): D1's let-go starts at the first stick's onset on every Compress ride (27 of 27 on b1,
  17 of 17 on b2) and never again at the reversal. The stepped stick does not pass through the deadband. V2's sink and pace
  run on every Compress ride from the reversal. The let-go (0.25 s) and V2's sink are never on in the same frame.
- [M] V2d+D1's lost b1 ride against A0d is `big:s3:w7:compress:rev` (it falls at 4.53 s, +2.53 s after the reversal). Against
  V2d it loses three left-first rides: `s2:w10` at +0.92 s, `s3:w6` at +0.93 s and `s3:w7`.
- [M] Tall and Crouch: D1 does not act there, so V2d+D1 equals V2d (b1 and b2 tall and Crouch, every line paired 0). D1d
  equals A0d on every tall and Crouch reversal row (75,258 and 66,052 rows).
- [I] D1 and V2 each save Compress rides on the 1 s reversal, but not additively: together they save one fewer than D1 and
  two fewer than V2. With D1 on, V2's sink no longer takes the old-way swing back (0.0° against +0.9° without D1). This is
  inferred from the ride counts. Which state at the reversal does it is not measured.

## 6. Together on single turns: 3.8q's b1 (`out/single-*.out`) [M]

Seeds 1–3, 36 Compress turns, against A0d:

| arm | Compress balance falls | heading by tS 2.5 (n; up, down) | lasting lost, gained | tall / Crouch / straight falls | rule 9 lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- |
| D1d | 8 → 8 | +2.41° (21; 13, 8) | 3, 3 | 10/10, 8/8, 3/3 | ✗ ✓ ✗ ✓ |
| V2d+D1 | 8 → 8 | +2.41° (21; 13, 8) | 3, 3 | 10/10, 8/8, 3/3 | ✗ ✓ ✗ ✓ |

- [M] V2d+D1 = D1d on every f, o, w, b and r row (179,269 rows; `rv.n` 0 on every row). V2 is inert without a reversal.
- [M] The three lost rides are all left turns (`s1:w6`, `s3:w13`, `s3:w6`, balance falls at 4.58, 3.63 and 2.47 s), and the three
  gained rides make the count equal. Line 4 is read on the bench's groups, not the stability report's (REGISTRATION.md §5).
- [M] On the braced legs D1 gives 9 → 5 here (3.8q). On the dry legs A0d already has 8, and D1 keeps 8.

## 7. Controls

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 identical, 0 regressions (below) |
| C2: D1 braced, seed 1, b1 = 3.8q's D1 rows (the port) | 42,553 of 42,553 rows equal, against 3.8q's `D1-ctl` and 3.8n's `D1` (`out/controls.out`) |
| C3: V2 (b1) and V2d (b1, b2), seed 1 = 3.8r's | 37,010, 37,832 and 32,712 rows, all equal |
| Prefixes to t_rev, held-out | V2 = A0 and V2d = A0d on every reversal prefix (b1 19,860 and 19,260 rows; b2 27,055 and 25,245) and `compress:left` whole |
| Prefixes, his way | V2d = A0d to t_rev on all four reads (12,070, 15,355, 17,440 and 16,230 rows) |
| A1: V2d+D1 = D1d to t_rev; D1d = A0d on tall and Crouch | 49,930 and 43,290 rows; 75,258 and 66,052 rows, all equal (`out/controls-a1.out`) |
| C4: V2d+D1 = D1d on single turns | 179,269 rows equal, `rv.n` 0 |
| The Canyon byte check | not run: `src` unchanged, bundles byte-identical to 3.8r's (its C4 met the reference) |

C1 [M]: the quick report with every switch off, 26 of 26 rides identical to the braced baseline on every field; the report shows 0
regressions and 0 improvements (`out/quick-cmp.out`; run 08:11–08:48 UTC).

## 8. Predictions against results

- P1 (held-out, Compress +10–20°, V2d keeps every lasting ride): +12.6 to +22.7° ✓. V2d keeps them on b1 and loses one on b2 ✗.
- P2 (his way: turns further, no new low-speed fall): turns further ✓. On the 2 s stick it has sooner falls, 8 of them below
  5 m/s ✗.
- P3 (together within ±2 falls of V2d; single turns = D1d; D1d keeps D1's sign but not half): b1 is 8 against 6 ✓, but with 3
  lasting rides lost. Single turns = D1d ✓. D1d's falls equal A0d's (8 → 8), so the sign does not carry over ✗; line 1 misses ✓.

## 9. For Vicente

- The quicker reverse turn (sink and faster lean when you flip the stick, on the dry legs) still works on two waves it had
  never seen: about 14° further round one second after you flip, with no more falls on the short flip, and one ride short on
  the long flip.
- Riding your way (Compress, trim released), it turns 15–32° further. Your way almost always ends in a fall by 8 s on these
  waves anyway, as the board slows. On a short flip it falls no sooner. On a long, 2 s flip it falls about half a second
  sooner on 14 of the 62 rides, some at walking speed. That is against your rule that Compress should not fall at low speed.
- With the automatic dip at the start of each turn (3.8d's D1) as well, the two get in each other's way on the short flip:
  together they save fewer rides than either alone. So for your feel ride, try the quick reverse turn without the dip.
- Nothing changes in the game unless you turn the switches on.

## 10. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The 3.8r item** (added by 3.8r's edits): append "3.8s checked it on two unseen waves: still about 14–22° further round in
   Compress, one ride short on the long flip with the dry legs. Riding his way (trim released), it turns 15–32° further, but on
   a 2 s flip his falls come about half a second sooner. With 3.8d's entry dip on as well, the two save fewer rides together
   than either alone."
2. **"What is open"**: after the 3.8r line add "**3.8s** checked the dry-legs reverse turn: it holds on unseen waves for the
   short flip; on his own way's long flip it brings falls sooner (rule 5), and it does not combine well with the entry dip."
3. **The options**: to the reverse-turn option add "Not yet: his way on long flips (rule 5), and with the entry dip."
- No function or line the page names moves; no number it quotes is re-measured except as above.

## 11. What is his to decide

- His feel ride of V2d (`&deckHollow=dry&reverseDip=sink-pace`), which the coordinator offered. These benches support riding
  it without `turnDip`.
- Whether his-way falls 0.3–1.3 s sooner after a long reversed turn, on a board already at 2–5 m/s, count against rule 5. Rule
  5 lets physics decide only below about 2–3 m/s.
- The dry legs' default (3.8j), on which V2's pass rests.

## 12. What is not done

- No full stability report with V2d or V2d+D1. Rule 9's line 4 on single turns is read on the bench's groups.
- The cause of his-way's sooner falls on the 2 s stick (the slow-end inference, §4) is not measured. A speed and heading
  ledger through the run-on would test it.
- Which state at the reversal makes D1 and V2 overlap (§5) is not measured.
- Held-out seeds for D1d and for his way (seeds 4–5) were not run.

## 13. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md` (with A1), `README.md`, `jobs.txt`, `jobs-a1.txt`, `tools/` (the queue, the
  build, 3.8r's readers, the new `hisway.py`, `hisway_sym.py`, `single.py`, `d1fires.py`, `read_all.sh`), `out/` (reader
  outputs).
- Probe: `../reverse-dip/dip-probe.ts`, unchanged.
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38s/`):
  `runs/h/{b1,b2}/{A0,A0d,V2,V2d}/big_s4-5.jsonl`; `runs/t/{b1,b2}/{V2dD1,D1d}/big_s1-3.jsonl` and the `*-ctl` seed-1
  reruns; `runs/s/b1/{A0d,V2dD1,D1d}/big_s1-3.jsonl` and `D1-ctl/big_s1.jsonl`;
  `runs/w/{hw1,hw2}/{A0d,V2d}/{med,big}_s1-3.jsonl`; `rep/quick-off/`; `bin/`, `logs/`, `queue.log`, `queue-a1.log`, `out/`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 08:50 UTC. My own reading of the held-out rows
(`<scratch>/38s/runs/h/`), saved in `review/held-out-coordinator.out`. I started no game process.*

### 15.1 Reproduced (the held-out seeds 4–5; reversal rides, 14 per arm and stance; falls over the hold by the probe's own cause)

| bench | stance | arm vs base | falls | lasting | lost | new way at +1.0 s |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | Compress | V2d vs A0d | 6 vs 6 | 8 vs 8 | 0 | +14.5° (8; 8 up) |
| b1 | Compress | V2 vs A0 | 5 vs 4 | 9 vs 10 | 1 | +12.6° (10; 10 up) |
| b1 | tall | V2d vs A0d | 6 vs 2 | 8 vs 11 | 3 | +16.5° |
| b1 | tall | V2 vs A0 | 6 vs 2 | 8 vs 12 | 4 | +17.5° |
| b2 | Compress | V2d vs A0d | 14 vs 13 | 0 vs 1 | 1 | +22.5° (5; 5 up) |
| b2 | Compress | V2 vs A0 | 13 vs 13 | 1 vs 1 | 0 | +22.7° |

- These agree with §1: V2d in Compress holds on b1 and misses by one ride on b2, and braced V2 is the mirror.
- Standing tall, V2 triples the falls on b1 (2 → 6). The turn gain is real in every stance; the tall falls are V2's cost.

### 15.2 Not re-run by me

- His way reversed (§2), the D1 combination (§3), and the controls. These are the builder's.

### 15.3 Readings of my own

1. **V2 belongs to the deep stances.** In Compress it turns the board 12–23° further the new way, on held-out waves too, without
   more falls on the 1 s turn. Standing tall it costs rides, on seeds 1–3 as well. A stance gate would keep the gain and drop the
   cost by construction.
2. **His way after a long reversal** falls sooner at 2–5 m/s, because the board turns further and reaches its slow end sooner. That is
   inferred, not measured. His ruling "Physics decides" (2026-12-02) lets a crawling board fall, but rule 5's low-speed line is
   still his to read here.
3. **The entry dip adds nothing on the dry legs:** D1's braced gain does not carry over.

### 15.4 Verdict

- **Accepted:** V2d is confirmed on held-out waves for Compress. It stays the reverse-turn candidate for his ride, used in Compress.
- **Next, under rule 8:** gate V2 to Compress (3.8t), so a tall reversal stays as today.
- **For him:**
  - whether the long-reversal falls at 2–5 m/s on his way count against rule 5;
  - the dry legs' default.
