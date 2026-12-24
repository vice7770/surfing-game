"""The armpit's test: the arm forward, down, back and up, the trunk upright, and folded by 60 degrees with the upper
arm rolled by 60 round its own length (a shoulder does about 90), and the game's own poses (Goofy is Regular turned over).

Run with Blender's own Python (it has numpy): python armpits.py <fit folder> <poses folder> [man|woman ...]
Three measures for each pose and side:
- corner: the sharpest outward corner of an edge round the armpit, in degrees, over 3 cm, seen from behind, half behind and the side.
  (The part of a 3 cm disc on the edge that the nearer surface fills: half of it is a straight edge, 180 degrees.)
- point: the same of the skin itself, as the full angle of a cone, wherever it lies (a point against the arm has no edge to be seen by).
- in: the farthest any part of the chest wall comes inwards against the same trunk with the arm at rest, cm.
"""
import glob
import heapq
import json
import os
import sys

import numpy as np

CELL = 0.002
VIEWS = (0, 30, -30, 60, 90)
ARMS = {"forward": (0.10, -1.0, 0.0), "down": (0.12, 0.0, -1.0), "back": (0.15, 0.64, -0.77), "up": (0.16, -0.05, 1.0)}
# What the measure says of flat corners of known angles (known()), and what they are.
TRUE = ((53, 82, 112, 139, 160, 188), (40, 60, 90, 120, 150, 180))
SURFER = {"man": "surfer5", "woman": "surfer2"}


def unit(v):
    return v / np.linalg.norm(v)


def turn(axis, angle):
    x, y, z = unit(np.asarray(axis, float))
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(angle) * k + (1 - np.cos(angle)) * k @ k


def between(a, b):
    a, b = unit(np.asarray(a, float)), unit(np.asarray(b, float))
    axis = np.cross(a, b)
    return np.eye(3) if np.linalg.norm(axis) < 1e-9 else turn(axis, np.arccos(np.clip(a @ b, -1, 1)))


def posed(names, parents, heads, arm, fold, roll=0):
    """World moves of the bones: `arm` a direction in the chest's own axes (None: rest), `fold` the trunk's bend and
    `roll` the upper arm's turn round its own length, thumb inwards, in degrees."""
    own = {n: np.eye(3) for n in names}
    for n, share in (("Hips", 0.25), ("Spine", 0.25), ("Spine1", 0.25), ("Spine2", 0.25)):
        own[n] = turn((1, 0, 0), np.radians(fold * share))
    if arm is not None:
        for side, k in (("Left", 1), ("Right", -1)):
            rest = heads[names.index(side + "ForeArm")] - heads[names.index(side + "Arm")]
            to = np.array(arm) * [k, 1, 1]
            whole = between(rest, to)
            angle = np.arccos(np.clip((np.trace(whole) - 1) / 2, -1, 1))
            axis = np.array([whole[2, 1] - whole[1, 2], whole[0, 2] - whole[2, 0], whole[1, 0] - whole[0, 1]])
            # The shoulder bone takes a part of the way, as in the game's poses (13 to 29 degrees there).
            own[side + "Shoulder"] = turn(axis, min(angle * 0.2, np.radians(25)))
            own[side + "Arm"] = own[side + "Shoulder"].T @ whole @ turn(rest, np.radians(-k * roll))
    turns, places = {}, {}
    for i, n in enumerate(names):
        p = parents[i]
        if p < 0:
            turns[n], places[n] = own[n], heads[i]
        else:
            q = names[p]
            turns[n] = turns[q] @ own[n]
            places[n] = places[q] + turns[q] @ (heads[i] - heads[p])
    return {n: (turns[n], places[n] - turns[n] @ heads[i]) for i, n in enumerate(names)}


def skin(points, weights, names, moves):
    out = np.zeros_like(points)
    for i, n in enumerate(names):
        w = weights[:, i]
        use = w > 1e-6
        r, t = moves[n]
        out[use] += (points[use] @ r.T + t) * w[use, None]
    return out


def four(weights):
    """As the game has it: the four strongest bones of a point."""
    out = weights.copy()
    low = np.sort(out, axis=1)[:, -4][:, None]
    out[out < low] = 0
    return out / out.sum(1, keepdims=True)


SIDES = (("Left", 1), ("Right", -1))
STEP = int(os.environ.get("ARMPIT_STEP", 1))  # every so many points of the zone are looked at for a point
SEEN = []  # with ARMPIT_LOOK set: what each measure looked at


def corner(points, tris, zone, heading, up):
    """The sharpest outward corner near the zone's points, degrees: of the outline, and of any edge that ends in front of something farther back
    (a point of the back before the arm lies inside the outline and is seen all the same)."""
    a = np.radians(heading)
    right, away = np.array([np.cos(a), -np.sin(a), 0.0]), np.array([-np.sin(a), -np.cos(a), 0.0])  # seen from behind at 0
    flat = np.c_[points @ right, points @ up, points @ away]
    n = 18
    grid = np.array([(i / n, j / n) for i in range(n + 1) for j in range(n + 1 - i)])
    low = flat[zone, :2].min(0) - 0.07
    size = np.ceil((flat[zone, :2].max(0) + 0.07 - low) / CELL).astype(int)
    t = flat[tris]
    top = low + size * CELL
    t = t[((t[:, :, :2].max(1) > low) & (t[:, :, :2].min(1) < top)).all(1)]  # only what falls into the picture
    dots = (t[:, None, 0] * (1 - grid.sum(1))[None, :, None] + t[:, None, 1] * grid[None, :, 0, None] + t[:, None, 2] * grid[None, :, 1, None]).reshape(-1, 3)
    at = np.floor((dots[:, :2] - low) / CELL).astype(int)
    keep = ((at >= 0) & (at < size)).all(1)
    deep = np.full(size, 9.0)
    np.minimum.at(deep, (at[keep, 0], at[keep, 1]), dots[keep, 2])
    def widest(of, pick):  # over the eight neighbours
        far = np.pad(of, 1, mode="edge")
        return pick.reduce([far[1 + i:far.shape[0] - 1 + i, 1 + j:far.shape[1] - 1 + j] for i in (-1, 0, 1) for j in (-1, 0, 1)])
    deep = widest(widest(deep, np.minimum), np.maximum)  # pinholes between the dots
    r = int(round(0.03 / CELL))
    x, y = np.mgrid[-r:r + 1, -r:r + 1]
    x, y = x[x * x + y * y <= r * r], y[np.mgrid[-r:r + 1, -r:r + 1][0] ** 2 + y * y <= r * r]
    z = np.floor((flat[zone, :2] - low) / CELL).astype(int)
    front = flat[zone, 2] <= deep[z[:, 0], z[:, 1]] + 0.006  # only what is seen from here
    near = np.zeros(size, bool)
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            near[z[front, 0] + dx, z[front, 1] + dy] = True
    inner = np.zeros(size, bool)
    inner[r:-r, r:-r] = True
    beyond = np.zeros(size)
    beyond[1:-1, 1:-1] = np.maximum.reduce([deep[2:, 1:-1], deep[:-2, 1:-1], deep[1:-1, 2:], deep[1:-1, :-2]])
    edge = np.argwhere(near & inner & (deep < 8) & (beyond - deep > 0.012))
    if not len(edge):
        return 180.0
    around = deep[edge[:, 0, None] + x[None], edge[:, 1, None] + y[None]]
    filled = (around <= deep[edge[:, 0], edge[:, 1]][:, None] + 0.012).mean(1)
    if os.environ.get("ARMPIT_LOOK"):
        SEEN.append((float(np.interp(np.sort(filled)[min(2, len(filled) - 1)] * 360, *TRUE)), deep.copy(), edge[np.argsort(filled)[min(2, len(filled) - 1)]]))
    measured = np.sort(filled)[min(2, len(filled) - 1)] * 360
    return float(np.interp(measured, *TRUE))


def known():
    """Flat corners of known angles before a wall farther back: what does the measure say of them?"""
    for angle in (40, 60, 90, 120, 150, 180):
        h = np.radians(angle / 2)
        tip = np.array([0, 0, 0.0])
        a, b = np.array([np.sin(h), 0, -np.cos(h)]) * 0.12, np.array([-np.sin(h), 0, -np.cos(h)]) * 0.12
        if angle == 180:
            a, b = np.array([0.12, 0, 0]), np.array([-0.12, 0, 0])
        wall = [np.array(p) for p in ((-0.3, -0.1, -0.3), (0.3, -0.1, -0.3), (0.3, -0.1, 0.3), (-0.3, -0.1, 0.3))]
        def split(t, k):
            for _ in range(k):
                m = [(t[:, i] + t[:, (i + 1) % 3]) / 2 for i in range(3)]
                t = np.concatenate([np.stack(q, 1) for q in ((t[:, 0], m[0], m[2]), (m[0], t[:, 1], m[1]), (m[2], m[1], t[:, 2]), (m[0], m[1], m[2]))])
            return t
        tri = np.concatenate([split(np.array([[tip, a, b]]) if angle < 180 else np.array([[a, b, b + [0, 0, -0.12]], [a, b + [0, 0, -0.12], a + [0, 0, -0.12]]]), 4),
                              split(np.array([[wall[0], wall[1], wall[2]], [wall[0], wall[2], wall[3]]]), 5)])
        pts = tri.reshape(-1, 3)
        print("  a corner of", angle, "is measured as", round(corner(pts, np.arange(len(pts)).reshape(-1, 3), np.where((pts[:, 1] == 0) & (np.linalg.norm(pts, axis=1) < 0.03))[0], 0, np.array([0, 0, 1.0]))))


def tip(points, normal, near, zone):
    """How pointed the skin is, as the full angle of a cone, degrees (180: flat): the sharpest outward cone in the zone, from the skin 3 cm around."""
    worst = (180.0, -1)
    for v in zone[::STEP]:
        reach, todo = {v: 0.0}, [(0.0, v)]
        while todo:
            far, u = heapq.heappop(todo)
            if far > reach[u] or far > 0.03:
                continue
            for q in near[u]:
                to = far + float(np.linalg.norm(points[q] - points[u]))
                if to < reach.get(q, 9.0):
                    reach[q] = to
                    heapq.heappush(todo, (to, q))
        ring = [q for q, far in reach.items() if 0.02 < far < 0.04]
        if len(ring) < 6:
            continue
        ways = points[ring] - points[v]
        ways /= np.linalg.norm(ways, axis=1, keepdims=True)
        # Every direction round the point counts the same, however dense the mesh is there.
        x = unit(np.cross(normal[v], [0.3, 0.5, 0.8]))
        slot = ((np.arctan2(ways @ np.cross(normal[v], x), ways @ x) + np.pi) / (2 * np.pi) * 12).astype(int) % 12
        mean = np.mean([ways[slot == i].mean(0) for i in set(slot.tolist())], axis=0)
        inside = -float(mean @ normal[v])
        if inside > 0:
            angle = 2 * np.degrees(np.arccos(min(1.0, inside)))
            if angle < worst[0]:
                worst = (float(angle), int(v))
    return worst


def outward(points, quads):
    normal = np.zeros_like(points)
    e, f = points[quads[:, 2]] - points[quads[:, 0]], points[quads[:, 3]] - points[quads[:, 1]]
    for i in range(4):
        np.add.at(normal, quads[:, i], np.cross(e, f))
    return normal / (np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12)


def test(d, weights, poses, made=True):
    names = [str(n).split(":")[-1].replace("mixamorig", "") for n in d["names"]]
    heads, parents = d["heads"].astype(float), d["parents"].astype(int)
    co, quads = d["co1"].astype(float), d["loops1"].reshape(-1, 4).astype(int)
    w = four(weights)
    todo = {f"{arm} {'folded' if fold else 'upright'}": (posed(names, parents, heads, to, fold, fold), posed(names, parents, heads, None, fold))
            for fold in (0, 60) for arm, to in ARMS.items()} if made else {}
    for path in poses:
        with open(path) as handle:
            m = {k: np.array(v) for k, v in json.load(handle)["moves"].items()}
        m = {k: (v[:3, :3], v[:3, 3]) for k, v in m.items()}
        # The same trunk with the arms as they are at rest: every arm bone moves as the chest does.
        still = {k: m["Spine2"] if any(j in k for j in ("Shoulder", "Arm", "Hand")) else v for k, v in m.items()}
        todo["game " + os.path.basename(path).split("-", 1)[1][:-5]] = (m, still)
    near = [set() for _ in co]
    for q in quads.tolist():
        for i in range(4):
            near[q[i]].update((q[i - 1], q[(i + 1) % 4]))
    rows = {}
    for title, (moves, rest) in todo.items():
        now = skin(co, w, names, moves)
        before = skin(co, w, names, rest) if rest else None
        outside = outward(now, quads)
        for side, k in SIDES:
            joint, elbow = heads[names.index(side + "Arm")], heads[names.index(side + "ForeArm")]
            along = (co - joint) @ unit(elbow - joint)
            out = k * (co[:, 0] - joint[0])
            # The folds behind and in front, the hollow, and the ribs under them; the outline keeps a stump of the arm.
            zone = np.where((co[:, 2] < joint[2] - 0.045) & (co[:, 2] > joint[2] - 0.20) & (k * co[:, 0] > 0.09) & (along < 0.115) & (out < 0.10))[0]
            faces = quads[(co[quads][:, :, 2] > joint[2] - 0.5).all(1)]
            tris = np.r_[faces[:, [0, 1, 2]], faces[:, [0, 2, 3]]]
            # Outlines are looked for in the chest's own axes: turn the body back upright first.
            back = moves["Spine2"][0]
            local = now @ back
            sharp = min(corner(local, tris, zone, k * v, np.array([0, 0, 1.0])) for v in VIEWS)
            point, where = tip(now, outside, near, zone)
            inward = 0.0
            if before is not None:
                # The ribs by their place, whoever holds them: well inwards of the arm.
                over = np.array([-k, 0.0, 0.0])
                over = unit(over - unit(elbow - joint) * (over @ unit(elbow - joint)))
                wall = ((co - joint) @ over > 0.095) & (co[:, 2] < joint[2] - 0.06) & (co[:, 2] > joint[2] - 0.30) & (k * co[:, 0] > 0.06)
                normal = outward(before, quads)
                inward = float(-((now - before)[wall] * normal[wall]).sum(1).min() * 100)
            rows[title, side] = (sharp, inward, point, where)
    return rows


def show(rows):
    for title in dict.fromkeys(t for t, _ in rows):
        l, r = rows[title, "Left"], rows[title, "Right"]
        flag = "" if min(l[0], r[0], l[2], r[2]) >= 120 and max(l[1], r[1]) <= 2 else "  <--"
        print(f"  {title:32s} corner {l[0]:4.0f} {r[0]:4.0f}   point {l[2]:4.0f} {r[2]:4.0f}   in {l[1]:4.1f} {r[1]:4.1f}{flag}")


if __name__ == "__main__":
    known()
    fits, poses = sys.argv[1:3]
    for sex in sys.argv[3:] or ("man", "woman"):
        d = dict(np.load(os.path.join(fits, sex + ".npz")))
        print(sex)
        show(test(d, d["weights1"].astype(float), sorted(glob.glob(os.path.join(poses, SURFER[sex] + "-*-regular.json")))))
