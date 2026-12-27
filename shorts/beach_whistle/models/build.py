import bpy as b,math,sys
from math import pi,sin,cos
from mathutils import Vector
from pathlib import Path
D=Path(__file__).resolve().parent
R=D.parents[2]/'review/beach_whistle'
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=True
s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Studio');s.world.color=(.49,.54,.64)
def mat(n,c,r=.32,m=0):
 a=b.data.materials.new(n);a.use_nodes=True
 f=a.node_tree.nodes.get('Principled BSDF')
 v=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 f.inputs['Base Color'].default_value=v;f.inputs['Roughness'].default_value=r;f.inputs['Metallic'].default_value=m
 a.diffuse_color=v
 return a
red=mat('Vermilion ABS','ed2017',.32);rim=mat('Ruby','a40f13',.29);steel=mat('Chrome','d9e2e6',.17,.94)
black=mat('Rubber','121822',.54);jet=mat('Black glass','040812',.1);slate=mat('Graphite','283447',.31,.24)
orange=mat('Safety orange','ff6811',.24);ivory=mat('Ivory','fff5db');white=mat('Porcelain','dae5eb',.28)
blue=mat('Gunmetal blue','496882',.28,.28);fin=mat('Deep ocean','294960',.29,.24)
green=mat('Power LED','25ff95',.18);green.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(.02,1,.35,1)
green.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2
def active(a):
 b.ops.object.select_all(action='DESELECT');a.select_set(True);b.context.view_layer.objects.active=a
def apply(a,m):
 active(a);b.ops.object.modifier_apply(modifier=m.name)
def finish(a,c,be=0):
 if c:a.data.materials.append(c)
 if be:
  q=a.modifiers.new('Round','BEVEL');q.width=be;q.segments=5;apply(a,q)
  q=a.modifiers.new('Normals','WEIGHTED_NORMAL');q.keep_sharp=True;apply(a,q)
 return a
def box(x,y,z,w,d,h,c,be=.04):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));a=b.context.object;a.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(a,c,be)
def cyl(x,y,z,r,h,c,axis='z',be=.015):
 b.ops.mesh.primitive_cylinder_add(vertices=72,radius=r,depth=h,location=(x,y,z),rotation={'z':(0,0,0),'y':(pi/2,0,0),'x':(0,pi/2,0)}[axis])
 return finish(b.context.object,c,be)
def ball(x,y,z,w,d,h,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=(x,y,z));a=b.context.object;a.scale=(w,d,h)
 b.ops.object.shade_smooth();return finish(a,c)
def ring(x,y,z,r,t,c,rot=(0,0,0)):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=72,minor_segments=12,location=(x,y,z),rotation=rot)
 b.ops.object.shade_smooth();return finish(b.context.object,c)
def cut(a,v,op='DIFFERENCE'):
 m=a.modifiers.new('Mould','BOOLEAN');m.operation=op;m.object=v;apply(a,m);b.data.objects.remove(v,do_unlink=True)
def mesh(n,verts,faces,c,be=0):
 me=b.data.meshes.new(n);me.from_pydata(verts,[],faces);me.update()
 a=b.data.objects.new(n,me);s.collection.objects.link(a);active(a)
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent();b.ops.object.mode_set(mode='OBJECT')
 return finish(a,c,be)
def profile(n,pts,w,c,vertical=True,be=.035):
 v=[(x,j*w/2,y) if vertical else (x,y,j*w/2) for j in [-1,1] for x,y in pts];l=len(pts)
 return mesh(n,v,[tuple(range(l)),tuple(range(l,2*l))]+[(i,(i+1)%l,(i+1)%l+l,i+l) for i in range(l)],c,be)
def tube(points,r,c):
 cr=b.data.curves.new('Wire','CURVE');cr.dimensions='3D';cr.bevel_depth=r;cr.bevel_resolution=3
 sp=cr.splines.new('POLY');sp.points.add(len(points)-1)
 for pt,co in zip(sp.points,points):pt.co=(*co,1)
 a=b.data.objects.new('Wire',cr);s.collection.objects.link(a);active(a);b.ops.object.convert(target='MESH');return finish(a,c)
def label(txt,x,y,z,size,c):
 b.ops.object.text_add(location=(x,y,z));a=b.context.object;a.data.body=txt;a.data.size=size;a.data.align_x='CENTER';a.data.align_y='CENTER';a.data.extrude=.001;b.ops.object.convert(target='MESH');return finish(a,c)
def whistle():
 a=cyl(.41,0,0,.63,1.03,red,'y',0)
 cut(a,box(-.63,0,.37,2.15,1.025,.50,None,0),'UNION')
 cut(a,cyl(.41,0,0,.495,.8,None,'y',0))
 cut(a,box(-.86,0,.39,2.1,.75,.15,None,0))
 cut(a,box(-.08,0,.62,.43,.76,.55,None,0));finish(a,None,.031)
 ball(.53,0,-.2,.245,.245,.245,mat('Cork','b88751'))
 lip=box(-1.62,0,.345,.12,1.07,.52,red,.043)
 cut(lip,box(-1.62,0,.39,.26,.75,.15,None,0))
 for j in [-1,1]:
  cyl(.41,j*.52,0,.54,.045,rim,'y')
  cyl(.41,j*.55,0,.494,.06,red,'y',.025)
  ring(.41,j*.58,0,.419,.012,rim,(pi/2,0,0))
  for i in [-1,0,1]:box(.41+i*.133,j*.585,0,.062,.029,.34-.10*abs(i),red,.013).rotation_euler.y=.36
  for i in range(3):box(-1.39+i*.106,j*.517,.36,.039,.026,.32,red,.011)
 ring(1.04,0,.14,.18,.075,red,(pi/2,0,0))
 for i in [0,1]:ring(1.51,0,.14+i*.048,.447,.030,steel,(.37,0,.15))
def remote():
 pts=[(-1.82,.55),(-1.67,.88),(-1.32,1.01),(1.32,1.01),(1.67,.88),(1.82,.55),(2,-1.05),(1.87,-1.33),(1.61,-1.43),(1.28,-1.35),(.85,-.61),(-.85,-.61),(-1.28,-1.35),(-1.61,-1.43),(-1.87,-1.33),(-2,-1.05)]
 for z,w,c,be in [(-.18,.4,black,.16),(.03,.08,orange,.03),(.24,.39,slate,.15)]:
  a=profile('Controller',pts,w,c,False,be);a.location.z=z
 for j in [-1,1]:
  x=j*1.08
  box(j*1.08,1.02,.11,.83,.24,.34,black,.09)
  box(x,1.11,.15,.58,.15,.18,orange,.06)
  for z,r,h,c in [(.44,.63,.09,black),(.492,.569,.05,orange),(.521,.505,.09,slate),(.565,.433,.065,black),(.706,.148,.28,steel),(.872,.343,.164,black),(.956,.285,.05,orange),(.985,.216,.022,black)]:cyl(x,.13,z,r,h,c)
  for i in range(3):ring(x,.13,.999,.07+.058*i,.009,slate)
  for i in range(16):
   t=2*pi*i/16;box(x+.538*cos(t),.13+.538*sin(t),.525,.046,.014,.009,ivory,.003).rotation_euler.z=t
  for i in range(6):box(j*(1.46+.036*i),-.57-i*.115,.443,.45-.02*i,.044,.043,black,.018).rotation_euler.z=j*.29
  for y in [.65,-.32]:
   cyl(j*.36,y,.44,.052,.02,steel);box(j*.36,y,.455,.073,.015,.009,black,.003)
 box(0,.56,.461,.52,.34,.08,jet,.035)
 for i in [-1,0,1]:box(i*.124,.56,.505,.079,.13,.01,green,.003)
 cyl(0,.093,.46,.18,.066,black);cyl(0,.093,.502,.134,.046,orange)
 label('RC   /   2.4G',0,-.324,.44,.092,white)
 cyl(0,1.13,.04,.163,.39,black,'y');cyl(0,1.67,.04,.098,.82,slate,'y');cyl(0,2.05,.04,.099,.072,orange,'y')
def shark():
 # Loft across an elliptical section with a pale countershaded underside.
 stations=[(-3.04,.025,.024,.035),(-2.98,.14,.10,.045),(-2.8,.33,.21,.045),(-2.5,.49,.35,.02),(-2.13,.61,.50,0),(-1.64,.69,.637,0),(-1.05,.71,.72,0),(-.4,.68,.75,0),(.22,.595,.659,0),(.93,.45,.50,0),(1.64,.285,.321,.013),(2.21,.154,.175,.045),(2.56,.119,.13,.076),(2.64,.02,.02,.08)]
 def sample(x):
  for a,d in zip(stations,stations[1:]):
   if x<=d[0]+.00001:return [u+(v-u)*(x-a[0])/(d[0]-a[0]) for u,v in zip(a[1:],d[1:])]
 def pt(x,t):
  w,h,z=sample(x);return x,w*cos(t),z+h*sin(t)
 def side(x,z,j,off=.005):
  w,h,k=sample(x);return x,j*(w*max(0,1-((z-k)/h)**2)**.5+off),z
 N=80
 for index,(x0,x1) in enumerate([(-3.04,.96),(.986,1.63),(1.659,2.18),(2.205,2.64)]):
  xs=[x0,x0+.022]+[a[0] for a in stations if x0+.03<a[0]<x1-.03]+[x1-.022,x1]
  vs=[pt(x,2*pi*i/N) for x in xs for i in range(N)]
  faces=[(k*N+i,k*N+(i+1)%N,(k+1)*N+(i+1)%N,(k+1)*N+i) for k in range(len(xs)-1) for i in range(N)]
  a=mesh('Hull'+str(index),vs,faces+[tuple(range(N)),tuple(range(len(vs)-N,len(vs)))],blue)
  a.data.materials.append(white)
  for f in a.data.polygons:
   f.use_smooth=True
   if f.center.z < -sample(f.center.x)[1]*.32:f.material_index=1
  m=a.modifiers.new('Moulded curves','SUBSURF');m.levels=2;apply(a,m)
  if index:
   w,h,k=sample(x0);cyl(x0-.015,0,k,w*.93,.135,black,'x')
 for j in [-1,1]:
  x,y,z=side(-2.22,.115,j)
  ball(x,y,z,.134,.07,.123,fin)
  ball(x-.015,y+j*.041,z,.095,.056,.096,orange)
  ball(x-.024,y+j*.065,z,.081,.056,.082,jet)
  ball(*side(-2.77,.05,j),.062,.022,.024,black)
  for i in range(5):
   tube([side(-1.51+.117*i+.057*sin(t*pi),.24-t*(.442-.034*i),j,.002) for t in [k/16 for k in range(17)]],.017,fin)
  # Curved jaw and small triangular teeth on both sides.
  v=[]
  def jaw(u,lo,off):
   x=-2.87+.99*u;z=-.089-.102*sin(pi*u)+.052*u-.154*sin(pi*u)**.8*lo
   return side(x,z,j,off)
  for k in range(41):
   for m in [0,1]:v.append(jaw(k/40,m,.013))
  mesh('Jaw',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(40)],black)
  for i in range(10):
   t=.064+i*.087
   mesh('Ivory tooth',[jaw(t,0,.022),jaw(t+.082,0,.022),jaw(t+.048,.56,.026)],[(0,1,2)],ivory)
  fl=profile('Pectoral',[(-1.01,0),(-.79,.76),(-.33,1.32),(.11,1.59),(-.08,.95),(-.13,0)],.115,blue,False,.047)
  fl.location=(0,j*.47,-.095);fl.rotation_euler.x=-.28*j;fl.scale.y=j
  fl=profile('Pelvic',[(.68,0),(1.33,.64),(1.18,0)],.08,fin,False,.03);fl.location=(0,j*.26,-.16);fl.scale.y=j;fl.rotation_euler.x=-.4*j
 profile('Dorsal',[(-.83,.58),(-.47,1.09),(-.31,1.21),(.09,1.21),(.13,.92),(.32,.57)],.16,blue,True,.065)
 profile('Orange tip',[(-.345,1.155),(-.12,1.39),(.15,1.53),(.10,1.155)],.165,orange,True,.028)
 profile('Second fin',[(1.59,.27),(1.91,.51),(1.95,.21)],.08,fin)
 profile('Tail',[(2.33,.03),(2.69,.53),(3.19,1.06),(3.51,1.23),(3.32,.72),(3.04,.1),(3.35,-.74),(3.12,-.65),(2.59,-.14)],.135,blue,True,.056)
def studio(name,build,loc,center,scale,aspect):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
 build()
 b.ops.object.select_all(action='SELECT')
 b.ops.export_scene.gltf(filepath=str(D/(name+'.glb')),use_selection=True,export_format='GLB',export_yup=True)
 def aim(a):a.rotation_euler=(Vector(center)-a.location).to_track_quat('-Z','Y').to_euler()
 for pos,power,size,col in [((-3,-4,6),490,4,(1,.91,.8)),((2,3,4),530,3,(.77,.9,1)),((3,-5,1),170,3,(.82,.9,1))]:
  b.ops.object.light_add(type='AREA',location=pos);a=b.context.object;a.data.energy=power;a.data.shape='DISK';a.data.size=size;a.data.color=col;aim(a)
 b.ops.object.camera_add(location=loc);cam=b.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=scale;s.camera=cam
 s.render.resolution_x=1600 if name=='shark' else 960;s.render.resolution_y=round(s.render.resolution_x/aspect)
 s.render.filepath=str(R/(name+'.png'));b.ops.render.render(write_still=True)
studio('shark',shark,(-4,-10,3.8),(0,0,.18),7.05,2.35)
if 'shark-only' not in sys.argv:studio('remote',remote,(3,-6,10),(0,.12,.13),5.2,1.25)
if 'shark-only' not in sys.argv:studio('whistle',whistle,(-4,-7,4.5),(.06,0,.08),4.12,1.43)
