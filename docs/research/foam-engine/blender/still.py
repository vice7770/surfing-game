# Two stills of a shape on one stage, the toe at the same place and the same size: a baked asset of the tank, or a Blender run.
#   node shape.mjs <asset> <frame> <points.json>
#   blender -b --factory-startup -P still.py -- <out> 0 tank <points.json>
#   blender -b --factory-startup -P still.py -- <out> <frame> <cache folder of roller.py, after read.py>
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; out,f=a[0],int(a[1])
def white(n='body'):
    m=bpy.data.materials.new(n); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.55
    g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeMapRange'); x=N.new('ShaderNodeMix'); x.data_type='RGBA'
    r.inputs['From Min'].default_value=.02; r.inputs['From Max'].default_value=.3; x.inputs[6].default_value=(.03,.16,.22,1); x.inputs[7].default_value=(.86,.9,.92,1)
    L.new(g.outputs['Position'],s.inputs[0]); L.new(s.outputs[2],r.inputs['Value']); L.new(r.outputs[0],x.inputs[0]); L.new(x.outputs[2],b.inputs['Base Color']); return m
if a[2]=='tank':
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; J=json.load(open(a[3])); U,V=J['U'],J['V']
    P=np.array(J['pts']).reshape(V,U,3); P=np.concatenate([P,P[:,:1]+np.array([J['wide'],0,0])],1)
    P[...,1]-=J['reach']; q=P.reshape(-1,3); W=U+1
    fs=[(v*W+u,v*W+u+1,(v+1)*W+u+1,(v+1)*W+u) for v in range(V-1) for u in range(U)]
    m=bpy.data.meshes.new('t'); m.from_pydata(q.tolist(),[],fs); m.update(); o=bpy.data.objects.new('t',m); S.collection.objects.link(o); m.materials.append(white()); m.shade_smooth()
    # the wave's own face behind and under it, and the still water ahead
    R=J['reach']; h=J['rise']; ys=[-9]+[ -R+R*i/24 for i in range(25)]+[7]; zs=[h if y<=-R else h*(1-((y+R)/R)**2) if y<0 else 0 for y in ys]
    X=(0,J['wide']); vs=[(x,y,z-.01) for y,z in zip(ys,zs) for x in X]; fs=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(ys)-1)]
    n=len(vs); vs+=[(x,y,-.45) for y in ys for x in X]
    for s in (0,1): fs+=[(2*i+s,2*i+2+s,n+2*i+2+s,n+2*i+s) for i in range(len(ys)-1)]
    m=bpy.data.meshes.new('w'); m.from_pydata(vs,[],fs); m.update(); o=bpy.data.objects.new('w',m); S.collection.objects.link(o)
    b=bpy.data.materials.new('w'); b.use_nodes=True; b.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.03,.16,.22,1); b.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55; m.materials.append(b)
    wide=J['wide']; dy=dz=0
else:
    cache=os.path.abspath(a[2]); bpy.ops.wm.open_mainfile(filepath=cache+'/scene.blend'); S=bpy.context.scene; A=json.load(open(cache+'/about.json'))
    D=bpy.data.objects['domain']; D.modifiers['fluid'].domain_settings.cache_directory=cache
    for o in S.objects:
        if o is not D: o.hide_render=True
    D.data.materials.clear(); D.data.materials.append(white())
    dz=A['deep']; S.frame_set(f); toe=A.get('toes'); dy=toe[f-A['first']]+A['toe']+A['walks']*(f-1)/A['fps']-5.4 if toe else 0
    dy+=float(a[3]) if len(a)>3 else 0
    w2=bpy.data.materials.new('bits'); w2.use_nodes=True; w2.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.95,.95,.95,1)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); bit=bpy.context.object; bit.data.materials.append(w2); bit.location=(0,0,-50)
    for ps in D.particle_systems:
        s=ps.settings; s.render_type='OBJECT' if ps.name in('Spray','Foam') else 'NONE'
        if s.render_type=='OBJECT': s.instance_object=bit; s.particle_size=.011 if ps.name=='Spray' else .008; s.size_random=.5
    for n in bpy.data.materials['body'].node_tree.nodes:
        if n.type=='MAP_RANGE': n.inputs['From Min'].default_value+=dz; n.inputs['From Max'].default_value+=dz
    wide=A['wide']
sun=bpy.data.lights.new('sun','SUN'); sun.energy=3.2; sun.angle=.03; so=bpy.data.objects.new('sun',sun); so.rotation_euler=(math.radians(52),0,math.radians(130)); S.collection.objects.link(so)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.72,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
S.render.engine='CYCLES'; S.cycles.samples=32; S.cycles.use_denoising=True; S.render.resolution_x,S.render.resolution_y=960,540; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Standard'
def cam(eye,to,lens):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); d=Vector((0,dy,dz)); o.location=Vector(eye)+d; o.rotation_euler=(Vector(to)-Vector(eye)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); return o
for n,c in {'side':cam((-6.5,-1.2,1.1),(3,-1.2,.45),34),'three':cam((-1.4,5.4,2.3),(wide*.5,-1.3,.5),30)}.items():
    S.camera=c; S.render.filepath=f'{out}-{n}.png'; bpy.ops.render.render(write_still=True)
