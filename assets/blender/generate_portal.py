import bpy, math, random, os, sys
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
def block(name,loc,scale,rot=0,detail=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.y=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Weathered edges','BEVEL');b.width=random.uniform(.035,.085);b.segments=3
    bpy.ops.object.modifier_apply(modifier=b.name)
    s=o.modifiers.new('Stone subdivision','SUBSURF');s.subdivision_type='SIMPLE';s.levels=detail
    bpy.ops.object.modifier_apply(modifier=s.name)
    tex=bpy.data.textures.new(name+' erosion',type='CLOUDS');tex.noise_scale=.19
    d=o.modifiers.new('Erosion','DISPLACE');d.texture=tex;d.strength=random.uniform(.055,.13);d.mid_level=.5
    bpy.ops.object.modifier_apply(modifier=d.name)
    o.data.materials.append(random.choice(stones))
    for p in o.data.polygons:p.use_smooth=True
    return o
forest_only='--forest-only' in sys.argv
if not forest_only:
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
# Independent deterministic layout lets the forest be rebuilt without exporting the portal.
random.seed(2027)
def tile_noise(rows,cols):
    grid=rng.random((rows,cols))
    yy=np.arange(n)*rows/n;xx=np.arange(n)*cols/n
    iy=yy.astype(int);ix=xx.astype(int)
    fy=yy-iy;fx=xx-ix;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
    a=grid[iy[:,None],ix[None,:]];b=grid[iy[:,None],(ix[None,:]+1)%cols]
    c=grid[(iy[:,None]+1)%rows,ix[None,:]];d=grid[(iy[:,None]+1)%rows,(ix[None,:]+1)%cols]
    return (a*(1-fx[None,:])+b*fx[None,:])*(1-fy[:,None])+(c*(1-fx[None,:])+d*fx[None,:])*fy[:,None]
def textured(name,colors,relief,roughness,strength=.75):
    mat=material(name,tuple(colors.mean(axis=(0,1))),roughness)
    colorim=image(name+' base color',np.clip(colors,0,1))
    dy,dx=np.gradient(relief);normal=np.stack([-dx*9,-dy*9,np.ones_like(relief)],axis=-1)
    normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    normalim=image(name+' normal',normal*.5+.5,True)
    nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexImage');tex.image=colorim;links.new(tex.outputs['Color'],p.inputs['Base Color'])
    tex=nodes.new('ShaderNodeTexImage');tex.image=normalim
    norm=nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=strength
    links.new(tex.outputs['Color'],norm.inputs['Color']);links.new(norm.outputs['Normal'],p.inputs['Normal'])
    return mat
# Mottled earth, moss islands, fine grit and stone flecks, with tileable normal maps.
earth=.5*tile_noise(10,10)+.25*tile_noise(38,38)+.17*tile_noise(110,110)+.08*tile_noise(250,250)
moss_mask=np.clip((tile_noise(5,5)-.48)*1.75,0,.7)
earth_col=np.array([.055,.035,.021])+earth[:,:,None]*np.array([.13,.09,.055])
moss_col=np.array([.025,.045,.014])+earth[:,:,None]*np.array([.035,.10,.018])
soil=textured('Damp woodland earth',earth_col*(1-moss_mask[:,:,None])+moss_col*moss_mask[:,:,None],earth,.96,1.05)
# Long, uneven bark channels with fine fissures running along the trunk.
bark_h=.5*tile_noise(7,64)+.25*tile_noise(28,110)+.15*tile_noise(110,200)+.1*tile_noise(5,18)
bark_h+=.12*np.sin((np.arange(n)[None,:]/n*2*pi*28)+tile_noise(5,10)*3)
bark_color=np.array([.038,.023,.013])+np.clip(bark_h,0,1)[:,:,None]*np.array([.19,.13,.075])
bark=textured('Fissured old oak bark',bark_color,bark_h,.94,1.0)
foliage=[material('Fern %d'%i,(.018+i*.016,.085+i*.026,.017+i*.008),.85) for i in range(3)]
canopy=[material('Oak leaf %d'%i,(.018+i*.011,.055+i*.024,.012+i*.006),.89) for i in range(5)]
# UV-mapped, irregular, tapering branches. Smooth normals avoid polygonal silhouettes.
def tube(name,points,radii,mat,sides=16):
    # Catmull-Rom interpolation removes the abrupt elbows of the prototype trunks.
    source=[Vector(p) for p in points];smooth_points=[];smooth_radii=[]
    for i in range(len(source)-1):
        p0=source[max(0,i-1)];p1=source[i];p2=source[i+1];p3=source[min(len(source)-1,i+2)]
        for step in range(3):
            t=step/3
            p=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)
            smooth_points.append(p);smooth_radii.append(radii[i]*(1-t)+radii[i+1]*t)
    smooth_points.append(source[-1]);smooth_radii.append(radii[-1])
    points=smooth_points;radii=smooth_radii
    verts=[];faces=[];dist=[0];last_direction=None;frame_x=None;frame_y=None
    for i,(p,r) in enumerate(zip(points,radii)):
        if i:dist.append(dist[-1]+(Vector(p)-Vector(points[i-1])).length)
        direction=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        direction.normalize()
        if last_direction is None:
            reference=Vector((0,0,1)) if abs(direction.z)<.9 else Vector((0,1,0))
            frame_x=reference.cross(direction).normalized();frame_y=direction.cross(frame_x).normalized()
        else:
            turn=last_direction.rotation_difference(direction)
            frame_x=(turn@frame_x).normalized();frame_y=direction.cross(frame_x).normalized()
        last_direction=direction.copy()
        for j in range(sides):
            ang=2*pi*j/sides
            radius=r*(1+.09*sin(ang*5+i*.18)+.04*cos(ang*3-i*.11))
            verts.append(tuple(Vector(p)+frame_x*(radius*cos(ang))+frame_y*(radius*sin(ang))))
        if i:
            for j in range(sides):
                k=(i-1)*sides+j;l=(i-1)*sides+(j+1)%sides
                faces.append((k,l,l+sides,k+sides))
    faces.extend([tuple(reversed(range(sides))),tuple(range(len(verts)-sides,len(verts)))])
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    uv=mesh.uv_layers.new(name='Bark UV')
    for poly in mesh.polygons:
        if len(poly.vertices)==4 and poly.index<(len(points)-1)*sides:
            row,col=divmod(poly.index,sides)
            coords=[(col/sides,dist[row]/2),((col+1)/sides,dist[row]/2),((col+1)/sides,dist[row+1]/2),(col/sides,dist[row+1]/2)]
            for loop,co in zip(poly.loop_indices,coords):uv.data[loop].uv=co
        poly.use_smooth=True
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
    return ob
# Undulating ground extends behind the gateway instead of ending at an empty horizon.
verts=[];faces=[];N=97
def terrain_height(x,y):
    side=min(1,abs(x)/4)
    return -.055+side*(.14*sin(x*.93)*cos(y*.71)+.085*sin(y*1.6+x*.8))+.035*sin(x*2.4+y*.8)*cos(y*1.4)
for j in range(N):
    for i in range(N):
        x=(i-48)*.4;y=(j-48)*.4
        verts.append((x,y,terrain_height(x,y)))
for j in range(N-1):
    for i in range(N-1):
        k=j*N+i;faces.append((k,k+1,k+N+1,k+N))
mesh=bpy.data.meshes.new('Woodland terrain');mesh.from_pydata(verts,[],faces);mesh.update()
uv=mesh.uv_layers.new(name='Earth UV')
for poly in mesh.polygons:
    poly.use_smooth=True
    for loop in poly.loop_indices:
        x,y,_=verts[mesh.loops[loop].vertex_index]
        uv.data[loop].uv=(x/2.5,y/2.5)
ob=bpy.data.objects.new('Woodland terrain',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(soil)
# Batches of curved leaf cards build actual individual leaf silhouettes, not angular balls.
leaf_batches=[([],[]) for _ in canopy]
def leafy_crown(center,size,count):
    center=Vector(center)
    for k in range(count):
        z=random.uniform(-1,1);a=random.uniform(0,2*pi);r=math.sqrt(max(0,1-z*z))
        d=Vector((cos(a)*r,sin(a)*r,z))
        radial=random.uniform(.56,1.08)
        p=center+Vector((d.x*size.x,d.y*size.y,d.z*size.z))*radial
        along=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.45,.65)))
        if along.length<.05:along=Vector((1,0,0))
        along.normalize()
        cross=along.cross(d)
        if cross.length<.05:cross=along.cross(Vector((0,0,1)))
        if cross.length<.05:cross=Vector((0,1,0))
        cross.normalize()
        ln=random.uniform(.105,.235);wd=ln*random.uniform(.32,.54)
        # Seven vertices: tapered oak-like outline, and a raised central vein.
        vs,fs=leaf_batches[random.randrange(len(canopy))];i=len(vs)
        vs.extend([tuple(p-along*ln*.5),tuple(p-along*ln*.19+cross*wd*.83),tuple(p+along*ln*.22+cross*wd),tuple(p+along*ln*.58),tuple(p+along*ln*.22-cross*wd),tuple(p-along*ln*.19-cross*wd*.83),tuple(p+d*ln*.11)])
        fs.extend((i+j,i+(j+1)%6,i+6) for j in range(6))
# Many overlapping crowns and a second line of smaller distant trees close the skyline.
layout=[(-4.3,-1.7),(4.5,-1.1),(-6.3,1.7),(6.1,2.1),(-4.7,4.7),(4.8,5.2),(-8.1,5.9),(8.2,6.2),(-6.1,9.7),(6.1,10.2),(-2.9,10.4),(2.7,11.3),(0,14.4),(-10,12),(10,12),(-4.6,16.3),(-1.4,17.2),(1.6,16.8),(4.8,17.7)]
for number,(x,y) in enumerate(layout):
    distant=y>7
    h=random.uniform(6.7,9.4) if not distant else random.uniform(6.3,8.5)
    r=random.uniform(.42,.67) if not distant else random.uniform(.23,.39)
    base=terrain_height(x,y)
    trunk=[(x,y,base),(x+.11,y-.09,base+.6),(x-.14,y+.05,1.7),(x+.24,y+.19,h*.43),(x-.2,y+.3,h*.68),(x+.25,y+.24,h*.88),(x+.12,y,h)]
    tube('Ancient oak trunk',trunk,[r*1.55,r*1.12,r*.91,r*.66,r*.42,r*.19,.035],bark,24 if not distant else 16)
    for k in range(5 if not distant else 3):
        a=k*2*pi/5+random.uniform(-.4,.4)
        tube('Exposed root',[(x,y,base+.4),(x+cos(a)*.5,y+sin(a)*.5,base+.25),(x+cos(a)*1.0,y+sin(a)*1.0,base+.08),(x+cos(a)*1.7,y+sin(a)*1.7,base-.015)],[r*.5,r*.31,r*.15,.018],bark,12)
    for k in range(6 if not distant else 4):
        a=k*2*pi/6+random.uniform(-.35,.35)
        reach=random.uniform(1.6,2.7)
        z=h*random.uniform(.57,.74)
        tip=Vector((x+cos(a)*reach,y+sin(a)*reach,z+h*.23))
        tube('Curving oak bough',[(x,y,z),(x+cos(a)*reach*.34,y+sin(a)*reach*.34,z+.23),(x+cos(a)*reach*.68,y+sin(a)*reach*.68,z+.67),tip],[r*.41,r*.26,r*.115,.025],bark,14)
        for j in range(3):
            off=Vector((random.uniform(-.63,.63),random.uniform(-.63,.63),random.uniform(-.25,.44)))
            leafy_crown(tip+off,Vector((random.uniform(.7,1.22),random.uniform(.63,1.06),random.uniform(.45,.78))),95 if not distant else 55)
    leafy_crown(Vector((x,y,h)),Vector((1.15,1.08,.72)),160 if not distant else 85)
# Merge thousands of leaves by palette to reduce draw calls.
for mat,(verts,faces) in zip(canopy,leaf_batches):
    mesh=bpy.data.meshes.new('Layered oak foliage');mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new('Layered oak foliage',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
# Small broken masonry at the edges, with lower geometry cost than the hero portal.
for side in [-1,1]:
    for j in range(3):
        x=side*(3.4+j*.65)
        for k in range(random.randint(1,3)):
            block('Broken ruin wall',(x,2.1,.23+k*.46),(.62,.65,.44),random.uniform(-.08,.08),detail=1)
# Scattered low leaves and stones along the approach provide foreground scale.
litter=[material('Fallen woodland leaf %d'%i,(.078+i*.024,.043+i*.013,.015+i*.005),.98) for i in range(3)]
for mat in litter:
    vs=[];fs=[]
    for j in range(210):
        x=random.uniform(-8,8);y=random.uniform(-5,7);z=terrain_height(x,y)+.022
        ang=random.uniform(0,2*pi);ln=random.uniform(.055,.15)
        u=Vector((cos(ang),sin(ang),0))*ln;v=Vector((-sin(ang),cos(ang),0))*ln*.48;p=Vector((x,y,z));i=len(vs)
        vs.extend([tuple(p-u),tuple(p+v),tuple(p+u),tuple(p-v),tuple(p+Vector((0,0,.018)))])
        fs.extend([(i,i+1,i+4),(i+1,i+2,i+4),(i+2,i+3,i+4),(i+3,i,i+4)])
    mesh=bpy.data.meshes.new('Forest floor litter');mesh.from_pydata(vs,[],fs);mesh.update()
    ob=bpy.data.objects.new('Forest floor litter',mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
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
if '--runtime-only' not in sys.argv:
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
