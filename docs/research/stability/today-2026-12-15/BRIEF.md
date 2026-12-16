# The stability report rides Vicente's game of today: the work order

*The Claude coordinator (Opus 5.5), surfer track, 2026-12-15, 19:20 UTC. Builder: Opus, medium effort, because it is one
specified change in one tool and then long runs. Branch `claude/stability-today`, from Vicente's build b4a0dd21. Raw folder
`<scratch>/sd1`.*

**Vicente's word** (2026-12-15, about 19:15 UTC). Asked "Should the stability report ride your game as it is today, with a
new baseline?", the answer was **"Yes, move it"**. This is the acceptance that `CLAUDE.md` asks for before the baseline moves.

## 1. What is wrong today

The report still rides the game of 2 December: `OWNER` in `scripts/stability-ride.ts` plus the default `--extra`.
- It lacks the new wave (`barBreak=vb`, `canyonMiddle=shifted`), the dry legs, the quicker turn back, `flows`, `climbUnder`,
  `fastRail` and `bothHeld`.
- Its `crouch` rides are the 0.45 m tuck, because the address carries `deepen=on`. Vicente's Crouch is 0.195 m.

## 2. What to change in the tool

Nothing in `src`. Keep the change small: `scripts/stability-ride.ts`, `scripts/stability-report.ts`, and text files.

1. **The address is one committed file,** `docs/research/stability/address.txt`: Vicente's whole address, one line. Both
   scripts read it. Commit the old one beside it as `address-2026-12-02.txt`.
   ```
   ?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper
   ```
2. **`--address <file>`** rides another address. The default is `address.txt`.
3. **`--extra` now adds to the address.** Its default is empty.
   - A switch that is already in the address is replaced in place. Appending it would do nothing, because the game reads the
     first value.
   - An empty value (`&bothHeld=`) takes the switch out, for a branch that does not have it yet.
4. **The build check.** I printed every switch of the address as asked and as built, on b4a0dd21. All match but five, which
   only the page reads: `seaGuard` (`src/game/seaGuard.ts`), `foamAlbedo` (`src/scene/water/foamAlbedo.ts`), `frameCap`
   (`src/game/frameLimit.ts`), `beachWalk` (`src/scene/beachWalkSwitch.ts`) and `walkGait` (`src/scene/walkGaitRef.ts`).
   - Put these five in a named list, each with the file that reads it. They do not refuse a ride.
   - **Any other switch that is not built as asked still refuses the ride.** A switch that Vicente adds later then stops the
     report until somebody has looked at it.
   - The predictor checks (`plantFloor`, `plantSpeed`) read the whole address, no longer `--extra` alone.
5. **`frontPump` is missing from `RIDER_KEYS`.** The game passes it to the rider (`SurfZoneRunner.ts`), the report's Canyon
   rides do not. Add it. It is the only one missing on b4a0dd21.
6. **The baseline file stores its address,** and the report prints how the run's address differs from it, switch by switch.

**Do not change** the rides, the thresholds, the regression rule, or the gain lock (`stabilityGains.test.ts`).

## 3. Checks, before the new baseline is written

| | Check | If it fails |
| --- | --- | --- |
| R0 | The new tool with `address-2026-12-02.txt` gives the committed baseline's rides, field by field: Big seed 1, and the test-wave rides `tw-catch:hisway`, `tw-ride:none:left`, `tw-ride:crouch:left` and `tw-ride:compress:left`. | Say which rides differ and find out why. The tool or a default in `src` has changed the benchmark. |
| R1 | On today's address: each switch is built as asked or on the page-only list, and an unknown switch refuses the ride. The rider options of a Canyon ride are the game's own, key by key. | Fix the tool. |
| R2 | The test wave still fits. Its starts were measured on the old breaking. The bed there is the same (`shifted` changes only x from 18 to 76), but `barBreak=vb` is not. Give, at both starts and on both addresses, the face's angle and the distance to the white water. In `tw-ride` the white water does not reach the board in the first second, and `tw-catch:hisway` stands up. | **Stop and send me the numbers.** Don't move the starts and don't drop the rides. |
| R3 | The quick run's 26 rides are the full run's test-wave rides, field by field. | Say so. The run is not repeatable. |

Run R1 and R2 first. They take minutes, and R2 can stop the round.

## 4. The new baseline

1. **The runs:** full, then quick, on today's address. Go through the shared queue, one process at a time: one job for each
   `--only` group (`big:s1` to `med:s3`, `tw-catch`, `tw-ride`) into the same `--out`, then read them together with
   `--reuse --update-baseline`. Check first that this reads the same as one whole run would.
2. **Keep the old baseline** as `baseline-full-2026-12-02.json`, `baseline-quick-2026-12-02.json` and their `.md`, as §12 of
   the README did on 2 December.
3. **The README:** correct §1 to §3, and add **§13, "The baseline moves to Vicente's game of 2026-12-15"**: Vicente's words,
   what changed in the tool, the checks, how to ride against the old baseline, and a table of old against new by group
   (rides, lasted 5 s, balance, wave and whitewater falls).
   - **Say plainly that the two can't be compared ride by ride.** The wave is another one, so `big:s1:w5` no longer names the
     same wave. The group counts show what Vicente rides now. They do not show that the rider got better or worse.
   - From now on the `crouch` rows are Vicente's Crouch (0.195 m). Before, they were the tuck (0.45 m).
   - The gain lock still locks the balance without `fastRail`. Say so.

## 5. Rules

- The machine runs 8 game processes at most. Yours is one (`<scratch>/sd1/caps`), until I raise it. Use
  `docs/research/stability/carve-falls/tools/queue.py` with `R39V=<scratch>/sd1`.
- No browser and no server. Stop only what you started.
- Commit only your own paths, push to `claude/stability-today`, and check with `git ls-remote`. No pull request, no merge.
- The privacy grep on the staged diff prints 0. Committed text says `<scratch>`, never a local path, and "Vicente" or "the
  owner", never a pronoun. Read the clock (`date -u`) before you write a time.
- Commit after the tool, after the checks, and after the baseline.

**Hand back:** the branch and commit, the checks with their numbers, the old-against-new table, and what you are unsure of.
