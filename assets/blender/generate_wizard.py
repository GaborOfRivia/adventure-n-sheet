import bpy, math, os
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
out=os.path.abspath('build/assets')
os.makedirs(out,exist_ok=True)
def mat(name,c,rough=.8,metal=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    return m
cloth=mat('Weathered plum wool',(.16,.075,.22))
trim=mat('Antique gold embroidery',(.42,.25,.08),.5,.4)
skin=mat('Warm aged skin',(.48,.28,.17))
hair=mat('Silver hair',(.58,.56,.52))
leather=mat('Old leather',(.12,.065,.035))
wood=mat('Twisted oak',(.19,.09,.04))
gem=mat('Amethyst',(.35,.07,.7),.2,.25)
def finish(o,name,m):
    o.name=name;o.data.materials.append(m)
    if o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def ell(name,p,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=p)
    o=bpy.context.object;o.scale=s;return finish(o,name,m)
def strand(name,pts,r,m):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=3
    sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for b,p in zip(sp.bezier_points,pts):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(m)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
    return o
def garment(name,rings,m,fold=.035):
    v=[];f=[];n=64
    for z,rx,ry,cx in rings:
        for i in range(n):
            a=2*pi*i/n;w=1+fold*sin(11*a+z*3)
            v.append((cx+rx*w*cos(a),ry*w*sin(a),z))
    for j in range(len(rings)-1):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,m)
    sub=o.modifiers.new('Soft cloth folds','SUBSURF');sub.levels=2
    solid=o.modifiers.new('Fabric thickness','SOLIDIFY');solid.thickness=.018
    return o
garment('Layered robe',[(.08,.48,.32,0),(.35,.43,.3,0),(.85,.33,.24,0),(1.2,.29,.23,0),(1.48,.39,.23,0),(1.62,.23,.17,0)],cloth,.11)
for z,r in [(.15,.47),(1.08,.32),(1.48,.38)]:
    strand('Woven trim',[(r*cos(a*2*pi/32),r*.7*sin(a*2*pi/32),z) for a in range(33)],.018,trim)
ell('Head',(0,0,1.79),(.22,.19,.28),skin)
ell('Nose',(0,-.19,1.79),(.065,.085,.09),skin)
for s in [-1,1]:
    ell('Ear',(s*.21,0,1.79),(.055,.055,.085),skin)
    ell('Eye',(s*.085,-.168,1.85),(.044,.026,.032),hair)
    ell('Pupil',(s*.085,-.19,1.85),(.017,.009,.018),leather)
    strand('Spectacle rim',[(s*.085+.067*cos(a*2*pi/32),-.212,1.85+.061*sin(a*2*pi/32)) for a in range(33)],.009,trim)
    strand('Bushy eyebrow',[(s*.03,-.18,1.91),(s*.09,-.19,1.94),(s*.15,-.16,1.91)],.024,hair)
    ell('Boot',(s*.19,-.09,.09),(.15,.23,.11),leather)
    strand('Sleeve',[(s*.29,0,1.49),(s*.43,-.03,1.2),(s*.48,-.17,1.04)],.135,cloth)
    ell('Hand',(s*.48,-.19,1.02),(.075,.07,.11),skin)
strand('Glasses bridge',[(-.025,-.212,1.85),(0,-.23,1.87),(.025,-.212,1.85)],.009,trim)
for i in range(23):
    x=(i-11)*.016
    strand('Flowing beard lock',[(x,-.15,1.76),(x*1.1,-.25,1.61),(x*.8+.025*sin(i),-.28,1.39),(x*.42,-.22,1.23+.07*cos(i))],.025,hair)
garment('Bent wizard hat',[(2.0,.38,.32,0),(2.035,.43,.36,0),(2.07,.27,.23,0),(2.19,.23,.20,0),(2.4,.15,.13,.04),(2.57,.07,.06,.15),(2.61,.008,.008,.25)],cloth,.065)
strand('Hat band',[(.25*cos(a*2*pi/32),.21*sin(a*2*pi/32),2.13) for a in range(33)],.025,leather)
strand('Staff',[(.57,-.2,.05),(.55,-.2,.9),(.62,-.2,1.65),(.53,-.2,2.1),(.67,-.2,2.35)],.045,wood)
ell('Amethyst focus',(.67,-.2,2.42),(.085,.085,.15),gem)
ell('Satchel',(-.34,-.12,.91),(.19,.13,.22),leather)
# Costume detailing: embroidered motifs, belt accessories and facial creases.
for s in [-1,1]:
    for j in range(3):
        z=1.89+j*.022
        strand('Forehead crease',[(s*.025,-.174,z),(s*.08,-.178,z+.008),(s*.13,-.145,z)],.004,skin)
    strand('Moustache',[(0,-.257,1.735),(s*.075,-.255,1.72),(s*.14,-.23,1.68)],.033,hair)
    for j in range(5):
        z=.28+j*.12;x=s*(.24-.015*j)
        strand('Embroidered leaf',[(x,-.27,z),(x+s*.04,-.29,z+.035),(x,-.28,z+.07),(x-s*.025,-.29,z+.035),(x,-.27,z)],.007,trim)
# Belt and small leather-bound spellbook.
strand('Leather belt',[(.31*cos(a*2*pi/48),.24*sin(a*2*pi/48),1.1) for a in range(49)],.037,leather)
def box(name,p,scale,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,m);b=o.modifiers.new('Rounded edges','BEVEL');b.width=.012;b.segments=3
    return o
box('Spellbook cover',(.23,-.26,.94),(.19,.09,.26),leather)
box('Spellbook pages',(.23,-.31,.94),(.16,.035,.23),hair)
for j in range(3):
    ell('Potion flask',(-.25+j*.09,-.28,1.04),(.035,.035,.065),gem)
    box('Cork',(-.25+j*.09,-.28,1.105),(.035,.035,.025),wood)
# Feather ornament, layered with a curved central quill.
strand('Feather quill',[(.22,.04,2.14),(.43,.05,2.29),(.48,.04,2.49)],.009,trim)
for j in range(12):
    t=j/12;x=.25+.23*t;z=2.16+.33*t
    for s in [-1,1]:
        strand('Feather barb',[(x,.04,z),(x+s*.055*sin(pi*t),.04,z+.055)],.006,hair)
# Save model before adding preview lighting.
bpy.ops.wm.save_as_mainfile(filepath=out+'/wizard.blend')
bpy.ops.export_scene.gltf(filepath=out+'/wizard.glb',export_format='GLB',export_yup=True)
import sys
if '--runtime-only' not in sys.argv:
    def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(3,-7,3));cam=bpy.context.object;aim(cam,(0,0,1.35));cam.data.type='ORTHO';cam.data.ortho_scale=3.2;bpy.context.scene.camera=cam
    for loc,power,color in [((-3,-4,5),600,(1,.8,.65)),((3,1,4),500,(.6,.65,1))]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=4;aim(o,(0,0,1.4))
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
    scene.render.resolution_x=800;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
    scene.render.filepath=out+'/wizard.png';bpy.ops.render.render(write_still=True)
