# Canyon · Get the rider through the change of edge

**Recommendation.** Keep the current wave and fins. First establish why the rider moves away from the turn as the planned lean advances. The first playable target is a bottom turn that carries speed into the climb and a controlled turn back down the face. Leave the Snap and tail release for the next milestone.

## What changes the priority

**Measured from the [saved S runs](support.csv).** From the fork to +0.20 s, the pocket rider’s bank moved away from the requested turn in **11 of 11** pairs still attached. Over that interval the recorded plan advanced toward the turn in all 11. The later planning deficit in the [force report](WHY.md) is real, but it does not explain that first discrepancy by itself.

| Median change in degrees, positive into the turn | Pocket | Plain | Median paired difference |
|---|---:|---:|---:|
| Planned lean | +2.49 | +2.00 | +0.42 |
| Measured rider bank | −4.68 | +2.97 | −7.73 |

These are endpoint changes at 60 Hz frames 0 and 12, each relative to its own fork. The 12th pocket start, tick 653, fell at +0.167 s. The paired differences are computed before taking medians. These selected approaches already differ in speed, balance and board position before the reversal.

**What the archive misses.** [The press logger](../../press.ts#L248-L252) records the advanced plan state `at[2]`. [The controller](../../../../../../src/physics/waterPicture.ts#L863-L901) uses the current reference before advancing that state, then [blends the commands](../../../../../../src/physics/waterPicture.ts#L1036-L1067). A plan can run with zero influence. A larger recorded plan change does not guarantee a stronger ankle command or enough support to execute it.

## First builder task · identify the first divergence

Use the original Big Canyon B water settings and S inputs from [the bench](COMMANDS.md). Start with an observation-only trace from the bottom-turn release to separation or two seconds after the order. Include the step before the command. The [existing fork](../../sea-probe.ts#L3778-L3794) is one step too late to isolate the first response. Verify that observation leaves the original paths, loads and separation times unchanged. Compare the same steering and Compress history when isolating a single change.

| Start | Question | Discriminating observation |
|---|---|---|
| Big 4 wave 1, R55, `in`, tick 917 | Where does the rider stop following the plan while still loaded? | Check the first 0.20 s, then +0.30 to +0.70 s. The pocket plan leads plain at +0.30 and trails at +0.40. At +0.60, 16% of foot force turns the rider, versus 38% plain. |
| Big 1 wave 9, R70, `std`, tick 671 | What comes first, rolling away or losing support? | Resolve the margin collapse at +0.217 s, the first light step and the posture fall at +0.550 s. Check the preceding climb too. |
| Big 4 wave 1, R55, `adj`, tick 926 | Can posture change the outcome at the same fork? | Compare S with the saved 0.30 m rearward target. At +0.60 the two carry similar loads but turn force differs by 0.199 body weights. This one survivor is a diagnostic control. |

Reuse [onsetRow](../../sea-probe.ts#L1433-L1471) and the [capture tap](../../sea-probe.ts#L1650-L1694). Keep a shared tick and substep index and record the actual values used during the solve.

1. **Control tick.** Record forward speed through water, planing flag and lean cap, actual held lean reference, proposed and accepted increase, pressure sample age, signed centre of pressure across the deck, `go`, blend share and final commands. The [brake](../../../../../../src/physics/waterPicture.ts#L887-L896) only delays a proposed increase into the turn. Count degrees actually withheld. The controller reads the [previous step’s force magnitude](../../../../../../src/physics/AttachedRider.ts#L4756-L4762) through a six-tick queue.
2. **Physical response.** Compare [ankle demand, allowed range, rest and torque](../../../../../../src/physics/AttachedRider.ts#L5506-L5532), hip swing and trunk torque with measured bank, pitch, signed rail angle, roll rate, local inflow, wetted area and roll impulses by source. Keep the planner’s scheduled rail angle separate from the angle between the deck and the water. Measure rider course, ground speed and signed lateral foot force alongside nose rotation.
3. **Fall.** At the last loaded substep, first light substep, first loaded substep back and separation, record deck-normal load, frozen flag, projected body offset, drift, available reach, posture error and active limit. [Capture](../../../../../../src/physics/humanBalance.ts#L510-L569) freezes below 0.20 body weights of normal load. The planner’s 0.30 threshold uses delayed total force.

## Pick one intervention from the evidence

- **If the held reference stalls while support is still available**, calculate how far the unmodified proposal would have moved the plan on that tick without the brake. Test a targeted planning change only if the missed advance would reach the actuators through the blend and limits.
- **If the reference advances and the command gets clipped or delayed**, isolate the first binding limit. Check its sign against the actual rail. The [rail limit](../../../../../../src/physics/AttachedRider.ts#L3519-L3529) restricts further roll onto the current rail, so a large angle alone does not establish that it blocks recovery.
- **If the command reaches the body and hull support changes first**, evaluate both water samplers for one substep with the same incoming board, rider, controller memory and applied commands. Repeat from each incoming history. Record differences in surface height and wetting before attributing any force change to slope. A sudden immersion change makes a prolonged water swap misleading.
- **If separation is the first unexplained event**, reconstruct the actual test from the substep inputs. Keep the fall thresholds intact unless the reconstruction shows a recoverable state was rejected.

## When to ask for a playtest

Compare any single candidate against the same 12 eligible pairs and a separate wave. Count falls as failures even when they precede the measurement window. Report two-second survival, entry and exit ground speed, rider course change and signed turning force. Keep the 11/12 plain survivors and the existing [bottom-turn and climb checks](https://github.com/vice7770/surfing-game/blob/2da9066fd9fbf09714c24eb81021f9f31e4f11c4/docs/research/movement-gaps.md#g1-standing-up-out-of-the-bottom-turn-so-that-the-nose-points-up-the-wave-at-the-lip) in view. Check the actual play settings too, since the bench enables the back-foot switch even in S.

Bring a side-by-side build for feel once the rider carries speed through a repeatable change of edge on more than one wave without losing the ordinary climb. The player’s question is whether the board comes under the surfer in time to steer down the face, with control over when to press the back foot. Keep the [existing Snap criteria](REPORT.md#what-happened-after-the-order) unchanged.

## Recount the planning comparison

Run from the repository root. This reads saved rows only.

```sh
cd docs/research/stability/recorded-sea/snap/steep
python3 -B - <<'PY'
from statistics import median
from readers import read

pairs = read()
both = [(group["S"], pairs["plain"][key]["S"])
        for key, group in pairs["pocket"].items()]
eligible = [(p, q) for p, q in both if min(p["trace"][0][3], q["trace"][0][3]) >= .25]
kept = [(p, q) for p, q in eligible if min(len(p["trace"]), len(q["trace"])) > 12]
assert (len(eligible), len(kept)) == (12, 11)
for name, column in [("plan", 17), ("bank", 4)]:
    def change(r):
        return r["rows"][2][column] - r["rows"][0][column]
    values = [(change(p), change(q)) for p, q in kept]
    gaps = [p - q for p, q in values]
    print(name, *(round(median(v), 3) for v in (*zip(*values), gaps)))
    sign = 1 if name == "plan" else -1
    assert all(sign * p > 0 and sign * (p - q) > 0 for p, q in values)
PY
```

— Codex, 2026-12-18 · Planning recommendation from saved observations at `89894b3af`. No new rides or gameplay changes.
