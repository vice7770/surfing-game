# The stance and action model: design

*Designer: Claude (Fable 5.2), xhigh effort, 2026-12-15, on `claude/stance-model` (from `c885add4`, Vicente's build).
The work order is [BRIEF.md](BRIEF.md). This is a design only: nothing under `src` changed, no game, bench, browser or
server ran. Three small readers of saved files are in [tools/](tools/).*

**Status: checkpoint 2, the full design.** It goes to the coordinator's review, then the orchestration's. Nothing in
it has gone to Vicente, and nothing is built before Vicente's word.

*Amended by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15, 17:58 UTC, with Vicente's answer on the crouch:
the summary's crouch line, §5.4, step 7 in §11, and questions 1 and 2 in §12.2. The corrections in [REVIEW.md](REVIEW.md)
still stand.*

*Amended again by the coordinator, 2026-12-15, 19:26 UTC:*
- *the lean arms (step 1's first part) are back and neither passes: §5.3, §6.2 and §11;*
- *Vicente's build has the three stances since 18:50 UTC: the summary, §5.4 and §11;*
- *clip 43's ups and downs are ordinary pumping, not the front pump: §4.4, §6.3 and question 5;*
- *the rise from Compress has been timed on the wave: §5.2 and §5.3.*

*Amended a third time by the coordinator, 2026-12-15, with the stance table on today's address (`claude/stance-table`, review
59b78aff; 60 stands a stance and drive). It is newer than every "not measured" and every "about half as far" below:*
- ***Compress turns about two thirds as far as normal, not half:** 1.5 s after the stick goes over, normal has come round 31 to 32°,
  Crouch 7° less, Compress 11° less, the tuck 12° less, Snap 8° less [M]. So §5.3's target, "at least normal's", is 31 to 32°, not
  35 to 45°;*
- ***balance falls of 60:** the stick held 2 s, normal 35, Crouch 22, Compress 18, the tuck 18, Snap 26; held 1 s, 4, 1, 1, 1 and
  29 [M];*
- ***the rise from Compress:** 90 % of the way at 0.52 s, at its highest at 0.97 s, settled at 1.33 s; let go in the middle of a
  turn, 9 of 40 rides fall on balance, against 1 of 40 with Compress held [M];*
- ***the stick thrown across:** Compress is back at its old heading after 1.0 s on 36 of 36 boards that had come round 5°; normal
  within 3 s on 12 or 13 of 42, Crouch on 11 of 42 [M].*

*Amended a fourth time by the coordinator, 2026-12-16: the stance table's last rows (§4.1, §4.2's new table, §5.2 to §5.4, §6.3, §10.1),
letting go of R2 with L2 held (§5.4), the late press (§5.4), and what a balance that knows how the water answers a rolled board does to
Compress's two targets, on the bench (§5.3).*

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
5. The stances: normal, crouch and Compress (today, target, cost)
6. The actions: the hand in the wave, holding the rail, the front pump
7. Snap, both ways
8. The closed levers each target would need
9. Where the physics can't give a quality, and what a game rule would do
10. Pass lines
11. The build order
12. What was not checked, and the questions for Vicente

## The design in brief

- **Today a stance is one thing in the physics: how deep the legs are.** Nothing between the stick and the lean reads
  the stance (§4.1). The only action built as an action is the front pump.
- **Vicente's example is half true today.** Compress is steadier than standing tall in hard turns (18 against 35 balance
  falls of 60 with the stick held 2 s, on today's game) and no different held straight (0 and 1 of 109). It turns about
  two thirds as far for the same stick (§4.2, §4.3).
- **The cause is measured:** from a lower body the same lean puts less weight on the rail, 4 to 16 N·m short of tall's
  push. Every way tried of asking the low body for more turned more and then fell more after the release.
- **The model:** a stance sets the body's shape, what the hands can reach, and which actions it allows and how
  strongly. An action is a press or a hold with a gate, timed phases, an effect scaled by the stance, and an end. The
  front pump's code already has that shape (§5.1).
- **Normal** stays as it is: the tall beat, the whole pump, the stance that may fall in a hard turn (§5.2).
- **Compress** keeps what it has and gets a turn target: at least normal's heading on the same waves, with half
  today's hard-turn falls as the first line. The stance alone can't reach that with the levers still open. A balance that
  knows how the water answers a rolled board does most of it on the bench (§5.3).
- **The crouch** is one middle stance, 0.195 m, between normal and Compress, by Vicente's answer of 2026-12-15. Vicente's
  build has it since 18:50 UTC that day (b4a0dd21). The 0.45 m tuck is left for a tube's curl, and its bar reads red while
  it is safe (§5.4).
- **The hand in the wave** exists and almost never finds water: the fix is the key's reach and a capped drag (§6.1).
- **Holding the rail** is the one physical route to Compress's turn that has not been tried on the new rider: the arm
  puts weight on the inside rail. One measurement supports it and one warns against it, so it starts with a probe
  that builds nothing (§6.2).
- **The front pump** in the build gives 0.57 m/s after 4 s of pumping from normal, and nothing is left of it at 6 s. It is the
  player's only tool against the stall that ends most straight rides, and its speed has to be the set rule Vicente's words
  already allow (§6.3).
- **Snap** is given both ways with no choice (§7): as a held stance it adds almost nothing over Compress at the speeds
  it is pressed, and the reason is computed; as a quick press it is the pivot closed on 2026-12-12.
- **Three game rules** are named for what the physics can't give, with what each costs in honesty (§9).
- **The build order** started with a bench that drives every stance on today's game. It was run on 2026-12-15 (§4.2, §11).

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
| The saved rows | `<scratch>/39x/runs/on`; `<scratch>/39v/runs/p2/stab` | I re-ran [tools/straight-by-stance.py](tools/straight-by-stance.py) and wrote [tools/stab-by-stance.py](tools/stab-by-stance.py) |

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
| **B14** | The stability report's rides as 3.9v phase 2 ran them on 2026-12-14 (`<scratch>/39v/runs/p2/stab/full-on`): B's address with `fastRail=on`. Its `full-off` twin reproduces B ride for ride. Read with [tools/stab-by-stance.py](tools/stab-by-stance.py) | as B | as B. **The newest bench that drove all four stances** |
| **B38** | 3.8b to 3.8d's bench: the braced legs, the sea before `vb` | seeds 1 to 3, 36 turns a stance | full stick tS 1.0 to 2.0 (the "1 s turn") or 1.0 to 3.0 (the "long turn"); heading by tS 2.5 or 3.0 |
| **J** | 3.9j's bench: `vb`, the braced and dry legs | seeds 1 to 3, 36 turns a stance | course change by tS 2 |
| **HL** | 3.9q phase 1's held line: boards placed at 50° and 60° off the fall line, Vicente's address of 2026-12-10 | 44 bots a cell | 3 s from the placement |
| **RB** | 3.9q phase 2's turn and reverse (`rb1`): a reversal at tS 2.0 | 38 rides a stance | balance falls by tS 5 |
| **F** | 3.9r's flat-water probe: full stick, `hisway`, at 7.0, 9.4 and 11.4 m/s | medians of 4 cells | heading at +0.5 and +1.0 s after the press |
| **O** | The old ride build of 2026-11-24 to 27 (before the braced legs), `deepen=on` | 36 steered stands a stance | full stick tS 1.0 to 2.0; course twin-subtracted |
| **P** | 3.9o and 3.9p's pump benches: `vb`, Vicente's address | 15 rides a stance, seeds 1 to 3 | per press, and net speed at tS 5.0 |

**Two cautions that apply to every table below.**
- **The ride address has full-stick rows for Compress only.** Normal, the crouch and Snap were driven on B, B14, B38,
  J, O, RB and F, which are other addresses, older builds, other seas or flat water. No bench has all four stances on
  today's game. §11 makes that the first step.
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
- **Getting in and out,** to 90 % of the way, held straight on today's game [M, the stance table]: Crouch 0.37 s in and 0.33 s out, Compress
  0.52 and 0.52, the tuck 0.47 and 0.37, Snap 0.53 and 0.52. The limits behind it [C]: the legs go down at most 1.5 m/s and
  6 m/s² (more under load); they rise out of Compress or Snap at most 0.59 m/s, so 0.30 m takes at least about 0.5 s,
  then settle over 0.5 s. Keys ramp over 0.2 s; the triggers pass their travel straight through.
  [M, O] 3.6c measured about 0.4 to 0.6 s to leave Compress, with the balance in its Compress setting until the legs
  are up.
- **The balance reserve** (the bar) is the least of the capture point's margin, 1 − the grip used and 1 − the knees
  used, and with `flows=three` the posture and flight margins too (AR:4052 to 4062). The bar is red below 0.3
  (`src/ui/RideHud.ts:142`).

**Where each quality in §4.2 lives in the code.** None of these reads the stance, except through the depth.

| Quality | Code at `c885add4` |
| --- | --- |
| The balance reserve (the bar) | `balanceReserve`, AR:4052 to 4062; the bar's red line, `src/ui/RideHud.ts:142` |
| The fall tests | AR:7434 to 7437 (flight, the capture point, sway, posture); the capture point itself, `capture`, HB:472, fed by `captureStep`, AR:7449; `fallen`, HB:530 |
| The knees' term | `kneeStrength`, SB:118 to 122; the knee travel by depth, `stanceRoom`, HB:158 to 171 |
| The lean asked, and its cap | `RAIL_RANGE` AR:609; the cap AR:4747 to 4751 (`TURN_RADIUS` AR:630, `SNAP_RADIUS` AR:1057, `MAX_BANK` AR:613); the pace, `LEAN_IN_RATE` AR:742, doubled at AR:4788 |
| The body's lean and the rail | the balance, `predictiveBank`, AR:5026; its planned rail's cap, `SCHEDULE_RAIL_CAP` AR:788; the ankle's range, AR:533; the senses' delay 0.1 s and the motor's lag 0.05 s, HB:29 to 31 |
| The height | `STANCE_TABLE`, PB:596 to 600, and the tuck's row at PB:626 |
| The legs' depth, and the pace in and out | `prepareLeg`, AR:6327; the depths AR:1174 to 1176; the crouch's share by trigger travel AR:1195 to 1205 |
| The legs' water | the standing rider has no deck floor (AR:6514, AR:6662 to 6668); the dry hollow, `hollowWetAt` in `src/physics/BoardBody.ts` (used at :1522; the air path at :2268) |
| Which stance wins | Snap scales the other two down, AR:3741 to 3753; the reverse dip is Compress only, AR:5293 |

### 4.2 The qualities, by stance, as measured

Rows marked "ride address" are today's game. The others are older benches (§2.2) and are there because nothing newer
exists for that stance. Every cell marked "not measured" was measured on 2026-12-15, on the same drives (S, T1, T2, C): the answers are in
the second table.

| Quality | Normal | Crouch (the 0.45 m tuck) | Compress | Snap (held) |
| --- | --- | --- | --- | --- |
| **Reserve held straight,** median, ride address [M, S, tS 1 to 3 s, all standing frames pooled] | 0.649 (the knees' term 0.652; the margin 0.871) | not measured | 0.497 (the knees' term 0.499; the margin 0.921) | not measured |
| **Balance falls held straight,** ride address [M, S, 8 s] | 1 of 109 | not measured | 0 of 109 (`hisway`), 0 of 109 (`compress:straight`) | not measured |
| Take-off falls and stalls, same rides [M, S] | 22 and 74 of 109 | not measured | 23 and 72 (`compress:straight`); 22 and 74 (`hisway`) | not measured |
| **Balance falls, 1 s full lock,** the stability address [M, B, 5 s, 36 rides] | 13 | 6 | 9 | 23 (none lasts) |
| The same with `fastRail=on` [M, B14, 5 s, 36 rides] | 12 | 3 | 3 | 23 (none lasts) |
| Balance falls, 1 s full lock, ride address [M, T1, 30 stands a drive] | not measured | not measured | 1 / 0 / 2 / 1 on the four drives | not measured |
| **Balance falls, 2 s full lock,** ride address [M, T2, 30 stands a drive] | not measured | not measured | 11 (left), 7 (right) | not measured |
| Balance falls, the long turn, older bench [M, B38, 36 rides] | 20 | 18 | 20 | — |
| **Balance falls on the climbs,** ride address [M, C, 30 stands a drive] | not measured | not measured | 12 and 12 | not measured |
| Balance falls on a held line at 50° / 60° [M, HL, 44 bots, 3 s] | 33 / 43 | — | 14 / 18 | — |
| Balance falls, turn and reverse [M, RB, 38 rides, by tS 5] | 19 | 16 | 18 | 28 |
| **Heading 1.5 s after full lock,** ride address [M, T1 and T2, 26 to 27 turns a drive] | not measured | not measured | 16 to 22° by drive (the builder's medians: 21.9, 16.7, 20.7, 16.4°); 17.8 to 22.3° in the coordinator's recount | not measured |
| Peak rate, ride address [M, T1 and T2] | not measured | not measured | 38 to 45°/s by drive (the builder's medians); 42 to 56°/s in the coordinator's recount | not measured |
| **Lean at +1 s** of 50° asked; rail, ride address [M, T2, 54 turns] | not measured | not measured | 24.7°; rail 18.7°; the body about 8° over the deck | not measured |
| Course at +1.0 s; peak yaw, the stability address [M, B, medians] | 9.2°; 75°/s | 4.4°; 41°/s | 4.9°; 46°/s | 9.5°; 96°/s |
| The same with `fastRail=on` [M, B14, medians] | 10.4°; 75°/s | 5.4°; 36°/s | 5.4°; 44°/s | 11.0°; 88°/s |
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
| Lowest reserve on rides that last [M, B; B14 is within 0.01] | 0.16 | 0.05 | 0.34 | none lasts |

**Every stance on today's address** [M, the stance table, `claude/stance-table`; 60 stands a drive, 39 straight]. Normal's row is its own
median; the others are the difference on the same waves with both riders up, and "n.d." means that no difference is shown. Here Crouch is
0.195 m, and the tuck (0.45 m) is only for a tube.

| | Balance falls: stick 1 s / 2 s / climbs / straight | Stalls on the climbs | Heading +1.0 s | +1.5 s | Peak rate | 1.0 s after the stick is thrown across | Speed 2 s after a 1 s turn | Lowest bar in that turn | Straight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Normal** | 4 / 35 / 34 / 0 | 9 | 15.3° | 31.4° | 76°/s | 20° past | 7.60 m/s | 0.21 | 0.59 |
| **Crouch** | 1 / 22 / 30 / 0 | 16 | −5.8° | −7.1° | −24°/s | −6° | n.d. | +0.13 | −0.12 |
| **Compress** | 1 / 18 / 24 / 0 | 23 | −7.2° | −10.8° | −36°/s | −24° (level) | +0.27 | +0.16 | −0.17 |
| The tuck | 1 / 18 / 33 / 0 | 12 | −8.1° | −12.1° | −34°/s | −11° | +0.29 | +0.11 | −0.22 |
| Snap, held | 29 / 26 / 24 / 1 | 9 | −2.6° | −8.1° | −19°/s | −5° | n.d. | n.d. | −0.18 |

- **Between Crouch and Compress no difference in falls is shown on any drive.** Crouch turns 3° further by +1.5 s. Compress comes back far
  quicker when the stick is thrown across.
- **Straight, the three stances ride alike:** no balance fall, about 60 % stall, at 6.7 s at the median.

### 4.3 Does Compress raise stability and the turn angle today?

Vicente's example is "compress increases stability and turn angle".

**Stability: yes in hard turns, no difference held straight.**
- Held straight on the ride address, neither stance loses its balance: 0 of 109 with Compress, 1 of 109 without
  [M, S]. Compress changes neither the take-off falls nor the stalls.
- In hard turns Compress falls less than standing tall wherever both were driven: 9 against 13 of 36 on the 1 s turn
  [M, B], 3 against 12 with `fastRail` on [M, B14], and 14 and 18 against 33 and 43 of 44 on the held line [M, HL]. On
  the long turn all three stances fall about 20 of 36 [M, B38].
- This became true with the braced legs. Before them the order was the other way: 15 / 19 / 20 (tall / Compress / tuck)
  [M, B38 before 3.8a].
- The bar reads lower in Compress held straight, 0.50 against 0.65 [M, S], because the knees' term sets it and the
  knees have less strength left when bent (SB:118). The margin term, the one that ends rides, is higher in Compress,
  0.92 against 0.87.
- Today's Compress still fails in the hard turns at speed: 12 of 30 on each climb drive, and 11 and 7 of 30 with full
  lock held 2 s [M, C and T2]. The falls go into the turn (38 of 46). On the climbs the board does not slide out; the
  body swings in ahead of a board that turns too slowly. The failing up turns start faster (11.3 against 10.3 m/s) and
  lean less (3.9z phase 2 and its reviews).

**The turn angle: no. Compress turns about half as far as standing tall for the same stick** (on these older benches; about two
thirds as far on today's address, 2026-12-15).
- Course at +1.0 s 4.9° against 9.2°, peak yaw 46 against 75°/s [M, B]; 5.4° against 10.4° and 44 against 75°/s
  with `fastRail` on [M, B14]. Heading by tS 2.5 17.4° against 36.4° [M, B38]. Course by tS 2 4.8 to 6.0° against 9.6
  to 10.2° [M, J].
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
| **The front pump** | Key F or L3, one press, behind `?frontPump` (in the address as `legs`). A dip of 0.05 m × the stance's room over 0.6 s, with a set forward force on the way up (FP:104 to 165). The file calls the force "a set rule, not the legs' own physics" (FP:9 to 12) | Clip 14, 10.45 to 11.33 s: four leg half-cycles of about 0.22 s. Clip 15, 10.16 to 10.72 s: up 0.16 s, down 0.24 s. Clip 16: a period of 0.92 s. Clip 30a, 10.0 to 12.2 s: about every half second | How much speed a real pump adds. The reads disagree on which part does the work (trunk or legs) and on the period (0.22 to 0.6 s a half-cycle) |
| **Ordinary pumping** *(a movement the player makes, not an action; row added by the coordinator)* | No key and no code of its own: the legs and the stick, timed with the wave. Let go of R2 just before the bottom, press it just before the top. Vicente's version holds L2 and pulses R2, so the legs go between Crouch and Compress | Clip 43, real-time stretches: up 3.3 to 3.5 s, down 3.9 to 4.4 s, up 4.4 to 4.6 s, while the board goes up and down the face about once a second. The body is tall from about the bottom through the climb and folds at the top and on the way down (the goal page, `docs/research/clip-43-goal`, on `claude/ride-everything`) | How much speed it gives our rider on a wave. The movement score is to measure both versions |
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

### 5.1 The model

**A stance** is a held key that sets the body's shape. Its qualities come from three places, and the design keeps them
apart so that each can be judged for what it is:
1. **What the shape gives by physics:** the height, the knees' travel and strength, the legs' twist stiffness, and what
   the hands can reach. This is all a stance changes today (§4.1).
2. **What the stance allows:** which actions can start from it, and how strong each is. The front pump's room by stance
   is the one case built (FP:131), in Vicente's own terms: an action "derives that power from the current stance".
3. **What the game sets by rule:** nothing on the new rider today, apart from the front pump's push and the reverse
   dip's pace. §9 lists the rules that could be added, and what each costs in honesty.

**An action** runs for a moment inside a stance. `frontPump.ts` already has the shape every action needs, and the model
takes it as the pattern:
- a **trigger** (a press or a hold);
- a **gate** (may it start now? the pump waits up to 0.25 s for the legs to stop rising);
- **phases** with lengths (the pump: a 0.6 s dip);
- an **effect** scaled by the stance (the pump's room: 1.0, 0.57, 0.33, 0);
- an **end**, by time, by release, or because the stance was left.

**The table the model starts from.** "Today" is the code; "proposed" is this design.

| | Normal | Crouch, light pull (0.117 to 0.195 m) | Crouch, full (the 0.45 m tuck) | Compress (0.30 m) | Snap |
| --- | --- | --- | --- | --- | --- |
| Role, proposed | the tall beat: set up, see, pump | trim and pumping low | hold a line; the tube | the turning stance | §7 |
| Front pump, today | 1.0 | 0.57 | 0 | 0.33 | 0 |
| Hand in the wave, today | the key rarely finds water in any stance (§4.4) | | | touches by itself in a bank | — |
| Hand in the wave, proposed | only where the face stands high beside the rider | yes | yes | yes | no |
| Holding the rail, today | no | no | drawn only | no | no |
| Holding the rail, proposed | no: the arm does not reach | with a fold | yes | with a sink and a fold | Vicente's call (§7) |

One limb does one thing at a time: a hand is in the wave or on the rail, and the legs pump or snap. An action does not
change which stance key is held. If its stance is let go, the action runs its exit and ends.

**How it sits with the three flows.** Under `flows=three` the balance only judges, and the body already draws a hand to
the water and a brace as reactions, with no force. An action takes that limb over while it runs, so the drawing never
shows one thing while the physics does another. The actions are part of the movement the player asks for; the balance
goes on judging the physical body through them.

### 5.2 Normal

**Today** (§4.1, §4.2): the tallest body (0.84 m), the most knee travel (0.30 m), the whole front pump. It turns furthest
for the same stick: a course of 10.4° at +1.0 s and a peak of 75°/s, against 5.4° and 44°/s in Compress [M, B14]. It
falls most in hard turns after Snap: 12 of 36 [M, B14], and 33 and 43 of 44 on a held line [M, HL]. Held straight it
does not lose its balance (1 of 109 [M, S]). On today's address it turns 15.3° by +1.0 s and 31.4° by +1.5 s, with a peak of 76°/s, and
falls on balance on 35 of 60 rides with the stick held 2 s and on 34 of 60 climbs [M, the stance table].

**Target: leave it as it is.**
- It is the tall beat between lows that the footage shows: clip 31, 4.0 to 4.2 s and 5.0 s (tall, the arms out, about
  0.8 to 1.1 s apart); clip 43, 3.5 to 3.9 s and 4.6 to 4.8 s (tall for 0.2 to 0.4 s between compressions).
- Rule 5 allows it to fall when the turn is too sharp. No step here spends anything on its hard-turn falls.
- No step may slow its turn. It is the yardstick Compress's turn is measured against (§5.3).

**Cost of standing tall:** the falls in hard turns; no reach to the water or the rail (the deck is within the arm's
reach on 0 of 2,481 tall frames [M, the save window]); the least tolerance for leg moves (a 0.05 m pump dip drops the
reserve by more than 0.10 on 14 of 15 tall rides, against 2 of 15 in Compress [M, P]).

**In and out:** it is where the legs return to. Rising to it from Compress takes about 0.5 s to 90 % of the way on the wave
[M, the stance table: 0.52 s], against 0.2 to 0.4 s
in the clips (clip 43, 3.3 to 3.5 s and 4.4 to 4.6 s; clip 42, 14.6 to 14.9 s; clip 38, about 0.4 s).
- A limit in the code (`projectionCatch`) holds the rise to 0.59 m/s so the feet stay loaded. It acts on the way to standing.
- On flat water the rise takes 0.35 to 0.37 s, because the balance's own knee drop switches that limit off there [M].
- During the rise the balance reserve falls to 0.21 to 0.31 on the wave [M, the same seed, three waves].

### 5.3 Compress

**Today:** §4.3. It is steadier than normal in hard turns and turns about two thirds as far (the stance table, 2026-12-15).

**Target, from Vicente's words** ("compress increases stability and turn angle"; "compress balance and turning speed
need work"; rule 5):

| Quality | Today, ride address | Target | Evidence for the target |
| --- | --- | --- | --- |
| Balance falls held straight | 0 of 109 [M, S] | stays 0 | rule 5 |
| Balance falls on the climbs | 12 and 12 of 30 [M, C] | 6 or fewer on each drive as the first line; none is the bar | rule 5 ("not compress"); rule 9's "Half the falls" as the way a new design passes |
| Balance falls, full lock held 2 s | 11 and 7 of 30 [M, T2] | 5 and 3 or fewer; none is the bar | the same |
| Balance falls, full lock for 1 s | 1 / 0 / 2 / 1 of 30 [M, T1] | no more | — |
| Heading 1.5 s after full lock | 16 to 22° [M, T1 and T2] | **at least normal's on the same waves** (first line). Normal's is 31.4°, and Compress is 10.8° behind it on the same waves [M, the stance table] | "increases … turn angle". A real bottom turn is over in 0.4 to 1.4 s (clips 6, 8, 12); clip 31's turn takes about 0.8 s (4.2 to 5.0 s); the wave gives the first turn 1.25 s where the game takes 2.20 s [M, 3.9h]; cutbacks 152° in 0.96 s on a 75° rail, bottom turns on a 42° rail [L, Forsyth 2024, as 3.9u and the Snap study quote it] |
| Lean at +1 s of 50° asked | 24.7° [M, T2] | what the turn then calls for, with the body no further ahead of the deck than today's 8° | the falls come when the body leans into a turn the board does not make (3.9z phase 2). A lean of 50° that the turn does not balance is a fall: every first up turn whose lean reached 50° fell, 22 of 22 [M, 3.9q phase 2] |
| Speed through the turn | 8.6 → 9.6 to 9.9 m/s [M] | no less | Vicente's speed complaint (12074) |
| Speed held straight | 10.28 against 10.23 m/s tall [M, S] | no less than tall | 3.9f |
| Legs dry while planing | 0 N at the median and 90th percentile, straight [M, S] | stays | rule 12 |

**The lean arms, run on 2026-12-15** (step 1's first part; added by the coordinator). The review had said that one lever was
still open: the lean asked in metres, so that the low body's smaller weight goes further over the rail (`leanMetres`, 3.8d).
It was run on today's game with `fastRail` on, Big waves, seeds 1 to 5, the same 30 stands on eight drives
(`claude/stance-step1` f08dcff6) [M]:

| | Today | `moment` | `height` |
| --- | --- | --- | --- |
| Balance falls, of 240 rides | 46 | 83 | 112 |
| Heading 1.5 s after full lock, 1 s turns | 21.0° | +4.9° | +13.2° |

- **Neither passes.** The turn is real, also on the rides that stay up. The falls are far more.
- **Why:** past about 30° of roll from the water the hull gives hardly any more lever to push against. At 9 to 10.5 m/s it
  grows by 10 to 15 % from 20–30° to 30–40° of roll, and by 4 to 9 % from there to 50° and more [M, the coordinator's
  reader]. That the falls come from this is inferred.
- So the next sentence, which the review had held back, now stands for this lever too. `moment` gets one more run only if
  the round on deep turns that run away (`claude/deep-turn`) finds a way to stop them.

**A balance that knows how the water answers a rolled board** (added by the coordinator, 2026-12-16; `claude/recorded-sea`, SEARCH.md
§12 to §19). The balance in the game reckons with a board on flat water. The new one does the same job with a picture fitted to how the
wave's water pushes a rolled board, one picture for each stance. It acts while a stance is held. Standing tall, today's balance stays. It
has two settings, a calm one and a quick one. The same 30 stands on the same eight drives, Compress held [M, the bench]:

| | Today | The calm setting | The quick setting | This design's target |
| --- | --- | --- | --- | --- |
| Balance falls on the two climbs, of 30 each | 12, 12 | 3, 0 | 5, 5 | 6 or fewer each |
| Balance falls, stick held 2 s, left and right | 11, 7 | 7, 0 | 10, 4 | 5 and 3 or fewer |
| Balance falls, stick held 1 s, four drives | 1, 0, 2, 1 | 0, 0, 0, 0 | 0, 0, 0, 1 | no more |
| Heading 1.5 s after full lock | 20.8° | 25.2° | 31.1° | at least normal's, 31.4° |
| Lean 1 s after full lock | 24.7° | 31.1° | 35.9° | — |
| Speed 2 s after full lock, 1 s turn | 9.34 m/s | 9.46 m/s | 9.41 m/s | no less |

- **On five seas that had not been used to make it,** 208 rides a stance: in Compress, balance falls go from 30 to 16 (calm) and 17
  (quick), and the heading 1.5 s after full lock from 20.0° to 26.2° and 31.5°. In Crouch, falls go from 42 to 18 and 32, and the heading
  from 22.8° to 27.4° and 32.3°.
- **So the calm setting meets the lines for falls on seven of the eight drives** (the 2 s turn to the left is the one it misses) and is 6°
  short of the turn target. The quick one meets the turn target and is short on both 2 s turns.
- **It is not in the game yet.** A switch, `?waterPicture=on|quick`, off by default, is being built on `claude/water-picture`.

**What the stance alone can't reach, said plainly.** The turn target can't be met by anything the stance changes today
with the levers that are still open:
- the cause is the low body's smaller push on the rail (§4.3), and "No change to the body alone closes it" (How the
  Surfer Moves, on 3.8b to 3.8d);
- every way of asking the low body for more turned more and then fell more after the release (§3.1);
- the levers on the board's roll and the lean's timing are closed: the ankle, the first turn, 3.9w (§8).

So the design gives Compress its turn through three routes, in this order, and Vicente picks. (Since 2026-12-16 the new balance above
comes before all three: it is physical, and it has been ridden on the bench. The three are for what it leaves open.)
1. **Holding the rail** (§6.2): an action from Compress or the crouch that puts weight on the inside rail through the
   arm. It is physical, new, and untested on the new rider.
2. **A stated game rule** (§9, G1): Compress presses the rail by a set moment, as the old rider's Compress did.
3. **Reopening a closed lever** (§8), with new evidence. This design has none to offer for the ankle or the first turn.

**What Compress already has in the build:** the braced legs, the dry legs, the reverse dip (Compress only) and
`fastRail`. Each was ridden and accepted or praised. None is changed.

**Cost of holding Compress:**
- the front pump at a third (room 0.33);
- 0.05 m of knee travel left, so drops and bumps are not absorbed by the knees;
- the bar reads lower held straight (0.50 against 0.65), from the knees' term;
- the legs are wet more often in the run-out (14 % of steps against 5 %), with the same number of stalls held straight [M, S]. On the
  climbs Compress stalls on 23 of 60 rides and normal on 9 [M, the stance table];
- leaving it is slow: about 0.5 s to rise on the wave [M, §5.2], and the turn started just as it is let go fell 15 of 36 times
  against 12 held [M, O]. Vicente: "I let go of R2 before turning made nothing" (3449);
- no speed cost held straight [M, S; 3.9f].

**In and out:** in 0.52 s to 90 % of the way [M, the stance table]; the clips go down in 0.4 to 0.6 s (clip 31, about
0.4 s; clip 43, 3.9 to 4.4 s and 4.8 to 5.4 s). Out: 0.52 s on the wave (§5.2).

### 5.4 Crouch

**Settled by Vicente, 2026-12-15, about 17:31 UTC** (handoff rule 22): "remember that there are 3 stances where and i want
to maybe the pump to be beetwen crouch -> compress -> crouch, the deeper stance gets priority so both buttons are pressed
and just unpress compress and press again."
- **Three stances, from tallest to deepest: normal, Crouch, Compress.** So the crouch is one middle stance, 0.195 m, and not
  the two lows this design proposed.
- **With both buttons held, the deeper stance counts, whole.** Letting go of it hands back to the other at once.
- **The pump to try:** L2 held, R2 pulsed, beside the pump up to standing tall.
- **Snap was not counted.** The orchestration reads it as an action from here, and has told Vicente so (§7).

**Vicente's build has it since 2026-12-15, 18:50 UTC** (b4a0dd21; Vicente's "Yes, set it up", about 18:32 UTC):
- **`deepen=on` is out of the address.** A full L2 is 0.195 m. The 0.45 m tuck comes only under a tube's curl, with R2 let go.
- **`?bothHeld=deeper` is in.** With L2 and R2 both held, the legs are at 0.30 m and Compress's own pieces run. On flat water
  that rides exactly as R2 alone, 150 of 150 pairs [M, the orchestration].
- **One thing left:** the quicker turn back starts only if R2 is already down when the stick crosses. Pressed 0.05 s later it
  does not start, and a second later the board points 6 to 26° less the new way [M, flat water, the orchestration]. A
  switch that lets it start up to 0.2 s late was tested on five seas (`?lateDip=on`, `claude/late-press`): with L2 held, the board comes 9 to
  12° further back on every one of 138 pairs, and balance falls go from 13 to 15 [M]. That is as many as a press in time
  costs today. By its registered line on falls it doesn't pass, so it stays off. It can be ridden.
- **Letting R2 go, L2 held** [M, the let-go test, 42 rides a cell]: into a turn, stopping at Crouch costs 1 extra fall of 42, and standing
  up costs 8 of 42 (9 of 36 on the first three seas). At the crossing the board turns back the quick way only if R2 is let go after the stick
  has crossed. So the beat is: the stick first, then R2, with L2 held throughout.

**Before that,** the crouch key was two stances on one trigger: a medium crouch on a light pull and the tuck at full pull,
which is deeper than Compress. Every bench drove the tuck. So these rows are the tuck's:
- It turns least: a course of 5.4° at +1.0 s, peak 36°/s [M, B14]; 21.7° by tS 3.0 on the long turn against 35.0° in
  Compress [M, B38].
- It falls as rarely as Compress on the 1 s turn: 3 of 36 [M, B14].
- **Its bar misleads.** The median lowest reserve is 0.05 on rides that last 5 s [M, B], because the knees' term sets
  the bar and the tuck has no knee travel left. The bar is red while the stance is the one least likely to fall, and
  "the knees' term never ends a ride" (3.9p's finding).
- It has no front pump (room 0) and no rung below it to dip into.
- Before the dry legs its legs met 215 N of water; with them, 0.5 N [M, 3.8j].
- It had no rows on the ride address, held straight or turning, and the medium crouch had none on any bench. Both have now (§4.2).
- **Let go straight, the tuck falls on 13 of 16 rides** within 2 s that don't fall with it held [M, the stance table]. Crouch let go: 1 of 16.
  Compress: none.

**Target.** Before that answer, Vicente's words left the crouch open: "the crouch could be worked on to match the video to have a better
system" (2026-11-17); "the turning is too slow for compress and croach" (2026-11-25); rule 5 lets it fall "maybe … if
the turn is too sharp", which reads as a stance taller than Compress; rule 22 names it between normal and Compress.
The footage shows two different lows:
- **a medium crouch for trim,** the trunk folded and both hands low: the most common posture between turns (clips 15,
  11, 16, 26, 27; the movement map, move 3);
- **a held deep crouch on a line or in the tube:** clip 1, 0 to 17.5 s (a tube crouch held at least 15 slowed
  seconds); clip 34, 355.0 s and 1046.5 to 1048.0 s (the rear knee deep, the front leg long); clip 41, 6.75 to 7.95 s
  (at least 1.2 s, the hips near the rear heel, the front hand trailing toward the face).

**The two lows and their roles.** The left column is now the Crouch. The right one is the tuck, for a tube's curl.

| | Crouch (0.195 m) | The tuck (0.45 m) |
| --- | --- | --- |
| Role | trim and pumping low | hold a line; the tube |
| Stability | between normal and Compress, as rule 5 has it | the steadiest on a held line |
| Turn | between normal and Compress | the least, accepted |
| Actions | the front pump at 0.57; the hand in the wave | the hand in the wave (the tube stall); holding the rail without a further fold |
| Evidence today | as steady as Compress, 3° further by +1.5 s, slower when the stick is thrown across (§4.2) | as steady as Compress with the stick held, 33 of 60 balance falls on the climbs; falls when let go |

**One thing to settle first:**
- **The bar in the deep stances.** A bar that is red through a safe tuck breaks the bar's own rule, "Shows red if close
  to fall" (Vicente, 2026-11-25, consult log 2922). The honest fix is to show the knees beside the bar, not in it. It
  is a display change to something Vicente designed, so it needs Vicente's word.

**Cost of the tuck:** the least turn; no front pump; the knees at their limit; nothing below to sink into.
**In and out:** the last 0.15 m down takes 0.45 to 0.52 s [M, 3.5b, 2026-11-17, an older build].

## 6. The actions

### 6.1 The hand in the wave

Vicente: "putting arm on the wave when in a tube to slow down".

| | |
| --- | --- |
| **Trigger** | L1 or E, held. Today's key. With the proposal in §6.2 it means the hand in the wave when the stick is near centre at the press |
| **Length** | as long as it is held. In: about 0.3 to 0.4 s [I, from clip 38, 25.45 to 25.8 s, and clip 40, a hand down for about 0.4 s]. Out: the same |
| **Body sequence** | 1. the trunk tips to the wave side and the shoulder drops; 2. the wave-side hand goes into the face beside the rail, the other arm up or forward (clip 37, 190.3 to 190.85 s; P1); 3. held, the hand trails (clip 41, 6.75 to 7.95 s); 4. the hand lifts and the arm points along the wave (clip 37, 191.4 s) |
| **Allowed from** | the crouch and Compress, by reach: a 0.7 m arm (AR:1363) under a shoulder that is a median 0.829 m over the deck standing tall [M, the save window]. From normal only where the face stands high beside the rider |
| **Physical effect, as coded** | a drag on the body of ½·ρ·v²·C_d·A × the wet share, capped at 0.4 body weights; its yaw moment turns the board toward the hand; the new rider's hand also lifts like a plate (AR:1346 to 1372). Fully under at 7 m/s the drag would be 359 N [C], so the cap of 286 N [C] binds, and the pair would slow by about 3.8 m/s² [C, 73 kg and 2.54 kg, PB:543] |
| **What is wrong today** | the key finds water on 0.39 % of substeps and turns off Compress's own reach [M, 3.5i]. The hand's pull has no roll or pitch moment on the body (row 19): at a loaded hand that missing moment would be 180 to 260 N·m [C, 3.5i], several times the ankle's |
| **Target** | from the crouch or Compress with a face within reach: the hand wet within 0.4 s and through the hold; the speed down by 1 m/s for each second held at 7 to 10 m/s, which is about 76 N or 0.1 body weights [C]; in a tube the curl 2 m closer after 1 s. These are Surf School lesson 6's own pass lines (the 2026-09-27 spec). No balance fall from the hand alone |
| **Its cost** | speed, which is its purpose; a yaw toward the wave; that hand is not free for the rail; in Compress it replaces the light touch |
| **What the player sees and feels** | the trunk tips, the hand cuts the face, the speed on the HUD drops, the curl catches up. A spray plume at the hand would be new drawing, and waits (rule 20) |

**What the build needs, in order:** the key reaches the water (the gate); the drag capped near the target instead of at
0.4 body weights, so the missing moment stays small; then, only if the capped hand still unsettles the rider, the
hand's moment on the body and the balance told about it. The last part touches the balance and is its own step (§11).

**Evidence gap:** no clip in the registry shows a hand stalling in a tube. The sequence above is from open-face clips.
A clip of a tube stall would fix the hand's depth and the body's lean. It is riding work, so rule 20 allows the read.

### 6.2 Holding the rail

Vicente: "holding the board when turning(probably only possible when crouched or compressed)"; "in the future this
behavior should be player triggered because of snap and other tricks"; and the 2026-09-26 spec: a rail grab "adds a hand
contact that lowers the centre of mass and adds roll authority".

| | |
| --- | --- |
| **Trigger, proposed** | the hand button (L1, E) pressed while the stick is turned past about a third, with the crouch or Compress held. The action is chosen at the press and kept until release. Other choices: its own button; or Vicente's mapping of 2026-11-09, Snap with the hand button (§12, question 3) |
| **Length** | held. Getting there: about 0.4 s in clip 42 (the fold, 14.0 to 14.4 s, the hand at the rail from 14.2 s); 0.55 to 0.65 s on the old rider, set by the legs going 0.34 m down [M, stage 2a]. Leaving: about 0.3 s (clip 42, 14.6 to 14.9 s) |
| **Body sequence** | 1. the legs deepen and the trunk folds forward over the front thigh, together (clip 42, 14.0 to 14.4 s); 2. the leading hand reaches down to the inside rail beside the front foot (clip 42, 14.2 s; clip 41, 8.7 s; clip 43, 14.5 to 14.7 s); 3. held at the turn's deepest point, the head up on the face, the rear arm low and back (clip 42, 14.4 to 14.6 s); 4. the body rises and straightens, the rear arm out level (clip 42, 14.6 to 14.9 s). The body is lowest mid-turn and extends at the exit (P3) |
| **Allowed from** | the tuck directly; Compress and the medium crouch with a sink and a fold. The deck was within the arm's reach on 59.7 % of the tuck's frames, 1.0 % of Compress's and none standing tall [M, the save window]. From Compress the sink can be the reverse dip's half rung, 0.30 → 0.375 m, which is in the build |
| **Physical effect** | a third contact, between the hand and a point on the inside rail. 1. **Weight on the inside rail.** The hand presses down with a force F and the shoulder is lifted by the same force, so F of the rider's weight moves from the feet to the rail, about 0.2 to 0.24 m inboard [I, half the board's width; read it from the shape at the build]. That is a roll moment of about 0.22 × F on the board: 22 N·m at 100 N [C]. Compress is 4 to 16 N·m short of tall, and the board steps onto its rail near 55 to 60 N·m [M, B38]. 2. **A strut against falling in.** 38 of 46 balance falls go into the turn [M, 3.9z]. A body that tips in loads the hand, the hand loads the rail, and the board rolls and turns further, which is what the body was ahead of [I]. As a support by itself the hand is small: a palm adds at most 0.102 m [M, the save window]. 3. **A tie for falls to the outside,** if the hand grips: the grip can pull, up to 450 N at most [L, Mathiowetz 1985, as stage 2a quotes it] |
| **What the player sees and feels** | the rider folds and takes the rail (the drawn `grabRail` is there for the tube pose, RIG:1589); the board bites; the turn tightens; the bar steadies |
| **Its cost** | 0.4 to 0.65 s to get there; that hand is not free for the wave; no front pump while held; the trunk is forward, and a forward trunk is where clip 42's coach says the rail catches (the pictures show the posture, not the weight); the exit is a rise of 0.3 s or more. Vicente's intent of 2026-11-09 (paraphrase in the round's report): a mistake should bog a rail, not throw the rider |

**The measurements it rests on, and the one that warns against it.**
- **For it:** a roll moment of 36 to 41 N·m from an outside hand, holding a 20° bank, was the first arm in 3.9q to hold
  a line with its speed: 9.4 to 9.6 m/s from 2 to 8 s, falls 0 / 1 / 10 of 15 within 2 / 4 / 8 s, all 10 at the crest
  [M, 3.9q phase 16]. So a moment of this size on the board does what Compress lacks.
- **Against it:** with the same moment's whole reaction put on the rider, all 15 fell, and all 22 placed rides by
  1.0 s [M, phase 17]. The round's reading: "The balance is not told about the moment, so it treats the reaction as a
  push to undo and fights it through the ankle." Phases 18 to 21 then failed to make the rider produce the bank through
  the stick, the reference or the ankle: "adding a push from outside the balance gets taken back".
- **On the old rider** a grab under Snap did not meet its bars: "the board spins out, it does not pivot" [M, stage 2a,
  one run a cell]. That was a pivot launched under Snap at the whole grip, not a carve held in Compress.

**What would be different this time.**
- The moment has a limb that makes it, a button that asks for it, and a bound (reach and grip).
- It does not go through the ankle. The ankle stays closed.
- The balance is told: the hand's force enters its reference as a known input, as the stick's lean does. This is the
  step phase 17 did not have. It is new work on the balance, and it is not P2 (P2 put the face's slope in the picture).
- The hand's force can come from the body's own excess lean (the strut), not from a schedule.

**What the lean arms add** (the coordinator, 2026-12-15, worked out, not run). The hull's lever grows by only 0.013 to
0.022 m from 20–30° of roll to its top (§5.3). At one body weight on the feet that is 9 to 16 N·m [C, 73 kg]. A hand pressing
at 100 N asks for about 22 N·m. So past about 30° of roll the press would ask for more than the hull has left, as `moment` and
`height` did, and the board would roll on [I]. The probe should press during the first 30° of roll, let go before that, and
read the falls by the roll at which the hand let go.

**It is not known to work.** So it starts with a gate before any build (§11, step 4).

**It needs Vicente's word** for one thing by name: the arm becomes a limb that does work. Rule 8 keeps "a new motor"
for Vicente.

### 6.3 The front pump

Vicente: "a fast move up and down on straight line"; "derives that power from the current stance"; "it should be driven
by legs"; and, of ordinary pumping: "a passive event".

| | |
| --- | --- |
| **Trigger** | L3 or F, one press (Vicente's "Yes, L3"). In the address as `?frontPump=legs` |
| **Length** | 0.6 s as built (provisional). The clips: about every half second in clip 30a (10.0 to 12.2 s); leg half-cycles of 0.22 s in clip 14 (10.45 to 11.33 s); up 0.16 s and down 0.24 s in clip 15 (10.16 to 10.72 s). *Clip 43 is taken out: its ups and downs follow the board up and down the face, so they are ordinary pumping (§4.4)* |
| **Body sequence** | the legs go down and come up, each in about 0.2 s (clips 14 and 15). Which part leads, the legs or the trunk, is not settled: the reads disagree (§4.4). *The sequence given here before came from clip 43, which is ordinary pumping* |
| **Allowed from, and how strong** | by the legs' room: normal 1.0, the medium crouch 0.57, Compress 0.33, the tuck and Snap 0 (FP:131) |
| **Physical effect, as built** | a dip of 0.05 m × the room; on the way up a forward force of 0.6 N·s/J × the feet's load × the legs' extension rate, whole below 6 m/s and gone by 10 m/s. The force is "a set rule, not the legs' own physics" (FP:9 to 12) |
| **Measured** | *On today's address, pressed once a second on a straight ride from normal: +0.57 m/s at 4 s and nothing by 6 s, with the lowest bar 0.19 lower; from Crouch +0.29 at 4 s and from Compress +0.13 [M, the stance table]. Before that:* [M, P] no ride lost with the gate. The reserve drops by more than 0.10 on 14 / 11 / 2 of 15 rides (normal / medium crouch / Compress). **No net speed:** −0.069 m/s a press, normal. The nose rises 4.25° a press, because the feet load the board behind its middle. The earlier push alone gave +0.19 to +0.21 m/s a press, and by tS 5.0 a net +0.87 / +0.68 / +0.42 / +0.32 m/s (normal / medium crouch / Compress / tuck) |
| **Vicente's verdicts** | the push alone: "The surfer just moves his torso back and forth doesnt even push the board down" (9358). The leg version: chosen to ride ("Ride legs version"); no verdict is recorded |
| **Target** | a press that looks like the legs pushing the board down, and that gives speed in the slow end. In numbers: a net +0.2 m/s or more a press in normal below 6 m/s, scaled by the stance's room (the push alone's measured size); no ride lost; the nose within 1° of its line |
| **Its cost** | the balance: tall is where a leg move costs most (14 of 15). Nothing in Compress or the tuck, where it also gives least |
| **What the player sees and feels** | a quick squat and drive on a straight line; the speed ticks up when slow |

**Why it matters for the riding.** The straight rides end in stalls, not balance falls: 72 to 74 of 109 stall in the
run-out under 6 m/s [M, S]. The pump's push is whole exactly there. It is the player's one tool against the stall, and
today its gain is gone by 6 s.

**Where the physics stops** (§9): a vertical leg press makes no speed on this board [M], and passive pumping on a held
line cost 0.74 m/s [M, 3.9o's brief]. The speed has to be the set rule, which Vicente's words allow ("it is not related
to pumping mechanics"). A press that keeps the nose down needs a new motor (3.9p's report), which is Vicente's call.

**Still open: Vicente's four questions** from 2026-12-10, never answered (§12, question 5).

## 7. Snap, both ways

No choice is made here. Each way is given with what it needs, what it costs and what it gives.

### 7.1 What the footage shows, for both

| Clip | The move | Times |
| --- | --- | --- |
| 43, 16.3 to 18.8 s | a wind-up (hips and shoulders turn, the board pitches up), the board near vertical at the lip with the chest turned, then the tail released flat with spray | wind-up about 0.4 s; at the lip about 0.7 s of real time and under 1.0 s more inside an edited stretch; release about 0.4 s. About 1.5 to 2.5 s in all (the review) |
| 43, 9.6 to 12.3 s | a toe-side turn released into a tail skid (the nose swings about a quarter turn in about 0.3 s), then a heel-side turn held on the tail | load about 0.4 s, a held middle of unknown real length, release about 0.3 s |
| 41, 16.2 to 17.4 s | both arms wide, then the heading swings about a quarter turn with the hips behind the rear foot and the board near flat | the swing 0.4 to 0.6 s of video time; the slow-motion factor is unknown |
| 42, 15.2 to 15.8 s | the trailing arm up and the trunk behind the board, the board near vertical at 15.6 s, flat again at 15.8 s | about 0.6 s; the arm leads the board by 0.2 to 0.4 s |
| 8, 9.45 to 9.80 s; 22, 11.05 to 11.78 s | a snap with the rear arm already up; a layback | 0.35 s; 0.67 s from onset to standing |

Two readings of the same footage, and both are in it:
- **There is a quick part:** the release, 0.3 to 0.6 s. That is Vicente's "a very quick press of the board for sharp
  turns".
- **There is a held part before it:** a loaded, tail-weighted turn up the face with the shoulders wound, 0.4 s to more
  than a second. Clip 43's review: "one continuous move with a start, a peak and a release, not a posture held at will".

Where real snaps are thrown: at 4 to 7 m/s through the water, on a pocket of 45 to 60° [I, the water-physics advisor's
read for 3.9s]. Where the game's are: at 8.6 to 9.2 m/s, on faces of 20 to 21° [M, 231 bot snaps on the Canyon].

### 7.2 As today: a stance, held, that carves

**What it is** (§4.1): the legs at Compress's depth, the feet's pressure toward the back foot, the shoulders wound up to
45°, and the speed cap's radius 2.2 m in place of 4.5 m.

**What it gives today:** almost nothing over Compress at the speeds it is pressed.
- Heading on flat water at +1.0 s: 19 to 24 / 13 to 14 / 8 to 12° against Compress's 18.9 / 10.3 / 7.5° at 7.0 / 9.4 /
  11.4 m/s [M, F]. At +0.5 s it has turned about 1°.
- **Why** [C]: the stick still asks 50° under Snap. The smaller radius only raises the speed cap on that ask, and the
  cap binds below 7.25 m/s for the other stances and below 5.1 m/s under Snap (atan(v²/(g·R)) = 50°). So held Snap
  asks for more lean than Compress only between about 5 and 7 m/s, and the bots press it at 8.6 to 9.2.
- The weight does go back: the centre of pressure moves from 0.77 to 0.90 m to 0.47 to 0.51 m from the tail in about a
  second, and is never behind 0.43 m, where the fins are at 0.217 m [M, 3.9r, corrected].

**What it costs today:** it falls most of the four. 23 of 36 on the 1 s turn, none lasting [M, B and B14]; 28 of 38 on
the turn and reverse [M, RB]; 25 of 36 within 2 s of the release on flat water [M, 3.9r]. `fastRail` cost it 2 rides.
No dip or pump fires under it.

**What it would need to be a stance with qualities of its own** (rule 22: a stance "affects overall qualities"):

| Quality it could own | How | Evidence | Cost |
| --- | --- | --- | --- |
| The tight turn at low speed, off the top | keep the 2.2 m radius, and let the stick's range rise with it below about 7 m/s, so it asks for more lean than Compress where a real snap is thrown | 4 to 7 m/s is where real snaps happen [I, advisor]. `?snapPivot=lean` (up to 70°) exists, off, never measured on the new rider; on the old one it turned 93° by 1 s against 50° and Vicente liked the turn down | falls: 7 of 12 on the old rider; on the new rider, leans past what the water holds ran away (3.9s's 50° arms). It touches the stick's range (§8) |
| The turn back down, the cutback's stance | the reverse dip's half sink and doubled pace allowed under Snap (today Snap ends it) | the reverse dip is the one turn change Vicente praised, and it is Compress only | 3 rides lost against 2 gained on `vb` [M, J] |
| A brake | the tail weight already slows the board on the old rider (speed kept 0.2 to 0.55 at 1 s) | old rider only; not measured on the new | speed, where Vicente's complaint is speed |

**What it gives the player:** one more held key, no timing to learn, and what Vicente decided on 2026-11-03. **What it
can't give** is the clips' release: a held carve has no quick part.

### 7.3 As an action: a quick press that releases the tail

**What it would be:** a press of R1 (not a hold) during a turn, from Compress or the crouch. The sequence from the
clips: the shoulders and the trailing arm lead by 0.2 to 0.4 s (clip 42); the weight goes back over the tail and the
legs push it out; the heading swings up to a quarter turn in 0.4 to 0.6 s (clip 41); then the weight comes back to the
middle and the rider is low again. About 0.6 to 1.0 s in all.

**It is the closed pivot.** 3.9s designed it and probed it on the new rider:
- a quarter turn in half a second is a skid with the board 70° across its path, which the lean can't stand at the
  game's speeds: the largest slide a 50° lean can stand is 42° at 7 m/s, 32° at 8 m/s, 10° at 9.4 m/s and 7° at
  10.3 m/s (3.9s phase 2's sketch, not the game);
- the legs can't break the tail loose: at their twist's bound they slid it 11 to 14° of the 70° asked, the board swung
  back the other way, and 24 of 24 fell [M, D70];
- Vicente: "Close it" (12021), under "If the sharper pivot can't be had without falls, don't force it."
- On the old rider it was built three times (R1, the stamp, agile) and each was a skid the rider could not stand on.

**What it would need:**

| Need | State |
| --- | --- |
| Vicente's word to reopen the pivot | rule 20: closed designs come back "only with new evidence, said plainly as such" and Vicente's word |
| A lean of about 45° in 0.2 to 0.3 s (today about 10° in 0.5 s) | the entry E made the lean on time, and then 28 of 36 fell after the release against 20 [M]. Closed with the first turn |
| A yaw source the body can react | the legs give 11 to 14° of slide. A rail hold could be one: stage 2a's reason for the grab was "holding the board to the body through a slide" (old rider, bars not met) |
| A balance that rides a slide | none. Today's balance treats a slide as an error |
| A board slow enough, on a face steep enough | not at the bots' 8.6 to 9.2 m/s on 20° faces. The lip is the wave track's |
| Fins that let go and catch again | an aired or latched fin state was left as "the owner's call, later" in 3.9s and never put |

**What is new since "Close it", said plainly:**
- **Clip 43's timing.** The quick part is the release at the end of a longer move, about 0.4 s of 1.5 to 2.5 s, at the
  lip. 3.9r's target, a quarter turn in half a second from a standing start, was taken from clip 41 alone.
- **The bounded drift was never run.** D30 (a slide of the stick × 30°) only below about 8 m/s is inside the sketch's
  bounds at 7 and 8 m/s. Vicente had agreed to try it ("Yes, all four"); it waited on an entry that held, and none did.
- **Rule 22 itself:** Vicente describes Snap again as "a very quick press of the board".

None of the three is a measurement that the pivot can be ridden. On the evidence it still "can't be had without falls".

**What it costs:** the largest build in this design, on the balance's core; it reopens a closed lever; and by rule 22's
own model it would need the fall test to tolerate the action's half second, which is a game rule (§9, G3).
**What it gives:** the move in clips 41, 42 and 43, and a stance key freed.

**One precedent that is both at once.** Vicente's stick model of 2026-11-08 (a paraphrase in the handoff of that week):
Snap held is the stance, a partial stick carves, and the full stick is a short stamp on the tail of 0.2 to 0.3 s. It was
built on the old rider (`?snapStamp`) and ridden: "I turn my stick all the way and the turn is still not narrow or
fast."

## 8. The closed levers each target would need

None is reopened here. Each is named with the ruling that closed it, the evidence, the target that would need it, and
what would be different this time. "Nothing" in the last column means this design has no new evidence and does not ask.

| Lever | Closed by | Evidence | Which target would need it | What would be different this time |
| --- | --- | --- | --- | --- |
| **The ankle** (pushing the lean or the bank through the ankle's command, on top of today's balance) | Vicente's button "P2 on the bench" (2026-12-11, 10986), read by the coordinator as "The ankle tests are closed" (10988); named again at "Yes, stop here" (2026-12-14, 13113) | 3.9q phases 17 to 21: with the reaction on the body all fall within 1 s; the flat-water reference cancels about four fifths of a lean into the face; the ankle aimed at the offset gains about 1°, and about nine tenths is taken back | Compress's turn, by rolling the rail faster; Snap as an action's entry | Nothing. Holding the rail (§6.2) is designed not to need it: its moment goes through the arm |
| **The first turn** (its timing, the entry E, the release, the face's slope) | "Stop here (Recommended)" (2026-12-12, 12024); opened for 3.9v's falls after the release only ("go with the recommended", 12568) and for 3.9w's one check ("Yes, check first", 12899); closed again by "Yes, stop here" (13107) | 3.9s: E-a puts the board on course in 1.88 s against 2.20 s but 28 of 36 fall within 2 s of the release against 20, and 113 of 117 on the face against 78 | Compress's turn, by a faster lean (`LEAN_IN_RATE`, limit 3 of 3.9z's ten); Snap as an action | Nothing |
| **3.9w, the sooner turn** on top of the fast-turn hold | "Yes, stop here" (2026-12-14, 13107) | gate 0: the probe's own control failed; no sign that a sooner turn brings the speed back | Compress's turn | Nothing. Its lesson is kept: a probe's zero dose must reproduce today's rows before any dose is read (§11, step 4) |
| **P2, the face in the balance's picture** | no word from Vicente; passed over twice; "It reopens only if" Vicente brings it up (11448). Never ridden | 3.9q phase 22: first-turn falls 21 → 13 of 43, heading by 1.2 s −2.84°, and the saved rides stall | none here | Nothing. "The balance told about the hand" (§6.2) is a different term: a force the rider makes, not the wave's slope |
| **The Snap pivot** | "Close it (Recommended)" (2026-12-12, 12021), under the rule of 2026-11-05 | 3.9s: D70 slides the tail 11 to 14° of 70°, 24 of 24 fall; on the old rider three builds were skids | Snap as an action (§7.3) | Clip 43's timing (the release is the last 0.4 s of a longer move at the lip); D30 below about 8 m/s was never run; rule 22's own words. None is a measurement that it can be ridden |
| **The held line** (3.9t) | "Re-run the entry (Recommended)" with the term that a failure stops it for good (12262); it missed by one ride | gate A | none here | Nothing |
| **The hip throw** (3.9l) | closed for the ride after "spins out of control" (9360) | the fins flick the board the wrong way | none here | Nothing |
| **Body yaw** (the board pivots under a body with its own heading) | dropped by Vicente, 2026-11-05, "not offered again" | broke 33 tuned tests; old rider | Snap as an action | Nothing |
| **A quick stance change by hand as the way to turn** | Vicente's verdict: "makes it more unstable because of the quick stance change" (6986) | the R2 dip: +1.9° and 7 falls against 9 on the bench, and felt less stable | the front pump from tall; holding the rail's sink; Snap as a press | The actions here are timed sequences the game runs behind a gate, not a key the player flicks. 3.9p's gate lost no ride [M] |
| **A stamina cost for holding a stance** | "lets leave it as infite stamina" (2026-11-17) | — | a stance's cost | Nothing. Costs here come from the stance's own qualities |
| **Holding the turn back** to buy stability | "I dont want a nudge in the middle of the turning" (5067); "The turn should not be limited" (2026-11-19, the handoff as on `claude/the-record`) | `c3x`, 3.2q, 29p | none here: no step limits the stick | — |

**Not closed by a ruling, but tried and failed, or never ruled.** A step that leans on one of these says so.

| Lever | State | Bears on |
| --- | --- | --- |
| The stick's 50° range (limit 1) | no ruling. Every first up turn whose lean reached 50° fell, 22 of 22 [M] | Snap as a stance (§7.2) |
| The balance's planned rail, capped at 12° (limit 5) | no ruling. Caps of 16° and 20° fell more: 32 and 31 of 37 against 20 of 42 [M, 3.9q phase 3]. `fastRail` changed the rows above 11 m/s | Compress's turn |
| The dip into each turn (rule 13, `?turnDip`) | allowed ("Yes, on its own"); nothing passed [M, 3.8n, 3.8q] | holding the rail's sink |
| An aired or latched fin state | "the owner's call, later" (3.9s); never put | Snap as an action |
| Wider angulation (the ankle's range under Snap) | never ruled; it is the ankle | Snap |
| A press that keeps the nose down | "needs a new motor" (3.9p); Vicente's call | the front pump |
| The rail's own law (the missing load in a carve, about 2.1 times [I, 3.9q phase 8]) | "a board-side candidate, Vicente's call"; every rail and hull law tried left the turn per degree unchanged (3.2q, r, u; 3.6k; 3.8m; 3.8x) | Compress's turn |
| Rule 2, no hidden motors | a standing rule. An exception is Vicente's | every game rule in §9 |
| The physical body over a driven one | Vicente's pick "(a) Physical body" (2026-11-29) | G2 and G3 in §9 |

## 9. Where the physics can't give a quality, and what a game rule would do

Each row says what the physics gives, with the evidence; what a rule would do in its place; and what the rule costs in
honesty. The choice is Vicente's.

| | The quality | What the physics gives | A game rule in its place | What the rule costs in honesty |
| --- | --- | --- | --- | --- |
| **G1** | **Compress turns further than normal** | The opposite: about half as far, on every bench that drove both (§4.3). The low body's push on the rail is 4 to 16 N·m short, and no change to the body alone closed it. One physical route is untried on the new rider: holding the rail (§6.2) | **"Compress presses the rail":** a set roll moment on the board, into the turn, of the stick × the stance's share × a size between 16 N·m (the measured gap to tall) and about 40 N·m (what held a 20° bank from outside [M, 3.9q phase 16]). Compress gets the whole share, the crouch part, normal none. It is what the old rider's Compress had: "a gameplay assist" that Vicente accepted on 2026-09-30 | A force no limb makes, against rule 2. The body does not feel its reaction; when it did, all fell [M, phase 17]. The board rolls further than the rider's lean explains. The stick does more in Compress because the game says so, and the player is told that as a stance quality |
| **G2** | **Compress does not fall in hard turns** (rule 5's bar is none) | 12 of 30 on the climbs and 11 and 7 of 30 at full lock held 2 s [M]. Every balance-side fix so far moved along one line: fewer first-turn falls, a slower turn, and the saved rides stall by 8 s [M, 3.9q; 3.9v's 31 saved rides all stall later] | **"The stance forgives more":** while Compress is held, a righting push on the body when the capture point passes its edge, sized by the stance. Widening the fall test alone would do nothing real: the physical body would still go over and trip the posture or flight test a moment later [I, from AR:7434] | The rider recovers from leans a body can't. It is a hand on the body that nobody sees: rule 2 calls a motion "realised by whatever force it takes" a cheat, and Vicente chose the physical body over a driven one. The bar would no longer mean what it measures |
| **G3** | **Snap as a quick pivot** | Not without falls: §7.3 | **A set yaw on the board for about 0.4 s, the fins let go for that time, and the fall test paused through the action** | The largest. A push on the board was tried in 3.9r's tests and "the rider came off anyway" (How the Surfer Moves, card S), so the pause is part of the rule. For half a second the balance is not judging |
| **G4** | **A front pump that gives speed** | None: −0.069 m/s a press from the legs alone, and the nose rises [M]. Passive pumping on a line costs 0.74 m/s [M] | Already a rule: the set push (FP:9 to 12). The design only asks that it be sized to give a net gain | Small, and Vicente's words allow it: "it is not related to pumping mechanics" |
| **G5** | **A hand that slows the board in the tube** | The physics gives it: a wet hand's drag is in the code and is large (§6.1) | No rule needed. A cap on the hand's drag keeps the rider's missing moment small | None, if the cap is drawn as a shallow hand |
| **G6** | **A stance that costs something to hold** | Nothing by itself: stamina was dropped | None proposed. The costs are the ones in §5: the pump's share, the turn, the exit | — |

**In plain words.** The stances can honestly be given their shape, their reach and their actions. What the physics has
never given is the half of Vicente's example that matters most: more turn from being lower. That half needs either the
rail in the rider's hand, or a rule that says so.

## 10. Pass lines

Set before any build, against today's measured values on the ride address.

### 10.1 Today's values the lines are set against

Falls by 3.9z's classes, of the stands in the cell (take-off / stall / balance / lasting) [M]:

| Set | Drive | Stands | Take-off | Stall | Balance | Lasting |
| --- | --- | --- | --- | --- | --- | --- |
| S | `hisway` | 109 | 22 | 74 | 0 | 13 |
| S | `compress:straight` | 109 | 23 | 72 | 0 | 14 |
| S | `none:straight` | 109 | 22 | 74 | 1 | 12 |
| C | `hisway` | 30 | 7 | 18 | 0 | 5 |
| C | `hisway:climb` | 30 | 6 | 11 | 12 | 1 |
| C | `hisway:climb1` | 30 | 6 | 12 | 12 | 0 |
| T1 | `hisway:left` / `:right` / `:rev` / `:revR` | 30 each | 8 / 6 / 8 / 6 | 18 / 20 / 18 / 20 | 1 / 0 / 2 / 1 | 3 / 4 / 2 / 3 |
| T2 | `hisway:left` / `:right` | 30 each | 8 / 6 | 11 / 14 | 11 / 7 | 0 / 3 |

The turn at full stick, Compress, medians over the turns with a lock [M, T2; T1's first second is the same rides]:

| | Left | Right |
| --- | --- | --- |
| Heading 1.5 s after the lock | 20.7° | 16.4° |
| Peak rate | 38.4°/s | 41.7°/s |
| Lean at +1 s (of 50° asked); rail | 25.6°; 19.1° | 23.8°; 18.4° |
| Speed through the water, lock → +1.5 s | 8.64 → 9.87 m/s | 8.64 → 9.67 m/s |

**Normal, Crouch, the tuck and Snap on these drives** are in §4.2's second table, the pump's presses in §6.3 [M, the stance table]. Still not
measured: the hand held with a face beside the rider (on a straight ride it touched water on 2 of 54).

### 10.2 Lines every step must hold

1. **The switch off changes nothing.** With the step's switch off, the rows of seed 1 on S, C and T2 equal today's,
   line for line.
2. **Falls, by class, at 8 s** (the 8 s reading is the primary one: a 5 s window can't tell a save from a delay, 3.9q
   phase 2). On every drive above: no class worse by more than 1 ride. A step that targets a class names its own line
   for it (§10.3).
3. **Turn speed is not traded.** On T1 and T2, paired on the same waves, the medians of the heading at +1.5 s, the peak
   rate, the lean at +1 s and the speed at +1.5 s are each no lower than today's. The run-on after the release counts
   as turn ("Yes, it counts").
4. **The stability report:** `npm run report:stability`, quick after each change and full before review, with 0
   regressions by the project's rule: a ride that lasted now falls, a balance fall 0.25 s or more sooner, or a lowest
   reserve more than 0.10 down. Each regression is explained before review.
5. **Both halves are reported.** Falls and turn speed go in the same table. A gain in one with a loss in the other is
   reported as a trade and does not pass.

### 10.3 Lines by piece

| Piece | Falls | Turn speed | Its own line |
| --- | --- | --- | --- |
| **The stance table** (§11, step 1) | a measurement: no line | — | registered counts before any run |
| **The registry** (step 2) | line 1 only: identical rows | identical | — |
| **The hand in the wave** | S with the hand held for 1 s from tS 1.5 (about 10 m/s): balance falls within 2 s of the release 0 of 109, as the control. The stall count is reported, not judged: slowing is the action's purpose | the heading change through the hold is measured first, then bounded | the hand wet on 90 % or more of the held steps (today 0.39 % of substeps); the speed down 1.0 m/s or more over the 1 s (lesson 6) |
| **The front pump** | P: no ride lost of 15 in any stance (today 0 with the gate); the reserve drops by more than 0.10 on no more rides than today (14 / 11 / 2) | the nose within 1° of its line through the press (today +4.25°) | a net +0.2 m/s or more a press in normal below 6 m/s (the push alone's measured size); then on S, with a press each second once under 8 m/s: fewer stalls than the control, the line set after step 1 |
| **Holding the rail** | C: balance falls 12 → 6 or fewer on each climb drive. T2: 11 and 7 → 5 and 3 or fewer. T1: no more than 1 / 0 / 2 / 1. Falls within 2 s of the release: no more than the control's | T2, paired: the heading at +1.5 s up by 5° or more (a first line set here, about a quarter of today's [I]); the peak rate and the speed no lower | at the gate (step 4): the zero dose equals today's rows; and the same fall and turn lines on the probe before any build |
| **G1, the rule,** if Vicente picks it | the same as holding the rail | the same | the size is the smallest that meets the lines |
| **Compress's turn against normal's** | — | on the same waves, Compress's heading at +1.5 s at least normal's | set once step 1 has normal's value |
| **Snap as a stance** (§7.2) | B14's cell: balance falls under Snap no more than 23 of 36, and at least one ride lasting (today none); RB: no more than 28 of 38 | F at 7.0 m/s and one slower speed: the heading at +1.0 s above Compress's by 5° or more (today +0 to 5°) | — |
| **Snap as an action** (§7.3), only if reopened | falls within 2 s of the action's end no more than the plain turn back's on the same bench (on 3.9r's face bench Snap's fell 21 of 24 and the plain turn back 21 of 25 [M]) | below 8 m/s: the heading swings 45° or more within 0.6 s of the release (clip 41: a quarter turn in 0.4 to 0.6 s of video time) | D30 first, on flat water at 7 and 8 m/s, before anything is built |

## 11. The build order

Small steps, each behind a switch that is off by default, each tested alone on the bench before Vicente rides it.
**Nothing here is built before Vicente's word.** The last column marks what a step needs beyond the general go.

| Step | What | Switch | Tested by | Needs Vicente's word for |
| --- | --- | --- | --- | --- |
| **1. The stance table on one bench** | No `src` change. Drive normal, the crouch at a light pull and at full, Compress and Snap on the ride address at today's game: held straight (S's job line), full lock for 1 s and 2 s (T1, T2), and the climbs (C). Add the time into and out of each stance, the hand held, and a pump press each second. Register the counts first. *Done, 2026-12-15. Part 1, the lean arms: neither passes (§5.3). Part 2, the table: §4.2* | none | the rows; R0 against 3.9x's seed 1 | bench time only |
| **2. The registry** | One table of stances and actions that the code reads its existing constants from: depth, knee room, pump room, allowed actions. No number changes | none needed; behaviour is identical | line 1 on S, C and T2 | — |
| **3. The hand in the wave** | a. The key reaches the water from the crouch and Compress, and no longer turns off Compress's touch. b. The drag capped near 0.1 body weights. c. Only if b unsettles the rider: the hand's moment on the body, and the balance told | `?hand=wave` (a, b); `?hand=moment` (c) | §10.3 | the 3.5i defect is "the owner's to rule on" and was never ruled; c touches the balance |
| **4. Holding the rail: the gate** | No `src` change. A probe hand inside the solve (never an impulse before it: the 2026-12-11 correction): a press on the inside rail with its reaction at the shoulder, at 0, 50, 100 and 200 N (about 0, 11, 22 and 44 N·m at 0.22 m [C]; phase 16's hand used 36 to 41), with the balance told and not told; on T2 and C. *Let go before 30° of roll in half the runs (§6.2)* | a probe key | the zero dose equals today's rows; then §10.3's lines on the probe | bench time; and a yes that the arm may become a working limb if the gate passes |
| **5. Holding the rail: the build** | Only if step 4 passes. The action as §6.2: the trigger, the sink and fold, the hand's contact, the balance told | `?railHold=on` | §10.3; then Vicente's ride on 5193 | **a new motor** (rule 8); the button (§12, question 3) |
| **6. The front pump, answered** | Vicente's four answers first (§12, question 5). Then the press sized to a net gain | `?frontPump=legs` (in the address); a new value for the sized push | §10.3 | the four answers; a nose-down press is a new motor |
| **7. The crouch** | One middle stance, 0.195 m (§5.4): its qualities measured in step 1 and set between normal's and Compress's; both buttons held, the deeper one counts; the bar's knees shown beside it. *The depth and the two buttons are in Vicente's build since 2026-12-15, 18:50 UTC. Its qualities and the bar are left* | `?bothHeld=deeper` (in the address); `?crouch=…`; `?bar=…` | step 1's rows; the report | the bar is Vicente's design |
| **8. Snap** | By Vicente's answer. **As a stance:** measure today's Snap below 7 m/s and `?snapPivot=lean` on the new rider (both in step 1's bench), then the reverse dip under Snap. **As an action:** D30 on flat water first | existing switches; `?snap=press` | §10.3 | **the stance or action answer; as an action it reopens "Close it"** |
| **9. A game rule** | Only if Vicente picks one from §9. G1 first, sized by step 4's doses | `?stanceRule=…` | the same lines as the piece it stands in for | **an exception to rule 2**; G2 and G3 also set aside the pick of the physical body |

**Why this order.**
- Step 1 comes first because no bench has all four stances on today's game, and three of the four have no rows on the
  ride address at all. Every later line needs them.
- Steps 3 and 6 are the two actions that exist. Both are in Vicente's build already and neither works as meant.
- Step 4 is cheap and answers the design's largest unknown before anything is built on it.
- Steps 8 and 9 wait on choices that are Vicente's.

**What runs alone.** Steps 1 and 4 share the bench and should not overlap. Steps 3, 5, 6 and 7 each change one thing
and are tested one at a time; two are combined only after each has passed alone.

## 12. What was not checked, and the questions for Vicente

### 12.1 Not checked

- **No game ran.** Every number is from a saved report, saved rows or the code. Nothing was measured for this design
  beyond three readers of saved files ([tools/](tools/)).
- **The consult log was read by readers,** in six line ranges. I checked the quotes in §1, §3 and §8 at their lines. I
  did not re-read the rounds' numbers in the log myself, and the readers did not open most branch reports beyond the
  log's reviews (3.5x to 3.5z, 3.6e to 3.6g, 3.6i to 3.6y, 3.9t, 3.9u, 3.9x, 3.9y, and most of 3.8 and 3.9's report
  bodies). The log's lines 11926 to 11962 were read by headings only.
- **Rows on the ride address for normal, the crouch and Snap** did not exist when this was written. They do now (§4.2's second table).
- **The stance comparisons are on older benches.** B and B14 are the stability tool's address (no dry legs, reverse dip,
  pump or climb switch, and the sea before `vb`); B38 and O are older still. B14 is the newest with all four stances
  (2026-12-14, `fastRail=on`).
- **Transition times** into and out of each stance are computed from limits, or measured on older builds. *They have been timed since, on the wave
  (§4.1).*
- **The board's half-width at the hand,** and the shoulder's height in Compress on today's game, are inferred. §6.2's
  moments are sized from them.
- **The front pump's ride verdict** for the leg version is not recorded anywhere I or the readers found.
- **Vicente's words making Snap the fourth stance** on 2026-11-03 are not recorded verbatim in the repository.
- **Whether the old Snap paths** (`snapStamp`, `agile`, `snapLegs`, `snapCross`) act at all on the new rider was not
  read in the code.
- **The drawn body's joint targets** (`stanceMap.ts`, `stanceBlend.ts`) were not read. The fold that holding the rail
  needs is described from the clips, not from the rig.
- **No clip of a tube stall or of a held rail** is in the registry.
- **Photos P1 to P3** were used through their review only, and no angle is taken from them.
- **Rule 22's "turn angle"** is read here as how far the board turns for the stick. If Vicente means how far the rider
  may lean, the answer in §4.3 is the same (24.7° of 50° in Compress; tall leans further), but the target's wording
  would change.

### 12.2 Questions for Vicente

Few and short, each with a recommendation. The orchestration sends them after its review.

1. **Snap: a held stance, or a quick press?** §7 gives both. **No recommendation, as asked.** What each costs in one
   line: held, it is cheap and can be given its own qualities at low speed, but it has no quick part; as a press, it is
   the move in the clips, and it reopens the pivot closed on 2026-12-12, with no measurement yet that it can be ridden.
   *2026-12-15, 17:31 UTC: Vicente counted three stances and left Snap out. The orchestration takes it as an action unless
   Vicente says otherwise. The pivot stays closed until Vicente opens it.*
2. **The crouch: is it the two lows on one trigger as your build has it (a light pull for a medium crouch, a full pull
   for the tube tuck), or one middle stance between normal and Compress?** Recommendation: the two lows. It is what you
   ride, the footage shows both, and each gets its own role and actions. *Answered 2026-12-15, 17:31 UTC: one middle stance
   (§5.4).*
3. **Holding the rail: may the rider's arm become a working limb, tested first by a probe that builds nothing? And
   which button?** Recommendation: yes, the probe first. For the button, the hand button pressed with the stick turned
   (hand in the wave with the stick centred), from the crouch or Compress.
4. **The hand in the wave: fix the key so it reaches the water from the crouch and Compress, braking about 1 m/s for
   each second held?** Recommendation: yes. Today the key finds water on under 1 % of steps.
5. **The front pump, your four questions from 2026-12-10:** how deep, how fast, the nose down or the whole board, and
   right after the stand or only once settled? Recommendation, from clips 14, 15 and 30a: about half a second a press; as deep a
   knee bend as each stance's balance allows; the whole board (no new motor); only once settled.
6. **If holding the rail does not give Compress its turn: a stated game rule that Compress presses the rail (§9, G1)?**
   Recommendation: decide after the probe. The rule works on the bench from outside the rider, and it is an exception
   to "no hidden motors" that the player would be told about.

*Usage at the last check (2026-12-15, 16:03 UTC): weekly, all models 8 %; weekly, Fable 13 %. No extra credits
spent.*
