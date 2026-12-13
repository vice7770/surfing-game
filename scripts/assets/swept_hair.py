"""A layered curl cut for Kai with matching dry and soaked geometry."""
import math
from random import Random

import bmesh
import bpy
from mathutils import Vector


def swept_hair(hair):
    """Refit the long CC0 hair cards, which originally reach the lower back."""
    top = max(v.co.z for v in hair.data.vertices)
    # Remove the waist-length ends before bending the remaining cards.
    # Otherwise they bunch up into a single dark edge under the nape.
    cards = bmesh.new()
    cards.from_mesh(hair.data)
    trim = [v for v in cards.verts if top-v.co.z > .345+.030*math.sin(81*v.co.x)]
    bmesh.ops.delete(cards, geom=trim, context='VERTS')
    cards.to_mesh(hair.data)
    cards.free()
    for vertex in hair.data.vertices:
        x, y, z = vertex.co
        down = top - z
        t = min(1, max(0, (down - .045) / .195))
        t = t*t*(3-2*t)
        lock = math.sin(62*x + 21*y + 1.8)
        wave = math.sin(27*down + 11*x + 1.3*lock)
        front = min(1, max(0, (-y + .022) / .12))
        vertex.co.x = x*(1 - .39*t) + .005*t*wave + .005*math.sin(21*down)*front
        vertex.co.y = y*(1 - .56*t) + (.034*front + .004*wave)*t
        if down > .115:
            length = .052 + .009*lock + .006*math.sin(109*x - 30*y)
            vertex.co.z = top - .115 - length*(1 - math.exp(-((down-.115)/length)))
        if down > .122:
            vertex.co.x *= 1 - .38*min(1, (down-.122)/.047)
    hair.vertex_groups.clear()
    attach(hair)
    hair.name = hair.active_material.name = "Human.swept"
    hair.data.update()
    surfer_curls(hair, top - .12)


def attach(obj):
    head = obj.vertex_groups.new(name="mixamorig:Head")
    head.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')


def curve(points, t):
    """Catmull-Rom through the guide sections, clamped at both ends."""
    k = min(len(points) - 2, int(t * (len(points) - 1)))
    u = t * (len(points) - 1) - k
    b, c = points[k:k+2]
    a, d = points[max(0, k-1)], points[min(k+2, len(points)-1)]
    return b + .5*u*(c-a + u*(2*a-5*b+4*c-d + u*(-a+3*b-3*c+d)))


class Layer:
    """Loft both poses with identical topology and the same root-to-tip UVs."""
    def __init__(self):
        self.rest, self.soaked, self.uv, self.faces = [], [], [], []

    def strand(self, paths, width, colour, facets, flatten):
        start = len(self.rest)
        for wet, (path, output) in enumerate(zip(paths, [self.rest, self.soaked])):
            previous = None
            # Round the tightest turns and narrow the lock where a wide
            # cross section would fold over itself on the inside of a bend.
            path = list(path)
            path[1:-1] = [(.19*a[0] + .62*b[0] + .19*c[0], b[1])
                          for a, b, c in zip(path, path[1:], path[2:])]
            for i, (centre, axis) in enumerate(path):
                t = i/(len(path)-1)
                tangent = (path[min(i+1, len(path)-1)][0] - path[max(i-1, 0)][0]).normalized()
                # Transport the cross-section down the lock without flipping at a curl.
                across = (previous if previous is not None else axis).copy()
                across = (across - tangent * across.dot(tangent)).normalized()
                previous = across
                normal = tangent.cross(across)
                taper = (.36 + .64*min(1, t*4)) * (1 - .99*t**2.65)
                radius = width * taper * (1 - wet*.23*t)
                if 0 < i < len(path)-1 and width > 3:
                    start_side = centre - path[i-1][0]
                    end_side = path[i+1][0] - centre
                    bend = (start_side.normalized() - end_side.normalized()).length
                    turn_radius = .5 * (start_side.length + end_side.length) / max(.01, bend)
                    radius = min(radius, .48*width + .55*turn_radius)
                for j in range(facets):
                    angle = math.tau*j/facets
                    # Vary the profile along the curl to break straight specular streaks.
                    relief = 1 + .15*math.sin(12*t + colour + 2*angle)
                    point = centre + radius*relief * (across*math.cos(angle) + normal*(flatten*math.sin(angle)))
                    output.append(tuple(point))
                    if wet:
                        continue
                    # Integer U selects a stable shade, fractional U spans the lock.
                    self.uv.append((colour + .5 + .48*math.cos(angle), t))
                    if i:
                        a = start + (i-1)*facets
                        p, q = a+j, a+(j+1)%facets
                        self.faces.append((p, q, q+facets, p+facets))

    def build(self, hair, eye, name):
        # Guides use mm with +Z toward the face, Blender uses Z-up metres.
        def local(v):
            return v[0]*.001, -v[2]*.001, eye + v[1]*.001
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([local(p) for p in self.rest], [], self.faces)
        mesh.update()
        layer = mesh.uv_layers.new(name="Strands")
        for polygon in mesh.polygons:
            polygon.use_smooth = True
            for i in polygon.loop_indices:
                layer.data[i].uv = self.uv[mesh.loops[i].vertex_index]
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.parent = hair.parent
        obj.modifiers.new("Armature", 'ARMATURE').object = hair.find_armature()
        attach(obj)
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (.42, .235, .09, 1)
        mesh.materials.append(mat)
        obj.shape_key_add(name="Basis")
        wet = obj.shape_key_add(name="Soaked", from_mix=False)
        wet.data.foreach_set("co", [value for p in self.soaked for value in local(p)])


def surfer_curls(hair, eye):
    """Staggered crown, temples, fringe and nape. Each larger lock carries
    smaller ribbons and stray hairs that gather around it in the wet pose."""
    rng = Random(7273)
    rand = rng.uniform
    bulk, detail = Layer(), Layer()
    for tier, count in enumerate([27, 38, 42, 34, 39, 43]):
        for n in range(count):
            theta = math.tau * (n + .36*tier + rand(-.24, .24)) / count
            front = math.cos(theta)
            if tier == 3 and front > .38:
                continue
            # The fringe skims the brow, leaving some air above each ear.
            end = 25 - 44*(1-front) - 28*max(0, -front) + rand(-9, 10)
            if tier == 3:
                end -= rand(4, 17)
            peak = rand(-8, 8)
            guides = [
                [(0.04, 100), (.35, 123+peak), (.68, 113+peak), (.87, 90), (1.02, 52+peak)],
                [(.32, 99), (.63, 107+peak), (.91, 83+peak), (1.05, 54+end*.25), (1.08, end+31)],
                [(.53, 78), (.84, 89+peak), (1.04, 56+end*.09), (1.08, 26+end*.50), (1.04, end)],
                [(.71, 31), (.97, 28), (1.0, end*.34), (.97, end*.72), (.95, end)],
                [(.64, 69), (.96, 81+peak), (1.10, 52+end*.22), (1.12, 31+end*.51), (1.13, 16+end)],
                [(.68, 56), (.98, 67+peak), (1.11, 33+end*.36), (1.10, 1+end*.80), (1.12, end-5)],
            ][tier]
            points = [Vector((r, h)) for r, h in guides]
            turns = rand(.85, 1.29) + (.36 if tier == 4 else 0)
            phase = rand(0, math.tau)
            amp = rand(8, 15) if tier != 4 else rand(13, 20)
            hand = rng.choice([-1, 1])
            sweep = rand(-.22, .21) - .22*max(0, front)
            width = rand(10.1, 14.7) if tier != 4 else rand(5.3, 10.1)
            colour = rng.randrange(17, 81)
            steps = 20 if tier == 4 else 15
            if tier == 0:
                # Sweep the crown forwards from a loose offset part.
                sweep += .38
                width *= .72
                amp *= .8
            if tier == 5:
                # A shorter, broken curl across the temple and under the crown.
                width = rand(5.5, 9.5)
                steps = 20
                turns, amp = rand(1.08, 1.53), rand(11, 20)
                sweep = rand(-.40, -.1) if front > 0 else rand(-.16, .16)
            paths = [[], []]
            for i in range(steps+1):
                t = i/steps
                r, h = curve(points, t)
                angle = theta + sweep*(1-t)
                roll = phase + math.tau*turns*t
                bend = amp * min(1, 3.2*t)
                for wet in (0, 1):
                    # Flatten lift, keep a broken wave pattern, part the fringe
                    # away from the centre of the face and lengthen the ends.
                    a = angle + wet*.39*max(0, front)**2*t*t*math.tanh(5*math.sin(theta-.13))
                    outward = Vector((math.sin(a), 0, math.cos(a)))
                    side = Vector((math.cos(a), 0, -math.sin(a)))
                    radius = r * (1 - wet * (.054 + .05*max(0, -front)) * t)
                    y = h - wet * (12*max(0, h/130)*math.sin(math.pi*t) + 9*t*t)
                    centre = Vector((88*radius*math.sin(a), y, 52+120*radius*math.cos(a)))
                    # Resolve the curl into a rotating lateral displacement and
                    # a looping rise at the tips. Vary handedness and pitch.
                    rad = bend * (1 - .52*wet)
                    centre += side * (rad*math.sin(roll)*hand)
                    centre += outward * (rad*.77*math.cos(roll))
                    centre.y += rad*(.35+1.11*t)*math.cos(roll+.4)
                    if tier in (3, 4, 5):
                        centre.y += (1-.7*wet) * 17 * t**4
                        centre += outward * (1-.58*wet) * 6 * t**4
                        centre += side * (1-.63*wet) * hand * 7 * t**3
                    # Keep loose fringe ends outside the forehead, and side
                    # curls outside the ear. Do not constrain the root.
                    if t > .38 and tier > 0 and centre.y < 64:
                        extent = math.hypot(centre.x/87, (centre.z-52)/117)
                        minimum = 1 - .0021*max(0, -centre.y - 30)
                        if extent < minimum:
                            centre.x *= minimum/extent
                            centre.z = 52 + (centre.z-52)*minimum/extent
                    # Draw the nape in towards the neck. Leave the tips free.
                    neck = min(1, max(0, (-centre.y-24)/65))
                    centre.z += neck * 28 * max(0, -front)
                    centre.y += (4 - wet*3) * neck * t*t
                    centre.x *= 1 - .25*neck
                    if front > .58 and centre.y < 15:
                        centre.y += (15-centre.y)*max(0, 1-abs(centre.x)/77)
                    paths[wet].append((centre, side))
            bulk.strand(paths, width, colour, 6, .38)
            # Uneven streaks on the sun-facing surface and a very fine
            # broken silhouette. Neighbouring filaments share a wet guide.
            for j in range(4 if tier in (0, 4) else 2):
                fine = j % 2 == 1
                off = rand(-.95, .95)*width
                separation = rand(6, 14) if not fine else rand(10, 24)
                wobble = rand(0, math.tau)
                streak = [[], []]
                for wet in (0, 1):
                    for i, (p, side) in enumerate(paths[wet]):
                        t = i/steps
                        gain = (1 - wet*.57)*min(1, 3*t)
                        outward = Vector((p.x, max(p.y-22, 0), p.z-52)).normalized()
                        shift = off*(1-.24*t) + (9 if fine else 5)*math.sin(9*t+wobble)
                        tip = separation * (.72+.27*math.sin(5*t+wobble))
                        centre = p + gain*(side*shift + outward*tip)
                        centre.y += gain * (9 if fine else 6) * math.cos(8*t+wobble)
                        streak[wet].append((centre, side))
                detail.strand(streak, rand(.21, .5) if fine else rand(.78, 1.80),
                              min(99, colour + rng.randrange(-8, 30)), 3 if fine else 4, .58)
    bulk.build(hair, eye, "Human.curls")
    detail.build(hair, eye, "Human.locks")
