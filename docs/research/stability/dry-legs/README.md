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
