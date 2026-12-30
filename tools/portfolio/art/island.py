"""Model of the fictional island, in Blender 5. No external assets.

blender -b --factory-startup -P island.py -- /tmp/island.png 1920 36
The number of icons and their location are illustrative. Quantities in
the interactive annotations come from the competition calculator.
"""
import json
import math
import random
import sys
from pathlib import Path
from math import cos, sin, pi, tau, radians, atan2, hypot
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index("--") + 1:]
destination = Path(args[0]).resolve()
width = int(args[1]) if len(args) > 1 else 960
samples = int(args[2]) if len(args) > 2 else 6
rng = random.Random(52)
scene = bpy.context.scene
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene.render.engine = "CYCLES"
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 2
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = width
scene.render.resolution_y = round(width * .68)
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = str(destination)
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.exposure = -.73
scene.world.color = (.62, .68, .84)
scene.world.use_nodes = True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value = (.60, .7, 1, 1)
scene.world.node_tree.nodes.get("Background").inputs[1].default_value = .83

def make(name, data):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    return obj

def mat(name, color, rough=.54, metal=0.):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    rgb = [(int(color[i:i+2],16)/255)**2.2 for i in [0,2,4]]
    b.inputs["Base Color"].default_value = (*rgb,1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

white = mat("Porcelain","fbf8eb")
paper = mat("Ivory", "e9e9d8")
cliff = mat("Rock faces","ccd2d0")
ledge = mat("Limestone","f1efdf")
frost = mat("White paint","ffffff")
steel = mat("Metal","a5b1c6",.38,.32)
blue = mat("Enamel","1238b4")
dark = mat("Ink","071942")
indigo = mat("Ultramarine","0b2579")
water = mat("Deep water","194cec",.35,.04)
ocean = mat("Shallows","397cfe",.45)
surf = mat("Waves","aee2ff")
vermilion = mat("Signal","ff4b11")
tangerine = mat("Reflectors","ff7e1d")
tree_mat = [mat("Pines","153b9c"),mat("Foliage","285cd8"),mat("Grove","102a67")]
solar = mat("Photovoltaic tiles","082376",.25,.12)
trace = mat("Cell traces","5eacff")
snow = mat("White concrete","eeeddf")

def light(name, at, power, size, color, kind="AREA"):
    obj=make(name,bpy.data.lights.new(name,kind))
    obj.location=at
    obj.rotation_euler=(-Vector(at)).to_track_quat("-Z","Y").to_euler()
    obj.data.energy=power
    obj.data.color=color
    if kind=="AREA": obj.data.size=size
    else: obj.data.angle=size

light("sun", (-7,-7,14), 2.45,.115, (1,.94,.85),"SUN")
light("left",(-4,-6,9),660,5,(1,.96,.91))
light("edge",(4,7,5),890,4,(.84,.93,1))

camera=make("Camera",bpy.data.cameras.new("Study"))
camera.data.type="ORTHO"
camera.data.ortho_scale=13.8
camera.location=(0,-20,14.12)
camera.rotation_euler=(Vector((0,.0,1.94))-camera.location).to_track_quat("-Z","Y").to_euler()
scene.camera=camera

def mesh(name,verts,faces,m,bevel=0,pos=(0,0,0),rz=0):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.materials.append(m)
    obj=make(name,data)
    obj.location=pos
    obj.rotation_euler.z=rz
    if bevel:
        b=obj.modifiers.new("Edge","BEVEL")
        b.width=bevel
        b.segments=2
        b.harden_normals=True
    return obj

def box(pos, size, m, rz=0, bevel=.008):
    x,y,z=[s*.5 for s in size]
    pts=[(x*i,y*j,z*k) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    faces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return mesh("Piece",pts,faces,m,bevel,pos,rz)

def lathe(pos,r,h,m,r2=None,n=36,edge=0):
    if r2 is None:r2=r
    pts=[(size*cos(i*tau/n),size*sin(i*tau/n),z) for size,z in [(r,-h/2),(r2,h/2)] for i in range(n)]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return mesh("Turned",pts,faces,m,edge,pos)

def wire(points, dia, m, cycle=False):
    data=bpy.data.curves.new("Line","CURVE")
    data.dimensions="3D"
    data.bevel_depth=dia/2
    data.bevel_resolution=1
    data.use_fill_caps=True
    s=data.splines.new("POLY")
    s.points.add(len(points)-1)
    for p,v in zip(s.points,points):p.co=(*v,1)
    s.use_cyclic_u=cycle
    data.materials.append(m)
    return make("Line",data)

def rod(a,b,d,m):
    delta=Vector(b)-Vector(a)
    obj=lathe((Vector(a)+Vector(b))*.5,d/2,delta.length,m,n=10)
    obj.rotation_euler=delta.to_track_quat("Z","Y").to_euler()
    return obj

def local(x,y,z,a=0):
    return lambda dx,dy,dz:(x+cos(a)*dx-sin(a)*dy,y+cos(a)*dy+sin(a)*dx,z+dz)

def smooth(poly, resolution=8):
    result=[]
    p=[Vector(x) for x in poly]
    for a,b,c,d in zip(p[-1:]+p,p,p[1:]+p[:1],p[2:]+p[:2]):
        for i in range(resolution):
            t=i/resolution
            v=(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)*.5
            result.append(tuple(v))
    return result

def layer(p,z,h,m,bevel=.012):
    # Counterclockwise simple contours, seen from above.
    if sum((b[0]-a[0])*(b[1]+a[1]) for a,b in zip(p,p[1:]+p[:1]))>0:
        p=p[::-1]
    n=len(p)
    pts=[(x,y,k)for k in (z-h,z) for x,y in p]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    faces+=[(i,(i+1)%n,(i+1)%n+n,i+n)for i in range(n)]
    return mesh("Contour",pts,faces,m,bevel)

# Painted sea, lithographic contour lines and terraces
coast=smooth([(-5.84,.5),(-5.25,1.35),(-4.3,1.54),(-4.65,2.4),(-3.37,3.54),(-1.5,3.78),(-.37,3.01),(.69,3.35),(1.6,2.91),(2.64,3.65),(4.37,3.2),(4.84,2.26),(4.61,1.53),(5.4,.78),(5.63,-.58),(4.76,-1.23),(5.05,-2.16),(3.8,-2.8),(2.57,-2.9),(1.61,-2.53),(1.02,-3.19),(-.25,-3.68),(-1.59,-3.05),(-3.13,-3.31),(-4.12,-2.46),(-4.45,-1.46),(-5.21,-.85),(-5.28,-.33)])
def scale(p,k,at=(0,0)):
    return [(at[0]+(x-at[0])*k,at[1]+(y-at[1])*k) for x,y in p]
def outline(p,z,m,d=.014):
    wire([(x,y,z)for x,y in p],d,m,True)

layer(scale(coast,1.14),-.45,.21,indigo)
layer(scale(coast,1.14),-.21,.24,water)
layer(scale(coast,1.094),-.198,.016,ocean,.002)
for k in [1.035,1.068,1.11]:outline(scale(coast,k),-.182,surf,.011)
for z,m in [(-.185,indigo),(-.26,surf),(-.36,blue),(-.476,surf),(-.58,blue)]:
    outline(scale(coast,1.14),z,m)
for h in range(5):
    z=-.08+.132*h
    layer(scale(coast,1.04-h*.027),z,.137,[cliff,ledge,cliff,paper,white][h],.017)
outline(scale(coast,.91),.457,cliff)
ground=.448

def hill(points,n,top,at,delta=.13,slope=.075):
    base=smooth(points,7)
    for k in range(n):
        contour=scale(base,1-k*slope,at)
        layer(contour,top-(n-1-k)*delta,delta+.005, [white,paper,ledge][k%3],.015)
    return contour

windhill=hill([(-4.62,.76),(-4.25,1.47),(-4.04,2.06),(-3.2,2.96),(-1.66,3.32),(-.52,2.62),(-.63,1.88),(-.1,1.13),(-.82,.33),(-1.67,.51),(-2.87,.04),(-3.65,.23)],5,1.1,(-2.63,1.91),.131,.065)
hill([(1.21,2.07),(1.6,2.46),(2.19,2.46),(2.88,3.14),(3.99,2.82),(4.28,2.08),(3.83,1.71),(3.28,1.62),(2.86,1.03),(2.15,1.24)],9,1.61,(3.18,2.28),.13,.098)
hill([(-.4,1.78),(.45,2.86),(1.22,2.44),(1.73,1.45),(1.2,1.14),(.52,1.13)],5,1.09,(.72,2.16),.13,.13)

# Wind machines at three elevations
def turbine(x,y,z,k,a,angle):
    v=lambda dx,dy,dz:local(x,y,z,a)(dx*k,dy*k,dz*k)
    lathe(v(0,0,.056),.225*k,.112*k,cliff,n=24,edge=.015)
    lathe(v(0,0,.126),.185*k,.052*k,indigo,n=24)
    lathe(v(0,0,1.68),.113*k,3.1*k,white,.064*k,24)
    lathe(v(0,0,.29),.117*k,.29*k,vermilion,.112*k,24)
    lathe(v(0,0,.537),.11*k,.052*k,vermilion,.109*k,24)
    box(v(0,.068,3.21),(.221*k,.53*k,.224*k),frost,a,.051*k)
    box(v(0,.23,3.21),(.224*k,.08*k,.228*k),blue,a,.023*k)
    for i in range(3):
        t=tau*i/3+angle
        def blade(pts,m):
            blade_pts=[v((r*sin(t)+w*cos(t)),yy,(3.21+r*cos(t)-w*sin(t)))for yy in [-.246,-.19] for r,w in pts]
            n=len(pts)
            faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
            faces+=[(j,(j+1)%n,(j+1)%n+n,j+n)for j in range(n)]
            mesh("Rotor blade",blade_pts,faces,m,.009*k)
        blade([(.05,.04),(.46,.129),(.88,.088),(1.57,.026),(1.57,-.024),(.53,-.075),(.05,-.049)],blue)
        blade([(1.56,.028),(1.77,.008),(1.775,-.012),(1.56,-.024)],vermilion)
    rod(v(0,-.17,3.21),v(0,-.31,3.21),.23*k,white)
    rod(v(0,-.309,3.21),v(0,-.358,3.21),.155*k,vermilion)

turbine(-3.68,1.87,1.104,.825,.39,.45)
turbine(-1.79,2.39,1.104,1.005,.49,-.41)
turbine(-.5,1.18,1.103,.67,.61,.16)
# Solar farm. The grids visibly belong to tilted modules.
def array(x,y,z,theta,n):
    t=local(x,y,z,theta)
    w=.485*n
    pitch=radians(27)
    for pos in [-.39,0,.39]:
        box(t(w*pos,0,.165),(.051,.055,.322),indigo,theta,.003)
        box(t(w*pos,0,.048),(.16,.18,.09),cliff,theta)
    for dz,m in [(-.042,steel),(0,solar)]:
        o=box(t(0,0,.307+dz),(w,.62,.045),m,theta,.009)
        o.rotation_euler.x=pitch
    def cell(a,b):
        return t(a,b*cos(pitch)-.024*sin(pitch),.307+b*sin(pitch)+.024*cos(pitch))
    for j in range(n+1):
        a=w*(j/n-.5)
        wire([cell(a,-.307),cell(a,.307)],.021,white)
        if j<n:wire([cell(a+.12,-.307),cell(a+.12,.307)],.006,trace)
    for j in range(5):
        h=.612*(j/4-.5)
        wire([cell(-w/2,h),cell(w/2,h)],.015 if j%2==0 else .009,trace if j%2 else white)
for x,y,n in [(-2.78,-2.16,4),(-2.89,-1.41,5),(-2.91,-.65,5)]:
    array(x,y,ground,-.25,n)

def tree(x,y,z,k,seed):
    c=tree_mat[seed%3]
    lathe((x,y,z+.13*k),.023*k,.26*k,indigo,n=7)
    for i in range(2):
        lathe((x,y,z+(.32+.185*i)*k),(.17-.037*i)*k,.43*k,c,.002,9)
for ax,ay,count,r,z in [
    (3.77,-1.93,9,.4,ground),(4.49,-1.75,4,.27,ground),(-4.54,-.22,5,.17,ground),
    (.1,-2.72,8,.35,ground),(-1.26,-2.24,5,.176,ground),(3.37,1.32,7,.28,.66),
    (-2.67,1.21,8,.18,1.1),(-1.21,1.89,6,.25,1.098),(-3.46,2.47,6,.17,1.08),
    (3.2,2.31,4,.2,1.6),(.76,2,4,.19,1.085),
]:
    for j in range(count):
        a=2.4*j
        rad=r*((j+.5)/count)**.52
        tree(ax+cos(a)*rad,ay+sin(a)*rad,z,rng.uniform(.43,.92),rng.randrange(3))


# Storage district, separate electrical and chemical stores.
def cylinder_tank(x,y,z,r,h):
    lathe((x,y,z+.049),r+.052,.09,indigo,edge=.014)
    lathe((x,y,z+.08+h/2),r,h,frost,edge=.02)
    for k in range(4):
        lathe((x,y,z+h*(.12+.241*k)),r+.006,.021,steel)
    lathe((x,y,z+h+.072),r+.011,.06,blue,edge=.006)
    lathe((x,y,z+h+.146),r-.002,.1,white,r*.47,edge=.01)
    lathe((x,y,z+h+.22),r*.27,.065,vermilion)
    lathe((x,y,z+h+.018),r+.009,.067,vermilion)
    for dx in [-.055,.055]:
        rod((x+dx,y-r-.024,z+.09),(x+dx,y-r-.024,z+h+.158),.018,dark)
    for j in range(1,10):
        yy=y-r-.027
        rod((x-.058,yy,z+h*j/10+.062),(x+.058,yy,z+h*j/10+.062),.011,dark)

g=ground
for x,y,h in [(2.03,-.39,.94),(2.83,-.06,.92),(2.73,-1.01,.71)]:
    cylinder_tank(x,y,g,.394,h)
for i in range(2):
    yy=-1.24-i*.093
    wire([(1.63,yy,g),(1.63,yy,g+.23),(1.98,yy,g+.23),(2.34,yy+.23,g+.23)],.055,vermilion if i==0 else blue)
for x,y in [(1.85,-.35),(2.97,-.11),(2.71,-.92)]:
    wire([(x,y,g+.45),(x+.43,y,g+.45),(x+.49,y,g+.36),(x+.49,y,g+.08)],.045,steel)

def pack(x,y,z,a):
    t=local(x,y,z,a)
    box(t(0,0,.045),(1.095,.523,.09),steel,a)
    box(t(0,0,.268),(1.03,.473,.4),blue,a,.016)
    box(t(0,0,.48),(1.08,.508,.038),white,a)
    for j in range(11):
        u=(j-5)*.084
        box(t(u,-.236,.284),(.032,.026,.29),indigo,a,.002)
    for j in [-1,1]:
        box(t(.518,.102*j,.272),(.025,.176,.35),white,a,.003)
        box(t(.53,.102*j,.38),(.013,.113,.067),indigo,a,.003)
    for j in range(2):
        lathe(t(-.228+.455*j,0,.50),.154,.019,steel,n=22)
        lathe(t(-.228+.455*j,0,.515),.111,.015,indigo,n=22)
        for k in range(3):
            off=(k-1)*.056
            rod(t(-.228+.455*j-.085,off,.531),t(-.228+.455*j+.085,off,.531),.013,steel)
    box(t(-.335,-.261,.214),(.27,.01,.111),vermilion,a,.002)

for x,y in [(-.45,-1.99),(-.21,-1.30),(.056,-.64)]:
    pack(x,y,g,-.36)

# Small coastal town with pitched roofs, tiny windows and a lighthouse.
def house(x,y,z,rz,w,l,h,roof):
    t=local(x,y,z,rz)
    box(t(0,0,h*.5),(w,l,h),snow,rz)
    ra=atan2(w*.33,w*.5)
    for side in (-1,1):
        a=hypot(w*.5,w*.33)
        b=box(t(w*.25*side,0,h+w*.165),(a+.07,l+.096,.055),roof,rz)
        b.rotation_euler.y=ra*side
    verts=[t(xx,yy,zz) for yy in [-l/2,l/2]for xx,zz in [(-w/2,h),(w/2,h),(0,h+w*.33)]]
    mesh("Gable",verts,[(0,1,2),(5,4,3)],snow)
    box(t(0,-.5*l,.105),(.115,.023,.212),indigo,rz)
    for xx in [-.29*w,.29*w]:
        box(t(xx,-.5*l,h*.66),(.07,.015,.077),dark,rz)
    for yy in [-.28*l,0,.28*l]:
        for dx in [-1,1]:
            box(t(dx*w*.5,yy,h*.62),(.013,.083,.086),blue,rz)
    box(t(w*.24,l*.18,h+.08),(.092,.116,.325),snow,rz)
    box(t(w*.24,l*.18,h+.25),(.108,.129,.025),roof,rz)

for x,y,w,l,h,m in [(3.02,.918,.48,.56,.52,blue),(3.75,.95,.56,.67,.42,vermilion),(4.5,.71,.43,.48,.36,indigo),(4.91,.37,.31,.47,.3,blue),(3.91,.22,.52,.56,.38,blue),(4.46,-.17,.43,.6,.52,tangerine),(3.77,-.56,.42,.56,.38,blue),(3.72,-1.2,.37,.361,.34,indigo)]:
    house(x,y,g,-.46,w,l,h,m)

def light_house(x,y,z,s):
    t=local(x,y,z)
    lathe(t(0,0,.61*s),.206*s,1.2*s,white,.137*s,30)
    for a in [.32,.74]:
        lathe(t(0,0,(a+.109)*s),(.212-a*.059)*s,.217*s,vermilion,(.201-a*.059)*s,30)
    lathe(t(0,0,1.23*s),.208*s,.07*s,dark)
    lathe(t(0,0,1.4*s),.125*s,.27*s,tangerine)
    for j in range(6):
        a=j*tau/6
        rod(t(.13*s*cos(a),.13*s*sin(a),1.25*s),t(.13*s*cos(a),.13*s*sin(a),1.51*s),.02*s,blue)
    lathe(t(0,0,1.55*s),.18*s,.17*s,vermilion,.03*s,28)
    lathe(t(0,0,1.07*s),.15*s,.036*s,indigo)
light_house(3.38,-2.15,g,.73)


# Lattice towers and catenaries.
def tower(x,y,z,h,turn):
    t=local(x,y,z,turn)
    nodes=[(.175,0),(.085,.56),(.105,.69),(.062,.95),(.024,1.08)]
    for (r,lo),(r2,hi) in zip(nodes,nodes[1:]):
        for i in [-1,1]:
            for j in [-1,1]:
                rod(t(i*r,j*r,h*lo),t(i*r2,j*r2,h*hi),.033,indigo)
                rod(t(i*r,j*r,h*lo),t(-i*r,j*r,h*lo),.02,blue)
                rod(t(i*r,j*r,h*lo),t(i*r,-j*r,h*lo),.02,blue)
                rod(t(i*r,j*r,h*lo),t(-i*r2,j*r2,h*hi),.016,blue)
                rod(t(i*r,j*r,h*lo),t(i*r2,-j*r2,h*hi),.016,blue)
    anchors=[]
    for rad,k in [(.465,.72),(.348,.955)]:
        rod(t(-rad,0,k*h),t(rad,0,k*h),.039,indigo)
        for side in (-1,1):
            rod(t(side*rad,0,k*h),t(0,0,(k+.115)*h),.03,blue)
            end=t(side*(rad-.009),0,k*h-.091)
            rod(t(side*rad,0,k*h),end,.04,vermilion)
            anchors.append(end)
    return anchors
pylons=[tower(-1.22,-.1,g,1.26,-1.),tower(.73,1.17,.57,1.38,-1.23),tower(2.93,2.38,1.57,1.02,-.94)]
for start,end in zip(pylons,pylons[1:]):
    for k,(a,b) in enumerate(zip(start,end)):
        wire([(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20,
               a[2]+(b[2]-a[2])*i/20-.22*sin(pi*i/20))for i in range(21)],.014,indigo if k!=3 else vermilion)

for route in [
    [(-1.2,-.11),(-1.2,-.72),(-1.04,-.91),(-.39,-1.08)],
    [(-1.22,-.12),(-1.42,-.19),(-1.51,-.89),(-1.88,-1.)],
    [(-1.22,-.12),(-.83,-.24),(-.46,.06),(.62,.27),(.9,.58),(.73,1.1)],
    [(.67,.33),(1.15,.285),(1.42,-.1),(2.,-.36)],
    [(1.31,.08),(1.11,-.16),(.54,-.27),(.51,-.79)],
    [(1.19,.25),(1.31,-.85),(1.09,-1.22),(1.31,-1.76),(2.21,-1.88),(2.74,-1.55),(3.36,-1.44),(3.87,-1.86)],
]:
    wire([(x,y,g+.015) for x,y in route],.061,vermilion)

bpy.context.view_layer.update()
def screen(at):
    p=world_to_camera_view(scene,camera,Vector(at))
    return [round(100*p.x,2),round(100-100*p.y,2)]
probes={"wind":(-1.86,2.38,4.35),"solar":(-3,-1.2,.796),"battery":(-.28,-1.36,.98),"hydrogen":(2.42,-.8,1.42)}
print(json.dumps({key:screen(value) for key,value in probes.items()}))
bpy.ops.render.render(write_still=True)
