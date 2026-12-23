"""Reads a baked liquid (roller.py) into files the rest works from.

blender -b --factory-startup -P read.py -- <cache folder> [from=<first frame>] [cell=0.04]

<cache>/water.bin   the water in the tank's own file format (../slice/tank.c), so ../slice/outline.c reads it as it is. Blender's
                    slab does not join itself across: 6.9 m are taken from its middle, and the last 0.9 of them blended into the first.
<cache>/bits/*.npz  each frame's spray, foam and bubbles as Blender left them: place (m), speed (m/s), life; nothing blended yet.
The piece kept walks forward with the bore, at its own even pace, so the roller stays in its middle.
The interior of Blender's liquid is not kept in its cache, so the water is what its surface encloses, column by column.
"""
import json, os, struct, sys
import bpy
import numpy as np

args = sys.argv[sys.argv.index('--') + 1:]
cache = os.path.abspath(args[0])
O = dict(a.split('=') for a in args[1:])
A = json.load(open(os.path.join(cache, 'about.json')))
dx = float(O.get('cell', 0.04))
first = int(O.get('from', round(A['settle'] * A['fps']) + 1))
WIDE, OVER = 6.0, 0.9
REAR, AHEAD = 5.4, 2.6  # the piece kept, from the toe's even walk
nx, ny, nz = round(WIDE / dx), round(A['high'] / dx), round((REAR + AHEAD) / dx)
full, over = round(A['wide'] / dx), round(OVER / dx)
side = (full - nx - over) // 2  # the slab's own end walls stay out of the piece

bpy.ops.wm.open_mainfile(filepath=os.path.join(cache, 'scene.blend'))
S = bpy.context.scene
domain = bpy.data.objects['domain']
domain.modifiers['fluid'].domain_settings.cache_directory = cache
os.makedirs(os.path.join(cache, 'bits'), exist_ok=True)


def enclosed(verts, tris, sub=2):
    """The share of water in every cell (y, z, x) that the closed surface holds, from where vertical lines cross it."""
    step = dx / sub
    U, V = full * sub, nz * sub
    p = verts[tris]
    a, b, c = p[:, 0], p[:, 1], p[:, 2]
    area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    keep = np.abs(area) > 1e-12
    a, b, c, area = a[keep], b[keep], c[keep], area[keep]
    # A hair off the grid, so that no line runs along an edge.
    lo = np.floor((np.minimum(np.minimum(a, b), c)[:, :2] - 1e-5) / step - 0.5).astype(int)
    hi = np.ceil((np.maximum(np.maximum(a, b), c)[:, :2]) / step - 0.5).astype(int)
    most = (hi - lo).max(axis=0) + 1
    cell, height, turn = [], [], []
    for du in range(most[0]):
        for dv in range(most[1]):
            u, v = lo[:, 0] + du, lo[:, 1] + dv
            ok = (u <= hi[:, 0]) & (v <= hi[:, 1]) & (u >= 0) & (u < U) & (v >= 0) & (v < V)
            i = np.nonzero(ok)[0]
            if not len(i):
                continue
            x, y = (u[i] + 0.5) * step + 1.3e-6, (v[i] + 0.5) * step + 1.7e-6
            s = ((b[i, 0] - x) * (c[i, 1] - y) - (b[i, 1] - y) * (c[i, 0] - x)) / area[i]
            t = ((c[i, 0] - x) * (a[i, 1] - y) - (c[i, 1] - y) * (a[i, 0] - x)) / area[i]
            r = 1 - s - t
            inside = (s >= 0) & (t >= 0) & (r >= 0)
            i, s, t, r = i[inside], s[inside], t[inside], r[inside]
            cell.append(v[ok][inside] * U + u[ok][inside])
            height.append(s * a[i, 2] + t * b[i, 2] + r * c[i, 2])
            turn.append(np.sign(area[i]))
    cell, height, turn = np.concatenate(cell), np.concatenate(height), np.concatenate(turn)
    # Filled below a face that looks up and not below one that looks down: the sum of both is the water.
    out = np.zeros((V * U, ny + 1))
    j = np.clip(height / dx, 0, ny - 1e-6)
    k = j.astype(int)
    if (turn * height).sum() < 0:
        turn = -turn
    np.add.at(out, (cell, k), turn * (j - k))
    whole = np.zeros_like(out)
    np.add.at(whole, (cell, k), turn)
    whole = np.cumsum(whole[:, ::-1], axis=1)[:, ::-1]
    out[:, :-1] += whole[:, 1:]
    out = np.clip(out[:, :ny], 0, 1).reshape(V, U, ny)
    out = out.reshape(nz, sub, full, sub, ny).mean(axis=(1, 3))
    return out.transpose(0, 2, 1)  # nz (ahead), ny (up), nx (across): the tank's own order


ease = lambda t: t * t * (3 - 2 * t)
count = A['frames'] - first + 1
head = struct.pack('<5i11f', 0x4B4E4154, nx, ny, nz, count, dx, A['fps'], A['pace'], A['deep'], A['behind'], A['seed'], 0, 0, 0, 0, 0)
out = open(os.path.join(cache, 'water.bin'), 'wb')
out.write(head)
level, said = [], []
for n in range(count):
    S.frame_set(first + n)
    graph = bpy.context.evaluated_depsgraph_get()
    seen = domain.evaluated_get(graph)
    mesh = seen.to_mesh()
    mesh.calc_loop_triangles()
    verts = np.empty(len(mesh.vertices) * 3, np.float32)
    mesh.vertices.foreach_get('co', verts)
    slid = A['toe'] + A.get('surge', 2.0) + A['walks'] * (first + n - 1) / A['fps'] - REAR
    verts[1::3] -= slid
    tris = np.empty(len(mesh.loop_triangles) * 3, np.int32)
    mesh.loop_triangles.foreach_get('vertices', tris)
    water = enclosed(verts.reshape(-1, 3).astype(float), tris.reshape(-1, 3))[:, :, side:]
    seen.to_mesh_clear()
    if over > 0:
        w = ease((np.arange(over) + 0.5) / over)
        water[:, :, :over] = water[:, :, :over] * w + water[:, :, nx:nx + over] * (1 - w)
    water = water[:, :, :nx]
    out.write((water * 128).round().astype(np.uint8).tobytes())
    level.append(water[round(0.8 / dx)].sum(axis=0).mean() * dx)
    tall = A['deep'] + 0.4 * (A['behind'] - A['deep'])
    high = water[:, round(tall / dx)] > 0.5
    toe = np.where(high.any(axis=0), nz - np.argmax(high[::-1], axis=0), 0).mean() * dx
    kept = {}
    for system in seen.particle_systems:
        kind = system.name.lower()
        if kind == 'liquid' or not len(system.particles):
            continue
        for name, attribute, size in (('place', 'location', 3), ('speed', 'velocity', 3), ('life', 'lifetime', 1), ('born', 'birth_time', 1)):
            v = np.empty(len(system.particles) * size, np.float32)
            system.particles.foreach_get(attribute, v)
            kept[kind + '_' + name] = v.reshape(-1, size) if size > 1 else v
        # Blender hands out a speed divided by its box's length; times this it is metres a second. Checked for spray by where the
        # drops are a frame later. For foam it does not fit: foam moves some other way than its own speed says.
        kept[kind + '_place'] -= np.array([side * dx, slid, 0], np.float32)
        kept[kind + '_speed'] *= A['long'] / 0.4 * A['fps'] / 30
    np.savez(os.path.join(cache, 'bits', '%04d.npz' % n), **kept)
    said.append(toe)
    if n % 15 == 0 or n == count - 1:
        print('%4d: toe %.2f m, %.2f m of water behind, %s' % (first + n, toe, level[-1], ', '.join('%s %d' % (k[:-6], len(v)) for k, v in kept.items() if k.endswith('_place'))), flush=True)
h2 = float(np.mean(level))
power = 1025 * 9.81 * A['pace'] * A['deep'] * (A['pace'] ** 2 / 19.62 * (1 - (A['deep'] / h2) ** 2) + A['deep'] - h2)
out.close()
A.update(first=first, read=count, level=h2, power=power, toes=[round(float(t), 3) for t in said])
json.dump(A, open(os.path.join(cache, 'about.json'), 'w'), indent=1)
print('%.2f m behind on the average (%.2f by its pace); it loses %.2f kW a metre' % (h2, A['behind'], power / 1000))
