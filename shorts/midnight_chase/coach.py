"""Watertight Sculta shell, X nose, Z up. Rebuild in this episode's folder."""
import pathlib,sys,subprocess
sys.dont_write_bytecode=True
sys.path.insert(0,'../../kit/real/models')
from _gen_common import P2
# tailored cross section: floor, sills, waist, shoulders, fender crowns, hood ridges
profile=[(.0,.0),(.75,.0),(.9,.04),(.96,.19),(.967,.34),(.99,.62),(1,.79),(.994,.89),(.964,.966),(.896,.994),(.81,1),(.73,.996),(.66,.982),(.6,.954),(.55,.952),(.534,.959),(.42,.964),(.2,.98),(0,.983)]
stations=[(-2.24,.71,.285,.76,0),(-2.2,.8,.233,.852,0),(-2.1,.893,.214,.911,0),(-1.96,.953,.19,.948,.02),(-1.72,.989,.17,.976,.04),(-1.38,1,.156,.996,.05),(-1.02,.978,.142,.952,.03),(-.73,.949,.14,.911,.02),(-.34,.93,.14,.885,0),(.12,.922,.14,.867,0),(.54,.946,.146,.866,.01),(.83,.97,.148,.889,.028),(1.08,.989,.154,.913,.06),(1.35,.996,.15,.917,.093),(1.58,.99,.15,.885,.106),(1.78,.964,.155,.822,.094),(1.94,.924,.158,.74,.055),(2.05,.858,.167,.677,.032),(2.126,.748,.17,.631,.015),(2.175,.57,.18,.591,0),(2.195,.4,.19,.565,0)]
rings=[]
for x,w,lo,hi,dip in stations:
 pts=[]
 for u,v in profile+ [(-u,v) for u,v in profile[-2:0:-1]]:
  height=lo+(hi-lo)*v-dip*max(0,min(1,(.81-abs(u))*4))*v
  pts.append((-height,w*u))
 rings.append('(%s,%s)'%(x,P2(pts)))
src='coach = loft(['+', '.join(rings)+']) | rot(0,90,0)\n'
for x in [-1.39,1.37]:
 src+=f' | cut(cyl(0.408,2.4,segs=64,axis=y,at=({x},0,0.36)))\n'
src+=' | cut(box(1.94,1.627,1.4,at=(-0.15,0,1.025)) | bevel(all,0.135,segs=6))\n | mat("coach",color=(0.84,0.35,0.01),metallic=0.48,roughness=0.23)\n'
pathlib.Path('coach.sculta').write_text(src)
subprocess.run(['../../tools/sculta/node_modules/.bin/sculta','eval','--no-strict','--scene','--out','coach.glb','coach.sculta'],check=True)
subprocess.run(['node','../../scripts/glb2json.mjs','coach.glb','coach.json'],check=True)
