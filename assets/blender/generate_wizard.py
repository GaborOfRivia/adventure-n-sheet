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
hair=mat('Silver hair',(.29,.275,.25))
hair_light=mat('Pale silver hair',(.48,.45,.41))
leather=mat('Old leather',(.12,.065,.035))
wood=mat('Twisted oak',(.19,.09,.04))
gem=mat('Amethyst',(.35,.07,.7),.2,.25)
# Exportable woven wool PBR maps. The close-grained weave gives a miniature textile surface.
n=256
rng=np.random.default_rng(126)
y,x=np.mgrid[0:n,0:n]/n
weave=.5+.065*np.sin(x*2*pi*40)+.055*np.sin(y*2*pi*40)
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
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.25
    links.new(tex.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],p.inputs['Normal'])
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
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=9;c.bevel_depth=r;c.bevel_resolution=2;c.use_fill_caps=True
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
    boot=ell('Worn leather boot',(xf,yf-.07,.095),(.092,.16,.085),leather,root)
    boot.rotation_euler.z=side*.12
    ell('Rounded boot sole',(xf,yf-.08,.037),(.091,.149,.023),leather,root)
garment('Open outer robe',[(.11,.29,.26,0),(.30,.30,.24,0),(.51,.28,.22,.025),(.74,.25,.19,.015),(.93,.21,.17,0),(1.05,.205,.15,0)],cloth,root,.105,True)
garment('Fitted torso tunic',[(.95,.205,.155,0),(1.10,.197,.145,0),(1.26,.23,.17,0),(1.39,.26,.165,0),(1.46,.21,.14,0),(1.51,.10,.095,0)],cloth,torso,.035)
garment('Tailored shoulder cape',[(1.27,.295,.205,0),(1.37,.30,.18,0),(1.47,.245,.15,0),(1.53,.125,.11,0)],mantle,torso,.075)
for z,r,sy in [(1.02,.205,.75),(1.28,.294,.69)]:
    strand('Subtle embroidered border',[(r*cos(a*2*pi/36),r*sy*sin(a*2*pi/36),z) for a in range(37)],.008,trim,torso)
strand('Leather belt',[(.213*cos(a*2*pi/40),.158*sin(a*2*pi/40),1.01) for a in range(41)],.027,leather,root)
box('Belt buckle',(0,-.17,1.01),(.073,.035,.065),trim,root)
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
    ell('Inset eye',(ex,ey,ez),(.024,.012,.012),eye_white,head)
    ell('Iris',(ex,ey-.0115,ez),(.007,.0022,.008),iris,head)
    ell('Pupil',(ex,ey-.0135,ez),(.0032,.0012,.0048),dark,head)
    for lid in [-1,1]:
        strand('Upper eyelid' if lid>0 else 'Lower eyelid',[(ex-.025,facial_y(ex-.025,ez),ez),(ex-.012,ey-.013,ez+lid*.008),(ex,ey-.015,ez+lid*.010),(ex+.014,ey-.012,ez+lid*.007),(ex+.025,facial_y(ex+.025,ez),ez)],.0033 if lid>0 else .0027,skin,head,.75)
    for j in range(8):
        x=side*(.022+j*.007);z=1.754+.007*sin(j/7*pi)
        strand('Individual brow hair',[(x,facial_y(x,z)-.002,z),(x+side*.007,facial_y(x,z)-.004,z+.005)],.0018,hair,head,.3)
    # Smaller, thin oval frames sit in front of the eyes rather than dominating the face.
    frame_y=-.144
    strand('Thin oval spectacles',[(ex+.032*cos(a*2*pi/36),frame_y,ez+.021*sin(a*2*pi/36)) for a in range(37)],.002,metal,head)
    strand('Glasses temple',[(side*.080,frame_y,ez),(side*.121,-.060,ez+.006),(side*.139,.005,ez-.002)],.0019,metal,head)
    for j in range(7):
        x=side*(.11+.003*j)
        strand('Temple hair',[(x,.015,1.79),(x+side*.012,-.018,1.71),(x*.9,-.055,1.602)],.004,hair_light,head,.22)
    # Subtle nasolabial and eye creases, integrated to the skin surface.
    for j in range(2):
        x1=side*(.069+.006*j);z1=1.698-.006*j
        strand('Age crease',[(x1,facial_y(x1,z1)-.0018,z1),(x1+side*.022,facial_y(x1+side*.022,z1-.009)-.0015,z1-.009)],.0016,ear_shade,head,.28)
    strand('Layered moustache',[(0,-.153,1.629),(side*.039,-.157,1.618),(side*.079,-.139,1.602),(side*.087,-.117,1.583)],.0105,hair_light,head,.28)
strand('Fine spectacles bridge',[(-.016,-.144,1.722),(0,-.156,1.733),(.016,-.144,1.722)],.002,metal,head)
strand('Relaxed mouth', [(-.038,facial_y(-.038,1.609)-.001,1.609),(0,facial_y(0,1.607)-.003,1.607),(.038,facial_y(.038,1.609)-.001,1.609)],.0034,lip,head,.75)
# Continuous asymmetrical beard volume with fine wavy surface grooves and tapered edges.
beard_rings=[(1.335,.016,.018,-.095),(1.363,.045,.039,-.112),(1.41,.077,.060,-.114),(1.46,.092,.065,-.111),(1.51,.111,.056,-.092),(1.55,.120,.042,-.067),(1.59,.094,.035,-.09),(1.611,.051,.021,-.11)]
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
beard=bpy.data.objects.new('Sculpted beard',mesh);bpy.context.collection.objects.link(beard);finish(beard,'Sculpted beard',hair_light,head)
sub=beard.modifiers.new('Smooth beard volume','SUBSURF');sub.levels=1;sub.render_levels=1
for i in range(35):
    u=(i-17)/17;x=u*.099;endz=1.355+.072*abs(u)+.016*sin(i*1.9)
    y=-.119-.023*(1-abs(u))
    strand('Fine beard surface strand',[(x,y,1.587),(x*.99+.004*sin(i),-.149-.022*(1-abs(u)),1.52),(x*.64+.008*cos(i),-.158-.016*(1-abs(u)),1.44),(x*.28+.008*sin(i*2),-.122,endz)],.0037+.001*(i%3),hair if i%5==0 else hair_light,head,.12)
# Asymmetric felt brim and a smaller bent hat with irregular fabric folds.
garment('Soft bent felt hat',[(1.828,.14,.123,0),(1.846,.30,.242,0),(1.861,.325,.258,.007),(1.874,.155,.14,0),(1.94,.152,.135,0),(2.08,.126,.112,.025),(2.22,.075,.069,.075),(2.33,.034,.033,.13),(2.37,.003,.003,.19)],cloth,head,.06)
strand('Weathered hat leather band',[(.153*cos(a*2*pi/40),.133*sin(a*2*pi/40),1.935) for a in range(41)],.012,leather,head)
strand('Feather stem',[(.145,.015,1.94),(.25,.03,2.06),(.29,.041,2.24)],.005,trim,head,.35)
for j in range(11):
    t=j/11;x=.15+.14*t;z=1.96+.27*t
    for side in [-1,1]:
        strand('Feather barb',[(x,.03,z),(x+side*.047*sin(pi*t),.03,z+.04)],.003,hair_light,head,.2)
# Articulated arm hierarchy: overlapping cloth at the elbow keeps bends natural.
arms={}
for side,label in [(1,'Casting'),(-1,'Staff')]:
    shoulder=(side*.225,-.004,1.421);elbow=(side*.303,-.025,1.15);wrist=(side*.322,-.20,1.04)
    upper=joint(label+'Shoulder',shoulder,torso);lower=joint(label+'Elbow',elbow,upper);hand=joint(label+'Wrist',wrist,lower)
    sleeve(label+' upper sleeve',[shoulder,(side*.27,-.015,1.33),(side*.29,-.019,1.24),elbow,(side*.304,-.04,1.13)],[.103,.106,.094,.084,.085],cloth,upper)
    sleeve(label+' draped forearm',[(side*.303,-.02,1.17),elbow,(side*.31,-.10,1.09),(side*.32,-.17,1.055),wrist],[.081,.087,.081,.072,.061],cloth,lower)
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
ell('Amethyst focus',(-.43,-.23,2.23),(.054,.055,.095),gem,staff_hand)
for side in [-1,1]:
    strand('Staff crown branch',[(-.347,-.24,1.96),(-.40+side*.055,-.23,2.07),(-.43+side*.063,-.23,2.22),(-.43+side*.028,-.23,2.29)],.016,wood,staff_hand,.45)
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
bpy.ops.wm.save_as_mainfile(filepath=out+'/wizard.blend')
bpy.ops.export_scene.gltf(filepath=out+'/wizard.glb',export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='SCENE',export_frame_range=True)
import sys
if '--runtime-only' not in sys.argv:
    # Render the spell-casting pose, not a rigid frontal rest pose.
    scene.frame_set(50)
    def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(3,-7,3));cam=bpy.context.object;aim(cam,(0,0,1.22));cam.data.type='ORTHO';cam.data.ortho_scale=2.9;scene.camera=cam
    for loc,power,color,size in [((-3,-4,5),550,(1,.82,.67),3),((3,1,4),460,(.65,.77,1),3)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1.4))
    scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
    scene.render.resolution_x=800;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
    scene.render.filepath=out+'/wizard.png';bpy.ops.render.render(write_still=True)
