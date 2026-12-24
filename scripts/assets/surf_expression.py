"""Coordinated portrait expressions on the fitted body, brows and lashes."""
import gzip
from math import exp
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.kdtree import KDTree

from swept_hair import attach


def smile(body, brows, lashes, root, blend, eye, blonde):
    # The body occupies the first 13380 vertices of the standard MPFB mesh.
    # Only the trailing helper vertices have been masked out for export.
    vertices = body.data.vertices
    if len(vertices) != 13380 or abs(vertices[520].co.z - eye + .062) > .005:
        raise ValueError("Unexpected MPFB mouth topology")
    skin = KDTree(len(vertices))
    for v in vertices:
        skin.insert(v.co, v.index)
    skin.balance()
    for obj in (body, brows, lashes):
        obj.shape_key_add(name="Basis")
    for name in ('Smile', 'SunSmile'):
        delta = expression(vertices, root, blend, eye, blonde, name == 'SunSmile')
        for obj in (body, brows, lashes):
            target = obj.shape_key_add(name=name, from_mix=False)
            target.value = 0.0
            for v in obj.data.vertices:
                if obj == body:
                    target.data[v.index].co += delta[v.index]
                else:
                    # Carry the hair cards with the closest lid or brow surface.
                    nearby = [(i, 1/max(1e-8, d*d)) for _, i, d in skin.find_n(v.co, 3)]
                    total = sum(w for _, w in nearby)
                    for i, weight in nearby:
                        target.data[v.index].co += delta[i]*(weight/total)
                    if obj == lashes and name == 'SunSmile' and blonde:
                        # The tips sit several mm away from the lid. Their
                        # nearest skin is the stationary brow. Roll them
                        # down with the lash line as the eyes fully close.
                        h = (v.co.z-eye)*1000
                        x = abs(v.co.x)*1000
                        if h > -.8:
                            lash = -3.8 + .009*(x-30)**2 - .37*max(0, h-2)
                            target.data[v.index].co.z = eye+.001*lash
    enamel(body, vertices[520].co)


def expression(vertices, root, blend, eye, blonde, sun):
    delta = [Vector() for _ in vertices]
    # Give the two portraits different degrees of squint and jaw opening.
    controls = {'mouth-corner-puller': .54+.045*blonde+.028*sun,
                'mouth-open': .113+(.012 if blonde else .039)*sun,
                'mouth-upward-retraction': .30, 'mouth-elevation': .30}
    for side in ('left', 'right'):
        # A smile lifts the cheeks and shortens the lower lid. A little
        # extra closure on the raised cheek keeps the two eyes independent.
        raised = (side == 'left') == blonde
        controls.update({f'eye-{side}-slit': .17+.04*blonde+.05*raised+.12*sun,
                         f'eye-{side}-closure': .014+.026*raised+(.72 if blonde else .155)*sun,
                         f'nose-{side}-elevation': .10,
                         f'eyebrows-{side}-extern-up': .17+.105*raised,
                         f'eyebrows-{side}-inner-up': .15})
    for base, mix in blend.items():
        for control, amount in controls.items():
            path = Path(root, 'expression', 'units', base, control + '.target.gz')
            with gzip.open(path) as rows:
                for row in rows:
                    index, x, y, z = row.split()
                    if int(index) < len(vertices):
                        delta[int(index)] += Vector((float(x), -float(z), float(y))) * (.1*amount*mix)

    for v in vertices:
        x, front, h = v.co.x*1000, -v.co.y*1000, (v.co.z-eye)*1000
        if front > 65 and -102 < h < 0:
            # Lift the cheek pad under the eye, gathering skin along the
            # smile line between the outside of the nostril and the lip.
            high = (x > 0) == blonde
            cheek = exp(-((abs(x)-40)/22)**2 - ((h+25)/18)**2)
            line = exp(-((abs(x)-21+.55*(h+38))/5)**2 - ((h+47)/15)**2)
            # Flatten the arc at the middle of the upper lip to expose the
            # incisors, leaving a subtle asymmetry at the two corners.
            arch = exp(-(x/16)**2 - ((h+60)/12)**2)
            corner = exp(-((abs(x)-26)/12)**2 - ((h+61)/12)**2)
            lower = exp(-(x/15)**2 - ((h+69)/8)**2)
            delta[v.index].z += (.0028+.00055*high+.0012*sun)*cheek + .0007*arch
            delta[v.index].z += (.0013 if high else -.00035)*corner + .00125*lower
            # Gather the cheek at the raised corner, with a shallow dimple
            # and a softer transition into the lower eyelid.
            dimple = exp(-((abs(x)-32)/6)**2 - ((h+54)/7)**2)
            pad = exp(-((abs(x)-44)/16)**2 - ((h+39)/15)**2)
            delta[v.index].y += (.0018 if high else .0011)*dimple - .00155*pad
            delta[v.index].z += .00145*pad
            delta[v.index].y += .0011*line - .0044*cheek - .0013*lower - .0010*arch
    return delta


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
                    # The outside of the arch recedes into the corner shadow.
                    y = .4 - drop + 11*h + .0015*x*x + .35*t**4 + side*.16
                    shade = (.48-.00061*x*x) * light * (1-.13*t**6)
                    row.append((x, y, 4.7+.026*x*x+.36*t**4+depth, (shade, .87*shade, .66*shade)))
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
