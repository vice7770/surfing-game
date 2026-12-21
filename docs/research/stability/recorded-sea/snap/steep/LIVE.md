# Canyon steep Snap · Live comparison checkpoint

21 December 2026 · `codex/snap` · tested game at `83de2afc7` · No game edits or playtest yet.

**Current swell.** We need an ordinary turn that survives the whole exit. On Big B with the pocket flow and spread 600, seeds 4, 6 and 11, four placements each and the 39 existing approach commands, only 22 of 468 combinations reached the steep reversal. A missed paddle counts for all its scripts. Every order was on the third placement of seed 4 or 6. With RT held and the stick centred on tick 80, none of the no-RB controls stayed up for three seconds. The longest lasted 2.267 s. Repeating selected approaches with the face controller active during RB did not rescue the exit. These failures cannot all be blamed on Snap.

**Archived swell.** On seed 6 wave 2 at spread 150, the 0.2 s R54, R55 and R56 approaches reproduced all nine archived control, early and late tap records. RB on ticks 25–39 threw R55 and R56 off at 1.183 and 1.167 s. Substituting their matched no-button ankle/hip or twist requests for just the first four ticks, separately or together, failed to save either. A positive 100 N·m request through the grip limit on ticks 25–32 lost all three. Keeping the face controller active through Snap while preserving knee timing kept all three up through 5.1 s. On R55 at tick 33 the across-board velocity relative to the feet dropped from 1.182 to 0.334 m/s and the remaining lateral margin rose from 0.244 to 0.808. This is one wave. No arm completed the [registered Snap](../score.py).

**Next.** Finish the wider screen on seeds 7, 8, 12 and 13. Select by the no-button control alone, at least 0.25 reserve at the fork and standing through tick 306. Compare the quarter-second RB tap starting on 25 or 37 with its paired face-controller version. Keep the rider course, nose progress, fin dwell and survival separate. If no control lasts, revisit the approach before recommending a button timing. Keep game defaults unchanged.

[Results](live-turns.csv) · [Compressed traces](live-pairs.jsonl.gz) · [Prior measurement definitions](CONTINUITY.md). Time is in seconds from the common reversal step at 60 Hz. The live solver runs the same paired riders without dense recordings. The archived screen keeps the 17 original support fields. Channel and transfer runs append signed board-local speed across in m/s, capture frequency in inverse seconds, turn-signed active twist and ankle torque in N·m. The first 41 copied controls matched the uninterrupted parents. The wider screen is pending and excluded from this archive.

From the repo root, recount with the first two commands. Regeneration needs installed dependencies and a fresh scratch directory named `for-codex`. The last command starts the pending extension.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/live_review.py"
python3 -B "$T/build.py" --flow --snap --continuity --live-snap
python3 -B "$T/live_snap.py" aligned
python3 -B "$T/live_snap.py" channel
python3 -B "$T/live_snap.py" transfer
python3 -B "$T/live_review.py" --collect --write
python3 -B "$T/live_snap.py" wider
```
