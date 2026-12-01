# 3.8e: the board stopped before the edge while the stick is held

*Builder: Claude Opus 5.5, high effort, 2026-12-01 23:20 UTC – 2026-12-02. Branch `claude/roll-edge`, from the brief
`48c8a9e2` (on `claude/lean-metres` `a5f71279`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md`.*

(work in progress: the results sections are written as the rows come in)

## 1. The design, its key and its chain

### 1.1 The switch

- **`?rollEdge=on|low|tall`** (off by default, pinned off online in `main.ts`). `AttachedRider.edgeLean`, called in
  `predictiveBank` on the balance's own tick after 3.8d's `metresLean` and before `PredictiveController.tick`. It changes
  only the lean handed to the balance: a reference change under rule 10, with `leanMetres` or alone.
- **The key (rule 2): the balance's own prediction of now** (`predictor.predicted`, the model's signs, filled on its
  previous tick):
  - the board's roll toward the steer, −side × φ̂ (x₀);
  - the rider's moment on the board toward the steer, the model's ankle torque −side × [k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇)]
    (k 800 N·m/rad, c 80 N·m·s/rad, the body's own ankle);
  - the body's own lean toward the steer, −side × θ̂ (x₂), which the lean sent is eased toward.
- **When:** a deep stance asked (Compress or the crouch; `tall` adds standing tall, a check only), the stick past its
  deadband, and both the roll and the moment at or past the level. It lets go once either is a band below (2°, 5 N·m).
- **What:** the lean sent is the lean (the stick's, or `leanMetres`' sent) less a cut toward the steer. While the edge is
  on, the cut moves toward the lean less the body's own lean, at the lean's own pace (1.4 rad/s); otherwise back toward 0
  at the same pace. The cut is never negative and never more than the lean, so the lean sent is never more than without
  the switch, and never on the other side. After the release the edge is off, the cut eases out, and the lean sent
  follows the stick down at or below M's.
- **The levels** (registered from 3.8d's rows, `REGISTRATION.md` §0): `on` 22° and 65 N·m; `low` (the margin arm) 20°
  and 60 N·m.
- **Why not hold the lean sent.** In 3.8d's rows the lean sent reaches 95 % of its top by tS 1.55–1.65 (medians), and the
  board nears the edge at about tS 1.9: a hold at the edge would change almost nothing. The design eases the lean back
  toward the body's instead (the brief's second form).
