"""One coordinated expression on the fitted body, brows and lashes."""
import gzip
from math import exp
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.kdtree import KDTree

from swept_hair import attach


def smile(body, brows, lashes, root, blend, eye, laugh):
    # The body occupies the first 13380 vertices of the standard MPFB mesh.
    # Only the trailing helper vertices have been masked out for export.
    vertices = body.data.vertices
    if len(vertices) != 13380 or abs(vertices[520].co.z - eye + .062) > .005:
        raise ValueError("Unexpected MPFB mouth topology")
    delta = [Vector() for _ in vertices]
    # Give the two portraits different degrees of squint and jaw opening.
    controls = {'mouth-corner-puller': .64+.05*laugh, 'mouth-open': .115+.04*laugh,
                'mouth-upward-retraction': .34, 'mouth-elevation': .36}
    for side in ('left', 'right'):
        controls.update({f'eye-{side}-slit': .31+.16*laugh, f'eye-{side}-closure': .025+.08*laugh,
                         f'nose-{side}-elevation': .15,
                         f'eyebrows-{side}-extern-up': .22, f'eyebrows-{side}-inner-up': .11})
    for base, mix in blend.items():
        for control, amount in controls.items():
            path = Path(root, 'expression', 'units', base, control + '.target.gz')
            with gzip.open(path) as rows:
                for row in rows:
                    index, x, y, z = row.split()
                    if int(index) < len(vertices):
                        delta[int(index)] += Vector((float(x), -float(z), float(y))) * (.1*amount*mix)

    skin = KDTree(len(vertices))
    for v in vertices:
        skin.insert(v.co, v.index)
        x, front, h = v.co.x*1000, -v.co.y*1000, (v.co.z-eye)*1000
        if front > 65 and -90 < h < 0:
            # Lift the cheek pad under the eye, gathering skin along the
            # smile line between the outside of the nostril and the lip.
            cheek = exp(-((abs(x)-41)/19)**2 - ((h+24)/17)**2)
            line = exp(-((abs(x)-22+.55*(h+38))/4)**2 - ((h+47)/13)**2)
            # Flatten the arc at the middle of the upper lip to expose the
            # incisors, leaving a subtle asymmetry at the two corners.
            arch = exp(-(x/16)**2 - ((h+60)/12)**2)
            delta[v.index].z += .0033 * cheek + .0020 * arch * min(1, max(0, 100*delta[v.index].z+0.65))
            delta[v.index].z += .0009 * exp(-((x-26)/11)**2 - ((h+61)/12)**2)
            delta[v.index].y += .0014 * line - .0038 * cheek
    skin.balance()
    for obj in (body, brows, lashes):
        obj.shape_key_add(name="Basis")
        target = obj.shape_key_add(name="Smile", from_mix=False)
        target.value = 0.0  # Neutral in the exported GLB until the portrait enables it.
        for v in obj.data.vertices:
            if obj == body:
                target.data[v.index].co += delta[v.index]
            else:
                # Carry the hair cards with the closest lid or brow surface.
                nearby = [(i, 1/max(1e-8, d*d)) for _, i, d in skin.find_n(v.co, 3)]
                total = sum(w for _, w in nearby)
                for i, weight in nearby:
                    target.data[v.index].co += delta[i]*(weight/total)
    enamel(body, vertices[520].co)


def enamel(body, lip):
    """Upper crowns along a curved arch, occluded by the lips at rest."""
    points, faces, colours = [], [], []
    def grid(rows):
        offset = len(points)
        for i, row in enumerate(rows):
            for j, (x, y, depth, colour) in enumerate(row):
                points.append((x*.001, lip.y + .001*depth, lip.z + .001*y))
                colours.append((*colour, 1.0))
                if i and j:
                    n = offset+i*len(row)+j
                    faces.append((n-1-len(row), n-len(row), n, n-1))
    # Keep the inside of the mouth in shade with a recessed curved surface.
    grid([[(x, y, 10+.028*x*x, (.022, .003, .005)) for x in range(-28, 29, 4)]
          for y in (-15, 7)])
    for side in (-1, 1):
        centre = 0
        for width, drop in [(8.4, 2.45), (6.6, 1.85), (5.4, 1.6), (4.6, 1.0), (3.4, .75)]:
            rows = []
            for h, taper, depth, light in [(0, .84, .85, .66), (.08, .97, .3, .92),
                                            (.29, 1, 0, 1), (.78, 1, .34, .78), (1, .93, .75, .5)]:
                row = []
                for t in (-1, -.83, -.46, 0, .46, .83, 1):
                    x = side*(centre+width*.5) + t*width*.511*taper
                    y = -drop + 11*h + .003*x*x + .45*t**4
                    shade = (.57-.00070*x*x) * light * (1-.20*t**6)
                    row.append((x, y, 4+.026*x*x+.36*t**4+depth, (shade, .89*shade, .76*shade)))
                rows.append(row)
            grid(rows)
            centre += width
    name = 'Human.enamel'
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    colour = mesh.color_attributes.new(name="Color", type='BYTE_COLOR', domain='POINT')
    mesh.color_attributes.active_color = colour
    mesh.color_attributes.render_color_index = 0
    for point, tint in zip(colour.data, colours):
        point.color = tint
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = body.parent
    obj.modifiers.new("Armature", 'ARMATURE').object = body.find_armature()
    attach(obj)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    colour_node = nodes.new("ShaderNodeVertexColor")
    colour_node.layer_name = colour.name
    mat.node_tree.links.new(colour_node.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
    mat.roughness = .42
    mesh.materials.append(mat)
