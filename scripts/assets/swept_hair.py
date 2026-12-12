"""Neck-length cut and layered wind-swept locks for the fifth surfer."""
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
            length = .108 + .012*lock + .008*math.sin(109*x - 30*y)
            vertex.co.z = top - .115 - length*(1 - math.exp(-((down-.115)/length)))
    hair.vertex_groups.clear()
    attach(hair)
    hair.name = hair.active_material.name = "Human.swept"
    hair.data.update()
    windswept_locks(hair, top - .12)


def attach(obj):
    head = obj.vertex_groups.new(name="mixamorig:Head")
    head.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')


def windswept_locks(hair, eye):
    # Paths in mm relative to the eyes' height, +Z towards the face.
    rng = Random(623)
    rand = rng.uniform
    vertices, uv, faces = [], [], []

    def lock(path, width, guide, fine=False):
        points = [Vector(p) for p in path]
        # Round the guides before lofting to avoid sharp bends at the temples.
        points[1:-1] = [a*.16 + b*.68 + c*.16 for a,b,c in zip(points,points[1:],points[2:])]
        points = points[:1] + points + points[-1:]
        shade = rand(.07, .96)
        sections = (len(path)-1)*3
        start = len(vertices)
        # Flattened elliptical cross section. U identifies the lock and its
        # transverse position, V goes from the darker root to the bleached tip.
        count = 5 if fine else 8
        for i in range(sections+1):
            t = i/sections
            k = min(i//3, len(path)-2)
            a,b,c,d = points[k:k+4]
            u = i/3-k
            m = 2*a-5*b+4*c-d
            n = -a+3*b-3*c+d
            centre = b+.5*u*(c-a+u*(m+n*u))
            direction = (c-a+u*(2*m+3*n*u)).normalized()
            normal = direction.cross(Vector(guide)).normalized()
            across = normal.cross(direction)
            taper = (.14+.86*min(1, 4*t))*(1-.98*t**2.5)
            for j in range(count):
                angle = math.tau*j/count
                offset = across*math.cos(angle)+normal*(.21*math.sin(angle))
                x,h,z = (centre + offset*(width*taper))*.001
                vertices.append((x, -z, eye+h))
                uv.append((shade+.041*math.cos(angle),t))
                if i:
                    p = start+(i-1)*count+j
                    q = start+(i-1)*count+(j+1)%count
                    faces.append((p,q,q+count,p+count))

    # Off-centre sweep over the forehead with a lifted, broken silhouette.
    for i in range(57):
        fine = i >= 32
        s = rand(-1,1) if fine else -1+2*i/31
        edge = s*s
        x = 67*s
        lift = rand(-6,7)+(rand(-1,4) if fine else 0)
        sweep = rand(-18,3)*(1-.7*edge)
        lock([(x*.85+rand(-3,6),rand(47,59)-21*edge,141-27*edge),
              (x+rand(-4,6),78-38*edge+lift,rand(151,158)-38*edge),
              (x+sweep*.55,114-42*edge+lift,124-26*edge),
              (x+sweep,127-49*edge+lift,70),
              (x*1.12+sweep*.68,115-40*edge+lift,rand(-14,12)),
              (x*1.12,78-43*edge+lift,-46+21*edge),
              (x*1.12+rand(-12,10),rand(-25,38),-64+19*edge)],
             rand(.48,1.45) if fine else rand(4.4,8.2), (1,0,0), fine)

    for side in (-1,1):
        for i in range(35):
            fine = i >= 21
            f = rand(0,1) if fine else i/20
            r = side*rand(-3,6)
            tip = rand(-126,-51)
            lock([(side*(46+14*f),63-56*f,rand(114,125)-17*f),
                  (side*(69+11*f)+r,rand(64,88)-82*f,rand(94,117)-13*f),
                  (side*(80+13*f)+r,rand(57,86)-92*f,49-20*f),
                  (side*(82+13*f)+r,rand(43,69)-93*f,8-22*f),
                  (side*(77+19*f)+r,rand(3,19)-71*f,-32-9*f),
                  (side*(61+27*f)+r,-38-38*f,-50),
                  (side*rand(65,107),tip,-rand(46,86))],
                 rand(.6,1.45) if fine else rand(3.9,7.3), (0,1,0), fine)
        for i in range(22):
            s = (i+.5)/22
            x = side*82*s
            lock([(x,96-32*s,-17),(x*1.07,rand(42,65)-43*s,-69+24*s),
                  (x*1.16+rand(-7,7),-29,-67+17*s),(x*1.1+rand(-11,9),-69,-64+rand(-9,6)),
                  (x*1.16+rand(-6,6),-104,-72+rand(-6,12)),
                  (x*1.15+rand(-10,10),rand(-153,-112),-rand(57,92))],
                 rand(3,8),(1,0,0))

    # Fine, shorter hairs at the part and just above the ears.
    for side in (-1, 1):
        for i in range(24):
            s = (i+.5)/24
            x = side*61*s
            lock([(x*.85,55-23*s*s,136-20*s*s),
                  (x,65-28*s*s+rand(-5,5),155-25*s*s),
                  (x+rand(-12,3),91-37*s*s,rand(144,154)-17*s*s),
                  (x+rand(-19,3),116-48*s*s,103),
                  (x+rand(-24,5),126-52*s*s,64)],
                 rand(.25,.78),(1,0,0),True)
        for i in range(12):
            h = rand(-19,4)
            lock([(side*61,h+23,97),(side*78,h,85),
                  (side*86,h-11,47),(side*89,h-26,15),
                  (side*93,h-55,rand(-29,0))],rand(.35,1.05),(0,1,0),True)

    # Overtake the underlayer along the high temple, sweeping back from
    # the part. Stagger the ends so the scalp never has a hard horizontal seam.
    for side in (-1, 1):
        for i in range(24):
            t = i/23
            x = side*(45+28*t)
            lock([(x*.8,49-20*t,118-17*t),
                  (x,rand(73,85)-33*t,144-25*t),
                  (x+side*rand(6,15),rand(95,108)-42*t,113-15*t),
                  (x+side*rand(12,21),rand(109,120)-62*t,71-15*t),
                  (x+side*rand(11,24),rand(91,109)-66*t,rand(4,17)),
                  (x+side*12,rand(33,71)-55*t,-34+19*t),
                  (x+side*rand(7,18),rand(-73,-10),-52)],
                 rand(.35,1.07) if i%2 else rand(2.2,5.6),(1,side*-.6,0),True)
    mesh = bpy.data.meshes.new("Locks")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    layer = mesh.uv_layers.new(name="Strands")
    for polygon in mesh.polygons:
        polygon.use_smooth = True
        for i in polygon.loop_indices:
            layer.data[i].uv = uv[mesh.loops[i].vertex_index]
    obj = bpy.data.objects.new("Human.locks",mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = hair.parent
    obj.modifiers.new("Armature", 'ARMATURE').object = hair.find_armature()
    attach(obj)
    mat = bpy.data.materials.new("Human.locks")
    mat.diffuse_color = (.42,.235,.09,1)
    mesh.materials.append(mat)
