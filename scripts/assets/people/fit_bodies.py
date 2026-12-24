"""Fits the CC0 bodies to a surfer's own skeleton: same joints, same height, the sculpted forms kept.

blender --background --factory-startup --python fit_bodies.py -- <base folder> <today folder> <out folder> [man woman]
Today's skeletons come from today_bodies.py. The limbs turn and stretch bone by bone, the trunk and head by smooth
curves over the height. The weights are worked out on the fitted cage and go with it into the game.
"""
import json
import os
import sys

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from faces import calm, face  # noqa: E402
from shoulders import shoulders  # noqa: E402
from subdivide import carry, subdivision  # noqa: E402

PRE = "mixamorig:"
FINGERS = ("Thumb", "Index", "Middle", "Ring", "Pinky")


def unit(v):
    return v / np.linalg.norm(v)


def rotation(a, b):
    """The smallest turn that takes direction a to direction b."""
    a, b = unit(a), unit(b)
    v, c = np.cross(a, b), a @ b
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def stretch(axis, along, across):
    axis = unit(axis)
    p = np.outer(axis, axis)
    return p * along + (np.eye(3) - p) * across


def curve(x, xs, ys):
    """Monotone cubic through the points, straight outside them."""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h, d = np.diff(xs), np.diff(ys) / np.diff(xs)
    m = np.concatenate([[d[0]], np.where(d[1:] * d[:-1] > 0, 2 * d[1:] * d[:-1] / (d[1:] + d[:-1] + 1e-12), 0), [d[-1]]])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1)
    t = (x - xs[i]) / h[i]
    s = np.clip(t, 0, 1)
    y = (ys[i] * (1 + 2 * s) * (1 - s) ** 2 + ys[i + 1] * s * s * (3 - 2 * s)
         + h[i] * (m[i] * s * (1 - s) ** 2 - m[i + 1] * s * s * (1 - s)))
    return y + np.where(t < 0, t * h[i] * m[0], 0) + np.where(t > 1, (t - 1) * h[i] * m[-1], 0)


def neighbours(loops, sizes):
    ends = np.cumsum(sizes)
    nxt = np.arange(len(loops)) + 1
    nxt[ends - 1] = ends - sizes
    e = np.sort(np.c_[loops, loops[nxt]], axis=1)
    return np.unique(e, axis=0)


def geodesic(co, edges, start):
    import heapq
    adj = [[] for _ in co]
    for a, b in edges:
        w = float(np.linalg.norm(co[a] - co[b]))
        adj[a].append((b, w))
        adj[b].append((a, w))
    d = np.full(len(co), 9.0)
    d[start] = 0
    q = [(0.0, start)]
    while q:
        x, u = heapq.heappop(q)
        if x > d[u] or x > 0.16:
            continue
        for v, w in adj[u]:
            if x + w < d[v]:
                d[v] = x + w
                heapq.heappush(q, (x + w, v))
    return d


def source_joints(co, edges, marks, today, side):
    """The joints of the free body, from its landmarks (people.json) and, along the fingers, from their tips."""
    k = 1 if side == "Left" else -1
    j = {n: np.array(v) * [k, 1, 1] for n, v in marks["joints"].items()}
    where = {}
    for finger in FINGERS:
        tip = marks["tips"][finger]
        if k < 0:  # the body isn't exactly mirrored: the nearest vertex to the mirrored tip
            tip = int(np.argmin(np.linalg.norm(co - co[tip] * [-1, 1, 1], axis=1)))
        d = geodesic(co, edges, tip)
        t = [today[f"{side}Hand{finger}{i}"] for i in (1, 2, 3)]
        size = marks["hand"]
        last = marks["last"][finger] * size
        reach = [last, last + np.linalg.norm(t[2] - t[1]) * size, last + np.linalg.norm(t[2] - t[0]) * size]

        def ring(r):
            near = np.abs(d - r) < 0.0045
            near &= np.linalg.norm(co - co[tip], axis=1) > r * 0.75
            return (co[near].min(0) + co[near].max(0)) / 2
        three, two = ring(reach[0]), ring(reach[1])
        far = ring(min(reach[2], marks["web"][finger]))
        one = two + unit(far - two) * (reach[2] - reach[1])
        for i, p in zip((1, 2, 3), (one, two, three)):
            where[f"Hand{finger}{i}"] = p
        where[f"Hand{finger}4"] = co[tip]
    j.update(where)
    # The thumb's first joint lies deep in the ball of the hand, out of the reach of a ring round the thumb: where today's hand has it.
    def frame(q, pre):
        along = q[f"{pre}HandMiddle1"] - q[f"{pre}Hand"]
        over = q[f"{pre}HandIndex1"] - q[f"{pre}HandPinky1"]
        over = unit(over - unit(along) * (over @ unit(along)))
        return np.c_[unit(along), over, np.cross(unit(along), over)], np.linalg.norm(along)
    (now, long), (free, longer) = frame(today, side), frame(j, "")
    j["HandThumb1"] = j["Hand"] + free @ (now.T @ (today[f"{side}HandThumb1"] - today[f"{side}Hand"])) * longer / long
    return {f"{side}{n}": p for n, p in j.items()}


def smoothed(values, edges, rounds):
    n = np.bincount(edges.ravel(), minlength=len(values))[:, None]
    for _ in range(rounds):
        s = np.zeros_like(values)
        np.add.at(s, edges[:, 0], values[edges[:, 1]])
        np.add.at(s, edges[:, 1], values[edges[:, 0]])
        values = 0.5 * values + 0.5 * s / n
    return values


def character(points, quads, weights, names, marks):
    """Draws muscles and bones out: what stands out from the smoothed form stands out more. Hands, feet and head stay."""
    edges = np.unique(np.sort(np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
    out = points - smoothed(points, edges, marks["muscle_size"])
    out -= smoothed(out, edges, marks["muscle_size"])
    a, b = points[quads[:, 2]] - points[quads[:, 0]], points[quads[:, 3]] - points[quads[:, 1]]
    normal = np.zeros_like(points)
    for i in range(4):
        np.add.at(normal, quads[:, i], np.cross(a, b))
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    calm = weights[:, [i for i, n in enumerate(names) if any(k in n for k in ("Hand", "Foot", "Toe", "Head"))]].sum(1)
    height = (out * normal).sum(1) * np.clip(1 - 1.5 * calm, 0, 1)
    height = np.clip(height, -0.006, 0.006) * marks["muscle"]
    return smoothed(height[:, None] * normal, edges, 1)


def build_up(points, quads, weights, names, joints, marks):
    """A fuller neck round its own middle, and soft swellings along the skin's own direction (a list in people.json)."""
    a, b = points[quads[:, 2]] - points[quads[:, 0]], points[quads[:, 3]] - points[quads[:, 1]]
    normal = np.zeros_like(points)
    for i in range(4):
        np.add.at(normal, quads[:, i], np.cross(a, b))
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    out = np.zeros_like(points)
    neck = weights[:, names.index("Neck")] * marks["neck"]
    middle = (joints["Neck"] + joints["Head"]) / 2 + [0, 0.012, 0]
    out[:, :2] += (points[:, :2] - middle[:2]) * neck[:, None]
    body = 1 - weights[:, names.index("Head")]
    # `even`: along the direction of the skin round about and not on the arm, so that nothing folds in the armpit's crease.
    edges = np.unique(np.sort(np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
    broad = smoothed(normal, edges, 40)
    broad /= np.linalg.norm(broad, axis=1, keepdims=True) + 1e-12
    arm = weights[:, [i for i, n in enumerate(names) if n in ("LeftArm", "RightArm", "LeftForeArm", "RightForeArm")]].sum(1)
    trunk = np.clip(1.6 - 2.2 * arm, 0, 1)
    even = np.zeros_like(points)
    for k in marks["swell"]:
        for side in (1, -1):
            d = (points - np.array(k["at"]) * [side, 1, 1]) / np.array(k["size"])
            by = np.exp(-(d * d).sum(1)) * k["by"] / 1000 * body
            if k.get("even"):
                even += broad * (by * trunk)[:, None]
            else:
                out += normal * by[:, None]
    out += smoothed(even, edges, 6)
    return out


def knees(points, weights, names, joints):
    """The kneecap rides on the thigh bone: in front the change to the shin lies lower than behind, so a bent knee stays full."""
    out = weights.copy()
    for side in ("Left", "Right"):
        a, b = names.index(f"{side}UpLeg"), names.index(f"{side}Leg")
        hip, knee, ankle = (joints[f"{side}{n}"] for n in ("UpLeg", "Leg", "Foot"))
        down = unit(ankle - hip)
        both = weights[:, a] + weights[:, b]
        p = points - knee
        s = p @ down
        front = np.clip(-p[:, 1] / 0.05, -1, 1)
        shift = np.interp(front, [-1, -0.2, 0.5, 1], [0.0, 0.0, 0.012, 0.024])
        band = np.interp(front, [-1, 0, 1], [0.045, 0.045, 0.042])
        t = np.clip((s - shift + band) / (2 * band), 0, 1)
        share = t * t * (3 - 2 * t)
        near = (both > 0.5) & (np.abs(s) < 0.14)
        fade = np.clip((0.14 - np.abs(s)) / 0.05, 0, 1)
        old = weights[:, b] / np.maximum(both, 1e-9)
        new = old + (share - old) * fade
        out[near, b] = (new * both)[near]
        out[near, a] = ((1 - new) * both)[near]
    return out


def pelvis(points, weights, names, edges, at):
    """Behind and at the sides, the pelvis holds the skin from the waistband down to the fold under the buttock; the belly's middle goes with the thigh as before.
    Without it the skin beside the spine goes with the thigh, and a waistband makes a step there. The change is then evened out, or a bent hip gets a hollow at the side."""
    def ease(t):
        t = np.clip(t, 0, 1)
        return t * t * (3 - 2 * t)
    z, fold = points[:, 2], at["crotch"] - 0.01
    height = ease((z - fold) / (at["band"] - 0.05 - fold))
    behind = ease((points[:, 1] - at["front"]) / (at["back"] - at["front"])) ** at["sides"]
    share = height * behind
    out = weights.copy()
    for i in [i for i, n in enumerate(names) if "Leg" in n]:
        out[:, names.index("Hips")] += share * weights[:, i]
        out[:, i] = (1 - share) * weights[:, i]
    arm = weights[:, [i for i, n in enumerate(names) if "Arm" in n or "Hand" in n]].sum(1)
    free = ease((z - fold) / 0.03) * ease((at["band"] + 0.10 - z) / 0.04) * (arm < 0.02)  # nothing under the fold, nothing over the waist
    for _ in range(at["rounds"]):
        out += free[:, None] * (smoothed(out, edges, 1) - out)
    return out


def jaw(points, weights, names, eye):
    """The whole face, jaw and ears belong to the head: only below a line from under the chin to the nape does the neck begin to pull."""
    out = weights.copy()
    head = names.index("Head")
    p = (points - [0, eye[1], eye[2]]) * 1000
    line = np.interp(p[:, 1], [-20, 30, 80, 150], [-128, -112, -72, -45])
    t = np.clip((p[:, 2] - line + 14) / 20, 0, 1) * (np.abs(p[:, 0]) < 110)
    t = t * t * (3 - 2 * t)
    rest = np.ones(len(names), bool)
    rest[head] = False
    out[:, rest] *= (1 - t)[:, None]
    out[:, head] = 1 - out[:, rest].sum(1)
    return out


def plain(points, quads, weights, names, spots):
    """What clothes always cover becomes a plain form: the skin inside each spot is stretched smooth across it."""
    edges = np.unique(np.sort(np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
    trunk = weights[:, [i for i, n in enumerate(names) if "Arm" in n or "Hand" in n]].sum(1) < 0.3
    out = points.copy()
    for spot in spots:
        d = (points - np.array(spot["at"])) / np.array(spot["size"])
        inside = ((d * d).sum(1) < 1) & trunk
        e = edges[inside[edges].any(1)]
        count = np.bincount(e.ravel(), minlength=len(points))[:, None]
        for _ in range(spot.get("rounds", 1500)):
            s = np.zeros_like(out)
            np.add.at(s, e[:, 0], out[e[:, 1]])
            np.add.at(s, e[:, 1], out[e[:, 0]])
            out[inside] = (s / np.maximum(count, 1))[inside]
    return out - points


def apart(sex, base, marks, weights, names):
    """The same head further away from the other sex's head, seen on the cage they share."""
    mine, theirs = (np.load(os.path.join(base, s + ".npz"))["co0"].astype(float) for s in (sex, "woman" if sex == "man" else "man"))
    head = weights[:, names.index("Head")]
    m = head > 0.95
    a, b = mine[m] - mine[m].mean(0), theirs[m] - theirs[m].mean(0)
    u, d, v = np.linalg.svd(b.T @ a)
    r, k = u @ v, d.sum() / (b * b).sum()
    moved = (theirs - theirs[m].mean(0)) @ r * k + mine[m].mean(0)
    return (mine - moved) * (marks["apart"] * np.clip((head - 0.5) * 2, 0, 1) ** 2)[:, None]


def fit(sex, base, today, marks, out):
    d = np.load(os.path.join(base, sex + ".npz"))
    t = np.load(os.path.join(today, marks["surfer"] + ".npz"))
    names = [n.replace(PRE, "") for n in t["names"]]
    joints = dict(zip(names, t["heads"].astype(float)))
    co, loops, sizes = d["co0"].astype(float), d["loops0"].astype(int), d["sizes0"].astype(int)
    edges = neighbours(loops, sizes)
    src = {n: np.array(v, float) for n, v in marks["trunk"].items()}
    for side in ("Left", "Right"):
        src.update(source_joints(co, edges, marks, joints, side))

    # --- weights on the free body in its own stance
    bpy.ops.wm.read_homefile(use_empty=True)
    mesh = bpy.data.meshes.new("Cage")
    ends = np.cumsum(sizes)
    mesh.from_pydata(co.tolist(), [], [tuple(loops[e - n:e]) for e, n in zip(ends, sizes)])
    ob = bpy.data.objects.new("Cage", mesh)
    bpy.context.collection.objects.link(ob)
    arm = bpy.data.objects.new("Rig", bpy.data.armatures.new("Rig"))
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    parent = {names[i]: names[p] if p >= 0 else None for i, p in enumerate(t["parents"])}
    tail = {"Hips": "Spine", "Spine": "Spine1", "Spine1": "Spine2", "Spine2": "Neck", "Neck": "Head"}
    for side in ("Left", "Right"):
        tail.update({f"{side}Shoulder": f"{side}Arm", f"{side}Arm": f"{side}ForeArm", f"{side}ForeArm": f"{side}Hand",
                     f"{side}Hand": f"{side}HandMiddle1", f"{side}UpLeg": f"{side}Leg", f"{side}Leg": f"{side}Foot",
                     f"{side}Foot": f"{side}ToeBase"})
        for f in FINGERS:
            tail.update({f"{side}Hand{f}{i}": f"{side}Hand{f}{i + 1}" for i in (1, 2, 3)})
    ends_at = {}
    for n in names:
        b = arm.data.edit_bones.new(n)
        b.head = src[n]
        if n in tail:
            b.tail = src[tail[n]]
        elif n == "Head":
            b.tail = src[n] + np.array([0, -0.01, 0.17])
        else:  # toes
            b.tail = src[n] + unit((src[n] - src[n.replace("ToeBase", "Foot")]) * [1, 1, 0]) * 0.05
        ends_at[n] = np.array(b.tail)
    bpy.ops.object.mode_set(mode="OBJECT")
    ob.select_set(True)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    weights = np.zeros((len(co), len(names)))
    index = [names.index(g.name) for g in ob.vertex_groups]
    for v in mesh.vertices:
        for g in v.groups:
            weights[v.index, index[g.group]] = g.weight
    lost = weights.sum(1) < 0.5
    print(sex, "vertices without weights:", int(lost.sum()))
    if lost.any():
        good = np.where(~lost)[0]
        for v in np.where(lost)[0]:
            weights[v] = weights[good[np.argmin(np.linalg.norm(co[good] - co[v], axis=1))]]
    weights /= weights.sum(1, keepdims=True)

    # --- the change of shape
    pos = dict(joints)
    heights = marks["heights"]
    zs, zt = [h[0] for h in heights], [h[1] for h in heights]

    def trunk(p):
        z = p[:, 2]
        out_ = np.empty_like(p)
        out_[:, 2] = curve(z, zs, zt)
        out_[:, 0] = p[:, 0] * curve(z, *zip(*marks["wide"]))
        middle, to = curve(z, *zip(*marks["middle"])), curve(z, *zip(*marks["middle_to"]))
        out_[:, 1] = to + (p[:, 1] - middle) * curve(z, *zip(*marks["deep"]))
        return out_

    trunk_bones = [i for i, n in enumerate(names) if n in ("Hips", "Spine", "Spine1", "Spine2", "Neck", "Head") or "Shoulder" in n]
    moves = {}
    for side in ("Left", "Right"):
        for a, b, across in (("Arm", "ForeArm", marks["arm"]), ("ForeArm", "Hand", marks["forearm"]), ("UpLeg", "Leg", marks["thigh"]), ("Leg", "Foot", marks["shin"])):
            s, e = src[side + b] - src[side + a], pos[side + b] - pos[side + a]
            moves[side + a] = rotation(s, e) @ stretch(s, np.linalg.norm(e) / np.linalg.norm(s), across)
        # The hand keeps its own proportions; its knuckles come to lie as today's do.
        def frame(q):
            along = unit(q[f"{side}HandMiddle1"] - q[f"{side}Hand"])
            over = q[f"{side}HandIndex1"] - q[f"{side}HandPinky1"]
            over = unit(over - along * (over @ along))
            return np.c_[along, over, np.cross(along, over)]
        s, e = src[f"{side}HandMiddle1"] - src[f"{side}Hand"], pos[f"{side}HandMiddle1"] - pos[f"{side}Hand"]
        grow = 1 / marks["hand"]
        turn = frame(pos) @ frame(src).T
        moves[f"{side}Hand"] = turn @ stretch(s, np.linalg.norm(e) / np.linalg.norm(s), grow)
        for f in FINGERS:
            for i in (1, 2, 3):
                n = f"{side}Hand{f}{i}"
                s = src[f"{side}Hand{f}{i + 1}"] - src[n]
                e = pos[f"{side}Hand{f}{i + 1}"] - pos[n] if i < 3 else None
                if e is None:  # the last joint goes on in the line of the one before
                    e = moves[f"{side}Hand{f}2"] @ s
                    e = unit(e) * np.linalg.norm(s) * grow
                turned = turn @ s
                moves[n] = rotation(turned, e) @ turn @ stretch(s, np.linalg.norm(e) / np.linalg.norm(s), grow)
        # The foot stays on the floor: heading, length, width and height, no tilt.
        s, e = src[f"{side}ToeBase"] - src[f"{side}Foot"], pos[f"{side}ToeBase"] - pos[f"{side}Foot"]
        angle = np.arctan2(e[1], e[0]) - np.arctan2(s[1], s[0])
        c, q = np.cos(angle), np.sin(angle)
        flat = unit(s * [1, 1, 0])
        length = np.hypot(*e[:2]) / np.hypot(*s[:2])
        foot = np.array([[c, -q, 0], [q, c, 0], [0, 0, 1]]) @ stretch(flat, length, marks["foot"])
        foot[2] = [0, 0, pos[f"{side}Foot"][2] / (src[f"{side}Foot"][2] - marks["floor"])]
        moves[f"{side}Foot"] = moves[f"{side}ToeBase"] = foot

    def change(p, w):
        result = trunk(p) * w[:, trunk_bones].sum(1, keepdims=True)
        for n, m in moves.items():
            i = names.index(n)
            use = w[:, i] > 1e-5
            result[use] += ((p[use] - src[n]) @ m.T + pos[n]) * w[use, i, None]
        return result

    # The change itself uses softer weights than the game does, so that no crease comes from the fitting.
    def soften(w, rounds):
        w = w.copy()
        n = np.zeros(len(co))
        np.add.at(n, edges[:, 0], 1)
        np.add.at(n, edges[:, 1], 1)
        for _ in range(rounds):
            s = np.zeros_like(w)
            np.add.at(s, edges[:, 0], w[edges[:, 1]])
            np.add.at(s, edges[:, 1], w[edges[:, 0]])
            w = 0.5 * w + 0.5 * s / n[:, None]
        return w
    hand = weights[:, [i for i, n in enumerate(names) if "Hand" in n]].sum(1, keepdims=True)
    soft = soften(weights, 12) * (1 - hand) + soften(weights, 2) * hand
    ball = np.clip(weights[:, [i for i, n in enumerate(names) if "HandThumb1" in n]].sum(1, keepdims=True) * 4, 0, 1)
    ball = np.clip(soften(ball, 3) * 1.5, 0, 1) * hand
    soft = soft * (1 - ball) + soften(weights, 7) * ball
    soft /= soft.sum(1, keepdims=True)

    # --- the fine levels: carry the weights through the same subdivision
    shifted = {}
    quads = d["loops1"].reshape(-1, 4).astype(int)
    first, w1 = d["co1"].astype(float), subdivision(soft, loops, sizes, quads)
    one = change(first, w1)
    spots = [dict(k) for k in marks["plain"]]
    for k in spots:
        if k["at"] == "front":  # the foremost point of either side of the chest
            zone = (first[:, 2] > k["z"][0]) & (first[:, 2] < k["z"][1]) & (first[:, 0] * k["side"] > 0.04) & (first[:, 0] * k["side"] < 0.14)
            k["at"] = first[zone][np.argmin(first[zone][:, 1])].tolist()
    cover = plain(first, quads, w1, names, spots)
    even = change(first + cover, w1)
    more = even - one + character(even, quads, w1, names, marks)
    more += build_up(one + more, quads, w1, names, joints, marks)
    if marks.get("apart"):
        more += subdivision(apart(sex, base, marks, weights, names), loops, sizes, quads)
    looks = marks["face"]
    middle_eye = change(d["eyeL"].astype(float).mean(0, keepdims=True), np.eye(len(names))[[names.index("Head")]])[0]
    neck_up = [names.index("Head"), names.index("Neck")]
    broad = more.copy()
    more += calm(one + more, quads, middle_eye, looks.get("calm", []))
    more += face(one + more, w1[:, neck_up].sum(1), middle_eye, looks, False)
    shifted.update(co1=(one + more).astype(np.float32), loops1=d["loops1"])
    cage = shifted["co1"][: len(co)]
    finer = np.unique(np.sort(np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
    game = subdivision(weights, loops, sizes, quads)
    bent = knees(shifted["co1"].astype(float), game, names, joints)
    moved = np.abs(bent - game).sum(1) > 1e-6
    game[moved] = smoothed(bent, finer, 4)[moved]
    game = shoulders(shifted["co1"].astype(float), game, names, joints, finer, marks["shoulders"])
    game = jaw(shifted["co1"].astype(float), game, names, middle_eye)
    game = pelvis(shifted["co1"].astype(float), game, names, finer, marks["pelvis"])
    weights = game[: len(co)]
    shifted["weights1"] = game.astype(np.float32)
    for level in (3,):
        fine = d[f"co{level}"].astype(float)
        both = carry(np.c_[w1, broad], first, quads, fine)
        here = change(fine, both[:, :-3]) + both[:, -3:]
        here += calm(here, d[f"loops{level}"].reshape(-1, 4).astype(int), middle_eye, looks.get("calm", []))
        shifted[f"co{level}"] = (here + face(here, both[:, neck_up].sum(1), middle_eye, looks, True)).astype(np.float32)
        shifted[f"loops{level}"] = d[f"loops{level}"]
    eyes = {}
    for s in "LR":
        p = d["eye" + s].astype(float)
        ones = np.zeros((len(p), len(names)))
        ones[:, names.index("Head")] = 1
        eyes["eye" + s] = change(p, ones).astype(np.float32)
        eyes["eyeloops" + s], eyes["eyesizes" + s] = d["eyeloops" + s], d["eyesizes" + s]
    np.savez_compressed(os.path.join(out, sex + ".npz"), names=t["names"], heads=t["heads"], mats=t["mats"], parents=t["parents"],
                        co0=cage.astype(np.float32), loops0=loops, sizes0=sizes, uv0=d["uv0"], uv3=d["uv3"], weights=weights.astype(np.float32),
                        src=np.array([src[n] for n in names]), **shifted, **eyes)
    print(sex, "height", round(float(cage[:, 2].max()), 3), "floor", round(float(cage[:, 2].min()), 4))


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    with open(os.path.join(HERE, "people.json")) as handle:
        people = json.load(handle)
    for sex in args[3:] or ("man", "woman"):
        fit(sex, args[0], args[1], people[sex]["fit"], args[2])
