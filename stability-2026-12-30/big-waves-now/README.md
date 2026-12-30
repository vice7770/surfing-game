# Big waves with the sea worked out once a step (`waterSteps=one`): the stability report

30 December 2026, ridden on the M1 between 15:56 and 20:48 UTC. Code: `main` 72e86d935 for today's side, `claude/big-waves-now` c67a515b1 (that `main` with the two speed repairs) for the others; the page's own list of switches; the report's full mode, Big seas 1 to 3. `main` 83e64731d rides the same (the M4 Pro compared three rides row for row).

**Result: no ride is worse, and it changes the rides far less than a change that means nothing.**

| Against today | `waterSteps=one` | every step in at least two parts (a harmless change: chance) |
| --- | --- | --- |
| Waves the surfers stand on (18 today) | the same 18 | 15 of them, and one other |
| Rides | 162 | 144, 135 of them on both sides |
| Last their 5 s, today and now, on the waves both sides ride | 126 and 127 of 162 | 101 and 103 of 135 |
| Regressions by the report's rules | **0** | 46, in 40 rides |
| The same rules with the sides changed over | 5, in 4 rides | 29, in 20 rides |
| The same ride to the last digit | 10 | 0 |
| How far a fall moves, the middle one and 9 of 10 | 0.03 and 0.22 s | 0.05 and 1.75 s |

- **The four rides that gain:** sea 1 wave 5 `none:right` (the least part of the balance 0.007 to 0.142), sea 2 wave 15 `hisway` and `crouch:left` (they fall 0.33 and 0.32 s later), sea 3 wave 6 `none:left` (fell at 2.45 s, now lasts, least part 0.005 to 0.202). Fewer than chance brings; so it is no gain either.
- **Why chance is so large:** all nine surfers of a wave share one paddle-in. A wave they miss is nine rides gone at once: 25 of the 46 regressions in the second column are such rides.
- **What these rides can't tell:** the first repair (the steep wall for less work). The report works out every place on the wall for itself, and its rides end before the reef's corner; on sea 1 all 45 were the same to the last digit, as they must be. That repair is judged by rides at the wall of their own.

Files: `one.txt` and `chance.txt` (every difference, by the report's rules, then wave by wave), `rides-*.jsonl` (one line a ride, as the report writes them).
