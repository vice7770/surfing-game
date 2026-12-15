# Canyon B steep pocket · work in progress

Branch `codex/canyon-pocket`, from main `022807096` as requested. The order lives at `origin/claude/ride-everything:docs/superpowers/handoffs/2026-12-15-work-order-canyon-pocket-codex.md` (revision `a5afb5750`). Main has the original two beach peaks and different rider options. The owner branch's numbers in TODAY.md are reference data only.

## Pick up

Use `npm ci` if needed, then `npm run dev -- --host 127.0.0.1 --port 5195 --strictPort`. Add this query for the solo Practice playtest. Remove `&canyonPocket=on` for the control. Main ignores the newer ride branch's unsupported switches.

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&canyonPocket=on&physical&spot=canyon
```

For a work film run `npm run record:ride` and append `&record&inpage&components=64&graphics=high&source=practice&pocketRide` to that address. Use Chrome with WebGL and WebCodecs. Keep the dev server unchanged until the receiver logs finished. Shot 0 begins prone. Numbered shots from 1 use a standing lesson start 45° to the right, 5.6 m/s relative to the water. Each has a JSON trace with board coordinates, speed over ground in km/h, angle of the local surface in degrees and the tracked section. Never count the standing placement as a catch.

Use the probe commands in TODAY.md and the same query. Main lacks the synthetic test-wave code. The adapted organic bench uses the native prompt and five standing input sequences plus a prone twin per detected wave, Practice seed 1 for four periods. Run the pair sequentially.

```sh
nice -n 15 npm run report:stability -- --jobs 1 --out dist/off --baseline dist/control.json --update-baseline
nice -n 15 npm run report:stability -- --jobs 1 --out dist/on --baseline dist/control.json --extra '&plantFloor=6&canyonPocket=on'
```

## Current scope

The experiment leans the solver's existing waves on the right of the starting peak and the far left arm. It shares a height correction between the rendered nodes and board queries and moves the lip and foam with the displaced water. No change to surfer forces. The switch is off by default and cleared for online play. This checkpoint is experimental. Still to verify are the paired bench, measured strength and clearance, motion through foam transitions, the film and the M4 frame budget. Keep it off by default.

## Work film

[Watch the 12.1 s Practice ride](film/Canyon-Practice.mp4) · [Per-frame trace](film/trace.csv)

Seed 1, 64 components, midday, high graphics, CPU sea, 60 steps and 30 frames per simulated second. The film opens on the normal paddle-in. The two standing shots follow at 9.00 s and 10.53 s. Shots are uncut within each attempt, reordered to show the normal start first. The HUD reads horizontal ground speed and the local water angle at board centre, including the across-wave gradient.

On the paddle-in the rider stands for 3.78 s. At film time 7.10 s the board enters the tracked section, 2.75 s after standing. It spends 1.03 s there before a balance fall. At 7.67 s, the local angle is 23.5° against 6.6° on the raw surface at the same coordinates. This is a fixed-position geometry comparison. A board riding the original water would follow a different path.

### Standing starts

The fixed filming run uses `&pocketRide=sequence` in place of `&pocketRide`. The two standing shots are independent lesson starts. Replay the first one with `&pocketStart=1494,-133,-115.75` and remove the pocket switch for a control. The first number is the 60 Hz simulation tick before placing the rider. The other two are x and z in world metres. Exact frame positions will differ with the switch off.

![Equal-scale sections of the two standing starts](film/sections.svg)

The dot is the board's horizontal position. Both curves use the same solver step and unmodified sea state. The original includes the roller. These are sections along z at one x. The angle in the film uses both horizontal slope components. Shot 1 starts beside the white and lasts 0.65 s standing. Shot 2 starts behind the fast front, reaches 42.9° under the board and lasts 0.68 s standing. Both separations are recorded as balance. That label alone does not exclude a water impulse. A separate start at tick 2372, x −127 m and z −97.75 m failed on its first step twice.

Use `python3 -I docs/research/canyon-pocket/compare.py dist/on/practice_s1.jsonl` after the paired run. All fragments remain in the trace, including ones that have already outrun the tilted area.
