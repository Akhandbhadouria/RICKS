import * as T from 'three'
/** Absolute-time follow through. No dependency on frame order or GPU history. */
export function follow(head:T.Object3D,t:number,impact:number,breath:number){
 const hair=head.children.find(o=>o instanceof T.Group)
 if(!hair)return
 const delay=Math.max(0,t-impact)
 hair.rotation.z=.012*breath+.108*Math.sin(delay*19)*Math.exp(-delay*4)
 hair.position.y=.022*Math.sin(delay*15)*Math.exp(-delay*3.7)
}
export function pin(root:T.Object3D,x:number,y:number,z:number){
 return root.worldToLocal(new T.Vector3(x,y,z)).toArray()
}
export function grip(root:T.Object3D,prop:T.Object3D,point:T.Vector3){
 return root.worldToLocal(prop.localToWorld(point)).toArray()
}
