"""Joins a new surfer's body, clothes and hair into one GLB for the game: near form (LOD0) and far form (LOD1).

blender --background --factory-startup --python export_game.py -- <share folder> <out folder> surfer5 surfer2

<share>/bodies/<id>.glb and <id>-lashes.glb (with <man|woman>-normal.png, -colour.png, -eye.png beside it), <share>/clothes/<id>-<piece>.glb, <id>-cover.json, <share>/hair/<id>.glb.
A picture `<file>-colour.png` or `.webp` beside a piece of clothes or hair becomes its colour map.
Then `node scripts/assets/pack-people.mjs <out folder>` packs it into public/assets/surfers/new/.

- The skin stays whole. Where it would come through the cloth it is moved in by the shape `Covered`: the game applies it only
  while the clothes are worn, and draws the painted wetsuits on the untouched body.
- Every point of the skin says how far in under the shorts it lies, 0 to 1 (the first number of a
  second set of picture places; the packer keeps no numbers of our own): the game draws that skin as the shorts' dark
  inside, again only while they are worn. A painted suit with a shorter leg shows plain skin there.
- The shape `Suit` is the skin as a wetsuit draws it: thicker, and stretched over the hollows (navel, seat, between the ribs).
  The game wears it under a painted suit, only where the suit is.
- The shapes `Smile` and `SunSmile` (`smile.py`) are the menu's: the face is neutral in play.
- In the far form `Covered` also marks the skin the game leaves out under the clothes (triangles with all three corners moved).
"""
import glob
import json
import os
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people import WHO, sex  # noqa: E402
from smile import smile  # noqa: E402

SEX = {surfer: sex(who) for surfer, who in WHO.items()}
# Triangles of the far form.
FAR = {"LOD0": 6000, "Shorts": 1100, "Shirt": 1500, "Hair": 2600}
PRE = "mixamorig:"
# Skin from so far in under the shorts (metres from the nearest hem or band) is dark.
SHADED = (0.055, 0.075)


def meshes_of(path, arm):
    """Imports a file's meshes onto the body's skeleton."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    out = []
    for o in new:
        if o.type == "MESH" and o.find_armature():
            for m in [m for m in o.modifiers if m.type == "ARMATURE"]:
                m.object = arm or o.find_armature()
            out.append(o)
    if arm is None:
        arm = next(o for o in new if o.type == "ARMATURE")
    for o in out:
        o.matrix_world = arm.matrix_world.copy()
        o.parent = arm
    for o in new:
        if o not in out and o is not arm:
            bpy.data.objects.remove(o)
    return out, arm


def picture(material, path, slot):
    """Puts a picture into a material: the colour, or the normal map from its own lossless file."""
    tree = material.node_tree
    shader = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    image = bpy.data.images.load(path)
    if slot == "normal":
        image.colorspace_settings.name = "Non-Color"
        for n in tree.nodes:
            if n.type == "NORMAL_MAP":
                n.inputs["Color"].links[0].from_node.image = image
                return
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = image
    tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])


def beside(path, what):
    found = [p for p in (f"{path}-{what}.png", f"{path}-{what}.webp") if os.path.exists(p)]
    return found[0] if found else None


def triangles(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)


def far_form(ob, name, target):
    far = ob.copy()
    far.data = ob.data.copy()
    far.name = name
    bpy.context.collection.objects.link(far)
    me = far.data
    if me.has_custom_normals:
        bpy.context.view_layer.objects.active = far
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me)
    bm.free()
    now = triangles(far)
    if now > target:
        arm = far.find_armature()
        far.modifiers.clear()
        m = far.modifiers.new("Fewer", "DECIMATE")
        m.ratio = target / now
        for o in bpy.context.selected_objects:
            o.select_set(False)
        far.select_set(True)
        bpy.context.view_layer.objects.active = far
        bpy.ops.object.modifier_apply(modifier="Fewer")
        far.modifiers.new("Armature", "ARMATURE").object = arm
    me.shade_smooth()
    # At most four bones a corner, as the game draws them.
    for o in bpy.context.selected_objects:
        o.select_set(False)
    far.select_set(True)
    bpy.context.view_layer.objects.active = far
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
    return far


def one_skin(ob):
    """A file splits the mesh at the texture's seams. Joined again, every shape has whole normals."""
    me = ob.data
    bpy.context.view_layer.objects.active = ob
    if me.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()


def suit(ob, thick=0.0022, rounds=90):
    """Skin under tension: smoothed again and again, but never inside the body, and never far from it."""
    me = ob.data
    n = len(me.vertices)
    co, normal, e = np.empty(n * 3), np.empty(n * 3), np.empty(len(me.edges) * 2, int)
    me.vertices.foreach_get("co", co)
    me.vertices.foreach_get("normal", normal)
    me.edges.foreach_get("vertices", e)
    co, normal, e = co.reshape(-1, 3), normal.reshape(-1, 3), e.reshape(-1, 2)
    many = np.bincount(e.ravel(), minlength=n)[:, None]
    # Over the seat the cloth spans the whole hollow; elsewhere it follows within a centimetre.
    seat = np.exp(-(co[:, 0] / 0.045) ** 2 - ((co[:, 2] - 0.86) / 0.11) ** 2) * (co[:, 1] > 0)
    most = 0.009 + 0.022 * seat
    p = co.copy()
    for _ in range(rounds):
        s = np.zeros_like(p)
        np.add.at(s, e[:, 0], p[e[:, 1]])
        np.add.at(s, e[:, 1], p[e[:, 0]])
        q = p + 0.6 * (s / np.maximum(many, 1) - p)
        out = ((q - co) * normal).sum(1)
        q += normal * np.clip(-out, 0, None)[:, None]
        d = q - co
        far = np.linalg.norm(d, axis=1)
        p = co + d * np.minimum(1, most / np.maximum(far, 1e-9))[:, None]
    return p - co + normal * thick


def close_mouth(ob, eye, corner, smooth, lap=0.9):
    """The neutral face's lips touch. Seen from the front, column by column: how far they stand apart; then both inner edges move
    until they lap, less and less over the next millimetres, so that the lips keep their outer form; the corners stay. Again until nothing is open."""
    me = ob.data
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    columns, rows = np.arange(-36, 36.1, 1.0), np.arange(-94, -56, 0.2)
    faces = [tuple(f.vertices) for f in me.polygons]
    for turn in range(4):
        tree = BVHTree.FromPolygons(co.tolist(), faces)
        top, low = np.full(len(columns), np.nan), np.full(len(columns), np.nan)
        for k, x in enumerate(columns):
            deep = []
            for z in rows:
                at, _, _, _ = tree.ray_cast(Vector((x / 1000, eye[1] - 0.12, eye[2] + z / 1000)), Vector((0, 1, 0)))
                deep.append(1e3 if at is None else (at.y - eye[1]) * 1000)
            deep = np.array(deep)
            # Open is what lies behind the lips above and below it.
            above = np.array([deep[j + 1:j + 31].min() if j + 1 < len(deep) else 1e3 for j in range(len(deep))])
            below = np.array([deep[max(0, j - 30):j].min() if j else 1e3 for j in range(len(deep))])
            slot = np.where(deep > np.maximum(above, below) + 3.0)[0]
            if len(slot):
                top[k], low[k] = rows[slot.max()] + 0.1, rows[slot.min()] - 0.1
        is_open = np.isfinite(top)
        print("MOUTH", ob.name, "turn", turn, "open columns", int(is_open.sum()), "widest", round(float(np.nanmax(top - low)), 2) if is_open.any() else 0, "mm")
        if not is_open.any():
            break
        middle = np.interp(columns, columns[is_open], ((top + low) / 2)[is_open])
        gap = np.where(is_open, top - low + lap, 0) * np.clip((corner + 1.5 - np.abs(columns)) / 3, 0, 1)
        ease = np.exp(-(np.subtract.outer(columns, columns) / 1.6) ** 2)
        gap = np.maximum(gap, (ease * gap).max(1))
        r = (co - eye) * [1000, -1000, 1000]
        mid, wide = np.interp(r[:, 0], columns, middle), np.interp(r[:, 0], columns, gap, left=0, right=0)
        off = r[:, 2] - mid
        near = 1 - np.clip((np.abs(off) - wide / 2) / 6.5, 0, 1)
        near = near * near * (3 - 2 * near) * np.clip((r[:, 1] + 6) / 8, 0, 1)
        co[:, 2] -= np.sign(off) * near * wide / 2 / 1000
    # `smooth` 1, surfer2's alone (on surfer1's cheeks it left a pale patch): the small folds at the corners took the sun on one side and lay black on the other: there the light sees a smooth face.
    normals = np.empty(len(me.loops) * 3)
    me.loops.foreach_get("normal", normals)
    of = np.empty(len(me.loops), int)
    me.loops.foreach_get("vertex_index", of)
    mean = np.zeros((len(co), 3))
    np.add.at(mean, of, normals.reshape(-1, 3))
    mean /= np.linalg.norm(mean, axis=1, keepdims=True) + 1e-12
    r = (co - eye) * [1000, -1000, 1000]
    side = np.abs(r[:, 0]) - corner
    height = r[:, 2] - np.interp(r[:, 0], columns, middle)
    weight = smooth * np.exp(-(side / 5.0) ** 4 - (height / 5.0) ** 4) * np.clip((r[:, 1] + 6) / 8, 0, 1)
    ring = [i for i in np.where((np.abs(side) < 16) & (np.abs(height) < 16) & (r[:, 1] > 0))[0]]
    for i in np.where(weight > 0.02)[0]:
        near = [k for k in ring if 5 < np.linalg.norm(r[k] - r[i]) < 11]
        if near:
            flat = mean[near].sum(0)
            mean[i] = mean[i] * (1 - weight[i]) + weight[i] * flat / np.linalg.norm(flat)
    me.vertices.foreach_set("co", co.ravel())
    me.normals_split_custom_set_from_vertices((mean / (np.linalg.norm(mean, axis=1, keepdims=True) + 1e-12)).tolist())
    me.update()


def shape(ob, move, name="Covered"):
    if not ob.data.shape_keys:
        ob.shape_key_add(name="Basis", from_mix=False)
    key = ob.shape_key_add(name=name, from_mix=False)
    co = np.empty(len(ob.data.vertices) * 3)
    ob.data.vertices.foreach_get("co", co)
    key.points.foreach_set("co", (co.reshape(-1, 3) + move).astype(np.float32).ravel())
    key.value = 0


def near_cover(body, path):
    """The clothes' own list: where the skin has to go in, and how far (place, move)."""
    move = np.zeros((len(body.data.vertices), 3))
    with open(path) as handle:
        rows = json.load(handle)
    tree = KDTree(len(rows))
    for i, r in enumerate(rows):
        tree.insert(r[:3], i)
    tree.balance()
    found = set()
    for v in body.data.vertices:
        _, i, far = tree.find(v.co)
        if far < 0.0002:
            found.add(i)
            move[v.index] = rows[i][3:6]
    print("COVER places", len(found), "of", len(rows))
    assert len(found) == len(rows), "the cover list belongs to another body"
    return move


def under_shorts(body, path):
    """1 where the skin lies so far in under the shorts that nobody may see it (`cover.sink` says how far in each place lies): the liner
    hides it from the leg openings, 4 cm above the hem, and only cloth folded right down to the bone lets it through."""
    me = body.data
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co, out = co.reshape(-1, 3), np.zeros(len(me.vertices))
    with open(path) as handle:
        rows = np.array(json.load(handle))
    close = np.flatnonzero(((co > rows[:, :3].min(0) - 0.01) & (co < rows[:, :3].max(0) + 0.01)).all(1))
    for part in np.array_split(close, len(close) // 2000 + 1):
        far = np.linalg.norm(co[part][:, None] - rows[None, :, :3], axis=2)
        near = np.argsort(far, 1)[:, :4]
        far = np.take_along_axis(far, near, 1)
        weight = 1 / (far + 1e-4) ** 2
        deep = (rows[near, 3] * weight).sum(1) / weight.sum(1)
        x = np.clip((deep - SHADED[0]) / (SHADED[1] - SHADED[0]), 0, 1)
        # The cover's places lie up to 3.7 cm apart. Whatever is dark lies 5.5 cm in, so 4.5 cm never reaches past a hem.
        out[part] = np.where(far[:, 0] < 0.045, x * x * (3 - 2 * x), 0)
    corners = np.empty(len(me.loops), int)
    me.loops.foreach_get("vertex_index", corners)
    first = me.uv_layers.active_index
    # On a grid of 1/64, for the packed file's sake.
    second = np.stack([np.round(out[corners] * 64) / 64, np.zeros(len(corners))], 1)
    me.uv_layers.new(name="Under", do_init=False).data.foreach_set("uv", second.astype(np.float32).ravel())
    me.uv_layers.active_index = first
    assert len(me.uv_layers) == 2, "the game looks for the second set"
    print("UNDER", body.name, "dark points", int((out > 0.5).sum()), "lowest", round(float(co[out > 0.5][:, 2].min()), 3))


def far_cover(body, clothes, inside=None, rim=2, deep=0.014, above=0.045):
    """Skin with cloth over it, but for `rim` rows of points at every opening. `inside`: the shorts' own list of skin and how deep in it lies
    (`<id>-shade.json`); what lies more than `above` metres in goes too, for the liner closes the legs below it. In the groin the cloth folds
    behind the skin when the hip is bent, and that skin showed from outside."""
    trees = []
    for c in clothes:
        bm = bmesh.new()
        bm.from_mesh(c.data)
        trees.append(BVHTree.FromBMesh(bm))
        bm.free()
    me = body.data
    n = len(me.vertices)
    under = np.zeros(n, bool)
    normal = np.empty(n * 3)
    me.vertices.foreach_get("normal", normal)
    normal = normal.reshape(-1, 3)
    for v in me.vertices:
        d = Vector(normal[v.index])
        flat = Vector((d.x, d.y, d.z * 0.3)).normalized()
        under[v.index] = all(any(t.ray_cast(v.co - r * 0.012, r, 0.14)[0] is not None for t in trees) for r in (d, flat))
    e = np.empty(len(me.edges) * 2, int)
    me.edges.foreach_get("vertices", e)
    e = e.reshape(-1, 2)
    for _ in range(rim):
        edge = ~(under[e[:, 0]] & under[e[:, 1]])
        under[np.unique(e[edge].ravel())] = False
    if inside is not None:
        co = np.empty(n * 3)
        me.vertices.foreach_get("co", co)
        d = np.linalg.norm(co.reshape(-1, 1, 3) - inside[None, :, :3], axis=2)
        three = np.argsort(d, axis=1)[:, :3]
        weight = 1 / (np.take_along_axis(d, three, 1) + 0.002)
        depth = (inside[:, 3][three] * weight).sum(1) / weight.sum(1)
        under |= (d.min(1) < 0.045) & (depth > above)
    return np.where(under[:, None], -normal * deep, 0)


def fine_picture(path, name, picture, quality=95):
    """Lossy WebP halves the colour's resolution and rounds it: on the dark lines of lids and nostrils that left olive and wine-red
    specks. The skin's own picture is stored once more, finely; every other picture stays as it was written."""
    image = bpy.data.images.load(picture, check_existing=False)
    image.pixels[0]  # Until its pixels are read, Blender copies the file as it is.
    image.file_format = "WEBP"
    fine = path + ".webp"
    image.save(filepath=fine, quality=quality)
    with open(fine, "rb") as f:
        new = f.read()
    os.remove(fine)
    with open(path, "rb") as f:
        b = f.read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    data = b[28 + n:]
    data += b"\0" * (-len(data) % 4)
    slot = next(i for i in j["images"] if i["name"] == name)
    j["bufferViews"].append({"buffer": 0, "byteOffset": len(data), "byteLength": len(new)})
    slot["bufferView"] = len(j["bufferViews"]) - 1
    data += new + b"\0" * (-len(new) % 4)
    if image.channels == 4 and image.depth == 32:  # a mask of the hair on the skin travels in the fourth channel: the game must know
        next(m for m in j["materials"] if m["name"] == "Human.body")["extras"] = {"skinMask": True}
    j["buffers"][0]["byteLength"] = len(data)
    head = json.dumps(j, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    with open(path, "wb") as f:
        f.write(b[:4] + struct.pack("<II", 2, 28 + len(head) + len(data)) + struct.pack("<I", len(head)) + b"JSON" + head + struct.pack("<I", len(data)) + b"BIN\0" + data)
    print("PICTURE", name, len(new))


def only_where_baked(path):
    """The body's and the clothes' normal maps are baked in Blender's own tangent frame, which must travel with them: a frame the
    game guesses from the picture's slope breaks at every seam (a line down the middle of his belly). The hair brings its direction
    in the vertex colour, and eyes and lashes have no normal map: no frame for them."""
    with open(path, "rb") as f:
        b = f.read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    for node in j["nodes"]:
        if "mesh" in node and not node["name"].startswith(("LOD", "Shirt", "Shorts")):
            for p in j["meshes"][node["mesh"]]["primitives"]:
                p["attributes"].pop("TANGENT", None)
    head = json.dumps(j, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    rest = b[20 + n:]
    with open(path, "wb") as f:
        f.write(b[:4] + struct.pack("<II", 2, 20 + len(head) + len(rest)) + struct.pack("<I", len(head)) + b"JSON" + head + rest)


def even_shapes(path, grid=2.0 ** -14):
    """Every shape's moves on a grid of 0.06 mm: nobody sees the step, and the packed file is a fifth smaller."""
    b = bytearray(open(path, "rb").read())
    long = struct.unpack("<I", b[12:16])[0]
    j, start, done = json.loads(b[20:20 + long]), 28 + long, set()
    for target in [t for m in j["meshes"] for p in m["primitives"] for t in p.get("targets", [])]:
        for kind, i in target.items():
            if i in done:
                continue
            done.add(i)
            a, parts = j["accessors"][i], []
            if "bufferView" in a:
                parts.append((a, a["count"]))
            if "sparse" in a:
                parts.append((a["sparse"]["values"], a["sparse"]["count"]))
            step = grid if kind == "POSITION" else 2.0 ** -8
            for part, count in parts:
                at = start + j["bufferViews"][part["bufferView"]].get("byteOffset", 0) + part.get("byteOffset", 0)
                x = np.frombuffer(bytes(b[at:at + 12 * count]), np.float32)
                b[at:at + 12 * count] = (np.round(x / step) * step + 0.0).astype(np.float32).tobytes()
    open(path, "wb").write(b)


def main():
    share, out, *who = sys.argv[sys.argv.index("--") + 1:]
    os.makedirs(out, exist_ok=True)
    for one in who:
        bpy.ops.wm.read_homefile(use_empty=True)
        parts, arm = meshes_of(os.path.join(share, "bodies", one + ".glb"), None)
        body = next(o for o in parts if o.name.startswith("LOD0"))
        eyes = next(o for o in parts if o is not body)
        for o, name in ((body, "Human.body"), (eyes, "Human.high-poly")):
            o.data.materials[0].name = name
        own = os.path.join(share, "bodies", WHO[one])
        picture(body.data.materials[0], own + "-normal.png", "normal")
        for o, what in ((body, "colour"), (eyes, "eye")):
            if beside(own, what):
                picture(o.data.materials[0], beside(own, what), "colour")
        clothes, hair = [], []
        files = [p for p in sorted(glob.glob(os.path.join(share, "clothes", one + "-*.glb"))) if "placeholder" not in p]
        for path in files + [os.path.join(share, "hair", one + ".glb")]:
            new, _ = meshes_of(path, arm)
            colour = beside(path[:-4], "colour")
            for o in new:
                o.name = o.name.split(".")[0]
                if colour and o.data.uv_layers:
                    picture(o.data.materials[0], colour, "colour")
                (hair if "hair" in path.split(os.sep)[-2] else clothes).append(o)
        # A piece that brings its own far form, `<name>Far`, keeps it.
        own_far = {o.name: o for o in [*clothes, *hair] if o.name.endswith("Far")}
        lashes, _ = meshes_of(os.path.join(share, "bodies", one + "-lashes.glb"), arm)
        near = [o for o in [body, eyes, *lashes, *clothes, *hair] if o.name not in own_far]
        far = [own_far.get(o.name + "Far") or far_form(o, "LOD1" if o is body else o.name + "Far", FAR[o.name]) for o in near if o.name in FAR]
        for o in near + far:
            if o.data.color_attributes:
                o.data.color_attributes.active_color_index = 0
        one_skin(body)
        balls = np.array([v.co for v in eyes.data.vertices])
        between = np.array([0, balls[:, 1].min() + np.ptp(balls[:, 2]) / 2, (balls[:, 2].min() + balls[:, 2].max()) / 2])
        for o in (body, far[0]):
            close_mouth(o, between, 34 if SEX[one] == "man" else 28.5, float(one == "surfer2"))
        suits = suit(body), suit(far[0])
        shade = os.path.join(share, "clothes", one + "-shade.json")
        inside = np.array(json.load(open(shade))) if os.path.exists(shade) else None
        shape(far[0], far_cover(far[0], [o for o in far if o.name in ("ShortsFar", "ShirtFar")], inside))
        shape(body, near_cover(body, os.path.join(share, "clothes", one + "-cover.json")))
        for o in (body, far[0]):
            under_shorts(o, os.path.join(share, "clothes", one + "-shade.json"))
        shape(body, suits[0], "Suit")
        shape(far[0], suits[1], "Suit")
        with open(own + "-face.json") as handle:
            face = json.load(handle)
        left = balls[balls[:, 0] > 0]
        middle, radius = (left.min(0) + left.max(0)) / 2, float(np.ptp(left[:, 2])) / 2
        ball = [*((middle - between) * [1000, -1000, 1000])[[0, 2, 1]], radius * 1000]
        for o in (body, *lashes):
            co = np.empty(len(o.data.vertices) * 3)
            o.data.vertices.foreach_get("co", co)
            r = ((co.reshape(-1, 3) - between) * [1000, -1000, 1000])[:, [0, 2, 1]]
            for name in ("Smile", "SunSmile"):
                move = smile(r, face, ball, name == "SunSmile")
                shape(o, move[:, [0, 2, 1]] * [0.001, -0.001, 0.001], name)
        known = {}
        for o in near + far:
            # Near and far form of a piece share one material: Blender gives the second a number, which the game doesn't know.
            base = o.data.materials[0].name.split(".0")[0]
            shared = known.setdefault(base, o.data.materials[0])
            o.data.materials[0] = shared
            shared.name = base
            print("PART", one, o.name, o.data.materials[0].name, triangles(o), "triangles")
        print("NEAR", one, sum(triangles(o) for o in near), "triangles", len(near), "draws; FAR", sum(triangles(o) for o in far), len(far))
        for o in bpy.data.objects:
            o.select_set(o in near + far or o is arm)
        path = os.path.join(out, one + ".glb")
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_skins=True, export_animations=False, export_morph=True,
                                  export_morph_normal=True, export_tangents=True, export_vertex_color="ACTIVE", export_image_format="WEBP", export_image_quality=86, export_yup=True)
        only_where_baked(path)
        fine_picture(path, WHO[one] + "-colour", beside(own, "colour"))
        even_shapes(path)
        print("WROTE", path, os.path.getsize(path))


if __name__ == "__main__":
    main()
