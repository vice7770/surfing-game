"""Whose skin is it round the armpit: the ribs stay with the trunk, the arm's share fades along the arm and across the two folds."""
import numpy as np


def unit(v):
    return v / np.linalg.norm(v)


def ease(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def shoulders(points, weights, names, joints, edges, marks):
    """The arm's share under the shoulder joint as a smooth field in space (people.json, `shoulders`, metres):
    `along` from where to where down the arm it grows to the whole, `ribs` from where to where inwards of the arm's axis it falls to nothing."""
    out = weights.copy()
    a, b = np.r_[edges[:, 0], edges[:, 1]], np.r_[edges[:, 1], edges[:, 0]]
    count = np.bincount(a, minlength=len(points)).astype(float)

    def spread(values, fixed, rounds):
        for _ in range(rounds):
            mean = np.stack([np.bincount(a, values[b, i], len(points)) for i in range(values.shape[1])], 1) / count[:, None]
            values = np.where(fixed[:, None], values, (values + mean) / 2)
        return values
    for side, k in (("Left", 1), ("Right", -1)):
        limb = [i for i, n in enumerate(names) if n.startswith(side) and ("Arm" in n or "Hand" in n)]
        rest = [i for i in range(len(names)) if i not in limb]
        joint, axis = joints[side + "Arm"], unit(joints[side + "ForeArm"] - joints[side + "Arm"])
        p = points - joint
        along = p @ axis
        inwards = np.array([-k, 0.0, 0.0])
        inwards = unit(inwards - axis * (inwards @ axis))
        deep = p @ inwards
        old = weights[:, limb].sum(1)
        here = (np.linalg.norm(p, axis=1) < 0.40) & (k * points[:, 0] > 0) & (along < marks["along"][1] + 0.06)
        mine = ease(along, *marks["along"]) * (1 - ease(deep, *marks["ribs"]))
        # Over the joint and on the arm's outer side everything stays as it was.
        part = ease(-p[:, 2], *marks["below"]) * ease(deep, *marks["inside"]) * here
        share = old + (mine - old) * part
        share = spread(share[:, None], part < 0.02, marks["rounds"])[:, 0]
        others = weights[:, rest]
        total = others.sum(1)
        sure = total > 0.35
        known = spread(np.c_[np.where(sure[:, None], others / np.maximum(total, 1e-9)[:, None], 0), sure.astype(float)], sure, 80)
        ratio = known[:, :-1] / np.maximum(known[:, -1:], 1e-9)
        ratio = spread(ratio, part < 0.02, marks["rounds"])
        inside = weights[:, limb] / np.maximum(old, 1e-9)[:, None]
        bare = old < 0.02
        inside[bare] = 0
        inside[bare, limb.index(names.index(side + "Arm"))] = 1
        change = (part >= 0.02) & (ratio.sum(1) > 0.5)
        out[np.ix_(change, limb)] = (inside * share[:, None])[change]
        out[np.ix_(change, rest)] = (ratio * (1 - share)[:, None])[change]
    return out / out.sum(1, keepdims=True)
