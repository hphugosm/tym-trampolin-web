"""Original classroom robotics illustration. No kit or course materials reproduced.

blender -b --factory-startup -P art/robot.py -- /tmp/robot.png 1680 32
From tools/portfolio, export the result using the local sharp package:
node -e 'require("sharp")("/tmp/robot.png").webp({quality:94,effort:6,smartSubsample:true}).toFile("../../tym-trampolin-astro/src/assets/images/robot.webp")'
"""
import sys
from pathlib import Path
from math import sin, cos, pi, tau
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = int(args[2])
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.resolution_x = int(args[1])
scene.render.resolution_y = int(args[1]) * 3 // 4
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(Path(args[0]).resolve())
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.exposure = -.62
scene.world.color = (.6, .7, .95)
if not scene.world.node_tree: scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
bg.inputs[0].default_value = (.58, .69, 1, 1)
bg.inputs[1].default_value = .88

def material(color, rough=.42, metal=0, glow=0):
    m = bpy.data.materials.new(color)
    if not m.node_tree: m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    rgb = [(int(color[i:i+2],16)/255)**2.2 for i in [0,2,4]]
    b.inputs["Base Color"].default_value = (*rgb,1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = (*rgb,1)
        b.inputs["Emission Strength"].default_value = glow
    return m

chalk = material("fdf9ea")
blue = material("133fed",.31)
navy = material("122574")
ink = material("081431")
rubber = material("141e33",.7)
tread = material("24304a",.64)
orange = material("ff5014")
lit = material("ff601d",.35,0,1.5)
dark = material("182445",.32)
metal = material("dce5ef",.25,.78)
steel = material("9aaaca",.35,.67)
brass = material("f59b27",.27,.45)
sky = material("679bfc")
paper = material("dce8f8",.86)
ruling = material("adc5e7")

def finish(at, mat, rot, bevel):
    obj = bpy.context.object
    obj.location = at
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if bevel:
        edge = obj.modifiers.new("Edge", "BEVEL")
        edge.width, edge.segments = bevel, 4
        edge.harden_normals = True
        obj.modifiers.new("Panels", "WEIGHTED_NORMAL")
    return obj

def box(at, size, mat, bevel=0, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    for v in obj.data.vertices:
        for i in range(3): v.co[i] *= size[i]
    return finish(at, mat, rot, bevel)

def disk(at, r, depth, mat, rot=(0,0,0), bevel=.006, sides=56):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=r, depth=depth)
    return finish(at, mat, rot, bevel)

def wire(points, r, mat):
    data = bpy.data.curves.new("Wire","CURVE")
    data.dimensions = "3D"
    data.bevel_depth, data.bevel_resolution = r, 4
    path = data.splines.new("BEZIER")
    path.bezier_points.add(len(points)-1)
    for p,point in zip(path.bezier_points, points):
        p.co = point
        p.handle_left_type = p.handle_right_type = "AUTO"
    obj = bpy.data.objects.new("Wire", data)
    scene.collection.objects.link(obj)
    data.materials.append(mat)

def screw(at, r=.055):
    x,y,z = at
    disk(at,r,.035,metal,bevel=.009)
    disk((x,y,z+.017),r*.48,.004,ink,bevel=0,sides=6)

# Ruler grid, line-following course and margin ticks.
box((0,0,-.08),(28,28,.16),paper)
for i in range(-10,11):
    for sign in [0,1]:
        box((i*.75*sign, i*.75*(1-sign),.0004),(.008 if sign else 20,20 if sign else .008,.0006),ruling)
wire([(-7,-3.3,-.094),(-2.2,-3.3,-.094),(-.49,-2.62,-.094),(0,-1.21,-.094),
      (0,.5,-.094),(.7,1.93,-.094),(2.3,2.52,-.094),(7,2.52,-.094)],.149,navy)
for i in range(21):
    box((-3+i*.15,3,.003),(.018,.19 if i%5==0 else .09,.003),blue)
for x,y in [(-2.25,.75),(-2.25,-.75),(2.25,-.75),(1.5,1.5),(-.75,-2.25)]:
    for size in [(.035,.18,.01),(.18,.035,.01)]:
        box((x,y,.005),size,blue)

# Motor deck and floor sensors.
X, Y = (0,pi/2,0), (pi/2,0,0)
box((0,0,.61),(2.05,2.68,.22),blue,.078)
box((0,0,.72),(1.96,2.51,.06),navy,.028)
box((0,-.05,.788),(1.89,2.31,.102),blue,.035)
box((0,.93,.404),(.72,.57,.34),chalk,.07)
disk((0,1.005,.168),.17,.23,rubber,X,.025)
for s in [-1,1]:
    box((s*.62,-.08,.433),(.79,1.08,.47),orange,.063)
    disk((s*1.04,-.23,.655),.1,.4,metal,X)
    box((s*.37,-1.11,.374),(.37,.33,.31),navy,.046)
    disk((s*.37,-1.11,.19),.124,.07,ink)
    # Independent drive wheels and six-spoke hubs.
    x = 1.267*s
    disk((x,-.23,.655),.638,.39,rubber,X,.06,88)
    for i in range(40):
        a = i*tau/40
        box((x,-.23+.625*sin(a),.655+.625*cos(a)),(.399,.066,.059),tread,.013,(-a,0,0))
    disk((x+s*.19,-.23,.655),.47,.062,chalk,X,.024)
    disk((x+s*.218,-.23,.655),.35,.027,navy,X)
    for i in range(6):
        a = i*pi/3
        box((x+s*.232,-.23+.23*sin(a),.655+.23*cos(a)),(.064,.103,.293),chalk,.019,(-a,0,0))
    disk((x+s*.229,-.23,.655),.213,.095,orange,X,.024)
    disk((x+s*.281,-.23,.655),.102,.045,metal,X,.009,6)
    disk((x+s*.31,-.23,.655),.049,.021,ink,X,0,6)
    # Ranging module on the front edge.
    box((s*.439,-1.095,.944),(.26,.26,.34),metal,.024)
box((0,-1.216,1.126),(1.78,.149,.632),navy,.04)
box((0,-1.295,1.126),(1.69,.019,.563),blue,.008)
for s in [-1,1]:
    x = s*.415
    disk((x,-1.43,1.13),.241,.271,metal,Y,.019)
    disk((x,-1.572,1.13),.197,.025,dark,Y)
    for i in range(-4,5):
        for j in range(-4,5):
            if i*i+j*j < 19:
                disk((x+i*.04,-1.587,1.13+j*.04),.012,.003,steel,Y,0,8)
    for z in [.93,1.333]:
        disk((s*.754,-1.313,z),.039,.019,brass,Y)
box((0,-1.319,1.09),(.092,.066,.141),lit,.018)

# Driver board, stand-offs, display and pin headers.
for s in [-1,1]:
    for k in [-1,1]:
        disk((s*.78,k*.48+.105,.996),.062,.375,brass,sides=6)
        screw((s*.78,k*.48+.105,1.255))
        screw((s*.874,k*.98,.848),.062)
    for i in range(6):
        box((s*.838,-.614+i*.206,.857),(.11,.105,.034),brass,.009)
        box((s*.771,-.614+i*.206,.856),(.113,.023,.013),sky)
box((0,.105,1.194),(1.77,1.26,.092),chalk,.034)
box((0,.105,1.251),(.938,.938,.075),ink,.037)
for i in range(-2,3):
    for j in range(-2,3):
        on = (i==0 or j==-2+abs(i))
        box((.163*i,.105+.163*j,1.307),(.116,.115,.049),lit if on else tread,.016)
for s in [-1,1]:
    box((s*.664,.099,1.27),(.253,.247,.067),steel,.015)
    disk((s*.664,.099,1.334),.084,.093,orange if s==1 else blue,bevel=.014)
    for j in [-1,1]:
        for i in range(4):
            box((s*(.55+i*.074),.099+j*.25,1.248),(.041,.107,.024),navy,.006)
for i in range(12):
    x = -.58+i*.105
    box((x,.652,1.293),(.103,.111,.145),ink,.008)
    box((x,.652,1.395),(.039,.039,.096),brass,.005)
for i, m in enumerate([blue,orange,chalk,orange]):
    x = -.58+.105*i
    box((x,.652,1.421),(.102,.11,.21),m,.01)
    wire([(x,.652,1.46),(x-.15,.83,1.773-.078*i),(-.77+i*.09,1.09,1.55),
          (-.77+i*.09,1.16,.85)],.034,m)
for i, m in enumerate([orange,ink,sky]):
    box((.19+i*.119,-.898,.925),(.12,.21,.174),ink,.016)
    wire([(.191+i*.119,-.897,.973),(.191+i*.119,-.74,1.228+i*.06),
          (.835,-.63,1.082),(.846,-.36,.826)],.029,m)
box((0,1.11,.913),(.35,.235,.167),ink,.017)
box((0,1.103,.99),(.236,.118,.15),steel,.013)

def aim(obj, point):
    obj.rotation_euler = (Vector(point)-obj.location).to_track_quat("-Z","Y").to_euler()
for at,power,size,color in [((-3.9,-4.8,7.3),729,3.8,(1,.91,.8)),
                             ((2.9,4.6,6),520,3.1,(.83,.9,1))]:
    bpy.ops.object.light_add(type="AREA",location=at)
    light = bpy.context.object
    light.data.energy, light.data.size, light.data.color = power, size, color
    aim(light,(0,0,.62))
bpy.ops.object.camera_add(location=(5.4,-7.3,7.5))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 5.42
aim(scene.camera,(0,0,.7))
bpy.ops.render.render(write_still=True)
