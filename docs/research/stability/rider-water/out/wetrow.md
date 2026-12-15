# WETROW run: `hisway:climb`, seed 1, `on` (his address + &fastRail=on), Big, Canyon vb; rows by phase

radii (m): [0.1713, 0.1795, 0.1079, 0.1079, 0.1079, 0.1235, 0.1235]

## The spheres: share of standing steps wet (applyWater share > 0.01)

| phase | steps | pelvis | torso | head | leftArm | rightArm | leftLeg | rightLeg |
|---|---|---|---|---|---|---|---|---|
| stand | 145 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| first turn | 130 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.02 |
| line | 41 | 0.46 | 0.32 | 0.17 | 0.20 | 0.12 | 0.76 | 0.88 |
| up turn | 381 | 0.03 | 0.03 | 0.00 | 0.01 | 0.02 | 0.01 | 0.02 |
| turn down | 52 | 0.19 | 0.10 | 0.02 | 0.10 | 0.08 | 0.13 | 0.12 |
| top | 143 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | 0.01 | 0.22 |

## Why the legs are wet (wet leg-steps, ordered exclusive split, REGISTRATION.md §7)

- **first turn** (2 wet leg-steps): (a-sink) hollow open, rail>=10 2 (100%)
- **line** (67 wet leg-steps): (a-sink) hollow open, rail>=10 59 (88%); (c) outside the planform 8 (12%)
- **up turn** (10 wet leg-steps): (a-sink) hollow open, rail>=10 4 (40%); (c) outside the planform 4 (40%); (c) face above a dry deck (board sample dry) 2 (20%)
- **turn down** (13 wet leg-steps): (a-sink) hollow open, rail>=10 7 (54%); (a-sink) hollow shut, rail>=10 4 (31%); (b) below a dry deck plane 2 (15%)
- **top** (33 wet leg-steps): (a-sink) hollow open, rail>=10 28 (85%); (a-sink) hollow open, rail<10 5 (15%)

## The water's yaw moment on the board against the rider's (N·m, about the board's centre, world up; medians and means)

| phase | steps | water yaw median | water yaw mean | yRider mean | mean |water| / mean |yRider| |
|---|---|---|---|---|---|
| stand | 145 | +0.00 | +0.00 | -1.61 | 0.000 |
| first turn | 130 | +0.00 | +0.00 | -15.14 | 0.000 |
| line | 41 | +0.00 | -57.13 | -11.66 | 4.450 |
| up turn | 381 | +0.00 | -12.26 | -65.56 | 0.187 |
| turn down | 52 | +0.00 | -12.94 | -6.85 | 1.026 |
| top | 143 | +0.00 | -0.69 | -12.70 | 0.047 |

First turns' lock windows ([lock, lock + 1.5 s], 451 steps), in the turn's sense: water yaw mean +3.80 N·m, median +0.00; yRider mean +18.99; steps with any sphere wet 66; water yaw mean over the dry-sphere steps +0.00

## R2 per sphere: (share > 0, force != 0) cells {'(False, False)': 5881, '(False, True)': 58, '(True, True)': 302, '(True, False)': 3}; exceptions 61
   (6, 2.9667, 'rightLeg', 0, 0, [0.02, 0, -0.01])
   (6, 2.9833, 'leftLeg', 0, 0, [0.01, 0, 0])
   (6, 2.9833, 'rightLeg', 0, 0, [0.06, 0, -0.04])
   (6, 3, 'leftLeg', 0, 0, [0.04, 0, -0.01])
   (6, 3.0333, 'pelvis', 0, 0, [0.01, 0, 0])
   (6, 3.05, 'pelvis', 0, 0, [0.03, 0.01, -0.01])
   (6, 3.0667, 'pelvis', 0, 0, [0.08, 0.01, -0.02])
   (6, 3.2, 'head', 0, 0, [1.67, 6.83, -1.44])
