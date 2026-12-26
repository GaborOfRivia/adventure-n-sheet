import bpy, math, os, numpy as np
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
cloth=mat('Weathered plum wool',(.095,.039,.135))
mantle=mat('Midnight plum mantle',(.052,.026,.076))
trim=mat('Antique gold embroidery',(.30,.18,.065),.58,.35)
skin=mat('Warm aged skin',(.48,.28,.17))
hair=mat('Silver hair',(.39,.385,.36))
hair_light=mat('Pale silver hair',(.62,.60,.55))
leather=mat('Old leather',(.12,.065,.035))
wood=mat('Twisted oak',(.19,.09,.04))
gem=mat('Amethyst',(.35,.07,.7),.2,.25)
# Exportable woven wool PBR maps. The close-grained weave gives a miniature textile surface.
n=256
rng=np.random.default_rng(126)
y,x=np.mgrid[0:n,0:n]/n
weave=.5+.18*np.sin(x*2*pi*40)+.16*np.sin(y*2*pi*40)
grain=rng.random((n,n))*.13
fold_tone=.5+.5*np.sin(x*2*pi*7+np.sin(y*2*pi*3)*.65)
relief=weave+grain*.25
def packed_image(name,rgb,noncolor=False):
    image=bpy.data.images.new(name,width=n,height=n,alpha=True)
    if noncolor:image.colorspace_settings.name='Non-Color'
    rgba=np.ones((n,n,4),dtype=np.float32);rgba[:,:,:3]=np.clip(rgb,0,1)
    image.pixels.foreach_set(rgba.ravel());image.update();image.pack()
    return image
dy,dx=np.gradient(relief);normal=np.stack([-dx*2.7,-dy*2.7,np.ones_like(relief)],axis=-1)
normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
normimage=packed_image('Wool textile normal',normal*.5+.5,True)
for material,base in [(cloth,np.array([.093,.037,.13])),(mantle,np.array([.052,.024,.073]))]:
    tint=(.77+.22*weave+.18*fold_tone+grain)[:,:,None]
    colimage=packed_image(material.name+' weave',base*tint)
    nodes=material.node_tree.nodes;links=material.node_tree.links;p=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexImage');tex.image=colimage;links.new(tex.outputs['Color'],p.inputs['Base Color'])
    tex=nodes.new('ShaderNodeTexImage');tex.image=normimage
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.55
    links.new(tex.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],p.inputs['Normal'])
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
    uv=mesh.uv_layers.new(name='Cloth UV')
    for poly in mesh.polygons:
        row,col=divmod(poly.index,n)
        coords=[(col/n,row/(len(rings)-1)),((col+1)/n,row/(len(rings)-1)),((col+1)/n,(row+1)/(len(rings)-1)),(col/n,(row+1)/(len(rings)-1))]
        for loop,co in zip(poly.loop_indices,coords):uv.data[loop].uv=co
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,m)
    sub=o.modifiers.new('Soft cloth folds','SUBSURF');sub.levels=2
    solid=o.modifiers.new('Fabric thickness','SOLIDIFY');solid.thickness=.018
    return o
garment('Layered robe',[(.08,.48,.32,0),(.35,.43,.3,0),(.85,.33,.24,0),(1.2,.29,.23,0),(1.48,.39,.23,0),(1.62,.23,.17,0)],cloth,.11)
garment('Layered shoulder mantle',[(1.20,.40,.29,0),(1.32,.45,.30,0),(1.48,.43,.27,0),(1.58,.29,.19,0),(1.64,.20,.16,0)],mantle,.085)
for z,r in [(.15,.47),(1.08,.32),(1.26,.42),(1.48,.38)]:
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
for i in range(35):
    x=(i-17)*.0106;length=.48-.105*abs(x)/.18
    strand('Flowing silver beard lock',[(x,-.156,1.765),(x*1.13,-.253,1.63),(x*.8+.018*sin(i*1.8),-.29,1.51-length*.24),(x*.36+.011*sin(i),-.245,1.76-length+.045*cos(i*1.2))],.013+.004*(i%3),hair_light if i%4 else hair)
for s in [-1,1]:
    for j in range(6):
        x=s*(.166+.008*j)
        strand('Loose temple hair',[(x,-.035,1.92),(x+s*.018,-.11,1.78),(x*.9,-.15,1.63)],.009,hair_light)
garment('Bent wizard hat',[(2.0,.38,.32,0),(2.035,.43,.36,0),(2.07,.27,.23,0),(2.19,.23,.20,0),(2.4,.15,.13,.04),(2.57,.07,.06,.15),(2.61,.008,.008,.25)],cloth,.065)
strand('Hat band',[(.25*cos(a*2*pi/32),.21*sin(a*2*pi/32),2.13) for a in range(33)],.025,leather)
strand('Staff',[(.57,-.2,.05),(.55,-.2,.9),(.62,-.2,1.65),(.53,-.2,2.1),(.67,-.2,2.35)],.045,wood)
ell('Amethyst focus',(.67,-.2,2.42),(.085,.085,.15),gem)
for s in [-1,1]:
    strand('Twisted staff crown',[(.53,-.2,2.10),(.62+s*.07,-.2,2.23),(.67+s*.10,-.2,2.39),(.67+s*.04,-.2,2.49)],.026,wood)
strand('Staff leather grip',[(.58+.034*cos(a*2*pi/36),-.2+.034*sin(a*2*pi/36),.94+a*.006) for a in range(37)],.009,leather)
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
