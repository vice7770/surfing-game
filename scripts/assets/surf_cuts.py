"""Two fitted cuts. Guides are in mm from eye height, +Z towards the face.

The fitted short hair cards stay in place as a dark root layer. Each loft
also has a fine strand layer that the renderer drops at a distance.
"""
import math
from random import Random

from mathutils import Vector
from mathutils.bvhtree import BVHTree

from swept_hair import Layer, curve


def coils(hair, eye):
    """Short coiled crown tapering to the temples and occipital hairline."""
    rng = Random(2319)
    rand = rng.uniform
    bulk, detail = Layer(), Layer()
    # Fit to the actual outer cards, especially at the temples and crown.
    cap = BVHTree.FromPolygons([(v.co.x*1000, (v.co.z-eye)*1000, -v.co.y*1000)
                                for v in hair.data.vertices],
                               [face.vertices[:] for face in hair.data.polygons])
    # Distribute follicles over the fitted cap by area. The golden angle
    # avoids both concentric rows and a dense pole at the crown.
    for i in range(685):
        a = i * math.pi * (3 - math.sqrt(5)) + rand(-.03, .03)
        up = 1 - (i+.5)/413
        ring = math.sqrt(1-up*up)
        x, front = math.sin(a)*ring, math.cos(a)*ring
        root = Vector((77*x, 16+100*up, 50+104*front))
        edge = 4 + 52*math.cos(a) + rand(-4, 4)
        if root.y < edge:
            continue
        fade = min(1, (root.y-edge)/52)
        length = (8 + 13*fade + 7*max(0, up) + 4*front) * rand(.85, 1.17)
        normal = Vector((x*1.25, up, front)).normalized()
        surface = cap.ray_cast(root + 23*normal, -normal, 42)[0]
        # Outside the hairline, tuck back to the nearest card. Otherwise
        # tiny coils can sit in isolation on the forehead as they compact.
        root = surface if surface is not None else cap.find_nearest(root)[0]
        across = Vector((math.cos(a), 0, -math.sin(a)))
        down = normal.cross(across).normalized()
        turns = rand(1.05, 1.65) * rng.choice([-1, 1])
        phase = rand(0, math.tau)
        radius = rand(4.4, 6.9)*(.64 + .36*fade)
        tone = rng.randrange(12, 86)
        paths, wisps = [[], []], [[], []]
        for j in range(13):
            t = j/12
            roll = phase + math.tau*turns*t
            radial = math.cos(roll)*across + math.sin(roll)*down
            for wet in (0, 1):
                # Compress the spring towards the scalp and lay its end down.
                lift = length*(.93*t + .43*math.sin(math.pi*t))
                p = root + normal*(lift*(1-wet*.38) - 1.5)
                p += radial*(radius*(1-wet*.29)*min(1, t*4))
                p.y -= (1+2*wet)*t*t
                paths[wet].append((p, across))
                offset = (normal + radial)*radius*(.89 + .34*math.sin(roll+phase))
                wisps[wet].append((p + offset*t*(1-wet*.62), across))
        bulk.strand(paths, radius*1.10, tone, 5, .82)
        detail.strand(wisps, rand(.42, 1.27), min(99, tone+11), 3, .71)
    bulk.build(hair, eye, "Human.coils")
    detail.build(hair, eye, "Human.coilsFine")


def sidesweep(hair, eye):
    """A low side part with a longer breaking wave over the right brow."""
    rng = Random(9174)
    rand = rng.uniform
    bulk, detail = Layer(), Layer()

    def lock(guides, width, fringe=False):
        points = [Vector(p) for p in guides]
        phase = rand(0, math.tau)
        tone = rng.randrange(13, 86)
        lift = rand(3, 7)
        paths = [[], []]
        for j in range(17):
            t = j/16
            p = curve(points, t)
            outward = Vector((p.x*1.35, p.y-15, p.z-43)).normalized()
            across = outward.cross(curve(points, min(1, t+.02)) - curve(points, max(0, t-.02))).normalized()
            wave = lift*math.sin(t*8.6+phase)*min(1, t*3)
            for wet in (0, 1):
                q = p + across*(wave*(1-.5*wet))
                q += outward*((lift+wave*.6)*(1-wet*.7) - 6*wet)*min(1, t*4)
                # Retain the part. Water takes the lift out of the crown
                # and the longer fringe falls a little closer to the brow.
                q.y -= wet*(8*max(0, p.y/130)*math.sin(t*math.pi) + (9 if fringe else 5)*t*t)
                if fringe:
                    # Keep the swept locks outside the forehead in both poses.
                    # Use a common radial frame so intermediate shapes also fit.
                    origin = Vector((0, 15, 41))
                    arm = q-origin
                    radius = math.hypot(arm.x/83, arm.y/111, arm.z/119)
                    if radius < 1:
                        q += arm*(1/radius-1)*min(1, t*4)
                else:
                    # Round the crown and encourage the temple ends back over
                    # the ear instead of dropping vertically past it.
                    q.y += 10*math.exp(-((q.z-39)/42)**2)*max(0, q.y/113)**2
                    q.z -= max(0, q.z/95)*t**3*(14-5*wet)
                    if q.y < -14 and q.z < 45:
                        q.x *= 1 - .20*min(1, (-14-q.y)/48)
                        q.z += max(0, -q.z)*.18*t**3
                paths[wet].append((q, across))
        # Blend abrupt direction changes around the part before lofting.
        for path in paths:
            path[1:-1] = [(.24*a[0]+.52*b[0]+.24*c[0], b[1])
                          for a, b, c in zip(path, path[1:], path[2:])]
        bulk.strand(paths, width, tone, 6, .39)
        for k in range(3):
            offset = rand(-width, width)
            gap = rand(4, 9) if k != 2 else rand(9, 15)
            wisp = [[], []]
            for wet in (0, 1):
                for j, (p, across) in enumerate(paths[wet]):
                    t = j/16
                    outward = Vector((p.x, p.y-15, p.z-43)).normalized()
                    shift = across*(offset + 3*math.sin(7*t+phase+k))
                    shift += outward*(gap*(.75+.25*math.sin(9*t+k)))
                    wisp[wet].append((p + shift*(1-wet*.62)*min(1, t*4), across))
            detail.strand(wisp, rand(.85, 1.75) if k != 2 else .32,
                          min(99, tone+rng.randrange(-7, 18)), 4 if k != 2 else 3, .52)

    # Each side flows back over the ear, starting on opposite banks of the part.
    for sign in (-1, 1):
        for i in range(30):
            t = (i+rand(-.4, .4))/29
            z = 118-126*t
            height = 109-26*(1-2*t)**2 + 2.5*math.cos(14*t+sign)
            lock([(-20, height-9, z), (-18+36*sign, height+10, z+12),
                  (59*sign, height-9, z+4), (81*sign, 62-14*t, z-5),
                  (83*sign, 28-29*t, z-16), ((77-14*t)*sign, rand(-14, 8)-43*t, z-24)],
                 rand(7, 12))
    # Fan the fringe to each side. The longer bank arcs across the forehead.
    for sign, count in [(-1, 13), (1, 26)]:
        for i in range(count):
            t = (i+rand(-.4, .4))/count
            x = -26+rand(-7, 7)+sign*14*t
            tip = -13+99*t if sign > 0 else -37-46*t
            z = 158-73*t*t
            lock([(x, 85, 74-36*t), (x+sign*9, 101+rand(-5, 6), 105-22*t),
                  (x+sign*17, 91+rand(-6, 7), 135-29*t),
                  (tip*.60-14, 72+rand(-7, 8), 153-36*t),
                  (tip-9*sign, 48+rand(-8, 8)-3*t, z+7), (tip+rand(0, 9)*sign, rand(21, 55)-34*t*t, z-3)],
                 rand(5, 9.5), True)
    for i in range(46):
        a = (i/45-.5)*2.65
        x, z = math.sin(a), math.cos(a)
        lock([(-16, 97, 37), (38*x, 107+7*z, 24-36*z),
              (68*x, 85, 33-78*z), (80*x, 42, 36-105*z),
              (78*x, -11, 30-97*z), (65*x, rand(-60, -35)-25*z, 24-70*z)],
             rand(8, 13))
    # Lower locks wrap around the ear and into the nape.
    for sign in (-1, 1):
        for i in range(9):
            t = i/8
            lock([(57*sign, 58, 76-61*t), (72*sign, 49, 72-64*t),
                  (80*sign, 25, 50-70*t), (78*sign, 6-24*t, 20-52*t),
                  (64*sign, -38-21*t, 10-41*t), ((53-10*t)*sign, rand(-73,-58), -26*t)],
                 rand(6, 9))
    # A few long diagonal locks connect the two banks above the brow.
    for i in range(10):
        t = i/9
        lock([(-20, 86, 51+30*t), (-15, 114, 81+20*t),
              (15, 108, 121-16*t), (34+16*t, 85, 130-16*t),
              (59+8*t, 57, 123-22*t), (65+13*t, 25+15*t, 105-18*t)],
             rand(5, 9), True)
    for i in range(12):
        t = i/11
        lock([(-18, 83, 86), (-26+14*t, 109, 91+21*t), (-13+18*t, 97, 132+9*t),
              (19+30*t, 64+19*t, 161-30*t), (31+34*t, 38+23*t, 154-26*t),
              (35+43*t, 22+17*t, 140-27*t)],
             rand(2, 5), True)
    bulk.build(hair, eye, "Human.sidesweep")
    detail.build(hair, eye, "Human.sidesweepFine")
