"""Layered surf hair, fitted to the head after the MakeHuman sculpt.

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


class Ribbons(Layer):
    """Fine hair shares a cutout atlas. Bow broad cards across their width.

    One pair of rails per guide replaces the tiny tubes that read as wires.
    The same rails follow the dry and wet paths. The hundreds digit of the U
    coordinate marks the pinned locks, whose shorter V range limits movement.
    """
    def ribbon(self, paths, width, colour, pin=False):
        start = len(self.rest)
        rails = (-1, 0, 1) if width > 6 else (-1, 1)
        for wet, (path, output) in enumerate(zip(paths, [self.rest, self.soaked])):
            previous = None
            for i, (p, guide) in enumerate(path):
                t = i/(len(path)-1)
                tangent = (path[min(i+1, len(path)-1)][0] - path[max(i-1, 0)][0]).normalized()
                axis = guide - tangent * guide.dot(tangent)
                if previous is not None:
                    if previous.dot(axis) < 0:
                        axis.negate()
                    axis = previous.lerp(axis, .24)
                    axis -= tangent * axis.dot(tangent)
                if axis.length < .001:
                    axis = tangent.orthogonal()
                across = previous = axis.normalized()
                normal = across.cross(tangent)
                size = width * (.47 + .53*min(1, t*5)) * (1-.87*t**3) * (1-wet*.32*t)
                for j, r in enumerate(rails):
                    output.append(tuple(p + size*(across*r + normal*.26*(1-r*r))))
                    if wet:
                        continue
                    self.uv.append((colour + (100 if pin else 0) + .5 + .49*r, t*(.19 if pin else 1)))
                    if i and j:
                        b = start + i*len(rails) + j
                        a = b - len(rails)
                        self.faces.append((a-1, a, b, b-1))


def tied_hair(body, eye, style):
    twists = style == 'twists'
    rng = Random(254 if twists else 785)
    rand = rng.uniform
    bulk, fine = Layer(), Ribbons()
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
        # Continue below the hairline towards the brows for the short roots.
        # Extending the arc away from a high bun would lift them off the skin.
        phi = acos((y-centre.y + 82*min(t, 0))/scale.y)
        edge = Vector((sin(a)*sin(phi), cos(phi), cos(a)*sin(phi)))
        ray = edge.slerp(pole, max(0, t)) * scale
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
    for count, detail, steps in [(40, False, 15), (88, True, 13)]:
        for i in range(count):
            a = tau*(i+rand(-.38, .38))/count
            sweep = rand(-.09, .09) + (.09 if twists else .23*sin(2*a))*max(0, cos(a))
            lift = rand(3, 8.0) if detail else rand(1.2, 3.9)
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
                    p = scalp(angle, u, -1.4 + min(1, 11*t)*5.4 + rise*s)
                    path.append((p, across))
            fine.ribbon(paths, rand(2, 5.6) if detail else rand(7, 13),
                        rng.randrange(15, 88 if detail else 74), pin=True)

    knot = scalp(0, 1, 1)
    if twists:
        puff(knot, bulk, fine, rng)
    else:
        cascade(knot, bulk, fine, rng)
        fringe(fine, rng)

    # Short curls at the temples break up the edge and frame the ears.
    for side in (-1, 1):
        for i in range(13):
            a = side*rand(.81, 1.19)
            root = scalp(a, rand(.01, .11), -.8)
            length = rand(33, 75) + (43 if i < 3 else 0)
            phase = rand(0, tau)
            paths = [[], []]
            for j in range(29):
                t = j/28
                for wet, path in enumerate(paths):
                    w = sin(phase + (23 if twists else 8)*t)*(1-.55*wet)
                    x = (1-t)*abs(root.x) + t*75 + (8-4*wet)*sin(pi*t) + (5 if twists else 3)*w
                    p = Vector((side*x, root.y - t*length, root.z + t*(8*w+1)))
                    path.append((p, Vector((0, 0, 1))))
            fine.ribbon(paths, rand(1.1, 2.9), rng.randrange(24, 74))

    # Short, fine roots lie across the boundary of the fitted shell.
    for _ in range(94):
        a = rand(-1.68, 1.68)
        sweep = rand(-.16, .055)
        start = rand(-.033, -.003)
        paths = [[], []]
        for j in range(6):
            t = j/5
            for wet, path in enumerate(paths):
                angle = a + t*sweep
                p = scalp(angle, start + .11*t, .15 + (3-wet)*sin(pi*.68*t))
                path.append((p, Vector((cos(a), 0, -sin(a)))))
        fine.ribbon(paths, rand(.27, .86), rng.randrange(10, 52), pin=True)

    bulk.build(body, eye, 'Human.' + style)
    fine.build(body, eye, 'Human.' + style + 'Fine')


def fringe(fine, rng):
    """Bend the part over the brow, behind one ear and over the other shoulder."""
    rand = rng.uniform
    for side in (-1, 1):
        for i in range(34):
            a = 2*(i+.5)/34-1
            variation = rand(-1, 1)
            phase = rand(0, tau)
            width = rand(6, 11) if i % 3 == 1 else rand(1.7, 5.7)
            paths = [[], []]
            for wet, path in enumerate(paths):
                root = -28+6*variation
                lift = (10+10*a+6*variation)*(1-.55*wet)
                points = [(root, 71+6*a, 85-14*a),
                          (root+12*side, 79+lift, 111-8*a),
                          (side*30-18, 61+lift, 127+8*a),
                          (side*51-9, 43+lift+4*a, 125+15*a),
                          (side*66-3, 26+16*a, 110+15*a)]
                if side == 1 and i % 5:
                    length = 218 + 47*a + 20*variation
                    points += [(74+8*a, 2, 98+14*a),
                               (84+8*a, -37, 89+13*a),
                               (79+13*a, -76, 96+13*a),
                               (83+15*a, -120, 96+13*a),
                               (94+18*a, -length*.81, 102+13*a),
                               (95+26*a, -length, 122+16*a)]
                else:
                    points += [(side*(78+5*a), 12+8*a, 72+17*a),
                               (side*(81+7*a), 12+10*a, 43+13*a),
                               (side*(74+7*a), -22+13*a, 9+16*a),
                               (side*(68+10*a), -78+34*a, -6+20*a)]
                guide = [Vector(v) for v in points]
                for j in range(27):
                    t = j/26
                    p = curve(guide, t)
                    wave = (1-.63*wet)*(.18+.82*t)
                    p.x += wave*12*sin(phase + 15*t)
                    p.z += wave*8*cos(phase + 12*t)
                    path.append((p, Vector((side*t, -.84*(1-t), .66))))
            fine.ribbon(paths, width, rng.randrange(25, 82))


def cascade(knot, bulk, fine, rng):
    """Loosely swept back waves. Keep a solid silhouette under the fine hairs."""
    rand = rng.uniform
    for layer, count in [(bulk, 22), (fine, 87)]:
        for i in range(count):
            u = 2*(i+.5)/count-1
            r = rand(-1, 1)
            phase, length = rand(0, tau), rand(.68, 1.09)
            paths = [[], []]
            for wet, path in enumerate(paths):
                spread = 1-.22*wet
                # The outer layers start up at the crown and pass behind
                # the ear, falling free of the hair gathered at the nape.
                outer = layer == fine and i % 3 != 0
                root = knot + Vector((51*u, -11*abs(u), 27*u*u))
                if outer:
                    root = Vector((48*u, 85-22*u*u, 27+29*r))
                guide = [root]
                if outer:
                    guide.append(Vector((76*u, 65-19*u*u, -46+68*u*u+13*r)))
                guide += [Vector(((88 if outer else 69)*u, 6, -67+87*u*u+7*r)),
                         Vector((83*u*spread, -45, -75+87*u*u+15*r)),
                         Vector((87*u*spread, -111, -76+65*u*u+17*r)),
                         Vector((85*u*spread+7, -174*length, -92+43*u*u+18*r)),
                         Vector((72*u*spread+19, -237*length, -103+16*r))]
                for j in range(22):
                    t = j/21
                    p = curve(guide, t)
                    amp = (1-.58*wet)*min(1, t*3)
                    p.x += amp*(9*sin(phase + 13*t)+5*sin(9*t+2*u))
                    p.z += amp*10*cos(phase + 11*t)
                    path.append((p, Vector((1, 0, u+.4*r))))
            if layer == bulk:
                layer.strand(paths, rand(10.5, 16.5), rng.randrange(9, 50), 5, .61)
            else:
                layer.ribbon(paths, rand(2.5, 10.1), rng.randrange(21, 91))


def puff(knot, bulk, fine, rng):
    """Short springy twists gathered high at the crown."""
    rand = rng.uniform
    for layer, count, steps in [(bulk, 34, 15), (fine, 135, 23)]:
        for i in range(count):
            a = i*2.4
            r = sqrt((i+.5)/count)
            width = rand(8, 14) if layer == bulk else rand(2, 6)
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
            if layer == bulk:
                layer.strand(paths, width, rng.randrange(7, 64), 4, .82)
            else:
                layer.ribbon(paths, width, rng.randrange(13, 88))
