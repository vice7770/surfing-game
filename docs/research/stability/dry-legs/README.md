# 3.8j: dry standing legs over a planing board (his rule 12)

*Builder: Claude Opus 5.5, high effort, 2026-12-02 (times UTC). Branch `claude/dry-legs`, from the brief `e7e31df7` (on
`claude/braced-baseline` `638ff522`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (pushed with the code, `c4901b00`,
10:21, before any game process of this round ran).*

**DRAFT — the numbers below are filled in as the runs land.**

## 1. The question

With the water advisor's tail air path added to the board's hollow, do the standing legs stay mostly dry while the board
planes, and what does that do to the speed, the turn and the falls? (`BRIEF.md`; his rule 12: *"keeping your legs elevated
and mostly dry above the water's surface is essential for speed, stability, and control."*)

## 2. The rule as built, and the registration

**`?deckHollow=dry`** is `?deckHollow=on` plus the tail's air path (`src/physics/deckHollow.ts` `TRANSOM`, `transomDry`;
`BoardBody.placeHollow`, `tailDepth`). Every substep, under `on`'s own conditions (an attached upright rider, the board the
right way up, water running along it):

1. **V** is the hollow's speed: the water's speed along the board (`alongFlow`, the mean over the wetted bottom patches).
2. **d_T**, the tail's bottom edge under the surface: along each strip, the bottom's depth at the tail station's patch, d₀,
   carried half a station aft by the slope to the next station's patch, d₁: d₀ + (d₀ − d₁)/2 (`railDepth`'s rule, along
   the board); the deepest strip's.
3. **The tail's air path is open** while the flow is nose first, d_T > 0 and **V ≥ 2.5 √(g·d_T)**.
4. **While it is open, every station with its low rail's deck edge under is vented**, both rails under included. Without
   it, as `on`: only while the high rail is out.
5. **The rest is `on`'s:** the entry, the seal clock from the entry (T = 2.3 √(d/g), smoothstep from 0.6 T), the 1.5
   Froude cut at each station's depth, the foam fade, the lip, tube and covered exclusions, the deck plane as the floor for
   the rider's parts, the deck's wetting in the hull (its skin friction, the deck-face pressure, its wetted area for the
   added mass and the froth). **The hull's buoyancy is untouched:** it stays the slab's own volume under the sampled
   surface, so the consult of 2026-11-14's question (the support a ventilated deck should lose) stays open.

The advisor's numbers: 2.5 (the transom bar) and the kept 1.5, 2.3, 0.6. My registered choices: d_T at the board's end
and the deepest strip's; only with the flow nose first; "from the tail forward to the entry" needs no test of its own (the
entry is the first station from the nose with a rail under); the seal clock runs from the entry, as asked.

**No registered form was changed.** (See §8 for what the code showed about the bar.)

`?deckHollow=on` and the switch off are unchanged to the bit (§6). Off by default; `main.ts` pins it off online.

## 7. Prior attempts, and what is new here

- **The compress-drag what-if** (2026-11-10, `docs/research/compress-drag-2026-11-10`, scratch only): the legs and the deck
  kept dry whenever the board planes lifted the speed a flat-water Compress arc keeps at 90° from 0.59 to 0.72; every arc
  still fell.
- **`?deckHollow=on`** (deck-hollow, 2026-11-10): the advisor's rule with the rails only: 0.59 → 0.66, every arc still fell,
  and on the Canyon-matched wave no clear change in the pair counts. Its own caveat, "the tail late in the turn" (the rear
  stations with both rails under go wet again), is this round's case. It was never served for his ride as far as the
  records show.
- **3.8h's D-dry** (a diagnostic knob, `bodyWater` 0, never served): the whole standing body dry everywhere. The board kept
  +0.49 m/s at REL + 0.5 on the slow-end rides; all 13 slow-end falls stayed.
- **The consult of 2026-11-14** (the vertical-load ledger) named the board's buoyancy over a ventilated deck (up to about
  0.35 W of support a real board does not have); not built then, not built here.
- **3.8i** (running beside this round) has `?deckHollow=on` as one of its ways out of a long turn; it does not build the
  tail's path.
- **New here:** the tail's air path, so the slow, nose-high, nearly level board is vented; the legs' wet share and the
  deck's share in the hollow measured on the benches; `on` and `dry` on the same water as braced; and the game's tail depth
  as the board slows (twice a real board's), which puts the bar at about 4 m/s.

## 11. What is his to decide

1. **His ride** (rule 3): `?deckHollow=dry` on his address with the braced legs,
   `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`.
2. **Whether `dry` becomes the default** (rule 12: "his ride decides the default"). It is a default-path physics change, and
   online rooms pin it off (`main.ts`), so online parity would need the pin lifted at the same time.
3. Unchanged by this round and still open: the board's own buoyancy over a dry deck (the consult of 2026-11-14), the
   board's nose-high trim (advisor-drag §2: a measurement first), and the lean's return after a long turn (3.8h; 3.8i).

## 13. Where everything is

- **This folder** (`docs/research/stability/dry-legs/`): `BRIEF.md`; `REGISTRATION.md` (`c4901b00`, amendment 1
  `79a720a0`); this README; `dry-probe.ts` (the probe); `explore/flat.ts` (the flat-water exploration); `tools/`
  (`queue.py`, `read-all.sh`, `early.sh`, `report-when-free.sh`; `arms.py` the arms on a bench, `why.py` where a leg stays
  wet, `lines.py` rule 9's lines 3 and 4 and the regression lines on a full report, `samemed.py`, `twins.py`, `peek.py`;
  3.8h's `rows.py`, `budget.py`, `split.py`, `samerows.py`, `samelabels.py`, copied with the cache moved); `out/` (every
  reader's output).
- **The code:** `src/physics/deckHollow.ts` (`TRANSOM`, `transomDry`), `src/physics/BoardBody.ts` (`placeHollow`,
  `tailDepth`, `bottomDepth`, `hollowTailDepth`, `hollowTailOpen`), the switch in `src/game/PhysicalMode.ts`
  (`deckHollowSwitch`), the types in `RideSession.ts` and `SurfZoneSimulation.ts`; the tests in
  `src/physics/deckHollow.test.ts` and `src/game/PhysicalMode.test.ts`.
- **The raw rows** (`<scratch>/38j/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/b2/<arm>/`, `runs/b1/<arm>/`, `runs/m8/<arm>/` (`big_s{1,2,3}.jsonl` or `med_s{1,2,3}.jsonl`, `rides.jsonl`,
  `report.md`); `full-dry/` (the full report for `dry`); `bin/` (`dry-probe.mjs`, `stability-report.mjs`); `rep/` (the
  report's bundles from this branch); `logs/`, `queue-main.log`, `out/`.
- **Recompute:** `zsh tools/read-all.sh`.
