"""Writes a fitted body as a skinned GLB on today's own skeleton, with a normal map baked from the fine sculpt.

blender --background --factory-startup --python body_glb.py -- <fitted folder> <today's glbs> <out folder> [--nomap] [--placeholder folder] man woman
--placeholder also writes simple smoothed clothes, so that a body is never looked at without any.
"""
import argparse
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people import SURFER, everyone  # noqa: E402


def make_mesh(name, co, loops, sizes, uv=None):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(co))
    me.vertices.foreach_set("co", np.asarray(co, np.float32).ravel())
    me.loops.add(len(loops))
    me.loops.foreach_set("vertex_index", np.asarray(loops, np.int32))
    me.polygons.add(len(sizes))
    me.polygons.foreach_set("loop_start", (np.cumsum(sizes) - sizes).astype(np.int32))
    if uv is not None:
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.asarray(uv, np.float32).ravel())
    me.update(calc_edges=True)
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def skin(ob, arm, names, weights, most=4):
    """At most four bones a vertex, as the game draws them."""
    w = weights.copy()
    low = np.sort(w, axis=1)[:, -most - 1][:, None]
    w[w <= low] = 0
    w /= w.sum(1, keepdims=True)
    for i, n in enumerate(names):
        use = np.where(w[:, i] > 1e-4)[0]
        g = ob.vertex_groups.new(name=n)
        for v in use:
            g.add([int(v)], float(w[v, i]), "REPLACE")
    ob.parent = arm
    ob.modifiers.new("Armature", "ARMATURE").object = arm


def material(name, image=None, strength=1.0, colour=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.8, 0.8, 0.8, 1)
    if colour:
        tex = m.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = colour
        m.node_tree.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    if image:
        t = m.node_tree
        tex = t.nodes.new("ShaderNodeTexImage")
        tex.image = image
        nm = t.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = strength
        t.links.new(tex.outputs["Color"], nm.inputs["Color"])
        t.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m


def bake_normals(low, high, size, path):
    """The fine sculpt's normals, first in the body's own space on the shared texture layout, then along the cage's surface.
    No rays between the two: lips, toes and armpits can't catch a wrong surface."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 1
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.margin = 10

    def onto(ob, mat, name, space, depth):
        image = bpy.data.images.new(name, size, size, alpha=False, float_buffer=depth)
        image.colorspace_settings.name = "Non-Color"
        tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = image
        mat.node_tree.nodes.active = tex
        ob.data.materials.clear()
        ob.data.materials.append(mat)
        for o in bpy.context.selected_objects:
            o.select_set(False)
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        scene.render.bake.normal_space = space
        bpy.ops.object.bake(type="NORMAL", normal_space=space)
        ob.data.materials.clear()
        return image
    fine = onto(high, material("fine"), "fine", "OBJECT", True)
    m = material("carried", fine)
    m.node_tree.nodes["Normal Map"].space = "OBJECT"
    image = onto(low, m, "normal", "TANGENT", False)
    image.filepath_raw = path
    image.file_format = "PNG"
    image.save()
    return image


def carry_layout(old, new, part, nsizes, face_of, sizes, fine):
    """The packed layout for the fine mesh: every piece was only turned, sized and moved."""
    out = np.empty_like(fine)
    owner = np.repeat(np.arange(len(sizes)), sizes * 16 * 4)
    assert len(owner) == len(fine)
    piece = np.zeros(len(sizes), int)
    piece[face_of] = part[np.cumsum(nsizes) - nsizes]
    piece = piece[owner]
    worst = 0
    for i in np.unique(part):
        m = part == i
        a = np.c_[old[m], np.ones(m.sum())]
        k = np.linalg.lstsq(a, new[m], rcond=None)[0]
        worst = max(worst, np.abs(a @ k - new[m]).max())
        f = piece == i
        out[f] = np.c_[fine[f], np.ones(f.sum())] @ k
    print("layout carried, worst error", worst)
    return out


def one_square(ob, names, weights):
    """The free bodies spread their texture over many tiles. Packs all of it into one: same scale everywhere, the head larger."""
    me = ob.data
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode="OBJECT")
    uv = np.empty(len(me.loops) * 2)
    me.uv_layers[0].data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    loops = np.empty(len(me.loops), int)
    me.loops.foreach_get("vertex_index", loops)
    sizes = np.empty(len(me.polygons), int)
    me.polygons.foreach_get("loop_total", sizes)
    # Islands: loops joined through faces and through equal places of the same vertex.
    key = np.unique(np.c_[loops, np.round(uv * 1e5).astype(int)], axis=0, return_inverse=True)[1].ravel()
    first = np.repeat(key[np.cumsum(sizes) - sizes], sizes)
    root = np.arange(key.max() + 1)
    while True:
        low = np.minimum(root[key], root[first])
        new = root.copy()
        np.minimum.at(new, key, low)
        np.minimum.at(new, first, low)
        new = new[new]
        if (new == root).all():
            break
        root = new
    part = root[key]
    heads = weights[:, [i for i, n in enumerate(names) if n.endswith(("Head", "Neck"))]].sum(1)
    ends = weights[:, [i for i, n in enumerate(names) if any(k in n for k in ("Hand", "Foot", "Toe"))]].sum(1)
    for i in np.unique(part):
        m = part == i
        grow = 1.75 if heads[loops[m]].mean() > 0.6 else 1.2 if ends[loops[m]].mean() > 0.6 else 1.0
        c = uv[m].mean(0)
        uv[m] = c + (uv[m] - c) * grow
    me.uv_layers[0].data.foreach_set("uv", uv.astype(np.float32).ravel())
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=0.0035, udim_source="CLOSEST_UDIM")
    bpy.ops.object.mode_set(mode="OBJECT")
    me.uv_layers[0].data.foreach_get("uv", uv_ := np.empty(len(me.loops) * 2))
    uv_ = uv_.reshape(-1, 2)
    print("texture", len(np.unique(part)), "pieces, box", uv_.min(0).round(3), uv_.max(0).round(3))
    return uv_, part


# The iris, how dark its rim is, and the white of the eye.
EYES = {"man": ((0.20, 0.33, 0.40), 0.55, (0.80, 0.77, 0.74)), "woman": ((0.31, 0.32, 0.15), 0.80, (0.84, 0.77, 0.69)),
        "surfer1": ((0.230, 0.135, 0.020), 0.55, (0.80, 0.74, 0.67)), "surfer3": ((0.190, 0.105, 0.010), 0.50, (0.78, 0.72, 0.65)), "surfer4": ((0.190, 0.110, 0.015), 0.60, (0.80, 0.76, 0.71))}


def eye_picture(path, iris, rim=0.55, white=(0.80, 0.77, 0.74), size=256):
    """An eye seen from the front: white with fine veins, a ringed iris with fibres, the pupil."""
    y, x = np.mgrid[0:size, 0:size] / (size - 1) * 2 - 1
    r, a = np.hypot(x, y), np.arctan2(y, x)
    rng = np.random.default_rng(3)
    fibres = sum(rng.uniform(0.3, 1) * np.cos(k * a + rng.uniform(0, 6.3) + rng.uniform(-3, 3) * r) for k in rng.integers(9, 70, 40)) / 14
    k = r / 0.50  # the iris reaches half the ball's radius
    out = np.ones((size, size, 3)) * white * (1 - 0.18 * np.clip(r - 0.5, 0, 1))[..., None]
    ring = np.clip(1 - np.abs(k - 0.48) / 0.16, 0, 1)[..., None]
    colour = np.array(iris) * (1 + 0.30 * fibres * np.clip(k, 0, 1))[..., None] * (1.05 - rim * np.clip((k - 0.72) / 0.28, 0, 1) ** 1.5)[..., None]
    colour = colour * (1 - 0.35 * ring) + np.array([0.23, 0.13, 0.05]) * 0.35 * ring
    edge = np.clip((1.02 - k) / 0.07, 0, 1)[..., None]
    out = out * (1 - edge) + colour * edge
    out *= 1 - 0.97 * np.clip((0.40 - k) / 0.05, 0, 1)[..., None]
    image = bpy.data.images.new("eye", size, size, alpha=False)
    image.pixels.foreach_set(np.c_[np.clip(out, 0, 1).reshape(-1, 3), np.ones(size * size)].astype(np.float32).ravel())
    image.filepath_raw = path
    image.file_format = "PNG"
    image.save()
    return image


def neighbours(loops, sizes):
    ends = np.cumsum(sizes)
    nxt = np.arange(len(loops)) + 1
    nxt[ends - 1] = ends - sizes
    return np.unique(np.sort(np.c_[loops, loops[nxt]], axis=1), axis=0)


def sheet(co, loops, sizes, weights, inside, push, rounds, axis=None, loose=0.0):
    """The covered skin as a smooth sheet of its own (a stand-in for clothes)."""
    fid = np.repeat(np.arange(len(sizes)), sizes)
    keep = np.ones(len(sizes), bool)
    np.logical_and.at(keep, fid, inside[loops])
    used, l2 = np.unique(loops[keep[fid]], return_inverse=True)
    s2, c, w = sizes[keep], co[used].copy(), weights[used].copy()
    e = neighbours(l2, s2)
    # The rim is smoothed along itself only.
    count = np.zeros(len(loops))
    ends = np.cumsum(s2)
    nxt = np.arange(len(l2)) + 1
    nxt[ends - 1] = ends - s2
    pairs, many = np.unique(np.sort(np.c_[l2, l2[nxt]], axis=1), axis=0, return_counts=True)
    rim = np.zeros(len(c), bool)
    rim[pairs[many == 1].ravel()] = True
    rime = pairs[many == 1]
    ob = make_mesh("t", c, l2, s2)
    no = np.empty(len(c) * 3)
    ob.data.vertices.foreach_get("normal", no)
    bpy.data.objects.remove(ob)
    c += no.reshape(-1, 3) * push
    if axis is not None:  # loose legs: the cloth hangs from the hip down
        for side in (1, -1):
            hip, knee = (p * [side, 1, 1] for p in axis)
            down = (knee - hip) / np.linalg.norm(knee - hip)
            m = (c[:, 0] * side > 0.012) & (c[:, 2] < hip[2])
            t = (c[m] - hip) @ down
            r = c[m] - hip - t[:, None] * down
            length = np.linalg.norm(r, axis=1)
            wish = np.maximum(length, loose - 0.02 * t)
            c[m] += r * (np.clip(t / 0.10, 0, 1) * (wish / length - 1))[:, None]
            c[m, 0] = np.where(c[m, 0] * side < 0.008, 0.008 * side, c[m, 0])
    for k in range(rounds):
        for ed, who in ((e, ~rim), (rime, rim)):
            t, n = np.zeros_like(c), np.zeros(len(c))
            for a, b in ((0, 1), (1, 0)):
                np.add.at(t, ed[:, a], c[ed[:, b]])
                np.add.at(n, ed[:, a], 1)
            new = t / np.maximum(n, 1)[:, None]
            c[who] += (0.55 if k % 2 == 0 else -0.50) * (new - c)[who]
    return c, l2, s2, w


def finer_joints(d, names, reach=(("Leg", 0.085), ("ForeArm", 0.06), ("Arm", 0.075))):
    """The cage, with the faces round knees, elbows and shoulders split in four on the sculpt's own surface, so that they bend round.
    A neighbour takes the new point into its edge: no gaps."""
    loops, sizes, quads = d["loops0"].astype(int), d["sizes0"].astype(int), d["loops1"].reshape(-1, 4).astype(int)
    co, uv = d["co1"].astype(float), d["uv0"].astype(float)
    heads = dict(zip([n.replace("mixamorig:", "") for n in names], d["heads"].astype(float)))
    ends = np.cumsum(sizes)
    starts = ends - sizes
    middle = np.add.reduceat(co[loops], starts) / sizes[:, None]
    pick = np.zeros(len(sizes), bool)
    for bone, r in reach:
        for side in ("Left", "Right"):
            pick |= np.linalg.norm(middle - heads[side + bone], axis=1) < r * (1.25 if bone == "Arm" else 1)
    at = np.argmax(quads == loops[:, None], axis=1)
    corner = np.arange(len(loops))
    side, centre, before = (quads[corner, (at + k) % 4] for k in (1, 2, 3))
    split = set(side[pick[np.repeat(np.arange(len(sizes)), sizes)]].tolist())
    faces, layout, owner = [], [], []
    for f in range(len(sizes)):
        a, n = starts[f], sizes[f]
        around = uv[a:a + n]
        half = (around + np.roll(around, -1, 0)) / 2
        if pick[f]:
            mid = around.mean(0)
            for i in range(n):
                faces.append([loops[a + i], side[a + i], centre[a + i], before[a + i]])
                layout += [around[i], half[i], mid, half[i - 1]]
                owner.append(f)
        else:
            ring, where, new = [], [], None
            for i in range(n):
                ring.append(loops[a + i])
                where.append(around[i])
                if side[a + i] in split:
                    new = len(ring) if new is None else new
                    ring.append(side[a + i])
                    where.append(half[i])
            if new is None:
                faces.append(ring)
                layout += where
                owner.append(f)
                continue
            # A fan from the new point: no triangle has all three corners on one edge of the old face.
            m = len(ring)
            for k in range(1, m - 1):
                three = [new, (new + k) % m, (new + k + 1) % m]
                faces.append([ring[t] for t in three])
                layout += [where[t] for t in three]
                owner.append(f)
    flat = np.array([v for f in faces for v in f])
    used, inverse = np.unique(flat, return_inverse=True)
    print("faces split at the joints:", int(pick.sum()))
    return co[used], inverse, np.array([len(f) for f in faces]), np.array(layout), d["weights1"][used], np.array(owner)


def clearances(d, names, co, today, path):
    """How far the middle of a hand has to stay from the middle of a thigh, a shin and the trunk (HumanoidRig's CLIPS.clear):
    half the limb's own thickness at mid length and half the hand's."""
    import json
    joints = {n.replace("mixamorig:", ""): h for n, h in zip(names, d["heads"].astype(float))}
    w = d["weights"]

    def half(a, b, bones):
        axis = joints[b] - joints[a]
        length = np.linalg.norm(axis)
        axis /= length
        use = w[:, [names.index("mixamorig:" + k) for k in bones]].sum(1) > 0.5
        p = co[use] - joints[a]
        s = p @ axis
        r = np.linalg.norm(p - s[:, None] * axis, axis=1)
        return float(r[np.abs(s / length - 0.5) < 0.06].mean())
    across, over = joints["LeftHandIndex1"] - joints["LeftHandPinky1"], joints["LeftHandMiddle1"] - joints["LeftHand"]
    out = np.cross(across, over)
    out /= np.linalg.norm(out)
    hand = w[:, names.index("mixamorig:LeftHand")] > 0.7
    reach = (co[hand] - joints["LeftHand"]) @ over / np.linalg.norm(over)
    palm = co[hand][np.abs(reach - 0.07) < 0.012]
    thick = float(np.ptp((palm - joints["LeftHand"]) @ out)) / 2
    # The heel of the hand: where the palm side stands out most in the half next to the wrist; the palm's middle: halfway on to the knuckles.
    face = (co[hand] - joints["LeftHand"]) @ out
    if (joints["LeftHandMiddle3"] - joints["LeftHandMiddle1"]) @ out < 0:
        face = -face  # the fingers bend to the palm's side
    steps = np.arange(0.015, np.linalg.norm(over) * 0.6, 0.002)
    stands = [face[np.abs(reach - r) < 0.006].max() if (np.abs(reach - r) < 0.006).any() else -1 for r in steps]
    heel = float(steps[int(np.argmax(stands))])
    palm_at = (heel + float(np.linalg.norm(over))) / 2
    limbs = {"thigh": half("LeftUpLeg", "LeftLeg", ["LeftUpLeg"]), "shin": half("LeftLeg", "LeftFoot", ["LeftLeg"]),
             "trunk": half("Hips", "Neck", ["Hips", "Spine", "Spine1", "Spine2", "LeftShoulder", "RightShoulder"])}
    record = {"clear": {**{k: round(v + thick, 3) for k, v in limbs.items()}, "palm": round(palm_at, 3), "heel": round(heel, 3)},
              "half": {**{k: round(v, 4) for k, v in limbs.items()}, "hand": round(thick, 4)}}
    with open(path, "w") as handle:
        json.dump(record, handle, indent=2)
    print("clearances", json.dumps(record))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("fitted")
    p.add_argument("today")
    p.add_argument("out")
    p.add_argument("who", nargs="+")
    p.add_argument("--nomap", action="store_true")
    p.add_argument("--size", type=int, default=2048)
    p.add_argument("--placeholder")
    o = p.parse_args(sys.argv[sys.argv.index("--") + 1:])
    for who in o.who:
        sex, eyes_of = everyone()[who]["sex"], EYES[who]
        d = np.load(os.path.join(o.fitted, who + ".npz"))
        names = [str(n) for n in d["names"]]
        bpy.ops.wm.read_homefile(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=os.path.join(o.today, SURFER[who] + ".glb"))
        arm = next(x for x in bpy.data.objects if x.type == "ARMATURE")
        for x in list(bpy.data.objects):
            if x is not arm:
                bpy.data.objects.remove(x)
        co, loops, sizes = d["co0"].astype(float), d["loops0"].astype(int), d["sizes0"].astype(int)
        near, nloops, nsizes, nuv, nweights, owner = finer_joints(d, names)
        body = make_mesh("LOD0", near, nloops, nsizes, nuv)
        new, part = one_square(body, names, nweights)
        image = None
        if not o.nomap:
            fine = carry_layout(nuv, new, part, nsizes, owner, sizes, d["uv3"].astype(float))
            np.savez_compressed(os.path.join(o.out, who + "-layout.npz"), uv3=fine.astype(np.float32))  # skin.py paints on it
            high = make_mesh("high", d["co3"], d["loops3"], np.full(len(d["loops3"]) // 4, 4), fine)
            image = bake_normals(body, high, o.size, os.path.join(o.out, who + "-normal.png"))
            bpy.data.objects.remove(high)
        body.data.materials.append(material("Human.body", image))
        skin(body, arm, names, nweights)
        head = np.zeros((len(d["eyeL"]) + len(d["eyeR"]), len(names)))
        head[:, names.index("mixamorig:Head")] = 1
        # Seen from the front: the layout of the eye's picture. Both look a little inwards, at something 4 m away.
        flat = []
        for s in "LR":
            c = d["eye" + s] - (d["eye" + s].min(0) + d["eye" + s].max(0)) / 2
            q = c / np.linalg.norm(c, axis=1).max()
            uv = np.c_[q[:, 0], q[:, 2]] * np.where(q[:, 1:2] > 0, 1 / np.maximum(np.hypot(q[:, :1], q[:, 2:3]), 0.05), 1)
            flat.append((0.5 + 0.5 * np.clip(uv, -1, 1))[d["eyeloops" + s]])
        eyes = make_mesh("Human.high-poly", np.r_[d["eyeL"], d["eyeR"]], np.r_[d["eyeloopsL"], d["eyeloopsR"] + len(d["eyeL"])], np.r_[d["eyesizesL"], d["eyesizesR"]],
                         np.concatenate(flat))
        eyes.data.materials.append(material("Human.high-poly", colour=eye_picture(os.path.join(o.out, who + "-eye.png"), *eyes_of)))
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(eyes.data)
        middle = {k: (d["eye" + k].min(0) + d["eye" + k].max(0)) / 2 for k in "LR"}
        behind = [f for f in bm.faces if f.calc_center_median().y > middle["L"][1] + 0.001]  # inside the head, never seen
        bmesh.ops.delete(bm, geom=behind, context="FACES")
        head = head[: len(bm.verts)]
        bm.to_mesh(eyes.data)
        bm.free()
        skin(eyes, arm, names, head)

        def write(path, objects):
            for x in bpy.data.objects:
                x.select_set(x in objects or x is arm)
            bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_skins=True, export_animations=False,
                                      export_image_format="WEBP", export_image_quality=88, export_yup=True)
            print("WROTE", path, os.path.getsize(path))
        write(os.path.join(o.out, SURFER[who] + ".glb"), [body, eyes])
        clearances(d, names, co, os.path.join(o.today, SURFER[who] + ".glb"), os.path.join(o.out, SURFER[who] + ".json"))
        if o.placeholder:
            j = {n.replace("mixamorig:", ""): h for n, h in zip(names, d["heads"])}
            arms = [i for i, n in enumerate(names) if "Arm" in n or "Hand" in n]
            a = d["weights"][:, arms].sum(1)
            fore = d["weights"][:, [i for i, n in enumerate(names) if "ForeArm" in n or "Hand" in n]].sum(1)
            long = j["Neck"][2] - j["Hips"][2]
            thigh = j["LeftUpLeg"][2] - j["LeftLeg"][2]
            z = co[:, 2]
            made = []
            hem = j["LeftLeg"][2] + thigh * (0.20 if sex == "man" else 0.62)
            made.append(("shorts", (z > hem) & (z < j["Hips"][2] + 0.10 * long) & (a < 0.3), 0.012, 60))
            if sex == "woman":
                up = np.array(j["LeftForeArm"]) - j["LeftArm"]
                mirrored = co * np.where(co[:, :1] < 0, [-1, 1, 1], [1, 1, 1])
                along = (mirrored - j["LeftArm"]) @ up / (up @ up)
                made.append(("shirt", (z > j["Hips"][2] + 0.03 * long) & (z < j["Neck"][2] - 0.02) & ((a < 0.5) | (along < 0.55)) & (fore < 0.5), 0.008, 40))
            for name, inside, push, rounds in made:
                c, l2, s2, w = sheet(co, loops, sizes, d["weights"], inside, push, rounds, (j["LeftUpLeg"], j["LeftLeg"]) if name == "shorts" else None, 0.122 if sex == "man" else 0.115)
                ob = make_mesh(name, c, l2, s2)
                ob.data.materials.append(material("Human." + name))
                skin(ob, arm, names, w)
                mod = ob.modifiers.new("Thick", "SOLIDIFY")
                mod.thickness, mod.offset = 0.003, 1
                write(os.path.join(o.placeholder, f"{SURFER[who]}-{name}-placeholder.glb"), [ob])


if __name__ == "__main__":
    main()
