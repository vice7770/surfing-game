# Order 9: on bent legs the lean follows the stick quicker on its way out (`?leanIn=quick`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 18:36 UTC. Built by Codex at the owner's word ("leverage codex if needed for some of this work"), checked by the orchestration. Branch `claude/lean-in` 4249ff4e1, three commits on `claude/back-foot-8c`: Codex's, and two of the orchestration's, which give the quicker pace by the fold of the legs. The switch is off unless the address asks for it; online rooms pin it off.*

## 1. Why

The owner asks for quicker turns that don't cost balance. Section 34 of [measured/README.md](../recorded-sea/measured/README.md) found that nearly all of the press's sooner turn is its quick lean, and section 35 rode the quick lean in every turn, without a button: 2084 whole rides on 18 recorded seas.

| | the owner's game | the quicker lean |
| --- | --- | --- |
| up 8 s after the stand, of 2084 | 348 | 389 (16 lost, 57 won) |
| the same on Big, Compress, one second of stick, of 376 | 45 | 79 (2 lost, 36 won) |
| the same on Big, Crouch, one second of stick, of 188 | 33 | 47 (1 lost, 15 won) |
| the nose round one second after the stick, Big, Compress | 19° | 26° |
| the same in Crouch | 19° | 23° |
| the owner's pump on Big, up after 8 s, of 268 | 36 | 33 (6 lost, 3 won) |
| climbs in Compress on Big, up after 8 s, of 188 | 29 | 26 (4 lost, 1 won) |
| two seconds of stick on Big in Compress, down by 5 s, of 188 | 135 | 150 |

## 2. The rule

On every substep `h`, where the lean asked follows the stick (`AttachedRider.ts`, the balance by prediction):

```
out   = own · leanAsked < 0  or  |own| > |leanAsked| + 1e-9        // the lean asked goes further out, or over to the other side
up    = the surfer has stood for 0.8 s
still = |leg.rest − leg.rest of the last substep| < 0.15 m/s · h   // the legs keep their length
quick = out and up and still, no Snap, no front pump
fold  = (−leg.rest − 0.10 m) / (0.29 − 0.10 m), between 0 and 1    // Compress 1, Crouch (0.195 m) 0.5, standing tall 0
pace  = the greater of today's pace and, if quick, (1 + fold) times the stance's own (Compress 160°/s, Crouch 120, tall 80)
```

Only with a planned balance (`waterPicture=plan` or `face`) and only on the new rider. The way back keeps its pace. A press of the back foot keeps its own, three times.

**Why by the fold of the legs.** Codex's first version had twice the pace in every stance. Standing tall it gained 2 to 3° after a second and no rides (16 of 230 up after 8 s either way), and threw 10 more of 220 within 2.5 s of the stick (2 fewer): on straight legs the load swings back harder, and a fast board rolls flat under light feet. In Crouch twice the pace kept more surfers up (55 of 230), but the balance bar then showed red for 0.15 s at the start of two turns in three and 5 more of 218 were thrown early. At one and a half times it is 47 of 230, one turn in five for 0.08 s, and 2 of 218.

## 3. The checks

| | Check | Result |
| --- | --- | --- |
| L1 | The built switch against the bench copy the choice was made with | One- and two-second turns in Compress, steering and standing tall: 2134 of 2134 rows equal. Crouch and the climbs: the bench copy had 1.5 and 2 as fixed numbers and the switch takes them from the legs, so the rows differ a little; 4 of 460 rides end more than 0.1 s apart |
| L2 | The switch off against the owner's build 43aae5e12 | 300 of 300 rows equal (ten drives on two seas) |
| L3 | Tests for each line of the rule, each seen to fail with its line taken out | 11 tests, 7 lines, all seen to fail. Type check clean |
| L4 | The whole suite | On 635a2a962, the commit it stands on: 4788 pass, 3 fail (the three old ones: two planing-speed cues of the peeling wave, one kept uniform). On 4249ff4e1 it runs since 18:23 UTC; its result goes into the pickup |
| L5 | The full stability report on the owner's address, now against this | 203 rides, 111 last with and without it, 92 fall with and without it. No ride that lasted falls, and no lowest bar is down by more than 0.10. Three falls come 0.25 s or more sooner: Big 2 wave 16 in Compress, left 4.37 → 3.57 s and right 4.63 → 3.97, and the test wave in Compress, left 4.65 → 4.33. Each is a stall: the course is 10 to 15° further round and the board is under 3 m/s. How far the board's way of travel has turned one second after the stick (median): Compress 14.5 → 20.6°, Crouch 15.7 → 17.8° |
| L6 | The owner's pass rule for a balance change (handoff, item 9) | No ride of the report that lasts today falls, and no group has more falls. The falls on Big in Compress are not halved (a second of stick, down by 8 s: 331 → 297 of 376); this is a turning change. In the first second the board turns further in both stances (medians, L5 and section 35) |

## 4. What is not settled

- It is a turning change: the falls of a one-second turn go down, those of a two-second turn come sooner.
- Where the board does 11 m/s or more as the stick goes over, it throws 2 of 20 Crouch turns in the next 2.5 s (Big 3 wave 3 at 12 m/s, both sides; none today). By the speed 0.6 s after the stick they are the same 2, of 70.
- The owner hasn't ridden it.
