# Foam engine, part 4: foam in a tube, first in the Wave Pool

*Claude, the orchestration (Opus 5.6), 2026-12-23. Builder: Opus 5.6 at xhigh, because it is the tube, and because how much foam a falling lip makes has to be worked out and not chosen. Branch `claude/foam-tube`, from `claude/foam-engine` 5011b90b9.*

**The owner, this morning:** "I want the foam to be a engine that calculates how much foam needs to be done, to then apply to a tube. I want the foam to then be in a tube too. […] I would like to see a video of the new foam on a wave pool once ready". That opens what the plan kept for later (`2026-12-21-canyon-foam-engine.md`, Q14). It opens the Wave Pool's tube only; the Canyon's reef tube stays closed.

**The owner, 14 November:** "I want a big part to be foam and particles to complement the wave contact with the water. the real picture I shared or the video really shows the foam side on the water in the tube hitting the water." The picture is `docs/research/tube-spray-reference-2026-11-14/owner-abu-dhabi-side-on.webp`. The README beside it measures it. **That picture is the target.**

## 1. The question

**In the Wave Pool's peeling tube, does the amount of foam follow from what the falling water does, and does it then look like the owner's picture?**

## 2. What there is

- **The engine on the Canyon** is a chain of four, and each link reads only: `BreakingPower` (what each metre of crest takes out of the wave, W/m) → `FoamSections` (that energy held, thrown, rolled and spent, J/m, and the stage) → `headPieces` (where a head stands and how tall, from the energy) → `FoamHeadMesh` (the drawing). It is made only for `spot: 'canyon'` (`SurfZoneSimulation.ts`).
- **The pool's wave is written down, not solved** (`src/wave/pool/PoolWave.ts`, `PoolCurtain.ts`; Codex's work, "Peeling tube" in the menu, `poolLip: 'peeling'`). So everything the engine has to know is exact: the sheet's flux per metre (`curlFlux`, `curlFeed`, `feed`), when it lands (`curlFlight`), where (`curlLaunch`), how fast (`curlImpactY`, `speed + forward`), when it stops (`curlStop`) and how the tube fills (`curlClosure`). `update` already lists every landing of every step (`impacts`: place, volume, velocity).
- **My rough sum for the big wave (a face of 1.8 m; the small one has 1.5 m):** 0.83 m³/s a metre lands at 6.3 m/s down and about 9 to 9.7 m/s forward, so 50 to 57 kW a metre for about a second. By the engine's own `headHeight` that is a mass as tall as the rule allows (1.3 wave heights). A landing on the Canyon's test piece is about 1.4 kJ a metre, so this is about 40 times as hard. Check it; don't build on it.
- **Today's white in the pool:** `Profile.white` (into the breaking strength, the dense foam and the air), `rollers`, and the spray with `setPoolImpact`.
- **In the owner's picture** (wave's face 274 px = 2 m): where the lip has landed stands a dense white mass, as tall as the crest and a little over it, with a torn, leaning front; a fine see-through veil hangs over the lip and the broken part, 0.55 to 0.70 of the wave's height above the crest; the face ahead of the tube is clean, unbroken blue; the white is lumpy and in its own shade, about 0.75 of the bright flat water in linear light.

A water-physics consult runs beside this order. It answers how the lip's energy divides into splash, roll and bubbles, how high and how long the splash stands, whether a wave like this blows spray out of its mouth, and what the pool's water changes (this order first said fresh water; the pool in the picture is salt, so nothing changes). I send you its answer; start without it.

## 3. What to build, in this order

**A. The calculation.** A new file beside the others in `src/wave/foamEngine/`, for example `tubePower.ts`. Two sources for each metre of crest:

1. **the falling lip:** water density × flux × half the square of its speed against the water it lands in, at the place and in the step it lands;
2. **the broken wave behind it:** what the section's own energy loses each second as the pulse shrinks, less what the lip has already brought in.

Over a section's life the sum may not be more than the wave has lost. Feed both into the same stores (`FoamSections`), with the lip's own touchdown as the landing's clock. If a track by solver column can't follow a peeling lip, write a small source of the same record and say why. `headHeight` stays as it is. A constant that has to differ in a tube is set from the advice or from a count, never by eye, and only for the tube.

**Stop here.** Push, and send me: the power and the energy along the crest at one moment, for the big wave and the small one; the balance of a whole section's life beside the wave's loss; the heads' heights beside the wave's; and a plain picture of today's heads standing where the engine puts them.

**B. The picture.**

1. **The explosion where the lip lands.** It starts in the step the lip lands. Seen from the side it begins right behind the open part of the tube and grows away from it to about the crest's height or a little more, leaning forward, with a torn front. Until the tank's own splash form is there (another builder makes it, `claude/foam-forms`), use the landing the head has.
2. **The veil** over the lip and the broken part: fine, see-through, by the power, nothing over the clean face.
3. **In the tube:** a low torn line of white where the curtain's foot meets the water, inside and outside. Behind the surfer the foam fills the part that has closed. The open part stays clear until the collapse reaches it.
4. **Afterwards** the head rolls, settles and turns to lace by the engine's own stages.
5. **Spray out of the mouth** only if the advice says a wave like this does it, and then from the energy of the part that closes.

Today's white is held back only where the engine draws, so that no landing bursts twice and nothing goes missing where the engine has nothing.

**Stop here** for stills: side-on at the picture's angle and scale, from the surfer's place looking out, from behind the wave; today and new from the same step.

**C. The film for the owner.** Today's foam and the engine on the same wave at the same moment: side-on as in the picture, a surfer or the surfer's view in the tube, one landing at quarter speed. 20 to 30 s, mp4, with short plain words in the picture.

## 4. What stays as it is

- **The wave, the falling sheet, what it does to the surfer, and the surfer:** the same to the bit with the switch on and off, over at least five seconds in the tube and a fall. Files under `src/wave/pool/` are only read. If you need a number they don't give, ask me.
- **Off by default.** `?foamEngine=on` now also works in the Wave Pool with the peeling tube; without it nothing is added, there or anywhere else. Not in online rooms.
- **`src/scene/FoamHeadMesh.ts`, `headPieces.ts` and `foamSections.ts` belong to the Canyon's builder,** who works in the skin now. Give them their inputs and don't rewrite them. If a small opening is needed there, send me the exact lines first.

## 5. How to tell

| | Line |
| --- | --- |
| The energy | what comes in = held + thrown + rolling + spent, within 1 %; never more than the wave has lost |
| The small wave against the big one | less foam by the rule alone, no constant of its own |
| The landing | nothing white of the engine's before the lip lands; the head stands in that step or the next, on 95 % of the lanes |
| Beside the owner's picture, at its scale | the mass 1.0 to 1.15 of the crest's height; the veil 0.55 to 0.70 above it; no white on the face ahead of the landing; the white's own contrast (spread over mean, linear) 0.2 to 0.3 |
| Seams | no repeat within 6 m, no piece edge, no floating front, no burst when the camera moves |
| The card | at most 16 texture units in any program; the assets stay inside the plan's 16 and 96 MiB; frame times in a quiet hour that I arrange |

## 6. Working rules

- Only your own worktree. Small commits, pushed to `claude/foam-tube`. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. No local paths and no names of people in what you commit; write "the owner".
- Tests first, and see each one fail. `tsc` and the touched suites by path.
- **The machine is shared:** at most two game pages at once, long runs in the background, no dev server of your own (I start one for your worktree). **Until I write that it is free (about 10:00 UTC) a frame-rate test is running: reading, writing code and thinking only, no tests, no type check, no pages.**
- Codex wrote the pool's wave. Credit it where you build on it.
- This order goes into the repo as `docs/superpowers/handoffs/2026-12-23-foam-engine-part-4-tube.md`, your findings into `docs/research/foam-engine/TUBE.md`: the answer in five lines first, then the numbers, what isn't settled, and how to make each picture again.

## 7. Added since

**From the advisor's answer (09:53 UTC), taken over by the coordinator.** They replace what stands above:

- *Section 3, A.* Nothing is counted before the touchdown. The landing's height comes from the lip's fall (v² ÷ 2g) and not from `headHeight`, which stays for the roller; the white is the taller of the two. The tube has its own constants, in its own file.
- *Section 3, B.2.* The veil is born where the lip is thrown, about 0.8 s before it lands, and not at the landing.
- *Section 3, B.5.* No spray out of the mouth along the run; at most one small puff where the tube ends. No second burst from the rolling, and nothing for fresh water.

**From the coordinator, 23 December, on the owner's word that the engine's foam goes "on to the wave tube or any other wave":**

1. Everything between "power along the crest" and "pieces to draw" is free of the pool, and the hand-over is one named type, so that a third wave only has to fill it in.
2. The shapes and the loose drops will come from Blender in the same files. So no polishing of today's stand-in shape and no new spray system: step B uses the drops and the veil the game has, and the engine's numbers for them (how much, how high, since when) stay in one place where the new particles can read them.
3. The Peeling tube is the only tube left in the game.

**The owner, 10:14 UTC: "I just want o work on Canyon. After Canyon foam with the new engine try it on the wave pool."** So this
order is paused after step A and comes back after the Canyon's foam. Nothing is built for any other wave; point 1 stays only as
far as the engine is kept free of the pool's own code. Where it stands: `docs/research/foam-engine/TUBE.md`.
