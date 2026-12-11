# 3.9k part 4, the ocean states: registration

*The builder (Claude Opus 5.5), surfer track, 2026-12-11, written from about 11:03 UTC, before any registered run. Branch
`claude/ocean-states` from e56363a7 (his ride build `claude/ride-look-legs` a8cabeee with `claude/one-physics` 68d9ab0c merged
in). The plan is the inventory `docs/research/new-rider/ocean-states/INVENTORY.md` on `claude/the-record` 7c43c4b3 (§3). A
measurement only: no `src` line, no default and no fix. Vicente picks the fixes from the rows; this round recommends none.*

[M] is read from code or rows, [I] is inferred. T is today's water; K is the same address with `&flowW=kinematic`.

## 0. Step 0: the plan rechecked against this base

**What moved between the plan's base (68d9ab0c) and this one (e56363a7).** `git diff 68d9ab0c e56363a7` touches, in the
physics, only these; each was read at code level.

| change | where | under the address below | [M] |
| --- | --- | --- | --- |
| front pump (3.9o, 3.9p) and hip lead (3.9l) plumbing | `RideSession.ts` (+13: the `frontPump` input, two options passed on) | `rider.pressFrontPump()` returns at once with the switch off; the options are absent | yes |
| the front pump's push | `BoardBody.ts` (+2) | `rider.frontPumping` is false unless `fpOn` and a force is set | yes |
| the thrown lip's `struckMass` | `DetachedSurfer.ts`, `AttachedRider.strikeBy` | `parcel.struckMass ?? old`; only the thrown lip's sheet carries it, and that lip exists only at the pool (`thrownLipOn` needs `spot === 'pool'`) | yes |
| `AttachedRider.ts` (+407/−6) | hip lead, front pump (push and legs), their probes and resets, `renderPoint` split | every new branch is behind `this.hipLead`, `this.fpOn` or `this.fpLegs`, all false without `?hipLead`/`?frontPump`; the stance's `asked`, `compressing` and `caught` gain terms that are false or zero with the pump off; `renderPoint` adds the arm swing only with the pump on and only to the hands (the leash's ankle is the feet, 5 and 6) | yes |
| wobble knobs | `wobbleKnobs.ts` | seven new knobs, all at identity; the probe's `control` row now prints them | yes |
| the wave code | `SurfZoneSimulation`, `SurfZoneRunner`, `crashCurve`, `SweptCrash`, `sweptLoft`, `BreakingFront`, `faceAnchor`, `thrownLip/*` | the thrown lip, the crash curve's case frame and the swept crash's thrown rows all need `thrownLipOn` (pool only); the runner's lip strike changes only with the thrown lip | yes |
| the sea guard, the look switches | `src/game/seaGuard.ts`, `src/scene/water/*`, `PhysicalMode` | drawn or frame-rate only; none is imported by the probes' physics | yes |
| `scripts/stability-ride.ts` | `hipLead` added to its `RIDER_KEYS` | not a harness of this round | yes |

None of it acts on a lying, paddling, ducking or swimming body, or on a riderless board, under the address below. Controls C1,
C3 and C4 test that on rows.

**§0 premises.**
1. **The sit is drawn only.** Confirmed: `stageBlend.ts:111–116` (`sitAfter` 2 s, `sitSlow` 0.5 m/s, `handRest`). Correction:
   `SIT.hipsOver` is `stagePoses.ts:552` (its note `:533`), not `:530`.
2. **K reaches every physical state through one sample.** Confirmed: `PhysicalSurfWater.ts:721–730` (`flowW === 'kinematic'`)
   and `SurfWaterBodyField.ts:19–23` (the swimmer's sample is the board's `SurfWater`). Unchanged files.
3. **On `PlaneWater` K is T by construction.** Confirmed: `flowW` is read only by `PhysicalSurfWater`.
4. **Main ships without `flowW`.** Confirmed at `origin/main` ef78cb8f. The ocean files (`BoardRecovery`, `duckingBody`,
   `Leash`, `Breath`, `DetachedSurfer`) are now equal to main's; `RideSession` differs by option plumbing (and 3.9o's input).
   The `struckMass` exception of §0.4 is gone: this base carries it, as main does.
5. **Today's body in these states is the shared one.** The `rider=new` gates moved: `AttachedRider.ts:3690`, `:3930`,
   `:4636`, `:6019`, `:7355` (were `:3583`, `:3823`, `:4512`, `:5639`, `:6960`). The smoke run below found the flat duck dive
   under his address equal to the old rider's 2026-10-31 numbers to the centimetre (disclosed in §6).

**The line references that moved** (the text at each is the same; only the numbers changed):

| file | plan's lines | this base's |
| --- | --- | --- |
| `RideSession.ts` | `place` :499; `step` :556–572; duck start :575–576; `plateAllowed` :582; `surfer.start` :595; reel :609–615; `tryGrab` :618; `beginDucking` :630; `stepDucking` :648–675 (grip :659, timeout :669–672); `backOver` :685; `holdInside` :708; `climbOn` :734–756 | :510; :567–583; :588–589; :595; :608; :622–628; :631; :643; :661–688 (:672, :682–685); :698; :721; :747–769 |
| `AttachedRider.ts` | climb :2251–2260 (`CLIMB_TIME` :2256); `climbFrom` :3644; `release` :4016; `handLocal` :4165–4189; `waterForces` :6067–6116 (`onDeck` :6089); `updatePosture` :7362–7414 | :2290–2299 (:2295); :3751; :4123; :4287–4311; :6462–6511 (:6484); :7763–7815 |
| `SurfZoneRunner.ts` | `seat` :588; retry :791; held down :823; `launchRide` :919 | :606; :809; :845; :941 |
| `DetachedSurfer.ts` | `WATER_DENSITY` :138; `SHAPE_TIME` :254; ease :477–484; `step` :642–739 (heading :728; thrust :733–748) | :143; :259; :482–489; :647–744 (:733; :738–753) |
| `BoardBody.ts` | `step` :961 | :961 (unchanged) |

**The harness references (§3).** The probe and the duck report are byte-equal on both bases.
- `speed-probe.ts`: `MODE=flat` is `flatMode` at :1216, `proneRow` :1106, `RIDER_KEYS` :1246, `surfZoneConfigFor` used at
  :1223, :1266 and :1295. Confirmed. The `BARE` refusal is the `throw` at :1268 (the plan's :1347–1350 is the comment beside
  the empty `bares` map).
- **Correction to H2's design.** The plan has "variants T/K in one process". That cannot run: `flowW` is a sea option, not a
  rider key, and `organicMode` stops a variant whose config differs from the base's outside `RIDER_KEYS` (:1296–1299). The
  sea is the base address's. So T and K run as separate processes on the same seed, as 3.9k's K0 did; the bodies are ghosts
  (`addReaction` is a no-op), so the waves still match by seed and index.
- **Correction to H3's scope.** `scripts/duck-dive-report.ts` builds the practice swell from `DEFAULT_PHYSICAL_SETTINGS`
  with `new RideSession()` (the old rider's options). It has no lineup and no rows. H3 is therefore a copy in this folder
  (`duck-ocean.ts`) with one opt-in flag; the report itself is not touched.
- **Organic drive facts the D lines inherit** [M]: the organic drive never calls `session.strike` (no lip strikes on its
  riders) and never calls `holdInside` (no bounds push). The duck report strikes its paddlers with the lip and does not
  hold them inside.

**His current ride address** differs from the address below in `&barBreak=vb` (the sea; used here on the Canyon, as K0),
`&frontPump=legs` and `&reverseDip=sink-pace-compress` (both act only standing: the pump's step needs `phase === 'standing'`;
the dip's trigger is in `prepareBank`, called only under `if (this.upright)`, `AttachedRider.ts:4633–4645`) and the look switches (drawn only). None reaches these states [M].

## 1. The address

`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` + `&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`
(3.9i's, `prone-probe/REGISTRATION.md:45`). On the Canyon, Big, `&barBreak=vb` is added (K0's sea). K adds `&flowW=kinematic`.

## 2. The harness additions (probe-only)

**H1, `FLAT_SEQ`** (`speed-probe.ts`, `MODE=flat`; unset, `flatMode` runs as before). His rider's options, `PlaneWater` 20 m deep,
a fresh `RideSession` per case, each placed prone at rest (`place`).
- `bare`: the rider taken off before any step (`board.rider = undefined`, as the duck's own start does) and the board alone
  stepped, the plate not allowed. Settled 15 s from level; then placed at rest (`BoardBody.place`, zero velocities) from the
  settled state turned 15° in roll (`roll15`), 10° nose up (`pitch10`) and moved 5 cm down (`heave5`), 10 s each. Rows every
  frame (`bare`).
- `duck`: 2 s lying (`rest`), or 2 s lying and 4 s paddling (`cruise`), as `duck-probe.ts`; then the duck input held 1.5 or 3 s;
  then let go for 10 s. Rows every frame (`dk`), one summary per case (`dkx`).
- `fall`: placed prone at 4 m/s (`prone-fling4`) or standing at 5 m/s (`standing5`, `followSurface`), stepped 0.5 s with
  nothing pressed, then `separate('balance')` if still on; then 20 s of a script. Rows every 6th frame (`fw`), one summary per
  case (`fwx`).

**H2, `TAIL=reel+swim:20`** (`speed-probe.ts`, `MODE=organic`; unset, nothing changes). A rider that comes off (after standing,
or a prone knock-off) is pushed to its own list at its fall frame and stepped from the next frame for 20 s with the `both`
script. `stepRider` is not changed, so every other row is the same with or without it. Rows every 6th frame (`sw`), one
summary per fall (`swx`).

**H3** (`docs/research/stability/ocean-states/duck-ocean.ts`, a copy of the duck report with `--ocean '<extra>'`; without it the
copy is the report). With it: Canyon B, Big, through `surfZoneConfigFor` with his address plus `<extra>`; his rider for the
paddlers and the still-water reference; the dives read; a paddler that comes off swims back (`both`) while its setback keeps
the report's own inputs on still water; an idle rider at the ride's lineup (`rideLineupAlong/Offset`, organic's place, nose
to the beach) for 20 s, a new one every 20 s of sea, apart from the episodes; dives and swims are followed past their episode
(dives to their end and lying, or 12 s from the press; swims to lying or 20 s). Rows `dv` (dives, every 6th frame), `il` and
`ilx` (idle) to `--rows`.

**The scripts** (off the board only; on it nothing is pressed):
- `idle`: nothing.
- `swim`: the stroke, the stick steered to the board's middle (`2 × angle`, clamped), the grab tried every frame.
- `reel`: the pop-up pressed once and the reel held.
- `both` (= `reel+swim`): the stroke steered to the board and the reel held.
- `away`: the stroke steered away from the board.

**Start states** are set directly (`place`, `BoardBody.place`, `separate`). No `applyImpulse` or `impulseAt` anywhere.

## 3. The controls (pass or fail)

- **C1:** H1's bundle with `FLAT_SEQ` unset against 3.9i's `<scratch>/39i/runs/flat/flat.jsonl`: every `q` row equal, field for
  field, in order; the `control` row equal apart from `shift` (3.9i's amendment A1 added it after that file) and the `done` row.
- **C2:** H1 on K against H1 on T: every row equal apart from the `control` row's `search`.
- **C3:** H2's bundle with `TAIL` unset, K, Big `vb`, s1–3, against K0 (`<scratch>/39k/runs/b1/K/big_s{1,2,3}.jsonl`, the
  K jobs of `<scratch>/39k/jobs-k0.txt`): every row equal in order, the `control` row (its `knobs` now list seven more, all at
  identity, and `spinUp`) and `done.seconds` aside. **Free check C3b:** H2's TAIL runs on T and K, with their `sw` and `swx`
  rows taken out, against K0's T and K rows by the same rule.
- **C4:** `duck-ocean.ts` without `--ocean`, seed 2, 3 min, against `docs/research/duck-two-body-2026-10-31/canyon/final-seed2.json`:
  the JSON equal (every result's setback, depth, kept and fall, and the episode counts). `scripts/duck-dive-report.ts` is
  byte-unchanged on the branch (`git diff` empty).
- **C5:** `duck-probe.ts` unchanged (old rider), its output against `duck-probe-output.txt`: every line equal.

A control that fails is rerun on 68d9ab0c (its own base) to separate the harness from the moved code, and the D lines it
anchors are held until it is explained. C1 anchors H1 (D1 flat, D2 flat, D3, D4 flat); C2 the flat T/K reading; C3 D1's and
D4's Canyon rows; C4 D2's and D5's Canyon rows; C5 D2's flat rows against 2026-10-31.

## 4. The D lines (describe only; nothing passes or fails)

Per fall type and water: the median and the range; the count. Where both waters fall on the same wave (H2: seed, wave and
script; H3: seed, episode and variant), the pairs are reported matched (K − T per pair, the median and range).

- **D1, the swim back** (states 3–6). Clock from the separation (`tSep`): to the grab (the hold starts), to the climb on (the
  rider attached again; `climb` or `prone`), to lying (attached, not climbing, prone); the chest-to-board distance at the
  separation; the swimmer's speed through the water (`away`, `sv` median over 2–20 s); the peak leash tension; the lowest
  breath; re-falls (off again after a climb on); the first empty breath (the game's rescue); a snapped leash. Flat (H1,
  2 falls × 5 scripts), Canyon falls (H2, `both`), Canyon knock-offs (H3, `both`).
- **D2, the duck dive** (state 7). The deepest deck (middle), nose and tail under the surface; the pitch at 0.3 s (the step
  read with the clock at 0.3 s, as `duck-probe.ts`); the largest roll; roll-rate sign flips per second of press (all flips,
  and "large": both sides past 0.5 rad/s); the end (`hand-back`, `timeout`, `grip-lost`) and its time after letting go; lying
  again after letting go; kept (not `grip-lost`, and on, ducking or holding at the end); the lowest breath. Flat (H1) and
  Canyon (H3: on top, early, on time, late, on time 15 m inside), with the report's setback and depth on T and K.
- **D3, coming back up** (H1 `dk` rows): after letting go, the deck's depth and the pitch against time to the hand-back; the
  board's net vertical water force (`Fy`, the sum of `BoardBody.forces`' vertical parts, the step's mean); the join's speed
  (the swimmer's centre of mass against the board, the last ducking frame before the hand-back).
- **D4, the board alone** (state 8). Flat (`bare`): the settled pitch and the nose's and tail's bottom over the surface; the
  roll, pitch and heave decay: the period (mean of the intervals between successive same-sign peaks of the angle's or the
  height's deviation from its settled value) and the damping ratio (`ζ = δ / √(4π² + δ²)`, `δ` the mean log-decrement of
  successive peaks while above 5 % of the first). Canyon (H2 `sw` rows, from the fall to the grab): the board's vertical
  velocity against the surface's rise along its path (`dEta`, the surface under the board this frame less last frame's, over
  the step) — reported as the median of `vy − dEta` and its absolute value; the drift (`dr`, the board's horizontal speed
  against the surface flow 5 cm down); the spin (`|ω|`); the board's middle bottom over the surface (`cM`).
- **D5, lying idle on the swell** (H3 `il` rows): per idle rider, over its 20 s: the median and range of pitch, the nose's and
  tail's bottom over the surface, the drift; matched T/K by seed and rider number; the riders knocked off.

## 5. Jobs, processes, timetable

`jobs.txt` (20 jobs), run by `tools/queue.py` from bundles built by `tools/build.sh` from the committed state. At most 3 of
mine (the coordinator's 11:00 UTC cap) and none started that takes the machine above 8.

| batch | jobs | at once | wall [I] |
| --- | --- | --- | --- |
| A: flat | H1 T, H1 K, C1, C5 | 3 | a few minutes |
| B: Canyon falls | H2 T s1–3, H2 K s1–3, C3 K s1–3 | 3 | 3 × about 15–20 min |
| C: Canyon duck and idle | C4, H3 T s1–3, H3 K s1–3 | 3 | 7 jobs, about 3 × 20–30 min |

About 2.5 h of runs from about 11:15 UTC, then the readers. Runs and bundles stay in `<scratch>/39k4/`.

## 6. Seen before this registration (disclosed)

Two smoke runs from an uncommitted bundle (`<scratch>/39k4/smoke/`), to check the additions run:
- H1 on T (`FLAT_SEQ=bare,duck,fall`): I read the `dkx` and `fwx` rows. The flat dives match the 2026-10-31 two-body table
  (deck 0.61 m, nose 0.97 m, roll 21° and lying again 3.2 s after letting go from rest), and the roll rate flips about 26
  times per second through the press. The prone and standing falls with `reel` or `both` lie again within 1.7–4.2 s.
- H2 (K, seed 1, 3 periods) and H3 (`--ocean` on T, 0.75 min) to check that their rows are written.

## 7. Amendments

**A1 (11:12 UTC, after batch A's rows were read, before any Canyon row of the registered runs).**
- **D4 flat's decay.** The riderless board on still water comes back with one overshoot and no second peak (roll, pitch and
  heave), so the registered peak-to-peak period and log-decrement cannot be formed. Added beside them (`tools/flat.py`): the
  time to 1/e of the release, the first overshoot as a share of the release, and from it the damping ratio
  (`ln OS = −πζ/√(1−ζ²)`), the damped period (twice the time to the overshoot) and the natural period.
- **H3's T/K matching.** The duck report starts a new episode when all its paddlers are done, and when they are done depends
  on the water, so episode numbers need not name the same waves on T and K. H3's dive and knock-off rows are compared pooled per
  water, not pair by pair. The idle riders (D5) start at fixed sea times, so they stay matched by seed and rider.
- **The H3 `.md` header** names the practice swell under `--ocean` (the copy's text is the report's). Only its JSON and rows
  are read.

**A2 (11:28 UTC, after H2's T seed 1 rows; before any K row of H2 and before any row of the jobs it adds).**
- **Why.** With the `both` script the swimmer grabs the board 0.37–0.45 s after a ride's fall (T s1, three falls), so D4's
  Canyon window "from the fall to the grab" holds three or four rows a fall. It cannot describe the free board.
- **What.** Six more H2 jobs, the same in all else, with `TAIL=idle:20`: nobody swims or reels, so the board is free on its
  leash for 20 s after each fall (`h2i`, T and K, s1–3, queued after C3). D4 Canyon is read on them over 0–20 s by the
  registered definitions; the `both` runs keep D1. Same bundle, no code change.
- **C3b on T s1 passed before this** (12,876 rows of 12,876 equal to K0's T s1, the `sw`/`swx` rows left out).

**A3 (13:05 UTC, after C4's result; before any H3 row is read).**
- **C4 fails.** The copy without `--ocean` (seed 2, 3 min) gives 8 measured episodes against the 2026-10-31 file's 7, and 55
  results against 44; all six cases differ (`out/controls-C.out`). `scripts/duck-dive-report.ts` is unchanged on this branch.
- **As the brief says,** the original `scripts/duck-dive-report.ts` is rerun, same command, on 68d9ab0c and on e56363a7
  (two bundles under `<scratch>/39k4/c4x/`, run by hand within the caps after the queue's H3 jobs have started). Equal
  results on the two mean the change came before 68d9ab0c (275 `src` commits lie between the reference's 02ae066e and
  68d9ab0c; not bisected in this round); the e56363a7 run also tests the copy against its original.
- **Held:** D2's and D5's Canyon rows (the ones C4 anchors). They are reported as rows, marked held, with no reading drawn.
