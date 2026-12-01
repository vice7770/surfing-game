# 3.8d: the deep stances asked for the lean in metres, and the return

*Builder: Claude Opus 5.5, high effort, 2026-12-01, from about 19:50 UTC. Branch `claude/lean-metres`, from the brief
`555799cc` (on `claude/deep-lean` `66a0da05`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`e29a002a`, with the
build, before any bench row was read).*

(draft: filled in as the runs are read)

## 1. The design and its chain

### 1.1 What the balance asks today

*The balance's own steady turn (its aim), read with `steady-metres.ts` from the design table: plant floor 6, rail 0.35
rad, the stick's full lean 50°, no ride. `node <scratch>/38d/explore/steady.mjs`.*

| 9.5 m/s, rail 0.35 rad | tall (0 m) | Compress (0.30 m) | tuck (0.45 m) |
| --- | --- | --- | --- |
| the ankle torque the aim holds, N·m | 121.8 | 108.5 | 97.0 |
| the board's roll in the aim, deg | 42.8 | 38.2 | 34.1 |
| the yaw rate in the aim, deg/s | 54.2 | 48.3 | 43.1 |
| the lean inside the felt vertical in the aim, e = θ − atan(v r / g), deg | 7.5 | 10.8 | 13.9 |

- **The aim already asks the deep stances for less.** For the same stick the balance plans 11 % (Compress) and 20 % (the
  tuck) less ankle torque, which is the moment on the board, and so less roll and a slower turn.
- **Asking the deep stance for k × the lean, k the ratio of those torques per unit of lean** (here 1.12 and 1.26), gives
  its aim tall's board roll and tall's yaw rate within 0.2 %. The balance's model, too, answers the same moment with the
  same board. So the moment and the metres are one target: M = the load × the centre of mass's offset (3.8c §1.3).
