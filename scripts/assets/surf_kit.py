"""Tailor a thin skinned rash guard and a pair of curved split-hem shorts.

The original fitted surface stays underneath as the distant version. All
measurements in the cutting patterns are mm on the unposed MakeHuman rig.
"""
from math import exp, sin

import bmesh
import bpy


def smooth(a, b, x):
    t = min(1, max(0, (x-a)/(b-a)))
    return t*t*(3-2*t)


def crease(x, y, cx, cy, slope, span, width):
    u = (x-cx)/span
    v = (y-cy-slope*(x-cx))/width + .55*u*u
    return (1-smooth(.06, 1, abs(u))) * exp(-v*v)


def shirt(x, y, z, hem):
    """Leave slack below the ribs. Draw folds into the seams and elbows."""
    w = abs(x)
    elbow = smooth(235, 308, w)
    ridge = (5*crease(z, w-y, 25, -807, -.4, 90, 14)
             + 4*crease(z, w-y, 8, -772, .52, 72, 10)
             + 3*crease(z, w-y, 60, -745, .25, 82, 9))
    side = smooth(94, 165, w)
    waist = 1-smooth(24, 178, abs(y-1010))
    p = y-.0013*x*x + .065*z
    bunch = (7*crease(x, p, -68, 1095, .38, 108, 13)
             + 4*crease(x, p, -70, 1072, .28, 93, 7)
             + 6*crease(x, p, 67, 1031, .34, 123, 13)
             + 8*crease(x, p, 31, 987, .24, 154, 11)
             + 4*crease(x, p, -90, 981, -.24, 84, 9)
             + 4*crease(x, p, 60, 961, .08, 115, 8))
    pull = 4*crease(w, y, 122, 1255, .28, 70, 9) + 3*crease(w, y, 115, 1229, .49, 74, 8)
    # Span the breastbone and the navel instead of embossing the skin
    # beneath the jersey. Pull excess material towards the underarm seam.
    front = smooth(55, 119, z)
    bridge = 10*exp(-((y-1208)/53)**2 - (x/63)**2)
    slack = 6*exp(-((y-1145)/53)**2 - ((w-88)/54)**2)
    body = (5*waist + 1.42*bunch)*(1-.68*side) + 1.55*pull + (bridge+slack)*front
    return 3.2 + body*(1-elbow) + 1.6*ridge*elbow + 9*(1-smooth(10, 53, hem))


def shorts(x, y, z, hem):
    """Two legs, gathered at the waistband, flared just above the binding."""
    w = abs(x)
    p = y + .09*z + (6 if x < 0 else -6)
    diagonal = (6*crease(w, p, 65, 818, .58, 96, 11)
                + 5*crease(w, p, 92, 789, .32, 99, 10)
                + 4*crease(w, p, 139, 785, -.62, 53, 8)
                + 3*crease(w, p, 82, 763, .17, 83, 8))
    gather = (2+2*sin(.19*x+.046*y))*(1-smooth(10, 69, abs(y-908)))
    loose = 9*(1-smooth(0, 115, hem)) + 2.4*sin(.061*x+.025*z+.015*y)
    # Keep the inseams clear of the opposite thigh.
    return 2.6 + smooth(8, 58, w) * (4 + loose + 1.35*diagonal + gather)


def trim(bm, normal, origin):
    bmesh.ops.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces],
                           plane_co=origin, plane_no=normal, clear_inner=True, dist=.00001)


def panel(body, top, hip, neck):
    bm = bmesh.new()
    bm.from_mesh(body.data)
    # Interpolate source joint weights and the fabric weave UV across the cuts.
    trim(bm, (0, 0, -1), (0, 0, (neck+20 if top else hip+44)*.001))
    trim(bm, (0, 0, 1), (0, 0, (hip-5 if top else hip-222)*.001))
    for side in (-1, 1):
        if top:
            # Wrist plane follows the arm in the bind pose.
            trim(bm, (-side, .96, 1), (side*.434, -.159, 1.019))
        else:
            trim(bm, (-side, 0, 0), (side*.24, 0, 0))
    # Add samples where the shirt creases and the legs hang free.
    edges = [e for e in bm.edges if not top or
             (e.verts[0].co.z < 1.19 and abs(e.verts[0].co.x) < .20)]
    bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)
    # Cutting in a flattened coordinate system gives continuous curved hems
    # without snapping the edge to a row of existing vertices.
    def line(co):
        x, front = abs(co.x)*1000, -co.y*1000
        if top:
            return hip + 20 + .00038*x*x - .022*front
        return hip - 192 + .00074*(x-90)**2 + 41*smooth(135, 187, x)
    for v in bm.verts:
        v.co.z -= line(v.co)*.001
    trim(bm, (0, 0, 1), (0, 0, 0))
    for v in bm.verts:
        v.co.z += line(v.co)*.001
    bm.normal_update()
    # Additional UV channel stores signed distance to the nearest finished
    # edge (positive for the shirt) and the darkness of the turned-under lip.
    fit = bm.loops.layers.uv.new('Tailoring')
    distance, inside = {}, {}
    for v in bm.verts:
        x, z, y = v.co*1000
        hem = y-line(v.co)
        edge = min(hem, neck+20-y, (434-abs(x)+.96*(z+159)+y-1019)/1.71) if top else hem
        distance[v] = (1 if top else -1)*max(.0001, .001*edge)
        ease = (shirt if top else shorts)(x, y, -z, hem)
        # Thicker turned hems and a narrow bound neckline.
        ease += (1.7 if top else 2.4) * (1-smooth(2, 8, edge))
        inside[v] = v.co - .001*v.normal
        v.co += v.normal*(.001*ease)
    # The return at each cut is actual geometry so it shows in profile.
    rim = [e for e in bm.edges if e.is_boundary]
    extruded = bmesh.ops.extrude_edge_only(bm, edges=rim, use_normal_flip=False)['geom']
    for e in extruded:
        if isinstance(e, bmesh.types.BMVert):
            parent = next(edge.other_vert(e) for edge in e.link_edges if edge.other_vert(e) in distance)
            e.co = inside[parent]
    for face in bm.faces:
        face.smooth = True
        face.material_index = 0
        for loop in face.loops:
            d = distance.get(loop.vert)
            loop[fit].uv = (d if d is not None else (.0001 if top else -.0001), .0 if d is not None else .75)
    bm.normal_update()
    return bm


def surf_kit(body):
    """One draw for both pieces. Use the same bones as the avatar."""
    bones = body.find_armature().data.bones
    hip = bones['mixamorig:Hips'].head_local.z*1000
    neck = bones['mixamorig:Neck'].head_local.z*1000
    kit = body.copy()
    kit.data = body.data.copy()  # Keep the vertex group indices for the armature.
    kit.data.name = 'Surfwear'
    kit.data.materials.clear()
    kit.name = 'Human.surfwear'
    bpy.context.scene.collection.objects.link(kit)
    top = panel(body, True, hip, neck)
    bottom = panel(body, False, hip, neck)
    bottom.to_mesh(kit.data)
    top.from_mesh(kit.data)
    top.to_mesh(kit.data)
    top.free()
    bottom.free()
    kit.data.update()
    kit.data.validate(verbose=True)
    kit.data.materials.append(bpy.data.materials.new(kit.name))
