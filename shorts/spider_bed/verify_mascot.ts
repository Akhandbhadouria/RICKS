import * as T from 'three'
import {draw} from './take'
async function main(){
 const gl=new T.WebGLRenderer(),s=new T.Scene(),c=new T.PerspectiveCamera(45,9/16,.025,80)
 gl.setSize(720,1280)
 const pose=draw(s,c,gl,0,false,true,true),trace=[]
 for(let f=270;f<570;f++){
 const state=pose(f/30*1.012)
 const head=s.getObjectByName('ricHead')!,g=head.parent!
 g.updateWorldMatrix(true,true)
 const joints=[...g.userData.baseline,head.position].flatMap(v=>g.localToWorld(v.clone()).toArray())
 trace.push({f,state,joints})
 }
 await fetch('/stats',{method:'POST',body:JSON.stringify(trace)})
}
main().catch(e=>fetch('/error',{method:'POST',body:String(e)}))
