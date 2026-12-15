# The late press: registration

*Builder: Claude (Opus 5.5), medium effort. Written 2026-12-15, 19:13 UTC, on `claude/late-press`, from the work order
[BRIEF.md](BRIEF.md) at 7b27afa4. Pushed before any wave row of this round exists. Later changes are dated amendments in §6.*

## 0. What I had seen before writing this

- **The switch** is built and its unit tests pass (4d4b8021).
- **Flat water** ([press-order.txt](press-order.txt)), so I know the piece starts on the press there and turns the board
  further with L2 held at 9 to 13 m/s. With R2 alone it turned further at 9 m/s. At 10 m/s the rides with it fell sooner. At 11 m/s
  and up every ride falls within 0.2 s of the crossing, switch or not.
- **3.9z phase 2's saved rows** of `hisway:rev` and `hisway:revR`, seeds 1 and 2: I ran the readers on copies of them under
  the new names, to test the readers. So I know that on those drives most late falls are stalls: of the 21 rides up at the
  crossing, 19 ended in a stall, 2 lasted, and none was a balance fall by the rule below.
- **No row of the `late:` drives.**

## 1. The runs

- **The bench:** [late-probe.ts](late-probe.ts), a copy of the stance table's probe. Its header lists the changes.
- **The address:** Vicente's of 2026-12-15 (b4a0dd21), whole, in [jobs.txt](jobs.txt). Big on the Canyon, 8 s a ride.
- **Two arms in one process a seed:** `off` (the address) and `on` (the address and `&lateDip=on`), seeds 1 to 5.
- **18 drives an arm:** `hisway:rev`, `hisway:revR` and `late:<l2|r2>:<m05|p05|p10|p20>:<rev|revR>`. The stick is full one
  way from tS 1.0 and full the other way from tS 2.0 to 3.0. Compress is held from tS 0.2, let go 0.3 s before the crossing
  and pressed again 0.05 s before it, or 0.05, 0.10 or 0.20 s after it (3, 6 or 12 steps after the step the crossed stick
  is first sent on). `l2` also holds the crouch at 1 from tS 0.2 to the end.
- **`today`:** the same probe on b4a0dd21's own `src`, without the switch's code, seed 1, every drive. It is L3's first half.
- **L4:** `report:stability`, quick, with the address's switches, off and on. Its own address still carries `deepen=on`.

## 2. Words

- **A ride** is an arm, a way of holding, a lateness, a side, a seed and a wave, with a stand. **A pair** is the same ride in
  both arms. **A cell** is a way of holding at +0.05, +0.10 or +0.20 s, left first and right first together.
- **X, the crossing:** the first standing step whose stick (`f.st`) is opposite to the first stick sent.
- **The heading** is the board's (`o.hdg`), in degrees, as change since X, toward the new side.
- **The falls,** in this order. *Before:* the ride fell before X. *Stall:* the median speed through the water (`f.vW`) over
  the attached steps from 0.6 to 0.3 s before the fall is under 6 m/s (3.9z's rule). *Balance:* the rest whose cause is
  `balance`. *Other:* the rest. *Lasting:* no fall by 8 s.

## 3. The lines

- **L1, the falls.** In each cell, balance falls at most today's + 1, and lasting rides at least today's − 1. Summed over the
  six cells, no more balance falls than today. Stalls are listed apart.
- **L2, the turn,** at X + 1.0 s, on the pairs up there in both arms. In each cell:
  - the median of the paired differences (on − off) is above 0, and at least two thirds of the pairs are higher;
  - on the rides that are also up at X + 1.0 s in the same drive with R2 at −0.05 s (off): the median won back (on − off) is at
    least half the median lost (−0.05 s, less the late press, both off). If nothing is lost there, I say so.
- **L3, nothing else moves.** As text: `off` equals `today` on every row of seed 1. `on` equals `off` on every row of the
  `m05` and `hisway` drives, seeds 1 to 5.
- **L4.** The quick report's rides are the same with the switch on and off.

**Beside the lines,** deciding nothing:
- every fall after the crossing, stalls included, within 1.0 s of it, within 2.0 s and by 8 s; the rides lost and saved, and
  the falls 0.25 s or more sooner or later. *Because most falls here are stalls, L1 alone could pass on very few falls. If
  the falls within 2.0 s go up, I say it beside L1.*
- from X to X + 1.0 s, on the same pairs: the lowest bar (`f.res`) and the pairs it drops by more than 0.10; the deepest leg
  (−`w.le`) and the deepest asked (`w.hd`); the lightest feet (`w.lf` over body weight, `b.mr` × 9.81) and the rides under
  0.2; the old-way swing (the most the heading goes on the old way);
- the speed through the water at X + 2.0 s, on the pairs up there; the heading at X + 0.5 s;
- the turn and the falls by side and by seed; a 95 % interval on L2's median (10,000 resamples of the waves).

## 4. The controls ([tools/controls.py](tools/controls.py), after seed 1 and again on all five)

- **R0:** `hisway:rev` and `hisway:revR`, both arms, equal 3.9z phase 2's rows as text, row for row.
- **R1:** in every `late:` ride every row before the press is the same in both arms, as text.
- **R2:** the rider's switches as built (`bothHeld=deeper`, `lateDip` absent or `on`, no `deepen`). The press is on its step.
  The turn back starts on the crossing in every `m05` ride up there, in both arms; in no late ride with the switch off; and
  with it on, in every late ride up at the press, on the press's step.
- **R3:** [tools/second.mjs](tools/second.mjs) recounts every number of §3's lines and of the readings beside them. It shares
  no code with [tools/tables.py](tools/tables.py) and finds the crossing from the rider's own count of reversals.

Seeds 2 to 5 start only if seed 1's controls pass. If R0 fails I stop and say where.

## 5. What each outcome means

- **All four lines pass:** the switch is ready for Vicente to ride.
- **L1 or L2 missed in some cells:** I report them and say what I would try. I build no second version.

## 6. Amendments

None.
