# Canyon · Carrying speed through the turn back down

**Ready for a focused feel test on `codex/snap`.** Three selected approaches on two waves carried speed through three seconds. All three used the existing `flowW=pocket` correction, full Compress and an early return of the stick to centre. Both waves were on seed 4. The other seed in the comparison still failed. Keep the correction opt-in and leave Snap for later.

## Play on the M4

From the repository on `codex/snap`, run `npm run dev -- --host 127.0.0.1 --port 5198 --strictPort`. Open one link at a time. Both start Big Canyon B, straight and held, with the steep pocket, steady foam, mid tide, calm wind and midday light. The only difference between the addresses is `flowW=pocket`.

- [A · Original water](http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=4&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick)
- [B · Corrected water](http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=4&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket)

**Current build.** Both links now use the [straighter Canyon B swell](CANYON.md). Append `&canyonSwell=legacy` to either URL to reproduce the wave sequence used for the measurements below. The offline M4 runner selects that sequence automatically.

Use your normal bottom turn. On the way up, try letting the stick come back to centre a little earlier so the nose is still near level as the face steepens. Steer back down with Compress held. Centre the stick while the nose is still coming round and stay compressed. On the successful approaches this was about 1.3 s into the turn. Use RT on the pad or Space while standing on the default keyboard layout.

**What to report** — In B, can you feel the board come back under you and pick up speed? Does it still shoot past you or tip you off when you centre the stick? Check whether your ordinary bottom turn still carries into the climb. A normal ride is enough. No Snap or back-foot press needed.

The [local start](../../../../../../src/dev/steepRide.ts) selects seed 4 on reload. It leaves the player at the ordinary lineup. The bench's successful `in` starts were 20 m farther in along +Z and 192 frames later than the recorded placement. Paddling, timing and hardware can change the ride. The links do not replay a successful path. The default game, controls, wave solver, fall rules and online setup are unchanged.

## Three seconds changes the verdict

The [earlier study](FLOW.md) scored survival at two seconds. With the standard steering release, the two fast wave 1 approaches below fell at +2.217 and +2.267 s. Both had reached roughly 9.4 m/s by +2 s. The rider was still heavily banked as the nose came round. In the 55° case the rider was banked 41.8° at +2 s, and the balance reserve reached zero by frame 128. On the same approach, centring the stick at frame 80 instead of 110 kept the rider up with 0.506 reserve at +3 s.

[Matched inputs after the reversal](turn-exit.csv) · [Paired water and timed releases](release-check.csv). These are the six approaches chosen for the follow-up. Both versions waited for their own measured crossing. The control column gives the fall time with the original pocket current and the same release rule. Speeds are the rider's horizontal ground speed in m/s.

| Seed / wave | Bottom target | Corrected order tick | Slope | Entry | +2 s | +3 s or fall | Course through +3 s | Control fell |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 / 1 | 54° | 938 | 35.31° | 5.18 | 9.61 | 7.11 | +31.7° | 2.550 s |
| 4 / 1 | 55° | 922 | 35.18° | 5.42 | 9.62 | 6.70 | +35.0° | 1.133 s |
| 4 / 8 | 44° | 876 | 35.15° | 6.11 | 6.67 | 7.70 | +59.8° | 0.217 s |
| 4 / 8 | 55° | 841 | 35.70° | 6.06 | 1.92 | fell 2.033 s | — | 0.583 s |
| 5 / 1 | 44° | 876 | 35.83° | 5.48 | — | fell 1.950 s | — | 0.700 s |
| 5 / 1 | 54° | 849 | 35.88° | 5.73 | — | fell 0.700 s | — | 0.950 s |

The earlier release used the bench's predicted nose angle relative to the wave direction, with 0.20 s of filtered yaw rate added. The trigger was 30° instead of 0°. The three successful orders released after 80, 80 and 81 frames. Replacing the heading cue with a fixed 80 or 86 frames reproduced all three successes. At 74 frames the 55° wave 1 approach fell at +2.600 s. None of the four release rules kept an original-water rider up through three seconds. The selection includes exploratory winners and neighbouring failures. It does not estimate a player's success rate.

## Where the recovery window opens

1. **Leaving the bottom turn.** [Target survey](line-survey.csv). The first 45 drives varied the bottom-turn release target. Twenty missed the order, 25 reached it and only two carried speed through +2 s. The target uses a 0.40 s heading projection. At the wave 8 turn back, the 44° target put the nose at 56.6° relative to the wave and pitched up 1.6°. The previous 55° target put it at 73.6° and pitched up 12.0°. The two entries were within 0.05 m/s. The latter was still climbing as the steeper water passed beneath it. It spent only 24 of the first 121 samples on the steep face, versus 43 on the successful pass with the standard release.
2. **Waiting for 35°.** [Timing comparison](line-timing.csv). On wave 8, holding the bottom turn one more frame moved the crossing from tick 876 to 873. Exit speed at +2 s fell from 6.71 to 4.71 m/s. On the original 44° approach, delaying the reversal itself by six frames left 6.59 m/s and the rider stayed up through +2.5 s. Changing the bottom release also changes the path to the crossing. These two timing tests answer different questions.
3. **Changing stance after the order.** [Ten controls on each of eleven archived approaches](recovery.csv). All ten available standard press records matched their earlier raw records exactly. The missed stand at 837 still counts. Holding less Compress, standing up, shifting trim, or centring earlier found no additional approach that carried speed at +2 s in this set. Only 917 and 926 did so under any of those controls. Earlier centring matters most after the speed has already been won.
4. **Transfer.** Both seeds 1 and 5 still have steep entries that pitch up and slow before the turn can develop. On seed 5 all four initial targets failed. A separate search at 30–42° gave two missed orders and five falls. The seed 5 rows in the final table are repeat checks on known water. A future generalisation test needs a fresh wave.

Separate temporary balance trials tried earlier ankle action, changing stance and weight, damping yaw, and leaning with the face on a centred stick. Some kept the rider attached while slowing sharply. The strongest neutral lean trial recovered speed on wave 8 at 841 but reduced the fast wave 1 exit at 917 to about 1 m/s. These experiments were discarded. No extra steering or movement assistance is in either link.

## Measurement and next decision

The face test uses the local surface gradient under the board just before steering, a shoreward-falling face of at least 35°, a valid point ahead of the crest and heading at least 45° across the wave. The order and release ticks in the timing file are absolute replay frames. The common reversal step ends at time zero. After that each copy uses its own commands at 60 Hz. `freeTick` counts from the common order. `course` and `course3` are unwrapped changes in the rider's horizontal travel direction, positive into the requested turn, through two and three seconds. `up` and `exit` keep the old two-second definition. A blank exit gives no speed credit. The three-second checks ran through +3.15 s or a fall.

**Recommendation.** Check the board's response on the normal lineup before touching the controller. If the player can find the fast line but regularly overshoots, compare the player's stick release and remaining bank against the two wave 1 exits. If the nose is already climbing hard before the reversal, look at the preceding release and where the rider meets the wave first. A three-second recovery alone does not establish a Snap.

## Reproduce

From the repository root, `python3 -B docs/research/stability/recorded-sea/snap/steep/recovery_review.py` recounts the committed tables. For full rides, start with fresh scratch space. The three recordings used about 9.5 GiB locally. Wait for each recorder to finish so both the sea and lens headers are present.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
python3 -B "$T/build.py" --edge
python3 -B "$T/build.py" --flow
for seed in 4 1 5
do
  python3 -B "$T/run.py" live "$seed"
done
for study in recovery line_survey line_check turn_exit release_check
do
  python3 -B "$T/$study.py"
done
python3 -B "$T/recovery_review.py"
```

The five studies also accept `--reuse` to read completed rides. The new benchmark code is at `cd5965106`, the playtest start at `fc9d16f97` and the existing water change at `f9ccf3058`. The build and 218 focused tests passed. Both links reached the paddle prompt in local Chrome. Player feel is pending.

— Codex, 2026-12-18
