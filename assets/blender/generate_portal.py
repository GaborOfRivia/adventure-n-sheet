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
moss=material('Moss',(.09,.16,.045),.96)
def block(name,loc,scale,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.y=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Weathered edges','BEVEL');b.width=.065;b.segments=3
    bpy.ops.object.modifier_apply(modifier=b.name)
    s=o.modifiers.new('Stone subdivision','SUBSURF');s.subdivision_type='SIMPLE';s.levels=3
    bpy.ops.object.modifier_apply(modifier=s.name)
    tex=bpy.data.textures.new(name+' erosion',type='CLOUDS');tex.noise_scale=.19
    d=o.modifiers.new('Erosion','DISPLACE');d.texture=tex;d.strength=.075;d.mid_level=.5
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
    block('Arch voussoir',(1.65*cos(a),0,2.4+1.65*sin(a)),(.60,.82,.49),-a)
for j in range(12):
    x=random.uniform(-2.8,2.8)
    block('Fallen stone',(x,random.uniform(-.9,.9),.12),(random.uniform(.16,.45),.35,.24),random.uniform(-.3,.3))
for side in [-1,1]:
    for j in range(18):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(side*random.uniform(1.43,1.94),-.40,random.uniform(.05,1.5)))
        o=bpy.context.object;o.name='Moss patch';o.scale=(random.uniform(.08,.2),.035,random.uniform(.08,.19));o.data.materials.append(moss)
# Save and export only model objects before preview setup.
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out+'/portal.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out+'/portal.glb'),export_format='GLB',export_yup=True)
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(6,-11,5.4));cam=bpy.context.object;aim(cam,(0,0,2));bpy.context.scene.camera=cam
for loc,power,color,size in [((-4,-5,7),1800,(.65,.78,1),5),((4,2,5),1100,(.8,.65,1),4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,2))
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.resolution_x=900;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.filepath=os.path.abspath(out+'/portal.png');bpy.ops.render.render(write_still=True)
