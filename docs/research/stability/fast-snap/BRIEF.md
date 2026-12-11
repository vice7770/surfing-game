# Round 3.9r: the fast snap (work order)

*Claude coordinator (Opus 5.5), surfer track, 2026-12-11, written from about 16:38 UTC.*

- **Branch:** `claude/fast-snap`, from `claude/held-line` 31718979. That is 3.9q's final:
  - his ride build's rider (3f96de53);
  - the benches and tools;
  - the off-by-default switches `?upTurn` and `?facePicture`.
- **Ride build:** his ride build (`claude/ride-look-legs` c3409c54) has changed only the look since 3f96de53. Its physics differs from 31718979 only by 3.9q's switches.
- **Dispatch:** after the orchestration's frame-rate run (G10).
  - The round takes the movement slot by his answer "Snap first".
  - Round 3.9h (the climb-back) waits behind it.

## 0. Model, effort and why

**Fable at xhigh.**
- **Rule 19** (Vicente, 2026-12-11) puts the hardest surfer work on Fable: balance, stability and turn designs, and root-cause builds.
- **CLAUDE.md** asks for xhigh on a hard root-cause investigation.
- **This round** is a turn design. Its limit is not known, and the earlier attempts traded the rider's balance for the pivot.

**Budget.**
- Vicente's weekly Fable use was 11 % at about 16:25 UTC, rising about 2 % an hour. His stop is at 99 %.
- Spend it on the question: run nothing twice.
- If you delegate reading, use `model: "sonnet"`, never Fable.

## 1. His words

- **His pick from clip 41** (relayed by the orchestration; about 16:02 UTC): "Fast snap", over "Faster pop-up".
  - **The target he was shown:** the board turns about 90° in about 0.5 s of clip time, about 180°/s (a lower bound if the clip is slowed). The tail breaks loose, the body stays over the tail, and the arms go wide as a wind-up and an exit.
  - **The gap:** his ride's steady turn aims at about 43–54°/s at 9.5 m/s, so the clip is 3–4 times faster.
- **His slot** (about 16:31 UTC): "Snap first".
- **His standing complaints** (2026-12-03, in the consult log):
  - the turn is too slow;
  - the reverse turn answers far slower than "0.1 s from a human";
  - the board "loses speed to fast".
- **His rule for the pivot** (2026-11-05, `docs/research/snap-fan-2026-11-05/README.md`): "If the sharper pivot can't be had without falls, don't force it."
- **His ask for Snap** (2026-11-08, `docs/research/snap-stamp-2026-11-08/README.md`): "I need someone to have the ability to turn less or very sharply with snap." The agreed model: the stick sets the sharpness.
- **What he rejected** (2026-11-03, snap-stance round 2, quoted in `AttachedRider.ts` at :1065): "the board moves by itself ... the rider falls after".
- **His main objective** (2026-11-30): stability AND agility. Never trade one for the other silently.
- **How he rides:**
  - Compress (R2) is held from 0.1–0.3 s after the stand, and he trims forward at the stand.
  - Snap (pad RB, key Q) is pressed on top of Compress, and then Compress is let go (`Controls.ts`:182, his way of 2026-11-05).
  - The bots ride his way, as his pad does.

## 2. The question

How fast does today's Snap turn the board on his ride, and what limits it?

Can the rider's own movement make a snap that does all of these?
- turns about a quarter turn in about half a second;
- breaks the tail loose and lets it grip again;
- keeps the rider on;
- carries the board on along its new heading.

## 3. What is known (verify; do not trust)

1. **Snap today** (`src/physics/AttachedRider.ts` at 31718979, :1056–1093 and :1095–1161):
   - **The weight goes onto the tail:** SNAP_PRESSURE 0.7 of half the stance toward the back foot, over the side fins. The hips sit over the back foot, not behind it.
   - **The legs** sit at Compress's depth, 0.30 m.
   - **The shoulders** wind toward `snapAim()` (:6151) through `twistStep()` (:6119), at SNAP_TWIST_FREQUENCY 11 rad/s.
   - **The weight shifts** at SNAP_SHIFT_TIME 0.09 s. snap-quick measured the shoulders 90 % wound in 0.35 s, and the weight and hips over the tail in 0.42 s.
   - **The lean** is for a 2.2 m turn (SNAP_RADIUS), in place of TURN_RADIUS's 4.5 m.
   - **The fins stall** past FIN_STALL, 18° (`src/physics/finForces.ts`:37). Pivoted hard enough, the tail slides.
   - **Nothing pushes the board.** The turn is the hull's and the fins'.
2. **The new rider's yaw:**
   - The lower body turns rigidly with the board.
   - The upper body turns on the legs' twist: at most 100 N·m, within the feet's grip, over ±0.87 rad (:721–739). That torque turns the board through the feet, with its reaction on the upper body.
   - The solve carries the centre of mass rigidly with the board (:4673), so a pivot swings the whole lean round with it. snap-body-yaw put that at about 28 kg m² for a 40° lean at 0.6 m.
3. **No round since the new rider has measured Snap's pace.**
   - The new rider was started on 2026-11-13. All the snap studies in §4 are older, so their numbers may not hold now.
   - The stability report rides Snap only as a stance held from 0.2 s after the stand (`scripts/stability-ride.ts`, stance `snap`), with 1 s and 2 s turns.
4. **The advisor's snap ruling** (2026-11-05, `docs/research/snap-fan-2026-11-05/advisor-ruling.md`, on the older rider):
   - **Today's Snap "moves like a carve":**
     - the fins hold, at an attack of 7° or less;
     - the bottom move peaks at 89–147°/s;
     - the 16° nose-up trim buries the tail's last 0.37 m.
   - **A real snap,** as the advisor modelled it, moves at about 300°/s with the fins slipping 20–30°.
   - **Its words:** "The bigger fan has to come from the Snap's motion. That is the owner's call, because it reopens round 2's fix that keeps the fins holding."
   - **His pick of a snap whose tail breaks loose is that call.** His falls rule above still binds.
5. **Real turns** (`docs/research/new-rider/3.3/stance-depth.md` §1.2):
   - **Forsyth et al. 2024:** cutbacks turn 152 ± 3° in 0.96 s, at 3.0 rad/s, at 6.7 m/s.
   - **Shormann & In Het Panhuis 2020:** cutbacks turn 120–178° in 1.0–1.1 s, at 2.2–3.2 rad/s, at 5.7–7.4 m/s.
   - **Clip 41's snap** (`docs/research/new-rider/3.9/video-ref-41-slater-kirra-short.md` on `claude/video-ref-41`, with the coordinator's review):
     - **The turn:** about a quarter turn in 0.4–0.6 s. This is an estimate in the picture's plane, filmed from behind with the camera swinging. The clip runs at 24 pictures a second, and no slow-motion label was found.
     - **The wind-up** at 16.2 s: both arms wide.
     - **The swing,** 16.5–17.1 s:
       - the hips behind and below the rear foot;
       - the trunk upright and leaning back;
       - the shoulders open;
       - spray from the tail;
       - the board near flat.
     - **The exit** at 17.4 s: both arms wide again.
     - **After the exit:** the rider is upright at 17.6 s, then falls from 17.8 s.
   - **A conflict to weigh:** the hips behind the rear foot are what snap-stance round 2 removed to keep the fins holding.
6. **3.9q's findings that bear on a snap** (How the Surfer Moves v95; `docs/research/stability/held-line/README.md`):
   - **Phase 10:** in an up turn the rail lags the lean, through the ankle.
   - **Phase 19:** the balance's flat-water picture of the lean cancels about three quarters of it.
   - **Phase 21:** aimed through the ankle, the balance takes about 90 % back.
   - **Phase 12:** the water turns the nose down, like a weathervane: the side grip acts about 0.42 m behind, and the feet 0.23 m.
   - **Phase 11:** doubling the fins saves 6 of 22 first turns, but none holds the line.
7. **The reverse turn** (3.8o–3.8t):
   - A reversal is paced by LEAN_IN_RATE, 1.4 rad/s.
   - `?reverseDip=sink-pace-compress` (arm A1 below) sinks the body and doubles the lean's pace at a reversal in Compress. It gains 15–21° by +1.0 s, with no lasting ride lost.
   - A snap thrown against the old turn is a reversal, so the two may interact.

## 4. Read before designing (the prior attempts)

Each of these was ridden or measured. Rebuild none of them without saying what is different now.

- **`docs/research/snap-stance-2026-11-03/README.md`:** the weight on the tail.
  - **Round 2** leaned the body back, which put the centre of mass 0.15 m behind the back foot. On flat water at 7 m/s:
    - the board pivoted about the rider at about 200°/s while the rider's path turned at about 30°/s;
    - the heading ran 60–70° off the path;
    - the fins stalled, at an attack of 45–85°;
    - the speed fell to 0.2 m/s;
    - let go, the fins weathervaned the board back 100°, and the rider fell.
  - **Hence the fix:** the hips over the back foot. His verdict: "the board moves by itself ... the rider falls after".
- **`docs/research/snap-quick-2026-11-05/`:** the set-up at full effort, now the default. At SNAP_TWIST_FREQUENCY 16, the twist's reaction first turned the board away from the turn and cut the peak, to 132°/s against 148 at 9 m/s.
- **`docs/research/snap-fan-2026-11-05/`** and its `advisor-ruling.md`:
  - The sharper pivot was not built: every physical lever measured added little, or traded the rider's balance for the pivot.
  - Its probe-only yaw-moment ledger, `probes/yawLedger.patch`, is a template.
  - `?snapPivot=lean` (up to 70° of bank under Snap) was built opt-in at his pick.
- **`docs/research/snap-upturn-2026-11-08/`:** his words with `?snapPivot=lean&snapStamp=on&snapDepth=deep`: "I can't turn UP the wave ... The surfer gets confused and falls." The cause was `snapPivot=lean`: the riders fell in toward the face.
- **`docs/research/snap-stamp-2026-11-08/`:** `?snapStamp=on`.
  - Past 0.8 of stick, the upper body slams 0.15 m back for 0.25 s, then comes back.
  - It was sharper on static climbs, but on moving faces every Snap fell, the stamp included.
- **`docs/research/snap-carve-2026-11-08/`:** `?snapDepth=deep`. On still water 5 of 12 riders fell after the release (2 at Compress's depth); with `snapPivot=lean`, 11 of 12 at either depth.
- **`docs/research/rider-agile-2026-11-09/`:** two legs, on the older rider.
  - "a bare 40 N·m couple on the board reached 218°/s and slid the tail. The feet can give that. The limit is what the body can react, and whether the fins are loaded when it pushes and when it comes back."
- **`docs/research/snap-legs-2026-11-10/`:** `?snapLegs=drive`. The legs extend as the board comes round.
- **`docs/research/snap-rail-change-2026-11-10/`:** the cutback turns the old way first, for about 0.5 s. `?snapCross=on` halves that, but it misses the bar and the falls are unchanged.
- **`claude/snap-body-yaw`** (e76081d6, never merged; `docs/research/snap-body-yaw-2026-11-05/README.md` on that branch): `?bodyYaw=on` lets the body turn on its own over the board. His two moves still fell with it on: 0 of 40 riders stayed on, against 2 of 40 without it.
- **The reverse-turn rounds:** `docs/research/stability/reverse-turn` through `reverse-deep` (3.8o–3.8t), and their consult-log entries of 2026-12-03.
- **How the Surfer Moves v95** (on `claude/ride-everything`): steps 5a, 5d and 5e.

## 5. Scope

### Phase 1: today's snap measured and taken apart (probe-only, registered)

**Drives.** Register them before any row.
- **D1, flat water:**
  - straight, at 7, 9 and 11 m/s, his way;
  - Snap with a full steer each side, held 0.6 s and 1.0 s, then let go;
  - also a 0.5 steer, to check that the stick still sets the sharpness.
- **D2, the face:**
  - C2b's held start, on both waters: today's, and the right water (`&flowW=kinematic`);
  - the board placed at 0.5–0.7 of the face's height, heading up the face, at 8–11 m/s;
  - Snap with a full steer down the face (a snap off the top);
  - add a cutback snap, toward the curl, if the held start allows it.
- **D3, from a real catch:** `hisway:sline`, with its turn back down replaced by Snap and a full steer.
  - The snap is pressed where the S-line turns back: above 0.6 of the face, or after 1.2 s.
  - Seeds 1–5.
- **D4:** the stability report's Snap rides, as they are.

**Arms.**
- A0: his address, as in `docs/research/stability/held-line/REGISTRATION.md`:26.
- A1: A0 plus `&reverseDip=sink-pace-compress`.
- Others only by amendment.

**Per snap, measure:**
- **The heading,** in the water's frame, from the press:
  - the time to 45° and to 90°;
  - the heading at +0.5 and +1.0 s;
  - the peak yaw rate.
- **The path and the slip:**
  - the path is the board's velocity through the water;
  - the slip between the heading and the path, at the centre and at each fin (each fin's attack);
  - the time each fin spends past FIN_STALL.
- **The body:**
  - the roll and the rider's lean;
  - the twist: asked, held, and its torque on the board;
  - the weight along the board and the feet's pressure;
  - the legs' depth.
- **The speed** through the water and over the ground: before the press, and at +0.5, +1 and +2 s.
- **How it ends:**
  - the balance reserve's low;
  - on, or a fall, with its cause and time.
- **After the release:**
  - the swing back toward the old heading (the weathervane);
  - the time until the fins grip again (attack back under 18°).

**The decomposition.**
- Ledger the yaw moment by term, about the composite centre, as snap-fan's `yawLedger.patch` did, adapted to the new rider:
  - the hull's pressure ahead and behind;
  - the rails;
  - each fin;
  - buoyancy;
  - the water's inertia;
  - the rider's twist;
  - the lean carried with the board.
- Name what limits the pace, by term and with rows. The candidates:
  - the set-up's pace (the twist and the shift), and how much of it the balance takes back;
  - the twist's reaction, which first turns the board away;
  - the fins holding under the stall, and the hull's yaw resistance (the wetted length and the trim);
  - the lean carried rigidly with the board, and the yaw inertia it adds;
  - the lean's cap (SNAP_RADIUS) and pace (LEAN_IN_RATE), and the rail lagging the lean;
  - the weathervane.

**Bins:**
- the speed at the press: 6–8, 8–10 and 10–12 m/s;
- on the face, also the height and the heading at the press.

### Phase 2: the fix, or the options

**If the limit is the rider's own movement** and a physical change follows, build it behind an off-by-default `src` option. It acts only while Snap is held, or in a short window right after its release.
- **Examples, not prescriptions:**
  - an unweighting before the drive (the legs rise, then load);
  - the shoulders' wind released through the hips at the drive;
  - the weight driven past the fins for a moment and back (the stamp's idea, on the new rider);
  - the body turning over the board instead of being carried with it.
- **Name it in an amendment.** Use the rider-switch pattern that `?hipLead` and `?frontPump` use:
  - a `devParam` switch in `src/game/PhysicalMode.ts` (`hipLeadSwitch()` at :1607);
  - spread into `surfZoneConfigFor`'s config (:653);
  - carried through `SurfZoneConfig` into `AttachedRiderOptions`.
- **Every default path stays byte-unchanged.** With the switch on and Snap not held, every row also equals A0 byte for byte.
- **No hidden force and no scripted yaw.** Every new moment comes either from the rider's body, with its reaction on the body, or from the water.
- **The stick keeps the turn.** A half stick still carves.

**Stop after phase 1 and hand back the options** if any of these holds:
- the limit is on the board's or the water's side (the fins' law, the hull's yaw resistance, the weathervane);
- the fix needs a direct push or a design choice;
- every physical lever trades the rider's balance for the pivot (his rule of 2026-11-05).

Give each option with its cost and a picture. These are Vicente's calls.

**Phase 3, optional, only if phase 2 passes:** the drawn arms, wide and level as the wind-up and the exit (clip 41 at 16.2 and 17.4 s).
- They are drawing only, behind the same switch.
- Report them apart from the physics.
- Today the game draws them wide only when the balance is nearly gone.

## 6. Lines

Register these before any row. The registration may tighten them, never loosen them.
- **The order of judging:**
  1. stability and agility together (his main objective);
  2. then realism;
  3. then speed.
- **The setup:** Big waves on `vb` at the Canyon (rule 16), his address, 8 s.
- **Seeds:** 1–5 first. An arm that passes runs again on the held-out seeds 6–7, with the predictions written first.

**Agility: the snap's pace (his target)**
- **G1:** with a full steer on D1–D3:
  - the median time from the press to a quarter turn (90° of heading) is at most 0.8 s, which is about a 0.3 s wind-up plus the clip's 0.5 s swing;
  - the heading's middle 60° (from 15° to 75°) takes at most 0.4 s, so at least 150°/s.
  - Report the whole distribution, and A0's and A1's.
- **G2:** the stick sets the sharpness.
  - The median heading turned by +1.0 s rises with the stick: 0.5 below 0.8 below 1.0.
  - A 0.5 stick does not slide the tail: its fins stay under the stall.
- **G3:** no other turn is slower.
  - With Snap not held, every row equals A0 byte for byte, with the switch on.
  - Check the first up turn (phase 22's L6: the heading by 1.2 s, every pair, median, within 2°).
  - Check the turn back (3.9j's G3).

**Stability**
- **S1:** falls during a snap, and in the 2 s after its release (D1–D3), are no more than A0's. This is his rule: "If the sharper pivot can't be had without falls, don't force it."
- **S2:** balance falls by 8 s on 1a, hw and the snap drives are no more than A0's.
- **S3:** the stability report (`npm run report:stability`).
  - Run the quick report after each `src` change, and the full report before the hand-back.
  - With the switch off, it equals the baseline exactly.
  - With it on, list and explain every regression in CLAUDE.md's wording:
    - a ride that lasted and now falls;
    - a balance fall 0.25 s or more sooner;
    - a lowest reserve down by more than 0.10.
  - Its Snap rides will move. Each regression among them is explained too.

**Realism: what the earlier attempts got wrong**
- **R1, the board carries on along its heading.**
  - The slip at the fins may pass the stall, so the tail breaks loose. It is back under 18° within 0.4 s of the swing's end.
  - The slip at the centre peaks under 45°. (Snap-stance round 2 ran 60–70° off the path and stalled to 0.2 m/s.)
- **R2, no weathervane back:** after the release, the median swing back toward the old heading is at most 15°.
- **R3, reported, not a pass line:** where the body is through the swing (the hips against the rear foot, the trunk, the shoulders), against clip 41's frames.

**Speed**
- **V1:** the median speed lost per 90° turned is no more than A0's Snap, and stalls by 8 s are no more than A0's. A stall is a balance fall under 6 m/s.

**Pass:**
- G1–G3, S1–S3, R1 and R2 are met, and V1 is not worse.
- A change that passes only by trading one line for another is reported as that trade.
- An arm that misses G1 is reported as partial, with its numbers, if both hold:
  - it closes at least half the gap from A0 to G1;
  - it meets S1–S3.

## 7. Process and git

**The worktree:** `<scratch>/wt/fast-snap`, made by the coordinator (branch `claude/fast-snap` from 31718979).
- `node_modules` is a symlink to the main checkout's, and it is never staged. `.gitignore`'s `node_modules/` does not match a link.
- Never write inside `.claude/worktrees/`.
- Never touch the main checkout's branch, and never switch or reset it.
- Runs and bundles go under `<scratch>/39r/`.
- `queue.py` from round 3.9k's parts 4 and 5 (`claude/ocean-states`, `claude/climb-hold`) is a template.

**Game processes:** at most 2 at a time. Round 3.9k part 5 runs beside you with 3, and the machine total stays at most 8.
- Your queue reads `<scratch>/39r/caps` ("MINE LIMIT") before each start.
- It starts nothing while `<scratch>/39r/HOLD` exists; a running job finishes.
- I may also send HOLD and RESUME by message.
- Start no server.

**Registration:** commit `docs/research/stability/fast-snap/REGISTRATION.md` before any registered run. It holds:
- the predictions, with probabilities;
- the drives and the arms;
- the measures, the lines and the controls.

Smoke runs before it are allowed, and must be disclosed. Amendments are dated, and committed before the rows they govern.

**Controls:**
- A0 equals 3.9q's A0 runs wherever a drive and seed are shared (the files phase 22 compared against).
- With the switch off, every row equals A0 byte for byte.

**Docs:**
- The README, the tools and `out/` go in `docs/research/stability/fast-snap/`.
- Committed text has no local paths (write `<scratch>`).
- The edits needed in How the Surfer Moves (on `claude/ride-everything`) go in the hand-back, as a list anchored on version 95's text.

**Git:**
- Never `git add -A`, never commit `node_modules`, never a bare `git stash`. Stage only your paths.
- Push with `git push origin "HEAD:refs/heads/claude/fast-snap"`, and verify with `git ls-remote`.
- Every commit ends with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- No PRs, no merges, no default or baseline change, and no serving.

**Privacy:** before each push, grep the diff and the messages for `/Users/|@gmail|@1global|@1Global`. Vicente's email and personal details never go in a commit.

**Shell:**
- Run Python with `-I`.
- In zsh an unquoted `$var` does not word-split: use `${=var}` or Python.
- zsh reads `$R:src/...` as a modifier, so write `"${R}:src/..."`.
- Run `date -u` in its own call before writing any time.

**Read first:** CLAUDE.md, and the surfer and wave handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`), both on `claude/ride-everything`.

## 8. Hand-back (to the coordinator)

1. **The branch head,** confirmed with `git ls-remote`.
2. **Phase 1:**
   - today's snap pace, per drive and bin, for A0 and A1;
   - what limits it, by term, with the rows and the code lines.
3. **Phase 2:**
   - either the switch: its name, the lines changed and the physical reason, with the lines per bench, the controls, and the quick and full stability tables;
   - or, if you stopped, the options with their costs.
4. **The registration's timing:** each commit's time against the first run of the batch it governs.
5. **The How the Surfer Moves edits,** as a list.
6. **For Vicente:**
   - a picture (PNG) for his question: the board's heading over time, for A0 and for the switch or the options, against the clip's quarter turn;
   - four or five plain lines.
