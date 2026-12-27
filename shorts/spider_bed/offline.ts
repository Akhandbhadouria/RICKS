import * as T from 'three'
import {draw} from './board'
(async()=>{try{
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
const w=Number(location.hash.slice(1))||216
gl.setSize(w,w*16/9)
for(const i of (location.search ? location.search.slice(1).split(",").map(Number) : Array.from({length:20},(_,i)=>i))){
const s=new T.Scene(),c=new T.PerspectiveCamera(45,9/16,.01,100)
draw(s,c,gl,i);gl.render(s,c)
await fetch("/"+i,{method:"POST",body:gl.domElement.toDataURL()})
s.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material?.dispose)o.material.dispose()})
}
}catch(e){console.error(e.stack)}})()
