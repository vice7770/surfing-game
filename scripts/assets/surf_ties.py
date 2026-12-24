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
                size = width * (.47 + .53*min(1, t*5)) * (1-.87*t**4) * (1-wet*.32*t)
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
    # Comb towards the bun or the high end of the side part. A common
    # nape tie would cut across the hanging waves above the ear.
    pole = Vector((.035, .68, -.733) if twists else (-.18, .98, .12)).normalized()
    skin = BVHTree.FromPolygons(
        [(v.co.x*1000, (v.co.z-eye)*1000, -v.co.y*1000) for v in body.data.vertices],
        [p.vertices[:] for p in body.data.polygons])

    def scalp(a, t, lift):
        # A fan of comb lines gathers at the pole. Intersect each with the
        # actual scalp, stopping short of the ears at the sides.
        angle = degrees(acos(cos(a)))
        for (u, h), (v, k) in zip(EDGE, EDGE[1:]):
            if angle <= v:
                y = h + (k-h)*(angle-u)/(v-u)
                break
        y += 1.7*sin(7*a+.5) + 1.3*sin(13*a) + .75*cos(31*a)
        # Different partings and shallow recesses above the temples.
        if angle < 72:
            y += sin(pi*angle/72)**2 * (2.6 if twists else -1.6)
            y += (1-angle/72) * (1.3*sin(4*a) if twists else 3.2*sin(5*a+.6))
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
            p = scalp(a, t, .2 if j == 0 else 3.8 + .95*sin(27*a+3*t))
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
            sweep = rand(-.09, .09) + (.09 if twists else .11*sin(2*a))*max(0, cos(a))
            lift = rand(3, 9.0) if detail else rand(1.2, 3.9)
            start = rand(-.008, .015) if detail else rand(.003, .018)
            phase = rand(0, tau)
            paths = [[], []]
            for j in range(steps+1):
                t = j/steps
                u = start + t*(1-start)
                s = sin(pi*t)
                angle = a + s*(sweep + .037*sin(phase + 8*t))
                if twists:
                    angle += .041*sin(phase + 27*t)*s
                across = (scalp(angle+.01, u, 0)-scalp(angle-.01, u, 0)).normalized()
                for wet, path in enumerate(paths):
                    rise = (lift + 1.6*sin(phase+15*t)) * (1 - .38*wet)
                    p = scalp(angle, u, -1.4 + min(1, 11*t)*5.4 + rise*s*(1 if twists else .74))
                    path.append((p, across))
            fine.ribbon(paths, rand(2, 5.6) if detail else rand(7, 13),
                        rng.randrange(15, 88 if detail else 74), pin=True)

    if twists:
        puff(scalp(0, 1, 1), bulk, fine, rng)
    else:
        cascade(scalp(pi, .46, 1), bulk, fine, rng)
        fringe(bulk, fine, rng)
        temple(fine, rng)

    # Short curls at the temples break up the edge and frame the ears.
    for side in (-1, 1):
        for i in range(10 if twists else 5):
            a = side*rand(.81, 1.19)
            root = scalp(a, rand(.01, .11), -.8)
            length = rand(24, 58) + (48 if i < 2 else 0)
            phase = rand(0, tau)
            paths = [[], []]
            for j in range(29):
                t = j/28
                for wet, path in enumerate(paths):
                    angle = phase + (18 if twists else 8)*t + 1.35*sin(5*t)
                    amp = (4.6 if twists else 2.4)*(1-.55*wet)*min(1, 5*t)
                    x = (1-t)*abs(root.x) + t*74 + (6-3*wet)*sin(pi*t) + amp*sin(angle)
                    p = Vector((side*x, root.y - t*length, root.z + amp*cos(angle)))
                    path.append((p, Vector((side*.55, 0, 1))))
            fine.ribbon(paths, rand(.55, 1.6), rng.randrange(24, 74))

    # Small fans of roots share a growth direction but emerge at
    # staggered heights. Let some arc onto the forehead before turning
    # back into the dense hair. Use the same guides for both wet states.
    roots = Random(621 if twists else 327)
    for i in range(32):
        origin = (i - 15.5)*.094 + roots.uniform(-.026, .026)
        direction = 1 if origin > (0 if twists else -.21) else -1
        sweep = direction * roots.uniform(.042, .136)
        for k in range(4):
            a = origin + .019*k
            start = roots.uniform(-.044, .003)
            span = roots.uniform(.094, .145)
            paths = [[], []]
            for j in range(6):
                t = j/5
                angle = a + sweep*sin(1.86*t) + .008*k*t
                for wet, path in enumerate(paths):
                    rise = (1.7 - .84*wet)*sin(pi*t) + 4*t*t
                    p = scalp(angle, start + span*t*t, -.16 + rise)
                    path.append((p, Vector((cos(angle), 0, -sin(angle)))))
            # The thinnest guides render as individual strands.
            colour = roots.randrange(16, 55) + (200 if k != 2 else 0)
            fine.ribbon(paths, .61 if k == 2 else roots.uniform(.21, .35), colour, pin=True)

    # Single flyaways lift off the comb lines and settle against wet locks.
    for i in range(28):
        a = i * 2.4
        start, span = rand(.005, .25), rand(.28, .63)
        curl, rise = rand(-.34, .34), rand(9, 21)
        paths = [[], []]
        for j in range(16):
            t = j / 15
            for wet, path in enumerate(paths):
                angle = a + curl * sin(4*t) * (1 - .6*wet)
                lift = 1 + rise * sin(pi*t) * (1 - .78*wet)
                point = scalp(angle, start + span*t, lift)
                path.append((point, Vector((cos(angle), 0, -sin(angle)))))
        fine.ribbon(paths, rand(.32, .56), rng.randrange(215, 276), pin=True)

    bulk.build(body, eye, 'Human.' + style)
    fine.build(body, eye, 'Human.' + style + 'Fine')


def fringe(bulk, fine, rng):
    """Comb a side part from the forehead back over the crown. Each lock
    arches away from the part, then falls behind the ear or over the shoulder.
    The innermost locks carry the same silhouette on the distant mesh.
    """
    rand = rng.uniform
    for side in (-1, 1):
        for layer, count in [(bulk, 3), (fine, 36 if side < 0 else 58)]:
            for i in range(count):
                # Distance along the part, from the forehead to the crown.
                core = layer == bulk
                u = (i + rand(.22, .78))/count
                r = rand(-1, 1)
                phase = rand(0, tau)
                end = rand(-26, 22)
                paths = [[], []]
                steps = 20 if layer == bulk else 31
                for wet, path in enumerate(paths):
                    dry = 1 - .66*wet
                    part = -21 + 18*u + 2*r
                    front = 138 - 120*u
                    arch = (8 + 5*r)*dry - 10*core - (3 if side < 0 else 0)
                    crown = sin(u*pi*.74)
                    # The forward section fans out over the temple while
                    # the rear section follows the curvature of the skull.
                    pts = [(part, 57+39*crown, front-9)]
                    if side < 0:
                        # Tuck this side above the ear. The guide moves
                        # continuously outwards as it passes the brow.
                        pts += [(part-9, 74+35*crown+arch, front-4-7*core),
                                (part-24, 68+34*crown+arch+3*r, front-6-8*core),
                                (-58-9*u-2*r, 47+36*crown+arch, 118-101*u+5*r-8*core)]
                    else:
                        pts += [(part+11, 73+39*crown+arch, front+3-9*core),
                                (part+35, 72+34*crown+arch+4*r, front+10-10*core),
                                (45+22*u+3*r, 39+43*crown+arch, 144-119*u+5*r-12*core)]
                    if side > 0 and u < .63:
                        v = u/.63
                        length = 184+48*v+end-55*core
                        width = (17*v+6*r)*dry
                        pts += [(54+width, 10+37*v, 139-70*v+6*r-7*core),
                                (62+width, -17+28*v, 134-65*v+6*r-6*core),
                                (71+width, -56+22*v, 129-51*v+8*r),
                                (83+width, -length*.50, 124-33*v+8*r),
                                (85+width, -length*.75, 141-37*v+8*r),
                                (90+width, -length, 144-30*v+12*r)]
                    else:
                        v = u if side < 0 else (u-.63)/.37
                        pts += [(side*(71+5*r*dry), 24+30*u, 92-70*u+7*r),
                                (side*(83+6*r*dry), 14+12*u, 56-51*u+7*r),
                                (side*(87+6*r*dry), -17, 18-56*v+6*r),
                                (side*(85+10*r*dry), -70, 5-59*v+7*r),
                                (side*(86+14*r*dry), -118, -14-62*v+7*r),
                                (side*(76+13*r*dry), -154-29*v+end, -41-42*v+11*r)]
                    guide = [Vector(p) for p in pts]
                    for j in range(steps+1):
                        t = j/steps
                        p = curve(guide, t)
                        if side < 0 or u >= .63:
                            # Saturated lengths settle towards the nape.
                            p.x *= 1 - wet*.21*max(0, (t-.48)/.52)
                            p.z -= wet*38*max(0, (t-.48)/.52)
                        wave = dry*min(1, 2*t)
                        p.x += wave*(6*sin(phase+15*t)+4*sin(13*t+3*u))
                        p.z += wave*5*cos(phase+13*t)
                        # Rotate the broad face from the part over the
                        # temple. Neighbouring fibres follow the same wave.
                        path.append((p, Vector((side*t, .4*(1-t), -.65-u))))
                if layer == bulk:
                    layer.strand(paths, 11, rng.randrange(17, 39), 4, .50)
                else:
                    width = rand(8, 13) if i % 3 == 1 else rand(2.2, 5.7)
                    layer.ribbon(paths, width, rng.randrange(26, 77))


def temple(fine, rng):
    """A softer inner layer connects the part to the waves behind the ear."""
    for i in range(24):
        u = (i+.5)/24
        phase = rng.uniform(0, tau)
        length = rng.uniform(145, 210)
        paths = [[], []]
        for wet, path in enumerate(paths):
            guide = [Vector(p) for p in [
                (32, 63, 88), (68, 42, 94-47*u), (80, 8, 92-59*u),
                (78, -32, 90-68*u), (73, -82, 90-75*u),
                (69+13*u, -124, 101-83*u), (74+15*u, -length, 115-88*u)]]
            for j in range(22):
                t = j/21
                p = curve(guide, t)
                p.x += (7-4*wet)*sin(phase+12*t)
                p.z += (5-3*wet)*cos(phase+12*t)
                # The wet ends stick to the neck and fan backwards with
                # the lower layers, following the sweep behind the ear.
                contact = wet*max(0, (t-.35)/.65)
                p.x -= 19*contact
                p.z -= 54*contact*u
                path.append((p, Vector((1, 0, -.4))))
        fine.ribbon(paths, rng.uniform(4.0, 7.5), rng.randrange(11, 48))


def cascade(knot, bulk, fine, rng):
    """Loosely swept back waves. Keep a solid silhouette under the fine hairs."""
    rand = rng.uniform
    for layer, count in [(bulk, 17), (fine, 78)]:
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
    for layer, count, steps in [(bulk, 30, 17), (fine, 163, 31)]:
        for i in range(count):
            a = i*2.4
            r = sqrt((i+.5)/count)
            width = rand(7, 11) if layer == bulk else rand(.65, 4.7)
            phase, turns = rand(0, tau), rand(13, 18)
            length = (1-.44*r*r)*rand(84, 105)
            if layer == fine:
                length *= rand(1.08, 1.22)
            paths = [[], []]
            for j in range(steps+1):
                t = j/steps
                for wet, path in enumerate(paths):
                    coil = phase + turns*t
                    spread = (15 + (47 if layer == fine else 42)*sin(t*pi*.96))*r*(1-.36*wet*t)
                    spread *= 1 + .058*sin(3*coil + 2*a)
                    d = length*sin(t*2.11)*(1-.24*wet)
                    x = spread*cos(a) + 6*sin(coil)
                    y = spread*sin(a) + 6*cos(coil)
                    p = knot + Vector((x, .76*d + .76*y - (29+14*wet)*t*t, -.64*d + .7*y))
                    path.append((p, Vector((cos(a), .7*sin(a), .72*sin(a)))))
            if layer == bulk:
                layer.strand(paths, width, rng.randrange(7, 64), 4, .82)
            else:
                layer.ribbon(paths, width, rng.randrange(13, 88))
