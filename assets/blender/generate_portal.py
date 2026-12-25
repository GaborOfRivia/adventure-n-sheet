import bpy, math, random, os
from mathutils import Vector
from math import sin, cos, pi
random.seed(42)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
out=os.environ.get('ASSET_OUTPUT','build/assets')
os.makedirs(out,exist_ok=True)
def material(name,color,roughness):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=roughness
    return m
stones=[material('Limestone %d'%i,(.18+i*.025,.17+i*.022,.15+i*.02),.91) for i in range(5)]
# Generate portable PBR image textures, shared by all masonry.
import numpy as np
rng=np.random.default_rng(42)
n=512
def noise_grid(k):
    grid=rng.random((k,k))
    x=np.arange(n)*k/n
    i=x.astype(int); f=x-i
    f=f*f*(3-2*f)
    a=grid[i[:,None],i[None,:]];b=grid[i[:,None],(i+1)[None,:]%k]
    c=grid[(i+1)[:,None]%k,i[None,:]];d=grid[(i+1)[:,None]%k,(i+1)[None,:]%k]
    return (a*(1-f[None,:])+b*f[None,:])*(1-f[:,None])+(c*(1-f[None,:])+d*f[None,:])*f[:,None]
height=.5*noise_grid(8)+.3*noise_grid(32)+.2*noise_grid(128)
def image(name,rgb,noncolor=False):
    im=bpy.data.images.new(name,width=n,height=n,alpha=True)
    if noncolor:im.colorspace_settings.name='Non-Color'
    rgba=np.ones((n,n,4),dtype=np.float32);rgba[:,:,:3]=rgb
    im.pixels.foreach_set(rgba.ravel());im.update();im.pack()
    return im
albedo=image('Weathered limestone',np.clip(height[:,:,None]*np.array([.32,.30,.26])+np.array([.12,.115,.10]),0,1))
dy,dx=np.gradient(height);normal=np.stack([-dx*8,-dy*8,np.ones_like(height)],axis=-1)
normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
normal_image=image('Limestone normal',normal*.5+.5,True)
for m in stones:
    nodes=m.node_tree.nodes;links=m.node_tree.links;p=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexImage');tex.image=albedo;links.new(tex.outputs['Color'],p.inputs['Base Color'])
    tex=nodes.new('ShaderNodeTexImage');tex.image=normal_image
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.65
    links.new(tex.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],p.inputs['Normal'])
moss=material('Moss',(.09,.16,.045),.96)
def block(name,loc,scale,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.y=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Weathered edges','BEVEL');b.width=random.uniform(.035,.085);b.segments=3
    bpy.ops.object.modifier_apply(modifier=b.name)
    s=o.modifiers.new('Stone subdivision','SUBSURF');s.subdivision_type='SIMPLE';s.levels=3
    bpy.ops.object.modifier_apply(modifier=s.name)
    tex=bpy.data.textures.new(name+' erosion',type='CLOUDS');tex.noise_scale=.19
    d=o.modifiers.new('Erosion','DISPLACE');d.texture=tex;d.strength=random.uniform(.055,.13);d.mid_level=.5
    bpy.ops.object.modifier_apply(modifier=d.name)
    o.data.materials.append(random.choice(stones))
    for p in o.data.polygons:p.use_smooth=True
    return o
# Blender Z-up; glTF exporter converts to Y-up. Front faces -Y.
for side in [-1,1]:
    for j in range(5):
        block('Pier', (side*1.65,0,.24+j*.48),(.64,.8,.47),random.uniform(-.045,.045))
for j in range(11):
    a=pi*j/10
    block('Arch voussoir',(1.65*cos(a),0,2.4+1.65*sin(a)),(.49,.82,.60),-a)
for side in [-1,1]:
    for z,w,h in [(.15,1.05,.30),(.40,.87,.19),(2.18,.92,.19),(2.38,1.02,.18)]:
        block('Carved moulding',(side*1.65,0,z),(w,1.02,h))
    for j in range(4):
        block('Weathered buttress',(side*2.15,.12,.25+j*.46),(.48,.72,.44),random.uniform(-.08,.08))
for j in range(12):
    x=random.uniform(-2.8,2.8)
    block('Fallen stone',(x,random.uniform(-.9,.9),.12),(random.uniform(.16,.45),.35,.24),random.uniform(-.3,.3))
for side in [-1,1]:
    for j in range(180):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=(side*random.uniform(1.43,1.94),-.40,random.uniform(.05,1.5)))
        o=bpy.context.object;o.name='Moss patch';o.scale=(random.uniform(.025,.065),.022,random.uniform(.025,.065));o.data.materials.append(moss)
# Fine branching ivy, converted to meshes for glTF.
leaf=material('Ivy leaves',(.055,.13,.025),.72)
stem=material('Ivy stems',(.085,.055,.025),.95)
for side in [-1,1]:
    points=[(side*(1.68+.17*sin(j*.7)),-.49,.18+j*.095) for j in range(36)]
    c=bpy.data.curves.new('Ivy vine','CURVE');c.dimensions='3D';c.bevel_depth=.018;c.bevel_resolution=2
    sp=c.splines.new('POLY');sp.points.add(len(points)-1)
    for p,co in zip(sp.points,points):p.co=(*co,1)
    ob=bpy.data.objects.new('Ivy vine',c);bpy.context.collection.objects.link(ob);c.materials.append(stem)
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
    verts=[];faces=[]
    for j,(x,y,z) in enumerate(points):
        for sign in [-1,1]:
            dx=sign*random.uniform(.07,.16);dz=random.uniform(.03,.11);i=len(verts)
            verts.extend([(x,y,z),(x+dx*.5,y-.035,z+dz+.045),(x+dx,y-.02,z+dz),(x+dx*.5,y-.04,z+dz-.045)])
            faces.append((i,i+1,i+2,i+3))
    mesh=bpy.data.meshes.new('Ivy foliage');mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new('Ivy foliage',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(leaf)
# Dark inlaid fictional glyphs on the front faces of the piers.
glyphmat=material('Ancient glyph inlay',(.045,.065,.08),.86)
glyphs=[[(0,0),(.07,.17),(.14,0),(.035,.07),(.105,.07)],[(0,0),(0,.17),(.14,.08),(0,0)],[(0,.17),(.14,.17),(.07,0),(.07,.17)]]
for side in [-1,1]:
    for j in range(3):
        c=bpy.data.curves.new('Ancient glyph','CURVE');c.dimensions='3D';c.bevel_depth=.012;c.bevel_resolution=1
        sp=c.splines.new('POLY');g=glyphs[j];sp.points.add(len(g)-1)
        for p,(x,z) in zip(sp.points,g):p.co=(side*1.65+x-.07,-.445,.75+j*.47+z,1)
        ob=bpy.data.objects.new('Ancient glyph',c);bpy.context.collection.objects.link(ob);c.materials.append(glyphmat)
        bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
# Save and export only model objects before preview setup.
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out+'/portal.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out+'/portal.glb'),export_format='GLB',export_yup=True)
# Separate reusable woodland environment, exported without the portal.
portal_objects=set(bpy.context.scene.objects)
soil=material('Forest earth',(.065,.049,.032),.98)
bark=material('Old oak bark',(.09,.065,.038),.96)
foliage=[material('Fern %d'%i,(.035+i*.018,.12+i*.025,.035),.85) for i in range(3)]
def tube(name,points,radii,mat,sides=10):
    verts=[];faces=[]
    for i,(p,r) in enumerate(zip(points,radii)):
        direction=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        q=direction.normalized().to_track_quat('Z','Y')
        for j in range(sides):
            a=2*pi*j/sides
            verts.append(tuple(Vector(p)+q@Vector((r*cos(a),r*sin(a),0))))
        if i:
            for j in range(sides):
                k=(i-1)*sides+j;l=(i-1)*sides+(j+1)%sides
                faces.append((k,l,l+sides,k+sides))
    faces.extend([tuple(reversed(range(sides))),tuple(range(len(verts)-sides,len(verts)))])
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
    return ob
# Uneven terrain with a clear approach to the gateway.
verts=[];faces=[];N=65
for j in range(N):
    for i in range(N):
        x=(i-32)*.4;y=(j-32)*.4
        z=-.05+.14*sin(x*1.1)*cos(y*.8)*min(1,abs(x)/4)
        verts.append((x,y,z))
for j in range(N-1):
    for i in range(N-1):
        k=j*N+i;faces.append((k,k+1,k+N+1,k+N))
mesh=bpy.data.meshes.new('Woodland terrain');mesh.from_pydata(verts,[],faces);mesh.update()
ob=bpy.data.objects.new('Woodland terrain',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(soil)
for side in [-1,1]:
    for j in range(5):
        x=side*random.uniform(4.2,9);y=random.uniform(-2,9);h=random.uniform(5,8);r=random.uniform(.25,.55)
        tube('Ancient trunk',[(x,y,0),(x+.15,y,.9),(x-.25,y+.2,h*.55),(x+.3,y,h)],[r*1.4,r,r*.65,.06],bark,14)
        for k in range(5):
            a=k*2*pi/5+random.uniform(-.3,.3)
            tube('Exposed root',[(x,y,.45),(x+cos(a)*.6,y+sin(a)*.6,.18),(x+cos(a)*1.5,y+sin(a)*1.5,.015)],[r*.5,r*.28,.025],bark)
            tube('Twisted branch',[(x,y,h*.55),(x+cos(a)*1.1,y+sin(a)*1.1,h*.75),(x+cos(a)*2,y+sin(a)*2,h*.9)],[r*.45,r*.22,.025],bark)
    for j in range(3):
        x=side*(3.4+j*.65)
        for k in range(random.randint(1,4)):
            block('Broken ruin wall',(x,2.1,.23+k*.46),(.62,.65,.44),random.uniform(-.08,.08))
# Layered canopy clusters: irregular low-poly foliage with varied tones.
canopy=[material('Canopy %d'%i,(.025+i*.009,.065+i*.018,.022+i*.004),.94) for i in range(4)]
for ob in list(bpy.context.scene.objects):
    if not ob.name.startswith('Twisted branch'):continue
    tip=Vector(ob.data.vertices[-1].co)
    for k in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=tip+Vector((random.uniform(-.65,.65),random.uniform(-.65,.65),random.uniform(-.15,.5))))
        crown=bpy.context.object;crown.name='Oak canopy cluster'
        crown.scale=(random.uniform(.65,1.3),random.uniform(.65,1.3),random.uniform(.35,.8))
        for v in crown.data.vertices:v.co*=random.uniform(.82,1.18)
        crown.data.materials.append(random.choice(canopy))
# Fern leaflets combined in one mesh per material.
for mat in foliage:
    verts=[];faces=[]
    for j in range(30):
        x=random.choice([-1,1])*random.uniform(2.7,9);y=random.uniform(-5,7)
        for k in range(7):
            a=k*2*pi/7;length=random.uniform(.35,.8)
            for l in range(1,9):
                t=l/9;d=length*t;z=.08+length*.65*sin(pi*t*.8)
                for side in [-1,1]:
                    w=.11*sin(pi*t)*side;idx=len(verts)
                    verts.extend([(x+d*cos(a),y+d*sin(a),z),(x+(d+.06)*cos(a)-w*sin(a),y+(d+.06)*sin(a)+w*cos(a),z+.025),(x+(d+.1)*cos(a),y+(d+.1)*sin(a),z)])
                    faces.append((idx,idx+1,idx+2))
    mesh=bpy.data.meshes.new('Fern foliage');mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new('Fern foliage',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT')
for ob in bpy.context.scene.objects:
    if ob not in portal_objects:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out+'/forest.glb'),export_format='GLB',export_yup=True,use_selection=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out+'/forest.blend'))
# Preview-only ground plane.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.3))
bpy.context.object.data.materials.append(material('Preview ground',(.055,.065,.045),.95))
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3,-12,4.5));cam=bpy.context.object;aim(cam,(0,0,2));bpy.context.scene.camera=cam
for loc,power,color,size in [((-4,-5,7),1800,(.65,.78,1),5),((4,2,5),1100,(.8,.65,1),4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,2))
# Preview-only moonlight and thin volumetric haze.
bpy.ops.object.light_add(type='SUN',location=(-4,3,9))
moon=bpy.context.object;moon.name='Moonlight';moon.data.energy=1.2;moon.data.color=(.55,.68,1);moon.data.angle=.045;aim(moon,(0,0,0))
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,4))
fog=bpy.context.object;fog.name='Preview atmospheric haze';fog.scale=(25,25,9)
fm=bpy.data.materials.new('Atmospheric haze');fm.use_nodes=True
nodes=fm.node_tree.nodes;nodes.clear()
volume=nodes.new('ShaderNodeVolumePrincipled');volume.inputs['Density'].default_value=.018;volume.inputs['Anisotropy'].default_value=.35
output=nodes.new('ShaderNodeOutputMaterial');fm.node_tree.links.new(volume.outputs['Volume'],output.inputs['Volume']);fog.data.materials.append(fm)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.resolution_x=900;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.filepath=os.path.abspath(out+'/portal.png');bpy.ops.render.render(write_still=True)
