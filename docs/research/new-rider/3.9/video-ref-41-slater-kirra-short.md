# Clip 41: a Kirra Short (Kelly Slater, March 2024), what the body does that the rider cannot

Source: `https://www.youtube.com/shorts/vDfdu7qnqSA`, read in the ordinary player at `watch?v=vDfdu7qnqSA` (the quality calls work there). Title "Kelly slater surfing Kirra - March 2024 #surfing". Read 2026-12-11 by a Sonnet footage reader, in the surf-video-read method. No `src/` change. Every figure from pixels is an **estimate**; bands are visual.

**His question:** "can you analyze this video if it doesnt work already". Read as: what does this surfer do that our rider cannot do yet? So Part B's "not at all" and "partly" rows come first, then Part A (the body), then Part C (what I could not see).

**The game read:** his ride build, `claude/ride-look-legs` at `c3409c54`, with the switches in his address. Files and lines below are at that commit (`git show c3409c54:<path>`). Read: `src/physics/AttachedRider.ts` (8204 lines; stances 1158-1188, Snap 1030-1160, the hand 1343-1384, the front pump and reverse dip near 6339-6380, the fall test 7390), `src/game/Bindings.ts`, `src/scene/rig/HumanoidRig.ts:138` and `armSwing.ts`, `src/game/PhysicalMode.ts` (the switches), and the living page How the Surfer Moves only by its title (not re-read in full).

## Part B (first): the rows the game lacks or only half has

Depth rungs use `stance-frame.md`: hips as a share of STRAIGHT-LEGGED standing hip height (0.88 m in the game). **From this camera no row below carries a percentage** (see Part C): depth is a visual band, and no rung is named where the rulers could not be applied.

| # | What the rider does (times are the player's clock) | Which game move | Have / partly / not at all | What I checked it against |
|---|---|---|---|---|
| 1 | **Arms used as separate tools.** Both arms held out wide and level at shoulder height, back to camera (16.2; again 17.4), and one arm forward-low while the other trails back-out (3.6, 3.9, 4.2). The rear arm thrown overhead at 5.85, then low arms at 6.3. The two arms do different jobs at the same moment. | none (arms are drawn, not driven) | **Not at all** | `HumanoidRig.ts:138` and `armSwing.ts`: a free hand swings as a passive pendulum with the body. The physics counts "trunk, head and arms" as one inertia (`AttachedRider.ts` TRUNK_INERTIA note near 1143). The only driven arm is the hand in the face (`HAND_BEND`, `ARM_ANGLE`, 1343-1384) and the Compress reach (`REACH_FROM`, 1380). No arm spread, no overhead swing, no lead-out arm. |
| 2 | **Hand on the board's rail** at the bottom of a low crouch (8.7: near hand at the rail edge, the other arm back). | none | **Not at all** | The only hand contact modelled is a hand dragging the water (`STANDING_HAND_DRAG`, `HAND_LIFT`, 1361-1372). I found no hand-on-board contact. |
| 3 | **Tail slide at a snap.** From 16.5 to 17.1 the board's heading swings about 90 degrees under him (nose from facing the beach side to pointing left of the lens by 16.9) while his hips sit behind the rear foot and his shoulders stay open to the face; a wall of spray leaves the tail. | Snap | **Partly** | Snap exists in his ride: shoulders wound first (`TWIST_RANGE`, 1042), weight shifted to the tail (`SNAP_SHIFT_TIME`, 1155; stamp, 7986), legs loaded (`SNAP_DEPTH`, 1053), and "pivoted hard enough, the tail slides" (`FIN_STALL` 18 degrees, `finForces.ts:37`; note 1048). The full-steer **tail launch** (hips whip, trunk back) sits behind `?agile=on` (`PhysicalMode.ts:587`), **not in his address**: so partly (behind the switch agile, not in his ride). Whether Snap swings the heading as far as 90 degrees I did not measure. |
| 4 | **A rear foot that works loose.** At 3.3 to 3.6 the rear leg is long and trailing and the rear foot looks light on the tail; at 4.2 the rear heel is up; the weight rides the front foot. | trim (W/S weight) | **Partly** | The weight is the trim's, by keys: "W/S put it on the front foot for a bottom turn, the back foot for a cutback" (comment at 1158-1172). There is a weight shift along the board, but no foot lightening between two keys. I did not verify a front-foot-heavy trim in play. |
| 5 | **Hands to the front knee at the bottom of the turn** (4.5: both hands low by the front knee, trunk folded, rear leg bent). | Compress / bottom turn | **Partly** | Compress reaches the **water** with the inside hand (`REACH_FROM` 0.5 of Compress, `REACH_LEAN` 10 degrees, `REACH_ALONG` 0.3 m, 1373-1382). It does not put a hand to the front knee or shin. |
| 6 | **Pop-up shape.** Prone and chest-up on straight arms 1.4 to 1.7; the rear leg thrown up behind 1.7 to 1.9 while the front foot lands first; both hands near the deck and a folded crouch at 2.1 and 2.4. About 0.7 s of the player's clock from prone to crouch. | pop-up | **Partly** | The pop-up exists as a transition with a landing and a stood/refused outcome (`PhysicalMode.ts:392`, `AttachedRider.ts:95, 326`). Whether it draws a rear-leg kick or hands on deck I did not read; the movement map's README says the page "does not describe the pop-up's shape". |
| 7 | **Shoulders lead, board follows**: 4.5 to 4.8 (trunk opens to the face before the board comes round), 8.4 (shoulders and lead arm turned to the face, hips behind). | Snap's twist only | **Partly** | Only Snap winds the shoulders first (`TWIST_RANGE`, 1042). A bottom turn or a carve does not lead with the shoulders by design. I did not verify in play. |
| 8 | **Airborne seconds.** None seen holding: at 16.8 a shadow sits apart under him but the board is still beneath; no clear air. The ejection after 17.6 is a fall. | none | not scored (not shown) | The game lets go of the board after `MAX_FLIGHT` = 0.4 s airborne (`AttachedRider.ts:51, 7390`). |

Rows he does have (stance only), for the record:

| What the rider does | Game | Have |
|---|---|---|
| A deep low crouch, hips low near the rear heel, the front hand trailing, **held across four sampled frames, 6.75, 7.2, 7.65, 7.95** (at least 1.2 s of the player's clock) | the tube tuck, reachable anywhere with the crouch key under `deepen=on` | **Have (the stance)**: `AttachedRider.ts:1683-1695` (deepen: full manual crouch reaches the 0.45 m tuck), 6322-6324. Whether the game can hold it that long without a fall I did not test. |
| Rise from the low crouch to a tall-mid stance between turns and back (a repeat, below) | Tall / Crouch / Compress | **Have (the stances)**; the cycle is the Kirra reference's "tall, low, tall" row, already on file. |

## Part A: what the body does

**View.** Three views in one clip. (i) 2.4 to 4.2, near side-on from the open face, the head in profile, the board across the picture; his chest faces the lens, so I can call the near arm and leg. (ii) 4.8 to 10.2, rear three-quarter from behind and above (the back of the head and one flank). (iii) 15.6 to 18.2, from behind, a long lens, the horizon not in shot. The camera swings during every move; it zooms between 1.5 and 2.4 and again between 17.1 and 17.4. Rider height in the source: about 250 to 350 px (2.4 to 10.2), about 450 to 600 px (17.4 to 18.2), on a 1080 by 1920 stream. Soft, with motion blur; the compression smears the legs.

**Timing.** Frame grid, measured: the stream is a true **24 pictures a second** (a new picture every 0.0417 s on a 1/120 s grid, alternating 5 and 4 grid steps, the others exact duplicates; 4.000 to 4.500 s, 60 seeks). Slow-motion factor: **not found**. The title and the visible description say nothing; I did not find a speed label, so no time here converts to real seconds. The pop-up takes about 0.7 s of the player's clock (1.4 to 2.1), within the 0.4 to 1 s the movement map gives for a real one, so the footage is not obviously slowed much; I cannot say more.

**Shots.** One continuous Short (no hard cut in a whole-frame difference at 24 steps a second over 0 to 12.5 s and 14 to 17.5 s; 17.5 to 21.6 s not scanned by it). It holds: paddle and take-off 0 to 2.4; ride A, 2.4 to 10.5, one rider, bald, shorts, no wetsuit; other waves and a tube section 10.8 to 15 (a rider in the foam at 12.0 and 13.8, a rider prone and falling at 14.4, whose identity I did not establish); ride B, 15.0 to 18.2; a wipeout in the foam 18.2 to 19.2 and a surfacing at 20.4. Both rides carry a bald rider in dark shorts; I assume the same surfer (the title names Kelly Slater) and have not proved it.

### Ride A, in order (a read of 0.3 to 0.45 s steps; the transitions between are not seen)

- **2.1 to 2.7, up and folded.** 2.1 and 2.4: very deep (a visual band, deep), trunk folded forward past 45 degrees (estimate, +-15; rear three-quarter, treat as a minimum fold), both hands to the front knee or the deck. 2.7: deep to mid, trunk about 35 degrees forward (estimate, +-15), the near arm reaching forward-low, the far arm down by the rear knee.
- **3.0 to 3.9, rising.** Mid at 3.0, trunk about 25 degrees (estimate, +-15). 3.3 and 3.6: the rear leg is long and trails, the rear foot light, the near arm sweeping forward-out, the other bent at the hip. 3.9: tall-mid, trunk about 20 degrees (estimate, +-15); the near arm hangs forward-low and the far arm is back and out, a counter-balance; the board is tilted, tail high, rear foot on the tail.
- **Bottom turn, four beats, 4.2 to 4.8.** *Entry* 4.2: mid, board banked toward the lens, trunk about 30 degrees forward, lead arm out-low, rear heel up. *Load* 4.5: the deepest of the turn, trunk about 45 degrees forward (estimate, +-15), both hands low at the front knee, rear leg bent, rear foot at the tail edge. *Peak* between 4.5 and 4.8 (not seen; a 0.3 s gap). *Exit* 4.8: rises to mid-tall, the shoulders square to the camera (the back to the lens), the lead arm extended toward the wall, the rear leg long. **Leads:** the trunk and the arms open to the face first; the legs extend after.
- **5.4 to 6.3, trimming with the arms working.** 5.4: deep-mid, front hand ahead and low. 5.85: tall-mid, the rear arm thrown overhead behind the head, the lead arm out low. 6.3: mid-deep, the lead hand bent at the chest near the front knee, the trunk turned toward the wall. The arms move apart from the trunk.
- **6.75 to 7.95, the held low.** All four sampled frames deep (a visual band, deep: the hips near the rear heel, the thighs near horizontal, the trunk folded forward). The front hand trails low toward the face. 7.95: in spray, the same.
- **8.4 to 8.7.** 8.4: tall-mid, the torso turned to the face, the lead arm out sideways at shoulder height, the rear arm down, the weight on the front foot. 8.7: deep again, the near hand at the board's rail, the other back.
- **9.0 to 10.2.** Mid with the board strongly rolled onto its rail; knees bent, trunk folded 30 to 40 degrees (estimate, +-20; rear view), the lead arm low, the rear arm back; at 10.2 the trunk is more upright and the lead hand is low behind.

**The fore-aft hip axis.** In the side view (3.0 to 4.2) the hips sit over the rear foot, the front leg longer and nearly straight at 3.9, the rear leg long and trailing at 3.6; at 4.5 the hips are back over the tail with the trunk folded forward over the front knee. From behind (6.75 to 7.95) the hips sit low over the rear heel. This is the Kirra reference's "hips back over the tail" again. No percentage.

**Repeat.** The sampled frames show at least five deep peaks between 2.4 and 8.7 (2.4, 4.5, 5.4, 6.75 to 7.95, 8.7), each followed by a rise to tall-mid (3.9, 4.8, 5.85, 8.4). At 0.3 to 0.45 s sampling the count is a lower bound and the period is under 2 s of the player's clock (shorter than the Kirra reference's turn of 3 to 4 s).

### Ride B, in order (0.1 to 0.2 s steps; this is the clearest sequence)

- **15.6 to 16.2.** 15.6: mid-deep, the back to the lens, the weight on the rear foot, the near hand low. 16.2: mid-tall, **both arms out wide and level at shoulder height, the back to the lens, the legs wide**, shoulders square. This is the wind-up.
- **Snap, four beats, 16.5 to 17.4.** *Entry* 16.5 to 16.6: the board starts to swing out to the left of the picture, the spray fanning from the tail, the shoulders still square and open, the near arm out. *Load* 16.7 to 16.9: the board's nose swings away toward the left and the body drops behind it, the hips behind and below the rear foot, the trunk upright and leaning back, the head up. *Peak* 16.9 to 17.1: the board is turned about 90 degrees across the face, tail trailing a tall spray sheet, he leans back over the tail, legs bent, one arm trailing and the other extended outward. *Exit* 17.2 to 17.4: the board comes round and he stands again over it, **both arms out wide and level** (17.4), the legs bent. **Leads:** the head, the shoulders and the lead arm; the board follows under them.
- **17.6 to 18.2, the fall.** 17.6: upright, recovered, the board flat under him. 17.8: he is tipping backward off the tail, one arm vertical overhead, the feet still near the board. 18.0: the board is vertical on its tail to the right of him and he is detached, face down, arms out. 18.2: in the foam. The feet were checked frame by frame at 17.6, 17.8 and 18.0: still on at 17.8, off by 18.0. This is a fall after the snap, not a recovery.

## Part C: what I could not see

- **Source:** 1080 by 1920 at 24 pictures a second. The player offers 1080p as its best (`hd1080`; no 1440p or 2160p listed), so 1080p was the ceiling. Rider 250 to 350 px tall in ride A, 450 to 600 px in ride B. I measured on an 800 by 640 viewport after the stream was set, with source crops drawn 1:1; the canvas scale was 1.0.
- **Leg chain: refused.** In ride A from 4.8 on, and in all of ride B, the camera is behind or above the rider, so the thigh points at the lens and the chain would read near 100 percent; I did not place landmarks. In the side view (2.4 to 4.2) the leg is smeared by spray and motion blur and the two legs overlap; I attempted no landmark set, so no leg figure and no thigh/shin ratio is reported. **Second ruler (hip above deck over head length): refused.** The lens is not level (a raised long lens in 4.8 onward), and from behind it fails. Depth is therefore given as a visual band, with no percentage and no rung named.
- **Hip landmark:** none placed.
- **Trunk angles** are eye estimates from the side view only (2.4 to 4.2); in the rear views they are minimum folds and are given as such.
- **Cuts:** the whole-frame difference at 24 steps a second found no spike at 0 to 12.5 s or 14 to 17.5 s; the busy surface keeps every step at 7 to 21, so a hard cut under 20 would not show. I did not scan 17.5 to 21.6 s. I checked 16.5 to 17.4 at 0.1 s: continuous.
- **Gaps:** peaks and exits between my 0.3 to 0.45 s steps (the bottom turn's peak, the pop-up's feet landing) were not seen. The 10.8 to 15 s section shows other riders and a tube; I did not read them.
- **Whose frames:** every frame was stamped `req t / got t`; none disagreed.
- **By-product, the deck's roll against the horizon: refused.** The sea horizon is not in frame while the board banks in either ride (ride A is a face-filled shot; ride B has the horizon at most at the top edge before 17.0, with the camera swinging).
- **Slow-motion factor:** not found.

## Against the prior readings (written after Part A)

Compared with `docs/research/new-rider/3.4/kirra-reference.md` and the movement map's page text (version 3):

1. **Disagreement: the snap's board.** The movement map's "snap and layback" is a board thrown near vertical with the rider laid out. Here the snap (16.5 to 17.4) swings the board's **heading** about 90 degrees across the face while the body stays over and behind the tail and the board stays near flat; the board goes vertical only at 18.0, in the fall. So a snap on this clip is a tail slide, not a layback.
2. **Disagreement: the arms in a turn.** Kirra: arms spread, one forward one back, moving with the trunk rotation. Here the arms also split their jobs at once (the lead arm out, the rear arm overhead at 5.85, both wide at 16.2 and 17.4), and a hand goes to the rail at 8.7. The map says the two arms do different jobs; this agrees with it and adds a hand to the rail, and the wide-arms row for the wind-up and the exit.
3. **Agreement:** the held deep crouch (6.75 to 7.95) matches Kirra's tube crouch (hips low and back, front hand trailing); a prior note found no rider holding below about 65 percent for over a second, and this clip shows four consecutive deep frames across at least 1.2 s of the player's clock, **but the slow-motion factor is unknown and the depth is a band, so it cannot yet say the hold passes that bar.**
4. **Agreement:** the pop-up takes about 0.7 s, inside the map's 0.4 to 1 s, and the tall, low, tall cycle repeats.

## Coordinator's review (Claude Opus 5.5), 2026-12-11, about 16:00 UTC

**Checked:**
- the five saved key frames against this document (each stamp matches its time);
- the hand at 8.7, in a 3× crop;
- every game citation at `c3409c54`.

The readings from frames not saved as files are the reader's alone: 3.3, 3.6, 5.4, 5.85, 6.3, 6.75, 7.65, 7.95, 9.0–10.2, 15.6, 16.2 and 16.8, and the pop-up's survey sheet.

**The rider's name** comes from the uploader's title only, so this review says "the rider".

**Row by row, against his ride build (`c3409c54`, with the switches in his address):**

1. **The arms: "partly", not "not at all".** `?flows=three` is in his address. Under it, the drawn hands follow the arm carriage (`AttachedRider.ts:4184–4208`, `armCarriage.ts`, `threeFlow.ts`):
   - at rest, both hands low;
   - on a turn's ask, the lead hand down to knee height toward the inside rail, and the rear arm up and back;
   - at the top of the stick's throw (0.7 to 1 of it), the rear arm above the head (`armCarriage.ts:163–164`);
   - as the balance reserve falls from 0.3 to 0.1, both arms out wide, the brace (`threeFlow.ts:49–50`);
   - the lead hand can also go to the water.

   **All of it is drawing only:** no arm moves the body or the board.

   What the clip shows that the game does not draw:
   - **both arms wide and level as a wind-up and an exit** while the ride is under control (16.2, 17.4). The game draws them wide only when the reserve is low;
   - **the lead arm forward and low with the rear arm back and low** (3.6–4.2). `armCarriage.ts:54` records this pairing as not built.
2. **A hand on the board: "not at all" stands.**
   - **The crop:** at 8.7 the near hand comes down to the board beside the front foot. This view cannot tell a grip from a touch.
   - **The game:** the drawn lead hand goes no lower than knee height, 0.22 m across toward the inside rail (`ARM_REACH_LEAD`, `armCarriage.ts:137`), or into the water beside the rail. Nothing holds or touches the board with a hand.
3. **The snap as a tail slide: "partly" stands. The `?agile=on` clause is withdrawn as the missing piece.**
   - **Why withdrawn:** `?agile=on` (`PhysicalMode.ts:587`, rider-agile, 2026-11-09) is an older opt-in, not in his ride. No round has shown it serving the new rider.
   - **What his ride has:** Snap on R1 (RB) or Q, the shoulders wound first (`TWIST_RANGE`), and fins that stall past 18° (`finForces.ts:37`), so the tail can slide.
   - **What the clip adds is the pace.** The board swings roughly a quarter turn between 16.5 and 16.9–17.1, about 0.4–0.6 s of the player's clock.
     - This is an image-plane estimate, from a rear view with the camera swinging. The slow-motion factor is unknown.
     - It agrees with the sensor study's cutbacks: 120–178° in 1.0–1.1 s.
     - His ride's steady turn aims at about 43–54°/s at 9.5 m/s (How the Surfer Moves, the aim's note).
4. **A rear foot that goes light: "partly" stands.** The trim moves the weight along the board (`AttachedRider.ts:1170–1171`), but both feet stay planted. No foot lightens or lifts.
5. **Hands to the front knee: "partly" stands.** One drawn hand reaches knee height (the reach in row 1), and `?flows=three` draws the trunk folding with the turn (`PhysicalMode.ts:631`). In the clip, both hands are at the front knee with the trunk folded about 45° (4.5).
6. **The pop-up: "partly" stands, with the timing added.**
   - **The game:** `PUSH_TIME` 0.72 s plus `LANDING_TIME` 0.48 s gives 1.20 s to the feet, a laboratory study's timing. `SETTLE_TIME` then adds 0.8 s rising to the riding stance (`AttachedRider.ts:2283–2285`), so about 2.0 s in all.
   - **This clip:** from prone to the crouch in about 0.7 s of the player's clock. The slow-motion factor is unknown.
   - **Clip 35:** about 0.55–0.6 s.
7. **The shoulders first: "partly" stands, confirmed.** How the Surfer Moves, step 5d: on his pad the twist asked is zero except under Snap. `?flows=three` draws the head looking into the turn and the trunk folding with it, as drawing only.
8. **Air: not scored, agreed.** `MAX_FLIGHT` = 0.4 s is at `AttachedRider.ts:51`.

**The "have" rows:** `?deepen=on` (`PhysicalMode.ts:627`) reaches the 0.45 m tuck anywhere, so the held low is a stance his ride has. Whether his ride can hold it for 1.2 s through a section like this one is not tested.

**Seen in the saved frames, not in the rows:** at 17.8, one arm goes straight up overhead as the rider tips back off the tail, just before the fall (kf5). It is a reaction inside a fall. It is recorded here and not scored.
