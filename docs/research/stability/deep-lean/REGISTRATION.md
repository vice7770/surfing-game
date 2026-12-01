# 3.8c registration: the counterfactuals' lines and the fix test's lines, before their numbers

*Builder: Claude Opus 5.5, xhigh effort, 2026-12-01, written about 17:20–17:30 UTC. Branch `claude/deep-lean`, from the
brief `fe5dacfe`. No counterfactual and no fix ride had been run when this was written. Only the braced control
(`ctl-braced`, the probe with no knob) was running, and it is a control, not a counterfactual.*

## 0. What was read before this registration (Q2, from rows that already existed)

*Rows: 3.8a's `fix-braced` (`<scratch>/38a/runs/fix-braced`) and 3.6z's switch-on rows (`runs/today36z`). Readers:
`tools/chain.py`, `tools/lever.py`, `tools/bounds.py` in `<scratch>/38c/`. Canyon Big seeds 1–3, the 36 full-stick turns per
stance, tS 1.0–2.5, signs toward the steer.*

1. **The board answers the same moment with the same rail in every stance.** The rider's roll moment on the board (the
   roll ledger's `rider` residual) binned against the rail, at 8.5–10.5 m/s, gives about the same rail per bin in tall,
   Compress and the tuck. The deep rail is lower because the deep moment is lower, not because the hull answers it
   differently.
2. **The rider's roll moment is the load times the centre of mass's offset inside the felt vertical** (regression slope
   0.72–0.88, r 0.77–0.85 per stance). Early in the steer (tS 1.25–1.75) the deep body leans by the same angle or more
   inside the felt vertical (Compress 6.4°, tuck 7.4° against tall's 6.2° at 1.5–1.75) but, lower, moves its centre of mass
   fewer metres (0.060 and 0.051 m against 0.079 m), so it puts less moment into the board (braced, 1.75–2.0: 55 and
   51 N·m against 68.5). The hull is soft past about 50–60 N·m, so the shortfall costs 5–13° of rail.
3. **No bound binds.** The ankle's commanded rest sits at its range or the rail's bite on 6–9 % of the steer's frames in
   every stance (not more in the deep ones); the ankle torque uses a median 32–40 % of the soles' moment (load × 0.13 m);
   the wanted centre of pressure is past the support on 3–6 % of frames.
4. **The ankle across is 800 N·m/rad at every depth**, which is 1.32 m g L standing tall, 2.07 in Compress (L ≈ 0.54 m)
   and 2.86 in the tuck (0.39 m). Net of gravity, the passive spring holds a centre of mass displaced across by
   (k − m g L) / L² per metre: 271 N/m tall, 1,417 Compress, 3,423 the tuck. Statically, one degree of ankle rest moves
   tall's centre of mass about 59 mm, Compress's 19 mm and the tuck's 11 mm. The sources (Q4's agent) give intrinsic
   ankle stiffness under m g h in every posture measured, all upright; none measured it crouched.

**So Q2 points first at the ankle's passive spring against the weight's lever at depth** (the brief's open items 1 and 3,
which in this model are one factor: the centre of mass's across offset meets k / L² from the ankle and m g / L from
the weight).

## 1. The counterfactuals (Q3): probe-only, labelled as diagnostics, never served

*All on `?legTwist=braced` with his address `&cueLater=on&plantFloor=6&flows=three`, Canyon Big Hs 2.4 m Tp 14 s,
organic seeds 1–3, `PERIODS=12`, the full stick ±1 from tS 1.0 for 1.0 s, the probe `lean-probe.ts` (3.8b's twist probe
with `DIP` and two read-only `w` fields). Labels by the report's own cause rule (`stability-report.mjs --mode full --only
big --reuse`, with the run's own address). Today = 3.6z's switch-on rows; braced = 3.8a's `fix-braced` (reproduced first by
this branch's bundle: `ctl-braced`).*

**The question for each:** does the factor close the deep turn's gap to tall, and at what cost in stability?

**The line for each (registered):**
- **Closes** the gap: the median Compress − tall heading by tS 2.5 (the same run's tall, the same seed, wave and side)
  moves from braced's −13.2° to −6.6° or nearer 0 (half the gap or more).
- **Partly:** it moves by 2° to 6.6°. **Does not:** by less than 2°.
- **The cost:** Compress and Crouch balance falls against braced's 9 and 6; lasting rides lost against today and
  against braced.
- Reported beside it, for every run: balance falls (inside / after the steer), lasting rides, lost rides, H by tS 2.5
  paired with today and with braced, the turn against tall, the swing, the straight rides; and the chain (moment, rail,
  centre of mass offset) over tS 1.25–2.25 against braced.

### CF-A `ankleLever=0.846`: the ankle's spring against the weight's lever (open items 1 and 3)

- **The change, in the body only:** the across ankle's spring and damper × min(1, L / 0.846 m), L the leg's length now
  (`legLength`). Every stance then keeps tall's ratio k / (m g L) = 1.32: about 511 N·m/rad in Compress (L 0.54), 369 in
  the tuck (0.39), and tall's own spring softens during its knee drop (548 at 0.58 m). The damping keeps its 0.1 s.
  The balance's picture keeps today's 800 / 80. The legs' twist keeps the ankle's 800.
- **Its mechanism, predicted:** over tS 1.25–1.75 the deep rider's roll moment up by 15 % or more against braced, and the
  rail by tS 2.0 up by 3° or more.
- **Predicted:**
  - Compress: H against braced +3 to +8°; against tall −5 to −10° (**partly**, possibly **closes**); balance falls 8–14.
  - Crouch: H against braced +3 to +10°; balance falls 5–12.
  - Tall: H against braced −2 to +4°; balance falls 10–16.
  - Lost rides: 0–2 per stance.

### CF-B `designDepth=0`: tall's design row for the deep stance, in the balance only (the brief's item 2)

- **The change:** the balance's design (model, gains, filter, reference) is scheduled at depth 0 whatever the leg's
  depth (3.6c's knob). The body is unchanged.
- **Predicted** (from 3.6c, where on today's physics it kept 3 of 13 deep straight rides up to +3.0 s):
  - Compress balance falls 24 or more of 36, Crouch 28 or more, most inside the steer; too few rides up at tS 2.5
    (under 8) to read the turn.
  - Tall: its design no longer follows its knee drop; balance falls 9–17, H against braced −4 to +4°.
  - **Does not** close the gap, by falling.

### CF-D `DIP=0.4, DIP_BACK=0.2`: a short drop into the turn from the deep stance (the brief's item 5)

- **The change:** the player's own keys only, no new motor: the held Compress (or the tuck) is let go 0.4 s before the
  steer and pressed again 0.2 s after it starts, so the legs rise and then drop during tS 1.2–1.5. Only the deep scripts
  are ridden; tall is braced's.
- **Predicted:**
  - Compress H against braced −2 to +3°; balance falls 5–13.
  - Crouch H against braced −2 to +5°; balance falls 2–10.
  - **Does not** close the gap: 3.8a's CF7 put tall's own drop at 2.9° of tall's turn.

### Not run, with the reason

- **The ankle's range at depth** (the brief's item 4): Q2 shows it does not bind (§0 item 3), so it is not run. In the
  game the ankle across has one symmetric range (±0.25 rad of rest) at every depth, so toe side and heel side are the
  same body by construction (the posture sits on the stringer; `foldTrunk`'s note).
- **The fore-aft place of the weight** (open item 4): §0 item 1 (the same rail for the same moment in every stance) says
  the board's answer does not depend on the stance; not run. The advisor is not consulted unless a question about the
  board in the water comes up.
- **The delay** (open item 5): 3.8a's CF3 measured it (67 ms: Compress +1.96°).

## 2. The fix test's lines (Q5)

- **The leading fix** is named in an addendum after the counterfactuals are read and before any of its rides, with its
  predictions. It is tested behind a switch that is off by default and pinned off online, on top of `?legTwist=braced`.
- **Rule 9's four lines, on the 36 Compress turns paired with today:**
  1. balance falls ≤ 9;
  2. the paired heading median by tS 2.5 ≥ 0;
  3. no ride that lasts today falls;
  4. no group of the stability report (`--mode full`) with more balance falls than today.
- **Reported beside the lines:**
  - Compress's H against braced, and its gap to tall (braced −13.2°). **The agility goal:** close that gap with no more
    balance falls than braced's 9.
  - Crouch and tall the same way; the straight rides; the test wave (the full report's tw groups).
- **The traps, decided now:**
  - A fix that keeps the falls down by turning less does not pass.
  - A fix that turns more but falls more is a **trade**, reported as a trade, never as progress.
- **Controls:** with every switch off the quick report 26 of 26 and the full report 227 of 227 identical to the
  baselines, the byte check at the reference, the gain lock 5 of 5 with its file unchanged, 3.8b's twist-picture lock,
  `tsc -b` clean, and every knob and switch inert when off.

## Addendum 1 (2026-12-01, about 17:40 UTC): the fix test named, after CF-A was read and before any fix ride

**Read before this addendum:** CF-A's rows and lines (`out/lines-cfA.out`, `out/chain-cfA.out`, `out/paired-cfA.out`),
and the braced control (`ctl-braced`: 106,189 of 106,189 f, o and w rows equal to 3.8a's `fix-braced`). **Not read:**
CF-B's and CF-D's rows (running). Nothing in §0–§2 is changed.

**What CF-A showed, in one line:** at tall's ratio of the ankle's stiffness to m g L, every stance turns more (paired by
tS 2.5 against braced: tall +7.3°, Compress +5.9°, Crouch +7.8°), and falls more (15 / 11 / 15 against 13 / 9 / 6); the
deep moment matches tall's through tS 1.75, but tall's own drop softens its ankle too, so the gap to tall in the same
run stays (Compress −14.7°, Crouch −10.6°).

**The leading fix: `?ankleLever=on`, on top of `?legTwist=braced`.**
- **The body:** the across ankle's spring and damper × min(1, L / 0.846 m), L the leg's length now: CF-A's law, as a
  switch (`AttachedRiderOptions.ankleLever`; `'body'` is frame for frame the knob, `ankleLever.test.ts`).
- **The picture:** the balance's plant gets the same ankle at each knot's height (× min(1, height / 0.84): 800 at 0,
  619 at 0.195 m, 524 at 0.30 m, 381 at 0.45 m), so its filter, prediction, gains and aim are built for the body it has
  (`DesignWeights.ankleLever`). No weight, sense, delay, bound or motor changes. 3.8b found that a picture matched to
  the body steadies (`half-est`); this is the same kind of change for the ankle.
- **Off by default, pinned off online** (`main.ts`), read only as `body` or `on`.

**Its lines are §2's.** Predicted:

| | balance falls | H vs today | H vs braced | lost vs today | gap to tall, same run |
| --- | --- | --- | --- | --- | --- |
| Compress | 7–12 | +1 to +5° | +3 to +7° | 0–1 | −12 to −16° |
| Crouch | 6–13 | −1 to +6° | +3 to +9° | 0–2 | −8 to −14° |
| tall | 12–17 | +2 to +8° | +4 to +9° | 1–2 | — |

- **Rule 9:** line 1 uncertain (the picture's model should take Compress back toward braced's 9); line 2 met; line 3
  uncertain; line 4 predicted to miss, because braced itself misses it (Medium 16 / 14, Snap 23 / 22) and the picture
  changes the design at every knot below tall's.
- **The agility goal** (close the gap to tall with no more falls than braced) is predicted **not** met: tall gains too.
- If it turns more and falls more than braced, it is reported as a **trade**.

## Addendum 2 (2026-12-01, about 18:09 UTC): the trade arm's full report, after the fix's Big bench and before any full report was read

**Read before this addendum:** CF-B's and CF-D's lines (CF-D relabelled with braced's twin rows, because it was ridden
without the twin: every fall read `wave` without them) and the fix's Big bench (`?ankleLever=on`: balance falls tall /
Compress / Crouch 10 / 6 / 4; Compress H −0.74° against today, −1.62° against braced; one lasting ride lost, s3 w3
Compress left, to whitewater at 4.70 s; so lines 2 and 3 miss on the bench). **Not read:** any full report (the
switch-off and `on` reports are running).

**Added:** the full report with `?legTwist=braced&ankleLever=body` (CF-A's law as the switch, the body only: frame for
frame the knob, `ankleLever.test.ts`), `--mode full --jobs 2`, bundles from `774891b9`, for line 4 and the regressions
of the version that turns. Its Big bench lines are CF-A's (lines 1 and 3 miss: Compress 11 falls, one lasting ride lost
to whitewater; line 2 met, +3.17°). **Predicted:** line 4 misses (braced already misses on Medium and Snap); more
regressions than braced's 16, the new ones mostly Crouch and tall turns that fall sooner (CF-A: Crouch 6 → 15). It is
reported as a **trade**, not as a pass.
