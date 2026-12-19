# Canyon Snap · What changes when RB comes up

18 December 2026 · M4 · [normal-lineup archive](LINEUP.md) at `a29d63d9e` · opt-in pocket flow

**The early losses start during the press. The later losses happen well after balance control returns.** Keep gameplay and the fall rules unchanged. The saved rides also expose a forward-trim reset when the test harness copies a rider. Check the same approaches with that input preserved before recommending a player test.

[All 30 comparisons](balance-pairs.csv) · [Selected samples with controls](balance-samples.csv) · [Original 60 Hz traces](lineup-pairs.jsonl.gz)

![Seed 6 R54 and R55 compared over 64 ticks. R55's early tap reverses twist twice and loses support.](balance.svg)

**Follow-up.** [The continuous-trim rerun](CONTINUITY.md) checks the correction against each uninterrupted rider. This report and its chart describe the earlier bench at `30c36dfa7`.

## Why the two turns split

On seed 6 wave 2 the bottom turns ended one tick apart, at placement ticks 539 and 540. The R54 and R55 climbs reached the reversal at 736 and 733 respectively. Their entries are close, but they reach different water at different times. Compare each tap to its **own** identical pre-RB history. All times below count from the common reversal step at 60 Hz. Both arms keep RT down and centre the stick at tick 80.

With RB on ticks 25–39, the face controller's command share drops to zero while its planner continues to track the ride. At tick 25, the estimated twist command changes from +4 to −59 N·m on R54 and from +14 to −96 N·m on R55, relative to their controls. By tick 33 R55 has leaned farther and used more of its balance margin. This precedes the return of face control.

| Early tap | R54 | R55 |
|---|---:|---:|
| Tick 33, bank and capture margin | 12.5° / 0.605 | 17.9° / 0.316 |
| Tick 40, first release sample, bank change from tick 39 | +0.48° | −0.93° |
| Tick 40, rear share and total foot force in body weights | 46.6% / 0.945 | 47.6% / 0.844 |
| Ticks 42 → 48 → 54, board roll | 21.5° → 24.8° → 29.0° | 25.8° → 12.5° → 19.5° |
| Ticks 47 → 52 → 60, rider bank | 20.6° → 22.6° → 23.8° | 10.6° → 20.1° → 49.6° |
| Tick 60, foot force vs own control | 0.794 vs 0.805 | 0.441 vs 0.766 |
| Outcome through +5.1 s | Standing | Posture failure at tick 71 (+1.183 s) |

**The rear shares at release differ by one percentage point. R54 is still leaning in and R55 has begun to straighten.** R55 tips back out of the lean, then rolls sharply back in as foot force drops. Its capture margin reaches zero at 52 and then recovers. At separation the capture margin is 0.237 and the posture test fires. R54's margin has a minimum of 0.814 through the return.

RB release changes three things on different schedules. Snap stops masking Compress immediately. The trim target returns from 0.2205 m behind the stance centre to the current trim request. The actual pressure continues moving back in these turns. By the 15th RB-off sample, rear share is higher than on the last held sample on **all 30 taps**. Meanwhile the face controller contributes 1/30 on the first released sample, 1/2 on the 15th and 1 on the 30th wherever the rider lasts that long. The recorded ramps match through every available sample. Full share returns at tick 69 for the 25–39 tap or 81 for the 37–51 tap, one tick after stick centring in the latter case. The reversal pace flag is off and its clock idle throughout these returns.

## What repeats across the six entries

The reconstructed twist input reaches the motor's +100, −100 and +100 N·m limits in sequence on every tick-25 tap that falls. The sign is the turn side times the signed active motor input in the game. On R55 with the 15-tick hold, the equivalent input stays at those limits over ticks 35–39, 46–50 and 56–60 within the comparison window. The recorded active torque follows with a lag, reaching +91, −76 and +86 N·m at ticks 40, 48 and 60.

| RB timing | Falls by +5.1 s | Taps showing the sequence | Falls showing it |
|---|---:|---:|---:|
| 25–39 | 4/6 | 4/6 | 4/4 |
| 25–34 | 4/6 | 4/6 | 4/4 |
| 25–30 | 4/6 | 4/6 | 4/4 |
| 13–27 | 2/6 | 0/6 | 0/2 |
| 37–51 | 2/6 | 0/6 | 0/2 |

- The same four entries account for all 12 tick-25 losses. None of their matched no-button windows shows the sequence. Seed 11 wave 2 repeats the early lean, rebound and drop in support. Its margin reaches zero at 51 and it fails capture to the left at 63 (+1.050 s). Delaying the tap saves that exit and R55 despite **lower** total force at release in both cases.
- At ticks 48 and 60 on all four 25–39 losses, the face controller's own twist proposal and the reconstructed blended command agree at −100 and +100 N·m respectively. Face shares are 30% and 70%. Both controllers are effectively asking for the same extreme twist at those instants. Changing just the mixing weight at those states would have little leverage on twist. Earlier commands, the ankle and the knees can still change the trajectory.
- This is a retrospective pattern in six approaches on three waves. On all four 25–39 losses the first zero margin comes at ticks 51–53, **before** the last positive swing reaches the limit. Relaxing the comparison to 99 N·m also flags a surviving delayed R56. Neither high torque nor a low margin alone is a fall rule.

## Why the later tap still loses two exits

| Later tap | Lowest capture margin during ticks 52–81 | At +3 s | Last attached sample | Separation |
|---|---:|---|---|---|
| Seed 6 wave 2 R54 | 0.715 | −2.0° bank, margin 0.189 | Tick 184, −1.9°, margin 0.051 | +3.083 s, capture toward nose |
| Seed 11 wave 3 R55 | 0.729 | 3.6° bank, margin 0.825 | Tick 302, 51.8°, margin 0.036 | +5.050 s, capture toward left rail |

On R54 the pressure moves forward despite a centred target. Modelled rear share stays at zero from ticks 169–184. The rider's centre along the board advances from 0.635 to 0.882 m from the tail. At tick 180 the pressure centre is +0.101 m in board coordinates, compared with −0.327 m and 58.4% rear share on the control. The rider is nearly upright. The final capture point is 0.382 m beyond physical support toward the nose.

On seed 11 wave 3 the stick stays centred. From ticks 250 to 270, face share rises again from 0.067 to 1 as bank grows from 4.4° to 13.7°. The controller also responds to the predicted lean. This second rise is separate from the RB return. By 302, the board is on a 12.9° slope and foot force is down to 0.443 body weights. The control is on a 2.7° slope with −0.4° bank. The loss is across the board, 0.362 m past the support edge. The two late falls warrant different checks.

## A test input to fix before tuning

All six controls have a neutral pressure target at the fork, then +0.063 m on tick 1. Once speed through water reaches 4.4 m/s, the [surf script](../../sea-probe.ts) records the release of forward trim in a `WeakSet` keyed by session. `forkPresses` copies the session and the steering state, leaving the new session outside that set. A slow copy asks for forward trim again. The [isolated check](trim_check.mjs) originally reproduced the reset with the real `trimOf`, `forkOf` and `forkPresses` using stub speeds. Carrying the parent's set membership in that check preserves both released and unreleased states.

The R54 and R55 controls first return to neutral at ticks 26 and 24, putting tick 25 between the two releases. They therefore enter the early tap with different trim histories. Seed 11 wave 3 still requests +0.063 m when the early tap ends and requests zero when the delayed tap ends. These runs compare the same trim **rule** with different resulting inputs. They cannot establish how a continuous player input would behave. The original archive remains intact. Use `30c36dfa7` for the pre-fix bench.

**Next comparison for the builder.** Before any controller change, preserve `released` in the press copy and compare the uninterrupted parent against a no-RB copy under identical RT, trim and steering. Recheck which entries still qualify before pairing RB. For those that do, record both twist and ankle proposals, final commands and per-axis capture components on ticks 24–70. Keep the +5.1 s check. Follow fore–aft pressure and pitch through 150–185 on R54 and the renewed lean through 240–303 on seed 11 wave 3. The current evidence cannot attribute these losses to the face blend alone. The bench also uses `balanceKnees=off`, so changing the Snap countdown would affect knee travel too.

## Verification and definitions

From the repository root, using Python 3.11+ and Node 23.10 or later. These checks use the saved traces and isolated script functions only.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/lineup_review.py"
python3 -B "$T/balance_review.py"
python3 -B "$T/balance_chart.py"
node --experimental-strip-types "$T/trim_check.mjs"
```

- [Review](balance_review.py) and [chart](balance_chart.py) compare against the checked-in files. Add `--write` to regenerate the two tables or the SVG. `off` is the first RB-off sample. The return window stops at that sample plus 29 or the last attached sample, whichever comes first. Control minima use the same interval. `up306` requires a standing sample at +5.1 s. The separate fall record identifies the actual guard.
- [Exposure](build.py) and [press rows](../../press.ts) give rider bank and deck roll in degrees signed into the turn. Roll and pitch are sparse. Bank is clamped at 70°. Speed is horizontal rider speed over ground in m/s. Load is the magnitude of the frame-average foot force in body weights. `targetZ` is relative to the foot midpoint, `cop` is board-local and `body` is from the tail, all in metres increasing toward the nose. Rear share is the model's complement of front share.
- [Capture](../../../../../../src/physics/humanBalance.ts) records the smaller normalized margin across and along the deck, clipped to 0–1. Its update freezes below 0.2 body weights of substep normal load. Frame-average force cannot identify those substeps. The archive omits separate axis margins while attached. On the fall record `toward` names the tighter normalized direction, `past` the greatest distance beyond the feet and `across` whether that distance is lateral. Capture requires both a prediction beyond reach and projected weight beyond support. [Posture](../../../../../../src/physics/AttachedRider.ts) requires posture error over 0.25 m and a binding contact limit.
- [Motor](../../../../../../src/physics/AttachedRider.ts) and [blend](../../../../../../src/physics/waterPicture.ts). For signed active twist A, let d = exp(−1/3) from the 50 ms motor lag. `effectiveTwist` is (Aᵢ − d Aᵢ₋₁)/(1 − d), the constant input giving the same update. `capRuns` gives inclusive signed tick ranges at the 100 N·m strength bound within the rounding uncertainty of the two endpoints (about 0.0000031 N·m). Search the first 36 ticks including onset, ignoring intervening sub-limit samples. `reversal99` repeats at 99 N·m. A lower grip-dependent bound can also apply. These are twist commands, distinct from net board yaw torque.
- As a cross-check, `inferredTwist` allows one of 16 nominal substeps at the previous command and 15 at the new one. The inferred timing matches all 203 sparse full-share `faceTwist` observations from tick 12 onward to within 0.000498 N·m, inside their rounding. The same 12 sequences appear with either calculation. At partial share the sparse column is the face proposal only. The applied ankle command is unavailable.

— Codex, 18 December 2026. Independent trace and code checks completed. Coordinator acknowledgement pending.
