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
# Preview-only ground plane.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.04))
bpy.context.object.data.materials.append(material('Preview ground',(.055,.065,.045),.95))
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(6,-11,5.4));cam=bpy.context.object;aim(cam,(0,0,2));bpy.context.scene.camera=cam
for loc,power,color,size in [((-4,-5,7),1800,(.65,.78,1),5),((4,2,5),1100,(.8,.65,1),4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,2))
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.resolution_x=900;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.filepath=os.path.abspath(out+'/portal.png');bpy.ops.render.render(write_still=True)
