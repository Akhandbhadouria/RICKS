import {groundPatch} from './ground'
import * as T from 'three'
import {studio} from './studio'
const s=new T.Scene(),c=new T.PerspectiveCamera(47,16/9,.02,50),gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
gl.setSize(800,450)
const patch=groundPatch(14,14)
s.add(patch.group,new T.HemisphereLight(0xc0e7ff,0xffab6c,1.4))
const sun=new T.DirectionalLight(0xffd194,2.2)
sun.position.set(5,5,2);s.add(sun)
s.background=new T.Color(0x92bee5)
c.position.set(.54,1.59,3.4);c.lookAt(0,0,-.5)
const draw=studio(gl,s,c,800,450)
async function test(){
 for(let i=0;i<2;i++){
 patch.update(i);draw(4)
 const body=await new Promise<Blob>(r=>gl.domElement.toBlob(x=>r(x!),'image/jpeg',.93))
 await fetch('/'+i,{method:'POST',body})
 }
 await fetch('/stats',{method:'POST',body:JSON.stringify({path:patch.height(0,1),instances:(patch.group.children[1] as T.InstancedMesh).count})})
}
test()
