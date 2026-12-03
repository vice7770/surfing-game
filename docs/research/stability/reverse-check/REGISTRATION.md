# 3.8s registration: checking the reverse-turn candidate (V2)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 07:02 UTC and pushed before any Canyon row of this
round (the push's time and commit are in the README's header). Brief: `BRIEF.md` (`f16479c5`). Branch `claude/reverse-check`
from `claude/reverse-dip` `d6679ffd`.*

## 0. What had been read when this was written

The brief; the project's `CLAUDE.md` and `AGENTS.md`; 3.8r's README with the coordinator's review (§15), its registration,
probe, queue and readers (`../reverse-dip/`); 3.8q's README (§14), jobs and D1 code (`origin/claude/dip-order` `84c53895`);
the handoff's rules 5, 9, 12 and 13 (`origin/claude/ride-everything`). No Canyon row of this round exists yet.

## 1. The port (D1): nothing to bring over

- **D1 is 3.8d's `?turnDip=on`, and it is already on this branch** [M, by reading the code]: `AttachedRider` carries
  `TURN_DIP_RISE`, `dipOn`, `dipClock`, `dipSteerOut`, the onset in the bank's step (the stick leaving its deadband with
  Compress held, not the crouch, not Snap) and the let-go in `compressAsked`; `leanMetresSwitch` reads `turnDip=on`;
  `SurfZoneSimulation`, `SurfZoneRunner`, `RideSession`, `main.ts` (pinned off online), `scripts/stability-ride.ts` and the
  probe's `RIDER_KEYS` carry it. 3.8q's branch generalised the same lines (`TurnDip` with E1–E3) and added only
  `speed >= this.dipGate` to the onset, with `dipGate = −∞` for `'on'`: the same behaviour.
- So `src` and `scripts` are not changed in this round, and the Canyon byte check is not needed (the brief: "if `src`
  changes"). The bundles built from `f16479c5` (`tools/build.sh`) are byte-identical to 3.8r's (`cmp`: the probe and the
  report's ride bundle).
- **The port control** stands: D1 braced, seed 1, b1 single turns in this build against 3.8q's D1 rows
  (`<scratch>/38q/runs/b1/D1-ctl`, and 3.8n's `D1`), every shared f, o, w and b row (`tools/same.py`).
- **What runs together:** V2 and D1 keep separate state. With `deckHollow=dry&reverseDip=sink-pace&turnDip=on`, D1 lets
  Compress go for 0.25 s at each stick onset from the deadband, and V2 sinks and doubles the pace at a reversal. Whether the
  stepped reversal also counts as a D1 onset depends on whether the stick passes through the deadband; I read it from the
  rows (the Compress ask `o` read-outs), and do not change either.

## 2. The arms (his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`)

A0 braced; A0d `&deckHollow=dry`; V2 `&reverseDip=sink-pace`; V2d `&deckHollow=dry&reverseDip=sink-pace`; V2d+D1
`&deckHollow=dry&reverseDip=sink-pace&turnDip=on`. Two controls ride beside them: D1d (`&deckHollow=dry&turnDip=on`, on the
single turns only) and D1 braced (`&turnDip=on`, seed 1, the port control).

## 3. The benches (`jobs.txt`, one queue, `tools/queue.py`: at most 4 of my game processes, none started at 8 or more machine-wide; caps re-read from `<scratch>/38s/caps`)

Probe: 3.8r's `../reverse-dip/dip-probe.ts` (bundle `<scratch>/38s/bin/dip-probe.mjs`), organic mode, `PERIODS=12`, one
process per sea and seed, the arms as variants on the same water. Rows to `<scratch>/38s/runs/<bench>/<variant>/`.

1. **Held-out** (`runs/h/`): the reversal bench (`none|compress|crouch` × `:rev|:revR`, `compress:left`, `twin`) on Canyon
   Big seeds 4 and 5, b1 (the stick 1 s each way, hold 5) and b2 (2 s, hold 6), for A0, A0d, V2 and V2d.
2. **Together, reversals** (`runs/t/`): V2d+D1 on the same bench, Big seeds 1–3, b1 and b2. Against V2d and A0d: 3.8r's
   `dry-sink-pace` rows and 3.8o's `dry` rows. Seed 1 also reruns V2 (b1) and V2d (b1, b2) as the control.
3. **Together, single turns** (`runs/s/`): 3.8q's b1 (`none|compress|crouch` × `left|right|straight`, `twin`; the stick 1 s,
   hold 5), Big seeds 1–3, for A0d, V2d+D1 and D1d; seed 1 also D1 braced.
4. **His way reversed** (`runs/w/`): `hisway:rev`, `hisway:revR` (his way: Compress from 0.2 s, the trim at +1 from the stand
   released once vW ≥ 4.4 m/s, the stick reversed) and the twin, for A0d and V2d, the stick 1 s each way (hw1) and 2 s
   (hw2), hold 8 s; Canyon B Medium (Hs 1.4 m, Tp 11 s) seeds 1–3 and Canyon Big seeds 1–3.
5. **The quick report** with every switch off (`--extra '&cueLater=on&plantFloor=6&legTwist=braced'`).

## 4. The read

- **Reversal benches (1, 2):** 3.8r's `tools/design.py` unchanged in substance (per stance, both sides pooled, Compress first;
  paired against the base on the same seed, wave and script; balance falls by the report's own labels within the hold;
  lasting rides; the heading at +0.5 and +1.0 s the new way, the old-way gain), `SEEDS` set per bench; `lost.py` for the
  rides an arm changes. Held-out pairs: V2 − A0, V2d − A0d (and A0d − A0 for scale).
- **His way (4):** `tools/hisway.py` (new, written before its rows are read): per ride the report's label, the fall time and
  the board's speed through the water (`o.vS`) at the last standing frame; paired V2d − A0d on the same sea, seed, wave,
  script and stick length: falls in all, balance falls, lasting rides lost and gained; falls at low speed (vS < 5 m/s at the
  last standing frame); every balance fall 0.25 s or more sooner than A0d's (or a ride that lasts with A0d and falls); the
  heading at +1.0 s the new way (3.8o's `reverse.per_ride`).
- **Single turns (3):** `tools/single.py` (new): per stance (tall, Compress, Crouch; turns and straight apart), balance falls,
  lasting rides lost and gained, the paired heading change toward the steer by tS 2.5 (from tS 1.0, `o.hdg`), V2d+D1 − A0d
  and D1d − A0d; and V2d+D1 against D1d row for row (`same.py`).

## 5. The lines

- **Reversal benches, per stance, Compress first, paired with the matching base** (3.8r's §5): 1 the heading at +1.0 s
  gains (paired median > 0, rides up in both); 2 the old-way gain shrinks (paired median of H old extra > 0); 3 no more
  balance falls within the hold; 4 no lasting ride lost. Held-out: V2 against A0, V2d against A0d. Together: V2d+D1 against
  V2d and against A0d.
- **His way (rule 5):** V2d has no fall at low speed (vS < 5 m/s) that A0d does not have, and no balance fall 0.25 s or more
  sooner than A0d's; also lines 3 and 4 as above.
- **V2d+D1 on single turns, rule 9 against A0d:** 1 Compress balance falls on the 36 Big Compress turns at most half of
  A0d's; 2 the paired heading change by tS 2.5 median ≥ 0 (Compress); 3 no lasting ride lost (any stance); 4 no stance group
  of the bench (tall, Compress, Crouch turns; the straight rides) with more balance falls than A0d. Line 4 here is read on the
  bench's groups, not the stability report's; a full report with the dry legs is not in the brief.

## 6. Controls

- C1: the quick report, every switch off, 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`,
  `docs/research/stability/baseline-quick.json` on this branch; `tools/quickcmp.py`).
- C2: D1 braced, seed 1, b1, equals 3.8q's D1 rows (the port).
- C3: V2 (b1) and V2d (b1, b2), seed 1, equal 3.8r's rows; every variant's reversal ride equals its base's to t_rev
  (`same.py --prefix`) where the base runs in this build or 3.8r's/3.8o's rows.
- C4: V2d+D1 equals D1d row for row on the single turns (no reversal, so V2 never fires; `rv.n` 0).
- The Canyon byte check: not run, `src` unchanged (§1).

## 7. Predictions

- P1 (held-out): V2 and V2d gain the new way at +1.0 s on Big seeds 4–5 by 10–20° in Compress, as on seeds 1–3; V2d keeps
  every lasting Compress ride; V2 (braced) may lose one or two.
- P2 (his way): V2d's reversal turns further the new way; it adds no fall below 5 m/s (most of his way's falls come after the
  trim, at speed).
- P3 (together): on the reversal bench V2d+D1 is within ±2 balance falls of V2d in Compress and keeps the +15–21°; on single
  turns V2d+D1 equals D1d row for row, and D1d against A0d repeats D1's braced sign (fewer Compress falls, the turn ≥ 0) but
  not half the falls (line 1 misses).

## 8. Amendment A1: D1 alone on the dry legs, on the reversal bench (a supplementary read; written from 07:52 UTC, pushed 07:52 in `78758eaa`, before any of its rows; the 07:53 first written was ahead of the clock)

- **Why:** on the reversal bench V2d+D1 against V2d (3.8r's rows) gives Compress b1 balance falls 6 → 8, three lasting rides
  lost (all left-first, `compress:rev`) and one gained, and the old-way gain −1.9° (`out/together-b1-vs-V2d.out`). D1 fires
  only at the first stick's onset, never at the reversal, and never while V2's sink runs (`out/together-d1fires.out`). So
  the cost may be D1's own (its entry on the first turn), not a fight with V2. On the single turns D1d loses three left-turn
  Compress rides of its own (`out/single-D1d.out`).
- **What:** D1d (`&deckHollow=dry&turnDip=on`) on the reversal bench, Canyon Big seeds 1–3, b1 (`@1,5`) and b2 (`@2,6`),
  `jobs-a1.txt`, the same queue rules (at most 4 of my processes in all).
- **The read:** `design.py` D1d − A0d (3.8o's dry rows): D1's own cost on these rides; and V2d+D1 − D1d: V2's effect with D1
  on, against V2d − A0d (3.8r). It decides nothing on its own; the registered lines (§5) are unchanged.
- **Control:** D1d's reversal rides equal A0d's to the first stick's onset (tS 1.0), and V2d+D1's equal D1d's to t_rev.
