"""Model the Medão pavilion and terrace, in metres. Run from the repository root
with Blender in background mode. The game supplies the scanned wood, tilework and menu.
"""
import math
import os
import random
import subprocess
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sin, cos, pi = math.sin, math.cos, math.pi
rng = random.Random(971)
uniform = rng.uniform
root = Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
# Local coordinates match CanyonBar. Convert to Blender Z-up once at assembly.
groups = {}
oak, teal, bone = 'c39160', '225152', 'fff3d6'
dark, brass, ink = '482f22', 'daa251', '132e30'


def linear(color):
    return tuple(((v / 255 + .055) / 1.055) ** 2.4 for v in bytes.fromhex(color))


def part(material, color, points, faces, smooth=False):
    verts, polys, colors, smoothing = groups.setdefault(material, ([], [], [], []))
    start = len(verts)
    shade = uniform(.86, 1.04)
    rgb = tuple(k * shade for k in linear(color))
    for x, y, z in points:
        verts.append((x, -z, y))
        colors.append(rgb)
    polys.extend(tuple(i + start for i in f) for f in faces)
    smoothing.extend([smooth] * len(faces))


def prism(material, color, a, b, section, guide=(0, 0, 1), smooth=False):
    a, b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    if abs(axis.dot(Vector(guide))) > .99:
        guide = (0, 1, 0)
    right = axis.cross(Vector(guide)).normalized()
    forward = right.cross(axis)
    points = [end + right * u + forward * v for end in (a, b) for u, v in section]
    n = len(section)
    faces = [(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)]
    faces.extend((tuple(range(n)), tuple(reversed(range(n, 2*n)))))
    part(material, color, points, faces, smooth)


def beam(a, b, w, d, color=oak, mat='Timber', bevel=.006, guide=(0, 0, 1)):
    x, z = w/2, d/2
    r = min(bevel, x*.45, z*.45)
    section = [(-x+r, -z), (x-r, -z), (x, -z+r), (x, z-r), (x-r, z), (-x+r, z), (-x, z-r), (-x, -z+r)]
    if not bevel:
        section = [(-x, -z), (x, -z), (x, z), (-x, z)]
    prism(mat, color, a, b, section, guide)


def box(x, y, z, w, h, d, color=oak, mat='Timber', bevel=.005):
    if w >= h and w >= d:
        beam((x-w/2, y, z), (x+w/2, y, z), h, d, color, mat, bevel)
    elif d >= h:
        beam((x, y, z-d/2), (x, y, z+d/2), w, h, color, mat, bevel)
    else:
        beam((x, y-h/2, z), (x, y+h/2, z), w, d, color, mat, bevel)


def rod(a, b, radius, color, mat='Iron', n=7):
    prism(mat, color, a, b, [(radius*cos(2*pi*i/n), radius*sin(2*pi*i/n)) for i in range(n)], smooth=True)


def turn(x, y, z, profile, color, mat='Glaze', n=14, caps=True):
    points = [(x+r*cos(2*pi*i/n), y+h, z+r*sin(2*pi*i/n)) for h, r in profile for i in range(n)]
    faces = []
    for j in range(len(profile)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1) % n
            faces.append((a, a+n, b+n, b))
    if caps:
        faces.extend((tuple(range(n)), tuple(reversed(range(len(points)-n, len(points))))))
    part(mat, color, points, faces, True)


def ring(x, y, z, r, h, color, mat='Iron', n=16):
    turn(x, y, z, [(0, r), (h, r)], color, mat, n)


def globe(x, y, z, r, color, mat='Glaze', n=10):
    turn(x, y, z, [(-r, r*.12), (-.68*r, .76*r), (0, r), (.68*r, .76*r), (r, .12*r)], color, mat, n)


def label(body, x, y, z, width, height, mat='Letters', color=bone, serif=False):
    curve = bpy.data.curves.new(body, 'FONT')
    curve.body, curve.align_x, curve.align_y = body, 'CENTER', 'CENTER'
    curve.resolution_u = 4
    curve.space_character = 1.18
    curve.extrude = .024
    curve.bevel_depth = .004
    curve.bevel_resolution = 0
    if serif:
        path = '/System/Library/Fonts/Supplemental/Georgia.ttf'
        if os.path.exists(path):
            curve.font = bpy.data.fonts.load(path, check_existing=True)
    obj = bpy.data.objects.new(body, curve)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.update()
    mesh = obj.to_mesh()
    lo = [min(v.co[k] for v in mesh.vertices) for k in range(2)]
    hi = [max(v.co[k] for v in mesh.vertices) for k in range(2)]
    scale = min(height / (hi[1]-lo[1]), width / (hi[0]-lo[0]))
    part(mat, color, [(x+(v.co.x-(hi[0]+lo[0])/2)*scale, y+(v.co.y-(hi[1]+lo[1])/2)*scale, z+v.co.z*scale)
                      for v in mesh.vertices], [p.vertices[:] for p in mesh.polygons])
    obj.to_mesh_clear()
    bpy.data.objects.remove(obj, do_unlink=True)


def plant(x, y, z, size, hanging=False):
    r = .23*size
    turn(x, y, z, [(0,.69*r), (.03*size,.7*r), (.31*size,r), (.33*size,1.08*r),
                   (.38*size,1.08*r), (.39*size,.94*r)], 'bd6041' if not hanging else 'a07a4d', 'Clay')
    ring(x, y+.39*size, z, .92*r, .008, '372619', 'Clay')
    for i in range(35 if not hanging else 22):
        theta = i*2.399
        length = uniform(.38,.93)*size
        reach = uniform(.19,.52)*size
        width = uniform(.028,.065)*size
        points = []
        for j in range(5):
            t = j/4
            w = width * (.045+sin(t*pi)**.66)
            d = reach * (.2 + t*(1.55-t*.65) if hanging else .18 + t**1.5)
            h = length*(.82*t-1.6*t*t) if hanging else length*(1.42*t-.72*t*t)
            for k in [-1, 0, 1]:
                points.append((x+d*cos(theta)-w*k*sin(theta), y+.37*size+h-.28*w*abs(k), z+d*sin(theta)+w*k*cos(theta)))
        faces = [(j, j+1, j+4, j+3) for j in range(12) if j%3 != 2]
        part('Leaves', rng.choice(['718d55','51715a','426445','64855c','93a551']), points, faces, True)


def cup(x, y, z, color=bone):
    ring(x, y, z, .077, .012, color)
    turn(x, y+.012, z, [(0,.026),(.008,.028),(.024,.04),(.069,.048),(.073,.044)], color)
    ring(x, y+.085, z, .041, .002, '533423')
    for i in range(5):
        def handle(t):
            return (x+.04+.028*sin(t),y+.052+.021*cos(t),z)
        rod(handle(i*pi/5), handle((i+1)*pi/5), .0045, color, 'Glaze', 5)


def pendant(x, y, z, size):
    # Woven wicker shades with open gaps between the reeds.
    rod((x, y+.16, z), (x, 2.98, z), .008, ink)
    globe(x, y-.048, z, .062, 'fff5c1', 'Light')
    for i in range(32):
        angle = 2*pi*i/32
        def spoke(radius, h):
            return (x+cos(angle)*radius*size, y+h*size, z+sin(angle)*radius*size)
        rod(spoke(.06,.172),spoke(.235,-.05),.007,'c58e50','Cane',5)
        rod(spoke(.235,-.05),spoke(.205,-.13),.006,'96613a','Cane',5)
    for j in range(9):
        h = .17 - j*.037
        r = .06 + min(j,6)*.029 - max(0,j-6)*.015
        turn(x,y,z,[(h*size-.008,r*size),(h*size+.008,r*size)],'dbaf6f','Cane',32,caps=False)


def pavilion():
    # A salt-weathered post-and-beam structure on the sloping beach.
    box(0,.01,0,7.14,.65,3.54,'63432d')
    for i in range(-19,20):
        box(i*.18,.28,0,.175,.064,3.5,'b38253')
        box(i*.18,1.52,-1.69,.176,2.58,.075,'244b47')
    for side in (-1,1):
        x = side*3.47
        for z in (-1.68,.22,1.66,2.38):
            box(x,1.33,z,.185,3.48,.185,'926440')
            box(x,.34,z,.192,.18,.192,'374343','Iron')
            for h in (.38,2.45,2.68):
                rod((x,h,z+.095),(x,h,z+.11),.022,brass)
        for j in range(19):
            v = -1.57+j*.175
            box(x,1.45,v,.092,2.36,.17,'305e5b')
            box(x+side*.056,1.47,v,.042,2.37,.035,'45706b')
        for h in (.34,1.05,2.49):
            box(x, h, 0, .185, .129, 3.42, 'b18559')
        # Shutters folded back against the jambs. Each louvre is a separate blade.
        for j in range(13):
            box(side*3.067,1.29+j*.106,1.705,.58,.072,.077,'42726e')
        for a in (2.745,3.412):
            box(side*a,1.93,1.74,.092,1.48,.13,'b6885f')
        for h in (1.22,2.635):
            box(side*3.07,h,1.76,.72,.084,.11)
        for h in (1.41,2.43):
            box(side*3.31,h,1.826,.235,.044,.023,'353733','Iron')
        beam((x,2.12,2.38),(side*2.83,2.78,2.38),.117,.12,'9d744c')
        beam((x,2.18,1.66),(x,2.74,2.38),.124,.124,'956441',guide=(1,0,0))
        box(x,2.795,.36,.176,.215,4.61,'b08860')
    # Shallow mono-pitch standing seam roof. Exposed rafter tails create deep reveals.
    for i in range(-11,12):
        x = i*.35
        beam((x,2.68,-2.16),(x,3.17,2.98),.095,.135,'a5744b',guide=(1,0,0))
        beam((x,2.855,-2.18),(x,3.345,2.96),.043,.032,'55706b','Iron',guide=(1,0,0))
    for j in range(26):
        box(0,2.795+j*.019, -2.08+j*.197,7.95,.07,.195,'977250')
    beam((0,2.82,-2.2),(0,3.31,2.97),.051,8.06,'354f4d','Iron',guide=(1,0,0))
    for side in (-1,1):
        beam((side*3.98,2.72,-2.22),(side*3.98,3.21,2.99),.19,.1,'865637',guide=(1,0,0))
    box(0,2.73,2.38,7.71,.19,.18,'75452e')
    box(0,2.82,1.73,7.15,.42,.18,'5d3b29')
    box(0,2.685,1.92,7.09,.042,.42,oak)
    # Raised ivory lettering and wave marks on the fascia, visible from the sea.
    box(0,3.084,2.845,7.82,.57,.195,'275458')
    for y in (2.785,3.385):
        box(0,y,2.855,7.96,.053,.29,'b58556')
        box(0,y+.014,3.01,7.94,.014,.028,brass,'Iron')
    label('MEDÃO',0,3.106,2.977,2.59,.437,serif=True)
    label('BAR DE PRAIA',-2.54,3.09,2.964,1.48,.145)
    label('PENICHE',2.55,3.09,2.964,1.25,.148)
    for side in (-1,1):
        for j in range(3):
            def mark(t):
                return (side*(1.28+t*.37),3.02+j*.069+.03*sin(2*pi*t),2.972)
            for i in range(10):
                rod(mark(i/10),mark((i+1)/10),.011,brass,'Iron',5)
        for u in (3.4,3.78):
            for h in (2.86,3.29):
                rod((side*u,h,2.94),(side*u,h,2.96),.016,brass)
    # Deep stone serving top, rounded lip, timber skirting and ceramic frieze.
    box(0,.4,1.52,6.91,1.36,.46,dark)
    for i in range(-23,24):
        box(i*.143,.194,1.772,.136,.876,.082,'ab7849')
    box(0,.566,1.81,6.853,.06,.098,'6d4730')
    box(0,1.054,1.81,6.853,.054,.098,'6d4730')
    box(0,1.12,1.794,7.29,.115,.674,'d6bc92','Stone',.023)
    box(0,1.185,1.82,7.38,.05,.721,'865028',bevel=.012)
    box(0,1.089,2.135,7.24,.015,.022,brass,'Iron')
    for a in (-2.97,-1.48,0,1.48,2.97):
        rod((a,.4,1.79),(a,.4,2.088),.026,brass)
    rod((-3.25,.4,2.09),(3.25,.4,2.09),.032,brass,'Iron',12)
    # Back bar. Two glazed cabinets with asymmetric bays, sinks and a pass.
    box(0,.754,-1.235,6.72,.87,.806,'164444')
    box(0,1.182,-1.221,6.78,.086,.854,'b5926d')
    for a in (-2.85,-1.8,-.72,.48,1.77,2.78):
        box(a,.765,-.795,.86,.682,.05,'32514e')
        box(a,.963,-.75,.303,.026,.067,brass,'Iron')
    for a in (-3.27,-1.36,.69,2.92):
        box(a,1.954,-1.455,.1,1.42,.321)
    for h in (1.571,2.022,2.498):
        box(-.17,h,-1.446,6.28,.071,.38,'a2754c')
        box(-.17,h-.036,-1.296,6.14,.015,.045,'ffaf58','Strip')
    for j in range(3):
        h = (1.225,1.607,2.058)[j]
        for i in range(36):
            x = -3.09+.161*i+uniform(-.025,.025)
            if min(abs(x-k) for k in (-1.36,.69,2.92)) < .126 or (i+j*5) % 12 in (4,5,6):
                continue
            z = -1.351+uniform(-.046,.03)
            r,l = uniform(.034,.051),uniform(.219,.326)
            color = rng.choice(['406553','bb6d27','5f3924','c5a669','486a67','89583d'])
            turn(x,h,z,[(0,.91*r),(.009,r),(.58*l,r),(.68*l,.84*r),(.735*l,.41*r),(.96*l,.4*r),(l,.48*r)],color,'Bottle',10)
            ring(x,h+.111*l,z,r+.001,.315*l,rng.choice([bone,'d5b972','a35a3d','efe5cb']),'Paper',10)
            ring(x,h+.989*l,z,.47*r,.024,brass,'Iron',8)
    for x in (-2.46,-.66,1.23):
        plant(x,1.603,-1.32,.48)
    # Rattan pendants and the festoon catenary.
    for x, size in [(-2.39,.86),(-.78,1.11),(.81,.927),(2.43,1.02)]:
        pendant(x,2.329+.054*cos(3*x),1.63,size)
    def cord(t):
        return (3.46*t,2.54+.176*t*t,2.52)
    for j in range(32):
        rod(cord(j/16-1),cord((j+1)/16-1),.008,ink,'Iron',5)
        if j%2:
            x,y,z = cord(j/16-1)
            ring(x,y-.054,z,.021,.054,'272c24','Iron',7)
            globe(x,y-.09,z,.046,'ffdf94','Light',8)
    for side in (-1,1):
        plant(3.43*side,3.43*side*.06-.043,2.49,1.38)
        plant(3.076*side,3.076*side*.06-.024,2.384,.754)
        for z in (-1.37,-.43,.56):
            plant(side*3.682,.06*side*3.682-.026,z,1.12)
        for z in (2.54,1.99):
            plant(side*3.688,2.49,z,.75,True)


def service():
    # Brushed steel twin group coffee machine, painted end caps, steam arm and stacked cups.
    box(-1.83,1.412,1.63,.88,.396,.452,'373b38','Iron',.041)
    box(-1.83,1.557,1.83,.91,.142,.197,'cbc7ba','Iron',.035)
    box(-1.83,1.23,1.837,.875,.044,.33,'989487','Iron')
    for x in (-2.263,-1.397):
        box(x,1.435,1.677,.049,.427,.505,'90442b','Glaze',.02)
    for x in (-2.01,-1.66):
        ring(x,1.423,1.904,.065,.09,'bfb59c','Iron')
        rod((x,1.462,1.926),(x+.166,1.45,2.02),.017,ink)
        for step in range(4):
            rod((x-.093+.061*step,1.56,1.933),(x-.093+.061*step,1.56,1.956),.016,brass)
        cup(x,1.252,1.905)
    for step in range(6):
        x = -2.159+.13*step
        turn(x,1.63,1.737,[(0,.051),(.063,.039),(.075,.034)],bone)
    for x in (-1.218,-1.042):
        for i in range(6):
            ring(x,1.209+.016*i,1.72,.082,.014,bone)
    for x in (-2.62,-2.77):
        turn(x,1.21,1.765,[(0,.075),(.153,.09),(.22,.067),(.242,.062)],'876041','Bottle')
        ring(x,1.452,1.765,.066,.022,oak,'Cane')
    # Stoneware vase, orange crate and beer tap.
    plant(-.81,1.21,1.56,.54)
    cup(-.43,1.21,2)
    ring(.43,1.21,1.59,.079,.26,'c9a362','Iron')
    rod((.204,1.465,1.59),(.66,1.465,1.59),.051,brass,'Iron',14)
    for x in (.287,.573):
        rod((x,1.465,1.59),(x,1.465,1.79),.024,'ece5d1')
        rod((x,1.465,1.78),(x,1.381,1.78),.018,'ece5d1')
        ring(x,1.467,1.75,.016,.139,ink,'Glaze')
        globe(x,1.606,1.75,.029,bone)
    for side in (-1,1):
        box(1.81+side*.41,1.314,1.819,.035,.205,.44)
        for y in (1.248,1.354):
            box(1.81,y,1.819+side*.218,.814,.083,.024,'b48150')
    for j in range(2):
        for i in range(21 if not j else 10):
            x = 1.48+(i%7)*.106+uniform(-.014,.014)
            z = 1.688+i//7*.119+.043*j
            globe(x,1.363+j*.084+uniform(-.018,.018),z,.061,rng.choice(['fb9026','ed7f22','f7b02e']),'Clay')
    # Framed menu surface. Text uses a canvas for readable lettering.
    box(2.85,1.857,1.879,.943,1.176,.059,'142a27','Clay')
    for side in (-1,1):
        box(2.85+side*.463,1.857,1.915,.054,1.212,.055)
        box(2.85,1.86+side*.579,1.915,.936,.057,.055)


def terrace():
    # Keep the existing collision envelopes clear, even with the armrests.
    for index,(x,z) in enumerate([(-4.9,3.9),(4.9,4.7)]):
        h = .06*x
        ring(x,h-.087,z,.037,2.52,'ad8053','Timber')
        ring(x,h+.68,z,.485,.08,'61432e','Timber',32)
        ring(x,h+.752,z,.558,.062,'c89b68','Timber',40)
        ring(x,h+.781,z,.561,.012,brass,'Iron',40)
        for side in (-1,1):
            cup(x+side*.361,h+.814,z+side*.09)
        plant(x-.084,h+.814,z-.239,.346)
        # Bowed canvas gores. A separate valance gives the edge its scallops.
        for i in range(16):
            points,faces = [],[]
            for j in range(6):
                r = [.034,.412,.81,1.22,1.467,1.472][j]
                for k in range(7):
                    a = 2*pi*(i+k/6)/16
                    dip = sin(k*pi/6)
                    y = h+2.55-.21*r-.087*r*r-.026*dip*r
                    if j == 5:
                        y -= .112+.047*dip
                    points.append((x+r*cos(a),y,z+r*sin(a)))
                    n = len(points)-1
                    if j and k:
                        faces.append((n-8,n-7,n,n-1))
            color = 'f7ead0' if i%2 else ('b66340' if index==0 else '37565b')
            part('Canvas',color,points,faces,True)
            a = 2*pi*i/16
            tip = (x+1.47*cos(a),h+2.04,z+1.47*sin(a))
            rod((x,h+2.5,z),tip,.013,'c09a6b','Cane',5)
            rod((x,h+1.798,z),(x+.77*cos(a),h+2.26,z+.77*sin(a)),.009,'976840','Cane',5)
        globe(x,h+2.56,z,.066,brass,'Iron')
        ring(x,h+1.785,z,.06,.044,'8a6743','Iron')
        for seat in range(3):
            phi = 2*pi*seat/3+.21+index+uniform(-.12,.12)
            u,v = x+cos(phi)*.996,z+sin(phi)*.996
            theta = phi+uniform(-.15,.15)
            def p(a,y,b):
                return (u+a*sin(theta)+b*cos(theta), .06*u+y, v-a*cos(theta)+b*sin(theta))
            for side in (-1,1):
                for b in (-1,1):
                    beam(p(.24*side,-.043,.238*b),p(.19*side,.426,.184*b),.046,.048,'845031')
                beam(p(.217*side,.416,.195),p(.214*side,.878,.302),.045,.055)
                beam(p(.214*side,.173,-.219),p(.214*side,.173,.219),.025,.03)
                beam(p(-.232,.38,side*.183),p(.232,.38,side*.183),.049,.045)
            for i in range(-3,4):
                beam(p(-.229,.432,.062*i),p(.229,.432,.062*i),.038,.056,'c08a53',guide=(0,1,0))
            for i in range(4):
                beam(p(-.23,.608+.076*i,.252+.018*i),p(.23,.608+.076*i,.252+.018*i),
                     .03,.065,'c89560',guide=(0,1,0))
    x,z = 2.4,8.8
    h = x*.06
    for side in (-1,1):
        a = x+side*.69
        for sign in (-1,1):
            beam((a,h-.08,z+sign*.775),(a,h+.74,z+sign*.22),.124,.087,'876141',guide=(1,0,0))
            for j in (0,1):
                box(x,h+.447,z+sign*(.61+.162*j),1.99,.062,.157,'aa784b')
            rod((a+.05,h+.292,z+sign*.537),(a+.077,h+.292,z+sign*.537),.017,brass)
        box(a,h+.335,z,.117,.127,1.72,'88613b')
        box(a,h+.681,z,.106,.08,.844,'91633c')
    box(x,h+.294,z,1.422,.124,.11,'815330')
    for j in range(-2,3):
        box(x,h+.765,z+.16*j,2.025,.08,.154,'b98d60')
        for side in (-1,1):
            ring(x+side*.69,h+.803,z+.16*j,.012,.005,'655d54','Iron',7)
    for side in (-1,1):
        cup(x+side*.411,h+.805,z+.147*side)
    plant(x+.046,h+.805,z,.375)


def assemble():
    # Diffuse visibility at surface vertices from a cosine-weighted hemisphere.
    # Baked into colour so the running game needs no extra lightmaps or raycasts.
    objects = []
    geometry, polygons = [], []
    for name,(verts,faces,colors,smooth) in groups.items():
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        for polygon,flag in zip(mesh.polygons,smooth):
            polygon.use_smooth = flag
        obj = bpy.data.objects.new(name,mesh)
        bpy.context.scene.collection.objects.link(obj)
        objects.append(obj)
        base = len(geometry)
        geometry.extend(verts)
        polygons.extend(tuple(base+i for i in f) for f in faces)
    tree = BVHTree.FromPolygons(geometry,polygons)
    samples = []
    count = int(os.environ.get('MEDAO_SAMPLES','24'))
    for i in range(count):
        r = math.sqrt((i+.5)/count)
        samples.append(Vector((r*cos(i*2.4),r*sin(i*2.4),math.sqrt(1-r*r))))
    for obj in objects:
        mesh,name = obj.data,obj.name
        print(name,len(mesh.vertices),flush=True)
        colors = groups[name][2]
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        node = mat.node_tree.nodes.get('Principled BSDF')
        node.inputs['Roughness'].default_value = {
            'Bottle':.157,'Iron':.33,'Glaze':.24,'Timber':.62,'Stone':.45,
        }.get(name,.84)
        if name == 'Iron':
            node.inputs['Metallic'].default_value = .64
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        mesh.color_attributes.active_color_index = 0
        # Work in linear light. Raise visibility for the lit service interior.
        for v in mesh.vertices:
            x, back, y = v.co
            rgb = colors[v.index]
            shade = 1
            if name not in ('Light','Strip','Letters') and count:
                n = v.normal
                q = n.to_track_quat('Z','Y')
                p = v.co+n*.005
                blocked = 0
                for d in samples:
                    dist = tree.ray_cast(p,q@d,1.8)[3]
                    if dist is not None:
                        blocked += 1/(1+dist*1.9)
                shade = max(.16, 1-.97*blocked/count)
                if abs(x) < 3.45 and back > -2.35 and y < 2.72:
                    shade *= .58+.25*max(0,min(1,-back/2.35))
                shade *= .55+.45*min(1,max(0,(y-.06*x)/.24))
                if name == 'Leaves':
                    shade = max(.53,shade)
            attr.data[v.index].color = (*(min(1,c*shade) for c in rgb),1)
        if name in ('Timber','Canvas','Clay','Stone','Cane'):
            uv = mesh.uv_layers.new(name='Grain')
            # Box projection follows the longest dimension of each face.
            for face in mesh.polygons:
                coords = [mesh.vertices[v].co for v in face.vertices]
                axes = sorted(range(3),key=lambda j:max(p[j] for p in coords)-min(p[j] for p in coords),reverse=True)
                a,b = axes[:2]
                for loop,co in zip(face.loop_indices,coords):
                    uv.data[loop].uv = (co[a]/2.55+co[axes[2]]*.153,co[b]/2.55+co[axes[2]]*.347)
    return objects


def save(objects):
    target = root/'public/assets/medao/pavilion.glb'
    with tempfile.TemporaryDirectory() as work:
        raw = str(Path(work)/'pavilion.glb')
        bpy.ops.export_scene.gltf(filepath=raw,export_format='GLB',export_vertex_color='ACTIVE',
                                  export_texcoords=True,export_yup=True,export_animations=False)
        subprocess.run([str(root/'node_modules/.bin/gltfpack'),'-i',raw,'-o',str(target),
                        '-cc','-km','-kn','-kv','-noq'],check=True)
    # A portable, editable Blender copy is optional. No extra textures in the game GLB.
    if 'MEDAO_BLEND' in os.environ:
        for obj in objects:
            nodes = obj.active_material.node_tree
            color = nodes.nodes.new('ShaderNodeVertexColor')
            color.layer_name = 'Color'
            bsdf = nodes.nodes.get('Principled BSDF')
            nodes.links.new(color.outputs['Color'],bsdf.inputs['Base Color'])
            if obj.name in ('Strip', 'Light'):
                bsdf.inputs['Emission Color'].default_value = (*linear('ffb15e'), 1)
                bsdf.inputs['Emission Strength'].default_value = 3
            if obj.name == 'Timber':
                wood = nodes.nodes.new('ShaderNodeTexImage')
                wood.image = bpy.data.images.load(str(target.parent/'wood-2k.jpg'))
                wood.image.pack()
                wood.location = (-890, -320)
                color.location = (-890, 0)
                tint = nodes.nodes.new('ShaderNodeMixRGB')
                tint.blend_type = 'MULTIPLY'
                tint.inputs[0].default_value = 1
                tint.inputs[2].default_value = (3.35, 3.8, 4.3, 1)
                tint.location = (-580, -250)
                mix = nodes.nodes.new('ShaderNodeMixRGB')
                mix.blend_type = 'MULTIPLY'
                mix.inputs[0].default_value = 1
                mix.location = (-340, 0)
                nodes.links.new(wood.outputs['Color'],tint.inputs[1])
                nodes.links.new(tint.outputs[0],mix.inputs[2])
                nodes.links.new(color.outputs['Color'],mix.inputs[1])
                nodes.links.new(mix.outputs[0],bsdf.inputs['Base Color'])
        # Frame an editable front three-quarter view on opening the .blend.
        scene = bpy.context.scene
        scene.world = bpy.data.worlds.new('Atlantic daylight')
        scene.world.color = (.64,.78,1)
        bpy.ops.object.light_add(type='SUN',location=(1,-5,9))
        sun = bpy.context.object
        sun.rotation_euler = (.6,.46,.13)
        sun.data.energy = 3
        sun.data.angle = .065
        bpy.ops.object.camera_add(location=(6,-20,5))
        camera = scene.camera = bpy.context.object
        focus = Vector((0,-3.3,1.3))
        camera.rotation_euler = (focus-camera.location).to_track_quat('-Z','Y').to_euler()
        camera.data.lens = 40
        bpy.ops.object.select_all(action='DESELECT')
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'VERTEX'
                space.shading.show_cavity = True
                space.overlay.show_overlays = False
                space.region_3d.view_location = focus
                space.region_3d.view_distance = 15
                space.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
        bpy.ops.wm.save_as_mainfile(filepath=os.environ['MEDAO_BLEND'], compress=True)


if __name__ == '__main__':
    pavilion()
    service()
    terrace()
    save(assemble())
