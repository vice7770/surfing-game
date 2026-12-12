# Clip 42 (n9_3SR8bXEg): a coach's Short on the turn and the snap

Read 2026-12-12 by a Sonnet footage reader on `claude/video-ref-42`, in his ride build's terms (`claude/ride-look-legs` at `2074edf4`, read-only). Evidence, not a fix: no `src/` change. Every pixel-derived figure below is an estimate and is marked. Helper scripts: `docs/research/new-rider/3.9/video-ref-42/helpers.js`. The key frames and the transcript are in scratch and are not committed.

Owner's words with the clip (00:19:56 UTC): "this video explain in video and audio that turn and snap".

## What the clip is

- A 39.26 s portrait Short, 1080x1920 source (the player's ceiling is `hd1080`; it offers nothing above). Title: a coach says one detail she noticed watching a pro changed how her board pivots and stopped her rail catching. The pro is named in the title as Ethan Ewing; the caption track mishears the name ("Ethan Urin" at 0.4 s), so the name comes from the title, not the speech.
- **Narration:** read from the page's own English caption track, which is **auto-generated** (`asr`, no human track exists). Words are the auto-track's; I flag the one misheard name and build no point on a single word. The transcript is in scratch only.
- **Frame grid:** 30 fps. `requestVideoFrameCallback` mediaTimes step 1/30 s (8.133, 8.167, 8.200 ...). The seek-grid method failed: my 1/120 s test at 10.0-10.33 s fell inside a freeze (below), so it showed identical frames. The video is mostly 30 fps content, but playback stuttered on this machine, so the callback caught about 40-100 percent of frames in some stretches; cuts and freezes below come from the frames that were caught plus 0.1 s seek checks.
- **Slow motion:** none found, and no factor could be measured. Nothing in the title or description says any part is slowed. What the clip does is **freeze** frames under overlay labels (below). I give no real-time rate for any move; durations are on the player's clock.

### Shots (cuts found by frame difference: 114 and 149 against a motion level of about 15-25, and a 0.1 s seek check at 26.1-26.2)

| Shot | Player clock | What it is | Readable? |
|---|---|---|---|
| S1 | 0.00-2.55 | A short hook: a wave, then the pro rising, a board near vertical, a spray burst (the same type of move as S3's 15.2-15.8, not proven to be the same frames) | partly; not measured |
| S2 | 2.57-13.20 | One rider on small white water, wider shot, presumably the narrator (not confirmed). Overlays: "Leaning forward" label with a red dotted line along the trunk, then a red circle on the board | yes, coarse (rider about 280 px tall) |
| S3 | 13.23-26.1 | Close, long-lens shots of the pro on a larger wave: a bottom turn and top turn (13.3-16.2), a second wave and turn (16.6-25.5). Overlays: "Leaning back" with a red dotted line along the trunk; red dashes near the front hand at about 24.4 | yes (rider about 360 px tall) |
| S4 | 26.2-39.26 | A distant wide shot from a rocky point, several turns, rider about 150 px tall or less | refused |

**Frozen stretches (frame difference near zero, so a freeze-frame, not slow motion):** about 9.2-10.4 (under "Leaning forward" with the dotted line), about 11.3-12.4 (the red circle on the board), about 19.4-20.7 (under "Leaning back"; the frames at 19.6 and 20.6 are the same picture, key frame 6). The freezes total about 3.5 s of the 39 s. A body change inside a freeze is a drawing, not a movement; I read the freezes for pose only.

**Camera:** the S3 camera swings from side-on (13.3-14.5) to behind the rider (14.6-14.9) within about 0.2 s, then to a high three-quarter view at the top turn (15.2-15.8).

## Part 0: the narration's teaching points against the frames

Times are the player's clock. "Runs ahead of" or "behind" is the speech against the picture it describes.

1. **Too much weight over the front foot made her catch and bog the rail (0.4-12.4 s).** Spoken: "catching and bogging my rail" about 4.7-6.5 s; "too much weight over my front foot" 7.9-9.4 s. **Verdict: partly.**
   - Frames 4.0, 6.0, 8.0, 8.8 (key frame 1): in S2 her trunk is folded forward, head forward, front arm reaching down toward the board, hips not far above the deck, in four of the eight S2 frames I looked at (3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 8.8, 13.0; the other four are the 5.0 off-the-lip flick, the 3.0 and 7.0 taller stances and the 13.0 foam frame). Forward fold is therefore seen, not a weight on a foot.
   - Frame 9.8 (the freeze, "Leaning forward"): the trunk is tipped forward of the dotted vertical, the front arm reaches down toward the board, the rear arm goes out behind. Estimated trunk fold 25-40 deg, +/-15 (a three-quarter view foreshortens a fold).
   - Frame 11.8 (the freeze, circle): the board is below and behind the body in foam; the circle marks it. The picture shows a board that has stopped and a body still carrying forward, which fits a caught rail; it does not show which rail or how it was caught.
   - **What the pictures cannot tell:** how the weight sits on the front foot. Foot loads are invisible and the feet are in spray in every S2 frame. "Front-foot heavy" is read as "trunk and hands forward", which is a posture, not a pressure.
   - Speech against picture: the "Leaning forward" freeze begins at about 9.2 s, as she says "front foot" (9.2-9.4 s). So the label comes with the word, and the circle (11.3 s) comes about 2 s after the sentence ends: the speech runs **ahead of** the circle.
2. **The pro leans back as he climbs the wave from the bottom turn (13.1-18.1 s; "leans back" at about 15.4-16.0 s, "climbs" at 16.9 s).** **Verdict: partly, and the order is not quite hers.**
   - Frames 14.0, 14.2, 14.4, 14.5 (key frame 3, side-on, about 390 px of tile at about 0.5 scale): the bottom turn is a **forward fold, not a lean back**. 14.0: modest crouch, trunk forward about 20-30 deg (+/-15), front arm hanging forward, rear arm low. 14.2: deeper, trunk about 40-50 deg, front hand reaching to the board's rail. 14.4-14.5: the deepest frames: the hips a hand-span or so above the deck, the trunk folded over the front thigh, front hand at or near the rail, head forward and down, rear leg tucked. The same low-and-folded bottom shows in the second wave at 18.0-18.6 (trunk forward about 30 deg, hands low in front).
   - Frames 14.6-14.9 (key frame 4, camera behind): rising and straightening; at 14.7-14.9 the trunk is upright or slightly turned, the rear arm out and level, the front arm trailing; **the camera now looks from behind, so fore-aft lean cannot be read here.**
   - Frames 15.2-15.8 (key frame 5, high three-quarter view): this is the lean back. At 15.2 and 15.4 the board has been thrown out ahead of the body to about flat across the line and the trunk is leaned **behind** the board, head up, trailing arm raised; at 15.6 the board is near vertical on its rail with the arms spread, the trunk leaned away from the board; at 15.8 the board is flat again below a crouched body.
   - Frames 19.6 and 20.6 (key frame 6, the freeze "Leaning back", seen from behind and the side): the trunk follows the dotted vertical, tilted back from the board's line, the rear leg extended far back, the board ahead of the body. At 20.9 the board is near vertical with the body over and behind it.
   - So the picture agrees that the lean back is there and that it follows a low, folded bottom turn. It disagrees if "leans back as he climbs" means a lean back during the climb itself: the climb (14.6-14.9) is not readable and the lean back appears at the top, when the board is already being thrown out. I also see no frame where a lean back precedes the board turning; the board and the trunk move within the same 0.2-0.4 s.
   - Speech against picture: "leans back" is spoken at 15.4-16.0 s, and the lay-back at 15.2-15.6 is on screen at that moment (in step, within about 0.2-0.4 s). The second-wave "Leaning back" freeze at 19.4 comes while she says "frees the front foot" (19.4-20.6 s), so for that wave the label is on the right word.
3. **This frees the front foot and allows him to pivot the board a lot easier (18.1-25.6 s; "pivot" at about 21.4 s).** **Verdict: cannot tell the cause; the pivot itself is seen.**
   - The swing is on screen: at 15.2 the board is about flat across the line, by 15.6 near vertical on its rail, by 15.8 flat again (about 0.6 s from flat to near-vertical to flat, +/-0.07 s on the 30 fps grid; this is a top turn, not the bottom turn). In the second wave the board goes near vertical at 20.9-21.5.
   - Whether the front foot is "freed" (unweighted) cannot be seen. At 15.2-15.4 the front leg looks lifted and extended and the front foot looks near the deck's front end, which is **consistent with** a freed front foot but does not show it (the camera is high and the foot is small, and the foot against the deck is not clear in these frames). I do not count it.
   - Speech against picture: "pivot" is at 21.4 s; the board is near vertical at 20.9-21.5. The speech is in step with the second wave's swing and about 6 s **behind** the first one (15.2-15.8), which she described in the preceding sentence.
4. **Practising it, the board "listened" and she had more control and flow (26.2-34.6 s).** **Verdict: cannot tell.** The picture is S4, the distant wide shot, rider about 150 px or less, and no body channel is readable. I report that she is on a wave and not what her body does. It is also the stretch with no overlay.
5. **If your rail keeps catching, you may be too front-foot heavy (34.6 s to the end, captioned to about 38 s).** **Verdict: cannot tell** for the same reason: it is S4, a restatement of point 1, with no overlay and nothing readable.

**Overall:** the clip teaches one idea: the front-foot weight catches the rail; lean back, and the board pivots. The pictures support "folded forward when it goes wrong" and "laid back at the top of a good turn" as postures. They do not show, and cannot show, a weight on a foot. The 'lean back' they show is in the top turn, not in the bottom turn. All three verdicts that rest on weight carry "cannot tell".

## Part A: what the body does (the pro, S3; the coach, S2)

Standing-hip denominators: no hip percentage is given anywhere below, because no admissible ruler exists (Part C). Read hip words as "near the deck", "about a hand-span above it" and the like; those are visual bands.

**Pro, bottom turn (S3, 13.3-14.9; side-on to behind), in the four beats:**
- **Entry (13.3-13.9):** at 13.3 low, knees bent, trunk forward over the front foot; at 13.5-13.9 taller, the trunk near upright (the 13.7-13.9 frames), arms low in front. So there is a *rise before the drop*.
- **Load (13.9-14.4):** the legs fold and the trunk folds together, 14.0 -> 14.4 in about 0.4 s (+/-0.07 s). The front hand reaches down to the rail by 14.2 and is at the rail by 14.4. The head leads forward and down; the shoulders lead the hips (the trunk goes forward first, then the hips drop).
- **Peak (14.4-14.6):** the deepest and lowest frames, hips near the deck, trunk folded over the front thigh, front hand at the rail. The lowest stretch is **about 0.2-0.4 s** (14.4, 14.5, 14.6 all show it; the frame-by-frame 0.1 s step cannot bracket tighter than +/-0.1 s).
- **Exit (14.6-14.9):** rises to an extended, straighter body by 14.9 (about 0.3 s from the lowest frame to tall-ish), rear arm out level, the camera from behind. Total entry-to-exit 13.3-14.9, about 1.6 s on the player's clock (no slow-motion factor known).

**Channels, bottom turn (estimates, +/-15 deg on any angle, side-on in 14.0-14.5 only):**
- *Leg depth:* mid at 14.0, deep at 14.2, deepest 14.4-14.6. No percentage (rulers inadmissible).
- *Trunk fold:* about 20-30 deg at 14.0, 40-50 at 14.2, 60 or more at 14.4-14.5 (+/-15). It moves **with** the legs in this turn; it did not lead or lag them by more than one 0.1 s frame in the sheets I read.
- *Arms:* front hand goes to the rail (14.2-14.5); rear arm low and back, then out level on the rise (14.7-14.9). The two arms do different jobs at the same time, which the game's single "arms" channel does not.
- *Fore-aft:* in 14.0-14.5 the hips sit back over the rear foot while the trunk folds forward over the front thigh (a hip-back, shoulders-forward fold). I cannot read the weight itself. After 14.6 the camera is behind, so fore-aft is not readable.
- *Head:* forward and down in the load, then up as the body rises.

**Pro, top turn / snap (S3, 15.1-16.1, high three-quarter view):** entry: the board is brought up the face in 15.1; load: the rear leg is extended and the front leg lifted (15.2-15.4); peak: board near vertical on its rail at 15.6, arms spread, trunk leaned away; exit: board flat again below a crouched body at 15.8-16.1. Lead: the **trunk and trailing arm lead**, with the arm raised at 15.2 and 15.4, before the board's roll to vertical at 15.6 (about 0.2-0.4 s ahead, +/-0.1 s). The head stays up and looks along the line.

**Pro, second wave (S3, 16.6-21.5):** a long deep, forward-folded low (17.4-19.2: the trunk about 30 deg, the knees well bent, the hands low in front, the head up), then the frozen "Leaning back" frame (19.4-20.7), then the board near vertical at 20.9-21.5 with the body over and behind it. From the low to the board's vertical is about 1.7-2.4 s on the clock (the freeze interrupts the clock, so that includes about 1.3 s of still).

**Coach (S2, coarse, rider about 280 px):** a repeated low and forward posture: trunk folded forward, hands low toward the board, at about 4.0, 6.0, 8.8 and 13.0 (**four low-forward frames among eight sampled in 3-13 s**; a count of frames sampled, not of turns); one off-the-lip flick at 5.0 (board turned ahead, body behind, arm up); a taller stance at 3.0 and 7.0. At 11.0 (motion, label still up) the body is high and leaning back off a turned board; the circle freeze at 11.8 shows the body high with the board low and turned below it.

**Repeats counted:** pro: two bottom turns (13.3-14.9 and 16.6-19.2), each low-folded then rising, with a top turn after each (15.2-15.8; 20.9-21.5); coach: four low-forward postures in eight sampled frames of S2.

## Part B: the mapping (his ride build, `2074edf4`)

**What I read of the game.** `src/physics/predictiveBalance.ts` `STANCE_TABLE` at that commit (depth 0, 0.195, 0.3 m; centre-of-mass heights 0.84, 0.65, 0.55 m); `src/physics/AttachedRider.ts` at that commit, lines 1022-1056: Snap holds the feet's pressure `SNAP_PRESSURE` = 0.7 toward the back foot ("85/15 on the back foot"), within `SNAP_FREEDOM` 0.05 m; the legs come down `SNAP_DEPTH` = 1 of `CROUCH_DEPTH` (Compress's 0.3 m); the shoulders' wind goes to where the turn ends (`snapAim`); `SNAP_RADIUS` 2.2 m. `docs/research/new-rider/3.5/stance-frame.md` (the depth ladder and the three vertical quantities); and, in `docs/research/new-rider/how-the-surfer-moves.html`, only the parts on the stances, the trim and Snap's weight, the arms and what real surfers use that the loop does not (hips fore and aft, two arms that move apart, a trunk that folds, two legs bent differently). The page's version header and card text on the snap-pivot round surfaced in a search I ran for "snap"; I did not use any of it. I did not open the `claude/snap-pivot` branch, `claude/fast-snap`, the lettered option cards, `codex/clip-candidates`, the consult log or other clip documents. I read lines of `movement-map.md` only after my frame reads and verdicts were fixed (the brief's step 4).

**The ladder:** no rung is named for any frame, because the rulers are inadmissible (Part C).

| What the rider does | Game stance or move | Have it / partly / not at all |
|---|---|---|
| Bottom turn: a low, folded drop (legs and trunk fold together in about 0.4 s), a held low for 0.2-0.4 s, a rise over about 0.3 s, one wave | Compress (0.3 m) or the deeper tuck for the low; bottom turn | **Partly.** The game has the depth. Whether it reaches the footage's lowest frames (hips near the deck, a hand to the rail) is not testable here; the lows are brief (0.2-0.4 s), where the game holds Compress. |
| The front hand goes to the rail at the bottom of the turn; the rear arm goes out level on the rise; the two arms do different jobs | Arms: none as a channel | **Not at all.** |
| Trunk folds forward over the front thigh while the hips sit back (a fold, not a squat) | the stance table's `upper` height, fixed per stance | **Not at all** as a separate fold: the game's trunk follows the leg's depth; the trunk and the legs are one channel here. |
| A rise before the drop (13.3 low -> 13.7 taller -> 14.4 lowest) | Entry dip and sink (`ENTRY_SINK_HALF`, `TURN_DIP`) | **Partly.** The game dips at the stick's onset; the footage rises first, then drops. One clip; the rise-first is a single observation, not a pattern. |
| Top turn: the trunk and a raised trailing arm lead the board's roll to vertical by 0.2-0.4 s; head up along the line | Snap's twist (`snapAim`, up to 45 deg); the Snap stance | **Partly.** The game has the shoulders winding ahead of the board; the lead of one raised arm is not modelled. |
| The board is thrown out ahead of the body, the trunk behind it (lay-back) | Snap's weight toward the tail (0.7, 85/15 on the back foot) | **Partly.** The game's weight goes back; the footage shows the *trunk* behind the board, an axis the game does not have as a free hip motion. |
| Weight on the front foot as the cause of a caught rail; her fix is less front-foot pressure | The trim's pressure fore and aft (about 6 cm of weight movement on the trim key); Snap's pressure | **Partly.** The game has a fore-aft pressure, but the clip gives no pressure to compare (Part 0, point 1). A game "front-foot heavy" state that catches the rail is an inference from the narration, not from a picture. |
| A caught rail with the board stalled below a body carried forward (11.8) | the bog and the pitch-forward fall of the balance | **Cannot tell** whether the game's fall resembles it; one frame, in foam. |
| The long deep low in the second wave (17.4-19.2, about 1.8 s) | Compress held | **Partly.** About 1.8 s in a low, folded body: longer than the 0.2-0.4 s peak of the first bottom turn. A held low exists in the footage here, unlike earlier clips (below). |

**The "not at all" rows:** two arms with different jobs; the trunk fold as its own channel against the legs; and the lay-back as a free trunk behind the board. They match the page's own list of what real surfers use that the loop does not.

## Part C: what I could not see

- **Source:** 1080x1920 at hd1080. The pro in S3 is about 360 px tall (a crouched rider, estimate +/-30 px); the coach in S2 about 280 px; the rider in S4 about 150 px or less.
- **Rulers (leg chain and hip over deck) refused for every frame.** S3 is a long lens with the camera swinging from side-on to behind within 0.2 s and then to a high three-quarter view; the leg chain's projection gate (thigh/shin about 1.0-1.1) cannot be met on a rear or high view, and the two side-on frames (14.0, 14.2) have the legs inside the board spray and overlapped. No landmark coordinates are quoted. No hip percentage and no ladder rung is named. The trunk angles above are hand estimates on single frames, +/-15 deg, and the S2 ones are +/-20 deg.
- **Measuring tool limits:** I used 390-px tiles of a 780-px source crop (about 0.5 scale) and 200-px tiles for surveys. Tile angles are estimates; survey tiles only found moments. The screenshot scale was 1.0 at 800x640 on the first sheets; after the pane was fronted it was re-set to 800x640 and checked by the tile sizes.
- **Refused windows:** S4 (26.2-39.26, too small and no overlay); S2's feet (spray); every weight and foot-pressure claim; fore-aft in S3 after 14.6 (camera behind); the freezes as motion (9.2-10.4, 11.3-12.4, 19.4-20.7, each a drawing); the 14.1-14.5 hip height as a ruler (the camera may be slightly above the water).
- **Accepted windows:** S3 13.3-14.5 (side-on, the pro's whole body in tile) for the bottom turn's folds; S3 15.2-15.8 for the snap (view high, so fold angles are not quoted, only attitudes); S3 19.6 and 20.6 (the same freeze frame, trunk and rear leg); S2 4.0-9.8 for the coach's forward fold (coarse).
- **Slow motion / timing:** no factor. Freezes are inserted stills, so any clock span that includes one (such as 19.4-20.7) overstates the move's real time. The unfrozen spans (13.3-14.9, 15.1-16.1) read as ordinary playback speed by the water's and the board's motion, but no rate is measured.
- **Narration reliability:** the auto-generated track has one flagged misheard name; the teaching points use only phrases that read as ordinary surf English and were checked against the on-screen "Leaning forward / Leaning back" labels, which agree with them.
- **One narrator's claim:** the coach says what she felt (a pressure). The clip gives only a posture.

## Against the prior readings (disagreement first)

- **Against `kirra-reference.md`** (3.4, line 18: "weight sits mostly on the back foot ... the trunk leans forward, the hips sit back"): the same shape appears here in the pro's bottom turn (trunk forward, hips back), so it agrees. It disagrees with the narrator's stronger version, that the pro "leans back" in the bottom turn: here the lean back is in the top turn, not the bottom.
- **Against `movement-map.md`** (3.5): the map's bottom turn is "low and folded, then extends" and its low lasts "1.75-2.9 s" in clip 5 and 0.4-1.4 s in other clips; here the first low peaks for about 0.2-0.4 s and the second wave's low lasts about 1.8 s, so one clip shows both. Its note that "some riders raise the rear arm before the board turns" is partly matched: the pro's *front hand goes to the rail* at the bottom, which I did not find in the lines of the map I read (an arm doing a different job from a raised rear arm). Its snap row ("a snap ... with an arm up before the shot, a recline with the board near vertical") agrees with 15.2-15.6 here: the raised trailing arm leads the board's roll by 0.2-0.4 s (+/-0.1 s).
- **Not new:** nothing here was a surprise to the game's Snap stance; the new items are the front hand to the rail, the rise before the drop, and the instructor's front-foot claim, which the pictures cannot test.

## Coordinator's review (Claude Opus 5.5), 2026-12-12, about 01:11 UTC

**Checked:**
- **The narration:** Part 0's five teaching points against the saved timed transcript, line by line. The paraphrases and times match, and the quoted phrases are the track's own.
- **The key frames:** five of the six saved sheets against Parts 0 and A: key frames 1, 2, 3, 5 and 6. Each stamp matches its time.
- **The game:** every game citation at `2074edf4`.

The readings from frames not saved as files are the reader's alone:
- 3.0–6.0;
- the rise before the drop (13.3–13.9);
- 14.6–14.9 (key frame 4, not re-read);
- 16.6–19.2;
- the cut and freeze detection.

**Corrections:**
1. **The narrator's pronouns.** Nothing read here states them, so this review says "the narrator". Read the document's "she" and "her" that way.
2. **The arms are "partly", not "not at all"**, as in clip 41's review.
   - His ride draws the arms (`?flows=three`). The drawn arm carriage places each hand on its own: out, lift and across, per side (`src/physics/armCarriage.ts`, drawing only). Compress reaches the inside hand toward the water (`REACH_FROM` = 0.5, `AttachedRider.ts:1380`).
   - Not drawn: a hand down at the rail in the bottom turn, and a raised trailing arm leading the snap.
   - The hand at the rail is **the second sighting.** Clip 41 has a near hand at the rail at 8.7 s, also at the bottom of a low crouch. Key frame 3 here shows the leading hand reaching to the rail at 14.2 and near or on it at 14.4–14.5. The view cannot tell a touch from a grip.
3. **The trunk fold is "partly".** The drawn body has a trunk flexion per stance (`src/scene/rig/stanceMap.ts` targets), so it is tied to the stance. Physics has only the stance table's heights. What the game lacks is a fold that moves on its own against the legs through a turn.
4. **The entry dip's names at `2074edf4`** are `ENTRY_SINK_HALF` (`AttachedRider.ts:470`) and the `REVERSE_DIP_*` family (3.8n's `TURN_DIP_*`, renamed). `TURN_DIP` itself is not in that build.
5. **Two readings of single tiles are not supported:**
   - **"The rear leg extended far back" in the "Leaning back" freeze (19.6 = 20.6).** The extended leg reaches toward the board's visible end, and the sheet cannot show which end that is. If it is the nose, this is the front leg extended forward, which would fit "frees the front foot". No claim either way.
   - **"A crouched body" at 15.8.** The tile shows a fairly tall body with the trailing arm up. Read 15.8 as "the board flat again under the rider".

**Confirmed in the frames:**
- **The caught rail.** The coach's turns come with a forward-folded trunk and a hand reaching down (key frame 1). The circle at 11.8 marks the board low in the foam under a high body (key frame 2).
- **The bottom turn is a forward fold, not a lean back** (key frame 3, side-on). The trunk is about 30° forward at 14.0. It is nearly level with the board at 14.4–14.5, folded over the front thigh, with the leading hand at the rail.
- **The lean back is in the top turn.** In key frame 5 the board is thrown ahead of the body at 15.2–15.4, the trunk sits behind it, and the trailing arm is raised. At 15.6 the board is near vertical. It is flat again at 15.8: about 0.6 s on the player's clock. The board's attitude is in the image from a high view, so no turn angle is given. No slow-motion factor was found, and the freezes are outside this span.
- **The overlays agree with the words.** "Leaning forward" (key frame 1, 9.8) is on the coach's fold. "Leaning back" (key frame 6) is on the pro's second turn.

**What it means for the pivot design (3.9s), as input only (no foot pressure is visible anywhere in this clip):**
- **The pivot and Snap.** The narrator teaches that the pivot comes from taking weight off the front foot. The pictures show the lay-back at the top turn. That agrees with today's Snap pressing toward the back foot (`SNAP_PRESSURE` = 0.7, `AttachedRider.ts:1051`) and with the advisor's phase-0 read that the weight is the switch. It cannot place the weight, so it settles neither E-c's 0.52 m nor the 0.60 m of the advisor's second read.
- **The first turn (Amendment B's target).** The pro does not lean back in the bottom turn: he folds forward and low with the hips back, and the lean back comes at the top. So this clip gives no support to a weight-back entry for the first turn. That bears on E-c bundling the 50° top with the weight eased back.
- **The snap's pace.** The roughly 0.6 s flat-to-vertical-to-flat swing at 15.2–15.8 is in line with clip 41's quarter turn in about 0.4–0.6 s of clip time.
