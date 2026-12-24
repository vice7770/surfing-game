"""Model the exposed legs in the rest pose. All distances below are in mm."""
from math import cos, exp, hypot, sin

import bmesh


def profile(height, outward, forward, fine):
    """Height above the knee and the direction around each leg.

    Measure angles from the shin towards the outside of either leg. A sloping
    centreline follows each muscle as it winds around the underlying bone.
    """
    def pad(angle, centre, width, length, twist=0):
        t = (height-centre)/length
        a = angle + twist*t
        chord = (outward-sin(a))**2 + (forward-cos(a))**2
        return exp(-chord/(width*width) - t*t)

    # The inside head of the quadriceps ends lower than the outside head.
    quad = (9.3*pad(-.68, 61, .43, 52, -.15)
            + 7.8*pad(.95, 112, .50, 90, .14)
            + 6.3*pad(.08, 154, .46, 99, .19))
    hamstrings = (3.8*pad(-2.39, 149, .58, 95, .19)
                  + 4.2*pad(2.40, 125, .54, 100, -.17))
    # Medial and lateral calf heads taper into the soleus above the heel.
    calf = (6.2*pad(-2.57, -143, .66, 94, .19)
            + 5.0*pad(2.34, -112, .65, 77, -.16)
            + 2.4*pad(1.69, -196, .55, 83)
            + 2.9*pad(.55, -129, .42, 127, -.20)
            - 2.8*pad(-1.90, -260, .70, 77))
    knee = 3.6*pad(0, 3, .46, 33) - 2.3*pad(3.14, 0, .49, 38)
    if not fine:
        return quad + hamstrings + knee + calf
    # Outline the patella, leaving a soft pad on either side of the tendon.
    knee += (3.3*pad(.02, 5, .38, 22)
             - 3.7*pad(-.55, 2, .23, 24)
             - 3.0*pad(.53, -3, .22, 23)
             - 3.4*pad(-.31, -27, .23, 17)
             - 2.6*pad(.29, -29, .20, 16)
             + 3.1*pad(.03, -48, .23, 27)
             + 2.9*pad(.97, -25, .31, 21)
             + 2.1*pad(-.96, -8, .34, 24)
             + 2.4*pad(2.15, 8, .26, 53)
             + 2.5*pad(-2.17, 7, .28, 54))
    quad -= (2.9*pad(-.28, 83, .20, 57, -.17)
             + 3.5*pad(.49, 116, .21, 82, .18)
             + 2.7*pad(1.43, 94, .24, 92, .09))
    calf += (2.3*pad(.01, -167, .17, 123, -.10)
             - 2.8*pad(3.06, -119, .21, 64, -.20)
             + 2.7*pad(3.14, -277, .34, 79)
             - 1.5*pad(2.64, -286, .27, 73)
             - 1.7*pad(-2.63, -288, .26, 65))
    return quad + hamstrings + knee + calf


def sculpt_legs(obj, fine):
    bones = obj.find_armature().data.bones
    knee = bones['mixamorig:LeftLeg'].head_local*1000
    ankle = bones['mixamorig:LeftFoot'].head_local*1000
    hip = bones['mixamorig:LeftUpLeg'].head_local*1000
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    if fine:
        # Keep the original mouth indices through the expression build. Split
        # only the visible shin, knee and thigh after the shape keys exist.
        edges = [e for e in bm.edges if all(.125 < v.co.z < .709 for v in e.verts)]
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True, smooth=.58)
        # Relax the sparse original cross sections into the intermediate
        # rings, especially on the outside of the shin.
        band = [v for v in bm.verts if .142 < v.co.z < .677]
        for _ in range(3):
            bmesh.ops.smooth_vert(bm, verts=band, factor=.38,
                                  use_axis_x=True, use_axis_y=True, use_axis_z=False)
    keys = list(bm.verts.layers.shape.values())
    for v in bm.verts:
        x, depth, y = v.co*1000
        if not 88 < y < 714:
            continue
        h = y-knee.z
        end = hip if h > 0 else ankle
        centre = knee.lerp(end, h/(end.z-knee.z))
        # The shin bone sits in front of the centre of the calf.
        out = abs(x)-centre.x + 7*exp(-((h-76)/98)**2)
        front = centre.y-depth + 27*exp(-((h+127)/112)**2) - 16*exp(-((h-141)/112)**2)
        radius = max(1, hypot(out, front))
        fade = min(1, (714-y)/63, (y-88)/69)
        offset = profile(h, out/radius, front/radius, fine) * fade*fade*(3-2*fade)
        v.co.x += (.001 if x > 0 else -.001)*offset*out/radius
        v.co.y -= .001*offset*front/radius
        for key in keys:
            v[key] = v.co
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
