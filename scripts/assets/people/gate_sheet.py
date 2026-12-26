"""Blender: the owner's sheet. -- <out> <labels a|b|c|d> <picture[:y0:y1]> ...   A picture given as p1+p2+p3+p4 stands side by side; y counts from the top."""
import bpy, sys, numpy as np
a = sys.argv[sys.argv.index("--") + 1:]
out, labels, rows = a[0], a[1].split("|"), a[2:]
W = 1920

def load(path):
    i = bpy.data.images.load(path)
    p = np.empty(len(i.pixels), np.float32)
    i.pixels.foreach_get(p)
    return p.reshape(i.size[1], i.size[0], 4)

def strip(height=64):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE"
    s.render.resolution_x, s.render.resolution_y = W, height
    s.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.02, 0.022, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1
    m = bpy.data.materials.new("t"); m.use_nodes = True
    n = m.node_tree.nodes; n.clear()
    e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (0.85, 0.85, 0.85, 1)
    o = n.new("ShaderNodeOutputMaterial"); m.node_tree.links.new(e.outputs[0], o.inputs[0])
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = W / 100
    co = bpy.data.objects.new("c", c); co.location = (0, 0, 5); s.collection.objects.link(co); s.camera = co
    for k, t in enumerate(labels):
        cu = bpy.data.curves.new("t", "FONT"); cu.body = t; cu.size = 0.36; cu.align_x = "CENTER"; cu.align_y = "CENTER"
        cu.materials.append(m)
        ob = bpy.data.objects.new("t", cu); ob.location = ((k + 0.5) * W / len(labels) / 100 - W / 200, 0, 0); s.collection.objects.link(ob)
    s.render.filepath = out + ".strip.png"
    bpy.ops.render.render(write_still=True)
    return load(out + ".strip.png")

parts = [strip()]
for r in rows:
    f = r.split(":")
    im = np.concatenate([load(p) for p in f[0].split("+")], axis=1)
    if len(f) > 1:
        im = im[im.shape[0] - int(f[2]):im.shape[0] - int(f[1])]
    parts.append(im)
sheet = np.concatenate(parts[::-1], axis=0)
o = bpy.data.images.new("o", sheet.shape[1], sheet.shape[0])
o.pixels.foreach_set(sheet.astype(np.float32).ravel()); o.filepath_raw = out; o.file_format = "PNG"; o.save()
