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
cloth=mat('Weathered indigo wool',(.125,.095,.17))
mantle=mat('Aged chestnut mantle',(.18,.10,.055))
trim=mat('Antique gold embroidery',(.30,.18,.065),.58,.35)
skin=mat('Warm aged skin',(.48,.28,.17))
hair=mat('Ash grey hair',(.20,.19,.175))
hair_light=mat('Weathered silver hair',(.25,.235,.21))
leather=mat('Old leather',(.15,.077,.037))
wood=mat('Twisted oak',(.18,.088,.041))
gem=mat('Amethyst',(.35,.07,.7),.2,.25)
# Exportable woven wool PBR maps. The close-grained weave gives a miniature textile surface.
n=256
rng=np.random.default_rng(126)
y,x=np.mgrid[0:n,0:n]/n
weave=.5+.065*np.sin(x*2*pi*40)+.055*np.sin(y*2*pi*40)
grain=rng.random((n,n))*.17
fold_tone=.5+.5*np.sin(x*2*pi*7+np.sin(y*2*pi*3)*.65)
relief=weave+grain*.45 + .035*np.sin(x*2*pi*9+y*2*pi*7)
def packed_image(name,rgb,noncolor=False):
    image=bpy.data.images.new(name,width=n,height=n,alpha=True)
    if noncolor:image.colorspace_settings.name='Non-Color'
    rgba=np.ones((n,n,4),dtype=np.float32);rgba[:,:,:3]=np.clip(rgb,0,1)
    image.pixels.foreach_set(rgba.ravel());image.update();image.pack()
    return image
dy,dx=np.gradient(relief);normal=np.stack([-dx*2.7,-dy*2.7,np.ones_like(relief)],axis=-1)
normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
normimage=packed_image('Wool textile normal',normal*.5+.5,True)
for material,base in [(cloth,np.array([.125,.095,.17])),(mantle,np.array([.18,.10,.055]))]:
    mottle=.16*np.sin(x*2*pi*2+y*2*pi*3)+.12*np.sin(x*2*pi*5-y*2*pi*4)
    tint=(.72+.24*weave+.15*fold_tone+grain+mottle)[:,:,None]
    colimage=packed_image(material.name+' weave',base*tint)
    nodes=material.node_tree.nodes;links=material.node_tree.links;p=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexImage');tex.image=colimage;links.new(tex.outputs['Color'],p.inputs['Base Color'])
    tex=nodes.new('ShaderNodeTexImage');tex.image=normimage
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.42
    links.new(tex.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],p.inputs['Normal'])
# Shared woven material relief; reference palette is muted indigo, moss, wine and chestnut.
olive=mat('Moss green woven tunic',(.105,.142,.085))
wine=mat('Faded burgundy cloth binding',(.125,.036,.042))
tan=mat('Worn ochre hat patch',(.115,.073,.043))
stitch=mat('Aged flax thread',(.45,.32,.16))
paper=mat('Rolled parchment',(.66,.49,.28))
brass=mat('Patinated brass',(.32,.20,.068),.52,.63)
glass=mat('Potion glass',(.085,.35,.32),.25,.25)
for material in [olive,wine,tan]:
    nodes=material.node_tree.nodes;links=material.node_tree.links
    tx=nodes.new('ShaderNodeTexImage');tx.image=normimage
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.22
    links.new(tx.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
# A stylized adult silhouette with articulated object joints. Front faces -Y in Blender.
def parent_keep(o,parent):
    bpy.context.view_layer.update()
    world=o.matrix_world.copy()
    o.parent=parent
    o.matrix_world=world
    return o
def joint(name,position,parent=None):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o)
    o.empty_display_type='PLAIN_AXES';o.empty_display_size=.07;o.location=position
    if parent:parent_keep(o,parent)
    return o
root=joint('WizardRoot',(0,0,0))
torso=joint('TorsoPivot',(0,0,1.02),root)
head=joint('HeadPivot',(0,0,1.49),torso)
def finish(o,name,m,parent=None,smooth=True):
    o.name=name;o.data.materials.append(m)
    if o.type=='MESH' and smooth:
        for p in o.data.polygons:p.use_smooth=True
    if parent:parent_keep(o,parent)
    return o
def ell(name,p,s,m,parent,segments=32,rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,location=p)
    o=bpy.context.object;o.scale=s;return finish(o,name,m,parent)
def strand(name,pts,r,m,parent,tip=1):
    bpy.ops.object.select_all(action='DESELECT')
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=6;c.bevel_depth=r;c.bevel_resolution=1;c.use_fill_caps=True
    sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(sp.bezier_points,pts)):
        b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
        b.radius=1+(tip-1)*i/max(1,len(pts)-1)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(m)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
    parent_keep(o,parent);return o
def garment(name,rings,m,parent,fold=.035,split=False):
    v=[];f=[];n=56
    for z,rx,ry,cx in rings:
        gap=max(0,(.85-z)*.44) if split else 0
        for i in range(n+1):
            a=-pi/2+gap+(2*pi-2*gap)*i/n
            w=1+fold*(.7*sin(9*a+z*4)+.3*sin(16*a-z*2))
            front=cos(a+pi/2)
            v.append((cx+rx*w*cos(a),ry*w*sin(a),z+.025*sin(5*a)*(max(0,.35-z)/.35 if split else .12)))
    for j in range(len(rings)-1):
        for i in range(n):
            a=j*(n+1)+i;b=a+1;f.append((a,b,b+n+1,a+n+1))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
    uv=mesh.uv_layers.new(name='Cloth UV')
    for poly in mesh.polygons:
        row,col=divmod(poly.index,n)
        coords=[(col/n,row/(len(rings)-1)),((col+1)/n,row/(len(rings)-1)),((col+1)/n,(row+1)/(len(rings)-1)),(col/n,(row+1)/(len(rings)-1))]
        for loop,co in zip(poly.loop_indices,coords):uv.data[loop].uv=co
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,m,parent)
    b=o.modifiers.new('Soft cloth folds','SUBSURF');b.levels=1;b.render_levels=1
    solid=o.modifiers.new('Fabric thickness','SOLIDIFY');solid.thickness=.012
    return o
def sleeve(name,points,radii,m,parent,sides=22):
    verts=[];faces=[]
    for i,(p,r) in enumerate(zip(points,radii)):
        direction=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
        q=direction.to_track_quat('Z','Y')
        for k in range(sides):
            a=2*pi*k/sides;radius=r*(1+.045*cos(a*5+i*.8))
            verts.append(tuple(Vector(p)+q@Vector((radius*cos(a),radius*sin(a),0))))
        if i:
            for k in range(sides):
                j=(i-1)*sides+k;l=(i-1)*sides+(k+1)%sides
                faces.append((j,l,l+sides,j+sides))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    uv=mesh.uv_layers.new(name='Sleeve UV')
    for poly in mesh.polygons:
        row,col=divmod(poly.index,sides)
        coords=[(col/sides,row/(len(points)-1)),((col+1)/sides,row/(len(points)-1)),((col+1)/sides,(row+1)/(len(points)-1)),(col/sides,(row+1)/(len(points)-1))]
        for loop,co in zip(poly.loop_indices,coords):uv.data[loop].uv=co
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,m,parent)
    sub=o.modifiers.new('Rounded fabric volume','SUBSURF');sub.levels=1;sub.render_levels=1
    return o
def ribbon(name,points,width,m,parent):
    verts=[];faces=[]
    for i,pt in enumerate(points):
        direction=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        normal=Vector((direction.z,0,-direction.x)).normalized()*width*.5
        verts.extend([tuple(Vector(pt)-normal),tuple(Vector(pt)+normal)])
        if i:faces.append((2*i-2,2*i-1,2*i+1,2*i))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,m,parent)
    solid=o.modifiers.new('Leather thickness','SOLIDIFY');solid.thickness=.008
    bevel=o.modifiers.new('Worn strap edge','BEVEL');bevel.width=.003;bevel.segments=2
    return o
def box(name,p,scale,m,parent):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,m,parent);b=o.modifiers.new('Rounded edges','BEVEL');b.width=.009;b.segments=2
    return o
# Defined shoulders, waist and legs underneath an open robe; narrower body than the prototype.
pants=mat('Charcoal wool trousers',(.036,.031,.034))
for side in [-1,1]:
    xf=side*.14;yf=.08 if side>0 else -.12
    sleeve('Trouser leg',[(xf,yf,.14),(xf,yf,.38),(side*.12,.02,.72),(side*.10,0,.98)],[.085,.087,.10,.11],pants,root)
    boot=ell('Worn leather boot',(xf,yf-.07,.095),(.081,.158,.068),leather,root)
    boot.rotation_euler.z=side*.12
    ell('Rounded boot sole',(xf,yf-.08,.037),(.086,.154,.019),leather,root)
    sleeve('Weathered calf boot',[(xf,yf,.09),(xf,yf,.18),(xf,yf,.27),(xf,yf,.33)],[.085,.087,.083,.093],leather,root)
    strand('Boot cuff',[(xf+.088*cos(a*2*pi/24),yf+.088*sin(a*2*pi/24),.32) for a in range(25)],.008,wine,root)
    box('Boot buckle',(xf+side*.055,yf-.066,.235),(.039,.025,.025),brass,root)
garment('Moss green inner coat',[(.32,.255,.208,0),(.49,.247,.203,0),(.72,.23,.18,0),(.96,.205,.155,0),(1.06,.20,.15,0)],olive,root,.06,True)
garment('Open layered indigo outer coat',[(.28,.302,.255,0),(.38,.306,.25,0),(.57,.28,.225,.018),(.75,.25,.19,.012),(.93,.21,.17,0),(1.05,.205,.16,0)],cloth,root,.11,True)
for side in [-1,1]:
    strand('Wine cloth coat binding',[(side*.17,-.208,.30),(side*.125,-.223,.49),(side*.062,-.193,.75),(side*.023,-.163,1.05)],.021,wine,root)
    strand('Gold coat edge stitching',[(side*.181,-.219,.31),(side*.138,-.232,.5),(side*.073,-.207,.75),(side*.035,-.173,1.045)],.003,stitch,root)
garment('Fitted torso tunic',[(.95,.205,.155,0),(1.10,.197,.145,0),(1.26,.23,.17,0),(1.39,.26,.165,0),(1.46,.21,.14,0),(1.51,.10,.095,0)],olive,torso,.035)
garment('Layered indigo shoulder cloak',[(1.205,.293,.205,0),(1.30,.321,.209,0),(1.40,.301,.188,0),(1.49,.22,.147,0),(1.54,.12,.11,0)],cloth,torso,.10)
garment('Worn brown mantle collar',[(1.345,.303,.205,0),(1.42,.273,.183,0),(1.495,.207,.147,0),(1.55,.12,.11,0)],mantle,torso,.07)
for side in [-1,1]:
    strand('Split wine vest facing',[(side*.027,-.17,1.01),(side*.055,-.176,1.17),(side*.093,-.195,1.30),(side*.115,-.155,1.40)],.016,wine,torso)
# An embroidered astrolabe/star on the visible breast.
for side in [-1,1]:
    cx=side*.16;cz=1.285
    for radius in [.025,.042]:
        strand('Celestial gold embroidery',[(cx+radius*cos(a*2*pi/24),-.209,cz+radius*sin(a*2*pi/24)) for a in range(25)],.0024,trim,torso)
    for a in range(8):
        t=a*pi/4
        strand('Embroidered star ray',[(cx+.031*cos(t),-.211,cz+.031*sin(t)),(cx+.054*cos(t),-.211,cz+.054*sin(t))],.0023,trim,torso)
ribbon('Cross-body worn leather strap',[(-.19,-.181,1.40),(-.13,-.218,1.31),(-.06,-.225,1.245),(.02,-.221,1.16),(.17,-.18,1.015)],.052,leather,torso)
box('Diagonal strap brass fitting',(-.076,-.232,1.25),(.064,.020,.051),brass,torso).rotation_euler.y=-.55
for z,r,sy in [(1.02,.205,.75),(1.28,.294,.69)]:
    strand('Subtle embroidered border',[(r*cos(a*2*pi/36),r*sy*sin(a*2*pi/36),z) for a in range(37)],.008,trim,torso)
garment('Flat leather waist belt',[(.985,.223,.171,0),(1.035,.223,.171,0)],leather,root,.018)
strand('Open brass belt buckle',[(-.041,-.189,1.032),(.041,-.189,1.032),(.041,-.189,.985),(-.041,-.189,.985),(-.041,-.189,1.032)],.0058,brass,root)
strand('Belt buckle tongue',[(-.03,-.198,1.01),(.031,-.198,1.01)],.0037,brass,root)
garment('Lower flat adventurer belt',[(.916,.221,.173,0),(.953,.222,.173,0)],leather,root,.013)
for side in [-1,1]:
    ribbon('Hanging leather strap',[(side*.06,-.185,.99),(side*.082,-.207,.86),(side*.105,-.19,.73)],.027,leather,root)
    box('Small metal buckle',(side*.08,-.21,.88),(.035,.019,.027),brass,root)
ell('Patched flap of satchel',(-.245,-.022,.88),(.112,.055,.083),mantle,root)
box('Satchel clasp',(-.25,-.083,.855),(.027,.016,.027),brass,root)
# Adventurer accoutrements, attached to the animated torso or belt.
for x,z,sc in [(-.12,.856,1),(-.07,.810,.7)]:
    strand('Potion loop',[(x,-.177,.942),(x,-.21,z+.053)],.004,leather,root)
    ell('Potion flask',(x,-.218,z),(.031*sc,.028*sc,.038*sc),glass,root,20,14)
    ell('Flask neck',(x,-.218,z+.037*sc),(.010*sc,.01*sc,.017*sc),glass,root,16,10)
    ell('Cork',(x,-.218,z+.052*sc),(.012*sc,.012*sc,.009*sc),tan,root,16,10)
for x,z in [(.22,.70),(.17,.65)]:
    sleeve('Parchment scroll',[(x-.051,-.177,z),(x,-.191,z+.029),(x+.051,-.205,z+.058)],[.027,.027,.027],paper,root,16)
    strand('Scroll binding',[(x+.025*cos(a*2*pi/24),-.191+.027*sin(a*2*pi/24),z+.029) for a in range(25)],.005,leather,root)
for x,z in [(.10,.79),(-.18,1.18)]:
    strand('Hanging chain',[(x,-.20,z+.09),(x+.01,-.22,z+.035),(x,-.22,z)],.0035,brass,root if z<1 else torso)
    strand('Key loop',[(x+.020*cos(a*2*pi/24),-.222,z+.020*sin(a*2*pi/24)) for a in range(25)],.0038,brass,root if z<1 else torso)
    strand('Antique key',[(x,-.222,z-.02),(x,-.222,z-.09),(x+.018,-.222,z-.09),(x+.018,-.222,z-.077)],.006,brass,root if z<1 else torso)
ell('Leather satchel',(-.22,.025,.84),(.115,.082,.15),leather,root)
box('Leather-bound book',(.18,-.16,.83),(.115,.055,.20),leather,root)
box('Book pages',(.18,-.195,.83),(.098,.019,.17),hair,root)
for side in [-1,1]:
    for j in range(5):
        z=.32+j*.108;x=side*(.14-.007*j)
        strand('Fine stitched leaf motif',[(x,-.21,z),(x+side*.019,-.225,z+.019),(x,-.215,z+.038),(x-side*.014,-.226,z+.017),(x,-.21,z)],.0035,trim,root)
# Continuous aged human facial surface, with a sculpted nose and recessed eye sockets.
ell('Neck',(0,.009,1.525),(.066,.065,.105),skin,head)
profile=np.array([(1.505,.006,.014,.006),(1.535,.068,.071,.003),(1.57,.097,.100,.003),(1.61,.116,.115,.006),(1.65,.132,.125,.009),(1.69,.135,.127,.012),(1.73,.130,.124,.012),(1.77,.132,.124,.013),(1.81,.121,.113,.016),(1.85,.077,.074,.019),(1.875,.003,.004,.021)])
def profile_at(z):
    return [float(np.interp(z,profile[:,0],profile[:,j])) for j in (1,2,3)]
def g(x,z,cx,cz,sx,sz):
    return math.exp(-((x-cx)/sx)**2-((z-cz)/sz)**2)
def relief(x,z):
    # The nose bridge, tip, brow, cheekbones, lips and chin are sculpted into a single surface.
    v=.034*g(x,z,0,1.705,.018,.046)+.046*g(x,z,0,1.662,.024,.021)
    v+=.008*g(x,z,0,1.616,.045,.02)+.012*g(x,z,0,1.563,.047,.021)
    for side in [-1,1]:
        v+=.012*g(x,z,side*.018,1.651,.012,.014)
        v+=.012*g(x,z,side*.047,1.753,.033,.017)
        v+=.009*g(x,z,side*.081,1.661,.030,.026)
        v-=.013*g(x,z,side*.047,1.722,.028,.018)
        v-=.004*g(x,z,side*.056,1.616,.023,.02)
    return v
def facial_y(x,z):
    rx,ry,cy=profile_at(z)
    front=math.sqrt(max(0,1-(x/max(rx,.001))**2))
    return cy-ry*front-relief(x,z)*front**3
v=[];faces=[];rows=72;cols=96
for i in range(rows+1):
    z=profile[0,0]+(profile[-1,0]-profile[0,0])*i/rows
    rx,ry,cy=profile_at(z)
    for j in range(cols):
        a=2*pi*j/cols;x=rx*cos(a);y=cy+ry*sin(a)
        y-=relief(x,z)*max(0,-sin(a))**3
        v.append((x,y,z))
for i in range(rows):
    for j in range(cols):
        k=i*cols+j;l=i*cols+(j+1)%cols;faces.append((k,l,l+cols,k+cols))
faces.extend([tuple(reversed(range(cols))),tuple(range(rows*cols,(rows+1)*cols))])
mesh=bpy.data.meshes.new('Continuous sculpted face');mesh.from_pydata(v,[],faces);mesh.update()
skull=bpy.data.objects.new('Continuous sculpted face',mesh);bpy.context.collection.objects.link(skull);finish(skull,'Continuous sculpted face',skin,head)
# Project the supplied reference face onto the continuous sculpted geometry.
# UVs follow the eyes, brow, nose and smiling mouth rather than billboard geometry.
# The same reference is a source asset; rear-facing UVs sample unobtrusive cheek skin.
reference_path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'references','wizard.jpg')
if os.path.exists(reference_path):
    face_ref=bpy.data.images.load(reference_path,check_existing=True);face_ref.pack()
    face_mat=mat('Reference mapped aged facial detail',(.48,.28,.17),.84)
    nodes=face_mat.node_tree.nodes;links=face_mat.node_tree.links
    tx=nodes.new('ShaderNodeTexImage');tx.image=face_ref
    links.new(tx.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    links.new(tx.outputs['Color'],nodes.get('Principled BSDF').inputs['Emission Color']);nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.17
    skull.data.materials.clear();skull.data.materials.append(face_mat)
    uv=skull.data.uv_layers.new(name='Reference face projection')
    for poly in skull.data.polygons:
        for i in poly.loop_indices:
            x,y,z=skull.data.vertices[skull.data.loops[i].vertex_index].co
            rx,ry,cy=profile_at(z)
            front=max(0,min(1,(cy-y)/max(.001,ry)*4))
            px=568+586*x
            py=float(np.interp(z,[1.505,1.535,1.607,1.662,1.722,1.754,1.81,1.875],[405,392,363,345,315,292,270,249]))
            # Avoid duplicating eyes across the back of the sculpt.
            px=px*front+(520 if x<0 else 617)*(1-front)
            py=py*front+337*(1-front)
            uv.data[i].uv=(px/1152,1-py/1536)
ell('Hair at nape',(0,.052,1.69),(.134,.097,.165),hair,head,40,28)
eye_white=mat('Muted ivory sclera',(.36,.32,.27),.55)
iris=mat('Storm grey iris',(.078,.081,.077),.5)
dark=mat('Dark pupil',(.009,.007,.005),.44)
ear_shade=mat('Ear inner skin',(.28,.134,.088),.85)
lip=mat('Muted warm lip',(.25,.105,.068),.86)
metal=mat('Dark bronze spectacles',(.14,.10,.060),.48,.65)
for side in [-1,1]:
    ell('Pinna',(side*.13,.008,1.676),(.022,.031,.047),skin,head)
    ell('Auricle recess',(side*.145,-.005,1.674),(.010,.018,.028),ear_shade,head)
    strand('Ear helix',[(side*.143,-.019,1.702),(side*.154,-.014,1.719),(side*.158,.012,1.699),(side*.146,.022,1.656)],.0045,skin,head,.45)
    ex=side*.048;ez=1.722;ey=facial_y(ex,ez)-.002
    # The eyeball sits within the recessed socket; lids obscure the top and bottom.
    if not os.path.exists(reference_path):
        ell('Inset eye',(ex,ey,ez),(.024,.012,.012),eye_white,head)
        ell('Iris',(ex,ey-.0115,ez),(.007,.0022,.008),iris,head)
        ell('Pupil',(ex,ey-.0135,ez),(.0032,.0012,.0048),dark,head)
    for lid in ([] if os.path.exists(reference_path) else [-1,1]):
        strand('Upper eyelid' if lid>0 else 'Lower eyelid',[(ex-.025,facial_y(ex-.025,ez),ez),(ex-.012,ey-.013,ez+lid*.008),(ex,ey-.015,ez+lid*.010),(ex+.014,ey-.012,ez+lid*.007),(ex+.025,facial_y(ex+.025,ez),ez)],.0033 if lid>0 else .0027,skin,head,.75)
    for j in range(12):
        x=side*(.020+j*.005);z=1.754+.007*sin(j/11*pi)
        strand('Individual brow hair',[(x,facial_y(x,z)-.002,z),(x+side*.007,facial_y(x,z)-.004,z+.005)],.0018,hair,head,.3)
    # Smaller, thin oval frames sit in front of the eyes rather than dominating the face.
    frame_y=-.150
    if not os.path.exists(reference_path):strand('Thin oval spectacles',[(ex+.032*cos(a*2*pi/36),frame_y,ez+.021*sin(a*2*pi/36)) for a in range(37)],.002,metal,head)
    strand('Glasses temple',[(side*.080,frame_y,ez),(side*.121,-.060,ez+.006),(side*.139,.005,ez-.002)],.0019,metal,head)
    for j in range(13):
        x=side*(.105+.0032*j)
        strand('Wavy temple silver hair',[(x,.015,1.80),(x+side*.018,-.010,1.735),(x+side*.013,-.045,1.66),(x+side*.022,-.051,1.59),(x+side*.005,-.078,1.52+.009*sin(j))],.0034,hair_light if j%3 else hair,head,.15)
    # Subtle nasolabial and eye creases, integrated to the skin surface.
    for j in range(2):
        x1=side*(.069+.006*j);z1=1.698-.006*j
        strand('Age crease',[(x1,facial_y(x1,z1)-.0018,z1),(x1+side*.022,facial_y(x1+side*.022,z1-.009)-.0015,z1-.009)],.0016,ear_shade,head,.28)
    if not os.path.exists(reference_path):strand('Layered moustache',[(0,-.153,1.629),(side*.039,-.157,1.618),(side*.079,-.139,1.602),(side*.087,-.117,1.583)],.0105,hair_light,head,.28)
if not os.path.exists(reference_path):strand('Fine spectacles bridge',[(-.016,-.151,1.722),(0,-.158,1.733),(.016,-.151,1.722)],.002,metal,head)
if not os.path.exists(reference_path):strand('Relaxed mouth', [(-.038,facial_y(-.038,1.609)-.001,1.609),(0,facial_y(0,1.607)-.003,1.607),(.038,facial_y(.038,1.609)-.001,1.609)],.0034,lip,head,.75)
# Continuous asymmetrical beard volume with fine wavy surface grooves and tapered edges.
beard_rings=[(1.28,.010,.016,-.098),(1.33,.034,.036,-.115),(1.40,.083,.057,-.12),(1.46,.105,.069,-.111),(1.51,.121,.064,-.09),(1.55,.126,.046,-.06),(1.59,.102,.033,-.088),(1.607,.044,.018,-.11)]
v=[];faces=[];cols=64
for j,(z,rx,ry,cy) in enumerate(beard_rings):
    for i in range(cols):
        a=i*2*pi/cols;w=1+.042*sin(14*a+j*.9)+.023*sin(23*a-j*.5)
        v.append((rx*cos(a)*w+.009*sin(j*.7),cy+ry*sin(a)*w,z+.004*sin(a*7+j)))
for j in range(len(beard_rings)-1):
    for i in range(cols):
        k=j*cols+i;l=j*cols+(i+1)%cols;faces.append((k,l,l+cols,k+cols))
faces.extend([tuple(reversed(range(cols))),tuple(range((len(beard_rings)-1)*cols,len(v)))])
mesh=bpy.data.meshes.new('Sculpted beard');mesh.from_pydata(v,[],faces);mesh.update()
beard=bpy.data.objects.new('Sculpted beard',mesh);bpy.context.collection.objects.link(beard);finish(beard,'Sculpted beard',hair,head)
sub=beard.modifiers.new('Smooth beard volume','SUBSURF');sub.levels=1;sub.render_levels=1
if os.path.exists(reference_path):
    beard_mat=mat('Reference mapped silver beard detail',(.30,.28,.25),.90)
    nodes=beard_mat.node_tree.nodes;links=beard_mat.node_tree.links
    tx=nodes.new('ShaderNodeTexImage');tx.image=face_ref
    links.new(tx.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    links.new(tx.outputs['Color'],nodes.get('Principled BSDF').inputs['Emission Color']);nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.08
    beard.data.materials.clear();beard.data.materials.append(beard_mat)
    beard_uv=beard.data.uv_layers.new(name='Reference beard projection')
    for poly in beard.data.polygons:
        for i in poly.loop_indices:
            x,y,z=beard.data.vertices[beard.data.loops[i].vertex_index].co
            px=565+290*x
            py=float(np.interp(z,[1.28,1.33,1.40,1.46,1.51,1.55,1.59,1.611],[506,495,480,458,439,419,406,398]))
            beard_uv.data[i].uv=(px/1152,1-py/1536)
for i in range(0,41,2):
    u=(i-20)/20;x=u*.113;endz=1.31+.092*abs(u)+.033*sin(i*1.9)
    phase=i*1.21;w=.014+.005*(i%3)
    pts=[(x,-.116-.035*(1-abs(u)),1.584),(x+.007*sin(phase),-.154-.025*(1-abs(u)),1.52),(x*.90+w*sin(phase+2),-.175-.019*(1-abs(u)),1.46),(x*.72+w*sin(phase+4),-.167-.024*(1-abs(u)),1.405),(x*.37+w*sin(phase+6),-.141,endz+.026),(x*.26+w*.6*cos(phase),-.11,endz)]
    strand('Flowing beard lock',pts,.0026+.0004*(i%4),hair if i%3==0 else hair_light,head,.13)
for side in [-1,1]:
    for j in range(5):
        x=side*(.030+j*.009)
        strand('Moustache fine taper',[(side*.011,-.161,1.635),(x,-.175,1.625+.003*cos(j)),(x+side*.028,-.138,1.605-j*.002)],.0018,hair_light,head,.10)
# Small bronze bead and crystal talisman caught in the beard.
ell('Beard bead',(.039,-.181,1.418),(.012,.008,.015),brass,head,16,10)
ell('Beard crystal charm',(.035,-.175,1.382),(.011,.009,.023),gem,head,16,10)
# Asymmetric felt brim and a smaller bent hat with irregular fabric folds.
hat=garment('Broad weathered patched witch hat',[(1.822,.15,.13,0),(1.84,.33,.249,0),(1.85,.379,.273,.006),(1.87,.371,.266,.003),(1.886,.164,.145,0),(1.945,.162,.137,0),(2.035,.137,.116,.017),(2.13,.092,.084,.049),(2.21,.061,.059,.095),(2.26,.043,.039,.147),(2.26,.030,.027,.193),(2.21,.006,.006,.236)],mantle,head,.13)
for m in [cloth,olive,wine,tan]:hat.data.materials.append(m)
for poly in hat.data.polygons:
    row,col=divmod(poly.index,56)
    if row>=5:
        if row>=9:poly.material_index=4
        elif row>=7 and 2<col<30:poly.material_index=3
        elif row>=6 and 28<col<44:poly.material_index=2
        elif 5<=row<=7 and 9<col<20:poly.material_index=1
        else:poly.material_index=4
strand('Wide stitched brim binding',[(.37*cos(a*2*pi/48),.269*sin(a*2*pi/48),1.85+.014*sin(a*2*pi/12)) for a in range(49)],.009,leather,head)
strand('Weathered hat leather band',[(.164*cos(a*2*pi/40),.139*sin(a*2*pi/40),1.925) for a in range(41)],.021,leather,head)
for j in range(19):
    a=j*2*pi/19
    strand('Hat band stitch',[(.166*cos(a),.141*sin(a),1.918),(.167*cos(a+.024),.142*sin(a+.024),1.93)],.0025,stitch,head)
for j in range(11):
    t=j/10;z=1.97+.19*t;x=-.055+.065*t;y=-.131+.052*t
    strand('Hand-sewn hat patch seam',[(x-.007,y,z),(x+.007,y,z+.004)],.0024,stitch,head)
# Brass astrolabe emblem with spokes, and a pair of solid patterned feathers.
for radius in [.036,.024]:
    strand('Hat astrolabe emblem',[(.083+radius*cos(a*2*pi/30),-.146,1.949+radius*sin(a*2*pi/30)) for a in range(31)],.0035,brass,head)
for a in range(5):
    t=a*2*pi/5;strand('Hat astrolabe spoke',[(.083,-.15,1.949),(.083+.036*cos(t),-.15,1.949+.036*sin(t))],.0025,brass,head)
def feather(name,base,tip,width):
    direction=Vector(tip)-Vector(base);perp=Vector((direction.z,0,-direction.x)).normalized()
    vs=[];fs=[]
    for i in range(15):
        t=i/14;center=Vector(base)+direction*t+Vector((.008*sin(t*pi),.008*sin(t*pi),0));w=width*sin(t*pi)**.75
        for sign in [-1,0,1]:vs.append(tuple(center+sign*w*perp))
        if i:
            k=(i-1)*3;fs.extend([(k,k+1,k+4,k+3),(k+1,k+2,k+5,k+4)])
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);finish(o,name,tan,head)
    o.data.materials.append(wood)
    for poly in o.data.polygons:
        if (poly.index//2)%4==2:poly.material_index=1
    solid=o.modifiers.new('Feather thickness','SOLIDIFY');solid.thickness=.0025
    strand('Feather quill',[base,tuple(Vector(base)+direction*.5),tip],.0028,stitch,head,.08)
feather('Striped long feather',(.125,-.022,1.93),(.367,-.005,2.185),.026)
feather('Striped side feather',(.137,.012,1.93),(.378,.034,2.075),.022)
# Folded parchment tucked into the brim.
box('Hat pocket note',(-.09,-.137,1.987),(.068,.016,.107),paper,head).rotation_euler.y=.25
# Articulated arm hierarchy: overlapping cloth at the elbow keeps bends natural.
arms={}
for side,label in [(1,'Casting'),(-1,'Staff')]:
    shoulder=(side*.225,-.004,1.421);elbow=(side*.303,-.025,1.15);wrist=(side*.322,-.20,1.04)
    upper=joint(label+'Shoulder',shoulder,torso);lower=joint(label+'Elbow',elbow,upper);hand=joint(label+'Wrist',wrist,lower)
    ell(label+' soft overlapping shoulder', (side*.226,-.012,1.39),(.112,.107,.116),olive,upper,24,16)
    sleeve(label+' upper sleeve',[shoulder,(side*.27,-.015,1.33),(side*.29,-.019,1.24),elbow,(side*.304,-.04,1.13)],[.108,.109,.097,.088,.090],olive,upper)
    sleeve(label+' draped forearm',[(side*.303,-.02,1.17),elbow,(side*.31,-.10,1.09),(side*.32,-.17,1.055),wrist],[.086,.092,.083,.086,.090],olive,lower)
    sleeve(label+' wine cuff',[(side*.32,-.157,1.062),(side*.322,-.191,1.043),(side*.322,-.205,1.037)],[.083,.095,.092],wine,lower)
    for o in [o for o in bpy.data.objects if o.name==label+' wine cuff']:
        solid=o.modifiers.new('Folded cuff thickness','SOLIDIFY');solid.thickness=.013
    # Adult-proportioned palm, distinct knuckles, articulated-length fingers and an opposable thumb.
    ell(label+' wrist',(side*.322,-.201,1.043),(.037,.038,.045),skin,hand)
    if label=='Casting':
        palm=ell('Casting open palm',(side*.322,-.248,1.017),(.054,.057,.032),skin,hand,40,24)
        for v in palm.data.vertices:
            if v.co.y<-.1:v.co.x*=.93+.07*(v.co.y+1)
        lengths=[.078,.102,.094,.066]
        for j,length in enumerate(lengths):
            x=side*.322+(j-1.5)*.024
            fan=(j-1.5)*.014
            pts=[(x,-.277,1.007),(x+fan*.32,-.302,1.002),(x+fan*.7,-.277-length*.7,.988),(x+fan,-.277-length,.968+.012*abs(j-1))]
            strand('Casting finger '+str(j+1),pts,.0117 if j<3 else .0095,skin,hand,.66)
        strand('Casting opposable thumb',[(side*.277,-.234,1.021),(side*.256,-.255,1.018),(side*.249,-.282,1.005),(side*.255,-.30,.998)],.014,skin,hand,.62)
    else:
        ell('Staff gripping palm',(-.302,-.223,1.036),(.040,.034,.057),skin,hand,40,24)
        for j in range(4):
            z=1.081-j*.025
            strand('Staff wrapped finger '+str(j+1),[(-.300,-.247,z),(-.325,-.282,z-.003),(-.358,-.284,z-.009),(-.372,-.251,z-.013),(-.348,-.231,z-.012)],.0118 if j<3 else .0097,skin,hand,.66)
        strand('Staff opposable thumb',[(-.286,-.231,1.095),(-.304,-.258,1.102),(-.334,-.282,1.088),(-.350,-.278,1.073)],.014,skin,hand,.64)
    arms[label]=(upper,lower,hand)
staff_hand=arms['Staff'][2]
# Staff is attached to the wrist. Its named tip socket drives the browser's spell burst.
staff_points=[(-.346,-.253,.075),(-.335,-.253,.69),(-.335,-.253,1.045),(-.382,-.245,1.65),(-.347,-.24,1.96),(-.43,-.23,2.19)]
strand('Knotted wooden staff',staff_points,.030,wood,staff_hand,.73)
# Faceted magical crystal enclosed by asymmetrical wooden roots and brass rings.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(-.43,-.23,2.23));crystal=bpy.context.object;crystal.scale=(.054,.053,.103);finish(crystal,'Faceted amethyst focus',gem,staff_hand,False)
for side in [-1,1]:
    strand('Twisting staff crown branch',[(-.347,-.24,1.96),(-.4+side*.045,-.23+side*.022,2.07),(-.43+side*.076,-.23-side*.04,2.20),(-.43+side*.040,-.23,2.31),(-.43,-.23,2.37)],.015,wood,staff_hand,.22)
for j in range(3):
    tilt=(j-1)*.84
    ring=[]
    for k in range(41):
        a=k*2*pi/40
        ring.append((-.43+.075*cos(a),-.23+.071*sin(a)*cos(tilt),2.23+.082*sin(a)*sin(tilt)))
    strand('Orbital bronze crystal ring',ring,.0048,brass,staff_hand)
for side in [-1,1]:
    pts=[]
    for k in range(22):
        t=k/21;z=1.12+t*.86;angle=t*2*pi*1.6+(0 if side>0 else pi)
        x=float(np.interp(z,[1.045,1.65,1.96],[-.335,-.382,-.347]))
        pts.append((x+.024*cos(angle),-.245+.025*sin(angle),z))
    strand('Intertwined wood grain root',pts,.0095,wood,staff_hand,.55)
strand('Bound leather grip',[(-.335+.034*cos(a*2*pi/30),-.253+.034*sin(a*2*pi/30),.96+a*.0045) for a in range(31)],.006,leather,staff_hand)
joint('SpellFocus',(-.43,-.23,2.23),staff_hand)
# Projected dialogue uses a stable anchor that follows the animated head, above the hat.
joint('SpeechAnchor',(0,0,2.48),head)
# One 4.5-second cast/recover cycle. Joint rotations are exported as real glTF animation channels.
scene=bpy.context.scene;scene.render.fps=30;scene.frame_start=1;scene.frame_end=136
cast_shoulder,cast_elbow,cast_wrist=arms['Casting']
staff_shoulder,staff_elbow,staff_wrist=arms['Staff']
def key(o,frame,rotation):
    o.rotation_mode='XYZ';o.rotation_euler=rotation;o.keyframe_insert(data_path='rotation_euler',frame=frame,group=o.name)
poses=[
    # frame, torso, head, free shoulder, free elbow, free wrist, staff shoulder, staff elbow, staff wrist
    (1, (0,0,0),(.03,.02,.05),(-.04,0,-.05),(-.08,0,0),(0,0,0),(0,0,.03),(0,0,0),(0,0,0)),
    (22,(.035,-.025,.035),(-.02,.04,-.04),(-.28,.04,-.15),(-.35,0,.05),(-.12,0,.03),(-.08,0,.04),(-.10,0,0),(.26,0,-.03)),
    (39,(.07,-.04,.05),(-.04,.02,-.05),(-.65,.03,-.21),(-.73,.02,.05),(-.17,.08,.08),(-.19,.02,.04),(-.22,0,-.04),(.78,-.03,.04)),
    (50,(.105,-.04,.08),(-.07,.01,-.07),(-.93,.06,-.13),(-.44,0,-.02),(.12,.03,.03),(-.25,.04,.03),(-.21,0,-.03),(1.0,-.04,.04)),
    (60,(.04,.015,.025),(-.015,.02,-.03),(-.76,.03,-.14),(-.48,0,.02),(.04,.04,.05),(-.14,.02,.03),(-.15,0,-.02),(.55,0,.03)),
    (83,(-.025,.025,-.035),(.09,.04,.10),(-.19,0,-.12),(-.19,.01,.04),(.02,0,0),(.01,0,.03),(-.02,0,0),(.07,0,0)),
    (106,(0,.02,-.025),(.06,-.035,.13),(-.08,-.03,-.13),(-.16,0,.02),(0,.03,0),(0,0,.03),(0,0,0),(0,0,0)),
    (136,(0,0,0),(.03,.02,.05),(-.04,0,-.05),(-.08,0,0),(0,0,0),(0,0,.03),(0,0,0),(0,0,0))
]
for pose in poses:
    frame,*rotations=pose
    for obj,rotation in zip((torso,head,cast_shoulder,cast_elbow,cast_wrist,staff_shoulder,staff_elbow,staff_wrist),rotations):key(obj,frame,rotation)
for obj in (torso,head,cast_shoulder,cast_elbow,cast_wrist,staff_shoulder,staff_elbow,staff_wrist):
    action=obj.animation_data.action;action.name='Portal attempt '+obj.name
    for fc in action.fcurves:
        for kp in fc.keyframe_points:kp.interpolation='BEZIER';kp.handle_left_type='AUTO_CLAMPED';kp.handle_right_type='AUTO_CLAMPED'
scene.frame_set(1)
root.scale.x=1.10
root.scale.y=1.055
bpy.ops.wm.save_as_mainfile(filepath=out+'/wizard.blend')
bpy.ops.export_scene.gltf(filepath=out+'/wizard.glb',export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='SCENE',export_frame_range=True)
import sys
if '--runtime-only' not in sys.argv:
    # Render the spell-casting pose, not a rigid frontal rest pose.
    scene.frame_set(22)
    def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(1.1,-7,2.6));cam=bpy.context.object;aim(cam,(0,0,1.22));cam.data.type='ORTHO';cam.data.ortho_scale=2.9;scene.camera=cam
    for loc,power,color,size in [((-3,-4,5),700,(1,.85,.72),3),((3,1,4),460,(.65,.77,1),3),((.2,-4,2.1),165,(1,.90,.77),2.5)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1.4))
    scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
    scene.render.resolution_x=768;scene.render.resolution_y=960;scene.render.resolution_percentage=100
    scene.render.filepath=out+'/wizard.png';bpy.ops.render.render(write_still=True)

