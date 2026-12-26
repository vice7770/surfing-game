"""A clay studio of my own for checking clothes and hair: grey ground that runs into the wall, one soft key light. EEVEE."""
import math

import bpy
from mathutils import Vector


def material(name, colour, rough=0.75):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Roughness"].default_value = rough
    return m


def studio(size=(960, 540), samples=32):
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = samples
    for key, value in (("use_raytracing", True), ("use_shadows", True)):
        if hasattr(s.eevee, key):
            setattr(s.eevee, key, value)
    s.render.resolution_x, s.render.resolution_y = size
    s.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("Clay")
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.64, 0.68, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
    n, points, quads = 24, [], []
    for i in range(n + 1):
        t = i / n
        if t < 0.4:
            y, z = -6 + 9 * t / 0.4, 0
        else:
            a = min(1, (t - 0.4) / 0.3) * math.pi / 2
            y, z = 3 + 3 * math.sin(a), 3 - 3 * math.cos(a) + max(0, t - 0.7) * 20
        points += [(-12, y, z), (12, y, z)]
        if i:
            quads.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    mesh = bpy.data.meshes.new("Ground")
    mesh.from_pydata(points, [], quads)
    mesh.shade_smooth()
    ground = bpy.data.objects.new("Ground", mesh)
    mesh.materials.append(material("Ground", (0.36, 0.36, 0.37)))
    s.collection.objects.link(ground)
    for name, place, power, width in (("Key", (-2.6, -2.4, 3.4), 150, 0.8), ("Fill", (3.4, -2.0, 1.8), 12, 3.0), ("Rim", (1.8, 2.6, 3.2), 120, 1.4)):
        light = bpy.data.lights.new(name, "AREA")
        light.energy, light.size = power, width
        o = bpy.data.objects.new(name, light)
        o.location = place
        o.rotation_euler = (Vector((0, 0, 1.0)) - Vector(place)).to_track_quat("-Z", "Y").to_euler()
        s.collection.objects.link(o)
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    s.collection.objects.link(camera)
    s.camera = camera
    return camera


def look(camera, target, turn, distance, up=0.1, lens=85):
    """`turn`: degrees round the figure; 0 is its front, positive goes to the surfer's left side."""
    a = math.radians(turn)
    target = Vector(target)
    camera.location = target + Vector((math.sin(a) * distance, -math.cos(a) * distance, up * distance))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = lens


def shoot(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def mesh_object(name, points, polygons, clay=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(p) for p in points], [], [tuple(int(i) for i in f) for f in polygons])
    mesh.validate()
    if smooth:
        mesh.shade_smooth()
    o = bpy.data.objects.new(name, mesh)
    if clay:
        mesh.materials.append(clay)
    bpy.context.scene.collection.objects.link(o)
    return o


def sheet(paths, out, width=None):
    """Puts pictures of one size side by side, each cut to `width` around its middle."""
    import numpy as np
    rows = []
    for path in paths:
        image = bpy.data.images.load(path, check_existing=False)
        w, h = image.size
        flat = np.empty(w * h * 4, np.float32)
        image.pixels.foreach_get(flat)
        a = flat.reshape(h, w, 4)
        cut = (w - width) // 2 if width else 0
        rows.append(a[:, cut:w - cut])
        bpy.data.images.remove(image)
    a = np.concatenate(rows, 1)
    image = bpy.data.images.new("Sheet", a.shape[1], a.shape[0])
    image.pixels.foreach_set(a.ravel())
    image.filepath_raw = out
    image.file_format = "PNG"
    image.save()
