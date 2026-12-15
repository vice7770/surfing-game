# The stance and action model: design

*Designer: Claude (Fable 5.2), xhigh effort, 2026-12-15, on `claude/stance-model` (from `c885add4`, Vicente's build).
The work order is [BRIEF.md](BRIEF.md). This is a design only: nothing under `src` changed, no game, bench, browser or
server ran. Two small readers of saved files are in [tools/](tools/).*

**Status: checkpoint 1** (the reading). Sections 1 to 4 are written. Sections 5 to 12 are the outline of the design and
are filled at checkpoint 2.

**How to read the marks.** Every number carries one of:
- **[M]** measured, on the bench named beside it (§2.2 gives each bench's input, sample, time and frame);
- **[C]** computed from the code's constants or from measured numbers, with the formula or the line;
- **[L]** from published literature, as an earlier round quoted it (not fetched again here);
- **[I]** inferred.

Footage is cited by clip and time. No angle is quoted from the photos P1 to P3. Code lines are at `c885add4`
(`src` on this branch is identical to it). `<scratch>` is the session's scratch folder.

Short names for files: **AR** = `src/physics/AttachedRider.ts`, **HB** = `src/physics/humanBalance.ts`, **PB** =
`src/physics/predictiveBalance.ts`, **SB** = `src/physics/standingBody.ts`, **FP** = `src/physics/frontPump.ts`,
**BD** = `src/game/Bindings.ts`, **PM** = `src/game/PhysicalMode.ts`, **RIG** = `src/scene/rig/HumanoidRig.ts`.

## Outline

1. Vicente's words, and what they fix
2. What was read, and the benches the numbers come from
3. The prior rounds: what each tried, what it measured, what Vicente said
4. Today's game: the qualities each stance changes, and the actions, with the evidence found
5. The stances: normal, crouch and Compress (today, target, cost) — *checkpoint 2*
6. The actions: the hand in the wave, holding the rail, the front pump — *checkpoint 2*
7. Snap, both ways — *checkpoint 2*
8. The closed levers each target would need — *checkpoint 2*
9. Where the physics can't give a quality, and what a game rule would do — *checkpoint 2*
10. Pass lines — *checkpoint 2*
11. The build order — *checkpoint 2*
12. What was not checked, and the questions for Vicente — *checkpoint 2*

## 1. Vicente's words, and what they fix

**Rule 22** (2026-12-15, about 14:45 UTC; the handoff on `claude/ride-everything`, rule 22):

> "I also want 4 stances, normal, crouch and compress and snap(maybe needs a better name). Idea on the stances and how
> they work: Stances is something that can be hold for a long time and affects overall qualities around the surfer, like
> compress increases stability and turn angle. Actions is something that can be done at any moment in a stance, like
> putting arm on the wave when in a tube to slow down or holding the board when turning(probably only possible when
> crouched or compressed). All of this need to be modelled but this should be the basis."

> "Not sure of snap should be an action as it is a very quick press of the board for sharp turns"

On clip 43: "the game should be able to map all movement to replicate this surfing".

**The words this design is held to, with where each is recorded.** Line numbers are the consult log's
(`docs/research/new-rider/3.5/consult-codex-2026-11-18.md` on `claude/the-record`) unless a file is named. I checked
each quote at its line.

| Date | Vicente's words | What it fixes for this design |
| --- | --- | --- |
| 2026-11-05 | "If the sharper pivot can't be had without falls, don't force it." (11304) | Snap's standing rule. |
| 2026-11-16 | "In compress the surfer should not fall in the lower speed of getting positioning in a wave. Normal and maybe Crouch if the turn is too sharp but not compress, because the center of gravity is supposed to do that." (handoff rule 5) | Compress is the stance that must not fall; normal may. The order of stability is normal, then crouch, then Compress. |
| 2026-11-17 | "keep the held compress, both patterns are real" (handoff 1212); "lets stop the work of legs that tire, lets leave it as infite stamina" (handoff 997); "the compress should be quite deep already, the crouch could be worked on to match the video to have a better system" (handoff 967) | Stances are held with no stamina cost. A stance's cost has to come from its own qualities. The crouch's depth is the one still open. |
| 2026-11-19 | "in the future this behavior should be player triggered because of snap and other tricks." (the handoff as on `claude/the-record`, the 2026-11-19 entry on the crouch's rail grab) | The rail grab is wanted as a player's action. |
| 2026-11-25 | "the turning is too slow for compress and croach" (2805) | The complaint is three weeks old and covers the crouch too. |
| 2026-11-27 | "compress is back to have a nudge while turning stoping the surfer to fully turn at will. This system is not correctly implemented" (4994); "I dont want a nudge in the middle of the turning" (5067) | No design may hold the turn back to buy stability. |
| 2026-11-29 | "The balance should not be inside the movement flow, instead seperate from it calculating if the user is still in a valid value" (6528); the pick "(a) Physical body" (6522) | The three-flow model. The body stays physical. |
| 2026-11-30 | "those moves are more for realism and physics help. Itself should not fix the big 'stability and agility issue'" (6726) | Drawn reactions don't count as the fix. |
| 2026-12-01 | "looks more stable, no wobble on the board fully able to Compress turn and remain on the board … next step should be make compress more agile for sharper turns" (6830) | The braced legs are liked. Agility in Compress is the next step, in Vicente's words. |
| 2026-12-01 | "it does increase but also makes it more unstable because of the quick stance change" (6986) | A quick change of stance by hand felt less stable. Bears on any quick dip and on Snap as a quick press. |
| 2026-12-02 | Rule 12: "I recommend maintaining a low, compressed athletic stance with knees bent and weight centered—and yes, keeping your legs elevated and mostly dry above the water's surface is essential for speed, stability, and control." (7425) | The way out of a turn stays low. Standing legs stay dry. |
| 2026-12-02 | "Yes, it counts" (7593); "Physics decides" (7532); "Yes, on its own" (7803, rule 13) | The run-on after the stick counts as turn. Below about 3.5 to 4 m/s a fall is physics. The rider may sink into a turn unasked. |
| 2026-12-09 | "It should be a action, like button pressing X and derives that power from the current stance. Example if in compress the suffer wont be able to generate as much forward pump and the normal stance."; "pump while surfing is a passive event … this is front pumping … its a fast move up and down on straight line and can be maped to a button" (the brief on `claude/front-pump` 9b9933f3; not in the consult log) | The front pump is the first action, and its strength follows the stance. This is the pattern rule 22 generalises. |
| 2026-12-10 | "the surfer doesnt push the board down like surfer. The surfer just moves his torso back and forth" (9358); "it should be driven by legs … right now its completely off" (9362); on the reverse dip: "turn looks much faster and stable, good direction" (9359); on the hip lead: "spins out of control" (9360) | An action has to look like the limbs doing it. The reverse dip in Compress is the one turn change Vicente has praised. |
| 2026-12-12 | "Close it (Recommended)" (12021, the Snap pivot); "Stop here (Recommended)" (12024, the first turn) | Two closed levers. |
| 2026-12-13 | Rule 20: "not just balance, the sharp turn and the work you have been doing is the priority. Balance with compress turns, speed loss. This needs to be solved and tested by you and me" (handoff rule 20) | The riding is the only priority. Closed designs come back only with new evidence and Vicente's word. |
| 2026-12-14 | "Turns hold better" (12793); "Yes, add it" (12894); "Yes, stop here" (13107) | `fastRail` is in the build. 3.9w is closed, and with it the first turn's timing and the ankle close again. |
| 2026-12-15 | "The speed is one issue related to the wave speed that provides, balance needs to be worked on. As you know compress balance and turning speed need work." (13770) | The two things this model must serve first. |

**Three things the reading changes in how these words are quoted elsewhere:**
- **"The ankle tests are closed"** is the coordinator's sentence (10988). Vicente's own answer that day was the button
  "P2 on the bench" (10986). The log treats the ankle as closed by that ruling from 2026-12-13 on, and "Yes, stop here"
  (13107 to 13114) closes it again by name.
- **P2 has no closing word from Vicente.** The log records that the question of riding it was passed over twice, and
  that P2 reopens only if Vicente brings it up (11448).
- **"3.9w's entry cue"** is not a term in the log. 3.9w is the sooner turn on top of the fast-turn hold; "Yes, stop
  here" closed it at gate 0. The later take-off cue is 3.9y, closed on its rows (the cue stays 3.6 m/s).

## 2. What was read, and the benches the numbers come from

### 2.1 Sources

| Source | Where | Read how |
| --- | --- | --- |
| Rule 22 and rules 1 to 21 | the handoff, `claude/ride-everything` | by me (rules 1 to 13, 19 to 22); a reader for the rest |
| Clip 43, read and review | `claude/video-ref-43` 3461db7a | by me, in full |
| Photos P1 to P3, review | `claude/photo-refs` 99e042c9 | by me, the review in full |
| Movement map v5 | `claude/the-record` fd01175b, `movement-map/page.html` (the `.md` and `.json` beside it are version 1) | by me: moves 2, 3, 5 and 7, and "what holds in every clip" |
| Clip 42, read and review | `claude/video-ref-42` c2d58cae | by me: parts 0, A, C and the review |
| 3.9z phases 1 and 2 | `claude/rider-water` eca685eb, README §0 to §3, §5, §9, §10; REVIEW.md, all four signed sections | by me, in full |
| The consult log (13,994 lines) | `claude/the-record` | five readers by line range (2300 to the end), one for lines 1 to 2300; I checked the quotes used here at their lines |
| How the Surfer Moves v130 | `claude/ride-everything` 2ab16c9b | a reader for the whole page; cards S and T by me |
| The 2026-11-03 Snap study and the `claude/snap-*` branches | `claude/ride-everything`, and each branch | a reader |
| The stance, Compress, crouch, grab, hand and pump branches | each branch, and `docs/research/*-study.md` | a reader |
| The code at `c885add4` | this worktree | a reader for the map; I checked the lines cited in §4 |
| The stability report | `docs/research/stability/README.md`, `baseline-full.json` | a reader; I re-ran its reader ([tools/baseline-by-stance.py](tools/baseline-by-stance.py)) |
| The saved rows | `<scratch>/39x/runs/on` | I re-ran [tools/straight-by-stance.py](tools/straight-by-stance.py) |

The readers' notes are in scratch and are not committed. Where a number below comes from a reader's summary of a
branch report that I did not open myself, §12 says so.

### 2.2 The benches

Every [M] below names one of these. All are bots on the Canyon, Big waves, the new rider, unless said. "Vicente's way"
(the drive `hisway`) is Compress held from 0.2 s after the stand with forward trim until the board moves. tS is seconds
after the stand. Speeds are through the water unless said. Leans are from the world's vertical, positive into the turn.

| Code | Input | Sample | Time and frame |
| --- | --- | --- | --- |
| **S** | 3.9x's rows: `?barBreak=vb`, the ride address with `fastRail=on`, at today's game. Drives `hisway`, `compress:straight`, `none:straight` | seeds 1 to 20, 109 stands a drive | rides of 8 s; falls by 3.9z's classes (take-off before 2 s; stall, the 2 to 8 s run-out under 6 m/s; balance) |
| **C** | 3.9w's `on` rows: the same address. Drives `hisway`, `hisway:climb`, `hisway:climb1` | seeds 1 to 5, 30 stands a drive | as S; the climb drives turn up the face and back down |
| **T1, T2** | 3.9v phase 2's `on` rows: the same address. Drives `hisway:left`, `:right` (and `:rev`, `:revR` on T1). Full lock for 1 s (T1) or 2 s (T2) | seeds 1 to 5, 30 stands a drive | the 1.5 s after the lock; heading from the board, lean and rail in degrees in the turn's sense |
| **B** | The stability baseline, `baseline-full.json`, created 2026-12-02. Its address is **not** the ride address: `cueLater=on`, `plantFloor=6`, `legTwist=braced`, with `deepen=on`, and without the dry legs, `flows`, `frontPump`, `reverseDip`, `climbUnder` or `fastRail`. The sea is the one before `vb` | seeds 1 to 3, 36 steered rides a stance (12 of each end as wave falls), 18 rides Vicente's way | 5 s rides; the stance held from +0.2 s; full lock from tS 1.0 for 1.0 s; course is the ground track toward the steer |
| **B38** | 3.8b to 3.8d's bench: the braced legs, the sea before `vb` | seeds 1 to 3, 36 turns a stance | full stick tS 1.0 to 2.0 (the "1 s turn") or 1.0 to 3.0 (the "long turn"); heading by tS 2.5 or 3.0 |
| **J** | 3.9j's bench: `vb`, the braced and dry legs | seeds 1 to 3, 36 turns a stance | course change by tS 2 |
| **HL** | 3.9q phase 1's held line: boards placed at 50° and 60° off the fall line, Vicente's address of 2026-12-10 | 44 bots a cell | 3 s from the placement |
| **RB** | 3.9q phase 2's turn and reverse (`rb1`): a reversal at tS 2.0 | 38 rides a stance | balance falls by tS 5 |
| **F** | 3.9r's flat-water probe: full stick, `hisway`, at 7.0, 9.4 and 11.4 m/s | medians of 4 cells | heading at +0.5 and +1.0 s after the press |
| **O** | The old ride build of 2026-11-24 to 27 (before the braced legs), `deepen=on` | 36 steered stands a stance | full stick tS 1.0 to 2.0; course twin-subtracted |
| **P** | 3.9o and 3.9p's pump benches: `vb`, Vicente's address | 15 rides a stance, seeds 1 to 3 | per press, and net speed at tS 5.0 |

**Two cautions that apply to every table below.**
- **The ride address has full-stick rows for Compress only.** Normal, the crouch and Snap were driven on B, B38, J, O,
  RB and F, which are older builds, other seas or flat water. No bench has all four stances on today's game. §11 makes
  that the first step.
- **"Crouch" on every bench is the 0.45 m tuck,** because `deepen=on` is in Vicente's address and the benches drive the
  crouch at full input (AR:6354, AR:1195 to 1205). The 0.195 m crouch has no rows anywhere.

## 3. The prior rounds

What each round tried, what it measured, and what Vicente said. "Old rider" is the rider before `?rider=new` (a point
mass carried on one leg, with rotors and Compress's set pulls); its numbers are not today's. A round "in the build" has
its code in `src` at `c885add4`; "in the address" means Vicente rides with it on.

### 3.1 The stances: normal, crouch, Compress

| Round | Rider, state today | Tried | Measured | Verdict, and Vicente's words |
| --- | --- | --- | --- | --- |
| `claude/stances`, 2026-09-27 | old; in the build | The crouch kept (Shift, LT); Compress added (Space, RT) | [M] still water, 7 m/s, 1.2 s, one run a cell: standing turned 75°, the crouch 69°, Compress 62 to 64° | "Compress turns less than the crouch" (the round's own finding). Vicente: the crouch "works as I want"; "confirm, go ahead with the plan" |
| `claude/compress-ladder`, 2026-09-30 | old; in the build, acts on the old rider only | Crouch 0.195 m, Compress 0.30 m; a set pull, `COMPRESS_PULL` 0.5 (AR:831) | [M] by physics every stance turned 90° in about 1.45 s; with the pull, 90° in 1.0 s, keeping 0.6 of the speed | Called "a gameplay assist" in the round. Vicente: "all recommended, go ahead". **The new rider does not get it:** `compressAssist` returns at once (AR:6049), under rule 2 |
| `claude/compress-exit`, 2026-10-29 | old; in the build | The legs rise out of Compress no faster than g·√(m/k) | [M] riding stance 0.72 s after letting go, tall 0.87 to 1.35 s | Merged |
| `claude/compress-drag-ledger`, 2026-11-10 | old; docs | Where a compressed turn's drag goes | [M] 0.54 g in all: hull 0.27, wet legs 0.22 (41 %) | The origin of rule 12 |
| Rulings 29p to 29v, 2026-11-13 | new, first rides | A Compress that is stable because it leans slowly (29p); a visible counter-steer (29u) | — | **Ridden and rejected.** "Now its too stiff barely turn in compress."; "the body ajusts as the turn happens compensating to the opposite side." |
| 3.2q, 2026-11-14 | new | The lean follows the felt vertical | — | **Ridden and rejected:** "the compress is still to slow and barely turns now, if turn a bit falls immediately" (5188). 3.6j rebuilt it by mistake |
| `claude/rider-stance-depth` (3.3e), 2026-11-15 | both; docs | How deep real surfers stand | [M] the peak turn rate falls as the rider crouches: 6 of 6 cells old rider, 5 of 6 new | "deeper is the wrong axis" (the round) |
| Rulings A to E, 2026-11-17 | new | The stance ladder against footage; legs that tire; a dip in place of held Compress | [C] hip height as a share of straight legs: tall 89 %, crouch (0.195 m) 66 %, Compress 55 %, tuck 38 % | All four stances stay. "keep the held compress, both patterns are real". Stamina dropped: "leave it as infite stamina" |
| 3.5b, 2026-11-17 | new; `?deepen=on` in the address | The tuck (0.45 m) reachable anywhere on the crouch key | [M] the last 0.15 m takes 0.45 to 0.52 s | "keep the row" (handoff) |
| `claude/analog-compress`, 2026-11-19 | in the build | The pad's triggers ask by travel | — | In the build. Vicente could not feel it |
| 3.6b, 2026-11-25 | new; in the build, off | `?leanPace=stance` (lean in faster when lower); `?turnGains=firm` | [M, O] `leanPace`: 51 report regressions, the tuck falls 33 of 36 inside the steer | Neither passes. Never ridden |
| 3.6c to 3.6g, 2026-11-25/26 | new | Why the deep stances wobble | [M, O] straight-ride yaw swing 3.21 × tall's in Compress, 1.92 × in the tuck (12 matched waves): the balance loop's own 2.5 to 3 Hz mode | Diagnosis only |
| 3.6h, 2026-11-26 | new; in the build, off | `?wobbleNotch` (a filter on the ankle), `?pushAnkle`, `?pushTwist` | [M, O] with the notch, 32 of 47 deep turn falls remain; 13 regressions | **Ridden, not accepted:** "it still seems to have the same problem. Maybe less wobble. But the surfer still falls on turn" (4653) |
| 3.6i (`c3x`), 2026-11-27 | new; in the build, off | `?turnAim=board`, `?turnPlan`, `?notchScope` | [M, O] falls during the steer 29 → 1 of 80, after it 18 → 25; 1.77° less course at +1.0 s | **Ridden and rejected:** "the balance of compress has improved but not crouch. compress is back to have a nudge while turning stoping the surfer to fully turn at will. This system is not correctly implemented" (4994) |
| 3.6j, 2026-11-27 | new; `?turnFirst` in the build, off | The feet tilt the board, the lean follows | [M] without the aim the board turns 16 to 55° less | Nothing passes. It rebuilt 3.2q. "I dont want a nudge in the middle of the turning" (5067) |
| 3.6l, 2026-11-28 | never built | A faster lean-in on the balance's model | [M] its gate: 0 of 24; every faster lever swings the board the wrong way first | Stopped at the gate. It found the September lean-in studies late |
| 3.6t, u, w, 2026-11-29 | new; in the build, off | `?deepPicture`, `?slipShare`, `?slipEnd` | [M] arm B: Compress +26.5°, the tuck +13.2° of turn, but 17 regressions | **Ridden, not adopted:** "I was able to turn but not shaply if sharply the board slides from the feet."; "seems to be more stable, board does seem to drift but the surfer falls." (6696) |
| 3.6x to 3.7c, 2026-11-29/30 | probes | A planned turn; a chooser; a learned reflex | [M] with the wave's future known, Compress lasts on 6 of 6 falling cases and turns 40 to 72°; one shared plan fails; 3.7b got 0 falls by refusing the turn (−10.4°) | "the body can make the turn; one fixed plan cannot" (the round). No chooser passed |
| 3.6z, the three-flow rider, 2026-11-29 | new; `?flows=three` in the address | The balance as a judge only; drawn reactions (arms, a hand to the water, a brace); a planner with an empty library | [M] the physics is the same frame for frame with it on and off | "(a) Physical body". Rode it: "some stability less sharp turn, can stand if the turn is not that sharp" (6698) |
| 3.8a, the braced legs, 2026-11-30 | new; `?legTwist=braced` in the address | Passive stiffness on the hips' twist, more when lower | [M, B38] balance falls tall / Compress / tuck 15 / 19 / 20 → 13 / 9 / 6 of 36 | **Ridden and liked** (6830). "Yes, braced is normal" (2026-12-02) |
| 3.8b, 2026-12-01 | new; in the build, off | `?twistPicture`: the balance designed for the braced twist | [M, B38] Compress +5.05° of turn; falls 14 / 11 / 10 | No design passes. Rode D1: "its improving now the posture looks good, the turn is still quite slow" (6958) |
| 3.8c, 2026-12-01 | new; in the build, off | `?ankleLever`: the ankle spring scaled with leg length | [M, B38] `on`: falls 10 / 6 / 4, no faster; `body`: +6 to 8°, falls 15 / 11 / 15 | No arm passes. Found the cause of the slow deep turn (§4.3) |
| 3.8d, 2026-12-01 | new; in the build, off | `?leanMetres`: ask the deep stances for tall's moment | [M, B38] Compress +3.7° with 10 falls, or +10.6° with 13; the tuck 14 against 6 | No arm passes. On a dip by hand: "it does increase but also makes it more unstable because of the quick stance change" (6986) |
| 3.8e, 3.8g, 2026-12-02 | new | `rollEdge`: ease the lean when the board is far over | [M, B38] the board answers the lean 0.2 to 0.25 s late; 7 Compress falls against 9, but −16.6° of turn on the rides it saves | No arm passes |
| 3.8h, 3.8i, 2026-12-02 | new | The slow end after a long turn | [M] the board crawls on the flat; before the dry legs the tuck's legs met 215 N of water, Compress 40 N | "Yes, he should" stay up; then "Physics decides" (7532); the line is 3.5 to 4 m/s |
| 3.8j, the dry legs, 2026-12-02 | new; `?deckHollow=dry` in the address | An air path so standing legs stay dry while the board planes | [M, B38] the tuck's water 215 → 0.5 N; +0.2 to +1.3 m/s; turn +0.09°; falls 88 against 92; loses 2 crouch rides | Rule 12. "The dry legs looks good. but the agility turn still an issue." (7710). "Yes, make them normal" (2026-12-04) |
| 3.8k, 2026-12-02 | removed | `hipsRelease`: drop the hips' twist at the release | [M, B38] Compress falls 9 → 7, turn −1.88° | Dropped at "Yes, it counts" (7593) |
| 3.8m, 2026-12-02 | removed | `railWet`: a softer righting of a tilted board | [M, B38] +6.3 to +17° of turn; falls 13 / 11 / 13 against 13 / 9 / 6 | Fails. Rode it: "could not notice a difference" (7871) |
| 3.8n, 3.8q, 2026-12-03 | new; `?turnDip=on` in the build, off | Rule 13's dip into each turn | [M, B38] let-go dip: Compress 5 falls, +2.0°; full sink: 7 falls, −7.0°; half sink: tall 7, Compress 6, −0.85°; the low comes with the board flat | Nothing passes |
| 3.8o to 3.8t, 2026-12-03 | new; `?reverseDip=sink-pace-compress` in the address | At a stick reversal in Compress: a half-rung sink (0.30 → 0.375 m) and twice the lean's pace | [M, B38 with dry legs] +15 to 21° the new way at +1 s, no ride lost; standing tall it triples falls (2 → 6), so it is Compress only. [M, J] turns back 0.3 s sooner; 3 rides lost, 2 gained | In the address. **Ridden and praised:** "turn looks much faster and stable, good direction" (9359) |
| 3.8u, 3.8v, 2026-12-03 | new; `?entryPace` in the build, off | Twice the lean's pace at a Compress turn's start | [M] braced: +3.3 to 4.3°, 7 falls against 9; dry: 10 against 8; [M, J] +10°, 19 against 18, falls 7 to 14 sooner | Nearly passes on braced, fails on dry |
| 3.8x to 3.9e, 2026-12-03/04 | new; `?stanceFwd`, `?carveRelease`, `?exitEarly` in the build, off | Weight forward in a carve; back at the release; an early exit | [M] the rider stands 0.21 to 0.25 m behind the board's middle; forward: +5.6° of turn, Compress falls 15 against 9, 19 rides lost | All fail at the exit. "the surfer positioning is still not realistic" (8387) |
| 3.9f, 2026-12-04 | measurement | The speed budget | [M] held straight, Compress costs nothing: +0.10 m/s against tall, 13 pairs | Accepted |
| 3.9l, 2026-12-09 | new; `?hipLead` in the build, off | A hip throw at the turn's start | [M] the fins flick the board the wrong way; Compress falls 21 against 18 | Closed. Rode it: "spins out of control" (9360) |
| 3.9q, phases 1 to 22, 2026-12-10/11 | new; `?upTurn` and `?facePicture` on `claude/held-line` only | Speed out of turns: the first up turn, the held line, the ankle, P2 | [M] first up turns pressed at 10.72 m/s or more fall 20 of 21, slower ones 1 of 21 (Compress only, 42 turns, seeds 1 to 5); every balance-side fix gave fewer first-turn falls, a slower turn, and saved rides that stall by 8 s | No arm passes. Nothing from it was ridden. The ankle tests ended; P2 stays off (§8) |
| 3.9v, 2026-12-13/14 | new; `?fastRail=on` in the address | The balance's rail picture from measured rows above 11.0 m/s | [M] sharp-turn falls at speed 44 → 13 of 180; the full report: 4 regressions (2 tall, 2 Snap, 0 Compress), 20 improvements; quick turns at 11.0 to 11.5 m/s come round 19.6° in place of 30.0° a second after the exit | **Ridden and accepted:** "Turns hold better"; "Yes, add it" |
| 3.9w, 2026-12-14 | probe | A sooner turn on top of the hold | [M] gate 0: the probe's own control fails | "Yes, stop here" (13107) |
| 3.9x, 3.9y, 2026-12-14 | measurement; probe | Falls just after a slow stand; a later take-off cue | [M, S] straight rides: 22 to 23 take-off falls and 72 to 74 stalls of 109, in every drive | The cue stays 3.6 m/s |
| 3.9z, phases 1 and 2, 2026-12-15 | measurement | Where the balance with Compress fails; the turn at full stick | §4 | Accepted by the coordinator and the orchestration |

### 3.2 Snap

Every round before 2026-11-13 ran on the old rider, on still water, a fixed 15° plane or an analytic face, mostly one run
a cell. Vicente on 2026-11-16: "The snap position showed that the physics behind it were not valid ... we need a new
system to make the game work with all skills" (handoff).

| Round | Rider, state today | Tried | Measured | Verdict, and Vicente's words |
| --- | --- | --- | --- | --- |
| R1 `claude/snap-stance`, 2026-11-03 | old; Q and RB held | Snap as a held stance: weight 85/15 on the back foot, the upper body back, legs 0.15 m, a twist, a lean for a 2.2 m radius | [M] a 150° climb in 1.07 s, peak 295 to 324°/s; speed kept 0.55 at 0.8 s; a stall-spin | **Ridden and rejected:** "doesn't even turn or move deeply. just stays standing and the board moves by itself. The rider falls after". Vicente's words making it "the fourth stance" are not recorded verbatim; the nearest are "stop all work, continue with only snap stance" and "the rider should load itself ready for the movement like the other stances" |
| R2 `claude/snap-load`, 2026-11-04 | old; today's default Snap | Legs to Compress's 0.30 m; hips over the back foot; shoulders aimed at the turn's end | [M] flat, 7 m/s: 44° by 0.8 s, peak 123°/s; falls 3 of 12 (was 10 of 12) | Merged. Paraphrase only: the balance and the release are better, "but no stance turns sharply enough to break the top of the wave" |
| R3 `claude/snap-body-yaw`, 2026-11-05 | old; branch only | The board pivots under a body with its own heading | [M] breaks 33 tuned tests | Dropped by Vicente, "not offered again" |
| R5 `claude/snap-quick`, 2026-11-05 | old; default | Faster shoulders and weight shift | [M] shoulders 0.45 → 0.35 s; faster still cut the turn | Default. Vicente had asked why it took "almost a second" |
| R6 `claude/snap-fan`, 2026-11-05 | old | Nine physical levers for a sharper pivot | [M] "the limit is the rider's lean, not the board's ability to pivot"; a stamp gives 130° at 305°/s keeping 0.07 of the speed | Not built. **"If the sharper pivot can't be had without falls, don't force it."** |
| R7 `claude/snap-lean`, 2026-11-05 | old; `?snapPivot=lean`, off | Snap asks up to 70° of lean | [M] flat: 93° by 1 s at 236°/s against 50°; falls 7 of 12 | Opt-in. **Ridden, liked for the turn down:** "I can do a full turn down the wave and then continue surfing."; "The surfer doesn't move the arms and doesn't lower the center of gravity so much." |
| R8, R9, 2026-11-08 | old; default / off | Weight back to the middle on release; `?snapDepth=deep` | [M] deep: falls 2 → 5 of 12 | "snap gets stuck in snap stance" fixed. Deep "did not earn the default" |
| R10 `claude/snap-stamp`, 2026-11-08 | old; `?snapStamp=on`, off | At full stick after 0.3 s: the weight 0.15 m past the hips for 0.25 s, then back | [M] static climbs: 90° in 0.93 s against 1.45 s, speed kept 0.22 to 0.38; moving faces fall 5 of 5 | Opt-in. "I turn my stick all the way and the turn is still not narrow or fast."; "I need someone to have the ability to turn less or very sharply with snap." |
| R11 `claude/snap-upturn`, 2026-11-08 | old; default | Snap turning up the face asks 50°, not 70° | [M] before: falls at 1.40 to 1.58 s | Merged. "I can't turn UP the wave ... I can only turn down. The surfer gets confused and falls." |
| R13 `claude/rider-agile`, 2026-11-09 | old; `?agile=on`, off | The feet's yaw couple and trunk rotors in the stamp's place | [M] peak 144 to 178°/s; fails its bars | "A yaw rate over 200°/s here is a skid, and the rider cannot stand on a skid" (the round) |
| R14, R15, 2026-11-10 | old; `?snapLegs`, `?snapCross`, off | Legs extend as the board comes round; the weight waits for the body to cross | [M] falls 21 → 22 of 24; 47 of 48 | Opt-in. Not ridden |
| 3.9r, the fast snap, 2026-12-11 | **new**; probe | Today's Snap measured | [M, F] heading at +0.5 s 1.1 / 0.7 / −0.4°; at +1.0 s 19 to 24 / 13 to 14 / 8 to 12°, at 7.0 / 9.4 / 11.4 m/s. The plain Compress carve: 18.9 / 10.3 / 7.5°. Clip 41's snap is about 90° in 0.5 s | "today's Snap is a banked carve". Vicente: "Fast snap", "Snap first", then "Design a pivot" |
| 3.9s, the pivot, 2026-12-11/12 | **new**; design and probes | E: a lean made on time and caught. D70: a quarter turn. D30: a drift of the stick × 30° | [M] no arm passes 3.9° at +0.5 s against 45° asked; D70: the legs slide the tail 11 to 14° of 70°, and 24 of 24 fall; E-a: on course in 1.88 s against 2.20 s, but 28 of 36 fall within 2 s of the release against 20, and 113 of 117 on the face against 78. D30 never ran | **"Close it"** (the pivot); **"Stop here"** (the first turn) |

### 3.3 The actions

| Round | Rider, state today | Tried | Measured | Verdict, and Vicente's words |
| --- | --- | --- | --- | --- |
| The hand drag, 2026-09-26 (58396bff) | old; in the build, key E and LB | A hand in the face that drags, to stall | [M] "A crouched rider beside a wall of water slows by 0.5–4 m/s² more than without it, turning toward it" | In the build. Surf School lesson 6's pass: the hand held 1 s, speed down 1 m/s, the crest 2 m closer |
| The gameplay spec, 2026-09-26 | spec | "Rail grab (Q) adds a hand contact that lowers the centre of mass and adds roll authority. Hand drag (E) holds a line." | — | Agreed with Vicente. Q later went to Snap. The tube move is still backlog |
| The drawn tube grab, 2026-10-22 | drawn body; in the build | The trailing hand drawn on the rail in the tube pose (RIG:1589) | — | "Drawn only: the physics' hand is not moved." |
| `claude/rider-grab`, stage 2a, 2026-11-09 | old; **not merged** | Snap with the hand button: a hand on the rail as a third contact that can pull, grip 450 N [L] | [M] one run a cell, a fixed 15° plane: the hand holds 0.55 to 0.65 s after the press; peaks 147 to 316°/s; falls 1 of 4 each side (0 of 4 without) | "The bars are not met."; "the board spins out, it does not pivot" (the builder). No ride recorded |
| Vicente on the grab, 2026-11-19 | — | — | — | The crouch's rail grab is liked, and: "in the future this behavior should be player triggered because of snap and other tricks." |
| 3.5i, 2026-11-18 | new; measurement | The hand's force on 72 Canyon rides | [M] with the hand key held, a loaded hand in 0 of 18 and 1 of 18 runs; without it, Compress's own reach gives 12 of 24. The key's wave-side test passes on 0.39 % of substeps. The hand carries a median 2.66 N | "a plain defect, it is the owner's to rule on" (the round). No ruling found. The code is unchanged (AR:8103 to 8118) |
| Row 19, 2026-11-18 | new; not built | A hand in the water yaws the board and pushes the body, and can't roll or pitch either | [C] at a loaded hand the missing moment would be 180 to 260 N·m, 2.5 to 3.6 × the ankle's | Shelved: "it becomes live the moment anyone builds a real hand-drag" |
| The save window, 2026-11-18 | new; not merged | A palm on the deck as a recovery | [M] 90 of 90 still fall; the palm adds at most 0.102 m of support against a 1.100 m escape. The deck is within the arm's reach on 0 of 2,481 tall frames, 59.7 % of the tuck's and 1.0 % of Compress's | Does not save the rider. Waits for Vicente's word |
| `claude/pump-rate`, 2026-11-18 | new; measurement | How fast the leg can pump | [M] at a 0.22 s half-cycle the leg carries 40 % of the crouch rung | — |
| 3.9o, the front pump, 2026-12-09/10 | new; `?frontPump=on` in the build, off | L3 or F: 0.25 s down, 0.25 s up, a set push of 0.3 m/s × the stance's share (normal 1, crouch 0.65, Compress 0.35, Snap 0), whole below 6 m/s, gone by 10 | [M, P] with the leg drop, rides lost: normal 8, pumping crouch 3, Compress 0 of 15; the push alone loses none and gives +0.19 to +0.21 m/s a press | **Ridden, look rejected** (9358, 9362) |
| 3.9p, the leg-driven pump, 2026-12-10 | new; `?frontPump=legs` in the address | One press: a dip of 0.05 m × the stance's room (normal 1, pumping crouch 0.57, Compress 0.33, tuck and Snap 0) over 0.6 s, behind a gate | [M, P] 0 rides lost; the reserve drops more than 0.10 on 14 / 11 / 2 of 15; no net speed (−0.069 m/s, normal); the nose rises 4.25° a press | In the address at "Ride legs version". **No ride verdict recorded.** Vicente's four questions (depth, tempo, nose down or the whole board, right after the stand) were never answered |
| 3.9q phases 16 and 17, 2026-12-11 | probe | A 20° bank held by an outside hand (about 36 to 41 N·m), then the same with its reaction on the rider | [M] the outside hand: 9.4 to 9.6 m/s held from 2 to 8 s, falls 0 / 1 / 10 of 15 within 2 / 4 / 8 s, all 10 at the crest. With the whole reaction on the body: all fall by 1.0 s | "The balance is not told about the moment, so it treats the reaction as a push to undo" (the round). This is the nearest measurement to a hand that rolls the board (§6.2) |

### 3.4 Ridden and rejected, or closed: not to be rebuilt

- A Compress that is stable because it leans slowly, or that holds the turn back: 29p, 3.2q, `c3x`, 3.6j ("nudge").
- A visible counter-steer (29u).
- A filter on the deep stances' swing (3.6h's notch).
- The calm entry and slip share (3.6u's B and C).
- A stamina cost for holding a stance.
- Held Compress replaced by a dip.
- A quick stance change by hand as the way to turn (the R2 dip).
- A quarter-turn pivot under Snap (R1, the stamp, agile, 3.9s's D70), and body yaw (R3).
- The hip throw (3.9l).
- A push-only front pump that sways the torso (3.9o).
- The September lean-in list (old rider): a rate feed-forward of the lean-in, lower rate gains, rail-first, a
  braking-curve lean-in.

## 4. Today's game: the qualities and the actions, with the evidence found

### 4.1 What a stance is in the code

**With no address the game runs the old rider.** Everything Vicente rides comes from the address: `rider=new`,
`feltFrame=deck`, `riderBody=two`, `stanceReach=keep`, `deepen=on`, `cueLater=on`, `plantFloor=6`, `flows=three`,
`legTwist=braced`, `deckHollow=dry`, `frontPump=legs`, `reverseDip=sink-pace-compress`, `climbUnder=on`
(`docs/research/stability/carve-falls/BRIEF.md:27`) and `fastRail=on` since 2026-12-14 (consult log 12897).

**The keys** (BD:43 to 97):

| | Keyboard | Pad | Kind |
| --- | --- | --- | --- |
| Crouch | Shift | L2 (button 6) | hold; the trigger's travel is the amount |
| Compress | Space | R2 (7) | hold; the trigger's travel is the amount |
| Snap | Q | R1 (5) | hold; a button, so full at once |
| Hand | E | L1 (4), L4 | hold |
| Front pump | F | L3 (10) | one press; does nothing without `?frontPump` |

Snap wins over the other two (AR:3736 to 3753). The crouch with Compress takes the deeper. No key, input or code holds
the rail.

**A stance is one physical variable, the legs' depth** (`prepareLeg`, AR:6327), plus three aims under Snap. Nothing in
the chain from the stick to the lean reads the stance.

| | Normal | Crouch | Compress | Snap |
| --- | --- | --- | --- | --- |
| Legs' depth below the riding stance [C] (AR:1174 to 1176, 1195 to 1205) | 0 | 0.117 m at 0.6 of the trigger; **0.45 m at full** (`deepen=on`); 0.195 m at full without it | 0.30 m | 0.30 m |
| Height of the centre of mass over the feet | 0.842 m [M, S, tS 1 to 3 s, 10,602 frames] | 0.40 m at the tuck, 0.65 m at 0.195 m [C, `STANCE_TABLE`, PB:596] | 0.545 m [M, S, 10,718 frames] | as Compress [C] |
| Knee travel left for the balance (HB:162 to 165) [C] | 0.30 m | 0 at the tuck; 0.15 m at 0.195 m | 0.05 m | 0.05 m |
| Knees' strength left (`kneeStrength`, SB:118) [C] | 3.0 body weights | 1.9 at the tuck; 2.25 at 0.195 m | 2.1 | 2.1 |
| Legs' passive twist stiffness, braced [C] (PB:641 to 668) | +11.6 N·m/rad | +88.9 at the tuck | +35.3 | as Compress |
| Front pump's room (FP:131) [C] | 1.0 | 0 at the tuck; 0.57 at 0.195 m | 0.33 | 0 |
| Lean asked at full stick (`RAIL_RANGE`, AR:609) | 50° | 50° | 50° | 50° |
| The lean's pace (`LEAN_IN_RATE`, AR:742) | 1.4 rad/s | 1.4 | 1.4; twice that at a reversal (`reverseDip`) | 1.4 |
| The speed cap's radius (AR:630, AR:1057) | 4.5 m | 4.5 m | 4.5 m | 2.2 m |
| Where the feet press | the trim | the trim | the trim | 0.7 of the half-stance toward the back foot (`SNAP_PRESSURE`, AR:1052) |
| The twist asked | by the balance | by the balance | by the balance | wound up to 45° toward the turn's end (AR:6017) |

- **The old Compress's turn aid does not act.** `compressAssist` returns at once for the new rider (AR:6049).
- **Getting in and out** [C, from the limits; not measured on today's game]: the legs go down at most 1.5 m/s and
  6 m/s² (more under load); they rise out of Compress or Snap at most 0.59 m/s, so 0.30 m takes at least about 0.5 s,
  then settle over 0.5 s. Keys ramp over 0.2 s; the triggers pass their travel straight through.
  [M, O] 3.6c measured about 0.4 to 0.6 s to leave Compress, with the balance in its Compress setting until the legs
  are up.
- **The balance reserve** (the bar) is the least of the capture point's margin, 1 − the grip used and 1 − the knees
  used, and with `flows=three` the posture and flight margins too (AR:4052 to 4062). The bar is red below 0.3
  (`src/ui/RideHud.ts:142`).

### 4.2 The qualities, by stance, as measured

Rows marked "ride address" are today's game. The others are older benches (§2.2) and are there because nothing newer
exists for that stance.

| Quality | Normal | Crouch (the 0.45 m tuck) | Compress | Snap (held) |
| --- | --- | --- | --- | --- |
| **Reserve held straight,** median, ride address [M, S, tS 1 to 3 s, all standing frames pooled] | 0.649 (the knees' term 0.652; the margin 0.871) | not measured | 0.497 (the knees' term 0.499; the margin 0.921) | not measured |
| **Balance falls held straight,** ride address [M, S, 8 s] | 1 of 109 | not measured | 0 of 109 (`hisway`), 0 of 109 (`compress:straight`) | not measured |
| Take-off falls and stalls, same rides [M, S] | 22 and 74 of 109 | not measured | 23 and 72 (`compress:straight`); 22 and 74 (`hisway`) | not measured |
| **Balance falls, 1 s full lock,** older bench [M, B, 5 s, 36 rides] | 13 | 6 | 9 | 23 (none lasts) |
| Balance falls, 1 s full lock, ride address [M, T1, 30 stands a drive] | not measured | not measured | 1 / 0 / 2 / 1 on the four drives | not measured |
| **Balance falls, 2 s full lock,** ride address [M, T2, 30 stands a drive] | not measured | not measured | 11 (left), 7 (right) | not measured |
| Balance falls, the long turn, older bench [M, B38, 36 rides] | 20 | 18 | 20 | — |
| **Balance falls on the climbs,** ride address [M, C, 30 stands a drive] | not measured | not measured | 12 and 12 | not measured |
| Balance falls on a held line at 50° / 60° [M, HL, 44 bots, 3 s] | 33 / 43 | — | 14 / 18 | — |
| Balance falls, turn and reverse [M, RB, 38 rides, by tS 5] | 19 | 16 | 18 | 28 |
| **Heading 1.5 s after full lock,** ride address [M, T1 and T2, 26 to 27 turns a drive] | not measured | not measured | 16 to 22° by drive (the builder's medians: 21.9, 16.7, 20.7, 16.4°); 17.8 to 22.3° in the coordinator's recount | not measured |
| Peak rate, ride address [M, T1 and T2] | not measured | not measured | 38 to 45°/s by drive (the builder's medians); 42 to 56°/s in the coordinator's recount | not measured |
| **Lean at +1 s** of 50° asked; rail, ride address [M, T2, 54 turns] | not measured | not measured | 24.7°; rail 18.7°; the body about 8° over the deck | not measured |
| Course at +1.0 s; peak yaw, older bench [M, B, medians] | 9.2°; 75°/s | 4.4°; 41°/s | 4.9°; 46°/s | 9.5°; 96°/s |
| Heading by tS 2.5, 1 s turn [M, B38] | 36.4° | 15.1° | 17.4° | — |
| Heading by tS 3.0, long turn [M, B38] | 58.9° | 21.7° | 35.0° | — |
| Course change by tS 2 [M, J] | 9.6 to 10.2° | 4.1 to 4.5° | 4.8 to 6.0° | — |
| At the turn's end [M, B38, tS 1.75 to 2.0]: body bank / rail / roll moment on the board / yaw rate | 27.3° / 25.4° / 68.5 N·m / 55.3°/s | 20.9° / 14.2° / 52.2 N·m / 19.6°/s | 21.9° / 15.2° / 55.2 N·m / 22.6°/s | — |
| Knee drop into the turn [M, B38] | 0.27 m | 0 | 0.03 m | — |
| Heading on flat water at +1.0 s, at 7.0 / 9.4 / 11.4 m/s [M, F] | — | — | 18.9 / 10.3 / 7.5° | 19 to 24 / 13 to 14 / 8 to 12° |
| **Speed held straight,** median, ride address [M, S, tS 1 to 3 s] | 10.23 m/s | not measured | 10.28 m/s | not measured |
| **Speed through the turn,** ride address [M, T1 and T2, lock → +1.5 s] | not measured | not measured | 8.6 → 9.6 to 9.9 m/s through the water; 10.2 → 9.7 to 10.1 over the ground | not measured |
| **Water on the legs, held straight,** ride address [M, S, tS 1 to 3 s] | 0 N at the median and at the 90th percentile | not measured | 0 N at the median and at the 90th percentile | not measured |
| Legs wet in the run-out, paired waves, ride address [M, S, 23,625 steps] | 5 % of steps, 42 to 45 N when wet | not measured | 14 % of steps, 82 to 84 N when wet; the stalls are the same in number | not measured |
| Lowest reserve on rides that last [M, B, median] | 0.16 | 0.05 | 0.34 | none lasts |

### 4.3 Does Compress raise stability and the turn angle today?

Vicente's example is "compress increases stability and turn angle".

**Stability: yes in hard turns, no difference held straight.**
- Held straight on the ride address, neither stance loses its balance: 0 of 109 with Compress, 1 of 109 without
  [M, S]. Compress changes neither the take-off falls nor the stalls.
- In hard turns Compress falls less than standing tall wherever both were driven: 9 against 13 of 36 on the 1 s turn
  [M, B], and 14 and 18 against 33 and 43 of 44 on the held line [M, HL]. On the long turn all three stances fall about
  20 of 36 [M, B38].
- This became true with the braced legs. Before them the order was the other way: 15 / 19 / 20 (tall / Compress / tuck)
  [M, B38 before 3.8a].
- The bar reads lower in Compress held straight, 0.50 against 0.65 [M, S], because the knees' term sets it and the
  knees have less strength left when bent (SB:118). The margin term, the one that ends rides, is higher in Compress,
  0.92 against 0.87.
- Today's Compress still fails in the hard turns at speed: 12 of 30 on each climb drive, and 11 and 7 of 30 with full
  lock held 2 s [M, C and T2]. The falls go into the turn (38 of 46). On the climbs the board does not slide out; the
  body swings in ahead of a board that turns too slowly. The failing up turns start faster (11.3 against 10.3 m/s) and
  lean less (3.9z phase 2 and its reviews).

**The turn angle: no. Compress turns about half as far as standing tall for the same stick.**
- Course at +1.0 s 4.9° against 9.2°, peak yaw 46 against 75°/s [M, B]. Heading by tS 2.5 17.4° against 36.4°
  [M, B38]. Course by tS 2 4.8 to 6.0° against 9.6 to 10.2° [M, J].
- Deeper has never turned sharper by physics in any measurement in the record: 2026-09-27 and 09-30 (old rider),
  2026-11-15 (both riders), 3.8b to 3.8d and 3.9j (new rider). The old Compress's sharp turn was the set pull, which the
  new rider does not get.
- **The measured cause** (3.8c, [M, B38]): the stick asks every stance for the same lean angle. From a lower body the
  same angle puts the weight 1 to 3 cm less far in, so the push that rolls the board is 4 to 16 N·m short of tall's in
  Compress and 9 to 21 N·m short in the tuck. The board steps onto its rail near 55 to 60 N·m. Standing tall also drops
  0.27 m at the knees into the turn, which presses the board over; Compress has 0.03 to 0.05 m left, the tuck none.
- Every lever that made the low stances turn more also added falls after the release: 3.6u, 3.8b, 3.8c's `body` arm,
  3.8d, 3.8m, 3.8u and v, 3.9b. How the Surfer Moves puts it: "The board must leave its rail when you let go, and it
  does not."

So of the two halves of Vicente's example, the game has the first in hard turns and the opposite of the second.

### 4.4 The actions as built, and the footage found for each

| Action | In the game today | Footage found (clip, time) | Not found |
| --- | --- | --- | --- |
| **The hand in the wave** | Key E or L1, held. The upper body bends to the side where the water stands higher, and the hand drags where it meets water: C_d·A 1.1 × 0.013 m² × the wet share (`STANDING_HAND_DRAG`, AR:1365), capped at 0.4 body weights (`HAND_FORCE_LIMIT`, AR:210), on a 0.7 m arm (AR:1363). The drag acts on the body; only its yaw moment reaches the board. **The key rarely finds water:** its wave-side test passed on 0.39 % of substeps, and holding it turns off Compress's own reach [M, 3.5i, 72 rides]. Without the key, Compress at a 10° bank touches the inside hand to the water, at most 0.03 m under (`REACH_FROM`, AR:1381; `REACH_DIP`, AR:1390). `flows=three` draws a touch | Clip 37, 190.3 to 190.85 s: a hand down in the water on the wave side through a bottom turn's load. Clips 38 (25.45 to 25.8 s) and 40: one hand down to the water in a low pivot, about 0.4 s. Clip 41, 6.75 to 7.95 s: the front hand trails low toward the face in a held deep crouch. Photos P1 and P3: the inside hand reaches the water in a hard frontside bottom turn | **A hand in the face inside a tube, to slow down.** No clip in the registry shows it. Clips 1 and 34 show tube crouches with the hands low or forward, not in the face |
| **Holding the rail** | Nothing physical. The tube pose draws the trailing hand on the rail (RIG:1589, "Drawn only"), when the pelvis is 0.31 to 0.40 m down and Snap is not held | Clip 42, 14.2 to 14.5 s: the leading hand reaches down to the rail as the trunk folds, and is at or near it at the bottom turn's deepest point, for about 0.2 to 0.4 s. Clip 41, 8.7 s: the near hand comes down to the board beside the front foot. Clip 43, 14.5 to 14.7 s: a hand at or near the board at the bottom of a compression. Clips 5 and 4: the lead hand at the rail or front knee at the lows | **A grip.** Every read says the view can't tell a touch from a grip. No clip shows a held rail through a whole turn, or a backside tube grab |
| **The front pump** | Key F or L3, one press, behind `?frontPump` (in the address as `legs`). A dip of 0.05 m × the stance's room over 0.6 s, with a set forward force on the way up (FP:104 to 165). The file calls the force "a set rule, not the legs' own physics" (FP:9 to 12) | Clip 43, real-time stretches: up 3.3 to 3.5 s, down 3.9 to 4.4 s, up 4.4 to 4.6 s, a whole-body crouch and rise at about 0.5 s a cycle with the trunk folding ("Quick compression to extension"). Clip 14, 10.45 to 11.33 s: four leg half-cycles of about 0.22 s. Clip 15, 10.16 to 10.72 s: up 0.16 s, down 0.24 s. Clip 16: a period of 0.92 s. Clip 30a, 10.0 to 12.2 s: about every half second | How much speed a real pump adds. The reads disagree on which part does the work (trunk or legs) and on the period (0.22 to 0.6 s a half-cycle) |
| **Snap** | Key Q or R1, held: §4.1 and §4.2 | Clip 43, 16.3 to 18.8 s: wind-up about 0.4 s, the board near vertical at the lip, the tail's release about 0.4 s; about 1.5 to 2.5 s in all (the review). Clip 41, 16.2 to 17.4 s: both arms wide, then the board's heading swings about a quarter turn in 0.4 to 0.6 s with the body over the tail, the board near flat. Clip 42, 15.2 to 15.8 s: the trailing arm up, the board thrown out ahead, near vertical at 15.6 s, flat again at 15.8 s. Clip 8, 9.45 to 9.80 s: 0.35 s. Clip 22, 11.05 to 11.78 s: a layback, 0.67 s | The real speed of the edited stretches. Any force or weight on a foot |

**What the footage says about holding a stance** (it bears on "stances are held"):
- Real riders mostly do not hold one low stance. Lows come one after another with no tall rest: three to five in 5 to
  9 s (clips 34, 35, 36, 38, 40), at least five between 2.4 and 8.7 s in clip 41 (the movement map, "what holds in
  every clip").
- Held lows exist too: 1.75, 2 and at least 2.9 s in clip 5's bottom turns; at least 1.2 s in clip 41 (6.75 to 7.95 s);
  the tube crouches of clips 1 and 34. Vicente's ruling stands: "keep the held compress, both patterns are real".
- Clip 43's "Full body compression" holds (5.4 to 7.0 s, 22.5 to 23.7 s) sit inside edited stretches, so how long that
  rider really holds them is unknown (the review).
- The body is lowest in the middle of the turn and extends at its exit (P3; clips 6, 8, 12; clip 42, 14.6 to 14.9 s).

## 5. The stances: normal, crouch and Compress

*Checkpoint 2.* For each: today's values (§4.2), the code (§4.1), a target with its evidence, and its cost.

## 6. The actions: the hand in the wave, holding the rail, the front pump

*Checkpoint 2.* For each: the trigger, its length and body sequence from the clips, the stances it is allowed from, its
physical effect, and what the player sees and feels.

## 7. Snap, both ways

*Checkpoint 2.* As an action (a quick press that releases the tail) and as today (a held stance that carves): what each
needs, costs and gives. No choice is made here.

## 8. The closed levers each target would need

*Checkpoint 2.*

## 9. Where the physics can't give a quality, and what a game rule would do

*Checkpoint 2.*

## 10. Pass lines

*Checkpoint 2.*

## 11. The build order

*Checkpoint 2.*

## 12. What was not checked, and the questions for Vicente

*Checkpoint 2.*
