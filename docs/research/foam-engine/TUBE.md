# Foam in a tube: what is built and measured (part 4)

*The builder (Claude Opus 5.6), 23 December 2026, on `claude/foam-tube` from 5011b90b9. The order is
[2026-12-23-foam-engine-part-4-tube.md](../../superpowers/handoffs/2026-12-23-foam-engine-part-4-tube.md). The pool's wave
and its falling sheet are Codex's work; the foam reads them and changes nothing in them.*

## Where this stands

**Paused on 23 December at 10:14 UTC, at the owner's word: the Canyon's foam comes first, then this.** Step A is done and
tested. Step B (the picture) and step C (the film) are not begun.

- **Done and measured:** how much foam each metre of the Peeling tube gets and when, how high it stands, how long it lasts, for both waves; the heads stand in the game behind `?foamEngine=on`.
- **Open in step A:** the rule for a thin lip (`cover`) is an inference; the small wave's lip brings a little too much in the tube's first 20 m; no frame rate was measured. All under "What isn't settled".
- **Not looked at:** the wave in motion. The pictures are single steps.

**The first three things when it is taken up again:**

1. Bring the Canyon's finished head and look into this branch, run the tests below, and take the same pictures again.
2. Cover the wave's own ridge: a low torn white line from the lip's landing to 2.5 m ahead of it. Today it shows as bare water in front of the head, and it is the worst thing in the picture.
3. Add the veil and the drops from the numbers below, with what the game has for spray, and compare side-on with the owner's picture.

**The numbers for the veil and the drops** (the advisor's; none is in the code yet. H is the wave's height, a kilo is for each metre of crest; "inferred" means nobody has measured it):

| | Veil, where the lip is thrown | Second small spray, where the lip has landed |
| --- | --- | --- |
| From, to | 0.2 s after the lip lets go (0.8 s before it lands), until its feed drains: 0.8 s big, 0.9 small | +0.6 to +0.8 s after the landing |
| Where | the crest line the lip leaves | the furrow behind the splash, nearly upright |
| How much | 2.5 × 10⁻⁴ of the lip's water: 0.2 kg (0.1 to 0.6) | not known |
| Speed up | 1.06 √(gH): 4.45 m/s big, 4.1 small, 3.1 on the thin stretch | 2 to 2.8 m/s |
| Speed forward | 0 to 2 m/s over the ground (inferred) | |
| Top | 0.57 H over the crest: 1.0 m big, 0.85 small, 0.5 thin stretch (0.55 to 0.70) | 0.2 to 0.4 m over the splash |
| In the air | 0.9 to 1.0 s, at the top after 0.45 | |
| Drops | 0.5 to 1 mm, in the low third 1 to 3 mm | |
| See-through | optical depth 0.5 at the crest (0.35 to 1.2), nothing at the top | |

In still air such drops rise only 0.4 to 0.96 m: draw the veil as one cloud on a plain throw's path, or give it rising air. No
spray out of the mouth along the run; at most one small puff where the tube ends (beyond 107 m along), built last or not at all.
The splash itself leans 5 to 15° forward, with tongues 0.1 to 0.4 m wide, and its foam grows from 0.9 to 3.4 heights long between 1 and 3 s.
In the code already: how hard a landing throws, W/m (`ColumnSections.burst`, 6,000 counts as 1), its height (`white`) and its age (`landedAt`).

## Step A: the amount follows from what the falling water does

1. Every metre of the Peeling tube gives its foam what its wave loses by breaking, joule for joule: 114 kJ on the big wave, 70 on the small one.
2. The small wave gets less by the same rules. Where the big wave hardly throws a lip, its foam gets 14 to 19 kJ in place of 114.
3. The white stands as high as the advisor worked out, 2.0 m on the 1.8 m wave, within 10 % or a centimetre at 31 of 32 times and 11 % (1 cm) at the last.
4. It starts in the step the lip lands, and the open tube stays clear.
5. How it looks is step B. Today's stand-in shape is grey in the pool, and the wave's own ridge stands bare in front of it.

`?foamEngine=on` with the Peeling tube; off by default, not in online rooms.

![The numbers](pictures/part-4a-tube-numbers.png)

![Today, and the engine's heads where it puts them](pictures/part-4a-tube-heads.jpg)

## How it works

| File in `src/wave/foamEngine/` | What it does |
| --- | --- |
| `foamColumns.ts` | **The hand-over**, `FoamColumns`: what any wave gives the engine |
| `tubePower.ts` | The Peeling tube fills it in, from its written wave |
| `columnSections.ts` | The foam's life on each column: energy, stage, height. Knows no pool |
| `headPieces.ts`, `FoamHeadMesh.ts` | The Canyon's, unchanged: they read the same rows |

**What a wave has to supply**, for each column along its crest: whether it breaks and since when; the power of its falling lip
and of the broken wave behind it, W/m; its crest, height, height at breaking and pace; where the white begins and its foot; how
high the water itself stands there; and, if it has a falling lip, how high that throws and how closed a wall it makes. Which
way it faces follows from its neighbours. A made-up straight roller without a lip gets its heads this way (`columnSections.test.ts`).
The Canyon doesn't use this type: its crest has to be found among breaking cells, which `FoamSections` does. Both end in the
same rows (`FOAM_SECTION_FIELD`), so everything drawn from there on is shared.

**The two powers.**

- *The lip:* 0.8 × ½ × density × flux × speed², where and when it lands, against the still water ahead. A fifth rolls on with the front.
- *The broken wave:* what the section loses by breaking, less what its lip has already given. The written wave keeps its height until its last water has landed, so the lip is an advance on that loss. The wave is known ahead, so the advance is paid back evenly.

**The height.** A landing stands as high as the lip's fall throws it. The roller stands as high as its energy holds it, never higher
than its wave. The white is the taller. Until 0.6 s after the landing the roller stands no higher than the lip can throw.

**A head can hold no more than fills it.** The rest is stirred into the water and counts as spent: 83 of 114 kJ on the big wave.

### Where it differs from the Canyon

| | Canyon | Here | Why |
| --- | --- | --- | --- |
| Finding the crest | followed among breaking cells | written down | following would hold the white 0.2 s, a metre, behind the lip |
| A column | 1 m | 0.5 m | a head spans three columns and would reach 2 m into the open tube |
| Height of a landing | from its energy | from the lip's fall | by its energy every tube stands at the limit from 0.1 s on |
| Roller's height | rolling store, and the throw 2.5 times | both once | the landing has its own rule here, so nothing has to swell it |
| Rolling body's time | 3 s | 1.24 s big, 1.13 small | a third of the period of a breaker that high; one rule for both |
| What counts as a hard landing | 1,400 W/m | 6,000 W/m | the Canyon's figure puts both waves at the stop |

## The numbers

Read without a page from the written wave: 50 s at 60 steps a second, the game's own place for each wave (`tube.ts`). "70 m along" is
70 m down the pool from the wave's focus, the way the tube runs (−70 on the charts); it starts 29 m before the focus and ends 123 m along. Heights are over the trough. Seconds are after the lip's touchdown.

**One metre of crest, 70 m along:**

| | Big, 1.8 m | Small, 1.5 m |
| --- | --- | --- |
| Lost by breaking, kJ/m | 114.4 | 70.2 |
| Given to the foam: by the lip + by the broken wave | 36.0 + 78.1 | 31.9 + 38.1 |
| Most power of the lip, of the broken wave, kW/m | 45, 49 | 36, 27 |
| Most held in the foam, kJ/m | 30.0 | 25.8 |
| Breaks for, s | 4.2 | 3.05 |

**The white's height, m, mine / the advisor's:**

| s | 0.1 | 0.3 | 0.5 | 0.8 | 1 | 1.2 | 1.6 | 2 | 3 | 4 | 5 | 6 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Big | .58/.58 | 1.45/1.45 | 1.93/1.93 | 2.02/2.02 | 1.91/1.90 | 1.79/1.79 | 1.69/1.69 | 1.49/1.48 | .87/.87 | .60/.59 | .42/.40 | .29/.28 | .15/.14 |
| Small | .53/.53 | 1.28/1.28 | 1.65/1.65 | 1.69/1.69 | 1.67/1.67 | 1.50/1.50 | 1.43/1.43 | 1.27/1.27 | .76/.76 | .51/.51 | .34/.35 | .23/.24 | .11/.12 |

**The order's lines:**

| Line | Measured |
| --- | --- |
| In = held + thrown + rolling + spent, within 1 % | exact to six digits, both waves |
| Never more than the wave has lost | over a life, 0.3 % under it on the big wave. **Not met on the small wave from 28 to 8 m before the focus:** up to 14 kJ/m more than it loses by breaking. Against all it has lost by 5 s, every lane of both waves stays under: at most 96 % big, 88 % small |
| Starts in the landing's step or the next, on 95 % of lanes | all 1,472 landings of each wave; 20 of the big wave's are a fifth of a step older |
| Nothing white before the landing | none |
| Texture units, at most 16 | 7 |
| Cost | 0.17 to 0.20 ms a step on the processor; at most 114 of 420 pieces, from 305 columns |

The wave, its sheet and the surfer are the same to the bit with the switch on and off, over a ride that stays in the tube for five
seconds and one that falls (`tubeFoamSea.test.ts`).

**The thin stretch, 40 to 10 m along on the big wave.** The machine lets the crest down there. At 30 m the lip gives 2.9 kJ/m in
place of 36, and the foam 18.6 in place of 114.

## What isn't settled

1. **`cover` is an inference, not a measurement.** A lip that brings less than 0.4 m³/s a metre is drawn as a lower splash in proportion. Without it the thin stretch throws 0.96 m of closed white for a twelfth of the water; with it 0.50 m at 0.3 s and 0.70 at 0.6 s.
2. **A crest that is let down makes no foam.** The advisor's sum takes everything the wave loses after the touchdown. From 20 m along to the focus, up to 104 kJ/m of that is the machine lowering the crest. I count only what breaking takes. Along the main stretch the two agree within 2 %.
3. **On the thin stretch at 1.2 s** I have 0.74 m and the advisor 0.85. Its figure counts the ripples of the ridge raised at the landing as a loss, 2.2 kJ/m.
4. **The written wave shrinks late.** At 1.5 s the foam has been given 44 kJ/m and the wave has lost 11; they meet at about 3.3 s. Nothing in the picture shows it.
5. **The small wave's lip brings too much from 28 to 8 m before the focus**, more than its section loses while it breaks. The foam keeps the lip's figure there and takes nothing from the wave behind.
6. **For step B: the wave's own ridge.** 0.4 to 0.5 m of water stands from the landing line to 2.5 m ahead of it and runs with the wave. The head's foot passes its top only after 0.75 s. The engine takes today's white off it, so it shows as bare water, and on the thin stretch it hides the head. The low torn white line has to lie on it.
7. **For step B: the drawn shape is lower than its number.** The stand-in fills about 0.85 of the crest's height where the engine says 1.1, with single lobes at 1.0 (read off one picture).
8. **The ridge is as high on the thin stretch as elsewhere**, although a twelfth of the water lands there. That is the wave's own; not touched.
9. **No frame rate was measured** with the engine on in the pool, and no moving picture was looked at.

## Making it again

- **Tests:** `npx vitest run src/wave/foamEngine src/wave/pool` (about three minutes; 138 passed on 23 December, with `src/scene/water/foamEngine.test.ts`).
- **Numbers:** `npx rolldown docs/research/foam-engine/tube.ts -o tube.mjs --format esm --platform node`, then `OUT=tube.json node tube.mjs`.
- **Charts:** `node docs/research/foam-engine/tubeCharts.mjs tube.json charts.html`, and a picture of that page.
- **Pictures:** `shoot.mjs` with `shots/tubebig.json` and `shots/tubesmall.json` and `&foamEngine=on`. `-plain` is the same step with the engine's foam hidden, which gives today's.
