# 3.9d: the exit — carve forward, release back

*The builder (Claude Opus 5.5), surfer track, 2026-12-04. Branch `claude/carve-release` from `claude/stance-forward` `79899c97`;
the brief `6623a030`; build and registration `93285874` (pushed 11:23 UTC, before any Canyon row); §12 after b1 `6b031ce3`
(11:50 UTC; its time corrected in `9222a617`). Runs 11:23–13:39 UTC. Written from 13:40 UTC. Every claim is
marked **[M]** measured or **[I]** inferred. km/h = m/s × 3.6.*

> **Status:** done; measured; every control holds. **No arm passes rule 9 on b1.** The fast lever exists and works on the bench:
> his place goes back about 0.09 m in 0.3 s after the release. With the forward stance (R1) the board does leave its rail
> sooner (−5° at +0.5 s, −7° at +1.0 s against F10), but he still goes over: Compress falls 15 → 13, against today's 9. The
> release alone on today's stance (R3) is the near-miss: 7 falls, the turn unchanged, but one lasting ride lost (line 3), more
> falls on the reversal bench, and 5 sooner falls on his way. Nothing is served; no default changes.

## 0. The answers

1. **What limits how fast his weight moves along the board: the pitch ankle's damping** [M for the sensitivities, I for the
   name] (lab, §1). A step of the feet's pressure target 0.15 m back moves him 5 cm in 0.47 s and 10 cm in 1.4–1.6 s at 7 m/s,
   with the stance as today or 10 cm forward. The active rest moves in 0.15 s (delay + lag), but for a new place it moves only
   about a sixth of the lean change, because it must also hold his weight off the vertical there. So gravity topples him back,
   braked by the passive damping (0.3 s × a stiffness of 1.2–2.4 m g L). The ankle uses a fifth of what the feet can hold.
   Halving the damping halves the time (to 0.33 s), a third rings and, from the stand, falls at once: it is the loop's margin
   against its 0.1 s delay. Not binding: the feet's grip and reach, the gains (× 2: 1–2 cm sooner), the body's inertia. The hip
   in pitch moves him 6–7 cm in 0.2 s, but only for a moment: the ankle's spring brings him back by +0.4 s.
2. **The fast lever, within rule 2: the ankle's push** [M] (registered §2). With the target step, the ankle's own active
   command is pushed back 0.3 rad for 0.2 s. Lab (5.7–8.4 m/s): 5 cm at 0.23 s, 10 cm at 0.32 s, and it holds (0.11–0.13 m at
   +1 to +2 s). Its torque peaks at 0.40–0.54 of the feet's reach. **On the bench it does the same** (b1 Compress, R1 against
   F10): his place moves −0.039 / −0.092 / −0.108 m at +0.2 / +0.3 / +0.5 s from the release (24 / 21 / 18 pairs, all down).
3. **Rule 9 on b1, against braced A0** [M] (`out/bench-b1.out`):

   | arm | Compress balance falls (of 36; base 9) | H by tS 2.5 (paired) | lasting lost / gained | line 4 on the bench |
   | --- | --- | --- | --- | --- |
   | R1 (F10 + back at the release) | **13** (1 in the steer / 12 after) | +7.20° (19; 18 up) | **17** / 4 | tall 13→16, Compress 9→13, Crouch 6→12, straight 3→4 |
   | R2 (forward while steering, back at the release) | **15** (2 / 13) | +8.09° (19; 17 up) | **8** / 0 | Compress 9→15 |
   | R3 (back at the release only) | **7** (0 / 7) | +0.49° (23; 14 up) | **1** / 3 | none worse |
   | 3.9b's F10, for scale | 15 (1 / 14) | +5.56° (18; 18 up) | 19 / 4 | as R1 |

   - **R3's lost ride** is `big:s1:w6:compress:left`: A0 lasts with its lowest reserve 0.049 at 5.02 s; R3 falls at 4.90 s, 2.9 s
     after the release and about 2.5 s after its act ended [M]. No arm meets lines 1–3, so no hand-back trigger.
4. **Does the board leave its rail, and does he stay up?** [M] (`out/exit-b1.out`, b1 Compress, paired)
   - **R1 against F10:** the rail at REL + 0.25 / 0.5 / 1.0 s −1.4° / −5.1° / −7.3°; the body's bank −0.7° / −4.4° / −7.4°. The
     board leaves its rail sooner. But the roll-overs at the release are 8 and 8, and balance falls after the release 12
     against 14. The falls in 0.4–0.7 s after the release stay (F10 six at tS 2.37–2.73, R1 six at 2.45–2.67).
   - **R3 against A0:** the rail −1.1° / −2.9° / −1.4°, the bank −0.5° / −3.0° / −2.3°; falls after the release 7 against 9;
     roll-overs 2 and 2. R3 saves A0's falls at 2.55 and 2.70 s (the exit) and at 3.77 s.
   - **Every arm keeps the falls that come in the first 0.25 s after the release** (A0 four at tS 2.13–2.25; F10 and R1 five)
     [M]. [I] No act at the release can reach them: the ankle hears its command 0.1 s later and his place has moved only 1 cm
     by +0.1 s and 4 cm by +0.2 s.
   - **So what the forward stance gained while steering is mostly kept, but the fall it brings is not removed:** R1's lean and
     turn while steering are F10's (bank +0.49° / +4.62° at +0.5 / +1.0 s, peak +3.97°; H by tS 2.5 +7.20°), and its falls
     drop only 15 → 13.
5. **Rule 5 under his ruling 4** (m8, his way; falls 0.25 s or more sooner with the board at 3.5 m/s or more) [M]
   (`out/hisway-m8.out`): R1 **5** (3.95–7.53 m/s), R2 **3** (3.71, 5.92, 7.78; one more at 3.08), R3 **5** (4.26–6.86),
   F10 6. Balance falls stay 12 in every arm; falls by 5 s 7 → 11 / 11 / 7 (F10 10). No m8 ride lasts in any arm.
6. **The speed** [M]: at the stand nothing changes (b1 28.4 km/h on the HUD, 18.8 through the water). On m8 his way, **going
   back at the release gives back most of F10's speed after a turn**: the least through-water speed after the release, paired
   against A0, is +1.12 m/s for F10, +0.21 for R1, +0.11 for R2, +0.05 for R3; at tS 3 R1 −0.28 m/s and R3 −0.27 m/s (14 and 16
   pairs; mostly down). On b1 R1's vW at tS 3 is 29.6 km/h against F10's 28.9 and A0's 30.6 (medians of survivors).
7. **The lean while steering** (b1 Compress, paired against A0) [M]: R1 +0.49° / +4.62° at +0.5 / +1.0 s (F10's); R2
   −0.16° / +3.03°, peak +2.40° (24 pairs at +1 s, 20 up); R3 0 (nothing acts before the release).
8. **The dry arm (Bd = R3 on dry legs)** [M] (`out/bench-b1d.out`): **against Ad (dry legs, its own base) it meets lines 1–3**:
   7 falls against 8, +0.06°, 0 lost, none worse. Against braced A0: 7 falls, +0.57°, 2 lost and Crouch 6 → 8 — both Ad's own
   (Ad against A0: 8, +0.09°, 2 lost, Crouch 6 → 8). The coordinator's ruling (about 12:31 UTC): recorded as a finding for his
   dry-legs decision, not extended.
9. **The reverse turn** [M] (`out/rev-b1.out`, `out/rev-b2.out`): a reversal straight across the deadband is not a release, so
   the new-way heading at +1.0 s is each arm's base (R1 = F10's −18.6°; R3 +0.00°). The final release still acts: R3 Compress
   falls 11 against 9 on b1 (3 lost), 20 against 19 on b2 (1 lost); R2 17 (10 lost); R1 = F10's 15. **On dry legs with the
   reverse dip (Bdr against 3.8t's Adr):** heading +0.00°, falls 8 against 6 (2 lost) on b1, 20 against 19 (1 lost) on b2.
10. **Amendment A, R3's held-out seeds and full report (descriptive)** [M]: held-out b1 (seeds 4–5) Compress 3 against 2 of 14,
    +0.33°, 1 lost, Compress group worse; held-out b2 11 against 11, 0 lost. The full report: no group worse (big 50 / 52,
    tw-catch 11 / 11, tw-ride 13 / 13, med 16 / 16), but 4 stability regressions: the b1 lost ride above, a reserve drop of
    0.113 (`big:s3:w13:compress:left`), and the catch twin's Compress turns falling 0.55 s and 1.28 s sooner (both sides,
    about 5 m/s); 6 improvements (3 rides now last).
11. **The stand-up is unchanged** in every arm (162 of 162 stand on b1, pop → stand 1.20 s) [M].

## 1. Question 1: the lab (`lab/step-lab.ts`, `tools/steps.py`, `out/lab-*.out`)

The game's own rider, his address with the braced legs, on a plane of water sloping down along the heading (SLOPE 0.15 / 0.20 /
0.25 gives about 5.7 / 7.0 / 8.4 m/s at the step), straight, Compress from 0.2 s, the input at tS 2.5 and held. Each arm is
read against its stance's no-input arm on the same water, frame by frame. The table at 7.0 m/s is REGISTRATION.md §1 [M]. Two
more readings:
- **The pitch ankle's torque during the plain step** is −10 to −80 N·m against ±270 N·m the feet can hold; the pressure goes
  0.10–0.14 m behind the stance point of a 0.375 m reach [M].
- **The hip's range clamp** (`StandingBody.hipStep`) drops the rotor's rate with no reaction when it reaches its range, so a
  held hip demand at the range keeps adding impulse to the body (the lab's `h200` arm rings and pitches the board to +18°) [M].
  [I] That is an unpaired impulse in the model as it ships. Nothing here uses it; it is reported for the record.

## 2. What was built (`93285874`)

- **`?carveRelease=r1|r2|r3`** (REGISTRATION.md §3): `AttachedRider.carveReleaseStep`, called in `balanceStep` before the
  pressure target is read. It writes `copShift` (the feet's pressure target along the board, m) and `standingBody.restAsk` (the
  ankle's push, added to the active command before its delay and lag). The rail it reads is `prepareBank`'s rail on the water.
- **Hooks, identity off:** `AttachedRider.copShift`, `StandingBody.restAsk` and `StandingBody.hipAsk` are 0 by default and
  read only when not 0; `PITCH_LAB` (lab-only scales) is 1 and written only by the lab.
- **Plumbing:** `PhysicalMode.carveReleaseSwitch` → `SurfZoneConfig` → `RideSession` → `AttachedRiderOptions.carveRelease`;
  `main.ts` pins it off online; `stability-ride` carries it.
- **Unit tests** `src/physics/carveRelease.test.ts` (4) [M]: the switch and its online pin; off, today's table frame for frame;
  on, tall / Crouch / Snap / straight rides equal their base; in a Compress turn the base until the act, one release, a 12-frame
  push, the place ≥ 0.08 m back 0.35 s after the release, the ankle under the feet's reach, standing to 2.5 s.
- **The probe** `release-probe.ts` (3.9b's with `carveRelease` and the `cr` read-out); readers in `tools/` (3.9b's, plus
  `exit.py`, `steps.py`).

## 3. The benches (his address, braced legs, organic Canyon, `PERIODS=12`) [M]

- b1 11:23–11:49; m8 11:23–11:37; b2 11:37–12:02 (approximately; `out/queue.log`); the reversal bench 11:44–12:41; dry b1
  12:02–12:30; held-out 12:25–12:59; byte check 11:57–12:02; C1 12:01–12:42; the full report 12:41–13:38 UTC.
- At most 6 of mine, never more than 6 machine-wide. The first queue was stopped at 11:51 and a second started on the joined
  job list (its finished jobs skipped), so the round's later jobs ran in one queue.
- **An incident, harmless:** at about 12:10 UTC I moved the running dry reversal folders aside for a read and moved them back
  within seconds; both files were still empty (the sea was spinning up), and the job ran on and finished [M: sizes 0 before and
  after; C3 on Adr equal].

**b2 (the 2 s turn; REL tS 3.0)** (`out/bench-b2.out`): Compress falls A0 20; R1 22 (12 in the steer / 10 after); R2 22; R3 20;
H by tS 2.5 +5.35° / +4.56° / 0.00°; lasting lost 7 / 2 / 0. Most b2 falls come inside the steer, before any release.

**m8** (`out/hisway-m8.out`, `out/exit-m8.out`): H by tS 2.5 R1 +6.06° (17; 14 up), R2 +9.04° (16; 13 up), R3 +2.39° (18; 13
up), F10 +3.89°. R1 against F10: the rail at +0.5 s −5.7°, his place −0.092 m at +0.3 s.

## 4. Controls [M]

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 rides identical on every baseline field (`out/quick-cmp.out`) |
| C2: each arm against its base before its first act | b1, b2, m8, the reversal bench and dry b1: `placed`, `cue`, `pop` equal on every ride; the twins' rows equal; standing rows differ only on rides where the act ran (R1 against 3.9b's F10, R2 and R3 against A0, Bd against Ad) |
| C3: A0 = 3.9b's A0 | b1 176,923 rows (and 45,735 with p), m8 41,294 (31,094), b2 173,191 (34,294), reversal b1 37,856 / b2 35,048: all equal |
| C3: Ad = 3.9b's Ad; Adr = 3.9b's Adr | 179,559; 39,513 and 35,823 rows: all equal |
| C5: `tsc -b` | clean at `93285874` |
| C5: the touched suites (11 files: `carveRelease`, `stanceFwd`, `standingBody`, `AttachedRider*`, `riderPosture`, `reverseDip`, `entryPace`, `deckHollow`, `pitchLedger`, `snapStance`) | 230 passed, 11 expected fails (`out/vitest-touched.out`, 11:23 UTC) |
| C5: the Canyon byte check (3,600 steps) | `a367d938f15fa934` / `9e5831f80e38abd9`: the reference |

## 5. Predictions against results

| | prediction | result |
| --- | --- | --- |
| P1 | R1's place back ≥ 0.08 m by REL + 0.3 s against F10 (p 0.6) | ✓ −0.092 (21; all down) |
| P2 | R1's rail at REL + 0.5 lower than F10's (p 0.6) | ✓ −5.06° |
| P3 | R1 fewer b1 Compress falls than F10's 15 (p 0.6) | ✓ 13 |
| P4 | an arm meets lines 1–3 on b1 (p 0.25) | ✗ none (R3 misses line 3 by one ride) |
| P5 | R1's H by tS 2.5 ≥ +2° (p 0.5) | ✓ +7.20° |
| P6 | R3 more Compress falls than A0 (p 0.4) | ✗ 7 against 9 |
| P7 | R2's lean at +1.0 s ≥ +2° (p 0.4) | ✓ +3.03° |
| P8 | stands and pop → stand unchanged (p 0.9) | ✓ |

## 6. For Vicente

- I looked for what makes the surfer slow to move his weight along the board. It is his ankle: it is stiff and slow on purpose,
  so he does not wobble. Moving his weight 10 cm took more than a second.
- I found a faster way that his body can do: a short push of the ankles, like pressing the back foot. It moves him 10 cm back
  in about 0.3 s. It stays inside what his feet can hold.
- I used it when you let go of the stick in Compress: his weight goes back, then returns when the board is flat.
- With the feet 10 cm forward, the board now comes off its rail sooner after you let go. But he still falls more than today:
  13 falls in 36 big turns, against 9 today.
- On today's stance, only moving back when you let go gives 7 falls instead of 9, and the turn is the same. But one ride that
  lasts today now falls, and the quick turn back the other way gets a little worse.
- Some falls come in the first quarter second after you let go. No move after the release is fast enough for those.
- Moving back costs speed after the turn. Most of the extra speed the forward stance gave on medium waves is lost.
- Nothing is ready to ride. Nothing changes in the game unless the switch is on.

## 7. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The switches list** (after `?stanceFwd`, 3.9b): add `?carveRelease=r1|r2|r3` (3.9d, on `claude/carve-release`): "with
   Compress held, at the stick's release the feet's pressure target goes back 0.15 m with the ankle's push (the active command
   0.3 rad back for 0.2 s); his place moves about 0.09 m back in 0.3 s; it returns once the board is flat. r1 with the stance
   10 cm forward, r2 with the target 0.10 m forward while steering, r3 the release alone. Not a candidate: b1 Compress falls
   13 / 15 / 7 against 9; r3 loses one lasting ride."
2. **The pitch ankle's section** (where `PITCH_DAMPING_TIME` is explained): add "3.9d measured the place's step response: a
   0.15 m target step moves him 5 cm in about 0.5 s and 10 cm in about 1.5 s; the binding term is the ankle's damping against
   a small net stiffness (the rest moves about a sixth of the lean change, holding his weight); halving the damping halves the
   time but a third rings. The ankle's own push (a voluntary command) moves 10 cm in 0.3 s."
3. **"What goes wrong in Compress and Crouch (measured)"**, after 3.9b: "3.9d: moving his weight back fast at the release
   makes the forward stance's board leave its rail sooner (−5° at +0.5 s, −7° at +1 s), but he still goes over: the falls in
   the first 0.25 s after the release are out of reach of any act after it, and those 0.4–0.7 s after it stay."
4. **"What is open"**: add **3.9d**: "the exit through the ankle's push, measured; not a candidate. R3 (the release back alone,
   today's stance) is the near-miss: 7 falls, the turn unchanged, one lasting ride lost, 5 sooner falls on his way."
5. **Line numbers:** `AttachedRider.ts` grows by about 120 lines (the constants after `StanceFwd`, the option, the fields, the
   step and its reset before `reverseDipReset`); lines the page quotes after about line 480 move by up to +20, after about
   line 5030 by up to +110. `standingBody.ts` grows by about 20 lines (`PITCH_LAB`, `hipAsk`, `restAsk`).

## 8. What is his to decide

- **Rule 5:** R3 brings 5 falls on his way 0.25 s or more sooner at 4.3–6.9 m/s. Nothing is offered to ride, so this is for the
  record.
- **The dry legs:** Bd (R3 on dry legs) meets lines 1–3 against the dry legs' own base (7 against 8 falls, no ride lost). The
  coordinator records it for his dry-legs decision.
- Nothing is served. No default changes.

## 9. What is not done

- **No hand-back trigger, so no registered held-out seeds or full report;** R3's ran under amendment A as description only.
- **The falls in the first 0.25 s after the release are not explained here** beyond their timing [I: they are out of reach of
  an act after the release].
- **The hip's range clamp** is reported, not changed or traced further.
- **Per the coordinator's 12:31 ruling (usage),** no reads beyond the registered lines.

## 10. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `jobs2.txt`, `release-probe.ts`, `lab/step-lab.ts`,
  `tools/`, `out/` (every reader's output, the lab tables, the full report's summary `out/full-R3-summary.out`, the queue logs).
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39d/`):
  `runs/{b1,b2,m8}/{A0,R1,R2,R3}` (and `F10` linked to 3.9b's), `runs/b1d/{A0,Ad,Bd}`, `runs/r/{b1,b2}/{A0,R1,R2,R3,Adr,Bdr}`,
  `runs/h/{b1,b2}/{A0,R3}`, `rep/` (quick-off, full-R3), `byte/`, `lab/`, `bin/` (built from `93285874`).
- **Recompute:** `zsh tools/read_all.sh ctl-b1 b1 ctl-b2 b2 ctl-m8 m8 dry r h quick byte`.

— Claude (*builder, surfer track*), 2026-12-04

## 11. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-04, written from 13:42 UTC. Committed from a scratch worktree, because of the app's*
*worktree guard.*

**Verdict: no arm passes.**
- **R3** (his weight back at the release only) is the steadiest: 7 falls against 9 on b1, with a full report no worse. But it loses one
  marginal ride, and costs on the reversal bench (11 against 9, 3 lost) and on held-out b1.
- **R1 and R2** (forward, then back) keep the forward stance's turn and fall more.

### 11.1 What I checked

A count from the saved labels, R3 on b1 against 3.8u's braced A0 rows (this round's C3 proved them equal):
- falls 13/7/6 against 13/9/6;
- lost `big:s1:w6:compress:left`, gained 3.

This agrees with the README. I did not re-read the lab's step responses, the exit read, or the held-out and full reports.

### 11.2 What I take from it

1. **Why his weight moves slowly along the board** is the pitch ankle's passive damping (`PITCH_DAMPING_TIME` 0.3 s). [M for the
   sensitivities; I for the name]
   - The ankle's own active push moves him 10 cm in 0.32 s, within its limits. [M]
   - So a quick weight shift exists. 3.8z's 1 s lag was the passive path.
2. **Falls within 0.25 s of the release cannot be reached by any act that starts at the release.** The ankle hears the command 0.1 s late,
   and he has moved only 4 cm by +0.2 s. [M for the timing; I for the cause]
   - [I] An exit that saves those must begin before he lets go, or must not need the release at all. That is a design question for him:
     does the surfer anticipate the release (for example from the stick easing back), or does the turn itself stay inside what he can
     leave?
3. **Weight back at the release takes away most of the forward stance's speed after the turn.** [M] So "forward to carve, back to release"
   trades the gain away, as built here.

— Claude (*coordinator, surfer track*), 2026-12-04
