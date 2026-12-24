"""Puts surfers (body, clothes, hair) into one clay studio and renders them.

blender --background --factory-startup --python compose.py -- \
    --person man:body.glb,shorts.glb,hair.glb --person woman:body.glb,shirt.glb \
    --out picture.png [--view front|side|back|quarter|face|...] [--wire] [--size 960x540] [--final] [--pose name|file.json]

Every GLB carries the same 52 bones; the pose is found on the first file's skeleton and given to the others.
A person's file list may be one GLB with everything in it (today's surfers).
`--today` dresses today's men, whose shorts are only painted on: the painted area becomes a piece of cloth.
Blender axes: the surfer faces -Y, their left is +X, up is +Z. Metres.
"""
import argparse
import json
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

PRE = "mixamorig:"
CLAY = (0.40, 0.345, 0.27)
CLOTH = (0.335, 0.285, 0.22)
ROW_CLOTH = 0.62  # today's clothes, and everybody's beside them: a little darker, so that cloth and skin tell apart
BOARD = (0.42, 0.38, 0.315)
HIDDEN = ("eyebrow", "eyelashes", "swept", "enamel", "Icosphere", "LOD1")


def options():
    p = argparse.ArgumentParser()
    p.add_argument("--person", action="append", required=True, help="pose:file.glb[,file.glb…]")
    p.add_argument("--out", required=True)
    p.add_argument("--view", default="front")
    p.add_argument("--size", default="960x540")
    p.add_argument("--wire", action="store_true")
    p.add_argument("--final", action="store_true")
    p.add_argument("--samples", type=int, default=0)
    p.add_argument("--today", action="store_true")
    p.add_argument("--look", help="person number:bone:heading:distance — looks at a joint from near")
    p.add_argument("--square", action="store_true", help="a row of people: the camera square to it and far back")
    p.add_argument("--gap", type=float, default=1.8)
    p.add_argument("--noboard", action="store_true")
    p.add_argument("--turn", type=float, default=0.0, help="turns everybody about their own middle, degrees")
    return p.parse_args(sys.argv[sys.argv.index("--") + 1:])


# ---------------------------------------------------------------- the pose

class Poser:
    """Turns bones about axes of the world, from the hips outwards."""

    def __init__(self, arm):
        self.arm = arm
        self.b = {pb.name.replace(PRE, ""): pb for pb in arm.pose.bones}

    def at(self, name):
        return self.b[name].matrix.translation.copy()

    def turn(self, name, axis, degrees):
        pb = self.b[name]
        self.apply(pb, Quaternion(Vector(axis).normalized(), math.radians(degrees)))

    def apply(self, pb, q):
        h = pb.matrix.translation.copy()
        pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix
        bpy.context.view_layer.update()

    def aim(self, name, child, direction):
        now = (self.at(child) - self.at(name)).normalized()
        self.apply(self.b[name], now.rotation_difference(Vector(direction).normalized()))

    def reach(self, a, b, c, target, pole):
        """Two bones a-b-c: c comes to the target, b bends towards the pole direction."""
        A, B, C, T = self.at(a), self.at(b), self.at(c), Vector(target)
        l1, l2 = (B - A).length, (C - B).length
        d = min((T - A).length, (l1 + l2) * 0.9995)
        along = (T - A).normalized()
        side = Vector(pole) - along * Vector(pole).dot(along)
        side.normalize()
        k = (l1 * l1 + d * d - l2 * l2) / (2 * d)
        mid = A + along * k + side * math.sqrt(max(0, l1 * l1 - k * k))
        self.aim(a, b, mid - A)
        self.aim(b, c, T - self.at(b))

    def frame(self, name, child, side_from, side_to, direction, across):
        """Aims a bone, then rolls it so that side_from→side_to lies along `across` (hands, feet)."""
        self.aim(name, child, direction)
        d = Vector(direction).normalized()
        now = self.at(side_to) - self.at(side_from)
        now = (now - d * now.dot(d)).normalized()
        want = Vector(across)
        want = (want - d * want.dot(d)).normalized()
        angle = math.atan2(d.dot(now.cross(want)), now.dot(want))
        fore = name.replace("Hand", "ForeArm")
        if fore != name:  # the forearm turns with the hand, as its two bones do
            axis = (self.at(name) - self.at(fore)).normalized()
            self.apply(self.b[fore], Quaternion(axis, angle * 0.6))
            self.aim(name, child, direction)
            now = self.at(side_to) - self.at(side_from)
            now = (now - d * now.dot(d)).normalized()
            angle = math.atan2(d.dot(now.cross(want)), now.dot(want))
        self.apply(self.b[name], Quaternion(d, angle))

    def thumb(self, side, along=0.5, bend=10):
        """Brings the thumb towards the line of the fingers, its joints a little bent."""
        t = f"{side}HandThumb"
        line = (self.at(f"{side}HandMiddle1") - self.at(f"{side}Hand")).normalized()
        now = (self.at(t + "2") - self.at(t + "1")).normalized()
        self.aim(t + "1", t + "2", now.lerp(line, along))
        for a, b in (("2", "3"),):
            now = (self.at(t + b) - self.at(t + a)).normalized()
            self.aim(t + a, t + b, now.lerp(line, along * 0.6))

    def curl(self, side, degrees, thumb=(0, 0), spread=0):
        """Bends the fingers; degrees for (knuckle, middle, tip) of index … little finger."""
        for i, finger in enumerate(("Index", "Middle", "Ring", "Pinky")):
            f = f"{side}Hand{finger}"
            axis = self.at(f"{side}HandPinky1") - self.at(f"{side}HandIndex1")
            if side == "Right":
                axis = -axis
            for joint, deg in enumerate(degrees[i] if isinstance(degrees[0], (list, tuple)) else degrees):
                self.turn(f"{f}{joint + 1}", axis, deg)
        axis = self.at(f"{side}HandMiddle1") - self.at(f"{side}Hand")
        if side == "Right":
            axis = -axis
        self.turn(f"{side}HandThumb1", axis, thumb[0])
        t = self.at(f"{side}HandThumb2") - self.at(f"{side}HandThumb1")
        for joint in (2, 3):
            self.turn(f"{side}HandThumb{joint}", axis, thumb[1])


def stand(p, *, sway, tip, support, other, hips_turn=0.0, drop=0.012):
    """Weight on one leg: the pelvis goes over that foot and drops on the free side.
    support/other: (side, foot (x, y), toe direction in degrees outwards)."""
    hips = p.b["Hips"]
    s = 1 if support[0] == "Left" else -1
    hips.matrix = Matrix.Translation(Vector((s * sway, 0, -drop))) @ hips.matrix
    bpy.context.view_layer.update()
    ankle = {side: p.at(f"{side}Foot").z for side in ("Left", "Right")}
    p.turn("Hips", (0, 0, 1), hips_turn)
    p.turn("Hips", (0, 1, 0), s * tip)
    for side, (x, y), out in (support, other):
        k = 1 if side == "Left" else -1
        a = math.radians(out)
        toe = Vector((k * math.sin(a), -math.cos(a), 0))
        rest = p.at(f"{side}ToeBase") - p.at(f"{side}Foot")
        slope = rest.z / math.hypot(rest.x, rest.y)
        p.reach(f"{side}UpLeg", f"{side}Leg", f"{side}Foot", (x, y, ankle[side]), toe + Vector((0, -0.2, 0)))
        # The foot stays flat: only its heading changes.
        heading = math.atan2(toe.y, toe.x) - math.atan2(-rest.y * 0 + rest.y, rest.x)
        p.aim(f"{side}Foot", f"{side}ToeBase", (toe.x, toe.y, slope))
        flat = p.b[f"{side}Foot"]
        del heading
        level(p, flat, side)


REST_UP = {}


def level(p, pb, side):
    """Rolls a foot about its own length until its sole is level again (the rest pose stands on a level sole)."""
    rest = pb.bone.matrix_local.to_3x3()
    up = pb.matrix.to_3x3() @ (rest.inverted() @ Vector((0, 0, 1)))
    d = (p.at(f"{side}ToeBase") - p.at(f"{side}Foot"))
    d.z = 0
    d.normalize()
    now = (up - d * up.dot(d)).normalized()
    angle = math.atan2(d.dot(now.cross(Vector((0, 0, 1)))), now.dot(Vector((0, 0, 1))))
    p.apply(pb, Quaternion(d, angle))


def pose_man(p):
    """Weight on the right leg, a board under the left arm, the right hand loose at the thigh."""
    stand(p, sway=0.052, tip=6.0, support=("Right", (-0.085, 0.02), 16), other=("Left", (0.165, -0.13), 30), hips_turn=-8, drop=0.022)
    p.turn("Spine", (0, 1, 0), 4.5)
    p.turn("Spine1", (0, 1, 0), 4.5)
    p.turn("Spine2", (0, 1, 0), 2.5)
    p.turn("Neck", (0, 1, 0), -3.0)
    p.turn("Spine1", (0, 0, 1), 5)
    p.turn("Spine2", (0, 0, 1), 4)
    p.turn("Neck", (0, 0, 1), -8)
    p.turn("Head", (0, 0, 1), -14)
    p.turn("Head", (1, 0, 0), -3)
    p.turn("Head", (0, 1, 0), -4)
    # The right arm hangs, the elbow a little behind and bent.
    s = p.at("RightArm")
    p.aim("RightArm", "RightForeArm", (-0.20, 0.16, -1))
    p.aim("RightForeArm", "RightHand", (0.0, -0.32, -1))
    p.frame("RightHand", "RightHandMiddle1", "RightHandIndex1", "RightHandPinky1", (0.06, -0.24, -1), (0.12, 1, 0))
    p.curl("Right", ((4, 8, 4), (8, 14, 6), (13, 18, 8), (17, 22, 10)))
    p.thumb("Right", 0.35)
    # The left arm goes over the board: the hand holds its lower rail.
    s = p.at("LeftArm")
    hand = Vector((s.x + 0.165, s.y - 0.10, s.z - 0.50))
    p.aim("LeftArm", "LeftForeArm", (0.42, 0.18, -1))
    p.reach("LeftArm", "LeftForeArm", "LeftHand", hand, (0.7, 0.9, 0))
    p.frame("LeftHand", "LeftHandMiddle1", "LeftHandIndex1", "LeftHandPinky1", (-0.18, -0.14, -1), (-0.1, 1, 0))
    p.curl("Left", ((35, 40, 25), (38, 42, 25), (40, 44, 25), (42, 44, 25)), thumb=(10, 10))
    return {"kind": "carried", "under": "Left", "hand": hand, "armpit": s}


def pose_woman(p):
    """Weight on the left leg, one hand on a board that stands on its tail, the other thumb at the hip."""
    stand(p, sway=0.050, tip=7.0, support=("Left", (0.07, 0.02), 14), other=("Right", (-0.13, -0.15), 24), hips_turn=8, drop=0.024)
    p.turn("Spine", (0, 1, 0), -5.0)
    p.turn("Spine1", (0, 1, 0), -5.0)
    p.turn("Spine2", (0, 1, 0), -3.0)
    p.turn("Spine1", (0, 0, 1), -4)
    p.turn("Spine2", (0, 0, 1), -3)
    p.turn("Neck", (0, 0, 1), -4)
    p.turn("Neck", (0, 1, 0), 4)
    p.turn("Head", (0, 0, 1), -10)
    p.turn("Head", (0, 1, 0), 5)
    p.aim("LeftArm", "LeftForeArm", (0.24, 0.20, -1))
    p.aim("LeftForeArm", "LeftHand", (0.02, -0.34, -1))
    p.frame("LeftHand", "LeftHandMiddle1", "LeftHandIndex1", "LeftHandPinky1", (-0.05, -0.26, -1), (-0.12, 1, 0))
    p.curl("Left", ((2, 8, 4), (6, 13, 6), (11, 17, 8), (16, 20, 10)))
    p.thumb("Left", 0.35)
    s = p.at("RightArm")
    hand = Vector((s.x - 0.27, s.y - 0.17, s.z - 0.24))
    p.reach("RightArm", "RightForeArm", "RightHand", hand, (-0.7, 0.5, -0.6))
    p.frame("RightHand", "RightHandMiddle1", "RightHandIndex1", "RightHandPinky1", (-0.75, -0.55, -0.1), (-0.05, 0.15, -1))
    p.curl("Right", ((22, 24, 14), (24, 26, 14), (26, 28, 14), (28, 28, 14)), thumb=(10, 6))
    return {"kind": "standing", "hand": hand, "palm": p.at("RightHandMiddle1")}


def pose_bend(degrees):
    """A test, no stance: hip, knee, elbow and wrist bent this far, the shoulder half of it."""
    def run(p):
        for side, k in (("Left", 1), ("Right", -1)):
            p.aim(f"{side}UpLeg", f"{side}Leg", (k * 0.12, -math.sin(math.radians(degrees * 0.72)), -math.cos(math.radians(degrees * 0.72))))
            p.turn(f"{side}Leg", (1, 0, 0), degrees)
            p.aim(f"{side}Arm", f"{side}ForeArm", (k * 0.9, -0.35, -0.35))
            upper = (p.at(f"{side}ForeArm") - p.at(f"{side}Arm")).normalized()
            fore = (p.at(f"{side}Hand") - p.at(f"{side}ForeArm")).normalized()
            axis = upper.cross(Vector((0, -1, 0.15))).normalized()
            p.aim(f"{side}ForeArm", f"{side}Hand", Quaternion(axis, math.radians(degrees)) @ upper)
            del fore
        return None
    return run


ARMS = {"forward": (0.10, -1.0, 0.0), "down": (0.12, 0.0, -1.0), "back": (0.15, 0.64, -0.77), "up": (0.16, -0.05, 1.0)}


def pose_arms(arm, fold):
    """The armpit's test (armpits.py): both arms one way in the chest's own axes, the trunk upright, or folded with the upper arm rolled."""
    def run(p):
        rest = {b.name.replace(PRE, ""): b.matrix_local.copy() for b in p.arm.data.bones}
        for n in ("Hips", "Spine", "Spine1", "Spine2"):
            if fold:
                p.turn(n, (1, 0, 0), fold / 4)
        chest = p.b["Spine2"].matrix.to_quaternion() @ rest["Spine2"].to_quaternion().inverted()
        for side, k in (("Left", 1), ("Right", -1)):
            a, e = side + "Arm", side + "ForeArm"
            was = (rest[e].translation - rest[a].translation).normalized()
            whole = was.rotation_difference(Vector((arm[0] * k, arm[1], arm[2])).normalized())
            part = Quaternion(whole.axis, min(whole.angle * 0.2, math.radians(25)))
            for bone, by in ((side + "Shoulder", part), (a, whole @ Quaternion(was, math.radians(-k * fold)))):
                at = p.b[bone].matrix.translation.copy()
                p.b[bone].matrix = Matrix.LocRotScale(at, chest @ by @ rest[bone].to_quaternion(), None)
                bpy.context.view_layer.update()
        return None
    return run


def pose_rest(p):
    return None


def pose_file(path):
    """A pose of the game itself, from gamePoses.test.ts: how every bone moved from its rest."""
    def run(p):
        with open(path) as handle:
            data = json.load(handle)
        for bone in p.arm.data.bones:
            name = bone.name.replace(PRE, "")
            if name in data["moves"]:
                p.b[name].matrix = Matrix(data["moves"][name]) @ bone.matrix_local
                bpy.context.view_layer.update()
        return {"kind": "ridden", **data["board"]}
    return run


HEADING = {"man": 24, "woman": -10}
POSES = {"man": pose_man, "woman": pose_woman, "rest": pose_rest, **{f"bend{d}": pose_bend(d) for d in (45, 90, 120, 140)},
         **{f"arms-{a}{'-folded' if f else ''}": pose_arms(v, f) for a, v in ARMS.items() for f in (0, 60)}}


# ---------------------------------------------------------------- the board

def make_board(length=1.80, width=0.475, thick=0.060):
    """A shortboard with rocker, rounded rails, a squash tail and three fins. Lies along Y, nose to -Y, deck up."""
    n, m = 72, 36
    verts, faces = [], []
    for i in range(n + 1):
        t = i / n                      # 0 nose … 1 tail
        if t < 0.54:
            half = width / 2 * (1 - (1 - t / 0.54) ** 2.35) ** 0.86
        else:
            u = (t - 0.54) / 0.46
            half = width / 2 * (1 - 0.40 * u ** 2.2) * (1 if u < 0.97 else 1 - ((u - 0.97) / 0.03) ** 2 * 0.30)
        half = max(half, 0.0015)
        th = thick * (0.24 + 0.76 * math.sin(math.pi * (0.06 + 0.88 * t)) ** 0.8) * min(1, half / 0.035 + 0.12)
        rocker = 0.115 * max(0, 1 - t / 0.5) ** 2.4 + 0.045 * max(0, (t - 0.55) / 0.45) ** 2.0
        for j in range(m):
            a = 2 * math.pi * j / m
            c, s = math.cos(a), math.sin(a)
            x = half * math.copysign(abs(c) ** 0.72, c)
            z = th / 2 * math.copysign(abs(s) ** (0.86 if s > 0 else 0.62), s)
            verts.append((x, (t - 0.5) * length, z + rocker))
    for i in range(n):
        for j in range(m):
            faces.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
    faces += [tuple(range(m - 1, -1, -1)), tuple(n * m + j for j in range(m))]
    # Fins: a swept foil each.
    for x0, y0, size, toe in ((0.0, 0.80, 0.105, 0), (0.145, 0.655, 0.112, 4), (-0.145, 0.655, 0.112, -4)):
        base = len(verts)
        rows, cols = 9, 12
        rocker = 0.045 * max(0, ((y0 / length + 0.5) - 0.55) / 0.45) ** 2
        for r in range(rows + 1):
            h = r / rows
            chord = size * (1 - h ** 1.7) ** 0.62 * (1 if r < rows else 0.12) + 0.004
            sweep = size * 0.86 * h ** 1.35
            for k in range(cols):
                a = 2 * math.pi * k / cols
                lx = 0.0042 * (1 - 0.6 * h) * math.sin(a)
                ly = chord * (0.5 * math.cos(a)) + sweep
                tt = math.radians(toe)
                verts.append((x0 + lx * math.cos(tt) - ly * math.sin(tt) * 0.5 + (0.09 * h * size if x0 > 0 else -0.09 * h * size if x0 < 0 else 0),
                              y0 - 0.02 + ly, rocker - thick * 0.30 - size * h))
        for r in range(rows):
            for k in range(cols):
                q = base + r * cols
                faces.append((q + k, q + (k + 1) % cols, q + cols + (k + 1) % cols, q + cols + k))
        faces.append(tuple(base + rows * cols + k for k in range(cols)))
    mesh = bpy.data.meshes.new("Board")
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.shade_smooth()
    ob = bpy.data.objects.new("Board", mesh)
    bpy.context.collection.objects.link(ob)
    return ob


def game_board():
    """The board of the game itself (board.json, from gamePoses.test.ts); its origin is the centre of mass, as in the poses."""
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "board.json")) as handle:
        data = json.load(handle)
    mesh = bpy.data.meshes.new("Board")
    mesh.from_pydata(data["points"], [], data["faces"])
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:  # the rail's edge and the fins stay crisp
        e.smooth = len(e.link_faces) == 2 and e.calc_face_angle() < math.radians(50)
    bm.to_mesh(mesh)
    bm.free()
    ob = bpy.data.objects.new("Board", mesh)
    bpy.context.collection.objects.link(ob)
    return ob


def place_board(info, person):
    if not info:
        return None
    ob = game_board() if info["kind"] == "ridden" else make_board()
    if info["kind"] == "ridden":
        # The game's board lies under the feet; its nose points along glTF +z, which is Blender -y.
        ob.matrix_world = Matrix.LocRotScale(Vector(info["position"]), Quaternion(info["turn"]), None)
    elif info["kind"] == "carried":
        hand, arm = info["hand"], info["armpit"]
        # Deck against the ribs, nose forward and a little up; the lower rail in the hand.
        side = Vector((hand.x - arm.x, 0, hand.z - arm.z)).normalized()  # from the upper rail down to the lower one
        nose = Vector((0.10, -1, 0.10)).normalized()
        nose = (nose - side * nose.dot(side)).normalized()
        rail = hand + Vector((-0.02, -0.03, -0.085))
        centre = rail - side * 0.232
        x, y = side, -nose
        z = x.cross(y)
        ob.matrix_world = Matrix.Translation(centre + nose * 0.02) @ Matrix((x, y, z)).transposed().to_4x4()
    else:
        palm = info["palm"]
        # Upright on its tail, leaning a touch to the hand; the hand lies on the near rail.
        up = Vector((-0.05, 0.045, 1)).normalized()
        across = Vector((0.80, 0.42, 0))
        across = (across - up * across.dot(up)).normalized()
        x, y = across, -up
        z = x.cross(y)
        foot = Vector((palm.x - 0.215, palm.y - 0.075, 0))
        ob.matrix_world = Matrix.Translation(foot + up * 0.90 - z * 0.02) @ Matrix((x, y, z)).transposed().to_4x4()
        low = min((ob.matrix_world @ v.co).z for v in ob.data.vertices)
        ob.matrix_world = Matrix.Translation((0, 0, -low)) @ ob.matrix_world
        ring = [q for q in (ob.matrix_world @ v.co for v in ob.data.vertices) if abs(q.z - palm.z) < 0.03]
        rail = max(ring, key=lambda q: q.dot(across))
        ob.matrix_world = Matrix.Translation((palm.x - rail.x, palm.y - rail.y + 0.012, 0)) @ ob.matrix_world
    ob.data.materials.append(clay("board", BOARD, 0.55))
    ob.parent = person
    return ob


# ---------------------------------------------------------------- the studio

def clay(name, colour, rough=0.75):
    found = bpy.data.materials.get(f"clay-{name}")
    if found:
        return found
    m = bpy.data.materials.new(f"clay-{name}")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.35
    return m


def with_normal(base, source):
    """A clay material that keeps the source material's normal map."""
    image = scale = None
    if source and source.use_nodes:
        for node in source.node_tree.nodes:
            if node.type == "NORMAL_MAP" and node.inputs["Color"].links:
                image = node.inputs["Color"].links[0].from_node.image
                scale = node.inputs["Strength"].default_value
    if not image:
        return base
    m = base.copy()
    t = m.node_tree
    tex = t.nodes.new("ShaderNodeTexImage")
    tex.image = image
    image.colorspace_settings.name = "Non-Color"
    nm = t.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = scale
    t.links.new(tex.outputs["Color"], nm.inputs["Color"])
    t.links.new(nm.outputs["Normal"], t.nodes["Principled BSDF"].inputs["Normal"])
    return m


def clay_eye(source):
    """Clay eyes keep a hint of the iris, or the face stares like a statue."""
    m = clay("skin", CLAY, 0.62).copy()
    m.name = "clay-eye"
    t = m.node_tree
    image = next((n.image for n in source.node_tree.nodes if n.type == "TEX_IMAGE"), None) if source else None
    if image:
        tex, grey, ramp = t.nodes.new("ShaderNodeTexImage"), t.nodes.new("ShaderNodeRGBToBW"), t.nodes.new("ShaderNodeValToRGB")
        tex.image = image
        ramp.color_ramp.elements[0].color = (*[c * 0.22 for c in CLAY], 1)
        ramp.color_ramp.elements[1].color = (*[min(1, c * 1.25) for c in CLAY], 1)
        ramp.color_ramp.elements[1].position = 0.6
        t.links.new(tex.outputs["Color"], grey.inputs["Color"])
        t.links.new(grey.outputs["Val"], ramp.inputs["Fac"])
        t.links.new(ramp.outputs["Color"], t.nodes["Principled BSDF"].inputs["Base Color"])
    t.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.2
    return m


def studio(row=False):
    """Grey floor that runs up into a light grey wall, a big soft key, a fill and a rim;
    for a row of people the lamps stand far out, so that everybody has the same light."""
    verts, faces = [], []
    prof = [(-9, 0.0)] + [(4.5 + 3.0 * math.sin(a), 3.0 - 3.0 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 24)] + [(7.5, 14)]
    for y, z in prof:
        verts += [(-16, y, z), (16, y, z)]
    for i in range(len(prof) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    mesh = bpy.data.meshes.new("Backdrop")
    mesh.from_pydata(verts, [], faces)
    mesh.shade_smooth()
    ob = bpy.data.objects.new("Backdrop", mesh)
    bpy.context.collection.objects.link(ob)
    m = clay("floor", (0.30, 0.30, 0.31), 0.30)
    m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.25
    mesh.materials.append(m)

    def area(name, loc, at, size, power, colour=(1, 1, 1)):
        light = bpy.data.lights.new(name, "AREA")
        light.shape = "DISK"
        light.size, light.energy, light.color = size, power, colour
        o = bpy.data.objects.new(name, light)
        bpy.context.collection.objects.link(o)
        o.location = loc
        o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o
    if row:
        area("key", (5.0, -9.0, 7.0), (0, 0, 1.0), 2.4, 2000, (1.0, 0.97, 0.93))
        area("fill", (-9.0, -9.0, 4.0), (0, 0, 1.0), 7.0, 220, (0.90, 0.95, 1.0))
        area("rim", (-6.0, 4.4, 5.5), (0, 0, 1.2), 2.4, 640)
    else:
        area("key", (3.4, -2.6, 4.4), (0, 0, 1.0), 1.1, 430, (1.0, 0.97, 0.93))
        area("fill", (-4.0, -4.0, 1.9), (0, 0, 1.0), 3.0, 28, (0.90, 0.95, 1.0))
        area("rim", (-2.6, 2.9, 3.2), (0, 0, 1.2), 1.2, 170)
    area("wall", (0, 3.0, 8.0), (0, 8, 4.0), 6.0, 900)
    world = bpy.data.worlds.new("Grey")
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.77, 0.80, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.24


VIEWS = {
    # heading of the camera round the people (0 = in front), its height, what it looks at, lens, distance
    "front": (-14, 1.55, 0.86, 50, 5.9), "quarter": (-38, 1.5, 0.86, 52, 5.6), "side": (-90, 1.4, 0.86, 52, 5.6),
    "right": (90, 1.4, 0.86, 52, 5.6), "back": (180, 1.5, 0.86, 52, 5.6), "backquarter": (145, 1.5, 0.86, 52, 5.6),
    "face": (-18, 1.62, 1.555, 95, 2.6), "face-front": (0, 1.6, 1.555, 95, 2.6), "face-side": (-88, 1.6, 1.555, 95, 2.6),
    "torso": (-16, 1.45, 1.20, 70, 3.2), "torso-back": (168, 1.45, 1.20, 70, 3.2), "legs": (-16, 0.75, 0.42, 70, 3.4),
    "legs-back": (165, 0.75, 0.42, 70, 3.4), "hands": (-30, 1.0, 0.85, 105, 2.8),
}


def camera(view, at):
    heading, height, look, lens, dist = VIEWS[view]
    a = math.radians(heading)
    loc = Vector((at.x + dist * math.sin(a), at.y - dist * math.cos(a), height))
    cam = bpy.data.cameras.new("Camera")
    cam.lens = lens
    ob = bpy.data.objects.new("Camera", cam)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector((at.x, at.y, look)) - loc).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = ob
    return ob


# ---------------------------------------------------------------- the people

def painted_shorts(body, arm):
    """Today's men wear paint. In clay that would read as bare skin, so the painted area becomes a piece of cloth."""
    import bmesh
    b = arm.data.bones
    hips, neck = b[PRE + "Hips"].head_local, b[PRE + "Neck"].head_local
    knee, thigh = b[PRE + "LeftLeg"].head_local, b[PRE + "LeftUpLeg"].head_local
    top = hips.z + 0.1 * (neck.z - hips.z)
    hem = thigh.z + 0.55 * (knee.z - thigh.z)
    ob = body.copy()
    ob.data = body.data.copy()
    ob.name = "Shorts"
    bpy.context.collection.objects.link(ob)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)  # one piece: the file is split along the texture's seams
    for z in (hem, top):  # straight rims, not the skin's own steps
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
    arms = {g.index for g in body.vertex_groups if any(k in g.name for k in ("Hand", "Arm"))}
    layer = bm.verts.layers.deform.verify()
    away = [v for v in bm.verts if not hem - 1e-5 < v.co.z < top + 1e-5 or sum(w for g, w in v[layer].items() if g in arms) > 0.4]
    bmesh.ops.delete(bm, geom=away, context="VERTS")
    bm.normal_update()
    # Cloth, not paint: it spans what lies under it, stands off the skin and has a hem.
    was = {v: v.co.copy() for v in bm.verts}
    inner = [v for v in bm.verts if not v.is_boundary]
    for _ in range(25):
        bmesh.ops.smooth_vert(bm, verts=inner, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    for v in bm.verts:
        inside = min(0.0, (v.co - was[v]).dot(v.normal))  # never inside the skin
        v.co += v.normal * (0.010 - inside)
    for e in [e for e in bm.edges if e.is_boundary]:
        for v in e.verts:
            v.tag = True
    rim = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])["geom"]
    bm.normal_update()
    for v in [g for g in rim if isinstance(g, bmesh.types.BMVert)]:
        near = [e.other_vert(v) for e in v.link_edges if e.other_vert(v).tag]
        if near:
            v.co -= near[0].normal * 0.009
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.materials.clear()
    ob.data.materials.append(clay("cloth-today", tuple(ROW_CLOTH * k for k in CLOTH)))
    # The skin under it goes, as in the game's outfits.
    bm = bmesh.new()
    bm.from_mesh(body.data)
    layer = bm.verts.layers.deform.verify()
    away = [f for f in bm.faces if all(hem + 0.02 < v.co.z < top - 0.02 and sum(w for g, w in v[layer].items() if g in arms) <= 0.4 for v in f.verts)]
    bmesh.ops.delete(bm, geom=away, context="FACES")
    bm.to_mesh(body.data)
    bm.free()
    return ob


def cut_covered(body, clothes):
    """Takes away the skin that lies under clothes, but for a ring inside their rims, as the export will."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    trees = [BVHTree.FromPolygons([v.co[:] for v in c.data.vertices], [p.vertices[:] for p in c.data.polygons]) for c in clothes]
    bm = bmesh.new()
    bm.from_mesh(body.data)
    under = set()
    for v in bm.verts:
        for t in trees:
            hit = t.ray_cast(v.co - v.normal * 0.004, v.normal, 0.05)
            if hit[0] is not None and hit[1].dot(v.normal) > -0.2 or (hit[0] is not None and hit[3] < 0.03):
                under.add(v)
    # What stays as a ring under the rims sinks in, or it comes through the cloth where the hip folds.
    first = {v for v in under if all(e.other_vert(v) in under for e in v.link_edges)}
    second = {v for v in first if all(e.other_vert(v) in first for e in v.link_edges)}
    bm.normal_update()
    sink = [(v, v.normal * (0.012 if v in second else 0.009 if v in first else 0.003)) for v in under]
    for v, by in sink:
        v.co -= by
    under = second
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v in under for v in f.verts)], context="FACES")
    bm.to_mesh(body.data)
    bm.free()


def load_person(spec, today, turn, index, row=False):
    pose_name, files = spec.split(":", 1)
    pose_name, _, heading = pose_name.partition("@")
    root = bpy.data.objects.new(f"Person{index}", None)
    bpy.context.collection.objects.link(root)
    arms, meshes = [], []
    for path in files.split(","):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        for ob in set(bpy.data.objects) - before:
            if ob.type == "ARMATURE":
                arms.append(ob)
            elif ob.type == "MESH":
                if any(k in ob.name for k in HIDDEN):
                    bpy.data.objects.remove(ob)
                else:
                    ob["file"] = os.path.basename(path)
                    meshes.append(ob)
    if today and len(arms) == 1 and not any("surfwear" in o.name for o in meshes):
        body = next(o for o in meshes if o.name.startswith("LOD0"))
        meshes.append(painted_shorts(body, arms[0]))
    for ob in meshes:  # the file splits vertices along texture seams: join them, or the light breaks there
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bm.to_mesh(ob.data)
        bm.free()
        if "custom_normal" in ob.data.attributes:
            ob.data.attributes.remove(ob.data.attributes["custom_normal"])
    if len(arms) > 1:
        body = next(o for o in meshes if o.name.startswith("LOD0"))
        clothes = [o for o in meshes if o is not body and "hair" not in o["file"] and "hair" not in o.name.lower() and "poly" not in o.name]
        if clothes:
            cut_covered(body, clothes)
    for ob in meshes:
        ob.data.shade_smooth()
        if ob.data.materials and ob.data.materials[0] and ob.data.materials[0].name.startswith("clay-"):
            continue
        source = ob.data.materials[0] if ob.data.materials else None
        label = f"{ob.name} {source.name if source else ''} {ob['file']}".lower()
        cloth = any(k in label for k in ("surfwear", "shorts", "shirt", "guard", "cloth", "bottom", "top"))
        base = clay("cloth-today", tuple(ROW_CLOTH * k for k in CLOTH)) if "surfwear" in label else clay("cloth", tuple((ROW_CLOTH if row else 1.0) * k for k in CLOTH)) if cloth else clay("skin", CLAY, 0.62)
        ob.data.materials.clear()
        ob.data.materials.append(clay_eye(source) if "high-poly" in label else with_normal(base, source))
    poser = Poser(arms[0])
    info = (POSES[pose_name] if pose_name in POSES else pose_file(pose_name))(poser)
    order = [b.name for b in arms[0].data.bones]
    for other in arms[1:]:
        for name in order:
            if name in other.pose.bones:
                # Same bones, but another exporter may roll them differently: carry the movement, not the matrix.
                move = arms[0].pose.bones[name].matrix @ arms[0].data.bones[name].matrix_local.inverted()
                other.pose.bones[name].matrix = move @ other.data.bones[name].matrix_local
                bpy.context.view_layer.update()
    for a in arms:
        a.parent = root
    return root, meshes, info, float(heading or HEADING.get(pose_name, 0))


def wires(objects):
    m = bpy.data.materials.new("wire")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.09, 0.08, 0.06, 1)
    b.inputs["Roughness"].default_value = 1
    b.inputs["Alpha"].default_value = 0.55
    for ob in objects:
        w = ob.copy()
        w.data = ob.data.copy()
        w.data.materials.clear()
        w.data.materials.append(m)
        bpy.context.collection.objects.link(w)
        mod = w.modifiers.new("Wire", "WIREFRAME")
        mod.thickness = 0.00075
        mod.offset = 0.3
        mod.use_even_offset = False


def corners(objects):
    """All drawn points as they stand, in the studio's own axes."""
    deps = bpy.context.evaluated_depsgraph_get()
    out = []
    for ob in objects:
        seen = ob.evaluated_get(deps)
        out += [seen.matrix_world @ v.co for v in list(seen.data.vertices)[::7]]
    return out


def main():
    o = options()
    bpy.ops.wm.read_homefile(use_empty=True)
    scene = bpy.context.scene
    studio(o.square)
    people, drawn, riding = [], [], False
    gap = o.gap
    for i, spec in enumerate(o.person):
        root, meshes, info, heading = load_person(spec, o.today, o.turn, i, o.square or o.today)
        if not o.noboard:
            board = place_board(info, root)
            if board:
                drawn.append(board)
        root.location.x = (i - (len(o.person) - 1) / 2) * gap
        root.rotation_euler.z = math.radians(o.turn + heading)
        drawn += meshes
        people.append(root)
        if info and info["kind"] == "ridden":  # over the floor, as on a wave, and in the middle of its place
            bpy.context.view_layer.update()
            points = corners(meshes + ([board] if not o.noboard and board else []))
            for k, to in ((0, root.location.x), (1, 0.0)):
                root.location[k] += to - (min(q[k] for q in points) + max(q[k] for q in points)) / 2
            root.location.z += 0.10 - min(q.z for q in points)
            riding = True
    bpy.context.view_layer.update()
    if o.wire:
        wires(drawn)
    cam = camera(o.view, Vector((0, 0, 0)))
    if (riding or len(people) > 2) and "face" not in o.view and not o.look:
        # The picture filled with the people, whatever their stance.
        points = corners(drawn)
        middle = Vector([(min(q[k] for q in points) + max(q[k] for q in points)) / 2 for k in range(3)])
        back = cam.matrix_world.to_quaternion() @ Vector((0, 0, 1))
        cam.location = middle + back * (cam.location - middle).length
        if o.square:  # square to the row and far back: everybody at the same size
            cam.location = middle + Vector((0, -11, 1.0))
            cam.rotation_euler = (middle - cam.location).to_track_quat("-Z", "Y").to_euler()
        bpy.context.view_layer.update()
        into = cam.matrix_world.inverted()
        seen = [into @ q for q in points]
        ratio = 9 / 16
        wide = max(max(abs(q.x / q.z), abs(q.y / q.z) / ratio) for q in seen)
        cam.data.lens = cam.data.sensor_width / 2 / wide * 0.88
    if o.look:
        who, bone, heading, far = o.look.split(":")
        arm = next(c for c in people[int(who)].children if c.type == "ARMATURE")
        at = arm.matrix_world @ arm.pose.bones[PRE + bone].matrix.translation
        a, far = math.radians(float(heading)), float(far)
        cam.location = at + Vector((far * math.sin(a), -far * math.cos(a), far * 0.18))
        cam.rotation_euler = (at - cam.location).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = 60
    if len(people) > 1 and "face" in o.view:
        cam.data.lens *= 0.62
    w, h = (int(k) for k in o.size.split("x"))
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.0
    if o.final:
        scene.render.engine = "CYCLES"
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type == "METAL"
        scene.cycles.device = "GPU"
        scene.cycles.samples = o.samples or 128
        scene.cycles.use_denoising = True
    else:
        scene.render.engine = "BLENDER_EEVEE"
        scene.eevee.taa_render_samples = o.samples or 32
        scene.eevee.use_raytracing = True
        scene.eevee.use_shadows = True
        for light in bpy.data.lights:
            light.use_shadow = True
    scene.render.filepath = os.path.abspath(o.out)
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    tris = {ob.name: sum(len(p.vertices) - 2 for p in ob.data.polygons) for ob in drawn if ob.name != "Board"}
    print("TRIANGLES", tris)
    print("WROTE", scene.render.filepath)


if __name__ == "__main__":
    main()
