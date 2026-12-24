"""Tied surf hair, fitted to the head after the MakeHuman sculpt.

All guides are in millimetres from eye height, +Z towards the face.
The scalp and large locks share one draw. The second layer is close-up only.
"""
from math import acos, cos, degrees, pi, sin, sqrt, tau
from random import Random

from mathutils import Vector
from mathutils.bvhtree import BVHTree

from swept_hair import Layer, curve


# Height of the hairline moving from the forehead, over the ear to the nape.
EDGE = [(0, 57), (22, 61), (39, 55), (54, 37), (64, 32), (72, 4),
        (77, 12), (91, 16), (104, 13), (116, -21), (131, -46), (157, -58), (180, -64)]


def tied_hair(body, eye, style):
    twists = style == 'twists'
    rng = Random(254 if twists else 785)
    rand = rng.uniform
    bulk, fine = Layer(), Layer()
    centre = Vector((0, 14, 43 if twists else 49))
    scale = Vector((72, 94, 92)) if twists else Vector((74, 97, 96))
    pole = Vector((.035, .68, -.733) if twists else (-.03, .18, -.98)).normalized()
    skin = BVHTree.FromPolygons(
        [(v.co.x*1000, (v.co.z-eye)*1000, -v.co.y*1000) for v in body.data.vertices],
        [p.vertices[:] for p in body.data.polygons])

    def scalp(a, t, lift):
        # A fan of comb lines gathers at the tie. Intersect each with the
        # actual scalp, stopping short of the ears at the sides.
        angle = degrees(acos(cos(a)))
        for (u, h), (v, k) in zip(EDGE, EDGE[1:]):
            if angle <= v:
                y = h + (k-h)*(angle-u)/(v-u)
                break
        y += 1.7*sin(7*a+.5) + 1.3*sin(13*a) + .75*cos(31*a)
        phi = acos((y-centre.y)/scale.y)
        edge = Vector((sin(a)*sin(phi), cos(phi), cos(a)*sin(phi)))
        ray = edge.slerp(pole, max(0, t)) * scale
        if t < 0:
            ray += 1.65*t*(ray-pole*scale)
        direction = ray.normalized()
        hit = skin.ray_cast(centre + .62*ray, direction)[0]
        if hit:
            ray = direction * min(ray.length*1.12, (hit-centre).length)
        return centre + ray + direction*lift

    # A continuous underlayer prevents skin showing between locks at low LOD.
    # Root UVs keep the fitted part pinned during bending.
    columns, rows = 80, 12
    for j in range(rows+1):
        t = .99*j/rows
        for i in range(columns):
            a = tau*i/columns
            p = scalp(a, t, .2 if j == 0 else 4.8 + 1.3*sin(27*a+3*t))
            bulk.rest.append(tuple(p))
            bulk.soaked.append(tuple(p))
            bulk.uv.append((.1 + .8*(i % 2), .016*t))
            if j:
                b = (j-1)*columns
                x, y = b+i, b+(i+1)%columns
                bulk.faces.append((x, y, y+columns, x+columns))
    bulk.faces.append(tuple(range(rows*columns, (rows+1)*columns)))

    # Stagger the roots and sweep the front to one side. Thin flyaways
    # stand proud of the heavier locks until the hair is saturated.
    for count, facets, steps in [(34, 5, 13), (66, 3, 12)]:
        detail = facets == 3
        for i in range(count):
            a = tau*(i+rand(-.38, .38))/count
            sweep = rand(-.09, .09) + (.09 if twists else .23*sin(2*a))*max(0, cos(a))
            lift = rand(3, 10.5) if detail else rand(1.2, 3.9)
            start = rand(-.025, .02) if detail else rand(-.012, .012)
            phase = rand(0, tau)
            paths = [[], []]
            for j in range(steps+1):
                t = j/steps
                u = start + t*(1-start)
                s = sin(pi*t)
                angle = a + s*(sweep + .037*sin(phase + 8*t))
                across = (scalp(angle+.01, u, 0)-scalp(angle-.01, u, 0)).normalized()
                for wet, path in enumerate(paths):
                    rise = (lift + 1.6*sin(phase+15*t)) * (1 - .38*wet)
                    p = scalp(angle, u, -1.6 + min(1, 12*t)*5 + rise*s)
                    path.append((p, across))
            begin = len(fine.uv)
            fine.strand(paths, rand(.36, 2.4) if detail else rand(6, 11),
                        rng.randrange(8, 91 if detail else 69), facets, .43)
            # Locks secured at both ends have no free tip.
            fine.uv[begin:] = [(u, .19*v) for u, v in fine.uv[begin:]]

    knot = scalp(0, 1, 1)
    if twists:
        puff(knot, bulk, fine, rng)
    else:
        ponytail(knot, bulk, fine, rng)
        fringe(fine, rng)

    # Short curls at the temples break up the edge and frame the ears.
    for side in (-1, 1):
        for i in range(9):
            a = side*rand(.81, 1.19)
            root = scalp(a, rand(.01, .11), -.8)
            length = rand(24, 70) + (48 if i < 3 else 0)
            phase = rand(0, tau)
            paths = [[], []]
            for j in range(12):
                t = j/11
                for wet, path in enumerate(paths):
                    w = sin(phase + (23 if twists else 8)*t)*(1-.55*wet)
                    x = (1-t)*abs(root.x) + t*75 + (8-4*wet)*sin(pi*t) + (5 if twists else 3)*w
                    p = Vector((side*x, root.y - t*length, root.z + t*(8*w+1)))
                    path.append((p, Vector((0, 0, 1))))
            fine.strand(paths, rand(.38, 2.8), rng.randrange(10, 64), 4, .62)

    # Short, fine roots lie across the boundary of the fitted shell.
    for _ in range(64):
        a = rand(-1.68, 1.68)
        sweep = rand(-.12, .09)
        start = rand(-.032, .01)
        paths = [[], []]
        for j in range(6):
            t = j/5
            for wet, path in enumerate(paths):
                angle = a + t*sweep
                p = scalp(angle, start + .16*t, .2 + (7-2*wet)*sin(pi*.68*t))
                path.append((p, Vector((cos(a), 0, -sin(a)))))
        fine.strand(paths, rand(.44, 1.45), rng.randrange(6, 53), 3, .46)
        fine.uv[-18:] = [(u, .08*v) for u, v in fine.uv[-18:]]

    bulk.build(body, eye, 'Human.' + style)
    fine.build(body, eye, 'Human.' + style + 'Fine')


def fringe(fine, rng):
    """Sweep a side part up from the roots, then separate the damp ends."""
    rand = rng.uniform
    for side in (-1, 1):
        for i in range(26):
            loose = side > 0 and i % 4 != 0
            flyaway = i >= 8
            f = (i % 8)/7
            a = rand(-1, 1) if flyaway else 2*f-1
            spread = rand(-10, 10)
            phase = rand(0, tau)
            paths = [[], []]
            for wet, path in enumerate(paths):
                lift = (3 + 9*a + 3*(i % 3))*(1-.52*wet)
                root = -25+2*side+10*a
                points = [
                    (root, 76+5*a, 97+spread),
                    (root + side*12, 81+lift, 116+spread),
                    (side*26-14, 72+lift, 131+12*a),
                    (side*49-8, 53+lift+4*a, 131+15*a),
                    (side*64-3, 31+15*a, 116+15*a)]
                if loose:
                    length = 176+43*a+spread
                    points += [(74+9*a, 12, 103+spread),
                               (84+8*a, -37, 89+spread),
                               (80+8*a, -76, 97+spread),
                               (83+8*a, -114, 110+spread),
                               (92+13*a, -length*.84, 121+spread),
                               (85+17*a, -length, 137+spread)]
                else:
                    points += [(side*(74+5*a), 16+6*a, 80+10*a),
                               (side*(78+5*a), 10+9*a, 54+spread),
                               (side*(76+7*a), -15+spread, 20+spread),
                               (side*(71+9*a), -64+31*a, 19+spread)]
                guide = [Vector(v) for v in points]
                for j in range(17):
                    t = j/16
                    p = curve(guide, t)
                    wave = (1-.5*wet)*(.3+.70*t)
                    p.x += wave*9*sin(phase + 14*t)
                    p.z += wave*5*cos(phase + 12*t)
                    path.append((p, Vector((0, -.62, 1))))
            width = rand(.38, 2.1) if flyaway else rand(4.6, 8.0)
            fine.strand(paths, width, rng.randrange(12, 76), 3 if flyaway else 5, .61)


def puff(knot, bulk, fine, rng):
    """Short springy twists gathered high at the crown."""
    rand = rng.uniform
    for layer, count, facets, steps in [(bulk, 34, 4, 15), (fine, 67, 3, 18)]:
        for i in range(count):
            a = i*2.4
            r = sqrt((i+.5)/count)
            width = rand(8, 14) if layer == bulk else rand(.7, 3.9)
            phase, turns = rand(0, tau), rand(15, 21)
            length = (1-.48*r*r)*rand(92, 113)
            paths = [[], []]
            for j in range(steps+1):
                t = j/steps
                for wet, path in enumerate(paths):
                    coil = phase + turns*t
                    spread = (16 + 46*sin(t*2.35))*r*(1-.36*wet*t)
                    d = length*t*(1-.24*wet)
                    x = spread*cos(a) + 8*sin(coil)
                    y = spread*sin(a) + 8*cos(coil)
                    p = knot + Vector((x, .76*d + .76*y - (29+14*wet)*t*t, -.64*d + .7*y))
                    path.append((p, Vector((cos(a), .7*sin(a), .72*sin(a)))))
            layer.strand(paths, width, rng.randrange(3, 96), facets, .82)


def ponytail(knot, bulk, fine, rng):
    """Wave guides spread from a narrow tie and hang closer together when wet."""
    rand = rng.uniform
    for layer, count, facets, steps in [(bulk, 22, 5, 21), (fine, 51, 3, 20)]:
        for i in range(count):
            a = 2.4*i + rand(-.2,.2)
            r = sqrt((i+.5)/count)
            phase, length = rand(0, tau), rand(.69, 1.06)
            paths = []
            for wet in (0, 1):
                guide = [Vector(p) for p in [(0, 0, 0), (0, 6-7*wet, -42), (3, -34, -72),
                         (7, -99, -86+14*wet), (-1, -166*length, -76), (-12, -235*length, -72)]]
                path = []
                for j in range(steps+1):
                    t = j/steps
                    spread = r * (15+24*sin(2*t)) * (1-.39*wet*t)
                    amp = (1-.63*wet)*min(1, t*3)
                    x = spread*cos(a) + amp*11*sin(phase + 12*t)
                    y = spread*sin(a) + amp*9*cos(phase + 11*t)
                    bend = min(1, t*3)*pi/2
                    p = knot + curve(guide, t) + Vector((x, y*cos(bend), -y*sin(bend)))
                    path.append((p, Vector((cos(a), sin(a), 0))))
                paths.append(path)
            width = rand(9, 14) if layer == bulk else rand(.48, 2.65)
            layer.strand(paths, width, rng.randrange(5, 81), facets, .52)
